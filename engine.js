// Motor de reglas (sin IA): estilo, encaje de cada prenda y armado de outfits.

const Engine = {
  // Resultado del test: answers = [índice de opción por pregunta]
  scoreTest(answers) {
    const pts = {}; Object.keys(STYLES).forEach((k) => (pts[k] = 0));
    answers.forEach((a, i) => { if (a == null) return; const add = TEST[i].o[a][2]; for (const k in add) pts[k] += add[k]; });
    // Nos quedamos con los 3 primeros y normalizamos a 100 %.
    const top = Object.entries(pts).sort((a, b) => b[1] - a[1]).filter((x) => x[1] > 0).slice(0, 3);
    const sum = top.reduce((s, x) => s + x[1], 0) || 1;
    const scores = {}; top.forEach(([k, v]) => (scores[k] = v / sum));
    return { scores, main: top[0] ? top[0][0] : 'minimal', second: top[1] ? top[1][0] : null, date: todayStr(), answers };
  },

  styleName(p) {
    if (!p) return '';
    const a = STYLES[p.main].name, b = p.second && p.scores[p.second] >= 0.25 ? STYLES[p.second].name : null;
    return b ? a + ' ' + b.toLowerCase() : a;
  },

  // 0..1: qué tanto encaja una prenda con el estilo del usuario.
  itemMatch(it, p) {
    if (!p) return 0.5;
    let total = 0;
    for (const s in p.scores) {
      const st = STYLES[s];
      const typeA = st.aff[it.type] != null ? st.aff[it.type] : 0.4;
      const fitA = !it.fit || it.fit === 'unico' ? 0.8 : st.fits.includes(it.fit) ? 1 : 0.3;
      const colA = st.colors.includes(it.color) ? 1 : COLORS[it.color] && COLORS[it.color].neutral ? 0.6 : 0.2;
      total += p.scores[s] * (typeA * 0.55 + fitA * 0.25 + colA * 0.2);
    }
    return Math.max(0, Math.min(1, total));
  },
  pct(x) { return Math.round(x * 100) + '%'; },

  // Consejo corto al subir una prenda.
  tip(it, p) {
    const m = this.itemMatch(it, p);
    const st = STYLES[p.main];
    const keys = st.keys.slice(0, 2).join(' y ').toLowerCase();
    if (m >= 0.8) return 'Es de tu estilo. Combínala con ' + keys + '.';
    if (m >= 0.6) return 'Funciona bien. Úsala en planes casuales o con prendas clásicas.';
    if (it.fit && !st.fits.includes(it.fit) && it.fit !== 'unico') return 'El fit ' + FITS[it.fit].n.toLowerCase() + ' se aleja de tu estilo; úsala solo en planes casuales.';
    return 'Se aleja de tu estilo; la usaré poco y solo donde encaje.';
  },

  // Colores: máximo un color fuerte; dos fuertes distintos restan.
  harmony(items) {
    const strong = [...new Set(items.map((i) => i.color).filter((c) => COLORS[c] && !COLORS[c].neutral))];
    let s = strong.length === 0 ? 0.85 : strong.length === 1 ? 1 : 0.35;
    const cols = items.map((i) => i.color);
    if (cols.filter((c) => c === 'negro').length >= 3) s += 0.05; // monocromo negro
    if (cols.includes('negro') && cols.includes('azulmarino')) s -= 0.15;
    if (cols.includes('cafe') && cols.includes('negro') && items.some((i) => TYPES[i.type].cat === 'zapatos' && i.color === 'cafe')) s -= 0.1;
    return Math.max(0, Math.min(1, s));
  },

  // Proporción: arriba holgado + abajo ajustado está bien; todo holgado solo si eres streetwear.
  fitBalance(top, bottom, p) {
    const loose = (f) => f === 'oversize' || f === 'boxy';
    if (loose(top.fit) && loose(bottom.fit)) return p && (p.main === 'street') ? 1 : 0.55;
    if (top.fit === 'slim' && loose(bottom.fit)) return 0.6;
    return 1;
  },

  formalityFit(items, occ) {
    const o = OCCASIONS[occ];
    let s = 0;
    items.forEach((i) => { const f = TYPES[i.type].f; s += f < o.min ? 1 - (o.min - f) * 0.45 : f > o.max ? 1 - (f - o.max) * 0.35 : 1; });
    return s / items.length;
  },

  recency(it) {
    if (!it.lastWorn) return 0;
    const days = (new Date(todayStr()) - new Date(it.lastWorn)) / 864e5;
    return days < 1 ? 0.3 : days < 3 ? 0.18 : days < 5 ? 0.07 : 0;
  },

  // Número pseudoaleatorio estable por día (los outfits no cambian si abres la app dos veces).
  jitter(seed) { let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; },

  usable(it, occ, temp) {
    const t = TYPES[it.type]; if (!t) return false;
    if (t.swim && occ !== 'vacaciones') return false; // ropa de baño solo en vacaciones
    if (it.occ && it.occ.length && !it.occ.includes(occ) && !(occ === 'vacaciones' && t.f <= 1)) return false; // en vacaciones sirve toda la ropa casual
    if (temp != null) {
      if (temp >= 24 && (t.w || 0) >= 2) return false;
      if (temp <= 15 && it.type === 'short') return false;
    }
    return true;
  },

  // Devuelve { outfits:[{pieces:[items], score}], missing:[cat] }
  generate(occ, temp, p, opts = {}, rain) {
    const items = Store.d.items;
    const day = opts.day || todayStr();
    if (occ === 'vacaciones') { temp = null; rain = 0; } // de viaje, el clima de tu ciudad no aplica
    const by = (cat) => items.filter((i) => TYPES[i.type] && TYPES[i.type].cat === cat && this.usable(i, occ, temp));
    const rank = (arr, n) => arr.map((i) => ({ i, s: this.itemMatch(i, p) + this.formalityFit([i], occ) * 0.5 - this.recency(i) }))
      .sort((a, b) => b.s - a.s).slice(0, n).map((x) => x.i);
    const tops = rank(by('arriba'), 10), bottoms = rank(by('abajo'), 8), shoes = rank(by('zapatos'), 6);
    const layers = by('capa'), accs = by('accesorio');
    const wholes = rank(by('completo'), 8); // vestidos, enterizos, vestidos de baño
    const missing = [];
    if (!wholes.length && !tops.length) missing.push('arriba');
    if (!wholes.length && !bottoms.length) missing.push('abajo');
    if (!shoes.length) missing.push('zapatos');
    if (missing.length) return { outfits: [], missing };

    const needLayer = occ === 'evento' || (temp != null && temp < 18) || rain >= 60;
    const bases = [];
    for (const t of tops) for (const b of bottoms) for (const s of shoes) bases.push([t, b, s]);
    for (const w of wholes) for (const s of shoes) bases.push([w, s]);
    const combos = [];
    for (const base of bases) {
      let best = { pieces: base, score: this.scoreCombo(base, occ, p, day) };
      // Capa: obligatoria si hace frío o es evento (si hay); opcional si suma.
      for (const l of layers) {
        if (temp != null && temp >= 24 && occ !== 'evento') continue;
        const c = [...base, l];
        const sc = this.scoreCombo(c, occ, p, day) + (needLayer ? 0.15 : 0);
        if (sc > best.score) best = { pieces: c, score: sc };
      }
      combos.push(best);
    }
    combos.sort((a, b) => b.score - a.score);
    // 3 opciones distintas: no repetir la parte de arriba y variar lo de abajo.
    const out = [];
    for (const c of combos) {
      if (out.length === 3) break;
      if (out.some((o) => o.pieces[0] === c.pieces[0])) continue;
      if (out.length < 2 && out.some((o) => o.pieces[1] === c.pieces[1]) && bottoms.length > 1) continue;
      out.push(c);
    }
    for (const c of combos) { if (out.length === 3) break; if (!out.includes(c) && !out.some((o) => o.pieces[0] === c.pieces[0] && o.pieces[1] === c.pieces[1])) out.push(c); }
    // Accesorio que mejor encaje.
    out.forEach((o) => {
      const a = accs.map((x) => ({ x, s: this.itemMatch(x, p) + this.harmony([...o.pieces, x]) })).sort((m, n) => n.s - m.s)[0];
      if (a && a.s > 1.4) o.pieces = [...o.pieces, a.x];
      o.match = o.pieces.reduce((s, i) => s + this.itemMatch(i, p), 0) / o.pieces.length;
      o.name = this.nameOutfit(o.pieces, occ);
    });
    return { outfits: out, missing: [] };
  },

  scoreCombo(pieces, occ, p, day) {
    const m = pieces.reduce((s, i) => s + this.itemMatch(i, p), 0) / pieces.length;
    const h = this.harmony(pieces);
    const fb = TYPES[pieces[0].type].cat === 'completo' ? 1 : this.fitBalance(pieces[0], pieces[1], p);
    const fo = this.formalityFit(pieces, occ);
    const r = pieces.reduce((s, i) => s + this.recency(i), 0);
    const j = this.jitter(day + pieces.map((i) => i.id).join()) * 0.12;
    // Playa: ropa de baño con sandalias, sin abrigo ni prendas formales.
    let beach = 0;
    if (pieces.some((i) => TYPES[i.type].swim)) pieces.forEach((i) => {
      const t = TYPES[i.type];
      if (t.cat === 'zapatos') beach += ['chanclas', 'sandalias'].includes(i.type) ? 0.3 : -0.4;
      else if (!t.swim && t.cat !== 'accesorio' && ((t.w || 0) >= 1 || t.f >= 2)) beach -= 0.6;
    });
    return m * 1.2 + h * 0.8 + fb * 0.5 + fo * 0.9 - r + j + beach;
  },

  nameOutfit(pieces, occ) {
    const cols = pieces.map((i) => i.color);
    if (cols.every((c) => c === cols[0])) return 'Monocromo';
    const f = pieces.reduce((s, i) => s + TYPES[i.type].f, 0) / pieces.length;
    if (pieces.some((i) => TYPES[i.type].swim)) return 'Playa';
    if (pieces.some((i) => TYPES[i.type].cat === 'completo')) return f >= 2 ? 'Vestido elegante' : 'Vestido casual';
    if (pieces.some((i) => i.type === 'blazer')) return f >= 2 ? 'Formal clásico' : 'Blazer relajado';
    if (pieces.some((i) => i.type === 'sueter' || i.type === 'cardigan')) return 'Punto ' + (f >= 1.5 ? 'elegante' : 'relajado');
    if (f >= 2) return 'Elegante';
    if (f >= 1.2) return 'Smart casual';
    return occ === 'salida' ? 'Noche relajada' : occ === 'vacaciones' ? 'Relajado de viaje' : 'Casual limpio';
  },

  // Cambia una prenda por la siguiente mejor opción de su categoría.
  swap(outfit, idx, occ, temp, p) {
    const cur = outfit.pieces[idx]; const cat = TYPES[cur.type].cat;
    const cands = Store.d.items.filter((i) => TYPES[i.type] && TYPES[i.type].cat === cat && this.usable(i, occ, temp));
    if (cands.length < 2) return outfit;
    const ranked = cands.map((i) => { const pc = outfit.pieces.slice(); pc[idx] = i; return { i, s: this.scoreCombo(pc, occ, p, 'x') }; }).sort((a, b) => b.s - a.s).map((x) => x.i);
    const k = ranked.indexOf(cur);
    const next = ranked[(k + 1) % ranked.length];
    const pieces = outfit.pieces.slice(); pieces[idx] = next;
    return { ...outfit, pieces, match: pieces.reduce((s, i) => s + this.itemMatch(i, p), 0) / pieces.length, name: this.nameOutfit(pieces, occ) };
  },

  // Ocasión según los eventos del día (títulos). Devuelve { occ, event } o null.
  detectOccasion(events, keywords) {
    const found = [];
    events.forEach((ev) => {
      const t = ' ' + norm(ev.title).replace(/[^a-z0-9ñ ]/g, ' ') + ' ';
      for (const occ of OCC_PRIORITY) {
        if ((keywords[occ] || []).some((k) => k && t.includes(' ' + norm(k) + ' '))) { found.push({ occ, event: ev }); break; }
      }
    });
    for (const occ of OCC_PRIORITY) { const f = found.find((x) => x.occ === occ); if (f) return f; }
    return null;
  },

  // Color más cercano a un RGB.
  nearestColor(r, g, b) {
    let best = 'gris', bd = 1e9;
    for (const k in COLORS) {
      const h = COLORS[k].hex; const R = parseInt(h.slice(1, 3), 16), G = parseInt(h.slice(3, 5), 16), B = parseInt(h.slice(5, 7), 16);
      const d = (r - R) ** 2 * 0.3 + (g - G) ** 2 * 0.59 + (b - B) ** 2 * 0.11;
      if (d < bd) { bd = d; best = k; }
    }
    return best;
  },

  suggestOcc(type) {
    const f = TYPES[type].f;
    if (TYPES[type].swim) return ['vacaciones'];
    return Object.keys(OCCASIONS).filter((o) => f >= OCCASIONS[o].min && f <= OCCASIONS[o].max);
  }
};
