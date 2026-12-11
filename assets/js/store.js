/*
 * Progressi dello studente, salvati nel browser (localStorage).
 *
 * Ogni quiz completato produce un evento "quiz_completed" (vedi recordQuizResult).
 * Oggi l'evento resta nel browser, in una coda "outbox". Al passo 3 del piano
 * un piccolo adattatore (Supabase) leggerà la coda e la invierà al server,
 * così il docente vedrà i risultati per codice classe.
 */
(function () {
  const KEY = window.JRI_STORE_KEY || 'jri-progress-v1'; // ogni corso ha i suoi progressi
  const PASS_MARK = 0.8;            // 80% per superare un quiz
  const STREAK_TO_MASTER = 2;       // giuste 2 volte di fila -> esce dal mazzo
  const PROTOTYPE_OPEN = [];        // lezioni aperte a tutti per prova (nessuna: si sblocca solo col quiz)

  const empty = () => ({
    profile: { name: '', classCode: '' },
    coins: 0,
    streak: { days: 0, last: '' },   // giorni consecutivi di studio
    lessons: {},     // { "7": { passed, bestPercent, attempts, passedAt } }
    deck: {},        // { qid: { lessonId, concept, streak, addedAt } }
    history: [],     // eventi quiz_completed
    outbox: [],      // eventi non ancora inviati al server
  });

  let data;
  try { data = Object.assign(empty(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { data = empty(); }

  const save = () => localStorage.setItem(KEY, JSON.stringify(data));
  const lesson = id => data.lessons[id] || (data.lessons[id] = { passed: false, bestPercent: 0, attempts: 0 });

  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  }

  const Store = {
    PASS_MARK,
    get profile() { return data.profile; },
    setProfile(p) { Object.assign(data.profile, p); save(); },
    get coins() { return data.coins; },
    addCoins(n) { data.coins += n; save(); },

    inDeck(qid) { return !!data.deck[qid]; },
    get streak() { return data.streak.days; },
    /* Serie di giorni consecutivi: si aggiorna quando apri una lezione. */
    touchStreak() {
      const day = d => d.toISOString().slice(0, 10);
      const today = day(new Date());
      if (data.streak.last === today) return;
      const yesterday = day(new Date(Date.now() - 864e5));
      data.streak.days = data.streak.last === yesterday ? data.streak.days + 1 : 1;
      data.streak.last = today;
      save();
    },

    lesson(id) { return lesson(String(id)); },
    isPassed(id) { return !!(data.lessons[id] && data.lessons[id].passed); },
    /* Una lezione si apre solo se la precedente è superata (prototipo: la 7 è aperta). */
    isUnlocked(id) {
      return id === 1 || PROTOTYPE_OPEN.includes(id) || this.isPassed(id - 1);
    },

    /* --- Mazzo di ripasso (ripetizione dilazionata) --- */
    deckItems(filterFn) {
      return Object.entries(data.deck)
        .map(([qid, v]) => Object.assign({ qid }, v))
        .filter(filterFn || (() => true));
    },
    addToDeck(q, lessonId) {
      data.deck[q.id] = { lessonId, concept: q.concept, streak: 0, addedAt: new Date().toISOString() };
      save();
    },
    /* Registra una risposta a una domanda del mazzo. Ritorna true se è stata "imparata". */
    reviewAnswer(qid, correct) {
      const item = data.deck[qid];
      if (!item) return false;
      if (correct) item.streak += 1; else item.streak = 0;
      const mastered = item.streak >= STREAK_TO_MASTER;
      if (mastered) delete data.deck[qid];
      save();
      return mastered;
    },

    /*
     * Salva il risultato di un quiz e lo mette in coda per il server.
     * Forma dell'evento (schema 1):
     * {
     *   type: 'quiz_completed', schema: 1, id, at,
     *   student: { name, classCode },
     *   lessonId, attempt, score, total, percent, passed, durationSec, lang,
     *   answers: [{ qid, concept, correct }],
     *   wrongConcepts: [concept, ...]
     * }
     */
    recordQuizResult({ lessonId, answers, durationSec, lang }) {
      const l = lesson(String(lessonId));
      l.attempts += 1;
      const score = answers.filter(a => a.correct).length;
      const total = answers.length;
      const percent = Math.round((score / total) * 100);
      const passed = score / total >= PASS_MARK;
      const firstPass = passed && !l.passed;
      l.bestPercent = Math.max(l.bestPercent, percent);
      if (passed && !l.passed) { l.passed = true; l.passedAt = new Date().toISOString(); }

      const event = {
        type: 'quiz_completed', schema: 1, id: uuid(), at: new Date().toISOString(),
        student: { name: data.profile.name || '', classCode: data.profile.classCode || '' },
        lessonId, attempt: l.attempts, score, total, percent, passed, durationSec, lang,
        answers,
        wrongConcepts: [...new Set(answers.filter(a => !a.correct).map(a => a.concept))],
      };
      data.history.push(event);
      data.outbox.push(event);
      save();
      window.dispatchEvent(new CustomEvent('jri:quiz-completed', { detail: event }));
      Store.flush();
      return Object.assign({ firstPass }, event);
    },

    /* Invio al server: oggi non fa nulla. Al passo 3 si imposta window.JRI_SYNC. */
    async flush() {
      if (!window.JRI_SYNC || !data.outbox.length) return;
      try {
        await window.JRI_SYNC(data.outbox.slice());
        data.outbox = [];
        save();
      } catch (e) { /* riprova la prossima volta */ }
    },

    get history() { return data.history; },
    reset() { data = empty(); save(); },
  };

  window.Store = Store;
})();
