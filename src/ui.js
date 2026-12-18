// ====== Interfaz, entrada, menús, progreso, guardado y bucle principal ======
import { W, H, ENEMIES, ENEMY_ORDER, ENEMY_INFO, DTYPE_NAMES, TOWERS, TOWER_ORDER, TOWER_CAT, HEROES, HERO_ORDER, HERO_XP, heroStage, DIFFS, MAPS, MAP_LEVELS,
  KNOWLEDGE, KNOW_BRANCHES, MODES, POWERS, POWER_ORDER, DIFF_COINS, PLAYER_XP } from './data.js';
import { Game } from './game.js';
import { SPR } from './sprites.js';
import { Overlay } from './render.js';

const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const fmt = n => Math.floor(n).toLocaleString('es-ES');
const SHOP_KEYS = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', 'A', 'S', 'D', 'F', 'G', 'H', 'J'];
const TARGETS = [['first', 'Primero'], ['last', 'Último'], ['close', 'Cercano'], ['strong', 'Fuerte']];
const CAT_COL = { Ataque: '#e3350d', Control: '#3fa9e0', 'Precisión': '#2f6fd8', 'Psíquico': '#d65ab8', Planta: '#3fae4a', 'Eléctrico': '#f2b51c', 'Élite': '#7a52d6', Apoyo: '#8a6a3a', 'Acuático': '#1f8fe0' };
const THEME_UI = { grass: '#5cbf4a', garden: '#ff8ec4', forest: '#2e8b3a', lake: '#3aa7e8', beach: '#f2c14e', snow: '#9fd3f5', swamp: '#6b8a3a', cave: '#7e57c2', volcano: '#ff6a2a', ghost: '#9a7ad6', city: '#78909c', rock: '#a1887f', desert: '#ffa040' };
const DIFF_KEYS = Object.keys(DIFFS);
const medalKey = (d, m) => d + ':' + m;

