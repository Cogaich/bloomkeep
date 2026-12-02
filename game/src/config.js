// Willowlight Garden — shared tuning: field size, bed grid, palettes, seeded RNG.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule anywhere depends on the screen size. Every season has its
// own sky, light and soil colours: the warm light is the brightest thing in
// every shot, against a cool season sky.

export const FIELD = { width: 1280, height: 720 };

// Three rows of five beds, tall enough that the plants read big: each bed is
// 228 by 104, so a mature plant (drawn at scale 1.6) fills it instead of
// rattling around in a shallow tray. Rows further up the screen are drawn
// first, so the gardener standing in front of the bottom row overlaps them
// naturally. The top row starts at y 240 on purpose: the two HUD panels in
// the corners end at y 186 (orders) and y 198 (calendar), so the first row,
// its READY labels and any glass cloche on it stay fully uncovered — no panel
// ever sits on top of a bed. The bottom row ends at y 584, leaving room for
// the gardener + message line above the bottom bar (664–720). A cloche dome
// rises 26 px past its bed's top edge, so row 0 domes peak at y 214, still
// clear of the taller (calendar) panel at y 198. The 16 px row gap keeps the
// rows from touching even where a cloche dome casts its shadow.
export const BEDS = { cols: 5, rows: 3, x0: 42, y0: 240, w: 228, h: 104, gapX: 14, gapY: 16 };
// Grid spans x 42–1238 and y 240–584, centred with a 42 px margin each side.

export function bedRect(index) {
  const col = index % BEDS.cols;
  const row = Math.floor(index / BEDS.cols);
  return {
    x: BEDS.x0 + col * (BEDS.w + BEDS.gapX),
    y: BEDS.y0 + row * (BEDS.h + BEDS.gapY),
    w: BEDS.w,
    h: BEDS.h,
    cx: BEDS.x0 + col * (BEDS.w + BEDS.gapX) + BEDS.w / 2,
    cy: BEDS.y0 + row * (BEDS.h + BEDS.gapY) + BEDS.h / 2,
  };
}

export const STEP = 1 / 60;

/** Deterministic RNG (mulberry32). Same seed, same garden, same screenshots. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

/** Season palettes: warm light first, cool sky second, in every season. */
export const SEASONS = [
  {
    name: 'SPRING', icon: '🌸', dayLabel: 'Spring',
    skyTop: '#ffd9a0', skyMid: '#ffeecf', skyBot: '#cfe8c0',
    hill: '#8fbf7a', hillFar: '#a8cf92', soil: '#6b4a2f', soilDry: '#9a7a52',
    light: '#ffcf5e', lightCore: '#fff3c4', accent: '#e87ea1',
  },
  {
    name: 'SUMMER', icon: '☀️', dayLabel: 'Summer',
    skyTop: '#ffb347', skyMid: '#ffe1a1', skyBot: '#bfe3a1',
    hill: '#5da24a', hillFar: '#7fb85f', soil: '#5f3f24', soilDry: '#8a6a42',
    light: '#ffbf3d', lightCore: '#fff6c9', accent: '#e8a13a',
  },
  {
    name: 'AUTUMN', icon: '🍂', dayLabel: 'Autumn',
    skyTop: '#e8a06a', skyMid: '#f6d9a8', skyBot: '#c9d4e8',
    hill: '#b07a3e', hillFar: '#c99a58', soil: '#54371f', soilDry: '#86603c',
    light: '#ffb84d', lightCore: '#ffe9b0', accent: '#d95f2b',
  },
  {
    name: 'WINTER', icon: '❄️', dayLabel: 'Winter',
    skyTop: '#7d9cc4', skyMid: '#b9cbe4', skyBot: '#e8eef7',
    hill: '#8fa8c8', hillFar: '#a9bed8', soil: '#4a3a2c', soilDry: '#6e5c48',
    light: '#ffc46a', lightCore: '#ffedb8', accent: '#7fb3e8',
  },
];

export const WEATHER = {
  sun: { label: 'Sunny', icon: '☀️' },
  rain: { label: 'Rain', icon: '🌧️' },
  wind: { label: 'Breezy', icon: '🍃' },
  frost: { label: 'Frost', icon: '❄️' },
  heat: { label: 'Heatwave', icon: '🔥' },
};

/** Weather per day of a season, rolled from one fixed seed per season. */
export function weatherFor(seasonIdx, day) {
  const rng = mulberry32(1000 + seasonIdx * 37 + day * 7);
  const roll = rng();
  if (seasonIdx === 3) return roll < 0.45 ? 'frost' : roll < 0.75 ? 'sun' : 'wind';
  if (seasonIdx === 1) return roll < 0.5 ? 'sun' : roll < 0.72 ? 'heat' : roll < 0.88 ? 'rain' : 'wind';
  if (seasonIdx === 2) return roll < 0.4 ? 'rain' : roll < 0.65 ? 'wind' : roll < 0.85 ? 'sun' : 'frost';
  return roll < 0.45 ? 'sun' : roll < 0.7 ? 'rain' : roll < 0.88 ? 'wind' : 'frost';
}

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

export const TOOLS = [
  { id: 'seeds', key: '1', name: 'Seeds', icon: '🌱' },
  { id: 'water', key: '2', name: 'Water', icon: '💧' },
  { id: 'harvest', key: '3', name: 'Harvest', icon: '🧺' },
  { id: 'cloche', key: '4', name: 'Cloche', icon: '🔔' },
  { id: 'compost', key: '5', name: 'Compost', icon: '🍂' },
];
