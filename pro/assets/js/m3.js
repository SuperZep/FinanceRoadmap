/*
 * Modulo 3 · Obbligazioni avanzate
 * Gancio (tassi su, prezzi giù) → calcolatore prezzo/duration/convessità con shock dei tassi
 * → la curva dei tassi → spread di credito, rating e perdita attesa → ripasso → quiz.
 */
(function () {
  const { tr } = I18N;
  const { btn, slider, nav, L } = LessonKit;
  const { pct, fx } = Fin;

  const CONCEPTS = {
    'price-yield': L('prezzo e rendimento si muovono al contrario', 'price and yield move in opposite directions'),
    duration: L('duration e sensibilità ai tassi', 'duration and rate sensitivity'),
    convexity: L('convessità', 'convexity'),
    'yield-curve': L('la curva dei tassi', 'the yield curve'),
    credit: L('spread di credito, rating e perdita attesa', 'credit spreads, ratings and expected loss'),
    linkers: L('obbligazioni indicizzate all\'inflazione', 'inflation-linked bonds'),
  };

  const S = {
    hook: null,
    b: { c: 3, T: 10, y: 3 }, shock: 0,
    curve: { s: 2.5, l: 3.5 },
    cr: { rating: 'BBB', pd: 2, lgd: 60 },
  };

  function hook() {
    const opts = [['100', '100'], ['85', '≈ 85'], ['120', '≈ 120']];
    return `
      <h2>${tr(L('L\'altalena dei tassi 🎢', 'The rate seesaw 🎢'))}</h2>
      <p>${tr(L('Compri a 100 un titolo di Stato a 10 anni con cedola 3%. Il giorno dopo la BCE alza i tassi e i nuovi titoli rendono il <b>5%</b>. Se vuoi vendere il tuo, a che prezzo lo compreranno?', 'You buy a 10-year government bond with a 3% coupon at 100. The next day the ECB raises rates and new bonds yield <b>5%</b>. If you want to sell yours, what price will buyers pay?'))}</p>
      <div class="choices">${opts.map(([k, t]) => `<button class="choice ${S.hook === k ? 'selected' : ''}" data-hook="${k}"><strong>${t}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in">${S.hook === '85' ? '✅ ' : ''}${tr(L(`Nessuno paga 100 per un 3% quando può avere un 5%: il prezzo scende finché il rendimento a scadenza diventa 5%, cioè a circa <b>${fx(Fin.bondPrice(100, 0.03, 10, 0.05), 1)}</b>. Prezzo e rendimento si muovono sempre in direzione opposta. Nel 2022, con il rialzo dei tassi, alcuni titoli di Stato a lunghissima scadenza hanno perso più del 40%: altro che "investimento sicuro".`, `Nobody pays 100 for 3% when they can get 5%: the price falls until the yield to maturity becomes 5%, i.e. about <b>${fx(Fin.bondPrice(100, 0.03, 10, 0.05), 1)}</b>. Price and yield always move in opposite directions. In 2022, as rates rose, some very long government bonds lost over 40%: hardly a "safe investment".`))}</div>` : ''}
      ${nav(!!S.hook)}`;
  }

  function calc() {
    const b = S.b, y = b.y / 100;
    const st = Fin.bondStats(100, b.c / 100, b.T, y);
    const dy = S.shock / 10000;
    const real = Fin.bondPrice(100, b.c / 100, b.T, y + dy);
    const dur = st.price * (1 - st.modified * dy);
    const conv = st.price * (1 - st.modified * dy + 0.5 * st.convexity * dy * dy);
    const curve = [], tang = [];
    for (let k = 0; k <= 40; k++) { const yy = Math.max(0.001, y - 0.04 + k * 0.002); curve.push([yy * 100, Fin.bondPrice(100, b.c / 100, b.T, yy)]); tang.push([yy * 100, st.price * (1 - st.modified * (yy - y))]); }
    const shocks = [-200, -100, 0, 100, 200];
    return `
      <h2>${tr(L('Prezzo, duration e convessità 📐', 'Price, duration and convexity 📐'))}</h2>
      ${slider('b-c', L('Cedola annua', 'Annual coupon'), b.c, 0, 8, 0.25, fx(b.c, 2) + '%')}
      ${slider('b-T', L('Anni alla scadenza', 'Years to maturity'), b.T, 1, 30, 1, b.T)}
      ${slider('b-y', L('Rendimento a scadenza (YTM)', 'Yield to maturity (YTM)'), b.y, 0.5, 8, 0.25, fx(b.y, 2) + '%')}
      <div class="kpis">
        <div class="kpi"><b>${fx(st.price, 2)}</b><span>${tr(L('Prezzo (su 100)', 'Price (per 100)'))}</span></div>
        <div class="kpi"><b>${fx(st.macaulay, 2)}</b><span>${tr(L('Duration di Macaulay (anni)', 'Macaulay duration (years)'))}</span></div>
        <div class="kpi"><b>${fx(st.modified, 2)}</b><span>${tr(L('Duration modificata', 'Modified duration'))}</span></div>
        <div class="kpi"><b>${fx(st.convexity, 1)}</b><span>${tr(L('Convessità', 'Convexity'))}</span></div>
      </div>
      ${xyChart({ series: [{ pts: curve, color: 'var(--brand)' }, { pts: tang, color: '#f5b301', dash: true, width: 2 }], dots: [{ x: b.y, y: st.price, color: 'var(--ink)' }],
        xFmt: v => v + '%', yFmt: v => fx(v, 0), xTitle: tr(L('rendimento', 'yield')), yTitle: tr(L('prezzo', 'price')) })}
      <div class="legend"><span><i style="background:var(--brand)"></i>${tr(L('prezzo vero', 'true price'))}</span><span><i style="background:#f5b301"></i>${tr(L('stima con la sola duration', 'duration-only estimate'))}</span></div>
      <p><b>${tr(L('Shock dei tassi', 'Rate shock'))}</b></p>
      <div class="seg-btns">${shocks.map(s => btn(`${s > 0 ? '+' : ''}${s} bp`, S.shock === s ? 'primary' : '', `data-shock="${s}"`)).join('')}</div>
      ${S.shock ? `<table class="fs" data-key="sh${S.shock}"><tr><td>${tr(L('Prezzo vero dopo lo shock', 'True price after the shock'))}</td><td class="n"><b>${fx(real, 2)}</b> (${pct(real / st.price - 1)})</td></tr>
        <tr><td>${tr(L('Stima: duration', 'Estimate: duration'))}</td><td class="n">${fx(dur, 2)}</td></tr>
        <tr><td>${tr(L('Stima: duration + convessità', 'Estimate: duration + convexity'))}</td><td class="n">${fx(conv, 2)}</td></tr></table>` : ''}
      <div class="formula">ΔP/P ≈ −D_mod × Δy + ½ × C × (Δy)²</div>
      <div class="callout">${tr(L('La <b>duration modificata</b> dice di quanto cambia il prezzo (in %) per ogni punto di tasso: con D = 8, +1% di tassi ≈ −8% di prezzo. Più lunga la scadenza e più bassa la cedola, più alta la duration. La <b>convessità</b> è la curvatura: fa scendere il prezzo un po\' meno della stima quando i tassi salgono, e salire un po\' di più quando scendono. Per chi possiede il titolo è un vantaggio.', '<b>Modified duration</b> tells you how much the price changes (in %) for each point of yield: with D = 8, +1% in rates ≈ −8% in price. The longer the maturity and the lower the coupon, the higher the duration. <b>Convexity</b> is the curvature: the price falls a bit less than estimated when rates rise, and rises a bit more when they fall. That\'s good for the bondholder.'))}</div>
      ${nav(S.shock !== 0, S.shock !== 0 ? null : L('Prova uno shock dei tassi', 'Try a rate shock'))}`;
  }

  function curveView() {
    const c = S.curve, mats = [0.25, 1, 2, 3, 5, 7, 10, 20, 30];
    const yAt = t => c.s + (c.l - c.s) * (1 - Math.exp(-t / 4)) / (1 - Math.exp(-30 / 4));
    const pts = mats.map(t => [t, yAt(t)]);
    const slope = c.l - c.s;
    const shape = slope > 0.5 ? 'normal' : slope < -0.25 ? 'inverted' : 'flat';
    const TXT = {
      normal: L('<b>Curva normale (inclinata positivamente)</b>: chi presta a lungo chiede di più (premio per la durata). Di solito il mercato si aspetta crescita e inflazione stabili.', '<b>Normal (upward-sloping) curve</b>: longer lenders demand more (term premium). Usually the market expects steady growth and inflation.'),
      flat: L('<b>Curva piatta</b>: fase di transizione. Spesso accade quando la banca centrale ha alzato i tassi brevi e il mercato inizia a dubitare della crescita futura.', '<b>Flat curve</b>: a transition phase. It often happens when the central bank has raised short rates and the market starts doubting future growth.'),
      inverted: L('<b>Curva invertita</b>: i tassi brevi superano i lunghi. Il mercato si aspetta che la banca centrale debba <b>tagliare</b> i tassi in futuro, spesso per una recessione. Negli USA l\'inversione 2 anni/10 anni ha preceduto molte recessioni, anche se non è una regola infallibile (nel 2022-2024 la recessione attesa non è arrivata).', '<b>Inverted curve</b>: short rates are above long ones. The market expects the central bank to <b>cut</b> rates in the future, often because of a recession. In the US the 2-year/10-year inversion preceded many recessions, though it isn\'t an infallible rule (in 2022-2024 the expected recession didn\'t come).'),
    };
    return `
      <h2>${tr(L('La curva dei tassi 📈', 'The yield curve 📈'))}</h2>
      <p>${tr(L('La curva mette in fila i rendimenti dei titoli di Stato dalle scadenze brevi (3 mesi) alle lunghe (30 anni). La sua forma è un sondaggio permanente su cosa si aspetta il mercato.', 'The curve lines up government bond yields from short maturities (3 months) to long ones (30 years). Its shape is a permanent poll of what the market expects.'))}</p>
      ${slider('c-s', L('Tasso a 3 mesi (guidato dalla banca centrale)', '3-month rate (driven by the central bank)'), c.s, 0, 6, 0.25, fx(c.s, 2) + '%')}
      ${slider('c-l', L('Tasso a 30 anni (aspettative + premio)', '30-year rate (expectations + premium)'), c.l, 0, 6, 0.25, fx(c.l, 2) + '%')}
      ${xyChart({ series: [{ pts, color: shape === 'inverted' ? 'var(--ko)' : 'var(--brand)' }], dots: pts.map(([x, y]) => ({ x, y, r: 3.5, color: 'var(--ink)' })), xFmt: v => v + tr(L('a', 'y')), yFmt: v => fx(v, 1) + '%', xTitle: tr(L('scadenza (anni)', 'maturity (years)')), yMin: 0, yMax: 6.5 })}
      <div class="callout" data-key="cv${shape}">${tr(TXT[shape])}</div>
      <details class="deep"><summary>${tr(L('Approfondimento: titoli indicizzati all\'inflazione', 'Deep dive: inflation-linked bonds'))}</summary>
        <p>${tr(L('Nei titoli indicizzati (come i BTP€i europei o i TIPS americani) il capitale si rivaluta con l\'inflazione e la cedola è "reale". La differenza tra il rendimento di un titolo normale e quello di un indicizzato della stessa scadenza è l\'<b>inflazione di pareggio</b> (breakeven): l\'inflazione media che il mercato si aspetta. Se pensi che l\'inflazione sarà più alta del breakeven, l\'indicizzato conviene.', 'In inflation-linked bonds (like European BTP€i or US TIPS) the principal grows with inflation and the coupon is "real". The gap between a normal bond\'s yield and a linker of the same maturity is the <b>breakeven inflation</b>: the average inflation the market expects. If you think inflation will beat the breakeven, the linker wins.'))}</p></details>
      ${nav(true)}`;
  }

  const RATINGS = [
    { r: 'AAA', sp: 0.3, pd: 0.05 }, { r: 'AA', sp: 0.5, pd: 0.1 }, { r: 'A', sp: 0.9, pd: 0.2 }, { r: 'BBB', sp: 1.5, pd: 0.5 },
    { r: 'BB', sp: 3, pd: 1.5 }, { r: 'B', sp: 4.5, pd: 4 }, { r: 'CCC', sp: 9, pd: 20 },
  ];
  function credit() {
    const c = S.cr, R = RATINGS.find(x => x.r === c.rating), rf = 2.75;
    const yieldTot = rf + R.sp, el = R.pd * c.lgd / 100;
    const ig = ['AAA', 'AA', 'A', 'BBB'].includes(R.r);
    return `
      <h2>${tr(L('Spread di credito e rating 🏅', 'Credit spreads and ratings 🏅'))}</h2>
      <p>${tr(L('Un\'obbligazione societaria rende il tasso privo di rischio <b>più uno spread</b> che paga il rischio d\'insolvenza (e la minore liquidità). Le agenzie di rating (S&P, Moody\'s, Fitch) danno un voto: da AAA a BBB− è <b>investment grade</b>, sotto è <b>high yield</b> ("spazzatura").', 'A corporate bond yields the risk-free rate <b>plus a spread</b> that pays for default risk (and lower liquidity). Rating agencies (S&P, Moody\'s, Fitch) give a grade: AAA to BBB− is <b>investment grade</b>, below is <b>high yield</b> ("junk").'))}</p>
      <div class="seg-btns">${RATINGS.map(x => btn(x.r, c.rating === x.r ? 'primary' : '', `data-rating="${x.r}"`)).join('')}</div>
      ${slider('cr-lgd', L('Perdita in caso di insolvenza (LGD)', 'Loss given default (LGD)'), c.lgd, 20, 100, 5, fx(c.lgd, 2) + '%')}
      <div class="kpis">
        <div class="kpi"><b>${fx(yieldTot, 2)}%</b><span>${tr(L('Rendimento lordo', 'Gross yield'))} (${fx(rf, 2)}% + ${fx(R.sp, 1)}%)</span></div>
        <div class="kpi"><b>${fx(R.pd, 2)}%</b><span>${tr(L('Probabilità d\'insolvenza annua (indicativa)', 'Annual default probability (indicative)'))}</span></div>
        <div class="kpi"><b>${fx(el, 2)}%</b><span>${tr(L('Perdita attesa = PD × LGD', 'Expected loss = PD × LGD'))}</span></div>
        <div class="kpi ${yieldTot - el > rf ? 'good' : 'bad'}"><b>${fx(yieldTot - el, 2)}%</b><span>${tr(L('Rendimento atteso al netto delle perdite', 'Expected yield after losses'))}</span></div>
      </div>
      <div class="callout" data-key="cr${R.r}">${ig
        ? tr(L('Investment grade: insolvenze rare, lo spread paga soprattutto liquidità e il rischio che il rating peggiori (downgrade). Attenzione al BBB: un gradino sotto e molti fondi sono obbligati a vendere.', 'Investment grade: defaults are rare, the spread mostly pays for liquidity and the risk of a downgrade. Watch BBB: one notch lower and many funds are forced to sell.'))
        : tr(L('High yield: il rendimento alto è in gran parte compensazione per perdite attese. In una recessione le insolvenze salgono tutte insieme: il rischio somiglia più a quello azionario che a quello di un titolo di Stato.', 'High yield: the high yield is largely compensation for expected losses. In a recession defaults rise all together: the risk looks more like equity than like a government bond.'))}</div>
      <details class="deep"><summary>${tr(L('Caso: lo spread BTP-Bund del 2011', 'Case: the 2011 BTP-Bund spread'))}</summary>
        <p>${tr(L('Lo "spread" dei giornali è la differenza tra il rendimento del BTP a 10 anni e quello del Bund tedesco: misura il rischio Italia percepito. Nel novembre 2011, durante la crisi del debito sovrano, superò i 550 punti base (5,5%): il prezzo dei BTP crollò e finanziarsi costava molto di più allo Stato. Scese dopo misure di bilancio e soprattutto dopo il "whatever it takes" di Mario Draghi (luglio 2012).', 'The "spread" in the news is the gap between the 10-year BTP yield and the German Bund: it measures perceived Italy risk. In November 2011, during the sovereign debt crisis, it went above 550 basis points (5.5%): BTP prices crashed and borrowing became much more expensive for the State. It came down after budget measures and above all after Mario Draghi\'s "whatever it takes" (July 2012).'))}</p></details>
      <p class="small muted">${tr(L('Spread e probabilità sono valori indicativi a scopo didattico.', 'Spreads and probabilities are indicative values for teaching.'))}</p>
      ${nav(true)}`;
  }

  LessonKit.start({
    id: 3, unit: PRO_UNIT, state: S, concepts: CONCEPTS,
    prevHref: 'modulo-2.html', reviewFrom: [1, 2], quizSize: 8,
    badge: { icon: '📜', name: L('Stratega obbligazionario', 'Fixed-income strategist') },
    next: L('Macroeconomia e cicli', 'Macroeconomics and cycles'), nextHref: 'modulo-4.html',
    steps: [
      { key: 'hook', label: L('Tassi e prezzi', 'Rates and prices'), view: hook },
      { key: 'calc', label: L('Duration e convessità', 'Duration and convexity'), view: calc },
      { key: 'curve', label: L('Curva dei tassi', 'Yield curve'), view: curveView },
      { key: 'credit', label: L('Rischio di credito', 'Credit risk'), view: credit },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      shock: b => { S.shock = Number(b.dataset.shock); },
      rating: b => { S.cr.rating = b.dataset.rating; },
    },
    inputs: {
      'b-c': v => { S.b.c = v; }, 'b-T': v => { S.b.T = v; }, 'b-y': v => { S.b.y = v; },
      'c-s': v => { S.curve.s = v; }, 'c-l': v => { S.curve.l = v; }, 'cr-lgd': v => { S.cr.lgd = v; },
    },
  });
})();
