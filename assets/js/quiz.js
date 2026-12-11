/*
 * Motore delle domande, usato sia per il ripasso sia per il quiz finale.
 * QuizRunner(container, questions, { onAnswer(q, correct), onDone(answers) })
 */
(function () {
  const { tr } = I18N;

  function QuizRunner(el, questions, opts) {
    const state = {
      i: 0,
      orders: questions.map(q => Questions.shuffle(q.options.map((_, k) => k))),
      picked: null,
      answers: [],
    };

    function render() {
      const q = questions[state.i];
      if (!q) return;
      const order = state.orders[state.i];
      const done = state.picked !== null;
      const correct = done && state.picked === q.answer;
      el.innerHTML = `
        <div class="q-meta">
          <span>${tr({ it: 'Domanda', en: 'Question' })} ${state.i + 1} / ${questions.length}</span>
          ${opts.label ? `<span class="pill">${tr(opts.label(q))}</span>` : ''}
        </div>
        <div class="q-bar"><div style="width:${(state.i / questions.length) * 100}%"></div></div>
        <h3 class="q-text">${tr(q.q)}</h3>
        <div class="options">
          ${order.map((k, pos) => {
            let cls = 'option';
            if (done && k === q.answer) cls += ' right';
            else if (done && k === state.picked) cls += ' wrong';
            const mark = done && k === q.answer ? '✓' : done && k === state.picked ? '✗' : 'ABCD'[pos];
            return `<button class="${cls}" data-k="${k}" ${done ? 'disabled' : ''}><span class="opt-l">${mark}</span><span>${tr(q.options[k])}</span></button>`;
          }).join('')}
        </div>
        ${done ? `
          <div class="feedback ${correct ? 'ok' : 'ko'}" role="status">
            <strong>${correct ? tr({ it: 'Giusto! 🎉', en: 'Correct! 🎉' }) : tr({ it: 'Non proprio 🤔', en: 'Not quite 🤔' })}</strong>
            <p>${tr(q.why)}</p>
          </div>
          <button class="btn primary next">${state.i + 1 < questions.length ? tr({ it: 'Avanti', en: 'Next' }) : tr({ it: 'Vedi il risultato', en: 'See the result' })} →</button>
        ` : ''}`;

      el.querySelectorAll('.option').forEach(b => b.addEventListener('click', () => {
        state.picked = Number(b.dataset.k);
        const ok = state.picked === q.answer;
        state.answers.push({ qid: q.id, concept: q.concept, correct: ok });
        if (opts.onAnswer) opts.onAnswer(q, ok);
        if (ok) { Store.addCoins(1); window.updateCoins && updateCoins(); }
        render();
        el.querySelector('.next').focus();
      }));
      const next = el.querySelector('.next');
      if (next) next.addEventListener('click', () => {
        state.i += 1; state.picked = null;
        if (state.i >= questions.length) opts.onDone(state.answers);
        else { render(); el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
      });
    }

    render();
    return { render };
  }

  window.QuizRunner = QuizRunner;
})();
