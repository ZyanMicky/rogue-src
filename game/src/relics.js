// Sixteen relics that bend the run's rules; elites and the shop hand them out.
export const RELICS = [
  { id:'ember-crown', icon:'👑', name:'Ember Crown', text:'+1 Energy every turn.' },
  { id:'iron-heart', icon:'🫀', name:'Iron Heart', text:'Heal 4 HP after each battle.' },
  { id:'swift-boots', icon:'🥾', name:'Swift Boots', text:'Draw +1 card on turn 1.' },
  { id:'golden-idol', icon:'🗿', name:'Golden Idol', text:'+40% gold from battles.' },
  { id:'venom-vial', icon:'🧪', name:'Venom Vial', text:'Enemies start with 3 Poison.' },
  { id:'tower-shield', icon:'🛡️', name:'Tower Shield', text:'Start each battle with 8 Block.' },
  { id:'rage-stone', icon:'🔴', name:'Rage Stone', text:'Start each battle with 1 Strength.' },
  { id:'lucky-coin', icon:'🪙', name:'Lucky Coin', text:'Card rewards offer 4 choices.' },
  { id:'phoenix-feather', icon:'🪶', name:'Phoenix Feather', text:'Revive once at 50% HP.' },
  { id:'war-drum', icon:'🥁', name:'War Drum', text:'Attacks deal +1 damage.' },
  { id:'thorn-mail', icon:'🌵', name:'Thorn Mail', text:'Start each battle with 3 Thorns.' },
  { id:'sage-tome', icon:'📖', name:'Sage Tome', text:'Draw +1 card every turn.' },
  { id:'vampire-fang', icon:'🦷', name:'Vampire Fang', text:'Heal 1 HP per Attack played.' },
  { id:'merchant-seal', icon:'🧾', name:'Merchant Seal', text:'Shop prices are 25% lower.' },
  { id:'rest-charm', icon:'🕯️', name:'Rest Charm', text:'Rest sites heal +15 extra HP.' },
  { id:'giant-heart', icon:'❤️‍🔥', name:'Giant Heart', text:'+12 Max HP, heal 12, on pickup.' },
];
export function grantRelic(run, rng) {
  const missing = RELICS.filter((r) => !run.relics.includes(r.id));
  if (!missing.length) { run.gold += 75; return null; }
  const relic = rng.pick(missing);
  applyRelicGain(run, relic.id);
  return relic;
}
export const hasRelic = (run, id) => run.relics.includes(id);
export function applyRelicGain(run, id) {
  if (!run.relics.includes(id)) run.relics.push(id);
  if (id === 'giant-heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}
