// Willowlight Garden — the simulation: soil, growth, weather, the bee, the
// market and the season clock. No drawing here, only rules, so the same state
// can be played live, stepped by an autopilot, or frozen for a screenshot.
// The field is 1280x720: the gardener starts below the tall bottom bed row
// (y 630) and Bess drifts in the taller sky (y 80–190).

import { bedRect, clamp, weatherFor } from './config.js';
import { cropById, cropsForSeason, FESTIVALS, ordersFor, startingSeeds } from './data.js';

export const DAYS_PER_SEASON = 7;
// A year is 28 days: four seasons of seven, each ending in a festival.

export function emptyBed() {
  return { crop: null, stage: 0, growth: 0, moisture: 55, fertility: 70, cloche: false, wilt: false };
}

export function createState() {
  const beds = [];
  for (let i = 0; i < 15; i += 1) beds.push(emptyBed());
  return {
    season: 0,
    day: 1,
    coins: 24,
    harvested: 0,
    beeMood: 62,
    weather: weatherFor(0, 1),
    beds,
    seeds: startingSeeds(),
    harvest: {},
    orders: ordersFor(0, 1),
    festival: { ...FESTIVALS[0] },
    tool: 'water',
    selectedCrop: 'sunpetal',
    selectedBed: 7,
    gardener: { x: 640, y: 630, face: 1, watering: false },
    bee: { x: 980, y: 120, tx: 900, ty: 120, visiting: -1, pollen: 0 },
    particles: [],
    popups: [],
    message: 'Plant a seed, water it, harvest it. Bess the bee is watching.',
    messageT: 0,
    paused: false,
    help: false,
    muted: false,
    time: 0,
    year: 1,
    stars: 0,
  };
}

/** Neighbour beds of a bed index (left/right in the row, above/below). */
export function neighbours(index) {
  const col = index % 5;
  const row = Math.floor(index / 5);
  const out = [];
  if (col > 0) out.push(index - 1);
  if (col < 4) out.push(index + 1);
  if (row > 0) out.push(index - 5);
  if (row < 2) out.push(index + 5);
  return out;
}

/** Companion boost: +1 growth step when a friend grows beside this bed. */
export function companionBoost(state, index) {
  const bed = state.beds[index];
  if (!bed.crop) return 0;
  const crop = cropById(bed.crop);
  for (const n of neighbours(index)) {
    const nb = state.beds[n];
    if (nb.crop === crop.friend) return 1;
  }
  return 0;
}

/** Rival wilt: a rival beside this bed marks it wilted until moved away. */
export function rivalWilt(state, index) {
  const bed = state.beds[index];
  if (!bed.crop) return false;
  const crop = cropById(bed.crop);
  for (const n of neighbours(index)) {
    const nb = state.beds[n];
    if (nb.crop === crop.rival) return true;
  }
  return false;
}

export function say(state, text) {
  state.message = text;
  state.messageT = 0;
}

export function addPopup(state, x, y, text, color) {
  state.popups.push({ x, y, text, color: color || '#ffd76a', age: 0, life: 1.4 });
  if (state.popups.length > 8) state.popups.shift();
}

export function burst(state, x, y, color, n) {
  for (let i = 0; i < (n || 10); i += 1) {
    const a = Math.random() * Math.PI * 2;
    const sp = 18 + Math.random() * 46;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 22,
      life: 0.7 + Math.random() * 0.5, age: 0, color, size: 2 + Math.random() * 3,
    });
  }
  if (state.particles.length > 220) state.particles.splice(0, state.particles.length - 220);
}

