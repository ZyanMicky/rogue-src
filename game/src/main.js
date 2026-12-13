// Emberfall Spire — Dawn Climb (v5 readability polish on v4): a 15-floor roguelike deckbuilder in bright
// parchment and gold. Climb at sunrise, draft, fight, face the Tyrant.
import { makeRng, seedFromQuery } from './random.js';
import { HEROES, makeCard, rewardChoices, CARD_POOL } from './cards.js';
import { encounterFor, makeEnemy } from './enemies.js';
import { generateMap, findNode, availableNodes } from './map.js';
import { startCombat, playCard, endTurn, combatWon, checkRevive } from './combat.js';
import { grantRelic, applyRelicGain, hasRelic, RELICS } from './relics.js';
import { el, renderHud, fighterHtml, combatBarHtml, mapHtml, cardHtml, deckHtml, sidePanelHtml, toast, floater, slashFx } from './render.js';
import { sfx, toggleMute } from './audio.js';

const rng = makeRng(seedFromQuery());
let run = null;
let combat = null;
let screen = 'title';
let selectedTarget = 0;
let pendingReward = null;

let chosenHero = 'knight';
let chosenAscension = 0;
function newRun(heroId = chosenHero, ascension = chosenAscension) {
  const hero = HEROES[heroId] || HEROES.knight;
  run = {
    hero: hero.id, ascension,
    hp: hero.hp, maxHp: hero.hp, gold: 99, floor: 1, potions: 2, revived: false,
    deck: hero.deck.map((id) => makeCard(id)),
    relics: [], map: generateMap(rng), currentNodeId: null,
    stats: { battles: 0, elites: 0, cardsPlayed: 0, goldEarned: 0, floorsClimbed: 0 },
  };
  combat = null;
  renderHud(run);
}
function setStage(html) { el('stage').innerHTML = html; renderHud(run); }

function showTitle() {
  screen = 'title';
  const heroCards = Object.values(HEROES).map((h) => `<button class="hero-card ${chosenHero === h.id ? 'picked' : ''}" data-hero="${h.id}">
      <b>${h.icon} ${h.name}</b><span>❤ ${h.hp} HP · 🂠 ${h.deck.length} starter cards</span><span>${h.passive}</span></button>`).join('');
  setStage(`<div class="panel">
    <h1>🌅 EMBERFALL SPIRE</h1>
    <p><b>DAWN CLIMB</b> — a roguelike deckbuilder: climb <b>15 floors in 3 acts</b> with a growing
    <b>DECK</b>, spend <b>⚡ ENERGY</b> on cards from your <b>HAND</b>, read every enemy
    <b>INTENT</b> before it lands, and kill the two-phase Spire Tyrant — or fall trying.</p>
    <div class="stat-grid">
      <div class="stat-box"><b>52</b>Cards</div><div class="stat-box"><b>16</b>Relics</div>
      <div class="stat-box"><b>20</b>Enemy kinds</div><div class="stat-box"><b>3</b>Heroes</div>
      <div class="stat-box"><b>8</b>Events</div><div class="stat-box"><b>15</b>Floors · 3 acts</div>
    </div>
    <div class="hero-row">${heroCards}</div>
    <p>🖱️ Click cards &amp; rooms · <span class="kbd">1</span>–<span class="kbd">9</span> play card ·
    <span class="kbd">Enter</span> end turn · <span class="kbd">D</span> deck · <span class="kbd">M</span> map</p>
    <button class="big-btn alt" id="asc-btn">⬆ ASCENSION ${chosenAscension} (harder foes, +gold)</button>
    <button class="big-btn" id="start-btn">⚔️ START THE CLIMB</button>
  </div>`);
  document.querySelectorAll('.hero-card').forEach((b) => { b.onclick = () => { chosenHero = b.dataset.hero; newRun(); showTitle(); }; });
  el('asc-btn').onclick = () => { chosenAscension = (chosenAscension + 1) % 3; newRun(); showTitle(); };
  el('start-btn').onclick = () => { sfx.coin(); showMap(); };
}

function showMap() {
  screen = 'map';
  combat = null;
  const available = availableNodes(run);
  setStage(mapHtml(run, available.map((n) => n.id)));
  document.querySelectorAll('.map-node.available').forEach((nodeEl) => {
    nodeEl.onclick = () => enterNode(nodeEl.dataset.node);
  });
}

