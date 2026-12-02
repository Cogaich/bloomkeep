// Willowlight Garden — staged screenshot states. ?shot=spring|summer|autumn|
// winter builds a fixed, lively moment out of the same game code the player
// runs: same beds, same HUD, same renderer, frozen at a good frame. Nothing
// here is composited or borrowed; it is the game, staged by playing its own
// rules forward from a seeded state. ?seed= picks the deterministic layout.
// The staged gardener stands at y 630, below the bottom bed row (which ends
// at y 584) and above the bottom bar (664–720); Bess flies in the taller sky
// at y 120–135, clear of the beds that start at y 240.

import { weatherFor } from './config.js';
import { FESTIVALS, ordersFor } from './data.js';
import { createState, emptyBed } from './state.js';

/**
 * Plant a bed with a crop at a growth stage, with matching moisture and
 * fertility so the soil colour agrees with the plant on it.
 */
function plantBed(state, index, cropId, stage, moisture, fertility, cloche) {
  const bed = state.beds[index];
  bed.crop = cropId;
  bed.stage = stage;
  bed.growth = stage >= 4 ? 1 : 0.5;
  bed.moisture = moisture === undefined ? 62 : moisture;
  bed.fertility = fertility === undefined ? 72 : fertility;
  bed.cloche = !!cloche;
  bed.wilt = false;
}

const SPRING_BEDS = [
  ['sunpetal', 4, 78], ['moonradish', 3, 70], ['rainlettuce', 2, 80], ['cloudbean', 3, 66], ['starcarrot', 1, 58],
  ['sunpetal', 2, 64], ['moonradish', 4, 74], ['starcarrot', 3, 70], ['rainlettuce', 4, 82], ['cloudbean', 1, 60],
  ['sunpetal', 0, 55], ['starcarrot', 2, 62], ['moonradish', 1, 58], ['cloudbean', 4, 76], ['rainlettuce', 3, 72],
];

const SUMMER_BEDS = [
  ['sunpetal', 4, 82], ['ember', 3, 58], ['honeymelon', 4, 74], ['goldpumpkin', 3, 66], ['lantern', 4, 70],
  ['ember', 4, 60], ['sunpetal', 3, 72], ['cloudbean', 4, 68], ['honeymelon', 3, 70], ['goldpumpkin', 4, 62],
  ['lantern', 3, 64], ['sunpetal', 2, 56], ['ember', 2, 54], ['cloudbean', 3, 66], ['goldpumpkin', 2, 60],
];

const AUTUMN_BEDS = [
  ['goldpumpkin', 4, 88], ['frostberry', 3, 76], ['moonradish', 4, 84], ['rainlettuce', 4, 90], ['starcarrot', 3, 78],
  ['goldpumpkin', 3, 80], ['frostberry', 4, 82], ['moonradish', 2, 74], ['starcarrot', 4, 80], ['rainlettuce', 2, 86],
  ['royal', 3, 70], ['goldpumpkin', 2, 72], ['frostberry', 2, 68], ['starcarrot', 1, 66], ['moonradish', 3, 78],
];

const WINTER_BEDS = [
  ['frostberry', 4, 58], ['snowpea', 3, 62], ['frostberry', 3, 56], ['snowpea', 4, 60], ['starcarrot', 2, 52],
  ['snowpea', 2, 58], ['frostberry', 2, 54], ['snowpea', 3, 60], ['frostberry', 4, 56], ['starcarrot', 3, 55],
  [null, 0, 30], ['snowpea', 1, 50], [null, 0, 28], ['frostberry', 1, 52], ['starcarrot', 4, 58],
];

