/*
 * Lezione 5 · Lavoro, stipendio e tasse
 * Gancio (lordo o netto?) → la mia prima busta paga → IRPEF a scaglioni
 * → gioco "Dove vanno le mie tasse?" → ripasso (lezioni 2 e 4) → quiz finale.
 */
(function () {
  const { tr, money, num } = I18N;
  const { btn, slider, nav, L } = LessonKit;

  const CONCEPTS = {
    'gross-net': L('lordo e netto', 'gross and net'),
    contributions: L('contributi', 'contributions'),
    'income-tax': L('IRPEF e scaglioni', 'income tax and brackets'),
    'taxes-services': L('tasse e servizi pubblici', 'taxes and public services'),
    payslip: L('busta paga', 'payslip'),
  };

  // Busta paga semplificata, cifre di esempio arrotondate
  const SLIP = [
    { k: 'gross', t: L('Retribuzione lorda', 'Gross pay'), v: 1500, d: L('Lo stipendio "ufficiale" scritto nel contratto. Non è quello che ti arriva!', 'The "official" salary in your contract. It\'s not what you receive!') },
    { k: 'inps', t: L('Contributi INPS (9,19%)', 'INPS contributions (9.19%)'), v: -138, d: L('Vanno all\'INPS: pagano le pensioni e ti proteggono in caso di malattia, maternità, disoccupazione. Anche l\'azienda ne versa una parte, ancora più grande.', 'They go to INPS: they pay for pensions and protect you if you\'re ill, on parental leave or unemployed. The company pays an even bigger share too.') },
    { k: 'irpef', t: L('IRPEF (dopo le detrazioni)', 'IRPEF income tax (after allowances)'), v: -70, d: L('L\'imposta sul reddito. Chi guadagna poco ha delle "detrazioni" che la riducono molto.', 'Income tax. People on lower pay get "allowances" that cut it a lot.') },
    { k: 'add', t: L('Addizionali regionale e comunale', 'Regional and local surcharges'), v: -32, d: L('Piccole tasse in più per la tua Regione e il tuo Comune.', 'Small extra taxes for your region and town.') },
    { k: 'net', t: L('Netto in busta', 'Net pay'), v: 1260, d: L('Quello che arriva davvero sul tuo conto. È questa la cifra per fare il budget (lezione 2)!', 'What actually lands in your account. This is the number for your budget (lesson 2)!') },
  ];

  const BRACKETS = [{ to: 28000, r: 23 }, { to: 50000, r: 33 }, { to: Infinity, r: 43 }];

  // Spesa pubblica italiana per funzione, % arrotondate (Eurostat COFOG, anni recenti)
  const SPEND = [
    { k: 'pens', icon: '👵', t: L('Pensioni e aiuti sociali', 'Pensions and social support'), real: 40 },
    { k: 'gen', icon: '🏛️', t: L('Interessi sul debito e uffici pubblici', 'Interest on debt and public offices'), real: 15 },
    { k: 'eco', icon: '🛣️', t: L('Economia, trasporti e strade', 'Economy, transport and roads'), real: 15 },
    { k: 'health', icon: '🏥', t: L('Sanità', 'Healthcare'), real: 12 },
    { k: 'school', icon: '🏫', t: L('Scuola e università', 'Schools and universities'), real: 7 },
    { k: 'safe', icon: '👮', t: L('Sicurezza e difesa', 'Security and defence'), real: 6 },
    { k: 'env', icon: '🌳', t: L('Ambiente, casa e cultura', 'Environment, housing and culture'), real: 5 },
  ];

  const S = {
    hook: null,
    slip: [],
    income: 35000,
    spend: Object.fromEntries(SPEND.map(s => [s.k, 0])),
    compared: false,
  };

  function hook() {
    const opts = [{ k: 'a', v: 1500 }, { k: 'b', v: 1260 }, { k: 'c', v: 750 }];
    return `
      <h2>${tr(L('Il tuo primo stipendio 💼', 'Your first pay cheque 💼'))}</h2>
      <p>${tr(L('Trovi lavoro e il contratto dice: <b>1.500 € lordi al mese</b>. Quanto ti arriva sul conto, circa?', 'You get a job and the contract says: <b>€1,500 gross a month</b>. Roughly how much lands in your account?'))}</p>
      <div class="choices">${opts.map(o => `<button class="choice ${S.hook === o.k ? 'selected' : ''}" data-hook="${o.k}"><span class="emoji">💶</span><strong>${money(o.v)}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in"><p><strong>${S.hook === 'b' ? tr(L('Esatto! 🎯', 'Exactly! 🎯')) : tr(L('Circa 1.260 €!', 'About €1,260!'))}</strong>
        ${tr(L('Il <b>lordo</b> è lo stipendio sulla carta. Il <b>netto</b> è quello che ricevi davvero, dopo <b>contributi</b> e <b>tasse</b>.', '<b>Gross</b> is the salary on paper. <b>Net</b> is what you actually get, after <b>contributions</b> and <b>taxes</b>.'))}</p>
        <p style="margin:0">${tr(L('Dove vanno quei 240 €? Apriamo la busta paga.', 'Where do those €240 go? Let\'s open the payslip.'))}</p></div>` : ''}
      ${nav(!!S.hook)}`;
  }

  function payslip() {
    const all = S.slip.length === SLIP.length;
    return `
      <h2>${tr(L('La mia prima busta paga 🧾', 'My first payslip 🧾'))}</h2>
      <p>${tr(L('Tocca ogni riga per scoprire cosa significa.', 'Tap each line to find out what it means.'))}</p>
      <div class="slip">
        <div class="slip-head"><b>${tr(L('BUSTA PAGA', 'PAYSLIP'))}</b><span class="small">${tr(L('Mese: giugno · Apprendista', 'Month: June · Apprentice'))}</span></div>
        ${SLIP.map((r, i) => `<button class="slip-row ${r.k === 'net' ? 'total' : ''} ${S.slip.includes(i) ? 'open' : ''}" data-slip="${i}">
          <span>${tr(r.t)}</span><b class="${r.v < 0 ? 'neg' : ''}">${r.v < 0 ? '−' : ''}${money(Math.abs(r.v))}</b>
          ${S.slip.includes(i) ? `<span class="slip-d fade-in">${tr(r.d)}</span>` : ''}</button>`).join('')}
      </div>
      <p class="small muted">${tr(L('Cifre di esempio arrotondate: le trattenute vere dipendono da contratto, detrazioni e Regione.', 'Example figures, rounded: real deductions depend on contract, allowances and region.'))}</p>
      ${nav(all)}`;
  }

  function brackets() {
    const inc = S.income;
    let prev = 0, tax = 0;
    const slices = BRACKETS.map(b => {
      const part = Math.max(0, Math.min(inc, b.to) - prev);
      const t = part * b.r / 100;
      tax += t; prev = b.to;
      return { part, t, r: b.r };
    });
    const colors = ['#3ec9a7', '#ffb648', '#ff5f7e'];
    return `
      <h2>${tr(L('Le tasse a "fette" 🍕', 'Taxes in "slices" 🍕'))}</h2>
      <p>${tr(L('L\'IRPEF è <b>progressiva</b>: il reddito si divide in fette, e ogni fetta ha la sua percentuale. Chi guadagna di più paga una percentuale più alta, ma <b>solo sulla parte in più</b>.', 'IRPEF is <b>progressive</b>: income is cut into slices, and each slice has its own rate. Higher earners pay a higher rate, but <b>only on the extra part</b>.'))}</p>
      ${slider('income', L('Reddito annuo lordo', 'Yearly gross income'), inc, 10000, 100000, 1000, money(inc))}
      <div class="stack">${slices.map((s, i) => s.part ? `<div style="flex:${s.part};background:${colors[i]}">${s.r}%</div>` : '').join('')}</div>
      <ul class="cart">${slices.map((s, i) => s.part ? `<li><span><i class="sw" style="background:${colors[i]}"></i>${money(s.part)} × ${s.r}%</span><b>${money(s.t)}</b></li>` : '').join('')}
        <li><span><b>${tr(L('IRPEF prima delle detrazioni', 'IRPEF before allowances'))}</b></span><b>${money(tax)}</b></li></ul>
      <div class="callout">${tr(L(`In media paghi il <b>${num(tax / inc * 100, 1)}%</b>, anche se l'ultima fetta è al ${slices.filter(s => s.part).pop().r}%. Guadagnare di più conviene sempre: non perdi mai soldi "cambiando scaglione".`, `On average you pay <b>${num(tax / inc * 100, 1)}%</b>, even though the top slice is at ${slices.filter(s => s.part).pop().r}%. Earning more always pays: you never lose money by "moving up a bracket".`))}</div>
      <p class="small muted">${tr(L('Aliquote IRPEF 2026: 23% fino a 28.000 €, 33% fino a 50.000 €, 43% oltre. Le detrazioni riducono molto l\'imposta per i redditi bassi.', '2026 IRPEF rates: 23% up to €28,000, 33% up to €50,000, 43% above. Allowances cut the tax a lot for lower incomes.'))}</p>
      ${nav(true)}`;
  }

  function where() {
    const used = SPEND.reduce((a, s) => a + S.spend[s.k], 0);
    const left = 100 - used;
    if (!S.compared) {
      return `
        <h2>${tr(L('Dove vanno le mie tasse? 🧭', 'Where do my taxes go? 🧭'))}</h2>
        <p>${tr(L('Sei tu il Governo! Hai <b>100 €</b> di tasse: dividili tra le voci come pensi che li spenda lo Stato italiano.', 'You are the Government! You have <b>€100</b> of taxes: split them the way you think the Italian State spends them.'))}</p>
        <div class="left-pill ${left < 0 ? 'over' : left === 0 ? 'zero' : ''}">${left >= 0 ? tr(L(`Ti restano ${money(left)}`, `${money(left)} left`)) : tr(L(`Hai superato di ${money(-left)}!`, `${money(-left)} over!`))}</div>
        ${SPEND.map(s => slider('sp-' + s.k, L(`${s.icon} ${tr(s.t)}`, `${s.icon} ${tr(s.t)}`), S.spend[s.k], 0, 60, 1, money(S.spend[s.k]))).join('')}
        ${btn(L('Confronta con la realtà 🔍', 'Compare with reality 🔍'), 'primary block', `data-compare ${left === 0 ? '' : 'disabled'}`)}
        ${nav(false)}`;
    }
    const diff = SPEND.reduce((a, s) => a + Math.abs(S.spend[s.k] - s.real), 0) / 2;
    return `
      <h2>${tr(L('Dove vanno davvero 🔍', 'Where they really go 🔍'))}</h2>
      <div class="legend"><span><i style="background:var(--brand-2)"></i>${tr(L('Tu', 'You'))}</span><span><i style="background:var(--brand)"></i>${tr(L('Realtà (circa)', 'Reality (approx.)'))}</span></div>
      <div class="compare">${SPEND.map(s => `<div class="cmp-row"><div class="cmp-l">${s.icon} ${tr(s.t)}</div>
        <div class="cmp-bars"><div style="width:${S.spend[s.k] * 2}%;background:var(--brand-2)">${S.spend[s.k]}</div><div style="width:${s.real * 2}%;background:var(--brand)">${s.real}</div></div></div>`).join('')}</div>
      <div class="callout fade-in">${diff <= 15 ? tr(L('Ci sei andato vicinissimo! 🏆', 'You were really close! 🏆')) : tr(L(`Hai "spostato" circa ${money(diff)} rispetto alla realtà.`, `You "moved" about ${money(diff)} compared with reality.`))}
        ${tr(L('La voce più grande sono <b>pensioni e aiuti sociali</b>: circa 40 € su 100. Poi gli <b>interessi sul debito pubblico</b>, che si pagano ogni anno (ricordi la lezione 6?).', 'The biggest item is <b>pensions and social support</b>: about €40 out of 100. Then <b>interest on public debt</b>, paid every year (remember lesson 6?).'))}</div>
      <p class="small muted">${tr(L('Fonte: Eurostat, spesa pubblica italiana per funzione (COFOG), anni recenti. Percentuali arrotondate.', 'Source: Eurostat, Italian government spending by function (COFOG), recent years. Rounded percentages.'))}</p>
      ${btn(L('Riprova', 'Try again'), '', 'data-recompare')}
      ${nav(true)}`;
  }

  LessonKit.start({
    id: 5,
    state: S,
    concepts: CONCEPTS,
    reviewFrom: [2, 4],
    quizSize: 10,
    badge: { icon: '🧾', name: L('Lettore di buste paga', 'Payslip pro') },
    next: L('Debiti e credito: amici o nemici?', 'Debt and credit: friend or foe?'),
    nextHref: 'lesson-6.html',
    steps: [
      { key: 'hook', label: L('Il gancio', 'The hook'), view: hook },
      { key: 'slip', label: L('La busta paga', 'The payslip'), view: payslip },
      { key: 'brackets', label: L('IRPEF a scaglioni', 'Tax brackets'), view: brackets },
      { key: 'where', label: L('Gioco: dove vanno le tasse?', 'Game: where do taxes go?'), view: where },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      slip: b => { const i = Number(b.dataset.slip); if (!S.slip.includes(i)) S.slip.push(i); },
      compare: () => {
        S.compared = true;
        const diff = SPEND.reduce((a, s) => a + Math.abs(S.spend[s.k] - s.real), 0) / 2;
        if (diff <= 15 && window.confetti) setTimeout(() => confetti(80), 150);
      },
      recompare: () => { S.compared = false; },
    },
    inputs: Object.assign({ income: v => { S.income = v; } },
      Object.fromEntries(SPEND.map(s => ['sp-' + s.k, v => { S.spend[s.k] = v; }]))),
  });
})();
