// DOM rendering: HUD, fighters with intents, the hand of cards, and the branching map.
import { cardText } from './cards.js';
import { intentLabel } from './enemies.js';
import { NODE_META, ACTS } from './map.js';
import { HEROES } from './cards.js';
import { playerArt, enemyArt } from './art.js';
import { RELICS } from './relics.js';

export const el = (id) => document.getElementById(id);
export function renderHud(run) {
  el('hud-hp').textContent = `❤ HP ${Math.max(0, run.hp)}/${run.maxHp}`;
  el('hud-gold').textContent = `🪙 GOLD ${run.gold}`;
  el('hud-floor').textContent = `🗼 FLOOR ${run.floor}/15`;
  const asc = el('hud-asc'); if (asc) asc.textContent = `⬆ ASCENSION ${run.ascension || 0}`;
  el('hud-deck').textContent = `🂠 DECK ${run.deck.length}`;
  el('hud-relics').innerHTML = run.relics
    .map((id) => { const r = RELICS.find((x) => x.id === id); return `<span class="relic-ico" title="${r.name}: ${r.text}">${r.icon}</span>`; })
    .join('');
  el('potion-btn').textContent = `🧪 POTION ×${run.potions}`;
}
export function statusChips(entity, isPlayer = false) {
  const chips = [];
  if (entity.block > 0) chips.push(`🛡️ Block ${entity.block}`);
  if (entity.strength) chips.push(`💪 Strength ${entity.strength}`);
  if (entity.vuln) chips.push(`💔 Vulnerable ${entity.vuln}`);
  if (entity.weak) chips.push(`🪶 Weak ${entity.weak}`);
  if (entity.frail) chips.push(`🕸️ Frail ${entity.frail}`);
  if (!isPlayer && entity.poison) chips.push(`☠️ Poison ${entity.poison}`);
  if (entity.thorns) chips.push(`🌵 Thorns ${entity.thorns}`);
  for (const pw of entity.powers || []) chips.push(`🌟 ${{emberheart:'Emberheart',phoenix:'Phoenix Guard',venom:'Venom Mastery',aegis:'Aegis Form',storm:'Storm Heart'}[pw] || pw}`);
  return chips.map((c) => `<span class="status-chip">${c}</span>`).join('');
}
export function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div><div class="hptext">❤ ${Math.max(0, hp)} / ${maxHp}</div></div>`;
}
export function cardHtml(card, index, energy) {
  const playable = energy === undefined || card.cost <= energy;
  return `<div class="card ${card.type} ${card.rarity} ${playable ? '' : 'unplayable'}" data-hand="${index}" title="${card.name}">
    <div class="card-cost">${card.cost}</div>
    ${index !== undefined && energy !== undefined ? `<div class="card-key">${index + 1}</div>` : ''}
    <div class="card-name">${card.name}${card.upgraded ? '+' : ''}</div>
    <div class="card-art">${card.icon}</div>
    <div class="card-type">${card.rarity} ${card.type}</div>
    <div class="card-text">${cardText(card)}</div>
  </div>`;
}
export function fighterHtml(run, combat) {
  const player = { block: combat.block, strength: combat.strength, vuln: combat.vuln, weak: combat.weak, frail: combat.frail, thorns: combat.thorns, powers: combat.powers };
  let html = `<div class="floor-ground"></div>
    <div class="fighter" id="fighter-player" style="left:6%">
      ${playerArt(run.hero)}
      <div class="nameplate">${(HEROES[run.hero] || HEROES.knight).icon} ${(HEROES[run.hero] || HEROES.knight).name} (You)</div>
      ${hpBar(run.hp, run.maxHp)}
      <div class="status-row">${statusChips(player, true)}</div>
    </div>`;
  const living = combat.enemies;
  living.forEach((enemy, i) => {
    if (enemy.hp <= 0) return;
    const left = living.length === 1 ? 62 : living.length === 2 ? 43 + i * 21 : 34 + i * 20;
    const intent = intentLabel(enemy);
    const cls = intent.includes('DEFEND') ? 'defend' : intent.includes('BUFF') || intent.includes('DEBUFF') ? 'buff' : '';
    html += `<div class="fighter enemy-fighter" id="fighter-enemy-${i}" data-enemy="${i}" style="left:${left}%">
      <div class="intent ${cls}">${intent}</div>
      ${enemyArt(enemy)}
      <div class="nameplate">${enemy.name}${enemy.phase === 2 ? ' — PHASE 2' : ''}</div>
      ${hpBar(enemy.hp, enemy.maxHp)}
      <div class="status-row">${statusChips(enemy)}</div>
    </div>`;
  });
  return html;
}
export function combatBarHtml(combat) {
  return `<div id="combat-bar">
    <div id="energy-orb"><b>${combat.energy}/${combat.maxEnergy}</b><span>⚡ ENERGY</span></div>
    <div class="pile draw"><span>🂠 DRAW</span><b>${combat.drawPile.length}</b><span>PILE</span></div>
    <div id="hand-wrap"><div id="hand-label">✋ HAND — click a card or press 1–9</div>
      <div id="hand">${combat.hand.map((c, i) => cardHtml(c, i, combat.energy)).join('')}</div></div>
    <div class="pile discard"><span>♻ DISCARD</span><b>${combat.discardPile.length}</b><span>PILE</span></div>
    <div class="pile exhaust"><span>🔥 EXHAUST</span><b>${combat.exhaustPile.length}</b><span>PILE</span></div>
    <button id="end-turn">END<br>TURN ⏎</button>
  </div>`;
}
export function mapHtml(run, availableIds) {
  const W = 980, H = 640;
  const x = (col) => 110 + col * 190;
  const y = (floor) => H - 44 - floor * ((H - 96) / 14);
  let lines = '';
  for (const row of run.map) for (const node of row) {
    for (const nextId of node.next) {
      const target = run.map.flat().find((n) => n.id === nextId);
      const hot = availableIds.includes(nextId) && node.id === run.currentNodeId;
      lines += `<line x1="${x(node.col)}" y1="${y(node.floor)}" x2="${x(target.col)}" y2="${y(target.floor)}" stroke="${hot ? '#ffd94d' : 'rgba(220,190,255,.45)'}" stroke-width="${hot ? 5 : 3}" stroke-dasharray="7 6"/>`;
    }
  }
  let nodes = '';
  for (const row of run.map) for (const node of row) {
    const meta = NODE_META[node.type];
    const cls = node.id === run.currentNodeId ? 'current' : node.done ? 'done' : availableIds.includes(node.id) ? 'available' : '';
    const r = node.type === 'boss' ? 29 : 18;
    nodes += `<g class="map-node ${cls}" data-node="${node.id}">
      <circle cx="${x(node.col)}" cy="${y(node.floor)}" r="${r}"/>
      <text x="${x(node.col)}" y="${y(node.floor) + 6}" font-size="${node.type === 'boss' ? 25 : 17}">${meta.icon}</text>
      ${node.type === 'boss' || node.type === 'elite' ? `<text x="${x(node.col)}" y="${y(node.floor) + r + 13}" font-size="11" fill="#ffd98a">${meta.label}</text>` : ''}
    </g>`;
  }
  const actLabels = ['ACT I · ASHEN', 'ACT II · EMBER', 'ACT III · TYRANT'].map((a, i) => `<text x="24" y="${y(i * 5 + 2)}" font-size="16" fill="#ffd98a" font-weight="900" text-anchor="middle" transform="rotate(-90 24 ${y(i * 5 + 2)})">${a}</text>`).join('');
  const counts = {};
  for (const row of run.map) for (const n of row) counts[n.type] = (counts[n.type] || 0) + 1;
  return `<div id="map-wrap">
    <div id="map-title">🗺️ MAP — 15 FLOORS · 3 ACTS TO THE BOSS</div>
    <div id="map-sub">⚔️ ${counts.battle || 0} BATTLE &nbsp; 💀 ${counts.elite || 0} ELITE &nbsp; 🔥 ${counts.rest || 0} REST &nbsp; 🪙 ${counts.shop || 0} SHOP &nbsp; ❓ ${counts.event || 0} EVENT &nbsp; 👹 BOSS ends the run — click a glowing room</div>
    <svg id="map-svg" viewBox="0 0 ${W} ${H}">${actLabels}${lines}${nodes}</svg>
  </div>`;
}
export function toast(message) {
  const t = el('toast');
  t.textContent = message;
  t.style.opacity = '1';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { t.style.opacity = '0'; }, 2400);
}
export function floater(text, leftPct, bottomPx, cls = '') {
  const d = document.createElement('div');
  d.className = `floater ${cls}`;
  d.textContent = text;
  d.style.left = `${leftPct}%`;
  d.style.bottom = `${bottomPx}px`;
  el('floaters').appendChild(d);
  setTimeout(() => d.remove(), 1100);
}

// Full deck inventory: every card in the run, grouped, for the DECK overlay.
export function deckHtml(run) {
  const sorted = [...run.deck].sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
  const atk = run.deck.filter((c) => c.type === 'attack').length;
  const skl = run.deck.filter((c) => c.type === 'skill').length;
  const pwr = run.deck.filter((c) => c.type === 'power').length;
  const up = run.deck.filter((c) => c.upgraded).length;
  return `<div class="panel deck-panel"><h2>🂠 YOUR DECK — ${run.deck.length} CARDS</h2>
    <p>⚔️ ${atk} Attacks · 🛡️ ${skl} Skills · 🌟 ${pwr} Powers · 🔨 ${up} Upgraded &nbsp;|&nbsp; Relics: ${run.relics.length}/16</p>
    <div class="deck-grid">${sorted.map((c) => cardHtml(c)).join('')}</div>
    <button class="big-btn" id="deck-close">← BACK</button></div>`;
}
