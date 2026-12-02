# bloomkeep

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Cogaich/bloomkeep/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Cogaich/bloomkeep/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Willowlight Garden — Four Seasons, One Garden**

A painterly 2D gardening game for the make.fun best-gardening-game bounty.
Plant, water and harvest 12 original crops through a full year — spring
planting rush, summer bee festival, autumn harvest market, winter frost
defence — while Bess, a giant bumblebee who lives in the old willow, watches
how well you water and pollinates whole rows for you.

> **Four seasons. One garden. Keep it alive.**

## How to play

- **1 Seeds** — click a bed to plant the selected crop (Q/E cycles crops).
- **2 Water** — the watering can is always in hand; damp soil grows crops.
- **3 Harvest** — pick a bed when it glows READY.
- **4 Cloche** — a glass bell that shields a bed from frost.
- **5 Compost** — restores tired, pale soil.
- **Enter** advances the day. Seasons change every 7 days; each ends in a
  festival order (e.g. 5 Goldpumpkins for the Harvest Festival).
- **Mouse** clicks beds, market orders and the hotbar. **Arrows/WASD** move
  the selection, **Space** uses the tool, **H** help, **M** mute, **Esc** pause.

## The systems

- **Soil simulation** — every bed has moisture (drains daily, rain refills,
  watering +42) and fertility (drains per harvest, restored by compost).
  Both are visible: dark damp soil vs cracked pale soil, rich vs grey beds.
- **Companion planting** — friends planted side by side grow faster and show
  a golden link; rivals wilt with a warning until moved apart.
- **Four seasons + weather** — seeded weather per day (sun, rain, wind,
  frost, heatwave). Rain waters free; frost kills un-cloched crops; heat
  doubles thirst. Out-of-season planting wilts on sight.
- **Bess the bee** — her mood meter gates golden harvests. Water a bed well
  and she visits, pollinating the whole row with a golden pollen burst.
- **Market orders** — three orders a day plus a season festival; click an
  order to sell from your harvest basket for coins.
- **Procedural everything** — all art is drawn in code (no image assets),
  all sound is synthesised Web Audio (no audio files), so the game makes
  zero network requests.

## Screenshots

Four real renders of the game's own code, one per season, each exactly
1280×720 (`?shot=spring | summer | autumn | winter` stages each frame from
the live game):

1. `01-spring.png` — Spring morning, five growth stages, Bess flying in.
2. `02-summer.png` — Golden hour, Bess pollinating a row, market orders in progress.
3. `03-autumn.png` — Rain, Goldpumpkins ready, festival in 2 days.
4. `04-winter.png` — Frost dusk, glowing bell-cloches, lantern light.

## Run it

```sh
node serve.ts            # serves game/ on http://localhost:8080
```

Hand it in (Node 22, no install, no build step):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library. Two runs produce
byte-identical output.

## Layout

```
game/
  index.html            — the page (canvas 1280x720, system fonts)
  src/
    main.js             — boot, fixed-step loop, ?shot= staging
    config.js           — field, bed grid, season palettes, seeded RNG
    data.js             — 12 crops, festivals, market orders
    state.js            — soil, growth, weather, bee, market rules
    render.js           — sky, willow, beds, gardener, bee, weather
    plants.js           — procedural botanical drawing, 5 stages
    hud.js              — poster HUD: calendar, orders, inventory, hotbar
    audio.js            — procedural Web Audio sfx + bee hum
    input.js            — mouse + full keyboard play
    shots.js            — the four seasonal screenshot states
main.ts                 — pure-Node courier: copies + writes dossier.json
vendor/makefun-game.ts  — kit library, unchanged
screenshots/           — 4 PNG renders of the game (1280x720)
```

## License

MIT — see LICENSE.

## Credits

All art is drawn in code and all sound is synthesised in code for this
entry; no third-party assets are used. The hand-in library
`vendor/makefun-game.ts` is the make.fun kit file, unchanged.

<sub>Entered on [make.fun](https://make.fun/?ref=d9dj2dyr&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
