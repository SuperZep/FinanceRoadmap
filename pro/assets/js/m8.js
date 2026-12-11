/*
 * Modulo 8 · Investimenti alternativi
 * Gancio (illiquidità) → mappa degli alternativi → calcolatore "2 e 20" contro ETF
 * → aggiungere alternativi a un 60/40 (e i rendimenti "lisciati") → ripasso → quiz.
 */
(function () {
  const { tr, money } = I18N;
  const { btn, slider, nav, L } = LessonKit;
  const { pct, fx } = Fin;

  const CONCEPTS = {
    liquidity: L('liquidità e premio per l\'illiquidità', 'liquidity and the illiquidity premium'),
    'alt-classes': L('REIT, materie prime, private equity, hedge fund', 'REITs, commodities, private equity, hedge funds'),
    fees: L('commissioni "2 e 20" e costi nascosti', '"2 and 20" fees and hidden costs'),
    'alt-corr': L('correlazioni e rendimenti lisciati', 'correlations and smoothed returns'),
  };

  const S = { hook: null, cls: null, fee: { gross: 9, years: 15 }, mix: { alt: 20, rho: 0.5, smooth: false } };

  function hook() {
    const opts = [['sell', L('Vendo subito al prezzo dell\'ultimo rendiconto', 'Sell straight away at the last reported value')], ['disc', L('Cerco un compratore, accettando uno sconto', 'Look for a buyer, accepting a discount')], ['wait', L('Aspetto la fine del fondo (fra 7 anni)', 'Wait for the fund to end (in 7 years)')]];
    return `
      <h2>${tr(L('Ricco… ma senza contanti 🔒', 'Rich… but without cash 🔒'))}</h2>
      <p>${tr(L('Hai 100.000 € in un fondo di <b>private equity</b> (aziende non quotate). Sulla carta vale 130.000 €. Fra due settimane ti servono 50.000 € per un\'emergenza. Cosa puoi fare?', 'You have €100,000 in a <b>private equity</b> fund (unlisted companies). On paper it\'s worth €130,000. In two weeks you need €50,000 for an emergency. What can you do?'))}</p>
      <div class="choices">${opts.map(([k, t]) => `<button class="choice ${S.hook === k ? 'selected' : ''}" data-hook="${k}"><strong>${tr(t)}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in">${S.hook === 'sell' ? '❌ ' : '✅ '}${tr(L('Non c\'è una borsa dove vendere in un clic: i fondi chiusi bloccano il capitale per 7-12 anni. Le uniche vie sono aspettare o vendere la quota sul "mercato secondario", spesso con sconti del 10-30% (e di più nelle crisi). Gli alternativi possono offrire un <b>premio per l\'illiquidità</b>, ma vanno usati solo con soldi di cui non avrai bisogno per molti anni.', 'There\'s no exchange to sell on in one click: closed-end funds lock capital up for 7-12 years. The only ways out are waiting or selling the stake on the "secondary market", often at 10-30% discounts (more in crises). Alternatives may offer an <b>illiquidity premium</b>, but should only be used with money you won\'t need for many years.'))}</div>` : ''}
      ${nav(!!S.hook)}`;
  }

  const CLASSES = {
    reit: { icon: '🏢', t: L('REIT e immobiliare quotato', 'REITs and listed property'), liq: L('alta (quotati)', 'high (listed)'), fee: L('bassa con ETF', 'low via ETFs'),
      d: L('Società che possiedono immobili (uffici, logistica, case) e distribuiscono gran parte degli affitti come dividendi. Si comprano in borsa. Sensibili ai tassi: nel 2022 hanno perso molto. Correlazione con le azioni piuttosto alta nel breve.', 'Companies that own property (offices, logistics, housing) and pay out most of the rent as dividends. Bought on exchange. Rate-sensitive: they fell hard in 2022. Fairly high short-term correlation with shares.') },
    cmd: { icon: '🛢️', t: L('Materie prime e oro', 'Commodities and gold'), liq: L('alta (ETC, futures)', 'high (ETCs, futures)'), fee: L('bassa-media', 'low-medium'),
      d: L('Petrolio, metalli, agricoli, oro. Non producono flussi di cassa: il rendimento viene dalle variazioni di prezzo e dal "roll" dei futures, che può essere negativo (contango). Possono proteggere da shock d\'inflazione; l\'oro tende a tenere nelle crisi di fiducia.', 'Oil, metals, agriculture, gold. They produce no cash flows: return comes from price changes and futures "roll", which can be negative (contango). They can protect against inflation shocks; gold tends to hold up in crises of confidence.') },
    pe: { icon: '🏭', t: L('Private equity e venture capital', 'Private equity and venture capital'), liq: L('molto bassa (7-12 anni)', 'very low (7-12 years)'), fee: L('alta (2 e 20)', 'high (2 and 20)'),
      d: L('Fondi che comprano aziende non quotate (spesso a debito, "buyout") o finanziano startup (venture). Rendimenti medi storicamente interessanti ma enorme differenza tra i fondi migliori e peggiori. Valutazioni trimestrali stimate, non prezzi di mercato.', 'Funds that buy unlisted companies (often with debt, "buyouts") or fund start-ups (venture). Historically attractive average returns but huge gaps between the best and worst funds. Quarterly valuations are estimates, not market prices.') },
    hf: { icon: '🦔', t: L('Hedge fund', 'Hedge funds'), liq: L('media (riscatti mensili/trimestrali)', 'medium (monthly/quarterly redemptions)'), fee: L('alta (2 e 20)', 'high (2 and 20)'),
      d: L('Fondi con ampia libertà: vendite allo scoperto, leva, derivati. Strategie molto diverse (long/short, macro, arbitraggio). Obiettivo dichiarato: rendimenti poco correlati al mercato. In media, dopo i costi, negli ultimi 15 anni hanno faticato a battere un semplice portafoglio bilanciato.', 'Funds with broad freedom: short selling, leverage, derivatives. Very different strategies (long/short, macro, arbitrage). Stated goal: returns with low market correlation. On average, after fees, over the last 15 years they\'ve struggled to beat a simple balanced portfolio.') },
    infra: { icon: '🌉', t: L('Infrastrutture e private debt', 'Infrastructure and private debt'), liq: L('bassa', 'low'), fee: L('media-alta', 'medium-high'),
      d: L('Autostrade, reti, energia rinnovabile, prestiti diretti alle aziende. Flussi di cassa lunghi e spesso legati all\'inflazione. Gli ELTIF europei permettono anche ai privati di accedervi, ma con vincoli di durata.', 'Toll roads, grids, renewable energy, direct loans to companies. Long cash flows, often inflation-linked. European ELTIFs let retail investors access them too, but with lock-up constraints.') },
  };
  function map() {
    const c = S.cls && CLASSES[S.cls];
    return `
      <h2>${tr(L('La mappa degli alternativi 🗺️', 'The map of alternatives 🗺️'))}</h2>
      <p>${tr(L('"Alternativo" = tutto ciò che non è azioni, obbligazioni e liquidità tradizionali. Tocca una categoria.', '"Alternative" = everything that isn\'t traditional shares, bonds and cash. Tap a category.'))}</p>
      <div class="choices">${Object.entries(CLASSES).map(([k, v]) => `<button class="choice ${S.cls === k ? 'selected' : ''}" data-cls="${k}"><span class="emoji">${v.icon}</span><strong>${tr(v.t)}</strong></button>`).join('')}</div>
      ${c ? `<div class="fade-in" data-key="c${S.cls}"><div class="kpis"><div class="kpi"><b>${tr(c.liq)}</b><span>${tr(L('Liquidità', 'Liquidity'))}</span></div><div class="kpi"><b>${tr(c.fee)}</b><span>${tr(L('Costi', 'Fees'))}</span></div></div>
        <div class="callout">${tr(c.d)}</div></div>` : ''}
      ${nav(!!S.cls)}`;
  }

  function fees() {
    const f = S.fee, g = f.gross / 100, start = 100000;
    let hf = start, etf = start;
    const pH = [[0, start]], pE = [[0, start]];
    for (let y = 1; y <= f.years; y++) {
      const gain = hf * g, mgmt = hf * 0.02, perf = Math.max(0, gain - mgmt) * 0.2;
      hf = hf + gain - mgmt - perf;
      etf = etf * (1 + g - 0.002);
      pH.push([y, hf]); pE.push([y, etf]);
    }
    const netH = (hf / start) ** (1 / f.years) - 1;
    return `
      <h2>${tr(L('Il peso del "2 e 20" 💸', 'The weight of "2 and 20" 💸'))}</h2>
      <p>${tr(L('Molti hedge fund e fondi di private equity applicano il <b>2% annuo</b> di commissione di gestione più il <b>20% dei guadagni</b> (performance fee). Confrontiamo con un ETF allo 0,2% che ottiene lo <b>stesso rendimento lordo</b>, su 100.000 €.', 'Many hedge funds and private equity funds charge a <b>2% annual</b> management fee plus <b>20% of gains</b> (performance fee). Let\'s compare with a 0.2% ETF earning the <b>same gross return</b>, on €100,000.'))}</p>
      ${slider('fe-gross', L('Rendimento lordo annuo', 'Annual gross return'), f.gross, 2, 15, 0.5, fx(f.gross, 2) + '%')}
      ${slider('fe-years', L('Anni', 'Years'), f.years, 5, 30, 1, f.years)}
      ${xyChart({ series: [{ pts: pE, color: '#17b26a' }, { pts: pH, color: '#e4572e' }], xFmt: v => v, yFmt: v => fx(v / 1000, 0) + 'k', xTitle: tr(L('anni', 'years')) })}
      <div class="legend"><span><i style="background:#17b26a"></i>ETF 0,2%</span><span><i style="background:#e4572e"></i>2 ${tr(L('e', 'and'))} 20</span></div>
      <div class="kpis"><div class="kpi good"><b>${money(etf)}</b><span>ETF</span></div><div class="kpi bad"><b>${money(hf)}</b><span>2 ${tr(L('e', 'and'))} 20 (${tr(L('netto', 'net'))} ${pct(netH)} ${tr(L('l\'anno', 'a year'))})</span></div>
        <div class="kpi"><b>${pct(1 - (hf - start) / (etf - start), 0)}</b><span>${tr(L('Quota del guadagno andata in commissioni', 'Share of the gain lost to fees'))}</span></div></div>
      <div class="callout">${tr(L('Per giustificare i costi, il gestore deve battere l\'alternativa economica di circa 3-4 punti l\'anno, ogni anno. Pochissimi ci riescono con continuità. Altri costi nascosti negli alternativi: commissioni di sottoscrizione, costi di transazione, spese dei fondi sottostanti (nei "fondi di fondi" si pagano due volte).', 'To justify the fees, the manager must beat the cheap alternative by about 3-4 points a year, every year. Very few manage it consistently. Other hidden costs in alternatives: entry fees, transaction costs, underlying fund expenses (in "funds of funds" you pay twice).'))}</div>
      ${nav(true)}`;
  }

  function mix() {
    const m = S.mix, a = m.alt / 100;
    const assets = [{ mu: 7, sd: 16 }, { mu: 3, sd: 6 }, { mu: 6.5, sd: m.smooth ? 7 : 18 }];
    const corr = [[1, 0.2, m.smooth ? 0.15 : m.rho], [0.2, 1, 0.1], [m.smooth ? 0.15 : m.rho, 0.1, 1]];
    const w = [0.6 * (1 - a), 0.4 * (1 - a), a];
    const p = Fin.portStats(w, assets, corr), base = Fin.portStats([0.6, 0.4, 0], assets, corr);
    return `
      <h2>${tr(L('Alternativi nel portafoglio: diversificano davvero? 🧪', 'Alternatives in the portfolio: do they really diversify? 🧪'))}</h2>
      <p>${tr(L('Partiamo da un classico 60% azioni / 40% obbligazioni e sostituiamo una parte con un asset alternativo (rendimento atteso 6,5%, volatilità 18%).', 'Start from a classic 60% shares / 40% bonds and replace part of it with an alternative asset (6.5% expected return, 18% volatility).'))}</p>
      ${slider('mx-alt', L('Peso dell\'alternativo', 'Weight of the alternative'), m.alt, 0, 40, 5, fx(m.alt, 2) + '%')}
      ${slider('mx-rho', L('Correlazione con le azioni', 'Correlation with shares'), m.rho, -0.2, 1, 0.05, fx(m.rho, 2))}
      ${btn(m.smooth ? L('📄 Dati "da rendiconto" (lisciati): attivi', '📄 "Reported" (smoothed) data: on') : L('📄 Usa i dati "da rendiconto" del gestore', '📄 Use the manager\'s "reported" data'), m.smooth ? 'primary' : '', 'data-smooth')}
      <div class="kpis"><div class="kpi"><b>${fx(p.mu, 2)}%</b><span>${tr(L('Rendimento atteso', 'Expected return'))} (60/40: ${fx(base.mu, 2)}%)</span></div>
        <div class="kpi ${p.sd < base.sd ? 'good' : 'bad'}"><b>${fx(p.sd, 2)}%</b><span>${tr(L('Volatilità', 'Volatility'))} (60/40: ${fx(base.sd, 2)}%)</span></div>
        <div class="kpi"><b>${fx(Fin.sharpe(p.mu, p.sd, 2), 2)}</b><span>Sharpe (60/40: ${fx(Fin.sharpe(base.mu, base.sd, 2), 2)})</span></div></div>
      <div class="callout" data-key="m${m.smooth}">${tr(m.smooth
        ? L('Con i dati del gestore l\'alternativo sembra quasi miracoloso: volatilità 7% e correlazione 0,15. Ma è un effetto ottico: le valutazioni trimestrali stimate "lisciano" le oscillazioni (<b>smoothing</b>). Il rischio economico vero è vicino a quello delle azioni, e nelle crisi le correlazioni salgono. Un professionista "de-liscia" i dati prima di ottimizzare.', 'With the manager\'s data the alternative looks almost miraculous: 7% volatility and 0.15 correlation. But it\'s an optical illusion: estimated quarterly valuations "smooth" the swings (<b>smoothing</b>). The real economic risk is close to that of shares, and correlations rise in crises. A professional "de-smooths" the data before optimising.')
        : L('Un alternativo aiuta solo se la correlazione con le azioni è davvero bassa. Con correlazione sopra 0,7 si aggiunge rischio pagando costi più alti. Ora prova il bottone dei dati "da rendiconto".', 'An alternative only helps if its correlation with shares is genuinely low. Above 0.7 correlation you add risk while paying higher fees. Now try the "reported data" button.'))}</div>
      ${nav(true)}`;
  }

  LessonKit.start({
    id: 8, unit: PRO_UNIT, state: S, concepts: CONCEPTS,
    prevHref: 'modulo-7.html', reviewFrom: [6, 7], quizSize: 8,
    badge: { icon: '🏗️', name: L('Esploratore degli alternativi', 'Alternatives explorer') },
    next: L('Finanza comportamentale', 'Behavioural finance'), nextHref: 'modulo-9.html',
    steps: [
      { key: 'hook', label: L('Illiquidità', 'Illiquidity'), view: hook },
      { key: 'map', label: L('Mappa degli alternativi', 'Map of alternatives'), view: map },
      { key: 'fees', label: L('Costi "2 e 20"', '"2 and 20" fees'), view: fees },
      { key: 'mix', label: L('Diversificano davvero?', 'Do they diversify?'), view: mix },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      cls: b => { S.cls = b.dataset.cls; },
      smooth: () => { S.mix.smooth = !S.mix.smooth; },
    },
    inputs: { 'fe-gross': v => { S.fee.gross = v; }, 'fe-years': v => { S.fee.years = v; }, 'mx-alt': v => { S.mix.alt = v; }, 'mx-rho': v => { S.mix.rho = v; } },
  });
})();
