// Pantallas y navegación.
const $app = () => document.getElementById('app');
const S = { view: 'today', q: 0, answers: [], cat: 'todo', add: null, editId: null, sel: 0, outfits: null, ctx: {}, onboarding: false };
let PH = {}; // fotos en memoria { id: dataUrl }

const ICON = {
  today: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  closet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6a2 2 0 1 1 2-2M12 6v2L2 15h20L12 8"/></svg>',
  add: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
  style: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>',
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  swap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h13l-3-3M20 15H7l3 3"/></svg>'
};

function go(view, extra) { Object.assign(S, extra || {}, { view }); render(); window.scrollTo(0, 0); }
function prof() { return Store.d.profile; }

// ---------- piezas comunes ----------
function nav(active) {
  const b = (v, ic, label) => '<button class="nav-b' + (active === v ? ' on' : '') + '" data-a="go" data-v="' + v + '">' + ICON[ic] + '<span>' + label + '</span></button>';
  return '<nav class="nav">' + b('today', 'today', 'Hoy') + b('closet', 'closet', 'Armario') + b('add', 'add', 'Agregar') + b('style', 'style', 'Mi estilo') + '</nav>';
}
function chips(list, cur, action, multi) {
  return '<div class="chips">' + list.map(([k, label]) => {
    const on = multi ? cur.includes(k) : cur === k;
    return '<button class="chip' + (on ? ' on' : '') + '" data-a="' + action + '" data-k="' + k + '">' + esc(label) + '</button>';
  }).join('') + '</div>';
}
function pieceImg(it, cls) {
  const src = PH[it.id];
  const bg = COLORS[it.color] ? COLORS[it.color].hex : '#555';
  return src ? '<div class="' + cls + '"><img src="' + src + '" alt="' + esc(TYPES[it.type].n) + '"></div>'
    : '<div class="' + cls + '" style="background:' + bg + '"></div>';
}
// Flat lay: prendas acomodadas como sobre una cama (arriba, abajo, zapatos; capa y accesorio al lado).
function flatLay(o, oi, canSwap) {
  const slot = { arriba: 'a', abajo: 'b', zapatos: 'z', capa: 'c', accesorio: 'x' };
  const hasCapa = o.pieces.some((it) => TYPES[it.type].cat === 'capa');
  const side = o.pieces.some((it) => ['capa', 'accesorio'].includes(TYPES[it.type].cat));
  const cells = o.pieces.map((it, k) => {
    const cat = TYPES[it.type].cat;
    let area = slot[cat] || 'x';
    if (cat === 'accesorio' && !hasCapa) area = 'c';
    if (cat === 'completo') area = '1 / 1 / 3 / 2'; // vestido: ocupa arriba + abajo
    const src = PH[it.id];
    const inner = src ? '<img src="' + src + '" alt="' + esc(TYPES[it.type].n) + '">'
      : '<div class="lay-ph" style="background:' + (COLORS[it.color] ? COLORS[it.color].hex : '#555') + '"><span>' + esc(TYPES[it.type].n) + '</span></div>';
    return '<div class="lay-it lay-' + cat + '" style="grid-area:' + area + '">' + inner +
      (canSwap ? '<button class="swap" data-a="swap" data-o="' + oi + '" data-k="' + k + '" aria-label="Cambiar ' + esc(TYPES[it.type].n) + '">' + ICON.swap + '</button>' : '') + '</div>';
  }).join('');
  return '<div class="lay' + (side ? '' : ' solo') + '">' + cells + '</div>';
}
function itemLabel(it) {
  const c = COLORS[it.color] ? COLORS[it.color].n.toLowerCase() : '';
  return TYPES[it.type].n + ' · ' + c + (it.fit && it.fit !== 'unico' ? ' · ' + FITS[it.fit].n.toLowerCase() : '');
}
function bar(label, v, strong) {
  return '<div class="bar-row"><div class="bar-top"><span>' + esc(label) + '</span><span class="' + (strong ? 'acc' : 'muted') + '">' + Math.round(v * 100) + '%</span></div><div class="bar"><div style="width:' + Math.round(v * 100) + '%"></div></div></div>';
}

