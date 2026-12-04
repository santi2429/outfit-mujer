// Contexto del día: clima (Open-Meteo, gratis y sin clave) y eventos de Google Calendar (solo lectura).

const Weather = {
  CODES: { 0: 'Despejado', 1: 'Casi despejado', 2: 'Parcialmente nublado', 3: 'Nublado', 45: 'Niebla', 48: 'Niebla', 51: 'Llovizna', 53: 'Llovizna', 55: 'Llovizna', 61: 'Lluvia', 63: 'Lluvia', 65: 'Lluvia fuerte', 80: 'Chubascos', 81: 'Chubascos', 82: 'Chubascos fuertes', 95: 'Tormenta' },
  async get(lat, lon) {
    const key = 'outfitm-weather';
    try { const c = JSON.parse(localStorage.getItem(key)); if (c && Date.now() - c.t < 3 * 36e5 && c.lat === lat) return c.v; } catch (e) {}
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,weather_code,precipitation&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=1';
    const r = await fetch(url); if (!r.ok) throw new Error('clima');
    const j = await r.json();
    const v = { temp: Math.round(j.current.temperature_2m), max: Math.round(j.daily.temperature_2m_max[0]), min: Math.round(j.daily.temperature_2m_min[0]),
      rain: j.daily.precipitation_probability_max ? j.daily.precipitation_probability_max[0] : null, desc: this.CODES[j.current.weather_code] || '' };
    try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), lat, v })); } catch (e) {}
    return v;
  }
};

const Calendar = {
  TKEY: 'outfitm-gtoken',
  tokenClient: null,
  token() {
    try { const t = JSON.parse(localStorage.getItem(this.TKEY)); if (t && t.exp > Date.now() + 60000) return t.v; } catch (e) {}
    return null;
  },
  loadGis() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  },
  // Pide permiso (abre la ventana de Google). Debe llamarse desde un toque del usuario.
  async connect(clientId, silent) {
    if (!clientId) throw new Error('Falta el Client ID de Google (Mi estilo → Ajustes).');
    await this.loadGis();
    return new Promise((res, rej) => {
      this.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'https://www.googleapis.com/auth/calendar.readonly',
        callback: (r) => {
          if (r.error) return rej(new Error(r.error));
          localStorage.setItem(this.TKEY, JSON.stringify({ v: r.access_token, exp: Date.now() + (r.expires_in - 60) * 1000 }));
          localStorage.setItem('outfitm-gcal-on', '1');
          res(r.access_token);
        },
        error_callback: (e) => rej(new Error(e && e.type || 'cancelado'))
      });
      this.tokenClient.requestAccessToken({ prompt: silent ? '' : 'consent' });
    });
  },
  enabled() { return localStorage.getItem('outfitm-gcal-on') === '1'; },
  disconnect() {
    const t = this.token();
    if (t && window.google && google.accounts) google.accounts.oauth2.revoke(t, () => {});
    localStorage.removeItem(this.TKEY); localStorage.removeItem('outfitm-gcal-on');
  },
  // Eventos de hoy (todos los calendarios visibles no; solo el principal).
  async today() {
    const t = this.token(); if (!t) return null;
    const a = new Date(); a.setHours(0, 0, 0, 0); const b = new Date(a); b.setDate(b.getDate() + 1);
    const url = 'https://www.googleapis.com/calendar/v3/calendars/primary/events?singleEvents=true&orderBy=startTime&timeMin=' +
      encodeURIComponent(a.toISOString()) + '&timeMax=' + encodeURIComponent(b.toISOString());
    const r = await fetch(url, { headers: { Authorization: 'Bearer ' + t } });
    if (r.status === 401) { localStorage.removeItem(this.TKEY); return null; }
    if (!r.ok) throw new Error('calendario');
    const j = await r.json();
    return (j.items || []).map((e) => ({ title: e.summary || '', start: e.start && (e.start.dateTime || e.start.date), allDay: !!(e.start && e.start.date) }));
  }
};
