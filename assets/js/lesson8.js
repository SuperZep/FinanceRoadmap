/*
 * Lezione 8 · Investire: azioni, obbligazioni, fondi
 * Gancio → gioco "Apri la tua pizzeria" (azioni vs obbligazioni) → fondi ed ETF (il cesto)
 * → la scala rischio/rendimento → portafoglio virtuale su 10 anni → ripasso (6-7) → quiz.
 */
(function () {
  const { tr, money, num } = I18N;
  const { btn, slider, nav, L } = LessonKit;

  const CONCEPTS = {
    stocks: L('azioni e dividendi', 'shares and dividends'),
    bonds: L('obbligazioni e cedole', 'bonds and coupons'),
    'funds-etf': L('fondi, ETF e indici', 'funds, ETFs and indices'),
    'risk-return': L('rischio e rendimento', 'risk and return'),
    'investing-basics': L('perché e come si investe', 'why and how people invest'),
  };

  const ASSETS = [
    { k: 'cash', icon: '🏦', t: L('Conto deposito', 'Savings account'), mu: 0.01, sd: 0, color: '#9aa3b5' },
    { k: 'bond', icon: '📜', t: L('Obbligazioni', 'Bonds'), mu: 0.03, sd: 0.05, color: '#2f9bff' },
    { k: 'etf', icon: '🧺', t: L('ETF azionario mondiale', 'Global share ETF'), mu: 0.07, sd: 0.16, color: '#17b26a' },
    { k: 'one', icon: '🎯', t: L('Una sola azione', 'A single share'), mu: 0.07, sd: 0.38, color: '#ff5fa2' },
  ];
  const RIGHT_ORDER = ['cash', 'bond', 'etf', 'one'];

  const S = {
    hook: null,
    pizza: { how: null, year: null },
    basket: { failed: null },
    ladder: [],
    mix: { cash: 250, bond: 250, etf: 250, one: 250 },
    sims: [],
  };

  function hook() {
    const opts = [
      { k: 'shares', icon: '🤝', t: L('Trovo dei soci: in cambio dei soldi, diventano un po\' proprietari', 'Find partners: in exchange for money, they become part-owners') },
      { k: 'loan', icon: '📜', t: L('Mi faccio prestare i soldi e li restituisco con gli interessi', 'Borrow the money and pay it back with interest') },
    ];
    return `
      <h2>${tr(L('Apri la tua pizzeria! 🍕', 'Open your own pizzeria! 🍕'))}</h2>
      <p>${tr(L('Hai una ricetta pazzesca, ma per aprire servono <b>10.000 €</b> (forno, tavoli, affitto). Come li trovi?', 'You have an amazing recipe, but opening costs <b>€10,000</b> (oven, tables, rent). How do you raise it?'))}</p>
      <div class="choices">${opts.map(o => `<button class="choice ${S.pizza.how === o.k ? 'selected' : ''}" data-how="${o.k}"><span class="emoji">${o.icon}</span><strong>${tr(o.t)}</strong></button>`).join('')}</div>
      ${S.pizza.how ? `<div class="callout fade-in">${S.pizza.how === 'shares'
        ? tr(L('Hai venduto <b>azioni</b>: 4 amici ti danno 10.000 € e ora possiedono il <b>40%</b> della pizzeria. Guadagni e perdite si dividono.', 'You sold <b>shares</b>: 4 friends give you €10,000 and now own <b>40%</b> of the pizzeria. Profits and losses are shared.'))
        : tr(L('Hai emesso un\'<b>obbligazione</b>: gli amici ti prestano 10.000 € al <b>5% l\'anno</b>. Ogni anno ricevono 500 € di interessi (la <b>cedola</b>), qualunque cosa succeda, e poi riavranno i 10.000 €.', 'You issued a <b>bond</b>: friends lend you €10,000 at <b>5% a year</b>. Each year they get €500 interest (the <b>coupon</b>), whatever happens, and later get their €10,000 back.'))}</div>` : ''}
      ${nav(!!S.pizza.how)}`;
  }

  function pizzaYear() {
    const P = S.pizza;
    const res = P.year === 'good' ? 20000 : P.year === 'bad' ? -5000 : null;
    return `
      <h2>${tr(L('Com\'è andato il primo anno? 📈📉', 'How did the first year go? 📈📉'))}</h2>
      <div class="row">
        ${btn(L('☀️ Anno d\'oro: +20.000 € di utili', '☀️ Golden year: +€20,000 profit'), P.year === 'good' ? 'primary' : '', 'data-year="good"')}
        ${btn(L('🌧️ Anno nero: −5.000 €', '🌧️ Bad year: −€5,000'), P.year === 'bad' ? 'primary' : '', 'data-year="bad"')}
      </div>
      ${res != null ? `<table class="sim fade-in" data-key="y${P.year}">
        <tr><th></th><th>🤝 ${tr(L('Soci (azioni)', 'Partners (shares)'))}</th><th>📜 ${tr(L('Prestatori (obblig.)', 'Lenders (bonds)'))}</th></tr>
        <tr><td>${tr(L('Ricevono', 'They get'))}</td><td><b>${res > 0 ? money(res * 0.4) : money(0)}</b><br><span class="small muted">${res > 0 ? tr(L('40% degli utili (dividendo)', '40% of profits (dividend)')) : tr(L('niente, e la loro quota vale meno', 'nothing, and their stake is worth less'))}</span></td>
          <td><b>${money(500)}</b><br><span class="small muted">${tr(L('la cedola, sempre uguale', 'the coupon, always the same'))}</span></td></tr>
      </table>
      <div class="callout">${tr(L('<b>Azioni</b>: guadagni di più se va bene, rischi di più se va male. <b>Obbligazioni</b>: guadagno più piccolo ma più stabile; il rischio è che l\'azienda fallisca e non restituisca i soldi.', '<b>Shares</b>: you earn more if it goes well, risk more if it goes badly. <b>Bonds</b>: smaller but steadier gain; the risk is the company fails and can\'t pay back.'))}</div>` : ''}
      ${nav(res != null)}`;
  }

  function basket() {
    const f = S.basket.failed;
    return `
      <h2>${tr(L('Fondi ed ETF: il cesto 🧺', 'Funds and ETFs: the basket 🧺'))}</h2>
      <p>${tr(L('Scegliere una sola azienda è difficile e rischioso. Un <b>fondo</b> mette insieme i soldi di tante persone e compra tante aziende. Un <b>ETF</b> è un fondo che si compra in borsa e spesso copia un <b>indice</b> (per esempio le 1.500 aziende più grandi del mondo), con costi bassi.', 'Picking one company is hard and risky. A <b>fund</b> pools many people\'s money and buys lots of companies. An <b>ETF</b> is a fund traded on the stock market that often copies an <b>index</b> (for example the world\'s 1,500 biggest companies), with low costs.'))}</p>
      <div class="twins">
        <div class="twin marco"><h4>🎯 ${tr(L('1 azione', '1 share'))}</h4><div class="pool one">${f != null ? '💥' : '🏢'}</div>
          ${f != null ? `<div class="amt" style="color:var(--ko)">−100%</div>` : ''}</div>
        <div class="twin anna" style="border-color:var(--ok)"><h4>🧺 ETF · 100 ${tr(L('aziende', 'companies'))}</h4>
          <div class="pool mini-pool">${Array.from({ length: 100 }, (_, i) => `<span>${i === f ? '💥' : '·'}</span>`).join('')}</div>
          ${f != null ? `<div class="amt" style="color:var(--ok-dark)">−1%</div>` : ''}</div>
      </div>
      ${btn(L('💥 Fai fallire un\'azienda', '💥 Make a company go bust'), 'primary block', `data-fail ${f != null ? 'disabled' : ''}`)}
      ${f != null ? `<div class="callout fade-in">${tr(L('Con una sola azione perdi tutto. Nel cesto da 100 aziende perdi circa l\'1%: le altre 99 vanno avanti. È la <b>diversificazione</b> (ne parliamo nella lezione 9).', 'With one share you lose everything. In the 100-company basket you lose about 1%: the other 99 carry on. That\'s <b>diversification</b> (more in lesson 9).'))}</div>` : ''}
      ${nav(f != null)}`;
  }

  function ladder() {
    const done = S.ladder.length === ASSETS.length;
    const right = done && S.ladder.every((k, i) => k === RIGHT_ORDER[i]);
    return `
      <h2>${tr(L('La scala del rischio 🪜', 'The risk ladder 🪜'))}</h2>
      <p>${tr(L('Tocca gli investimenti dal <b>meno rischioso</b> al <b>più rischioso</b>.', 'Tap the investments from <b>least risky</b> to <b>most risky</b>.'))}</p>
      <div class="ladder">${S.ladder.map((k, i) => { const a = ASSETS.find(x => x.k === k); return `<div class="rung fade-in ${done ? (k === RIGHT_ORDER[i] ? 'right' : 'wrong') : ''}"><b>${i + 1}</b> ${a.icon} ${tr(a.t)}</div>`; }).join('')}</div>
      <div class="choices">${ASSETS.filter(a => !S.ladder.includes(a.k)).map(a => `<button class="choice" data-rung="${a.k}"><span class="emoji">${a.icon}</span><strong>${tr(a.t)}</strong></button>`).join('')}</div>
      ${done ? `<div class="callout fade-in">${right ? '🎯 ' + tr(L('Perfetto!', 'Perfect!')) : tr(L('Ordine giusto: conto, obbligazioni, ETF, azione singola.', 'Right order: savings account, bonds, ETF, single share.'))}
        ${tr(L('Più sali, più il rendimento <b>atteso</b> nel lungo periodo è alto, ma anche gli alti e bassi. Nessun rendimento alto è garantito.', 'The higher you go, the higher the <b>expected</b> long-term return, but also the ups and downs. No high return is guaranteed.'))}</div>
        ${btn(L('Riprova', 'Try again'), '', 'data-reladder')}` : ''}
      ${nav(done)}`;
  }

  function simulate() {
    const years = 10, out = {};
    ASSETS.forEach(a => {
      let v = S.mix[a.k];
      const path = [v];
      for (let y = 0; y < years; y++) { v *= Math.max(0.1, 1 + a.mu + a.sd * gaussRandom()); path.push(v); }
      out[a.k] = path;
    });
    out.total = out.cash.map((_, i) => ASSETS.reduce((s, a) => s + out[a.k][i], 0));
    return out;
  }
  function portfolio() {
    const total = ASSETS.reduce((s, a) => s + S.mix[a.k], 0);
    const last = S.sims[S.sims.length - 1];
    const finals = S.sims.map(x => x.total[10]);
    return `
      <h2>${tr(L('Il tuo portafoglio virtuale 💼', 'Your virtual portfolio 💼'))}</h2>
      <p>${tr(L('Hai <b>1.000 € finti</b>. Dividili come vuoi e simula 10 anni.', 'You have <b>€1,000 of pretend money</b>. Split it however you like and simulate 10 years.'))}</p>
      <div class="left-pill ${total > 1000 ? 'over' : total === 1000 ? 'zero' : ''}">${total === 1000 ? '✅ 1.000 €' : total < 1000 ? tr(L(`Da investire: ${money(1000 - total)}`, `Left to invest: ${money(1000 - total)}`)) : tr(L(`Troppo: ${money(total - 1000)} in più`, `Too much: ${money(total - 1000)} over`))}</div>
      ${ASSETS.map(a => slider('mx-' + a.k, L(`${a.icon} ${tr(a.t)}`, `${a.icon} ${tr(a.t)}`), S.mix[a.k], 0, 1000, 50, money(S.mix[a.k]))).join('')}
      ${btn(last ? L('Simula altri 10 anni 🔄', 'Simulate another 10 years 🔄') : L('Simula 10 anni ▶️', 'Simulate 10 years ▶️'), 'primary block', `data-psim ${total === 1000 ? '' : 'disabled'}`)}
      ${last ? `<div data-key="ps${S.sims.length}" class="fade-in">
        <div class="legend">${ASSETS.map(a => `<span><i style="background:${a.color}"></i>${money(last[a.k][10])}</span>`).join('')}</div>
        ${lineChart({ series: ASSETS.map(a => ({ values: last[a.k], color: a.color })).concat([{ values: last.total, color: 'var(--ink)', dash: true }]), xLabels: [[0, '0'], [5, '5'], [10, '10 ' + tr(L('anni', 'yrs'))]] })}
        <div class="callout"><b>${tr(L('Totale', 'Total'))}: ${money(last.total[10])}</b>
          ${S.sims.length > 1 ? `<br><span class="small">${tr(L(`In ${S.sims.length} simulazioni: da ${money(Math.min(...finals))} a ${money(Math.max(...finals))}.`, `In ${S.sims.length} simulations: from ${money(Math.min(...finals))} to ${money(Math.max(...finals))}.`))}</span>` : ''}</div>
      </div>` : ''}
      <p class="small muted">${tr(L('Simulazione con rendimenti medi di esempio (conto 1%, obbligazioni 3%, azioni 7% l\'anno) e alti e bassi casuali. Non sono previsioni. In Italia per investire davvero serve essere maggiorenni o avere un genitore che apre il conto.', 'Simulation with example average returns (savings 1%, bonds 3%, shares 7% a year) and random ups and downs. Not a forecast. In Italy, to invest for real you must be 18 or have a parent open the account.'))}</p>
      ${nav(S.sims.length >= 2, S.sims.length >= 2 ? null : L('Simula almeno 2 volte', 'Simulate at least twice'))}`;
  }

  LessonKit.start({
    id: 8,
    state: S,
    concepts: CONCEPTS,
    reviewFrom: [6, 7],
    quizSize: 10,
    badge: { icon: '🍕', name: L('Socio della pizzeria', 'Pizzeria partner') },
    next: L('Rischio, diversificazione e truffe', 'Risk, diversification and scams'),
    nextHref: 'lesson-9.html',
    steps: [
      { key: 'hook', label: L('Gioco: apri la tua pizzeria', 'Game: open your pizzeria'), view: hook },
      { key: 'year', label: L('Azioni o obbligazioni?', 'Shares or bonds?'), view: pizzaYear },
      { key: 'basket', label: L('Fondi ed ETF', 'Funds and ETFs'), view: basket },
      { key: 'ladder', label: L('Rischio e rendimento', 'Risk and return'), view: ladder },
      { key: 'portfolio', label: L('Portafoglio virtuale', 'Virtual portfolio'), view: portfolio },
    ],
    clicks: {
      how: b => { S.pizza.how = b.dataset.how; },
      year: b => { S.pizza.year = b.dataset.year; },
      fail: () => { S.basket.failed = Math.floor(Math.random() * 100); },
      rung: b => { if (!S.ladder.includes(b.dataset.rung)) S.ladder.push(b.dataset.rung); },
      reladder: () => { S.ladder = []; },
      psim: () => { S.sims.push(simulate()); },
    },
    inputs: Object.fromEntries(ASSETS.map(a => ['mx-' + a.k, v => { S.mix[a.k] = v; }])),
  });
})();
