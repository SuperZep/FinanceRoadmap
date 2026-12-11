/*
 * Modulo 2 · Valutazione d'azienda
 * Gancio (quanto pagheresti un flusso perpetuo?) → costo del capitale (CAPM, WACC)
 * → calcolatore DCF con sensibilità → multipli dei comparabili → scenari e margine di sicurezza → ripasso → quiz.
 */
(function () {
  const { tr, money } = I18N;
  const { btn, slider, nav, L } = LessonKit;
  const { pct, fx, mln, eur } = Fin;

  const CONCEPTS = {
    'pv-value': L('valore = flussi futuri scontati', 'value = discounted future cash flows'),
    'wacc-capm': L('costo del capitale: CAPM e WACC', 'cost of capital: CAPM and WACC'),
    dcf: L('modello DCF e valore terminale', 'DCF model and terminal value'),
    multiples: L('multipli (P/E, EV/EBITDA)', 'multiples (P/E, EV/EBITDA)'),
    'safety-margin': L('scenari e margine di sicurezza', 'scenarios and margin of safety'),
    ddm: L('dividend discount model', 'dividend discount model'),
  };

  const S = {
    hook: null,
    k: { rf: 3, beta: 1.2, erp: 5, kd: 5, tax: 24, dw: 35 },
    v: { fcf0: 26, g1: 8, g2: 2, wacc: 8.5, nd: 200, sh: 30, px: 11 },
    mult: 'pe',
    scen: { bear: 25, base: 50, bull: 25 }, scenDone: false,
  };

  function hook() {
    const opts = [['50', 50000], ['100', 100000], ['1000', 1000000]];
    return `
      <h2>${tr(L('Quanto pagheresti? 🍋', 'How much would you pay? 🍋'))}</h2>
      <p>${tr(L('Un chiosco produce <b>10.000 € l\'anno di cassa, per sempre</b>, senza rischi né crescita. Ti accontenti di un rendimento del <b>10%</b> l\'anno. Quanto lo paghi al massimo?', 'A kiosk produces <b>€10,000 of cash a year, forever</b>, with no risk and no growth. You\'re happy with a <b>10%</b> annual return. What\'s the most you\'d pay?'))}</p>
      <div class="choices">${opts.map(([k, v]) => `<button class="choice ${S.hook === k ? 'selected' : ''}" data-hook="${k}"><strong>${money(v)}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in">${S.hook === '100' ? '✅ ' : ''}${tr(L('Valore di una rendita perpetua = flusso / rendimento richiesto = 10.000 / 0,10 = <b>100.000 €</b>. Pagando di più il tuo rendimento scende sotto il 10%. È l\'idea alla base di tutte le valutazioni: <b>un\'azienda vale i flussi di cassa futuri, scontati al costo del capitale</b>. Se i flussi crescono al tasso g: valore = flusso del prossimo anno / (r − g).', 'Value of a perpetuity = cash flow / required return = 10,000 / 0.10 = <b>€100,000</b>. Pay more and your return drops below 10%. That\'s the idea behind every valuation: <b>a company is worth its future cash flows, discounted at the cost of capital</b>. If the flows grow at rate g: value = next year\'s flow / (r − g).'))}</div>` : ''}
      ${nav(!!S.hook)}`;
  }

  function cost() {
    const k = S.k, ke = Fin.capm(k.rf / 100, k.beta, k.erp / 100);
    const w = Fin.wacc({ e: 100 - k.dw, d: k.dw, ke, kd: k.kd / 100, tax: k.tax / 100 });
    return `
      <h2>${tr(L('Il costo del capitale 🏷️', 'The cost of capital 🏷️'))}</h2>
      <p>${tr(L('Il tasso con cui scontiamo i flussi è il rendimento che gli investitori pretendono. Per gli azionisti si stima col <b>CAPM</b>; poi si fa la media pesata con il costo del debito (al netto delle tasse, perché gli interessi sono deducibili): il <b>WACC</b>.', 'The rate we discount cash flows at is the return investors demand. For shareholders we estimate it with the <b>CAPM</b>; then we take a weighted average with the cost of debt (after tax, because interest is deductible): the <b>WACC</b>.'))}</p>
      ${slider('k-rf', L('Tasso privo di rischio (titolo di Stato 10 anni)', 'Risk-free rate (10-year government bond)'), k.rf, 0, 6, 0.25, fx(k.rf, 2) + '%')}
      ${slider('k-beta', L('Beta dell\'azione', 'Equity beta'), k.beta, 0.4, 2, 0.05, fx(k.beta, 2))}
      ${slider('k-erp', L('Premio per il rischio azionario', 'Equity risk premium'), k.erp, 3, 8, 0.25, fx(k.erp, 2) + '%')}
      ${slider('k-kd', L('Costo del debito (prima delle tasse)', 'Pre-tax cost of debt'), k.kd, 1, 10, 0.25, fx(k.kd, 2) + '%')}
      ${slider('k-dw', L('Peso del debito D/(D+E)', 'Debt weight D/(D+E)'), k.dw, 0, 70, 5, fx(k.dw, 2) + '%')}
      <div class="formula">ke = rf + β × ERP = ${fx(k.rf, 2)}% + ${fx(k.beta, 2)} × ${fx(k.erp, 2)}% = ${pct(ke, 2)}
WACC = E/V × ke + D/V × kd × (1 − t) = ${pct(w, 2)}</div>
      <div class="callout">${tr(L('Nota come il <b>beta</b> pesa: un\'azione che oscilla molto più del mercato paga un premio più alto. E più debito abbassa il WACC solo fino a un certo punto: oltre, il rischio di fallimento fa salire sia ke sia kd.', 'Notice how much <b>beta</b> matters: a share that swings much more than the market pays a higher premium. More debt lowers WACC only up to a point: beyond it, bankruptcy risk pushes up both ke and kd.'))}</div>
      <details class="deep"><summary>${tr(L('Approfondimento: da dove viene il beta?', 'Deep dive: where does beta come from?'))}</summary>
        <p>${tr(L('Il beta è la pendenza della regressione dei rendimenti dell\'azione su quelli del mercato (covarianza / varianza del mercato). β = 1 si muove come il mercato, β = 1,5 amplifica del 50%. Il CAPM dice che si viene pagati solo per il rischio <b>sistematico</b> (beta), non per quello specifico, che si può eliminare diversificando (modulo 5).', 'Beta is the slope of the regression of the share\'s returns on the market\'s (covariance / market variance). β = 1 moves with the market, β = 1.5 amplifies by 50%. CAPM says you are only paid for <b>systematic</b> risk (beta), not for company-specific risk, which you can diversify away (module 5).'))}</p></details>
      ${nav(true)}`;
  }

  function dcfView() {
    const v = S.v;
    const run = (wacc, g2) => Fin.dcf({ fcf0: v.fcf0, g1: v.g1 / 100, years: 5, g2: g2 / 100, wacc: wacc / 100, netDebt: v.nd, shares: v.sh });
    const r = run(v.wacc, v.g2);
    const mos = r.perShare / v.px - 1;
    const ws = [-1, -0.5, 0, 0.5, 1].map(d => +(v.wacc + d).toFixed(2));
    const gs = [-1, -0.5, 0, 0.5, 1].map(d => +(v.g2 + d).toFixed(2));
    const cell = (w, g) => { const x = run(w, g).perShare; const rel = x / v.px - 1; const c = rel > 0.2 ? '#c9f2dc' : rel > 0 ? '#e7f8ee' : rel > -0.2 ? '#fdeceb' : '#f9cfcb'; return `<td class="${w === v.wacc && g === v.g2 ? 'cur' : ''}" style="background:${c}">${isFinite(x) ? fx(x, 1) : '—'}</td>`; };
    return `
      <h2>${tr(L('Il tuo calcolatore DCF 🧮', 'Your DCF calculator 🧮'))}</h2>
      <p>${tr(L('Valutiamo Alfa Bike (modulo 1): 5 anni di previsioni esplicite, poi un <b>valore terminale</b> con crescita costante. Il prezzo in borsa è', 'Let\'s value Alfa Bike (module 1): 5 years of explicit forecasts, then a <b>terminal value</b> with constant growth. The share price is'))} <b>${eur(v.px, 2)}</b>.</p>
      ${slider('v-fcf0', L('Free cash flow attuale', 'Current free cash flow'), v.fcf0, 5, 60, 1, mln(v.fcf0))}
      ${slider('v-g1', L('Crescita FCF anni 1-5', 'FCF growth years 1-5'), v.g1, -5, 25, 1, fx(v.g1, 2) + '%')}
      ${slider('v-g2', L('Crescita perpetua (dopo l\'anno 5)', 'Perpetual growth (after year 5)'), v.g2, 0, 4, 0.5, fx(v.g2, 2) + '%')}
      ${slider('v-wacc', 'WACC', v.wacc, 6, 13, 0.5, fx(v.wacc, 2) + '%')}
      <table class="fs"><tr><th>${tr(L('Anno', 'Year'))}</th>${r.flows.map(f => `<th>${f.t}</th>`).join('')}<th>TV</th></tr>
        <tr><td>FCF</td>${r.flows.map(f => `<td class="n">${fx(f.fcf, 1)}</td>`).join('')}<td class="n">${fx(r.tv, 0)}</td></tr>
        <tr><td>${tr(L('Valore attuale', 'Present value'))}</td>${r.flows.map(f => `<td class="n">${fx(f.pv, 1)}</td>`).join('')}<td class="n">${fx(r.pvTv, 0)}</td></tr></table>
      <div class="kpis">
        <div class="kpi"><b>${mln(r.ev)}</b><span>${tr(L('Enterprise value', 'Enterprise value'))}</span></div>
        <div class="kpi"><b>${mln(r.equity)}</b><span>${tr(L('Equity (EV − debito netto 200)', 'Equity (EV − net debt 200)'))}</span></div>
        <div class="kpi ${mos > 0 ? 'good' : 'bad'}"><b>${eur(r.perShare, 2)}</b><span>${tr(L('Valore per azione (30 M azioni)', 'Value per share (30M shares)'))}</span></div>
        <div class="kpi ${mos > 0.25 ? 'good' : mos < 0 ? 'bad' : ''}"><b>${pct(mos, 0)}</b><span>${tr(L('Sconto (+) o premio (−) vs prezzo', 'Upside (+) or downside (−) vs price'))}</span></div>
        <div class="kpi ${r.tvShare > 0.75 ? 'bad' : ''}"><b>${pct(r.tvShare, 0)}</b><span>${tr(L('Peso del valore terminale', 'Terminal value share'))}</span></div>
      </div>
      <h4>${tr(L('Sensibilità: valore per azione (€)', 'Sensitivity: value per share (€)'))}</h4>
      <table class="heat"><tr><th>WACC ↓ / g →</th>${gs.map(g => `<th>${fx(g, 1)}%</th>`).join('')}</tr>
        ${ws.map(w => `<tr><th>${fx(w, 1)}%</th>${gs.map(g => cell(w, g)).join('')}</tr>`).join('')}</table>
      <div class="callout">${tr(L('Due lezioni: 1) spesso oltre il 60-70% del valore sta nel <b>valore terminale</b>, cioè in ipotesi lontanissime; 2) mezzo punto di WACC o di crescita sposta il risultato di parecchio. Un DCF non dà "il" prezzo giusto: dà un <b>intervallo</b>, e ti obbliga a scrivere le tue ipotesi.', 'Two lessons: 1) often over 60-70% of the value sits in the <b>terminal value</b>, i.e. in very distant assumptions; 2) half a point of WACC or growth moves the result a lot. A DCF doesn\'t give "the" right price: it gives a <b>range</b>, and forces you to write down your assumptions.'))}</div>
      <details class="deep"><summary>${tr(L('Approfondimento: il dividend discount model', 'Deep dive: the dividend discount model'))}</summary>
        <p>${tr(L('Per banche e assicurazioni (dove il "debito" è materia prima) si scontano i dividendi invece dei FCF, al costo dell\'equity: P = D₁ / (ke − g) (modello di Gordon). Esempio: dividendo atteso 2 €, ke 9%, g 3% → 2 / 0,06 = 33,3 €. Regola d\'oro in entrambi i modelli: g perpetua mai sopra la crescita nominale di lungo periodo dell\'economia (2-3%).', 'For banks and insurers (where "debt" is raw material) you discount dividends instead of FCF, at the cost of equity: P = D₁ / (ke − g) (Gordon model). Example: expected dividend €2, ke 9%, g 3% → 2 / 0.06 = €33.3. Golden rule in both models: perpetual g never above the economy\'s long-run nominal growth (2-3%).'))}</p></details>
      ${nav(true)}`;
  }

  const PEERS = [
    { n: 'Velo Group', pe: 9, ev: 5.5 }, { n: 'E-Ride AG', pe: 12.5, ev: 7 }, { n: 'Pedal Corp', pe: 10, ev: 6 },
  ];
  function multiples() {
    const ni = 36.5, ebitda = 90, nd = 200, sh = 30;
    const vals = PEERS.map(p => S.mult === 'pe' ? p.pe * ni / sh : (p.ev * ebitda - nd) / sh);
    const med = vals.slice().sort((a, b) => a - b)[1];
    return `
      <h2>${tr(L('I multipli dei comparabili 🪞', 'Peer multiples 🪞'))}</h2>
      <p>${tr(L('Il metodo più usato in pratica: guardare a quanto il mercato prezza aziende simili. Alfa Bike ha utile netto 36,5 M€, EBITDA 90 M€, debito netto 200 M€, 30 M azioni.', 'The most used method in practice: look at how the market prices similar companies. Alfa Bike has net income €36.5M, EBITDA €90M, net debt €200M, 30M shares.'))}</p>
      <div class="seg-btns">${btn('P/E', S.mult === 'pe' ? 'primary' : '', 'data-mult="pe"')}${btn('EV/EBITDA', S.mult === 'ev' ? 'primary' : '', 'data-mult="ev"')}</div>
      <table class="fs"><tr><th>${tr(L('Comparabile', 'Peer'))}</th><th>${S.mult === 'pe' ? 'P/E' : 'EV/EBITDA'}</th><th>${tr(L('Prezzo implicito Alfa', 'Implied Alfa price'))}</th></tr>
        ${PEERS.map((p, i) => `<tr><td>${p.n}</td><td class="n">${fx(S.mult === 'pe' ? p.pe : p.ev, 1)}x</td><td class="n">${eur(vals[i], 2)}</td></tr>`).join('')}
        <tr class="tot"><td>${tr(L('Mediana', 'Median'))}</td><td></td><td class="n">${eur(med, 2)}</td></tr></table>
      <div class="formula">${S.mult === 'pe' ? `P/E: ${tr(L('prezzo', 'price'))} = P/E × ${tr(L('utile per azione', 'earnings per share'))} (36,5 / 30 = 1,22 €)` : `EV/EBITDA: EV = ${tr(L('multiplo', 'multiple'))} × 90; equity = EV − 200; ${tr(L('prezzo', 'price'))} = equity / 30`}</div>
      <div class="callout">${tr(L('<b>EV/EBITDA</b> confronta aziende con debiti diversi (guarda tutta l\'azienda); il <b>P/E</b> guarda solo agli azionisti ed è influenzato dalla leva. I multipli sono veloci ma "relativi": se tutto il settore è sopravvalutato, lo sarà anche la tua stima. Per questo si incrociano con il DCF.', '<b>EV/EBITDA</b> compares companies with different debt (it looks at the whole firm); <b>P/E</b> looks only at shareholders and is affected by leverage. Multiples are quick but "relative": if the whole sector is overvalued, so will your estimate be. That\'s why you cross-check them with a DCF.'))}</div>
      ${nav(true)}`;
  }

  const SC = { bear: { v: 7, t: L('🐻 Pessimista: crescita 0%, margini in calo', '🐻 Bear: 0% growth, shrinking margins') },
    base: { v: 11, t: L('⚖️ Base: il tuo DCF', '⚖️ Base: your DCF') },
    bull: { v: 17, t: L('🐂 Ottimista: leader europeo delle e-bike', '🐂 Bull: Europe\'s e-bike leader') } };
  function scenarios() {
    const p = S.scen, tot = p.bear + p.base + p.bull;
    const ev = tot ? (p.bear * SC.bear.v + p.base * SC.base.v + p.bull * SC.bull.v) / tot : 0;
    const px = S.v.px, mos = 1 - px / ev;
    return `
      <h2>${tr(L('Scenari e margine di sicurezza 🛟', 'Scenarios and margin of safety 🛟'))}</h2>
      <p>${tr(L('I professionisti non scommettono su un solo numero: costruiscono scenari, danno una probabilità a ciascuno e comprano solo con un <b>margine di sicurezza</b>, cioè quando il prezzo è ben sotto il valore stimato (Benjamin Graham).', 'Professionals don\'t bet on a single number: they build scenarios, give each a probability and buy only with a <b>margin of safety</b>, i.e. when the price is well below estimated value (Benjamin Graham).'))}</p>
      ${['bear', 'base', 'bull'].map(k => slider('sc-' + k, L(`${tr(SC[k].t)} → ${eur(SC[k].v, 0)}`, `${tr(SC[k].t)} → ${eur(SC[k].v, 0)}`), p[k], 0, 100, 5, fx(p[k], 2) + '%')).join('')}
      <div class="left-pill ${tot === 100 ? 'zero' : 'over'}">${tr(L('Somma probabilità', 'Sum of probabilities'))}: ${tot}%</div>
      <div class="kpis">
        <div class="kpi"><b>${eur(ev, 2)}</b><span>${tr(L('Valore atteso', 'Expected value'))}</span></div>
        <div class="kpi"><b>${eur(px, 2)}</b><span>${tr(L('Prezzo di mercato', 'Market price'))}</span></div>
        <div class="kpi ${mos > 0.25 ? 'good' : mos < 0 ? 'bad' : ''}"><b>${pct(mos, 0)}</b><span>${tr(L('Margine di sicurezza', 'Margin of safety'))}</span></div>
      </div>
      ${tot === 100 ? `<div class="callout">${tr(mos > 0.25
        ? L('Margine sopra il 25%: per molti value investor è una zona interessante, a patto che le ipotesi reggano. Nota anche il caso pessimista: quanto perderesti?', 'Margin above 25%: for many value investors that\'s interesting territory, provided the assumptions hold. Look at the bear case too: how much would you lose?')
        : L('Margine sottile o negativo: anche se l\'azienda è ottima, a questo prezzo l\'errore di stima non è coperto. Un\'ottima azienda può essere un pessimo investimento se la paghi troppo.', 'Thin or negative margin: even if the company is great, at this price your estimation error isn\'t covered. A great company can be a bad investment if you overpay.'))}</div>` : ''}
      ${nav(tot === 100, tot === 100 ? null : L('Le probabilità devono fare 100%', 'Probabilities must add up to 100%'))}`;
  }

  LessonKit.start({
    id: 2, unit: PRO_UNIT, state: S, concepts: CONCEPTS,
    prevHref: 'modulo-1.html',
    reviewFrom: [1],
    quizSize: 8,
    badge: { icon: '🧮', name: L('Valutatore DCF', 'DCF valuer') },
    next: L('Obbligazioni avanzate', 'Advanced fixed income'),
    nextHref: 'modulo-3.html',
    steps: [
      { key: 'hook', label: L('Quanto vale?', 'What is it worth?'), view: hook },
      { key: 'cost', label: L('CAPM e WACC', 'CAPM and WACC'), view: cost },
      { key: 'dcf', label: L('Calcolatore DCF', 'DCF calculator'), view: dcfView },
      { key: 'mult', label: L('Multipli', 'Multiples'), view: multiples },
      { key: 'scen', label: L('Scenari', 'Scenarios'), view: scenarios },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      mult: b => { S.mult = b.dataset.mult; },
    },
    inputs: Object.assign(
      Object.fromEntries(Object.keys(S.k).map(k => ['k-' + k, v => { S.k[k] = v; }])),
      Object.fromEntries(Object.keys(S.v).map(k => ['v-' + k, v => { S.v[k] = v; }])),
      Object.fromEntries(['bear', 'base', 'bull'].map(k => ['sc-' + k, v => { S.scen[k] = v; }])),
    ),
  });
})();