function enterNode(nodeId) {
  const node = findNode(run.map, nodeId);
  if (!node) return;
  run.currentNodeId = nodeId;
  run.floor = node.floor + 1;
  run.stats.floorsClimbed = Math.max(run.stats.floorsClimbed, node.floor);
  node.done = true;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startBattle(node);
  else if (node.type === 'rest') showRest();
  else if (node.type === 'shop') showShop();
  else showEvent();
}

function startBattle(node) {
  screen = 'combat';
  const enemies = encounterFor(run.floor, node.type, rng, run.ascension || 0);
  combat = startCombat(run, enemies, rng);
  selectedTarget = 0;
  run.stats.battles++;
  if (node.type === 'elite') run.stats.elites++;
  renderCombat();
  toast(node.type === 'boss' ? '👹 THE SPIRE TYRANT AWAKENS!' : node.type === 'elite' ? '💀 ELITE BATTLE!' : '⚔️ BATTLE!');
}

function renderCombat() {
  const logLines = combat.log.slice(-2).map((l) => `<div>${l}</div>`).join('');
  setStage(`${fighterHtml(run, combat)}
    <div id="combat-log"><b>⚔ TURN ${combat.turn} · FLOOR ${run.floor}/15</b>${logLines}</div>
    ${sidePanelHtml(run, combat)}
    ${combatBarHtml(combat)}`);
  document.querySelectorAll('#hand .card').forEach((cardEl) => {
    cardEl.onclick = () => playFromHand(Number(cardEl.dataset.hand));
  });
  document.querySelectorAll('.enemy-fighter').forEach((enemyEl) => {
    enemyEl.onclick = () => { selectedTarget = Number(enemyEl.dataset.enemy); toast(`🎯 Target: ${combat.enemies[selectedTarget].name}`); };
  });
  el('end-turn').onclick = doEndTurn;
}

function animateEvents(events) {
  for (const ev of events) {
    if (ev.kind === 'damage' || ev.kind === 'poison') {
      const i = combat.enemies.indexOf(ev.target);
      floater(`-${ev.amount}`, 32 + i * 17.5, 560);
      const f = el(`fighter-enemy-${i}`);
      if (f) { f.classList.add('hit'); setTimeout(() => f.classList.remove('hit'), 380); }
      sfx.hit();
    } else if (ev.kind === 'enemyHit') {
      floater(ev.amount ? `-${ev.amount}` : 'BLOCKED', 12, 560, ev.amount ? '' : 'block');
      sfx.hurt();
    } else if (ev.kind === 'block') { floater(`🛡️ +${ev.amount}`, 12, 520, 'block'); sfx.block(); }
    else if (ev.kind === 'heal') floater(`+${ev.amount} ❤`, 12, 520, 'heal');
    else if (ev.kind === 'self') floater(`-${ev.amount}`, 12, 520);
  }
}

function playFromHand(index) {
  if (screen !== 'combat' || !combat) return;
  const card = combat.hand[index];
  if (!card) return;
  if (card.cost > combat.energy) { toast(`⚡ Not enough ENERGY for ${card.name} (needs ${card.cost})`); return; }
  const result = playCard(run, combat, index, selectedTarget, rng);
  if (!result.ok) return;
  sfx.card();
  renderCombat();
  animateEvents(result.events);
  if (combatWon(combat)) setTimeout(battleWon, 650);
  else if (run.hp <= 0) setTimeout(playerDied, 650);
}

function doEndTurn() {
  if (screen !== 'combat' || !combat) return;
  const events = endTurn(run, combat, rng);
  renderCombat();
  animateEvents(events);
  if (combatWon(combat)) setTimeout(battleWon, 700);
  else if (run.hp <= 0) setTimeout(playerDied, 700);
}

