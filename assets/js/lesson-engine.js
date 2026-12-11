/*
 * Motore comune delle lezioni.
 * Ogni lezione definisce i suoi passi (gancio, spiegazione, gioco...) e il motore
 * aggiunge da solo il ripasso (ripetizione dilazionata) e il quiz finale all'80%.
 *
 * LessonKit.start({
 *   id, state, steps: [{ key, label, view }], clicks, inputs, after,
 *   reviewFrom: [numeri lezione], quizSize, concepts, badge: { icon, name }, next: titolo lezione dopo
 *   (facoltativi, per l'esame finale: buildQuiz, quizLabel, passTitle, passExtra)
 * })
 */
(function () {
  const { tr } = I18N;
  const L = (it, en) => ({ it, en });
  let cur = null; // lezione attiva
  // Nome dell'unità ("lezione" nel corso Junior, "modulo" nel corso Pro): cfg.unit
  const UNIT = { one: L('Lezione', 'Lesson'), low: L('lezione', 'lesson'), many: L('lezioni precedenti', 'earlier lessons') };
  const U = (cfg, k) => tr((cfg.unit || UNIT)[k]);

  /* ---------- helpers per le viste ---------- */
  const btn = (txt, cls, attrs) => `<button class="btn ${cls || ''}" ${attrs || ''}>${tr(txt)}</button>`;
  function slider(id, label, value, min, max, step, out) {
    return `<div class="slider"><label for="${id}"><span>${tr(label)}</span><output id="${id}-out">${out}</output></label>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></div>`;
  }
  function nav(nextEnabled, nextLabel) {
    const S = cur.S;
    return `<div class="nav">
      ${S.step > 0 ? btn(L('← Indietro', '← Back'), '', 'data-go="back"') : ''}
      ${btn(nextLabel || L('Avanti →', 'Next →'), 'primary', `data-go="next" ${nextEnabled ? '' : 'disabled'}`)}
    </div>`;
  }

  /* ---------- aggiornamento del DOM sul posto ---------- */
  function morph(from, to) {
    if (from.nodeType !== to.nodeType || from.nodeName !== to.nodeName) { from.replaceWith(to); return; }
    if (from.nodeType === 3) { if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue; return; }
    if (from.nodeType !== 1) return;
    // data-key diverso = elemento nuovo: lo sostituisco così l'animazione riparte
    if (from.dataset && (from.dataset.key || '') !== (to.dataset.key || '')) { from.replaceWith(to); return; }
    for (const a of [...from.attributes]) if (!to.hasAttribute(a.name) && !(a.name === 'open' && from.nodeName === 'DETAILS')) from.removeAttribute(a.name);
    for (const a of [...to.attributes]) if (from.getAttribute(a.name) !== a.value) from.setAttribute(a.name, a.value);
    if (from.nodeName === 'BUTTON') from.disabled = to.disabled;
    if (from.id === 'runner') return;
    morphChildren(from, to);
  }
  function morphChildren(from, to) {
    const f = [...from.childNodes], t = [...to.childNodes];
    t.forEach((n, i) => { if (f[i]) morph(f[i], n); else from.appendChild(n); });
    f.slice(t.length).forEach(n => n.remove());
  }

  /* ---------- ripasso e quiz (uguali per tutte le lezioni) ---------- */
  function buildReview(cfg) {
    const due = Store.deckItems(i => i.lessonId !== cfg.id && i.lessonId < cfg.id)
      .map(i => Questions.get(i.qid)).filter(Boolean);
    const per = Math.max(1, Math.ceil(4 / cfg.reviewFrom.length));
    const seeds = cfg.reviewFrom.flatMap(n => Questions.shuffle(Questions.forLesson(n)).slice(0, per));
    const picked = Questions.shuffle(due).slice(0, 3);
    for (const q of Questions.shuffle(seeds)) { if (picked.length >= 3) break; if (!picked.includes(q)) picked.push(q); }
    return picked;
  }
  function reviewView(cfg, S) {
    if (!S.review) S.review = { questions: buildReview(cfg), done: false, results: [] };
    const R = S.review;
    const ok = R.results.filter(Boolean).length;
    return `
      <h2>${tr(L('Ripasso veloce 🔁', 'Quick review 🔁'))}</h2>
      <p>${tr(L(`3 domande dalle ${U(cfg, 'many')} (${cfg.reviewFrom.join(', ')}). Quelle che sbagli tornano nei prossimi ripassi finché non le azzecchi 2 volte di fila.`,
        `3 questions from ${U(cfg, 'many')} (${cfg.reviewFrom.join(', ')}). The ones you miss come back in later reviews until you get them right twice in a row.`))}</p>
      <div id="runner"></div>
      ${R.done ? `<div class="callout fade-in">${tr(L(`Ripasso fatto: ${ok} su ${R.results.length}. Ora il quiz finale!`, `Review done: ${ok} of ${R.results.length}. Now the final quiz!`))}</div>` : ''}
      ${nav(R.done, L('Al quiz finale →', 'To the final quiz →'))}`;
  }
  function reviewSetup(cfg, S) {
    const R = S.review;
    const box = document.getElementById('runner');
    if (R.done) { if (box) box.remove(); return; }
    if (R.runner) { if (box !== R.box) box.replaceWith(R.box); return; }
    R.box = box;
    R.runner = QuizRunner(box, R.questions, {
      label: q => `${U(cfg, 'one')} ${q.lesson}`,
      onAnswer(q, ok) {
        R.results.push(ok);
        if (Store.inDeck(q.id)) Store.reviewAnswer(q.id, ok);
        else if (!ok) Store.addToDeck(q, q.lesson);
      },
      onDone() { R.done = true; render(); },
    });
  }

  function buildQuiz(cfg) {
    if (cfg.buildQuiz) return cfg.buildQuiz();
    const bank = Questions.forLesson(cfg.id);
    const missed = Store.deckItems(i => i.lessonId === cfg.id).map(i => Questions.get(i.qid)).filter(Boolean);
    const rest = Questions.shuffle(bank.filter(q => !missed.includes(q)));
    return Questions.shuffle(Questions.shuffle(missed).slice(0, 4).concat(rest).slice(0, cfg.quizSize));
  }
  function quizView(cfg, S) {
    if (!S.quiz) S.quiz = { questions: buildQuiz(cfg), startedAt: Date.now(), result: null };
    const Q = S.quiz;
    const n = Q.questions.length, need = Math.ceil(n * Store.PASS_MARK);
    if (!Q.result) {
      return `
        <h2>${tr(cfg.quizTitle || L('Quiz finale', 'Final quiz'))} 🏁</h2>
        <p>${tr(L(`${n} domande. Ti serve almeno l'80% (${need} su ${n}) per superare ${cfg.unit ? 'il' : 'la'} ${U(cfg, 'low')}${cfg.next ? ` e sbloccare ${cfg.unit ? 'il successivo' : 'la successiva'}` : ''}.`,
          `${n} questions. You need at least 80% (${need} out of ${n}) to pass the ${U(cfg, 'low')}${cfg.next ? ' and unlock the next one' : ''}.`))}</p>
        <div id="runner"></div>`;
    }
    const r = Q.result;
    const wrong = r.wrongConcepts.map(c => tr((cfg.concepts || {})[c] || c));
    return `
      <div class="center fade-in">
        <div class="result-ring ${r.passed ? 'pass' : 'fail'}" style="--p:${r.percent}"><span>${r.percent}%</span></div>
        <h2>${r.passed ? tr(cfg.passTitle || L(`${U(cfg, 'one')} ${cfg.unit ? 'superato' : 'superata'}! 🎉`, `${U(cfg, 'one')} passed! 🎉`)) : tr(L('Quasi! Riprova 💪', 'Almost! Try again 💪'))}</h2>
        <p>${tr(L(`Hai risposto giusto a ${r.score} domande su ${r.total}.`, `You got ${r.score} out of ${r.total} right.`))}</p>
        ${r.passed ? `
          <div class="badge-big pop">${cfg.badge.icon}<span>${tr(cfg.badge.name)}</span></div>
          <p class="coin-gain">🪙 +${r.coinsEarned} ${tr(L('monete', 'coins'))}</p>
          ${cfg.passExtra ? cfg.passExtra(r) : ''}
          ${cfg.next ? `<p>🔓 ${tr(L(`${U(cfg, 'one')} ${cfg.id + 1} ${cfg.unit ? 'sbloccato' : 'sbloccata'}: "${tr(cfg.next)}".`, `${U(cfg, 'one')} ${cfg.id + 1} unlocked: "${tr(cfg.next)}".`))}</p>` : ''}
        ` : `
          <p>${tr(L('Ti serve almeno l\'80%. Le nuove domande saranno diverse e mescolate.', 'You need at least 80%. The new questions will be different and shuffled.'))}</p>
          <p class="coin-gain">🪙 +${r.coinsEarned} ${tr(L('monete per l\'impegno', 'coins for the effort'))}</p>
        `}
        ${wrong.length ? `<div class="callout" style="text-align:left"><strong>${tr(L('Da ripassare:', 'To review:'))}</strong> ${[...new Set(wrong)].join(', ')}.
          <span class="small muted">${tr(L('Queste domande sono nel tuo mazzo di ripasso e torneranno nelle prossime lezioni.', 'These questions are in your review deck and will come back in the next lessons.'))}</span></div>` : ''}
      </div>
      <div class="row" style="margin-top:12px">
        ${r.passed ? '' : btn(L(`Rivedi ${cfg.unit ? 'il' : 'la'} ${U(cfg, 'low')}`, `Review the ${U(cfg, 'low')}`), '', 'data-restart')}
        ${btn(r.passed ? L('Riprova per un punteggio migliore', 'Retry for a better score') : L('Riprova il quiz', 'Retry the quiz'), r.passed ? '' : 'primary', 'data-retry')}
      </div>
      ${r.passed && cfg.nextHref ? `<a class="btn primary block" style="margin-top:10px" href="${cfg.nextHref}">${tr(L(`Vai ${cfg.unit ? 'al' : 'alla'} ${U(cfg, 'low')} `, `Go to ${U(cfg, 'low')} `))}${cfg.id + 1} →</a>` : ''}
      <a class="btn ${r.passed && !cfg.nextHref ? 'primary' : ''} block" style="margin-top:10px" href="index.html">${tr(L('Torna alla mappa del corso', 'Back to the course map'))}</a>`;
  }
  function quizSetup(cfg, S) {
    const Q = S.quiz;
    const box = document.getElementById('runner');
    if (!box) return;
    if (Q.runner) { if (box !== Q.box) box.replaceWith(Q.box); return; }
    Q.box = box;
    Q.runner = QuizRunner(box, Q.questions, {
      label: cfg.quizLabel,
      onAnswer(q, ok) {
        if (ok) { if (Store.inDeck(q.id)) Store.reviewAnswer(q.id, true); }
        else Store.addToDeck(q, cfg.id);
      },
      onDone(answers) {
        const res = Store.recordQuizResult({
          lessonId: cfg.id, answers, lang: I18N.lang,
          durationSec: Math.round((Date.now() - Q.startedAt) / 1000),
        });
        res.coinsEarned = res.score * 5 + (res.firstPass ? 50 : 0);
        Store.addCoins(res.coinsEarned);
        window.updateCoins && updateCoins();
        Q.result = res;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (res.passed && window.confetti) setTimeout(() => confetti(), 250);
      },
    });
  }

  /* ---------- render ---------- */
  function html() {
    const { cfg, S, steps } = cur;
    const step = steps[S.step];
    return `
      <div class="steps">${steps.map((s, i) => `<span class="${i < S.step ? 'done' : i === S.step ? 'now' : ''}" title="${tr(s.label)}"></span>`).join('')}</div>
      <section class="card lesson-card">
        <div class="step-label"><span class="step-num">${S.step + 1}/${steps.length}</span> ${tr(step.label)}</div>
        ${step.view(S)}
      </section>`;
  }
  function render(soft) {
    const { el, S, steps, cfg } = cur;
    if (soft && el.firstElementChild) {
      const tmp = document.createElement('div');
      tmp.innerHTML = html();
      morphChildren(el, tmp);
    } else {
      el.innerHTML = html();
      el.querySelector('section').classList.add('fade-in');
    }
    const step = steps[S.step];
    if (step.setup) step.setup(S);
    if (cfg.after) cfg.after(S, el, soft);
  }
  function go(delta) {
    const S = cur.S;
    S.step = Math.max(0, Math.min(cur.steps.length - 1, S.step + delta));
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function start(cfg) {
    const el = document.getElementById('lesson');
    // Lezione ancora chiusa: si apre solo superando il quiz della precedente.
    // (?anteprima nell'indirizzo la apre comunque, per il docente.)
    if (!Store.isUnlocked(cfg.id) && !/[?&](anteprima|preview)\b/.test(location.search)) {
      const locked = () => `<section class="card center fade-in">
        <div class="big-number">🔒</div>
        <h2>${tr(L(`${U(cfg, 'one')} ${cfg.unit ? 'ancora chiuso' : 'ancora chiusa'}`, `${U(cfg, 'one')} still locked`))}</h2>
        <p>${tr(L(`Supera il quiz ${cfg.unit ? 'del' : 'della'} ${U(cfg, 'low')} ${cfg.id - 1} con almeno l'80% per ${cfg.unit ? 'aprirlo' : 'aprirla'}.`, `Pass the ${U(cfg, 'low')} ${cfg.id - 1} quiz with at least 80% to open it.`))}</p>
        ${cfg.prevHref === null ? `<p class="small muted">${tr(L(`${U(cfg, 'one')} ${cfg.id - 1}: in arrivo.`, `${U(cfg, 'one')} ${cfg.id - 1} is coming soon.`))}</p>`
          : `<a class="btn primary block" href="${cfg.prevHref || `lesson-${cfg.id - 1}.html`}">${tr(L(`Vai ${cfg.unit ? 'al' : 'alla'} ${U(cfg, 'low')} `, `Go to ${U(cfg, 'low')} `))}${cfg.id - 1}</a>`}
        <a class="btn block" style="margin-top:10px" href="index.html">${tr(L('Mappa del corso', 'Course map'))}</a></section>`;
      el.innerHTML = locked();
      I18N.onChange(() => { el.innerHTML = locked(); });
      return null;
    }
    const S = Object.assign(cfg.state || {}, { step: 0, review: null, quiz: null });
    const steps = cfg.steps.slice();
    if (cfg.reviewFrom && cfg.reviewFrom.length) {
      steps.push({ key: 'review', label: L('Ripasso', 'Review'), view: s => reviewView(cfg, s), setup: s => reviewSetup(cfg, s) });
    }
    steps.push({ key: 'quiz', label: cfg.quizTitle || L('Quiz finale', 'Final quiz'), view: s => quizView(cfg, s), setup: s => quizSetup(cfg, s) });
    cur = { cfg, S, steps, el };

    const clicks = Object.assign({
      go: b => go(b.dataset.go === 'next' ? 1 : -1),
      retry: () => { S.quiz = null; render(); window.scrollTo({ top: 0 }); },
      restart: () => { S.quiz = null; S.review = null; S.step = 1; render(); window.scrollTo({ top: 0 }); },
    }, cfg.clicks || {});
    el.addEventListener('click', e => {
      const b = e.target.closest('button, a, [data-click]');
      if (!b || b.disabled || !el.contains(b)) return;
      const key = Object.keys(clicks).find(k => k in b.dataset);
      if (!key) return;
      clicks[key](b, e);
      if (!['go', 'retry', 'restart'].includes(key)) render(true);
    });
    el.addEventListener('input', e => {
      const fn = (cfg.inputs || {})[e.target.id];
      if (fn) { fn(Number(e.target.value), e.target); render(true); }
    });

    I18N.onChange(() => {
      render(true);
      const R = S.review, Q = S.quiz;
      if (R && R.runner && !R.done) R.runner.render();
      if (Q && Q.runner && !Q.result) Q.runner.render();
    });
    Store.touchStreak();
    window.updateCoins && updateCoins();
    render();
    return { render, S };
  }

  window.LessonKit = { start, render: soft => render(soft), btn, slider, nav, L };
})();