// ---------- onboarding ----------
function vWelcome() {
  return '<div class="screen pad-top">' +
    '<div class="brand">OUTFIT MAKER</div>' +
    '<h1 class="big">Primero, descubramos tu estilo</h1>' +
    '<p class="lead">Todo en la app gira alrededor de él: cómo se ordena tu armario, qué fits te recomienda y los 3 outfits que te propone cada día.</p>' +
    '<div class="steps">' +
    '<div class="step on"><b>1</b><div><div class="t">Test de estilo</div><div class="muted s">10 preguntas · unos 2 minutos</div></div></div>' +
    '<div class="step"><b>2</b><div><div class="t">Sube tu ropa</div><div class="muted s">Foto de cada prenda y su fit</div></div></div>' +
    '<div class="step"><b>3</b><div><div class="t">3 outfits cada día</div><div class="muted s">Según tu estilo, tu calendario y el clima</div></div></div>' +
    '</div><div class="grow"></div>' +
    '<button class="btn" data-a="startTest">Hacer el test</button></div>';
}

function vTest() {
  const i = S.q, Q = TEST[i], a = S.answers[i];
  return '<div class="screen">' +
    '<div class="row muted s"><span>' + (S.onboarding ? 'Paso 1 de 2 · Tu estilo' : 'Test de estilo') + '</span><span>Pregunta ' + (i + 1) + ' de ' + TEST.length + '</span></div>' +
    '<div class="bar mt8"><div style="width:' + ((i + 1) / TEST.length * 100) + '%"></div></div>' +
    '<h1 class="q">' + esc(Q.q) + '</h1><div class="muted">Elige la que más se parezca a ti.</div>' +
    '<div class="opts">' + Q.o.map((o, k) => '<button class="opt' + (a === k ? ' on' : '') + '" data-a="answer" data-k="' + k + '"><span class="t">' + esc(o[0]) + '</span><span class="muted s">' + esc(o[1]) + '</span></button>').join('') + '</div>' +
    '<div class="grow"></div>' +
    '<div class="row gap"><button class="btn ghost" data-a="testBack">' + (i === 0 ? 'Salir' : 'Atrás') + '</button>' +
    '<button class="btn f2" data-a="testNext"' + (a == null ? ' disabled' : '') + '>' + (i === TEST.length - 1 ? 'Ver mi estilo' : 'Siguiente') + '</button></div></div>';
}

function vResult() {
  const p = prof(); const st = STYLES[p.main];
  const ordered = Object.entries(p.scores).sort((x, y) => y[1] - x[1]);
  const pal = st.colors.slice(0, 5).map((c) => '<span class="dot" style="background:' + COLORS[c].hex + '" title="' + COLORS[c].n + '"></span>').join('');
  return '<div class="screen">' +
    '<div class="muted s">' + (S.onboarding ? 'Resultado del test' : 'Mi estilo') + '</div>' +
    '<div><div class="acc s b">Tu estilo es</div><h1 class="big">' + esc(Engine.styleName(p)) + '</h1><p class="lead">' + esc(st.desc) + '</p></div>' +
    '<div class="card col">' + ordered.map(([k, v], n) => bar(STYLES[k].name, v, n < 2)).join('') + '</div>' +
    '<div class="grid2"><div class="card"><div class="muted xs mb6">Tu paleta</div><div class="dots">' + pal + '</div></div>' +
    '<div class="card"><div class="muted xs mb6">Fits que te van</div><div class="b">' + st.fits.slice(0, 2).map((f) => FITS[f].n).join(' y ') + '</div></div></div>' +
    '<div class="card"><div class="muted xs mb6">Así organizo la app para ti: prendas clave</div><div class="lh">' + st.keys.map(esc).join(' · ') + '</div></div>' +
    (S.onboarding
      ? '<div class="grow"></div><button class="btn" data-a="finishOnboarding">Empezar a subir mi ropa</button><div class="muted xs center">Paso 2 de 2. Puedes repetir el test cuando quieras desde Mi estilo.</div></div>'
      : vSettings() + '</div>' + nav('style'));
}

