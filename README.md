# Oasis Bloom — a desert garden game

[![bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Nadanese93/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Nadanese93/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An entry for the [Make the best gardening game](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty on [make.fun](https://make.fun) — $100 prize, top 50 paid.

## The game

Tend a small oasis in the sand: date palms, figs, cacti and succulents around a
turquoise spring. Water is precious — the deep well refills slowly, so every
watering is a real choice: deep-rooted date palms sip slowly while thirsty
sand melons drink every day. Three seasons in nine days: Dry, Bloom (harvests
pay +50%), and Sandstorm, which withers young unwatered shoots. Traders visit
the market with orders — deliver harvests for coins and spend them in the seed
shop. The slowest, richest crop is the Desert Fig: five days to ripen, so a
fig sown on day 1–2 ripens in Bloom season, while one sown late ripens into
the sandstorm — plant now, or plant what the season rewards?

**One rule: water wisely, harvest before the sandstorm.**

- 12 beds, 6 crops on different schedules (Desert Rose 1 day, Prickly Pear 2,
  Oasis Herb 2, Sand Melon 3, Date Palm 4, Desert Fig 5) with different thirst and value
- Market orders: three traders want specific harvests by a deadline and pay
  coins on delivery (Herb ×3 → 30c by day 6, Melon ×2 → 28c by day 8,
  Fig ×2 → 45c by day 9); unfilled orders expire
- Seed shop: buy one seed of any crop for coins (Rose 2c … Fig 8c)
- Water and soil moisture carry between days; the well refills +3 each morning
- Seed + harvest inventory, season calendar, score, water and hearts on screen
- Title screen, end-of-season screen with final harvest score, instant restart
- Keyboard + mouse: click a bed to plant / water / harvest, 1–6 pick seeds,
  click a trader's order to deliver, click a seed-shop price to buy,
  Space ends the day, R restarts, M mutes
- WebAudio-synthesized sound only — no audio files, no network, all art and
  names original

## Play it

```sh
node tools/serve.mjs 8899
# open http://127.0.0.1:8899
```

## Screenshots

Real browser renders of the game's own code (headless Chromium, fixed seed):

```sh
node tools/shots.mjs        # renders tools/png/*.png from ?shot= states
python3 tools/to-jpeg.py    # converts to screenshots/*.jpg (1280x720, <=256 KiB)
```

1. `1-cover.jpg` — title screen
2. `2-play.jpg` — mid-game: beds at several growth stages, watering can in
   hand, seed + harvest inventory, season calendar, market orders + seed shop
3. `3-action.jpg` — watering close-up
4. `4-end.jpg` — end of season with final harvest score

## Hand in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts   # copies game/ + screenshots/, writes out/dossier.json
```

## Layout

```
main.ts            entry point: copies game/ + screenshots/ to /output, writes dossier.json
vendor/            make.fun's dossier library (byte-identical kit copy)
game/
  index.html       page shell
  style.css        page shell styling
  src/
    data.js        crops, seasons, tuning
    rng.js         seeded random numbers
    state.js       game state and rules (plant / water / harvest / end day)
    audio.js       WebAudio-synthesized sound effects and music
    render.js      all canvas drawing (title, garden, HUD, end screen)
    input.js       mouse + keyboard input
    main.js        boot, shot states, game loop
tools/
  serve.mjs        tiny static server for local play
  shots.mjs        headless-Chromium screenshot renderer
  shots.json       the four deterministic ?shot= states
  to-jpeg.py       PNG to JPEG converter for screenshots/
```

## License

MIT — see [LICENSE](LICENSE).
