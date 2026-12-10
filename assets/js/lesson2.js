/*
 * Lezione 2 · Il budget: dai un lavoro a ogni euro
 * Gancio → entrate e uscite (fisse/variabili) → regola 50/30/20 →
 * gioco "Il mese di Luca" → ripasso (lezione 1) → quiz finale.
 */
(function () {
  const { tr, money, num } = I18N;
  const { btn, slider, nav, L } = LessonKit;

  const CONCEPTS = {
    'rule-50-30-20': L('regola 50/30/20', '50/30/20 rule'),
    'fixed-variable': L('spese fisse e variabili', 'fixed and variable expenses'),
    balance: L('saldo', 'balance'),
    'income-expenses': L('entrate e uscite', 'income and expenses'),
    budget: L('fare un budget', 'making a budget'),
  };

  const ITEMS = [
    { k: 'phone', icon: '📱', t: L('Ricarica del telefono (10 € al mese)', 'Phone top-up (€10 a month)'), a: 'fixed' },
    { k: 'snack', icon: '🍫', t: L('Snack alle macchinette', 'Vending machine snacks'), a: 'variable' },
    { k: 'gym', icon: '🏐', t: L('Quota mensile della squadra di pallavolo', 'Monthly volleyball club fee'), a: 'fixed' },
    { k: 'cinema', icon: '🎬', t: L('Cinema con gli amici', 'Cinema with friends'), a: 'variable' },
    { k: 'stream', icon: '🎵', t: L('Abbonamento musicale', 'Music subscription'), a: 'fixed' },
    { k: 'gift', icon: '🎁', t: L('Regali di compleanno', 'Birthday presents'), a: 'variable' },
  ];

  const EVENTS = [
    { k: 'bday', icon: '🎂', t: L('È il compleanno di Giulia, la tua migliore amica.', 'It\'s Giulia\'s birthday, your best friend.'),
      opts: [
        { k: 'big', t: L('Regalo da 15 €', '€15 present'), cost: 15, pot: 'wants' },
        { k: 'diy', t: L('Biglietto fatto a mano + cioccolata (4 €)', 'Handmade card + chocolate (€4)'), cost: 4, pot: 'wants' },
        { k: 'none', t: L('Niente regalo', 'No present'), cost: 0, pot: 'wants', note: L('Hai risparmiato, ma Giulia ci è rimasta un po\' male...', 'You saved money, but Giulia was a bit sad...') },
      ] },
    { k: 'sale', icon: '🏷️', t: L('Notifica: "Felpa a 25 € invece di 50 €! Solo oggi!" Non ti serve, ma è bella.', 'Notification: "Hoodie €25 instead of €50! Today only!" You don\'t need it, but it\'s nice.'),
      opts: [
        { k: 'buy', t: L('La compro subito', 'Buy it now'), cost: 25, pot: 'wants' },
        { k: 'wait', t: L('Aspetto 24 ore (trucco della lezione 1)', 'Wait 24 hours (lesson 1 trick)'), cost: 0, pot: 'wants', note: L('Il giorno dopo non ti interessava più. 😎', 'The next day you didn\'t care any more. 😎') },
      ] },
    { k: 'crack', icon: '📱💥', t: L('Ti cade il telefono: serve un vetro protettivo nuovo da 12 €. Non puoi farne a meno.', 'You drop your phone: you need a new €12 screen protector. You can\'t skip it.'),
      opts: [{ k: 'pay', t: L('Pago il vetro', 'Pay for it'), cost: 12, pot: 'savings' }] },
  ];

  const LUCA_INCOME = 80, LUCA_NEEDS = 35;

  const S = {
    hook: null,
    sort: {},          // { k: 'fixed'|'variable' }
    sortChecked: false,
    inc: 200,
    luca: { wants: 25, planned: false, ev: 0, picks: [] },
  };

  function hook() {
    const opts = [{ k: 'a', v: 73 }, { k: 'b', v: 365 }, { k: 'c', v: 730 }];
    return `
      <h2>${tr(L('Dove finiscono i tuoi soldi? 🕳️', 'Where does your money go? 🕳️'))}</h2>
      <p>${tr(L('Fine mese, portafoglio vuoto, e non ricordi cosa hai comprato. Ti è mai successo? Spesso la colpa è delle <b>piccole spese</b>.', 'End of the month, empty wallet, and you can\'t remember what you bought. Happened to you? Often the culprits are <b>small expenses</b>.'))}</p>
      <h3>${tr(L('Spendi 2 € al giorno in snack e bibite. Quanto fa in un anno?', 'You spend €2 a day on snacks and drinks. How much is that in a year?'))}</h3>
      <div class="choices">${opts.map(o => `<button class="choice ${S.hook === o.k ? 'selected' : ''}" data-hook="${o.k}"><span class="emoji">🍫</span><strong>${money(o.v)}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in">
        <p><strong>${S.hook === 'c' ? tr(L('Esatto! 🎯', 'Exactly! 🎯')) : tr(L('Di più!', 'More!'))}</strong>
        ${tr(L('2 € × 365 giorni = <b>730 €</b>. Quanto un telefono nuovo, o una vacanza con gli amici!', '€2 × 365 days = <b>€730</b>. As much as a new phone, or a holiday with friends!'))}</p>
        <p style="margin:0">${tr(L('Un <b>budget</b> è un piano che ti dice dove vanno i soldi, e soprattutto dove <i>vuoi tu</i> che vadano.', 'A <b>budget</b> is a plan that shows where your money goes, and above all where <i>you want</i> it to go.'))}</p>
      </div>` : ''}
      ${nav(!!S.hook)}`;
  }

  function sorting() {
    const all = ITEMS.every(i => S.sort[i.k]);
    const right = ITEMS.filter(i => S.sort[i.k] === i.a).length;
    return `
      <h2>${tr(L('Entrate e uscite ↔️', 'Income and expenses ↔️'))}</h2>
      <div class="split">
        <div class="split-col need"><div class="split-title">⬇️ ${tr(L('Entrate', 'Income'))}</div><p class="small">${tr(L('Soldi che arrivano: paghetta, lavoretti, regali in denaro.', 'Money coming in: pocket money, small jobs, cash gifts.'))}</p></div>
        <div class="split-col want"><div class="split-title">⬆️ ${tr(L('Uscite', 'Expenses'))}</div><p class="small">${tr(L('Soldi che escono. Possono essere <b>fisse</b> (uguali ogni mese) o <b>variabili</b> (cambiano).', 'Money going out. They can be <b>fixed</b> (same every month) or <b>variable</b> (they change).'))}</p></div>
      </div>
      <p class="small muted">${tr(L('<b>Saldo</b> = entrate − uscite. Se è sotto zero, sei "in rosso".', '<b>Balance</b> = income − expenses. If it\'s below zero, you\'re "in the red".'))}</p>
      <h3>${tr(L('Fissa o variabile? Tocca per scegliere', 'Fixed or variable? Tap to choose'))}</h3>
      <div class="sort-list">${ITEMS.map(i => {
        const v = S.sort[i.k];
        const mark = S.sortChecked ? (v === i.a ? ' right' : ' wrong') : '';
        return `<div class="sort-row${mark}"><span>${i.icon} ${tr(i.t)}</span>
          <span class="seg">
            <button class="${v === 'fixed' ? 'on' : ''}" data-sort="${i.k}" data-v="fixed">${tr(L('Fissa', 'Fixed'))}</button>
            <button class="${v === 'variable' ? 'on' : ''}" data-sort="${i.k}" data-v="variable">${tr(L('Variabile', 'Variable'))}</button>
          </span></div>`;
      }).join('')}</div>
      ${!S.sortChecked ? btn(L('Controlla', 'Check'), 'primary block', `data-check ${all ? '' : 'disabled'}`)
        : `<div class="callout fade-in"><strong>${right} / ${ITEMS.length}</strong> ${tr(L('giuste.', 'right.'))}
          ${tr(L('Le spese variabili sono le più facili da tagliare: le decidi tu ogni volta.', 'Variable expenses are the easiest to cut: you decide each time.'))}</div>`}
      ${nav(S.sortChecked)}`;
  }

  function rule() {
    const n = S.inc;
    const parts = [
      { k: 'n', p: 50, c: 'var(--c-need)', t: L('Bisogni', 'Needs'), ex: L('trasporti, telefono, pranzo', 'transport, phone, lunch') },
      { k: 'w', p: 30, c: 'var(--c-want)', t: L('Desideri', 'Wants'), ex: L('uscite, giochi, vestiti extra', 'outings, games, extra clothes') },
      { k: 's', p: 20, c: 'var(--c-save)', t: L('Risparmio', 'Savings'), ex: L('obiettivi e fondo emergenze', 'goals and emergency fund') },
    ];
    return `
      <h2>${tr(L('La regola 50/30/20 🍰', 'The 50/30/20 rule 🍰'))}</h2>
      <p>${tr(L('Un modo semplice per dividere i soldi: <b>50%</b> ai bisogni, <b>30%</b> ai desideri, <b>20%</b> al risparmio.', 'A simple way to split your money: <b>50%</b> to needs, <b>30%</b> to wants, <b>20%</b> to savings.'))}</p>
      ${slider('inc', L('Soldi al mese', 'Money per month'), n, 20, 1500, 10, money(n))}
      <div class="stack">${parts.map(p => `<div style="flex:${p.p};background:${p.c}">${p.p}%</div>`).join('')}</div>
      <div class="split3">${parts.map(p => `<div class="mini"><div class="dot" style="background:${p.c}"></div>
        <b>${tr(p.t)}</b><div class="big">${money(n * p.p / 100)}</div><div class="small muted">${tr(p.ex)}</div></div>`).join('')}</div>
      <p class="small muted">${tr(L('Prova con il tuo primo stipendio: 1.200 €. È una regola di partenza: per un ragazzo che vive con la famiglia, la parte "bisogni" può essere più piccola e il risparmio più grande!', 'Try your first salary: €1,200. It\'s a starting rule: for a teen living at home, the "needs" part can be smaller and savings bigger!'))}</p>
      ${nav(true)}`;
  }

  function luca() {
    const U = S.luca;
    const free = LUCA_INCOME - LUCA_NEEDS;
    const save = free - U.wants;
    if (!U.planned) {
      return `
        <h2>${tr(L('Il mese di Luca 🗓️', 'Luca\'s month 🗓️'))}</h2>
        <p>${tr(L(`Luca riceve <b>${money(LUCA_INCOME)}</b> al mese tra paghetta e lavoretti. I bisogni (ricarica e merende) costano <b>${money(LUCA_NEEDS)}</b>. Aiutalo a decidere il resto <b>prima</b> che il mese inizi.`, `Luca gets <b>${money(LUCA_INCOME)}</b> a month from pocket money and small jobs. Needs (phone top-up and snacks at school) cost <b>${money(LUCA_NEEDS)}</b>. Help him plan the rest <b>before</b> the month starts.`))}</p>
        ${slider('wants', L('Per i desideri', 'For wants'), U.wants, 0, free, 1, money(U.wants))}
        <div class="stack">
          <div style="flex:${LUCA_NEEDS};background:var(--c-need)">${money(LUCA_NEEDS)}</div>
          <div style="flex:${Math.max(U.wants, .001)};background:var(--c-want)">${U.wants ? money(U.wants) : ''}</div>
          <div style="flex:${Math.max(save, .001)};background:var(--c-save)">${save ? money(save) : ''}</div>
        </div>
        <div class="legend"><span><i style="background:var(--c-need)"></i>${tr(L('Bisogni', 'Needs'))}</span><span><i style="background:var(--c-want)"></i>${tr(L('Desideri', 'Wants'))}</span><span><i style="background:var(--c-save)"></i>${tr(L('Risparmio', 'Savings'))} ${money(save)}</span></div>
        <p class="small muted">${tr(L('Con la regola 50/30/20 il risparmio sarebbe 16 € (20% di 80 €).', 'With the 50/30/20 rule savings would be €16 (20% of €80).'))}</p>
        ${btn(L('Inizia il mese! ▶️', 'Start the month! ▶️'), 'primary block', 'data-plan')}
        ${nav(false)}`;
    }
    // calcolo dei "barattoli" dopo gli eventi
    let wants = U.wants, savings = save, debt = 0;
    const log = [];
    U.picks.forEach((pk, i) => {
      const o = EVENTS[i].opts.find(x => x.k === pk);
      let c = o.cost;
      if (o.pot === 'wants') { const w = Math.min(c, wants); wants -= w; c -= w; }
      if (c > 0) { const s = Math.min(c, savings); savings -= s; c -= s; }
      if (c > 0) debt += c;
      log.push({ e: EVENTS[i], o });
    });
    const ev = EVENTS[U.picks.length];
    const jars = `<div class="jars">
        <div class="jar"><div class="jar-fill" style="height:${Math.min(100, wants / Math.max(1, U.wants) * 100)}%;background:var(--c-want)"></div><b>${money(wants)}</b><span>${tr(L('Desideri', 'Wants'))}</span></div>
        <div class="jar"><div class="jar-fill" style="height:${Math.min(100, savings / Math.max(1, save) * 100)}%;background:var(--c-save)"></div><b>${money(savings)}</b><span>${tr(L('Risparmio', 'Savings'))}</span></div>
        ${debt ? `<div class="jar debt"><b>−${money(debt)}</b><span>${tr(L('Debito con mamma', 'Owes Mum'))}</span></div>` : ''}
      </div>`;
    const history = log.map(l => `<li>${l.e.icon} ${tr(l.o.t)}${l.o.cost ? ` (−${money(l.o.cost)})` : ''}${l.o.note ? `<br><span class="small muted">${tr(l.o.note)}</span>` : ''}</li>`).join('');
    if (ev) {
      return `
        <h2>${tr(L('Il mese di Luca 🗓️', 'Luca\'s month 🗓️'))}</h2>
        ${jars}
        ${history ? `<ul class="log">${history}</ul>` : ''}
        <div class="event fade-in" data-key="ev${U.picks.length}">
          <div class="event-icon">${ev.icon}</div>
          <p><b>${tr(L('Settimana', 'Week'))} ${U.picks.length + 2}.</b> ${tr(ev.t)}</p>
          <div class="choices">${ev.opts.map(o => `<button class="choice" data-ev="${o.k}"><strong>${tr(o.t)}</strong></button>`).join('')}</div>
        </div>
        ${nav(false)}`;
    }
    const verdict = debt > 0
      ? L(`Luca è finito <b>in rosso</b>: deve ${money(debt)} alla mamma. Gli imprevisti arrivano sempre: serve un po' di risparmio come cuscinetto.`, `Luca ended up <b>in the red</b>: he owes Mum ${money(debt)}. Surprises always happen: you need some savings as a cushion.`)
      : savings >= 10
        ? L(`Grande! Luca chiude il mese con <b>${money(savings + wants)}</b> avanzati, di cui ${money(savings)} di risparmio. Il budget ha retto anche agli imprevisti. 🏆`, `Great! Luca ends the month with <b>${money(savings + wants)}</b> left, ${money(savings)} of it savings. The budget survived the surprises. 🏆`)
        : L(`Luca ce l'ha fatta, ma per un pelo: restano solo ${money(savings + wants)}. Prova a pianificare più risparmio o a resistere alle offerte.`, `Luca made it, but only just: only ${money(savings + wants)} left. Try planning more savings or resisting the deals.`);
    return `
      <h2>${tr(L('Fine del mese di Luca 🏁', 'End of Luca\'s month 🏁'))}</h2>
      ${jars}
      <ul class="log">${history}</ul>
      <div class="callout fade-in" data-key="verdict-${debt}-${savings}">${tr(verdict)}</div>
      ${btn(L('Rigioca con un altro piano', 'Play again with another plan'), '', 'data-replay')}
      ${nav(true)}`;
  }

  LessonKit.start({
    id: 2,
    state: S,
    concepts: CONCEPTS,
    reviewFrom: [1],
    quizSize: 10,
    badge: { icon: '📊', name: L('Maestro del budget', 'Budget master') },
    next: L('Risparmiare con un obiettivo', 'Saving with a goal'),
    nextHref: 'lesson-3.html',
    steps: [
      { key: 'hook', label: L('Il gancio', 'The hook'), view: hook },
      { key: 'sort', label: L('Entrate e uscite', 'Income and expenses'), view: sorting },
      { key: 'rule', label: L('La regola 50/30/20', 'The 50/30/20 rule'), view: rule },
      { key: 'luca', label: L('Gioco: il mese di Luca', 'Game: Luca\'s month'), view: luca },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      sort: b => { if (!S.sortChecked) S.sort[b.dataset.sort] = b.dataset.v; },
      check: () => { S.sortChecked = true; },
      plan: () => { S.luca.planned = true; },
      ev: b => {
        S.luca.picks.push(b.dataset.ev);
        if (S.luca.picks.length === EVENTS.length && window.confetti) {
          // festa solo se Luca non è in rosso
          setTimeout(() => { if (!document.querySelector('.jar.debt')) confetti(80); }, 150);
        }
      },
      replay: () => { S.luca = { wants: 25, planned: false, ev: 0, picks: [] }; },
    },
    inputs: {
      inc: v => { S.inc = v; },
      wants: v => { S.luca.wants = v; },
    },
  });
})();