// ---------- Hoy ----------
function vToday() {
  const p = prof(), c = S.ctx, d = new Date();
  const date = d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
  const w = c.weather;
  const occ = c.occ;
  const chosen = Store.d.history[todayStr()];
  let calLine;
  if (c.event) calLine = 'De tu calendario: <b>' + esc(c.event.title) + (c.event.start && !c.event.allDay ? ' · ' + new Date(c.event.start).toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }) : '') + '</b>';
  else if (c.calState === 'expired') calLine = '<button class="link" data-a="calRefresh">Toca para actualizar tu calendario</button>';
  else if (c.calState === 'off') calLine = 'Conecta tu calendario en <button class="link" data-a="go" data-v="style">Mi estilo</button> para que adivine la ocasión.';
  else if (c.calState === 'loading') calLine = 'Leyendo tu calendario…';
  else if (c.calState === 'error') calLine = 'No pude leer tu calendario. Elige la ocasión.';
  else if (c.fromWeekly) calLine = 'Según tu semana habitual: <b>' + OCCASIONS[occ].n + '</b>';
  else calLine = occ ? 'Ocasión elegida por ti' : '<b>¿Qué tienes hoy?</b> Elige la ocasión.';

  let body = '';
  if (!occ) body = '';
  else if (!Store.d.items.length) body = '<div class="card empty">Tu armario está vacío. <button class="link" data-a="go" data-v="add">Sube tu primera prenda</button> y empiezo a armar outfits.</div>';
  else {
    const res = S.outfits;
    if (res && res.missing.length) body = '<div class="card empty">Para ' + OCCASIONS[occ].n.toLowerCase() + ' me falta: <b>' + res.missing.map((m) => CATS[m].toLowerCase()).join(', ') + '</b>. <button class="link" data-a="go" data-v="add">Agregar prenda</button><div class="muted xs mt8">Revisa también que tus prendas tengan marcada esta ocasión.</div></div>';
    else if (res) {
      body = '<div class="col g10">' + res.outfits.map((o, i) =>
        '<div class="outfit' + (S.sel === i ? ' on' : '') + '" data-a="pick" data-k="' + i + '">' +
        '<div class="row"><span class="b">Opción ' + (i + 1) + ' · ' + esc(o.name) + '</span><span class="acc xs">Tu estilo ' + Engine.pct(o.match) + '</span></div>' +
        flatLay(o, i, S.sel === i && !chosen) +
        '<div class="xs muted">' + o.pieces.map((it) => esc(TYPES[it.type].n + ' ' + (COLORS[it.color] ? COLORS[it.color].n.toLowerCase() : ''))).join(' · ') + '</div>' +
        '</div>').join('') + '</div>';
      if (res.outfits.length < 3) body += '<div class="muted xs">Sube más prendas para tener 3 opciones distintas.</div>';
      body += chosen && chosen.occ === occ
        ? '<div class="card ok">Hoy te pones la opción guardada ✓ <button class="link" data-a="unchoose">Cambiar</button></div>'
        : (res.outfits.length ? '<button class="btn" data-a="choose">Elegir opción ' + (S.sel + 1) + '</button>' : '');
    }
  }
  return '<div class="screen">' +
    '<div class="row end"><div><div class="muted s cap">' + esc(date) + '</div><h1 class="h1">Tu outfit de hoy</h1></div>' +
    '<div class="right muted s">' + (w ? '<div class="temp">' + w.temp + '°</div>' + esc(w.desc) + ' · ' + esc(Store.d.settings.city) : (c.wErr ? 'Sin clima' : '…')) + '</div></div>' +
    (w && w.rain >= 60 ? '<div class="acc xs">Probabilidad de lluvia ' + w.rain + '%: lleva chaqueta.</div>' : '') +
    '<div class="acc xs">Armados para tu estilo: ' + esc(Engine.styleName(p)) + '</div>' +
    '<div class="card col g10"><div class="cal muted s">' + ICON.cal + '<span>' + calLine + '</span></div>' +
    chips(Object.keys(OCCASIONS).map((k) => [k, OCCASIONS[k].n]), occ, 'setOcc') + '</div>' +
    body + '</div>' + nav('today');
}