function battleWon() {
  const node = findNode(run.map, run.currentNodeId);
  const isBoss = node && node.type === 'boss';
  const isElite = node && node.type === 'elite';
  let gold = rng.int(14, 26) + (isElite ? 30 : 0);
  if (hasRelic(run, 'golden-idol')) gold = Math.floor(gold * 1.4);
  gold = Math.floor(gold * (1 + (run.ascension || 0) * 0.15));
  run.gold += gold;
  run.stats.goldEarned += gold;
  run.hp = Math.min(run.maxHp, run.hp + 6 + (hasRelic(run, 'iron-heart') ? 4 : 0)); // ember warmth between fights
  if (rng.chance(0.3)) run.potions++;
  sfx.win();
  if (isBoss) return showVictory();
  let relicNote = '';
  if (isElite) {
    const relic = grantRelic(run, rng);
    if (relic) relicNote = `<p>💀 Elite slain! Relic gained: <b>${relic.icon} ${relic.name}</b> — ${relic.text}</p>`;
  }
  pendingReward = rewardChoices(rng, hasRelic(run, 'lucky-coin') ? 4 : 3);
  screen = 'reward';
  setStage(`<div class="panel">
    <h2>🏆 VICTORY! +${gold} 🪙 GOLD</h2>
    ${relicNote}
    <p><b>Choose 1 card</b> to add to your DECK (${run.deck.length} cards) — or skip to keep it lean.</p>
    <div class="choice-row">${pendingReward.map((c, i) => `<div class="shop-item">${cardHtml(c)}<div class="price">Press ${i + 1} / click</div></div>`).join('')}</div>
    <button class="big-btn alt" id="skip-reward">Skip card → MAP</button>
  </div>`);
  document.querySelectorAll('.choice-row .card').forEach((cardEl, i) => {
    cardEl.onclick = () => takeReward(i);
  });
  el('skip-reward').onclick = () => { sfx.coin(); showMap(); };
}
function takeReward(i) {
  const card = pendingReward[i];
  run.deck.push(card);
  sfx.coin();
  toast(`🂠 ${card.name} added — DECK ${run.deck.length}`);
  showMap();
}

function showRest() {
  screen = 'rest';
  const heal = Math.floor(run.maxHp * 0.3) + (hasRelic(run, 'rest-charm') ? 15 : 0);
  const upgradeable = run.deck.filter((c) => !c.upgraded);
  setStage(`<div class="panel">
    <h2>🔥 REST SITE — Floor ${run.floor}</h2>
    <p>The embers are warm. HP ${run.hp}/${run.maxHp}. Choose one:</p>
    <div class="choice-row">
      <button class="big-btn" id="rest-heal">❤️ REST<br>Heal ${heal} HP</button>
      <button class="big-btn alt" id="rest-upgrade">🔨 SMITH<br>Upgrade a card (+)</button>
    </div>
    <div id="upgrade-list"></div>
  </div>`);
  el('rest-heal').onclick = () => {
    run.hp = Math.min(run.maxHp, run.hp + heal);
    sfx.coin(); toast(`❤️ Healed ${heal} HP`);
    showMap();
  };
  el('rest-upgrade').onclick = () => {
    const picks = rng.shuffle(upgradeable).slice(0, 3);
    el('upgrade-list').innerHTML = `<p>Choose a card to upgrade:</p>
      <div class="choice-row">${picks.map((c) => cardHtml(c)).join('')}</div>`;
    document.querySelectorAll('#upgrade-list .card').forEach((cardEl, i) => {
      cardEl.onclick = () => {
        const idx = run.deck.indexOf(picks[i]);
        run.deck[idx] = makeCard(picks[i].id, true);
        sfx.win(); toast(`🔨 ${picks[i].name}+ forged!`);
        showMap();
      };
    });
  };
}

