# 🌅 Emberfall Spire: Dawn Climb — 3 Heroes, 52 Cards, 16 Relics, 20 Foes, 8 Events, Branching Map, 2-Phase Boss, 15 Floors

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ZyanMicky/rogue-src/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ZyanMicky/rogue-src/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser, lit like sunrise — bright
parchment and gold, with the branching mini-map, boss marker and labelled
relic list inside every combat frame. The v5 readability pass adds bigger
halo-lit fighters, staggered INTENT banners, outlined damage numbers with a
slash arc and burst, clip-free hand cards, a side-panel run strip
(deck/gold/potion/HP) with floor progress, and a boss PHASE 2 callout. Pick **1 of 3 heroes** (Ember
Knight / Ash Witch / Iron Warden, each with its own starter deck and passive),
climb a branching **15-floor, 3-act map** (battle ⚔️ / elite 💀 / rest 🔥 /
shop 🪙 / event ❓ / boss 👹), draft from **52 cards** (attack/skill/power, three
rarities, upgrades, combo/execute/thorns), collect **16 relics**, brave **8
events**, and read every enemy **INTENT** (attack/defend/buff/debuff/summon)
before it lands. Turn-based combat with a big ⚡ ENERGY counter,
draw/discard/exhaust piles, Block, Vulnerable, Weak, Frail, Poison, Thorns and
Strength — ending in a two-phase boss fight against the Spire Tyrant, who
summons imps at half HP. Optional **Ascension** levels harden foes for +gold.
Runs are deterministic from a seed (`?seed=123`); `?shot=combat|map|reward|boss`
stages seeded scenes, `D` opens the deck inventory.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no network: plain static files under `game/`, split by job in
`game/src/` (random, cards, enemies, relics, map, combat, art, audio, render, main).

## Controls

- 🖱️ Click cards, enemies (target), and glowing map rooms
- `1`–`9` play a card from hand · `Enter` end turn · `D` deck inventory · `M` map

Hand in the entry with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---
Built for [make.fun](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600?ref=3p4skphc) · ref=3p4skphc
