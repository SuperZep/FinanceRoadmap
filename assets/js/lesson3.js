/*
 * Lezione 3 · Risparmiare con un obiettivo
 * Gancio (scegli il tuo sogno) → obiettivi SMART → gioco "Il calcolatore dei sogni"
 * → paga prima te stesso → fondo emergenze → ripasso (lezioni 1-2) → quiz finale.
 */
(function () {
  const { tr, money, num } = I18N;
  const { btn, slider, nav, L } = LessonKit;

  const CONCEPTS = {
    'savings-goal': L('calcolare un obiettivo di risparmio', 'working out a savings goal'),
    'smart-goal': L('obiettivi SMART', 'SMART goals'),
    'pay-yourself-first': L('paga prima te stesso', 'pay yourself first'),
    'emergency-fund': L('fondo emergenze', 'emergency fund'),
  };

  const GOALS = [
    { k: 'bike', icon: '🚲', t: L('Bici nuova', 'New bike'), price: 240 },
    { k: 'trip', icon: '✈️', t: L('Viaggio con gli amici', 'Trip with friends'), price: 450 },
    { k: 'phones', icon: '🎧', t: L('Cuffie wireless', 'Wireless headphones'), price: 120 },
    { k: 'pc', icon: '💻', t: L('PC per giocare e studiare', 'PC for gaming and study'), price: 720 },
  ];

  const SMART = [
    { l: 'S', t: L('Specifico', 'Specific'), d: L('Cosa vuoi, esattamente? "Una bici", non "qualcosa".', 'What exactly do you want? "A bike", not "something".') },
    { l: 'M', t: L('Misurabile', 'Measurable'), d: L('Quanto costa? Così sai quando ci sei arrivato.', 'How much does it cost? So you know when you\'ve made it.') },
    { l: 'A', t: L('Raggiungibile', 'Achievable'), d: L('È possibile con i soldi che ricevi? 1.000 € in un mese con la paghetta no.', 'Is it possible with the money you get? €1,000 in a month from pocket money, no.') },
    { l: 'R', t: L('Rilevante', 'Relevant'), d: L('Lo vuoi davvero tu, o lo vuole la pubblicità? (lezione 1)', 'Do you really want it, or do the ads? (lesson 1)') },
    { l: 'T', t: L('Con una scadenza', 'Time-bound'), d: L('Entro quando? Senza data resta un sogno.', 'By when? Without a date it stays a dream.') },
  ];

  const S = {
    goal: null,
    smart: [],
    weeks: 20,
    snack: false,
    pyf: null,         // { tom: [..], sara: [..] }
    emerg: null,
  };
  const goal = () => GOALS.find(g => g.k === S.goal) || GOALS[0];

  function dateIn(weeks) {
    const d = new Date(Date.now() + weeks * 7 * 864e5);
    return d.toLocaleDateString(I18N.lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function hook() {
    const g = GOALS.find(x => x.k === S.goal);
    return `
      <h2>${tr(L('Qual è il tuo sogno? 🌟', 'What\'s your dream? 🌟'))}</h2>
      <p>${tr(L('Scegli una cosa che vorresti comprarti da solo. La useremo per tutta la lezione.', 'Pick something you\'d like to buy yourself. We\'ll use it for the whole lesson.'))}</p>
      <div class="goal-grid">${GOALS.map(x => `<button class="goal ${S.goal === x.k ? 'selected' : ''}" data-goal="${x.k}">
        <span class="goal-icon">${x.icon}</span><b>${tr(x.t)}</b><span class="small muted">${money(x.price)}</span></button>`).join('')}</div>
      ${g ? `<div class="callout fade-in">
        <p>${tr(L(`${g.icon} ${money(g.price)}. Sembra tanto? Mettendo da parte <b>10 € a settimana</b> ci arrivi in <b>${Math.ceil(g.price / 10)} settimane</b>.`, `${g.icon} ${money(g.price)}. Seems a lot? Saving <b>€10 a week</b> you'd get there in <b>${Math.ceil(g.price / 10)} weeks</b>.`))}</p>
        <p style="margin:0">${tr(L('Un sogno con un piano diventa un <b>obiettivo</b>. Vediamo come.', 'A dream with a plan becomes a <b>goal</b>. Let\'s see how.'))}</p>
      </div>` : ''}
      ${nav(!!g)}`;
  }

  function smart() {
    const g = goal();
    const all = S.smart.length === SMART.length;
    const weekly = Math.ceil(g.price / S.weeks);
    return `
      <h2>${tr(L('Obiettivi SMART 🎯', 'SMART goals 🎯'))}</h2>
      <p>${tr(L('"Voglio risparmiare" non funziona quasi mai. Un buon obiettivo è <b>SMART</b>. Tocca ogni lettera:', '"I want to save" almost never works. A good goal is <b>SMART</b>. Tap each letter:'))}</p>
      <div class="smart">${SMART.map((x, i) => {
        const open = S.smart.includes(i);
        return `<button class="smart-l ${open ? 'open' : ''}" data-smart="${i}"><span class="letter">${x.l}</span>
          ${open ? `<span><b>${tr(x.t)}</b><br><span class="small">${tr(x.d)}</span></span>` : `<span class="muted">?</span>`}</button>`;
      }).join('')}</div>
      ${all ? `<div class="callout fade-in"><p class="small muted" style="margin:0 0 4px">${tr(L('Il tuo obiettivo SMART:', 'Your SMART goal:'))}</p>
        <p style="margin:0">❌ <s>${tr(L('Voglio risparmiare.', 'I want to save.'))}</s><br>
        ✅ <b>${tr(L(`Risparmio ${money(g.price)} per ${tr(g.t).toLowerCase()} entro il ${dateIn(S.weeks)}, mettendo da parte ${money(weekly)} a settimana.`, `I'll save ${money(g.price)} for a ${tr(g.t).toLowerCase()} by ${dateIn(S.weeks)}, putting aside ${money(weekly)} a week.`))}</b></p></div>` : ''}
      ${nav(all)}`;
  }

  function dream() {
    const g = goal();
    const weekly = g.price / S.weeks;
    const extra = S.snack ? 7.5 : 0;
    const fasterWeeks = Math.ceil(g.price / (weekly + extra));
    const pct = Math.min(100, (S.weeks / 104) * 100);
    return `
      <h2>${tr(L('Il calcolatore dei sogni ✨', 'The dream calculator ✨'))}</h2>
      <div class="dream-head"><span class="goal-icon big">${g.icon}</span><div><b>${tr(g.t)}</b><br><span class="muted">${money(g.price)}</span></div></div>
      ${slider('weeks', L('Entro quante settimane?', 'Within how many weeks?'), S.weeks, 4, 104, 1, `${S.weeks} ${tr(L('sett.', 'wks'))}`)}
      <div class="card center" style="box-shadow:none;background:var(--soft)">
        <div class="small muted">${tr(L('Devi mettere da parte', 'You need to save'))}</div>
        <div class="big-number">${money(weekly, 2)} <span class="small">/ ${tr(L('settimana', 'week'))}</span></div>
        <div class="small muted">≈ ${money(weekly * 52 / 12, 0)} ${tr(L('al mese', 'a month'))} · ${tr(L('traguardo', 'finish'))}: ${dateIn(S.weeks)}</div>
      </div>
      <label class="toggle"><input type="checkbox" id="snack" ${S.snack ? 'checked' : ''}>
        <span>🍫 ${tr(L('Rinuncio a uno snack da 1,50 € nei 5 giorni di scuola (+7,50 € a settimana)', 'I skip a €1.50 snack on the 5 school days (+€7.50 a week)'))}</span></label>
      ${S.snack ? `<div class="callout fade-in">🚀 ${tr(L(`Con lo snack risparmiato arrivi in <b>${fasterWeeks} settimane</b> invece di ${S.weeks}: <b>${S.weeks - fasterWeeks} settimane prima</b>!`, `With the skipped snack you get there in <b>${fasterWeeks} weeks</b> instead of ${S.weeks}: <b>${S.weeks - fasterWeeks} weeks sooner</b>!`))}</div>` : ''}
      <p class="small muted">${weekly > 25 ? tr(L('Sono tanti soldi a settimana per un ragazzo: forse l\'obiettivo non è "raggiungibile" (la A di SMART). Prova ad allungare i tempi.', 'That\'s a lot per week for a teen: maybe the goal isn\'t "achievable" (the A in SMART). Try giving yourself more time.'))
        : tr(L('Sembra un piano realistico. 👌', 'Looks like a realistic plan. 👌'))}</p>
      ${nav(true)}`;
  }

  function simulateMonth() {
    // Tom risparmia quello che avanza (spesso poco); Sara mette da parte 10 € appena riceve la paghetta.
    const tom = Array.from({ length: 4 }, () => [0, 0, 2, 3, 5, 0, 8][Math.floor(Math.random() * 7)]);
    return { tom, sara: [10, 10, 10, 10] };
  }
  function pyf() {
    const P = S.pyf;
    const sum = a => a.reduce((x, y) => x + y, 0);
    return `
      <h2>${tr(L('Paga prima te stesso 🥇', 'Pay yourself first 🥇'))}</h2>
      <p>${tr(L('Tom e Sara ricevono <b>50 € a settimana</b>.', 'Tom and Sara each get <b>€50 a week</b>.'))}</p>
      <div class="twins">
        <div class="twin marco"><h4>🧑 Tom</h4><p class="small">${tr(L('Spende durante la settimana e risparmia <b>quello che avanza</b>.', 'Spends during the week and saves <b>whatever is left</b>.'))}</p></div>
        <div class="twin anna"><h4>👩 Sara</h4><p class="small">${tr(L('Appena riceve i soldi mette da parte <b>10 €</b>, poi spende il resto.', 'As soon as she gets the money she puts <b>€10</b> aside, then spends the rest.'))}</p></div>
      </div>
      ${btn(P ? L('Simula un altro mese 🔄', 'Simulate another month 🔄') : L('Simula un mese ▶️', 'Simulate a month ▶️'), 'primary block', 'data-sim')}
      ${P ? `<table class="sim fade-in" data-key="sim${P.tom.join('')}">
        <tr><th></th>${P.tom.map((_, i) => `<th>${tr(L('Sett.', 'Wk'))} ${i + 1}</th>`).join('')}<th>${tr(L('Totale', 'Total'))}</th></tr>
        <tr><td>🧑 Tom</td>${P.tom.map(v => `<td>${money(v)}</td>`).join('')}<td><b>${money(sum(P.tom))}</b></td></tr>
        <tr><td>👩 Sara</td>${P.sara.map(v => `<td>${money(v)}</td>`).join('')}<td><b>${money(sum(P.sara))}</b></td></tr>
      </table>
      <div class="callout">${tr(L('Le spese tendono a riempire tutto lo spazio che trovano. Se risparmi <b>per primo</b>, il risparmio è sicuro; se aspetti la fine, spesso non avanza niente.', 'Spending tends to fill all the space it finds. If you save <b>first</b>, the saving is guaranteed; if you wait until the end, often nothing is left.'))}
        <br><span class="small">💡 ${tr(L('Trucco: tieni i risparmi in un salvadanaio o in un conto separato.', 'Trick: keep your savings in a separate piggy bank or account.'))}</span></div>` : ''}
      ${nav(!!P)}`;
  }

  function emergency() {
    const E = S.emerg;
    return `
      <h2>${tr(L('Il fondo emergenze 🛟', 'The emergency fund 🛟'))}</h2>
      <p>${tr(L('Stai risparmiando per il tuo obiettivo quando... <b>si rompe la catena della bici</b>. Ripararla costa <b>40 €</b>, e ti serve per andare a scuola.', 'You\'re saving for your goal when... <b>your bike chain breaks</b>. The repair costs <b>€40</b>, and you need the bike for school.'))}</p>
      <div class="choices">
        <button class="choice ${E === 'goal' ? 'selected' : ''}" data-emerg="goal"><span class="emoji">🎯</span><strong>${tr(L('Prendo i soldi dal risparmio per il mio obiettivo', 'Take the money from my goal savings'))}</strong></button>
        <button class="choice ${E === 'loan' ? 'selected' : ''}" data-emerg="loan"><span class="emoji">🙏</span><strong>${tr(L('Chiedo un prestito a un amico', 'Borrow from a friend'))}</strong></button>
        <button class="choice ${E === 'fund' ? 'selected' : ''}" data-emerg="fund"><span class="emoji">🛟</span><strong>${tr(L('Uso il mio fondo emergenze', 'Use my emergency fund'))}</strong></button>
      </div>
      ${E ? `<div class="callout fade-in">
        ${E === 'fund' ? tr(L('<b>Perfetto!</b> Il tuo obiettivo resta intatto e non hai debiti. Ora ricostruisci il fondo, poco alla volta.', '<b>Perfect!</b> Your goal stays on track and you have no debt. Now rebuild the fund, bit by bit.'))
          : E === 'goal' ? tr(L('Funziona, ma il tuo sogno si allontana di qualche settimana. 😕', 'It works, but your dream moves a few weeks further away. 😕'))
          : tr(L('Funziona, ma ora hai un debito da restituire (e magari un\'amicizia un po\' tesa). 😬', 'It works, but now you have a debt to pay back (and maybe a slightly awkward friendship). 😬'))}
        <p style="margin:8px 0 0">${tr(L('Il <b>fondo emergenze</b> è un salvadanaio solo per gli imprevisti necessari. Per un ragazzo, anche <b>50-100 €</b> sono un ottimo inizio. Da adulti si punta a 3-6 mesi di spese.', 'An <b>emergency fund</b> is a piggy bank only for necessary surprises. For a teen, even <b>€50-100</b> is a great start. Adults aim for 3-6 months of expenses.'))}</p>
      </div>` : ''}
      ${nav(!!E)}`;
  }

  LessonKit.start({
    id: 3,
    state: S,
    concepts: CONCEPTS,
    reviewFrom: [1, 2],
    quizSize: 10,
    badge: { icon: '🎯', name: L('Cacciatore di obiettivi', 'Goal getter') },
    next: L('Conto, carte e pagamenti digitali', 'Bank accounts, cards and digital payments'),
    steps: [
      { key: 'hook', label: L('Il gancio', 'The hook'), view: hook },
      { key: 'smart', label: L('Obiettivi SMART', 'SMART goals'), view: smart },
      { key: 'dream', label: L('Gioco: il calcolatore dei sogni', 'Game: the dream calculator'), view: dream },
      { key: 'pyf', label: L('Paga prima te stesso', 'Pay yourself first'), view: pyf },
      { key: 'emerg', label: L('Il fondo emergenze', 'The emergency fund'), view: emergency },
    ],
    clicks: {
      goal: b => { S.goal = b.dataset.goal; },
      smart: b => { const i = Number(b.dataset.smart); if (!S.smart.includes(i)) S.smart.push(i); },
      sim: () => { S.pyf = simulateMonth(); },
      emerg: b => { S.emerg = b.dataset.emerg; },
    },
    inputs: {
      weeks: v => { S.weeks = v; },
      snack: (v, input) => { S.snack = input.checked; },
    },
  });
})();
