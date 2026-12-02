// Willowlight Garden — the catalogue: 12 original crops, 5 growth stages each,
// seasons, companions and the daily market. All names are invented here; nothing
// is borrowed from a commercial game. A crop's look is decided by its colours and
// its fruit shape, so every stage reads at thumbnail size by size + colour +
// silhouette, never by a number alone.

export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Blooming', 'Ready'];
// Stage 4 is the only one that pays: a bed glows and reads READY on screen.

/**
 * Crop fields: id, name, leaf colour, flower/fruit colour, fruit shape
 * ('round' | 'long' | 'cluster' | 'head'), days to mature, seasons it grows
 * in (0 spring, 1 summer, 2 autumn, 3 winter), coin value, companion id it
 * loves, rival id it wilts beside.
 */
export const CROPS = [
  { id: 'sunpetal', name: 'Sunpetal', leaf: '#3f8f3a', bloom: '#ffd23d', shape: 'round', days: 3, seasons: [0, 1], value: 12, friend: 'cloudbean', rival: 'moonradish', blurb: "Bess's favourite" },
  { id: 'moonradish', name: 'Moonradish', leaf: '#5a7d4a', bloom: '#e8e4f2', shape: 'round', days: 2, seasons: [0, 2], value: 8, friend: 'sunpetal', rival: 'ember', blurb: 'Fast, loves shade' },
  { id: 'ember', name: 'Ember Tomato', leaf: '#2f7a2e', bloom: '#e8482e', shape: 'round', days: 4, seasons: [1], value: 16, friend: 'moonradish', rival: 'rainlettuce', blurb: 'Thirsty in heat' },
  { id: 'cloudbean', name: 'Cloudbean', leaf: '#4a9a4a', bloom: '#bfe3ff', shape: 'long', days: 4, seasons: [0, 1], value: 14, friend: 'sunpetal', rival: 'goldpumpkin', blurb: 'Climbs high' },
  { id: 'goldpumpkin', name: 'Goldpumpkin', leaf: '#3a7a30', bloom: '#ff9a1f', shape: 'round', days: 6, seasons: [1, 2], value: 28, friend: 'lantern', rival: 'cloudbean', blurb: 'Festival crop' },
  { id: 'frostberry', name: 'Frostberry', leaf: '#3d6b52', bloom: '#7fb3e8', shape: 'cluster', days: 5, seasons: [2, 3], value: 20, friend: 'snowpea', rival: 'ember', blurb: 'Cold-hardy' },
  { id: 'rainlettuce', name: 'Rainlettuce', leaf: '#7cc46a', bloom: '#cfe8a8', shape: 'head', days: 2, seasons: [0, 2], value: 7, friend: 'starcarrot', rival: 'ember', blurb: 'Rain waters it free' },
  { id: 'starcarrot', name: 'Starcarrot', leaf: '#4a8f3a', bloom: '#ff8c2e', shape: 'long', days: 3, seasons: [0, 1, 2, 3], value: 10, friend: 'rainlettuce', rival: 'royal', blurb: 'Market favourite' },
  { id: 'honeymelon', name: 'Honeymelon', leaf: '#3f8f3a', bloom: '#ffc93d', shape: 'round', days: 5, seasons: [1], value: 24, friend: 'sunpetal', rival: 'frostberry', blurb: 'Bee-boosted, golden' },
  { id: 'lantern', name: 'Lantern Pepper', leaf: '#2f7a2e', bloom: '#ff6a2e', shape: 'long', days: 4, seasons: [1, 2], value: 18, friend: 'goldpumpkin', rival: 'moonradish', blurb: 'Glows at dusk' },
  { id: 'snowpea', name: 'Snowpea', leaf: '#5a9a6a', bloom: '#e8f4ff', shape: 'long', days: 3, seasons: [3], value: 13, friend: 'frostberry', rival: 'honeymelon', blurb: 'Winter staple' },
  { id: 'royal', name: 'Royal Artichoke', leaf: '#4a7a52', bloom: '#9a7fd0', shape: 'head', days: 7, seasons: [0, 1, 2], value: 34, friend: 'starcarrot', rival: 'starcarrot', blurb: 'Slow prestige prize' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function cropsForSeason(seasonIdx) {
  return CROPS.filter((c) => c.seasons.includes(seasonIdx));
}

/** The season festival: the big order that closes each season. */
export const FESTIVALS = [
  { crop: 'sunpetal', qty: 6, reward: 90, name: 'Blossom Festival' },
  { crop: 'goldpumpkin', qty: 5, reward: 140, name: 'Sun Festival' },
  { crop: 'goldpumpkin', qty: 5, reward: 150, name: 'Harvest Festival' },
  { crop: 'frostberry', qty: 6, reward: 130, name: 'Lantern Festival' },
];

/** Starting seed pouch: enough of the season's crops to plant the first beds. */
export function startingSeeds() {
  const seeds = {};
  for (const c of CROPS) seeds[c.id] = 0;
  seeds.sunpetal = 6;
  seeds.moonradish = 5;
  seeds.rainlettuce = 5;
  seeds.starcarrot = 5;
  seeds.cloudbean = 4;
  seeds.ember = 3;
  return seeds;
}

/** Three daily market orders, rolled from the season + day so they are fixed. */
export function ordersFor(seasonIdx, day) {
  let a = (9000 + seasonIdx * 131 + day * 17) >>> 0;
  const rng = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pool = cropsForSeason(seasonIdx);
  const used = new Set();
  const orders = [];
  for (let i = 0; i < 3; i += 1) {
    let crop = pool[Math.floor(rng() * pool.length)];
    let guard = 0;
    while (used.has(crop.id) && guard < 12) {
      crop = pool[Math.floor(rng() * pool.length)];
      guard += 1;
    }
    used.add(crop.id);
    const qty = 2 + Math.floor(rng() * 3);
    orders.push({ crop: crop.id, qty, reward: crop.value * qty + 6, done: false });
  }
  return orders;
}
