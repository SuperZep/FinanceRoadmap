/*
 * Modulo 11 · Progetto ed esame finale
 * Benvenuto → caso Ceramica Adriatica (analisi di bilancio) → valutazione DCF e decisione
 * → portafoglio con vincoli → memo d'investimento (PDF) → esame: 20 domande dai moduli 1-10, 80% → diploma.
 */
(function () {
  const { tr, money } = I18N;
  const { btn, slider, nav, L } = LessonKit;
  const { pct, fx, mln, eur } = Fin;

  const KEY = 'jri-pro-project';
  const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } })();
  const S = Object.assign({
    an: {}, v: { g1: 5, g2: 2, wacc: 8.5 }, decision: null,
    w: { eq: 60, cer: 15, gov: 20, ig: 0, au: 0, cash: 5 },
    memo: '',
  }, saved || {});
  const persist = () => localStorage.setItem(KEY, JSON.stringify({ an: S.an, v: S.v, decision: S.decision, w: S.w, memo: S.memo }));

  const CO = { rev: 800, ebitda: 140, da: 40, ebit: 100, tax: 24, capex: 50, nwc: 10, nd: 280, int: 14, sh: 50, px: 12.5 };
  const nopat = CO.ebit * (1 - CO.tax / 100), fcf0 = nopat + CO.da - CO.capex - CO.nwc;

  const CONCEPTS = {};
  Questions.all.forEach(q => {
    const c = COURSE.find(x => x.id === q.lesson);
    if (c && !CONCEPTS[q.concept]) CONCEPTS[q.concept] = L(`${c.title.it} (mod. ${c.id})`, `${c.title.en} (module ${c.id})`);
  });

  function welcome() {
    return `
      <h2>${tr(L('Il progetto finale 🎓', 'The final project 🎓'))}</h2>
      <p>${tr(L('Ora lavori come un analista: analizzi un\'azienda, la valuti, decidi, costruisci un portafoglio che rispetti dei vincoli e scrivi un <b>memo d\'investimento</b> che difende le tue scelte (lo scarichi in PDF e lo puoi presentare in classe). Poi l\'esame: 20 domande da tutti i moduli, serve l\'80%.', 'Now you work as an analyst: you analyse a company, value it, decide, build a portfolio that meets some constraints and write an <b>investment memo</b> defending your choices (you download it as a PDF and can present it in class). Then the exam: 20 questions from all modules, 80% needed.'))}</p>
      <div class="callout">${tr(L('Ceramica Adriatica S.p.A. è inventata, ma i numeri sono realistici. Per un lavoro su un\'azienda vera, usa il bilancio annuale che ogni società quotata pubblica nella sezione "Investor relations" del suo sito.', 'Ceramica Adriatica S.p.A. is made up, but the numbers are realistic. For a project on a real company, use the annual report every listed company publishes in the "Investor relations" section of its website.'))}</div>
      ${nav(true, L('Iniziamo →', 'Let\'s start →'))}`;
  }

  const AN = [
    { k: 'm', q: L('Margine EBITDA?', 'EBITDA margin?'), opts: ['12,5%', '17,5%', '22%'], a: '17,5%' },
    { k: 'fcf', q: L('Free cash flow operativo (NOPAT + ammortamenti − capex − Δcircolante)?', 'Operating free cash flow (NOPAT + D&A − capex − ΔNWC)?'), opts: ['56 M€', '76 M€', '100 M€'], a: '56 M€' },
    { k: 'lev', q: L('Debito netto / EBITDA?', 'Net debt / EBITDA?'), opts: ['0,5x', '2,0x', '3,5x'], a: '2,0x' },
    { k: 'ev', q: L('EV/EBITDA al prezzo di borsa (12,5 €)?', 'EV/EBITDA at the market price (€12.50)?'), opts: ['4,5x', '6,5x', '9x'], a: '6,5x' },
  ];
  function analysis() {
    const all = AN.every(x => S.an[x.k]);
    return `
      <h2>${tr(L('1. Analisi di Ceramica Adriatica 🏺', '1. Analysing Ceramica Adriatica 🏺'))}</h2>
      <table class="fs">
        <tr><td>${tr(L('Ricavi', 'Revenue'))}</td><td class="n">${mln(CO.rev)}</td></tr><tr><td>EBITDA</td><td class="n">${mln(CO.ebitda)}</td></tr>
        <tr><td>${tr(L('Ammortamenti', 'D&A'))}</td><td class="n">${mln(CO.da)}</td></tr><tr><td>EBIT</td><td class="n">${mln(CO.ebit)}</td></tr>
        <tr><td>${tr(L('Aliquota fiscale', 'Tax rate'))}</td><td class="n">${CO.tax}%</td></tr><tr><td>Capex</td><td class="n">${mln(CO.capex)}</td></tr>
        <tr><td>${tr(L('Aumento del circolante', 'Increase in working capital'))}</td><td class="n">${mln(CO.nwc)}</td></tr><tr><td>${tr(L('Debito netto', 'Net debt'))}</td><td class="n">${mln(CO.nd)}</td></tr>
        <tr><td>${tr(L('Azioni / prezzo', 'Shares / price'))}</td><td class="n">50 M · ${eur(CO.px, 2)}</td></tr></table>
      ${AN.map(x => `<p><b>${tr(x.q)}</b></p><div class="seg-btns">${x.opts.map(o => btn(o, S.an[x.k] === o ? 'primary' : '', `data-an="${x.k}|${o}"`)).join('')}
        ${S.an[x.k] ? `<span class="pill">${S.an[x.k] === x.a ? '✅' : '❌ ' + x.a}</span>` : ''}</div>`).join('')}
      ${all ? `<div class="callout fade-in">${tr(L('Profilo: margini discreti, leva moderata (2x), copertura interessi oltre 7x, multipli sotto i comparabili del modulo 2. Nessun segnale d\'allarme evidente. Ora la valutazione.', 'Profile: decent margins, moderate leverage (2x), interest cover above 7x, multiples below the module 2 peers. No obvious red flags. Now the valuation.'))}</div>` : ''}
      ${nav(all)}`;
  }

  function valuation() {
    const v = S.v;
    const r = Fin.dcf({ fcf0, g1: v.g1 / 100, years: 5, g2: v.g2 / 100, wacc: v.wacc / 100, netDebt: CO.nd, shares: CO.sh });
    const mos = 1 - CO.px / r.perShare;
    const D = { buy: L('🟢 Compro', '🟢 Buy'), hold: L('🟡 Osservo', '🟡 Watch'), avoid: L('🔴 Evito', '🔴 Avoid') };
    return `
      <h2>${tr(L('2. Valutazione e decisione 🧮', '2. Valuation and decision 🧮'))}</h2>
      <p>${tr(L(`FCF di partenza ${fx(fcf0, 0)} M€. Scegli le tue ipotesi: dovrai difenderle nel memo.`, `Starting FCF €${fx(fcf0, 0)}M. Choose your assumptions: you'll have to defend them in the memo.`))}</p>
      ${slider('v-g1', L('Crescita FCF anni 1-5', 'FCF growth years 1-5'), v.g1, -5, 15, 0.5, fx(v.g1, 2) + '%')}
      ${slider('v-g2', L('Crescita perpetua', 'Perpetual growth'), v.g2, 0, 3, 0.25, fx(v.g2, 2) + '%')}
      ${slider('v-wacc', 'WACC', v.wacc, 6, 12, 0.25, fx(v.wacc, 2) + '%')}
      <div class="kpis"><div class="kpi"><b>${eur(r.perShare, 2)}</b><span>${tr(L('Valore per azione', 'Value per share'))}</span></div>
        <div class="kpi"><b>${eur(CO.px, 2)}</b><span>${tr(L('Prezzo', 'Price'))}</span></div>
        <div class="kpi ${mos >= 0.2 ? 'good' : mos < 0 ? 'bad' : ''}"><b>${pct(mos, 0)}</b><span>${tr(L('Margine di sicurezza', 'Margin of safety'))}</span></div>
        <div class="kpi"><b>${pct(r.tvShare, 0)}</b><span>${tr(L('Peso valore terminale', 'Terminal value share'))}</span></div></div>
      <p><b>${tr(L('La tua decisione', 'Your decision'))}</b></p>
      <div class="seg-btns">${Object.entries(D).map(([k, t]) => btn(t, S.decision === k ? 'primary' : '', `data-dec="${k}"`)).join('')}</div>
      ${S.decision ? `<div class="callout fade-in" data-key="d${S.decision}">${tr(S.decision === 'buy' && mos < 0.2
        ? L('Attenzione: con le tue ipotesi il margine di sicurezza è sotto il 20%. Puoi comprare comunque, ma nel memo dovrai spiegare perché le tue ipotesi sono prudenti.', 'Careful: with your assumptions the margin of safety is below 20%. You can still buy, but in the memo you\'ll need to explain why your assumptions are conservative.')
        : L('Decisione registrata. Nel memo spiega le ipotesi chiave e cosa ti farebbe cambiare idea.', 'Decision recorded. In the memo, explain the key assumptions and what would change your mind.'))}</div>` : ''}
      ${nav(!!S.decision)}`;
  }

  const AS = [
    { k: 'eq', n: L('ETF azioni globali', 'Global equity ETF'), mu: 7, sd: 16 },
    { k: 'cer', n: L('Ceramica Adriatica', 'Ceramica Adriatica'), mu: 9, sd: 30 },
    { k: 'gov', n: L('Titoli di Stato euro', 'Euro government bonds'), mu: 3, sd: 6 },
    { k: 'ig', n: L('Obbligazioni societarie IG', 'IG corporate bonds'), mu: 3.8, sd: 7 },
    { k: 'au', n: L('Oro', 'Gold'), mu: 4, sd: 15 },
    { k: 'cash', n: L('Liquidità', 'Cash'), mu: 2, sd: 0.5 },
  ];
  const CORR = [
    [1, 0.6, 0.1, 0.35, 0.05, 0], [0.6, 1, 0.05, 0.3, 0, 0], [0.1, 0.05, 1, 0.7, 0.3, 0.1],
    [0.35, 0.3, 0.7, 1, 0.2, 0.1], [0.05, 0, 0.3, 0.2, 1, 0], [0, 0, 0.1, 0.1, 0, 1],
  ];
  function portCheck() {
    const w = AS.map(a => S.w[a.k] / 100), tot = AS.reduce((s, a) => s + S.w[a.k], 0);
    const p = Fin.portStats(w, AS, CORR);
    const checks = [
      { ok: tot === 100, t: L(`Pesi al 100% (ora ${tot}%)`, `Weights sum to 100% (now ${tot}%)`) },
      { ok: p.sd <= 12, t: L(`Volatilità attesa ≤ 12% (ora ${fx(p.sd, 1)}%)`, `Expected volatility ≤ 12% (now ${fx(p.sd, 1)}%)`) },
      { ok: S.w.cer <= 10, t: L('Singola azione (Ceramica) ≤ 10%', 'Single share (Ceramica) ≤ 10%') },
      { ok: AS.filter(a => S.w[a.k] >= 5).length >= 3, t: L('Almeno 3 asset con peso ≥ 5%', 'At least 3 assets weighing ≥ 5%') },
      { ok: S.w.cash >= 5, t: L('Almeno 5% di liquidità per le emergenze', 'At least 5% cash for emergencies') },
    ];
    return { p, checks, ok: checks.every(c => c.ok), sharpe: Fin.sharpe(p.mu, p.sd, 2) };
  }
  function portfolio() {
    const { p, checks, ok, sharpe } = portCheck();
    return `
      <h2>${tr(L('3. Il portafoglio con vincoli 🎯', '3. The constrained portfolio 🎯'))}</h2>
      <p>${tr(L('Il tuo cliente ha 100.000 €, orizzonte 10 anni, e ha firmato questi vincoli. Costruisci il portafoglio con lo Sharpe più alto che riesci rispettandoli tutti (rf 2%).', 'Your client has €100,000, a 10-year horizon, and has signed these constraints. Build the highest-Sharpe portfolio you can while meeting them all (rf 2%).'))}</p>
      ${AS.map(a => slider('w-' + a.k, L(`${tr(a.n)} (${fx(a.mu, 1)}% / σ ${fx(a.sd, 1)}%)`, `${tr(a.n)} (${fx(a.mu, 1)}% / σ ${fx(a.sd, 1)}%)`), S.w[a.k], 0, 80, 5, fx(S.w[a.k], 2) + '%')).join('')}
      <div class="flag-list">${checks.map(c => `<div class="flag ${c.ok ? 'right' : 'wrong'}"><span>${c.ok ? '✅' : '⛔'}</span><span>${tr(c.t)}</span></div>`).join('')}</div>
      <div class="kpis"><div class="kpi"><b>${fx(p.mu, 2)}%</b><span>${tr(L('Rendimento atteso', 'Expected return'))}</span></div>
        <div class="kpi"><b>${fx(p.sd, 2)}%</b><span>${tr(L('Volatilità', 'Volatility'))}</span></div>
        <div class="kpi ${sharpe >= 0.33 ? 'good' : ''}"><b>${fx(sharpe, 2)}</b><span>Sharpe</span></div>
        <div class="kpi"><b>${money(100000 * (1 + p.mu / 100) ** 10, 0)}</b><span>${tr(L('Valore atteso fra 10 anni', 'Expected value in 10 years'))}</span></div></div>
      ${ok ? `<div class="callout fade-in">${tr(sharpe >= 0.33 ? L('Ottimo: tutti i vincoli rispettati con uno Sharpe competitivo.', 'Great: all constraints met with a competitive Sharpe.') : L('Vincoli rispettati. Riesci ad alzare lo Sharpe? Suggerimento: guarda le correlazioni basse dell\'oro.', 'Constraints met. Can you raise the Sharpe? Hint: look at gold\'s low correlations.'))}</div>` : ''}
      ${nav(ok, ok ? null : L('Rispetta tutti i vincoli', 'Meet all constraints'))}`;
  }

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function projectData() {
    const r = Fin.dcf({ fcf0, g1: S.v.g1 / 100, years: 5, g2: S.v.g2 / 100, wacc: S.v.wacc / 100, netDebt: CO.nd, shares: CO.sh });
    const { p, sharpe } = portCheck();
    const D = { buy: L('Compro', 'Buy'), hold: L('Osservo', 'Watch'), avoid: L('Evito', 'Avoid') };
    let rules = [];
    try { const ks = JSON.parse(localStorage.getItem('jri-pro-rules') || '[]'); rules = ks; } catch (e) { /* niente */ }
    return {
      name: Store.profile.name, value: r.perShare, price: CO.px, mos: 1 - CO.px / r.perShare, v: S.v,
      decision: S.decision ? tr(D[S.decision]) : '—', weights: AS.map(a => [tr(a.n), S.w[a.k]]), mu: p.mu, sd: p.sd, sharpe,
      memo: S.memo.trim(), rules,
    };
  }
  function memo() {
    const n = S.memo.trim().length, ok = n >= 200;
    return `
      <h2>${tr(L('4. Il memo d\'investimento ✍️', '4. The investment memo ✍️'))}</h2>
      <p>${tr(L('Scrivi la tua tesi come se dovessi presentarla a un comitato d\'investimento: <b>perché</b> compri/osservi/eviti Ceramica Adriatica, quali sono le ipotesi chiave del DCF, i rischi principali, come hai costruito il portafoglio e <b>cosa ti farebbe cambiare idea</b>. Almeno 200 caratteri.', 'Write your thesis as if presenting it to an investment committee: <b>why</b> you buy/watch/avoid Ceramica Adriatica, the key DCF assumptions, the main risks, how you built the portfolio and <b>what would change your mind</b>. At least 200 characters.'))}</p>
      <textarea id="memo" class="memo" maxlength="1500" placeholder="${esc(tr(L('La mia tesi…', 'My thesis…')))}">${esc(S.memo)}</textarea>
      <p class="small muted" id="memo-count">${n} / 1500 ${tr(L('caratteri', 'characters'))}${ok ? ' ✅' : ''}</p>
      ${btn(L('⬇️ Scarica il memo (PDF)', '⬇️ Download the memo (PDF)'), 'block', `data-memopdf ${ok ? '' : 'disabled'}`)}
      <p class="small muted">${tr(L('Il PDF include valutazione, decisione, portafoglio e le regole che hai scelto nel modulo 9. Consegnalo al docente o presentalo in classe.', 'The PDF includes valuation, decision, portfolio and the rules you picked in module 9. Hand it to your teacher or present it in class.'))}</p>
      ${nav(ok, ok ? L('All\'esame →', 'To the exam →') : L('Scrivi almeno 200 caratteri', 'Write at least 200 characters'))}`;
  }

  function buildExam() {
    const pool = Questions.all.filter(q => q.lesson >= 1 && q.lesson <= 10);
    const missed = Questions.shuffle(Store.deckItems().map(i => Questions.get(i.qid)).filter(q => q && q.lesson <= 10)).slice(0, 6);
    const picked = missed.slice();
    for (let n = 1; n <= 10; n++) {
      const have = picked.filter(q => q.lesson === n).length;
      Questions.shuffle(pool.filter(x => x.lesson === n && !picked.includes(x))).slice(0, Math.max(0, 2 - have)).forEach(q => picked.push(q));
    }
    for (const q of Questions.shuffle(pool)) { if (picked.length >= 20) break; if (!picked.includes(q)) picked.push(q); }
    return Questions.shuffle(picked.slice(0, 20));
  }
  const passExtra = () => `
    <div class="diploma-card">
      <div class="emoji">📜</div>
      <h3>${tr(L('Il tuo diploma Pro è pronto!', 'Your Pro diploma is ready!'))}</h3>
      <a class="btn primary block" href="diploma.html">${tr(L('🎓 Apri e scarica il diploma', '🎓 Open and download your diploma'))}</a>
    </div>`;

  const kit = LessonKit.start({
    id: 11, unit: PRO_UNIT, state: S, concepts: CONCEPTS,
    prevHref: 'modulo-10.html',
    buildQuiz: buildExam,
    quizTitle: L('Esame finale', 'Final exam'),
    quizLabel: q => L(`Modulo ${q.lesson}`, `Module ${q.lesson}`),
    passTitle: L('Esame superato! Sei un Investitore Professionale 🎓', 'Exam passed! You\'re a Professional Investor 🎓'),
    passExtra,
    badge: { icon: '🎓', name: L('Investitore Professionale', 'Professional Investor') },
    steps: [
      { key: 'welcome', label: L('Benvenuto', 'Welcome'), view: welcome },
      { key: 'analysis', label: L('Analisi del caso', 'Case analysis'), view: analysis },
      { key: 'val', label: L('Valutazione', 'Valuation'), view: valuation },
      { key: 'port', label: L('Portafoglio', 'Portfolio'), view: portfolio },
      { key: 'memo', label: L('Memo d\'investimento', 'Investment memo'), view: memo },
    ],
    clicks: {
      an: b => { const [k, o] = b.dataset.an.split('|'); S.an[k] = o; persist(); },
      dec: b => { S.decision = b.dataset.dec; persist(); },
      memopdf: () => ProDiploma.downloadMemo(projectData()),
    },
    inputs: Object.assign(
      { 'v-g1': v => { S.v.g1 = v; persist(); }, 'v-g2': v => { S.v.g2 = v; persist(); }, 'v-wacc': v => { S.v.wacc = v; persist(); },
        memo: (v, el) => { S.memo = el.value; persist(); } },
      Object.fromEntries(AS.map(a => ['w-' + a.k, v => { S.w[a.k] = v; persist(); }])),
    ),
  });
})();