function showShop() {
  screen = 'shop';
  const disc = hasRelic(run, 'merchant-seal') ? 0.75 : 1;
  const cards = rewardChoices(rng, 3).map((c) => ({ card: c, price: Math.round((c.rarity === 'rare' ? 150 : c.rarity === 'uncommon' ? 95 : 55) * disc) }));
  const relic = RELICS.find((r) => !run.relics.includes(r.id));
  setStage(`<div class="panel">
    <h2>🪙 EMBER MARKET — Floor ${run.floor}</h2>
    <p>You have <b>${run.gold} GOLD</b>. DECK ${run.deck.length} cards.</p>
    <div class="choice-row">${cards.map(({ card, price }, i) =>
      `<div class="shop-item">${cardHtml(card)}<div class="price">🪙 ${price} GOLD</div>
       <button class="big-btn" data-buy="${i}">BUY</button></div>`).join('')}
      ${relic ? `<div class="shop-item"><div class="card power rare"><div class="card-name">${relic.name}</div>
        <div class="card-art">${relic.icon}</div><div class="card-type">RELIC</div>
        <div class="card-text">${relic.text}</div></div>
        <div class="price">🪙 ${Math.round(160 * disc)} GOLD</div><button class="big-btn" id="buy-relic">BUY RELIC</button></div>` : ''}
    </div>
    <button class="big-btn alt" id="shop-potion">🧪 Buy Ember Potion — ${Math.round(50 * disc)} GOLD</button>
    <button class="big-btn alt" id="shop-remove">🗑️ Remove a card — ${Math.round(75 * disc)} GOLD</button>
    <button class="big-btn" id="shop-leave">Leave → MAP</button>
  </div>`);
  document.querySelectorAll('[data-buy]').forEach((btn) => {
    btn.onclick = () => {
      const { card, price } = cards[Number(btn.dataset.buy)];
      if (run.gold < price) return toast('🪙 Not enough GOLD!');
      run.gold -= price; run.deck.push(card); sfx.coin();
      toast(`🂠 Bought ${card.name} — DECK ${run.deck.length}`);
      renderHud(run); btn.disabled = true; btn.textContent = 'SOLD';
    };
  });
  const relicBtn = el('buy-relic');
  if (relicBtn) relicBtn.onclick = () => {
    const price = Math.round(160 * disc);
    if (run.gold < price) return toast('🪙 Not enough GOLD!');
    run.gold -= price; applyRelicGain(run, relic.id); sfx.win();
    toast(`${relic.icon} ${relic.name} acquired!`);
    renderHud(run); relicBtn.disabled = true; relicBtn.textContent = 'SOLD';
  };
  el('shop-potion').onclick = () => {
    const price = Math.round(50 * disc);
    if (run.gold < price) return toast('🪙 Not enough GOLD!');
    run.gold -= price; run.potions++; sfx.coin(); toast(`🧪 Potion bought — ×${run.potions}`); renderHud(run);
  };
  el('shop-remove').onclick = () => {
    const price = Math.round(75 * disc);
    if (run.gold < price || run.deck.length <= 5) return toast(`🪙 Need ${price} GOLD and a deck over 5 cards.`);
    run.gold -= price;
    const idx = run.deck.findIndex((c) => c.rarity === 'starter');
    const removed = run.deck.splice(idx >= 0 ? idx : 0, 1)[0];
    sfx.coin(); toast(`🗑️ Removed ${removed.name} — DECK ${run.deck.length}`);
    renderHud(run);
  };
  el('shop-leave').onclick = showMap;
}

