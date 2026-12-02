// Willowlight Garden — input: mouse (click a bed, click an order, click the
// hotbar, click the seed row) and full keyboard play (1–5 tools, arrows/WASD
// to move the selection, Space to use the tool, Enter for the next day, H for
// help, M to mute, Esc to pause). The canvas is scaled by CSS, so pointer
// coordinates are mapped back into the 1280x720 logical field.
// Clicking a bed also walks the gardener to it, so the can is always near
// the bed being watered. The gardener stands below the clicked bed but never
// walks into the bottom bar: her y is clamped at 640.

import { bedRect, FIELD, TOOLS } from './config.js';
import { cropById, cropsForSeason } from './data.js';
import { buySeeds, fillOrder, nextDay, say, useTool } from './state.js';
import { resumeAudio, setHum, sfxBee, sfxCoin, sfxDay, sfxHarvest, sfxPlant, sfxWater } from './audio.js';

function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * FIELD.width,
    y: ((clientY - rect.top) / rect.height) * FIELD.height,
  };
}

function bedAt(x, y) {
  for (let i = 0; i < 15; i += 1) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

/**
 * Walk the gardener to just below a bed. The 90 px drop clears the bed's
 * plants (the gardener is ~77 px tall at 1.6x), and the 640 clamp keeps her
 * feet out of the bottom bar, which starts at y 664 — for the bottom row
 * there is no room below, so she stands in front of it instead.
 */
function walkToBed(state, index) {
  const r = bedRect(index);
  state.gardener.x = r.cx;
  state.gardener.y = Math.min(640, r.y + r.h + 90);
  state.gardener.face = r.cx >= 640 ? 1 : -1;
}

export function attachInput(canvas, state) {
  canvas.addEventListener('pointerdown', (event) => {
    resumeAudio();
    const p = toLogical(canvas, event.clientX, event.clientY);
    // Market orders panel: click an order row to sell from the basket.
    // Rows sit at y 96/118/140 in the 720 layout.
    if (p.x >= 10 && p.x <= 246 && p.y >= 85 && p.y <= 151) {
      const row = Math.floor((p.y - 85) / 22);
      if (row >= 0 && row < 3 && fillOrder(state, row)) sfxCoin();
      return;
    }
    // Tool hotbar (y 674–712 in the 720 layout).
    if (p.y >= 674 && p.y <= 712) {
      for (let i = 0; i < TOOLS.length; i += 1) {
        const x = 560 + i * 92;
        if (p.x >= x && p.x <= x + 84) {
          state.tool = TOOLS[i].id;
          state.gardener.watering = false;
          return;
        }
      }
    }
    // Seed row: click a seed name or its icon to plant that crop next.
    if (p.y >= 668 && p.y <= 696 && p.x >= 78 && p.x <= 510) {
      const held = Object.entries(state.seeds).filter(([, n]) => n > 0).slice(0, 6);
      const i = Math.floor((p.x - 78) / 72);
      if (held[i]) {
        state.selectedCrop = held[i][0];
        state.tool = 'seeds';
        say(state, `${cropById(held[i][0]).name} selected — click a bed to plant.`);
        return;
      }
    }
    const bed = bedAt(p.x, p.y);
    if (bed >= 0) {
      state.selectedBed = bed;
      walkToBed(state, bed);
      const before = state.harvested;
      const coinsBefore = state.coins;
      if (useTool(state, bed)) {
        if (state.tool === 'seeds') sfxPlant(state.beds[bed].stage);
        if (state.tool === 'water') { sfxWater(); sfxBee(); }
        if (state.tool === 'harvest' && state.harvested > before) sfxHarvest(state.coins > coinsBefore + 2);
        if (state.tool === 'harvest' && state.coins > coinsBefore) setHum(true, state.beeMood);
      }
    }
  });

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(canvas, event.clientX, event.clientY);
    const bed = bedAt(p.x, p.y);
    if (bed >= 0) state.selectedBed = bed;
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    resumeAudio();
    const k = event.key.toLowerCase();
    const tool = TOOLS.find((t) => t.key === k);
    if (tool) {
      state.tool = tool.id;
      state.gardener.watering = false;
      return;
    }
    if (k === ' ' || k === 'enter') {
      event.preventDefault();
      if (k === 'enter') {
        nextDay(state);
        sfxDay();
        return;
      }
      const before = state.harvested;
      if (useTool(state, state.selectedBed)) {
        if (state.tool === 'water') sfxWater();
        if (state.tool === 'harvest' && state.harvested > before) sfxHarvest(false);
        if (state.tool === 'seeds') sfxPlant(0);
      }
      return;
    }
    if (k === 'arrowleft' || k === 'a') {
      state.selectedBed = Math.max(0, state.selectedBed - 1);
      moveGardener(state);
    } else if (k === 'arrowright' || k === 'd') {
      state.selectedBed = Math.min(14, state.selectedBed + 1);
      moveGardener(state);
    } else if (k === 'arrowup' || k === 'w') {
      state.selectedBed = Math.max(0, state.selectedBed - 5);
      moveGardener(state);
    } else if (k === 'arrowdown' || k === 's') {
      state.selectedBed = Math.min(14, state.selectedBed + 5);
      moveGardener(state);
    } else if (k === 'q') {
      cycleCrop(state, 1);
    } else if (k === 'e') {
      cycleCrop(state, -1);
    } else if (k === 'h') {
      state.help = !state.help;
    } else if (k === 'm') {
      state.muted = !state.muted;
      setHum(!state.muted, state.beeMood);
      say(state, state.muted ? 'Sound off.' : 'Sound on.');
    } else if (k === 'escape') {
      state.paused = !state.paused;
      state.help = false;
    } else if (k === 'b') {
      buySeeds(state, state.selectedCrop);
    }
  });
}

function moveGardener(state) {
  walkToBed(state, state.selectedBed);
}

function cycleCrop(state, dir) {
  const pool = cropsForSeason(state.season);
  const idx = pool.findIndex((c) => c.id === state.selectedCrop);
  const next = pool[(idx + dir + pool.length) % pool.length];
  state.selectedCrop = next.id;
  state.tool = 'seeds';
  say(state, `${next.name} selected — ${next.blurb}.`);
}
