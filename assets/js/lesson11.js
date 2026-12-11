/*
 * Lezione 11 · Scuole di pensiero per il portafoglio
 * Test "Che investitore sei?" → passivo vs attivo (e i costi) → value vs growth
 * → "La sfida dei portafogli" (60/40, all-weather, permanente...) → ribilanciamento → ripasso (8-10) → quiz.
 */
(function () {
  const { tr, money, num } = I18N;
  const { btn, slider, nav, L } = LessonKit;

  const CONCEPTS = {
    'passive-active': L('gestione passiva e attiva', 'passive and active investing'),
    'value-growth': L('value e growth', 'value and growth'),
    rebalancing: L('ribilanciamento', 'rebalancing'),
    costs: L('costi dei fondi', 'fund costs'),
    portfolios: L('portafogli classici', 'classic portfolios'),
  };

  /* ---------- test della personalità ---------- */
  const TYPES = {
    turtle: { icon: '🐢', t: L('La tartaruga paziente', 'The patient turtle'),
      d: L('Sei un investitore <b>passivo</b>: compri tutto il mercato con ETF a basso costo e lasci lavorare il tempo. È l\'idea di John Bogle, fondatore di Vanguard.', 'You\'re a <b>passive</b> investor: you buy the whole market with low-cost ETFs and let time do the work. It\'s John Bogle\'s idea, the founder of Vanguard.') },
    hunter: { icon: '🏷️', t: L('Il cacciatore di saldi', 'The bargain hunter'),
      d: L('Sei un investitore <b>value</b>: cerchi aziende solide che costano poco rispetto a quanto valgono. Come Benjamin Graham e il suo allievo Warren Buffett.', 'You\'re a <b>value</b> investor: you look for solid companies that cost little compared to what they\'re worth. Like Benjamin Graham and his student Warren Buffett.') },
    scout: { icon: '🔭', t: L('Il talent scout', 'The talent scout'),
      d: L('Sei un investitore <b>growth</b>: punti sulle aziende che crescono velocissime, anche se oggi costano care. Philip Fisher ne è stato un pioniere.', 'You\'re a <b>growth</b> investor: you bet on companies growing very fast, even if they look expensive today. Philip Fisher was a pioneer of this.') },
    meteo: { icon: '🌦️', t: L('Il meteorologo', 'The weather forecaster'),
      d: L('Sei un investitore <b>macro</b>: guardi tassi, inflazione e banche centrali per capire che "stagione" arriva. Ray Dalio ha costruito così il portafoglio all-weather.', 'You\'re a <b>macro</b> investor: you watch rates, inflation and central banks to guess which "season" is coming. Ray Dalio built the all-weather portfolio this way.') },
  };
  const QUIZ = [
    { q: L('Il tuo motto?', 'Your motto?'), a: [
      ['turtle', L('Piano piano si va lontano', 'Slow and steady wins the race')],
      ['hunter', L('Compro solo quando è in saldo', 'I only buy when it\'s on sale')],
      ['scout', L('Il futuro è delle idee nuove', 'The future belongs to new ideas')],
      ['meteo', L('Prima di uscire guardo il cielo', 'I check the sky before going out')]] },
    { q: L('Al centro commerciale tu...', 'At the shopping centre you...'), a: [
      ['hunter', L('cerchi il cartello −50%', 'look for the −50% sign')],
      ['meteo', L('pensi se i prezzi saliranno il mese prossimo', 'wonder if prices will rise next month')],
      ['turtle', L('compri le solite cose buone e vai a casa', 'buy the usual good stuff and go home')],
      ['scout', L('provi il gadget appena uscito', 'try the gadget that just came out')]] },
    { q: L('Un\'azione che hai crolla del 30%. Tu...', 'A share you own drops 30%. You...'), a: [
      ['scout', L('resisti: l\'idea è forte e crescerà', 'hold on: the idea is strong and will grow')],
      ['turtle', L('non lo noti nemmeno: hai un ETF su tutto il mondo', 'don\'t even notice: you own a world ETF')],
      ['meteo', L('controlli cosa stanno facendo i tassi', 'check what interest rates are doing')],
      ['hunter', L('ne compri altre: ora è in saldo!', 'buy more: now it\'s on sale!')]] },
    { q: L('Quanto tempo vuoi dedicare agli investimenti?', 'How much time do you want to spend investing?'), a: [
      ['meteo', L('Leggo notizie economiche ogni giorno', 'I read economic news every day')],
      ['scout', L('Seguo startup e nuove tecnologie', 'I follow startups and new tech')],
      ['hunter', L('Studio i conti delle aziende', 'I study companies\' accounts')],
      ['turtle', L('Un\'ora all\'anno, il resto è vita!', 'One hour a year, the rest is life!')]] },
  ];

  /* ---------- value o growth ---------- */
  const COMPANIES = [
    { k: 'cookies', icon: '🍪', a: 'value', t: L('Fabbrica di biscotti con 100 anni di storia: utili stabili, azione che costa poco', 'A 100-year-old biscuit factory: steady profits, cheap share price') },
    { k: 'robots', icon: '🤖', a: 'growth', t: L('Startup di robot: cresce del 60% l\'anno ma non fa ancora utili', 'Robot startup: growing 60% a year but no profits yet') },
    { k: 'bank', icon: '🏦', a: 'value', t: L('Banca solida, dividendo alto, prezzo basso rispetto agli utili', 'Solid bank, high dividend, low price compared to profits') },
    { k: 'games', icon: '🎮', a: 'growth', t: L('App di videogiochi che raddoppia gli utenti ogni anno: azione carissima', 'Gaming app doubling its users every year: very pricey share') },
    { k: 'cars', icon: '🚗', a: 'growth', t: L('Auto elettriche di cui parlano tutti: prezzo altissimo rispetto agli utili di oggi', 'Electric cars everyone talks about: price far above today\'s profits') },
  ];

  /* ---------- la sfida dei portafogli ---------- */
  const A = { stock: [0.085, 0.16], bond: [0.025, 0.05], lbond: [0.03, 0.09], gold: [0.03, 0.15], comm: [0.02, 0.17], cash: [0.015, 0.005] };
  const CRASH = { stock: -0.35, bond: 0.04, lbond: 0.12, gold: 0.15, comm: -0.2, cash: 0.01 }; // anno di crisi (inventato)
  const PORTS = [
    { k: 'p100', icon: '🚀', color: '#6c4dff', t: L('100% azioni', '100% shares'), mix: { stock: 1 },
      d: L('Tutto in azioni mondiali: massima crescita attesa, ma cadute profonde.', 'All world shares: highest expected growth, but deep falls.') },
    { k: 'p6040', icon: '⚖️', color: '#4aa3ff', t: L('60/40', '60/40'), mix: { stock: 0.6, bond: 0.4 },
      d: L('Il classico: 60% azioni per crescere, 40% obbligazioni per ammortizzare.', 'The classic: 60% shares to grow, 40% bonds to cushion.') },
    { k: 'pall', icon: '🌦️', color: '#3cc6a1', t: L('All-weather', 'All-weather'), mix: { stock: 0.3, lbond: 0.4, bond: 0.15, gold: 0.075, comm: 0.075 },
      d: L('Di Ray Dalio: pensato per ogni "stagione" (crescita, crisi, inflazione, deflazione). 30% azioni, 55% obbligazioni, 7,5% oro, 7,5% materie prime.', 'By Ray Dalio: built for every "season" (growth, crisis, inflation, deflation). 30% shares, 55% bonds, 7.5% gold, 7.5% commodities.') },
    { k: 'pperm', icon: '🧱', color: '#f5b81c', t: L('Permanente', 'Permanent'), mix: { stock: 0.25, lbond: 0.25, gold: 0.25, cash: 0.25 },
      d: L('Di Harry Browne: quattro parti uguali di azioni, obbligazioni lunghe, oro e liquidità.', 'By Harry Browne: four equal parts of shares, long bonds, gold and cash.') },
  ];
  const YEARS = 20;
  function race() {
    const crashYear = 4 + Math.floor(Math.random() * 12);
    const yearly = [];
    for (let y = 0; y < YEARS; y++) {
      const r = {};
      const mood = gaussRandom(); // un po' di "clima" comune
      Object.keys(A).forEach(k => {
        const [mu, sd] = A[k];
        r[k] = y === crashYear ? CRASH[k] : mu + sd * (0.5 * mood * (k === 'stock' || k === 'comm' ? 1 : k === 'lbond' || k === 'gold' ? -0.4 : 0) + 0.85 * gaussRandom());
      });
      yearly.push(r);
    }
    return PORTS.map(p => {
      let v = 1000, peak = 1000, dd = 0;
      const vals = [v];
      yearly.forEach(r => {
        v *= 1 + Object.entries(p.mix).reduce((s, [k, w]) => s + w * r[k], 0); // ribilanciato ogni anno
        peak = Math.max(peak, v); dd = Math.min(dd, v / peak - 1);
        vals.push(v);
      });
      return { k: p.k, vals, final: v, dd };
    });
  }

  const S = {
    answers: {}, sort: {}, sortChecked: false, fee: 1.5,
    port: 'p6040', bet: null, race: null, races: 0,
    reb: { stock: 700, bond: 300 },
  };

  function profile() {
    const done = Object.keys(S.answers).length === QUIZ.length;
    let best = null;
    if (done) {
      const count = {};
      Object.values(S.answers).forEach(k => { count[k] = (count[k] || 0) + 1; });
      best = Object.keys(TYPES).sort((a, b) => (count[b] || 0) - (count[a] || 0))[0];
    }
    return `
      <h2>${tr(L('Che investitore sei? 🧭', 'What kind of investor are you? 🧭'))}</h2>
      <p>${tr(L('Nel mondo degli investimenti ci sono diverse "scuole di pensiero". Rispondi d\'istinto: non ci sono risposte sbagliate.', 'In investing there are several "schools of thought". Answer on instinct: there are no wrong answers.'))}</p>
      ${QUIZ.map((x, i) => `<div class="pq"><b>${i + 1}. ${tr(x.q)}</b>
        <div class="pq-opts">${x.a.map(([k, t]) => `<button class="${S.answers[i] === k ? 'on' : ''}" data-pq="${i}" data-v="${k}">${tr(t)}</button>`).join('')}</div></div>`).join('')}
      ${best ? `<div class="profile-card fade-in" data-key="p-${best}"><span class="emoji">${TYPES[best].icon}</span><h3>${tr(TYPES[best].t)}</h3><p>${tr(TYPES[best].d)}</p></div>
        <p class="small muted center">${tr(L('Nessuno stile è giusto per tutti, e molti investitori ne mescolano più d\'uno. Vediamoli da vicino.', 'No style is right for everyone, and many investors mix several. Let\'s look at them closely.'))}</p>` : ''}
      ${nav(done)}`;
  }

  function grow(rate, years) {
    const out = [10000];
    for (let y = 1; y <= years; y++) out.push(out[y - 1] * (1 + rate));
    return out;
  }
  function fees() {
    const gross = 0.06, Y = 30;
    const cheap = grow(gross - 0.002, Y), dear = grow(gross - S.fee / 100, Y);
    const gap = cheap[Y] - dear[Y];
    return `
      <h2>${tr(L('Passivo o attivo? E i costi 💸', 'Passive or active? And the costs 💸'))}</h2>
      <div class="split">
        <div class="split-col need"><div class="split-title">🐢 ${tr(L('Passivo', 'Passive'))}</div><p class="small">${tr(L('Un ETF copia un indice (es. le 1.500 aziende più grandi del mondo). Nessuno sceglie: costa pochissimo, circa 0,1-0,3% l\'anno.', 'An ETF copies an index (e.g. the world\'s 1,500 largest companies). Nobody picks: it costs very little, about 0.1-0.3% a year.'))}</p></div>
        <div class="split-col want"><div class="split-title">🎯 ${tr(L('Attivo', 'Active'))}</div><p class="small">${tr(L('Un gestore sceglie cosa comprare per battere l\'indice. Costa di più, spesso 1,5-2,5% l\'anno. Negli studi su molti anni, la maggior parte dei fondi attivi fa peggio del proprio indice, dopo i costi.', 'A manager picks what to buy to beat the index. It costs more, often 1.5-2.5% a year. Studies over many years show most active funds do worse than their index, after costs.'))}</p></div>
      </div>
      <p>${tr(L('Investi 10.000 € per 30 anni. Il mercato rende il 6% l\'anno. Quanto pesa il costo?', 'You invest €10,000 for 30 years. The market returns 6% a year. How much does the cost weigh?'))}</p>
      ${slider('fee', L('Costo annuo del fondo', 'Fund\'s yearly cost'), S.fee, 0.2, 2.5, 0.1, num(S.fee, 1) + '%')}
      ${lineChart({ series: [{ values: cheap, color: 'var(--ok)' }, { values: dear, color: 'var(--pink)', dash: true }], xLabels: [[0, '0'], [15, '15'], [30, '30 ' + tr(L('anni', 'yrs'))]] })}
      <div class="legend"><span><i style="background:var(--ok)"></i>ETF 0,2%: ${money(cheap[Y])}</span><span><i style="background:var(--pink)"></i>${num(S.fee, 1)}%: ${money(dear[Y])}</span></div>
      <div class="callout">${gap > 1 ? tr(L(`La differenza è di <b>${money(gap)}</b>: soldi finiti in costi, non a te. Un costo che sembra piccolo, con l'interesse composto, diventa enorme.`, `The difference is <b>${money(gap)}</b>: money that went to costs, not to you. A cost that looks small becomes huge with compound interest.`))
        : tr(L('Con costi uguali, il risultato è uguale. Prova ad alzare il costo.', 'With equal costs, the result is equal. Try raising the cost.'))}</div>
      ${nav(S.fee >= 1)}`;
  }

  function valueGrowth() {
    const all = COMPANIES.every(c => S.sort[c.k]);
    const right = COMPANIES.filter(c => S.sort[c.k] === c.a).length;
    return `
      <h2>${tr(L('Saldi o razzi? Value vs growth 🏷️🚀', 'Bargains or rockets? Value vs growth 🏷️🚀'))}</h2>
      <p>${tr(L('<b>Value</b>: aziende solide che costano poco rispetto agli utili (come comprare in saldo). <b>Growth</b>: aziende che crescono in fretta e per questo costano care. Classifica queste aziende (inventate).', '<b>Value</b>: solid companies that are cheap compared to profits (like buying on sale). <b>Growth</b>: fast-growing companies, which is why they\'re expensive. Sort these (made-up) companies.'))}</p>
      <div class="sort-list">${COMPANIES.map(c => {
        const v = S.sort[c.k];
        const mark = S.sortChecked ? (v === c.a ? ' right' : ' wrong') : '';
        return `<div class="sort-row${mark}"><span>${c.icon} ${tr(c.t)}</span>
          <span class="seg">
            <button class="${v === 'value' ? 'on' : ''}" data-vg="${c.k}" data-v="value">🏷️ Value</button>
            <button class="${v === 'growth' ? 'on' : ''}" data-vg="${c.k}" data-v="growth">🚀 Growth</button>
          </span></div>`;
      }).join('')}</div>
      ${!S.sortChecked ? btn(L('Controlla', 'Check'), 'primary block', `data-vgcheck ${all ? '' : 'disabled'}`)
        : `<div class="callout fade-in"><b>${right} / ${COMPANIES.length}</b> ${tr(L('giuste.', 'right.'))}
          ${tr(L('A volte vince il value, a volte il growth: per anni l\'uno fa meglio dell\'altro, poi si invertono. Un ETF mondiale li contiene entrambi.', 'Sometimes value wins, sometimes growth: one beats the other for years, then they swap. A world ETF holds both.'))}</div>`}
      ${nav(S.sortChecked)}`;
  }

  function mixBar(p) {
    const names = { stock: L('azioni', 'shares'), bond: L('obblig.', 'bonds'), lbond: L('obblig. lunghe', 'long bonds'), gold: L('oro', 'gold'), comm: L('mat. prime', 'commod.'), cash: L('liquidità', 'cash') };
    const colors = { stock: '#6c4dff', bond: '#4aa3ff', lbond: '#2f7bd6', gold: '#f5b81c', comm: '#ff8a5b', cash: '#3cc6a1' };
    return `<div class="stack">${Object.entries(p.mix).map(([k, w]) => `<div style="flex:${w};background:${colors[k]}" title="${tr(names[k])}">${w >= 0.2 ? num(w * 100, 0) + '%' : ''}</div>`).join('')}</div>
      <div class="legend">${Object.entries(p.mix).map(([k, w]) => `<span><i style="background:${colors[k]}"></i>${tr(names[k])} ${num(w * 100, 1)}%</span>`).join('')}</div>`;
  }
  function portfolios() {
    const p = PORTS.find(x => x.k === S.port);
    const R = S.race;
    const ranked = R ? R.slice().sort((a, b) => b.final - a.final) : [];
    const pp = k => PORTS.find(x => x.k === k);
    return `
      <h2>${tr(L('La sfida dei portafogli 🏁', 'The portfolio race 🏁'))}</h2>
      <p>${tr(L('Quattro ricette famose per mescolare gli investimenti. Toccale per vedere gli ingredienti.', 'Four famous recipes for mixing investments. Tap them to see the ingredients.'))}</p>
      <div class="tabs">${PORTS.map(x => `<button class="${S.port === x.k ? 'on' : ''}" data-port="${x.k}">${x.icon} ${tr(x.t)}</button>`).join('')}</div>
      <div data-key="mix-${p.k}">${mixBar(p)}<p class="small">${tr(p.d)}</p></div>
      <h3>${tr(L('Scommetti: chi arriva più in alto dopo 20 anni?', 'Place your bet: who ends highest after 20 years?'))}</h3>
      <div class="seg wide">${PORTS.map(x => `<button class="${S.bet === x.k ? 'on' : ''}" data-bet="${x.k}">${x.icon}</button>`).join('')}</div>
      <div class="row">${btn(R ? L('🔁 Altri 20 anni', '🔁 Another 20 years') : L('🏁 Via!', '🏁 Go!'), 'primary', `data-race ${S.bet ? '' : 'disabled'}`)}</div>
      ${R ? `<div data-key="race${S.races}" class="fade-in">${lineChart({ series: R.map(r => ({ values: r.vals, color: pp(r.k).color })), baseline: 1000, xLabels: [[0, '0'], [10, '10'], [20, '20 ' + tr(L('anni', 'yrs'))]] })}
        <table class="sim"><tr><th></th><th>${tr(L('Finale', 'Final'))}</th><th>${tr(L('Caduta peggiore', 'Worst drop'))}</th></tr>
          ${ranked.map((r, i) => `<tr${r.k === S.bet ? ' class="me"' : ''}><td><span class="dot" style="background:${pp(r.k).color}"></span>${i === 0 ? '🥇 ' : ''}${pp(r.k).icon} ${tr(pp(r.k).t)}</td><td><b>${money(r.final)}</b></td><td>${num(r.dd * 100, 0)}%</td></tr>`).join('')}</table>
        <div class="callout">${ranked[0].k === S.bet ? '🎉 ' + tr(L('Hai indovinato! ', 'You got it! ')) : ''}${tr(L('Rifai la gara più volte: spesso vince chi ha più azioni, ma soffre le cadute più profonde. I portafogli misti arrivano un po\' più in basso ma con un viaggio più tranquillo. Il "migliore" è quello che riesci a tenere anche nella tempesta.', 'Run the race several times: the one with most shares often wins, but suffers the deepest falls. Mixed portfolios end a bit lower but with a calmer ride. The "best" is the one you can hold on to even in a storm.'))}</div></div>` : ''}
      <p class="small muted">${tr(L('Simulazione casuale con un anno di crisi inventato: non sono dati reali.', 'Random simulation with a made-up crisis year: not real data.'))}</p>
      ${nav(S.races >= 2)}`;
  }

  function rebalance() {
    const { stock, bond } = S.reb;
    const ok = stock === 600 && bond === 400;
    return `
      <h2>${tr(L('Ribilanciare: rimettere in ordine 🔧', 'Rebalancing: tidying up 🔧'))}</h2>
      <p>${tr(L('Avevi scelto un 60/40 con 1.000 €. Dopo un anno d\'oro per le azioni ti ritrovi con 700 € in azioni e 300 € in obbligazioni: ora rischi più di quanto volevi. Riporta il portafoglio al 60/40 (fingiamo che il totale resti 1.000 €).', 'You picked a 60/40 with €1,000. After a golden year for shares you have €700 in shares and €300 in bonds: you\'re now taking more risk than you wanted. Bring the portfolio back to 60/40 (let\'s pretend the total stays €1,000).'))}</p>
      <div class="stack"><div style="flex:${stock};background:#6c4dff">📈 ${money(stock)}</div><div style="flex:${bond};background:#4aa3ff">📜 ${money(bond)}</div></div>
      <p class="center"><b>${num(stock / 10, 0)}% / ${num(bond / 10, 0)}%</b></p>
      <div class="row">
        ${btn(L('📈→📜 Vendi 50 € di azioni', '📈→📜 Sell €50 of shares'), ok ? '' : 'primary', `data-reb="sell" ${stock <= 500 ? 'disabled' : ''}`)}
        ${btn(L('📜→📈 Vendi 50 € di obbligazioni', '📜→📈 Sell €50 of bonds'), '', `data-reb="buy" ${bond <= 200 ? 'disabled' : ''}`)}
      </div>
      ${ok ? `<div class="callout fade-in">✅ ${tr(L('Perfetto! Hai venduto un po\' di ciò che era salito e comprato ciò che era rimasto indietro: in pratica "vendi caro e compri a sconto", senza indovinare il futuro. Basta farlo una volta l\'anno.', 'Perfect! You sold some of what went up and bought what lagged behind: in practice "sell high, buy low", without predicting the future. Once a year is enough.'))}</div>` : ''}
      ${nav(ok)}`;
  }

  LessonKit.start({
    id: 11,
    state: S,
    concepts: CONCEPTS,
    reviewFrom: [8, 9, 10],
    quizSize: 10,
    badge: { icon: '🧭', name: L('Stratega del portafoglio', 'Portfolio strategist') },
    next: L('Cripto e assicurazioni', 'Crypto and insurance'),
    nextHref: 'lesson-12.html',
    steps: [
      { key: 'profile', label: L('Che investitore sei?', 'What investor are you?'), view: profile },
      { key: 'fees', label: L('Passivo, attivo e costi', 'Passive, active and costs'), view: fees },
      { key: 'vg', label: L('Value vs growth', 'Value vs growth'), view: valueGrowth },
      { key: 'race', label: L('La sfida dei portafogli', 'The portfolio race'), view: portfolios },
      { key: 'reb', label: L('Ribilanciamento', 'Rebalancing'), view: rebalance },
    ],
    clicks: {
      pq: b => { S.answers[b.dataset.pq] = b.dataset.v; },
      vgcheck: () => { S.sortChecked = true; if (COMPANIES.every(c => S.sort[c.k] === c.a) && window.confetti) setTimeout(() => confetti(60), 100); },
      vg: b => { if (!S.sortChecked) S.sort[b.dataset.vg] = b.dataset.v; },
      port: b => { S.port = b.dataset.port; },
      bet: b => { S.bet = b.dataset.bet; },
      race: () => { S.race = race(); S.races++; },
      reb: b => {
        const d = b.dataset.reb === 'sell' ? 50 : -50;
        S.reb = { stock: S.reb.stock - d, bond: S.reb.bond + d };
        if (S.reb.stock === 600 && window.confetti) setTimeout(() => confetti(50), 100);
      },
    },
    inputs: { fee: v => { S.fee = Math.round(v * 10) / 10; } },
  });
})();