function showEvent() {
  screen = 'event';
  const events = [
    { title:'❓ The Ashen Shrine', text:'A shrine of cooling embers hums. Offer blood, or take its blessing?',
      a:'🩸 Offer 8 HP → gain a RELIC', b:'🙏 Pray → heal 12 HP',
      doA:() => { run.hp -= 8; const r = grantRelic(run, rng); return r ? `${r.icon} ${r.name} gained!` : '+75 GOLD'; },
      doB:() => { run.hp = Math.min(run.maxHp, run.hp + 12); return '❤️ Healed 12 HP'; } },
    { title:'❓ The Gambler Ghost', text:'"Double or nothing, climber?" The ghost rattles spectral dice.',
      a:'🎲 Bet 50 GOLD (60% win 120)', b:'🚶 Walk away safely',
      doA:() => { if (run.gold < 50) return '🪙 Not enough GOLD to bet.'; run.gold -= 50; if (rng.chance(0.6)) { run.gold += 120; return '🎉 You win 120 GOLD!'; } return '💀 The ghost cackles. -50 GOLD.'; },
      doB:() => 'You climb on, unharmed.' },
    { title:'❓ Forgotten Forge', text:'An anvil still glows. One card could be reforged stronger… for a price.',
      a:'🔨 Pay 40 GOLD → upgrade a card', b:'🪙 Scavenge → +45 GOLD',
      doA:() => { if (run.gold < 40) return '🪙 Not enough GOLD.'; run.gold -= 40; const c = run.deck.find((x) => !x.upgraded); if (c) run.deck[run.deck.indexOf(c)] = makeCard(c.id, true); return c ? `🔨 ${c.name}+ forged!` : 'Nothing to upgrade.'; },
      doB:() => { run.gold += 45; return '🪙 +45 GOLD scavenged.'; } },
    { title:'❓ Mirror of Ashes', text:'Your reflection holds your best card. It offers a copy — for a memory.',
      a:'🪞 Copy a card (lose 6 HP)', b:'🚶 Turn away',
      doA:() => { run.hp -= 6; const c = run.deck.find((x) => x.rarity === 'rare') || run.deck[run.deck.length - 1]; run.deck.push(makeCard(c.id, c.upgraded)); return `🪞 Copied ${c.name}! DECK ${run.deck.length}`; },
      doB:() => 'The mirror fogs over.' },
    { title:'❓ Blood Fountain', text:'The fountain runs red and warm. Drink deep, or fill your flask?',
      a:'🩸 Drink → heal 18 HP', b:'🧪 Fill flask → +1 POTION',
      doA:() => { run.hp = Math.min(run.maxHp, run.hp + 18); return '❤️ Healed 18 HP'; },
      doB:() => { run.potions++; return `🧪 +1 POTION (×${run.potions})`; } },
    { title:'❓ The Wandering Smith', text:'"One card, reforged perfect. Or I melt a weak one down for gold."',
      a:'🔨 Upgrade a card free', b:'🗑️ Melt a starter → +60 GOLD',
      doA:() => { const c = run.deck.find((x) => !x.upgraded && x.rarity !== 'starter') || run.deck.find((x) => !x.upgraded); if (c) run.deck[run.deck.indexOf(c)] = makeCard(c.id, true); return c ? `🔨 ${c.name}+ forged!` : 'Nothing to upgrade.'; },
      doB:() => { const i = run.deck.findIndex((x) => x.rarity === 'starter'); if (i >= 0 && run.deck.length > 5) run.deck.splice(i, 1); run.gold += 60; return '🪙 +60 GOLD, deck thinned.'; } },
    { title:'❓ Ember Lottery', text:'A brazier of numbered coals. Stake gold on the flame you fancy.',
      a:'🎰 Stake 30 GOLD (50% win 90)', b:'🪙 Take 15 GOLD, no risk',
      doA:() => { if (run.gold < 30) return '🪙 Not enough GOLD.'; run.gold -= 30; if (rng.chance(0.5)) { run.gold += 90; return '🎉 +90 GOLD!'; } return '💀 The coal dies. -30 GOLD.'; },
      doB:() => { run.gold += 15; return '🪙 +15 GOLD'; } },
    { title:'❓ Cursed Tome', text:'Pages whisper card names. Read it and grow stronger — and frailer.',
      a:'📖 Read → gain a RARE card, -8 HP', b:'🔥 Burn it → +40 GOLD',
      doA:() => { run.hp -= 8; const rares = CARD_POOL.filter((c) => c.rarity === 'rare'); const c = makeCard(rng.pick(rares).id); run.deck.push(c); return `📖 ${c.name} joins your DECK!`; },
      doB:() => { run.gold += 40; return '🔥 +40 GOLD from the ashes.'; } },
  ];
  const ev = rng.pick(events);
  setStage(`<div class="panel"><h2>${ev.title}</h2><p>${ev.text}</p>
    <div class="choice-row">
      <button class="big-btn" id="event-a">${ev.a}</button>
      <button class="big-btn alt" id="event-b">${ev.b}</button>
    </div></div>`);
  const resolve = (fn) => () => { const msg = fn(); sfx.coin(); if (run.hp <= 0) return playerDied(); toast(msg); showMap(); };
  el('event-a').onclick = resolve(ev.doA);
  el('event-b').onclick = resolve(ev.doB);
}

function runStatsHtml() {
  return `<div class="stat-grid">
    <div class="stat-box"><b>${run.stats.floorsClimbed + 1}/15</b>Floors</div>
    <div class="stat-box"><b>${run.deck.length}</b>Deck cards</div>
    <div class="stat-box"><b>${run.stats.battles}</b>Battles</div>
    <div class="stat-box"><b>${run.stats.cardsPlayed}</b>Cards played</div>
    <div class="stat-box"><b>${run.relics.length}/16</b>Relics</div>
    <div class="stat-box"><b>${run.gold}</b>Gold left</div>
  </div>`;
}
function showVictory() {
  screen = 'victory';
  sfx.win();
  setStage(`<div class="panel"><h1>🏆 THE SPIRE FALLS!</h1>
    <p>You slew the Spire Tyrant on floor 15 with ${run.hp} HP to spare.
    The embers cool. The climb is yours, Ember Knight.</p>
    ${runStatsHtml()}
    <button class="big-btn" id="again-btn">🔥 NEW RUN</button></div>`);
  el('again-btn').onclick = () => { newRun(); showTitle(); };
}
function playerDied() {
  if (checkRevive(run)) {
    toast('🪶 Phoenix Feather revives you at 50% HP!');
    sfx.win();
    if (screen === 'combat' && combat) renderCombat(); else showMap();
    return;
  }
  screen = 'defeat';
  sfx.lose();
  setStage(`<div class="panel"><h1>💀 THE SPIRE CLAIMS YOU</h1>
    <p>Your run ends on floor ${run.floor}. The deck scatters like ash —
    but every climb teaches the next. Draft sharper, block the big INTENTs.</p>
    ${runStatsHtml()}
    <button class="big-btn" id="again-btn">🔥 CLIMB AGAIN</button></div>`);
  el('again-btn').onclick = () => { newRun(); showTitle(); };
}

