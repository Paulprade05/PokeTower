// ====== Iconos de mejora: un glifo dibujado para cada mejora + marco según el nivel ======
// Todo en un lienzo de 48x48. Estilo: relleno plano, contorno oscuro grueso, brillo simple.
const K = '#1a1206';
const W = '#ffffff';
// primitivas
const c = (x, y, r, f, s = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${s}/>`;
const p = (d, f = 'none', s = '') => `<path d="${d}" fill="${f}" ${s}/>`;
const e = (x, y, rx, ry, f, s = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${s}/>`;
const NS = 'stroke="none"';
// trazo con contorno: línea gruesa oscura + línea de color encima
const os = (d, col, w = 4) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w + 3}"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
const ln = (d, w = 2.2, col = K) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
const g = (t, s) => `<g transform="${t}">${s}</g>`;
const shine = (x, y, r = 2) => c(x, y, r, 'rgba(255,255,255,.75)', NS);

// ---------- piezas reutilizables ----------
const P = {};
P.feather = (f = '#f4ead2') => p('M35 7C41 19 34 32 16 41L13 38C17 24 23 13 35 7Z', f) + ln('M14 40 33 11', 1.8) + ln('M22 28l-5-1.5M26 22l-5-1.5M28 26l4 .5M24 32l4 .5', 1.4);
P.bone = (f = '#f4f0e4') => g('rotate(-35 24 24)', p('M14 21h20v6H14Z', f) + c(12, 19.5, 4, f) + c(12, 28.5, 4, f) + c(36, 19.5, 4, f) + c(36, 28.5, 4, f) + p('M13 21.5h22v5H13Z', f, NS));
P.rock = (f = '#9a9284', s = 1) => g(`translate(24 25) scale(${s}) translate(-24 -25)`, p('M10 30 14 15 26 9 37 15 39 30 30 39H17Z', f) + p('M14 15 26 9 37 15 27 19Z', 'rgba(255,255,255,.35)', NS) + p('M30 39 39 30 33 27 27 32Z', 'rgba(0,0,0,.22)', NS));
P.spike = (f = '#b98ae0', x = 24, s = 1) => g(`translate(${x} 24) scale(${s}) translate(-24 -24)`, p('M24 6 32 40H16Z', f) + p('M24 6 27 40H24Z', 'rgba(255,255,255,.35)', NS));
P.drop = (f = '#4fb0ff') => p('M24 6S12 21 12 29a12 12 0 0 0 24 0C36 21 24 6 24 6Z', f) + ln('M17.5 30a6.5 6.5 0 0 0 4.5 6', 2, 'rgba(255,255,255,.8)');
P.flame = (f = '#ff7a2a', f2 = '#ffd34a') => p('M24 43c-8 0-13-5-13-12 0-6 4-9 6-14 2 2 3 4 3.5 7 1-6 4-12 9-16 0 7 8 12 8 22 0 8-6 13-13.5 13Z', f) + p('M24 39c-4 0-6-2.5-6-5.8 0-3.6 3-5.5 4-8.5 1.5 1.5 2 3.2 2.3 5 1.3-2.5 3-4.2 4.8-5.3.7 3 1.5 5 1.5 8.5 0 3.6-2.6 6.1-6.6 6.1Z', f2, NS);
P.bolt = (f = '#ffe14a') => p('M27 4 11 26h11l-4 18 19-24H26Z', f);
P.snow = (col = '#bff3ff') => os('M24 6v36M8.4 15l31.2 18M8.4 33l31.2-18', col, 3.4) + os('M19 9l5 4 5-4M19 39l5-4 5 4', col, 2.4);
P.cloud = (f = '#eef4fb') => p('M12 30a7 7 0 0 1 2-13.6A9 9 0 0 1 31 13a7.5 7.5 0 0 1 6.5 8A6 6 0 0 1 36 33H13Z', f);
P.coin = (x = 24, y = 24, r = 13) => c(x, y, r, '#ffd34a') + c(x, y, r * 0.7, 'none', `stroke="#c89212" stroke-width="2"`) + `<text x="${x}" y="${y + r * 0.42}" font-size="${r * 1.15}" font-family="Lilita One,Arial" font-weight="900" text-anchor="middle" fill="#a06a00" stroke="none">₽</text>`;
P.eye = (iris = '#3f9a46') => p('M4 24S12 12 24 12s20 12 20 12-8 12-20 12S4 24 4 24Z', W) + c(24, 24, 7.5, iris) + c(24, 24, 3, K, NS) + shine(21.5, 21.5, 1.8);
P.shuriken = (f = '#5ab8ff', s = 1) => g(`translate(24 24) scale(${s}) translate(-24 -24)`, p('M24 4 28 20 44 24 28 28 24 44 20 28 4 24 20 20Z', f) + c(24, 24, 4, '#e6f6ff'));
P.bomb = (f = '#3a3a48') => c(22, 28, 13, f) + p('M30 15l5-5', 'none', 'stroke-width="4"') + ln('M35 10c2-3 5-2 6 0', 2) + c(42, 9, 3, '#ffd34a', NS) + shine(17, 23, 3);
P.cannon = (f = '#5a6a7a') => p('M8 30 32 14 37 22 13 38Z', f) + c(11, 34, 6, '#8a6a4a') + c(11, 34, 2, K, NS) + p('M32 14l5 8 3-2-5-8Z', '#3a4450');
P.leaf = (f = '#5fd35a') => p('M8 40C8 22 18 9 40 8c0 20-11 32-32 32Z', f) + ln('M8 40 28 20', 2, '#2c8a2a') + ln('M18 30l-3-6M23 25l-2-7M22 31l7 1M27 26l7 0', 1.4, '#2c8a2a');
P.wave = (f = '#4fb0ff') => p('M4 38c4-14 14-24 26-24 6 0 10 4 10 9-4-3-9-2-11 2 6-1 10 3 10 8 0 3-2 5-5 5Z', f) + p('M30 23c4-2 8-1 10 1', 'none', 'stroke="#fff" stroke-width="2"');
P.ring = (r, col, w = 3, dash = '') => c(24, 24, r, 'none', `stroke="${col}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''}`);
P.burst = (f = '#ffb347', f2 = '#fff3c4', r1 = 20, r2 = 10) => { let d = ''; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? r2 : r1; d += (i ? 'L' : 'M') + (24 + Math.cos(a) * r).toFixed(1) + ' ' + (24 + Math.sin(a) * r).toFixed(1); } return p(d + 'Z', f) + c(24, 24, r2 * 0.6, f2, NS); };
P.skull = (f = '#f2efe6', eyes = K) => p('M24 8c-9 0-15 6-15 14 0 4.6 2 7.8 5 9.6V38h20v-6.4c3-1.8 5-5 5-9.6 0-8-6-14-15-14Z', f) + c(18, 22, 3.8, eyes) + c(30, 22, 3.8, eyes) + p('M24 27l-2 3.5h4Z', K) + ln('M20 38v-4M24 38v-4M28 38v-4', 1.8);
P.crownS = (y = 4, s = 1) => g(`translate(24 ${y}) scale(${s}) translate(-24 -4)`, p('M15 8 18 0l3 5 3-6 3 6 3-5 3 8Z', '#ffd34a', 'stroke-width="1.6"'));
P.speedLines = (x = 4) => ln(`M${x} 16h8M${x - 2} 24h10M${x} 32h8`, 2.6);
P.magnet = (s = 1) => g(`translate(24 24) scale(${s}) translate(-24 -24)`, p('M10 10h9v13a5 5 0 0 0 10 0V10h9v13a14 14 0 0 1-28 0Z', '#e3350d') + p('M10 10h9v6h-9ZM29 10h9v6h-9Z', '#dfe7f2'));
P.tent = (x, y, s, f) => g(`translate(${x} ${y}) scale(${s})`, p('M-10 8 0-10 10 8Z', f) + p('M-10 8 0-10 1 8Z', 'rgba(255,255,255,.25)', NS) + p('M-2 8 0 2 2 8Z', K, NS));
P.ship = (x, y, s, sail = '#fff') => g(`translate(${x} ${y}) scale(${s})`, p('M-14 2h28l-5 8h-18Z', '#9a6a3a') + p('M0 2V-16', 'none') + p('M1-15 12-1H1Z', sail) + p('M-1-12-9-1h8Z', sail));

