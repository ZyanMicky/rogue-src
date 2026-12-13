// Three acts of five floors each, named on the map so the road reads as a journey.
export const ACTS = ['I · Ashen Halls', 'II · Ember Galleries', "III · Tyrant's Crown"];
export const actOf = (floor) => ACTS[Math.min(2, Math.floor((floor - 1) / 5))];
// Branching 15-floor map: battle / elite / rest / shop / event rooms under one boss.
export const NODE_META = {
  battle:{ icon:'⚔️', label:'BATTLE' }, elite:{ icon:'💀', label:'ELITE' },
  rest:{ icon:'🔥', label:'REST' }, shop:{ icon:'🪙', label:'SHOP' },
  event:{ icon:'❓', label:'EVENT' }, boss:{ icon:'👹', label:'BOSS' },
};
export function generateMap(rng, floors = 15) {
  const rows = [];
  for (let f = 0; f < floors; f++) {
    if (f === floors - 1) { rows.push([{ id:`${f}-0`, floor:f, col:1.5, type:'boss', next:[], done:false }]); continue; }
    const count = f === 0 ? 3 : rng.int(3, 4);
    const row = [];
    for (let c = 0; c < count; c++) {
      let type = 'battle';
      const roll = rng.next();
      if (f === floors - 2) type = 'rest';
      else if (f >= 4 && roll < 0.14) type = 'elite';
      else if (roll < 0.30) type = 'event';
      else if (roll < 0.42) type = 'rest';
      else if (roll < 0.52) type = 'shop';
      row.push({ id:`${f}-${c}`, floor:f, col:c + (4 - count) / 2, type, next:[], done:false });
    }
    rows.push(row);
  }
  for (let f = 0; f < floors - 1; f++) {
    for (const node of rows[f]) {
      const targets = rows[f + 1].filter((n) => Math.abs(n.col - node.col) <= 1.6);
      const picks = rng.shuffle(targets).slice(0, Math.min(targets.length, rng.int(1, 2)));
      node.next = picks.map((n) => n.id);
    }
    // Guarantee every node above is reachable from somewhere below.
    for (const above of rows[f + 1]) {
      if (!rows[f].some((n) => n.next.includes(above.id))) {
        const nearest = [...rows[f]].sort((a, b) => Math.abs(a.col - above.col) - Math.abs(b.col - above.col))[0];
        nearest.next.push(above.id);
      }
    }
  }
  return rows;
}
export function findNode(rows, id) {
  for (const row of rows) { const n = row.find((x) => x.id === id); if (n) return n; }
  return null;
}
export function availableNodes(run) {
  if (!run.currentNodeId) return run.map[0];
  const cur = findNode(run.map, run.currentNodeId);
  if (!cur || cur.floor >= run.map.length - 1) return [];
  return cur.next.map((id) => findNode(run.map, id)).filter(Boolean);
}
