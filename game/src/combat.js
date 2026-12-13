// Turn-based combat engine: energy, piles, statuses, powers, intents, win/lose.
import { currentIntent, makeEnemy } from './enemies.js';
import { hasRelic } from './relics.js';

export function startCombat(run, enemies, rng) {
  const combat = {
    enemies, turn: 1, energy: 0, maxEnergy: 3 + (hasRelic(run, 'ember-crown') ? 1 : 0),
    drawPile: rng.shuffle(run.deck), hand: [], discardPile: [], exhaustPile: [],
    block: (hasRelic(run, 'tower-shield') ? 8 : 0) + (run.hero === 'warden' ? 6 : 0),
    thorns: hasRelic(run, 'thorn-mail') ? 3 : 0, cardsThisTurn: 0,
    strength: hasRelic(run, 'rage-stone') ? 1 : 0,
    vuln: 0, weak: 0, frail: 0, powers: [], log: [],
  };
  if (hasRelic(run, 'venom-vial')) enemies.forEach((e) => { e.poison += 3; });
  drawCards(run, combat, 5 + (hasRelic(run, 'swift-boots') ? 1 : 0), rng);
  combat.energy = combat.maxEnergy;
  combat.log.push(`⚔ Battle begins! Draw ${combat.hand.length} cards — ${combat.maxEnergy} ENERGY.`);
  return combat;
}
export function drawCards(run, combat, count, rng) {
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      combat.log.push('🔀 Discard pile shuffled into the draw pile.');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}
function damageEnemy(run, combat, enemy, raw, events) {
  let amount = raw;
  if (enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  events.push({ kind:'damage', target:enemy, amount:dealt, blocked });
  combat.log.push(`💥 ${enemy.name} takes ${dealt} damage${blocked ? ` (${blocked} blocked)` : ''}.`);
}
export function playCard(run, combat, handIndex, targetIndex, rng) {
  const card = combat.hand[handIndex];
  const events = [];
  if (!card || card.cost > combat.energy) return { ok:false, events };
  const living = combat.enemies.filter((e) => e.hp > 0);
  if (!living.length) return { ok:false, events };
  let target = combat.enemies[targetIndex];
  if (!target || target.hp <= 0) target = living[0];
  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  combat.log.push(`🂠 Played ${card.name}${card.upgraded ? '+' : ''}.`);
  if (card.selfDmg) { run.hp -= card.selfDmg; events.push({ kind:'self', amount:card.selfDmg }); }
  if (card.dmg) {
    const bonus = combat.strength + (hasRelic(run, 'war-drum') ? 1 : 0)
      + (card.combo ? card.combo * combat.cardsThisTurn : 0);
    const exec = card.execute && target.hp <= target.maxHp / 2 ? card.execute : 0;
    const perHit = Math.max(0, Math.floor((card.dmg + bonus + exec) * (combat.weak > 0 ? 0.75 : 1)));
    const targets = card.aoe ? living : [target];
    for (let h = 0; h < (card.hits || 1); h++)
      for (const t of targets) if (t.hp > 0) damageEnemy(run, combat, t, perHit, events);
  }
  const targets = card.aoe ? living : [target];
  for (const t of targets) {
    if (card.vuln) t.vuln += card.vuln;
    if (card.weak) t.weak += card.weak;
    if (card.frail) t.frail += card.frail;
    if (card.poison) t.poison += card.poison + (run.hero === 'witch' ? 1 : 0);
  }
  if (card.block) {
    const gained = Math.floor(card.block * (combat.frail > 0 ? 0.75 : 1));
    combat.block += gained;
    events.push({ kind:'block', amount:gained });
    combat.log.push(`🛡️ Gained ${gained} Block.`);
  }
  if (card.strength) combat.strength += card.strength;
  if (card.thorns) { combat.thorns += card.thorns; combat.log.push(`🌵 Thorns ${combat.thorns}: attackers take it back.`); }
  if (card.type === 'attack' && hasRelic(run, 'vampire-fang')) run.hp = Math.min(run.maxHp, run.hp + 1);
  if (card.energy) combat.energy += card.energy;
  if (card.heal) { run.hp = Math.min(run.maxHp, run.hp + card.heal); events.push({ kind:'heal', amount:card.heal }); }
  if (card.power) { combat.powers.push(card.power); combat.log.push(`🌟 Power active: ${card.name}.`); }
  if (card.draw) drawCards(run, combat, card.draw, rng);
  if (card.exhaust || card.type === 'power') combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  run.stats.cardsPlayed++; combat.cardsThisTurn++;
  return { ok:true, events, card };
}
export function endTurn(run, combat, rng) {
  const events = [];
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0) continue;
    if (enemy.poison > 0) {
      const tick = enemy.poison + (combat.powers.includes('venom') ? 2 : 0);
      enemy.hp -= tick;
      events.push({ kind:'poison', target:enemy, amount:tick });
      combat.log.push(`☠️ Poison deals ${tick} to ${enemy.name}.`);
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0) continue;
    }
    const intent = currentIntent(enemy);
    enemy.block = 0;
    if (intent.kind === 'attack') {
      let amount = Math.floor(intent.value * (enemy.weak > 0 ? 0.75 : 1));
      if (combat.vuln > 0) amount = Math.floor(amount * 1.5);
      const blocked = Math.min(combat.block, amount);
      combat.block -= blocked;
      const dealt = amount - blocked + (run.ascension || 0);
      run.hp -= dealt;
      if (combat.thorns > 0) { enemy.hp -= combat.thorns; events.push({ kind:'damage', target:enemy, amount:combat.thorns, blocked:0 }); combat.log.push(`🌵 Thorns reflect ${combat.thorns} to ${enemy.name}.`); }
      events.push({ kind:'enemyHit', target:enemy, amount:dealt, blocked });
      combat.log.push(`⚔️ ${enemy.name} attacks for ${amount} — you take ${dealt}.`);
    } else if (intent.kind === 'summon' && enemy.hp > enemy.maxHp / 2) {
      combat.log.push(`⚔️ ${enemy.name} attacks for 14 — the summon comes at half HP.`);
      const dealt0 = Math.max(0, 14 - combat.block); combat.block = Math.max(0, combat.block - 14);
      run.hp -= dealt0; events.push({ kind:'enemyHit', target:enemy, amount:dealt0, blocked:14 - dealt0 });
    } else if (intent.kind === 'summon') {
      if (combat.enemies.filter((e) => e.hp > 0).length < 3) {
        combat.enemies.push(makeEnemy('cinder-imp', rng, run.floor, run.ascension || 0));
        combat.log.push('👹 The Tyrant summons a Cinder Imp!');
      } else combat.log.push('👹 The Tyrant roars — no room for more imps.');
    } else if (intent.kind === 'defend') {
      enemy.block += intent.value;
      combat.log.push(`🛡️ ${enemy.name} gains ${intent.value} Block.`);
    } else if (intent.kind === 'buff') {
      enemy.strength += intent.value;
      combat.log.push(`⬆️ ${enemy.name} gains ${intent.value} Strength!`);
    } else {
      combat.weak += 1; combat.frail += 1;
      combat.log.push(`🌙 ${enemy.name} hexes you: +1 Weak, +1 Frail.`);
    }
    enemy.moveIndex++;
    enemy.vuln = Math.max(0, enemy.vuln - 1);
    enemy.weak = Math.max(0, enemy.weak - 1);
    enemy.frail = Math.max(0, enemy.frail - 1);
  }
  combat.turn++; combat.cardsThisTurn = 0;
  const kept = combat.powers.includes('aegis') ? Math.floor(combat.block / 2) : 0;
  combat.block = kept + (combat.powers.includes('phoenix') ? 6 : 0);
  if (combat.powers.includes('emberheart')) combat.strength += 2;
  combat.vuln = Math.max(0, combat.vuln - 1);
  combat.weak = Math.max(0, combat.weak - 1);
  combat.frail = Math.max(0, combat.frail - 1);
  combat.energy = combat.maxEnergy + (combat.powers.includes('storm') ? 1 : 0);
  drawCards(run, combat, 5 + (hasRelic(run, 'sage-tome') ? 1 : 0), rng);
  combat.log.push(`— Turn ${combat.turn}: ${combat.maxEnergy} ENERGY, draw 5. —`);
  return events;
}
export const combatWon = (combat) => combat.enemies.every((e) => e.hp <= 0);
export function checkRevive(run) {
  if (run.hp > 0) return false;
  if (hasRelic(run, 'phoenix-feather') && !run.revived) {
    run.revived = true;
    run.hp = Math.floor(run.maxHp / 2);
    return true;
  }
  return false;
}
