/*
 * Modulo 7 · Derivati: futures e opzioni
 * Futures e leva (margin call) → call e put → costruttore di strategie con payoff
 * → Black-Scholes e greche → ripasso → quiz.
 */
(function () {
  const { tr, money } = I18N;
  const { btn, slider, nav, L } = LessonKit;
  const { pct, fx } = Fin;

  const CONCEPTS = {
    futures: L('futures, margini e leva', 'futures, margins and leverage'),
    'call-put': L('call e put: diritti e payoff', 'calls and puts: rights and payoffs'),
    strategies: L('strategie: covered call, protective put, spread, straddle', 'strategies: covered call, protective put, spreads, straddle'),
    pricing: L('prezzo di un\'opzione (Black-Scholes)', 'option pricing (Black-Scholes)'),
    greeks: L('le greche (delta, gamma, theta, vega)', 'the Greeks (delta, gamma, theta, vega)'),
    hedging: L('copertura (hedging)', 'hedging'),
  };

  const PRESETS = {
    covered: { t: L('Covered call', 'Covered call'), legs: [{ kind: 'stock', side: 1, K: 100 }, { kind: 'call', side: -1, K: 110, prem: 3 }],
      d: L('Possiedi l\'azione e vendi una call: incassi il premio, ma rinunci ai guadagni sopra lo strike. Rendita in mercati laterali, rischio di ribasso quasi intatto.', 'You own the share and sell a call: you collect the premium but give up gains above the strike. Income in sideways markets, downside risk almost intact.') },
    protective: { t: L('Protective put', 'Protective put'), legs: [{ kind: 'stock', side: 1, K: 100 }, { kind: 'put', side: 1, K: 90, prem: 2.5 }],
      d: L('Possiedi l\'azione e compri una put: è un\'assicurazione. La perdita massima è limitata (100 − 90 + premio), il guadagno resta aperto. Il costo è il premio, come una polizza.', 'You own the share and buy a put: it\'s insurance. Maximum loss is capped (100 − 90 + premium), upside stays open. The cost is the premium, like a policy.') },
    bull: { t: L('Bull call spread', 'Bull call spread'), legs: [{ kind: 'call', side: 1, K: 100, prem: 6 }, { kind: 'call', side: -1, K: 115, prem: 2 }],
      d: L('Compri una call e ne vendi una con strike più alto: scommessa rialzista più economica, con guadagno e perdita entrambi limitati.', 'Buy a call and sell one with a higher strike: a cheaper bullish bet, with both gain and loss capped.') },
    straddle: { t: L('Long straddle', 'Long straddle'), legs: [{ kind: 'call', side: 1, K: 100, prem: 6 }, { kind: 'put', side: 1, K: 100, prem: 5.5 }],
      d: L('Compri call e put con lo stesso strike: guadagni se il prezzo si muove <b>molto</b>, in qualunque direzione. È una scommessa sulla volatilità (es. prima dei risultati trimestrali).', 'Buy a call and a put at the same strike: you gain if the price moves <b>a lot</b>, either way. It\'s a bet on volatility (e.g. before quarterly results).') },
    naked: { t: L('Call venduta scoperta ⚠️', 'Naked short call ⚠️'), legs: [{ kind: 'call', side: -1, K: 105, prem: 4 }],
      d: L('Vendi una call senza possedere l\'azione: incassi il premio, ma se il titolo esplode la perdita è <b>illimitata</b>. Molti disastri dei trader al dettaglio nascono così.', 'You sell a call without owning the share: you pocket the premium, but if the stock explodes the loss is <b>unlimited</b>. Many retail-trader disasters start like this.') },
  };

  const S = {
    fut: { move: -8 },
    basic: { kind: 'call', side: 1, K: 100, prem: 5 },
    strat: 'protective',
    bs: { S: 100, K: 100, days: 90, vol: 25, r: 3, type: 'call' },
    seen: {},
  };

  function futures() {
    const notional = 100000, margin = 10000, move = S.fut.move / 100;
    const pnl = notional * move, onMargin = pnl / margin;
    const call = margin + pnl < 7500;
    return `
      <h2>${tr(L('Futures: la leva in azione 🏋️', 'Futures: leverage in action 🏋️'))}</h2>
      <p>${tr(L('Un <b>future</b> è un contratto per comprare o vendere un\'attività a un prezzo fissato oggi, con consegna futura. Non paghi tutto: versi un <b>margine</b>. Qui compri un future su un indice azionario del valore di 100.000 € versando 10.000 € di margine iniziale (leva 10x). Margine di mantenimento: 7.500 €.', 'A <b>future</b> is a contract to buy or sell an asset at a price fixed today, for delivery later. You don\'t pay in full: you post <b>margin</b>. Here you buy a future on a stock index worth €100,000 by posting €10,000 initial margin (10x leverage). Maintenance margin: €7,500.'))}</p>
      ${slider('f-move', L('Movimento dell\'indice', 'Index move'), S.fut.move, -15, 15, 1, (S.fut.move > 0 ? '+' : '') + S.fut.move + '%')}
      <div class="kpis"><div class="kpi ${pnl >= 0 ? 'good' : 'bad'}"><b>${money(pnl)}</b><span>${tr(L('Guadagno/perdita', 'Profit/loss'))}</span></div>
        <div class="kpi ${pnl >= 0 ? 'good' : 'bad'}"><b>${pct(onMargin, 0)}</b><span>${tr(L('Sul tuo margine', 'On your margin'))}</span></div>
        <div class="kpi"><b>${money(margin + pnl)}</b><span>${tr(L('Saldo del conto margine', 'Margin account balance'))}</span></div></div>
      ${call ? `<div class="feedback ko fade-in"><strong>📞 Margin call!</strong><p>${tr(L(`Il saldo è sceso sotto 7.500 €: il broker ti chiede di versare subito ${money(margin - (margin + pnl))} per tornare al margine iniziale, altrimenti chiude la posizione in perdita. ${S.fut.move <= -10 ? 'Con −10% hai perso <b>tutto</b> il margine.' : ''}`, `The balance fell below €7,500: the broker asks you to post ${money(margin - (margin + pnl))} immediately to restore the initial margin, or it closes the position at a loss. ${S.fut.move <= -10 ? 'At −10% you\'ve lost <b>all</b> the margin.' : ''}`))}</p></div>` : ''}
      <div class="callout">${tr(L('Con leva 10x, un movimento del 10% dell\'indice vale il 100% del tuo capitale. I futures sono nati per la <b>copertura</b>: un agricoltore vende grano a termine per fissare il prezzo; un gestore vende futures sull\'indice per proteggere un portafoglio azionario senza vendere le azioni.', 'With 10x leverage, a 10% index move equals 100% of your capital. Futures were born for <b>hedging</b>: a farmer sells wheat forward to lock in the price; a fund manager sells index futures to protect an equity portfolio without selling the shares.'))}</div>
      ${nav(true)}`;
  }

  const payoffPts = (legs, lo, hi) => { const pts = []; for (let s = lo; s <= hi; s += 1) pts.push([s, legs.reduce((a, l) => a + Fin.legPayoff(l, s), 0)]); return pts; };
  function basic() {
    const b = S.basic, leg = { kind: b.kind, side: b.side, K: b.K, prem: b.prem };
    const pts = payoffPts([leg], 60, 140);
    const be = b.kind === 'call' ? b.K + b.prem : b.K - b.prem;
    const DESC = {
      'call1': L('<b>Long call</b>: paghi il premio per il <b>diritto</b> di comprare a K. Perdita massima = premio; guadagno potenzialmente illimitato.', '<b>Long call</b>: you pay the premium for the <b>right</b> to buy at K. Max loss = premium; potentially unlimited gain.'),
      'put1': L('<b>Long put</b>: paghi il premio per il diritto di <b>vendere</b> a K. Guadagni se il prezzo scende: è la base delle coperture.', '<b>Long put</b>: you pay the premium for the right to <b>sell</b> at K. You gain if the price falls: it\'s the basis of hedging.'),
      'call-1': L('<b>Short call</b>: incassi il premio e hai l\'<b>obbligo</b> di vendere a K se l\'acquirente esercita. Guadagno massimo = premio; perdita illimitata.', '<b>Short call</b>: you collect the premium and have the <b>obligation</b> to sell at K if the buyer exercises. Max gain = premium; unlimited loss.'),
      'put-1': L('<b>Short put</b>: incassi il premio e ti impegni a comprare a K. Perdita grande se il titolo crolla (fino a K − premio).', '<b>Short put</b>: you collect the premium and commit to buy at K. Big loss if the stock crashes (up to K − premium).'),
    };
    return `
      <h2>${tr(L('Call e put 🎟️', 'Calls and puts 🎟️'))}</h2>
      <p>${tr(L('Un\'opzione dà il <b>diritto, non l\'obbligo</b>, di comprare (call) o vendere (put) un\'azione a un prezzo fissato (strike K) entro una data. Chi la compra paga un premio; chi la vende lo incassa e si prende l\'obbligo. Il grafico mostra il guadagno <b>a scadenza</b>, premio incluso.', 'An option gives the <b>right, not the obligation</b>, to buy (call) or sell (put) a share at a fixed price (strike K) by a date. The buyer pays a premium; the seller collects it and takes on the obligation. The chart shows profit <b>at expiry</b>, premium included.'))}</p>
      <div class="seg-btns">${btn('Long call', b.kind === 'call' && b.side === 1 ? 'primary' : '', 'data-basic="call:1"')}${btn('Long put', b.kind === 'put' && b.side === 1 ? 'primary' : '', 'data-basic="put:1"')}
        ${btn('Short call', b.kind === 'call' && b.side === -1 ? 'primary' : '', 'data-basic="call:-1"')}${btn('Short put', b.kind === 'put' && b.side === -1 ? 'primary' : '', 'data-basic="put:-1"')}</div>
      ${slider('o-K', 'Strike K', b.K, 80, 120, 5, b.K)}
      ${slider('o-prem', L('Premio', 'Premium'), b.prem, 1, 15, 0.5, fx(b.prem, 1))}
      ${xyChart({ series: [{ pts, color: b.side > 0 ? '#0b6e99' : '#e4572e' }], vlines: [{ x: b.K, label: 'K' }, { x: be, color: '#f5b301', label: 'BE' }], zero: true,
        xFmt: v => v, yFmt: v => fx(v, 0), xTitle: tr(L('prezzo dell\'azione a scadenza', 'share price at expiry')), yTitle: tr(L('profitto', 'profit')), yMin: -25, yMax: 25 })}
      <div class="callout" data-key="b${b.kind}${b.side}">${tr(DESC[b.kind + b.side])} ${tr(L(`Pareggio (BE) a ${fx(be, 1)}.`, `Breakeven (BE) at ${fx(be, 1)}.`))}</div>
      ${nav(true)}`;
  }

  function strategies() {
    const p = PRESETS[S.strat], pts = payoffPts(p.legs, 50, 150);
    const full = payoffPts(p.legs, 0, 200), ys = full.map(x => x[1]);
    const slopeR = ys[ys.length - 1] - ys[ys.length - 2];
    const maxG = slopeR > 0.01 ? '∞' : fx(Math.max(...ys), 1), maxL = slopeR < -0.01 ? '−∞' : fx(Math.min(...ys), 1);
    const be = []; for (let i = 1; i < pts.length; i++) if (Math.sign(pts[i][1]) !== Math.sign(pts[i - 1][1]) && pts[i][1] !== 0) be.push(pts[i][0]);
    const lg = l => `${l.side > 0 ? tr(L('Compro', 'Buy')) : tr(L('Vendo', 'Sell'))} ${l.kind === 'stock' ? tr(L('1 azione a 100', '1 share at 100')) : `1 ${l.kind} K=${l.K} (${tr(L('premio', 'premium'))} ${fx(l.prem, 1)})`}`;
    return `
      <h2>${tr(L('Costruttore di strategie 🧩', 'Strategy builder 🧩'))}</h2>
      <p>${tr(L('Combinando azioni e opzioni si "disegna" il profilo di rischio che si vuole. Scegli una strategia (azione oggi a 100).', 'By combining shares and options you "draw" the risk profile you want. Pick a strategy (share today at 100).'))}</p>
      <div class="seg-btns">${Object.entries(PRESETS).map(([k, v]) => btn(v.t, S.strat === k ? 'primary' : '', `data-strat="${k}"`)).join('')}</div>
      <div class="legs">${p.legs.map(l => `<div class="leg-row">${l.side > 0 ? '🟦' : '🟥'} ${lg(l)}</div>`).join('')}</div>
      ${xyChart({ series: [{ pts, color: 'var(--brand)', width: 3.5 }].concat(p.legs.length > 1 ? p.legs.map(l => ({ pts: payoffPts([l], 50, 150), color: '#c3cfdb', width: 1.5, dash: true })) : []),
        vlines: be.map(x => ({ x, color: '#f5b301', label: 'BE' })), zero: true, xFmt: v => v, yFmt: v => fx(v, 0), xTitle: tr(L('prezzo a scadenza', 'price at expiry')), yTitle: tr(L('profitto', 'profit')), yMin: -40, yMax: 40 })}
      <div class="kpis">
        <div class="kpi good"><b>${maxG}</b><span>${tr(L('Guadagno massimo', 'Max gain'))}</span></div>
        <div class="kpi bad"><b>${maxL}</b><span>${tr(L('Perdita massima (azione fino a 0)', 'Max loss (share down to 0)'))}</span></div>
      </div>
      <div class="callout" data-key="s${S.strat}">${tr(p.d)}</div>
      ${nav(Object.keys(S.seen).filter(k => k.startsWith('s_')).length >= 3, Object.keys(S.seen).filter(k => k.startsWith('s_')).length >= 3 ? null : L('Prova almeno 3 strategie', 'Try at least 3 strategies'))}`;
  }

  function greeks() {
    const b = S.bs, T = b.days / 365;
    const o = Fin.bs({ S: b.S, K: b.K, T, r: b.r / 100, sigma: b.vol / 100, type: b.type });
    const now = [], exp = [];
    for (let s = 60; s <= 140; s += 2) { now.push([s, Fin.bs({ S: s, K: b.K, T, r: b.r / 100, sigma: b.vol / 100, type: b.type }).price]); exp.push([s, b.type === 'call' ? Math.max(0, s - b.K) : Math.max(0, b.K - s)]); }
    return `
      <h2>${tr(L('Quanto vale un\'opzione? Black-Scholes e greche 🇬🇷', 'What is an option worth? Black-Scholes and the Greeks 🇬🇷'))}</h2>
      <p>${tr(L('Il modello di Black-Scholes (1973, Nobel 1997) dà il prezzo "equo" di un\'opzione europea. L\'ingrediente chiave che nessuno conosce è la <b>volatilità futura</b>: per questo il mercato delle opzioni è, in fondo, un mercato della volatilità.', 'The Black-Scholes model (1973, Nobel 1997) gives the "fair" price of a European option. The key ingredient nobody knows is <b>future volatility</b>: that\'s why the options market is, at heart, a market in volatility.'))}</p>
      <div class="seg-btns">${btn('Call', b.type === 'call' ? 'primary' : '', 'data-bstype="call"')}${btn('Put', b.type === 'put' ? 'primary' : '', 'data-bstype="put"')}</div>
      ${slider('g-S', L('Prezzo dell\'azione', 'Share price'), b.S, 60, 140, 1, b.S)}
      ${slider('g-K', 'Strike', b.K, 70, 130, 5, b.K)}
      ${slider('g-days', L('Giorni alla scadenza', 'Days to expiry'), b.days, 1, 365, 1, b.days)}
      ${slider('g-vol', L('Volatilità implicita', 'Implied volatility'), b.vol, 5, 80, 1, fx(b.vol, 2) + '%')}
      ${xyChart({ series: [{ pts: exp, color: '#c3cfdb', width: 2 }, { pts: now, color: 'var(--brand)' }], dots: [{ x: b.S, y: o.price, color: 'var(--ink)' }], vlines: [{ x: b.K, label: 'K' }],
        xFmt: v => v, yFmt: v => fx(v, 0), xTitle: tr(L('prezzo dell\'azione', 'share price')), yTitle: tr(L('prezzo opzione', 'option price')), yMin: 0 })}
      <div class="legend"><span><i style="background:var(--brand)"></i>${tr(L('valore oggi', 'value today'))}</span><span><i style="background:#c3cfdb"></i>${tr(L('valore a scadenza', 'value at expiry'))}</span></div>
      <div class="kpis">
        <div class="kpi"><b>${fx(o.price, 2)}</b><span>${tr(L('Prezzo', 'Price'))}</span></div>
        <div class="kpi"><b>${fx(o.delta, 2)}</b><span>Delta: ${tr(L('variazione per +1 € dell\'azione', 'change per +€1 in the share'))}</span></div>
        <div class="kpi"><b>${fx(o.gamma, 3)}</b><span>Gamma: ${tr(L('quanto cambia il delta', 'how fast delta changes'))}</span></div>
        <div class="kpi"><b>${fx(o.theta, 3)}</b><span>Theta: ${tr(L('valore perso ogni giorno', 'value lost each day'))}</span></div>
        <div class="kpi"><b>${fx(o.vega, 3)}</b><span>Vega: ${tr(L('per +1 punto di volatilità', 'per +1 vol point'))}</span></div>
      </div>
      <div class="callout">${tr(L('Prova: porta i giorni a 1 e guarda il valore "temporale" sparire (theta). Alza la volatilità: call e put diventano entrambe più care (vega). Il <b>delta</b> si usa per coprirsi: con delta 0,5, per neutralizzare 100 call vendute servono 50 azioni (delta hedging).', 'Try it: set days to 1 and watch the "time" value vanish (theta). Raise volatility: calls and puts both get more expensive (vega). <b>Delta</b> is used for hedging: with delta 0.5, to neutralise 100 sold calls you need 50 shares (delta hedging).'))}</div>
      <details class="deep"><summary>${tr(L('Approfondimento: perché la leva delle opzioni è pericolosa', 'Deep dive: why option leverage is dangerous'))}</summary>
        <p>${tr(L('Un\'opzione costa una frazione dell\'azione, quindi un piccolo movimento fa variare molto il suo prezzo in percentuale. Ma il tempo lavora contro chi compra (theta) e la maggior parte delle opzioni "fuori dal denaro" scade senza valore. Chi vende opzioni scoperte incassa piccoli premi regolari e rischia perdite enormi e improvvise: "raccogliere monetine davanti a un rullo compressore". Gli intermediari, per regole MiFID, devono verificare che il cliente capisca questi prodotti prima di farglieli usare.', 'An option costs a fraction of the share, so a small move changes its price a lot in percentage terms. But time works against the buyer (theta) and most out-of-the-money options expire worthless. Naked option sellers collect small regular premiums and risk huge sudden losses: "picking up pennies in front of a steamroller". Under MiFID rules, brokers must check clients understand these products before letting them trade.'))}</p></details>
      ${nav(true)}`;
  }

  LessonKit.start({
    id: 7, unit: PRO_UNIT, state: S, concepts: CONCEPTS,
    prevHref: 'modulo-6.html', reviewFrom: [5, 6], quizSize: 8,
    badge: { icon: '⚙️', name: L('Stratega in opzioni', 'Options strategist') },
    next: L('Investimenti alternativi', 'Alternative investments'), nextHref: 'modulo-8.html',
    steps: [
      { key: 'fut', label: L('Futures e leva', 'Futures and leverage'), view: futures },
      { key: 'basic', label: L('Call e put', 'Calls and puts'), view: basic },
      { key: 'strat', label: L('Strategie e payoff', 'Strategies and payoffs'), view: strategies },
      { key: 'greeks', label: L('Black-Scholes e greche', 'Black-Scholes and Greeks'), view: greeks },
    ],
    clicks: {
      basic: b => { const [k, s] = b.dataset.basic.split(':'); S.basic.kind = k; S.basic.side = Number(s); },
      strat: b => { S.strat = b.dataset.strat; S.seen['s_' + b.dataset.strat] = 1; },
      bstype: b => { S.bs.type = b.dataset.bstype; },
    },
    inputs: {
      'f-move': v => { S.fut.move = v; S.seen.fut = 1; }, 'o-K': v => { S.basic.K = v; }, 'o-prem': v => { S.basic.prem = v; },
      'g-S': v => { S.bs.S = v; }, 'g-K': v => { S.bs.K = v; }, 'g-days': v => { S.bs.days = v; }, 'g-vol': v => { S.bs.vol = v; },
    },
  });
  S.seen.s_protective = 1;
})();
