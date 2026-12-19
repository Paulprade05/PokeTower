import { W, H, SPD_UNIT, ENEMIES, ENEMY_ORDER, TOWERS, TOWER_CAT, TOWER_CLASS, HEROES, HERO_XP, heroStage, DIFFS, MODES, getRound, blimpHpMul, popCashMul, seededRand } from './data.js';
// ====== Motor del juego ======
export const PATH_W = 40, TOWER_R = 15;
export const ADD_KEYS = new Set(['dmg', 'pierce', 'range', 'count', 'blast', 'bpierce', 'moab', 'cer', 'chain', 'income', 'frags', 'fragDmg', 'flameDmg', 'spread', 'life', 'bPierce', 'bDmg', 'bMoab', 'bPop', 'incMul', 'bDisc', 'heal', 'bRange', 'dot', 'knock', 'bounty']);
export const MUL_KEYS = new Set(['rate', 'pspd', 'bRate']);

export function buildPath(pts) {
  const segs = []; let len = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
    const l = Math.hypot(x2 - x1, y2 - y1);
    segs.push({ x1, y1, x2, y2, l, s0: len, ang: Math.atan2(y2 - y1, x2 - x1) });
    len += l;
  }
  return {
    pts, segs, len,
    at(s) {
      s = Math.max(0, Math.min(len, s));
      let lo = 0, hi = segs.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (segs[m].s0 + segs[m].l < s) lo = m + 1; else hi = m; }
      const sg = segs[lo];
      const k = sg.l ? (s - sg.s0) / sg.l : 0;
      return { x: sg.x1 + (sg.x2 - sg.x1) * k, y: sg.y1 + (sg.y2 - sg.y1) * k, ang: sg.ang };
    },
  };
}
export function distSeg(px, py, g) {
  const dx = g.x2 - g.x1, dy = g.y2 - g.y1;
  const t = Math.max(0, Math.min(1, ((px - g.x1) * dx + (py - g.y1) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(px - (g.x1 + dx * t), py - (g.y1 + dy * t));
}
// construcciones fijas del mapa (casas, pozos…): bloquean como cualquier obstáculo; mismas en motor y escena
const PROPS = new WeakMap();
export function mapProps(map) {
  if (PROPS.has(map)) return PROPS.get(map);
  const rnd = seededRand(map.id.length * 131 + map.id.charCodeAt(0) * 7 + 3);
  const paths = map.paths.map(buildPath), out = [];
  for (let i = 0; i < 1500 && out.length < 3; i++) {
    const x = 60 + rnd() * (W - 120), y = 60 + rnd() * (H - 120), r = 26;
    if (paths.some(p => p.segs.some(g => distSeg(x, y, g) < PATH_W / 2 + r + 22))) continue;
    if (map.obst.some(([, ox, oy, rx, ry]) => Math.hypot((x - ox) / (rx + r + 18), (y - oy) / (ry + r + 18)) < 1)) continue;
    if (out.some(o => Math.hypot(o[1] - x, o[2] - y) < 200)) continue;
    out.push(['prop', Math.round(x), Math.round(y), r, r]);
  }
  PROPS.set(map, out);
  return out;
}
export const round5 = v => Math.max(5, Math.round(v / 5) * 5);

export class Game {
  constructor(map, diffKey, events, opts = {}) {
    this.map = map; this.diffKey = diffKey; this.obst = [...map.obst, ...mapProps(map)];
    this.modeKey = MODES[opts.mode] ? opts.mode : 'standard';
    const M = this.mode = MODES[this.modeKey];
    this.know = new Set(M.noKnow ? [] : opts.know || []);
    this.heroKey = HEROES[opts.hero] ? opts.hero : 'pikachu';
    const D = DIFFS[diffKey];
    this.diff = Object.assign({}, D, { rounds: M.rounds || D.rounds, cost: D.cost * (M.cost || 1) });
    this.ev = events || (() => {});
    this.paths = map.paths.map(p => buildPath(M.reverse ? p.slice().reverse() : p));
    // desbloqueos del jugador (sin ellos, todo disponible: pruebas y compatibilidad)
    this.unl = opts.unlock || null;
    this.money = M.money || D.start + (this.k('e1') ? 200 : 0) + (this.k('r0') ? 100 : 0);
    this.lives = M.lives || D.lives + (this.k('d1') ? 15 : 0);
    this.maxLives = this.lives;
    this.cashMul = (M.noIncome ? 0 : M.cash || 1);
    this.freeUsed = false; this.boostT = 0;
    this.round = M.startRound || 0; this.roundActive = false; this.roundTime = 0;
    this.enemies = []; this.towers = []; this.projs = []; this.fx = []; this.piles = []; this.texts = []; this.coins = [];
    this.hits = []; // impactos para efectos visuales (los consume el render; tope para modo sin pantalla)
    this.queue = []; this.time = 0; this.speed = 1; this.autoStart = false;
    this.ids = 1; this.pathToggle = 0; this.over = false; this.won = false; this.freeplay = false;
    this.seen = new Set(); this.bPop = 0; this.totalPops = 0;
    this.roundPops = {}; // derrotas de la ronda por Pokémon: reparten la XP al terminarla
    this.rbeCache = {};
    if (M.apoc) this.autoStart = true;
  }
  k(id) { return this.know.has(id); }
  heroDef() { return HEROES[this.heroKey]; }
  heroCost() { return this.price(this.heroDef().cost * (this.k('h2') ? 0.9 : 1), -999, -999); }
  costOf(key, x = -999, y = -999) {
    if (key === 'hero') return this.heroCost();
    if (key === 'pidgey' && this.k('d2') && !this.freeUsed) return 0;
    const cl = TOWER_CLASS[key];
    const disc = (cl === 'support' && this.k('x2') ? 0.9 : 1) * (cl === 'basic' && this.k('x4') ? 0.92 : 1);
    return this.price(TOWERS[key].cost * disc, x, y);
  }
  unlocked(key) { return key === 'hero' || !this.unl || this.unl.towers.includes(key); }
  banned(key) { const c = this.mode.classes; return key !== 'hero' && !!c && !c.includes(TOWER_CLASS[key]); }
  allowed(key) { return this.unlocked(key) && !this.banned(key); }
  upLimit(key, p) { const u = this.unl && this.unl.ups[key]; return u ? u[p] : 5; }
  // ---------- utilidades ----------
  price(base, x, y) { return round5(base * this.diff.cost * (1 - this.discountAt(x, y))); }
  discountAt(x, y) {
    let d = 0;
    for (const s of this.towers) if (s.st.bDisc && Math.hypot(s.x - x, s.y - y) <= s.st.range) d = Math.max(d, s.st.bDisc);
    return Math.min(0.3, d);
  }
  hpOf(t, fort) {
    const E = ENEMIES[t];
    let hp = E.hp;
    if (E.blimp) hp = Math.round(hp * blimpHpMul(this.round) * (this.mode.blimpHp || 1));
    if (fort && (t === 'l' || t === 'c' || E.blimp)) hp = t === 'l' ? 4 : hp * 2;
    return hp;
  }
  rbe(t, fort) {
    const k = t + (fort ? 'f' : '') + (ENEMIES[t].blimp ? this.round : '');
    if (this.rbeCache[k] == null) this.rbeCache[k] = this.hpOf(t, fort) + ENEMIES[t].ch.reduce((s, c) => s + this.rbe(c, fort), 0);
    return this.rbeCache[k];
  }
  radius(e) { return 10 * ENEMIES[e.t].sc; }
  isWaterObst(o) { return o[0] === 'water' || o[0] === 'pond'; }
  inWater(x, y, pad = 0) {
    for (const o of this.obst) {
      if (!this.isWaterObst(o)) continue;
      const [, ox, oy, rx, ry] = o;
      const nx = (x - ox) / Math.max(4, rx - pad), ny = (y - oy) / Math.max(4, ry - pad);
      if (nx * nx + ny * ny < 1) return true;
    }
    return false;
  }
  isWaterKey(key) { return key !== 'hero' && !!TOWERS[key]?.water; }
  canPlace(x, y, ignore, key) {
    const m = 14;
    if (x < m || y < m || x > W - m || y > H - m) return false;
    const water = this.isWaterKey(key);
    if (water && !this.inWater(x, y, 8)) return false;
    for (const p of this.paths) for (const g of p.segs) if (distSeg(x, y, g) < PATH_W / 2 + TOWER_R - 2) return false;
    for (const o of this.obst) {
      if (water && this.isWaterObst(o)) continue;
      const [, ox, oy, rx, ry] = o;
      const nx = (x - ox) / (rx + TOWER_R - 4), ny = (y - oy) / (ry + TOWER_R - 4);
      if (nx * nx + ny * ny < 1) return false;
    }
    for (const t of this.towers) if (t !== ignore && Math.hypot(t.x - x, t.y - y) < TOWER_R * 2) return false;
    return true;
  }
  towerAt(x, y) {
    let best = null, bd = 22;
    for (const t of this.towers) { const d = Math.hypot(t.x - x, t.y - y); if (d < bd) { bd = d; best = t; } }
    return best;
  }
  // ---------- torres ----------
  def(t) { return t.hero ? HEROES[t.key] : TOWERS[t.key]; }
  baseStats(t) {
    const D = this.def(t);
    const s = Object.assign({ count: 1, spread: 0, moab: 0, cer: 0, camo: false }, JSON.parse(JSON.stringify(D.base)));
    const abil = {};
    const apply = (fx, slot) => {
      for (const k in fx) {
        if (k === 'ability') { abil[slot === undefined ? fx[k].n : slot] = fx[k]; continue; }
        if (ADD_KEYS.has(k)) s[k] = (s[k] || 0) + fx[k];
        else if (MUL_KEYS.has(k)) s[k] = (s[k] || 1) * fx[k];
        else s[k] = fx[k];
      }
    };
    if (t.hero) for (let l = 1; l <= t.level; l++) apply(D.lv[l][1]);
    else for (let p = 0; p < 3; p++) for (let i = 0; i < t.tiers[p]; i++) apply(D.paths[p].up[i][3], p);
    s.abilities = Object.values(abil);
    if (D.kind === 'support' && s.attack) { s.atk = true; }
    // Conocimiento
    const attacks = D.kind !== 'farm' && !(D.kind === 'support' && !s.atk);
    if (this.k('a1') && D.kind === 'proj' && !t.hero) s.pierce = (s.pierce || 0) + 1;
    if (this.k('a2') && s.range < 9000 && D.kind !== 'support') s.range *= 1.08;
    if (this.k('a3') && attacks) s.rate *= 0.94;
    if (this.k('a4') && attacks) s.moab += 2;
    if (this.k('c1')) { if (s.freeze) s.freeze *= 1.25; if (s.slowT) s.slowT *= 1.25; }
    if (this.k('c2') && D.kind === 'spikes') { s.pierce += 1; s.life = (s.life || 0) * 1.25; }
    if (this.k('c3') && D.water) { s.range *= 1.12; s.pierce = (s.pierce || 0) + 1; }
    if (this.k('c4') && !t.hero && ['Precisión', 'Psíquico'].includes(TOWER_CAT[t.key])) s.camo = true;
    if (this.k('e3') && s.income) s.incMul = (s.incMul || 0) + 0.1;
    if (this.mode.noFarm) { s.income = 0; s.abilities = s.abilities.filter(a => a.t !== 'cash'); }
    if (this.k('h4')) s.abilities = s.abilities.map(a => ({ ...a, cd: a.cd * 0.9 }));
    const cl = t.hero ? null : TOWER_CLASS[t.key];
    if (this.k('x1') && cl === 'tactic' && s.range < 9000) s.range *= 1.1;
    if (this.k('x3') && cl === 'mystic' && attacks) s.rate *= 0.92;
    if (this.k('x5') && attacks) { if (s.pierce) s.pierce += 1; if (s.range < 9000) s.range *= 1.05; }
    return s;
  }
  stage(t) {
    if (t.hero) return heroStage(t.key, t.level);
    const m = Math.max(...t.tiers), n = TOWERS[t.key].evo.length;
    if (n === 3) return m >= 4 ? 2 : m >= 3 ? 1 : 0;
    return m >= 3 ? 1 : 0;
  }
  dex(t) { return this.def(t).evo[this.stage(t)]; }
  refresh() {
    this.bPop = 0;
    for (const t of this.towers) t.bs = this.baseStats(t);
    for (const t of this.towers) {
      const s = Object.assign({}, t.bs);
      let bRange = 0, bRate = 1, bCamo = false, bPierce = 0, bDmg = 0, bMoab = 0, bNormal = false;
      for (const v of this.towers) {
        if (v === t || TOWERS[v.key]?.kind !== 'support') continue;
        if (Math.hypot(v.x - t.x, v.y - t.y) > v.bs.range) continue;
        const b = v.bs;
        bRange = Math.max(bRange, b.bRange || 0); bRate = Math.min(bRate, b.bRate || 1);
        bCamo = bCamo || !!b.bCamo; bPierce = Math.max(bPierce, b.bPierce || 0); bDmg = Math.max(bDmg, b.bDmg || 0);
        bMoab = Math.max(bMoab, b.bMoab || 0); bNormal = bNormal || !!b.bNormal;
      }
      if (TOWERS[t.key]?.kind !== 'support' && s.range < 9000) s.range *= 1 + bRange;
      s.rate *= bRate; s.camo = s.camo || bCamo; s.pierce = (s.pierce || 0) + bPierce;
      if (s.dmg > 0 || t.hero) s.dmg += bDmg;
      s.moab += bMoab;
      if (bNormal && s.dtype) s.dtype = 'normal';
      t.st = s;
      // habilidades
      const old = t.abils || [];
      t.abils = (s.abilities || []).map(a => { const o = old.find(x => x.def.n === a.n); return { def: a, cd: o ? o.cd : a.cd * 0.35 }; });
      if (s.bPop) this.bPop += s.bPop;
      if (TOWERS[t.key]?.kind === 'spikes') t.spikeS = this.spikeSpots(t);
    }
  }
  spikeSpots(t) {
    const out = [];
    this.paths.forEach((p, pi) => {
      for (let s = 0; s < p.len; s += 8) { const q = p.at(s); if (q.x > 0 && q.y > 0 && q.x < W && q.y < H && Math.hypot(q.x - t.x, q.y - t.y) <= t.st.range) out.push({ pi, s, x: q.x, y: q.y }); }
    });
    return out;
  }
  buy(key, x, y) {
    const hero = key === 'hero';
    if (hero && this.towers.some(t => t.hero)) return false;
    if (!this.allowed(key)) return false;
    const cost = this.costOf(key, x, y);
    if (this.money < cost || !this.canPlace(x, y, null, key)) return false;
    this.money -= cost;
    if (key === 'pidgey' && cost === 0) this.freeUsed = true;
    const t = { id: this.ids++, key: hero ? this.heroKey : key, hero, x, y, tiers: [0, 0, 0], spent: cost, pops: 0, target: 'first', cd: 0, ang: Math.PI / 2, atkT: 9, lastFire: -9, frenzyT: 0, level: hero && this.k('h3') ? 3 : 1, xp: 0, flameCd: 0, born: this.time };
    this.towers.push(t);
    this.refresh();
    if (hero) this.heroGain(this.round * 25);
    this.ev('place', t);
    return t;
  }
  upgradeState(t, p) {
    if (t.hero) return { ok: false, why: 'hero' };
    const D = TOWERS[t.key];
    const cur = t.tiers[p];
    if (cur >= 5) return { ok: false, why: 'max' };
    const nt = t.tiers.slice(); nt[p]++;
    const used = nt.filter(v => v > 0).length, big = nt.filter(v => v > 2).length;
    if (used > 2 || big > 1) return { ok: false, why: 'lock' };
    const u = D.paths[p].up[cur];
    if (cur + 1 > this.upLimit(t.key, p)) return { ok: false, why: 'xp', u, cost: this.price(u[1], t.x, t.y) };
    const cost = this.price(u[1], t.x, t.y);
    return { ok: this.money >= cost, why: this.money >= cost ? '' : 'money', cost, u };
  }
  upgrade(t, p) {
    const s = this.upgradeState(t, p);
    if (!s.ok) return false;
    const st0 = this.stage(t);
    this.money -= s.cost; t.spent += s.cost; t.tiers[p]++;
    this.refresh();
    const evo = this.stage(t) !== st0;
    this.ev('upgrade', { t, evo });
    if (evo) this.fx.push({ type: 'evo', x: t.x, y: t.y, life: 1.2, max: 1.2 });
    return true;
  }
  sellValue(t) { return Math.round(t.spent * (this.k('e4') ? 0.8 : 0.7)); }
  sell(t) {
    if (this.mode.noSell) return false;
    this.money += this.sellValue(t);
    this.towers = this.towers.filter(x => x !== t);
    this.piles = this.piles.filter(p => p.tower !== t || p.life > 40);
    this.refresh();
    this.ev('sell', t);
  }
  heroGain(xp) {
    const h = this.towers.find(t => t.hero);
    if (!h || h.level >= 20) return;
    h.xp += xp * (this.k('h1') ? 1.15 : 1);
    let up = false;
    while (h.level < 20 && h.xp >= HERO_XP(h.level)) { h.xp -= HERO_XP(h.level); h.level++; up = true; }
    if (up) {
      this.refresh();
      this.fx.push({ type: 'evo', x: h.x, y: h.y, life: 1, max: 1 });
      this.ev('herolevel', h);
    }
  }
  // ---------- guardado ----------
  snapshot() {
    return {
      v: 3, map: this.map.id, diff: this.diffKey, mode: this.modeKey, hero: this.heroKey, know: [...this.know], freeUsed: this.freeUsed, maxLives: this.maxLives, round: this.round, money: Math.floor(this.money), lives: this.lives,
      freeplay: this.freeplay, won: this.won, autoStart: this.autoStart, seen: [...this.seen], date: Date.now(),
      towers: this.towers.map(t => ({ key: t.key, hero: t.hero, x: t.x, y: t.y, tiers: t.tiers, spent: t.spent, pops: t.pops, target: t.target, level: t.level, xp: t.xp })),
    };
  }
  restore(s) {
    Object.assign(this, { round: s.round, money: s.money, lives: s.lives, freeplay: !!s.freeplay, won: !!s.won, autoStart: !!s.autoStart || !!this.mode.apoc, freeUsed: !!s.freeUsed, maxLives: s.maxLives || this.maxLives });
    if (this.freeplay) this.diff = Object.assign({}, this.diff, { rounds: 999 });
    this.seen = new Set(s.seen || []);
    for (const d of s.towers) {
      this.towers.push({ id: this.ids++, key: d.key, hero: d.hero, x: d.x, y: d.y, tiers: d.tiers.slice(), spent: d.spent, pops: d.pops || 0, target: d.target || 'first', cd: 0, ang: Math.PI / 2, atkT: 9, lastFire: -9, frenzyT: 0, level: d.level || 1, xp: d.xp || 0, flameCd: 0, born: 0 });
    }
    this.refresh();
  }
  // ---------- rondas ----------
  startRound() {
    if (this.roundActive || this.over) return;
    this.round++;
    this.rbeCache = {};
    const groups = getRound(this.round);
    this.queue = [];
    for (const g of groups) for (let i = 0; i < g.n; i++) this.queue.push({ at: g.start + i * g.gap, t: g.t, camo: g.camo, regrow: g.regrow, fort: g.fort });
    this.queue.sort((a, b) => a.at - b.at);
    this.roundTime = 0; this.roundActive = true;
    // ingresos de granjas como monedas durante la ronda
    for (const t of this.towers) {
      if (!t.st.income || !this.cashMul) continue;
      const total = Math.round(t.st.income * (1 + (t.st.incMul || 0)) * this.cashMul);
      const n = Math.min(8, Math.max(2, Math.round(total / 40)));
      for (let i = 0; i < n; i++) this.coins.push({ at: 1 + i * 2.2, t, v: Math.round(total / n), done: false });
    }
    this.ev('round', this.round);
  }
  endRound() {
    this.roundActive = false;
    const bonus = Math.round((100 + this.round) * this.cashMul * (this.k('e2') ? 1.15 : 1));
    this.money += bonus;
    if (this.k('d3') && this.lives < this.maxLives) this.lives++;
    for (const c of this.coins) if (!c.done) this.money += c.v;
    this.coins = [];
    for (const t of this.towers) if (t.st.heal) this.lives += t.st.heal;
    this.heroGain(40 + this.round * 14);
    this.piles = this.piles.filter(p => p.life > 45);
    for (const p of this.piles) p.life -= 45;
    this.ev('roundEnd', { round: this.round, bonus, xp: this.roundXp() });
    this.ev('save');
    if (this.round >= this.diff.rounds && !this.won) {
      this.won = true; this.over = !this.freeplay;
      this.ev('win');
      return;
    }
    if (this.autoStart) this.pendingStart = 0.6;
  }
  // XP de la ronda para cada Pokémon en el campo: una base + su parte de las derrotas
  roundXp() {
    const pops = {};
    for (const t of this.towers) if (!t.hero) pops[t.key] = (this.roundPops[t.key] || 0) + 1;
    const tot = Object.values(pops).reduce((a, b) => a + b, 0) || 1;
    this.roundPops = {};
    return Object.fromEntries(Object.entries(pops).map(([k, p]) => [k, Math.round(5 + p / tot * 30)]));
  }
  spawn(q) {
    const pi = this.pathToggle++ % this.paths.length;
    const E = ENEMIES[q.t];
    const e = this.mkEnemy(q.t, pi, 0, q.camo || !!E.camo, q.regrow, q.fort);
    if (!this.seen.has(q.t)) { this.seen.add(q.t); this.ev('newEnemy', q.t); }
    return e;
  }
  mkEnemy(t, pi, s, camo, regrow, fort) {
    const e = { id: this.ids++, t, pi, s, camo, regrow, fort, rg: t, rgT: 0, hp: this.hpOf(t, fort), slowF: 1, slowT: 0, frozen: 0, stun: 0, dot: 0, dotT: 0, dotTick: 0, dotSrc: null, dotMoab: false, x: 0, y: 0, ang: 0, vx: 0, vy: 0, dead: false, flash: 0, born: this.time };
    const p = this.paths[pi].at(s); e.x = p.x; e.y = p.y; e.ang = p.ang;
    this.enemies.push(e);
    return e;
  }
  // ---------- daño ----------
  immune(e, dtype) { const im = ENEMIES[e.t].imm; return im && im.includes(dtype); }
  damage(e, amt, dtype, tw, st) {
    if (e.dead) return false;
    if (this.immune(e, dtype)) return 'imm';
    const E = ENEMIES[e.t];
    let d = amt;
    if (st) { if (E.blimp) d += st.moab || 0; if (e.t === 'c') d += st.cer || 0; }
    if (d <= 0) return true;
    e.rgT = 0; e.flash = 0.08;
    if (this.hits.length < 400) this.hits.push({ x: e.x, y: e.y, d, dt: dtype, big: !!E.blimp || e.t === 'c', col: E.col });
    this.popLayers(e, d, tw);
    return true;
  }
  popLayers(e, d, tw) {
    while (d > 0 && !e.dead) {
      if (e.hp > d) { e.hp -= d; return; }
      d -= e.hp;
      this.onPop(e, tw);
      const ch = ENEMIES[e.t].ch;
      if (!ch.length) { e.dead = true; this.fx.push({ type: 'pop', x: e.x, y: e.y, life: 0.25, max: 0.25, col: ENEMIES[e.t].col }); return; }
      if (ch.length === 1) { if (this.hits.length < 400) this.hits.push({ x: e.x, y: e.y, pop: true, col: ENEMIES[e.t].col }); e.t = ch[0]; e.hp = this.hpOf(e.t, e.fort); continue; }
      e.dead = true;
      this.fx.push({ type: 'pop', x: e.x, y: e.y, life: ENEMIES[e.t].blimp ? 0.6 : 0.3, max: ENEMIES[e.t].blimp ? 0.6 : 0.3, big: ENEMIES[e.t].blimp, col: ENEMIES[e.t].col });
      const isDDT = e.t === 'D';
      const kids = ch.map((ct, i) => {
        const k = this.mkEnemy(ct, e.pi, Math.max(0, e.s - i * 7), isDDT || (e.camo && !ENEMIES[e.t].blimp), isDDT || e.regrow, e.fort);
        if (e.regrow && !ENEMIES[e.t].blimp) k.rg = e.rg;
        k.frozen = 0; k.slowF = e.slowF; k.slowT = e.slowT; k.born = this.time;
        return k;
      });
      if (d > 0) this.popLayers(kids[0], d, tw);
      return;
    }
  }
  onPop(e, tw) {
    this.totalPops++;
    let cash = popCashMul(this.round) * (1 + this.bPop + (this.k('d4') ? 0.05 : 0)) * this.cashMul;
    if (tw) { tw.pops++; if (!tw.hero) this.roundPops[tw.key] = (this.roundPops[tw.key] || 0) + 1; if (tw.st && tw.st.bounty) cash += tw.st.bounty * popCashMul(this.round); if (tw.hero) this.heroGain(0.4); }
    this.money += cash;
    this.ev('pop');
  }
  status(e, st, tw) {
    const E = ENEMIES[e.t];
    if (E.noStatus || e.dead) return;
    if (E.blimp) {
      if (st.slowMoab && st.slowT) { e.slowF = Math.min(e.slowT > 0 ? e.slowF : 1, st.slowMoabF || st.slowF); e.slowT = Math.max(e.slowT, Math.min(st.slowT, 30)); }
      if (st.stunMoab) e.stun = Math.max(e.stun, st.stunMoab);
      if (st.dot && st.dotMoab) this.burn(e, st.dot, tw);
      return;
    }
    if (st.slowT) { e.slowF = Math.min(e.slowT > 0 ? e.slowF : 1, st.slowF); e.slowT = Math.max(e.slowT, st.slowT); }
    if (st.stunT) e.stun = Math.max(e.stun, st.stunT);
    if (st.knock) e.s = Math.max(0, e.s - st.knock);
    if (st.dot) this.burn(e, st.dot, tw);
  }
  // daño continuo: uno más débil no alarga ni hereda el fuerte
  burn(e, dot, tw) { if (e.dotT > 0 && dot < e.dot) return; e.dot = dot; e.dotT = 6; e.dotSrc = tw; }
  // ---------- objetivo ----------
  canSee(tw, e) { return !e.camo || tw.st.camo; }
  progress(e) { return e.s / this.paths[e.pi].len; }
  findTarget(tw, range, filt) {
    let best = null, bv = -Infinity;
    const mode = tw.target;
    for (const e of this.enemies) {
      if (e.dead || !this.canSee(tw, e)) continue;
      if (e.x < -5 || e.y < -5 || e.x > W + 5 || e.y > H + 5) continue;
      const d = Math.hypot(e.x - tw.x, e.y - tw.y);
      if (d > range + this.radius(e)) continue;
      if (filt && !filt(e)) continue;
      let v;
      if (mode === 'first') v = this.progress(e);
      else if (mode === 'last') v = -this.progress(e);
      else if (mode === 'close') v = -d;
      else v = ENEMY_ORDER.indexOf(e.t) * 10 + this.progress(e);
      if (v > bv) { bv = v; best = e; }
    }
    return best;
  }
  inRange(x, y, r, tw, max) {
    const out = [];
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (tw && !this.canSee(tw, e)) continue;
      if (Math.hypot(e.x - x, e.y - y) <= r + this.radius(e)) { out.push(e); if (out.length >= max) break; }
    }
    return out;
  }
  // ---------- disparo ----------
  fire(tw) {
    const D = this.def(tw), st = tw.st;
    let kind = D.kind;
    if (kind === 'support') { if (!st.atk) return false; kind = 'proj'; }
    if (kind === 'farm') return false;
    if (kind === 'spikes') {
      if (!this.roundActive || !tw.spikeS || !tw.spikeS.length) return false;
      for (let i = 0; i < st.count; i++) {
        const sp = tw.spikeS[(Math.random() * tw.spikeS.length) | 0];
        this.piles.push({ x: sp.x + (Math.random() - 0.5) * 14, y: sp.y + (Math.random() - 0.5) * 14, fx: tw.x, fy: tw.y, fly: 0.3, flyMax: 0.3, pierce: st.pierce, max: st.pierce, dmg: st.dmg, dtype: st.dtype, st, tower: tw, life: st.life, hit: new Set(), mine: st.mine });
      }
      tw.atkT = 0; tw.lastFire = this.time;
      return true;
    }
    if (kind === 'radial') {
      if (!this.findTarget(tw, st.range)) return false;
      if (st.ring) {
        const hits = this.inRange(tw.x, tw.y, st.range, null, st.pierce + 20);
        for (const e of hits) { const r = this.damage(e, st.dmg, st.dtype, tw, st); if (r === true) this.status(e, st, tw); }
        this.fx.push({ type: 'ring', x: tw.x, y: tw.y, r: st.range, life: 0.35, max: 0.35, col: '#ff8a3a' });
      } else {
        for (let i = 0; i < st.count; i++) {
          const a = (i / st.count) * Math.PI * 2;
          this.shoot(tw, st, tw.x, tw.y, a, D.proj, st.range / st.pspd + 0.05);
        }
      }
      tw.atkT = 0; tw.lastFire = this.time;
      return true;
    }
    if (kind === 'pulse') {
      const tgt = this.findTarget(tw, st.range);
      if (!tgt) return false;
      const hits = this.inRange(tw.x, tw.y, st.range, tw, st.pierce);
      for (const e of hits) {
        const r = this.damage(e, st.dmg, st.dtype, tw, st);
        if (e.dead || r === 'imm') continue;
        const E = ENEMIES[e.t];
        if (E.noStatus) continue;
        const canFreeze = !(E.imm && E.imm.includes('cold'));
        if (canFreeze && (!E.blimp || st.freezeMoab)) e.frozen = Math.max(e.frozen, E.blimp ? st.freeze * 0.4 : st.freeze);
        if (st.slowT && (!E.blimp || st.slowMoab)) { e.slowF = Math.min(e.slowT > 0 ? e.slowF : 1, st.slowF); e.slowT = Math.max(e.slowT, st.slowT + (canFreeze ? st.freeze : 0)); }
        if (r === true && st.stunT) e.stun = Math.max(e.stun, st.stunT);
      }
      this.fx.push({ type: 'ring', x: tw.x, y: tw.y, r: st.range, life: 0.4, max: 0.4, col: '#9be8ff' });
      tw.atkT = 0; tw.lastFire = this.time; tw.ang = Math.atan2(tgt.y - tw.y, tgt.x - tw.x);
      return true;
    }
    const filt = st.glue ? (e => e.slowT <= 0.5 || ENEMIES[e.t].blimp) : null;
    let tgt = this.findTarget(tw, st.range, filt) || (filt && this.findTarget(tw, st.range));
    if (!tgt) return false;
    tw.ang = Math.atan2(tgt.y - tw.y, tgt.x - tw.x);
    tw.atkT = 0; tw.lastFire = this.time;
    if (kind === 'hitscan') {
      const r = this.damage(tgt, st.dmg, st.dtype, tw, st);
      if (r === true) this.status(tgt, st, tw);
      this.fx.push({ type: 'beam', x: tw.x, y: tw.y - 8, x2: tgt.x, y2: tgt.y, life: 0.15, max: 0.15, col: '#5ec8ff' });
      if (st.frags) this.fragBurst(tgt.x, tgt.y, st, tw);
      return true;
    }
    if (kind === 'zap') {
      this.chainZap(tgt, st, tw, st.chain, tw.x, tw.y - 10);
      return true;
    }
    // proyectiles
    const dist = Math.hypot(tgt.x - tw.x, tgt.y - tw.y);
    const tt = dist / st.pspd;
    const ax = tgt.x + tgt.vx * tt, ay = tgt.y + tgt.vy * tt;
    const base = Math.atan2(ay - tw.y, ax - tw.x);
    const n = st.count || 1, spr = (st.spread || 0) * Math.PI / 180;
    for (let i = 0; i < n; i++) {
      const a = base + (i - (n - 1) / 2) * spr;
      this.shoot(tw, st, tw.x, tw.y - 6, a, D.proj, st.boomer ? 9 : (st.range * 1.5) / st.pspd + 0.15, tgt);
    }
    return true;
  }
  shoot(tw, st, x, y, a, type, life, tgt) {
    this.projs.push({ x, y, vx: Math.cos(a) * st.pspd, vy: Math.sin(a) * st.pspd, a, type, life, pierce: st.pierce, dmg: st.dmg, dtype: st.dtype, st, tw, hit: new Set(), size: st.psize || 1, homing: st.homing, boomer: st.boomer, out: 0, maxOut: st.range * 1.05, tgt, spin: 0 });
  }
  fragBurst(x, y, st, tw) {
    const n = st.frags;
    const fst = { pierce: 1, dmg: st.fragDmg || 1, dtype: 'sharp', pspd: 380, moab: 0, cer: 0 };
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.3;
      this.projs.push({ x, y, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, a, type: 'frag', life: 0.22, pierce: 1, dmg: fst.dmg, dtype: 'sharp', st: fst, tw, hit: new Set(), size: 1 });
    }
  }
  chainZap(first, st, tw, jumps, sx, sy) {
    const pts = [[sx, sy]];
    const hit = new Set();
    let cur = first;
    for (let j = 0; j <= jumps && cur; j++) {
      hit.add(cur.id);
      pts.push([cur.x, cur.y]);
      const r = this.damage(cur, st.dmg, st.dtype, tw, st);
      if (r === true) this.status(cur, st, tw);
      let nb = null, nd = 120;
      for (const e of this.enemies) {
        if (e.dead || hit.has(e.id)) continue;
        const d = Math.hypot(e.x - cur.x, e.y - cur.y);
        if (d < nd) { nd = d; nb = e; }
      }
      cur = nb;
    }
    this.fx.push({ type: 'zap', pts, life: 0.18, max: 0.18 });
  }
  explode(x, y, p) {
    const st = p.st;
    const hits = this.inRange(x, y, st.blast, null, st.bpierce || 10);
    for (const e of hits) {
      const r = this.damage(e, p.dmg, p.dtype, p.tw, st);
      if (r === true || st.glue) this.status(e, st, p.tw);
    }
    this.fx.push({ type: st.glue ? 'splat' : 'boom', x, y, r: st.blast, life: 0.35, max: 0.35, col: p.dtype === 'energy' ? '#ffe74a' : null });
    if (st.frags) this.fragBurst(x, y, st, p.tw);
    this.ev('boom');
  }
  // ---------- habilidades ----------
  useAbility(tw, ab) {
    if (ab.cd > 0) return false;
    const a = ab.def;
    ab.cd = a.cd;
    if (a.t === 'frenzy') { tw.frenzyT = a.d; tw.frenzyX = a.x; }
    else if (a.t === 'cash') { const v = Math.round(a.amt * this.cashMul); this.money += v; this.text(tw.x, tw.y - 30, '+₽' + v, '#ffd84a'); }
    else if (a.t === 'lives') { this.lives += a.amt; this.text(tw.x, tw.y - 30, '+' + a.amt + ' ❤', '#ff7a9a'); }
    else if (a.t === 'curse') {
      for (const e of this.enemies) if (!e.dead && ENEMIES[e.t].blimp) this.burn(e, a.dot, tw);
      this.fx.push({ type: 'flash', life: 0.6, max: 0.6, col: '#6a2a9a' });
    }
    else if (a.t === 'storm') {
      const list = this.enemies.filter(e => !e.dead).sort((x, y) => ENEMY_ORDER.indexOf(y.t) - ENEMY_ORDER.indexOf(x.t)).slice(0, a.max || 999);
      for (const e of list) { this.damage(e, a.dmg, 'normal', tw, null); if (a.stun && !e.dead && !ENEMIES[e.t].noStatus) e.stun = Math.max(e.stun, ENEMIES[e.t].blimp ? a.stun / 2 : a.stun); }
      this.fx.push({ type: 'flash', life: 0.5, max: 0.5, col: tw.hero ? this.def(tw).col : '#ffffff' });
    } else if (a.t === 'freezeAll') {
      for (const e of this.enemies) {
        if (e.dead) continue;
        const E = ENEMIES[e.t];
        if (E.noStatus) continue;
        if (E.blimp) { e.slowF = 0.5; e.slowT = a.d; } else if (!(E.imm && E.imm.includes('cold'))) e.frozen = a.d;
      }
      this.fx.push({ type: 'flash', life: 0.6, max: 0.6, col: '#bff3ff' });
    } else if (a.t === 'smite') {
      let best = null;
      for (const e of this.enemies) if (!e.dead && (!best || ENEMY_ORDER.indexOf(e.t) > ENEMY_ORDER.indexOf(best.t) || (e.t === best.t && e.s > best.s))) best = e;
      if (best) { this.fx.push({ type: 'beam', x: best.x, y: -20, x2: best.x, y2: best.y, life: 0.5, max: 0.5, col: '#ff5ad1', w: 14 }); this.fx.push({ type: 'boom', x: best.x, y: best.y, r: 60, life: 0.5, max: 0.5 }); this.damage(best, a.dmg, 'normal', tw, null); }
    } else if (a.t === 'spikeAll') {
      for (let pi = 0; pi < this.paths.length; pi++) {
        const p = this.paths[pi];
        for (let s = 20; s < p.len; s += 28) { const q = p.at(s); if (q.x < 0 || q.y < 0 || q.x > W || q.y > H) continue; this.piles.push({ x: q.x, y: q.y, fx: tw.x, fy: tw.y, fly: 0.5, flyMax: 0.5, pierce: tw.st.pierce, max: tw.st.pierce, dmg: tw.st.dmg, dtype: tw.st.dtype, st: tw.st, tower: tw, life: 25, hit: new Set(), mine: tw.st.mine }); }
      }
    }
    this.ev('ability', a);
    return true;
  }
  // ---------- poderes ----------
  usePower(id) {
    if (this.over || this.mode.noPowers) return false;
    if (id === 'spikes') {
      for (const p of this.paths) for (let s = p.len * 0.72; s < p.len * 0.97; s += 26) {
        const q = p.at(s); if (q.x < 0 || q.y < 0 || q.x > W || q.y > H) continue;
        this.piles.push({ x: q.x, y: q.y, fx: q.x, fy: q.y - 60, fly: 0.4, flyMax: 0.4, pierce: 25, max: 25, dmg: 1, dtype: 'normal', st: null, tower: null, life: 60, hit: new Set(), mine: 0 });
      }
    } else if (id === 'boost') this.boostT = 15;
    else if (id === 'freeze') {
      for (const e of this.enemies) { const E = ENEMIES[e.t]; if (E.noStatus) continue; if (E.blimp) { e.slowF = 0.5; e.slowT = 4; } else e.frozen = 4; }
      this.fx.push({ type: 'flash', life: 0.6, max: 0.6, col: '#bff3ff' });
    } else if (id === 'cash') this.money += 1000;
    else if (id === 'lives') this.lives += 30;
    else if (id === 'storm') {
      for (const e of this.enemies.slice()) this.damage(e, 500, 'normal', null, null);
      this.fx.push({ type: 'flash', life: 0.6, max: 0.6, col: '#ffb060' });
    } else return false;
    this.ev('power', id);
    return true;
  }
  text(x, y, s, col) { this.texts.push({ x, y, s, col, life: 1 }); }
  // ---------- bucle ----------
  update(dt) {
    if (this.over) return;
    this.time += dt;
    if (this.pendingStart != null) { this.pendingStart -= dt; if (this.pendingStart <= 0) { this.pendingStart = null; this.startRound(); } }
    if (this.roundActive) {
      this.roundTime += dt;
      while (this.queue.length && this.queue[0].at <= this.roundTime) this.spawn(this.queue.shift());
      for (const c of this.coins) if (!c.done && this.roundTime >= c.at) { c.done = true; this.money += c.v; this.text(c.t.x, c.t.y - 26, '+₽' + c.v, '#ffd84a'); this.fx.push({ type: 'coin', x: c.t.x, y: c.t.y - 10, life: 0.7, max: 0.7 }); }
    }
    if (this.boostT > 0) this.boostT -= dt;
    const spdMul = this.round > 80 ? 1 + (this.round - 80) * 0.015 : 1;
    // enemigos
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (e.flash > 0) e.flash -= dt;
      if (e.dotT > 0) {
        e.dotT -= dt; e.dotTick += dt;
        if (e.dotTick >= 1) { e.dotTick -= 1; this.damage(e, e.dot, 'normal', e.dotSrc, null); if (e.dead) continue; }
      }
      if (e.regrow && e.t !== e.rg && !ENEMIES[e.t].blimp) {
        e.rgT += dt;
        if (e.rgT >= 3) { e.rgT = 0; const up = this.regrowUp(e.rg, e.t); if (up) { e.t = up; e.hp = this.hpOf(up, e.fort); this.fx.push({ type: 'regrow', x: e.x, y: e.y, life: 0.4, max: 0.4 }); } }
      }
      if (e.slowT > 0) { e.slowT -= dt; if (e.slowT <= 0) e.slowF = 1; }
      let sp = 0;
      if (e.stun > 0) e.stun -= dt;
      else if (e.frozen > 0) e.frozen -= dt;
      else sp = ENEMIES[e.t].spd * SPD_UNIT * spdMul * (e.slowT > 0 ? e.slowF : 1);
      const ox = e.x, oy = e.y;
      e.s += sp * dt;
      const path = this.paths[e.pi];
      if (e.s >= path.len) { this.leak(e); if (this.over) return; continue; }
      const q = path.at(e.s);
      e.x = q.x; e.y = q.y; if (sp > 0) e.ang = q.ang;
      e.vx = dt > 0 ? (e.x - ox) / dt : 0; e.vy = dt > 0 ? (e.y - oy) / dt : 0;
    }
    // torres
    for (const t of this.towers) {
      if (this.roundActive) for (const ab of t.abils) if (ab.cd > 0) ab.cd -= dt; // entre rondas no se recarga
      if (t.frenzyT > 0) t.frenzyT -= dt;
      t.atkT += dt;
      const kind = this.def(t).kind;
      if (kind === 'farm' || (kind === 'support' && !t.st.atk)) continue;
      t.cd -= dt * (this.boostT > 0 ? 2 : 1);
      if (t.cd <= 0) {
        const period = t.st.rate * (t.frenzyT > 0 ? t.frenzyX : 1);
        if (this.fire(t)) t.cd = period; else t.cd = 0.05;
      }
      if (t.st.flame) {
        t.flameCd -= dt;
        if (t.flameCd <= 0) {
          const tgt = this.findTarget(t, t.st.range * 0.75);
          if (tgt) {
            const hits = this.inRange(tgt.x, tgt.y, 40, t, 15);
            for (const e of hits) this.damage(e, t.st.flameDmg, 'magic', t, t.st);
            this.fx.push({ type: 'flame', x: t.x, y: t.y - 8, x2: tgt.x, y2: tgt.y, life: 0.3, max: 0.3 });
            t.flameCd = 0.5;
          } else t.flameCd = 0.1;
        }
      }
    }
    // proyectiles
    for (const p of this.projs) {
      p.life -= dt;
      if (p.life <= 0) continue;
      if (p.homing) {
        let tg = p.tgt && !p.tgt.dead && !p.hit.has(p.tgt.id) ? p.tgt : null;
        if (!tg) { let bd = 220; for (const e of this.enemies) { if (e.dead || p.hit.has(e.id) || (e.camo && !p.st.camo)) continue; const d = Math.hypot(e.x - p.x, e.y - p.y); if (d < bd) { bd = d; tg = e; } } p.tgt = tg; }
        if (tg) {
          const want = Math.atan2(tg.y - p.y, tg.x - p.x);
          let cur = Math.atan2(p.vy, p.vx), diff = ((want - cur + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          cur += Math.max(-8 * dt, Math.min(8 * dt, diff));
          const sp = Math.hypot(p.vx, p.vy); p.vx = Math.cos(cur) * sp; p.vy = Math.sin(cur) * sp;
        }
      }
      if (p.boomer) {
        p.out += Math.hypot(p.vx, p.vy) * dt;
        if (p.out > p.maxOut && !p.back) { p.back = true; p.hit.clear(); }
        if (p.back) {
          const a = Math.atan2(p.tw.y - p.y, p.tw.x - p.x), sp = Math.hypot(p.vx, p.vy);
          p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp;
          if (Math.hypot(p.tw.x - p.x, p.tw.y - p.y) < 12) { p.life = 0; continue; }
        }
      }
      p.x += p.vx * dt; p.y += p.vy * dt; p.spin += dt * 14;
      if (p.x < -40 || p.y < -40 || p.x > W + 40 || p.y > H + 40) { p.life = 0; continue; }
      const pr = 6 * p.size;
      for (const e of this.enemies) {
        if (e.dead || p.hit.has(e.id)) continue;
        const er = this.radius(e);
        if (Math.abs(e.x - p.x) > er + pr || Math.abs(e.y - p.y) > er + pr) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) > er + pr) continue;
        this.hitProj(p, e);
        if (p.pierce <= 0) { p.life = 0; break; }
      }
    }
    this.projs = this.projs.filter(p => p.life > 0);
    // púas
    for (const s of this.piles) {
      if (s.fly > 0) { s.fly -= dt; continue; }
      if (this.roundActive) s.life -= dt;
      for (const e of this.enemies) {
        if (e.dead || s.hit.has(e.id) || s.pierce <= 0) continue;
        if (Math.hypot(e.x - s.x, e.y - s.y) > this.radius(e) + 12) continue;
        s.hit.add(e.id);
        const r = this.damage(e, s.dmg, s.dtype, s.tower, s.st);
        s.pierce--;
      }
      if (s.pierce <= 0 && s.mine) {
        for (const e of this.inRange(s.x, s.y, 70, null, 60)) this.damage(e, s.mine, 'normal', s.tower, null);
        this.fx.push({ type: 'boom', x: s.x, y: s.y, r: 70, life: 0.4, max: 0.4 });
        s.mine = 0;
      }
    }
    this.piles = this.piles.filter(s => s.pierce > 0 && s.life > 0 && (!s.tower || this.towers.includes(s.tower)));
    if (this.piles.length > 400) this.piles.splice(0, this.piles.length - 400);
    this.enemies = this.enemies.filter(e => !e.dead);
    for (const f of this.fx) f.life -= dt;
    this.fx = this.fx.filter(f => f.life > 0);
    if (this.fx.length > 300) this.fx.splice(0, this.fx.length - 300);
    for (const t of this.texts) { t.life -= dt; t.y -= 22 * dt; }
    this.texts = this.texts.filter(t => t.life > 0);
    if (this.roundActive && !this.queue.length && !this.enemies.length) this.endRound();
  }
  hitProj(p, e) {
    p.hit.add(e.id);
    const st = p.st;
    if (st.blast) { this.explode(p.x, p.y, p); p.pierce = 0; return; }
    const r = this.damage(e, p.dmg, p.dtype, p.tw, st);
    if (r === 'imm') { p.pierce -= 1; this.fx.push({ type: 'deflect', x: p.x, y: p.y, life: 0.2, max: 0.2 }); return; }
    if (st.glue || st.slowT || st.stunT || st.knock || st.dot) this.status(e, st, p.tw);
    if (st.chain) this.chainZap(e, { ...st, chain: 0 }, p.tw, st.chain, e.x, e.y);
    p.pierce -= 1;
    if (st.bounce && p.pierce > 0) {
      let nb = null, nd = 150;
      for (const o of this.enemies) { if (o.dead || p.hit.has(o.id)) continue; const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < nd) { nd = d; nb = o; } }
      if (nb) { const a = Math.atan2(nb.y - p.y, nb.x - p.x), sp = Math.hypot(p.vx, p.vy); p.vx = Math.cos(a) * sp; p.vy = Math.sin(a) * sp; p.life = Math.max(p.life, 0.6); }
    }
  }
  regrowUp(rg, cur) {
    const chain = [rg];
    let t = rg;
    while (ENEMIES[t].ch.length) { t = ENEMIES[t].ch[0]; chain.push(t); }
    const i = chain.indexOf(cur);
    return i > 0 ? chain[i - 1] : null;
  }
  leak(e) {
    e.dead = true;
    const dmg = e.hp + ENEMIES[e.t].ch.reduce((s, c) => s + this.rbe(c, e.fort), 0);
    this.lives -= Math.ceil(dmg);
    this.ev('leak', e);
    if (this.lives <= 0) { this.lives = 0; this.over = true; this.ev('lose'); }
  }
}
