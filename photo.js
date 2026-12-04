// Fotos: reduce tamaño, quita fondo liso (relleno desde los bordes), recorta y detecta el color.
// Si la foto ya viene sin fondo (iPhone: mantener presionada la prenda → Compartir → Guardar imagen), se respeta.

const PhotoTool = {
  async load(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const max = 700, k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c;
    } finally { URL.revokeObjectURL(url); }
  },

  hasTransparency(c) {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let t = 0, n = 0;
    for (let x = 0; x < c.width; x += 4) { for (const y of [0, c.height - 1]) { n++; if (d[(y * c.width + x) * 4 + 3] < 20) t++; } }
    return t / n > 0.5;
  },

  // tol: 20 (estricto) a 110 (agresivo)
  removeBg(src, tol) {
    const w = src.width, h = src.height;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'); ctx.drawImage(src, 0, 0);
    const im = ctx.getImageData(0, 0, w, h), d = im.data;
    // Color de fondo = promedio del borde.
    let r = 0, g = 0, b = 0, n = 0;
    const add = (x, y) => { const i = (y * w + x) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; };
    for (let x = 0; x < w; x += 2) { add(x, 0); add(x, h - 1); }
    for (let y = 0; y < h; y += 2) { add(0, y); add(w - 1, y); }
    r /= n; g /= n; b /= n;
    const t2 = tol * tol;
    const seen = new Uint8Array(w * h), stack = [];
    const push = (x, y) => { if (x >= 0 && y >= 0 && x < w && y < h && !seen[y * w + x]) { seen[y * w + x] = 1; stack.push(y * w + x); } };
    for (let x = 0; x < w; x++) { push(x, 0); push(x, h - 1); }
    for (let y = 0; y < h; y++) { push(0, y); push(w - 1, y); }
    const isBg = new Uint8Array(w * h);
    while (stack.length) {
      const p = stack.pop(), i = p * 4;
      const dr = d[i] - r, dg = d[i + 1] - g, db = d[i + 2] - b;
      if (dr * dr + dg * dg + db * db > t2) continue;
      isBg[p] = 1;
      const x = p % w, y = (p / w) | 0;
      // Solo se expande por píxeles conectados al borde: la prenda queda intacta aunque tenga el color del fondo por dentro.
      push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1);
    }
    for (let p = 0; p < w * h; p++) if (isBg[p]) d[p * 4 + 3] = 0;
    // Borde suave: píxeles junto al fondo quedan semitransparentes.
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const p = y * w + x; if (isBg[p]) continue;
      if (isBg[p - 1] || isBg[p + 1] || isBg[p - w] || isBg[p + w]) d[p * 4 + 3] = 150;
    }
    ctx.putImageData(im, 0, 0);
    return c;
  },

  crop(src) {
    const w = src.width, h = src.height, d = src.getContext('2d').getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 30) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0 || y1 <= y0) return src;
    const pad = 8; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, k = Math.min(1, 520 / Math.max(cw, ch));
    const c = document.createElement('canvas'); c.width = Math.round(cw * k); c.height = Math.round(ch * k);
    c.getContext('2d').drawImage(src, x0, y0, cw, ch, 0, 0, c.width, c.height);
    return c;
  },

  // Color dominante de la prenda (ignora transparente).
  dominant(c) {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    const buckets = {};
    for (let i = 0; i < d.length; i += 16) {
      if (d[i + 3] < 200) continue;
      const key = (d[i] >> 5) + '-' + (d[i + 1] >> 5) + '-' + (d[i + 2] >> 5);
      const b = buckets[key] || (buckets[key] = [0, 0, 0, 0]);
      b[0] += d[i]; b[1] += d[i + 1]; b[2] += d[i + 2]; b[3]++;
    }
    const top = Object.values(buckets).sort((a, b) => b[3] - a[3])[0];
    if (!top) return 'gris';
    return Engine.nearestColor(top[0] / top[3], top[1] / top[3], top[2] / top[3]);
  },

  // Proceso completo. Devuelve { dataUrl, color, removed }
  async process(file, opts = { remove: true, tol: 55 }) {
    return this.fromCanvas(await this.load(file), opts);
  },
  fromCanvas(base, opts) {
    let out = base, removed = false;
    if (this.hasTransparency(base)) removed = true;
    else if (opts.remove) { out = this.removeBg(base, opts.tol); removed = true; }
    out = this.crop(out);
    return { dataUrl: out.toDataURL(removed ? 'image/png' : 'image/jpeg', 0.85), color: this.dominant(out), removed, base };
  }
};
