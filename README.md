[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Nugroho281/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Nugroho281/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# Warung Senja — Kopi untuk Si Penunggu

A complete, original point and click game for make.fun's **"Make the best point
and click game"** bounty ($100). It runs offline in a desktop browser from its
own static files — no network request, no library, no build step.

## The game

Hujan turun di luar, lampu menyala di dalam. Moka, a cat barista, runs a small
warung kopi at dusk. Three customers arrive, one at a time, each with an order
that must be read from what they say — not by combining everything with
everything:

1. **Pak Darto** wants his black coffee, strong and unsweetened — brew the
   beans in the cezve and serve it.
2. **Sari** heard from Pak Darto that the coffee here is the best, and wants
   hers sweet — brew black coffee, then pour in the condensed milk.
3. **Si Penunggu**, who has waited here since before the warung had a name,
   wants the same coffee Susi had — and the old radio playing. Coffee at dusk
   needs a song.

Serve all three and the warung closes warm: 3 of 3 customers go home happy.

## How to play

- **Click a hotspot** — the coffee machine, the sugar jar, the old radio, the
  rainy window, the customer — and Moka walks over and uses it at once.
- **Click an inventory item** to pick it up, then click where it belongs:
  beans → machine to brew, milk → the cup to sweeten it, cup → customer to
  serve.
- **Click the dialogue line** to read it through. The customers remember each
  other: Sari quotes Pak Darto, and the Penunggu asks for what the other two
  had.
- **Hover** anything usable: the cursor turns into a pointer and a label says
  what answers back.
- **Space / Enter** starts the game; clicking anywhere on the title screen
  does the same.

## Run it

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome and play. `?seed=N` fixes the
rain and steam; `?shot=cover|brew|serve|end&seed=7` stages the four
screenshots in `screenshots/` (see `shots.json`).

## Files

- `game/index.html` — the page; loads `game/src/main.js` as a module.
- `game/src/config.js` — canvas size, palette, hotspot geometry.
- `game/src/random.js` — the seeded random generator behind the rain.
- `game/src/story.js` — the three customers, their orders and lines.
- `game/src/world.js` — the rules: walking, brewing, serving, dialogue.
- `game/src/render.js` — the painter: the whole warung is drawn here.
- `game/src/input.js` — mouse, hover and keyboard.
- `game/src/audio.js` — sound, synthesized with WebAudio (no audio files).
- `game/src/shots.js` — the deterministic screenshot scenes.
- `game/src/main.js` — boot and the one game loop.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` (see `vendor/makefun-game.ts`).

## License

MIT — see `LICENSE`.