// Deterministic screenshot staging: real game state, seeded, rich mid-run scenes.
// v2 staging: three-foe cover with mixed intents, a 4-choice draft over the
// deck inventory, and a phase-2 boss about to summon — no two hands alike.
function stageShot(kind) {
  newRun(kind === 'boss' ? 'knight' : 'witch', 1);
  run.floor = 8;
  run.hp = 51; run.gold = 214; run.potions = 3;
  run.relics = ['ember-crown', 'tower-shield', 'war-drum', 'lucky-coin', 'thorn-mail'];
  run.deck.push(makeCard('venom-burst'), makeCard('poison-darts'), makeCard('bramble-guard'),
    makeCard('aegis-form'), makeCard('cinder-spear', true), makeCard('battle-focus'),
    makeCard('headsman'), makeCard('starfall'));
  run.stats = { battles: 7, elites: 2, cardsPlayed: 58, goldEarned: 286, floorsClimbed: 7 };
  let node = run.map[0][1];
  for (let f = 0; f < 7; f++) {
    node.done = true;
    run.currentNodeId = node.id;
    node = findNode(run.map, node.next[0]);
  }
  if (kind === 'map') { showMap(); return; }
  if (kind === 'title') { showTitle(); return; }
  if (kind === 'deck') { showDeck(); return; }
  if (kind === 'shop') { run.floor = 9; showShop(); return; }
  if (kind === 'reward') {
    pendingReward = [makeCard('starfall'), makeCard('headsman'), makeCard('storm-heart'), makeCard('grand-slam')];
    screen = 'reward';
    const strip = run.deck.map((c) => `<span class="deck-chip ${c.type}">${c.icon} ${c.name}${c.upgraded ? '+' : ''}</span>`).join('');
    setStage(`<div class="panel">
      <h2>🏆 ELITE SLAIN! +58 🪙 GOLD · 🧪 +1 POTION</h2>
      <p>💀 Relic gained: <b>🌵 Thorn Mail</b> — start each battle with 3 Thorns.
      🪙 Lucky Coin: <b>draft 1 of 4 cards</b> for your DECK (${run.deck.length} cards) — or skip to keep it lean.</p>
      <div class="choice-row">${pendingReward.map((c, i) => `<div class="shop-item">${cardHtml(c)}<div class="price">Press ${i + 1} / click</div></div>`).join('')}</div>
      <div class="deck-strip"><b>🂠 YOUR DECK (${run.deck.length}):</b> ${strip}</div>
      <button class="big-btn alt">Skip card → MAP</button>
    </div>`);
    return;
  }
  const isBoss = kind === 'boss';
  if (isBoss) { run.floor = 15; run.hp = 44; run.ascension = 1; }
  const enemies = isBoss
    ? [makeEnemy('spire-tyrant', rng, 15, 1), makeEnemy('cinder-imp', rng, 15, 1), makeEnemy('ember-bat', rng, 15, 1)]
    : [makeEnemy('dusk-knight', rng, 8, 1), makeEnemy('thorn-witch', rng, 8, 1), makeEnemy('ash-spider', rng, 8, 1)];
  enemies[0].hp = Math.floor(enemies[0].maxHp * (isBoss ? 0.46 : 0.72));
  enemies[0].vuln = 2; enemies[0].poison = isBoss ? 7 : 5;
  enemies[0].moveIndex = isBoss ? 3 : 0; // boss: SUMMON intent; knight: DEFEND intent
  enemies[1].moveIndex = isBoss ? 2 : 1; enemies[1].weak = 1; // imp/witch: ATTACK intent
  enemies[2].moveIndex = isBoss ? 2 : 1; // bat: BUFF intent; spider: DEBUFF intent
  if (!isBoss) enemies[2].poison = 3;
  combat = startCombat(run, enemies, rng);
  combat.hand = isBoss
    ? [makeCard('grand-slam'), makeCard('headsman'), makeCard('bulwark'), makeCard('war-chant'), makeCard('ember-rebirth')]
    : [makeCard('venom-burst'), makeCard('poison-darts'), makeCard('cinder-spear', true),
       makeCard('bramble-guard'), makeCard('battle-focus'), makeCard('aegis-form')];
  combat.energy = isBoss ? 3 : 4;
  combat.block = 11; combat.strength = 2; combat.thorns = 3;
  combat.powers = isBoss ? ['emberheart', 'storm'] : ['aegis'];
  combat.turn = isBoss ? 5 : 3;
  combat.drawPile = run.deck.slice(0, isBoss ? 5 : 6);
  combat.discardPile = run.deck.slice(0, isBoss ? 6 : 4);
  combat.exhaustPile = run.deck.slice(6, 8);
  combat.log = isBoss
    ? ['👹 PHASE 2: the Tyrant will SUMMON an imp!', '☠️ Poison 7 ticks on the Tyrant.', '🌟 Emberheart + Storm Heart active.']
    : ['🛡️ Dusk Knight will DEFEND — hit the Witch first!', '☠️ Poison spreads: Knight 5, Spider 3.', '🌵 Thorns 3 · 🔰 Aegis keeps half your Block.'];
  screen = 'combat';
  renderCombat();
  // Staged damage numbers, frozen mid-flight so the frame shows the hit landing.
  const staged = isBoss ? [['-21', 29, 515], ['☠️ -7', 41.5, 562, 'heal'], ['🛡️ BLOCKED', 5, 425, 'block']]
                        : [['-14', 31.5, 488], ['☠️ -5', 41.5, 560, 'heal'], ['🌵 -3', 66.5, 500]];
  // v5: freeze the slash arc + burst on the foe who just took the hit.
  slashFx(isBoss ? 36.5 : 37, 452, true);
  for (const [text, left, bottom, cls] of staged) {
    const d = document.createElement('div');
    d.className = `floater staged ${cls || ''}`; d.textContent = text;
    d.style.left = `${left}%`; d.style.bottom = `${bottom}px`;
    el('floaters').appendChild(d);
  }
}