const SHOTS = {
  spring: {
    season: 0, day: 3, coins: 48, harvested: 9, beeMood: 78,
    beds: SPRING_BEDS, bee: { x: 880, y: 125, visiting: 7, pollen: 1 },
    gardener: { x: 560, y: 630, watering: true },
    message: 'Spring morning — five growth stages in one garden.',
    seeds: { sunpetal: 4, moonradish: 3, rainlettuce: 4, starcarrot: 5, cloudbean: 2 },
    harvest: { moonradish: 2, rainlettuce: 3 },
  },
  summer: {
    season: 1, day: 5, coins: 126, harvested: 21, beeMood: 91,
    beds: SUMMER_BEDS, bee: { x: 700, y: 135, visiting: 2, pollen: 1 },
    gardener: { x: 700, y: 630, watering: true },
    message: 'Golden hour — Bess pollinates a whole row at once.',
    seeds: { sunpetal: 3, ember: 2, honeymelon: 2, goldpumpkin: 1, lantern: 3 },
    harvest: { sunpetal: 4, ember: 3, honeymelon: 2 },
  },
  autumn: {
    season: 2, day: 6, coins: 214, harvested: 38, beeMood: 74,
    beds: AUTUMN_BEDS, bee: { x: 940, y: 120, visiting: -1, pollen: 0 },
    gardener: { x: 620, y: 630, watering: false },
    message: 'Rain on the beds — the Harvest Festival is 2 days away.',
    // The "2 days" here must match the calendar's `8 - day` (day 6 of 7:
    // one full day of gardening left, then the festival) — never edit one
    // without checking the other.
    seeds: { goldpumpkin: 2, frostberry: 3, moonradish: 4, starcarrot: 3 },
    harvest: { goldpumpkin: 3, moonradish: 4, rainlettuce: 5 },
  },
  winter: {
    season: 3, day: 4, coins: 268, harvested: 52, beeMood: 66,
    beds: WINTER_BEDS, bee: { x: 958, y: 130, visiting: -1, pollen: 0 },
    gardener: { x: 480, y: 630, watering: false },
    message: 'Dusk frost — the cloches glow, and Bess keeps flying through the snow.',
    seeds: { frostberry: 3, snowpea: 4, starcarrot: 2 },
    harvest: { frostberry: 4, snowpea: 3, starcarrot: 2 },
  },
};

/** Build a full game state staged for the named shot; unknown names = spring.
 * Each shot fixes the season, the day, the weather and every bed, so the
 * same URL always renders the same frame. */
export function stageShot(name) {
  const shot = SHOTS[name] || SHOTS.spring;
  const state = createState();
  state.season = shot.season;
  state.day = shot.day;
  state.coins = shot.coins;
  state.harvested = shot.harvested;
  state.beeMood = shot.beeMood;
  state.weather = weatherFor(shot.season, shot.day);
  // Staged weather is chosen, not rolled: spring gets a sunny morning (the
  // seeded roll would have given it frost), the others match their mood.
  if (name === 'spring') state.weather = 'sun';
  if (name === 'autumn') state.weather = 'rain';
  if (name === 'winter') state.weather = 'frost';
  if (name === 'summer') state.weather = 'heat';
  state.festival = { ...FESTIVALS[shot.season] };
  state.orders = ordersFor(shot.season, shot.day);
  // Only this season's seeds show in the pouch — no out-of-season stock.
  state.seeds = { ...shot.seeds };
  state.harvest = { ...shot.harvest };
  // An order reads as done exactly when the harvest covers it — derived from
  // the numbers, never hand-flagged, so a full order always shows its ✓ and
  // a short one never does. (In live play `done` still means "sold".)
  state.orders.forEach((o) => {
    o.done = (state.harvest[o.crop] || 0) >= o.qty;
  });
  state.message = shot.message;
  state.messageT = 0;
  state.tool = 'water';
  state.selectedBed = 7;
  state.gardener.x = shot.gardener.x;
  state.gardener.y = shot.gardener.y;
  state.gardener.watering = shot.gardener.watering;
  state.bee.x = shot.bee.x;
  state.bee.y = shot.bee.y;
  state.bee.tx = shot.bee.x;
  state.bee.ty = shot.bee.y;
  state.bee.visiting = shot.bee.visiting;
  state.bee.pollen = shot.bee.pollen;
  state.time = 2.4;
  shot.beds.forEach((spec, i) => {
    if (!spec[0]) {
      state.beds[i] = { ...emptyBed(), moisture: spec[2] || 30, fertility: 40 };
      return;
    }
    const cloche = name === 'winter' && (i === 0 || i === 3 || i === 8);
    plantBed(state, i, spec[0], spec[1], spec[2], 72, cloche);
  });
  // A few golden pollen motes around Bess when she is visiting a row, spread
  // a little wider than the bee so the trail reads as a cloud, not a line.
  if (shot.bee.pollen > 0) {
    for (let i = 0; i < 14; i += 1) {
      state.particles.push({
        x: shot.bee.x - 20 - i * 8, y: shot.bee.y + 24 + ((i * 37) % 36),
        vx: 0, vy: 0, life: 10, age: 0, color: '#ffd23d', size: 2.5,
      });
    }
  }
  return state;
}
