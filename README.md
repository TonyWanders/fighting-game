# Ember Clash — a two-player fighting game

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/TonyWanders/fighting-game/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/TonyWanders/fighting-game/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

**Ember Clash** is an original two-player fighting game that runs offline in a
desktop browser from static files. Two fighters share one screen on an
ember-lit isle arena at dusk: health bars, a 60-second timer, rounds first to
two, punches, kicks, low attacks, blocks, jumps and a meter-powered special
move for each fighter.

## Fighters

- **Kira, Ember Dancer** — fast striker, blazing dash special.
- **Bramm, Stone of the Isles** — slow, heavy, quake slam special.
- **Zephyr, Wind of the Peaks** — long reach, gale sweep special.
- **Volt, Spark of the Storm** — lightning quick, storm lunge special.

## Controls

- **Player 1:** A/D move, W jump, S block, F punch, G kick, H special.
- **Player 2:** Arrow keys move/jump/block, `,` punch, `.` kick, `/` special.
- **Mouse:** click menu buttons and fighter portraits. M toggles music.
  Esc returns to the menu. Holding back also blocks; punching while
  blocking throws a low attack.

## Modes

- **2 Players** — same keyboard, first to two rounds.
- **VS CPU** — practice duel against a computer opponent.
- Hitstop, knockback, block stun, hit sparks, screen shake, slow-motion K.O.
  and a synthesized soundtrack (WebAudio, no audio files).

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no libraries. `game/index.html` opens
in desktop Chrome and plays from its own files.

## Layout

- `game/` — the playable game (`index.html` + `src/` modules).
- `screenshots/` — 3–4 real renders of the game's own code.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.

Built for the [make.fun bounty "Make the best two-player fighting game"](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200) ($100, 29–30 Nov 2026).