/** Apply the selected tool to a bed. Returns true when something happened. */
export function useTool(state, index) {
  const bed = state.beds[index];
  if (!bed) return false;
  const r = bedRect(index);
  if (state.tool === 'seeds') {
    if (bed.crop) { say(state, 'This bed is already planted.'); return false; }
    const crop = cropById(state.selectedCrop);
    if (!crop) return false;
    if (!crop.seasons.includes(state.season)) {
      say(state, `${crop.name} is out of season — it would wilt.`);
      return false;
    }
    if ((state.seeds[crop.id] || 0) <= 0) {
      say(state, `No ${crop.name} seeds left — buy more from the market.`);
      return false;
    }
    state.seeds[crop.id] -= 1;
    bed.crop = crop.id;
    bed.stage = 0;
    bed.growth = 0;
    bed.wilt = false;
    burst(state, r.cx, r.cy, '#7cc46a', 8);
    say(state, `${crop.name} planted. Water it!`);
    return true;
  }
  if (state.tool === 'water') {
    if (!bed.crop) { say(state, 'Nothing to water here — plant a seed first.'); return false; }
    if (bed.moisture >= 95) { say(state, 'This bed is soaked already.'); return false; }
    bed.moisture = clamp(bed.moisture + 42, 0, 100);
    state.gardener.watering = true;
    // A well-watered bed draws Bess: she pollinates the whole row.
    if (bed.moisture >= 70 && state.beeMood < 96) {
      state.beeMood = clamp(state.beeMood + 6, 0, 100);
      state.bee.visiting = index;
      state.bee.pollen = 1;
      say(state, 'Bess the bee approves — she pollinates the whole row!');
    } else {
      say(state, 'Watered. Dark damp soil holds the day.');
    }
    return true;
  }
  if (state.tool === 'harvest') {
    if (!bed.crop || bed.stage < 4) { say(state, 'Nothing ripe here yet — wait for the glow.'); return false; }
    const crop = cropById(bed.crop);
    state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
    state.harvested += 1;
    state.coins += 2;
    bed.fertility = clamp(bed.fertility - 18, 0, 100);
    const golden = state.beeMood >= 80;
    if (golden) {
      state.coins += 6;
      state.harvest[`${crop.id}_gold`] = (state.harvest[`${crop.id}_gold`] || 0) + 1;
    }
    addPopup(state, r.cx, r.cy - 30, golden ? 'GOLDEN HARVEST!' : `+${crop.name}`, golden ? '#ffd23d' : '#ffffff');
    burst(state, r.cx, r.cy, golden ? '#ffd23d' : '#ffffff', 12);
    bed.crop = null;
    bed.stage = 0;
    bed.growth = 0;
    say(state, golden ? 'A golden harvest! Bess’s blessing pays double.' : `${crop.name} harvested. Sell it at the market board.`);
    return true;
  }
  if (state.tool === 'cloche') {
    if (!bed.crop) { say(state, 'Plant something first, then shield it.'); return false; }
    bed.cloche = !bed.cloche;
    say(state, bed.cloche ? 'Bell-cloche on — frost cannot touch this bed.' : 'Cloche lifted.');
    return true;
  }
  if (state.tool === 'compost') {
    if (bed.fertility >= 95) { say(state, 'This soil is already rich.'); return false; }
    bed.fertility = clamp(bed.fertility + 30, 0, 100);
    bed.moisture = clamp(bed.moisture + 8, 0, 100);
    burst(state, r.cx, r.cy, '#8a6a42', 8);
    say(state, 'Compost worked in — dark, rich soil again.');
    return true;
  }
  return false;
}

/** Fill a market order from the harvest basket. */
export function fillOrder(state, orderIndex) {
  const order = state.orders[orderIndex];
  if (!order || order.done) return false;
  const have = state.harvest[order.crop] || 0;
  if (have < order.qty) {
    say(state, `Need ${order.qty - have} more ${cropById(order.crop).name}.`);
    return false;
  }
  state.harvest[order.crop] = have - order.qty;
  state.coins += order.reward;
  order.done = true;
  addPopup(state, 640, 200, `+${order.reward} coins`, '#ffd76a');
  say(state, `Order filled! +${order.reward} coins.`);
  return true;
}

/** Buy a packet of seeds (5) for a crop at the market price. */
export function buySeeds(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  const price = Math.max(4, Math.round(crop.value * 0.6));
  if (state.coins < price) { say(state, 'Not enough coins for seeds.'); return false; }
  state.coins -= price;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 5;
  say(state, `Bought 5 ${crop.name} seeds for ${price} coins.`);
  return true;
}