// ---------- Armario ----------
function vCloset() {
  const p = prof();
  const items = Store.d.items.filter((i) => S.cat === 'todo' || TYPES[i.type].cat === S.cat)
    .map((i) => ({ i, m: Engine.itemMatch(i, p) })).sort((a, b) => b.m - a.m);
  const never = Store.d.items.filter((i) => !i.worn).length;
  return '<div class="screen">' +
    '<div class="row end"><div><h1 class="h1">Mi armario</h1><div class="muted s">' + Store.d.items.length + ' prendas · ordenado por tu estilo' + (never ? ' · ' + never + ' sin usar' : '') + '</div></div>' +
    '<button class="fab" data-a="go" data-v="add" aria-label="Agregar prenda">' + ICON.add + '</button></div>' +
    '<div class="chips scroll">' + [['todo', 'Todo']].concat(Object.entries(CATS)).map(([k, n]) => '<button class="chip' + (S.cat === k ? ' on' : '') + '" data-a="cat" data-k="' + k + '">' + n + '</button>').join('') + '</div>' +
    (items.length ? '<div class="grid2">' + items.map(({ i, m }) =>
      '<button class="item" data-a="edit" data-k="' + i.id + '">' + pieceImg(i, 'ph big') +
      '<span class="b s">' + esc(itemLabel(i)) + '</span>' +
      '<span class="tags"><span class="tag acc">Tu estilo ' + Engine.pct(m) + '</span><span class="tag">' + (i.worn ? 'Usada ' + i.worn + (i.worn === 1 ? ' vez' : ' veces') : 'Sin usar') + '</span></span></button>').join('') + '</div>'
      : '<div class="card empty">No hay prendas aquí todavía. <button class="link" data-a="go" data-v="add">Agregar</button></div>') +
    '</div>' + nav('closet');
}

// ---------- Agregar / editar ----------
function newDraft() { return { id: null, photo: null, type: 'camiseta', fit: 'regular', color: 'blanco', occ: Engine.suggestOcc('camiseta'), remove: true, tol: 55, busy: false }; }

function vAdd() {
  const a = S.add, p = prof(), editing = !!a.id;
  const t = TYPES[a.type], noFit = NO_FIT.includes(t.cat);
  const tmp = { type: a.type, fit: noFit ? 'unico' : a.fit, color: a.color };
  const m = Engine.itemMatch(tmp, p);
  const byCat = Object.entries(CATS).map(([c, n]) => '<div class="muted xs mt8">' + n + '</div>' + chips(Object.entries(TYPES).filter(([, v]) => v.cat === c).map(([k, v]) => [k, v.n]), a.type, 'aType')).join('');
  return '<div class="screen">' +
    '<div class="row"><button class="link" data-a="cancelAdd">Cancelar</button><span class="b">' + (editing ? 'Editar prenda' : 'Nueva prenda') + '</span><span style="width:60px"></span></div>' +
    '<label class="photo' + (a.photo ? ' has' : '') + '">' +
    (a.busy ? '<span class="muted">Procesando foto…</span>' : a.photo ? '<img src="' + a.photo + '" alt="Prenda">' : '<span class="muted center">' + ICON.add + '<br>Toca para tomar o elegir la foto<br><span class="xs">Fondo liso y buena luz = mejor recorte</span></span>') +
    '<input type="file" accept="image/*" data-c="file" hidden></label>' +
    (a.base ? '<div class="row s"><label class="sw"><input type="checkbox" data-c="remove"' + (a.remove ? ' checked' : '') + '> Quitar fondo</label>' +
      (a.remove ? '<label class="muted xs grow-x">Precisión <input type="range" min="20" max="110" value="' + a.tol + '" data-c="tol"></label>' : '') + '</div>' : '') +
    '<div class="sec"><div class="b s">¿Qué es?</div>' + byCat + '</div>' +
    (noFit ? '' : '<div class="card hl col g8"><div class="b s">¿De qué fit es?</div>' + chips(Object.entries(FITS).map(([k, v]) => [k, v.n]), a.fit, 'aFit') + '<div class="muted xs">' + FITS[a.fit].d + '</div></div>') +
    '<div class="sec"><div class="b s">Color ' + (a.photo ? '<span class="muted xs">(detectado, cámbialo si no es)</span>' : '') + '</div><div class="chips">' +
    Object.entries(COLORS).map(([k, v]) => '<button class="cdot' + (a.color === k ? ' on' : '') + '" data-a="aColor" data-k="' + k + '" aria-label="' + v.n + '" title="' + v.n + '"><span style="background:' + v.hex + '"></span></button>').join('') +
    '</div><div class="muted xs">' + COLORS[a.color].n + '</div></div>' +
    '<div class="sec"><div class="b s">¿Para qué ocasiones?</div>' + chips(Object.keys(OCCASIONS).map((k) => [k, OCCASIONS[k].n]), a.occ, 'aOcc', true) + '</div>' +
    '<div class="tipbox"><b class="acc">Encaja con tu estilo: ' + Engine.pct(m) + '</b> · ' + esc(Engine.tip(tmp, p)) + '</div>' +
    '<button class="btn" data-a="saveItem"' + (a.busy || !a.occ.length ? ' disabled' : '') + '>' + (editing ? 'Guardar cambios' : 'Guardar en mi armario') + '</button>' +
    (editing ? '<button class="btn danger" data-a="delItem">Eliminar prenda</button>' : '<button class="btn ghost" data-a="saveItem" data-more="1"' + (a.busy || !a.occ.length ? ' disabled' : '') + '>Guardar y agregar otra</button>') +
    '</div>' + (S.onboarding ? '' : nav('add'));
}

