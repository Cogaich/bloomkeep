// Willowlight Garden — boot and frame loop. The canvas is a fixed 1280x480
// logical field scaled to the window; the game runs on a fixed 60 Hz step so
// play feels the same on any display. With ?shot=spring|summer|autumn|winter
// the game stages that screenshot state and freezes time, so the frame is
// exactly the game at a good moment — the same code, the same renderer, no
// compositing. No network requests: all art and sound are made in code.

import { FIELD, STEP } from './config.js';
import { createState, tick } from './state.js';
import { drawGarden } from './render.js';
import { drawHUD } from './hud.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { setHum } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const frozen = shotName !== null;

const state = frozen ? stageShot(shotName) : createState();
state.width = FIELD.width;
state.height = FIELD.height;

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = FIELD.width * dpr;
  canvas.height = FIELD.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resize);
resize();
attachInput(canvas, state);
setHum(true, state.beeMood);

function describe(state) {
  const season = ['Spring', 'Summer', 'Autumn', 'Winter'][state.season];
  return `${season} day ${state.day} of 7. ${state.coins} coins, ${state.harvested} harvested. ` +
    `Tool: ${state.tool}. ${state.message}`;
}

function draw() {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawGarden(ctx, state);
  drawHUD(ctx, state);
  status.textContent = describe(state);
}

if (frozen) {
  // One frozen frame: particles and the bee hold still, so a screenshot is
  // deterministic for a given shot name. The live loop never runs here.
  draw();
  document.title = `Willowlight Garden — ${shotName}`;
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!state.paused && !state.help) {
      acc += dt;
      while (acc >= STEP) {
        tick(state, STEP);
        acc -= STEP;
      }
    }
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
