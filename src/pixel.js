// ====== Estilo píxel: los iconos vectoriales (svg.ic / svg.upi) se rasterizan a baja resolución
// sin antialiasing y se muestran ampliados con bordes duros, como los sprites de los Pokémon ======
const CACHE = new Map(); // clave svg -> dataURL (o Promise mientras se genera)
const SIZE = { ic: 24, upi: 32 };
const STEP = 24; // posterizado de color (bandas como en una paleta limitada)

function raster(svg, n) {
  const src = svg.outerHTML.replace('<svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}" shape-rendering="crispEdges"`);
  return new Promise(res => {
    const im = new Image();
    im.onload = () => {
      const cv = document.createElement('canvas'); cv.width = cv.height = n;
      const c = cv.getContext('2d', { willReadFrequently: true });
      c.drawImage(im, 0, 0, n, n);
      const d = c.getImageData(0, 0, n, n), a = d.data;
      for (let i = 0; i < a.length; i += 4) {
        if (a[i + 3] < 110) { a[i + 3] = 0; continue; }
        a[i + 3] = 255;
        for (let j = 0; j < 3; j++) a[i + j] = Math.min(255, Math.round(a[i + j] / STEP) * STEP);
      }
      c.putImageData(d, 0, 0);
      res(cv.toDataURL());
    };
    im.onerror = () => res(null);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
  });
}

function swap(svg, url) {
  if (!url || !svg.isConnected) return;
  const img = document.createElement('img');
  img.className = svg.getAttribute('class') + ' px';
  img.src = url; img.alt = ''; img.draggable = false;
  img.setAttribute('aria-hidden', 'true');
  svg.replaceWith(img);
}

function pixelize(svg) {
  const kind = svg.classList.contains('upi') ? 'upi' : 'ic';
  const key = kind + svg.getAttribute('viewBox') + svg.innerHTML;
  const hit = CACHE.get(key);
  if (typeof hit === 'string') return swap(svg, hit);
  if (hit) return hit.then(u => swap(svg, u));
  const p = raster(svg, SIZE[kind]).then(u => { CACHE.set(key, u); return u; });
  CACHE.set(key, p);
  p.then(u => swap(svg, u));
}

export function startPixel(root = document.body) {
  const scan = el => { if (el.matches?.('svg.ic, svg.upi')) pixelize(el); else el.querySelectorAll?.('svg.ic, svg.upi').forEach(pixelize); };
  scan(root);
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) scan(n); })
    .observe(root, { childList: true, subtree: true });
}
