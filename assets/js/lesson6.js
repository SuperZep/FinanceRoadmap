/*
 * Lezione 6 · Debiti e credito: amici o nemici?
 * Gancio (prestito "facile") → interessi, TAN e TAEG → gioco "Lo smartphone a rate"
 * → "Cosa succede se salto una rata?" → debito buono o pericoloso → ripasso (3-4) → quiz.
 */
(function () {
  const { tr, money, num } = I18N;
  const { btn, nav, L } = LessonKit;

  const CONCEPTS = {
    'loan-interest': L('interessi sui prestiti', 'interest on loans'),
    apr: L('TAN e TAEG', 'nominal rate and APR'),
    bnpl: L('compra ora, paga dopo', 'buy now, pay later'),
    'credit-score': L('affidabilità creditizia', 'creditworthiness'),
    'good-bad-debt': L('debito buono e pericoloso', 'good and dangerous debt'),
    'debt-compound': L('il debito che cresce', 'growing debt'),
  };

  /* rata costante: prestito P, tasso mensile r, n rate */
  const payment = (P, r, n) => r === 0 ? P / n : P * r / (1 - Math.pow(1 + r, -n));
  /* TAEG: tasso annuo effettivo che rende uguali soldi ricevuti e rate pagate */
  function apr(received, pay, n) {
    let lo = 0, hi = 0.2;
    for (let k = 0; k < 80; k++) {
      const m = (lo + hi) / 2;
      const pv = pay * (1 - Math.pow(1 + m, -n)) / m;
      if (pv > received) lo = m; else hi = m;
    }
    return (Math.pow(1 + (lo + hi) / 2, 12) - 1) * 100;
  }

  const PHONE = 900;
  const r20 = Math.pow(1.2, 1 / 12) - 1;   // TAEG 20% -> tasso mensile
  const PLANS = [
    { k: 'now', icon: '💶', t: L('Pago subito', 'Pay now'), n: 1, pay: PHONE,
      note: L('Nessun interesse. Ma servono 900 € già risparmiati (lezione 3!).', 'No interest. But you need €900 already saved (lesson 3!).') },
    { k: 'three', icon: '3️⃣', t: L('3 rate a tasso zero', '3 interest-free instalments'), n: 3, pay: PHONE / 3,
      note: L('Costa uguale, se paghi tutte le rate in tempo. Se ne salti una arrivano penali.', 'Same cost, if you pay every instalment on time. Miss one and fees arrive.') },
    { k: 'twentyfour', icon: '📆', t: L('24 rate con TAEG 20%', '24 instalments at 20% APR'), n: 24, pay: payment(PHONE, r20, 24),
      note: L('La rata sembra piccola, ma paghi molto di più. E dopo 2 anni il telefono è già vecchio.', 'The instalment looks small, but you pay much more. And after 2 years the phone is already old.') },
  ];

  // Offerta A "tasso zero" con spese, offerta B con TAN 9% senza spese
  const OFFER_A = { fee: 60, monthlyFee: 3, n: 12, tan: 0 };
  const OFFER_B = { fee: 0, monthlyFee: 0, n: 12, tan: 9 };
  function offer(o) {
    const base = payment(PHONE, o.tan / 1200, o.n);
    const pay = base + o.monthlyFee;
    const total = pay * o.n + o.fee;
    return { pay, total, taeg: apr(PHONE - o.fee, pay, o.n) };
  }

  const DEBTS = [
    { k: 'mortgage', icon: '🏠', t: L('Mutuo per comprare casa, con rata sostenibile', 'Mortgage to buy a home, with affordable payments'), a: 'ok', why: L('Finanzia qualcosa che dura decenni e ha valore.', 'It pays for something that lasts decades and has value.') },
    { k: 'study', icon: '🎓', t: L('Prestito per un corso che ti fa trovare lavoro', 'Loan for a course that helps you get a job'), a: 'ok', why: L('Un investimento su di te, se il corso è serio.', 'An investment in yourself, if the course is solid.') },
    { k: 'holiday', icon: '🏝️', t: L('Prestito per una vacanza', 'Loan for a holiday'), a: 'bad', why: L('La vacanza finisce, le rate restano.', 'The holiday ends, the payments stay.') },
    { k: 'shoes', icon: '👟', t: L('Rate per le scarpe firmate', 'Instalments for designer trainers'), a: 'bad', why: L('Un desiderio (lezione 1) pagato con un debito.', 'A want (lesson 1) paid for with debt.') },
    { k: 'bet', icon: '🎰', t: L('Prestito per scommettere e "rifarsi"', 'Loan to gamble and "win it back"'), a: 'bad', why: L('La trappola più pericolosa: debito su debito.', 'The most dangerous trap: debt on top of debt.') },
  ];

  const S = { hook: null, plan: null, shown: false, debts: {}, missed: 0 };

  function hook() {
    const opts = [{ k: 'yes', t: L('Affare! Sono solo 20 € in più', 'Great deal! It\'s only €20 extra') }, { k: 'no', t: L('Mmm... mi sembra caro', 'Hmm... sounds expensive') }];
    return `
      <h2>${tr(L('Un prestito "facile" 🤝', 'An "easy" loan 🤝'))}</h2>
      <p>${tr(L('Un ragazzo più grande ti dice: "Ti presto <b>100 €</b> oggi, me ne ridai <b>120 €</b> tra un mese." Cosa ne pensi?', 'An older guy says: "I\'ll lend you <b>€100</b> today, you give me back <b>€120</b> in a month." What do you think?'))}</p>
      <div class="choices">${opts.map(o => `<button class="choice ${S.hook === o.k ? 'selected' : ''}" data-hook="${o.k}"><strong>${tr(o.t)}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in"><p><strong>${S.hook === 'no' ? tr(L('Hai fiuto! 🕵️', 'Good instinct! 🕵️')) : tr(L('Attenzione! ⚠️', 'Careful! ⚠️'))}</strong>
        ${tr(L('20 € su 100 in un mese è un interesse del <b>20% al mese</b>. Se continuasse per un anno, con l\'interesse composto (lezione 7) il debito diventerebbe circa <b>890 €</b>!', '€20 on €100 in a month is <b>20% interest a month</b>. If it went on for a year, with compound interest (lesson 7) the debt would become about <b>€890</b>!'))}</p>
        <p style="margin:0">${tr(L('L\'<b>interesse</b> è il "prezzo" dei soldi presi in prestito. Oggi impari a leggerlo.', '<b>Interest</b> is the "price" of borrowed money. Today you learn to read it.'))}</p></div>` : ''}
      ${nav(!!S.hook)}`;
  }

  function taeg() {
    const A = offer(OFFER_A), B = offer(OFFER_B);
    return `
      <h2>${tr(L('TAN e TAEG: i due numeri da guardare 🔎', 'Nominal rate and APR: the two numbers to check 🔎'))}</h2>
      <div class="split">
        <div class="split-col need"><div class="split-title">TAN</div><p>${tr(L('Il tasso "di base": solo gli interessi.', 'The "basic" rate: interest only.'))}</p></div>
        <div class="split-col want"><div class="split-title">TAEG</div><p>${tr(L('Il costo <b>vero</b>: interessi + tutte le spese. È questo da confrontare!', 'The <b>real</b> cost: interest + all fees. This is the one to compare!'))}</p></div>
      </div>
      <h3>${tr(L(`Due offerte per lo stesso telefono da ${money(PHONE)}, in 12 rate. Quale costa meno?`, `Two offers for the same ${money(PHONE)} phone, in 12 instalments. Which costs less?`))}</h3>
      <div class="offers">
        <button class="offer ${S.offer === 'a' ? 'selected' : ''}" data-offer="a"><span class="tag">🔥 TAN 0%!</span>
          <span class="small">${tr(L(`Spese di apertura ${money(OFFER_A.fee)} + ${money(OFFER_A.monthlyFee)} a rata`, `Opening fee ${money(OFFER_A.fee)} + ${money(OFFER_A.monthlyFee)} per instalment`))}</span></button>
        <button class="offer ${S.offer === 'b' ? 'selected' : ''}" data-offer="b"><span class="tag">TAN 9%</span>
          <span class="small">${tr(L('Nessuna spesa', 'No fees'))}</span></button>
      </div>
      ${S.offer ? `<table class="sim fade-in">
          <tr><th></th><th>${tr(L('Rata', 'Payment'))}</th><th>${tr(L('Totale', 'Total'))}</th><th>TAEG</th></tr>
          <tr><td>🔥 A</td><td>${money(A.pay, 2)}</td><td><b>${money(A.total)}</b></td><td><b>${num(A.taeg, 1)}%</b></td></tr>
          <tr><td>B</td><td>${money(B.pay, 2)}</td><td><b>${money(B.total)}</b></td><td><b>${num(B.taeg, 1)}%</b></td></tr>
        </table>
        <div class="callout">${S.offer === 'b' ? tr(L('Esatto! 🎯', 'Exactly! 🎯')) : tr(L('Sorpresa! 😮', 'Surprise! 😮'))}
          ${tr(L(`Il "tasso zero" costa ${money(A.total - B.total)} in più: le spese lo rendono più caro. Il TAN diceva 0%, il TAEG dice la verità.`, `The "zero rate" costs ${money(A.total - B.total)} more: the fees make it pricier. The nominal rate said 0%, the APR tells the truth.`))}</div>` : ''}
      ${nav(!!S.offer)}`;
  }

  function phone() {
    const p = PLANS.find(x => x.k === S.plan);
    const max = Math.max(...PLANS.map(x => x.pay * x.n));
    return `
      <h2>${tr(L('Gioco: lo smartphone a rate 📱', 'Game: the phone on instalments 📱'))}</h2>
      <p>${tr(L(`Vuoi il telefono nuovo da <b>${money(PHONE)}</b>. Come lo paghi?`, `You want the new <b>${money(PHONE)}</b> phone. How do you pay?`))}</p>
      <div class="choices">${PLANS.map(x => `<button class="choice ${S.plan === x.k ? 'selected' : ''}" data-plan="${x.k}"><span class="emoji">${x.icon}</span>
        <span><strong>${tr(x.t)}</strong><br><span class="small muted">${x.n > 1 ? `${x.n} × ${money(x.pay, 2)}` : money(x.pay)}</span></span></button>`).join('')}</div>
      ${p ? `<div class="totals fade-in" data-key="${S.plan}">${PLANS.map(x => {
          const tot = x.pay * x.n;
          return `<div class="tot-row ${x === p ? 'me' : ''}"><span>${x.icon}</span><div class="tot-bar"><div class="grow" style="--w:${tot / max * 100}%"></div></div><b>${money(tot)}</b></div>`;
        }).join('')}</div>
        <div class="callout">${tr(p.note)} ${p.k === 'twentyfour' ? tr(L(`Paghi <b>${money(p.pay * p.n - PHONE)}</b> di interessi: il ${num((p.pay * p.n - PHONE) / PHONE * 100, 0)}% del prezzo del telefono, buttato via.`, `You pay <b>${money(p.pay * p.n - PHONE)}</b> in interest: ${num((p.pay * p.n - PHONE) / PHONE * 100, 0)}% of the phone's price, thrown away.`)) : ''}</div>
        <h3>${tr(L('E se salto una rata? 😬', 'And if I miss a payment? 😬'))}</h3>
        ${btn(L('Salta una rata', 'Miss a payment'), '', `data-miss ${S.missed >= 3 ? 'disabled' : ''}`)}
        ${S.missed ? `<ul class="log fade-in" data-key="m${S.missed}">
          ${S.missed >= 1 ? `<li>📩 ${tr(L('Arriva un sollecito e una <b>penale</b> (per esempio 10-20 €).', 'A reminder arrives with a <b>late fee</b> (say €10-20).'))}</li>` : ''}
          ${S.missed >= 2 ? `<li>📈 ${tr(L('Si aggiungono gli <b>interessi di mora</b> sulla rata non pagata.', '<b>Late-payment interest</b> is added on the unpaid amount.'))}</li>` : ''}
          ${S.missed >= 3 ? `<li>🗂️ ${tr(L('I ritardi possono finire nelle <b>banche dati del credito</b>: per anni sarà più difficile avere un prestito, un mutuo o persino un contratto a rate.', 'Late payments can end up in <b>credit databases</b>: for years it will be harder to get a loan, a mortgage or even a payment plan.'))}</li>` : ''}
        </ul>` : ''}
        ${S.missed >= 3 ? `<div class="note">💡 ${tr(L('La tua <b>affidabilità creditizia</b> è la tua reputazione con i soldi. Si costruisce pagando sempre in tempo.', 'Your <b>creditworthiness</b> is your money reputation. You build it by always paying on time.'))}</div>` : ''}` : ''}
      ${nav(!!p)}`;
  }

  function goodBad() {
    const done = Object.keys(S.debts).length === DEBTS.length;
    const ok = DEBTS.filter(d => S.debts[d.k] === d.a).length;
    return `
      <h2>${tr(L('Amico o nemico? ⚖️', 'Friend or foe? ⚖️'))}</h2>
      <p>${tr(L('Non tutti i debiti sono uguali. Per ognuno scegli: <b>ragionevole</b> o <b>pericoloso</b>?', 'Not all debts are equal. For each one choose: <b>reasonable</b> or <b>dangerous</b>?'))}</p>
      ${DEBTS.map(d => {
        const pick = S.debts[d.k];
        return `<div class="scen ${pick ? (pick === d.a ? 'right' : 'wrong') : ''}"><p><span class="emoji">${d.icon}</span> ${tr(d.t)}</p>
          <div class="seg wide"><button class="${pick === 'ok' ? 'on' : ''}" data-debt="${d.k}" data-v="ok" ${pick ? 'disabled' : ''}>🤝 ${tr(L('Ragionevole', 'Reasonable'))}</button>
          <button class="${pick === 'bad' ? 'on' : ''}" data-debt="${d.k}" data-v="bad" ${pick ? 'disabled' : ''}>⚠️ ${tr(L('Pericoloso', 'Dangerous'))}</button></div>
          ${pick ? `<p class="small fade-in">${pick === d.a ? '✅' : '❌'} ${tr(d.why)}</p>` : ''}</div>`;
      }).join('')}
      ${done ? `<div class="callout fade-in"><b>${ok} / ${DEBTS.length}.</b> ${tr(L('Prima di firmare chiediti: mi serve davvero? Posso pagare la rata anche se arriva un imprevisto? Qual è il TAEG?', 'Before signing ask yourself: do I really need it? Can I pay the instalment even if something unexpected happens? What\'s the APR?'))}</div>` : ''}
      ${nav(done)}`;
  }

  LessonKit.start({
    id: 6,
    state: S,
    concepts: CONCEPTS,
    reviewFrom: [3, 4],
    quizSize: 10,
    badge: { icon: '⚖️', name: L('Domatore di debiti', 'Debt tamer') },
    next: L('L\'interesse composto: la magia del tempo', 'Compound interest: the magic of time'),
    nextHref: 'lesson-7.html',
    steps: [
      { key: 'hook', label: L('Il gancio', 'The hook'), view: hook },
      { key: 'taeg', label: L('TAN e TAEG', 'Nominal rate and APR'), view: taeg },
      { key: 'phone', label: L('Gioco: lo smartphone a rate', 'Game: phone on instalments'), view: phone },
      { key: 'debts', label: L('Debito buono o pericoloso', 'Good or dangerous debt'), view: goodBad },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      offer: b => { S.offer = b.dataset.offer; },
      plan: b => { S.plan = b.dataset.plan; },
      miss: () => { S.missed = Math.min(3, S.missed + 1); },
      debt: b => { S.debts[b.dataset.debt] = b.dataset.v; },
    },
  });
})();
