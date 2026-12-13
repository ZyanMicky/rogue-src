// Enemy roster: 19 regular/elite foes plus the two-phase boss, each with an intent pattern.
// Intent kinds: attack (damage), defend (block), buff (strength), debuff (weak/frail/vuln).
export const ENEMY_TYPES = {
  'ash-rat':      { name:'Ash Rat', hp:22, kind:'beast', hue:28, moves:[['attack',6],['attack',7],['buff',2]] },
  'cinder-imp':   { name:'Cinder Imp', hp:26, kind:'imp', hue:12, moves:[['attack',8],['debuff',1],['attack',9]] },
  'bone-acolyte': { name:'Bone Acolyte', hp:30, kind:'cultist', hue:270, moves:[['buff',3],['attack',9],['attack',11]] },
  'rust-golem':   { name:'Rust Golem', hp:44, kind:'golem', hue:24, moves:[['defend',10],['attack',12],['attack',14]] },
  'thorn-witch':  { name:'Thorn Witch', hp:34, kind:'witch', hue:130, moves:[['debuff',2],['attack',10],['defend',8]] },
  'ember-hound':  { name:'Ember Hound', hp:32, kind:'beast', hue:6, moves:[['attack',7],['attack',7],['attack',13]] },
  'glass-wraith': { name:'Glass Wraith', hp:36, kind:'wraith', hue:195, moves:[['attack',11],['debuff',1],['attack',13]] },
  'magma-brute':  { name:'Magma Brute', hp:58, kind:'golem', hue:2, moves:[['attack',15],['defend',12],['attack',17]] },
  'void-oracle':  { name:'Void Oracle', hp:40, kind:'cultist', hue:285, moves:[['debuff',2],['buff',2],['attack',14]] },
  'dusk-knight':  { name:'Dusk Knight', hp:52, kind:'knight', hue:250, moves:[['defend',12],['attack',13],['attack',16]] },
  'pyre-serpent': { name:'Pyre Serpent', hp:64, kind:'serpent', hue:36, moves:[['attack',12],['buff',2],['attack',18]] },
  'iron-warden':  { name:'Iron Warden', hp:72, kind:'knight', hue:210, moves:[['defend',16],['attack',15],['attack',19]] },
  'ash-spider':   { name:'Ash Spider', hp:28, kind:'spider', hue:280, moves:[['attack',7],['debuff',1],['attack',10]] },
  'ember-bat':    { name:'Ember Bat', hp:20, kind:'bat', hue:18, moves:[['attack',5],['attack',6],['buff',2]] },
  'cinder-slime': { name:'Cinder Slime', hp:38, kind:'slime', hue:90, moves:[['defend',8],['attack',9],['attack',11]] },
  'bone-skeleton':{ name:'Bone Skeleton', hp:34, kind:'skeleton', hue:45, moves:[['attack',9],['defend',9],['attack',12]] },
  'chest-mimic':  { name:'Chest Mimic', hp:56, kind:'mimic', hue:38, moves:[['attack',13],['buff',2],['attack',16]] },
  'storm-harpy':  { name:'Storm Harpy', hp:42, kind:'wraith', hue:160, moves:[['attack',11],['attack',8],['debuff',2]] },
  'obsidian-judge':{ name:'Obsidian Judge', hp:78, kind:'knight', hue:275, moves:[['debuff',2],['attack',16],['defend',14],['attack',20]] },
  'spire-tyrant': { name:'🔥 THE SPIRE TYRANT', hp:128, kind:'boss', hue:0, moves:[['attack',14],['buff',3],['attack',18],['summon',1],['defend',16]] },
};
export function makeEnemy(typeId, rng, floor = 1, ascension = 0) {
  const t = ENEMY_TYPES[typeId];
  const scale = Math.min(1.12, 0.88 + Math.max(0, floor - 4) * 0.035); // capped: boss stays fair
  const hp = Math.round(t.hp * scale * (1 + ascension * 0.08)) + rng.int(0, 5);
  return {
    typeId, name:t.name, kind:t.kind, hue:t.hue, hp, maxHp:hp, block:0,
    strength:0, vuln:0, weak:0, poison:0, frail:0,
    moveIndex: rng.int(0, t.moves.length - 1), moves:t.moves, phase:1,
  };
}
export function currentIntent(enemy) {
  let [kind, value] = enemy.moves[enemy.moveIndex % enemy.moves.length];
  if (enemy.typeId === 'spire-tyrant' && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase = 2;
    if (kind === 'attack') value += 6;
  }
  if (kind === 'attack') value = Math.max(0, value + enemy.strength);
  return { kind, value };
}
export function intentLabel(enemy) {
  const { kind, value } = currentIntent(enemy);
  if (kind === 'attack') return `INTENT: ⚔ ATTACK ${value}`;
  if (kind === 'defend') return `INTENT: 🛡 DEFEND ${value}`;
  if (kind === 'buff') return `INTENT: ⬆ BUFF +${value} STR`;
  if (kind === 'summon') return 'INTENT: 👹 SUMMON IMP';
  return `INTENT: 🌙 DEBUFF ${value}`;
}
export function encounterFor(floor, nodeType, rng, ascension = 0) {
  if (nodeType === 'boss') return [makeEnemy('spire-tyrant', rng, floor, ascension), makeEnemy('cinder-imp', rng, floor, ascension)];
  if (nodeType === 'elite') {
    const pool = floor < 8 ? ['pyre-serpent','dusk-knight','chest-mimic'] : ['iron-warden','pyre-serpent','magma-brute','obsidian-judge','chest-mimic'];
    return [makeEnemy(rng.pick(pool), rng, floor, ascension)];
  }
  const early = ['ash-rat','cinder-imp','bone-acolyte','ember-hound','ember-bat','ash-spider'];
  const mid = ['rust-golem','thorn-witch','glass-wraith','ember-hound','cinder-slime','bone-skeleton','ash-spider'];
  const late = ['magma-brute','void-oracle','dusk-knight','glass-wraith','storm-harpy','bone-skeleton','cinder-slime'];
  const pool = floor <= 4 ? early : floor <= 9 ? mid : late;
  const count = floor <= 3 ? 1 : rng.chance(0.5) ? 2 : rng.chance(0.18) ? 3 : 1;
  return Array.from({ length: count }, () => makeEnemy(rng.pick(pool), rng, floor, ascension));
}