// ---------- glifos ----------
const G = {
  // aves / viento
  feather: () => P.feather(),
  steelfeather: () => P.feather('#b9c6d8') + ln('M31 10l3-3', 2, W),
  wing: () => p('M5 31C9 15 25 8 43 10c-4 3-6 5-10 6 4 1 6 2 8 4-5 2-9 2-12 3 3 2 5 4 6 6-8 2-18 3-30 2Z', '#f4ead2') + ln('M9 29c8-2 16-6 22-12', 1.6),
  birdbold: () => p('M5 22c6-6 12-4 16 0 4-8 12-12 21-10-6 4-10 10-12 16-2 6-8 10-14 8-2-4 0-8 4-10-4-2-10-2-15-4Z', '#c8925a') + c(33, 16, 1.8, K, NS) + p('M41 12l5 1-5 2.5Z', '#ffb03a') + p('M42 12c-2-5-6-6-9-5', 'none', 'stroke="#e3350d" stroke-width="3"'),
  legendbird: () => p('M24 42C15 35 9 25 7 11c6 6 11 9 15 11-1-6 0-12 2-17 2 5 3 11 2 17 4-2 9-5 15-11-2 14-8 24-17 31Z', '#ff8a2a') + p('M24 35c-4-4-6-8-6-12 3 2 5 3 6 5 1-2 3-3 6-5 0 4-2 8-6 12Z', '#ffe14a', NS) + c(24, 15, 2, '#fff', NS),
  wind: () => os('M5 17h21a5 5 0 1 0-5-5', '#bfe8ff') + os('M5 31h27a5 5 0 1 1-5 5', '#fff') + os('M5 24h14', '#bfe8ff'),
  tornado: () => os('M8 9h32', '#d8e8f4', 4) + os('M12 17h25', '#d8e8f4', 4) + os('M16 25h17', '#d8e8f4', 4) + os('M20 33h10', '#d8e8f4', 4) + os('M23 40h4', '#d8e8f4', 4),
  gale: () => g('translate(-7 2) scale(.8)', G.tornado()) + g('translate(17 6) scale(.6)', G.tornado()) + g('translate(30 2) scale(.3)', P.leaf()),
  storm: () => p('M11 26a7 7 0 0 1 2-13.6A9 9 0 0 1 30 9a7.5 7.5 0 0 1 6.5 8A6 6 0 0 1 35 29H12Z', '#5a6478') + g('translate(9 14) scale(.6)', P.bolt()) + ln('M14 34l-3 6M33 34l-3 6', 2.4, '#8fd3ff'),
  eye: () => P.eye('#e8a23a'),
  crosshair: () => P.ring(15, K, 5) + P.ring(15, '#ff5a4a', 2.6) + os('M24 3v12M24 33v12M3 24h12M33 24h12', '#fff', 2.4) + c(24, 24, 2.5, '#ff5a4a'),
  talon: () => os('M14 8c-2 8 0 16 6 20M24 6c0 9 0 16 2 22M34 8c2 8 0 16-6 20', '#f2c23a', 3.5) + p('M14 28h20l-2 12H16Z', '#f2c23a'),
  dive: () => g('rotate(50 24 24)', p('M5 22c6-6 12-4 16 0 4-8 12-12 21-10-6 4-10 10-12 16-2 6-8 10-14 8-2-4 0-8 4-10-4-2-10-2-15-4Z', '#c8925a')) + ln('M6 6l7 7M4 14l6 6M14 4l6 6', 2.4),
  skyeye: () => { let r = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; r += `M${24 + Math.cos(a) * 17} ${24 + Math.sin(a) * 17}L${24 + Math.cos(a) * 22} ${24 + Math.sin(a) * 22}`; } return os(r, '#ffd34a', 3) + g('translate(24 24) scale(.72) translate(-24 -24)', P.eye('#4f9bff')); },
  // huesos
  bone: () => P.bone(),
  bonethick: () => g('translate(24 24) scale(1.15) translate(-24 -24)', P.bone('#ece4cc')),
  boomerang: () => p('M8 10c12 2 20 10 22 28l8-2C36 18 26 8 10 4Z', '#e8dcc0') + ln('M38 8a16 16 0 0 1 4 12', 2.4) + p('M42 22l-3-4h6Z', K),
  speedhit: () => g('translate(5 0)', P.bone()) + P.speedLines(4),
  bonecross: () => P.bone() + g('scale(-1 1) translate(-48 0)', P.bone()),
  bonedance: () => g('translate(24 24) scale(.8) translate(-24 -24)', P.bone()) + ln('M8 16a18 18 0 0 1 26-9', 2.4) + p('M35 3l1 7-7-1Z', K) + ln('M40 32a18 18 0 0 1-26 9', 2.4) + p('M13 45l-1-7 7 1Z', K),
  bonelong: () => g('rotate(-10 24 24) translate(24 24) scale(1.35 .85) translate(-24 -24)', P.bone()),
  club: () => p('M12 40 30 12a7 7 0 0 1 10 6L18 44Z', '#e8dcc0') + c(36, 13, 3, '#c8b890', NS) + ln('M14 41l4 3', 2),
  bonerush: () => g('rotate(-25 24 40)', P.bone()) + P.bone() + g('rotate(25 24 40)', P.bone()),
  skullhelm: () => p('M8 22c0-10 7-16 16-16s16 6 16 16l-4 2H12Z', '#8a5a3a') + p('M24 6l-3-5 8 3Z', '#e8dcc0') + P.skull().replace('M24 8c-9 0-15 6-15 14', 'M24 14c-9 0-15 4-15 12'),
  angryskull: () => G.skullhelm().replace(/<circle cx="18" cy="22" r="3.8" fill="#1a1206"/, '<circle cx="18" cy="24" r="3.8" fill="#ff3b3b"').replace(/<circle cx="30" cy="22" r="3.8" fill="#1a1206"/, '<circle cx="30" cy="24" r="3.8" fill="#ff3b3b"') + ln('M14 18l7 3M34 18l-7 3', 2.6),
  bonethrone: () => P.bone() + g('scale(-1 1) translate(-48 0)', P.bone()) + P.crownS(9, 1.4),
  // rocas y explosiones
  blastradius: () => P.ring(19, '#ffb347', 2.6, '4 3') + P.ring(13, '#ffd34a', 2.6, '3 3') + g('translate(24 24) scale(.45) translate(-24 -24)', P.bomb()),
  boulder: () => P.rock('#8a8274', 1.1),
  selfdestruct: () => P.rock('#9a9284', .9) + ln('M18 22l4 2M30 22l-4 2', 2.6) + p('M19 31q5-4 10 0', 'none') + g('translate(26 -4) scale(.45)', P.burst()),
  explosion: () => P.burst('#ff8a2a', '#fff3c4', 22, 12) + g('translate(24 24) scale(.55) translate(-24 -24)', P.burst('#ffd34a', '#fff', 20, 11)),
  golembomb: () => P.burst('#ff6a2a', '#fff3c4', 22, 13) + g('translate(24 26) scale(.55) translate(-24 -25)', P.rock('#6a6258')) + c(24, 25, 3, '#ffd34a', NS),
  rockthrow: () => g('translate(10 10) scale(.6)', P.rock()) + ln('M6 40C10 26 18 20 26 20', 2.4, K) + ln('M6 40C10 26 18 20 26 20', 1, '#fff'),
  rocks: () => g('translate(-6 4) scale(.6)', P.rock()) + g('translate(16 10) scale(.5)', P.rock('#a8a090')) + g('translate(6 -4) scale(.55)', P.rock('#8a8274')),
  avalanche: () => p('M2 42 18 14 26 26 32 18 46 42Z', '#c8bfae') + p('M18 14 14 22 20 20 24 24Z', W, NS) + g('translate(24 0) scale(.4)', P.rock()) + g('translate(30 12) scale(.32)', P.rock()),
  landslide: () => p('M2 44V10l42 34Z', '#a88a5a') + g('translate(8 8) scale(.42)', P.rock()) + g('translate(20 20) scale(.36)', P.rock()) + ln('M6 4l6 6M14 2l4 4', 2.2),
  quake: () => p('M4 30h40v14H4Z', '#a88a5a') + ln('M24 30l-4 6 5 3-3 5', 2.4) + os('M6 20q4-6 8 0t8 0 8 0 8 0', '#ffd34a', 2.6) + os('M10 12q3-4 6 0t6 0 6 0', '#ffd34a', 2),
  range: () => P.ring(19, '#fff', 2.6, '4 3') + P.ring(12, '#8fd3ff', 3) + c(24, 24, 4, '#ff5a4a'),
  wheel: () => c(24, 24, 14, '#9a9284') + p('M24 10a14 14 0 0 1 14 14H24Z', 'rgba(255,255,255,.25)', NS) + ln('M24 14v20M14 24h20', 2) + ln('M4 30c2 6 6 10 12 12M44 18c-2-6-6-10-12-12', 2.4),
  stunrock: () => P.rock('#9a9284', .85) + g('translate(4 -8) scale(.35)', G.star()) + g('translate(28 -10) scale(.3)', G.star()) + g('translate(32 6) scale(.25)', G.star()),
  launcher: () => g('translate(14 14) scale(.6)', P.rock()) + p('M4 44l10-10 4 4-10 10Z', '#ff8a2a') + p('M6 46l6-6', 'none', 'stroke="#ffd34a" stroke-width="2"'),
  megapunch: () => p('M10 22v-5a3.5 3.5 0 0 1 7 0v-2a3.5 3.5 0 0 1 7 0v1a3.5 3.5 0 0 1 7 0v2a3.5 3.5 0 0 1 7 1.5V30c0 8-6 14-14 14h-2c-7 0-12-5-12-12v-5a3 3 0 0 1 6 0', '#ffcf9a') + ln('M3 8l5 5M8 3l3 6M2 16l6 1', 2.4),
  star: () => p('M24 3l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 18l14-2Z', '#ffd34a'),
  // púas / conchas / hielo
  spike: () => P.spike(),
  spikes: () => P.spike('#9aa3ad', 14, .7) + P.spike('#b8c0ca', 34, .7) + P.spike('#c8d0da', 24, .85),
  spikering: () => { let r = ''; for (let i = 0; i < 8; i++) r += g(`rotate(${i * 45} 24 24)`, p('M24 2 28 12H20Z', '#b98ae0')); return r + c(24, 24, 11, '#e0c8f4') + c(24, 24, 5, '#8a5ab0'); },
  infernoshell: () => G.shell2() + g('translate(14 -2) scale(.42)', P.flame()) + g('translate(2 4) scale(.3)', P.flame()) + g('translate(32 6) scale(.3)', P.flame()),
  shell2: () => p('M6 30C6 16 14 8 24 8s18 8 18 22c-6 6-30 6-36 0Z', '#b98ae0') + ln('M24 8v26M15 11l3 22M33 11l-3 22', 1.6) + e(24, 32, 18, 4, '#8a5ab0'),
  speed: () => os('M8 10l12 14L8 38M22 10l12 14-12 14', '#fff', 4),
  spray: () => g('rotate(-20 24 24)', P.spike('#b98ae0', 24, .55)) + g('rotate(0 24 24) translate(10 0)', P.spike('#b98ae0', 24, .55)) + g('rotate(20 24 24) translate(-10 0)', P.spike('#b98ae0', 24, .55)),
  nail: () => g('rotate(45 24 24)', p('M20 4h8v4h-2v26l-2 10-2-10V8h-2Z', '#b8c0ca') + p('M23 8h1v26h-1Z', W, NS)),
  spikestorm: () => { let r = ''; for (const [x, y] of [[10, 8], [24, 4], [36, 12], [16, 22], [30, 24], [22, 36]]) r += g(`translate(${x - 24} ${y - 22}) rotate(160 24 24) scale(1)`, P.spike('#b98ae0', 24, .38)); return r; },
  cloyster: () => G.shell2() + c(24, 24, 6, '#3a2a4a') + shine(22, 22, 2) + P.spike('#c8a0f0', 8, .35) + P.spike('#c8a0f0', 40, .35),
  spikelong: () => g('rotate(90 24 24) translate(24 24) scale(.7 1.25) translate(-24 -24)', P.spike()),
  shieldbreak: () => p('M24 4 40 10v12c0 10-7 17-16 21-9-4-16-11-16-21V10Z', '#5aa0f0') + ln('M24 4l-3 10 6 6-5 8 4 8', 2.6, K) + ln('M24 4l-3 10 6 6-5 8 4 8', 1, '#fff'),
  icecannon: () => P.cannon('#6a8aa8') + g('translate(28 -2) rotate(55) scale(.35)', p('M0 0 8 30-8 30Z', '#bff3ff')),
  iciclerain: () => p('M10 4 16 4 13 26Z', '#bff3ff') + p('M21 6 29 6 25 40Z', '#d8f8ff') + p('M33 4 39 4 36 28Z', '#bff3ff'),
  frost: () => P.snow(),
  frostbreath: () => g('translate(-6 -4) scale(.8)', P.cloud('#d8ecff')) + g('translate(26 26) scale(.35)', P.snow()) + g('translate(8 30) scale(.28)', P.snow()),
  snowcloud: () => g('translate(0 -6)', P.cloud()) + c(14, 38, 2.4, W) + c(24, 42, 2.4, W) + c(34, 38, 2.4, W) + c(19, 34, 1.8, W) + c(30, 34, 1.8, W),
  glacier: () => p('M2 42 16 12 24 22 30 14 46 42Z', '#bfe6ff') + p('M16 12 12 26 20 24 24 22Z', W, NS) + p('M30 14 28 28 36 26Z', '#e8f8ff', NS),
  iceage: () => c(24, 24, 18, '#8fd3ff') + p('M10 20c6 2 10-4 16-2s6 8 14 6', 'none', 'stroke="#fff" stroke-width="2.4"') + g('translate(24 24) scale(.55) translate(-24 -24)', P.snow('#fff')),
  permafrost: () => p('M4 26h40v18H4Z', '#a88a5a') + p('M4 20h40v8H4Z', '#bfe6ff') + ln('M10 32l4 4M28 34l6-3', 1.8) + p('M10 20l3-8 3 8M30 20l3-10 3 10', '#d8f8ff'),
  snowdrift: () => p('M2 42c4-10 10-14 16-12 4-8 12-10 18-4 6 0 10 6 10 16Z', '#f4faff') + p('M8 38c4-4 8-4 10-2', 'none', 'stroke="#bcd0e2" stroke-width="2"'),
  hail: () => c(14, 14, 6, '#e8f8ff') + c(32, 18, 7, '#d8f0ff') + c(20, 34, 6, '#e8f8ff') + ln('M8 6l3 3M26 8l3 3M14 26l3 3', 2.2, '#8fd3ff'),
  iceblade: () => g('rotate(45 24 24)', p('M24 2 30 10 28 34H20L18 10Z', '#bff3ff') + p('M24 2l1 32h3L30 10Z', 'rgba(255,255,255,.5)', NS) + p('M14 34h20v4H14Z', '#5a7aa8') + p('M21 38h6v8h-6Z', '#8a6a4a')),
  glacialera: () => p('M8 40 14 14 20 26 24 6 30 24 35 12 40 40Z', '#bff3ff') + p('M24 6l-2 22 8-4Z', W, NS) + p('M14 14l-2 18 6-4Z', '#e8f8ff', NS),
  thinice: () => e(24, 26, 20, 14, '#cfeeff') + ln('M10 24l8 2 4-6 6 8 8-2M22 20l-2-6M28 28l2 8', 1.8, '#5a8ab0'),
  iceshard: () => p('M12 40 18 8 30 4 36 30 26 44Z', '#bff3ff') + p('M18 8 30 4 24 26Z', W, NS),
  blizzard: () => ln('M8 24a16 16 0 1 1 16 16', 5, K) + ln('M8 24a16 16 0 1 1 16 16', 2.6, '#bff3ff') + g('translate(24 24) scale(.45) translate(-24 -24)', P.snow('#fff')),
  icefang: () => p('M8 8c10 0 18 2 20 10l-10 26L12 18Z', '#e8f8ff') + p('M40 8c-6 0-10 2-11 8l6 18 6-16Z', '#bff3ff'),
  // lodo / veneno
  acid: () => P.drop('#7ad65a') + c(20, 30, 2.4, '#c8f5b8', NS) + c(27, 24, 1.6, '#c8f5b8', NS) + c(36, 8, 3, '#7ad65a') + c(12, 12, 2, '#7ad65a'),
  corrosive: () => p('M6 30h36v12H6Z', '#9aa3ad') + p('M18 30q3 6 6 0t6 0', '#7ad65a') + g('translate(12 -6) scale(.55)', P.drop('#7ad65a')),
  sludgebomb: () => c(24, 22, 14, '#a15ad1') + p('M14 32c0 6-2 8 0 10s3-4 3-10M28 34c0 4 1 6 3 6s1-4-1-8', '#a15ad1') + shine(19, 16, 3.4) + c(29, 24, 2, '#e0b6ff', NS),
  dissolve: () => p('M18 4h12v4h-2v10l10 18c2 4 0 8-4 8H14c-4 0-6-4-4-8l10-18V8h-2Z', '#e8f0f8') + p('M14 30h20l4 6c1 3 0 6-4 6H14c-4 0-5-3-4-6Z', '#7ad65a', NS) + c(22, 34, 2, '#c8f5b8', NS) + c(28, 38, 1.5, '#c8f5b8', NS),
  toxicskull: () => P.skull('#c8f5b8', '#7a3ad6'),
  slime: () => p('M6 40c0-12 6-22 12-26 2-6 10-8 12-2 8 4 12 14 12 28Z', '#a15ad1') + c(19, 26, 3.4, W) + c(30, 26, 3.4, W) + c(19, 26, 1.6, K, NS) + c(30, 26, 1.6, K, NS) + p('M20 34q5 3 10 0', 'none'),
  mud: () => p('M6 40c0-12 6-22 12-26 2-6 10-8 12-2 8 4 12 14 12 28Z', '#8a6a4a') + shine(16, 22, 3) + c(30, 30, 2.4, '#6a4a2a', NS),
  puddle: () => e(24, 30, 20, 11, '#a15ad1') + e(24, 30, 12, 6, 'none', 'stroke="#e0b6ff" stroke-width="1.8"') + e(24, 30, 5, 2.4, 'none', 'stroke="#e0b6ff" stroke-width="1.6"'),
  mudsea: () => P.wave('#a15ad1') + p('M2 44h44', 'none', 'stroke="#7a3ad6" stroke-width="3"'),
  slimeburst: () => c(24, 24, 8, '#a15ad1') + c(9, 12, 4, '#a15ad1') + c(39, 10, 4.5, '#a15ad1') + c(40, 36, 3.5, '#a15ad1') + c(8, 36, 4, '#a15ad1') + ln('M13 15l5 4M35 13l-5 5M37 33l-5-4M11 33l6-4', 2),
  mudcannon: () => P.cannon('#6a5a7a') + c(38, 10, 6, '#a15ad1'),
  deluge: () => p('M10 22a7 7 0 0 1 2-13.6A9 9 0 0 1 29 5a7.5 7.5 0 0 1 6.5 8A6 6 0 0 1 34 25H11Z', '#8a6aa8') + ln('M12 30l-3 8M20 30l-3 10M28 30l-3 8M36 30l-3 10', 2.8, '#a15ad1'),
  mudwave: () => P.wave('#8a5ab0'),
  // agua
  waterjet: () => os('M4 30c10 0 16-10 28-12', '#4fb0ff', 6) + c(38, 16, 5, '#8fdcff') + c(42, 26, 3, '#8fdcff') + c(34, 8, 2.4, '#8fdcff'),
  heavydrop: () => g('translate(24 22) scale(1.1) translate(-24 -24)', P.drop('#2f7fe0')) + p('M14 42h20v4H14Z', '#5a6a7a'),
  hydrocannon: () => P.cannon('#3a6aa8') + os('M38 12c4-2 6-6 6-8', '#8fdcff', 3) + c(42, 18, 3, '#8fdcff'),
  dragondance: () => c(24, 24, 18, '#7a5ad6') + p('M24 6a9 9 0 0 1 0 18 9 9 0 0 0 0 18 18 18 0 0 1 0-36Z', '#4fb0ff', NS) + c(24, 15, 3, '#4fb0ff', NS) + c(24, 33, 3, '#7a5ad6', NS),
  kingcrown: () => p('M6 16l9 8 9-14 9 14 9-8-4 22H10Z', '#ffd34a') + g('translate(24 30) scale(.32) translate(-24 -24)', P.drop()) + p('M10 38h28', 'none'),
  nighteye: () => p('M30 6a18 18 0 1 0 12 30A15 15 0 0 1 30 6Z', '#ffe9a0') + g('translate(18 24) scale(.45) translate(-24 -24)', P.eye('#3a6aa8')),
  shrapnel: () => p('M8 10 16 8 14 16Z', '#9aa3ad') + p('M28 6 36 10 30 14Z', '#b8c0ca') + p('M18 22 26 20 24 28Z', '#9aa3ad') + p('M34 24 42 26 36 32Z', '#b8c0ca') + p('M10 32 18 34 12 40Z', '#9aa3ad') + p('M26 36 32 38 26 44Z', '#b8c0ca'),
  sniper: () => P.ring(16, '#fff', 3) + os('M24 4v10M24 34v10M4 24h10M34 24h10', '#ff5a4a', 2) + c(24, 24, 3, '#ff5a4a') + P.ring(8, K, 1.4),
  ink: () => p('M24 8c4 0 4 6 8 6s6-4 8 0-2 6 0 10 6 6 2 10-6 0-8 4-2 8-6 8-4-6-8-6-6 4-8 0 2-6-2-8-8-2-6-6 6-4 6-8-6-8-2-10 6 2 8-2 2-8 6-8Z', '#2a2a3a') + shine(20, 18, 2.4),
  watergun: () => c(10, 24, 4, '#4fb0ff') + c(22, 22, 5, '#4fb0ff') + c(36, 20, 6.5, '#4fb0ff') + shine(34, 18, 2),
  tsunami: () => P.wave('#2f8fe0') + p('M4 44h40', 'none', 'stroke="#4fb0ff" stroke-width="3"'),
  trident: () => p('M22 18h4v26h-4Z', '#ffd34a') + p('M12 6l4 14h16l4-14-5 8-3-10-4 10-4-10-3 10Z', '#ffd34a'),
  bubble: () => c(18, 28, 11, 'rgba(143,220,255,.55)') + c(33, 16, 7, 'rgba(143,220,255,.55)') + c(36, 34, 4.5, 'rgba(143,220,255,.55)') + shine(14, 24, 3) + shine(31, 13, 2),
  radar: () => p('M8 32a20 20 0 0 1 28-24Z', '#dfe7f2') + ln('M22 20l12-12', 2.4) + c(35, 7, 3, '#ff5a4a') + p('M18 30h8l2 12h-12Z', '#5a6a7a') + ln('M38 16a8 8 0 0 1 2 8M42 12a14 14 0 0 1 3 12', 2, '#4fb0ff'),
  twincannon: () => g('translate(0 -7)', P.cannon('#3a6aa8')) + g('translate(4 5)', P.cannon('#2f5a90')),
  leviathan: () => p('M6 30c0-12 8-20 18-20s18 8 18 20Z', '#3a8a5a') + ln('M24 10v20M14 14l4 16M34 14l-4 16', 1.6) + p('M12 10l-6-6 4-2 6 6ZM36 10l6-6-4-2-6 6Z', '#5a6a7a') + p('M4 30h40v6H4Z', '#c8a05a'),
  whirlpool: () => ln('M24 24m-3 0a3 3 0 1 1 6 0 7 7 0 1 1-14 0 11 11 0 1 1 22 0 15 15 0 1 1-30 0', 6, K) + ln('M24 24m-3 0a3 3 0 1 1 6 0 7 7 0 1 1-14 0 11 11 0 1 1 22 0 15 15 0 1 1-30 0', 3, '#4fb0ff'),
  current: () => os('M6 16c8-6 16 6 26 0', '#4fb0ff', 3) + p('M32 11l8 3-6 6Z', '#4fb0ff') + os('M6 32c8-6 16 6 26 0', '#8fdcff', 3) + p('M32 27l8 3-6 6Z', '#8fdcff'),
  tidalwave: () => g('translate(-6 4) scale(.8)', P.wave('#4fb0ff')) + g('translate(12 -2) scale(.75)', P.wave('#2f8fe0')),
  eternalrain: () => P.cloud('#8fa8c8') + ln('M12 36l-2 6M18 36l-2 8M24 36l-2 6M30 36l-2 8M36 36l-2 6', 2.6, '#4fb0ff'),
  shell: () => p('M6 28c0-12 8-20 18-20s18 8 18 20Z', '#3a8a5a') + p('M18 14h12l4 8-4 6H18l-4-6Z', '#5aae7a') + ln('M18 14l-6-4M30 14l6-4M14 22H6M34 22h8', 1.6) + p('M4 28h40v6H4Z', '#e8d08a'),
  aquajet: () => g('translate(4 0)', P.drop('#4fb0ff')) + P.speedLines(2),
  aquatail: () => p('M8 40c10-2 16-10 18-22l-6-12 10 6 12-6-6 12c-2 14-12 22-28 22Z', '#4fb0ff') + shine(20, 26, 2.4),
  supremecannon: () => p('M4 30 32 10 40 22 12 42Z', '#3a6aa8') + p('M14 23l5 8M22 18l5 8', 'none', 'stroke="#ffd34a" stroke-width="3"') + c(9, 37, 7, '#8a6a4a') + c(37, 14, 4, '#8fdcff'),
  // magikarp
  tackle: () => P.burst('#ffffff', '#ffd34a', 20, 9) + ln('M4 6l6 6M2 16l7 2M10 2l3 7', 2.4),
  flail: () => p('M8 26c4-10 14-14 24-10l8-6-2 10 2 10-8-6c-10 4-20 2-24-8Z', '#ff8a4a') + c(15, 22, 2.4, W) + c(15, 22, 1, K, NS) + ln('M4 10q4 4 0 8M44 34q-4 4 0 8', 2),
  hyperbeam: () => c(10, 24, 8, '#ffe14a') + p('M14 18h30v12H14Z', '#ffb347') + p('M14 21h30v6H14Z', '#fff6c8', NS) + e(18, 24, 3, 9, 'none', 'stroke="#fff" stroke-width="2"'),
  dragonrage: () => P.flame('#3a8fe0', '#bfe8ff'),
  gyarados: () => p('M6 40c4-12 10-20 20-22-4-4-4-10 2-14 8 0 14 6 14 14 0 10-8 16-16 22Z', '#3a6ad8') + p('M30 8l6-6 2 8M22 10l-6-6 0 8', '#ffd34a') + c(30, 14, 2.4, '#ff3b3b') + p('M24 22l8 2-8 3Z', W),
  goldscale: () => p('M24 6c10 0 16 8 16 18-4 12-12 18-16 20-4-2-12-8-16-20 0-10 6-18 16-18Z', '#ffd34a') + p('M12 22c6 4 18 4 24 0M14 32c6 4 14 4 20 0', 'none', 'stroke="#c89212" stroke-width="2"') + shine(18, 14, 3),
  ship: () => P.ship(24, 28, 1.3),
  goldship: () => P.ship(24, 28, 1.3, '#ffd34a') + c(38, 10, 5, '#ffd34a'),
  fleet: () => P.ship(15, 26, .9) + P.ship(32, 32, 1, '#ffd34a'),
  seaking: () => P.wave('#2f8fe0') + P.crownS(4, 1.3),
  waterfall: () => p('M8 4h32v6H8Z', '#8a8274') + os('M14 10v28M24 10v32M34 10v28', '#4fb0ff', 4) + e(24, 42, 18, 4, '#bfe8ff'),
  hook: () => ln('M24 2v24a8 8 0 1 1-12 0', 5, K) + ln('M24 2v24a8 8 0 1 1-12 0', 2.6, '#b8c0ca') + p('M12 26l-4 6 6-2Z', '#b8c0ca'),
  twinjet: () => os('M4 18c10 0 18-6 30-6', '#4fb0ff', 4) + os('M4 32c10 0 18 6 30 6', '#4fb0ff', 4) + c(40, 12, 4, '#8fdcff') + c(40, 38, 4, '#8fdcff'),
  // eléctrico / imán
  spark: () => { let r = ''; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; r += `M${24 + Math.cos(a) * 8} ${24 + Math.sin(a) * 8}L${24 + Math.cos(a) * (i % 2 ? 15 : 21)} ${24 + Math.sin(a) * (i % 2 ? 15 : 21)}`; } return os(r, '#ffe14a', 2.6) + c(24, 24, 7, '#fff36b'); },
  thunderwave: () => os('M4 14l8 6 8-6 8 6 8-6 8 6', '#ffe14a', 3) + os('M4 28l8 6 8-6 8 6 8-6 8 6', '#ffe14a', 3),
  chainbolt: () => c(8, 10, 4, '#ffe14a') + c(40, 18, 4, '#ffe14a') + c(16, 40, 4, '#ffe14a') + os('M8 10l14 4-4 4 22 0M40 18l-10 8 4 2-18 12', '#fff36b', 2.4),
  electrocannon: () => P.cannon('#5a6a7a') + c(38, 12, 7, '#fff36b') + g('translate(31 5) scale(.3)', P.bolt()),
  magnezone: () => c(24, 22, 12, '#9aa3ad') + c(24, 22, 5, W) + c(24, 22, 2.4, K, NS) + g('translate(-14 14) scale(.45)', P.magnet()) + g('translate(30 14) scale(.45)', P.magnet()) + p('M24 6v-4', 'none', 'stroke-width="3"') + c(24, 3, 2.4, '#ffe14a'),
  magnet: () => P.magnet(),
  levitate: () => g('translate(0 6) scale(.85)', P.magnet()) + os('M6 18V6M42 18V6', '#8fd3ff', 2.4) + p('M2 8l4-5 4 5ZM38 8l4-5 4 5Z', '#8fd3ff'),
  magnetfield: () => P.magnet(.7) + ln('M6 30a18 18 0 0 1 0-12M42 30a18 18 0 0 0 0-12M2 34a24 24 0 0 1 0-20M46 34a24 24 0 0 0 0-20', 2.2, '#8fd3ff'),
  magnetbomb: () => P.bomb('#5a5a6a') + g('translate(12 14) scale(.4)', P.magnet()),
  magstorm: () => G.storm().replace(/<g transform="translate\(9 14\) scale\(\.6\)">.*?<\/g>/, '') + g('translate(12 10) scale(.5)', P.magnet()),
  lockon: () => ln('M6 16V6h10M32 6h10v10M42 32v10H32M16 42H6V32', 3.4, K) + ln('M6 16V6h10M32 6h10v10M42 32v10H32M16 42H6V32', 1.6, '#ff5a4a') + c(24, 24, 6, '#ff5a4a') + c(24, 24, 2, W, NS),
  cannonspeed: () => g('translate(6 0)', P.cannon()) + P.speedLines(4),
  gauss: () => p('M4 20h34v8H4Z', '#5a6a7a') + p('M38 18h6v12h-6Z', '#3a4450') + e(12, 24, 3, 8, '#8fd3ff') + e(22, 24, 3, 8, '#8fd3ff') + e(32, 24, 3, 8, '#8fd3ff'),
  // psíquico / fuego
  shadowball: () => c(24, 24, 16, '#3a1a5a') + p('M14 18a12 12 0 0 1 18-4', 'none', 'stroke="#c08aff" stroke-width="3"') + c(19, 25, 2.6, '#ff6ad5', NS) + c(29, 25, 2.6, '#ff6ad5', NS),
  psybeam: () => c(8, 24, 6, '#ff7ad9') + e(20, 24, 4, 10, 'none', 'stroke="#ff7ad9" stroke-width="3"') + e(30, 24, 4, 13, 'none', 'stroke="#c08aff" stroke-width="3"') + e(40, 24, 4, 16, 'none', 'stroke="#8fd3ff" stroke-width="3"'),
  psycharge: () => c(24, 24, 11, '#ff7ad9') + shine(20, 20, 3) + ln('M24 2v6M24 40v6M2 24h6M40 24h6M9 9l4 4M35 35l4 4M39 9l-4 4M13 35l-4 4', 2.4, '#ff7ad9'),
  psystrike: () => P.burst('#ff7ad9', '#fff', 21, 11) + c(24, 24, 5, '#c08aff', NS),
  alakazam: () => g('rotate(-30 24 24)', p('M22 20h4v24h-4Z', '#c8ccd8') + e(24, 12, 6, 9, '#dfe3ee')) + g('rotate(30 24 24)', p('M22 20h4v24h-4Z', '#c8ccd8') + e(24, 12, 6, 9, '#dfe3ee')),
  wisp: () => p('M24 44c-8 0-12-6-12-12 0-8 8-12 8-24 6 6 16 12 16 24 0 6-4 12-12 12Z', '#8fd3ff') + p('M24 40c-4 0-6-3-6-6 0-4 4-6 4-12 3 3 8 6 8 12 0 3-2 6-6 6Z', '#e8f8ff', NS) + c(20, 32, 1.6, '#3a6aa8', NS) + c(27, 32, 1.6, '#3a6aa8', NS),
  flamethrower: () => g('translate(10 0) rotate(90 24 24) scale(.7)', P.flame()) + g('translate(-6 4) rotate(90 24 24) scale(.45)', P.flame()) + c(4, 26, 3, '#ff7a2a'),
  teleport: () => e(24, 30, 18, 8, '#c08aff') + e(24, 30, 11, 4.5, '#3a1a5a', NS) + ln('M12 26V10M24 22V4M36 26V10', 2.2, '#ff7ad9') + c(12, 8, 2, '#fff', NS) + c(36, 8, 2, '#fff', NS) + c(24, 3, 2, '#fff', NS),
  fireball: () => p('M4 8c10 4 18 8 22 14', 'none', 'stroke="#ffb347" stroke-width="6"') + c(30, 28, 12, '#ff7a2a') + c(30, 28, 6, '#ffd34a', NS) + shine(26, 24, 2),
  inferno: () => g('translate(-9 4) scale(.75)', P.flame()) + g('translate(9 4) scale(.75)', P.flame()) + g('translate(0 -2) scale(.95)', P.flame('#e3350d', '#ffb347')),
  thirdeye: () => p('M24 4 44 40H4Z', '#8a5ad6') + g('translate(24 28) scale(.48) translate(-24 -24)', P.eye('#ff7ad9')),
  mindeye: () => p('M4 24S12 12 24 12s20 12 20 12-8 12-20 12S4 24 4 24Z', W) + c(24, 24, 8, '#ff7ad9') + ln('M24 24m-1 0a1 1 0 1 1 2 0 3 3 0 1 1-6 0 5 5 0 1 1 10 0', 1.6, W),
  band: () => p('M4 20c12-4 28-4 40 0v10c-12-4-28-4-40 0Z', '#e3350d') + p('M36 22l8 14-6-2-2 6-4-14Z', '#e3350d') + c(24, 24, 4, '#ffd34a'),
  psytotal: () => P.ring(19, '#ff7ad9', 3) + P.ring(12, '#c08aff', 3) + c(24, 24, 6, '#fff'),
  brain: () => p('M14 36c-6 0-10-5-8-10-3-4 0-10 4-10 0-6 6-9 10-6 3-3 8-3 10 0 4-3 10 0 10 6 4 0 7 6 4 10 2 5-2 10-8 10Z', '#ffa8d8') + ln('M24 12v24M16 18c2 2 2 5 0 7M32 18c-2 2-2 5 0 7M14 30c3 0 5 1 6 3M34 30c-3 0-5 1-6 3', 1.6),
  // ninja
  shuriken: () => P.shuriken('#9aa3ad'),
  watershuriken: () => P.shuriken('#4fb0ff') + c(24, 24, 2, '#fff', NS),
  giantshuriken: () => P.shuriken('#4fb0ff', 1.15) + P.ring(8, '#fff', 2),
  ninjamaster: () => c(24, 24, 15, '#2a3a5a') + p('M8 20h32v8H8Z', '#e8dcc8') + p('M14 22l6 2-6 2ZM34 22l-6 2 6 2Z', K) + p('M38 20l8-4-2 6 4 2Z', '#2a3a5a'),
  decoy: () => p('M12 18h24v24H12Z', '#a8763a') + e(24, 18, 12, 4, '#d8b080') + e(24, 18, 6, 2, 'none', 'stroke="#a8763a" stroke-width="1.6"') + ln('M18 26v12M30 24v14', 1.6),
  counter: () => os('M8 14h22a8 8 0 0 1 0 16H14', '#fff', 3) + p('M16 24l-8 6 8 6Z', '#fff') + g('translate(26 0) scale(.4)', P.shuriken('#4fb0ff')),
  smokebomb: () => c(16, 26, 10, '#c8ccd8') + c(30, 22, 12, '#dfe3ee') + c(26, 34, 9, '#b8bcc8') + g('translate(-2 -6) scale(.4)', P.bomb()),
  clone: () => g('translate(-8 2) scale(.8)', G.ninjamaster()) + g('translate(12 6) scale(.7)', G.ninjamaster()),
  ghost: () => p('M10 42V22a14 14 0 0 1 28 0v20l-5-4-5 4-4-4-5 4-4-4Z', '#dfe3ff') + c(19, 22, 2.6, K, NS) + c(29, 22, 2.6, K, NS),
  bomb: () => P.bomb(),
  stickybomb: () => P.bomb('#3a3a48') + p('M10 36c0 4-2 6 0 8s4-2 4-6M26 40c0 3 1 5 3 5s1-3-1-6', '#7ad65a'),
  ninjabomb: () => P.bomb('#2a3a5a') + p('M10 24h24v5H10Z', '#e3350d', NS),
  supremeshuriken: () => P.burst('#ffd34a', '#fff3c4', 22, 15) + P.shuriken('#4fb0ff', .9),
  // planta
  leaf: () => P.leaf(),
  magicleaf: () => P.leaf('#8fe07a') + g('translate(28 22) scale(.3)', G.star()) + g('translate(2 2) scale(.25)', G.star()),
  vine: () => os('M6 42c6-10 2-18 10-24s16 0 22-12', '#5fb83a', 4) + g('translate(8 8) scale(.35)', P.leaf()) + g('translate(-2 22) scale(.3)', P.leaf()),
  bigplant: () => { let r = ''; for (let i = 0; i < 6; i++) r += g(`rotate(${i * 60} 24 24)`, e(24, 11, 6, 10, '#ff7fb0')); return r + c(24, 24, 7, '#ffd34a'); },
  flowerking: () => G.bigplant() + P.crownS(3, 1.1),
  sun: () => { let r = ''; for (let i = 0; i < 12; i++) r += g(`rotate(${i * 30} 24 24)`, p('M24 2l3 8h-6Z', '#ffb347')); return r + c(24, 24, 11, '#ffd34a') + shine(20, 20, 3); },
  windblade: () => p('M6 38C14 18 28 8 44 6 34 14 26 24 22 40Z', '#d8f0e0') + p('M10 34C18 20 28 12 40 8', 'none', 'stroke="#5fb83a" stroke-width="1.6"'),
  solarbeam: () => g('translate(-10 -10) scale(.6)', G.sun()) + p('M18 18l26 26-6 4-24-28Z', '#fff36b') + p('M20 18l24 24', 'none', 'stroke="#fff" stroke-width="2"'),
  solarstorm: () => G.sun() + os('M4 44c6-4 10-10 12-16M44 44c-6-4-10-10-12-16', '#ff7a2a', 3),
  gaia: () => c(24, 24, 18, '#4fb0ff') + p('M10 16c6-2 8 4 14 2s6-8 12-4c2 6-4 8-2 12s-6 10-12 6-4-8-10-8-6-4-2-8Z', '#5fd35a', NS) + g('translate(26 -4) scale(.45)', P.leaf()),
  lasso: () => e(26, 18, 14, 10, 'none', 'stroke="#1a1206" stroke-width="6"') + e(26, 18, 14, 10, 'none', 'stroke="#7ad65a" stroke-width="3"') + os('M14 24c-4 6-6 12-8 20', '#7ad65a', 3),
  poisonpowder: () => { let r = ''; for (const [x, y, s] of [[14, 16, 4], [26, 10, 3], [34, 20, 4.5], [20, 28, 5], [32, 34, 3.5], [12, 36, 3], [40, 8, 2.4]]) r += c(x, y, s, '#c08aff'); return r; },
  sleep: () => p('M30 6a16 16 0 1 0 12 26A13 13 0 0 1 30 6Z', '#ffe9a0') + `<text x="30" y="20" font-size="12" font-family="Lilita One,Arial" fill="#8fd3ff" stroke="${K}" stroke-width="1" font-weight="900">z</text><text x="37" y="12" font-size="9" font-family="Lilita One,Arial" fill="#8fd3ff" stroke="${K}" stroke-width=".8" font-weight="900">z</text>`,
  drain: () => P.leaf('#5fd35a') + p('M30 40c-6-4-10-7-10-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 4-4 7-6 11Z', '#ff4f6a'),
  spores: () => p('M8 26a16 12 0 0 1 32 0Z', '#e3350d') + c(16, 20, 2.4, W, NS) + c(27, 16, 3, W, NS) + c(33, 22, 2, W, NS) + p('M20 26h8v14h-8Z', '#f2ead8') + c(10, 10, 2, '#ffd34a') + c(38, 8, 2.4, '#ffd34a') + c(24, 6, 1.8, '#ffd34a'),
  // dragón
  dragonbeam: () => g('rotate(-20 24 24)', p('M4 20h40v8H4Z', '#ffb347') + p('M4 22.5h40v3H4Z', '#fff3c4', NS)) + c(8, 30, 6, '#7a5ad6'),
  dragonpulse: () => P.ring(20, '#ffb347', 3) + P.ring(13, '#ff8a2a', 3) + c(24, 24, 6, '#ffe0a0'),
  cyclone: () => g('translate(0 0)', G.tornado().replace(/#d8e8f4/g, '#ffc48a')),
  dragonite: () => p('M4 32C8 16 22 6 44 8c-6 4-8 8-10 12 4 0 6 2 8 4-6 2-10 2-14 2 2 2 4 4 4 8-10 2-20 0-28-2Z', '#f2a03a') + p('M10 30c8-4 16-10 22-18', 'none', 'stroke="#c87a1a" stroke-width="1.6"') + P.crownS(5, .8),
  aerial: () => os('M4 40C16 34 26 22 32 8', '#fff', 4) + p('M26 10l8-8 2 12Z', '#fff') + os('M14 44c8-4 14-10 18-16', '#bfe8ff', 2.4),
  claw: () => os('M10 8l10 32M20 6l10 34M30 6l8 30', '#fff', 3.4) + ln('M10 8l10 32M20 6l10 34M30 6l8 30', 1, '#ff5a4a'),
  rage: () => p('M10 10c4 0 6 2 6 6M38 10c-4 0-6 2-6 6M10 38c4 0 6-2 6-6M38 38c-4 0-6-2-6-6', 'none', 'stroke="#e3350d" stroke-width="5"') + c(24, 24, 4, '#e3350d'),
  ancientdragon: () => p('M6 30c4-10 12-18 24-18l8-8 2 10 4 4-6 4c0 8-6 14-14 14-8 0-14-2-18-6Z', '#8a5ad6') + c(30, 20, 2.6, '#ffd34a') + p('M38 26l6 2-6 3Z', W) + p('M20 14l-4-10 8 6Z', '#c8a0f0'),
  dragoneye: () => p('M4 24S12 10 24 10s20 14 20 14-8 14-20 14S4 24 4 24Z', '#ffd34a') + e(24, 24, 3, 11, K, NS),
  scales: () => { let r = ''; for (const [x, y] of [[14, 14], [34, 14], [24, 24], [14, 34], [34, 34]]) r += p(`M${x - 9} ${y - 2}a9 9 0 0 0 18 0Z`, '#5aa0f0'); return r; },
  dragonburst: () => P.burst('#ffb347', '#ffe0a0', 21, 12) + g('translate(24 24) scale(.45) translate(-24 -24)', G.dragoneye()),
  comet: () => os('M4 4l22 22', '#ffd34a', 6) + c(30, 30, 10, '#ffe0a0') + shine(27, 27, 3),
  meteor: () => os('M2 8l18 16M8 2l16 18', '#ff8a2a', 4) + c(30, 30, 13, '#8a5a46') + c(26, 28, 2.6, '#5a3a2c', NS) + c(34, 34, 2, '#5a3a2c', NS) + p('M20 40c4 4 14 4 20-4', 'none', 'stroke="#ffb347" stroke-width="3"'),
  // dinero
  coin: () => P.coin(),
  coinbag: () => p('M14 18c-6 6-8 14-6 20 2 4 8 6 16 6s14-2 16-6c2-6 0-14-6-20Z', '#c8965a') + p('M16 10h16l-4 8h-8Z', '#a8763a') + P.coin(24, 30, 7),
  payday: () => P.coin(14, 30, 9) + P.coin(32, 32, 8) + P.coin(24, 14, 9) + ln('M8 8l3 3M40 10l-3 3', 2),
  goldmine: () => p('M2 44 14 20h20l12 24Z', '#8a7a6a') + p('M18 36 24 28 30 36Z', '#ffd34a') + g('rotate(-30 24 24)', p('M22 2h4v26h-4Z', '#8a5a30') + p('M10 6c8-4 20-4 28 0l-2 3c-8-3-16-3-24 0Z', '#9aa3ad')),
  midas: () => p('M12 44V24c0-2 4-2 4 0v-8c0-2 4-2 4 0v-4c0-2 4-2 4 0v4c0-2 4-2 4 0v10c1-4 6-6 8-2l-6 12c-2 4-4 8-8 8Z', '#ffd34a') + shine(18, 22, 2.2) + g('translate(28 -4) scale(.35)', G.star()),
  piggy: () => e(24, 28, 16, 12, '#ffa8c8') + c(38, 26, 4, '#ff8ab0') + c(33, 22, 1.6, K, NS) + p('M14 18l-2-8 6 4Z', '#ffa8c8') + p('M18 38v6h4v-4M28 38v6h4v-6', '#ffa8c8') + p('M20 17h8', 'none', 'stroke-width="3"') + g('translate(14 -6) scale(.45)', P.coin()),
  chartup: () => p('M4 6v36h38', 'none', 'stroke-width="3"') + p('M10 36h6V26h-6ZM20 36h6V20h-6ZM30 36h6V12h-6Z', '#5be36b') + os('M8 24l12-8 8 4 12-12', '#ffd34a', 2.4) + p('M40 4v8h-8Z', '#ffd34a'),
  bank: () => p('M4 16 24 4l20 12Z', '#dfe3ee') + p('M6 40h36v4H6Z', '#c8ccd8') + p('M9 18h5v20H9ZM21.5 18h5v20h-5ZM34 18h5v20h-5Z', '#f4f4f8') + P.coin(24, 12, 3.4),
  centralbank: () => p('M8 24a16 16 0 0 1 32 0Z', '#ffd34a') + p('M6 24h36v4H6Z', '#dfe3ee') + p('M9 28h5v12H9ZM21.5 28h5v12h-5ZM34 28h5v12h-5Z', '#f4f4f8') + p('M4 40h40v4H4Z', '#c8ccd8') + p('M24 8V2', 'none', 'stroke-width="2"'),
  empire: () => p('M6 44V16h6v6h6v-6h12v6h6v-6h6v28Z', '#c8ccd8') + p('M20 44V32a4 4 0 0 1 8 0v12Z', '#6a4422') + p('M24 16V4l10 4-10 4', '#e3350d') + p('M6 16h6v-4H6ZM36 16h6v-4h-6Z', '#c8ccd8'),
  amulet: () => p('M10 4c0 12 6 18 14 18S38 16 38 4', 'none', 'stroke="#ffd34a" stroke-width="3"') + P.coin(24, 30, 11),
  smile: () => c(24, 24, 17, '#f4e0b0') + p('M10 10 8 2l8 5ZM38 10l2-8-8 5Z', '#f4e0b0') + p('M14 22q3-4 6 0M28 22q3-4 6 0', 'none', 'stroke-width="2.4"') + p('M16 30q8 7 16 0', '#fff') + c(24, 14, 3, '#ffd34a'),
  globecoin: () => c(20, 24, 16, '#4fb0ff') + p('M8 18c6 0 8 6 14 4s6-8 10-6c-2 6-6 8-4 12s-4 10-10 8-2-8-8-8-6-6-2-10Z', '#5fd35a', NS) + P.coin(36, 34, 9),
  blackmarket: () => p('M12 20h24v-14H12Z', '#2a2a3a') + p('M4 20h40v5H4Z', '#2a2a3a') + p('M12 16h24v4H12Z', '#e3350d', NS) + p('M10 28h28v8H10Z', '#2a2a3a') + c(17, 32, 2, W, NS) + c(31, 32, 2, W, NS) + P.coin(38, 40, 6),
  luckycat: () => c(24, 28, 15, '#ffffff') + p('M12 18 10 8l8 6ZM36 18l2-10-8 6Z', '#ffffff') + p('M36 26V10a4 4 0 0 1 8 0v14Z', '#ffffff') + p('M18 26q2-2 4 0M26 26q2-2 4 0', 'none', 'stroke-width="2"') + p('M20 32q4 3 8 0', 'none', 'stroke-width="2"') + P.coin(24, 40, 5) + e(24, 34, 12, 2, '#e3350d', NS),
  // ferroseed
  steelspike: () => P.spike('#b8c0ca') + p('M22 14h4', 'none', 'stroke="#fff" stroke-width="2"'),
  ironhead: () => p('M8 30c0-14 6-22 16-22s16 8 16 22Z', '#9aa3ad') + p('M8 30h32v6H8Z', '#6a7480') + p('M22 8l2-6 2 6Z', '#b8c0ca') + shine(16, 18, 3),
  ferrothorn: () => { let r = ''; for (let i = 0; i < 8; i++) r += g(`rotate(${i * 45} 24 24)`, p('M24 2 27 12H21Z', '#e8e0a0')); return r + c(24, 24, 12, '#6a8a4a') + c(24, 24, 6, '#4a6a3a', NS) + P.crownS(4, .7); },
  gear: () => { let r = ''; for (let i = 0; i < 8; i++) r += g(`rotate(${i * 45} 24 24)`, p('M21 4h6v6h-6Z', '#9aa3ad')); return r + c(24, 24, 14, '#9aa3ad') + c(24, 24, 5, '#3a4450'); },
  spikerain: () => p('M10 14a6 6 0 0 1 4-10 8 8 0 0 1 14-2 6 6 0 0 1 8 8 5 5 0 0 1 0 6H11Z', '#8fa8c8') + g('translate(-12 10) scale(.4)', P.spike('#9aa3ad')) + g('translate(4 16) scale(.4)', P.spike('#9aa3ad')) + g('translate(18 10) scale(.4)', P.spike('#9aa3ad')),
  factory: () => p('M4 44V22l10-6v6l10-6v6l10-6v28Z', '#c8ccd8') + p('M34 44V8h8v36Z', '#9aa3ad') + c(38, 5, 3, '#dfe3ee') + c(42, 2, 2, '#dfe3ee') + p('M10 30h6v6h-6ZM20 30h6v6h-6Z', '#ffd27a'),
  hourglass: () => p('M12 4h24v4c0 8-8 12-8 16s8 8 8 16v4H12v-4c0-8 8-12 8-16s-8-8-8-16Z', '#e8f4ff') + p('M16 40c0-4 4-8 8-8s8 4 8 8Z', '#ffd34a', NS) + p('M18 10h12c-2 4-4 6-6 8-2-2-4-4-6-8Z', '#ffd34a', NS) + p('M10 4h28M10 44h28', 'none', 'stroke-width="3"'),
  spikesdense: () => G.spikes() + g('translate(0 10) scale(.6) translate(16 0)', G.spikes()),
  infinity: () => os('M24 24c-6-8-16-8-16 0s10 8 16 0 16-8 16 0-10 8-16 0', '#9aa3ad', 4),
  mine: () => { let r = ''; for (let i = 0; i < 8; i++) r += g(`rotate(${i * 45} 24 24)`, p('M22 2h4v8h-4Z', '#5a6a7a')); return r + c(24, 24, 14, '#3a4450') + shine(19, 19, 3) + c(24, 24, 3, '#ff3b3b'); },
  // natu
  crystalball: () => c(24, 20, 15, '#c8b8ff') + shine(18, 14, 4) + p('M12 38h24l-3-6H15Z', '#8a5a30') + c(26, 22, 4, '#ff7ad9', NS),
  mysticeye: () => P.eye('#8a5ad6') + g('translate(-2 -10) scale(.28)', G.star()) + g('translate(34 26) scale(.22)', G.star()),
  premonition: () => c(24, 24, 18, '#fff6e0') + ln('M24 12v12l8 5', 3) + g('translate(30 -6) scale(.45)', G.mysticeye()),
  oracle: () => p('M14 4h20v40H14Z', '#5fd35a') + p('M14 14h20v4H14ZM14 30h20v4H14Z', '#e3350d', NS) + c(20, 24, 2.6, W) + c(28, 24, 2.6, W) + c(20, 24, 1.2, K, NS) + c(28, 24, 1.2, K, NS) + p('M8 10h6v8H8ZM34 10h6v8h-6Z', '#ffd34a'),
  swap: () => os('M6 16h30', '#5be36b', 3) + p('M32 10l10 6-10 6Z', '#5be36b') + os('M42 32H12', '#ffd34a', 3) + p('M16 26 6 32l10 6Z', '#ffd34a'),
  stall: () => p('M4 18 10 6h28l6 12Z', '#ff8a4a') + p('M4 18h8v4H4ZM20 18h8v4h-8ZM36 18h8v4h-8Z', '#fff', NS) + p('M8 22h32v20H8Z', '#c8965a') + p('M12 28h24v6H12Z', '#8a5a30'),
  psymarket: () => G.stall().replace(/#ff8a4a/, '#c08aff') + g('translate(16 -4) scale(.32)', G.psycharge()),
  bazaar: () => P.tent(12, 30, 1, '#ff8a4a') + P.tent(36, 30, 1, '#c08aff') + P.tent(24, 26, 1.2, '#ffd34a'),
  pokecenter: () => p('M6 20h36v22H6Z', '#f6f1e6') + p('M2 22 24 6l22 16Z', '#e3350d') + p('M20 30h8v12h-8Z', '#8fd3ff') + c(24, 16, 5, '#fff') + p('M19 16h10', 'none', 'stroke-width="2"'),
  mindforce: () => c(24, 26, 12, '#ffa8d8') + c(20, 24, 2, K, NS) + c(28, 24, 2, K, NS) + os('M24 2v8M8 8l5 5M40 8l-5 5M2 24h6M46 24h-6', '#ff7ad9', 2.4),
  psywave: () => os('M2 24c4-10 8-10 12 0s8 10 12 0 8-10 12 0 6 6 8 4', '#ff7ad9', 3.4),
  mindwaves: () => c(12, 24, 8, '#ffa8d8') + ln('M24 14a12 12 0 0 1 0 20M30 8a20 20 0 0 1 0 32M36 2a28 28 0 0 1 0 44', 3, '#ff7ad9'),
  hive: () => { let r = ''; for (const [x, y] of [[24, 12], [14, 24], [34, 24], [24, 36], [14, 12], [34, 36]].slice(0, 5)) r += p(`M${x - 6} ${y}l3-5h6l3 5-3 5h-6Z`, '#ffd34a'); return r + c(24, 24, 3, '#ff7ad9', NS); },
};

// insignias de esquina para variantes
const BADGE = {
  fire: () => P.flame(), ice: () => P.snow(), bolt: () => P.bolt(), poison: () => P.drop('#a15ad1'), water: () => P.drop('#4fb0ff'),
  psy: () => G.psycharge(), gold: () => P.coin(), star: () => G.star(), plus: () => os('M24 8v32M8 24h32', '#5be36b', 8),
  speed: () => G.speed(), crown: () => p('M6 30 10 10l8 10 6-14 6 14 8-10 4 20Z', '#ffd34a'), bomb: () => P.bomb(), range: () => G.range(),
};

// ---------- marcos por nivel ----------
const tint = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255; const f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(r)},${f(gg)},${f(b)})`; };
function frame(tier, col) {
  const lite = tint(col, 0.35), dark = tint(col, -0.35);
  const disc = (r) => c(24, 24, r, col, `stroke="${K}" stroke-width="2.6"`) + p(`M${24 - r * 0.8} ${24 - r * 0.2}a${r * 0.82} ${r * 0.7} 0 0 1 ${r * 1.6} 0`, lite, 'stroke="none" opacity=".55"') + p(`M${24 - r * 0.75} ${24 + r * 0.45}a${r * 0.8} ${r * 0.5} 0 0 0 ${r * 1.5} 0`, dark, 'stroke="none" opacity=".45"');
  if (tier === 1) return disc(21);
  if (tier === 2) return disc(21) + c(24, 24, 17.5, 'none', `stroke="${lite}" stroke-width="1.6" stroke-dasharray="3 2.6"`) + [0, 90, 180, 270].map(a => g(`rotate(${a} 24 24)`, c(24, 3.6, 2, '#dfe7f2', 'stroke-width="1.2"'))).join('');
  if (tier === 3) {
    const hex = 'M24 2 43 13v22L24 46 5 35V13Z';
    return p(hex, col, 'stroke-width="2.6"') + p('M24 6 39 15v18L24 42 9 33V15Z', 'none', `stroke="${lite}" stroke-width="1.8"`) + p('M9 15 24 6l15 9-15 3Z', lite, 'stroke="none" opacity=".45"') + g('translate(17.5 36) scale(.27)', G.star());
  }
  if (tier === 4) {
    let burst = ''; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 19 : 24; burst += (i ? 'L' : 'M') + (24 + Math.cos(a) * r).toFixed(1) + ' ' + (24 + Math.sin(a) * r).toFixed(1); }
    return p(burst + 'Z', '#c8d0e0', 'stroke-width="2.2"') + disc(18.5) + g('translate(4 34) scale(.24)', G.star()) + g('translate(32.5 34) scale(.24)', G.star());
  }
  // nivel 5: legendario
  let rays = ''; for (let i = 0; i < 12; i++) rays += g(`rotate(${i * 30} 24 24)`, p('M24 -1 27 8H21Z', '#ffd34a', 'stroke-width="1.4"'));
  return rays + c(24, 24, 21, '#ffd34a', `stroke="${K}" stroke-width="2.6"`) + c(24, 24, 18.6, '#c89212', 'stroke="none"') + disc(17) + g('translate(24 1) scale(1.05) translate(-24 -4)', p('M15 9 18 1l3 5 3-6 3 6 3-5 3 8Z', '#ffd34a', 'stroke-width="1.6"') + c(24, 6, 1.4, '#ff4f6a', NS));
}

// placa clara bajo el glifo: contraste con cualquier color de ruta
function plate(tier, col) {
  const r = tier === 1 || tier === 2 ? 16.2 : tier === 3 ? 15.2 : 14.6;
  return c(24, 24.5, r, `url(#pl${col.slice(1)})`, `stroke="${tint(col, -0.45)}" stroke-width="1.6"`);
}
const DEFS = PCOL => PCOL.map(col => `<radialGradient id="pl${col.slice(1)}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${tint(col, 0.62)}"/></radialGradient>`).join('');
// ---------- asignación: [Pokémon] = 3 rutas x 5 niveles ----------
// formato: 'glifo', 'glifo+insignia', 'glifo*2' (duplicado), 'glifo~color' (recolor del primer relleno)
const MAP = {
  pidgey: [['feather', 'steelfeather', 'wing', 'birdbold', 'legendbird'], ['wind', 'wind+speed', 'tornado', 'gale', 'storm'], ['eye', 'crosshair', 'talon', 'dive', 'skyeye']],
  cubone: [['bone', 'bonethick', 'boomerang', 'bone+fire', 'skullhelm'], ['speedhit', 'bone*2', 'bonecross', 'bonedance', 'bonethrone'], ['bonelong', 'club', 'bonethick+plus', 'bonerush', 'angryskull']],
  geodude: [['blastradius', 'boulder', 'selfdestruct', 'explosion', 'golembomb'], ['rockthrow', 'rocks', 'avalanche', 'landslide', 'quake'], ['range', 'wheel', 'stunrock', 'launcher', 'megapunch']],
  shellder: [['spike', 'spikes', 'spike+fire', 'spikering', 'infernoshell'], ['speed', 'spray', 'nail', 'spikestorm', 'cloyster'], ['spikelong', 'spikelong+plus', 'shieldbreak', 'icecannon', 'iciclerain']],
  swinub: [['frost', 'frostbreath', 'snowcloud', 'glacier', 'iceage'], ['permafrost', 'snowdrift', 'hail', 'iceblade', 'glacialera'], ['range+ice', 'thinice', 'iceshard', 'blizzard', 'icefang']],
  grimer: [['acid', 'corrosive', 'sludgebomb', 'dissolve', 'toxicskull'], ['slime', 'slime+plus', 'mud', 'puddle', 'mudsea'], ['slime+speed', 'slimeburst', 'mudcannon', 'deluge', 'mudwave']],
  horsea: [['waterjet', 'heavydrop', 'hydrocannon', 'dragondance', 'kingcrown'], ['nighteye', 'watergun+speed', 'shrapnel', 'sniper', 'sniper+crown'], ['ink', 'waterjet+speed', 'watergun', 'tsunami', 'trident']],
  squirtle: [['bubble', 'radar', 'hydrocannon+water', 'twincannon', 'leviathan'], ['whirlpool', 'current', 'whirlpool+plus', 'tidalwave', 'eternalrain'], ['shell', 'aquajet', 'aquatail', 'shieldbreak+water', 'supremecannon']],
  magikarp: [['tackle', 'flail', 'hyperbeam', 'dragonrage', 'gyarados'], ['goldscale', 'ship', 'goldship', 'fleet', 'seaking'], ['waterfall+plus', 'twinjet', 'waterfall', 'hook', 'whirlpool+water']],
  magnemite: [['spark', 'thunderwave', 'chainbolt', 'electrocannon', 'magnezone'], ['magnet', 'levitate', 'magnetfield', 'magnetbomb', 'magstorm'], ['lockon', 'cannonspeed', 'electrocannon+star', 'hyperbeam+bolt', 'gauss']],
  abra: [['shadowball', 'psybeam', 'psycharge', 'psystrike', 'alakazam'], ['wisp', 'flamethrower', 'teleport', 'fireball', 'inferno'], ['thirdeye', 'mindeye', 'band', 'psytotal', 'brain']],
  froakie: [['shuriken', 'watershuriken', 'watershuriken*2', 'giantshuriken', 'ninjamaster'], ['decoy', 'counter', 'smokebomb', 'clone', 'ghost'], ['range+bomb', 'bomb', 'stickybomb', 'ninjabomb', 'supremeshuriken']],
  bulbasaur: [['leaf', 'magicleaf', 'vine', 'bigplant', 'flowerking'], ['sun', 'windblade', 'solarbeam', 'solarstorm', 'gaia'], ['lasso', 'poisonpowder', 'sleep', 'drain', 'spores']],
  dratini: [['dragonbeam', 'dragonpulse', 'cyclone', 'hyperbeam+star', 'dragonite'], ['aerial', 'dragondance+plus', 'claw', 'rage', 'ancientdragon'], ['dragoneye', 'scales', 'dragonburst', 'comet', 'meteor']],
  meowth: [['coin', 'coinbag', 'payday', 'goldmine', 'midas'], ['piggy', 'chartup', 'bank', 'centralbank', 'empire'], ['amulet', 'smile', 'globecoin', 'blackmarket', 'luckycat']],
  ferroseed: [['spikes', 'steelspike', 'ironhead', 'spikes+poison', 'ferrothorn'], ['gear', 'gear+speed', 'spikes*2', 'spikerain', 'factory'], ['hourglass', 'spikesdense', 'spikelong', 'infinity', 'mine']],
  natu: [['crystalball', 'mysticeye', 'premonition', 'teleport+psy', 'oracle'], ['swap', 'stall', 'psymarket', 'bazaar', 'pokecenter'], ['mindforce', 'radar+psy', 'psywave', 'mindwaves', 'hive']],
};
export const PATH_COLORS = ['#2f8fe0', '#e8762a', '#8a5ad6'];

