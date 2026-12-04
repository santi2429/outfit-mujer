// Datos locales: todo en el celular. Datos en localStorage, fotos en IndexedDB.
const KEY = 'outfitm-data-v1';

const Store = {
  d: null,
  load() {
    try { this.d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { this.d = null; }
    if (!this.d) this.d = {};
    const d = this.d;
    d.profile = d.profile || null;              // { scores:{estilo:0..1}, main, second, date }
    d.items = d.items || [];                    // prendas
    d.history = d.history || {};                // 'AAAA-MM-DD': { occ, ids:[] }
    d.settings = Object.assign({ clientId: '', keywords: DEFAULT_KEYWORDS, lat: 4.711, lon: -74.072, city: 'Bogotá', weekly: {} }, d.settings || {});
    d.settings.keywords = Object.assign({}, DEFAULT_KEYWORDS, d.settings.keywords); // ocasiones nuevas
    return d;
  },
  save() {
    try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) { alert('No se pudo guardar: el celular no tiene espacio.'); }
  },
  item(id) { return this.d.items.find((x) => x.id === id); },
  addItem(it) { this.d.items.push(it); this.save(); },
  updateItem(id, patch) { Object.assign(this.item(id), patch); this.save(); },
  removeItem(id) { this.d.items = this.d.items.filter((x) => x.id !== id); this.save(); Photos.del(id); }
};

const Photos = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('outfitm-photos', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('p');
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction('p', mode); const s = t.objectStore('p');
      const out = fn(s);
      t.oncomplete = () => res(out && out.result);
      t.onerror = () => rej(t.error);
    });
  },
  put(id, dataUrl) { return this.tx('readwrite', (s) => s.put(dataUrl, id)); },
  get(id) { return this.tx('readonly', (s) => s.get(id)); },
  del(id) { return this.tx('readwrite', (s) => s.delete(id)); },
  all() {
    return this.open().then((db) => new Promise((res) => {
      const out = {}; const c = db.transaction('p').objectStore('p').openCursor();
      c.onsuccess = () => { const cur = c.result; if (cur) { out[cur.key] = cur.value; cur.continue(); } else res(out); };
    }));
  }
};

function todayStr(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