let deckReturn = null;
function showDeck() {
  deckReturn = screen; screen = 'deck';
  setStage(deckHtml(run));
  el('deck-close').onclick = () => {
    if (deckReturn === 'combat' && combat) { screen = 'combat'; renderCombat(); }
    else if (deckReturn === 'title') showTitle();
    else showMap();
  };
}
function spawnEmbers() {
  const wrap = el('embers');
  for (let i = 0; i < 26; i++) {
    const e = document.createElement('div');
    e.className = 'ember';
    e.style.left = `${(i * 37) % 100}%`;
    e.style.bottom = `${(i * 13) % 30}%`;
    e.style.animationDuration = `${3.4 + (i % 7) * 0.7}s`;
    e.style.animationDelay = `${(i % 9) * 0.45}s`;
    wrap.appendChild(e);
  }
}

document.addEventListener('keydown', (event) => {
  if (screen === 'combat' && /^[1-9]$/.test(event.key)) playFromHand(Number(event.key) - 1);
  else if (screen === 'combat' && event.key === 'Enter') doEndTurn();
  else if (screen === 'reward' && /^[1-4]$/.test(event.key)) takeReward(Number(event.key) - 1);
  else if (event.key.toLowerCase() === 'm' && run && screen !== 'combat') showMap();
  else if (event.key.toLowerCase() === 'd' && run && screen !== 'deck') showDeck();
});
el('potion-btn').onclick = () => {
  if (!run || run.potions <= 0) return toast('🧪 No potions left!');
  if (run.hp >= run.maxHp) return toast('❤️ Already at full HP.');
  run.potions--;
  run.hp = Math.min(run.maxHp, run.hp + 20);
  sfx.coin(); toast('🧪 Ember Potion: +20 HP');
  renderHud(run);
  if (screen === 'combat' && combat) renderCombat();
};
el('hud-deck').onclick = () => { if (run && screen !== 'deck') showDeck(); };
el('mute-btn').onclick = () => { el('mute-btn').textContent = toggleMute() ? '🔇' : '🔊'; };

spawnEmbers();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);
else { newRun(); showTitle(); }
