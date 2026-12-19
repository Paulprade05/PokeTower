// ====== Mapa 3D (Three.js) en vista cenital: terreno, camino, agua, lava, puentes, decorado, luces y partículas ======
import * as THREE from 'three';
import { W, H, seededRand, VIEW_MX as MX, VIEW_MY as MY, VIEW_MAX } from './data.js';
import { buildPath, distSeg, PATH_W, mapProps } from './game.js';

const HW = W / 2, HH = H / 2;
// márgenes decorados alrededor del área jugable (pantallas más anchas/altas que 1000x640)

// prolonga visualmente los caminos que entran/salen por el borde
function extendPaths(paths, L = VIEW_MAX * 1.6) {
  const edge = ([x, y]) => x <= 8 || y <= 8 || x >= W - 8 || y >= H - 8;
  const out = (a, b) => { const dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1; return [a[0] + dx / d * L, a[1] + dy / d * L]; };
  return paths.map(p => {
    const q = p.slice(), n = p.length;
    if (edge(p[0])) q.unshift(out(p[0], p[Math.min(3, n - 1)]));
    if (edge(p[n - 1])) q.push(out(p[n - 1], p[Math.max(0, n - 4)]));
    return q;
  });
}

// border: decorado denso en los bordes; tuft: matojos; fx: partículas; path: estilo del camino
export const THEMES = {
  grass: { ground: '#78bd52', g2: '#64a843', g3: '#8acb5f', blades: ['#9bd86c', '#5c9e3c', '#b5e57f'], path: '#e3c48c', edge: '#a8804a', pathStyle: 'dirt', stone: 0xc9b48c,
    leaf: [0x2f8a34, 0x3fa43c, 0x4cb54a, 0x2a7d30], tree: 'round', border: 'round', tuft: 'grass', rock: 0x9a9284, hemi: [0xffffff, 0x5f8a3a, 1.35], sun: [0xfff1d8, 2.4], flowers: [0xffffff, 0xffd84a, 0xff7fb0, 0xff5a4a], clouds: true, fx: 'leaves', ui: ['#7ccf55', '#2e7d32'] },
  garden: { ground: '#84c95a', g2: '#73b84b', g3: '#96d86a', blades: ['#a8e27a', '#6aae46', '#c4ef90'], path: '#efe2c4', edge: '#b79d6c', pathStyle: 'gravel', stone: 0xe8dcc0, stripes: true,
    leaf: [0x3a9a3c, 0x4cb54a, 0x5bc152], tree: 'round', border: 'round', tuft: 'grass', rock: 0xb0a898, hemi: [0xffffff, 0x6f9a48, 1.35], sun: [0xfff6e0, 2.4], flowers: [0xffffff, 0xff7fb0, 0xffd84a, 0xb58cff, 0xff5a4a], flowerMul: 3, clouds: true, fx: 'petals', ui: ['#ff9ec8', '#c2185b'] },
  forest: { ground: '#4a913f', g2: '#3a7d33', g3: '#2f6d2b', blades: ['#5aa94e', '#2b5e2a', '#7cc461'], path: '#cfa86d', edge: '#7a5a32', pathStyle: 'dirt', stone: 0xa89a7a,
    leaf: [0x1d5e22, 0x26702a, 0x2f8031, 0x3b8f35], tree: 'pine', border: 'pine', tuft: 'grass', rock: 0x7e7a6e, hemi: [0xe8fff0, 0x2f4a22, 1.2], sun: [0xfff0d0, 2.2], flowers: [0xffffff, 0xd9f27a, 0xb58cff], clouds: true, fx: 'fireflies', ui: ['#3f9a46', '#1b5e20'] },
  lake: { ground: '#86ca62', g2: '#72b752', g3: '#98d872', blades: ['#a6e486', '#6aa84a', '#c2ef9a'], path: '#efdca6', edge: '#bba066', pathStyle: 'dirt', stone: 0xd8c9a2,
    leaf: [0x379a3c, 0x48ae46, 0x5bc152], tree: 'round', border: 'round', tuft: 'grass', rock: 0xa49d90, hemi: [0xffffff, 0x6f9a48, 1.35], sun: [0xfff6e0, 2.4], flowers: [0xffffff, 0x8fd7ff, 0xffe066], clouds: true, fx: 'leaves', ui: ['#4fc3f7', '#0277bd'] },
  beach: { ground: '#f0d89a', g2: '#e6c982', g3: '#f7e6b5', blades: ['#d8bd78', '#fff1c8', '#c9ad68'], path: '#c9a46a', edge: '#9c7a46', pathStyle: 'boardwalk', stone: 0xe8d8b0,
    leaf: [0x3aa142, 0x2f8f3a], tree: 'palm', border: 'palm', tuft: 'beach', rock: 0xb8a88a, hemi: [0xffffff, 0xc8a878, 1.4], sun: [0xfff6e0, 2.6], flowers: [0xffffff, 0xff9ec1, 0xffd84a], shore: '#fff1c8', clouds: true, fx: null, sea: true, ui: ['#ffd54f', '#f57f17'] },
  snow: { ground: '#eef5fb', g2: '#dfe9f3', g3: '#ffffff', blades: ['#cfdde9', '#ffffff', '#bcd0e2'], path: '#a9b8c8', edge: '#5f7590', pathStyle: 'snow', stone: 0xb8c4d0,
    leaf: [0x2f6b4a, 0x3a7a55, 0x24583c], tree: 'snowpine', border: 'snowpine', tuft: 'snow', rock: 0x8f9aa6, hemi: [0xe8f4ff, 0x9fb4c8, 1.0], sun: [0xffffff, 2.2], flowers: [0x9fd8ff, 0xffffff], fx: 'snow', ui: ['#b3e5fc', '#4f83cc'] },
  swamp: { ground: '#638448', g2: '#56753d', g3: '#719454', blades: ['#6b8a4a', '#3a5228', '#80a05a'], path: '#a08a5e', edge: '#4a3c26', pathStyle: 'mud', stone: 0x6e6450,
    leaf: [0x3a5a2a, 0x2e4a22], tree: 'dead', border: 'swamp', tuft: 'reed', rock: 0x5e5a4c, hemi: [0xe8f8e0, 0x4a5a3a, 1.35], sun: [0xf0f4d8, 2.2], flowers: [0xc8e06a, 0x9a6ad6], water: [0x2a4a32, 0x4a7a52], fx: 'fireflies', ui: ['#7a9a4a', '#33691e'] },
  cave: { ground: '#665c78', g2: '#574d69', g3: '#74698a', blades: ['#5c5268', '#6e627c', '#3a3346'], path: '#b4a8c0', edge: '#2e2836', pathStyle: 'cobble', stone: 0x8d8398,
    leaf: [0x4a3f5a], tree: 'none', border: 'cave', tuft: 'rock', rock: 0x4c4358, hemi: [0xc8ccff, 0x4a4060, 1.3], sun: [0xe0d8ff, 1.9], flowers: [0xa58cd8, 0x8fd3ff], water: [0x1f3d7a, 0x4a7fd6], glow: true, fx: 'dust', ui: ['#9575cd', '#4527a0'] },
  volcano: { ground: '#5f3d30', g2: '#4b2e24', g3: '#6e4838', blades: ['#70483a', '#2c1c17', '#8a5a46'], path: '#6a524a', edge: '#1d1310', pathStyle: 'cobble', stone: 0x4a3a34,
    leaf: [0x5a4030], tree: 'dead', border: 'volcano', tuft: 'rock', rock: 0x3b2b25, hemi: [0xffd8b8, 0x5a3020, 1.2], sun: [0xffc090, 2.2], flowers: [0xff7a2a, 0xffd34a], glow: true, fx: 'embers', ui: ['#ff7043', '#bf360c'] },
  ghost: { ground: '#625a78', g2: '#544c6a', g3: '#706888', blades: ['#5e5872', '#3a3448', '#6e6488'], path: '#b8b0c4', edge: '#2e2a38', pathStyle: 'cobble', stone: 0x8a8498,
    leaf: [0x3a3448], tree: 'dead', border: 'ghost', tuft: 'grass', rock: 0x6a6478, hemi: [0xd0c4ff, 0x3a3050, 1.3], sun: [0xdcd0ff, 1.9], flowers: [0xb58cff, 0x7fe0ff], glow: true, fx: 'wisps', ui: ['#b39ddb', '#512da8'] },
  city: { ground: '#9aa3a8', g2: '#8c959a', g3: '#a8b0b4', blades: ['#b4bcc0', '#7f888d'], path: '#4a4f57', edge: '#c8ccd0', pathStyle: 'asphalt', stone: null,
    leaf: [0x3f9a46, 0x4cb54a], tree: 'round', border: 'city', tuft: 'none', rock: 0x9a9a9a, hemi: [0xffffff, 0x5a6470, 1.3], sun: [0xfff4e0, 2.4], flowers: [0xffffff, 0xff7fb0], tiles: true, clouds: true, fx: null, ui: ['#90a4ae', '#37474f'] },
  rock: { ground: '#ab9a72', g2: '#978660', g3: '#bba982', blades: ['#baa880', '#8a7a55', '#cbbb8f'], path: '#d9c497', edge: '#7d6c48', pathStyle: 'dirt', stone: 0xbfae86,
    leaf: [0x6d8a3a, 0x7f9a44], tree: 'round', border: 'canyon', tuft: 'rock', rock: 0x8f8573, hemi: [0xfff6e0, 0x7a6a4a, 1.3], sun: [0xfff0d0, 2.6], flowers: [0xffffff, 0xe8d07a], clouds: true, fx: 'dust', ui: ['#bcaaa4', '#5d4037'] },
  desert: { ground: '#e8b874', g2: '#dba762', g3: '#f2c98a', blades: ['#d39a55', '#f5d29a', '#c88c4a'], path: '#c99a5e', edge: '#8a6238', pathStyle: 'sand', stone: 0xd8b080, dunes: true,
    leaf: [0x4f9a3a, 0x3f8a32], tree: 'cactus', border: 'canyon', tuft: 'rock', rock: 0xb07a4a, hemi: [0xfff4e0, 0xb0784a, 1.35], sun: [0xfff0d0, 2.8], flowers: [0xff5a7a, 0xffd84a], fx: 'dust', ui: ['#ffb74d', '#e65100'] },
};

