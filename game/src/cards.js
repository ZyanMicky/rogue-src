// The full card pool: 34 distinct cards across Attack / Skill / Power and three rarities.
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
];
export const STARTER_DECK = ['ember-strike','ember-strike','ember-strike','ember-strike','ember-strike','ash-guard','ash-guard','ash-guard','ash-guard','cinder-bash'];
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
