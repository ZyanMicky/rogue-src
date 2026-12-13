// The full card pool: 52 distinct cards across Attack / Skill / Power and three rarities.
// Effects are data, so combat.js resolves every card through one honest pipeline.
export const CARD_POOL = [
  { id:'ember-strike', name:'Ember Strike', cost:1, type:'attack', rarity:'starter', icon:'🗡️', dmg:7, up:{dmg:10} },
  { id:'ash-guard', name:'Ash Guard', cost:1, type:'skill', rarity:'starter', icon:'🛡️', block:6, up:{block:9} },
  { id:'cinder-bash', name:'Cinder Bash', cost:2, type:'attack', rarity:'starter', icon:'🔨', dmg:9, vuln:2, up:{dmg:12,vuln:3} },
  { id:'flame-dart', name:'Flame Dart', cost:0, type:'attack', rarity:'common', icon:'🎯', dmg:4, up:{dmg:6} },
  { id:'twin-sparks', name:'Twin Sparks', cost:1, type:'attack', rarity:'common', icon:'✨', dmg:4, hits:2, up:{dmg:5} },
  { id:'iron-stance', name:'Iron Stance', cost:1, type:'skill', rarity:'common', icon:'🧱', block:8, up:{block:11} },
  { id:'quick-step', name:'Quick Step', cost:0, type:'skill', rarity:'common', icon:'👟', block:3, draw:1, up:{block:5} },
  { id:'venom-edge', name:'Venom Edge', cost:1, type:'attack', rarity:'common', icon:'🐍', dmg:5, poison:3, up:{dmg:7,poison:4} },
  { id:'smoke-bomb', name:'Smoke Bomb', cost:1, type:'skill', rarity:'common', icon:'💨', weak:2, draw:1, up:{weak:3} },
  { id:'heavy-swing', name:'Heavy Swing', cost:2, type:'attack', rarity:'common', icon:'🪓', dmg:14, up:{dmg:18} },
  { id:'ward-rune', name:'Ward Rune', cost:1, type:'skill', rarity:'common', icon:'🔷', block:6, draw:1, up:{block:9} },
  { id:'sapping-hex', name:'Sapping Hex', cost:1, type:'skill', rarity:'common', icon:'🌙', weak:2, vuln:1, up:{weak:3,vuln:2} },
  { id:'ember-rain', name:'Ember Rain', cost:1, type:'attack', rarity:'uncommon', icon:'🌋', dmg:5, aoe:true, up:{dmg:7} },
  { id:'pyre-blade', name:'Pyre Blade', cost:2, type:'attack', rarity:'uncommon', icon:'🔥', dmg:11, vuln:1, up:{dmg:14} },
  { id:'blood-pact', name:'Blood Pact', cost:0, type:'skill', rarity:'uncommon', icon:'🩸', energy:2, selfDmg:3, exhaust:true, up:{energy:3} },
  { id:'battle-focus', name:'Battle Focus', cost:1, type:'skill', rarity:'uncommon', icon:'🧠', draw:3, up:{draw:4} },
  { id:'stone-skin', name:'Stone Skin', cost:2, type:'skill', rarity:'uncommon', icon:'🪨', block:14, up:{block:18} },
  { id:'serpent-fang', name:'Serpent Fang', cost:1, type:'attack', rarity:'uncommon', icon:'🦷', dmg:3, poison:5, up:{poison:7} },
  { id:'rally', name:'Rallying Cry', cost:1, type:'skill', rarity:'uncommon', icon:'📯', strength:2, exhaust:true, up:{strength:3} },
  { id:'shield-wall', name:'Shield Wall', cost:2, type:'skill', rarity:'uncommon', icon:'🏰', block:10, draw:1, up:{block:13} },
  { id:'triple-flame', name:'Triple Flame', cost:2, type:'attack', rarity:'uncommon', icon:'☄️', dmg:5, hits:3, up:{dmg:6} },
  { id:'frailty-curse', name:'Frailty Curse', cost:1, type:'skill', rarity:'uncommon', icon:'🕸️', frail:2, weak:1, up:{frail:3} },
  { id:'second-wind', name:'Second Wind', cost:1, type:'skill', rarity:'uncommon', icon:'🍃', heal:6, block:4, exhaust:true, up:{heal:9} },
  { id:'demon-form', name:'Emberheart Form', cost:3, type:'power', rarity:'rare', icon:'👹', power:'emberheart', up:{cost:2} },
  { id:'phoenix-guard', name:'Phoenix Guard', cost:2, type:'power', rarity:'rare', icon:'🦅', power:'phoenix', up:{cost:1} },
  { id:'venom-mastery', name:'Venom Mastery', cost:1, type:'power', rarity:'rare', icon:'🧪', power:'venom', up:{cost:0} },
  { id:'cataclysm', name:'Cataclysm', cost:3, type:'attack', rarity:'rare', icon:'💥', dmg:18, aoe:true, up:{dmg:24} },
  { id:'executioner', name:'Executioner', cost:2, type:'attack', rarity:'rare', icon:'⚔️', dmg:12, vuln:2, up:{dmg:16} },
  { id:'time-dilation', name:'Time Dilation', cost:1, type:'skill', rarity:'rare', icon:'⏳', energy:1, draw:2, exhaust:true, up:{draw:3} },
  { id:'immortal-ward', name:'Immortal Ward', cost:2, type:'skill', rarity:'rare', icon:'🌟', block:20, up:{block:26} },
  { id:'soul-harvest', name:'Soul Harvest', cost:2, type:'attack', rarity:'rare', icon:'💀', dmg:10, heal:5, up:{dmg:13,heal:7} },
  { id:'blade-dance', name:'Blade Dance', cost:1, type:'attack', rarity:'uncommon', icon:'💃', dmg:3, hits:4, up:{dmg:4} },
  { id:'ashen-prayer', name:'Ashen Prayer', cost:1, type:'skill', rarity:'common', icon:'🕯️', heal:4, block:3, exhaust:true, up:{heal:6,block:5} },
  { id:'storm-lance', name:'Storm Lance', cost:2, type:'attack', rarity:'uncommon', icon:'⚡', dmg:9, draw:1, up:{dmg:12} },
  { id:'cinder-spear', name:'Cinder Spear', cost:1, type:'attack', rarity:'common', icon:'🔱', dmg:6, combo:2, up:{dmg:8,combo:3} },
  { id:'bramble-guard', name:'Bramble Guard', cost:1, type:'skill', rarity:'common', icon:'🌵', block:5, thorns:3, up:{block:7,thorns:4} },
  { id:'spark-shield', name:'Spark Shield', cost:0, type:'skill', rarity:'common', icon:'✴️', block:4, up:{block:6} },
  { id:'leech-bite', name:'Leech Bite', cost:1, type:'attack', rarity:'common', icon:'🦇', dmg:6, heal:3, up:{dmg:8,heal:4} },
  { id:'headsman', name:'Headsman', cost:2, type:'attack', rarity:'uncommon', icon:'🪓', dmg:8, execute:10, up:{dmg:10,execute:14} },
  { id:'briar-stance', name:'Briar Stance', cost:1, type:'skill', rarity:'uncommon', icon:'🌿', block:4, thorns:4, up:{thorns:6} },
  { id:'flurry', name:'Ember Flurry', cost:1, type:'attack', rarity:'uncommon', icon:'🌀', dmg:3, hits:2, combo:1, up:{dmg:4} },
  { id:'bulwark', name:'Bulwark', cost:2, type:'skill', rarity:'uncommon', icon:'🧱', block:12, thorns:2, up:{block:16,thorns:3} },
  { id:'adrenaline', name:'Adrenaline', cost:0, type:'skill', rarity:'uncommon', icon:'💉', draw:2, exhaust:true, up:{draw:3} },
  { id:'war-chant', name:'War Chant', cost:1, type:'skill', rarity:'uncommon', icon:'🎺', strength:1, draw:1, exhaust:true, up:{strength:2} },
  { id:'poison-darts', name:'Poison Darts', cost:1, type:'attack', rarity:'uncommon', icon:'🎯', dmg:2, hits:3, poison:2, up:{dmg:3,poison:3} },
  { id:'dazzle', name:'Dazzling Ash', cost:1, type:'skill', rarity:'uncommon', icon:'🌫️', weak:2, aoe:true, up:{weak:3} },
  { id:'venom-burst', name:'Venom Burst', cost:2, type:'attack', rarity:'uncommon', icon:'☣️', dmg:4, poison:6, up:{poison:9} },
  { id:'aegis-form', name:'Aegis Form', cost:2, type:'power', rarity:'rare', icon:'🔰', power:'aegis', up:{cost:1} },
  { id:'storm-heart', name:'Storm Heart', cost:2, type:'power', rarity:'rare', icon:'⛈️', power:'storm', up:{cost:1} },
  { id:'starfall', name:'Starfall', cost:3, type:'attack', rarity:'rare', icon:'🌠', dmg:9, aoe:true, vuln:1, up:{dmg:12,vuln:2} },
  { id:'ember-rebirth', name:'Ember Rebirth', cost:2, type:'skill', rarity:'rare', icon:'🐦‍🔥', heal:12, exhaust:true, up:{heal:18} },
  { id:'grand-slam', name:'Grand Slam', cost:3, type:'attack', rarity:'rare', icon:'🏔️', dmg:24, vuln:2, up:{dmg:30} },
];
export const STARTER_DECK = ['ember-strike','ember-strike','ember-strike','ember-strike','ember-strike','ash-guard','ash-guard','ash-guard','ash-guard','cinder-bash'];
// Three playable heroes, each with its own starter deck, HP pool and passive.
export const HEROES = {
  knight: { id:'knight', name:'Ember Knight', icon:'🔥', hp:84, passive:'Balanced blade: no weakness, no crutch.',
    deck: STARTER_DECK },
  witch: { id:'witch', name:'Ash Witch', icon:'🌙', hp:72, passive:'Venomcraft: your Poison applies +1.',
    deck:['venom-edge','venom-edge','serpent-fang','ash-guard','ash-guard','flame-dart','smoke-bomb','sapping-hex','ember-strike','quick-step'] },
  warden: { id:'warden', name:'Iron Warden', icon:'🛡️', hp:96, passive:'Bulwark: start each battle with 6 Block.',
    deck:['ash-guard','ash-guard','ash-guard','ash-guard','iron-stance','iron-stance','ember-strike','ember-strike','ember-strike','shield-wall'] },
};
let uidCounter = 1;
export function makeCard(id, upgraded = false) {
  const base = CARD_POOL.find((c) => c.id === id);
  const card = { ...base, uid: uidCounter++, upgraded };
  if (upgraded && base.up) Object.assign(card, base.up);
  return card;
}
export function cardText(card) {
  const parts = [];
  if (card.dmg) parts.push(`Deal ${card.dmg}${card.hits ? ` ×${card.hits}` : ''} damage${card.aoe ? ' to ALL enemies' : ''}.`);
  if (card.block) parts.push(`Gain ${card.block} Block.`);
  if (card.vuln) parts.push(`Apply ${card.vuln} Vulnerable.`);
  if (card.weak) parts.push(`Apply ${card.weak} Weak.`);
  if (card.frail) parts.push(`Apply ${card.frail} Frail.`);
  if (card.poison) parts.push(`Apply ${card.poison} Poison.`);
  if (card.strength) parts.push(`Gain ${card.strength} Strength.`);
  if (card.draw) parts.push(`Draw ${card.draw}.`);
  if (card.energy) parts.push(`Gain ${card.energy} Energy.`);
  if (card.heal) parts.push(`Heal ${card.heal} HP.`);
  if (card.selfDmg) parts.push(`Lose ${card.selfDmg} HP.`);
  if (card.power === 'emberheart') parts.push('Power: +2 Strength each turn.');
  if (card.power === 'phoenix') parts.push('Power: gain 6 Block each turn.');
  if (card.power === 'venom') parts.push('Power: Poison deals +2.');
  if (card.power === 'aegis') parts.push('Power: keep half your Block each turn.');
  if (card.power === 'storm') parts.push('Power: +1 Energy each turn.');
  if (card.thorns) parts.push(`Gain ${card.thorns} Thorns.`);
  if (card.combo) parts.push(`Combo: +${card.combo} dmg per card played.`);
  if (card.execute) parts.push(`Execute: +${card.execute} dmg vs half-HP foes.`);
  if (card.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
export function rewardChoices(rng, count = 3) {
  const pool = CARD_POOL.filter((c) => c.rarity !== 'starter');
  const weighted = [];
  for (const c of pool) weighted.push(...Array(c.rarity === 'rare' ? 1 : c.rarity === 'uncommon' ? 3 : 5).fill(c));
  const chosen = [];
  while (chosen.length < count) {
    const c = rng.pick(weighted);
    if (!chosen.includes(c.id)) chosen.push(c.id);
  }
  return chosen.map((id) => makeCard(id));
}
