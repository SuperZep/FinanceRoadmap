/*
 * Lezione 13 · Il tuo piano da Investitore Junior (lezione finale)
 * Benvenuto → gioco "La vita in 10 anni" con pagella → il mio piano (PDF)
 * → esame finale: 20 domande da tutte le lezioni, 80% → diploma (PDF).
 */
(function () {
  const { tr, money, num } = I18N;
  const { btn, slider, nav, L } = LessonKit;

  const AREAS = {
    budget: L('💰 Budget', '💰 Budget'),
    saving: L('🐷 Risparmio', '🐷 Saving'),
    debt: L('⚖️ Debiti', '⚖️ Debt'),
    invest: L('📈 Investimenti', '📈 Investing'),
    protect: L('🛡️ Protezione e truffe', '🛡️ Protection and scams'),
  };

  /* ---------- La vita in 10 anni ---------- */
  // fx: modifica i soldi (M = { cash, ef, inv, debt }); pts: 0 male, 1 così così, 2 bene
  const LIFE = [
    { age: 16, icon: '🍦', t: L('Lavoretto estivo in gelateria: guadagni 800 €. Che ne fai?', 'Summer job at an ice-cream shop: you earn €800. What do you do?'), area: 'budget', opts: [
      { t: L('Spendo tutto in vestiti e uscite', 'Spend it all on clothes and going out'), pts: 0, fx: M => M,
        why: L('Divertimento sì, ma a fine estate non resta nulla. Un budget dà un lavoro a ogni euro.', 'Fun, yes, but nothing is left by September. A budget gives every euro a job.') },
      { t: L('Metà la spendo, metà la risparmio', 'Spend half, save half'), pts: 2, fx: M => { M.cash += 400; },
        why: L('Equilibrio perfetto: ti godi l\'estate e inizi a costruire qualcosa.', 'Perfect balance: you enjoy the summer and start building something.') },
      { t: L('Risparmio tutto, zero divertimento', 'Save it all, zero fun'), pts: 1, fx: M => { M.cash += 800; },
        why: L('Bravo a risparmiare, ma un budget che vieta tutto dura poco. Lascia spazio anche ai desideri.', 'Good saving, but a budget that bans everything doesn\'t last. Leave room for wants too.') },
    ] },
    { age: 17, icon: '📱', t: L('Il telefono nuovo da 1.000 € si può prendere "a sole 39 € al mese" per 36 mesi (TAEG 24%).', 'The new €1,000 phone is available "for just €39 a month" for 36 months (APR 24%).'), area: 'debt', opts: [
      { t: L('Lo prendo a rate', 'Take it on instalments'), pts: 0, fx: M => { M.debt += 1400; },
        why: L('39 × 36 = 1.404 €: paghi 400 € in più, per un desiderio. Debito "cattivo".', '39 × 36 = €1,404: you pay €400 extra, for a want. "Bad" debt.') },
      { t: L('Prendo un ricondizionato da 350 € pagando subito', 'Buy a refurbished one for €350, paid up front'), pts: 2, fx: M => { M.cash -= 350; },
        why: L('Stesso uso, un terzo del prezzo e zero interessi.', 'Same use, a third of the price and zero interest.') },
      { t: L('Tengo il mio ancora un anno', 'Keep mine another year'), pts: 2, fx: M => M,
        why: L('Il telefono che hai già è il più economico. Ottimo!', 'The phone you already have is the cheapest one. Great!') },
    ] },
    { age: 18, icon: '🤖', t: L('Ti scrive uno sconosciuto: "Il nostro robot di trading raddoppia i soldi in 30 giorni. Porta un amico e hai un bonus!"', 'A stranger messages you: "Our trading robot doubles your money in 30 days. Bring a friend and get a bonus!"'), area: 'protect', opts: [
      { t: L('Provo con 300 €', 'Try it with €300'), pts: 0, fx: M => { M.cash -= 300; },
        why: L('Guadagno garantito + "porta un amico" = truffa. I 300 € spariscono.', 'Guaranteed gains + "bring a friend" = scam. The €300 vanish.') },
      { t: L('Blocco e segnalo', 'Block and report'), pts: 2, fx: M => M,
        why: L('Perfetto: contatto non richiesto, fretta e promesse impossibili sono i segnali classici.', 'Perfect: unsolicited contact, urgency and impossible promises are the classic signs.') },
    ] },
    { age: 19, icon: '💼', t: L('Primo lavoro: 1.300 € netti al mese. Le tue spese sono 1.000 €. Cosa fai prima di tutto?', 'First job: €1,300 net a month. Your expenses are €1,000. What do you do first?'), area: 'saving', opts: [
      { t: L('Costruisco un fondo emergenze di 3 mesi', 'Build a 3-month emergency fund'), pts: 2, fx: M => { M.ef += 3000; M.cash += 1200; },
        why: L('Prima la rete di sicurezza: 3.000 € pronti per gli imprevisti. Poi continui a risparmiare i 300 € che avanzano ogni mese.', 'Safety net first: €3,000 ready for surprises. Then you keep saving the €300 left over each month.') },
      { t: L('Metto 3.000 € in un\'azione di cui parlano tutti su TikTok', 'Put €3,000 in a share everyone is talking about on TikTok'), pts: 0, fx: M => { M.inv += 1500; M.cash += 1200; },
        why: L('Tutto in un\'azione sola, comprata per FOMO: dopo un anno vale la metà.', 'Everything in one share, bought out of FOMO: a year later it\'s worth half.') },
      { t: L('Spendo tutto, tanto sono giovane', 'Spend it all, I\'m young anyway'), pts: 0, fx: M => M,
        why: L('Il tempo è il tuo superpotere solo se lo usi. Ogni mese che non risparmi è perso.', 'Time is your superpower only if you use it. Every month you don\'t save is lost.') },
    ] },
    { age: 20, icon: '🛵', event: true, t: L('Imprevisto! Lo scooter si rompe: la riparazione costa 600 €.', 'Surprise! Your scooter breaks down: the repair costs €600.'), area: 'debt',
      auto: M => M.ef >= 600
        ? { pts: 2, fx: () => { M.ef -= 600; }, why: L('Paghi con il fondo emergenze. Nessun debito, nessuno stress: è proprio a questo che serve.', 'You pay from your emergency fund. No debt, no stress: that\'s exactly what it\'s for.') }
        : M.cash >= 600
          ? { pts: 1, fx: () => { M.cash -= 600; }, why: L('Paghi con i risparmi che avevi sul conto. Senza un fondo emergenze vero, però, ti resta poco.', 'You pay with the savings in your account. Without a real emergency fund, though, little is left.') }
          : { pts: 0, fx: () => { M.debt += 750; }, why: L('Non hai un fondo emergenze: chiedi un finanziamento e alla fine paghi 750 €.', 'You have no emergency fund: you take out a loan and end up paying €750.') } },
    { age: 21, icon: '📈', t: L('Puoi investire 100 € al mese per i prossimi 5 anni. Dove?', 'You can invest €100 a month for the next 5 years. Where?'), area: 'invest', opts: [
      { t: L('PAC su un ETF azionario mondiale a basso costo', 'Monthly plan in a low-cost world equity ETF'), pts: 2, fx: M => { M.inv += 7000; },
        why: L('Diversificato, costi bassi e interesse composto: la ricetta classica.', 'Diversified, low cost and compound interest: the classic recipe.') },
      { t: L('Il fondo della banca con costi del 2,5% l\'anno', 'The bank\'s fund with 2.5% yearly costs'), pts: 1, fx: M => { M.inv += 6300; },
        why: L('Investi, ed è già qualcosa, ma i costi alti si mangiano una bella fetta.', 'You invest, which is something, but high costs eat a big slice.') },
      { t: L('Lascio tutto sul conto corrente', 'Leave it all in the current account'), pts: 0, fx: M => { M.cash += 6000; },
        why: L('6.000 € fermi: niente rischi, ma l\'inflazione ne mangia il valore anno dopo anno.', '€6,000 sitting still: no risk, but inflation eats their value year after year.') },
    ] },
    { age: 23, icon: '🎢', t: L('Crisi! Le borse perdono il 30% in pochi mesi. Tutti ne parlano.', 'Crisis! Markets drop 30% in a few months. Everyone is talking about it.'), area: 'invest', opts: [
      { t: L('Vendo tutto prima che vada peggio', 'Sell everything before it gets worse'), pts: 0, fx: M => { M.inv *= 0.7; },
        why: L('Hai trasformato una perdita "sulla carta" in una perdita vera, e ti perdi la ripresa.', 'You turned a "paper" loss into a real one, and you miss the recovery.') },
      { t: L('Non tocco nulla e continuo il piano', 'Touch nothing and keep the plan going'), pts: 2, fx: M => { M.inv *= 1.15; },
        why: L('Hai comprato anche a prezzi scontati. Due anni dopo sei sopra a prima.', 'You also bought at discount prices. Two years later you\'re above where you were.') },
    ] },
    { age: 25, icon: '🏠', t: L('Vai a vivere da solo. L\'assicurazione casa con responsabilità civile costa 120 € l\'anno.', 'You move out. Home insurance with liability cover costs €120 a year.'), area: 'protect', opts: [
      { t: L('La faccio', 'Take it'), pts: 2, fx: M => { M.cash -= 120; },
        why: L('Un tubo si rompe e allaga il vicino: 8.000 € di danni, pagati dall\'assicurazione.', 'A pipe bursts and floods the neighbour: €8,000 of damage, paid by the insurer.') },
      { t: L('Risparmio quei 120 €', 'Save the €120'), pts: 0, fx: M => { const loss = 8000; const fromEf = Math.min(M.ef, loss); M.ef -= fromEf; const fromCash = Math.min(Math.max(0, M.cash), loss - fromEf); M.cash -= fromCash; M.debt += loss - fromEf - fromCash; },
        why: L('Un tubo si rompe e allaga il vicino: 8.000 € di danni, tutti a carico tuo.', 'A pipe bursts and floods the neighbour: €8,000 of damage, all on you.') },
    ] },
  ];

  const S = {
    life: { i: 0, pick: null, M: { cash: 0, ef: 0, inv: 0, debt: 0 }, pts: {}, max: {}, done: false },
    plan: { goal: '', amount: 1000, income: 300, save: 60, rules: {} },
  };
  const net = M => M.cash + M.ef + M.inv - M.debt;
  const vote = a => S.life.max[a] ? Math.round(4 + 6 * (S.life.pts[a] || 0) / S.life.max[a]) : null;
  const report = () => Object.keys(AREAS).filter(a => S.life.max[a]).map(a => [tr(AREAS[a]), vote(a)]);

  function welcome() {
    const passed = COURSE.filter(c => c.id < 13 && Store.isPassed(c.id)).length;
    return `
      <h2>${tr(L('Ultima tappa! 🎓', 'Final stop! 🎓'))}</h2>
      <p>${tr(L('Hai fatto tanta strada: budget, risparmio, debiti, interesse composto, investimenti, rischio, tassi, cripto e assicurazioni. Oggi metti tutto insieme in tre mosse:', 'You\'ve come a long way: budgeting, saving, debt, compound interest, investing, risk, rates, crypto and insurance. Today you put it all together in three moves:'))}</p>
      <ul class="how-points">
        <li>🧭 <b>${tr(L('La vita in 10 anni', 'Life in 10 years'))}</b> · ${tr(L('dai 16 ai 26 anni, una scelta alla volta', 'from 16 to 26, one choice at a time'))}</div>
        <li>📝 <b>${tr(L('Il tuo piano', 'Your plan'))}</b> · ${tr(L('obiettivo, budget e regole, da scaricare', 'goal, budget and rules, to download'))}</li>
        <li>🏁 <b>${tr(L('L\'esame finale', 'The final exam'))}</b> · ${tr(L('20 domande da tutto il corso, serve l\'80%', '20 questions from the whole course, 80% needed'))}</li>
      </ul>
      <div class="final-stats">
        <div><b>${passed}/12</b><span>${tr(L('lezioni superate', 'lessons passed'))}</span></div>
        <div><b>🪙 ${num(Store.coins, 0)}</b><span>${tr(L('monete', 'coins'))}</span></div>
        <div><b>🔁 ${Store.deckItems().length}</b><span>${tr(L('nel ripasso', 'to review'))}</span></div>
      </div>
      ${nav(true)}`;
  }

  function lifeView() {
    const Lf = S.life, M = Lf.M;
    const statBar = `<div class="life-stats">
      <span>🏦 ${money(M.cash)}</span><span>🛟 ${money(M.ef)}</span><span>📈 ${money(M.inv)}</span><span class="${M.debt ? 'neg' : ''}">💳 ${M.debt ? '−' : ''}${money(M.debt)}</span></div>`;
    if (Lf.done) {
      const n = net(M);
      return `
        <h2>${tr(L('La tua pagella a 26 anni 📋', 'Your report card at 26 📋'))}</h2>
        ${statBar}
        <div class="big-number center ${n < 0 ? 'neg' : ''}">${money(n)}</div>
        <p class="center small muted">${tr(L('patrimonio netto: conto + fondo emergenze + investimenti − debiti', 'net worth: account + emergency fund + investments − debts'))}</p>
        <div class="report">${report().map(([a, v]) => `<div class="report-row"><span>${a}</span><b class="vote v${v >= 8 ? 'hi' : v >= 6 ? 'mid' : 'lo'}">${v}</b></div>`).join('')}</div>
        <div class="callout">${report().every(([, v]) => v >= 8) ? '🌟 ' + tr(L('Pagella da Investitore Junior! Hai usato tutto quello che hai imparato.', 'A Junior Investor report card! You used everything you learned.'))
          : tr(L('Dove il voto è basso, prova a rigiocare con altre scelte e guarda come cambia il risultato. Nella vita vera si può sempre ripartire.', 'Where the mark is low, try replaying with other choices and see how the result changes. In real life you can always start again.'))}</div>
        <div class="row">${btn(L('🔁 Rigioca', '🔁 Play again'), '', 'data-lifereset')}</div>
        <p class="small muted">${tr(L('Numeri semplificati, a scopo didattico.', 'Simplified figures, for teaching.'))}</p>
        ${nav(true)}`;
    }
    const d = LIFE[Lf.i];
    const opts = d.event ? [{ t: L('Vediamo cosa succede…', 'Let\'s see what happens…') }] : d.opts;
    const picked = Lf.pick;
    return `
      <h2>${tr(L('La vita in 10 anni 🧭', 'Life in 10 years 🧭'))}</h2>
      <div class="life-track">${LIFE.map((x, i) => `<span class="${i < Lf.i ? 'done' : i === Lf.i ? 'now' : ''}">${x.age}</span>`).join('')}<span>26</span></div>
      ${statBar}
      <div class="life-card" data-key="life${Lf.i}">
        <div class="life-age">${d.icon} ${d.age} ${tr(L('anni', 'years old'))}</div>
        <p><b>${tr(d.t)}</b></p>
        ${picked == null ? `<div class="life-opts">${opts.map((o, i) => `<button class="choice" data-life="${i}"><strong>${tr(o.t)}</strong></button>`).join('')}</div>`
          : `<div class="callout fade-in ${picked.pts === 2 ? 'good' : picked.pts === 0 ? 'bad' : ''}">${picked.pts === 2 ? '✅' : picked.pts === 1 ? '🤔' : '❌'} ${tr(picked.why)}</div>
            <div class="row">${btn(Lf.i < LIFE.length - 1 ? L('Avanti nel tempo ⏩', 'Forward in time ⏩') : L('Vedi la pagella 📋', 'See your report card 📋'), 'primary', 'data-lifenext')}</div>`}
      </div>
      ${nav(false, L('Finisci il gioco', 'Finish the game'))}`;
  }

  const RULES = [
    L('Prima il fondo emergenze, poi gli investimenti', 'Emergency fund first, then investing'),
    L('Niente debiti per i desideri', 'No debt for wants'),
    L('Investo a lungo termine, diversificato e con costi bassi', 'I invest long term, diversified and low-cost'),
    L('Non vendo nel panico e non compro per FOMO', 'I don\'t panic-sell or buy out of FOMO'),
    L('Guadagni garantiti e fretta? È una truffa', 'Guaranteed gains and urgency? It\'s a scam'),
    L('Assicuro i rischi grandi che non potrei pagare', 'I insure big risks I couldn\'t pay for'),
  ];
  const months = () => S.plan.save > 0 ? Math.ceil(S.plan.amount / S.plan.save) : 0;
  function planData() {
    const P = S.plan;
    return { name: Store.profile.name || '', goal: P.goal.trim(), amount: P.amount, income: P.income, save: P.save, months: months(),
      rules: RULES.filter((r, i) => P.rules[i]).map(tr), report: S.life.done ? report() : [] };
  }
  function planView() {
    const P = S.plan, m = months();
    const ready = P.goal.trim().length > 1 && P.save > 0;
    const pct = P.income ? Math.round(P.save / P.income * 100) : 0;
    return `
      <h2>${tr(L('Il mio piano 📝', 'My plan 📝'))}</h2>
      <div class="field"><label for="plan-goal">${tr(L('Il mio obiettivo', 'My goal'))}</label>
        <input id="plan-goal" type="text" maxlength="60" value="${P.goal.replace(/"/g, '&quot;')}" placeholder="${tr(L('es. bici nuova, viaggio, patente…', 'e.g. new bike, a trip, driving licence…'))}"></div>
      ${slider('plan-amount', L('Quanto costa', 'How much it costs'), P.amount, 100, 5000, 50, money(P.amount))}
      ${slider('plan-income', L('Le mie entrate al mese (paghetta, lavoretti)', 'My monthly income (allowance, jobs)'), P.income, 0, 1500, 10, money(P.income))}
      ${slider('plan-save', L('Metto da parte ogni mese', 'I set aside each month'), P.save, 0, Math.max(10, P.income), 5, money(P.save))}
      <div class="callout">${P.save > 0 ? tr(L(`Ci arrivi in <b>${m} mesi</b>${m > 12 ? ` (circa ${num(m / 12, 1)} anni)` : ''}. Stai risparmiando il ${pct}% delle entrate${pct >= 20 ? ': ottimo, sei sopra il 20%! 🎯' : ': la regola 50/30/20 suggerisce almeno il 20%.'}`,
        `You get there in <b>${m} months</b>${m > 12 ? ` (about ${num(m / 12, 1)} years)` : ''}. You're saving ${pct}% of your income${pct >= 20 ? ': great, you\'re above 20%! 🎯' : ': the 50/30/20 rule suggests at least 20%.'}`))
        : tr(L('Scegli quanto mettere da parte ogni mese.', 'Choose how much to set aside each month.'))}</div>
      <h3>${tr(L('Le mie regole (scegli quelle che vuoi seguire)', 'My rules (pick the ones you want to follow)'))}</h3>
      <div class="rules">${RULES.map((r, i) => `<button class="rule ${P.rules[i] ? 'on' : ''}" data-rule="${i}">${P.rules[i] ? '✅' : '⬜'} ${tr(r)}</button>`).join('')}</div>
      ${btn(L('⬇️ Scarica il mio piano (PDF)', '⬇️ Download my plan (PDF)'), 'block', `data-planpdf ${ready ? '' : 'disabled'}`)}
      ${nav(ready, ready ? null : L('Scrivi il tuo obiettivo', 'Write your goal'))}`;
  }

  /* ---------- esame finale ---------- */
  const CONCEPTS = {};
  Questions.all.forEach(q => {
    const c = COURSE.find(x => x.id === q.lesson);
    if (c && !CONCEPTS[q.concept]) CONCEPTS[q.concept] = L(`${c.title.it} (lez. ${c.id})`, `${c.title.en} (lesson ${c.id})`);
  });
  function buildExam() {
    const pool = Questions.all.filter(q => q.lesson >= 1 && q.lesson <= 12);
    const missed = Questions.shuffle(Store.deckItems().map(i => Questions.get(i.qid)).filter(q => q && q.lesson <= 12)).slice(0, 8);
    const picked = missed.slice();
    // almeno una domanda per lezione
    for (let n = 1; n <= 12; n++) {
      if (picked.some(q => q.lesson === n)) continue;
      const q = Questions.shuffle(pool.filter(x => x.lesson === n))[0];
      if (q) picked.push(q);
    }
    for (const q of Questions.shuffle(pool)) { if (picked.length >= 20) break; if (!picked.includes(q)) picked.push(q); }
    return Questions.shuffle(picked.slice(0, 20));
  }
  const passExtra = r => `
    <div class="diploma-card">
      <div class="emoji">📜</div>
      <h3>${tr(L('Il tuo diploma è pronto!', 'Your diploma is ready!'))}</h3>
      <a class="btn primary block" href="diploma.html">${tr(L('🎓 Apri e scarica il diploma', '🎓 Open and download your diploma'))}</a>
    </div>`;

  LessonKit.start({
    id: 13,
    state: S,
    concepts: CONCEPTS,
    buildQuiz: buildExam,
    quizTitle: L('Esame finale', 'Final exam'),
    quizLabel: q => L(`Lezione ${q.lesson}`, `Lesson ${q.lesson}`),
    passTitle: L('Esame superato! Sei un Investitore Junior 🎓', 'Exam passed! You\'re a Junior Investor 🎓'),
    passExtra,
    badge: { icon: '🎓', name: L('Investitore Junior', 'Junior Investor') },
    steps: [
      { key: 'welcome', label: L('Benvenuto', 'Welcome'), view: welcome },
      { key: 'life', label: L('La vita in 10 anni', 'Life in 10 years'), view: lifeView },
      { key: 'plan', label: L('Il mio piano', 'My plan'), view: planView },
    ],
    clicks: {
      lifereset: () => { S.life = { i: 0, pick: null, M: { cash: 0, ef: 0, inv: 0, debt: 0 }, pts: {}, max: {}, done: false }; },
      lifenext: () => {
        if (S.life.i < LIFE.length - 1) { S.life.i++; S.life.pick = null; } else S.life.done = true;
      },
      life: b => {
        const Lf = S.life, d = LIFE[Lf.i];
        if (Lf.pick) return;
        const o = d.event ? d.auto(Lf.M) : d.opts[Number(b.dataset.life)];
        if (d.event) o.fx(); else o.fx(Lf.M);
        Lf.M.cash = Math.round(Lf.M.cash); Lf.M.inv = Math.round(Lf.M.inv);
        Lf.pts[d.area] = (Lf.pts[d.area] || 0) + o.pts;
        Lf.max[d.area] = (Lf.max[d.area] || 0) + 2;
        Lf.pick = o;
      },
      rule: b => { const i = b.dataset.rule; S.plan.rules[i] = !S.plan.rules[i]; },
      planpdf: () => Diploma.downloadPlan(planData()),
    },
    inputs: {
      'plan-goal': (v, el) => { S.plan.goal = el.value; },
      'plan-amount': v => { S.plan.amount = v; },
      'plan-income': v => { S.plan.income = v; S.plan.save = Math.min(S.plan.save, Math.max(10, v)); },
      'plan-save': v => { S.plan.save = v; },
    },
  });
})();
