// ====== Capa 2D: Pokémon, proyectiles y efectos proyectados sobre el mapa 3D ======
import { W, H, ENEMIES, TOWERS } from './data.js';
import { SPR } from './sprites.js';

const PROJ_COL = { feather: '#f4ead2', bone: '#f2efe4', rock: '#8a8071', spike: '#c58ae0', sludge: '#a15ad1', psy: '#ff7ad9', shuriken: '#4fb0ff', leaf: '#5fd35a', dragon: '#ffb347', spark: '#ffe74a', frag: '#ddd', bubble: '#8fdcff', splash: '#6ec8ff', fire: '#ff7a2a', aura: '#4f9bff', shadow: '#7a3ad6', egg: '#fff6e8', ice: '#bff3ff' };

export class Overlay {
  constructor(canvas, world) { this.cv = canvas; this.ctx = canvas.getContext('2d'); this.world = world; this.rs = 1; }
  resize(rs) { this.rs = rs; this.cv.width = Math.round(W * rs); this.cv.height = Math.round(H * rs); }
  P(x, y, h = 0) { return this.world.project(x, y, h); }
  // polígono de círculo en el suelo
  groundCircle(x, y, r, n = 48) {
    const c = this.ctx; c.beginPath();
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; const p = this.P(x + Math.cos(a) * r, y + Math.sin(a) * r); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }
    c.closePath();
  }
  groundEllipse(x, y, rx, ry) {
    const p = this.P(x, y), py = this.P(x, y + ry);
    this.ctx.beginPath(); this.ctx.ellipse(p.x, p.y, rx * p.s, Math.max(0.5, Math.abs(py.y - p.y)), 0, 0, Math.PI * 2);
  }
  draw(g, ui) {
    const c = this.ctx;
    c.setTransform(this.rs, 0, 0, this.rs, 0, 0);
    c.clearRect(0, 0, W, H);
    c.imageSmoothingEnabled = false;
    const T = performance.now() / 1000;
    // púas en el camino
    for (const s of g.piles) {
      let px = s.x, py = s.y, h = 0;
      if (s.fly > 0) { const k = 1 - s.fly / s.flyMax; px = s.fx + (s.x - s.fx) * k; py = s.fy + (s.y - s.fy) * k; h = Math.sin(k * Math.PI) * 40; }
      const n = Math.max(1, Math.ceil(5 * s.pierce / s.max));
      for (let i = 0; i < n; i++) {
        const a = i * 2.4, rr = i ? 5 : 0;
        const p = this.P(px + Math.cos(a) * rr, py + Math.sin(a) * rr, h);
        const k = p.s;
        c.fillStyle = s.mine ? '#e3584a' : '#5d6a60'; c.beginPath(); c.moveTo(p.x, p.y - 7 * k); c.lineTo(p.x + 4 * k, p.y + 2 * k); c.lineTo(p.x - 4 * k, p.y + 2 * k); c.fill();
        c.fillStyle = '#c9d6cc'; c.fillRect(p.x - k, p.y - 5 * k, 2 * k, 3 * k);
      }
    }
    const sel = ui.selected;
    if (sel && sel.st.range < 9000) this.range(sel.x, sel.y, sel.st.range, true);
    // charcos y sombras de enemigos ralentizados
    const ents = [];
    for (const t of g.towers) ents.push([t.y, 0, t]);
    for (const e of g.enemies) ents.push([e.y + (ENEMIES[e.t].blimp ? 5 : 0), 1, e]);
    ents.sort((a, b) => a[0] - b[0]);
    for (const [, k, o] of ents) k ? this.enemy(c, g, o, T) : this.tower(c, g, o, T, o === sel);
    for (const p of g.projs) this.proj(c, p);
    for (const f of g.fx) this.effect(c, f);
    c.font = '18px "Lilita One", Fredoka, system-ui'; c.textAlign = 'center';
    for (const t of g.texts) {
      const p = this.P(t.x, t.y, 20);
      c.globalAlpha = Math.min(1, t.life * 2);
      c.lineWidth = 4; c.strokeStyle = '#1a1206'; c.strokeText(t.s, p.x, p.y); c.fillStyle = t.col; c.fillText(t.s, p.x, p.y);
    }
    c.globalAlpha = 1;
    // fantasma de colocación
    if (ui.placing && ui.mouse) {
      const { x, y } = ui.mouse;
      const ok = g.canPlace(x, y, null, ui.placing) && g.money >= ui.placeCost;
      const D = ui.placing === 'hero' ? g.heroDef() : TOWERS[ui.placing];
      const r = D.base.range;
      if (r < 9000) this.range(x, y, r, ok);
      const p = this.P(x, y);
      c.globalAlpha = 0.8;
      if (!SPR.draw(c, D.evo[0], 'idle', p.x, p.y, Math.PI / 2, T, 1.9 * p.s)) { c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x, p.y - 8, 14, 0, 7); c.fill(); }
      c.globalAlpha = 1;
      if (!ok) { c.strokeStyle = '#ff3b3b'; c.lineWidth = 4; c.beginPath(); c.moveTo(p.x - 10, p.y - 10); c.lineTo(p.x + 10, p.y + 10); c.moveTo(p.x + 10, p.y - 10); c.lineTo(p.x - 10, p.y + 10); c.stroke(); }
    }
  }
  range(x, y, r, ok) {
    const c = this.ctx;
    this.groundCircle(x, y, r);
    c.fillStyle = ok ? 'rgba(255,255,255,.18)' : 'rgba(255,40,40,.22)'; c.fill();
    c.strokeStyle = ok ? 'rgba(255,255,255,.85)' : 'rgba(255,70,70,.9)'; c.lineWidth = 2.5; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
  }
  tower(c, g, t, T, selected) {
    const D = g.def(t), dex = g.dex(t);
    const water = !t.hero && D.water;
    const maxT = t.hero ? 0 : Math.max(...t.tiers);
    const p = this.P(t.x, t.y);
    // base/sombra
    if (water) {
      const k = (T * 0.8 + t.id * 0.3) % 1;
      this.groundEllipse(t.x, t.y + 2, 14 + k * 14, 14 + k * 14); c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; c.lineWidth = 2; c.stroke();
    } else { this.groundEllipse(t.x, t.y + 3, 16, 16); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill(); }
    if (maxT >= 5 || (t.hero && t.level >= 20)) { this.groundEllipse(t.x, t.y + 3, 22, 22); c.strokeStyle = `rgba(255,215,64,${0.5 + Math.sin(T * 4) * 0.25})`; c.lineWidth = 4; c.stroke(); }
    if (selected) { this.groundEllipse(t.x, t.y + 3, 19, 19); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); }
    if (t.frenzyT > 0) { c.fillStyle = 'rgba(255,90,40,.28)'; c.beginPath(); c.arc(p.x, p.y - 12 * p.s, 26 * p.s, 0, 7); c.fill(); }
    const stg = g.stage(t);
    const sc = (1.9 + stg * 0.14 + (maxT >= 5 ? 0.15 : 0) + (t.hero ? 0.1 : 0)) * p.s;
    const bob = water ? Math.sin(T * 2 + t.id) * 1.5 : 0;
    const atkLen = SPR.animLen(dex, 'atk');
    const attacking = t.atkT < atkLen || (g.time - t.lastFire < 0.25 && t.st.rate < 0.3);
    if (water) { c.save(); c.beginPath(); c.rect(p.x - 80, p.y - 200, 160, 200 + 4 * p.s); c.clip(); }
    const ok = attacking ? SPR.draw(c, dex, 'atk', p.x, p.y + bob, t.ang, t.atkT < atkLen ? t.atkT : T, sc, t.atkT < atkLen)
      : SPR.draw(c, dex, 'idle', p.x, p.y + bob, t.ang, T + t.id * 0.37, sc);
    if (water) c.restore();
    if (!ok) { c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(p.x, p.y - 8, 13, 0, 7); c.fill(); }
    const label = t.hero ? 'Nv ' + t.level : (t.tiers[0] || t.tiers[1] || t.tiers[2]) ? t.tiers.join('-') : '';
    if (label) {
      c.font = `${Math.round(12 * p.s)}px "Lilita One", Fredoka, system-ui`; c.textAlign = 'center';
      c.lineWidth = 3.5; c.strokeStyle = '#111'; c.strokeText(label, p.x, p.y + 18 * p.s);
      c.fillStyle = t.hero ? D.col : maxT >= 5 ? '#ffd84a' : '#fff'; c.fillText(label, p.x, p.y + 18 * p.s);
    }
  }
  enemy(c, g, e, T) {
    const E = ENEMIES[e.t];
    if (e.x < -60 || e.x > W + 60 || e.y < -60 || e.y > H + 60) return;
    const p = this.P(e.x, e.y);
    const sc = 1.6 * E.sc * p.s;
    this.groundEllipse(e.x, e.y + 2, 9 * E.sc, 9 * E.sc); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill();
    if (e.slowT > 0 && e.slowF < 1) { this.groundEllipse(e.x, e.y + 2, 12 * E.sc, 12 * E.sc); c.fillStyle = 'rgba(150,70,200,.5)'; c.fill(); }
    c.globalAlpha = e.camo ? 0.45 : 1;
    const moving = e.stun <= 0 && e.frozen <= 0;
    const ok = SPR.draw(c, E.dex, 'walk', p.x, p.y, e.ang, moving ? T * (0.6 + E.spd * 0.25) + e.id * 0.13 : e.id * 0.13, sc);
    if (!ok) { c.fillStyle = E.col; c.beginPath(); c.arc(p.x, p.y - 6 * p.s, 9 * E.sc * p.s, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    const k = E.sc * p.s;
    if (e.flash > 0) { c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(p.x, p.y - 7 * k, 10 * k, 0, 7); c.fill(); }
    if (e.frozen > 0) { c.fillStyle = 'rgba(160,230,255,.5)'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(p.x - 12 * k, p.y - 24 * k, 24 * k, 27 * k, 4); c.fill(); c.stroke(); }
    if (e.stun > 0) { c.fillStyle = '#ffe74a'; for (let i = 0; i < 3; i++) { const a = T * 6 + i * 2.1; c.fillRect(p.x + Math.cos(a) * 10 * k - 2, p.y - 26 * k + Math.sin(a) * 3, 4, 4); } }
    const top = p.y - 26 * k;
    let ix = p.x + 9 * k;
    if (e.camo) { c.strokeStyle = 'rgba(40,110,40,.95)'; c.setLineDash([3, 3]); c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y - 7 * k, 14 * k, 0, 7); c.stroke(); c.setLineDash([]); }
    if (e.regrow) { c.fillStyle = '#ff4f8a'; c.beginPath(); c.arc(ix, top, 4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(ix - 0.75, top - 2.5, 1.5, 5); c.fillRect(ix - 2.5, top - 0.75, 5, 1.5); ix += 9; }
    if (e.fort) { c.fillStyle = '#9aa3ad'; c.strokeStyle = '#222'; c.lineWidth = 1; c.beginPath(); c.moveTo(ix - 4, top - 4); c.lineTo(ix + 4, top - 4); c.lineTo(ix + 4, top + 1); c.lineTo(ix, top + 5); c.lineTo(ix - 4, top + 1); c.closePath(); c.fill(); c.stroke(); }
    if (E.blimp || e.t === 'c') {
      const max = g.hpOf(e.t, e.fort), w = 30 * Math.min(2, E.sc) * p.s, y = top - 8;
      c.fillStyle = 'rgba(0,0,0,.7)'; c.beginPath(); c.roundRect(p.x - w / 2 - 2, y - 2, w + 4, 8, 3); c.fill();
      const f = Math.max(0, e.hp / max);
      c.fillStyle = f > 0.5 ? '#5be36b' : f > 0.25 ? '#ffd84a' : '#ff5a4a';
      c.fillRect(p.x - w / 2, y, w * f, 4);
    }
  }
  proj(c, pr) {
    const col = PROJ_COL[pr.type] || '#fff';
    const p = this.P(pr.x, pr.y, 12);
    const q = this.P(pr.x + pr.vx * 0.01, pr.y + pr.vy * 0.01, 12);
    const a = Math.atan2(q.y - p.y, q.x - p.x), s = pr.size * p.s;
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    switch (pr.type) {
      case 'feather': c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 9 * pr.size, 3 * pr.size, 0, 0, 7); c.fill(); c.fillStyle = '#b08a5a'; c.fillRect(-9 * pr.size, -0.6, 18 * pr.size, 1.2); break;
      case 'bone': c.rotate(pr.spin); c.fillStyle = col; c.fillRect(-9, -2.5, 18, 5); for (const d of [-9, 9]) { c.beginPath(); c.arc(d, -3, 3.4, 0, 7); c.arc(d, 3, 3.4, 0, 7); c.fill(); } break;
      case 'rock': c.fillStyle = '#5e564c'; c.beginPath(); c.arc(0, 0, 8, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(-2, -2, 4.5, 0, 7); c.fill(); break;
      case 'spike': c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(9, 0); c.lineTo(-6, -3.5); c.lineTo(-6, 3.5); c.fill(); break;
      case 'sludge': c.fillStyle = col; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); c.fillStyle = '#d7a2ff'; c.beginPath(); c.arc(-2, -2, 2.4, 0, 7); c.fill(); break;
      case 'psy': c.fillStyle = 'rgba(255,122,217,.35)'; c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(0, 0, 5.5, 0, 7); c.fill(); break;
      case 'shuriken': c.rotate(pr.spin); c.fillStyle = col; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(9, -2.5); c.lineTo(2, 2.5); c.fill(); } c.fillStyle = '#e6f6ff'; c.beginPath(); c.arc(0, 0, 2.4, 0, 7); c.fill(); break;
      case 'leaf': c.rotate(pr.spin * 0.6); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 8, 4, 0, 0, 7); c.fill(); c.strokeStyle = '#2c8a2a'; c.lineWidth = 1; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.stroke(); break;
      case 'dragon': c.rotate(a); c.fillStyle = 'rgba(255,170,60,.45)'; c.fillRect(-12, -3.5, 24, 7); c.fillStyle = col; c.fillRect(-8, -1.8, 16, 3.6); break;
      case 'spark': c.fillStyle = 'rgba(255,240,90,.4)'; c.beginPath(); c.arc(0, 0, 9 * pr.size, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(0, 0, 4.5 * pr.size, 0, 7); c.fill(); break;
      case 'bubble': c.fillStyle = 'rgba(143,220,255,.45)'; c.strokeStyle = '#e8fbff'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-2.5, -2.5, 1.8, 0, 7); c.fill(); break;
      case 'fire': c.fillStyle = 'rgba(255,90,20,.35)'; c.beginPath(); c.arc(0, 0, 10 * pr.size, 0, 7); c.fill(); c.fillStyle = '#ffb347'; c.beginPath(); c.arc(0, 0, 6 * pr.size, 0, 7); c.fill(); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(0, 0, 2.6 * pr.size, 0, 7); c.fill(); break;
      case 'aura': c.fillStyle = 'rgba(79,155,255,.35)'; c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill(); c.fillStyle = '#9fd0ff'; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); c.strokeStyle = '#1f5fc8'; c.lineWidth = 1.5; c.stroke(); break;
      case 'shadow': c.fillStyle = 'rgba(60,20,110,.45)'; c.beginPath(); c.arc(0, 0, 10 * pr.size, 0, 7); c.fill(); c.fillStyle = '#2a0f4a'; c.beginPath(); c.arc(0, 0, 6 * pr.size, 0, 7); c.fill(); c.fillStyle = '#c08aff'; c.beginPath(); c.arc(-2, -2, 2, 0, 7); c.fill(); break;
      case 'egg': c.rotate(pr.spin * 0.5); c.fillStyle = col; c.strokeStyle = '#c8a888'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, 5, 6.5, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ff8ab8'; c.beginPath(); c.arc(1.5, 1, 1.6, 0, 7); c.fill(); break;
      case 'splash': c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 10, 4, 0, 0, 7); c.fill(); c.fillStyle = '#e8fbff'; c.beginPath(); c.ellipse(3, -1, 4, 1.5, 0, 0, 7); c.fill(); break;
      default: c.fillStyle = col; c.fillRect(-2.5, -2.5, 5, 5);
    }
    c.restore();
    void s;
  }
  effect(c, f) {
    const k = f.life / f.max;
    c.globalAlpha = Math.max(0, k);
    switch (f.type) {
      case 'boom': {
        const r = (f.r || 30) * (1.15 - k * 0.5);
        this.groundCircle(f.x, f.y, r, 24); c.fillStyle = f.col || '#ffb347'; c.fill();
        const p = this.P(f.x, f.y, 6);
        c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(p.x, p.y, r * 0.45 * p.s, 0, 7); c.fill(); break;
      }
      case 'splat': this.groundCircle(f.x, f.y, f.r * (1.1 - k * 0.4), 20); c.fillStyle = '#a15ad1'; c.fill(); break;
      case 'ring': c.beginPath(); c.arc(f.x, f.y, Math.max(1, f.r * (1 - k * 0.6)), 0, 7); c.strokeStyle = f.col; c.lineWidth = 6 * k + 1.5; c.stroke(); break;
      case 'beam': {
        const a = f.y < 0 ? { x: this.P(f.x2, f.y2).x, y: -20 } : this.P(f.x, f.y, 14), b = this.P(f.x2, f.y2, 8);
        c.strokeStyle = f.col; c.lineWidth = (f.w || 5) * k + 1; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.stroke(); break;
      }
      case 'zap': {
        const pts = f.pts.map(([x, y]) => this.P(x, y, 10));
        c.strokeStyle = '#fff36b'; c.lineWidth = 3.5; c.beginPath();
        pts.forEach((p, i) => { if (!i) c.moveTo(p.x, p.y); else { const q = pts[i - 1]; c.lineTo((q.x + p.x) / 2 + (Math.random() - 0.5) * 16, (q.y + p.y) / 2 + (Math.random() - 0.5) * 16); c.lineTo(p.x, p.y); } });
        c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.stroke(); break;
      }
      case 'flame': {
        for (let i = 0; i < 6; i++) { const t = i / 6; const p = this.P(f.x + (f.x2 - f.x) * t + (Math.random() - 0.5) * 10, f.y + (f.y2 - f.y) * t + (Math.random() - 0.5) * 10, 10); c.fillStyle = i % 2 ? '#ff7a1a' : '#ffd34a'; c.beginPath(); c.arc(p.x, p.y, (3 + t * 9) * p.s, 0, 7); c.fill(); }
        break;
      }
      case 'pop': {
        const p = this.P(f.x, f.y, 8);
        c.strokeStyle = '#fff'; c.lineWidth = 2.5; const r = (f.big ? 34 : 11) * (1.4 - k) * p.s;
        for (let i = 0; i < 6; i++) { const a = i * 1.047; c.beginPath(); c.moveTo(p.x + Math.cos(a) * r * 0.5, p.y + Math.sin(a) * r * 0.5); c.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); c.stroke(); }
        break;
      }
      case 'deflect': { const p = this.P(f.x, f.y, 10); c.fillStyle = '#ccc'; c.beginPath(); c.arc(p.x, p.y, 4, 0, 7); c.fill(); break; }
      case 'regrow': { const p = this.P(f.x, f.y, 8); c.strokeStyle = '#ff4f8a'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, 15 * (1.3 - k) * p.s, 0, 7); c.stroke(); break; }
      case 'coin': {
        const p = this.P(f.x, f.y, 20 + (1 - k) * 30);
        c.fillStyle = '#ffd84a'; c.strokeStyle = '#a77a12'; c.lineWidth = 2; c.beginPath(); c.ellipse(p.x, p.y, 8 * Math.abs(Math.cos(k * 12)) + 1, 8, 0, 0, 7); c.fill(); c.stroke(); break;
      }
      case 'evo': {
        const p = this.P(f.x, f.y, 16), r = 46 * (1.2 - k) * p.s;
        c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(p.x, p.y, r * 0.7, 0, 7); c.fill(); break;
      }
      case 'flash': c.fillStyle = f.col; c.globalAlpha = k * 0.5; c.fillRect(0, 0, W, H); break;
    }
    c.globalAlpha = 1;
  }
}
