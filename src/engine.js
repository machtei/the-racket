/* State-making game engine. Pure logic, no DOM. Used by the simulator (node) and the game (browser). */
(function (root) {
'use strict';

const DEF = {
  k: 3,                 // combat decisiveness: p(att wins) = a^k / (a^k + d^k)
  costSoldier: 1, costState: 9, costArt: 2,
  upkeepDiv: 3,         // 1 coin of upkeep per this many soldiers
  turns: 120,           // hard cap; the game normally ends earlier (unification or defeat)
  chalLoss: 10, chalGrace: 3, chalUp: 0.12, chalDown: 0.04, chalRelax: 5, chalFloor: 0.4, chalBeyond: 1.5, officeYield: 2, hoardKeep: 1e9, chalM: 0.55, chalAggr: 1.4,
  maxTiles: 3,          // every AI state starts with at most this many tiles (0 = the 18 named principalities)
  fortressShare: 0.4,   // share of ordinary coastal states that are fortified (deadly landings)
  aiSave: 1,            // AI states save up for administration
  landingLoot: 30,      // treasury of each lightly guarded port on the landing menu
  landingSoldiers: 12,  // soldiers on the boat at turn 0
  conquestBonus: 1.0,   // share of a fallen rival's treasury taken by whoever takes its last tile
  officeBeyond: 0.5,    // yield of offices beyond one per tile
  capShare: 0.2,        // share of France the clear leader needs to win at the turn cap
  unifyShare: 0.6,      // share of French tiles that counts as unifying France
  aiAggr: 0.5,          // scales how aggressive AI states are
  aiVsPlayer: 1.0,      // how attractive the player is as a target relative to other AI states
  newsRich: 30, newsArmy: 25, newsFallPeak: 4, newsFallLoot: 12,   // only notable falls make the news
  splitGrace: 1,        // from this turn on, tiles cut off from a state's main territory break away
  aiGuess: 0.75, rampFrom: 1, rampSlope: 0.06, rampMax: 1.0,        // share of a rival's visible soldiers an AI expects at home
};

// name, lon, lat, archetype, claimed cells at start
const SEEDS = [
  ['Francia',     2.3, 48.9, 'balanced',   13],
  ['Burgundy',    4.8, 47.1, 'bureaucrat', 12],
  ['Flanders',    3.6, 50.8, 'bureaucrat', 10],
  ['Aquitaine',   0.2, 44.6, 'warlord',    13],
  ['Brittany',   -3.0, 48.2, 'decadent',    9],
  ['Lotharingia', 6.0, 48.8, 'warlord',    12],
  ['Provence',    5.0, 43.8, 'decadent',   10],
  ['Swabia',    8.0, 46.8, 'bureaucrat', 11],
  ['Navarre',    -1.5, 42.8, 'warlord',    10],
  ['Palatinate',   8.0, 50.2, 'balanced',   11],
  ['Lombardy',    9.4, 45.4, 'bureaucrat',  9],
  ['Anjou',      -0.3, 47.4, 'balanced',   11],
  ['Poitou',      0.3, 46.0, 'warlord',    10],
  ['Champagne',   4.3, 49.3, 'bureaucrat', 10],
  ['Auvergne',    3.2, 45.3, 'warlord',    11],
  ['Savoy',       6.3, 45.4, 'balanced',    9],
  ['Toulouse',   2.5, 43.7, 'bureaucrat', 11],
  ['Alsace',      7.4, 48.2, 'decadent',    8],
];
const NAMEGEO = 'Brittany,-3,48.2;Léon,-4.2,48.5;Cornouaille,-4,48;Penthièvre,-2.8,48.5;Vannes,-2.7,47.7;Rennes,-1.7,48.1;Nantes,-1.6,47.2;Mortain,-0.9,48.7;Cotentin,-1.4,49.3;Bayeux,-0.7,49.3;Normandy,0,49.1;Alençon,0.1,48.4;Perche,0.8,48.5;Maine,-0.2,48;Anjou,-0.5,47.4;Touraine,0.7,47.4;Blois,1.3,47.6;Orléans,1.9,47.9;Chartres,1.5,48.4;Dreux,1.4,48.7;Évreux,1.2,49;Rouen,1.1,49.4;Eu,1.5,50;Ponthieu,1.8,50.2;Amiens,2.3,49.9;Beauvais,2.1,49.4;Vexin,1.7,49.2;Francia,2.3,48.9;Gâtinais,2.7,48.1;Sens,3.3,48.2;Auxerre,3.6,47.8;Nevers,3.2,47;Berry,2.3,47;Bourbon,3.3,46.5;Marche,2,46.2;Limousin,1.3,45.6;Angoumois,0.2,45.6;Saintonge,-0.7,45.7;Aunis,-1,46.1;Poitou,0.3,46.6;Périgord,0.8,45.1;Albret,0,44.2;Gascony,-0.3,44;Armagnac,0.2,43.8;Béarn,-0.5,43.2;Bigorre,0.1,43;Comminges,0.8,43;Foix,1.6,42.9;Toulouse,1.4,43.6;Quercy,1.5,44.5;Rouergue,2.5,44.3;Albi,2.1,43.9;Gévaudan,3.5,44.5;Velay,3.8,45;Auvergne,3.2,45.5;Carcassonne,2.3,43.2;Narbonne,3,43.2;Montpellier,3.9,43.6;Roussillon,2.9,42.6;Cerdanya,1.9,42.4;Urgell,1.2,42.4;Pallars,0.9,42.3;Barcelona,2.2,41.8;Aragon,-0.5,42;Navarre,-1.6,42.8;Uzès,4.4,44;Orange,4.8,44.1;Venaissin,5,44;Provence,5.5,43.7;Marseille,5.4,43.3;Forcalquier,5.8,44;Nice,7.2,43.7;Embrun,6.5,44.6;Gap,6.1,44.5;Dauphiné,5.7,45.2;Vienne,4.9,45.5;Lyon,4.8,45.8;Forez,4.2,45.6;Beaujolais,4.6,46;Mâcon,4.8,46.3;Bresse,5.2,46.2;Bugey,5.6,45.9;Burgundy,4.8,47.1;Savoy,6.3,45.4;Maurienne,6.5,45.2;Tarentaise,6.8,45.5;Genevois,6,46;Chablais,6.8,46.3;Geneva,6.15,46.2;Aosta,7.3,45.7;Turin,7.7,45.1;Saluzzo,7.5,44.6;Montferrat,8.2,45;Genoa,8.9,44.4;Milan,9.2,45.5;Lombardy,9.6,45.4;Valais,7.6,46.2;Lausanne,6.6,46.5;Bern,7.4,46.9;Neuchâtel,6.9,47;Franche-Comté,5.9,47;Montbéliard,6.8,47.5;Basel,7.6,47.6;Zürich,8.5,47.4;Swabia,9,48;Alsace,7.4,48.2;Strasbourg,7.75,48.6;Baden,8.2,48.8;Württemberg,9.2,48.8;Zweibrücken,7.3,49.2;Saarbrücken,7,49.2;Lorraine,6.2,48.5;Vaudémont,6,48.3;Bar,5.2,48.8;Champagne,4.3,48.5;Troyes,4.1,48.3;Reims,4,49.25;Laon,3.6,49.6;Vermandois,3.3,49.8;Verdun,5.4,49.2;Toul,5.9,48.7;Metz,6.2,49.1;Luxembourg,6.1,49.6;Trier,6.6,49.8;Speyer,8.4,49.3;Worms,8.4,49.6;Palatinate,8.2,49.5;Mainz,8.3,50;Nassau,8,50.3;Hesse,9,50.6;Cologne,6.9,50.9;Jülich,6.4,50.9;Liège,5.6,50.6;Namur,4.9,50.5;Brabant,4.6,50.9;Hainaut,3.9,50.4;Cambrai,3.2,50.2;Artois,2.7,50.4;Boulogne,1.6,50.7;Flanders,3.2,51;Zeeland,3.8,51.5;Cleves,6.1,51.4'.split(';').map(s => { const p = s.split(','); return [p[0], +p[1], +p[2]]; });
const PLAYER_SEED = [-0.4, 49.5];

// strategy parameters (used by AI polities and by scripted test players)
const MIX = [1, 1, 0.85, 0.75, 0.7, 0.65, 0.6, 0.5, 0.5, 0.5, 0.4, 0.35, 0.3, 0.25, 0.15, 0, 0, 0.5]; // military orientation of each AI state (1 = soldiers only, 0 = offices only)
function aiProfile(m, art, k) { return { m, art: art || 0, aggr: (0.6 + 0.8 * m) * (k || 1), reserve: 0.4 - 0.2 * m, capped: true }; }
const ARCH = {
  warlord:    { art: 0,   stateT: 0.15, soldierShare: 1.0, reserve: 0.25, aggr: 1.4, ready: 1.0 },
  balanced:   { art: 0,   stateT: 0.7,  soldierShare: 0.6, reserve: 0.30, aggr: 1.0, ready: 0.85 },
  bureaucrat: { art: 0,   stateT: 1.0,  soldierShare: 0.4, reserve: 0.40, aggr: 0.8, ready: 0.7 },
  decadent:   { art: 0.4, stateT: 0.2,  soldierShare: 0.7, reserve: 0.20, aggr: 0.6, ready: 0.5 },
};

function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function winProb(a, d, k) {
  if (a <= 0) return 0;
  if (d <= 0) return 1;
  const x = Math.pow(a, k), y = Math.pow(d, k);
  return x / (x + y);
}

function newGame(map, seed, opts) {
  const P = Object.assign({}, DEF, opts || {});
  const R = rng(seed || 1);
  const { cols, rows } = map;
  const N = cols * rows;
  const dx = (map.lon1 - map.lon0) / cols, dy = (map.lat1 - map.lat0) / rows;
  const owner = new Int16Array(N).fill(-2);           // -2 = not playable, -1 = unclaimed land
  for (let i = 0; i < N; i++) if (map.play[i]) owner[i] = -1;
  const nbr = [];
  for (let i = 0; i < N; i++) {
    const r = (i / cols) | 0, c = i % cols, l = [];
    if (r > 0) l.push(i - cols); if (r < rows - 1) l.push(i + cols);
    if (c > 0) l.push(i - 1);    if (c < cols - 1) l.push(i + 1);
    nbr.push(l);
  }
  const cellOf = (lon, lat) => {
    const c = Math.max(0, Math.min(cols - 1, Math.floor((lon - map.lon0) / dx)));
    const r = Math.max(0, Math.min(rows - 1, Math.floor((map.lat1 - lat) / dy)));
    return r * cols + c;
  };
  const xy = i => [i % cols, (i / cols) | 0];
  const dist = (a, b) => { const A = xy(a), B = xy(b); return Math.hypot(A[0] - B[0], A[1] - B[1]); };
  const snap = (cell) => {
    let best = -1, bd = 1e9;
    for (let i = 0; i < N; i++) if (owner[i] === -1) { const d = dist(i, cell); if (d < bd) { bd = d; best = i; } }
    return best;
  };

  const pols = [];
  const mk = (name, arch, isPlayer, A) => ({
    id: pols.length, name, arch, isPlayer, A, alive: true,
    coin: 0, soldiers: 0, state: 0, art: 0, seedCell: -1, lastIncome: 0, lastUpkeep: 0, deserted: 0,
  });

  const player = mk('You', 'player', true, null);
  pols.push(player);
  const quota = [0];
  const mix = MIX.slice(); for (let i = mix.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
  // optional: split Europe into many tiny states (2-3 tiles each) instead of the 18 named principalities
  let seedList = SEEDS;
  if (P.maxTiles) {
    const cells = []; for (let i = 0; i < N; i++) if (owner[i] === -1) cells.push(i);
    const target = Math.ceil(cells.length / ((P.maxTiles + 2) / 2)), chosen = [];
    const usedN = new Set(), geoName = c => { const lo = map.lon0 + ((c % cols) + 0.5) / cols * (map.lon1 - map.lon0), la = map.lat1 - (((c / cols) | 0) + 0.5) / rows * (map.lat1 - map.lat0); let best = null, bd = 1e9; for (const g of NAMEGEO) { if (usedN.has(g[0])) continue; const d = Math.hypot((g[1] - lo) * 0.69, g[2] - la); if (d < bd) { bd = d; best = g[0]; } } if (best) usedN.add(best); return best; };
    for (let k = 0; k < target; k++) {
      let bestC = -1, bestD = -1;
      for (let t = 0; t < 14; t++) { const c = cells[Math.floor(R() * cells.length)]; if (chosen.includes(c)) continue;
        let md = 1e9; for (const q of chosen) md = Math.min(md, dist(c, q)); if (md > bestD) { bestD = md; bestC = c; } }
      if (bestC < 0) break; chosen.push(bestC);
    }
    seedList = chosen.map((c, k) => [geoName(c) || ('Fief ' + (k + 1)), 0, 0, 'tiny', 2 + (R() < 0.5 ? 1 : 0), c]);
  }
  for (const s of seedList) {
    const m = mix[(pols.length - 1) % mix.length];
    const p = mk(s[0], m >= 0.9 ? 'war' : m <= 0.1 ? 'capital' : 'mixed', false, aiProfile(m, (m > 0.3 && m < 0.65 && R() < 0.2) ? 0.3 : 0, P.aiAggr));
    p.m = m;
    p.seedCell = s[5] !== undefined ? s[5] : snap(cellOf(s[1], s[2]));
    if (p.seedCell < 0) continue;
    owner[p.seedCell] = p.id; pols.push(p); quota[p.id] = s[4];
  }
  // round-robin growth
  let progressed = true;
  const cnt = id => { let n = 0; for (let i = 0; i < N; i++) if (owner[i] === id) n++; return n; };
  const have = pols.map(p => cnt(p.id));
  while (progressed) {
    progressed = false;
    for (const p of pols) {
      if (p.isPlayer || have[p.id] >= quota[p.id]) continue;
      let best = -1, bd = 1e9;
      for (let i = 0; i < N; i++) if (owner[i] === p.id) for (const n of nbr[i]) if (owner[n] === -1) {
        const d = dist(n, p.seedCell) + R() * 0.4; if (d < bd) { bd = d; best = n; }
      }
      if (best >= 0) { owner[best] = p.id; have[p.id]++; progressed = true; }
    }
  }
  // starting resources
  for (const p of pols) {
    const land = have[p.id];
    if (p.isPlayer) { p.coin = 0; p.soldiers = P.landingSoldiers; continue; }
    p.soldiers = Math.ceil(land * 0.2);
    p.state = Math.floor(land * (1 - p.A.m) * 0.35);
    p.coin = Math.floor(land * 0.3);
  }
  const coastal = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (map.play[i]) {
    const r = (i / cols) | 0, c = i % cols;
    const nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
    if (nb.some(([a, b]) => a >= 0 && b >= 0 && a < rows && b < cols && !map.landish[a * cols + b])) coastal[i] = 1;
  }
  // landing menu: absorb unclaimed coastal tiles, then make 2-3 coastal states weak (good landings) and the rest strong (bad)
  let landingMenu = { weak: [], strong: [] };
  {
    for (let i = 0; i < N; i++) if (coastal[i] && owner[i] === -1) {
      const cnt = {}; for (const n of nbr[i]) if (owner[n] >= 0) cnt[owner[n]] = (cnt[owner[n]] || 0) + 1;
      let b = -1, bc = 0; for (const k in cnt) if (cnt[k] > bc) { bc = cnt[k]; b = +k; }
      if (b >= 0) owner[i] = b;
    }
    const owners = []; for (let i = 0; i < N; i++) if (coastal[i] && owner[i] >= 0 && owner[i] !== 0 && !owners.includes(owner[i])) owners.push(owner[i]);
    for (let i = owners.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [owners[i], owners[j]] = [owners[j], owners[i]]; }
    const G = Math.max(1, Math.min(owners.length - 1, 2 + (R() < 0.5 ? 1 : 0)));
    owners.forEach((id, k) => {
      const p = pols[id];
      if (k < G) { p.soldiers = 3 + Math.floor(R() * 3); landingMenu.weak.push(id);
        // a rich, lightly guarded one-tile port: conquering it seizes its whole treasury
        let keep = -1; for (let i = 0; i < N; i++) if (owner[i] === id && coastal[i]) { keep = i; break; }
        for (let pass = 0; pass < 6; pass++) for (let i = 0; i < N; i++) if (owner[i] === id && i !== keep) {
          const cn = {}; for (const n of nbr[i]) if (owner[n] >= 0 && owner[n] !== id) cn[owner[n]] = (cn[owner[n]] || 0) + 1;
          let b = -1, bc = 0; for (const k2 in cn) if (cn[k2] > bc) { bc = cn[k2]; b = +k2; }
          if (b >= 0) owner[i] = b; else if (pass === 5) owner[i] = -1; }
        p.state = 0; p.coin = P.landingLoot; }
      else if (!P.maxTiles || R() < P.fortressShare) { p.soldiers = Math.round(P.landingSoldiers * (1.3 + R() * 0.5)); landingMenu.strong.push(id); }
    });
  }
  const w = { P, map, owner, nbr, pols, turn: 0, landingMenu, R, cellOf, xy, dist, history: [], over: false, end: null, coastal, frShare: 0, log: [] };
  snapshot(w);
  return w;
}

// ---------- helpers ----------
function land(w, id) { let n = 0; const o = w.owner; for (let i = 0; i < o.length; i++) if (o[i] === id) n++; return n; }
function cellsOf(w, id) { const a = []; const o = w.owner; for (let i = 0; i < o.length; i++) if (o[i] === id) a.push(i); return a; }
function centroid(w, cells) {
  let x = 0, y = 0; for (const c of cells) { const p = w.xy(c); x += p[0]; y += p[1]; }
  return [x / cells.length, y / cells.length];
}
function officeIncome(w, st, l) { return (w.P.officeYield || 1) * (Math.min(st, l) + Math.floor(Math.max(0, st - l) * w.P.officeBeyond)); }
function incomeOf(w, p) { const l = land(w, p.id); return l + officeIncome(w, p.state, l); }
// what happens at the end of this turn if nothing else changes: income, upkeep, and desertion if the treasury cannot cover upkeep
function settleCalc(w, p) {
  const l = land(w, p.id), income = l + officeIncome(w, p.state, l); let so = p.soldiers, lostS = 0;
  const up0 = upkeepOf(w, so);
  while (so > 0 && p.coin + income - upkeepOf(w, so) < 0) { so--; lostS++; }
  return { income, upkeep: up0, pre: p.coin + income - up0, coinNext: p.coin + income - upkeepOf(w, so), lost: { s: lostS, o: 0, t: 0 }, soldiers: so, state: p.state, land: l };
}
function upkeepOf(w, n) { return Math.floor(n / w.P.upkeepDiv); }
function alivePols(w) { return w.pols.filter(p => p.alive); }
function snapshot(w) {
  w.history.push({ turn: w.turn, land: w.pols.map(p => p.alive ? land(w, p.id) : 0), alive: alivePols(w).length });
}

// ---------- investment ----------
function planInvest(w, p, A) {
  let coin = p.coin; const P = w.P, r = { art: 0, state: 0, soldier: 0 };
  const l = land(w, p.id);
  if (A.m !== undefined) {       // spectrum policy: a fixed share of coin to soldiers, the rest to offices
    if (A.art > 0) { r.art = Math.floor(coin * A.art / P.costArt); coin -= r.art * P.costArt; }
    // administration: aim for a share of one unit per tile, saving up for it (units are lumpy) instead of spending every coin on soldiers
    const cap = l * (A.beyond || P.officeCap || 1), target = Math.min(cap, Math.ceil((1 - A.m) * l - 1e-9));
    while (p.state + r.state < target && coin >= P.costState) { r.state++; coin -= P.costState; }
    if (!P.aiSave) { /* legacy: share of this turn's coin */ }
    const short = p.state + r.state < target;
    r.soldier = Math.floor((short ? Math.floor(coin * A.m) : coin) / P.costSoldier);
    if (A.capped) {
      const inc = l + officeIncome(w, p.state + r.state, l);
      const ready = A.m <= 0 ? 0.05 : (P.aiReady || 0.9);   // spend all surplus on soldiers, up to break-even upkeep   // states that also build offices can sustain bigger armies
      r.soldier = Math.min(r.soldier, Math.max(0, Math.floor(ready * P.upkeepDiv * inc) - p.soldiers));
      { const left = coin - r.soldier * P.costSoldier, keep = (P.hoardKeep === undefined ? 4 : P.hoardKeep) * inc;   // a big hoard is spent on war
        if (left > keep) r.soldier += Math.floor((left - keep) / P.costSoldier); }
    }
    return r;
  }
  if (A.art > 0) { r.art = Math.floor(coin * A.art / P.costArt); coin -= r.art * P.costArt; }
  while (p.state + r.state < A.stateT * l && p.state + r.state < l && coin >= P.costState) { r.state++; coin -= P.costState; }
  r.soldier = Math.floor(coin * A.soldierShare / P.costSoldier);
  if (A.ready) {      // AIs hold an army up to a share of what their income can sustain (no hoarding, no overspending)
    const inc = l + officeIncome(w, p.state + r.state, l);
    r.soldier = Math.min(r.soldier, Math.max(0, Math.floor(A.ready * P.upkeepDiv * inc) - p.soldiers));
  }
  return r;
}
function applyInvest(w, p, inv) {
  const P = w.P;
  const cost = inv.art * P.costArt + inv.state * P.costState + inv.soldier * P.costSoldier;
  if (cost > p.coin) return false;
  p.coin -= cost; p.art += inv.art; p.state += inv.state; p.soldiers += inv.soldier;
  return true;
}

// ---------- defence allocation (core first) ----------
function allocateDefence(w, T, attackedCells, attackTotals, D) {
  // attackedCells: cells owned by T under attack. Returns Map cell -> defenders
  const out = new Map(); if (!attackedCells.length) return out;
  const cen = centroid(w, cellsOf(w, T));
  const sorted = attackedCells.slice().sort((a, b) => {
    const da = Math.hypot(w.xy(a)[0] - cen[0], w.xy(a)[1] - cen[1]);
    const db = Math.hypot(w.xy(b)[0] - cen[0], w.xy(b)[1] - cen[1]);
    return da - db;
  });
  let rem = D;
  for (const c of sorted) { const g = Math.min(rem, (attackTotals.get(c) || 0) + 1); out.set(c, g); rem -= g; }
  let i = 0; while (rem > 0) { const c = sorted[i % sorted.length]; out.set(c, out.get(c) + 1); rem--; i++; }
  return out;
}

// ---------- attack planning (AI / scripted players) ----------
function planAttacks(w, p, A) {
  const P = w.P, o = w.owner;
  const landing = land(w, p.id) === 0;
  const avail = Math.floor(p.soldiers * (landing ? 1 : 1 - A.reserve));
  if (avail < 1) return [];
  const border = new Map();      // owner -> Set(cells)
  if (landing) { for (let i = 0; i < o.length; i++) if (w.coastal[i] && o[i] !== -2) { if (!border.has(o[i])) border.set(o[i], new Set()); border.get(o[i]).add(i); } }
  else for (let i = 0; i < o.length; i++) if (o[i] === p.id) for (const n of w.nbr[i]) {
    const ow = o[n]; if (ow === -2 || ow === p.id) continue;
    if (!border.has(ow)) border.set(ow, new Set()); border.get(ow).add(n);
  }
  let left = avail; const orders = []; const used = new Set();
  for (let round = 0; round < 3 && left >= 1; round++) {
    let best = null;
    for (const [T, set] of border) {
      const cells = [...set].filter(c => !used.has(c)); if (!cells.length) continue;
      let cen = null, D = 0;
      if (T >= 0) { const tp = w.pols[T]; if (!tp.alive) continue; cen = centroid(w, cellsOf(w, T)); D = tp.soldiers * P.aiGuess; }
      const dc = c => cen ? Math.hypot(w.xy(c)[0] - cen[0], w.xy(c)[1] - cen[1]) : 0;
      cells.sort((a, b) => dc(b) - dc(a));        // periphery first
      for (let s = 1; s <= 6; s++) {
        const m = Math.min(cells.length, Math.floor(left / s)); if (m < 1) continue;
        const pick = cells.slice(0, m).sort((a, b) => dc(a) - dc(b));
        let rem = D, E = 0;
        for (const c of pick) { const g = Math.min(rem, s + 1); rem -= g; E += winProb(s, g, P.k); }
        const loss = pick.length * s - E * s * 0.4;
        let score = E * 6 * A.aggr * ((landing || p.isPlayer) ? 1 : Math.min(P.rampMax, Math.max(0, (w.turn - P.rampFrom) * P.rampSlope))) - loss * 0.5;
        if (!p.isPlayer && T === 0) score = score > 0 ? score * P.aiVsPlayer : score;
        if (E >= 0.9 && E / pick.length >= (A.minP || 0) && (!best || score > best.score)) best = { score, T, pick, s };
      }
    }
    if (!best || best.score <= 0) break;
    for (const c of best.pick) { orders.push({ cell: c, n: best.s }); used.add(c); }
    left -= best.pick.length * best.s;
  }
  return orders;
}

// ---------- turn resolution ----------
function validOrders(w, p, orders) {
  const o = w.owner, tgt = new Map();
  let budget = p.soldiers;
  for (const od of orders || []) {
    if (!(od.n >= 1) || o[od.cell] === -2 || o[od.cell] === p.id) continue;
    tgt.set(od.cell, (tgt.get(od.cell) || 0) + Math.floor(od.n));
  }
  // chain rule: target must touch own land or another accepted target
  const ok = new Map(); let changed = true;
  const landing = land(w, p.id) === 0;
  while (changed) {
    changed = false;
    for (const [c, n] of tgt) {
      if (ok.has(c)) continue;
      if ((landing && w.coastal[c]) || w.nbr[c].some(x => o[x] === p.id || ok.has(x))) { ok.set(c, n); changed = true; }
    }
  }
  const res = [];
  for (const [c, n] of ok) { const g = Math.min(n, budget); if (g >= 1) { res.push({ cell: c, n: g }); budget -= g; } }
  return res;
}

function map_fr(w, i) { return w.map.fr && w.map.fr[i]; }

function resolveTurn(w, playerOrders) {
  const P = w.P, o = w.owner, ev = { battles: [], annexed: [], eliminated: [], gains: {} };
  const alive = alivePols(w);
  for (const p of alive) p.peak = Math.max(p.peak || 0, land(w, p.id));
  const cen0 = {}; for (const p of alive) { const cs = cellsOf(w, p.id); cen0[p.id] = cs.length ? centroid(w, cs) : null; }
  const orders = {};
  for (const p of alive) {
    const raw = p.isPlayer ? playerOrders : (w.scripted ? ((w.scriptOrders && w.scriptOrders[p.id]) || []) : planAttacks(w, p, p.A));
    orders[p.id] = validOrders(w, p, raw);
  }
  // attacks per cell
  const byCell = new Map(), spent = {};
  for (const p of alive) { spent[p.id] = 0; for (const od of orders[p.id]) {
    spent[p.id] += od.n;
    if (!byCell.has(od.cell)) byCell.set(od.cell, []);
    byCell.get(od.cell).push({ att: p.id, n: od.n });
  } }
  // defence allocation
  const defMap = new Map(), allocated = {};
  const atkByOwner = new Map();
  for (const [c] of byCell) { const ow = o[c]; if (ow >= 0) { if (!atkByOwner.has(ow)) atkByOwner.set(ow, []); atkByOwner.get(ow).push(c); } }
  for (const [T, cells] of atkByOwner) {
    const totals = new Map(); for (const c of cells) totals.set(c, byCell.get(c).reduce((s, a) => s + a.n, 0));
    const tp = w.pols[T]; const D = Math.max(0, tp.soldiers - spent[T]);
    const al = allocateDefence(w, T, cells, totals, D);
    let sum = 0; for (const [c, d] of al) { defMap.set(c, d); sum += d; } allocated[T] = sum;
  }
  // resolve cell battles
  const back = {}; for (const p of alive) back[p.id] = 0;
  const flips = [];
  for (const [c, atks] of byCell) {
    atks.sort((a, b) => b.n - a.n);
    let holder = o[c], d = holder >= 0 ? (defMap.get(c) || 0) : 0;
    const origin = holder;
    for (const a of atks) {
      const pw = winProb(a.n, d, P.k); let win = w.R() < pw;
      if (w.rig) { const rg = w.rig(c, a.att, holder, a.n, d, pw); if (rg === true || rg === false) win = rg; }
      ev.battles.push({ cell: c, att: a.att, def: holder, a: a.n, d, p: pw, win });
      if (win) { const surv = Math.max(0, a.n - d); if (holder >= 0 && holder !== a.att) {/* defenders die */}
        back[a.att] += surv; holder = a.att; d = 0;
        // winner's survivors count as the new local garrison against later attackers
        d = surv; back[a.att] -= surv;      // they are held on the cell until the cell is settled
      } else {
        const surv = Math.max(0, d - a.n); d = surv; // attackers lost
      }
    }
    // settle: remaining garrison returns to the final holder's pool
    if (holder >= 0) back[holder] += d;
    if (holder !== origin) flips.push([c, holder, origin]);
  }
  // silently re-deal wins so that conquered land never ends up cut off from the conqueror's territory by tiles it lost to the same enemy
  reconnect(w, byCell, flips, ev.battles);
  for (const [c, h] of flips) o[c] = h;
  const flipOf = flips;
  // pools
  for (const p of alive) p.soldiers = Math.max(0, p.soldiers - spent[p.id] - (allocated[p.id] || 0)) + (back[p.id] || 0);
  // defenders in cells that were attacked but held: counted in back via d (holder === origin)
  // eliminations
  ev.plunder = [];
  for (const p of alive) if (land(w, p.id) === 0) {
    // the capturer is whoever took the victim's most central (last-defended) tile
    let capt = -1, bd = 1e9; for (const [c, h, og] of flipOf) if (og === p.id && h >= 0 && cen0[p.id]) { const d = Math.hypot(w.xy(c)[0] - cen0[p.id][0], w.xy(c)[1] - cen0[p.id][1]); if (d < bd) { bd = d; capt = h; } }
    if (capt >= 0 && w.pols[capt].alive) { const b = Math.floor(p.coin * P.conquestBonus); w.pols[capt].coin += b; ev.plunder.push({ from: p.id, to: capt, coin: b }); }
    if (p.isPlayer && w.turn === 0) ev.mutiny = true;
    p.alive = false; p.soldiers = 0; p.coin = 0; ev.eliminated.push(p.id);
  }
  // tiles cut off from a state's largest contiguous territory break away as independent states with no apparatus
  ev.broke = [];
  if (w.turn >= P.splitGrace) {
    const fresh = [];
    for (const p of alivePols(w)) {
      const cs = cellsOf(w, p.id); if (cs.length < 2) continue;
      const seen = new Set(), comps = [];
      for (const c of cs) { if (seen.has(c)) continue; const comp = [], st = [c]; seen.add(c);
        while (st.length) { const x = st.pop(); comp.push(x); for (const n of w.nbr[x]) if (o[n] === p.id && !seen.has(n)) { seen.add(n); st.push(n); } }
        comps.push(comp); }
      if (comps.length < 2) continue;
      for (let i = comps.length - 1; i > 0; i--) { const j = Math.floor(w.R() * (i + 1)); [comps[i], comps[j]] = [comps[j], comps[i]]; }
      comps.sort((x, y) => y.length - x.length);
      for (const comp of comps.slice(1)) {
        const base = 'Free ' + p.name.replace(/^Free /, ''); let nm = base, k = 2;
        while (w.pols.some(q => q.name === nm) || fresh.some(q => q.name === nm)) nm = base + ' ' + (k++);
        const m = MIX[Math.floor(w.R() * MIX.length)];
        const np = { id: w.pols.length + fresh.length, name: nm, arch: 'free', isPlayer: false, A: aiProfile(m, 0, P.aiAggr), m, alive: true,
          coin: 0, soldiers: comp.length, state: 0, art: 0, seedCell: -1, lastIncome: 0, lastUpkeep: 0, deserted: 0, peak: comp.length };
        for (const c of comp) o[c] = np.id;
        fresh.push(np); ev.broke.push({ from: p.id, to: np.id, tiles: comp.length, name: nm });
      }
    }
    for (const np of fresh) w.pols.push(np);
  }
  // income, upkeep, forced liquidation of any debt
  for (const p of alivePols(w)) {
    const r = settleCalc(w, p);
    p.soldiers = r.soldiers; p.coin = r.coinNext;
    p.lastIncome = r.income; p.lastUpkeep = r.upkeep; p.lost = r.lost; p.deserted = r.lost.s;
    if (land(w, p.id) === 0) { p.alive = false; ev.eliminated.push(p.id); }
  }
  // newscast
  ev.news = (w.pendingNews || []).slice(); w.pendingNews = [];
  for (const id of ev.eliminated) { if (id === 0) continue; const pl = ev.plunder.find(x => x.from === id);
    if (!(w.pols[id].peak >= P.newsFallPeak || (pl && (pl.coin >= P.newsFallLoot || pl.to === 0)))) continue;
    ev.news.push({ type: 'fall', text: pl ? `${w.pols[id].name} was conquered by ${w.pols[pl.to].name}${pl.coin > 0 ? ', which seized a treasury of ' + pl.coin + ' coins' : ''}.` : `${w.pols[id].name} collapsed.` }); }
  for (const p of alivePols(w)) { if (p.isPlayer) continue;
    if (!p.newsRich && p.coin >= P.newsRich) { p.newsRich = true; ev.news.push({ type: 'rich', text: `${p.name} has grown rich: its treasury holds ${p.coin} coins.` }); }
    if (p.newsRich && p.coin < P.newsRich / 2) p.newsRich = false;
    if (!p.newsArmy && p.soldiers >= P.newsArmy) { p.newsArmy = true; ev.news.push({ type: 'army', text: `${p.name} has raised a great army of ${p.soldiers} soldiers.` }); }
    if (p.newsArmy && p.soldiers < P.newsArmy / 2) p.newsArmy = false; }
  w.turn++;
  snapshot(w);
  { const cnt = {}; let tot = 0;
    for (let i = 0; i < o.length; i++) if (map_fr(w, i)) { tot++; if (o[i] >= 0) cnt[o[i]] = (cnt[o[i]] || 0) + 1; }
    w.frTotal = tot; w._cnt = cnt;
    w.frShare = tot ? (cnt[0] || 0) / tot : 0;
    let best = -1, bs = 0; for (const k in cnt) if (cnt[k] / tot > bs) { bs = cnt[k] / tot; best = +k; }
    w.frLeader = best; w.frLeaderShare = bs; }
  if (!w.pols[0].alive) { w.over = true; w.end = ev.mutiny ? 'mutiny' : 'eliminated'; }
  else if (w.noEnd) { /* story lives end by script */ }
  else if (w.frLeaderShare >= P.unifyShare) { w.over = true; w.end = w.frLeader === 0 ? 'unified' : 'rival'; }
  else if (w.turn > P.turns) { w.over = true;      // at the cap the clear leader wins; otherwise a stalemate
    const sh = []; for (const k in cnt2(w)) sh.push([+k, cnt2(w)[k]]); sh.sort((x, y) => y[1] - x[1]);
    const lead = sh[0], run = sh[1] ? sh[1][1] : 0, tot = w.frTotal || 1;
    w.end = (lead && lead[1] / tot >= P.capShare && lead[1] >= 1.25 * run) ? (lead[0] === 0 ? 'dominant' : 'rival') : 'timeout'; }
  return ev;
}

function cnt2(w) { return w._cnt || {}; }
// AI investments for all non-player polities (call at the start of each turn)
// Adaptive challenger: when the player has been behind the median state for chalLoss turns, the largest AI
// state adopts an ideal mixed policy (strength ramps to 1); when the player recovers, strength relaxes to a floor.
function updateChallenger(w) {
  const P = w.P, me = w.pols[0]; if (!me.alive) return;
  const ais = alivePols(w).filter(p => !p.isPlayer); if (!ais.length) return;
  const ls = ais.map(p => land(w, p.id)).sort((a, b) => a - b), med = ls[ls.length >> 1];
  const losing = w.turn >= P.chalGrace && land(w, 0) < med;
  w.chalBad = losing ? (w.chalBad || 0) + 1 : 0; w.chalGood = losing ? 0 : (w.chalGood || 0) + 1;
  let ch = w.chal && w.pols[w.chal.id].alive ? w.chal : null;
  if (!ch) { if (w.chalBad < P.chalLoss) return;
    const top = ais.reduce((b, p) => land(w, p.id) > land(w, b.id) ? p : b);
    if (w.chal && !w.pols[w.chal.id].alive) { /* old challenger fell: keep strength */ }
    ch = w.chal = { id: top.id, s: w.chal ? w.chal.s : 0, base: top.A }; }
  const before = ch.s;
  if (w.chalBad >= P.chalLoss) ch.s = Math.min(1, ch.s + P.chalUp);
  else if (w.chalGood >= P.chalRelax) ch.s = Math.max(P.chalFloor, ch.s - P.chalDown);
  const p = w.pols[ch.id], b = ch.base, t = ch.s;
  p.A = Object.assign({}, b, { m: b.m + (P.chalM - b.m) * t, aggr: b.aggr + (P.chalAggr - b.aggr) * t, reserve: 0.25, capped: true, beyond: 1 + (P.chalBeyond || 0) * t });
  if (before < 0.3 && ch.s >= 0.3) (w.pendingNews = w.pendingNews || []).push({ type: 'reform', text: `${p.name} has reformed its administration and is building a standing army.` });
}


// Hand-built scenario for story mode. spec.layout: array of strings (one per map row), '.' = not playable, letters = polities
// spec.pols: {letter: {name, soldiers, coin, state}}. Player (id 0) starts at sea with landingSoldiers.
function storyGame(map, spec, seed, opts) {
  const P = Object.assign({}, DEF, { splitGrace: 1 }, opts || {});
  const R = rng(seed || 1), { cols, rows } = map, N = cols * rows;
  const owner = new Int16Array(N).fill(-2), nbr = [];
  const letters = Object.keys(spec.pols), pols = [{ id: 0, name: 'You', arch: 'player', isPlayer: true, A: null, alive: true, coin: 0, soldiers: P.landingSoldiers, state: 0, art: 0, seedCell: -1, lastIncome: 0, lastUpkeep: 0, deserted: 0 }];
  const idOf = {};
  for (const L of letters) { const s = spec.pols[L]; idOf[L] = pols.length; pols.push({ id: pols.length, name: s.name, arch: 'story', isPlayer: false, A: aiProfile(0.5, 0, 1), m: 0.5, alive: true, coin: s.coin || 0, soldiers: s.soldiers || 0, state: s.state || 0, art: 0, seedCell: -1, lastIncome: 0, lastUpkeep: 0, deserted: 0 }); }
  for (let i = 0; i < N; i++) {
    const r = (i / cols) | 0, c = i % cols, ch = spec.layout[r][c];
    if (map.play[i] && ch === 'P') owner[i] = 0; else if (map.play[i] && ch !== '.' && idOf[ch] !== undefined) owner[i] = idOf[ch]; else if (map.play[i] && ch === '_') owner[i] = -1;
    const l = []; if (r > 0) l.push(i - cols); if (r < rows - 1) l.push(i + cols); if (c > 0) l.push(i - 1); if (c < cols - 1) l.push(i + 1); nbr.push(l);
  }
  const coastal = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (owner[i] !== -2) { const r = (i / cols) | 0, c = i % cols;
    const nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
    if (nb.some(([a, b]) => a >= 0 && b >= 0 && a < rows && b < cols && !map.landish[a * cols + b])) coastal[i] = 1; }
  const xy = i => [i % cols, (i / cols) | 0], dist = (a, b) => { const A = xy(a), B = xy(b); return Math.hypot(A[0] - B[0], A[1] - B[1]); };
  if (spec.player) { pols[0].soldiers = spec.player.soldiers; pols[0].coin = spec.player.coin || 0; }
  const w = { P, map, owner, nbr, pols, turn: spec.turn || 0, landingMenu: { weak: [], strong: [] }, R, cellOf: () => 0, xy, dist, history: [], over: false, end: null, coastal, frShare: 0, log: [], scripted: true, noEnd: true, scriptOrders: {}, idOf };
  snapshot(w);
  return w;
}


function reconnect(w, byCell, flips, battles) {
  const o = w.owner, groups = new Map();
  for (const [c, atks] of byCell) { if (atks.length !== 1) continue; const X = atks[0].att, Y = o[c]; if (Y < 0 || Y === X) continue;
    const key = X + ':' + Y; if (!groups.has(key)) groups.set(key, { X, Y, cells: [] }); groups.get(key).cells.push(c); }
  for (const g of groups.values()) {
    const won = g.cells.filter(c => flips.some(f => f[0] === c && f[1] === g.X)), lost = g.cells.filter(c => !won.includes(c));
    if (!won.length || !lost.length) continue;
    const mine = []; for (let i = 0; i < o.length; i++) if (o[i] === g.X) mine.push(i);
    if (!mine.length) continue;
    const cand = new Set(g.cells), dist = new Map(), q = [];
    for (const m of mine) for (const n of w.nbr[m]) if (cand.has(n) && !dist.has(n)) { dist.set(n, 1); q.push(n); }
    while (q.length) { const x = q.shift(); for (const n of w.nbr[x]) if (cand.has(n) && !dist.has(n)) { dist.set(n, dist.get(x) + 1); q.push(n); } }
    // are all wins already connected to the home territory through other wins?
    const okSet = new Set(), q2 = [];
    for (const m of mine) for (const n of w.nbr[m]) if (won.includes(n) && !okSet.has(n)) { okSet.add(n); q2.push(n); }
    while (q2.length) { const x = q2.shift(); for (const n of w.nbr[x]) if (won.includes(n) && !okSet.has(n)) { okSet.add(n); q2.push(n); } }
    if (okSet.size === won.length) continue;
    const order = g.cells.slice().sort((a, b) => (dist.get(a) ?? 99) - (dist.get(b) ?? 99));
    const newWon = order.slice(0, won.length), newLost = order.slice(won.length);
    const recOf = c => battles.find(b => b.cell === c && b.att === g.X);
    const wonRecs = won.map(recOf), lostRecs = lost.map(recOf);
    wonRecs.forEach((r, i) => { if (r) r.cell = newWon[i]; }); lostRecs.forEach((r, i) => { if (r) r.cell = newLost[i]; });
    for (let i = flips.length - 1; i >= 0; i--) if (won.includes(flips[i][0]) && flips[i][1] === g.X) flips.splice(i, 1);
    for (const c of newWon) flips.push([c, g.X, g.Y]);
  }
}

function aiInvest(w) {
  if (w.scripted) return;
  updateChallenger(w);
  for (const p of alivePols(w)) {
    if (p.isPlayer) continue;
    if (w.turn === 0 && w.landingMenu.weak.includes(p.id)) continue;   // the rich ports keep their treasure for the landing
    const A = Object.assign({}, p.A);
    A.soldierShare = Math.min(1, A.soldierShare + 0.025 * w.turn);   // pressure builds over time
    applyInvest(w, p, planInvest(w, p, A));
  }
}

function runScripted(map, seed, A, opts) {
  const w = newGame(map, seed, opts); const me = w.pols[0];
  while (!w.over) {
    aiInvest(w);
    applyInvest(w, me, planInvest(w, me, A));
    const orders = me.alive ? planAttacks(w, me, A) : [];
    resolveTurn(w, orders);
  }
  const l = me.alive ? land(w, 0) : 0;
  const ls = w.pols.filter(p => p.alive).map(p => land(w, p.id)).sort((a, b) => b - a);
  return { alive: me.alive, land: l, art: me.art, state: me.state, soldiers: me.soldiers,
           end: w.end, states: ls.length, top: ls[0] || 0, rank: ls.filter(x => x > l).length + 1, turns: w.turn - 1 };
}

const API = { settleCalc, officeIncome, DEF, SEEDS, ARCH, newGame, land, cellsOf, centroid, incomeOf, upkeepOf, alivePols, winProb,
  planInvest, applyInvest, planAttacks, validOrders, resolveTurn, aiInvest, storyGame, allocateDefence, runScripted, rng };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Engine = API;
})(typeof self !== 'undefined' ? self : this);