function glyph(spec) {
  let [base, badge] = spec.split('+');
  let dup = 1;
  if (base.includes('*')) { const [b, n] = base.split('*'); base = b; dup = +n; }
  const fn = G[base] || G.star;
  let out = dup === 2 ? g('translate(-6 -4) scale(.8) translate(6 6)', fn()) + g('translate(10 8) scale(.72)', fn()) : fn();
  out = g('translate(24 24.5) scale(.68) translate(-24 -24)', out);
  if (badge && BADGE[badge]) out += c(37, 37, 8.6, '#fff', `stroke="${K}" stroke-width="2"`) + g('translate(37 37) scale(.28) translate(-24 -24)', BADGE[badge]());
  return out;
}
const CACHE = new Map();
// icono completo de la mejora (key, ruta 0-2, nivel 0-4)
export function upgradeIcon(key, p, i, cls = '') {
  const k = key + p + i;
  if (!CACHE.has(k)) {
    const spec = MAP[key]?.[p]?.[i] || 'star';
    CACHE.set(k, `<svg class="upi ${cls}" viewBox="-1 -1 50 50" aria-hidden="true"><defs>${DEFS([PATH_COLORS[p]])}</defs><g stroke="${K}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${frame(i + 1, PATH_COLORS[p])}${plate(i + 1, PATH_COLORS[p])}${glyph(spec)}</g></svg>`);
  }
  return CACHE.get(k);
}
export const UPGRADE_ICON_MAP = MAP;
