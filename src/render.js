// ====== Capa 2D: Pokémon, proyectiles y efectos sobre el mapa 3D ======
import { W, H, ENEMIES, TOWERS } from './data.js';
import { SPR } from './sprites.js';

const PROJ_COL = { feather: '#f4ead2', bone: '#f2efe4', rock: '#8a8071', spike: '#c58ae0', sludge: '#a15ad1', psy: '#ff7ad9', shuriken: '#4fb0ff', leaf: '#5fd35a', dragon: '#ffb347', spark: '#ffe74a', frag: '#ddd', bubble: '#8fdcff', splash: '#6ec8ff', fire: '#ff7a2a', aura: '#4f9bff', shadow: '#9a5af0', egg: '#fff6e8', ice: '#bff3ff' };
// proyectiles con brillo aditivo y estela
const GLOW = new Set(['psy', 'spark', 'dragon', 'fire', 'aura', 'shadow', 'ice', 'shuriken']);
const TRAIL = new Set(['feather', 'psy', 'spark', 'dragon', 'fire', 'aura', 'shadow', 'shuriken', 'leaf', 'splash', 'bubble', 'ice', 'spike', 'rock']);
// color de chispas según el tipo de daño
const HIT_COL = { sharp: ['#ffffff', '#ffe9b0'], explosive: ['#ffb347', '#ff6a2a'], cold: ['#bff3ff', '#ffffff'], magic: ['#ff7ad9', '#c08aff'], energy: ['#fff36b', '#ffffff'], normal: ['#ffffff', '#ffd84a'] };

// filtro de umbral de transparencia para la capa píxel (si el navegador admite filtros en canvas)
const PX_FILTER = typeof document !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype && (() => {
  const d = document.createElement('div');
  d.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="px-alpha" color-interpolation-filters="sRGB"><feComponentTransfer><feFuncA type="discrete" tableValues="0 .2 .45 .7 1"/></feComponentTransfer></filter></svg>';
  document.body.appendChild(d.firstChild); return true;
})();

// sprite de brillo radial cacheado por color
const glowCache = {};
function glowSprite(col) {
  if (glowCache[col]) return glowCache[col];
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, col); g.addColorStop(0.35, col + 'aa'); g.addColorStop(1, col + '00');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return (glowCache[col] = c);
}

