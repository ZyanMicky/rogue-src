// Emberfall Spire — hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file to /output (MAKEFUN_OUTPUT_DIR
// locally) and writes dossier.json with the kit's vendored buildDossier.
//
// Dossier note (authored for this v4 dawn push): the whole game was re-lit —
// bright parchment, gold and sunrise blue instead of the dark-purple look, so
// it stands apart from the field and every label reads as dark ink on cream.
// The combat frame now carries the full checklist at once: big expressive
// hero and foes with INTENT banners and damage numbers, a 6-card HAND with
// ENERGY orb and draw/discard/exhaust piles, a side panel with the branching
// mini-MAP (boss marked on floor 15, you in red), the floor/boss indicator
// and every RELIC listed by name. Content is unchanged and real: 3 heroes
// with distinct starter decks and passives, 52 cards, 16 relics, 20 enemy
// kinds, 8 events, ascension levels, deck inventory, two-phase boss that
// summons imps, 15 floors in 3 acts, deterministic seeded runs. Screenshots
// stage real seeded states: three-foe combat, the act map, a 4-card draft
// over the deck inventory, and the phase-2 boss about to summon.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const RUN_SUMMARY = {
  title: 'Emberfall Spire: Dawn Climb — 3 Heroes, 52 Cards, 16 Relics, 20 Foes, 8 Events, Branching Map, 2-Phase Boss, 15 Floors',
  floors: 15,
  cards: 52,
  relics: 16,
  enemyKinds: 20,
  screenshots: ['1-combat.jpg', '2-map.jpg', '3-reward.jpg', '4-boss.jpg'],
  heroes: 3,
  events: 8,
  acts: 3,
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
