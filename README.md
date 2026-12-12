# 🔥 Emberfall Spire — 15 Floors, 34 Cards, 10 Relics, 1 Boss

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ZyanMicky/rogue-src.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?ref=3p4skphc)

A complete roguelike deckbuilder in the browser: climb a branching **15-floor map**
(battle ⚔️ / elite 💀 / rest 🔥 / shop 🪙 / event ❓ / boss 👹), draft from **34 cards**
(attack/skill/power, three rarities, upgrades), collect **10 relics**, and read every
enemy **INTENT** before it lands. Turn-based combat with a big ⚡ ENERGY counter,
draw/discard/exhaust piles, Block, Vulnerable, Weak, Frail, Poison and Strength —
ending in a two-phase boss fight against the Spire Tyrant. Runs are deterministic
from a seed (`?seed=123`), and `?shot=combat|map|reward|boss` stages seeded scenes.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no network: plain static files under `game/`, split by job in
`game/src/` (random, cards, enemies, relics, map, combat, art, audio, render, main).

## Controls

- 🖱️ Click cards, enemies (target), and glowing map rooms
- `1`–`9` play a card from hand · `Enter` end turn · `M` map

Hand in the entry with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---
Built for [make.fun](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?ref=3p4skphc) · ref=3p4skphc