// ---------- guardado persistente ----------
const Save = {
  key: 'poketower.v1', gameKey: 'poketower.save',
  data: { medals: {}, best: {}, mute: false, seenHelp: false, xp: 0, level: 1, coins: 0, heroes: { pikachu: true }, hero: 'pikachu', know: [], powers: {} },
  load() {
    try { Object.assign(this.data, JSON.parse(localStorage.getItem(this.key)) || {}); } catch (e) { console.warn('Progreso corrupto, se reinicia', e); }
    const d = this.data;
    // medallas antiguas (v2): { mapa: { diff: true } } -> 'diff:standard'
    for (const m in d.medals) for (const k in d.medals[m]) if (!k.includes(':')) { d.medals[m][medalKey(k, 'standard')] = true; delete d.medals[m][k]; }
    if (!HEROES[d.hero] || !d.heroes[d.hero]) d.hero = 'pikachu';
    d.know = d.know.filter(id => KNOWLEDGE.some(k => k.id === id));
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
    this.over = new Overlay($('#fx'), { project: (x, y, h = 0) => ({ x, y: y - h * 0.35, s: 1 }) });
    this.fit(); addEventListener('resize', () => this.fit());
    this.bindMenu();
    this.bindInput();
    this.showMenu();
    $('#loading').classList.add('gone');
    setTimeout(() => $('#loading').remove(), 500);
    // Three.js y la escena se cargan en segundo plano: el menú ya es usable
    this.ready = import('./scene3d.js').then(mod => {
      this.three = mod;
      this.world = new mod.World3D($('#world'));
      this.over.world = this.world;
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
    const l = inset('--sal'), r = inset('--sar'), t = inset('--sat'), b = inset('--sab');
    const aw = innerWidth - l - r, ah = innerHeight - t - b;
    const s = Math.min(aw / 1240, ah / 640);
    const st = $('#stage');
    st.style.transform = `scale(${s})`;
    st.style.left = l + Math.max(0, (aw - 1240 * s) / 2) + 'px';
    st.style.top = t + Math.max(0, (ah - 640 * s) / 2) + 'px';
    // móvil en vertical: aviso de girar y pausa
    if (this.game && !this.game.over && !this.paused && matchMedia('(orientation: portrait) and (pointer: coarse)').matches) this.setPause(true);
    this.scale = s;
    const pr = Math.min(2, s * (devicePixelRatio || 1));
    if (this.world) this.world.resize(pr);
    this.over.resize(pr);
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
    $('#t-help').onclick = () => this.modal('#help');
    const fsOk = document.documentElement.requestFullscreen && matchMedia('(pointer: coarse)').matches && !matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
    $('#fs-btn').classList.toggle('hidden', !fsOk);
    $('#fs-btn').onclick = () => this.toggleFullscreen();
    $$('[data-back]').forEach(b => b.onclick = () => this.showMenu());
    $('#know-reset').onclick = () => { if (Save.data.know.length && confirm('¿Reiniciar el Conocimiento? Recuperas todos los puntos.')) { Save.data.know = []; Save.store(); this.showKnow(); } };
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
      const url = this.three.mapThumb(MAPS[i % MAPS.length], 1000, 640);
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
        <div class="map-meta"><span class="lvl" style="--c:${THEME_UI[m.theme]}">${m.lvl}</span>${m.paths.length > 1 ? `<span class="pill">${m.paths.length} caminos</span>` : ''}${water ? '<span class="pill water">💧 Agua</span>' : ''}</div>
        <div class="map-foot"><div class="map-name ol">${m.n}</div>
        <div class="medals">${DIFF_KEYS.map(d => `<i class="medal ${med[medalKey(d, 'standard')] ? 'on' : ''}" style="--c:${DIFFS[d].col}" title="${DIFFS[d].n}"></i>`).join('')}${nModes ? `<em class="ol-s">+${nModes}</em>` : ''}</div>
        ${best ? `<small class="best">Récord: ronda ${best}</small>` : ''}</div>`);
      card.onclick = () => this.pickDiff(i);
      grid.appendChild(card);
    }
    if (!list.length) grid.innerHTML = '<p class="ol-s empty">Sin mapas</p>';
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
  syncMute() { $$('.mute-btn').forEach(b => b.textContent = Save.data.mute ? '🔇' : '🔊'); },
  pickDiff(i) {
    this.mapIdx = i;
    if (!MODES[this.modeKey].diffs.includes(this.diffKey)) this.modeKey = 'standard';
    $('#diff-title').textContent = MAPS[i].n;
    this.renderDiff();
    this.modal('#diff');
  },
  renderDiff() {
    const map = MAPS[this.mapIdx], med = Save.data.medals[map.id] || {};
    const tabs = $('#diff-tabs'); tabs.innerHTML = '';
    for (const [k, d] of Object.entries(DIFFS)) {
      const b = el('button', 'dtab' + (k === this.diffKey ? ' on' : ''), `<b class="ol-s">${d.n}</b><small>${d.rounds} rondas</small>`);
      b.style.setProperty('--c', d.col);
      b.onclick = () => { this.diffKey = k; if (!MODES[this.modeKey].diffs.includes(k)) this.modeKey = 'standard'; Sfx.play('click'); this.renderDiff(); };
      tabs.appendChild(b);
    }
    const list = $('#mode-list'); list.innerHTML = '';
    const D = DIFFS[this.diffKey];
    for (const [k, m] of Object.entries(MODES)) {
      if (!m.diffs.includes(this.diffKey)) continue;
      const lives = m.lives || D.lives, rounds = m.rounds || D.rounds;
      const b = el('button', 'mode' + (k === this.modeKey ? ' on' : ''), `<i class="mmedal ${med[medalKey(this.diffKey, k)] ? 'on' : ''}" style="--c:${D.col}"></i><div><b class="ol-s">${m.n}</b><p>${m.d}</p><small>${m.startRound ? `Rondas ${m.startRound + 1}-${rounds}` : rounds + ' rondas'} · ${lives} ${lives === 1 ? 'vida' : 'vidas'}</small></div>`);
      b.onclick = () => { this.modeKey = k; Sfx.play('click'); this.renderDiff(); };
      list.appendChild(b);
    }
    const Hd = HEROES[Save.data.hero];
    $('#diff-hero').innerHTML = `<img src="${SPR.portrait(Hd.evo[0])}" alt=""><span><small>Héroe</small><b class="ol-s">${Hd.name}</b></span><em>Cambiar</em>`;
    $('#diff-hero').style.setProperty('--c', Hd.col);
  },
  launch() {
    if (Save.getGame() && !confirm('Empezar una partida nueva borrará la partida guardada. ¿Continuar?')) return;
    this.closeModals(); this.start(this.mapIdx, this.diffKey, this.modeKey);
  },
  // ---------------- HÉROES ----------------
  showHeroes() {
    this.show('heroes-screen'); this.syncMeta();
    if (!this.heroView || !HEROES[this.heroView]) this.heroView = Save.data.hero;
    const list = $('#hero-list'); list.innerHTML = '';
    for (const id of HERO_ORDER) {
      const Hd = HEROES[id], own = Save.data.heroes[id];
      const b = el('button', 'hcard' + (id === this.heroView ? ' on' : '') + (own ? '' : ' locked') + (id === Save.data.hero ? ' sel' : ''),
        `<img src="${SPR.portrait(Hd.evo[0])}" alt=""><span><b class="ol-s">${Hd.name}</b><small>${Hd.role}</small></span>${own ? (id === Save.data.hero ? '<em>✔</em>' : '') : `<em class="price"><i class="pcoin"></i>${fmt(Hd.unlock)}</em>`}`);
      b.style.setProperty('--c', Hd.col);
      b.onclick = () => { this.heroView = id; this.showHeroes(); };
      list.appendChild(b);
      SPR.preload(Hd.evo);
    }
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
  // ---------------- CONOCIMIENTO ----------------
  showKnow() {
    this.show('know-screen'); this.syncMeta();
    $('#kpts').textContent = Save.kPoints();
    const box = $('#know-tree'); box.innerHTML = '';
    for (const br of KNOW_BRANCHES) {
      const col = el('div', 'kbranch'); col.style.setProperty('--c', br.col);
      col.appendChild(el('h4', 'ol-s', br.n));
      for (const k of KNOWLEDGE.filter(x => x.b === br.id).sort((a, b) => a.t - b.t)) {
        const own = Save.data.know.includes(k.id);
        const prev = KNOWLEDGE.find(x => x.b === br.id && x.t === k.t - 1);
        const can = !own && (!prev || Save.data.know.includes(prev.id)) && Save.kPoints() >= k.t;
        const node = el('button', 'knode' + (own ? ' own' : can ? ' can' : ' lock'), `<span class="kt">${'★'.repeat(k.t)}</span><b>${k.n}</b><p>${k.d}</p>${own ? '<em>✔</em>' : `<em>${k.t} pt${k.t > 1 ? 's' : ''}</em>`}`);
        node.onclick = () => { if (!can) { Sfx.play('deny'); return; } Save.data.know.push(k.id); Save.store(); Sfx.play('buy'); this.showKnow(); };
        col.appendChild(node);
      }
      box.appendChild(col);
    }
  },
  // ---------------- PODERES ----------------
  showPowers() {
    this.show('powers-screen'); this.syncMeta();
    const box = $('#power-list'); box.innerHTML = '';
    for (const id of POWER_ORDER) {
      const P = POWERS[id], n = Save.data.powers[id] || 0;
      const c = el('div', 'pcard', `<div class="picon">${P.icon}</div><b class="ol-s">${P.n}</b><p>${P.d}</p><span class="have">Tienes: <b>${n}</b></span><button class="chunky ${Save.data.coins >= P.price ? 'green' : 'grey'} small"><span class="ol-s">Comprar</span><small><i class="pcoin"></i> ${P.price}</small></button>`);
      c.querySelector('button').onclick = () => {
        if (Save.data.coins < P.price) { Sfx.play('deny'); return; }
        Save.data.coins -= P.price; Save.data.powers[id] = n + 1; Save.store(); Sfx.play('buy'); this.showPowers();
      };
      box.appendChild(c);
    }
  },
  showDex() {
    const box = $('#dex-list'); box.innerHTML = '';
    for (const k of ENEMY_ORDER) {
      const E = ENEMIES[k];
      const imm = (E.imm || []).map(t => DTYPE_NAMES[t]).join(', ');
      box.appendChild(el('div', 'dex-row', `<img src="${SPR.portrait(E.dex)}" alt=""><div><b>${E.n}</b> <span class="team">${E.team}</span><p>${ENEMY_INFO[k]}</p>${imm ? `<small>Inmune: ${imm}</small>` : ''}</div>`));
    }
    this.modal('#dex');
  },
  modal(sel) { this.closeModals(); $(sel).classList.add('open'); },
  closeModals() { $$('.modal.open').forEach(m => m.classList.remove('open')); },
  // ---------------- PARTIDA ----------------
  async start(mapIdx, diffKey, modeKey = 'standard', snap) {
    Sfx.init();
    if (!this.world) await this.ready;
    this.mapIdx = mapIdx; this.diffKey = diffKey; this.modeKey = modeKey;
    const map = MAPS[mapIdx];
    const opts = snap ? { mode: snap.mode, hero: snap.hero, know: snap.know } : { mode: modeKey, hero: Save.data.hero, know: Save.data.know };
    this.game = new Game(map, diffKey, (t, d) => this.onEvent(t, d), opts);
    if (snap) this.game.restore(snap); else Save.clearGame();
    this.startRound0 = snap ? (snap.startRound0 ?? this.game.mode.startRound ?? 0) : this.game.round;
    this.game.startRound0 = this.startRound0;
    this.world.setMap(map);
    this.selected = null; this.placing = null; this.paused = false; this.panelSig = ''; this.abilSig = null; this.acc = 0;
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
    if (!Save.data.seenHelp) { Save.data.seenHelp = true; Save.store(); this.modal('#help'); this.paused = true; }
  },
  continueGame() {
    const sv = Save.getGame(); if (!sv) return;
    this.start(MAPS.findIndex(m => m.id === sv.map), sv.diff, sv.mode || 'standard', sv);
  },
  persist() {
    const g = this.game;
    if (!g || g.over || g.roundActive) return;
    Save.putGame(Object.assign(g.snapshot(), { startRound0: this.startRound0 }));
  },
  toMenu() { this.persist(); this.showMenu(); },
  buildShop() {
    const box = $('#shop-list'); box.innerHTML = '';
    const g = this.game;
    const mk = (key, D, hk) => {
      const water = key !== 'hero' && D.water;
      const allowed = g.allowed(key);
      const c = el('div', 'card' + (key === 'hero' ? ' hero' : '') + (water ? ' water' : '') + (allowed ? '' : ' banned'));
      c.dataset.key = key;
      if (key === 'hero') c.style.setProperty('--hc', D.col);
      c.innerHTML = `<div class="pic"><img src="${SPR.portrait(D.evo[0])}" alt="" draggable="false"></div><span class="cn">${D.name}</span><span class="cc ol" data-cost></span><kbd>${hk}</kbd>${key === 'hero' ? '<em>HÉROE</em>' : water ? '<em>AGUA</em>' : ''}${allowed ? '' : '<i class="ban">🚫</i>'}`;
      if (allowed) c.addEventListener('pointerdown', ev => { ev.preventDefault(); if (ev.pointerType !== 'mouse') $('#tip').classList.remove('show'); this.startPlace(key); });
      c.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') this.tip(key, c); });
      c.addEventListener('pointerleave', () => $('#tip').classList.remove('show'));
      box.appendChild(c);
    };
    mk('hero', g.heroDef(), 'Z');
    TOWER_ORDER.forEach((k, i) => mk(k, TOWERS[k], SHOP_KEYS[i]));
    this.updateShop();
  },
  buildPowers() {
    const tray = $('#pow-tray'); tray.innerHTML = '';
    for (const id of POWER_ORDER) {
      const P = POWERS[id], n = Save.data.powers[id] || 0;
      const b = el('button', 'pw' + (n ? '' : ' empty'), `<span class="pi">${P.icon}</span><b class="ol-s">${P.n}</b><em class="ol-s">${n}</em>`);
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
    t.innerHTML = `<b class="ol">${D.name}</b> <small class="cat" style="--c:${key === 'hero' ? D.col : CAT_COL[cat]}">${cat}</small><p>${D.desc}</p>${dt ? `<small>Daño: ${DTYPE_NAMES[dt]}</small>` : ''}${this.game.allowed(key) ? '' : '<small class="warn">No disponible en este modo</small>'}<div class="evo">${[...new Set(D.evo)].map(d => `<img src="${SPR.portrait(d)}" alt="">`).join('<span>›</span>')}</div>`;
    const r = card.getBoundingClientRect(), sr = $('#stage').getBoundingClientRect();
    t.style.top = Math.min(640 - 200, (r.top - sr.top) / this.scale) + 'px';
    t.classList.add('show');
  },
  updateShop() {
    const g = this.game; if (!g) return;
    $$('#shop-list .card').forEach(c => {
      const key = c.dataset.key;
      const cost = g.costOf(key);
      c.querySelector('[data-cost]').textContent = cost ? '₽' + fmt(cost) : '¡GRATIS!';
      const heroTaken = key === 'hero' && g.towers.some(t => t.hero);
      c.classList.toggle('poor', g.money < cost || heroTaken);
      c.classList.toggle('active', this.placing === key);
    });
  },
  startPlace(key) {
    const g = this.game; if (!g || g.over || !g.allowed(key)) return;
    if (key === 'hero' && g.towers.some(t => t.hero)) { Sfx.play('deny'); return; }
    if (g.money < g.costOf(key)) { Sfx.play('deny'); return; }
    if (this.placing === key) { this.placing = null; this.updateShop(); return; }
    this.placing = key; this.selected = null; this.renderPanel();
    this.placeCost = g.costOf(key);
    SPR.preload([(key === 'hero' ? g.heroDef() : TOWERS[key]).evo[0]]);
    this.updateShop();
  },
  tryPlace(x, y) {
    const g = this.game;
    if (!g.canPlace(x, y, null, this.placing)) { Sfx.play('deny'); if (g.isWaterKey(this.placing)) this.toastSmall('Este Pokémon sólo se coloca en el agua'); return; }
    const t = g.buy(this.placing, x, y);
    if (!t) { Sfx.play('deny'); return; }
    this.placing = null;
    this.select(t);
    SPR.preload(g.def(t).evo);
    this.updateShop();
  },
  select(t) { this.selected = t; this.panelSig = ''; this.renderPanel(); },
  pickTower(sx, sy) {
    let best = null, bd = Infinity;
    for (const t of this.game.towers) {
      const d = Math.hypot(sx - t.x, (sy - (t.y - 14)) * 0.8);
      if (d < 26 && d < bd) { bd = d; best = t; }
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
    const sig = [t.id, t.tiers, t.target, t.level, states.map(s => s.ok + s.why + s.cost).join(), g.sellValue(t), p.classList.contains('right')].join('|');
    if (sig === this.panelSig && p.classList.contains('open')) { this.panelLive(); return; }
    this.panelSig = sig;
    const stg = g.stage(t);
    const cat = t.hero ? 'Héroe · ' + D.role : TOWER_CAT[t.key];
    const col = t.hero ? D.col : CAT_COL[cat];
    let html = `<div class="ph" style="--c:${col}"><div class="ph-pic"><img src="${SPR.portrait(D.evo[stg])}" alt=""></div>
      <div class="ph-txt"><b class="ol">${D.names[stg]}</b><small>${cat}${!t.hero && D.water ? ' · Agua' : ''}</small><small>Derrotas: <span id="pops">${fmt(t.pops)}</span></small></div>
      <button class="x" data-act="close">✕</button></div>`;
    if (!(D.kind === 'farm' || (D.kind === 'support' && !t.st.atk))) {
      html += `<div class="targ"><button data-act="tprev">◀</button><span class="ol-s">${TARGETS.find(x => x[0] === t.target)[1]}</span><button data-act="tnext">▶</button></div>`;
    }
    if (t.hero) {
      const need = HERO_XP(t.level);
      const nextEvo = D.evoAt.find(l => l > t.level);
      html += `<div class="hero-box"><div class="hlv"><b class="ol">Nv ${t.level}</b><div class="xp"><i style="width:${t.level >= 20 ? 100 : Math.min(100, t.xp / need * 100)}%"></i></div></div>
        <p>${t.level >= 20 ? '¡Nivel máximo!' : `<b>Nv ${t.level + 1}:</b> ${D.lv[t.level + 1][0]}`}</p>
        ${nextEvo && D.evo[heroStage(t.key, nextEvo)] !== D.evo[stg] ? `<p class="nevo"><img src="${SPR.portrait(D.evo[heroStage(t.key, nextEvo)])}" alt="">Evoluciona en Nv ${nextEvo}</p>` : ''}
        <ul>${D.lv.slice(1, t.level + 1).map((s, i) => `<li><b>${i + 1}</b> ${s[0]}</li>`).reverse().join('')}</ul></div>`;
    } else {
      D.paths.forEach((path, i) => {
        const s = states[i], tier = t.tiers[i];
        const pips = [0, 1, 2, 3, 4].map(j => `<i class="${j < tier ? 'on' : ''}${j === 4 ? ' t5' : ''}"></i>`).join('');
        const owned = tier ? path.up[tier - 1][0] : '—';
        let btn;
        if (s.why === 'max') btn = `<div class="up max"><b class="ol">¡RUTA COMPLETA!</b></div>`;
        else if (s.why === 'lock') btn = `<div class="up locked"><b>🔒 ${path.up[tier][0]}</b><small>Ruta bloqueada</small></div>`;
        else {
          const nextStage = this.stageAfter(t, i);
          const evoImg = nextStage !== stg ? `<img class="evo-pic" src="${SPR.portrait(D.evo[nextStage])}" alt="" title="Evoluciona">` : '';
          btn = `<button class="up ${s.ok ? '' : 'poor'}" data-act="up" data-p="${i}" title="${s.u[2]}">${evoImg}<b class="ol-s">${s.u[0]}</b><small>${s.u[2]}</small><span class="cost ol">₽${fmt(s.cost)}</span><kbd>${[',', '.', '/'][i]}</kbd></button>`;
        }
        html += `<div class="path"><div class="owned"><span class="pname">${path.name}</span><span class="pips">${pips}</span><span class="oname">${owned}</span></div>${btn}</div>`;
      });
    }
    html += `<div class="stats" id="tstats"></div>`;
    html += g.mode.noSell ? `<div class="sell nosell"><span class="ol-s">No se puede vender en este modo</span></div>` : `<button class="sell" data-act="sell"><span class="ol">VENDER</span><b class="ol">₽${fmt(g.sellValue(t))}</b></button>`;
    p.innerHTML = html;
    p.classList.add('open');
    this.panelLive();
  },
  stageAfter(t, p) { const tiers = t.tiers.slice(); tiers[p]++; return this.game.stage({ ...t, tiers }); },
  panelLive() {
    const t = this.selected, g = this.game; if (!t) return;
    const ps = $('#pops'); if (ps) ps.textContent = fmt(t.pops);
    const st = t.st, kind = g.def(t).kind;
    const parts = [];
    if (st.income) parts.push(['Ingresos', '₽' + fmt(st.income * (1 + (st.incMul || 0))) + '/r']);
    if (kind === 'support' && !st.atk) parts.push(['Aura', Math.round(st.range)]);
    else if (kind !== 'farm') {
      if (st.dmg) parts.push(['Daño', st.dmg]);
      if (st.pierce && kind !== 'pulse') parts.push(['Penetr.', st.pierce]);
      parts.push(['Alcance', st.range > 9000 ? '∞' : Math.round(st.range)]);
      parts.push(['Vel.', (1 / st.rate).toFixed(1) + '/s']);
      if (st.moab) parts.push(['Jefes', '+' + st.moab]);
      if (st.dtype) parts.push(['Tipo', DTYPE_NAMES[st.dtype]]);
      if (st.camo) parts.push(['Camuflaje', '✔']);
    }
    const box = $('#tstats'); if (box) box.innerHTML = parts.map(([a, b]) => `<span><small>${a}</small>${b}</span>`).join('');
  },
  panelAction(act, data) {
    const g = this.game, t = this.selected; if (!g || !t) return;
    if (act === 'close') { this.selected = null; this.renderPanel(); return; }
    if (act === 'tnext' || act === 'tprev') {
      const i = TARGETS.findIndex(x => x[0] === t.target);
      t.target = TARGETS[(i + (act === 'tnext' ? 1 : 3)) % 4][0];
      Sfx.play('click');
    }
    if (act === 'up') { if (!g.upgrade(t, +data.p)) Sfx.play('deny'); else SPR.preload([g.dex(t)]); }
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
      b.querySelector('.cdm').style.background = `conic-gradient(rgba(10,14,30,.7) ${k * 360}deg, transparent 0)`;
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
    $('#lives').textContent = fmt(g.lives);
    $('#money').textContent = fmt(g.money);
    $('#round').textContent = `${Math.max(1, g.round)}/${g.freeplay ? '∞' : g.diff.rounds}`;
    const r0 = g.mode.startRound || 0;
    $('#rprog').style.width = Math.min(100, (g.round - r0) / Math.max(1, g.diff.rounds - r0) * 100) + '%';
    const go = $('#go');
    const state = !g.roundActive ? 'start' : g.speed > 1 ? 'fast' : 'normal';
    if (go.dataset.s !== state) {
      go.dataset.s = state; go.className = 'go ' + state;
      go.innerHTML = `<span class="go-ico">${state === 'fast' ? '⏩' : '▶'}</span>`;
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
      case 'roundEnd': this.toastSmall(`Ronda ${d.round} superada${d.bonus ? ' · +₽' + fmt(d.bonus) : ''}`); break;
      case 'save': this.persist(); break;
      case 'newEnemy': { const E = ENEMIES[d]; this.toast(`¡Nuevo enemigo: ${E.n}!`, `${E.team}. ${ENEMY_INFO[d]}`, E.dex, true); break; }
      case 'win':
        Sfx.play('win'); Save.clearGame();
        setTimeout(() => this.endScreen(true), 400); break;
      case 'lose':
        Sfx.play('lose'); Save.clearGame();
        setTimeout(() => this.endScreen(false), 400); break;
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
    const ups = Save.addXp(xp);
    return { xp, coins, ups, firstMedal };
  },
  endScreen(win) {
    const g = this.game;
    const r = g.rewarded ? null : (g.rewarded = this.rewards(win));
    $('#end-title').textContent = win ? '¡VICTORIA!' : 'DERROTA';
    $('#end-text').textContent = win ? `Has defendido ${g.map.n} en ${g.diff.n}${g.modeKey !== 'standard' ? ' (' + g.mode.n + ')' : ''}.` : `Los enemigos han arrasado ${g.map.n} en la ronda ${g.round}.`;
    $('#end-rewards').innerHTML = r ? `<div class="rw"><span class="rxp">+${fmt(r.xp)} EXP</span><span class="rco"><i class="pcoin"></i>+${fmt(r.coins)}</span></div>
      ${r.firstMedal ? '<p class="rmed">🏅 ¡Medalla nueva! (Pokémonedas x2)</p>' : ''}${r.ups ? `<p class="rlv">⭐ ¡Nivel de entrenador ${Save.data.level}! +${r.ups} punto${r.ups > 1 ? 's' : ''} de Conocimiento</p>` : ''}` : '';
    $('#end').classList.toggle('win', win);
    $('#end-free').style.display = win ? '' : 'none';
    this.modal('#end');
  },
  // ---------------- ENTRADA ----------------
  local(ev) {
    const r = $('#fx').getBoundingClientRect();
    const sx = (ev.clientX - r.left) / r.width * W, sy = (ev.clientY - r.top) / r.height * H;
    const inside = sx >= 0 && sy >= 0 && sx <= W && sy <= H;
    return { sx, sy, inside, x: sx, y: sy };
  },
  bindInput() {
    const cv = $('#fx');
    document.addEventListener('pointermove', ev => { if (!this.game) return; const m = this.local(ev); this.mouse = m.inside ? m : null; });
    cv.addEventListener('pointerdown', ev => {
      if (!this.game || this.paused) return;
      $('#pow-tray').classList.remove('open');
      const m = this.local(ev); this.mouse = m;
      if (this.placing) return;
      this.select(this.pickTower(m.sx, m.sy));
    });
    document.addEventListener('pointerup', ev => {
      if (!this.game || !this.placing || this.paused) return;
      const m = this.local(ev);
      if (m.inside) this.tryPlace(m.x, m.y);
    });
    cv.addEventListener('contextmenu', ev => { ev.preventDefault(); this.placing = null; this.select(null); this.updateShop(); });
    $('#panel').addEventListener('click', ev => { const b = ev.target.closest('[data-act]'); if (b) this.panelAction(b.dataset.act, b.dataset); });
    $('#go').onclick = () => this.goPress();
    $('#auto').onchange = ev => { if (this.game) this.game.autoStart = ev.target.checked; };
    $('#pause').onclick = () => this.setPause(true);
    $('#pow-btn').onclick = () => { $('#pow-tray').classList.toggle('open'); Sfx.play('click'); };
    $('#resume').onclick = () => this.setPause(false);
    $('#restart').onclick = () => { if (confirm('¿Reiniciar la partida desde el principio?')) { this.closeModals(); this.start(this.mapIdx, this.diffKey, this.game.modeKey); } };
    $('#quit').onclick = () => this.toMenu();
    $('#end-retry').onclick = () => { this.closeModals(); this.start(this.mapIdx, this.diffKey, this.game.modeKey); };
    $('#end-menu').onclick = () => this.showMenu();
    $('#end-free').onclick = () => { const g = this.game; g.freeplay = true; g.over = false; g.diff = Object.assign({}, g.diff, { rounds: 999 }); this.closeModals(); this.persist(); };
    addEventListener('beforeunload', () => this.persist());
    document.addEventListener('visibilitychange', () => {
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
  setPause(v) {
    if (!this.game) return;
    this.paused = v;
    if (v) this.modal('#pausem'); else this.closeModals();
  },
  // ---------------- BUCLE ----------------
  frame(t) {
    requestAnimationFrame(tt => this.frame(tt));
    const dt = Math.min(0.1, (t - (this.lastT || t)) / 1000); this.lastT = t;
    if (!this.game) { this.drawHeroPreview(t / 1000); return; }
    const g = this.game;
    if (!this.paused && !g.over) {
      this.acc += dt * g.speed;
      const step = 1 / 60;
      let n = 0;
      while (this.acc >= step && n < 12) { g.update(step); this.acc -= step; n++; }
      if (n >= 12) this.acc = 0;
    }
    if (this.world) this.world.render(t / 1000);
    this.over.draw(g, this);
    this.hudTick = (this.hudTick || 0) + dt;
    if (this.hudTick > 0.1) {
      this.hudTick = 0;
      this.updateHud(); this.updateShop(); this.renderPanel(); this.abilities();
    }
  },
};
