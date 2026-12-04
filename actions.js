// Acciones (toques y cambios) y arranque.

function ensureOutfits() {
  const occ = S.ctx.occ;
  if (!occ || !Store.d.items.length || S.outfits) return;
  const chosen = Store.d.history[todayStr()];
  const temp = S.ctx.weather ? S.ctx.weather.temp : null;
  if (chosen && chosen.occ === occ) {
    const pieces = chosen.ids.map((id) => Store.item(id)).filter(Boolean);
    if (pieces.length) {
      S.outfits = { missing: [], outfits: [{ pieces, match: pieces.reduce((s, i) => s + Engine.itemMatch(i, prof()), 0) / pieces.length, name: Engine.nameOutfit(pieces, occ) }] };
      S.sel = 0; return;
    }
  }
  S.outfits = Engine.generate(occ, temp, prof(), {}, S.ctx.weather ? S.ctx.weather.rain : 0);
  S.sel = 0;
}
function dirty() { S.outfits = null; }

async function loadToday() {
  const st = Store.d.settings, day = todayStr();
  S.ctx = { calState: Calendar.enabled() ? 'loading' : 'off', weather: S.ctx.weather, occ: null };
  dirty();
  const manual = localStorage.getItem('outfitm-occ-' + day);
  const weekly = st.weekly[new Date().getDay()];
  const apply = () => {
    S.ctx.fromWeekly = false;
    if (manual) S.ctx.occ = manual;
    else if (S.ctx.detected) S.ctx.occ = S.ctx.detected;
    else if (weekly) { S.ctx.occ = weekly; S.ctx.fromWeekly = true; }
    dirty(); if (S.view === 'today') render();
  };
  apply();
  // Clima
  Weather.get(st.lat, st.lon).then((w) => { S.ctx.weather = w; dirty(); if (S.view === 'today') render(); }).catch(() => { S.ctx.wErr = true; if (S.view === 'today') render(); });
  // Calendario
  if (Calendar.enabled()) {
    try {
      const evs = await Calendar.today();
      if (evs === null) S.ctx.calState = 'expired';
      else {
        S.ctx.calState = 'ok';
        const learned = st.learned || {};
        const ev = evs.find((e) => learned[norm(e.title)]);
        const hit = ev ? { occ: learned[norm(ev.title)], event: ev } : Engine.detectOccasion(evs, st.keywords);
        if (hit) { S.ctx.detected = hit.occ; S.ctx.event = hit.event; }
        else if (evs.length) S.ctx.calState = 'none';
      }
    } catch (e) { S.ctx.calState = 'error'; }
    apply();
  }
}

