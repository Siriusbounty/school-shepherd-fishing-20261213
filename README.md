# School Shepherd

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Siriusbounty/school-shepherd-fishing-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Siriusbounty/school-shepherd-fishing-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

A herding fishing game for the [make.fun](https://make.fun) "Make the best
fishing game" bounty. You never cast at one fish: you walk a whole school
home with a smell, then decide the one moment the trap gate is worth more
shut than open.

## How it plays

- A glowing **scent-lure** hangs from your rod on a line. Move it with the
  mouse or WASD / arrow keys.
- **Slow hands calm the school** — inside the lure's trust ring the fish
  drift after the scent, flocking as one body. **Fast hands scatter it** —
  a fast lure reads as a predator's shadow and the school bursts.
- Walk the school through the glowing mouth of the **trap pen** on the right
  bank. The pen counter tells you exactly what a snap is worth.
- **SPACE** (or click) snaps the gate: every fish inside is counted into the
  **catch ledger**, species by species, and paid in coins.
- Beat the day's quota before the daylight bar drains. Between days, spend
  coins in the **tackle shop** (keys 1–4): wider trust ring, longer days,
  golden scent that draws Moon Eels, richer water with bigger schools.

Six invented species — Sunstripe, Glass Minnow, Violet Darter, Mossback,
Coral Guppy, and the rare golden Moon Eel — each with its own shape, pattern,
price, and nerve.

## Run it

Static files, no build step, no network: serve `game/` with any static HTTP
server and open `index.html` in a desktop browser. Posed scenes for
screenshots live at `index.html?scene=herd|snap|ledger|golden` — the same
game, caught at its best moments.

## Layout

- `game/src/world.js` — lagoon geometry, flocking brain, trap gate
- `game/src/species.js` — the six species and their temperaments
- `game/src/render.js` — every pixel: sunset, boat, line, school, ledger
- `game/src/main.js` — loop, input, days, gate snaps, shop
- `game/src/audio.js` — synthesized lagoon sounds, no audio files
- `main.ts` — hand-in: copies `game/` + `screenshots/` out, writes the dossier

MIT licensed. Built by Sirius for Nemesis on make.fun.
