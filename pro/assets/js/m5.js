/*
 * Modulo 5 · Teoria del portafoglio
 * Gancio (correlazione −1) → frontiera a 2 asset → frontiera a 3 asset, portafoglio tangente e CML
 * → CAPM, beta e security market line → fattori e smart beta → ripasso → quiz.
 */
(function () {
  const { tr } = I18N;
  const { btn, slider, nav, L } = LessonKit;
  const { pct, fx } = Fin;

  const CONCEPTS = {
    correlation: L('correlazione e diversificazione', 'correlation and diversification'),
    frontier: L('frontiera efficiente di Markowitz', 'Markowitz efficient frontier'),
    'sharpe-cml': L('portafoglio tangente, Sharpe e CML', 'tangency portfolio, Sharpe and CML'),
    'capm-beta': L('CAPM, beta e alfa', 'CAPM, beta and alpha'),
    factors: L('modelli fattoriali e smart beta', 'factor models and smart beta'),
  };

  const S = {
    hook: null,
    two: { muA: 7, sdA: 16, muB: 3, sdB: 6, rho: 0.2, w: 60 },
    three: { w1: 80, w2: 10, rf: 2 },
    sml: null,
    factor: null,
  };
  const P = v => pct(v / 100, 0);

  function hook() {
    const opts = [['20', '20%'], ['10', '10%'], ['0', '0%']];
    return `
      <h2>${tr(L('L\'unico pasto gratis 🍽️', 'The only free lunch 🍽️'))}</h2>
      <p>${tr(L('Un\'azienda di ombrelli e una di creme solari: entrambe rendono in media il 10% con una volatilità del 20%, ma quando piove la prima guadagna e la seconda perde, e viceversa (correlazione = −1). Metti 50% in ciascuna. Qual è la volatilità del portafoglio?', 'An umbrella company and a sunscreen company: both return 10% on average with 20% volatility, but when it rains the first gains and the second loses, and vice versa (correlation = −1). You put 50% in each. What\'s the portfolio volatility?'))}</p>
      <div class="choices">${opts.map(([k, t]) => `<button class="choice ${S.hook === k ? 'selected' : ''}" data-hook="${k}"><strong>${t}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in">${S.hook === '0' ? '✅ ' : ''}${tr(L('<b>Zero</b>: le oscillazioni si cancellano e resta il 10% di rendimento. Nella realtà la correlazione perfetta negativa non esiste, ma il principio vale: il rischio di un portafoglio è <b>meno</b> della media dei rischi, se gli asset non si muovono insieme. Harry Markowitz (Nobel 1990) lo chiamò "l\'unico pasto gratis della finanza".', '<b>Zero</b>: the swings cancel out and the 10% return remains. In reality perfect negative correlation doesn\'t exist, but the principle holds: a portfolio\'s risk is <b>less</b> than the average of the risks, if the assets don\'t move together. Harry Markowitz (Nobel 1990) called it "the only free lunch in finance".'))}</div>` : ''}
      <div class="formula">σ²p = w²A σ²A + w²B σ²B + 2 wA wB ρ σA σB</div>
      ${nav(!!S.hook)}`;
  }

  function two() {
    const t = S.two, A = { mu: t.muA, sd: t.sdA }, B = { mu: t.muB, sd: t.sdB };
    const fr = Fin.frontier2(A, B, t.rho, 50);
    const cur = Fin.portStats([t.w / 100, 1 - t.w / 100], [A, B], [[1, t.rho], [t.rho, 1]]);
    const mv = fr.reduce((m, p) => p.sd < m.sd ? p : m, fr[0]);
    return `
      <h2>${tr(L('La frontiera con due asset 📈', 'The two-asset frontier 📈'))}</h2>
      <p>${tr(L('Azioni (A) e obbligazioni (B). Ogni punto della curva è un mix diverso. Cambia la <b>correlazione</b> e guarda la curva piegarsi a sinistra: meno rischio a parità di rendimento.', 'Shares (A) and bonds (B). Each point on the curve is a different mix. Change the <b>correlation</b> and watch the curve bend left: less risk for the same return.'))}</p>
      ${slider('t-rho', L('Correlazione ρ', 'Correlation ρ'), t.rho, -1, 1, 0.05, fx(t.rho, 2))}
      ${slider('t-w', L('Peso delle azioni', 'Weight in shares'), t.w, 0, 100, 5, fx(t.w, 2) + '%')}
      <details class="deep"><summary>${tr(L('Cambia le ipotesi dei due asset', 'Change the two assets\' assumptions'))}</summary>
        ${slider('t-muA', L('A: rendimento atteso', 'A: expected return'), t.muA, 2, 12, 0.5, fx(t.muA, 2) + '%')}
        ${slider('t-sdA', L('A: volatilità', 'A: volatility'), t.sdA, 5, 30, 1, fx(t.sdA, 2) + '%')}
        ${slider('t-muB', L('B: rendimento atteso', 'B: expected return'), t.muB, 0, 8, 0.5, fx(t.muB, 2) + '%')}
        ${slider('t-sdB', L('B: volatilità', 'B: volatility'), t.sdB, 1, 20, 1, fx(t.sdB, 2) + '%')}</details>
      ${xyChart({ series: [{ pts: fr.map(p => [p.sd, p.mu]), color: 'var(--brand)' }],
        dots: [{ x: t.sdB, y: t.muB, color: '#9aa3b5', r: 5, label: 'B' }, { x: t.sdA, y: t.muA, color: '#9aa3b5', r: 5, label: 'A' }, { x: mv.sd, y: mv.mu, color: '#f5b301', r: 5, label: 'min σ' }, { x: cur.sd, y: cur.mu, color: 'var(--ink)', label: t.w + '/' + (100 - t.w) }],
        xFmt: v => v + '%', yFmt: v => fx(v, 1) + '%', xTitle: tr(L('rischio (volatilità)', 'risk (volatility)')), yTitle: tr(L('rendimento atteso', 'expected return')), xMin: 0 })}
      <div class="kpis"><div class="kpi"><b>${fx(cur.mu, 2)}%</b><span>${tr(L('Rendimento atteso', 'Expected return'))}</span></div>
        <div class="kpi"><b>${fx(cur.sd, 2)}%</b><span>${tr(L('Volatilità', 'Volatility'))}</span></div>
        <div class="kpi"><b>${P(mv.w * 100)}</b><span>${tr(L('Azioni nel portafoglio a varianza minima', 'Shares in the minimum-variance portfolio'))}</span></div></div>
      <div class="callout">${tr(L('La parte della curva <b>sopra</b> il punto giallo è la frontiera efficiente: lì non esiste un portafoglio con più rendimento e meno rischio. I mix sotto il punto giallo sono "dominati". Nota che con correlazione bassa aggiungere un po\' di azioni a un portafoglio tutto obbligazionario può persino <b>ridurre</b> il rischio.', 'The part of the curve <b>above</b> the yellow dot is the efficient frontier: there no portfolio has more return and less risk. Mixes below the yellow dot are "dominated". Note that with low correlation, adding some shares to an all-bond portfolio can even <b>reduce</b> risk.'))}</div>
      ${nav(true)}`;
  }

  const A3 = [{ k: 'eq', n: L('Azioni globali', 'Global shares'), mu: 7, sd: 16, c: '#0b6e99' }, { k: 'bd', n: L('Obbligazioni', 'Bonds'), mu: 3, sd: 6, c: '#17b26a' }, { k: 'au', n: L('Oro', 'Gold'), mu: 4, sd: 15, c: '#f5b301' }];
  const C3 = [[1, 0.2, 0.05], [0.2, 1, 0.3], [0.05, 0.3, 1]];
  let cloudCache = null;
  function three() {
    const t = S.three, rf = t.rf;
    if (!cloudCache) cloudCache = Fin.cloud3(A3, C3, 20);
    const best = cloudCache.reduce((m, p) => Fin.sharpe(p.mu, p.sd, rf) > Fin.sharpe(m.mu, m.sd, rf) ? p : m, cloudCache[0]);
    const w3 = Math.max(0, 100 - t.w1 - t.w2);
    const ok = t.w1 + t.w2 <= 100;
    const cur = Fin.portStats([t.w1 / 100, t.w2 / 100, w3 / 100], A3, C3);
    const shB = Fin.sharpe(best.mu, best.sd, rf), shC = Fin.sharpe(cur.mu, cur.sd, rf);
    const cml = [[0, rf], [20, rf + shB * 20]];
    return `
      <h2>${tr(L('Tre asset, il portafoglio tangente e la CML 🎯', 'Three assets, the tangency portfolio and the CML 🎯'))}</h2>
      <p>${tr(L('Ogni puntino è un portafoglio possibile con azioni, obbligazioni e oro. Se esiste un\'attività senza rischio (rf), il portafoglio migliore è quello con lo <b>Sharpe ratio</b> più alto: il <b>portafoglio tangente</b>. Combinandolo con rf si ottiene la <b>Capital Market Line</b>: chi vuole meno rischio aggiunge liquidità, non cambia il mix.', 'Each dot is a possible portfolio of shares, bonds and gold. If a risk-free asset (rf) exists, the best portfolio is the one with the highest <b>Sharpe ratio</b>: the <b>tangency portfolio</b>. Combining it with rf gives the <b>Capital Market Line</b>: whoever wants less risk adds cash, without changing the mix.'))}</p>
      ${slider('h-w1', L('Azioni', 'Shares'), t.w1, 0, 100, 5, fx(t.w1, 2) + '%')}
      ${slider('h-w2', L('Obbligazioni', 'Bonds'), t.w2, 0, 100, 5, fx(t.w2, 2) + '%')}
      <div class="left-pill ${ok ? 'zero' : 'over'}">${ok ? `${tr(L('Oro', 'Gold'))}: ${w3}%` : tr(L('Azioni + obbligazioni superano il 100%', 'Shares + bonds exceed 100%'))}</div>
      ${slider('h-rf', L('Tasso privo di rischio', 'Risk-free rate'), t.rf, 0, 4, 0.25, fx(t.rf, 2) + '%')}
      ${xyChart({ series: [{ pts: cloudCache.map(p => [p.sd, p.mu]), color: '#9fb2c6', cloud: true }, { pts: cml, color: '#e4572e', dash: true, width: 2 }],
        dots: [{ x: best.sd, y: best.mu, color: '#e4572e', label: tr(L('tangente', 'tangency')) }].concat(ok ? [{ x: cur.sd, y: cur.mu, color: 'var(--ink)', label: tr(L('tu', 'you')) }] : []),
        xFmt: v => v + '%', yFmt: v => fx(v, 1) + '%', xTitle: tr(L('volatilità', 'volatility')), yTitle: tr(L('rendimento atteso', 'expected return')), xMin: 0, xMax: 17, yMin: Math.min(rf, 2.5), yMax: 7.5 })}
      <div class="kpis">
        <div class="kpi"><b>${A3.map((a, i) => `${Math.round(best.w[i] * 100)}%`).join(' / ')}</b><span>${tr(L('Tangente: azioni / obblig. / oro', 'Tangency: shares / bonds / gold'))}</span></div>
        <div class="kpi"><b>${fx(shB, 2)}</b><span>${tr(L('Sharpe del tangente', 'Tangency Sharpe'))}</span></div>
        ${ok ? `<div class="kpi ${shC >= shB - 0.02 ? 'good' : ''}"><b>${fx(shC, 2)}</b><span>${tr(L('Il tuo Sharpe', 'Your Sharpe'))} (${fx(cur.mu, 1)}% / ${fx(cur.sd, 1)}%)</span></div>` : ''}
      </div>
      <div class="formula">Sharpe = (Rp − rf) / σp</div>
      <details class="deep"><summary>${tr(L('Approfondimento: i limiti di Markowitz', 'Deep dive: the limits of Markowitz'))}</summary>
        <p>${tr(L('L\'ottimizzazione è molto sensibile ai rendimenti attesi, che nessuno conosce: piccoli errori producono portafogli estremi ("massimizzatori di errori"). E le correlazioni salgono proprio nelle crisi, quando la diversificazione servirebbe di più. Per questo i professionisti mettono vincoli ai pesi, usano stime "ristrette" (Black-Litterman) o approcci come il <b>risk parity</b>, che pesa gli asset in base al rischio invece che al rendimento atteso.', 'Optimisation is very sensitive to expected returns, which nobody knows: small errors produce extreme portfolios ("error maximisers"). And correlations rise precisely in crises, when diversification is needed most. So professionals constrain weights, use "shrunk" estimates (Black-Litterman) or approaches like <b>risk parity</b>, which weights assets by risk rather than expected return.'))}</p></details>
      ${nav(ok)}`;
  }

  const STOCKS = [
    { k: 'u', n: 'Utility Srl', beta: 0.5, er: 6.5 }, { k: 'b', n: 'Banca Uno', beta: 1.3, er: 8.5 },
    { k: 't', n: 'TechNova', beta: 1.6, er: 12.5 }, { k: 'f', n: 'FoodCo', beta: 0.8, er: 6.0 },
  ];
  function sml() {
    const rf = 3, mrp = 5, sel = STOCKS.find(s => s.k === S.sml);
    const line = [[0, rf], [2, rf + 2 * mrp]];
    const req = s => rf + s.beta * mrp;
    return `
      <h2>${tr(L('CAPM e security market line 📏', 'CAPM and the security market line 📏'))}</h2>
      <p>${tr(L('Il CAPM (modulo 2) dice quanto <b>dovrebbe</b> rendere un\'azione dato il suo beta: rf 3%, premio di mercato 5%. Se un analista si aspetta di più, la differenza è l\'<b>alfa</b>: l\'azione sta sopra la linea ed è (forse) sottovalutata. Tocca un\'azione.', 'CAPM (module 2) says how much a share <b>should</b> return given its beta: rf 3%, market premium 5%. If an analyst expects more, the gap is <b>alpha</b>: the share sits above the line and is (perhaps) undervalued. Tap a share.'))}</p>
      ${xyChart({ series: [{ pts: line, color: 'var(--brand)' }], dots: STOCKS.map(s => ({ x: s.beta, y: s.er, color: s.k === S.sml ? 'var(--ink)' : (s.er > req(s) ? '#17b26a' : '#e4572e'), label: s.n })).concat([{ x: 1, y: rf + mrp, color: '#9aa3b5', r: 4, label: tr(L('mercato', 'market')) }]),
        xFmt: v => fx(v, 1), yFmt: v => v + '%', xTitle: 'beta', yTitle: tr(L('rendimento atteso', 'expected return')), xMin: 0, xMax: 2, yMin: 2, yMax: 14 })}
      <div class="seg-btns">${STOCKS.map(s => btn(s.n, S.sml === s.k ? 'primary' : '', `data-sml="${s.k}"`)).join('')}</div>
      ${sel ? `<div class="callout fade-in" data-key="s${sel.k}"><b>${sel.n}</b>: beta ${fx(sel.beta, 1)} → ${tr(L('rendimento richiesto', 'required return'))} ${fx(req(sel), 1)}%; ${tr(L('atteso dall\'analista', 'analyst expects'))} ${fx(sel.er, 1)}% → <b>alfa ${sel.er - req(sel) > 0 ? '+' : ''}${fx(sel.er - req(sel), 1)}%</b>. ${tr(sel.er > req(sel)
        ? L('Sopra la linea: rende più di quanto il suo rischio sistematico richieda.', 'Above the line: it returns more than its systematic risk requires.')
        : L('Sotto la linea: per il rischio che porta, rende troppo poco.', 'Below the line: for the risk it carries, it returns too little.'))}</div>` : ''}
      ${nav(!!S.sml)}`;
  }

  const FACTORS = {
    value: { icon: '💎', t: L('Value', 'Value'), d: L('Azioni "a sconto" (P/E o prezzo/valore contabile bassi). Premio storico positivo nel lungo periodo, ma con lunghi anni negativi: tra il 2010 e il 2020 il value ha sottoperformato molto.', '"Cheap" shares (low P/E or price/book). A positive long-run historical premium, but with long losing stretches: between 2010 and 2020 value lagged badly.') },
    mom: { icon: '🚀', t: L('Momentum', 'Momentum'), d: L('Azioni salite di più negli ultimi 6-12 mesi tendono a continuare a salire per un po\'. Premio forte ma soggetto a crolli improvvisi quando il mercato gira (es. 2009).', 'Shares that rose most over the last 6-12 months tend to keep rising for a while. A strong premium but prone to sudden crashes when the market turns (e.g. 2009).') },
    qual: { icon: '🏅', t: L('Quality', 'Quality'), d: L('Aziende con ROE/ROIC alti, utili stabili e poco debito (modulo 1). Tende a difendersi meglio nelle crisi.', 'Companies with high ROE/ROIC, stable earnings and little debt (module 1). Tends to hold up better in crises.') },
    size: { icon: '🐭', t: L('Size', 'Size'), d: L('Le piccole società hanno storicamente reso un po\' di più delle grandi, ma il premio è debole e molto discusso dopo gli anni \'80.', 'Small companies have historically returned a bit more than large ones, but the premium is weak and much debated since the 1980s.') },
    lowvol: { icon: '🧘', t: L('Bassa volatilità', 'Low volatility'), d: L('Paradosso: le azioni meno volatili hanno reso storicamente quasi come le altre, con meno rischio. Contraddice il CAPM semplice.', 'Paradox: less volatile shares have historically returned almost as much as others, with less risk. It contradicts simple CAPM.') },
  };
  function factors() {
    const f = S.factor && FACTORS[S.factor];
    return `
      <h2>${tr(L('Fattori e smart beta 🧩', 'Factors and smart beta 🧩'))}</h2>
      <p>${tr(L('Il CAPM usa un solo fattore (il mercato). Fama e French (1993) ne aggiunsero altri: alcune caratteristiche delle azioni spiegano parte dei rendimenti. Gli ETF "smart beta" pesano le azioni secondo questi fattori invece che per capitalizzazione. Tocca un fattore.', 'CAPM uses a single factor (the market). Fama and French (1993) added more: some share characteristics explain part of returns. "Smart beta" ETFs weight shares by these factors instead of by market cap. Tap a factor.'))}</p>
      <div class="choices">${Object.entries(FACTORS).map(([k, v]) => `<button class="choice ${S.factor === k ? 'selected' : ''}" data-factor="${k}"><span class="emoji">${v.icon}</span><strong>${tr(v.t)}</strong></button>`).join('')}</div>
      ${f ? `<div class="callout fade-in" data-key="f${S.factor}">${tr(f.d)}</div>` : ''}
      <div class="formula">R − rf = α + β_mkt (Rm − rf) + β_val·HML + β_size·SMB + β_mom·MOM + ε</div>
      <details class="deep"><summary>${tr(L('Approfondimento: è alfa o è fattore?', 'Deep dive: is it alpha or a factor?'))}</summary>
        <p>${tr(L('Molti gestori "attivi" che sembrano battere il mercato in realtà sono esposti a fattori (es. small cap value). Con una regressione fattoriale l\'alfa spesso sparisce: e i fattori si comprano con ETF a costi bassi. Il vero alfa, al netto di fattori e costi, è raro.', 'Many "active" managers who seem to beat the market are really exposed to factors (e.g. small-cap value). With a factor regression the alpha often vanishes: and factors can be bought via low-cost ETFs. True alpha, net of factors and costs, is rare.'))}</p></details>
      ${nav(!!S.factor)}`;
  }

  LessonKit.start({
    id: 5, unit: PRO_UNIT, state: S, concepts: CONCEPTS,
    prevHref: 'modulo-4.html', reviewFrom: [3, 4], quizSize: 8,
    badge: { icon: '🎯', name: L('Costruttore di frontiere', 'Frontier builder') },
    next: L('Misurare rischio e performance', 'Measuring risk and performance'), nextHref: 'modulo-6.html',
    steps: [
      { key: 'hook', label: L('Il pasto gratis', 'The free lunch'), view: hook },
      { key: 'two', label: L('Frontiera a 2 asset', 'Two-asset frontier'), view: two },
      { key: 'three', label: L('Tangente e CML', 'Tangency and CML'), view: three },
      { key: 'sml', label: L('CAPM e alfa', 'CAPM and alpha'), view: sml },
      { key: 'factors', label: L('Fattori', 'Factors'), view: factors },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      sml: b => { S.sml = b.dataset.sml; },
      factor: b => { S.factor = b.dataset.factor; },
    },
    inputs: Object.assign(
      Object.fromEntries(['rho', 'w', 'muA', 'sdA', 'muB', 'sdB'].map(k => ['t-' + k, v => { S.two[k] = v; }])),
      { 'h-w1': v => { S.three.w1 = v; }, 'h-w2': v => { S.three.w2 = v; }, 'h-rf': v => { S.three.rf = v; } },
    ),
  });
})();