export class Overlay {
  constructor(canvas, world) {
    this.cv = canvas; this.ctx = canvas.getContext('2d'); this.world = world; this.rs = 1;
    // estilo píxel: suelo, alcance y efectos se dibujan en una capa a la misma resolución que el mapa 3D
    this.lo = document.createElement('canvas'); this.lc = this.lo.getContext('2d'); this.px = 0.5; this.cur = this.ctx; this.crisp = true;
    this.fw = W; this.fh = H; this.ox = 0; this.oy = 0; this.z = 1;
    this.parts = []; this.trails = new WeakMap(); this.seenFx = new WeakSet();
    this.shakeA = 0; this.shake = { x: 0, y: 0 };
    this.opts = { fx: 'high', dmgNums: true, shake: true };
  }
  // fw/fh/ox/oy en unidades de juego; z = px lógicos por unidad de juego
  resize(rs, fw = this.fw, fh = this.fh, z = this.z, ox = (fw - W) / 2, oy = (fh - H) / 2) {
    this.rs = rs; this.fw = fw; this.fh = fh; this.z = z; this.ox = ox; this.oy = oy;
    this.cv.width = Math.round(fw * z * rs); this.cv.height = Math.round(fh * z * rs);
    this.lo.width = Math.max(1, Math.round(fw * this.px)); this.lo.height = Math.max(1, Math.round(fh * this.px));
  }
  // empieza a dibujar en la capa píxel (devuelve su contexto)
  loBegin() {
    const L = this.lc, k = this.px;
    L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, this.lo.width, this.lo.height);
    L.setTransform(k, 0, 0, k, (this.ox + this.shake.x) * k, (this.oy + this.shake.y) * k);
    L.imageSmoothingEnabled = false; this.cur = L;
    return L;
  }
  // vuelca la capa píxel ampliada sin suavizar sobre el lienzo principal
  loFlush() {
    // bordes duros: la transparencia del suavizado se reduce a pocos niveles con un filtro SVG (GPU)
    let src = this.lo;
    if (this.crisp && PX_FILTER) {
      const l2 = this.lo2 || (this.lo2 = document.createElement('canvas'));
      if (l2.width !== this.lo.width || l2.height !== this.lo.height) { l2.width = this.lo.width; l2.height = this.lo.height; }
      const x = l2.getContext('2d'); x.clearRect(0, 0, l2.width, l2.height); x.filter = 'url(#px-alpha)'; x.drawImage(this.lo, 0, 0); x.filter = 'none';
      src = l2;
    }
    const c = this.ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
    c.drawImage(src, 0, 0, this.cv.width, this.cv.height); c.restore(); this.cur = c;
  }
  P(x, y, h = 0) { return this.world.project(x, y, h); }
  addShake(a) { if (this.opts.shake) this.shakeA = Math.min(14, this.shakeA + a); }
  groundCircle(x, y, r, n = 48) {
    const c = this.cur; c.beginPath();
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; const p = this.P(x + Math.cos(a) * r, y + Math.sin(a) * r); i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }
    c.closePath();
  }
  groundEllipse(x, y, rx, ry) {
    const p = this.P(x, y), py = this.P(x, y + ry);
    this.cur.beginPath(); this.cur.ellipse(p.x, p.y, rx * p.s, Math.max(0.5, Math.abs(py.y - p.y)), 0, 0, Math.PI * 2);
  }
  // ---------- partículas propias del render ----------
  spawn(n, x, y, o) {
    const q = this.opts.fx === 'low' ? 0.4 : 1;
    n = Math.max(1, Math.round(n * q));
    if (this.parts.length > 900) return;
    for (let i = 0; i < n; i++) {
      const a = (o.a ?? Math.random() * 6.283) + (Math.random() - 0.5) * (o.spread ?? 6.283);
      const sp = (o.sp || 120) * (0.4 + Math.random() * 0.8);
      const life = (o.life || 0.4) * (0.7 + Math.random() * 0.6);
      const cols = o.cols || [o.col || '#fff'];
      this.parts.push({ x, y, h: o.h ?? 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vh: o.vh ?? 0, g: o.g ?? 0, drag: o.drag ?? 3, life, max: life, size: (o.size || 3) * (0.6 + Math.random() * 0.8), col: cols[(Math.random() * cols.length) | 0], kind: o.kind || 'spark', grow: o.grow || 0, rot: Math.random() * 6 });
    }
  }
  num(x, y, s, col, big) {
    if (!this.opts.dmgNums) return;
    this.parts.push({ x: x + (Math.random() - 0.5) * 14, y, h: 26, vx: (Math.random() - 0.5) * 30, vy: 0, vh: 70, g: -120, drag: 1.5, life: 0.8, max: 0.8, size: big ? 20 : 15, col, kind: 'num', s, grow: 0, rot: 0 });
  }
  consume(g) {
    // impactos → chispas y números
    for (const hit of g.hits) {
      if (hit.pop) { this.spawn(3, hit.x, hit.y, { cols: [hit.col, '#fff'], sp: 90, life: 0.3, size: 2.6, h: 12 }); continue; }
      const cols = HIT_COL[hit.dt] || HIT_COL.normal;
      this.spawn(hit.big ? 5 : 2, hit.x, hit.y, { cols, sp: hit.big ? 180 : 130, life: 0.28, size: hit.big ? 3.4 : 2.4, h: 12, kind: hit.dt === 'sharp' ? 'streak' : 'spark' });
      if (hit.big) this.num(hit.x, hit.y, '-' + Math.round(hit.d), hit.d >= 20 ? '#ffd84a' : '#fff', hit.d >= 20);
    }
    g.hits.length = 0;
    // efectos nuevos del motor → partículas una sola vez
    for (const f of g.fx) {
      if (this.seenFx.has(f)) continue;
      this.seenFx.add(f);
      if (f.type === 'pop') {
        if (f.big) {
          this.spawn(16, f.x, f.y, { cols: ['#ffffff', '#ffd84a', f.col || '#ff7a2a'], sp: 260, life: 0.7, size: 5, h: 14, g: 0 });
          this.spawn(10, f.x, f.y, { cols: ['#d8d0c8', '#a8a098'], sp: 70, life: 0.9, size: 9, kind: 'smoke', grow: 18, h: 10 });
          this.addShake(8);
        } else {
          this.spawn(5, f.x, f.y, { cols: [f.col || '#fff', '#ffffff'], sp: 120, life: 0.35, size: 2.8, h: 10, kind: 'star' });
          this.spawn(2, f.x, f.y, { cols: ['#ffffffcc'], sp: 30, life: 0.35, size: 6, kind: 'smoke', grow: 14, h: 8 });
        }
      } else if (f.type === 'boom') {
        const r = f.r || 30;
        this.spawn(Math.round(6 + r / 8), f.x, f.y, { cols: ['#fff3c4', '#ffb347', '#ff6a2a'], sp: r * 5, life: 0.45, size: 3.4, h: 8, kind: 'spark' });
        this.spawn(Math.round(3 + r / 14), f.x, f.y, { cols: ['#6a5e54aa', '#8a7e74aa'], sp: r * 1.4, life: 0.9, size: 8, kind: 'smoke', grow: r * 0.5, vh: 20, h: 6 });
        if (r >= 55) this.addShake(r / 18);
      } else if (f.type === 'evo') {
        this.spawn(18, f.x, f.y, { cols: ['#ffffff', '#fff6a8', '#9fe0ff'], sp: 150, life: 0.9, size: 3, h: 18, kind: 'star', drag: 2 });
      } else if (f.type === 'flash') this.addShake(5);
    }
  }
  tick(dt) {
    for (const p of this.parts) {
      const k = Math.exp(-p.drag * dt);
      p.vx *= k; p.vy *= k; p.vh += p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.h = Math.max(0, p.h + p.vh * dt);
      p.size += p.grow * dt; p.life -= dt; p.rot += dt * 6;
    }
    this.parts = this.parts.filter(p => p.life > 0);
    this.shakeA *= Math.exp(-9 * dt);
    if (this.shakeA < 0.2) this.shakeA = 0;
    this.shake.x = (Math.random() - 0.5) * this.shakeA; this.shake.y = (Math.random() - 0.5) * this.shakeA;
  }
  drawParts(c, nums = false) {
    for (const p of this.parts) {
      if ((p.kind === 'num') !== nums) continue;
      const k = p.life / p.max, q = this.P(p.x, p.y, p.h);
      c.globalAlpha = Math.min(1, k * 1.6);
      if (p.kind === 'num') {
        c.font = `${p.size}px "Jersey 10", system-ui`; c.textAlign = 'center';
        c.lineWidth = 4; c.strokeStyle = '#1a1206'; c.strokeText(p.s, q.x, q.y); c.fillStyle = p.col; c.fillText(p.s, q.x, q.y);
      } else if (p.kind === 'smoke') {
        c.fillStyle = p.col; c.beginPath(); c.arc(q.x, q.y, p.size, 0, 7); c.fill();
      } else if (p.kind === 'streak') {
        c.strokeStyle = p.col; c.lineWidth = p.size * 0.8; c.lineCap = 'round';
        c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - p.vx * 0.04, q.y - p.vy * 0.04); c.stroke();
      } else if (p.kind === 'star') {
        c.fillStyle = p.col; c.save(); c.translate(q.x, q.y); c.rotate(p.rot); const s = p.size * (0.6 + k * 0.6);
        c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * 0.45 : s * 1.4, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); c.restore();
      } else {
        c.fillStyle = p.col; c.beginPath(); c.arc(q.x, q.y, p.size * (0.5 + k * 0.5), 0, 7); c.fill();
      }
    }
    c.globalAlpha = 1;
  }
  draw(g, ui, dt = 1 / 60) {
    const c = this.ctx;
    this.consume(g);
    this.tick(dt);
    const k = this.rs * this.z;
    c.setTransform(k, 0, 0, k, (this.ox + this.shake.x) * k, (this.oy + this.shake.y) * k);
    c.clearRect(-this.ox - 20, -this.oy - 20, this.fw + 40, this.fh + 40);
    c.imageSmoothingEnabled = false;
    const T = performance.now() / 1000;
    // --- capa píxel: suelo ---
    const L = this.loBegin();
    // púas en el camino
    for (const s of g.piles) {
      let px = s.x, py = s.y, h = 0;
      if (s.fly > 0) { const k = 1 - s.fly / s.flyMax; px = s.fx + (s.x - s.fx) * k; py = s.fy + (s.y - s.fy) * k; h = Math.sin(k * Math.PI) * 40; }
      const n = Math.max(1, Math.ceil(5 * s.pierce / s.max));
      for (let i = 0; i < n; i++) {
        const a = i * 2.4, rr = i ? 5 : 0;
        const p = this.P(px + Math.cos(a) * rr, py + Math.sin(a) * rr, h);
        const k = p.s;
        L.fillStyle = 'rgba(0,0,0,.25)'; L.beginPath(); L.ellipse(p.x, p.y + 2, 4.5, 2, 0, 0, 7); L.fill();
        L.fillStyle = s.mine ? '#e3584a' : '#5d6a60'; L.beginPath(); L.moveTo(p.x, p.y - 7 * k); L.lineTo(p.x + 4 * k, p.y + 2 * k); L.lineTo(p.x - 4 * k, p.y + 2 * k); L.fill();
        L.fillStyle = '#c9d6cc'; L.fillRect(p.x - k, p.y - 5 * k, 2 * k, 3 * k);
      }
    }
    const sel = ui.selected;
    if (sel && sel.st.range < 9000) this.range(sel.x, sel.y, sel.st.range, true);
    // hover en PC: alcance del Pokémon bajo el ratón
    if (!sel && !ui.placing && ui.hover && ui.hover.st.range < 9000) this.range(ui.hover.x, ui.hover.y, ui.hover.st.range, true, 0.5);
    const ents = [];
    for (const t of g.towers) ents.push([t.y, 0, t]);
    for (const e of g.enemies) ents.push([e.y + (ENEMIES[e.t].blimp ? 5 : 0), 1, e]);
    ents.sort((a, b) => a[0] - b[0]);
    for (const [, k, o] of ents) k ? this.enemyGround(L, o) : this.towerGround(L, g, o, T, o === sel);
    this.loFlush();
    // --- sprites nítidos ---
    for (const [, k, o] of ents) k ? this.enemy(c, g, o, T) : this.tower(c, g, o, T, o === sel);
    // --- capa píxel: proyectiles, efectos y partículas ---
    this.loBegin();
    for (const p of g.projs) this.proj(L, p);
    for (const f of g.fx) this.effect(L, f, T);
    this.drawParts(L);
    if (ui.placing && ui.mouse) {
      const r = (ui.placing === 'hero' ? g.heroDef() : TOWERS[ui.placing]).base.range;
      if (r < 9000) this.range(ui.mouse.x, ui.mouse.y, r, g.canPlace(ui.mouse.x, ui.mouse.y, null, ui.placing) && g.money >= ui.placeCost);
    }
    this.loFlush();
    this.drawParts(c, true);
    c.font = '18px "Jersey 10", system-ui'; c.textAlign = 'center';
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
      const p = this.P(x, y);
      c.globalAlpha = 0.85;
      if (!SPR.draw(c, D.evo[0], 'idle', p.x, p.y, Math.PI / 2, T, 1.9 * p.s)) { c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x, p.y - 8, 14, 0, 7); c.fill(); }
      c.globalAlpha = 1;
      if (!ok) { c.strokeStyle = '#ff3b3b'; c.lineWidth = 4; c.beginPath(); c.moveTo(p.x - 10, p.y - 10); c.lineTo(p.x + 10, p.y + 10); c.moveTo(p.x + 10, p.y - 10); c.lineTo(p.x - 10, p.y + 10); c.stroke(); }
      // en táctil, línea guía desde el dedo
      if (ui.touchOff) { c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x, p.y + ui.touchOff); c.stroke(); c.setLineDash([]); }
    }
  }
  range(x, y, r, ok, alpha = 1) {
    const c = this.cur;
    c.globalAlpha = alpha;
    this.groundCircle(x, y, r);
    c.fillStyle = ok ? 'rgba(255,255,255,.25)' : 'rgba(255,40,40,.3)'; c.fill();
    c.strokeStyle = ok ? 'rgba(255,255,255,.9)' : 'rgba(255,70,70,.95)'; c.lineWidth = 1 / this.px; c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]);
    c.globalAlpha = 1;
  }
  // sombra, ondas y anillos bajo el Pokémon (capa píxel)
  towerGround(c, g, t, T, selected) {
    const D = g.def(t);
    const water = !t.hero && D.water;
    const maxT = t.hero ? 0 : Math.max(...t.tiers);
    if (water) {
      const k = (T * 0.8 + t.id * 0.3) % 1;
      this.groundEllipse(t.x, t.y + 2, 14 + k * 14, 14 + k * 14); c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; c.lineWidth = 2; c.stroke();
    } else { this.groundEllipse(t.x, t.y + 3, 16, 16); c.fillStyle = 'rgba(0,0,0,.3)'; c.fill(); }
    if (maxT >= 5 || (t.hero && t.level >= 20)) { this.groundEllipse(t.x, t.y + 3, 22, 22); c.strokeStyle = `rgba(255,215,64,${0.5 + Math.sin(T * 4) * 0.25})`; c.lineWidth = 4; c.stroke(); }
    if (selected) { this.groundEllipse(t.x, t.y + 3, 19, 19); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); }
  }
  tower(c, g, t, T, selected) {
    const D = g.def(t), dex = g.dex(t);
    const water = !t.hero && D.water;
    const maxT = t.hero ? 0 : Math.max(...t.tiers);
    const p = this.P(t.x, t.y);
    if (t.frenzyT > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.6 + Math.sin(T * 12) * 0.2; c.drawImage(glowSprite('#ff6a28'), p.x - 34, p.y - 46, 68, 68); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    const stg = g.stage(t);
    const sc = (1.9 + stg * 0.14 + (maxT >= 5 ? 0.15 : 0) + (t.hero ? 0.1 : 0)) * p.s;
    const bob = water ? Math.sin(T * 2 + t.id) * 1.5 : 0;
    const atkLen = SPR.animLen(dex, 'atk');
    const attacking = t.atkT < atkLen || (g.time - t.lastFire < 0.25 && t.st.rate < 0.3);
    // pequeño "retroceso" al disparar
    const recoil = g.time - t.lastFire < 0.08 ? 1.5 : 0;
    const rx = -Math.cos(t.ang) * recoil, ry = -Math.sin(t.ang) * recoil;
    if (water) { c.save(); c.beginPath(); c.rect(p.x - 80, p.y - 200, 160, 200 + 4 * p.s); c.clip(); }
    const ok = attacking ? SPR.draw(c, dex, 'atk', p.x + rx, p.y + bob + ry, t.ang, t.atkT < atkLen ? t.atkT : T, sc, t.atkT < atkLen)
      : SPR.draw(c, dex, 'idle', p.x, p.y + bob, t.ang, T + t.id * 0.37, sc);
    if (water) c.restore();
    if (!ok) { c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(p.x, p.y - 8, 13, 0, 7); c.fill(); }
    const label = t.hero ? 'Nv ' + t.level : (t.tiers[0] || t.tiers[1] || t.tiers[2]) ? t.tiers.join('-') : '';
    if (label) {
      c.font = `${Math.round(12 * p.s)}px "Jersey 10", system-ui`; c.textAlign = 'center';
      c.lineWidth = 3.5; c.strokeStyle = '#111'; c.strokeText(label, p.x, p.y + 18 * p.s);
      c.fillStyle = t.hero ? D.col : maxT >= 5 ? '#ffd84a' : '#fff'; c.fillText(label, p.x, p.y + 18 * p.s);
    }
  }
  enemyGround(c, e) {
    const E = ENEMIES[e.t];
    if (e.x < -this.ox - 60 || e.x > this.fw - this.ox + 60 || e.y < -this.oy - 60 || e.y > this.fh - this.oy + 60) return;
    this.groundEllipse(e.x, e.y + 2, 9 * E.sc, 9 * E.sc); c.fillStyle = 'rgba(0,0,0,.28)'; c.fill();
    if (e.slowT > 0 && e.slowF < 1) { this.groundEllipse(e.x, e.y + 2, 12 * E.sc, 12 * E.sc); c.fillStyle = 'rgba(150,70,200,.5)'; c.fill(); }
  }
  enemy(c, g, e, T) {
    const E = ENEMIES[e.t];
    if (e.x < -this.ox - 60 || e.x > this.fw - this.ox + 60 || e.y < -this.oy - 60 || e.y > this.fh - this.oy + 60) return;
    const p = this.P(e.x, e.y);
    const sc = 1.6 * E.sc * p.s;
    // entrada suave
    const fade = Math.min(1, (g.time - (e.born || 0)) * 4);
    c.globalAlpha = (e.camo ? 0.45 : 1) * fade;
    const moving = e.stun <= 0 && e.frozen <= 0;
    const tt = moving ? T * (0.6 + E.spd * 0.25) + e.id * 0.13 : e.id * 0.13;
    // "squash" al recibir daño
    const hitK = e.flash > 0 ? e.flash / 0.08 : 0;
    const jx = hitK ? (Math.random() - 0.5) * 2.4 : 0;
    const ok = SPR.draw(c, E.dex, 'walk', p.x + jx, p.y, e.ang, tt, sc * (1 + hitK * 0.06));
    if (!ok) { c.fillStyle = E.col; c.beginPath(); c.arc(p.x, p.y - 6 * p.s, 9 * E.sc * p.s, 0, 7); c.fill(); }
    // destello blanco sobre el propio sprite
    if (hitK && ok) {
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = hitK * 0.7;
      SPR.draw(c, E.dex, 'walk', p.x + jx, p.y, e.ang, tt, sc * (1 + hitK * 0.06));
      c.globalCompositeOperation = 'source-over';
    }
    c.globalAlpha = 1;
    const k = E.sc * p.s;
    if (e.frozen > 0) {
      c.fillStyle = 'rgba(160,230,255,.45)'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(p.x - 12 * k, p.y + 2 * k); c.lineTo(p.x - 14 * k, p.y - 16 * k); c.lineTo(p.x - 4 * k, p.y - 26 * k); c.lineTo(p.x + 9 * k, p.y - 22 * k); c.lineTo(p.x + 14 * k, p.y - 6 * k); c.lineTo(p.x + 10 * k, p.y + 3 * k); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(p.x - 8 * k, p.y - 18 * k, 3 * k, 8 * k);
    }
    if (e.stun > 0) { c.fillStyle = '#ffe74a'; for (let i = 0; i < 3; i++) { const a = T * 6 + i * 2.1; c.fillRect(p.x + Math.cos(a) * 10 * k - 2, p.y - 26 * k + Math.sin(a) * 3, 4, 4); } }
    if (e.dot > 0 && e.dotT > 0 && Math.random() < 0.15) this.spawn(1, e.x, e.y, { cols: ['#c08aff', '#7a3ad6'], sp: 10, vh: 30, life: 0.6, size: 3, h: 14, kind: 'smoke', grow: 4 });
    const top = p.y - 26 * k;
    let ix = p.x + 9 * k;
    if (e.camo) { c.strokeStyle = 'rgba(40,110,40,.95)'; c.setLineDash([3, 3]); c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y - 7 * k, 14 * k, 0, 7); c.stroke(); c.setLineDash([]); }
    if (e.regrow) { c.fillStyle = '#ff4f8a'; c.beginPath(); c.arc(ix, top, 4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(ix - 0.75, top - 2.5, 1.5, 5); c.fillRect(ix - 2.5, top - 0.75, 5, 1.5); ix += 9; }
    if (e.fort) { c.fillStyle = '#9aa3ad'; c.strokeStyle = '#222'; c.lineWidth = 1; c.beginPath(); c.moveTo(ix - 4, top - 4); c.lineTo(ix + 4, top - 4); c.lineTo(ix + 4, top + 1); c.lineTo(ix, top + 5); c.lineTo(ix - 4, top + 1); c.closePath(); c.fill(); c.stroke(); }
    if (E.blimp || e.t === 'c') {
      const max = g.hpOf(e.t, e.fort), w = 30 * Math.min(2, E.sc) * p.s, y = top - 8;
      c.fillStyle = 'rgba(0,0,0,.7)'; c.beginPath(); c.roundRect(p.x - w / 2 - 2, y - 2, w + 4, 8, 3); c.fill();
      const f = Math.max(0, e.hp / max);
      // barra con "daño reciente" que se vacía con retardo
      e.hpLag = Math.max(f, (e.hpLag ?? f) - 0.6 / 60);
      c.fillStyle = '#ffffffaa'; c.fillRect(p.x - w / 2, y, w * e.hpLag, 4);
      c.fillStyle = f > 0.5 ? '#5be36b' : f > 0.25 ? '#ffd84a' : '#ff5a4a';
      c.fillRect(p.x - w / 2, y, w * f, 4);
    }
  }
  proj(c, pr) {
    const col = PROJ_COL[pr.type] || '#fff';
    const p = this.P(pr.x, pr.y, 12);
    // estela
    if (TRAIL.has(pr.type) && this.opts.fx !== 'low') {
      let tr = this.trails.get(pr);
      if (!tr) this.trails.set(pr, tr = []);
      tr.push(p.x, p.y); if (tr.length > 14) tr.splice(0, 2);
      if (tr.length >= 4) {
        const glow = GLOW.has(pr.type);
        if (glow) c.globalCompositeOperation = 'lighter';
        c.lineCap = 'round';
        for (let i = 2; i < tr.length; i += 2) {
          const k = i / tr.length;
          c.strokeStyle = col; c.globalAlpha = k * (glow ? 0.55 : 0.35); c.lineWidth = (glow ? 7 : 4) * k * pr.size;
          c.beginPath(); c.moveTo(tr[i - 2], tr[i - 1]); c.lineTo(tr[i], tr[i + 1]); c.stroke();
        }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      }
    }
    if (GLOW.has(pr.type)) {
      const r = 22 * pr.size;
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.75;
      c.drawImage(glowSprite(col), p.x - r, p.y - r, r * 2, r * 2);
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    const q = this.P(pr.x + pr.vx * 0.01, pr.y + pr.vy * 0.01, 12);
    const a = Math.atan2(q.y - p.y, q.x - p.x);
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    c.lineJoin = 'round';
    switch (pr.type) {
      case 'feather': c.rotate(a); c.scale(pr.size, pr.size); c.fillStyle = col; c.strokeStyle = '#8a6a3a'; c.lineWidth = 1; c.beginPath(); c.moveTo(10, 0); c.quadraticCurveTo(0, -5, -9, -1.5); c.lineTo(-9, 1.5); c.quadraticCurveTo(0, 5, 10, 0); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-11, 0); c.lineTo(9, 0); c.stroke(); break;
      case 'bone': c.rotate(pr.spin); c.fillStyle = col; c.strokeStyle = '#8a8070'; c.lineWidth = 1.2; c.fillRect(-9, -2.5, 18, 5); c.strokeRect(-9, -2.5, 18, 5); for (const d of [-9, 9]) { c.beginPath(); c.arc(d, -3, 3.4, 0, 7); c.arc(d, 3, 3.4, 0, 7); c.fill(); } break;
      case 'rock': c.rotate(pr.spin || 0); c.fillStyle = '#5e564c'; c.beginPath(); c.moveTo(8, 0); c.lineTo(4, -7); c.lineTo(-5, -6); c.lineTo(-8, 1); c.lineTo(-3, 7); c.lineTo(6, 6); c.closePath(); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(3, -5); c.lineTo(-4, -4); c.lineTo(-5, 1); c.lineTo(1, 1); c.closePath(); c.fill(); break;
      case 'spike': c.rotate(a); c.fillStyle = col; c.strokeStyle = '#6a3a8a'; c.lineWidth = 1; c.beginPath(); c.moveTo(10, 0); c.lineTo(-6, -3.5); c.lineTo(-3, 0); c.lineTo(-6, 3.5); c.closePath(); c.fill(); c.stroke(); break;
      case 'sludge': c.fillStyle = col; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.arc(-6, 2, 3.5, 0, 7); c.fill(); c.fillStyle = '#d7a2ff'; c.beginPath(); c.arc(-2, -2, 2.4, 0, 7); c.fill(); break;
      case 'psy': c.rotate(pr.spin || performance.now() / 200); c.strokeStyle = '#ffd6f4'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, 4 + i * 3, i * 2, i * 2 + 2.2); c.stroke(); } c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fill(); break;
      case 'shuriken': c.rotate(pr.spin); c.fillStyle = col; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(10, -2.5); c.lineTo(2, 2.5); c.fill(); } c.fillStyle = '#e6f6ff'; c.beginPath(); c.arc(0, 0, 2.4, 0, 7); c.fill(); break;
      case 'leaf': c.rotate(pr.spin * 0.6); c.fillStyle = col; c.strokeStyle = '#2c8a2a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(9, 0); c.quadraticCurveTo(0, -6, -9, 0); c.quadraticCurveTo(0, 6, 9, 0); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.stroke(); break;
      case 'dragon': c.rotate(a); c.fillStyle = '#ffe0a0'; c.beginPath(); c.moveTo(12, 0); c.lineTo(-8, -4.5); c.lineTo(-4, 0); c.lineTo(-8, 4.5); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(-4, -1.2, 12, 2.4); break;
      case 'spark': { c.strokeStyle = '#fff'; c.lineWidth = 2; const s = 6 * pr.size; c.beginPath(); for (let i = 0; i < 4; i++) { const an = i * 1.57 + performance.now() / 90; c.moveTo(0, 0); c.lineTo(Math.cos(an) * s, Math.sin(an) * s); } c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(0, 0, 3.6 * pr.size, 0, 7); c.fill(); break; }
      case 'bubble': c.fillStyle = 'rgba(143,220,255,.45)'; c.strokeStyle = '#e8fbff'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-2.5, -2.5, 1.8, 0, 7); c.fill(); break;
      case 'fire': c.rotate(a); c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(9 * pr.size, 0); c.quadraticCurveTo(-2, -8 * pr.size, -12 * pr.size, 0); c.quadraticCurveTo(-2, 8 * pr.size, 9 * pr.size, 0); c.fill(); c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(2, 0, 4.5 * pr.size, 0, 7); c.fill(); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(3, 0, 2.2 * pr.size, 0, 7); c.fill(); break;
      case 'aura': c.fillStyle = '#9fd0ff'; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); c.strokeStyle = '#1f5fc8'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-1.5, -1.5, 2.2, 0, 7); c.fill(); break;
      case 'shadow': c.fillStyle = '#2a0f4a'; c.beginPath(); c.arc(0, 0, 6.5 * pr.size, 0, 7); c.fill(); c.fillStyle = '#c08aff'; c.beginPath(); c.arc(-2, -2, 2, 0, 7); c.arc(2, -2, 2, 0, 7); c.fill(); break;
      case 'egg': c.rotate(pr.spin * 0.5); c.fillStyle = col; c.strokeStyle = '#c8a888'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, 5, 6.5, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ff8ab8'; c.beginPath(); c.arc(1.5, 1, 1.6, 0, 7); c.fill(); break;
      case 'splash': c.rotate(a); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 10, 4, 0, 0, 7); c.fill(); c.fillStyle = '#e8fbff'; c.beginPath(); c.ellipse(3, -1, 4, 1.5, 0, 0, 7); c.fill(); break;
      case 'ice': c.rotate(a); c.fillStyle = '#e8fbff'; c.strokeStyle = '#6ac8f0'; c.lineWidth = 1; c.beginPath(); c.moveTo(9, 0); c.lineTo(0, -4); c.lineTo(-7, 0); c.lineTo(0, 4); c.closePath(); c.fill(); c.stroke(); break;
      default: c.fillStyle = col; c.fillRect(-2.5, -2.5, 5, 5);
    }
    c.restore();
  }
  effect(c, f, T) {
    const k = f.life / f.max;
    c.globalAlpha = Math.max(0, k);
    switch (f.type) {
      case 'boom': {
        const r = (f.r || 30) * (1.15 - k * 0.5);
        // onda expansiva + bola de fuego con brillo
        c.globalAlpha = k * 0.9; this.groundCircle(f.x, f.y, (f.r || 30) * (1.5 - k * 0.9), 32); c.strokeStyle = '#fff3c4'; c.lineWidth = 3 + k * 4; c.stroke();
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = k;
        const p = this.P(f.x, f.y, 6);
        c.drawImage(glowSprite(f.col || '#ff8a2a'), p.x - r * 1.4, p.y - r * 1.4, r * 2.8, r * 2.8);
        c.drawImage(glowSprite('#fff3c4'), p.x - r * 0.6, p.y - r * 0.6, r * 1.2, r * 1.2);
        c.globalCompositeOperation = 'source-over';
        break;
      }
      case 'splat': this.groundCircle(f.x, f.y, f.r * (1.1 - k * 0.4), 20); c.fillStyle = '#a15ad1'; c.fill(); c.globalAlpha = k * 0.6; this.groundCircle(f.x - 3, f.y - 3, f.r * 0.4, 12); c.fillStyle = '#d7a2ff'; c.fill(); break;
      case 'ring': c.beginPath(); c.arc(f.x, f.y, Math.max(1, f.r * (1 - k * 0.6)), 0, 7); c.strokeStyle = f.col; c.lineWidth = 6 * k + 1.5; c.stroke(); c.globalAlpha = k * 0.25; c.fillStyle = f.col; c.fill(); break;
      case 'beam': {
        const a = f.y < 0 ? { x: this.P(f.x2, f.y2).x, y: -this.oy - 20 } : this.P(f.x, f.y, 14), b = this.P(f.x2, f.y2, 8);
        c.globalCompositeOperation = 'lighter';
        c.strokeStyle = f.col; c.lineCap = 'round';
        c.globalAlpha = k * 0.35; c.lineWidth = (f.w || 5) * 3 * k + 2; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
        c.globalAlpha = k; c.lineWidth = (f.w || 5) * k + 1; c.stroke();
        c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.stroke();
        c.drawImage(glowSprite(f.col), b.x - 14, b.y - 14, 28, 28);
        c.globalCompositeOperation = 'source-over';
        break;
      }
      case 'zap': {
        const pts = f.pts.map(([x, y]) => this.P(x, y, 10));
        const path = () => { c.beginPath(); pts.forEach((p, i) => { if (!i) c.moveTo(p.x, p.y); else { const q = pts[i - 1]; c.lineTo((q.x + p.x) / 2 + (Math.random() - 0.5) * 16, (q.y + p.y) / 2 + (Math.random() - 0.5) * 16); c.lineTo(p.x, p.y); } }); };
        c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round';
        path(); c.strokeStyle = 'rgba(255,240,90,.35)'; c.lineWidth = 9; c.stroke();
        c.strokeStyle = '#fff36b'; c.lineWidth = 3.5; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.stroke();
        for (const p of pts.slice(1)) c.drawImage(glowSprite('#fff36b'), p.x - 12, p.y - 12, 24, 24);
        c.globalCompositeOperation = 'source-over';
        break;
      }
      case 'flame': {
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 7; i++) { const t = i / 7; const p = this.P(f.x + (f.x2 - f.x) * t + (Math.random() - 0.5) * 10, f.y + (f.y2 - f.y) * t + (Math.random() - 0.5) * 10, 10); const r = (5 + t * 12) * p.s; c.drawImage(glowSprite(i % 2 ? '#ff7a1a' : '#ffd34a'), p.x - r, p.y - r, r * 2, r * 2); }
        c.globalCompositeOperation = 'source-over';
        break;
      }
      case 'pop': {
        const p = this.P(f.x, f.y, 8);
        const r = (f.big ? 40 : 12) * (1.5 - k) * p.s;
        c.strokeStyle = '#fff'; c.lineWidth = f.big ? 4 : 2.5; c.lineCap = 'round';
        for (let i = 0; i < 8; i++) { const a = i * 0.785 + (f.big ? 0 : 0.3); c.beginPath(); c.moveTo(p.x + Math.cos(a) * r * 0.55, p.y + Math.sin(a) * r * 0.55); c.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); c.stroke(); }
        if (f.big) { c.globalCompositeOperation = 'lighter'; c.drawImage(glowSprite(f.col || '#ffd84a'), p.x - r * 1.2, p.y - r * 1.2, r * 2.4, r * 2.4); c.globalCompositeOperation = 'source-over'; }
        break;
      }
      case 'deflect': { const p = this.P(f.x, f.y, 10); c.fillStyle = '#ccc'; c.beginPath(); c.arc(p.x, p.y, 4, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(p.x, p.y, 8 * (1.3 - k), -1, 1); c.stroke(); break; }
      case 'regrow': { const p = this.P(f.x, f.y, 8); c.strokeStyle = '#ff4f8a'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, 15 * (1.3 - k) * p.s, 0, 7); c.stroke(); break; }
      case 'coin': {
        const p = this.P(f.x, f.y, 20 + (1 - k) * 30);
        c.fillStyle = '#ffd84a'; c.strokeStyle = '#a77a12'; c.lineWidth = 2; c.beginPath(); c.ellipse(p.x, p.y, 8 * Math.abs(Math.cos(k * 12)) + 1, 8, 0, 0, 7); c.fill(); c.stroke(); break;
      }
      case 'evo': {
        const p = this.P(f.x, f.y, 16), r = 46 * (1.2 - k) * p.s;
        c.globalCompositeOperation = 'lighter';
        c.drawImage(glowSprite('#ffffff'), p.x - r * 1.3, p.y - r * 1.3, r * 2.6, r * 2.6);
        c.strokeStyle = '#fff'; c.lineWidth = 3;
        for (let i = 0; i < 10; i++) { const a = i * 0.628 + T * 2; c.beginPath(); c.moveTo(p.x + Math.cos(a) * r * 0.4, p.y + Math.sin(a) * r * 0.4); c.lineTo(p.x + Math.cos(a) * r * 1.2, p.y + Math.sin(a) * r * 1.2); c.stroke(); }
        c.globalCompositeOperation = 'source-over';
        c.lineWidth = 5; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.stroke();
        break;
      }
      case 'flash': c.fillStyle = f.col; c.globalAlpha = k * 0.5; c.fillRect(-this.ox, -this.oy, this.fw, this.fh); break;
    }
    c.globalAlpha = 1;
  }
}