// ---------- Ajustes (dentro de Mi estilo) ----------
function vSettings() {
  const st = Store.d.settings, on = Calendar.enabled();
  const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const worn = Store.d.items.slice().sort((a, b) => (b.worn || 0) - (a.worn || 0));
  return '<button class="btn ghost" data-a="startTest">Repetir el test</button>' +
    (worn.length ? '<div class="card"><div class="muted xs mb6">Tu armario</div><div class="s lh">Más usada: <b>' + esc(itemLabel(worn[0])) + '</b> (' + (worn[0].worn || 0) + ')<br>Sin usar nunca: <b>' + worn.filter((i) => !i.worn).length + '</b> de ' + worn.length + '</div></div>' : '') +
    '<h2 class="h2">Ajustes</h2>' +
    '<div class="card col g8"><div class="b s">Google Calendar</div>' +
    '<div class="muted xs">Para adivinar la ocasión con tus eventos de hoy. Solo lectura.</div>' +
    '<label class="xs muted">Client ID de Google<input class="in" data-c="clientId" value="' + esc(st.clientId) + '" placeholder="xxxx.apps.googleusercontent.com"></label>' +
    (on ? '<div class="row"><span class="acc s">Conectado ✓</span><button class="link" data-a="calOff">Desconectar</button></div>' : '<button class="btn" data-a="calOn"' + (st.clientId ? '' : ' disabled') + '>Conectar mi calendario</button>') + '</div>' +
    '<div class="card col g8"><div class="b s">Palabras clave por ocasión</div><div class="muted xs">Si un evento de hoy tiene una de estas palabras, uso esa ocasión. Separa con comas.</div>' +
    Object.keys(OCCASIONS).map((o) => '<label class="xs muted">' + OCCASIONS[o].n + '<textarea class="in" rows="2" data-c="kw" data-k="' + o + '">' + esc((st.keywords[o] || []).join(', ')) + '</textarea></label>').join('') + '</div>' +
    '<div class="card col g8"><div class="b s">Semana habitual</div><div class="muted xs">Se usa si no hay calendario o no hay eventos ese día.</div>' +
    [1, 2, 3, 4, 5, 6, 0].map((n) => '<label class="row s">' + days[n] + '<select class="in sm" data-c="weekly" data-k="' + n + '"><option value="">Preguntar</option>' +
      Object.keys(OCCASIONS).map((o) => '<option value="' + o + '"' + (st.weekly[n] === o ? ' selected' : '') + '>' + OCCASIONS[o].n + '</option>').join('') + '</select></label>').join('') + '</div>' +
    '<div class="card col g8"><div class="b s">Clima</div><div class="muted xs">Ubicación: ' + esc(st.city) + '</div><button class="btn ghost" data-a="geo">Usar mi ubicación actual</button></div>' +
    '<div class="card col g8"><div class="b s">Copia de seguridad</div><div class="muted xs">Tus datos viven solo en este celular. Descarga una copia de vez en cuando.</div>' +
    '<button class="btn ghost" data-a="export">Descargar copia</button><label class="btn ghost">Restaurar copia<input type="file" accept="application/json" data-c="import" hidden></label></div>';
}

function render() {
  const p = prof();
  if (!p && !['welcome', 'test'].includes(S.view)) S.view = 'welcome';
  const v = { welcome: vWelcome, test: vTest, result: vResult, today: vToday, closet: vCloset, add: vAdd, style: vResult }[S.view] || vToday;
  if (S.view === 'add' && !S.add) S.add = newDraft();
  if (S.view === 'today') ensureOutfits();
  $app().innerHTML = v();
}