/** Advance one day: growth, drying, weather, orders, season change. */
export function nextDay(state) {
  const festivalDone = (state.harvest[state.festival.crop] || 0) >= state.festival.qty;
  for (let i = 0; i < state.beds.length; i += 1) {
    const bed = state.beds[i];
    bed.wilt = rivalWilt(state, i);
    if (!bed.crop || bed.wilt) continue;
    const crop = cropById(bed.crop);
    const rain = state.weather === 'rain';
    const heat = state.weather === 'heat';
    const frost = state.weather === 'frost' && !bed.cloche;
    if (frost) {
      bed.stage = Math.max(0, bed.stage - 1);
      bed.growth = 0;
      continue;
    }
    bed.moisture = clamp(bed.moisture - (rain ? -30 : heat ? 40 : 24), 0, 100);
    if (bed.moisture <= 12) continue;
    let gain = 1 / crop.days;
    if (state.bee.visiting === i || companionBoost(state, i)) gain += 1 / crop.days;
    if (bed.fertility < 25) gain *= 0.5;
    bed.growth += gain;
    while (bed.growth >= 1 && bed.stage < 4) {
      bed.growth -= 1;
      bed.stage += 1;
    }
    if (bed.stage >= 4) bed.growth = 1;
  }
  state.bee.visiting = -1;
  state.bee.pollen = 0;
  state.day += 1;
  if (state.day > DAYS_PER_SEASON) {
    state.day = 1;
    state.season = (state.season + 1) % 4;
    if (state.season === 0) state.year += 1;
    state.festival = { ...FESTIVALS[state.season] };
    state.stars += festivalDone ? 1 : 0;
    say(state, festivalDone
      ? `${FESTIVALS[(state.season + 3) % 4].name} complete! A star for the garden.`
      : `A new season begins: ${['Spring', 'Summer', 'Autumn', 'Winter'][state.season]}.`);
    // Fresh seeds of the new season arrive at the market stall.
    for (const c of cropsForSeason(state.season)) {
      state.seeds[c.id] = (state.seeds[c.id] || 0) + 2;
    }
  } else {
    say(state, `Day ${state.day} of ${['Spring', 'Summer', 'Autumn', 'Winter'][state.season]} — ${weatherFor(state.season, state.day)} ahead.`);
  }
  state.weather = weatherFor(state.season, state.day);
  state.orders = ordersFor(state.season, state.day);
  state.gardener.watering = false;
}

/** Per-frame update: bee drift, particles, popups, hint timer. */
export function tick(state, dt) {
  state.time += dt;
  state.messageT += dt;
  const bee = state.bee;
  const dx = bee.tx - bee.x;
  const dy = bee.ty - bee.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 12) {
    // Bess wanders the sky band (y 80–190) and never drops into the beds.
    bee.tx = 700 + Math.random() * 420;
    bee.ty = 80 + Math.random() * 110;
  } else {
    bee.x += (dx / dist) * 42 * dt;
    bee.y += (dy / dist) * 42 * dt;
  }
  if (bee.visiting >= 0) {
    bee.pollen = Math.max(0, bee.pollen - dt * 0.4);
    if (Math.random() < dt * 6) {
      state.particles.push({
        x: bee.x + (Math.random() - 0.5) * 30, y: bee.y + 14,
        vx: (Math.random() - 0.5) * 14, vy: 26 + Math.random() * 20,
        life: 1.1, age: 0, color: '#ffd23d', size: 2 + Math.random() * 2,
      });
    }
  }
  for (let i = state.particles.length - 1; i >= 0; i -= 1) {
    const p = state.particles[i];
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 30 * dt;
    if (p.age >= p.life) state.particles.splice(i, 1);
  }
  for (let i = state.popups.length - 1; i >= 0; i -= 1) {
    const p = state.popups[i];
    p.age += dt;
    if (p.age >= p.life) state.popups.splice(i, 1);
  }
}
