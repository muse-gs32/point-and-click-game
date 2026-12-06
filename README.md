# The Last Light of Gullrock

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/muse-gs32/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/muse-gs32/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure that plays offline in a
desktop browser from static files. Built for the make.fun bounty
"Make the best point and click game" (`best-point-and-click-game-20261206-2000`):
https://make.fun/bounty/best-point-and-click-game-20261206-2000

## Play

Serve the repo root (`node serve.ts`, then open http://localhost:8080) or
open `game/index.html` through any static server. No build step, no network
requests, no assets to download — every scene is painted in code and every
sound is synthesized.

- **Click** to walk; **click a glowing hotspot** to explore it
- **Click a pocket item**, then click where it belongs (or keys **1–6**)
- **H** hint, **M** mute, **Space** advance dialogue, **Esc** put item away

## The game

Dusk, a rising storm, and the Gullrock light dark. The keeper is on the
mainland; you are Wren, the apprentice, and the evening ferry steers by
your lamp. Three painted scenes — the harbour dock, the keeper's cottage,
the lamp room — one chain of story puzzles: an old gull who watches
everything, a cat asleep on the one rug that matters, and a lamp that wants
oil, winding, an open shutter and a match, in the order the keeper's note
spells out. NPCs remember what you did, every hotspot answers, the
objective line always knows the next step, and the ending times your
lighting.

## Layout

- `game/index.html` — page shell
- `game/src/main.js` — engine: walking, dialogue, inventory, objectives, hints
- `game/src/scenes.js` — painted backdrops, Wren, item icons, hotspot layout
- `game/src/story.js` — items, puzzle chain, dialogue, NPC memory
- `game/src/audio.js` — synthesized ambience and effects (WebAudio)
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders of the game (`?shot=` presets)
