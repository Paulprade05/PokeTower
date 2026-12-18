import ANIM from './anim.json';
// ====== Sprites PMD SpriteCollab (cargados en tiempo de ejecución) ======
export const SPR = {
  base: 'https://raw.githubusercontent.com/PMDCollab/SpriteCollab/master/',
  imgs: {},
  pad: d => String(d).padStart(4, '0'),
  portrait(dex) { return this.base + 'portrait/' + this.pad(dex) + '/Normal.png'; },
  anim(dex, kind) {
    const a = ANIM[dex];
    if (!a || !a[kind]) return null;
    const [file, w, h, durs] = a[kind];
    const key = dex + ':' + file;
    let img = this.imgs[key];
    if (!img) {
      img = new Image();
      img.src = this.base + 'sprite/' + this.pad(dex) + '/' + file + '-Anim.png';
      this.imgs[key] = img;
    }
    if (!a[kind].tot) a[kind].tot = durs.reduce((s, v) => s + v, 0);
    return { img, w, h, durs, tot: a[kind].tot };
  },
  preload(dexes) {
    for (const d of dexes) for (const k of ['idle', 'walk', 'atk']) this.anim(d, k);
  },
  // fila de dirección PMD a partir del ángulo en pantalla
  dirRow(ang) {
    const k = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8;
    return [2, 1, 0, 7, 6, 5, 4, 3][k];
  },
  animLen(dex, kind) { const a = this.anim(dex, kind); return a ? a.tot / 60 : 0.5; },
  // dibuja centrado en (x,y) con los pies cerca de y
  draw(ctx, dex, kind, x, y, ang, t, scale, once) {
    const a = this.anim(dex, kind);
    if (!a || !a.img.complete || !a.img.naturalWidth) return false;
    const rows = Math.max(1, Math.round(a.img.naturalHeight / a.h));
    const row = rows >= 8 ? this.dirRow(ang) : 0;
    let tick = t * 60;
    if (once) tick = Math.min(tick, a.tot - 1); else tick = tick % a.tot;
    let f = 0, acc = 0;
    for (; f < a.durs.length; f++) { acc += a.durs[f]; if (tick < acc) break; }
    if (f >= a.durs.length) f = a.durs.length - 1;
    const dw = a.w * scale, dh = a.h * scale;
    ctx.drawImage(a.img, f * a.w, row * a.h, a.w, a.h, Math.round(x - dw / 2), Math.round(y - dh * 0.62), Math.round(dw), Math.round(dh));
    return true;
  },
};
