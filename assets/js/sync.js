/*
 * Classe e graduatoria: parla con Supabase tramite le funzioni in supabase/schema.sql.
 * Ogni dispositivo ha un "segreto" casuale (salvato nel browser) che identifica lo
 * studente: il server ne conserva solo l'impronta, e con quello si possono inviare
 * solo i propri risultati.
 */
(function () {
  const cfg = window.JRI_CONFIG || {};
  const SECRET_KEY = 'jri-device-secret';
  const CLASS_KEY = 'jri-class';

  function secret() {
    let s = localStorage.getItem(SECRET_KEY);
    if (!s) {
      const b = new Uint8Array(24); crypto.getRandomValues(b);
      s = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
      localStorage.setItem(SECRET_KEY, s);
    }
    return s;
  }

  async function rpc(fn, args) {
    if (!cfg.supabaseUrl || !cfg.supabaseKey) throw new Error('offline');
    const res = await fetch(`${cfg.supabaseUrl}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseKey },
      body: JSON.stringify(args),
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) throw new Error((body && body.message) || `HTTP ${res.status}`);
    return body;
  }

  // Serie di giorni e monete valgono per entrambi i corsi (stesso studente, stesso dispositivo).
  function totals() {
    let streak = 0, coins = 0;
    ['jri-progress-v1', 'jri-pro-progress-v1'].forEach(k => {
      try { const d = JSON.parse(localStorage.getItem(k) || 'null'); if (d) { coins += d.coins || 0; if (d.streak) streak = Math.max(streak, d.streak.days || 0); } } catch (e) { /* niente */ }
    });
    return { streak: Math.max(streak, Store.streak), coins: Math.max(coins, Store.coins) };
  }

  const joined = () => { try { return JSON.parse(localStorage.getItem(CLASS_KEY) || 'null'); } catch (e) { return null; } };

  const Sync = {
    get enabled() { return !!(cfg.supabaseUrl && cfg.supabaseKey); },
    get joined() { return joined(); },
    rpc,

    /* Entra in classe e invia tutti i quiz già fatti su questo dispositivo. */
    async join({ classCode, fullName, nickname, avatar }) {
      const r = await rpc('join_class', { p_secret: secret(), p_class: classCode, p_full_name: fullName, p_nickname: nickname, p_avatar: avatar });
      if (!r.ok) return r;
      localStorage.setItem(CLASS_KEY, JSON.stringify({ code: r.class, name: r.class_name || '', nickname, avatar }));
      await Sync.push(Store.history);
      return r;
    },

    async push(events) {
      if (!joined()) throw new Error('not_joined');
      // Il corso Pro numera i moduli 1-11: sul server diventano 101-111 (window.JRI_LESSON_OFFSET).
      const off = window.JRI_LESSON_OFFSET || 0;
      const evs = (events || []).map(e => (off && e.lessonId < 100 ? Object.assign({}, e, { lessonId: e.lessonId + off }) : e));
      const t = totals();
      return rpc('submit_results', { p_secret: secret(), p_events: evs, p_streak: t.streak, p_coins: t.coins });
    },

    leaderboard() { return rpc('get_leaderboard', { p_secret: secret() }); },

    leave() { localStorage.removeItem(CLASS_KEY); },
  };

  // La coda dei quiz (store.js) viene inviata qui, se lo studente è in una classe.
  window.JRI_SYNC = events => Sync.push(events);
  window.Sync = Sync;
  if (Sync.enabled && joined() && window.Store) Store.flush();
})();
