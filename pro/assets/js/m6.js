/*
 * Modulo 6 · Misurare rischio e performance
 * Gancio (media aritmetica vs geometrica) → laboratorio con due fondi simulati (CAGR, volatilità,
 * Sharpe, Sortino, max drawdown, VaR) → la matematica dei drawdown → la trappola del backtest → ripasso → quiz.
 */
(function () {
  const { tr } = I18N;
  const { btn, slider, nav, L } = LessonKit;
  const { pct, fx } = Fin;

  const CONCEPTS = {
    'vol-drag': L('media aritmetica e geometrica (volatility drag)', 'arithmetic vs geometric mean (volatility drag)'),
    'risk-metrics': L('volatilità, Sharpe e Sortino', 'volatility, Sharpe and Sortino'),
    drawdown: L('max drawdown e recupero', 'max drawdown and recovery'),
    var: L('Value at Risk', 'Value at Risk'),
    backtest: L('errori del backtest (overfitting, survivorship)', 'backtest pitfalls (overfitting, survivorship)'),
  };

  const S = { hook: null, lab: { crash: false, runs: 0, data: null }, dd: 30, bt: null };

  function hook() {
    const opts = [['same', L('Uguale: la media è la stessa', 'The same: the average is the same')], ['smooth', L('Più alto il fondo regolare', 'The steady fund ends higher')], ['wild', L('Più alto il fondo ballerino', 'The volatile fund ends higher')]];
    return `
      <h2>${tr(L('Stessa media, risultati diversi 🎢', 'Same average, different results 🎢'))}</h2>
      <p>${tr(L('Fondo Regolare: +10% e +10%. Fondo Ballerino: +50% e −30%. In entrambi i casi la <b>media</b> dei due anni è +10%. Investi 100 €: dove arrivi dopo due anni?', 'Steady Fund: +10% and +10%. Volatile Fund: +50% and −30%. In both cases the <b>average</b> of the two years is +10%. You invest €100: where do you end up after two years?'))}</p>
      <div class="choices">${opts.map(([k, t]) => `<button class="choice ${S.hook === k ? 'selected' : ''}" data-hook="${k}"><strong>${tr(t)}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in">${S.hook === 'smooth' ? '✅ ' : ''}${tr(L('Regolare: 100 × 1,1 × 1,1 = <b>121 €</b>. Ballerino: 100 × 1,5 × 0,7 = <b>105 €</b>. Conta la media <b>geometrica</b> (il CAGR), non quella aritmetica, e la volatilità la abbassa: CAGR ≈ media − σ²/2. Si chiama <b>volatility drag</b>. Ecco perché i professionisti non guardano solo i rendimenti, ma anche il rischio con cui sono stati ottenuti.', 'Steady: 100 × 1.1 × 1.1 = <b>€121</b>. Volatile: 100 × 1.5 × 0.7 = <b>€105</b>. What counts is the <b>geometric</b> mean (CAGR), not the arithmetic one, and volatility drags it down: CAGR ≈ mean − σ²/2. It\'s called <b>volatility drag</b>. That\'s why professionals look not just at returns but at the risk taken to get them.'))}</div>` : ''}
      ${nav(!!S.hook)}`;
  }

  function simulate() {
    const crash = S.lab.crash ? { at: 40 + Math.floor(Math.random() * 40), len: 6, r: -0.09 } : null;
    const crashB = crash ? Object.assign({}, crash, { r: -0.04 }) : null;
    const a = Fin.simReturns(120, 0.09, 0.18, crash), b = Fin.simReturns(120, 0.055, 0.08, crashB);
    S.lab.data = { a: Fin.riskStats(a, 0.02), b: Fin.riskStats(b, 0.02) };
    S.lab.runs += 1;
  }
  function lab() {
    if (!S.lab.data) simulate();
    const { a, b } = S.lab.data;
    const row = (lbl, f, better) => { const va = f(a), vb = f(b); return `<tr><td>${tr(lbl)}</td><td class="n" ${better(a, b) ? 'style="font-weight:800;color:var(--ok-dark)"' : ''}>${va}</td><td class="n" ${better(b, a) ? 'style="font-weight:800;color:var(--ok-dark)"' : ''}>${vb}</td></tr>`; };
    return `
      <h2>${tr(L('Il laboratorio del rischio 🧪', 'The risk lab 🧪'))}</h2>
      <p>${tr(L('Due fondi simulati su 10 anni (rendimenti mensili casuali): <b>Azionario</b> (rendimento atteso 9%, volatilità 18%) e <b>Bilanciato</b> (5,5%, 8%). Tasso privo di rischio 2%. Rifai la simulazione più volte: chi vince cambia!', 'Two simulated funds over 10 years (random monthly returns): <b>Equity</b> (9% expected return, 18% volatility) and <b>Balanced</b> (5.5%, 8%). Risk-free rate 2%. Rerun the simulation a few times: the winner changes!'))}</p>
      <div class="row">${btn(L('🔄 Nuova simulazione', '🔄 New simulation'), 'primary', 'data-sim')}
        ${btn(S.lab.crash ? L('💥 Crisi: attiva', '💥 Crisis: on') : L('💥 Aggiungi una crisi', '💥 Add a crisis'), S.lab.crash ? 'primary' : '', 'data-crash')}</div>
      <div data-key="lab${S.lab.runs}" class="fade-in">
      ${xyChart({ series: [{ pts: a.eq.map((v, i) => [i / 12, v]), color: '#0b6e99' }, { pts: b.eq.map((v, i) => [i / 12, v]), color: '#17b26a' }],
        xFmt: v => v + tr(L('a', 'y')), yFmt: v => fx(v, 0), xTitle: tr(L('anni', 'years')), hlines: [{ y: 100, color: '#c3cfdb' }] })}
      <div class="legend"><span><i style="background:#0b6e99"></i>${tr(L('Azionario', 'Equity'))}</span><span><i style="background:#17b26a"></i>${tr(L('Bilanciato', 'Balanced'))}</span></div>
      <table class="fs"><tr><th></th><th>${tr(L('Azionario', 'Equity'))}</th><th>${tr(L('Bilanciato', 'Balanced'))}</th></tr>
        ${row(L('Rendimento annuo composto (CAGR)', 'Compound annual return (CAGR)'), x => pct(x.cagr), (x, y) => x.cagr > y.cagr)}
        ${row(L('Volatilità annua', 'Annual volatility'), x => pct(x.volY), (x, y) => x.volY < y.volY)}
        ${row('Sharpe', x => fx(x.sharpe, 2), (x, y) => x.sharpe > y.sharpe)}
        ${row('Sortino', x => fx(x.sortino, 2), (x, y) => x.sortino > y.sortino)}
        ${row(L('Max drawdown', 'Max drawdown'), x => pct(x.mdd), (x, y) => x.mdd > y.mdd)}
        ${row(L('VaR 95% mensile (storico)', 'Monthly 95% VaR (historical)'), x => pct(x.var95), (x, y) => x.var95 < y.var95)}
      </table></div>
      <details class="deep"><summary>${tr(L('Cosa misura ogni indicatore', 'What each metric measures'))}</summary>
        <p>${tr(L('<b>Volatilità</b>: deviazione standard dei rendimenti, annualizzata × √12. <b>Sharpe</b>: extra-rendimento per unità di volatilità. <b>Sortino</b>: come lo Sharpe ma conta solo la volatilità "cattiva" (i rendimenti negativi): utile se i rendimenti sono asimmetrici. <b>Max drawdown</b>: la perdita peggiore dal massimo precedente, quella che fa vendere nel panico. <b>VaR 95%</b>: la perdita mensile superata solo nel 5% dei mesi. Attenzione: il VaR non dice <i>quanto</i> puoi perdere nel restante 5% (per quello c\'è l\'Expected Shortfall).', '<b>Volatility</b>: standard deviation of returns, annualised × √12. <b>Sharpe</b>: excess return per unit of volatility. <b>Sortino</b>: like Sharpe but only counts "bad" volatility (negative returns): useful when returns are skewed. <b>Max drawdown</b>: the worst loss from a previous peak, the one that makes people panic-sell. <b>95% VaR</b>: the monthly loss exceeded in only 5% of months. Careful: VaR doesn\'t say <i>how much</i> you can lose in the other 5% (that\'s what Expected Shortfall is for).'))}</p></details>
      ${nav(S.lab.runs >= 2, S.lab.runs >= 2 ? null : L('Simula almeno 2 volte', 'Simulate at least twice'))}`;
  }

  function drawdown() {
    const d = S.dd / 100, need = d / (1 - d);
    const yrs = Math.log(1 / (1 - d)) / Math.log(1.07);
    const tbl = [10, 20, 30, 50, 80].map(x => [x, x / (100 - x)]);
    return `
      <h2>${tr(L('La matematica crudele dei drawdown 🕳️', 'The cruel maths of drawdowns 🕳️'))}</h2>
      <p>${tr(L('Le perdite e i guadagni non sono simmetrici. Muovi il cursore.', 'Losses and gains aren\'t symmetric. Move the slider.'))}</p>
      ${slider('dd', L('Perdita dal massimo', 'Loss from the peak'), S.dd, 5, 90, 5, '−' + S.dd + '%')}
      <div class="kpis"><div class="kpi bad"><b>+${pct(need, 0)}</b><span>${tr(L('Guadagno necessario per tornare in pari', 'Gain needed to break even'))}</span></div>
        <div class="kpi"><b>${fx(yrs, 1)} ${tr(L('anni', 'years'))}</b><span>${tr(L('Tempo di recupero al 7% annuo', 'Recovery time at 7% a year'))}</span></div></div>
      <table class="fs"><tr><th>${tr(L('Perdita', 'Loss'))}</th><th>${tr(L('Per recuperare', 'To recover'))}</th></tr>${tbl.map(([x, y]) => `<tr><td>−${x}%</td><td class="n">+${pct(y, 0)}</td></tr>`).join('')}</table>
      <div class="callout">${tr(L('Il Nasdaq perse circa il 78% tra il 2000 e il 2002 e impiegò circa 15 anni per tornare ai massimi. Per un professionista limitare i drawdown non è solo matematica: è ciò che permette ai clienti (e a te) di <b>restare investiti</b>.', 'The Nasdaq lost about 78% between 2000 and 2002 and took about 15 years to get back to its peak. For a professional, limiting drawdowns isn\'t just maths: it\'s what lets clients (and you) <b>stay invested</b>.'))}</div>
      ${nav(true)}`;
  }

  function backtest() {
    const B = S.bt;
    return `
      <h2>${tr(L('La trappola del backtest 🪤', 'The backtest trap 🪤'))}</h2>
      <p>${tr(L('Generiamo <b>20 strategie a caso</b>: nessuna ha un vero vantaggio (rendimento atteso uguale al mercato). Guardiamo i primi 5 anni e scegliamo la migliore, come fa chi vende un "sistema vincente". Poi vediamo i 5 anni successivi.', 'We generate <b>20 random strategies</b>: none has a real edge (expected return equal to the market). We look at the first 5 years and pick the best, like someone selling a "winning system". Then we look at the next 5 years.'))}</p>
      ${btn(B ? L('🔄 Rifai con 20 nuove strategie', '🔄 Redo with 20 new strategies') : L('▶️ Genera e scegli la migliore', '▶️ Generate and pick the best'), 'primary block', 'data-bt')}
      ${B ? `<div data-key="bt${B.n}" class="fade-in">
        ${xyChart({ series: B.all.map(e => ({ pts: e.slice(0, 61).map((v, i) => [i / 12, v]), color: '#c3cfdb', width: 1.2 }))
          .concat([{ pts: B.best.slice(0, 61).map((v, i) => [i / 12, v]), color: '#e4572e', width: 3 }, { pts: B.best.slice(60).map((v, i) => [5 + i / 12, v]), color: '#e4572e', dash: true, width: 3 }]),
          vlines: [{ x: 5, label: tr(L('scelta qui', 'picked here')) }], xFmt: v => v + tr(L('a', 'y')), yFmt: v => fx(v, 0), xTitle: tr(L('anni', 'years')) })}
        <div class="kpis"><div class="kpi good"><b>${pct(B.inS)}</b><span>${tr(L('CAGR della "migliore" nei primi 5 anni (backtest)', '"Best" CAGR in the first 5 years (backtest)'))}</span></div>
          <div class="kpi ${B.outS < B.inS / 2 ? 'bad' : ''}"><b>${pct(B.outS)}</b><span>${tr(L('CAGR nei 5 anni dopo (dal vivo)', 'CAGR in the next 5 years (live)'))}</span></div></div>
        <div class="callout">${tr(L('La "migliore" era solo la più fortunata. Questo è l\'<b>overfitting</b>: provando abbastanza strategie, una sembrerà geniale per caso. Parente stretto: il <b>survivorship bias</b>, cioè guardare solo i fondi ancora esistenti (quelli andati male sono stati chiusi e spariscono dalle statistiche). Difese: test fuori campione, poche regole con una ragione economica, contare quante strategie hai provato, includere costi e tasse.', 'The "best" one was just the luckiest. That\'s <b>overfitting</b>: try enough strategies and one will look brilliant by chance. A close relative: <b>survivorship bias</b>, i.e. looking only at funds that still exist (the losers were closed and vanish from the stats). Defences: out-of-sample tests, few rules with an economic rationale, counting how many strategies you tried, including costs and taxes.'))}</div></div>` : ''}
      ${nav(!!B)}`;
  }

  function runBacktest() {
    const all = Array.from({ length: 20 }, () => Fin.equity(Fin.simReturns(120, 0.07, 0.16)));
    const cagr = (e, a, b) => (e[b] / e[a]) ** (12 / (b - a)) - 1;
    const best = all.reduce((m, e) => cagr(e, 0, 60) > cagr(m, 0, 60) ? e : m, all[0]);
    S.bt = { all, best, inS: cagr(best, 0, 60), outS: cagr(best, 60, 120), n: (S.bt ? S.bt.n : 0) + 1 };
  }

  LessonKit.start({
    id: 6, unit: PRO_UNIT, state: S, concepts: CONCEPTS,
    prevHref: 'modulo-5.html', reviewFrom: [4, 5], quizSize: 8,
    badge: { icon: '📉', name: L('Risk manager', 'Risk manager') },
    next: L('Derivati: futures e opzioni', 'Derivatives: futures and options'), nextHref: 'modulo-7.html',
    steps: [
      { key: 'hook', label: L('Media che inganna', 'Misleading averages'), view: hook },
      { key: 'lab', label: L('Laboratorio del rischio', 'Risk lab'), view: lab },
      { key: 'dd', label: L('Drawdown', 'Drawdowns'), view: drawdown },
      { key: 'bt', label: L('Trappola del backtest', 'Backtest trap'), view: backtest },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      sim: () => simulate(),
      crash: () => { S.lab.crash = !S.lab.crash; simulate(); },
      bt: () => runBacktest(),
    },
    inputs: { dd: v => { S.dd = v; } },
  });
})();
