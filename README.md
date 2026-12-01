# Sunroot Hollow — a sunny gardening game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Berthold-tech/gardening-game-sunroot-hollow/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Berthold-tech/gardening-game-sunroot-hollow/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A bright 2D gardening game for the [make.fun "Make the best gardening game" bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Tend 20 beds across 28 days and four seasons in a sunny valley: plant, water, harvest, sell, and buy more seeds before winter ends the year.

## How to play

- **Plant** — pick a seed in the seed inventory (click, or keys 4–8), then click an empty bed. Tool 1.
- **Water** — the watering can (tool 2, or key W). Wet soil carries over between days; dry soil stops growth. Rain sometimes waters everything for free.
- **Harvest** — when a crop says READY, switch to the harvest tool (3, or key H) and click it. It lands in your harvest basket.
- **Sell & buy** — sell the basket for coins, then spend coins in the seed shop (S) on more seeds.
- **End Day** — button or key E. Watered crops grow overnight. Each season lasts 7 days; in-season crops grow **2× faster**. Only cold-hardy radish and carrot grow in winter, and slowly.
- **Win the year** — after Day 28 (end of winter) your final score is coins + harvest value. Press R to play again.

### Crops

| Crop | Days | Seed | Sells | Best season |
| --- | --- | --- | --- | --- |
| Radish | 1 | $2 | $6 | Spring, Winter |
| Carrot | 2 | $3 | $10 | Spring, Autumn, Winter |
| Sunflower | 2 | $4 | $12 | Summer |
| Tomato | 3 | $5 | $18 | Summer |
| Pumpkin | 4 | $6 | $30 | Autumn |

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network, no assets: all art is procedural canvas and all sound is synthesized WebAudio. Node 22, standard library only.

## Files

- `game/index.html` + `game/src/*.js` — the game (config, random, input, audio, crops, soil, seasons, shop, render, shots, main)
- `main.ts` — copies `game/` and `screenshots/` to the output dir and writes `dossier.json`
- `serve.ts` — tiny static server for local play
- `vendor/makefun-game.ts` — vendored make.fun dossier library (unmodified)
