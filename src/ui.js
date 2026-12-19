// ====== Interfaz, entrada, menús, progreso, guardado y bucle principal ======
import { W, H, VIEW_MAX, ENEMIES, ENEMY_ORDER, ENEMY_INFO, DTYPE_NAMES, TOWERS, TOWER_ORDER, TOWER_CAT, HEROES, HERO_ORDER, HERO_XP, heroStage, DIFFS, MAPS, MAP_LEVELS,
  KNOWLEDGE, KNOW_BRANCHES, KNOW_SIZE, knowReady, MODES, POWERS, POWER_ORDER, DIFF_COINS, PLAYER_XP,
  CLASSES, CLASS_ORDER, TOWER_CLASS, TOWER_UNLOCK, upgradeXp } from './data.js';
import { Game } from './game.js';
import { SPR } from './sprites.js';
import { Overlay } from './render.js';
import { ic } from './icons.js';
import { upgradeIcon } from './upicons.js';

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
// escribe texto sólo si cambia (evita recalcular estilos del DOM cada décima)
const setTxt = (e, v) => { if (e.textContent !== v) e.textContent = v; };
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const fmt = n => Math.floor(n).toLocaleString('es-ES');
const SHOP_KEYS = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'A', 'S', 'D', 'F', 'G', 'H', 'J'];
const CLS_IC = { basic: 'sword', tactic: 'target', mystic: 'mystic', support: 'support' };
const PATH_COL = ['#2f8fe0', '#e8762a', '#8a5ad6'];
const POW_IC = { spikes: 'spikes', boost: 'fist', freeze: 'snow', cash: 'coin', lives: 'potion', storm: 'meteor' };
const DT_IC = { sharp: 'sword', explosive: 'boom', cold: 'snow', magic: 'psy', energy: 'bolt', normal: 'star' };
const TARGETS = [['first', 'Primero'], ['last', 'Último'], ['close', 'Cercano'], ['strong', 'Fuerte']];
const CAT_COL = { Ataque: '#e3350d', Control: '#3fa9e0', 'Precisión': '#2f6fd8', 'Psíquico': '#d65ab8', Planta: '#3fae4a', 'Eléctrico': '#f2b51c', 'Élite': '#7a52d6', Apoyo: '#8a6a3a', 'Acuático': '#1f8fe0' };
const THEME_UI = { grass: '#5cbf4a', garden: '#ff8ec4', forest: '#2e8b3a', lake: '#3aa7e8', beach: '#f2c14e', snow: '#9fd3f5', swamp: '#6b8a3a', cave: '#7e57c2', volcano: '#ff6a2a', ghost: '#9a7ad6', city: '#78909c', rock: '#a1887f', desert: '#ffa040' };
const DIFF_KEYS = Object.keys(DIFFS);
const medalKey = (d, m) => d + ':' + m;

// ---------- guardado persistente ----------
const Save = {
  key: 'poketower.v1', gameKey: 'poketower.save',
  data: { medals: {}, best: {}, mute: false, seenHelp: false, xp: 0, level: 1, coins: 0, heroes: { pikachu: true }, hero: 'pikachu', know: [], powers: {},
    txp: {}, ups: {}, seenTowers: [],
    settings: { quality: 'auto', dmgNums: true, shake: true, autoStart: false, leftShop: false, touchOffset: true } },
  load() {
    try { Object.assign(this.data, JSON.parse(localStorage.getItem(this.key)) || {}); } catch (e) { console.warn('Progreso corrupto, se reinicia', e); }
    const d = this.data;
    // medallas antiguas (v2): { mapa: { diff: true } } -> 'diff:standard'
    for (const m in d.medals) for (const k in d.medals[m]) if (!k.includes(':')) { d.medals[m][medalKey(k, 'standard')] = true; delete d.medals[m][k]; }
    if (!HEROES[d.hero] || !d.heroes[d.hero]) d.hero = 'pikachu';
    d.know = d.know.filter(id => KNOWLEDGE.some(k => k.id === id));
    d.settings = Object.assign({ quality: 'auto', dmgNums: true, shake: true, autoStart: false, leftShop: false, touchOffset: true }, d.settings);
    // v5: la calidad pasa a automática una vez (antes 'alta' por defecto, demasiado pesada en móvil)
    if (!d.settings.qv) { d.settings.quality = 'auto'; d.settings.qv = 1; }
    if (!d.seenTowers.length) d.seenTowers = TOWER_ORDER.filter(k => this.towerOpen(k));
  },
  // desbloqueos: Pokémon por nivel de entrenador, mejoras por XP de cada Pokémon
  towerOpen(key) { return this.data.level >= TOWER_UNLOCK[key]; },
  upTiers(key) { return this.data.ups[key] || [1, 1, 1]; },
  unlockObj() {
    const ups = {};
    for (const k of TOWER_ORDER) ups[k] = this.upTiers(k);
    return { towers: TOWER_ORDER.filter(k => this.towerOpen(k)), ups };
  },
  buyUpgrade(key, p) {
    const u = this.upTiers(key).slice(), tier = u[p] + 1;
    if (tier > 5) return false;
    const cost = upgradeXp(key, tier - 1);
    if ((this.data.txp[key] || 0) < cost) return false;
    this.data.txp[key] -= cost; u[p] = tier; this.data.ups[key] = u; this.store();
    return true;
  },
  store() { localStorage.setItem(this.key, JSON.stringify(this.data)); },
  medal(map, diff, mode) { (this.data.medals[map] = this.data.medals[map] || {})[medalKey(diff, mode)] = true; this.store(); },
  getGame() {
    try { const s = JSON.parse(localStorage.getItem(this.gameKey)); return s && MAPS.some(m => m.id === s.map) && DIFFS[s.diff] ? s : null; }
    catch (e) { console.warn('Partida guardada corrupta, se descarta', e); localStorage.removeItem(this.gameKey); return null; }
  },
  putGame(snap) { localStorage.setItem(this.gameKey, JSON.stringify(snap)); },
  clearGame() { localStorage.removeItem(this.gameKey); },
  kPoints() { return this.data.level - this.data.know.reduce((s, id) => s + KNOWLEDGE.find(k => k.id === id).t, 0); },
  addXp(xp) {
    const d = this.data; let ups = 0;
    d.xp += xp;
    while (d.xp >= PLAYER_XP(d.level)) { d.xp -= PLAYER_XP(d.level); d.level++; ups++; }
    this.store();
    return ups;
  },
};

// ---------- sonido sintetizado ----------
const Sfx = {
  ctx: null, last: {},
  init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; } } },
  play(name) {
    if (Save.data.mute || !this.ctx) return;
    const now = this.ctx.currentTime;
    const gap = { pop: 0.045, boom: 0.08 }[name] || 0;
    if (gap && this.last[name] && now - this.last[name] < gap) return;
    this.last[name] = now;
    const P = {
      pop: [520 + Math.random() * 200, 0.05, 'square', 0.03, 260], boom: [90, 0.2, 'sawtooth', 0.06, 40],
      place: [440, 0.12, 'triangle', 0.12, 660], upgrade: [523, 0.25, 'triangle', 0.12, 1046], sell: [660, 0.15, 'triangle', 0.1, 330],
      leak: [200, 0.25, 'sawtooth', 0.08, 90], round: [392, 0.2, 'triangle', 0.1, 784], win: [523, 0.6, 'triangle', 0.14, 1568],
      lose: [300, 0.7, 'sawtooth', 0.1, 60], ability: [880, 0.35, 'square', 0.07, 220], deny: [150, 0.1, 'square', 0.06, 120], click: [700, 0.05, 'triangle', 0.06, 900],
      buy: [660, 0.2, 'triangle', 0.1, 1320], power: [220, 0.5, 'sawtooth', 0.08, 880],
    }[name];
    if (!P) return;
    const [f, d, type, vol, f2] = P;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, now); o.frequency.exponentialRampToValueAtTime(f2, now + d);
    g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.0001, now + d);
    o.connect(g).connect(this.ctx.destination); o.start(now); o.stop(now + d);
  },
};