const A = {
  go(el) { const v = el.dataset.v; if (v === 'add') S.add = newDraft(); go(v); },
  startTest() { S.answers = Store.d.profile ? Store.d.profile.answers.slice() : []; go('test', { q: 0, onboarding: !Store.d.profile }); },
  answer(el) { S.answers[S.q] = +el.dataset.k; render(); },
  testNext() {
    if (S.answers[S.q] == null) return;
    if (S.q < TEST.length - 1) return go('test', { q: S.q + 1 });
    Store.d.profile = Engine.scoreTest(S.answers); Store.save(); dirty();
    go(S.onboarding ? 'result' : 'style');
  },
  testBack() { if (S.q === 0) return go(Store.d.profile ? 'style' : 'welcome'); go('test', { q: S.q - 1 }); },
  finishOnboarding() { S.onboarding = false; S.add = newDraft(); loadToday(); go('add'); },

  setOcc(el) {
    const k = el.dataset.k, day = todayStr();
    localStorage.setItem('outfitm-occ-' + day, k);
    // Aprende: si el calendario adivinó mal con este evento, la próxima vez usa lo que elegiste.
    if (S.ctx.event && S.ctx.detected && S.ctx.detected !== k) {
      const st = Store.d.settings; st.learned = st.learned || {}; st.learned[norm(S.ctx.event.title)] = k; Store.save();
    }
    S.ctx.occ = k; S.ctx.fromWeekly = false; dirty(); render();
  },
  pick(el) { if (Store.d.history[todayStr()]) return; S.sel = +el.dataset.k; render(); },
  swap(el) {
    const o = +el.dataset.o, k = +el.dataset.k;
    S.outfits.outfits[o] = Engine.swap(S.outfits.outfits[o], k, S.ctx.occ, S.ctx.weather ? S.ctx.weather.temp : null, prof());
    render();
  },
  choose() {
    const o = S.outfits.outfits[S.sel], day = todayStr();
    Store.d.history[day] = { occ: S.ctx.occ, ids: o.pieces.map((i) => i.id) };
    o.pieces.forEach((i) => { i.worn = (i.worn || 0) + 1; i.lastWorn = day; });
    Store.save(); dirty(); render();
  },
  unchoose() {
    const day = todayStr(), h = Store.d.history[day]; if (!h) return;
    h.ids.forEach((id) => { const i = Store.item(id); if (i) { i.worn = Math.max(0, (i.worn || 1) - 1); if (i.lastWorn === day) i.lastWorn = null; } });
    delete Store.d.history[day]; Store.save(); dirty(); render();
  },
  calRefresh() { Calendar.connect(Store.d.settings.clientId, true).then(loadToday).catch((e) => alert('No se pudo conectar: ' + e.message)); },

  cat(el) { S.cat = el.dataset.k; render(); },
  edit(el) {
    const it = Store.item(el.dataset.k);
    S.add = { ...it, occ: (it.occ || []).slice(), fit: it.fit === 'unico' ? 'regular' : it.fit, photo: PH[it.id] || null, remove: true, tol: 55, busy: false };
    go('add');
  },
  aType(el) {
    const a = S.add, k = el.dataset.k; a.type = k;
    if (!a.id && !a.occTouched) a.occ = Engine.suggestOcc(k);
    render();
  },
  aFit(el) { S.add.fit = el.dataset.k; render(); },
  aColor(el) { S.add.color = el.dataset.k; render(); },
  aOcc(el) { const a = S.add, k = el.dataset.k; a.occTouched = true; a.occ = a.occ.includes(k) ? a.occ.filter((x) => x !== k) : a.occ.concat(k); render(); },
  cancelAdd() { S.add = null; go(Store.d.items.length ? 'closet' : 'today'); },
  async saveItem(el) {
    const a = S.add; if (a.busy || !a.occ.length) return;
    const noFit = NO_FIT.includes(TYPES[a.type].cat);
    const id = a.id || uid();
    const data = { id, type: a.type, fit: noFit ? 'unico' : a.fit, color: a.color, occ: a.occ.slice() };
    if (a.id) Store.updateItem(id, data);
    else Store.addItem({ ...data, worn: 0, lastWorn: null, created: todayStr() });
    if (a.photo && a.photo !== PH[id]) { PH[id] = a.photo; try { await Photos.put(id, a.photo); } catch (e) { alert('La prenda quedó guardada, pero la foto no (sin espacio).'); } }
    dirty();
    if (el.dataset.more) { S.add = newDraft(); toast('Guardada ✓'); go('add'); }
    else { S.add = null; go('closet'); }
  },
  delItem() {
    if (!confirm('¿Eliminar esta prenda? No se puede deshacer.')) return;
    Store.removeItem(S.add.id); delete PH[S.add.id]; S.add = null; dirty(); go('closet');
  },

  calOn() {
    Calendar.connect(Store.d.settings.clientId, false)
      .then(() => { toast('Calendario conectado ✓'); loadToday(); render(); })
      .catch((e) => alert('No se pudo conectar: ' + e.message));
  },
  calOff() { Calendar.disconnect(); loadToday(); render(); },
  geo() {
    if (!navigator.geolocation) return alert('Tu navegador no permite ubicación.');
    navigator.geolocation.getCurrentPosition((p) => {
      const st = Store.d.settings; st.lat = +p.coords.latitude.toFixed(3); st.lon = +p.coords.longitude.toFixed(3); st.city = 'Mi ubicación';
      Store.save(); localStorage.removeItem('outfitm-weather'); loadToday(); render(); toast('Ubicación guardada ✓');
    }, () => alert('No se pudo leer tu ubicación.'));
  },
  async export() {
    const blob = new Blob([JSON.stringify({ app: 'outfit', v: 1, data: Store.d, photos: await Photos.all() })], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'outfit-mujer-copia-' + todayStr() + '.json';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
};

const C = {
  async file(el) {
    const f = el.files && el.files[0]; if (!f) return;
    const a = S.add; a.busy = true; render();
    try {
      const r = await PhotoTool.process(f, { remove: a.remove, tol: a.tol });
      Object.assign(a, { photo: r.dataUrl, color: r.color, base: r.base });
    } catch (e) { alert('No pude abrir esa foto.'); }
    a.busy = false; render();
  },
  reprocess() { const a = S.add; if (!a.base) return; const r = PhotoTool.fromCanvas(a.base, { remove: a.remove, tol: a.tol }); a.photo = r.dataUrl; a.color = r.color; render(); },
  remove(el) { S.add.remove = el.checked; C.reprocess(); },
  tol(el) { S.add.tol = +el.value; C.reprocess(); },
  clientId(el) { Store.d.settings.clientId = el.value.trim(); Store.save(); render(); },
  kw(el) { Store.d.settings.keywords = { ...Store.d.settings.keywords, [el.dataset.k]: el.value.split(',').map((x) => norm(x).trim()).filter(Boolean) }; Store.save(); },
  weekly(el) { const w = Store.d.settings.weekly; if (el.value) w[el.dataset.k] = el.value; else delete w[el.dataset.k]; Store.save(); },
  async import(el) {
    const f = el.files && el.files[0]; if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (j.app !== 'outfit' || !j.data) throw new Error();
      if (!confirm('Esto reemplaza los datos actuales por los de la copia. ¿Seguir?')) return;
      localStorage.setItem(KEY, JSON.stringify(j.data)); Store.load();
      for (const id in (j.photos || {})) await Photos.put(id, j.photos[id]);
      PH = await Photos.all(); dirty(); loadToday(); toast('Copia restaurada ✓'); go('today');
    } catch (e) { alert('Ese archivo no es una copia válida.'); }
  }
};

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 1800);
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-a]'); if (!el || el.disabled) return;
  const f = A[el.dataset.a]; if (f) { e.preventDefault(); f(el); }
});
document.addEventListener('change', (e) => {
  const el = e.target.closest('[data-c]'); if (!el) return;
  const f = C[el.dataset.c]; if (f) f(el);
});

(async function boot() {
  Store.load();
  try { PH = await Photos.all(); } catch (e) { PH = {}; }
  S.view = Store.d.profile ? 'today' : 'welcome';
  render();
  if (Store.d.profile) loadToday();
  // Al volver a la app otro día, recalcula.
  let lastDay = todayStr();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && todayStr() !== lastDay) { lastDay = todayStr(); loadToday(); } });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
})();
