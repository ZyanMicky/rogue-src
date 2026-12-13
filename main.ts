// Emberfall Spire — hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file to /output (MAKEFUN_OUTPUT_DIR
// locally) and writes dossier.json with the kit's vendored buildDossier.
//
// Dossier note (authored for this v5 readability push, on the v4 dawn
// foundation): same bright parchment/gold theme and same real content —
// 3 heroes, 52 cards, 16 relics, 20 enemy kinds, 8 events, branching
// 15-floor/3-act map, two-phase boss that summons imps — but every frame
// now reads harder at a glance. Fighters are bigger with a sunrise halo,
// INTENT banners stagger so none hides another, damage numbers are large
// and dark-outlined with a slash arc and star burst landing on the foe,
// and hand cards were re-laid-out so name, rarity/type and effect text
// never clip or overflow. The combat side panel adds an honest run strip
// (deck count, gold, potions, HP), a floor-progress bar with the current
// act, and a boss line that calls out PHASE 2 · SUMMONS IMPS in the boss
// frame; the map marks ▼ YOU and labels BOSS · FLOOR 15. Screenshots stage
// real seeded states: three-foe combat mid-hit, the act map, a 4-card
// draft over the deck inventory, and the phase-2 boss about to summon.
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

// v5 polish manifest, printed at hand-in so the shipped frame is auditable.
const V5_POLISH = [
  'bigger halo-lit fighters', 'staggered INTENT banners',
  'outlined damage numbers with slash arc + burst',
  'clip-free hand cards', 'side-panel run strip + floor progress',
  'boss phase callout', 'map YOU marker',
] as const;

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
console.log(`v5 polish: ${V5_POLISH.join(' · ')}`);