export const UI = {
  game: null, world: null, over: null, selected: null, placing: null, placeCost: 0, mouse: null,
  paused: false, mapIdx: 0, diffKey: 'medium', modeKey: 'standard', panelSig: '', abilSig: null, lastT: 0, acc: 0, level: 'Principiante',
  three: null, ready: null, heroView: null,

  init() {
    Save.load();
    $$('[data-ic]').forEach(e => { e.innerHTML = ic(e.dataset.ic); });
    this.over = new Overlay($('#fx'), { project: (x, y, h = 0) => ({ x, y: y - h * 0.35, s: 1 }) });
    this.applySettings();
    this.fit(); addEventListener('resize', () => this.fit());
    addEventListener('orientationchange', () => this.fit()); // media vuelta: la muesca cambia de lado sin cambiar el tamaño
    if (window.visualViewport) visualViewport.addEventListener('resize', () => this.fit());
    // al girar, iOS actualiza las zonas seguras después del evento resize: una sonda avisa cuando cambian
    const probe = document.body.appendChild(el('div', 'sa-probe'));
    if (window.ResizeObserver) new ResizeObserver(() => this.fit()).observe(probe, { box: 'border-box' });
    this.bindMenu();
    this.bindInput();
    this.bindBack();
    this.showMenu();
    $('#loading').classList.add('gone');
    setTimeout(() => $('#loading').remove(), 500);
    // Three.js y la escena se cargan en segundo plano: el menú ya es usable
    this.ready = import('./scene3d.js').then(mod => {
      this.three = mod;
      this.world = new mod.World3D($('#world'));
      this.over.world = this.world;
      this.applySettings();
      this.fit();
      this.menuBg();
      if (!$('#maps-screen').classList.contains('hidden')) this.loadThumbs();
      return mod;
    });
    requestAnimationFrame(t => this.frame(t));
  },
  fit() {
    const cs = getComputedStyle(document.documentElement);
    const inset = k => parseFloat(cs.getPropertyValue(k)) || 0;
    // el escenario cubre TODA la pantalla (también bajo el notch y la barra de inicio);
    // las zonas seguras sólo apartan los controles (variables --il/--ir/--it/--ib en unidades del escenario)
    const aw = innerWidth, ah = innerHeight;
    // móvil: interfaz compacta con altura lógica fija (letra legible) y mapa escalado aparte
    this.touch = matchMedia('(pointer: coarse)').matches;
    const compact = this.touch && Math.min(aw, ah) < 600;
    let l = inset('--sal'), r = inset('--sar'), t = inset('--sat'), b = inset('--sab');
    if (compact && aw > ah) {
      // con la muesca a un lado no hay nada arriba (y al girar llega un valor viejo del modo vertical)
      if (l || r) t = 0;
      // iOS reserva lo mismo a ambos lados: el lado sin muesca sólo necesita librar las esquinas redondeadas
      if (l && l === r) { if (window.orientation === 90) r = Math.min(r, 16); else if (window.orientation === -90 || window.orientation === 270) l = Math.min(l, 16); }
      b = Math.min(b, 14);
    }
    const LH = Math.min(540, Math.max(500, ah / 0.66)), SHOP = compact ? 208 : 272;
    // pantallas altas (tablet en vertical, ventana estrecha): la tienda y el panel van debajo del mapa
    const SHOP_H = 340, sL = Math.min((aw - l - r) / (W + SHOP), (ah - t - b) / H), sT = Math.min((aw - l - r) / W, (ah - t - b) / (H + SHOP_H));
    const tall = !compact && sT > sL;
    const s = compact ? ah / LH : Math.max(sL, sT);
    const shopH = tall ? SHOP_H + Math.min(110, Math.max(0, (ah - t - b) / s - H - SHOP_H) * 0.35) + b / s : 0;
    const ls = !!Save.data.settings.leftShop;
    // la tienda se ensancha para cubrir la zona segura de su lado sin perder espacio útil
    const shopIn = (ls ? l : r) / s, shopW = tall ? 0 : SHOP + shopIn;
    let fw, fh;
    if (compact) { fw = aw / s - shopW; fh = LH; } else { fw = Math.min(aw / s - shopW, W + VIEW_MAX * 2); fh = Math.min(ah / s - shopH, H + VIEW_MAX * 2); }
    const st = $('#stage');
    st.classList.toggle('tall', tall); st.classList.toggle('compact', compact); document.body.classList.toggle('compact', compact);
    st.style.width = fw + shopW + 'px'; st.style.height = fh + shopH + 'px'; st.style.setProperty('--shw', shopW + 'px'); st.style.setProperty('--shh', shopH + 'px');
    st.style.transform = `scale(${s})`; st.style.setProperty('--ui-s', s);
    const left = Math.max(0, (aw - (fw + shopW) * s) / 2), top = Math.max(0, (ah - (fh + shopH) * s) / 2);
    st.style.left = left + 'px'; st.style.top = top + 'px';
    const il = Math.max(0, l - left) / s, ir = Math.max(0, r - left) / s, it = Math.max(0, t - top) / s, ib = Math.max(0, b - top) / s;
    const vars = { '--il': il, '--ir': ir, '--it': it, '--ib': ib, '--fl': ls ? 0 : il, '--fr': ls ? ir : 0, '--shl': ls ? il : 0, '--shr': ls ? 0 : ir, '--pb': ib };
    if (tall) Object.assign(vars, { '--fl': il, '--fr': ir, '--shl': il, '--shr': ir });
    // la muesca va centrada: los controles de las esquinas sólo se apartan de la curva de la pantalla
    const near = (v, max) => Math.min(v, max / s), curved = compact && (l || r);
    Object.assign(vars, { '--cl': compact ? near(vars['--fl'], 20) : vars['--fl'], '--cr': compact ? near(vars['--fr'], 20) : vars['--fr'], '--ct': curved ? 5 / s : it, '--cb': compact ? near(ib, 6) : ib });
    for (const [k, v] of Object.entries(vars)) st.style.setProperty(k, v + 'px');
    $('#field').style.width = fw + 'px'; $('#field').style.height = fh + 'px';
    // z: px lógicos por unidad de juego. En compacto el campo 1000x640 entero cabe fuera del notch
    const fl = ls ? 0 : il, fr = ls ? ir : 0;
    const z = compact ? Math.min((fw - fl - fr) / W, fh / H) : 1;
    const gw = fw / z, gh = fh / z;
    const ox = compact ? (fl + (fw - fl - fr - W * z) / 2) / z : (gw - W) / 2, oy = (gh - H) / 2;
    this.view = { fw, fh, z, gw, gh, ox, oy };
    // móvil en vertical: aviso de girar y pausa
    if (this.game && !this.game.over && !this.paused && compact && ah > aw) this.setPause(true);
    this.scale = s; this.compact = compact;
    const q = this.quality();
    const dpr = s * (devicePixelRatio || 1);
    // estilo píxel: el mapa 3D se dibuja a ~2 unidades de juego por píxel (como los sprites) y se amplía sin suavizar
    const pr = (q === 'low' ? 0.42 : 0.5) / z;
    if (this.world) { this.world.setView(gw, gh, fw, fh); this.world.camShift(ox - (gw - W) / 2, oy - (gh - H) / 2); this.world.resize(pr); }
    this.over.px = q === 'low' ? 0.42 : 0.5; this.over.crisp = q !== 'low';
    this.over.resize(Math.min(q === 'high' ? 2 : q === 'mid' ? 1.5 : 1, dpr), gw, gh, z, ox, oy);
    this.repage();
  },
  // calidad efectiva: 'auto' empieza en media en móvil y baja sola si van pocos FPS
  quality() {
    const q = Save.data.settings.quality;
    if (q !== 'auto') return q;
    if (!this.autoQ) this.autoQ = matchMedia('(pointer: coarse)').matches ? 'mid' : 'high';
    return this.autoQ;
  },
  // medidor de FPS para la calidad automática
  perfTick(dt) {
    if (Save.data.settings.quality !== 'auto' || this.paused || !this.game || document.hidden) { this.pf = null; return; }
    const p = this.pf || (this.pf = { t: 0, n: 0 });
    p.t += dt; p.n++;
    if (p.t < 4) return;
    const fps = p.n / p.t; this.pf = null;
    if (fps < 42 && this.autoQ !== 'low') {
      this.autoQ = this.autoQ === 'high' ? 'mid' : 'low';
      this.applySettings();
      if (this.world && this.game) this.world.setMap(this.game.map, this.autoQ === 'low' ? 1.1 : 1.6);
    }
  },
  // ---------------- AJUSTES ----------------
  applySettings() {
    const st = Save.data.settings;
    const q = this.quality();
    this.over.opts = { fx: q === 'low' ? 'low' : 'high', dmgNums: st.dmgNums, shake: st.shake };
    if (this.world) { this.world.shadowSize = q === 'low' ? 0 : q === 'mid' ? 1024 : 2048; this.world.animStep = q === 'high' ? 1 / 30 : q === 'mid' ? 1 / 20 : 1 / 10; }
    $('#play').classList.toggle('left-shop', !!st.leftShop);
    if (this.view) this.fit();
  },
  showSettings() {
    const st = Save.data.settings;
    const sync = () => {
      $$('#settings .seg').forEach(g => g.querySelectorAll('button').forEach(b => b.classList.toggle('on', st[g.dataset.set] === b.dataset.v)));
      $$('#settings .tog').forEach(b => { const v = b.dataset.set === 'sound' ? !Save.data.mute : !!st[b.dataset.set]; b.classList.toggle('on', v); b.textContent = v ? 'SÍ' : 'NO'; });
    };
    $$('#settings .seg button').forEach(b => b.onclick = () => {
      const key = b.parentElement.dataset.set; st[key] = b.dataset.v; if (key === 'quality') this.autoQ = null;
      Save.store(); sync(); this.applySettings(); this.fit();
      if (this.game && this.world && key === 'quality') this.world.setMap(this.game.map, this.quality() === 'low' ? 1.1 : 1.6);
    });
    $$('#settings .tog').forEach(b => b.onclick = () => {
      const key = b.dataset.set;
      if (key === 'sound') { Save.data.mute = !Save.data.mute; this.syncMute(); } else st[key] = !st[key];
      if (key === 'autoStart' && this.game && !this.game.mode.apoc) $('#auto').checked = this.game.autoStart = st.autoStart;
      Save.store(); sync(); this.applySettings(); Sfx.play('click');
    });
    this.settingsBack = $('#pausem').classList.contains('open') ? '#pausem' : null;
    sync(); this.modal('#settings');
  },
  show(id) { $$('.screen').forEach(s => s.classList.toggle('hidden', s.id !== id)); Sfx.play('click'); },
  // ---------------- MENÚ ----------------
  bindMenu() {
    $('#btn-play').onclick = () => { Sfx.init(); this.showMaps(); };
    $('#btn-continue').onclick = () => { Sfx.init(); this.continueGame(); };
    $('#t-heroes').onclick = () => { Sfx.init(); this.showHeroes(); };
    $('#t-know').onclick = () => { Sfx.init(); this.showKnow(); };
    $('#t-powers').onclick = () => { Sfx.init(); this.showPowers(); };
    $('#t-dex').onclick = () => this.showDex();
    $('#t-help').onclick = () => { this.modal('#help'); this.pager($('#help .help'), 'help'); };
    $('#t-towers').onclick = () => { Sfx.init(); this.showTowers(); };
    $('#set-btn').onclick = () => this.showSettings();
    $('#pause-set').onclick = () => this.showSettings();
    $('[data-close-set]').onclick = () => { if (this.settingsBack) this.modal(this.settingsBack); else this.closeModals(); };
    $('#reset-all').onclick = () => {
      this.ask('Borrar progreso', 'Se borrará TODO: nivel, monedas, héroes, XP de Pokémon, medallas y partida guardada. No se puede deshacer.', 'Borrar', 'red')
        .then(ok => { if (ok) { localStorage.removeItem(Save.key); Save.clearGame(); location.reload(); } });
    };
    const fsOk = document.documentElement.requestFullscreen && !matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
    $('#fs-btn').classList.toggle('hidden', !fsOk);
    $('#fs-btn').onclick = () => this.toggleFullscreen();
    $$('[data-back]').forEach(b => b.onclick = () => this.showMenu());
    $('#know-reset').onclick = () => { if (Save.data.know.length) this.ask('Reiniciar Conocimiento', 'Recuperas todos los puntos para repartirlos de nuevo.', 'Reiniciar').then(ok => { if (ok) { Save.data.know = []; Save.store(); this.showKnow(); } }); };
    $$('.mute-btn').forEach(b => b.onclick = () => { Save.data.mute = !Save.data.mute; Save.store(); this.syncMute(); });
    $$('[data-close]').forEach(b => b.onclick = () => { this.closeModals(); if (this.game) this.paused = false; });
    $('#diff-go').onclick = () => this.launch();
    $('#diff-hero').onclick = () => { this.closeModals(); this.showHeroes(); };
    this.syncMute();
  },
  toggleFullscreen() {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    document.documentElement.requestFullscreen({ navigationUI: 'hide' })
      .then(() => screen.orientation && screen.orientation.lock ? screen.orientation.lock('landscape') : null)
      .catch(err => console.info('Pantalla completa u orientación no disponibles:', err.message));
  },
  syncMeta() {
    const d = Save.data;
    $('#plv').textContent = d.level;
    $('#pxp').style.width = Math.min(100, d.xp / PLAYER_XP(d.level) * 100) + '%';
    $('#pxp-t').textContent = `${fmt(d.xp)} / ${fmt(PLAYER_XP(d.level))} EXP`;
    $('#coins').textContent = fmt(d.coins);
    $$('.coins-v').forEach(e => e.textContent = fmt(d.coins));
    const pts = Save.kPoints();
    $('#know-badge').textContent = pts; $('#know-badge').classList.toggle('hidden', pts <= 0);
    $('#t-hero-img').src = SPR.portrait(HEROES[d.hero].evo[0]);
    $('#t-mon-img').src = SPR.portrait(TOWERS.pidgey.evo[0]);
    const fresh = TOWER_ORDER.filter(k => Save.towerOpen(k) && !d.seenTowers.includes(k)).length;
    $('#mon-badge').textContent = fresh || '!'; $('#mon-badge').classList.toggle('hidden', !fresh);
  },
  showMenu() {
    this.game = null; this.closeModals();
    this.show('menu');
    this.syncMeta();
    const sv = Save.getGame();
    $('#btn-continue').classList.toggle('hidden', !sv);
    if (sv) { const m = MAPS.find(x => x.id === sv.map); $('#continue-info').textContent = `${m.n} · ${DIFFS[sv.diff].n}${sv.mode && sv.mode !== 'standard' ? ' · ' + MODES[sv.mode].n : ''} · Ronda ${sv.round}`; }
  },
  // fondo del menú: mapas 3D reales que se van alternando
  menuBg() {
    if (this.bgTimer) return;
    let i = (Math.random() * MAPS.length) | 0, flip = false;
    const step = () => {
      if ($('#menu').classList.contains('hidden')) return;
      const url = this.three.mapThumb(MAPS[i % MAPS.length], 500, 320);
      const a = flip ? $('#bgA') : $('#bgB'), b = flip ? $('#bgB') : $('#bgA');
      a.style.backgroundImage = `url(${url})`; a.classList.add('in'); b.classList.remove('in');
      flip = !flip; i++;
    };
    step();
    this.bgTimer = setInterval(step, 7000);
  },
  showMaps() {
    this.show('maps-screen');
    const tabs = $('#map-tabs'); tabs.innerHTML = '';
    for (const lv of [...MAP_LEVELS, 'Todos']) {
      const b = el('button', 'tab' + (lv === this.level ? ' on' : ''), `<span class="ol-s">${lv}</span>`);
      b.onclick = () => { this.level = lv; this.showMaps(); };
      tabs.appendChild(b);
    }
    const grid = $('#maps'); grid.innerHTML = '';
    const list = MAPS.map((m, i) => [m, i]).filter(([m]) => m.lvl === this.level || this.level === 'Todos');
    for (const [m, i] of list) {
      const med = Save.data.medals[m.id] || {};
      const nModes = Object.keys(med).filter(k => !k.endsWith(':standard')).length;
      const water = m.obst.some(o => o[0] === 'water' || o[0] === 'pond');
      const best = Save.data.best[m.id];
      const card = el('button', 'map-card', `<div class="thumb" data-map="${m.id}"></div>
        <div class="map-meta"><span class="lvl" style="--c:${THEME_UI[m.theme]}">${m.lvl}</span>${m.paths.length > 1 ? `<span class="pill">${m.paths.length} caminos</span>` : ''}${water ? `<span class="pill water">${ic('water')} Agua</span>` : ''}</div>
        <div class="map-foot"><div class="map-name ol">${m.n}</div>
        <div class="medals">${DIFF_KEYS.map(d => `<i class="medal ${med[medalKey(d, 'standard')] ? 'on' : ''}" style="--c:${DIFFS[d].col}" title="${DIFFS[d].n}"></i>`).join('')}${nModes ? `<em class="ol-s">+${nModes}</em>` : ''}</div>
        ${best ? `<small class="best">Récord: ronda ${best}</small>` : ''}</div>`);
      card.style.setProperty('--c', THEME_UI[m.theme]);
      card.onclick = () => this.pickDiff(i);
      grid.appendChild(card);
    }
    if (!list.length) grid.innerHTML = '<p class="ol-s empty">Sin mapas</p>';
    grid.classList.toggle('big', list.length <= 4);
    this.pager(grid, 'maps' + this.level);
    if (this.three) this.loadThumbs();
  },
  // miniaturas 3D generadas de una en una para no bloquear
  loadThumbs() {
    const pend = [...$$('#maps .thumb:not(.in)')];
    const next = () => {
      const t = pend.shift(); if (!t || !t.isConnected) return;
      t.style.backgroundImage = `url(${this.three.mapThumb(MAPS.find(m => m.id === t.dataset.map))})`; t.classList.add('in');
      setTimeout(next, 16);
    };
    setTimeout(next, 30);
  },
  syncMute() { $$('.mute-btn').forEach(b => b.innerHTML = ic(Save.data.mute ? 'mute' : 'sound')); },
  pickDiff(i) {
    this.mapIdx = i;
    if (!MODES[this.modeKey].diffs.includes(this.diffKey)) this.modeKey = 'standard';
    $('#diff-title').textContent = MAPS[i].n;
    this.renderDiff();
    this.modal('#diff');
  },
  renderDiff() {
    const map = MAPS[this.mapIdx], med = Save.data.medals[map.id] || {};
    const DIC = { easy: 'sprout', medium: 'shield', hard: 'flame', expert: 'crown' };
    const tabs = $('#diff-tabs'); tabs.innerHTML = '';
    for (const [k, d] of Object.entries(DIFFS)) {
      const modes = Object.keys(MODES).filter(m => MODES[m].diffs.includes(k));
      const got = modes.filter(m => med[medalKey(k, m)]).length;
      const b = el('button', 'dtab' + (k === this.diffKey ? ' on' : ''),
        `<span class="dico">${ic(DIC[k])}</span><b class="ol-s">${d.n}</b><small>${d.rounds} rondas</small>
        <span class="dmeds">${modes.map(m => `<i class="${med[medalKey(k, m)] ? 'on' : ''}"></i>`).join('')}</span>${got === modes.length ? `<em class="dall">${ic('medal')}</em>` : ''}`);
      b.style.setProperty('--c', d.col);
      b.onclick = () => { this.diffKey = k; if (!MODES[this.modeKey].diffs.includes(k)) this.modeKey = 'standard'; Sfx.play('click'); this.renderDiff(); };
      tabs.appendChild(b);
    }
    const MIC = { standard: 'ball', primary: 'sword', deflation: 'deflate', reverse: 'reverse', apoc: 'meteor', double: 'boss', half: 'halfcoin', impop: 'heart', chimps: 'trophy' };
    const list = $('#mode-list'); list.innerHTML = '';
    const D = DIFFS[this.diffKey];
    for (const [k, m] of Object.entries(MODES)) {
      if (!m.diffs.includes(this.diffKey)) continue;
      const lives = m.lives || D.lives, rounds = m.rounds || D.rounds;
      const won = med[medalKey(this.diffKey, k)];
      const b = el('button', 'mode' + (k === this.modeKey ? ' on' : '') + (won ? ' won' : ''),
        `<span class="mico">${ic(MIC[k] || 'star')}</span>${won ? `<em class="mwon">${ic('medal')}</em>` : ''}<b class="ol-s">${m.n}</b>
        <small><span>${ic('heart')}${lives}</span><span>${ic('ball')}${m.startRound ? (m.startRound + 1) + '-' + rounds : rounds}</span></small>`);
      b.style.setProperty('--c', D.col);
      b.onclick = () => { this.modeKey = k; Sfx.play('click'); this.renderDiff(); };
      list.appendChild(b);
    }
    const M = MODES[this.modeKey];
    $('#mode-desc').innerHTML = `<span class="mico sm">${ic(MIC[this.modeKey] || 'star')}</span><div><b>${M.n}</b><p>${M.d}</p></div>`;
    const Hd = HEROES[Save.data.hero];
    $('#diff-hero').innerHTML = `<img src="${SPR.portrait(Hd.evo[0])}" alt=""><span><small>Héroe</small><b class="ol-s">${Hd.name}</b></span><em>Cambiar</em>`;
    $('#diff-hero').style.setProperty('--c', Hd.col);
  },
  async launch() {
    if (Save.getGame() && !(await this.ask('Partida nueva', 'Empezar una partida nueva borrará la partida guardada.', 'Empezar'))) return;
    this.closeModals(); this.start(this.mapIdx, this.diffKey, this.modeKey);
  },
  // diálogo propio del juego (sustituye a confirm() del navegador); se abre encima de cualquier menú
  ask(title, text, okLabel = 'Aceptar', col = 'green') {
    const m = $('#ask');
    $('#ask-title').textContent = title; $('#ask-text').textContent = text;
    const ok = $('#ask-ok'); ok.className = 'chunky ' + col; ok.querySelector('span').textContent = okLabel;
    m.classList.add('open'); Sfx.play('click');
    return new Promise(res => {
      const done = v => { m.classList.remove('open'); ok.onclick = $('#ask-no').onclick = m.onclick = null; res(v); };
      ok.onclick = () => done(true); $('#ask-no').onclick = () => done(false);
      m.onclick = ev => { if (ev.target === m) done(false); };
    });
  },
  // ---------------- HÉROES ----------------
  showHeroes() {
    this.show('heroes-screen'); this.syncMeta();
    if (!this.heroView || !HEROES[this.heroView]) this.heroView = Save.data.hero;
    const list = $('#hero-list'); list.innerHTML = '';
    for (const id of HERO_ORDER) {
      const Hd = HEROES[id], own = Save.data.heroes[id];
      const b = el('button', 'hcard' + (id === this.heroView ? ' on' : '') + (own ? '' : ' locked') + (id === Save.data.hero ? ' sel' : ''),
        `<img src="${SPR.portrait(Hd.evo[0])}" alt=""><span><b class="ol-s">${Hd.name}</b><small>${Hd.role}</small></span>${own ? (id === Save.data.hero ? `<em>${ic('check')}</em>` : '') : `<em class="price"><i class="pcoin"></i>${fmt(Hd.unlock)}</em>`}`);
      b.style.setProperty('--c', Hd.col);
      b.onclick = () => { this.heroView = id; this.showHeroes(); };
      list.appendChild(b);
      SPR.preload(Hd.evo);
    }
    this.pager(list, 'heroes');
    const Hd = HEROES[this.heroView], own = Save.data.heroes[this.heroView];
    const act = own ? (this.heroView === Save.data.hero ? '<button class="chunky grey" disabled><span class="ol">SELECCIONADO</span></button>' : '<button class="chunky green" id="h-sel"><span class="ol">SELECCIONAR</span></button>')
      : `<button class="chunky ${Save.data.coins >= Hd.unlock ? 'blue' : 'grey'}" id="h-buy"><span class="ol">DESBLOQUEAR</span><small><i class="pcoin"></i> ${fmt(Hd.unlock)}</small></button>`;
    const forms = [...new Set(Hd.evo)];
    $('#hero-detail').innerHTML = `<div class="hd-top" style="--c:${Hd.col}">
        <canvas id="hero-cv" width="260" height="230"></canvas>
        <div class="hd-info"><h3 class="ol">${Hd.name}</h3><span class="role">${Hd.role}</span><p>${Hd.desc}</p>
          <div class="hd-evo">${forms.map((d, i) => `<div><img src="${SPR.portrait(d)}" alt=""><small>${Hd.names[i]}${i ? ` · Nv ${Hd.evoAt[i - 1]}` : ''}</small></div>`).join('<span>›</span>')}</div>
          <div class="hd-stats"><span><small>Precio</small>₽${fmt(Hd.cost)}</span><span><small>Alcance</small>${Hd.base.range}</span><span><small>Daño</small>${DTYPE_NAMES[Hd.base.dtype] || '—'}</span></div>
          ${act}</div></div>
      <div class="hd-levels scroll">${Hd.lv.slice(1).map((l, i) => `<div class="hl ${l[1].ability ? 'ab' : ''}"><b>${i + 1}</b><span>${l[0]}</span></div>`).join('')}</div>`;
    const sel = $('#h-sel'); if (sel) sel.onclick = () => { Save.data.hero = this.heroView; Save.store(); Sfx.play('buy'); this.showHeroes(); };
    const buy = $('#h-buy'); if (buy) buy.onclick = () => {
      if (Save.data.coins < Hd.unlock) { Sfx.play('deny'); return; }
      Save.data.coins -= Hd.unlock; Save.data.heroes[this.heroView] = true; Save.data.hero = this.heroView; Save.store(); Sfx.play('buy'); this.showHeroes();
    };
    this.pager($('.hd-levels'), 'hlv');
  },
  drawHeroPreview(T) {
    const cv = $('#hero-cv'); if (!cv || $('#heroes-screen').classList.contains('hidden')) return;
    const c = cv.getContext('2d'), Hd = HEROES[this.heroView];
    c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false;
    const forms = [...new Set(Hd.evo)];
    const idx = Math.floor(T / 3) % forms.length;
    c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(130, 196, 64, 14, 0, 0, 7); c.fill();
    SPR.draw(c, forms[idx], (T % 3) > 2 ? 'atk' : 'idle', 130, 196, Math.PI / 2, T, 4);
  },
  // menú: el héroe elegido y cuatro Pokémon del equipo sobre una tarima de píxel
  drawParty(T) {
    const step = Math.floor(T * 12);
    if (step === this.partyStep || $('#menu').classList.contains('hidden')) return;
    this.partyStep = step;
    const cv = $('#party'), c = cv.getContext('2d');
    c.clearRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false;
    const disc = (cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = -ry; y < ry; y += 2) { const w = Math.round(rx * Math.sqrt(1 - ((y + 1) / ry) ** 2) / 2) * 2; c.fillRect(cx - w, cy + y, w * 2, 2); } };
    disc(140, 160, 134, 36, '#1a1206'); disc(140, 158, 132, 34, '#6b4a2a'); disc(140, 150, 134, 36, '#1a1206'); disc(140, 150, 132, 34, '#4fa03a'); disc(140, 148, 128, 30, '#7ccb52'); disc(140, 146, 92, 20, '#93dc66');
    const hero = HEROES[Save.data.hero].evo, team = TOWER_ORDER.filter(k => Save.towerOpen(k)).slice(-4);
    const pos = [[58, 136], [222, 136], [96, 126], [184, 126]];
    const draw = (dex, x, y, k, o) => { disc(x, y - 1, 11 * k, 4 * k, 'rgba(20,40,10,.35)'); SPR.draw(c, dex, 'idle', x, y, Math.PI / 2, T + o, k); };
    for (const i of [2, 3, 0, 1]) if (team[i]) draw(TOWERS[team[i]].evo[0], ...pos[i], 2, i * 0.7);
    draw(hero[0], 140, 158, 3, 0);
  },
  // ---------------- CONOCIMIENTO: mapa de nodos ----------------
  showKnow(keepScroll) {
    this.show('know-screen'); this.syncMeta();
    const owned = Save.data.know, pts = Save.kPoints();
    $('#kpts').textContent = pts;
    const tree = $('#know-tree'), cv = $('#know-lines');
    tree.style.width = KNOW_SIZE.w + 'px'; tree.style.height = KNOW_SIZE.h + 'px';
    tree.querySelectorAll('.knode').forEach(n => n.remove());
    const byId = Object.fromEntries(KNOWLEDGE.map(k => [k.id, k]));
    const col = k => KNOW_BRANCHES.find(b => b.id === k.b).col;
    // enlaces
    const PX = 3, cx = cv.getContext('2d');
    cv.width = Math.round(KNOW_SIZE.w / PX); cv.height = Math.round(KNOW_SIZE.h / PX);
    for (const k of KNOWLEDGE) for (const r of k.req) {
      const a = byId[r], lit = owned.includes(r), on = lit && owned.includes(k.id), th = k.reqAll ? 3 : 2;
      const dx = (k.x - a.x) / PX, dy = (k.y - a.y) / PX, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
      for (let i = 0; i <= n; i++) {
        cx.fillStyle = on || (lit && i % 6 < 3) ? col(k) : '#43558c';
        cx.fillRect(Math.round(a.x / PX + dx * i / n - th / 2), Math.round(a.y / PX + dy * i / n - th / 2), th, th);
      }
    }
    for (const k of KNOWLEDGE) {
      const own = owned.includes(k.id), ready = knowReady(k, owned), can = !own && ready && pts >= k.t;
      const n = el('button', 'knode' + (own ? ' own' : can ? ' can' : ready ? ' ready' : ' lock') + (this.knowSel === k.id ? ' sel' : '') + (k.b === 'root' ? ' root' : ''),
        `<i class="kdot">${own ? '✔' : k.reqAll ? '⛓' : '★'.repeat(Math.min(k.t, 3))}</i><b>${k.n}</b><em>${own ? '' : k.t + ' pt' + (k.t > 1 ? 's' : '')}</em>`);
      n.style.left = k.x + 'px'; n.style.top = k.y + 'px'; n.style.setProperty('--c', col(k));
      n.onclick = ev => { ev.stopPropagation(); this.knowSel = k.id; Sfx.play('click'); this.showKnow(true); };
      tree.appendChild(n);
    }
    // ficha del nodo seleccionado
    const info = $('#know-info'), k = byId[this.knowSel];
    info.classList.toggle('hidden', !k);
    if (k) {
      const own = owned.includes(k.id), ready = knowReady(k, owned), can = !own && ready && pts >= k.t;
      const why = own ? 'Ya lo tienes' : !ready ? `Necesitas ${k.reqAll ? 'todos estos' : 'uno de estos'}: ${k.req.map(r => byId[r].n).join(k.reqAll ? ' y ' : ' o ')}` : pts < k.t ? `Te faltan ${k.t - pts} punto${k.t - pts > 1 ? 's' : ''}` : '';
      info.style.setProperty('--c', col(k));
      info.innerHTML = `<button class="x" id="ki-x">✕</button><small class="kb">${KNOW_BRANCHES.find(b => b.id === k.b).n}</small><h4 class="ol">${k.n}</h4><p>${k.d}</p>${why ? `<small class="kwhy">${why}</small>` : ''}
        <button class="chunky ${can ? 'green' : 'grey'} small" id="ki-buy" ${can ? '' : 'disabled'}><span class="ol-s">${own ? 'Desbloqueado' : 'Desbloquear · ' + k.t + ' pt' + (k.t > 1 ? 's' : '')}</span></button>`;
      $('#ki-x').onclick = () => { this.knowSel = null; this.showKnow(true); };
      $('#ki-buy').onclick = () => { if (!can) return; Save.data.know.push(k.id); Save.store(); Sfx.play('buy'); this.showKnow(true); };
    }
    const map = $('#know-map');
    if (!keepScroll) { map.scrollLeft = byId.r0.x - map.clientWidth / 2; map.scrollTop = byId.r0.y - map.clientHeight / 2; }
    // arrastrar para desplazarse (ratón); en táctil el desplazamiento es nativo
    if (!map.dataset.pan) {
      map.dataset.pan = 1;
      let p = null;
      map.addEventListener('pointerdown', ev => { if (!ev.target.closest('.knode')) p = { x: ev.clientX, y: ev.clientY, l: map.scrollLeft, t: map.scrollTop }; });
      addEventListener('pointermove', ev => { if (p) { map.scrollLeft = p.l - (ev.clientX - p.x) / this.scale; map.scrollTop = p.t - (ev.clientY - p.y) / this.scale; } });
      addEventListener('pointerup', () => { p = null; });
    }
  },
  // ---------------- MIS POKÉMON: desbloqueos y XP ----------------
  showTowers() {
    this.show('towers-screen'); this.syncMeta();
    const d = Save.data;
    d.seenTowers = [...new Set([...d.seenTowers, ...TOWER_ORDER.filter(k => Save.towerOpen(k))])]; Save.store();
    this.towerClass = this.towerClass || 'all';
    if (!this.towerView) this.towerView = 'pidgey';
    this.pathTab = this.pathTab || 0;
    const tabs = $('#class-tabs'); tabs.innerHTML = '';
    for (const cl of ['all', ...CLASS_ORDER]) {
      const C = CLASSES[cl];
      const b = el('button', 'tab' + (cl === this.towerClass ? ' on' : ''), `<span class="ol-s">${C ? ic(CLS_IC[cl]) + ' ' + C.n : ic('ball') + ' Todos'}</span>`);
      b.onclick = () => { this.towerClass = cl; this.showTowers(); };
      tabs.appendChild(b);
    }
    const grid = $('#tower-grid'); grid.innerHTML = '';
    for (const cl of CLASS_ORDER) {
      if (this.towerClass !== 'all' && this.towerClass !== cl) continue;
      const C = CLASSES[cl];
      const h = el('div', 'tg-head', `<b class="ol-s">${ic(CLS_IC[cl])} ${C.n}</b><small>${C.d}</small>`); h.style.setProperty('--c', C.col);
      grid.appendChild(h);
      for (const k of TOWER_ORDER.filter(x => TOWER_CLASS[x] === cl)) {
        const T = TOWERS[k], open = Save.towerOpen(k), u = Save.upTiers(k);
        const got = u.reduce((a, b) => a + b, 0);
        const c = el('button', 'tcard' + (open ? '' : ' locked') + (k === this.towerView ? ' on' : ''),
          `<img src="${SPR.portrait(T.evo[0])}" alt=""><b class="ol-s">${T.name}</b>${open ? `<small>${fmt(d.txp[k] || 0)} XP</small><i class="tprog"><i style="width:${got / 15 * 100}%"></i></i>` : `<small>${ic('lock')} Nivel ${TOWER_UNLOCK[k]}</small>`}`);
        c.style.setProperty('--c', C.col);
        c.onclick = () => { this.towerView = k; Sfx.play('click'); this.showTowers(); };
        grid.appendChild(c);
      }
    }
    this.pager(grid, 'tg' + this.towerClass);
    const k = this.towerView, T = TOWERS[k], C = CLASSES[TOWER_CLASS[k]], open = Save.towerOpen(k), u = Save.upTiers(k), xp = d.txp[k] || 0;
    let html = `<div class="td-top" style="--c:${C.col}"><img src="${SPR.portrait(T.evo[T.evo.length - 1])}" alt="">
      <div><h3 class="ol">${T.name}</h3><span class="role">${ic(CLS_IC[TOWER_CLASS[k]])} ${C.n}</span><p>${T.desc}</p></div>
      <div class="td-xp"><small>XP de ${T.name}</small><b class="ol">${fmt(xp)}</b></div></div>`;
    if (!open) html += `<p class="td-lock">${ic('lock')} Se desbloquea en el <b>nivel ${TOWER_UNLOCK[k]}</b> (tienes ${d.level})</p>`;
    html += this.pathView(k, this.pathTab, i => {
      const own = i < u[this.pathTab], next = i === u[this.pathTab], cost = upgradeXp(k, i), can = open && next && xp >= cost;
      return { cls: own ? 'own' : next && open ? 'next' + (can ? ' can' : '') : 'lock', tag: own ? ic('check') : `${can ? ic('unlock') : ic('lock')} ${fmt(cost)} XP`, buy: next && open };
    }, u);
    $('#tower-detail').innerHTML = html;
    this.bindTabs($('#tower-detail'), () => this.showTowers());
    $$('#tower-detail .pl-r.next').forEach(b => b.onclick = () => {
      if (!Save.buyUpgrade(k, this.pathTab)) { Sfx.play('deny'); this.toastMenu('Te falta XP de ' + T.name); return; }
      Sfx.play('buy'); this.showTowers();
    });
  },
  toastMenu(text) { const x = $('#tower-detail .td-xp'); x.title = text; x.classList.remove('nope'); void x.offsetWidth; x.classList.add('nope'); },
  // ---------------- PODERES ----------------
  showPowers() {
    this.show('powers-screen'); this.syncMeta();
    const box = $('#power-list'); box.innerHTML = '';
    for (const id of POWER_ORDER) {
      const P = POWERS[id], n = Save.data.powers[id] || 0;
      const c = el('div', 'pcard', `<div class="picon">${ic(POW_IC[id])}</div><b class="ol-s">${P.n}</b><p>${P.d}</p><span class="have">Tienes: <b>${n}</b></span><button class="chunky ${Save.data.coins >= P.price ? 'green' : 'grey'} small"><span class="ol-s">Comprar</span><small><i class="pcoin"></i> ${P.price}</small></button>`);
      c.querySelector('button').onclick = () => {
        if (Save.data.coins < P.price) { Sfx.play('deny'); return; }
        Save.data.coins -= P.price; Save.data.powers[id] = n + 1; Save.store(); Sfx.play('buy'); this.showPowers();
      };
      box.appendChild(c);
    }
    this.pager(box, 'powers');
  },
  showDex() {
    const box = $('#dex-list'); box.innerHTML = '';
    for (const k of ENEMY_ORDER) {
      const E = ENEMIES[k];
      const imm = (E.imm || []).map(t => DTYPE_NAMES[t]).join(', ');
      box.appendChild(el('div', 'dex-row', `<img src="${SPR.portrait(E.dex)}" alt=""><div><b>${E.n}</b> <span class="team">${E.team}</span><p>${ENEMY_INFO[k]}</p>${imm ? `<small>Inmune: ${imm}</small>` : ''}</div>`));
    }
    this.modal('#dex'); this.pager(box, 'dex');
  },
  modal(sel) { this.closeModals(); $(sel).classList.add('open'); this.repage(); },
  // paginador: sólo se muestra lo que cabe en la caja y se pasa de página con ◀ ▶ o deslizando (nunca scroll)
  pager(box, key) {
    this.pagers = this.pagers || {}; this.pg = this.pg || {};
    this.pagers[key] = box; box._key = key; // una misma caja puede paginar listas distintas (mapas por nivel)
    let bar = box.nextElementSibling;
    if (!bar || !bar.classList.contains('pager')) {
      bar = el('div', 'pager', `<button class="pg-b" data-d="-1">${ic('prev')}</button><span class="ol-s"></span><button class="pg-b" data-d="1">${ic('next')}</button>`);
      box.after(bar);
      const go = d => { const key = box._key, n = (box._pages || []).length; if (n < 2) return; this.pg[key] = Math.max(0, Math.min(n - 1, (this.pg[key] || 0) + d)); this.showPage(box, key); Sfx.play('click'); };
      bar.querySelectorAll('.pg-b').forEach(b => b.onclick = () => go(+b.dataset.d));
      let sx = null;
      // si la caja cambia de alto (p. ej. al cargar una imagen de al lado) se vuelve a repartir en páginas
      if (window.ResizeObserver) new ResizeObserver(() => { if (box.offsetParent && box.clientHeight !== box._h) this.pager(box, box._key); }).observe(box);
      box.addEventListener('pointerdown', ev => { sx = ev.clientX; });
      box.addEventListener('pointerup', ev => { if (sx != null && Math.abs(ev.clientX - sx) > 60) go(ev.clientX < sx ? 1 : -1); sx = null; });
    }
    bar.classList.add('hidden'); // primero sin barra: si todo cabe, no hace falta
    const items = [...box.children];
    items.forEach(c => c.classList.remove('pg-off'));
    const end = items[items.length - 1];
    if (end && end.offsetTop + end.offsetHeight > box.clientHeight + 1) bar.classList.remove('hidden');
    const pages = [];
    let i = 0;
    while (i < items.length) {
      items.forEach((c, j) => c.classList.toggle('pg-off', j < i));
      const lim = box.clientHeight + 1, lw = box.clientWidth + 2;
      let n = 0;
      for (let j = i; j < items.length; j++) { const c = items[j]; if (c.offsetTop + c.offsetHeight <= lim && c.offsetLeft + c.offsetWidth <= lw) n++; else break; }
      n = Math.max(1, n);
      pages.push(items.slice(i, i + n)); i += n;
      if (!box.clientHeight) break;
    }
    box._pages = pages;
    this.pg[key] = Math.min(this.pg[key] || 0, Math.max(0, pages.length - 1));
    this.showPage(box, key);
  },
  showPage(box, key) {
    const pages = box._pages || [], cur = new Set(pages[this.pg[key]] || []);
    for (const c of box.children) c.classList.toggle('pg-off', !cur.has(c));
    const bar = box.nextElementSibling;
    bar.classList.toggle('hidden', pages.length < 2);
    bar.querySelector('span').textContent = (this.pg[key] + 1) + ' / ' + pages.length;
    box._h = box.clientHeight;
  },
  // al cambiar el tamaño de pantalla se recalculan las páginas visibles
  repage() {
    for (const [k, b] of Object.entries(this.pagers || {})) if (b.isConnected && b.offsetParent && b._key === k) this.pager(b, k);
  },
  closeModals() { $$('.modal.open').forEach(m => m.classList.remove('open')); },
  // ---------------- PARTIDA ----------------
  async start(mapIdx, diffKey, modeKey = 'standard', snap) {
    Sfx.init();
    if (!this.world) await this.ready;
    this.mapIdx = mapIdx; this.diffKey = diffKey; this.modeKey = modeKey;
    const map = MAPS[mapIdx];
    const opts = snap ? { mode: snap.mode, hero: snap.hero, know: snap.know } : { mode: modeKey, hero: Save.data.hero, know: Save.data.know };
    opts.unlock = Save.unlockObj();
    this.game = new Game(map, diffKey, (t, d) => this.onEvent(t, d), opts);
    if (snap) this.game.restore(snap); else Save.clearGame();
    this.startRound0 = snap ? (snap.startRound0 ?? this.game.mode.startRound ?? 0) : this.game.round;
    this.game.startRound0 = this.startRound0;
    this.gameXp = (snap && snap.gameXp) || {};
    // partidas guardadas antes de la XP por ronda: se abona ahora la de las rondas ya jugadas
    if (snap && !snap.gameXp) this.giveXp(this.oldXp(this.game, snap.round - this.startRound0));
    this.applySettings();
    this.world.setMap(map, this.quality() === 'low' ? 1.1 : 1.6);
    this.fit();
    if (!snap && !this.game.mode.apoc) this.game.autoStart = !!Save.data.settings.autoStart;
    this.selected = this.placing = this.hover = this.drag = this.mouse = null; this.touchOff = 0; this.paused = false; this.panelSig = ''; this.abilSig = null; this.acc = 0;
    $('#abils').innerHTML = ''; $('#toasts').innerHTML = ''; $('#banner').classList.remove('show'); $('#pow-tray').classList.remove('open');
    this.show('play');
    const M = this.game.mode;
    $('#mode-tag').textContent = `${this.game.diff.n}${this.game.modeKey !== 'standard' ? ' · ' + M.n : ''}`;
    $('#mode-tag').style.setProperty('--c', DIFFS[diffKey].col);
    $('#auto').checked = this.game.autoStart; $('#auto').disabled = !!M.apoc;
    $('#pow-wrap').classList.toggle('hidden', !!M.noPowers);
    this.buildShop(); this.buildPowers();
    SPR.preload(Object.values(ENEMIES).map(e => e.dex));
    SPR.preload([...TOWER_ORDER.map(k => TOWERS[k].evo[0]), ...this.game.heroDef().evo]);
    for (const t of this.game.towers) SPR.preload([this.game.dex(t)]);
    this.renderPanel(); this.updateHud();
    if (snap) this.toastSmall(`Partida cargada · Ronda ${snap.round}`);
    else if (M.startRound) this.toastSmall(`Empiezas en la ronda ${M.startRound + 1}`);
    if (!Save.data.seenHelp) { Save.data.seenHelp = true; Save.store(); this.modal('#help'); this.pager($('#help .help'), 'help'); this.paused = true; }
  },
  continueGame() {
    const sv = Save.getGame(); if (!sv) return;
    this.start(MAPS.findIndex(m => m.id === sv.map), sv.diff, sv.mode || 'standard', sv);
  },
  persist() {
    const g = this.game;
    if (!g || g.over || g.roundActive) return;
    Save.putGame(Object.assign(g.snapshot(), { startRound0: this.startRound0, gameXp: this.gameXp }));
  },
  giveXp(xp) {
    for (const [k, v] of Object.entries(xp)) {
      Save.data.txp[k] = (Save.data.txp[k] || 0) + v;
      this.gameXp[k] = (this.gameXp[k] || 0) + v;
    }
    Save.store();
  },
  oldXp(g, played) {
    const pops = {};
    for (const t of g.towers) if (!t.hero) pops[t.key] = (pops[t.key] || 0) + t.pops + 1;
    const tot = Object.values(pops).reduce((a, b) => a + b, 0) || 1;
    return Object.fromEntries(Object.entries(pops).map(([k, p]) => [k, Math.round(played * 5 + p / tot * played * 30)]));
  },
  // fin de ronda: cada Pokémon gana su XP en el momento y se avisa si ya puede subir de nivel
  roundXp(xp) {
    const g = this.game, before = {};
    for (const k in xp) before[k] = Save.data.txp[k] || 0;
    this.giveXp(xp);
    for (const [k, v] of Object.entries(xp)) {
      const mine = g.towers.filter(x => x.key === k);
      g.text(mine[0].x, mine[0].y - 30, `+${v} XP`, '#7fe0ff');
      const need = Math.min(...mine.map(t => this.xpNeed(t)));
      if (before[k] < need && Save.data.txp[k] >= need) this.toast(`¡${TOWERS[k].name} puede subir!`, 'Selecciónalo y desbloquea una mejora con su XP.', TOWERS[k].evo[0]);
    }
  },
  // XP de la mejora más barata que este Pokémon tiene a la vista y bloqueada (Infinity si no hay)
  xpNeed(t) { return Math.min(...[0, 1, 2].filter(p => this.game.upgradeState(t, p).why === 'xp').map(p => upgradeXp(t.key, t.tiers[p]))); },
  unlockTier(t, p) {
    if (!Save.buyUpgrade(t.key, p)) { Sfx.play('deny'); this.toastSmall(`Te falta XP de ${TOWERS[t.key].name}`); return; }
    this.game.unl.ups[t.key] = Save.upTiers(t.key);
    Sfx.play('buy');
  },
  toMenu() { this.persist(); this.showMenu(); },
  buildShop() {
    const box = $('#shop-list'); box.innerHTML = '';
    const g = this.game;
    // pestañas por clase: la tienda nunca necesita scroll
    const tabs = $('#shop-tabs'); tabs.innerHTML = '';
    const hd = g.heroDef();
    for (const id of ['hero', ...CLASS_ORDER]) {
      const b = el('button', 'stab', id === 'hero' ? `<img src="${SPR.portrait(hd.evo[0])}" alt="">` : ic(CLS_IC[id]));
      b.dataset.tab = id; b.style.setProperty('--c', id === 'hero' ? hd.col : CLASSES[id].col);
      b.title = id === 'hero' ? 'Héroe' : CLASSES[id].n;
      b.onpointerdown = ev => { ev.preventDefault(); this.shopTab = id; this.syncShopTab(); Sfx.play('click'); };
      tabs.appendChild(b);
    }
    if (!this.shopTab) this.shopTab = 'basic';
    const mk = (key, D, hk) => {
      const water = key !== 'hero' && D.water;
      const allowed = g.allowed(key), locked = !g.unlocked(key);
      const c = el('div', 'card' + (key === 'hero' ? ' hero' : '') + (water ? ' water' : '') + (allowed ? '' : locked ? ' locked' : ' banned'));
      c.dataset.tab = key === 'hero' ? 'hero' : TOWER_CLASS[key];
      if (key !== 'hero') c.style.setProperty('--cc', CLASSES[TOWER_CLASS[key]].col);
      c.dataset.key = key;
      if (key === 'hero') c.style.setProperty('--hc', D.col);
      c.innerHTML = `<div class="pic"><img src="${SPR.portrait(D.evo[0])}" alt="" draggable="false"></div><span class="cn">${D.name}</span>${key === 'hero' ? `<small class="hdesc">${D.desc}</small>` : ''}<span class="cc ol" data-cost></span><kbd>${hk}</kbd>${key === 'hero' ? '<em>HÉROE</em>' : water ? '<em>AGUA</em>' : ''}${allowed ? '' : locked ? `<i class="ban lockv">${ic('lock')}<small>Nv ${TOWER_UNLOCK[key]}</small></i>` : `<i class="ban">${ic('ban')}</i>`}`;
      c.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        if (!allowed) { Sfx.play('deny'); this.toastSmall(locked ? `Se desbloquea en el nivel de entrenador ${TOWER_UNLOCK[key]}` : 'No disponible en este modo'); return; }
        if (ev.pointerType !== 'mouse') {
          // táctil: mantener pulsado muestra la ficha; arrastrar coloca el Pokémon sobre el dedo
          $('#tip').classList.remove('show');
          clearTimeout(this.lpT); this.lpT = setTimeout(() => this.tip(key, c), 450);
          this.drag = { touch: true, key, x: ev.clientX, y: ev.clientY };
        } else this.drag = { touch: false, key };
        this.startPlace(key);
      });
      c.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') this.tip(key, c); });
      c.addEventListener('pointerleave', () => $('#tip').classList.remove('show'));
      box.appendChild(c);
    };
    mk('hero', g.heroDef(), 'Z');
    for (const cl of CLASS_ORDER) {
      const C = CLASSES[cl];
      const h = el('div', 'shop-head', `<span>${ic(CLS_IC[cl])}</span><b class="ol-s">${C.n}</b>`); h.style.setProperty('--c', C.col);
      h.dataset.tab = cl; box.appendChild(h);
      TOWER_ORDER.forEach((k, i) => { if (TOWER_CLASS[k] === cl) mk(k, TOWERS[k], SHOP_KEYS[i]); });
    }
    this.syncShopTab();
    this.updateShop();
  },
  syncShopTab() {
    const tab = this.shopTab;
    $$('#shop-tabs .stab').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
    $$('#shop-list > *').forEach(c => c.classList.toggle('off', c.dataset.tab !== tab));
    $('#shop-list').style.setProperty('--c', tab === 'hero' ? this.game.heroDef().col : CLASSES[tab].col);
  },
  buildPowers() {
    const tray = $('#pow-tray'); tray.innerHTML = '';
    for (const id of POWER_ORDER) {
      const P = POWERS[id], n = Save.data.powers[id] || 0;
      const b = el('button', 'pw' + (n ? '' : ' empty'), `<span class="pi">${ic(POW_IC[id])}</span><b class="ol-s">${P.n}</b><em class="ol-s">${n}</em>`);
      b.title = P.d;
      b.onclick = () => {
        if (!Save.data.powers[id] || !this.game || this.paused) { Sfx.play('deny'); return; }
        if (this.game.usePower(id)) { Save.data.powers[id]--; Save.store(); Sfx.play('power'); this.toastSmall(P.n + '!'); this.buildPowers(); this.updateShop(); }
      };
      tray.appendChild(b);
    }
    $('#pow-btn').dataset.n = POWER_ORDER.reduce((s, id) => s + (Save.data.powers[id] || 0), 0);
  },
  tip(key, card) {
    const D = key === 'hero' ? this.game.heroDef() : TOWERS[key];
    const t = $('#tip');
    const dt = D.base.dtype;
    const cat = key === 'hero' ? 'Héroe · ' + D.role : TOWER_CAT[key];
    t.innerHTML = `<b class="ol">${D.name}</b> <small class="cat" style="--c:${key === 'hero' ? D.col : CAT_COL[cat]}">${cat}</small><p>${D.desc}</p>${dt ? `<small>Daño: ${DTYPE_NAMES[dt]}</small>` : ''}${key !== 'hero' ? `<small class="cls" style="--c:${CLASSES[TOWER_CLASS[key]].col}">${ic(CLS_IC[TOWER_CLASS[key]])} ${CLASSES[TOWER_CLASS[key]].n}</small>` : ''}${!this.game.unlocked(key) ? `<small class="warn">${ic('lock')} Se desbloquea en el nivel de entrenador ${TOWER_UNLOCK[key]}</small>` : this.game.allowed(key) ? '' : '<small class="warn">No disponible en este modo</small>'}<div class="evo">${[...new Set(D.evo)].map(d => `<img src="${SPR.portrait(d)}" alt="">`).join('<span>›</span>')}</div>`;
    const r = card.getBoundingClientRect(), sr = $('#stage').getBoundingClientRect();
    t.style.top = Math.max(10, Math.min(this.view.fh - 220, (r.top - sr.top) / this.scale)) + 'px';
    t.classList.add('show');
  },
  updateShop() {
    const g = this.game; if (!g) return;
    $$('#shop-list .card').forEach(c => {
      const key = c.dataset.key;
      const cost = g.costOf(key);
      setTxt(c.querySelector('[data-cost]'), cost ? '₽' + fmt(cost) : '¡GRATIS!');
      const heroTaken = key === 'hero' && g.towers.some(t => t.hero);
      c.classList.toggle('poor', g.money < cost || heroTaken);
      c.classList.toggle('active', this.placing === key);
    });
    $('#play').classList.toggle('placing', !!this.placing);
  },
  startPlace(key) {
    const g = this.game; if (!g || g.over || !g.allowed(key)) return;
    if (key === 'hero' && g.towers.some(t => t.hero)) { Sfx.play('deny'); this.toastSmall('Tu héroe ya está en el campo'); return; }
    if (g.money < g.costOf(key)) { this.tooPoor(g.costOf(key)); return; }
    if (this.placing === key) { this.placing = null; this.updateShop(); return; }
    this.placing = key; this.selected = null; this.renderPanel();
    const tab = key === 'hero' ? 'hero' : TOWER_CLASS[key];
    if (tab !== this.shopTab) { this.shopTab = tab; this.syncShopTab(); }
    this.placeCost = g.costOf(key);
    SPR.preload([(key === 'hero' ? g.heroDef() : TOWERS[key]).evo[0]]);
    this.updateShop();
  },
  tooPoor(cost) { Sfx.play('deny'); this.toastSmall(`Te faltan ₽${fmt(Math.ceil(cost - this.game.money))}`); },
  // el dedo es impreciso: si el sitio no vale se usa el hueco válido más cercano
  snapSpot(x, y) {
    const g = this.game, k = this.placing;
    for (let r = 0; r <= 24; r += 4) for (let i = 0; i < (r ? 16 : 1); i++) {
      const a = i * Math.PI / 8, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (g.canPlace(px, py, null, k)) return [px, py];
    }
    return [x, y];
  },
  tryPlace(x, y) {
    const g = this.game;
    if (!g.canPlace(x, y, null, this.placing)) { Sfx.play('deny'); this.toastSmall(g.isWaterKey(this.placing) ? 'Este Pokémon sólo se coloca en el agua' : 'Ahí no cabe: busca un hueco libre'); return; }
    const t = g.buy(this.placing, x, y);
    if (!t) { Sfx.play('deny'); return; }
    this.placing = null;
    this.select(t);
    SPR.preload(g.def(t).evo);
    this.updateShop();
  },
  select(t) {
    this.selected = t; this.panelSig = ''; this.renderPanel();
    if (t && !t.hero && this.touch && !Save.data.seenHold) { Save.data.seenHold = true; Save.store(); this.toastSmall('Mantén pulsada una mejora para ver qué hace'); }
  },
  pickTower(sx, sy, touch) {
    // con el dedo, al menos 22 px reales de radio
    let best = null, bd = Infinity;
    const R = touch ? Math.max(26, 22 / (this.scale * this.view.z)) : 26;
    for (const t of this.game.towers) {
      const d = Math.hypot(sx - t.x, (sy - (t.y - 14)) * 0.8);
      if (d < R && d < bd) { bd = d; best = t; }
    }
    return best;
  },
  // ---------------- PANEL DE TORRE / HÉROE ----------------
  renderPanel() {
    const p = $('#panel'), g = this.game, t = this.selected;
    if (!g || !t || !g.towers.includes(t)) { p.classList.remove('open'); this.selected = null; return; }
    const D = g.def(t);
    p.classList.toggle('right', t.x < 360);
    const states = t.hero ? [] : [0, 1, 2].map(i => g.upgradeState(t, i));
    const sig = [t.id, t.tiers, t.target, t.level, states.map(s => s.ok + s.why + s.cost).join(), t.hero ? 0 : Save.data.txp[t.key], g.sellValue(t), this.sellAsk === t.id, p.classList.contains('right')].join('|');
    if (sig === this.panelSig && p.classList.contains('open')) { this.panelLive(); return; }
    if (this.panelFor !== t.id) { this.panelFor = t.id; this.upDesc = null; }
    this.panelSig = sig;
    const stg = g.stage(t);
    const cls = t.hero ? null : TOWER_CLASS[t.key];
    const col = t.hero ? D.col : CLASSES[cls].col;
    const chip = t.hero ? `<i class="pchip" style="--c:${D.col}">${ic('crown')} ${D.role}</i>` : `<i class="pchip" style="--c:${col}">${ic(CLS_IC[cls])} ${CLASSES[cls].n}</i>${D.water ? `<i class="pchip" style="--c:#2f8fe0">${ic('water')} Agua</i>` : ''}`;
    let html = `<div class="ph" style="--c:${col}">${t.hero ? '<div class="ph-pic">' : '<button class="ph-pic" data-act="info" title="Pokédex: todas las mejoras">'}<img src="${SPR.portrait(D.evo[stg])}" alt="">${t.hero ? '</div>' : `<i class="ph-i">${ic('info')}</i></button>`}
      <div class="ph-txt"><b class="ol">${D.names[stg]}</b><span class="pchips">${chip}</span><small>${ic('trophy')} <i class="lb">Derrotas: </i><span id="pops">${fmt(t.pops)}</span></small></div>
      <div class="ph-btns"><button class="ibtn" data-act="close" title="Cerrar">${ic('close')}</button></div></div>`;
    if (!(D.kind === 'farm' || (D.kind === 'support' && !t.st.atk))) {
      html += `<div class="targ"><button data-act="tprev">${ic('prev')}</button><span class="ol-s">${ic('target')} ${TARGETS.find(x => x[0] === t.target)[1]}</span><button data-act="tnext">${ic('next')}</button></div>`;
    }
    if (t.hero) {
      const need = HERO_XP(t.level);
      const nextEvo = D.evoAt.find(l => l > t.level);
      html += `<div class="hero-box"><div class="hlv"><b class="ol">Nv ${t.level}</b><div class="xp"><i style="width:${t.level >= 20 ? 100 : Math.min(100, t.xp / need * 100)}%"></i></div></div>
        <p>${t.level >= 20 ? '¡Nivel máximo!' : `<b>Nv ${t.level + 1}:</b> ${D.lv[t.level + 1][0]}`}</p>
        ${nextEvo && D.evo[heroStage(t.key, nextEvo)] !== D.evo[stg] ? `<p class="nevo"><img src="${SPR.portrait(D.evo[heroStage(t.key, nextEvo)])}" alt="">Evoluciona en Nv ${nextEvo}</p>` : ''}
        <ul>${D.lv.slice(1, t.level + 1).map((s, i) => `<li><b>${i + 1}</b> ${s[0]}</li>`).reverse().join('')}</ul></div>`;
    } else {
      const xp = Save.data.txp[t.key] || 0, need = this.xpNeed(t), open = need < Infinity;
      html += `<div class="mxp${xp >= need ? ' can' : ''}">${ic('star')}<span class="mxp-bar"><i style="width:${open ? Math.min(100, xp / need * 100) : 100}%"></i><b class="ol-s">${open ? `${fmt(xp)} / ${fmt(need)} XP` : `${fmt(xp)} XP`}</b></span></div>`;
      html += '<div class="ups">';
      D.paths.forEach((path, i) => {
        const s = states[i], tier = t.tiers[i];
        const pips = [0, 1, 2, 3, 4].map(j => `<i class="${j < tier ? 'on' : ''}${j === 4 ? ' t5' : ''}"></i>`).join('');
        const own = tier ? path.up[tier - 1] : null;
        let btn;
        if (s.why === 'max') btn = `<div class="up2 max"><span class="uico">${ic('crown')}</span><span class="ut"><b class="ol-s">¡Ruta completa!</b></span></div>`;
        else {
          const u = path.up[tier], evoTo = this.stageAfter(t, i);
          const evo = evoTo !== stg ? `<img class="evo-pic" src="${SPR.portrait(D.evo[evoTo])}" alt="" title="Evoluciona">` : '';
          const head = `<span class="uico upk">${upgradeIcon(t.key, i, tier)}</span><span class="ut"><small>Nv ${tier + 1}</small><b>${u[0]}</b></span>`;
          if (s.why === 'lock') btn = `<div class="up2 locked" data-act="lock" data-p="${i}" data-hold="${i},${tier}">${head}<span class="cost lk">${ic('lock')}</span></div>`;
          else if (s.why === 'xp') {
            const can = (Save.data.txp[t.key] || 0) >= upgradeXp(t.key, tier);
            btn = `<button class="up2 uxp${can ? ' can' : ''}" data-act="unlock" data-p="${i}" data-hold="${i},${tier}">${evo}${head}<span class="cost lk">${ic(can ? 'unlock' : 'lock')}<small>${fmt(upgradeXp(t.key, tier))} XP</small></span></button>`;
          }
          else btn = `<button class="up2 ${s.ok ? 'ok' : 'poor'}" data-act="up" data-p="${i}" data-hold="${i},${tier}">${evo}${head}<span class="cost ol">₽${fmt(s.cost)}</span><kbd>${[',', '.', '/'][i]}</kbd></button>`;
        }
        html += `<div class="upath" style="--pc:${PATH_COL[i]}"><div class="up-own" ${own ? `data-hold="${i},${tier - 1}"` : ''}><span class="uico${own ? ' upk' : ''}">${own ? upgradeIcon(t.key, i, tier - 1) : `<em>${i + 1}</em>`}</span><span class="pips">${pips}</span></div>${btn}</div>`;
      });
      html += `<div class="up-desc${this.upDesc ? '' : ' empty'}" id="up-desc">${this.upDesc || `${ic('info')} Mantén pulsada una mejora para ver qué hace`}</div></div>`;
    }
    html += `<div class="stats" id="tstats"></div>`;
    html += g.mode.noSell ? `<div class="sell nosell"><span class="ol-s">No se puede vender en este modo</span></div>` : `<button class="sell${this.sellAsk === t.id ? ' ask' : ''}" data-act="sell"><span class="ol">${ic('sell')} ${this.sellAsk === t.id ? '¿SEGURO?' : 'VENDER'}</span><b class="ol">₽${fmt(g.sellValue(t))}</b></button>`;
    p.innerHTML = html;
    p.classList.add('open');
    this.panelLive();
  },
  // descripción de una mejora (para el panel, la Pokédex y Mis Pokémon)
  upText(key, p, tier) {
    const T = TOWERS[key], u = T.paths[p].up[tier];
    return `<span class="uico sm upk">${upgradeIcon(key, p, tier)}</span><span><b>${u[0]}</b> <small style="--pc:${PATH_COL[p]}">${T.paths[p].name} · Nv ${tier + 1}</small><br>${this.descHtml(u[2])}</span>`;
  },
  // resalta las cifras y el nombre de la habilidad dentro de una descripción
  descHtml(s) { return s.replace(/Habilidad: ([^(.]+?)(?= \(|\.|$)/, '<b class="ab">Habilidad: $1</b>').replace(/([+-]?₽?\d[\d.]*%|[+-]₽?\d[\d.]*|\bx\d[\d.]*)/g, '<i class="num">$1</i>'); },
  // líneas de mejoras: una pestaña por ruta y sus 5 mejoras con todo el texto a la vista
  pathView(key, p, state, tiers) {
    const T = TOWERS[key], n = T.evo.length, evoAt = i => n === 3 ? (i === 3 ? 2 : i === 2 ? 1 : 0) : (i === 2 ? 1 : 0);
    const tabs = T.paths.map((path, i) => `<button class="pl-tab${i === p ? ' on' : ''}" data-path="${i}" style="--pc:${PATH_COL[i]}"><b class="ol-s">${path.name}</b><span class="pips">${path.up.map((_, j) => `<i class="${j < tiers[i] ? 'on' : ''}${j === 4 ? ' t5' : ''}"></i>`).join('')}</span></button>`).join('');
    const rows = T.paths[p].up.map((up, i) => {
      const s = state(i), e = evoAt(i), txt = e ? up[2].replace(/^Evoluciona( a [^.]+)?\.\s*/, '') : up[2], tag = s.buy ? 'button' : 'div';
      return `<${tag} class="pl-r ${s.cls}${i === 4 ? ' t5' : ''}"><i class="pl-n">${i + 1}</i><span class="uico upk">${upgradeIcon(key, p, i)}</span>
        <span class="pl-t"><span class="pl-h"><b>${up[0]}</b>${e ? `<small class="pl-e"><img src="${SPR.portrait(T.evo[e])}" alt="">Evoluciona a ${T.names[e]}</small>` : ''}</span><span class="pl-d">${this.descHtml(txt)}</span></span><em class="pl-c">${s.tag}</em></${tag}>`;
    }).join('');
    return `<div class="pl-tabs">${tabs}</div><div class="pl" style="--pc:${PATH_COL[p]}">${rows}</div>`;
  },
  bindTabs(root, draw) { root.querySelectorAll('.pl-tab').forEach(b => b.onclick = () => { this.pathTab = +b.dataset.path; Sfx.play('click'); draw(); }); },
  bindHold(root, show) {
    if (root._hold) return; root._hold = true;
    let tm = null;
    root.addEventListener('pointerdown', ev => {
      this.holdFired = false; clearTimeout(tm);
      const el2 = ev.target.closest('[data-hold]'); if (!el2) return;
      tm = setTimeout(() => { this.holdFired = true; el2.classList.add('held'); show(el2); if (navigator.vibrate) navigator.vibrate(12); }, 380);
    });
    const end = () => { clearTimeout(tm); root.querySelectorAll('.held').forEach(e => e.classList.remove('held')); };
    for (const k of ['pointerup', 'pointercancel', 'pointerleave']) root.addEventListener(k, end);
    root.addEventListener('pointerover', ev => { if (ev.pointerType !== 'mouse') return; const el2 = ev.target.closest('[data-hold]'); if (el2) show(el2); });
    root.addEventListener('contextmenu', ev => ev.preventDefault());
    root.addEventListener('click', ev => { if (this.holdFired) { ev.stopPropagation(); ev.preventDefault(); this.holdFired = false; } }, true);
  },
  // ficha Pokédex: datos y líneas de mejoras
  showTowerInfo(key, tiers = [0, 0, 0]) {
    const T = TOWERS[key], cls = TOWER_CLASS[key], C = CLASSES[cls], lim = Save.upTiers(key), g = this.game;
    const evos = T.evo.map((d, i) => `${i ? `<i class="arr">➜</i>` : ''}<span class="evo"><img src="${SPR.portrait(d)}" alt=""><small>${T.names[i]}</small>${i ? `<em>Nv ${T.evo.length === 3 ? i + 2 : 3}</em>` : ''}</span>`).join('');
    const b = T.base;
    const stats = [['fist', 'Daño', b.dmg], ['pierce', 'Penetración', b.pierce], ['range', 'Alcance', b.range > 9000 ? '∞' : b.range], ['speed', 'Ataques/s', b.rate ? (1 / b.rate).toFixed(1) : null], [DT_IC[b.dtype] || 'star', 'Tipo', b.dtype ? DTYPE_NAMES[b.dtype] : null]]
      .filter(x => x[2] != null && x[2] !== 0).map(([i, n, v]) => `<span>${ic(i)}<small>${n}</small><b>${v}</b></span>`).join('');
    this.pathTab = tiers.indexOf(Math.max(...tiers)); // abre la línea más subida
    const draw = () => {
      const p = this.pathTab;
      $('#tinfo-body').innerHTML = `<div class="dx-top" style="--c:${C.col}"><div class="dx-evos">${evos}</div>
      <div class="dx-txt"><h3 class="ol">${T.name}</h3><span class="pchips"><i class="pchip" style="--c:${C.col}">${ic(CLS_IC[cls])} ${C.n}</i>${T.water ? `<i class="pchip" style="--c:#2f8fe0">${ic('water')} Agua</i>` : ''}</span><p>${T.desc}</p></div></div>
      <div class="dx-stats">${stats}</div>` + this.pathView(key, p, i => {
        const own = i < tiers[p], lock = i >= lim[p], cost = T.paths[p].up[i][1];
        return { cls: own ? 'own' : lock ? 'lock' : 'next', tag: own ? ic('check') : lock ? `${ic('lock')} ${fmt(upgradeXp(key, i))} XP` : '₽' + fmt(g ? g.price(cost, -999, -999) : cost) };
      }, tiers);
      this.bindTabs($('#tinfo-body'), draw);
    };
    draw();
    if (g) this.paused = true;
    this.modal('#tinfo');
  },
  stageAfter(t, p) { const tiers = t.tiers.slice(); tiers[p]++; return this.game.stage({ ...t, tiers }); },
  panelLive() {
    const t = this.selected, g = this.game; if (!t) return;
    const ps = $('#pops'); if (ps) setTxt(ps, fmt(t.pops));
    const st = t.st, kind = g.def(t).kind;
    const parts = [];
    if (st.income) parts.push(['coin', 'Ingresos', '₽' + fmt(st.income * (1 + (st.incMul || 0)) * g.cashMul) + '/r']);
    if (kind === 'support' && !st.atk) parts.push(['support', 'Aura', Math.round(st.range)]);
    else if (kind !== 'farm') {
      if (st.dmg) parts.push(['fist', 'Daño', st.dmg]);
      if (st.pierce && kind !== 'pulse') parts.push(['pierce', 'Penetr.', st.pierce]);
      parts.push(['range', 'Alcance', st.range > 9000 ? '∞' : Math.round(st.range)]);
      parts.push(['speed', 'Vel.', (1 / st.rate).toFixed(1) + '/s']);
      if (st.moab) parts.push(['boss', 'Jefes', '+' + st.moab]);
      if (st.dtype) parts.push([DT_IC[st.dtype] || 'star', 'Tipo', DTYPE_NAMES[st.dtype]]);
      if (st.camo) parts.push(['eye', 'Camuflaje', 'Sí']);
    }
    const box = $('#tstats'), sig = parts.join('|');
    if (box && box.dataset.sig !== sig) { box.dataset.sig = sig; box.innerHTML = parts.map(([i, a, b]) => `<span>${ic(i)}<i><small>${a}</small>${b}</i></span>`).join(''); }
  },
  panelAction(act, data) {
    const g = this.game, t = this.selected; if (!g || !t) return;
    if (act === 'close') { this.selected = null; this.renderPanel(); return; }
    if (act === 'info') { this.showTowerInfo(t.key, t.tiers); return; }
    if (act === 'tnext' || act === 'tprev') {
      const i = TARGETS.findIndex(x => x[0] === t.target);
      t.target = TARGETS[(i + (act === 'tnext' ? 1 : 3)) % 4][0];
      Sfx.play('click');
    }
    if (act === 'unlock') this.unlockTier(t, +data.p);
    if (act === 'up') { if (!t.hero && g.upgradeState(t, +data.p).why === 'xp') this.unlockTier(t, +data.p); else if (!g.upgrade(t, +data.p)) { const s = g.upgradeState(t, +data.p); if (s.why === 'money') this.tooPoor(s.cost); else Sfx.play('deny'); } else SPR.preload([g.dex(t)]); }
    if (act === 'lock') { Sfx.play('deny'); this.toastSmall(t.tiers[+data.p] ? 'Sólo una ruta puede pasar del nivel 2' : 'Sólo puedes mejorar 2 de las 3 rutas'); return; }
    if (act === 'sell' && this.touch && !g.mode.noSell && this.sellAsk !== t.id) { // táctil: se confirma con un segundo toque
      this.sellAsk = t.id; clearTimeout(this.sellT); this.sellT = setTimeout(() => { this.sellAsk = null; }, 2500);
      Sfx.play('click'); this.renderPanel(); return;
    }
    if (act === 'sell') { if (g.sell(t) === false) { Sfx.play('deny'); return; } this.selected = null; }
    this.panelSig = ''; this.renderPanel(); this.updateShop(); this.persist();
  },
  // ---------------- HABILIDADES ----------------
  abilities() {
    const g = this.game, box = $('#abils');
    const groups = new Map();
    for (const t of g.towers) for (const ab of t.abils) {
      const k = ab.def.n;
      if (!groups.has(k)) groups.set(k, { name: k, list: [], dex: g.dex(t), hero: t.hero });
      groups.get(k).list.push({ t, ab });
    }
    const sig = [...groups.values()].map(x => x.name + x.dex).join('|');
    if (sig !== this.abilSig) {
      this.abilSig = sig; box.innerHTML = '';
      let i = 1;
      for (const gr of groups.values()) {
        const b = el('button', 'abil' + (gr.hero ? ' heroab' : ''), `<img src="${SPR.portrait(gr.dex)}" alt=""><span class="ol-s">${gr.name}</span><kbd>${i++}</kbd><i class="cdm"></i>`);
        b.dataset.k = gr.name;
        b.onpointerdown = ev => { ev.preventDefault(); this.useAbil(gr.name); };
        box.appendChild(b);
      }
    }
    for (const b of box.children) {
      const gr = groups.get(b.dataset.k); if (!gr) continue;
      const best = gr.list.reduce((m, x) => (x.ab.cd < m.ab.cd ? x : m));
      const k = Math.max(0, best.ab.cd) / best.ab.def.cd;
      const bg = `conic-gradient(rgba(10,14,30,.7) ${Math.round(k * 90) * 4}deg, transparent 0)`;
      if (b.dataset.bg !== bg) { b.dataset.bg = bg; b.querySelector('.cdm').style.background = bg; }
      b.classList.toggle('ready', k <= 0);
    }
  },
  useAbil(name) {
    const g = this.game; if (!g || this.paused) return;
    let best = null;
    for (const t of g.towers) for (const ab of t.abils) if (ab.def.n === name && ab.cd <= 0 && !best) best = { t, ab };
    if (best && g.useAbility(best.t, best.ab)) Sfx.play('ability'); else Sfx.play('deny');
  },
  // ---------------- HUD / EVENTOS ----------------
  updateHud() {
    const g = this.game; if (!g) return;
    setTxt($('#lives'), fmt(g.lives));
    setTxt($('#money'), fmt(g.money));
    setTxt($('#round'), `${Math.max(1, g.round)}/${g.freeplay ? '∞' : g.diff.rounds}`);
    const r0 = g.mode.startRound || 0;
    const w = Math.min(100, (g.round - r0) / Math.max(1, g.diff.rounds - r0) * 100).toFixed(1) + '%', rp = $('#rprog');
    if (rp.style.width !== w) rp.style.width = w;
    const go = $('#go');
    const state = !g.roundActive ? 'start' : g.speed > 1 ? 'fast' : 'normal';
    if (go.dataset.s !== state) {
      go.dataset.s = state; go.className = 'go ' + state;
      go.innerHTML = `<span class="go-ico">${ic(state === 'fast' ? 'fast' : 'next')}</span>`;
    }
  },
  goPress() {
    const g = this.game; if (!g || g.over) return;
    Sfx.init();
    if (!g.roundActive) { g.startRound(); g.pendingStart = null; }
    else g.speed = g.speed > 1 ? 1 : 3;
    this.updateHud();
  },
  onEvent(type, d) {
    const g = this.game;
    switch (type) {
      case 'pop': Sfx.play('pop'); break;
      case 'boom': Sfx.play('boom'); break;
      case 'place': Sfx.play('place'); this.persist(); break;
      case 'upgrade': Sfx.play('upgrade'); if (d.evo) this.toast(`¡${g.def(d.t).names[g.stage(d.t)]}!`, `${g.def(d.t).names[g.stage(d.t) - 1]} ha evolucionado.`, g.dex(d.t)); break;
      case 'herolevel': {
        Sfx.play('upgrade'); const D = g.def(d);
        const evo = D.evoAt.includes(d.level);
        this.toast(evo ? `¡${D.names[g.stage(d)]}!` : `${D.names[g.stage(d)]} sube a Nv ${d.level}`, D.lv[d.level][0], g.dex(d));
        this.panelSig = ''; break;
      }
      case 'sell': Sfx.play('sell'); break;
      case 'leak': Sfx.play('leak'); { const s = $('#lives').parentElement; s.classList.remove('hurt'); void s.offsetWidth; s.classList.add('hurt'); } break;
      case 'round': Sfx.play('round'); break;
      case 'roundEnd': this.roundXp(d.xp); this.toastSmall(`Ronda ${d.round} superada${d.bonus ? ' · +₽' + fmt(d.bonus) : ''}`); break;
      case 'save': this.persist(); break;
      case 'newEnemy': { const E = ENEMIES[d]; this.toast(`¡Nuevo enemigo: ${E.n}!`, `${E.team}. ${ENEMY_INFO[d]}`, E.dex, true); break; }
      case 'win':
        Sfx.play('win'); this.finish(true); break;
      case 'lose':
        Sfx.play('lose'); this.finish(false); break;
    }
  },
  toast(title, text, dex, enemy) {
    const box = $('#toasts');
    const t = el('div', 'toast' + (enemy ? ' enemy' : ''), `<img src="${SPR.portrait(dex)}" alt=""><div><b class="ol-s">${title}</b><p>${text}</p></div>`);
    box.appendChild(t);
    while (box.children.length > 2) box.firstChild.remove();
    setTimeout(() => t.classList.add('out'), 4200);
    setTimeout(() => t.remove(), 4700);
  },
  toastSmall(text) { const t = $('#banner'); t.textContent = text; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show'); },
  // recompensas: experiencia de entrenador y Pokémonedas
  rewards(win) {
    const g = this.game, d = Save.data;
    const played = Math.max(0, g.round - this.startRound0);
    const di = DIFF_KEYS.indexOf(g.diffKey) + 1;
    const xp = played * 22 + (win ? 300 * di : 0);
    let coins = Math.floor(played * 0.6);
    let firstMedal = false;
    if (win) {
      const mk = medalKey(g.diffKey, g.modeKey);
      firstMedal = !(d.medals[g.map.id] || {})[mk];
      coins += Math.round(DIFF_COINS[g.diffKey] * (g.modeKey === 'standard' ? 1 : 1.5) * (firstMedal ? 2 : 1));
      Save.medal(g.map.id, g.diffKey, g.modeKey);
    }
    d.best[g.map.id] = Math.max(d.best[g.map.id] || 0, g.round);
    d.coins += coins;
    // la XP de cada Pokémon ya se ha ido sumando ronda a ronda; al ganar, un 25 % extra
    if (win) this.giveXp(Object.fromEntries(Object.entries(this.gameXp).map(([k, v]) => [k, Math.round(v * 0.25)])));
    const txp = Object.entries(this.gameXp).sort((a, b) => b[1] - a[1]);
    const lv0 = d.level;
    const ups = Save.addXp(xp);
    const newMons = TOWER_ORDER.filter(k => TOWER_UNLOCK[k] > lv0 && TOWER_UNLOCK[k] <= d.level);
    this.startRound0 = g.round; // en modo libre sólo se pagan las rondas nuevas
    return { xp, coins, ups, firstMedal, txp, newMons };
  },
  // las recompensas se guardan al instante; la pantalla de fin sale un momento después si se sigue en la partida
  finish(win) {
    const g = this.game, r = this.rewards(win);
    Save.clearGame();
    setTimeout(() => { if (this.game === g) this.endScreen(win, r); }, 400);
  },
  endScreen(win, r) {
    const g = this.game;
    $('#end-title').textContent = win ? '¡VICTORIA!' : 'DERROTA';
    $('#end-text').textContent = win ? `Has defendido ${g.map.n} en ${g.diff.n}${g.modeKey !== 'standard' ? ' (' + g.mode.n + ')' : ''}.` : `Los enemigos han arrasado ${g.map.n} en la ronda ${g.round}.`;
    $('#end-rewards').innerHTML = `<div class="rw"><span class="rxp">+${fmt(r.xp)} EXP</span><span class="rco"><i class="pcoin"></i>+${fmt(r.coins)}</span></div>
      ${r.firstMedal ? `<p class="rmed">${ic('medal')} ¡Medalla nueva! (Pokémonedas x2)</p>` : ''}${r.ups ? `<p class="rlv">${ic('star')} ¡Nivel de entrenador ${Save.data.level}! +${r.ups} punto${r.ups > 1 ? 's' : ''} de Conocimiento</p>` : ''}
      ${r.txp.length ? `<div class="rtxp">${r.txp.slice(0, 5).map(([k, v]) => `<span><img src="${SPR.portrait(TOWERS[k].evo[0])}" alt=""><b>+${fmt(v)}</b></span>`).join('')}<small>XP de Pokémon</small></div>` : ''}
      ${r.newMons.length ? `<p class="rnew">${ic('unlock')} ¡Nuevo${r.newMons.length > 1 ? 's' : ''} Pokémon: ${r.newMons.map(k => TOWERS[k].name).join(', ')}!</p>` : ''}`;
    $('#end').classList.toggle('win', win);
    $('#end-free').style.display = win ? '' : 'none';
    this.modal('#end');
  },
  // ---------------- ENTRADA ----------------
  local(ev) {
    const r = $('#fx').getBoundingClientRect(), v = this.view;
    const sx = (ev.clientX - r.left) / r.width * v.gw - v.ox, sy = (ev.clientY - r.top) / r.height * v.gh - v.oy;
    const inside = sx >= 0 && sy >= 0 && sx <= W && sy <= H;
    return { sx, sy, inside, x: sx, y: sy };
  },
  bindInput() {
    const cv = $('#fx');
    const TOUCH_OFF = 48;
    document.addEventListener('pointermove', ev => {
      if (!this.game) return;
      const m = this.local(ev);
      const d = this.drag;
      if (d && d.touch) {
        if (Math.hypot(ev.clientX - d.x, ev.clientY - d.y) > 12) { clearTimeout(this.lpT); $('#tip').classList.remove('show'); d.moved = true; }
        // el Pokémon se dibuja por encima del dedo para poder ver dónde cae
        if (d.moved && Save.data.settings.touchOffset) { m.y -= TOUCH_OFF; m.inside = m.inside && m.y >= 0; this.touchOff = TOUCH_OFF; }
        if (m.inside) d.out = true;
        if (m.inside && this.placing) [m.x, m.y] = this.snapSpot(m.x, m.y);
      }
      this.mouse = m.inside ? m : null;
      // PC: alcance al pasar el ratón por encima
      if (ev.pointerType === 'mouse' && !this.placing) {
        this.hover = m.inside ? this.pickTower(m.sx, m.sy) : null;
        $('#fx').style.cursor = this.hover ? 'pointer' : '';
      }
    });
    cv.addEventListener('pointerdown', ev => {
      if (!this.game || this.paused) return;
      $('#pow-tray').classList.remove('open');
      const m = this.local(ev), finger = ev.pointerType !== 'mouse'; this.mouse = m;
      if (this.placing) {
        // con el dedo también se puede apoyar en el mapa y arrastrar hasta el sitio exacto
        if (finger) { this.drag = { touch: true, map: true, key: this.placing, x: ev.clientX, y: ev.clientY }; [m.x, m.y] = this.snapSpot(m.x, m.y); }
        return;
      }
      this.select(this.pickTower(m.sx, m.sy, finger));
    });
    document.addEventListener('pointerup', ev => {
      clearTimeout(this.lpT);
      const d = this.drag; this.drag = null; this.touchOff = 0;
      if (d && d.touch && !d.moved && $('#tip').classList.contains('show')) setTimeout(() => $('#tip').classList.remove('show'), 1800);
      if (!this.game || !this.placing || this.paused) return;
      const finger = d && d.touch;
      if (finger ? !d.moved && !d.map : ev.target !== cv) return; // ni un toque en la carta ni soltar sobre un botón colocan
      // arrastrar de vuelta a la tienda cancela
      if (finger && d.out && document.elementFromPoint(ev.clientX, ev.clientY)?.closest('#shop')) { this.placing = null; this.updateShop(); return; }
      const m = this.local(ev);
      if (finger && d.moved && Save.data.settings.touchOffset) m.y -= TOUCH_OFF;
      if (finger && m.inside) [m.x, m.y] = this.snapSpot(m.x, m.y);
      if (m.inside && m.y >= 0) this.tryPlace(m.x, m.y);
    });
    // el sistema corta el gesto (aviso, gesto de inicio…): se cancela el arrastre
    document.addEventListener('pointercancel', () => {
      clearTimeout(this.lpT); $('#tip').classList.remove('show');
      if (this.drag && this.drag.moved) { this.placing = null; this.updateShop(); }
      this.drag = null; this.touchOff = 0;
    });
    cv.addEventListener('contextmenu', ev => { ev.preventDefault(); this.placing = null; this.select(null); this.updateShop(); });
    $('#panel').addEventListener('click', ev => { const b = ev.target.closest('[data-act]'); if (b) this.panelAction(b.dataset.act, b.dataset); });
    this.bindHold($('#panel'), el2 => { const t = this.selected; if (!t || t.hero) return; const [p, i] = el2.dataset.hold.split(',').map(Number); this.upDesc = this.upText(t.key, p, i); const d = $('#up-desc'); if (d) { d.innerHTML = this.upDesc; d.classList.remove('empty'); }
      // en móvil la descripción flota sobre el mapa y se oculta sola
      clearTimeout(this.descT); if (this.compact) this.descT = setTimeout(() => { this.upDesc = null; $('#up-desc')?.classList.add('empty'); }, 3200); });
    $('#place-x').onclick = () => { this.placing = null; this.updateShop(); Sfx.play('click'); };
    $('#go').onclick = () => this.goPress();
    $('#auto').onchange = ev => { if (this.game) this.game.autoStart = ev.target.checked; ev.target.blur(); };
    $('#pause').onclick = () => this.setPause(true);
    $('#pow-btn').onclick = () => { $('#pow-tray').classList.toggle('open'); Sfx.play('click'); };
    $('#resume').onclick = () => this.setPause(false);
    $('#restart').onclick = () => this.ask('Reiniciar', 'La partida empezará otra vez desde la primera ronda.', 'Reiniciar').then(ok => { if (ok) { this.closeModals(); this.start(this.mapIdx, this.diffKey, this.game.modeKey); } });
    $('#quit').onclick = () => this.toMenu();
    $('#end-retry').onclick = () => { this.closeModals(); this.start(this.mapIdx, this.diffKey, this.game.modeKey); };
    $('#end-menu').onclick = () => this.showMenu();
    $('#end-free').onclick = () => { const g = this.game; g.freeplay = true; g.over = this.paused = false; g.diff = Object.assign({}, g.diff, { rounds: 999 }); this.closeModals(); this.persist(); };
    addEventListener('beforeunload', () => this.persist());
    document.addEventListener('visibilitychange', () => {
      this.wakeNo = false;
      if (document.hidden && this.game) { this.persist(); if (!this.game.over && !this.paused) this.setPause(true); }
    });
    document.addEventListener('keydown', ev => {
      if (!this.game || ev.target.tagName === 'INPUT') return;
      const k = ev.key;
      if (k === 'Escape') { if (this.placing || this.selected) { this.placing = null; this.select(null); this.updateShop(); } else this.setPause(!this.paused); return; }
      if (this.paused) return;
      if (k === ' ') { ev.preventDefault(); this.goPress(); return; }
      const t = this.selected;
      if (t && [',', '.', '/'].includes(k)) { this.panelAction('up', { p: [',', '.', '/'].indexOf(k) }); return; }
      if (t && (k === 'Backspace' || k === 'Delete')) { this.panelAction('sell'); return; }
      if (t && k === 'Tab') { ev.preventDefault(); this.panelAction('tnext'); return; }
      if (/^[1-9]$/.test(k)) { const b = $('#abils').children[+k - 1]; if (b) this.useAbil(b.dataset.k); return; }
      const up = k.toUpperCase();
      if (up === 'Z') { this.startPlace('hero'); return; }
      const i = SHOP_KEYS.indexOf(up);
      if (i >= 0 && TOWER_ORDER[i]) this.startPlace(TOWER_ORDER[i]);
    });
  },
  // botón o gesto «atrás» del móvil: cierra lo que haya abierto en vez de salir del juego
  bindBack() {
    if (!history.state?.pt) history.pushState({ pt: 1 }, '');
    addEventListener('popstate', () => { if (this.goBack()) history.pushState({ pt: 1 }, ''); else history.back(); });
  },
  goBack() {
    if ($('#ask').classList.contains('open')) { $('#ask-no').click(); return true; }
    const m = $('.modal.open');
    if (m) { if (m.id === 'end') this.showMenu(); else if (m.id === 'pausem') this.setPause(false); else m.querySelector('[data-close], [data-close-set]').click(); return true; }
    if (this.game) { if (this.placing || this.selected) { this.placing = null; this.select(null); this.updateShop(); } else this.setPause(true); return true; }
    if (!$('#menu').classList.contains('hidden')) return false;
    this.showMenu(); return true;
  },
  // la pantalla no se apaga durante la partida
  syncWake() {
    const want = !!this.game && !this.paused && !this.game.over && !document.hidden;
    if (want && !this.wake && !this.wakeNo && navigator.wakeLock) {
      const p = this.wake = navigator.wakeLock.request('screen').then(l => { l.addEventListener('release', () => { if (this.wake === p) this.wake = null; }); return l; })
        .catch(err => { this.wake = null; this.wakeNo = true; console.info('No se puede mantener la pantalla encendida:', err.message); });
    } else if (!want && this.wake) { const w = this.wake; this.wake = null; w.then(l => l && l.release()); }
  },
  setPause(v) {
    if (!this.game || this.game.over) return;
    this.paused = v;
    if (v) this.modal('#pausem'); else this.closeModals();
  },
  // ---------------- BUCLE ----------------
  frame(t) {
    requestAnimationFrame(tt => this.frame(tt));
    const dt = Math.min(0.1, (t - (this.lastT || t)) / 1000); this.lastT = t;
    this.syncWake();
    if (!this.game) { this.drawHeroPreview(t / 1000); this.drawParty(t / 1000); return; }
    const g = this.game;
    if (!this.paused && !g.over) {
      this.acc += dt * g.speed;
      const step = 1 / 60;
      let n = 0;
      while (this.acc >= step && n < 12) { g.update(step); this.acc -= step; n++; }
      if (n >= 12) this.acc = 0;
    }
    this.perfTick(dt);
    if (this.world) this.world.render(t / 1000);
    // en pausa con un menú abierto el campo no cambia: no se redibuja
    if (!(this.paused && this.drawnPaused)) this.over.draw(g, this, dt);
    this.drawnPaused = this.paused && !!document.querySelector('.modal.open');
    const sh = this.over.shake;
    $('#world').style.transform = sh.x || sh.y ? `translate(${sh.x}px,${sh.y}px)` : '';
    this.hudTick = (this.hudTick || 0) + dt;
    if (this.hudTick > 0.1) {
      this.hudTick = 0;
      this.updateHud(); this.updateShop(); this.renderPanel(); this.abilities();
    }
  },
};