// ---------- ruido ----------
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt)), g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt)), b = Math.max(0, Math.min(255, (n & 255) + amt));
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}
const isWater = t => t === 'water' || t === 'pond';

// ---------- textura del suelo ----------
export function groundTexture(map, scale = 2, mx = 0, my = 0) {
  const th = THEMES[map.theme];
  const c = document.createElement('canvas');
  const TW = W + mx * 2, TH = H + my * 2;
  c.width = Math.round(TW * scale); c.height = Math.round(TH * scale);
  const x = c.getContext('2d');
  x.scale(scale, scale); x.translate(mx, my);
  const rnd = seededRand(map.id.length * 31 + map.id.charCodeAt(0));
  const ext = extendPaths(map.paths);
  x.fillStyle = th.ground; x.fillRect(-mx, -my, TW, TH);
  // manchas grandes con ruido
  const img = x.getImageData(0, 0, c.width, c.height);
  const srgb = h => new THREE.Color(h).convertLinearToSRGB(); // el canvas espera valores sRGB
  const c2 = srgb(th.g2), c3 = srgb(th.g3), c1 = srgb(th.ground);
  for (let py = 0; py < c.height; py += 1) for (let px = 0; px < c.width; px += 1) {
    const gx = px / scale - mx, gy = py / scale - my;
    const n = vnoise(gx * 0.012, gy * 0.012) * 0.6 + vnoise(gx * 0.045, gy * 0.045) * 0.4;
    const k = (py * c.width + px) * 4;
    let col = c1;
    let t = 0;
    if (n < 0.38) { col = c2; t = Math.min(1, (0.38 - n) * 6); } else if (n > 0.62) { col = c3; t = Math.min(1, (n - 0.62) * 6); }
    img.data[k] = (c1.r + (col.r - c1.r) * t) * 255; img.data[k + 1] = (c1.g + (col.g - c1.g) * t) * 255; img.data[k + 2] = (c1.b + (col.b - c1.b) * t) * 255;
  }
  x.putImageData(img, 0, 0);
  if (th.stripes) { x.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < W; i += 80) x.fillRect(i, 0, 40, H); }
  if (th.dunes) { x.strokeStyle = 'rgba(150,90,30,.16)'; x.lineWidth = 2; for (let yy = -20; yy < H + 20; yy += 18) { x.beginPath(); for (let xx = 0; xx <= W; xx += 10) x.lineTo(xx, yy + Math.sin(xx * 0.02 + yy * 0.1) * 7 + vnoise(xx * 0.01, yy * 0.05) * 10); x.stroke(); } }
  if (th.tiles) {
    x.strokeStyle = 'rgba(0,0,0,.08)'; x.lineWidth = 1;
    for (let i = 0; i < W; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
    for (let i = 0; i < H; i += 32) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); }
    // parques de césped
    for (const [px, py, w, h] of [[20, 400, 70, 200], [560, 20, 120, 70], [760, 280, 90, 90], [20, 20, 120, 60]]) { x.fillStyle = '#7cb85a'; x.beginPath(); x.roundRect(px, py, w, h, 10); x.fill(); x.strokeStyle = '#d0d4d8'; x.lineWidth = 4; x.stroke(); }
  }
  // briznas, guijarros
  const organic = ['grass', 'forest', 'lake', 'garden', 'swamp', 'ghost'].includes(map.theme);
  const nBl = Math.round(6000 * TW * TH / (W * H));
  for (let i = 0; i < nBl; i++) {
    x.fillStyle = th.blades[(rnd() * th.blades.length) | 0];
    x.globalAlpha = 0.25 + rnd() * 0.45;
    const px = rnd() * TW - mx, py = rnd() * TH - my, s = 0.8 + rnd() * 1.8;
    if (organic) { x.fillRect(px, py, 1, s * 2.2); x.fillRect(px + 1.5, py + 0.8, 1, s * 1.6); }
    else { x.beginPath(); x.arc(px, py, s * 0.7, 0, 7); x.fill(); }
  }
  x.globalAlpha = 1;
  // orillas y sombras de obstáculos
  for (const [t, ox, oy, rx, ry] of map.obst) {
    if (isWater(t)) {
      const shore = th.shore || (['cave', 'ghost', 'swamp'].includes(map.theme) ? shade(th.ground, -20) : '#d8c88e');
      x.fillStyle = shade(shore, -25); x.beginPath(); x.ellipse(ox, oy, rx + 14, ry + 13, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = shore; x.beginPath(); x.ellipse(ox, oy, rx + 8, ry + 8, 0, 0, Math.PI * 2); x.fill();
    } else if (t === 'ice') {
      x.fillStyle = '#b9d4ea'; x.beginPath(); x.ellipse(ox, oy, rx + 7, ry + 7, 0, 0, Math.PI * 2); x.fill();
    } else if (t === 'lava') {
      const g = x.createRadialGradient(ox, oy, Math.min(rx, ry), ox, oy, Math.max(rx, ry) + 34);
      g.addColorStop(0, 'rgba(255,120,30,.6)'); g.addColorStop(1, 'rgba(255,90,20,0)');
      x.fillStyle = g; x.beginPath(); x.ellipse(ox, oy, rx + 34, ry + 34, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#1b100c'; x.beginPath(); x.ellipse(ox, oy, rx + 8, ry + 8, 0, 0, Math.PI * 2); x.fill();
    } else if (t === 'center' || t === 'building') {
      x.fillStyle = map.theme === 'city' ? '#c4c9cd' : shade(th.path, 10); x.beginPath(); x.roundRect(ox - rx - 10, oy - ry - 10, (rx + 10) * 2, (ry + 10) * 2, 8); x.fill();
    } else if (t === 'grave') {
      x.fillStyle = 'rgba(30,20,40,.45)'; x.beginPath(); x.ellipse(ox, oy + 12, rx + 2, ry + 10, 0, 0, Math.PI * 2); x.fill();
    }
  }
  // camino
  const stroke = (pts, w, col, dash) => { x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; x.lineCap = 'round'; x.setLineDash(dash || []); x.beginPath(); pts.forEach(([px, py], i) => i ? x.lineTo(px, py) : x.moveTo(px, py)); x.stroke(); x.setLineDash([]); };
  const st = th.pathStyle;
  for (const p of ext) stroke(p, PATH_W + 26, 'rgba(0,0,0,.14)');
  for (const p of ext) stroke(p, PATH_W + 12, th.edge);
  if (st === 'asphalt') for (const p of ext) stroke(p, PATH_W + 6, '#2f3339');
  for (const p of ext) stroke(p, PATH_W, th.path);
  if (st !== 'asphalt' && st !== 'boardwalk') for (const p of ext) stroke(p, PATH_W - 14, shade(th.path, st === 'snow' ? 8 : -7));
  for (const pts of ext) {
    const bp = buildPath(pts);
    if (st === 'asphalt') { stroke(pts, 2.5, '#ffd84a', [16, 14]); continue; }
    if (st === 'boardwalk') {
      for (let s = 0; s < bp.len; s += 7) { const q = bp.at(s), nx = -Math.sin(q.ang), ny = Math.cos(q.ang); x.strokeStyle = rnd() < 0.5 ? 'rgba(90,60,30,.35)' : 'rgba(255,240,200,.18)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(q.x + nx * PATH_W / 2, q.y + ny * PATH_W / 2); x.lineTo(q.x - nx * PATH_W / 2, q.y - ny * PATH_W / 2); x.stroke(); }
      continue;
    }
    if (st === 'cobble') {
      for (let s = 0; s < bp.len; s += 7) for (let j = -2; j <= 2; j++) {
        const q = bp.at(s + (j % 2) * 3), nx = -Math.sin(q.ang), ny = Math.cos(q.ang);
        x.fillStyle = shade(th.path, ((rnd() - 0.5) * 34) | 0); x.beginPath(); x.roundRect(q.x + nx * j * 7.5 - 3, q.y + ny * j * 7.5 - 3, 6, 6, 2); x.fill();
      }
      continue;
    }
    for (let s = 0; s < bp.len; s += 2.5) {
      const q = bp.at(s), off = (rnd() - 0.5) * (PATH_W - 6);
      x.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.16)';
      const r = 0.7 + rnd() * (st === 'gravel' ? 2.6 : 2);
      x.beginPath(); x.arc(q.x - Math.sin(q.ang) * off, q.y + Math.cos(q.ang) * off, r, 0, 7); x.fill();
    }
    if (st === 'dirt' || st === 'mud' || st === 'sand') {
      x.strokeStyle = st === 'mud' ? 'rgba(30,20,10,.18)' : 'rgba(0,0,0,.07)'; x.lineWidth = 3;
      for (const side of [-9, 9]) { x.beginPath(); for (let s = 0; s < bp.len; s += 6) { const q = bp.at(s); const px = q.x - Math.sin(q.ang) * side, py = q.y + Math.cos(q.ang) * side; s ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    }
    if (st === 'snow') for (let s = 0; s < bp.len; s += 11) { const q = bp.at(s), side = ((s / 11) | 0) % 2 ? 5 : -5; x.fillStyle = 'rgba(120,140,170,.25)'; x.beginPath(); x.ellipse(q.x - Math.sin(q.ang) * side, q.y + Math.cos(q.ang) * side, 3.5, 2, q.ang, 0, 7); x.fill(); }
  }
  // entradas: flechas
  for (const pts of map.paths) {
    const bp = buildPath(pts);
    for (let s = 0; s < bp.len; s += 4) {
      const q = bp.at(s);
      if (q.x > 18 && q.y > 18 && q.x < W - 18 && q.y < H - 18) {
        x.save(); x.translate(q.x, q.y); x.rotate(q.ang); x.fillStyle = 'rgba(255,255,255,.55)';
        for (const d of [0, 16]) { x.beginPath(); x.moveTo(d + 8, 0); x.lineTo(d - 4, -9); x.lineTo(d - 4, 9); x.closePath(); x.fill(); }
        x.restore(); break;
      }
    }
  }
  // viñeta
  const vg = x.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.66 + Math.max(mx, my));
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.22)');
  x.fillStyle = vg; x.fillRect(-mx, -my, TW, TH);
  // fuera del área jugable: algo más oscuro para distinguirla
  if (mx || my) {
    x.fillStyle = 'rgba(10,15,30,.16)';
    x.beginPath(); x.rect(-mx, -my, TW, TH); x.roundRect(0, 0, W, H, 18); x.fill('evenodd');
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  return tex;
}

// ---------- materiales animados ----------
function waterMaterial(th) {
  const [deep, shallow] = th.water || [0x1f6fc2, 0x5ec4f0];
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { t: { value: 0 }, deep: { value: new THREE.Color(deep) }, shallow: { value: new THREE.Color(shallow) }, asp: { value: 1 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform float t; uniform vec3 deep; uniform vec3 shallow; uniform float asp; varying vec2 vUv;
      void main(){ vec2 p=vUv-0.5; float d=length(p)*2.0; vec2 q=vec2(p.x*asp,p.y);
        vec3 col=mix(deep,shallow,smoothstep(0.25,1.0,d));
        float w=sin(q.x*38.0+t*1.4+sin(q.y*12.0+t))*sin(q.y*34.0-t*1.2)+sin((q.x+q.y)*52.0+t*2.0)*0.5;
        col+=vec3(0.10,0.14,0.16)*smoothstep(0.8,1.4,w);
        float caust=sin(q.x*90.0+t*3.0)*sin(q.y*80.0-t*2.4);
        col+=vec3(0.05)*smoothstep(0.7,1.0,caust)*(1.0-d);
        float foam=smoothstep(0.86,0.97,d+sin(atan(p.y,p.x)*16.0+t*2.0)*0.02);
        col=mix(col,vec3(0.95,0.98,1.0),foam*0.85);
        gl_FragColor=vec4(col,0.94); }`,
  });
}
function lavaMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `uniform float t; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 p=vUv*6.0; float v=n(p+vec2(t*0.3,t*0.2))*0.6+n(p*2.3-vec2(t*0.4,0.0))*0.4;
        float d=length(vUv-0.5)*2.0;
        vec3 col=mix(vec3(0.85,0.18,0.03),vec3(1.0,0.78,0.25),smoothstep(0.35,0.8,v));
        col=mix(col,vec3(0.25,0.05,0.02),smoothstep(0.82,1.0,d));
        gl_FragColor=vec4(col,1.0); }`,
  });
}
function iceMaterial() {
  return new THREE.MeshStandardMaterial({ color: 0xcfe8ff, roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.95 });
}

// ---------- utilidades de instancias ----------
const lowpoly = (geo, amt, seed) => {
  const r = seededRand(seed), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + (r() - 0.5) * amt), p.getY(i) * (1 + (r() - 0.5) * amt), p.getZ(i) * (1 + (r() - 0.5) * amt));
  geo.computeVertexNormals();
  return geo;
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
// colecciona instancias por tipo y las vuelca en InstancedMesh
class Batch {
  constructor() { this.items = new Map(); }
  add(key, geo, mat, x, y, z, sx, sy, sz, rx, ry, rz, col) {
    if (!this.items.has(key)) this.items.set(key, { geo, mat, list: [] });
    this.items.get(key).list.push([x, y, z, sx, sy, sz, rx, ry, rz, col]);
  }
  flush(S, shadows = true) {
    for (const { geo, mat, list } of this.items.values()) {
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach(([x, y, z, sx, sy, sz, rx, ry, rz, col], i) => {
        _q.setFromEuler(_e.set(rx, ry, rz)); _s.set(sx, sy, sz); _p.set(x - HW, y, z - HH);
        im.setMatrixAt(i, _m.compose(_p, _q, _s));
        im.setColorAt(i, _c.set(col));
      });
      im.castShadow = shadows; im.receiveShadow = true;
      S.add(im);
    }
  }
}
const GEO = {};
function geo(name) {
  if (GEO[name]) return GEO[name];
  const g = {
    blob: () => lowpoly(new THREE.IcosahedronGeometry(1, 1), 0.22, 11),
    blob2: () => lowpoly(new THREE.IcosahedronGeometry(1, 1), 0.3, 23),
    cone: () => new THREE.ConeGeometry(1, 1, 8),
    rock: () => lowpoly(new THREE.DodecahedronGeometry(1, 1), 0.35, 7),
    pebble: () => lowpoly(new THREE.DodecahedronGeometry(1, 0), 0.3, 3),
    box: () => new THREE.BoxGeometry(1, 1, 1),
    cyl: () => new THREE.CylinderGeometry(1, 1, 1, 10),
    leaf: () => { const s = new THREE.SphereGeometry(1, 8, 4); s.translate(1, 0, 0); return s; },
    capsule: () => new THREE.CapsuleGeometry(1, 1.4, 4, 8),
    octa: () => new THREE.OctahedronGeometry(1, 0),
    tuft: () => new THREE.ConeGeometry(1, 1, 4),
    prism: () => new THREE.CylinderGeometry(1, 1, 1, 3).rotateX(-Math.PI / 2),
  }[name]();
  return (GEO[name] = g);
}
const MATS = {};
function mat(name) {
  if (MATS[name]) return MATS[name];
  const m = {
    flat: () => new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 0.9 }),
    smooth: () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }),
    glow: () => new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.35, flatShading: true, roughness: 0.3 }),
  }[name]();
  return (MATS[name] = m);
}

// ---------- piezas de decorado (vista cenital: lo que importa es la silueta y la sombra) ----------
function tree(B, th, kind, x, y, size, rnd) {
  const leaf = () => new THREE.Color(th.leaf[(rnd() * th.leaf.length) | 0]).offsetHSL(0, 0, (rnd() - 0.5) * 0.08).getHex();
  if (kind === 'round') {
    const n = 3 + ((rnd() * 2) | 0);
    for (let i = 0; i < n; i++) {
      const r = size * (0.55 + rnd() * 0.3), a = rnd() * 6.28, d = i ? size * 0.4 : 0;
      B.add('blob', geo('blob'), mat('flat'), x + Math.cos(a) * d, size * 0.9 + r * 0.6 + (i ? 0 : r * 0.4), y + Math.sin(a) * d, r, r * 0.85, r, rnd(), rnd() * 6, 0, leaf());
    }
  } else if (kind === 'pine' || kind === 'snowpine') {
    const c = leaf();
    for (let i = 0; i < 3; i++) {
      const r = size * (1 - i * 0.25), h = size * 1.1;
      B.add('cone', geo('cone'), mat('flat'), x, size * 0.4 + i * size * 0.55 + h / 2, y, r, h, r, 0, rnd() * 6, 0, c);
      if (kind === 'snowpine') B.add('cone', geo('cone'), mat('flat'), x, size * 0.4 + i * size * 0.55 + h * 0.78, y, r * 0.55, h * 0.45, r * 0.55, 0, rnd() * 6, 0, 0xffffff);
    }
  } else if (kind === 'palm') {
    const n = 7, rot = rnd() * 6;
    for (let i = 0; i < n; i++) {
      const a = rot + i / n * 6.28;
      B.add('leaf', geo('leaf'), mat('flat'), x, size * 1.6, y, size * 0.85, size * 0.12, size * 0.3, 0, -a, -0.35, leaf());
    }
    B.add('blob', geo('blob'), mat('flat'), x, size * 1.62, y, size * 0.18, size * 0.18, size * 0.18, 0, 0, 0, 0x7a5230);
  } else if (kind === 'dead') {
    for (let i = 0; i < 5; i++) {
      const a = rnd() * 6.28, l = size * (0.5 + rnd() * 0.5);
      B.add('box', geo('box'), mat('flat'), x + Math.cos(a) * l * 0.45, size * 1.1, y + Math.sin(a) * l * 0.45, l, size * 0.09, size * 0.09, 0, -a, (rnd() - 0.5) * 0.6, th === THEMES.ghost ? 0x2a2434 : 0x3a2a1c);
    }
    B.add('cyl', geo('cyl'), mat('flat'), x, size * 0.55, y, size * 0.13, size * 1.1, size * 0.13, 0, 0, 0, 0x3a2a1c);
  } else if (kind === 'cactus') {
    const c = 0x4f9a3a;
    B.add('capsule', geo('capsule'), mat('smooth'), x, size * 0.9, y, size * 0.28, size * 0.55, size * 0.28, 0, 0, 0, c);
    B.add('capsule', geo('capsule'), mat('smooth'), x + size * 0.38, size * 0.9, y, size * 0.17, size * 0.28, size * 0.17, 0, 0, 0.3, c);
    B.add('capsule', geo('capsule'), mat('smooth'), x - size * 0.36, size * 0.75, y + 3, size * 0.16, size * 0.24, size * 0.16, 0, 0, -0.3, c);
    B.add('blob', geo('blob'), mat('flat'), x, size * 1.85, y, size * 0.12, size * 0.08, size * 0.12, 0, 0, 0, 0xff5a7a);
  } else if (kind === 'bush') {
    for (let i = 0; i < 3; i++) { const a = rnd() * 6.28, d = i ? size * 0.35 : 0, r = size * (0.5 + rnd() * 0.2); B.add('blob', geo('blob'), mat('flat'), x + Math.cos(a) * d, r * 0.6, y + Math.sin(a) * d, r, r * 0.65, r, 0, rnd() * 6, 0, leaf()); }
    for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, d = rnd() * size * 0.65; B.add('fl', geo('blob'), mat('smooth'), x + Math.cos(a) * d, size * 0.75, y + Math.sin(a) * d, 2.2, 1.4, 2.2, 0, 0, 0, th.flowers[(rnd() * th.flowers.length) | 0]); }
  }
}
function rock(B, th, x, y, rx, ry, rnd) {
  const c = new THREE.Color(th.rock).offsetHSL(0, 0, (rnd() - 0.5) * 0.08).getHex();
  B.add('rock', geo('rock'), mat('flat'), x, Math.min(rx, ry) * 0.3, y, rx, Math.min(rx, ry) * (0.6 + rnd() * 0.4), ry, 0, rnd() * 6, 0, c);
  if (rx > 30) for (let i = 0; i < 3; i++) { const a = rnd() * 6.28, s = rx * (0.25 + rnd() * 0.15); B.add('rock', geo('rock'), mat('flat'), x + Math.cos(a) * rx * 0.95, s * 0.3, y + Math.sin(a) * ry * 0.95, s, s * 0.7, s, 0, rnd() * 6, 0, c); }
}
function crystal(B, x, y, size, rnd) {
  const cols = [0xb68cff, 0x8fd3ff, 0xe0b6ff];
  for (let i = 0; i < 5; i++) {
    const h = size * (0.8 + rnd() * 1.2), a = rnd() * 6.28, d = i ? size * 0.45 : 0;
    B.add('crys', geo('octa'), mat('glow'), x + Math.cos(a) * d, h * 0.5, y + Math.sin(a) * d, size * 0.3, h, size * 0.3, (rnd() - 0.5) * 0.6, rnd() * 3, (rnd() - 0.5) * 0.6, cols[i % 3]);
  }
}
function grave(B, x, y, rnd) {
  const c = new THREE.Color(0x8a8494).offsetHSL(0, 0, (rnd() - 0.5) * 0.1).getHex();
  B.add('box', geo('box'), mat('flat'), x, 10, y, 22, 20, 7, 0, (rnd() - 0.5) * 0.3, (rnd() - 0.5) * 0.15, c);
  B.add('cyl', geo('cyl'), mat('flat'), x, 20, y, 11, 7, 11, Math.PI / 2, 0, 0, c);
  B.add('box', geo('box'), mat('flat'), x, 1, y + 14, 18, 2, 20, 0, 0, 0, 0x4a3a4c);
}
function building(S, x, y, rx, ry, rnd) {
  const g = new THREE.Group();
  const h = 40 + rnd() * 60;
  const wall = [0xe8e2d8, 0xd8dce4, 0xf2e6d0, 0xc8d4e0][(rnd() * 4) | 0];
  const roof = [0x4f6d8f, 0x8f4f4f, 0x5f8f5a, 0x6a6a7a, 0xd88a3a][(rnd() * 5) | 0];
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(rx * 2, h, ry * 2), M(wall)); b.position.y = h / 2; g.add(b);
  const r = new THREE.Mesh(new THREE.BoxGeometry(rx * 2 - 6, 3, ry * 2 - 6), M(roof)); r.position.y = h + 1.5; g.add(r);
  for (let i = 0; i < 3; i++) { const u = new THREE.Mesh(new THREE.BoxGeometry(10, 7, 8), M(0xb8bcc4)); u.position.set((rnd() - 0.5) * (rx * 2 - 20), h + 6, (rnd() - 0.5) * (ry * 2 - 20)); g.add(u); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.position.set(x - HW, 0, y - HH);
  S.add(g);
}
function pokeCenter(S, x, y, rx, ry) {
  const g = new THREE.Group();
  const M = (c, e = 0) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.6 });
  const w = rx * 2, d = ry * 2;
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, 34, d), M(0xf6f1e6)); base.position.y = 17; g.add(base);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 8, 8, d + 8), M(0xe3350d)); roof.position.y = 38; g.add(roof);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(w + 10, 3, d + 10), M(0xffffff)); edge.position.y = 34; g.add(edge);
  // Pokéball en el tejado
  const r = Math.min(rx, ry) * 0.62;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 3, 32, 1, false, 0, Math.PI), M(0xff4a2a, 0.15)); top.position.y = 43.5; top.rotation.y = Math.PI / 2; g.add(top);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 3, 32, 1, false, Math.PI, Math.PI), M(0xffffff, 0.15)); bot.position.y = 43.5; bot.rotation.y = Math.PI / 2; g.add(bot);
  const band = new THREE.Mesh(new THREE.BoxGeometry(r * 2, 3.4, r * 0.18), M(0x1a1a1a)); band.position.y = 43.6; g.add(band);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.28, r * 0.28, 4, 20), M(0x1a1a1a)); btn.position.y = 43.8; g.add(btn);
  const btn2 = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.17, r * 0.17, 4.6, 20), M(0xffffff, 0.3)); btn2.position.y = 44; g.add(btn2);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.position.set(x - HW, 0, y - HH);
  S.add(g);
}
// ---------- construcciones y detalles: dan vida al mapa ----------
// coloca una pieza con desplazamiento local (lx a lo ancho, ly a lo hondo) girada 'a'
function part(B, key, g, m, cx, cy, a, lx, ly, h, sx, sy, sz, col, rx = 0, rz = 0) {
  const c = Math.cos(a), s = Math.sin(a);
  B.add(key, g, m, cx + lx * c - ly * s, h, cy + lx * s + ly * c, sx, sy, sz, rx, -a, rz, col);
}
const pick = (rnd, arr) => arr[(rnd() * arr.length) | 0];
const WALLS = [0xf2e6d0, 0xe8dcc8, 0xd9c7ad, 0xf6efe2, 0xe2d6c6];
const ROOFS = [0xd8543a, 0x3a6fd8, 0x4f9a4a, 0x8a5ad6, 0xe8a23a, 0xc43c5a];
function house(B, x, y, r, rnd, o = {}) {
  const a = (((rnd() * 4) | 0) * Math.PI) / 2 + (rnd() - 0.5) * 0.25;
  const w = r * 1.5, d = r * 1.1, h = r * 0.62;
  const wall = o.wall || pick(rnd, WALLS), roof = o.roof || pick(rnd, ROOFS);
  const dark = new THREE.Color(roof).multiplyScalar(0.62).getHex(), lite = new THREE.Color(roof).lerp(new THREE.Color(0xffffff), 0.12).getHex();
  // patio y camino de entrada
  if (!o.noYard) {
    part(B, 'yard', geo('box'), mat('flat'), x, y, a, 0, d * 0.95, 0.4, r * 0.34, 0.6, d * 0.9, o.path || 0xd9bf8a);
    for (const s of [-1, 1]) part(B, 'box', geo('box'), mat('flat'), x, y, a, s * w * 0.62, d * 0.15, 3.5, 2, 7, d * 1.3, o.fence || 0xe8e0d0);
  }
  part(B, 'box', geo('box'), mat('flat'), x, y, a, 0, 0, h / 2, w, h, d, wall);
  // tejado a dos aguas: un faldón claro y otro oscuro para que se lea desde arriba
  const sl = 0.55, half = w * 0.56;
  part(B, 'box', geo('box'), mat('flat'), x, y, a, -half / 2 * Math.cos(sl), 0, h + half / 2 * Math.sin(sl), half * 1.02, 2.2, d * 1.18, lite, 0, sl);
  part(B, 'box', geo('box'), mat('flat'), x, y, a, half / 2 * Math.cos(sl), 0, h + half / 2 * Math.sin(sl), half * 1.02, 2.2, d * 1.18, dark, 0, -sl);
  part(B, 'box', geo('box'), mat('flat'), x, y, a, 0, 0, h + half * Math.sin(sl) + 0.6, 2.6, 2.6, d * 1.2, new THREE.Color(roof).multiplyScalar(0.45).getHex());
  part(B, 'box', geo('box'), mat('flat'), x, y, a, w * 0.24, -d * 0.18, h + r * 0.48, r * 0.18, r * 0.5, r * 0.18, 0x8a6a5a);
  part(B, 'box', geo('box'), mat('flat'), x, y, a, 0, d / 2 + 0.6, h * 0.34, r * 0.26, h * 0.68, 1.2, 0x6a4422);
  for (const s of [-1, 1]) part(B, 'win', geo('box'), mat('glow'), x, y, a, s * w * 0.3, d / 2 + 0.6, h * 0.55, r * 0.22, r * 0.18, 1, o.night ? 0xffd27a : 0x9fd8ff);
  if (o.snow) for (const s of [-1, 1]) part(B, 'box', geo('box'), mat('flat'), x, y, a, s * half / 2 * Math.cos(sl), 0, h + half / 2 * Math.sin(sl) + 1.4, half * 0.8, 1.2, d * 1.1, 0xffffff, 0, -s * sl);
}
function hut(B, x, y, r, rnd, roof = 0xd8b46a) {
  B.add('cyl', geo('cyl'), mat('flat'), x, r * 0.35, y, r * 0.75, r * 0.7, r * 0.75, 0, 0, 0, 0xb08858);
  B.add('cone', geo('cone'), mat('flat'), x, r * 0.95, y, r * 1.05, r * 0.75, r * 1.05, 0, rnd() * 6, 0, roof);
  B.add('box', geo('box'), mat('flat'), x, r * 0.22, y + r * 0.74, r * 0.3, r * 0.42, 1.2, 0, 0, 0, 0x4a3018);
}
function tent(B, x, y, r, rnd) {
  const a = rnd() * 6.28, col = pick(rnd, [0xe8762a, 0x3a8fd8, 0x4fae4a, 0xd84a5a, 0xe8c23a]);
  part(B, 'prism', geo('prism'), mat('flat'), x, y, a, 0, 0, r * 0.32, r * 0.75, r * 0.45, r * 1.3, col);
  part(B, 'prism', geo('prism'), mat('flat'), x, y, a, 0, r * 0.66, r * 0.2, r * 0.28, r * 0.25, 0.8, 0x3a2a1c);
  campfire(B, x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.1, r * 0.35, rnd);
}
function campfire(B, x, y, r, rnd) {
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; B.add('pebble', geo('pebble'), mat('flat'), x + Math.cos(a) * r, r * 0.15, y + Math.sin(a) * r, r * 0.28, r * 0.2, r * 0.28, 0, rnd() * 6, 0, 0x8a8478); }
  for (let i = 0; i < 3; i++) B.add('box', geo('box'), mat('flat'), x, r * 0.15, y, r * 1.3, r * 0.15, r * 0.15, 0, i * 1.05, 0, 0x5a3a1c);
  B.add('flame', geo('cone'), mat('glow'), x, r * 0.45, y, r * 0.45, r * 0.8, r * 0.45, 0, 0, 0, 0xff8a2a);
  B.add('flame', geo('cone'), mat('glow'), x, r * 0.4, y, r * 0.25, r * 0.5, r * 0.25, 0, 0, 0, 0xffe066);
}
function well(B, x, y, r, rnd) {
  B.add('cyl', geo('cyl'), mat('flat'), x, r * 0.22, y, r * 0.6, r * 0.45, r * 0.6, 0, 0, 0, 0x9a9284);
  B.add('scyl', geo('cyl'), mat('smooth'), x, r * 0.46, y, r * 0.45, 0.5, r * 0.45, 0, 0, 0, 0x2a5a9a);
  const a = rnd() * 3;
  for (const s of [-1, 1]) part(B, 'box', geo('box'), mat('flat'), x, y, a, s * r * 0.55, 0, r * 0.55, r * 0.08, r * 1.1, r * 0.08, 0x6a4422);
  part(B, 'prism', geo('prism'), mat('flat'), x, y, a + Math.PI / 2, 0, 0, r * 1.18, r * 0.45, r * 0.25, r * 1.4, 0xc0503a);
}
function igloo(B, x, y, r, rnd) {
  B.add('sblob', geo('blob'), mat('smooth'), x, 0, y, r * 0.95, r * 0.75, r * 0.95, 0, rnd() * 6, 0, 0xcfe2f4);
  const a = rnd() * 6.28;
  part(B, 'scyl', geo('cyl'), mat('smooth'), x, y, a, 0, r * 0.85, r * 0.18, r * 0.35, r * 0.5, r * 0.35, 0xe2eef8, Math.PI / 2);
  part(B, 'box', geo('box'), mat('flat'), x, y, a, 0, r * 1.1, r * 0.14, r * 0.3, r * 0.28, 0.6, 0x3a4a5a);
}
function snowman(B, x, y, r) {
  B.add('sblob', geo('blob'), mat('smooth'), x, r * 0.35, y, r * 0.45, r * 0.4, r * 0.45, 0, 0, 0, 0xffffff);
  B.add('sblob', geo('blob'), mat('smooth'), x, r * 0.85, y, r * 0.32, r * 0.3, r * 0.32, 0, 0, 0, 0xffffff);
  B.add('cone', geo('cone'), mat('flat'), x + r * 0.3, r * 0.9, y, r * 0.06, r * 0.3, r * 0.06, 0, 0, -Math.PI / 2, 0xff7a2a);
  B.add('cyl', geo('cyl'), mat('flat'), x, r * 1.2, y, r * 0.2, r * 0.25, r * 0.2, 0, 0, 0, 0x2a2a34);
}
function crates(B, x, y, r, rnd) {
  const n = 2 + ((rnd() * 2) | 0), a = rnd() * 6.28;
  for (let i = 0; i < n; i++) { const s = r * (0.45 + rnd() * 0.15); part(B, 'box', geo('box'), mat('flat'), x, y, a, (i - n / 2) * r * 0.5, (rnd() - 0.5) * r * 0.4, s / 2, s, s, s, pick(rnd, [0xb8864a, 0xa8763a, 0xc89a5a]), 0, (rnd() - 0.5) * 0.2); }
  if (rnd() < 0.6) part(B, 'box', geo('box'), mat('flat'), x, y, a, 0, 0, r * 0.72, r * 0.42, r * 0.42, r * 0.42, 0xb8864a);
}
function barrels(B, x, y, r, rnd) {
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + rnd(); B.add('cyl', geo('cyl'), mat('flat'), x + Math.cos(a) * r * 0.35, r * 0.3, y + Math.sin(a) * r * 0.35, r * 0.24, r * 0.6, r * 0.24, 0, 0, 0, pick(rnd, [0x8a5a30, 0x7a4a28, 0x5a7a4a])); }
}
function boulder(B, th, x, y, r, rnd) {
  rock(B, th, x, y, r * 0.95, r * 0.85, rnd);
  for (let i = 0; i < 4; i++) { const a = rnd() * 6.28; B.add('blob', geo('blob'), mat('flat'), x + Math.cos(a) * r * 0.35, r * 0.55, y + Math.sin(a) * r * 0.3, r * 0.3, r * 0.12, r * 0.3, 0, rnd() * 6, 0, 0x5a9a3a); }
}
function ruins(B, x, y, r, rnd, col = 0xd8ccb4) {
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + 0.4, h = r * (0.4 + rnd() * 1.1);
    B.add('cyl', geo('cyl'), mat('flat'), x + Math.cos(a) * r * 0.6, h / 2, y + Math.sin(a) * r * 0.6, r * 0.16, h, r * 0.16, 0, 0, 0, col);
  }
  B.add('box', geo('box'), mat('flat'), x + r * 0.1, r * 0.1, y - r * 0.1, r * 0.9, r * 0.2, r * 0.3, 0, rnd() * 3, 0.1, col);
  B.add('box', geo('box'), mat('flat'), x, r * 0.04, y, r * 1.5, r * 0.08, r * 1.5, 0, 0.3, 0, new THREE.Color(col).multiplyScalar(0.8).getHex());
}
function minecart(B, x, y, r, rnd) {
  const a = rnd() * 6.28;
  for (const s of [-1, 1]) part(B, 'box', geo('box'), mat('flat'), x, y, a, 0, s * r * 0.3, 0.6, r * 2.6, 1, r * 0.08, 0x6a6a72);
  for (let i = -3; i <= 3; i++) part(B, 'box', geo('box'), mat('flat'), x, y, a, i * r * 0.38, 0, 0.4, r * 0.12, 0.8, r * 0.8, 0x6a4422);
  part(B, 'box', geo('box'), mat('flat'), x, y, a, 0, 0, r * 0.4, r * 0.9, r * 0.5, r * 0.6, 0x8a8a94);
  part(B, 'blob2', geo('blob2'), mat('flat'), x, y, a, 0, 0, r * 0.68, r * 0.38, r * 0.18, r * 0.25, 0xb68cff);
}
function statue(B, x, y, r, dark) {
  B.add('box', geo('box'), mat('flat'), x, r * 0.25, y, r * 0.9, r * 0.5, r * 0.9, 0, 0.785, 0, dark ? 0x4a4458 : 0xc8c0b0);
  B.add('sblob', geo('blob'), mat('smooth'), x, r * 0.85, y, r * 0.42, r * 0.42, r * 0.42, 0, 0, 0, 0xe3350d);
  B.add('scyl', geo('cyl'), mat('smooth'), x, r * 0.85, y, r * 0.43, r * 0.08, r * 0.43, 0, 0, 0, 0x1a1a1a);
}
function car(B, x, y, r, rnd) {
  const a = rnd() < 0.5 ? 0 : Math.PI / 2, col = pick(rnd, [0xd84a3a, 0x3a7ad8, 0xf2c23a, 0xf4f4f4, 0x4aae5a]);
  part(B, 'box', geo('box'), mat('flat'), x, y, a, 0, 0, r * 0.22, r * 1.5, r * 0.3, r * 0.75, col);
  part(B, 'box', geo('box'), mat('flat'), x, y, a, -r * 0.05, 0, r * 0.5, r * 0.8, r * 0.28, r * 0.68, 0x9fc8e8);
}
function mushrooms(B, x, y, r, rnd) {
  for (let i = 0; i < 4; i++) {
    const a = rnd() * 6.28, d = i ? r * 0.55 : 0, s = r * (0.25 + rnd() * 0.2), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    B.add('cyl', geo('cyl'), mat('flat'), px, s * 0.5, py, s * 0.3, s, s * 0.3, 0, 0, 0, 0xf2ead8);
    B.add('sblob', geo('blob'), mat('smooth'), px, s * 1.05, py, s * 0.85, s * 0.45, s * 0.85, 0, 0, 0, pick(rnd, [0xd8443a, 0xe8762a, 0x8a5ad6]));
  }
}
function logs(B, x, y, r, rnd) {
  const a = rnd() * 6.28;
  for (let i = 0; i < 3; i++) part(B, 'cyl', geo('cyl'), mat('flat'), x, y, a, (i - 1) * r * 0.32, 0, r * 0.18, r * 0.16, r * 1.3, r * 0.16, 0x8a5a30, 0, Math.PI / 2);
  part(B, 'cyl', geo('cyl'), mat('flat'), x, y, a, 0, 0, r * 0.45, r * 0.16, r * 1.2, r * 0.16, 0x7a4a28, 0, Math.PI / 2);
}
function haystack(B, x, y, r, rnd) {
  B.add('blob2', geo('blob2'), mat('flat'), x, r * 0.25, y, r * 0.7, r * 0.6, r * 0.7, 0, rnd() * 6, 0, 0xe8c25a);
  B.add('blob2', geo('blob2'), mat('flat'), x + r * 0.7, r * 0.15, y + r * 0.3, r * 0.4, r * 0.35, r * 0.4, 0, rnd() * 6, 0, 0xd8b04a);
}
function sign(B, x, y, s, rnd) {
  const a = rnd() * 6.28;
  B.add('box', geo('box'), mat('flat'), x, s * 0.5, y, s * 0.12, s, s * 0.12, 0, 0, 0, 0x6a4422);
  part(B, 'box', geo('box'), mat('flat'), x, y, a, 0, 0, s * 0.95, s * 0.9, s * 0.45, s * 0.1, 0xc8965a);
}
function lamp(B, x, y, s) {
  B.add('cyl', geo('cyl'), mat('flat'), x, s * 0.6, y, s * 0.06, s * 1.2, s * 0.06, 0, 0, 0, 0x3a3a44);
  B.add('lampg', geo('blob'), mat('glow'), x, s * 1.25, y, s * 0.16, s * 0.2, s * 0.16, 0, 0, 0, 0xffd27a);
}
function fence(B, x1, y1, x2, y2, col = 0xc89a5a) {
  const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), n = Math.max(1, Math.round(L / 14));
  for (let i = 0; i <= n; i++) { const t = i / n; B.add('box', geo('box'), mat('flat'), x1 + (x2 - x1) * t, 5, y1 + (y2 - y1) * t, 2.4, 10, 2.4, 0, 0, 0, col); }
  for (const h of [4, 8]) B.add('box', geo('box'), mat('flat'), (x1 + x2) / 2, h, (y1 + y2) / 2, L, 1.4, 1.2, 0, -a, 0, col);
}
// piezas grandes por tema (sustituyen árboles/rocas que ya bloquean) y detalles pequeños
const LANDMARKS = {
  grass: ['house', 'house', 'well', 'hay', 'statue'], garden: ['house', 'well', 'statue', 'house'], lake: ['house', 'well', 'tent', 'house'],
  forest: ['tent', 'mush', 'logs', 'boulder'], beach: ['hut', 'hut', 'crates', 'barrels'], snow: ['igloo', 'snowhouse', 'snowman', 'crates'],
  swamp: ['hut', 'barrels', 'boulder', 'logs'], cave: ['cart', 'crates', 'boulder', 'cart'], volcano: ['ruins', 'boulder', 'darkstatue'],
  ghost: ['haunted', 'ruins', 'haunted', 'barrels'], city: ['car', 'car', 'statue', 'crates'], rock: ['ruins', 'tent', 'cart', 'boulder'], desert: ['ruins', 'tent', 'barrels', 'ruins'],
};
const SMALL = {
  grass: ['sign', 'fence', 'crates', 'hay'], garden: ['sign', 'fence', 'lamp'], lake: ['sign', 'fence', 'logs'], forest: ['sign', 'logs', 'mush', 'camp'],
  beach: ['crates', 'barrels', 'sign'], snow: ['snowman', 'sign', 'crates'], swamp: ['barrels', 'sign', 'logs'], cave: ['lamp', 'crates', 'cart'],
  volcano: ['ruins', 'sign'], ghost: ['lamp', 'fence', 'sign'], city: ['lamp', 'car', 'crates'], rock: ['sign', 'barrels', 'camp'], desert: ['sign', 'barrels', 'camp'],
};
function landmark(B, th, theme, kind, x, y, r, rnd) {
  switch (kind) {
    case 'house': house(B, x, y, r, rnd); break;
    case 'snowhouse': house(B, x, y, r, rnd, { snow: true, roof: 0x8a4a3a }); break;
    case 'haunted': house(B, x, y, r, rnd, { wall: 0x5a5068, roof: 0x2a2434, night: true }); break;
    case 'hut': hut(B, x, y, r * 0.9, rnd, theme === 'swamp' ? 0x7a8a4a : 0xd8b46a); break;
    case 'tent': tent(B, x, y, r * 0.85, rnd); break;
    case 'camp': campfire(B, x, y, r * 0.5, rnd); break;
    case 'well': well(B, x, y, r * 0.8, rnd); break;
    case 'igloo': igloo(B, x, y, r * 0.9, rnd); break;
    case 'snowman': snowman(B, x, y, r * 0.9); break;
    case 'crates': crates(B, x, y, r * 0.7, rnd); break;
    case 'barrels': barrels(B, x, y, r * 0.8, rnd); break;
    case 'boulder': boulder(B, th, x, y, r, rnd); break;
    case 'ruins': ruins(B, x, y, r * 0.9, rnd, theme === 'volcano' ? 0x4a3a40 : theme === 'ghost' ? 0x8a8494 : 0xd8ccb4); break;
    case 'cart': minecart(B, x, y, r * 0.6, rnd); break;
    case 'statue': statue(B, x, y, r * 0.7, false); break;
    case 'darkstatue': statue(B, x, y, r * 0.7, true); break;
    case 'car': car(B, x, y, r * 0.7, rnd); break;
    case 'mush': mushrooms(B, x, y, r * 0.8, rnd); break;
    case 'logs': logs(B, x, y, r * 0.8, rnd); break;
    case 'hay': haystack(B, x, y, r * 0.7, rnd); break;
    case 'sign': sign(B, x, y, 14, rnd); break;
    case 'lamp': lamp(B, x, y, 22); break;
    case 'fence': { const a = rnd() * 3.14, L = 26 + rnd() * 24; fence(B, x - Math.cos(a) * L / 2, y - Math.sin(a) * L / 2, x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2, theme === 'ghost' ? 0x4a4450 : 0xc89a5a); break; }
  }
}
function softDot() {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}
function cloudTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  const r = seededRand(5);
  for (let i = 0; i < 14; i++) {
    const px = r() * 256, py = r() * 256, s = 30 + r() * 50;
    for (const [ox, oy] of [[0, 0], [256, 0], [0, 256], [-256, 0], [0, -256]]) {
      const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, s);
      g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.beginPath(); x.arc(px + ox, py + oy, s, 0, 7); x.fill();
    }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 1.4);
  return t;
}

// ---------- pase final "estilo sprite": contorno oscuro donde cambia la altura y sombreado en pocas bandas ----------
const SPRITE_FRAG = `
uniform sampler2D tColor; uniform sampler2D tDepth; uniform vec2 texel; uniform float bands; uniform float edge;
varying vec2 vUv;
float D(vec2 o) { return texture2D(tDepth, vUv + o * texel).x; }
void main() {
  vec3 col = texture2D(tColor, vUv).rgb;
  float d = D(vec2(0.0));
  // borde de un objeto elevado (árbol, roca, casa…): algún vecino está bastante más abajo
  float far = max(max(D(vec2(1.0, 0.0)), D(vec2(-1.0, 0.0))), max(D(vec2(0.0, 1.0)), D(vec2(0.0, -1.0))));
  float outline = step(edge, far - d);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 c = clamp(gl_FragColor.rgb, 0.0, 1.0);
  // sombreado por bandas conservando el tono (como la paleta corta de los sprites)
  float L = max(dot(c, vec3(0.299, 0.587, 0.114)), 1e-3);
  float Lq = max(floor(L * bands + 0.5) / bands, 0.5 / bands);
  c = clamp(c * (Lq / L), 0.0, 1.0);
  // algo más de saturación
  float g = dot(c, vec3(0.299, 0.587, 0.114)); c = clamp(mix(vec3(g), c, 1.15), 0.0, 1.0);
  // contorno: versión muy oscura del propio color
  c = mix(c, c * 0.28 + vec3(0.03, 0.02, 0.01), outline * 0.9);
  gl_FragColor = vec4(c, 1.0);
}`;
function spritePass() {
  const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
  rt.depthTexture = new THREE.DepthTexture(2, 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: { tColor: { value: rt.texture }, tDepth: { value: rt.depthTexture }, texel: { value: new THREE.Vector2(0.5, 0.5) }, bands: { value: 7 }, edge: { value: 6 / 1999 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: SPRITE_FRAG, depthTest: false, depthWrite: false,
  });
  const scene = new THREE.Scene(); scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  return { rt, mat, scene, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), size: new THREE.Vector2() };
}

// ---------- mundo ----------
export class World3D {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // el mapa es estático: la sombra se calcula una vez por mapa, no en cada frame
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // cámara cenital ortográfica: el campo 1000x640 llena el lienzo exactamente
    this.camera = new THREE.OrthographicCamera(-HW, HW, HH, -HH, 1, 2000);
    this.camera.position.set(0, 1000, 0);
    this.camera.up.set(0, 0, -1);
    this.camera.lookAt(0, 0, 0);
    this.scene = null; this.anim = [];
    // segundos mínimos entre repintados cuando sólo se mueve la animación ambiental (agua, nieve…)
    this.animStep = 1 / 30; this.lastR = -1; this.dirty = true;
    this.post = spritePass();
  }
  resize(pr) {
    const w = this.cw || W, h = this.ch || H, k = [pr, w, h].join();
    if (k === this.sizeKey) return; // redimensionar borra el lienzo: sólo si cambia de verdad
    this.sizeKey = k; this.renderer.setPixelRatio(pr); this.renderer.setSize(w, h, false); this.dirty = true;
  }
  // coordenadas de juego -> pantalla: identidad (h eleva ligeramente en pantalla para efectos)
  project(gx, gy, h = 0) { return { x: gx, y: gy - h * 0.35, s: 1 }; }
  unproject(sx, sy) { return { x: sx, y: sy }; }
  dispose() {
    if (!this.scene) return;
    this.scene.traverse(o => {
      if (o.geometry && !Object.values(GEO).includes(o.geometry)) o.geometry.dispose();
      if (o.material) for (const m of [].concat(o.material)) { if (Object.values(MATS).includes(m)) continue; if (m.map) m.map.dispose(); m.dispose(); }
    });
    this.scene = null; this.anim = [];
  }
  // fw/fh: unidades de juego visibles; cw/ch: tamaño del lienzo en px lógicos
  setView(fw, fh, cw = fw, ch = fh) {
    this.fw = fw; this.fh = fh; this.cw = cw; this.ch = ch; this.dirty = true;
    Object.assign(this.camera, { left: -fw / 2, right: fw / 2, top: fh / 2, bottom: -fh / 2 });
    this.camera.updateProjectionMatrix();
    if (this.built && this.built[2]) { const [mx, my] = this.margins(); if (mx > this.mx || my > this.my) this.setMap(...this.built); }
  }
  // desplaza la cámara (dx,dy en unidades de juego) cuando el campo no está centrado
  camShift(dx, dy) {
    const c = this.camera;
    Object.assign(c, { left: -this.fw / 2 - dx, right: this.fw / 2 - dx, top: this.fh / 2 + dy, bottom: -this.fh / 2 + dy });
    c.updateProjectionMatrix(); this.dirty = true;
  }
  // margen de escenario necesario para llenar la vista (pantallas muy anchas o altas piden más)
  margins() {
    const need = (view, size, min) => Math.max(min, Math.min(VIEW_MAX, Math.ceil((view - size) / 2)));
    return [need(this.fw || 0, W, MX), need(this.fh || 0, H, MY)];
  }
  setMap(map, texScale = 1.6, extend = true) {
    const [mx, my] = extend ? this.margins() : [0, 0];
    this.dispose(); this.built = [map, texScale, extend];
    const th = THEMES[map.theme];
    const rnd = seededRand(map.id.charCodeAt(0) * 17 + map.id.length * 7 + (map.id.charCodeAt(1) || 0));
    const S = this.scene = new THREE.Scene();
    S.background = new THREE.Color(th.ground);
    S.add(new THREE.HemisphereLight(th.hemi[0], th.hemi[1], th.hemi[2]));
    const sun = new THREE.DirectionalLight(th.sun[0], th.sun[1]);
    sun.position.set(-320, 700, -260); sun.castShadow = true;
    sun.shadow.mapSize.set(this.shadowSize || 2048, this.shadowSize || 2048);
    Object.assign(sun.shadow.camera, { left: -720 - mx, right: 720 + mx, top: 620 + my, bottom: -620 - my, near: 100, far: 2000 });
    this.renderer.shadowMap.enabled = this.shadowSize !== 0;
    this.renderer.shadowMap.needsUpdate = true; this.dirty = true;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.5;
    S.add(sun); S.add(sun.target);
    const field = new THREE.Mesh(new THREE.PlaneGeometry(W + mx * 2, H + my * 2), new THREE.MeshStandardMaterial({ map: groundTexture(map, texScale, mx, my), roughness: 0.95 }));
    field.rotation.x = -Math.PI / 2; field.receiveShadow = true; S.add(field);
    this.mx = mx; this.my = my;
    const paths = extendPaths(map.paths).map(buildPath);
    const B = new Batch();
    let lights = 0;
    const lmk = LANDMARKS[map.theme] || LANDMARKS.grass;
    let lmkI = 0;
    // los dos obstáculos convertibles más grandes siempre son construcciones
    const CONV = ['tree', 'pine', 'palm', 'deadtree', 'cactus', 'rock', 'bush'];
    const forced = new Set(map.obst.filter(o => CONV.includes(o[0]) && o[3] >= 20).sort((p, q) => q[3] - p[3]).slice(0, 2).map(o => o[1] * 10000 + o[2]));
    for (const [t, ox, oy, rx, ry] of [...map.obst, ...mapProps(map)]) {
      const px = ox - HW, pz = oy - HH;
      if (t === 'prop') { landmark(B, th, map.theme, lmk[lmkI++ % lmk.length], ox, oy, rx * 1.1, rnd); continue; }
      if (CONV.includes(t) && rx >= 20 && (forced.has(ox * 10000 + oy) || rnd() < 0.3)) { landmark(B, th, map.theme, lmk[lmkI++ % lmk.length], ox, oy, Math.max(rx, ry) * 1.05, rnd); continue; }
      if (isWater(t)) {
        const m = new THREE.Mesh(new THREE.CircleGeometry(1, 72), waterMaterial(th));
        m.material.uniforms.asp.value = rx / ry;
        m.scale.set(rx + 3, ry + 3, 1); m.rotation.x = -Math.PI / 2; m.position.set(px, 0.6, pz);
        m.receiveShadow = true; S.add(m); this.anim.push(m.material);
        if (!['cave', 'beach', 'snow'].includes(map.theme)) for (let i = 0; i < Math.max(2, rx / 28); i++) {
          const a = rnd() * 6.28, r = 0.5 + rnd() * 0.35;
          const lx = ox + Math.cos(a) * rx * r, ly = oy + Math.sin(a) * ry * r;
          if (paths.some(p => p.segs.some(g => distSeg(lx, ly, g) < PATH_W))) continue;
          B.add('lily', new THREE.CylinderGeometry(1, 1, 0.6, 12, 1, false, 0.4, 5.6), mat('smooth'), lx, 1.2, ly, 6 + rnd() * 4, 1, 6 + rnd() * 4, 0, rnd() * 6, 0, map.theme === 'swamp' ? 0x5a7a3a : 0x4caf50);
          if (rnd() < 0.4) B.add('fl', geo('blob'), mat('smooth'), lx, 2.5, ly, 2.4, 1.6, 2.4, 0, 0, 0, 0xffb6d5);
        }
        this.bridges(B, paths, ox, oy, rx, ry);
      } else if (t === 'ice') {
        const m = new THREE.Mesh(new THREE.CircleGeometry(1, 64), iceMaterial());
        m.scale.set(rx, ry, 1); m.rotation.x = -Math.PI / 2; m.position.set(px, 0.5, pz); m.receiveShadow = true; S.add(m);
      } else if (t === 'lava') {
        const m = new THREE.Mesh(new THREE.CircleGeometry(1, 64), lavaMaterial());
        m.scale.set(rx, ry, 1); m.rotation.x = -Math.PI / 2; m.position.set(px, 0.6, pz);
        S.add(m); this.anim.push(m.material);
        if (lights++ < 4) { const l = new THREE.PointLight(0xff6a1a, 80, Math.max(rx, ry) * 4, 1.4); l.position.set(px, 40, pz); S.add(l); }
        this.particles(S, 'embers', ox, oy, rx, ry, rnd);
      } else if (t === 'tree') tree(B, th.tree === 'none' ? THEMES.grass : th, th.tree === 'none' ? 'round' : th.tree === 'cactus' ? 'round' : th.tree, ox, oy, rx * 1.1, rnd);
      else if (t === 'pine') tree(B, th, th.tree === 'snowpine' ? 'snowpine' : 'pine', ox, oy, rx * 1.1, rnd);
      else if (t === 'palm') tree(B, th, 'palm', ox, oy, rx * 1.1, rnd);
      else if (t === 'deadtree') tree(B, th, 'dead', ox, oy, rx * 1.1, rnd);
      else if (t === 'cactus') tree(B, th, 'cactus', ox, oy, rx * 1.1, rnd);
      else if (t === 'bush') tree(B, th, 'bush', ox, oy, rx, rnd);
      else if (t === 'rock') rock(B, th, ox, oy, rx, ry, rnd);
      else if (t === 'crystal') { crystal(B, ox, oy, rx * 0.8, rnd); if (lights++ < 6) { const l = new THREE.PointLight(0xb68cff, 50, rx * 7, 1.5); l.position.set(px, 30, pz); S.add(l); } }
      else if (t === 'grave') grave(B, ox, oy, rnd);
      else if (t === 'building') building(S, ox, oy, rx, ry, rnd);
      else if (t === 'center') pokeCenter(S, ox, oy, rx, ry);
    }
    this.pathStones(B, map, th, paths, rnd);
    this.details(B, map, th, paths, rnd);
    this.fieldDecor(B, map, th, paths, rnd);
    this.border(B, S, map, th, paths, rnd);
    B.flush(S);
    if (th.clouds) {
      const tex = cloudTexture();
      const cl = new THREE.Mesh(new THREE.PlaneGeometry(W + mx * 2 + 40, H + my * 2 + 40), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.13, depthWrite: false, color: 0x000000 }));
      cl.rotation.x = -Math.PI / 2; cl.position.y = 300; S.add(cl);
      this.anim.push({ tick: t => { tex.offset.set(t * 0.006, t * 0.003); } });
    }
    if (th.fx && th.fx !== 'embers') this.particles(S, th.fx, HW, HH, HW + mx, HH + my, rnd);
  }
  // tablones sobre el agua allí donde la cruza el camino
  bridges(B, paths, ox, oy, rx, ry) {
    for (const p of paths) {
      for (let s = 0; s < p.len; s += 7) {
        const q = p.at(s);
        const k = ((q.x - ox) / (rx + 16)) ** 2 + ((q.y - oy) / (ry + 16)) ** 2;
        if (k > 1) continue;
        B.add('plank', geo('box'), mat('flat'), q.x, 3.5, q.y, 6, 3, PATH_W + 12, 0, -q.ang, 0, (s / 7) % 2 ? 0x9a6a3a : 0x8a5c30);
        if (((s / 7) | 0) % 3 === 0) for (const side of [-1, 1]) {
          const nx = -Math.sin(q.ang) * (PATH_W / 2 + 7) * side, ny = Math.cos(q.ang) * (PATH_W / 2 + 7) * side;
          B.add('post', geo('box'), mat('flat'), q.x + nx, 7, q.y + ny, 4, 10, 4, 0, -q.ang, 0, 0x6a4422);
        }
      }
    }
  }
  pathStones(B, map, th, paths, rnd) {
    if (!th.stone) return;
    for (const bp of paths) for (let s = 0; s < bp.len; s += 12) {
      const q = bp.at(s);
      for (const side of [-1, 1]) {
        const off = (PATH_W / 2 + 6) * side;
        const x = q.x - Math.sin(q.ang) * off, y = q.y + Math.cos(q.ang) * off;
        if (x < -this.mx || y < -this.my || x > W + this.mx || y > H + this.my || rnd() < 0.25) continue;
        if (paths.some(p => p.segs.some(g => distSeg(x, y, g) < PATH_W / 2 + 2))) continue;
        if (map.obst.some(([t, ox, oy, rx, ry]) => isWater(t) && ((x - ox) / (rx + 12)) ** 2 + ((y - oy) / (ry + 12)) ** 2 < 1)) continue;
        const sz = 2.6 + rnd() * 2.4;
        B.add('pebble', geo('pebble'), mat('flat'), x, sz * 0.3, y, sz * 1.3, sz * 0.7, sz, rnd(), rnd() * 6, rnd(), new THREE.Color(th.stone).multiplyScalar(0.8 + rnd() * 0.35).getHex());
      }
    }
  }
  freeSpot(map, paths, x, y, pad) {
    if (paths.some(p => p.segs.some(g => distSeg(x, y, g) < PATH_W / 2 + pad))) return false;
    if (this.extra && this.extra.some(([ex, ey, er]) => Math.hypot(x - ex, y - ey) < er + pad)) return false;
    for (const [t, ox, oy, rx, ry] of [...map.obst, ...mapProps(map)]) { const e = t === 'center' || t === 'building' || t === 'prop' ? 12 : 0; const nx = (x - ox) / (rx + pad + e), ny = (y - oy) / (ry + pad + e); if (nx * nx + ny * ny < 1) return false; }
    return true;
  }
  // detalles junto al camino dentro del mapa y aldeas en el margen exterior
  details(B, map, th, paths, rnd) {
    this.extra = [];
    const small = SMALL[map.theme] || SMALL.grass, big = LANDMARKS[map.theme] || LANDMARKS.grass;
    // pequeños: cerca del camino (no bloquean, son bajos)
    let n = 0;
    for (let i = 0; i < 400 && n < 9; i++) {
      const p = paths[(rnd() * paths.length) | 0], q = p.at(rnd() * p.len), side = rnd() < 0.5 ? -1 : 1, off = PATH_W / 2 + 16 + rnd() * 12;
      const x = q.x - Math.sin(q.ang) * off * side, y = q.y + Math.cos(q.ang) * off * side;
      if (x < 30 || y < 30 || x > W - 30 || y > H - 30 || !this.freeSpot(map, paths, x, y, 10)) continue;
      landmark(B, th, map.theme, small[n % small.length], x, y, 18, rnd); this.extra.push([x, y, 22]); n++;
    }
    // grandes: en el margen exterior (visible en pantallas anchas)
    const mx = this.mx, my = this.my;
    if (!mx && !my) return;
    let m = 0;
    for (let i = 0; i < 1500 && m < 16; i++) {
      const x = rnd() * (W + mx * 2) - mx, y = rnd() * (H + my * 2) - my;
      const out = Math.max(-x, -y, x - W, y - H);
      if (out < 34 || !this.freeSpot(map, paths, x, y, 26)) continue;
      const r = 24 + rnd() * 10;
      landmark(B, th, map.theme, big[m % big.length], x, y, r, rnd); this.extra.push([x, y, r + 10]); m++;
      if (['house', 'snowhouse', 'haunted'].includes(big[m % big.length]) && rnd() < 0.6) fence(B, x - r * 1.3, y + r * 1.2, x + r * 1.3, y + r * 1.2, map.theme === 'ghost' ? 0x4a4450 : 0xc89a5a);
    }
  }
  fieldDecor(B, map, th, paths, rnd) {
    const tufts = [], flowers = [];
    const area = (W + this.mx * 2) * (H + this.my * 2) / (W * H);
    const nT = th.tuft === 'none' ? 0 : Math.round(320 * area), nF = Math.round(120 * (th.flowerMul || 1) * area);
    for (let i = 0; i < 3000 * area && (tufts.length < nT || flowers.length < nF); i++) {
      const x = rnd() * (W + this.mx * 2) - this.mx, y = rnd() * (H + this.my * 2) - this.my;
      if (!this.freeSpot(map, paths, x, y, 6)) continue;
      if (rnd() < 0.68) { if (tufts.length < nT) tufts.push([x, y]); } else if (flowers.length < nF) flowers.push([x, y]);
    }
    for (const [x, y] of tufts) {
      const s = 2.2 + rnd() * 2.4;
      if (th.tuft === 'grass' || th.tuft === 'reed') {
        const c = new THREE.Color(th.leaf[(rnd() * th.leaf.length) | 0]).offsetHSL(0, 0.05, 0.08 + (rnd() - 0.3) * 0.12).getHex();
        for (let j = 0; j < 3; j++) B.add('tuft', geo('tuft'), mat('flat'), x + (rnd() - 0.5) * 5, s * (th.tuft === 'reed' ? 2 : 1), y + (rnd() - 0.5) * 5, s * 0.6, s * (th.tuft === 'reed' ? 4 : 2.2), s * 0.6, (rnd() - 0.5) * 0.5, rnd() * 6, (rnd() - 0.5) * 0.5, c);
      } else if (th.tuft === 'snow') B.add('pebble', geo('blob'), mat('smooth'), x, 0, y, s * 2.2, s * 0.8, s * 1.8, 0, rnd() * 6, 0, 0xffffff);
      else if (th.tuft === 'beach') B.add('pebble', geo('pebble'), mat('flat'), x, s * 0.2, y, s * 0.9, s * 0.5, s * 0.7, rnd(), rnd() * 6, rnd(), [0xffffff, 0xffd0c0, 0xe8d8b0][(rnd() * 3) | 0]);
      else B.add('pebble', geo('pebble'), mat('flat'), x, s * 0.25, y, s * 1.2, s * 0.6, s, rnd(), rnd() * 6, rnd(), new THREE.Color(th.rock).offsetHSL(0, 0, (rnd() - 0.4) * 0.15).getHex());
    }
    const glowF = th.glow;
    for (const [x, y] of flowers) {
      const s = 1.8 + rnd() * 1.4, c = th.flowers[(rnd() * th.flowers.length) | 0];
      if (map.theme === 'cave') { B.add('crys', geo('octa'), mat('glow'), x, s, y, s * 0.6, s * 2.2, s * 0.6, 0, rnd() * 3, 0, c); continue; }
      for (let j = 0; j < 4; j++) { const a = j * 1.57 + rnd(); B.add(glowF ? 'flg' : 'fl', geo('blob'), mat(glowF ? 'glow' : 'smooth'), x + Math.cos(a) * s * 0.9, s * 0.8, y + Math.sin(a) * s * 0.9, s * 0.8, s * 0.4, s * 0.8, 0, 0, 0, c); }
      B.add('fl', geo('blob'), mat('smooth'), x, s, y, s * 0.55, s * 0.4, s * 0.55, 0, 0, 0, 0xffe066);
    }
  }
  // marco denso en los bordes del mapa
  border(B, S, map, th, paths, rnd) {
    const kind = th.border;
    const spots = [];
    const edgeD = kind === 'city' ? 34 : 46;
    const mx = this.mx, my = this.my;
    // franja del borde + todo el margen exterior (más denso cuanto más lejos)
    const max = 140 + Math.round(((W + mx * 2) * (H + my * 2) - W * H) / 1700);
    for (let i = 0; i < 9000 && spots.length < max; i++) {
      const x = rnd() * (W + mx * 2 + 30) - mx - 15, y = rnd() * (H + my * 2 + 30) - my - 15;
      const inside = x > edgeD - 14 && y > edgeD - 14 && x < W - edgeD + 14 && y < H - edgeD + 14;
      if (inside) continue;
      const out = Math.max(-x, -y, x - W, y - H, 0);
      if (out > 0 && rnd() < 0.25 - Math.min(0.2, out / 600)) continue;
      if (!this.freeSpot(map, paths, x, y, kind === 'city' ? 14 : 18)) continue;
      if (spots.some(([a, b]) => Math.hypot(a - x, b - y) < (out > 30 ? 34 : 28))) continue;
      spots.push([x, y]);
    }
    for (const [x, y] of spots) {
      const s = 16 + rnd() * 12;
      if (kind === 'round') tree(B, th, 'round', x, y, s, rnd);
      else if (kind === 'pine' || kind === 'snowpine') tree(B, th, kind, x, y, s * 0.9, rnd);
      else if (kind === 'palm') { if (rnd() < 0.5) tree(B, th, 'palm', x, y, s, rnd); else rock(B, th, x, y, s * 0.6, s * 0.5, rnd); }
      else if (kind === 'swamp') { if (rnd() < 0.5) tree(B, th, 'dead', x, y, s, rnd); else tree(B, THEMES.forest, 'round', x, y, s * 0.8, rnd); }
      else if (kind === 'ghost') { if (rnd() < 0.55) tree(B, th, 'dead', x, y, s, rnd); else grave(B, x, y, rnd); }
      else if (kind === 'cave' || kind === 'volcano' || kind === 'canyon') { rock(B, th, x, y, s * 1.3, s * 1.1, rnd); if (kind === 'cave' && rnd() < 0.15) crystal(B, x, y, 10, rnd); }
      else if (kind === 'city') { if (rnd() < 0.6) tree(B, THEMES.grass, 'round', x, y, s * 0.65, rnd); else B.add('lamp', geo('cyl'), mat('flat'), x, 12, y, 1.6, 24, 1.6, 0, 0, 0, 0x5a5f66); }
    }
  }
  particles(S, type, cx, cy, rx, ry, rnd) {
    const n = Math.round(({ embers: 40, wisps: 26, fireflies: 40, snow: 160, leaves: 18, petals: 30, dust: 40 }[type] || 30) * (rx * ry) / (HW * HH));
    const col = { embers: 0xffb040, wisps: 0xb08cff, fireflies: 0xe8ff7a, snow: 0xffffff, leaves: 0x6cc24a, petals: 0xffa6c9, dust: 0xfff0c8 }[type];
    const size = { embers: 5, wisps: 22, fireflies: 7, snow: 5, leaves: 6, petals: 6, dust: 3 }[type];
    const g = new THREE.BufferGeometry(), arr = new Float32Array(n * 3), seeds = [];
    for (let i = 0; i < n; i++) seeds.push([cx + (rnd() - 0.5) * rx * 2, cy + (rnd() - 0.5) * ry * 2, rnd(), rnd()]);
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const pm = new THREE.PointsMaterial({ color: col, size, map: softDot(), transparent: true, opacity: type === 'dust' ? 0.35 : 0.9, depthWrite: false, blending: type === 'snow' || type === 'leaves' || type === 'petals' ? THREE.NormalBlending : THREE.AdditiveBlending, sizeAttenuation: false });
    const pts = new THREE.Points(g, pm); pts.frustumCulled = false;
    S.add(pts);
    this.anim.push({ tick: t => {
      for (let i = 0; i < n; i++) {
        const [x, y, a, b] = seeds[i];
        let px = x, py = y;
        if (type === 'embers') { const k = (t * 0.3 + a) % 1; py = y - k * 60; px = x + Math.sin(t + a * 9) * 6; }
        else if (type === 'snow' || type === 'leaves' || type === 'petals' || type === 'dust') { const sp = type === 'snow' ? 28 : 18, FW = rx * 2 + 40, FH = ry * 2 + 40, x0 = cx - rx - 20, y0 = cy - ry - 20; px = (((x - x0) + t * sp * (0.6 + b) + Math.sin(t * 0.7 + a * 6) * 10) % FW + FW) % FW + x0; py = (((y - y0) + t * sp * 0.5 * (0.5 + a)) % FH + FH) % FH + y0; }
        else { px = x + Math.sin(t * (0.3 + a * 0.4) + b * 9) * 30; py = y + Math.cos(t * (0.25 + b * 0.4) + a * 7) * 24; }
        arr[i * 3] = px - HW; arr[i * 3 + 1] = 120 + b * 40; arr[i * 3 + 2] = py - HH;
      }
      g.attributes.position.needsUpdate = true;
      if (type === 'fireflies' || type === 'wisps') pm.opacity = 0.65 + Math.sin(t * 2) * 0.25;
    } });
  }
  render(t) {
    if (!this.scene) return;
    // sin cambios: el lienzo WebGL conserva el último frame
    if (!this.dirty && (!this.anim.length || t - this.lastR < this.animStep)) return;
    this.dirty = false; this.lastR = t;
    for (const a of this.anim) { if (a.uniforms) a.uniforms.t.value = t; else a.tick(t); }
    const P = this.post, r = this.renderer;
    r.getDrawingBufferSize(P.size);
    if (P.rt.width !== P.size.x || P.rt.height !== P.size.y) { P.rt.setSize(P.size.x, P.size.y); P.mat.uniforms.texel.value.set(1 / P.size.x, 1 / P.size.y); }
    r.setRenderTarget(P.rt); r.render(this.scene, this.camera);
    r.setRenderTarget(null); r.render(P.scene, P.cam);
  }
}

// ---------- miniaturas de mapas (render real de la escena) ----------
const thumbCache = {};
let thumbWorld = null;
export function mapThumb(map, w = 480, h = 307) {
  const key = map.id + ':' + w;
  if (thumbCache[key]) return thumbCache[key];
  if (!thumbWorld) thumbWorld = new World3D(document.createElement('canvas'));
  thumbWorld.setView(W, H);
  thumbWorld.renderer.setPixelRatio(1); thumbWorld.renderer.setSize(w, h, false);
  thumbWorld.setMap(map, 1, false);
  thumbWorld.render(2.5);
  const url = thumbWorld.renderer.domElement.toDataURL('image/png');
  thumbWorld.dispose();
  return (thumbCache[key] = url);
}
