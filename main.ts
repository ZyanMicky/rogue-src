// Emberfall Spire — hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file to /output (MAKEFUN_OUTPUT_DIR
// locally) and writes dossier.json with the kit's vendored buildDossier.
//
// Dossier note (authored for this entry): the game is a 15-floor roguelike
// deckbuilder — 34 cards, 10 relics, 13 enemy kinds, a two-phase boss, a
// branching map of battle/elite/rest/shop/event rooms, energy-based card
// combat with visible enemy intents, and deterministic seeded runs. The four
// screenshots stage real seeded game states: full combat, the map, a card
// reward, and the boss fight. Source is split by job under game/src/:
// random, cards, enemies, relics, map, combat, art, audio, render, main.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const RUN_SUMMARY = {
  title: 'Emberfall Spire — 15 Floors, 34 Cards, 10 Relics, 1 Boss',
  floors: 15,
  cards: 34,
  relics: 10,
  enemyKinds: 13,
  screenshots: ['1-combat.jpg', '2-map.jpg', '3-reward.jpg', '4-boss.jpg'],
} as const;

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log(`handed in: ${RUN_SUMMARY.title}`);
