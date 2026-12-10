/*
 * Lezione 7 · L'interesse composto: la magia del tempo
 * Flusso: gancio → spiegazione → gioco "Gara tra gemelli" → regola del 72 →
 *         inflazione → ripasso (lezioni 3 e 6 + mazzo) → quiz finale (80%).
 */
(function () {
  const { tr, money, num } = I18N;
  const L = (it, en) => ({ it, en });
  const LESSON_ID = 7;
  const QUIZ_SIZE = 10;
  const el = document.getElementById('lesson');

  const CONCEPTS = {
    'compound-interest': L('interesse composto', 'compound interest'),
    'simple-interest': L('interesse semplice', 'simple interest'),
    'rule-of-72': L('regola del 72', 'rule of 72'),
    inflation: L('inflazione e potere d\'acquisto', 'inflation and purchasing power'),
    'start-early': L('iniziare presto', 'starting early'),
    'risk-return': L('rischio e rendimento', 'risk and return'),
  };

  const STEPS = [
    { key: 'hook', label: L('Il gancio', 'The hook') },
    { key: 'explain', label: L('Come funziona', 'How it works') },
    { key: 'twins', label: L('Gioco: gara tra gemelli', 'Game: the twins race') },
    { key: 'rule72', label: L('La regola del 72', 'The rule of 72') },
    { key: 'inflation', label: L('Il nemico: l\'inflazione', 'The enemy: inflation') },
    { key: 'review', label: L('Ripasso', 'Review') },
    { key: 'quiz', label: L('Quiz finale', 'Final quiz') },
  ];

  const S = {
    step: 0,
    hookPick: null,
    years: 10,
    twins: { pick: null, revealed: false, monthly: 50, rate: 7, annaYears: 10, marcoStart: 28 },
    r72: 6,
    cartPick: null,
    infl: { rate: 3, years: 10 },
    review: null,     // { questions, runner, done, results }
    quiz: null,       // { questions, runner, startedAt, result }
  };

  /* ---------------- helpers ---------------- */
  const btn = (txt, cls, attrs) => `<button class="btn ${cls || ''}" ${attrs || ''}>${tr(txt)}</button>`;
  function slider(id, label, value, min, max, step, out) {
    return `<div class="slider"><label for="${id}"><span>${tr(label)}</span><output id="${id}-out">${out}</output></label>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></div>`;
  }
  function nav(nextEnabled, nextLabel) {
    return `<div class="nav">
      ${S.step > 0 ? btn(L('← Indietro', '← Back'), '', 'data-go="back"') : ''}
      ${btn(nextLabel || L('Avanti →', 'Next →'), 'primary', `data-go="next" ${nextEnabled ? '' : 'disabled'}`)}
    </div>`;
  }
  function go(delta) {
    S.step = Math.max(0, Math.min(STEPS.length - 1, S.step + delta));
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- 1. hook ---------------- */
  function hook() {
    const day = d => 0.01 * Math.pow(2, d - 1);
    const picked = S.hookPick !== null;
    return `
      <h2>${tr(L('Scegli il tuo premio! 🎁', 'Pick your prize! 🎁'))}</h2>
      <p>${tr(L('Hai vinto un concorso. Puoi scegliere:', 'You won a contest. You can choose:'))}</p>
      <div class="choices">
        <button class="choice ${S.hookPick === 'a' ? 'selected' : ''}" data-hook="a"><span class="emoji">💶</span>
          <span><strong>${tr(L('100.000 € subito', '€100,000 right now'))}</strong></span></button>
        <button class="choice ${S.hookPick === 'b' ? 'selected' : ''}" data-hook="b"><span class="emoji">🪙</span>
          <span><strong>${tr(L('1 centesimo che raddoppia ogni giorno per 30 giorni', '1 cent that doubles every day for 30 days'))}</strong></span></button>
      </div>
      ${picked ? `
        <div class="callout fade-in">
          <p>${tr(L('Vediamo come cresce il centesimo:', 'Let\'s see how the cent grows:'))}</p>
          <ul class="cart">
            <li><span>${tr(L('Giorno', 'Day'))} 1</span><b>${money(day(1), 2)}</b></li>
            <li><span>${tr(L('Giorno', 'Day'))} 10</span><b>${money(day(10), 2)}</b></li>
            <li><span>${tr(L('Giorno', 'Day'))} 20</span><b>${money(day(20), 2)}</b></li>
            <li><span>${tr(L('Giorno', 'Day'))} 25</span><b>${money(day(25), 0)}</b></li>
            <li><span>${tr(L('Giorno', 'Day'))} 30</span><b>${money(day(30), 0)} 🤯</b></li>
          </ul>
          <p>${S.hookPick === 'b'
            ? tr(L('Ottima scelta! Al giorno 20 sembra poco, ma alla fine hai più di 5 milioni.', 'Great choice! On day 20 it looks like very little, but in the end you have over 5 million.'))
            : tr(L('Sembrava la scelta furba... ma il centesimo arriva a più di 5 milioni!', 'It looked like the smart choice... but the cent reaches over 5 million!'))}</p>
          <p><strong>${tr(L('Il segreto? Ogni giorno cresce anche quello che è già cresciuto. Si chiama interesse composto.', 'The secret? Every day, what has already grown grows too. It\'s called compound interest.'))}</strong></p>
          <p class="small muted">${tr(L('Nella realtà nessun investimento raddoppia ogni giorno. Ma lo stesso meccanismo, in anni invece che giorni, è il motore del risparmio.', 'In real life no investment doubles every day. But the same mechanism, over years instead of days, is the engine of saving.'))}</p>
        </div>` : ''}
      ${nav(picked)}`;
  }
  /* ---------------- 2. explanation ---------------- */
  function explain() {
    const y = S.years, P = 1000, r = 0.10;
    const simple = P + P * r * y;
    const comp = P * Math.pow(1 + r, y);
    const max = Math.max(simple, comp);
    const h = v => Math.max(8, (v / max) * 150);
    return `
      <h2>${tr(L('Semplice o composto? ⛄', 'Simple or compound? ⛄'))}</h2>
      <p>${tr(L('Metti 1.000 € da parte con un interesse del 10% l\'anno.', 'You put €1,000 aside with 10% interest a year.'))}</p>
      <div class="callout">
        <p><strong>${tr(L('Interesse semplice', 'Simple interest'))}:</strong> ${tr(L('ogni anno ricevi sempre 100 €, calcolati solo sui 1.000 € iniziali.', 'every year you always get €100, calculated only on the first €1,000.'))}</p>
        <p style="margin:0"><strong>${tr(L('Interesse composto', 'Compound interest'))}:</strong> ${tr(L('gli interessi si aggiungono ai tuoi soldi e l\'anno dopo producono altri interessi. Come una palla di neve che rotola e diventa sempre più grande.', 'interest is added to your money and next year it earns more interest. Like a snowball that rolls and gets bigger and bigger.'))}</p>
      </div>
      ${slider('years', L('Anni', 'Years'), y, 1, 40, 1, y)}
      <div class="bars">
        <div class="bar"><span class="val">${money(simple)}</span><div class="fill" style="height:${h(simple)}px;background:#b9aefc"><div class="base" style="height:${(P / max) * 150}px"></div></div></div>
        <div class="bar"><span class="val">${money(comp)}</span><div class="fill" style="height:${h(comp)}px;background:var(--brand)"><div class="base" style="height:${(P / max) * 150}px"></div></div></div>
      </div>
      <div class="bar-labels"><span>${tr(L('Semplice', 'Simple'))}</span><span>${tr(L('Composto', 'Compound'))} ⛄</span></div>
      <p class="small muted center">${tr(L('La parte scura è il tuo versamento iniziale: tutto il resto sono interessi.', 'The dark part is your starting deposit: everything else is interest.'))}</p>
      <p>${y >= 20
        ? tr(L(`Dopo ${y} anni il composto ti dà ${money(comp - simple)} in più. Ecco la magia del tempo!`, `After ${y} years compound gives you ${money(comp - simple)} more. That's the magic of time!`))
        : tr(L('Sposta lo slider verso 30-40 anni e guarda cosa succede.', 'Move the slider towards 30-40 years and watch what happens.'))}</p>
      <div class="note">🔁 ${tr(L('Ricordi la lezione 6 sui debiti? Lo stesso meccanismo funziona al contrario: se non paghi un debito, gli interessi crescono sugli interessi. Il composto è un amico quando risparmi e un nemico quando ti indebiti.', 'Remember lesson 6 on debt? The same mechanism works the other way: if you don\'t pay a debt, interest grows on interest. Compounding is a friend when you save and an enemy when you borrow.'))}</div>
      ${nav(true)}`;
  }
  /* ---------------- 3. game: twins race ---------------- */
  function simulate(start, stop, monthly, ratePct) {
    const r = ratePct / 100 / 12;
    let bal = 0, paid = 0;
    const pts = [{ age: 18, v: 0 }];
    for (let age = 18; age < 65; age++) {
      for (let m = 0; m < 12; m++) {
        bal *= 1 + r;
        if (age >= start && age < stop) { bal += monthly; paid += monthly; }
      }
      pts.push({ age: age + 1, v: bal });
    }
    return { pts, final: bal, paid };
  }
  function chart(a, m) {
    const W = 340, H = 220, pl = 46, pr = 10, pt = 12, pb = 26;
    const max = Math.max(a.final, m.final) * 1.08 || 1;
    const x = age => pl + ((age - 18) / 47) * (W - pl - pr);
    const y = v => H - pb - (v / max) * (H - pt - pb);
    const path = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.age).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
    const ticks = [0, 0.25, 0.5, 0.75, 1].map(f => f * max / 1.08);
    const short = v => v >= 1000 ? `${num(v / 1000, 0)}k` : num(v, 0);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tr(L('Grafico della gara', 'Race chart'))}">
      <g class="grid">${ticks.map(t => `<line x1="${pl}" x2="${W - pr}" y1="${y(t)}" y2="${y(t)}"/><text x="${pl - 6}" y="${y(t) + 4}" text-anchor="end">${short(t)} €</text>`).join('')}</g>
      ${[18, 28, 38, 48, 58, 65].map(ag => `<text x="${x(ag)}" y="${H - 8}" text-anchor="middle">${ag}</text>`).join('')}
      <path class="line anim" d="${path(a.pts)}" stroke="var(--anna)"/>
      <path class="line anim" d="${path(m.pts)}" stroke="var(--marco)"/>
    </svg>`;
  }
  function twins() {
    const T = S.twins;
    const annaStop = 18 + T.annaYears;
    const a = simulate(18, annaStop, T.monthly, T.rate);
    const m = simulate(T.marcoStart, 65, T.monthly, T.rate);
    const winner = Math.abs(a.final - m.final) / Math.max(a.final, m.final) < 0.03 ? 'tie' : (a.final > m.final ? 'anna' : 'marco');
    const pickText = { anna: L('Anna', 'Anna'), marco: L('Marco', 'Marco'), tie: L('Più o meno uguale', 'About the same') };
    return `
      <h2>${tr(L('Gara tra gemelli 👯', 'The twins race 👯'))}</h2>
      <p>${tr(L(`Anna e Marco sono gemelli. <strong style="color:var(--anna)">Anna</strong> mette da parte ${money(T.monthly)} al mese dai 18 ai ${annaStop} anni, poi si ferma e non versa più nulla. <strong style="color:var(--marco)">Marco</strong> si diverte e inizia solo a ${T.marcoStart} anni, ma poi versa ${money(T.monthly)} al mese fino a 65 anni. Entrambi investono al ${num(T.rate)}% l'anno.`,
        `Anna and Marco are twins. <strong style="color:var(--anna)">Anna</strong> saves ${money(T.monthly)} a month from 18 to ${annaStop}, then stops and never adds anything again. <strong style="color:var(--marco)">Marco</strong> has fun and only starts at ${T.marcoStart}, but then adds ${money(T.monthly)} a month until 65. Both earn ${num(T.rate)}% a year.`))}</p>
      ${!T.revealed ? `
        <h3>${tr(L('Chi avrà più soldi a 65 anni?', 'Who will have more money at 65?'))}</h3>
        <div class="choices">
          ${['anna', 'marco', 'tie'].map(k => `<button class="choice ${T.pick === k ? 'selected' : ''}" data-twin="${k}">
            <span class="emoji">${k === 'anna' ? '👩' : k === 'marco' ? '👨' : '🤝'}</span><strong>${tr(pickText[k])}</strong></button>`).join('')}
        </div>
        ${btn(L('Fai partire la gara! 🏁', 'Start the race! 🏁'), 'primary block', `data-reveal ${T.pick ? '' : 'disabled'}`)}
      ` : `
        <div class="legend"><span><i style="background:var(--anna)"></i>Anna</span><span><i style="background:var(--marco)"></i>Marco</span></div>
        ${chart(a, m)}
        <div class="twins">
          <div class="twin anna ${winner === 'anna' ? 'win' : ''}"><h4>👩 Anna ${winner === 'anna' ? '🏆' : ''}</h4>
            <div class="small muted">${tr(L('Ha versato', 'Put in'))} ${money(a.paid)}</div>
            <div class="amt">${money(a.final)}</div></div>
          <div class="twin marco ${winner === 'marco' ? 'win' : ''}"><h4>👨 Marco ${winner === 'marco' ? '🏆' : ''}</h4>
            <div class="small muted">${tr(L('Ha versato', 'Put in'))} ${money(m.paid)}</div>
            <div class="amt">${money(m.final)}</div></div>
        </div>
        <div class="callout">
          <p><strong>${T.pick === winner ? tr(L('Hai indovinato! 🎯', 'You guessed right! 🎯')) : tr(L('Sorpresa! 😮', 'Surprise! 😮'))}</strong>
          ${winner === 'anna'
            ? tr(L(`Anna ha versato ${money(a.paid)}, Marco ${money(m.paid)}: Marco ha messo ${num(m.paid / a.paid, 1)} volte i soldi di Anna. Eppure vince Anna, perché i suoi soldi hanno avuto ${65 - 18} anni per crescere.`,
                   `Anna put in ${money(a.paid)}, Marco ${money(m.paid)}: Marco put in ${num(m.paid / a.paid, 1)} times Anna's money. Yet Anna wins, because her money had ${65 - 18} years to grow.`))
            : winner === 'marco'
              ? tr(L(`Con queste impostazioni vince Marco, ma guarda quanto ha dovuto versare: ${money(m.paid)} contro ${money(a.paid)} di Anna. Prova ad alzare il tasso o a far iniziare Marco più tardi.`,
                     `With these settings Marco wins, but look how much he had to put in: ${money(m.paid)} against Anna's ${money(a.paid)}. Try raising the rate or making Marco start later.`))
              : tr(L(`Quasi pari! Ma Anna ha versato solo ${money(a.paid)} contro ${money(m.paid)} di Marco.`, `Almost a tie! But Anna put in only ${money(a.paid)} against Marco's ${money(m.paid)}.`))}</p>
          <p style="margin:0">${tr(L('Il tempo è l\'ingrediente più potente. E tu ne hai tantissimo!', 'Time is the most powerful ingredient. And you have lots of it!'))}</p>
        </div>
        <h3>${tr(L('Ora tocca a te: cambia le regole 🎛️', 'Your turn: change the rules 🎛️'))}</h3>
        ${slider('tw-monthly', L('Quanto al mese', 'Per month'), T.monthly, 10, 200, 10, money(T.monthly))}
        ${slider('tw-rate', L('Rendimento annuo', 'Yearly return'), T.rate, 1, 10, 0.5, num(T.rate) + '%')}
        ${slider('tw-anna', L('Anni in cui Anna versa (dai 18)', 'Years Anna saves (from 18)'), T.annaYears, 3, 20, 1, T.annaYears)}
        ${slider('tw-marco', L('Età in cui Marco inizia', 'Age Marco starts'), T.marcoStart, 19, 45, 1, T.marcoStart)}
        <p class="small muted">${tr(L('Il rendimento è un esempio: nella realtà non è mai garantito e cambia ogni anno. Non consideriamo tasse e costi.', 'The return is just an example: in real life it is never guaranteed and changes every year. Taxes and fees are left out.'))}</p>
      `}
      ${nav(T.revealed)}`;
  }
  /* ---------------- 4. rule of 72 ---------------- */
  function rule72() {
    const r = S.r72;
    const est = 72 / r;
    const exact = Math.log(2) / Math.log(1 + r / 100);
    const in36 = Math.pow(1 + r / 100, 36) * 1000;
    return `
      <h2>${tr(L('La regola del 72 🧮', 'The rule of 72 🧮'))}</h2>
      <p>${tr(L('Un trucco per fare i conti a mente: <strong>72 ÷ tasso = anni per raddoppiare</strong>.', 'A trick to do the maths in your head: <strong>72 ÷ rate = years to double</strong>.'))}</p>
      ${slider('r72', L('Tasso annuo', 'Yearly rate'), r, 1, 24, 1, r + '%')}
      <div class="card center" style="box-shadow:none;background:#f3f0ff">
        <div class="muted small">72 ÷ ${r} =</div>
        <div class="big-number">${num(est, 1)} ${tr(L('anni', 'years'))}</div>
        <div class="small muted">${tr(L('Calcolo preciso', 'Exact maths'))}: ${num(exact, 1)} ${tr(L('anni', 'years'))}</div>
      </div>
      <p>${tr(L(`Al ${r}%, in 36 anni 1.000 € diventano circa <strong>${money(in36)}</strong>.`, `At ${r}%, in 36 years €1,000 becomes about <strong>${money(in36)}</strong>.`))}</p>
      ${r >= 15
        ? `<div class="note">⚠️ ${tr(L(`Un ${r}% è tipico dei debiti cari, come alcune carte di credito o prestiti veloci (lezione 6). Al ${r}% un debito non pagato raddoppia in circa ${num(est, 0)} anni!`, `${r}% is typical of expensive debt, like some credit cards or quick loans (lesson 6). At ${r}% an unpaid debt doubles in about ${num(est, 0)} years!`))}</div>`
        : `<div class="note">💡 ${tr(L('Prova a portare il tasso al 18-24%: sono tassi tipici dei debiti cari. Cosa succede?', 'Try moving the rate to 18-24%: those are typical rates of expensive debt. What happens?'))}</div>`}
      ${nav(true)}`;
  }
  /* ---------------- 5. inflation ---------------- */
  const CART = [
    { icon: '🍕', name: L('Pizza margherita', 'Margherita pizza'), price: 8 },
    { icon: '🎬', name: L('Biglietto del cinema', 'Cinema ticket'), price: 9 },
    { icon: '🧥', name: L('Felpa', 'Hoodie'), price: 35 },
    { icon: '🚌', name: L('Abbonamento bus mensile', 'Monthly bus pass'), price: 25 },
    { icon: '🍦', name: L('Gelato', 'Ice cream'), price: 3 },
  ];
  function inflation() {
    const total = CART.reduce((s, c) => s + c.price, 0); // 80
    const future = total * Math.pow(1.03, 10);
    const opts = [{ k: 'a', v: 82 }, { k: 'b', v: future }, { k: 'c', v: 160 }];
    const I = S.infl;
    const factor = Math.pow(1 + I.rate / 100, I.years);
    return `
      <h2>${tr(L('Il carrello che si restringe 🛒', 'The shrinking shopping cart 🛒'))}</h2>
      <p>${tr(L('L\'<strong>inflazione</strong> è l\'aumento dei prezzi nel tempo. Con gli stessi soldi, compri meno cose: il tuo <strong>potere d\'acquisto</strong> scende.', '<strong>Inflation</strong> is prices going up over time. With the same money you can buy fewer things: your <strong>purchasing power</strong> goes down.'))}</p>
      <p><strong>${tr(L('Il carrello di oggi (prezzi di esempio):', 'Today\'s cart (example prices):'))}</strong></p>
      <ul class="cart">${CART.map(c => `<li><span>${c.icon} ${tr(c.name)}</span><b>${money(c.price, 0)}</b></li>`).join('')}
        <li><span><strong>${tr(L('Totale', 'Total'))}</strong></span><b>${money(total, 0)}</b></li></ul>
      <h3>${tr(L('Se i prezzi salgono del 3% l\'anno, quanto costerà lo stesso carrello tra 10 anni?', 'If prices rise 3% a year, how much will the same cart cost in 10 years?'))}</h3>
      <div class="choices">${opts.map(o => `<button class="choice ${S.cartPick === o.k ? 'selected' : ''}" data-cart="${o.k}"><strong>${money(o.v, 0)}</strong></button>`).join('')}</div>
      ${S.cartPick ? `
        <div class="callout fade-in">
          <p><strong>${S.cartPick === 'b' ? tr(L('Esatto! 🎯', 'Exactly! 🎯')) : tr(L('Quasi!', 'Close!'))}</strong>
          ${tr(L(`Circa ${money(future, 0)}. Non 3% × 10 = 30%, ma un po' di più: anche i prezzi crescono "a interesse composto".`, `About ${money(future, 0)}. Not 3% × 10 = 30%, but a bit more: prices also grow "with compound interest".`))}</p>
          <p style="margin:0">${tr(L('Se tieni 80 € fermi nel cassetto, tra 10 anni non bastano più per lo stesso carrello.', 'If you keep €80 in a drawer, in 10 years it won\'t be enough for the same cart.'))}</p>
        </div>
        <h3>${tr(L('100 € sotto il materasso 🛏️', '€100 under the mattress 🛏️'))}</h3>
        ${slider('inf-rate', L('Inflazione annua', 'Yearly inflation'), I.rate, 0, 10, 0.5, num(I.rate) + '%')}
        ${slider('inf-years', L('Anni', 'Years'), I.years, 1, 30, 1, I.years)}
        <div class="card center" style="box-shadow:none;background:#f3f0ff">
          <div class="small muted">${tr(L(`Dopo ${I.years} anni i tuoi 100 € comprano quanto oggi comprano`, `After ${I.years} years your €100 buys what today costs`))}</div>
          <div class="big-number">${money(100 / factor, 0)}</div>
        </div>
        <p>${tr(L('Per questo i risparmi a lungo termine dovrebbero crescere almeno quanto l\'inflazione. Ne parliamo nella lezione 8.', 'That\'s why long-term savings should grow at least as fast as inflation. More on this in lesson 8.'))}</p>
        <p class="small muted">${tr(L('In Europa la BCE punta a un\'inflazione intorno al 2% l\'anno. Negli ultimi anni a volte è stata molto più alta.', 'In Europe the ECB aims for inflation of around 2% a year. In recent years it has sometimes been much higher.'))}</p>
      ` : ''}
      ${nav(!!S.cartPick)}`;
  }
  /* ---------------- 6. review (spaced repetition) ---------------- */
  function buildReview() {
    // 1) domande sbagliate in passato, di altre lezioni; 2) riempi con lezioni 3 e 6
    const due = Store.deckItems(i => i.lessonId !== LESSON_ID).map(i => Questions.get(i.qid)).filter(Boolean);
    const seeds = Questions.shuffle(Questions.forLesson(3)).slice(0, 2).concat(Questions.shuffle(Questions.forLesson(6)).slice(0, 2));
    const picked = due.slice(0, 3);
    for (const q of Questions.shuffle(seeds)) { if (picked.length >= 3) break; if (!picked.includes(q)) picked.push(q); }
    return picked;
  }
  function review() {
    if (!S.review) S.review = { questions: buildReview(), done: false, results: [] };
    const R = S.review;
    return `
      <h2>${tr(L('Ripasso veloce 🔁', 'Quick review 🔁'))}</h2>
      <p>${tr(L('3 domande dalle lezioni precedenti. Quelle che sbagli tornano nei prossimi ripassi finché non le azzecchi 2 volte di fila.', '3 questions from earlier lessons. The ones you miss come back in later reviews until you get them right twice in a row.'))}</p>
      <div id="runner"></div>
      ${R.done ? `<div class="callout fade-in">${tr(L(`Ripasso fatto: ${R.results.filter(Boolean).length} su ${R.results.length}. Ora il quiz finale!`, `Review done: ${R.results.filter(Boolean).length} of ${R.results.length}. Now the final quiz!`))}</div>` : ''}
      ${nav(R.done, L('Al quiz finale →', 'To the final quiz →'))}`;
  }
  function reviewSetup() {
    const R = S.review;
    const box = document.getElementById('runner');
    if (R.done) { if (box) box.remove(); return; }
    if (R.runner) { if (box !== R.box) box.replaceWith(R.box); return; }
    R.box = box;
    R.runner = QuizRunner(box, R.questions, {
      label: q => L(`Lezione ${q.lesson}`, `Lesson ${q.lesson}`),
      onAnswer(q, ok) {
        R.results.push(ok);
        if (Store.deckItems(i => i.qid === q.id).length) Store.reviewAnswer(q.id, ok);
        else if (!ok) Store.addToDeck(q, q.lesson);
      },
      onDone() { R.done = true; render(); },
    });
  }

  /* ---------------- 7. final quiz ---------------- */
  function buildQuiz() {
    const bank = Questions.forLesson(LESSON_ID);
    const missed = Store.deckItems(i => i.lessonId === LESSON_ID).map(i => Questions.get(i.qid)).filter(Boolean);
    const rest = Questions.shuffle(bank.filter(q => !missed.includes(q)));
    return Questions.shuffle(missed.slice(0, 4).concat(rest).slice(0, QUIZ_SIZE));
  }
  function quiz() {
    if (!S.quiz) S.quiz = { questions: buildQuiz(), startedAt: Date.now(), result: null };
    const Q = S.quiz;
    if (!Q.result) {
      return `
        <h2>${tr(L('Quiz finale 🏁', 'Final quiz 🏁'))}</h2>
        <p>${tr(L(`${QUIZ_SIZE} domande. Ti serve almeno l'80% (8 su 10) per superare la lezione e sbloccare la lezione 8.`, `${QUIZ_SIZE} questions. You need at least 80% (8 out of 10) to pass the lesson and unlock lesson 8.`))}</p>
        <div id="runner"></div>`;
    }
    const r = Q.result;
    const color = r.passed ? 'var(--ok)' : 'var(--ko)';
    const wrong = r.wrongConcepts.map(c => tr(CONCEPTS[c] || c));
    return `
      <div class="center fade-in">
        <div class="result-circle" style="background:${color}">${r.percent}%</div>
        <h2>${r.passed ? tr(L('Lezione superata! 🎉', 'Lesson passed! 🎉')) : tr(L('Quasi! Riprova 💪', 'Almost! Try again 💪'))}</h2>
        <p>${tr(L(`Hai risposto giusto a ${r.score} domande su ${r.total}.`, `You got ${r.score} out of ${r.total} right.`))}</p>
        ${r.passed ? `
          <p><span class="badge">❄️ ${tr(L('Badge: Mago della palla di neve', 'Badge: Snowball wizard'))}</span></p>
          <p>🪙 +${r.coinsEarned} ${tr(L('monete', 'coins'))}</p>
          <p>🔓 ${tr(L('Lezione 8 sbloccata: "Investire: azioni, obbligazioni, fondi".', 'Lesson 8 unlocked: "Investing: stocks, bonds and funds".'))}</p>
        ` : `
          <p>${tr(L('Ti serve almeno l\'80%. Le nuove domande saranno diverse e mescolate.', 'You need at least 80%. The new questions will be different and shuffled.'))}</p>
          <p>🪙 +${r.coinsEarned} ${tr(L('monete per l\'impegno', 'coins for the effort'))}</p>
        `}
        ${wrong.length ? `<div class="callout" style="text-align:left"><strong>${tr(L('Da ripassare:', 'To review:'))}</strong> ${wrong.join(', ')}.
          <span class="small muted">${tr(L('Queste domande sono nel tuo mazzo di ripasso e torneranno nelle prossime lezioni.', 'These questions are in your review deck and will come back in the next lessons.'))}</span></div>` : ''}
      </div>
      <div class="row" style="margin-top:12px">
        ${r.passed ? '' : btn(L('Rivedi la lezione', 'Review the lesson'), '', 'data-restart')}
        ${btn(r.passed ? L('Riprova per un punteggio migliore', 'Retry for a better score') : L('Riprova il quiz', 'Retry the quiz'), r.passed ? '' : 'primary', 'data-retry')}
      </div>
      <a class="btn ${r.passed ? 'primary' : ''} block" style="margin-top:10px" href="index.html">${tr(L('Torna alla mappa del corso', 'Back to the course map'))}</a>`;
  }
  function quizSetup() {
    const Q = S.quiz;
    const box = document.getElementById('runner');
    if (box) {
      if (Q.runner) { if (box !== Q.box) box.replaceWith(Q.box); }
      else {
        Q.box = box;
        Q.runner = QuizRunner(box, Q.questions, {
          onAnswer(q, ok) {
            if (ok) { if (Store.deckItems(i => i.qid === q.id).length) Store.reviewAnswer(q.id, true); }
            else Store.addToDeck(q, LESSON_ID);
          },
          onDone(answers) {
            const res = Store.recordQuizResult({
              lessonId: LESSON_ID, answers, lang: I18N.lang,
              durationSec: Math.round((Date.now() - Q.startedAt) / 1000),
            });
            res.coinsEarned = res.score * 5 + (res.firstPass ? 50 : 0);
            Store.addCoins(res.coinsEarned);
            updateCoins();
            Q.result = res;
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          },
        });
      }
    }
  }

  /* ---------------- render ---------------- */
  const VIEWS = { hook, explain, twins, rule72, inflation, review, quiz };
  const SETUP = { review: reviewSetup, quiz: quizSetup };

  // Click e slider gestiti una sola volta sul contenitore (event delegation).
  const CLICKS = {
    go: b => go(b.dataset.go === 'next' ? 1 : -1),
    hook: b => { S.hookPick = b.dataset.hook; render(true); },
    twin: b => { S.twins.pick = b.dataset.twin; render(true); },
    reveal: () => { S.twins.revealed = true; S._animate = true; render(true); },
    cart: b => { S.cartPick = b.dataset.cart; render(true); },
    retry: () => { S.quiz = null; render(); window.scrollTo({ top: 0 }); },
    restart: () => { S.quiz = null; S.review = null; S.step = 1; render(); window.scrollTo({ top: 0 }); },
  };
  const INPUTS = {
    years: v => { S.years = v; },
    'tw-monthly': v => { S.twins.monthly = v; },
    'tw-rate': v => { S.twins.rate = v; },
    'tw-anna': v => { S.twins.annaYears = v; },
    'tw-marco': v => { S.twins.marcoStart = v; },
    r72: v => { S.r72 = v; },
    'inf-rate': v => { S.infl.rate = v; },
    'inf-years': v => { S.infl.years = v; },
  };
  el.addEventListener('click', e => {
    const b = e.target.closest('button, a');
    if (!b || b.disabled || !el.contains(b)) return;
    const key = Object.keys(CLICKS).find(k => k in b.dataset);
    if (key) CLICKS[key](b);
  });
  el.addEventListener('input', e => {
    const fn = INPUTS[e.target.id];
    if (fn) { fn(Number(e.target.value)); render(true); }
  });

  /* Aggiorna il DOM esistente invece di ricrearlo: così gli slider restano
     "in mano" mentre li trascini (anche su telefono). Il box del quiz non si tocca. */
  function morph(from, to) {
    if (from.nodeType !== to.nodeType || from.nodeName !== to.nodeName) { from.replaceWith(to); return; }
    if (from.nodeType === 3) { if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue; return; }
    if (from.nodeType !== 1) return;
    for (const a of [...from.attributes]) if (!to.hasAttribute(a.name)) from.removeAttribute(a.name);
    for (const a of [...to.attributes]) if (from.getAttribute(a.name) !== a.value) from.setAttribute(a.name, a.value);
    if (from.nodeName === 'BUTTON') from.disabled = to.disabled;
    if (from.id === 'runner') return;
    const f = [...from.childNodes], t = [...to.childNodes];
    t.forEach((n, i) => { if (f[i]) morph(f[i], n); else from.appendChild(n); });
    f.slice(t.length).forEach(n => n.remove());
  }

  function html() {
    const step = STEPS[S.step];
    return `
      <div class="steps">${STEPS.map((_, i) => `<span class="${i < S.step ? 'done' : i === S.step ? 'now' : ''}"></span>`).join('')}</div>
      <section class="card">
        <div class="step-label">${S.step + 1}/${STEPS.length} · ${tr(step.label)}</div>
        ${VIEWS[step.key]()}
      </section>`;
  }

  // soft = aggiorna sul posto (slider, scelte, cambio lingua); altrimenti nuova schermata
  function render(soft) {
    const key = STEPS[S.step].key;
    if (soft && el.firstElementChild) {
      const tmp = document.createElement('div');
      tmp.innerHTML = html();
      const f = [...el.childNodes], t = [...tmp.childNodes];
      t.forEach((n, i) => { if (f[i]) morph(f[i], n); else el.appendChild(n); });
      f.slice(t.length).forEach(n => n.remove());
    } else {
      el.innerHTML = html();
      el.querySelector('section').classList.add('fade-in');
    }
    if (SETUP[key]) SETUP[key]();
    if (S._animate) {
      S._animate = false;
      el.querySelectorAll('.line.anim').forEach(p => {
        const len = p.getTotalLength();
        p.style.strokeDasharray = len; p.style.strokeDashoffset = len;
        p.getBoundingClientRect();
        p.style.transition = 'stroke-dashoffset 2.2s ease-in-out';
        p.style.strokeDashoffset = 0;
      });
    }
  }

  I18N.onChange(() => {
    render(true);
    const R = S.review, Q = S.quiz;
    if (R && R.runner && !R.done) R.runner.render();
    if (Q && Q.runner && !Q.result) Q.runner.render();
  });
  render();
})();
