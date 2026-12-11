/*
 * Modulo 10 · Fiscalità, regole ed ESG (Italia)
 * Calcolatore delle tasse sui rendimenti e compensazione delle minusvalenze → bollo e regimi fiscali
 * → MiFID II e KID → ESG e greenwashing → ripasso → quiz.
 */
(function () {
  const { tr, money } = I18N;
  const { btn, slider, nav, L } = LessonKit;
  const { pct, fx } = Fin;

  const CONCEPTS = {
    'tax-rates': L('aliquote: 26%, 12,5% e cripto', 'tax rates: 26%, 12.5% and crypto'),
    'loss-offset': L('minusvalenze: redditi diversi e di capitale', 'capital losses: "redditi diversi" vs "redditi di capitale"'),
    regimes: L('regime amministrato, dichiarativo e bollo', 'administered vs declarative regime and stamp duty'),
    mifid: L('MiFID II e KID', 'MiFID II and the KID'),
    esg: L('ESG, SFDR e greenwashing', 'ESG, SFDR and greenwashing'),
  };

  const INSTR = {
    stock: { t: L('Azione o obbligazione societaria', 'Share or corporate bond'), rate: 0.26, cat: 'div' },
    etf: { t: L('ETF / fondo azionario', 'Equity ETF / fund'), rate: 0.26, cat: 'cap' },
    btp: { t: L('BTP o titolo di Stato "white list"', 'BTP or "white list" government bond'), rate: 0.125, cat: 'div' },
    etfb: { t: L('ETF con 60% titoli di Stato', 'ETF with 60% government bonds'), rate: 0.6 * 0.125 + 0.4 * 0.26, cat: 'cap' },
    crypto: { t: L('Cripto-attività', 'Crypto-assets'), rate: 0.33, cat: 'div' },
  };
  const S = { tax: { inst: 'stock', gain: 3000, loss: 5000 }, regime: null, kid: {}, gw: {}, gwDone: false };

  function taxes() {
    const t = S.tax, I = INSTR[t.inst];
    const canOffset = I.cat === 'div';
    const taxable = canOffset ? Math.max(0, t.gain - t.loss) : t.gain;
    const tax = taxable * I.rate, left = canOffset ? Math.max(0, t.loss - t.gain) : t.loss;
    return `
      <h2>${tr(L('Le tasse sui rendimenti in Italia 🇮🇹', 'Tax on investment returns in Italy 🇮🇹'))}</h2>
      <p>${tr(L('Regola base: <b>26%</b> su plusvalenze, dividendi e cedole. <b>12,5%</b> sui titoli di Stato italiani ed esteri della "white list" (e sulla quota di questi titoli dentro fondi ed ETF). Dal 2026 le <b>cripto-attività</b> sono tassate al <b>33%</b>. Le minusvalenze sono "redditi diversi" e si possono compensare entro i 4 anni successivi, ma <b>non</b> con i guadagni di ETF e fondi, che sono "redditi di capitale".', 'Basic rule: <b>26%</b> on capital gains, dividends and coupons. <b>12.5%</b> on Italian and "white list" foreign government bonds (and on the share of such bonds inside funds and ETFs). From 2026 <b>crypto-assets</b> are taxed at <b>33%</b>. Capital losses are "redditi diversi" and can be offset over the following 4 years, but <b>not</b> against gains on ETFs and funds, which are "redditi di capitale".'))}</p>
      <div class="seg-btns">${Object.entries(INSTR).map(([k, v]) => btn(v.t, t.inst === k ? 'primary' : '', `data-inst="${k}"`)).join('')}</div>
      ${slider('tx-gain', L('Guadagno realizzato quest\'anno', 'Gain realised this year'), t.gain, 500, 20000, 500, money(t.gain))}
      ${slider('tx-loss', L('Minusvalenze degli anni scorsi (da azioni)', 'Losses from previous years (on shares)'), t.loss, 0, 10000, 500, money(t.loss))}
      <div class="kpis">
        <div class="kpi"><b>${pct(I.rate, 1)}</b><span>${tr(L('Aliquota', 'Rate'))}</span></div>
        <div class="kpi"><b>${money(taxable)}</b><span>${tr(L('Imponibile', 'Taxable amount'))}</span></div>
        <div class="kpi bad"><b>${money(tax)}</b><span>${tr(L('Imposta', 'Tax'))}</span></div>
        <div class="kpi"><b>${money(left)}</b><span>${tr(L('Minusvalenze ancora da usare', 'Losses still to use'))}</span></div>
      </div>
      <div class="callout" data-key="tx${t.inst}">${canOffset
        ? tr(L('Plusvalenza su un titolo "diretto" (o cripto): è un reddito diverso, quindi le minusvalenze passate la compensano.', 'Gain on a "direct" security (or crypto): it\'s a reddito diverso, so past losses offset it.'))
        : tr(L('Guadagno su ETF/fondo: è <b>reddito di capitale</b>, le minusvalenze <b>non</b> si possono usare e rischiano di scadere dopo 4 anni. Per questo chi ha minusvalenze spesso le "recupera" con azioni, obbligazioni, ETC o certificati. Una perdita su ETF, invece, è reddito diverso e compensa guadagni su azioni.', 'Gain on an ETF/fund: it\'s <b>reddito di capitale</b>, losses <b>can\'t</b> be used and may expire after 4 years. That\'s why investors with losses often "recover" them with shares, bonds, ETCs or certificates. A loss on an ETF, by contrast, is a reddito diverso and offsets gains on shares.'))}</div>
      <p class="small muted">${tr(L('Regole in vigore a fine 2026, semplificate a scopo didattico. Le leggi fiscali cambiano spesso: per i casi reali serve un commercialista.', 'Rules in force at end-2026, simplified for teaching. Tax law changes often: real cases need an accountant.'))}</p>
      ${nav(true)}`;
  }

  const REGIMES = {
    amm: { t: L('Regime amministrato', 'Administered regime'), d: L('La banca o il broker italiano fa da <b>sostituto d\'imposta</b>: calcola e paga le tasse a ogni operazione, tiene il conto delle minusvalenze. Non devi dichiarare nulla. È il regime più semplice e il più diffuso.', 'The Italian bank or broker acts as <b>withholding agent</b>: it calculates and pays tax on each transaction and tracks your losses. You don\'t have to declare anything. It\'s the simplest and most common regime.') },
    dich: { t: L('Regime dichiarativo', 'Declarative regime'), d: L('Tipico dei broker esteri: sei tu a riportare guadagni, perdite e redditi nella dichiarazione dei redditi (quadri RT, RM, RW) e a pagare. Al posto del bollo si paga l\'<b>IVAFE</b> (0,2%). Più flessibile, ma errori e dimenticanze costano sanzioni.', 'Typical of foreign brokers: you report gains, losses and income in your tax return (RT, RM, RW sections) and pay. Instead of stamp duty you pay <b>IVAFE</b> (0.2%). More flexible, but errors and omissions bring penalties.') },
    gest: { t: L('Regime del risparmio gestito', 'Managed-savings regime'), d: L('Per le gestioni patrimoniali: le tasse si pagano sul risultato maturato a fine anno, compensando automaticamente guadagni e perdite di ogni tipo. Utile, ma la gestione ha costi.', 'For discretionary mandates: tax is paid on the result accrued at year-end, automatically netting gains and losses of every kind. Useful, but management has a cost.') },
  };
  function regimes() {
    const r = S.regime && REGIMES[S.regime];
    return `
      <h2>${tr(L('Bollo e regimi fiscali 🧾', 'Stamp duty and tax regimes 🧾'))}</h2>
      <p>${tr(L('Oltre alle tasse sui guadagni c\'è un costo fisso: l\'<b>imposta di bollo</b> dello 0,2% annuo sul valore del deposito titoli (per le persone fisiche, senza tetto). Su 100.000 € sono 200 € l\'anno, anche se il portafoglio perde. Poi c\'è da scegliere come si pagano le tasse. Tocca un regime.', 'Besides tax on gains there\'s a fixed cost: <b>stamp duty</b> of 0.2% a year on the value of your securities account (for individuals, no cap). On €100,000 that\'s €200 a year, even if the portfolio loses. Then you choose how tax is paid. Tap a regime.'))}</p>
      <div class="choices">${Object.entries(REGIMES).map(([k, v]) => `<button class="choice ${S.regime === k ? 'selected' : ''}" data-regime="${k}"><strong>${tr(v.t)}</strong></button>`).join('')}</div>
      ${r ? `<div class="callout fade-in" data-key="r${S.regime}">${tr(r.d)}</div>` : ''}
      <details class="deep"><summary>${tr(L('Approfondimento: dividendi esteri e doppia imposizione', 'Deep dive: foreign dividends and double taxation'))}</summary>
        <p>${tr(L('Su un dividendo di un\'azione americana gli USA trattengono di solito il 15% (con il modulo W-8BEN); in Italia si paga poi il 26% sul netto ricevuto. Il carico totale arriva a circa il 37%. Per questo molti preferiscono ETF ad <b>accumulazione</b> domiciliati in Irlanda, che reinvestono i dividendi e rinviano la tassazione italiana alla vendita.', 'On a dividend from a US share the US usually withholds 15% (with the W-8BEN form); Italy then charges 26% on the net amount received. The total burden reaches about 37%. That\'s why many prefer Irish-domiciled <b>accumulating</b> ETFs, which reinvest dividends and defer Italian tax until sale.'))}</p></details>
      ${nav(!!S.regime)}`;
  }

  const KIDQ = [
    { k: 'sri', q: L('Che livello di rischio ha questo prodotto (indicatore da 1 a 7)?', 'What risk level does this product have (1 to 7 indicator)?'), opts: ['2', '5', '7'], a: '5' },
    { k: 'cost', q: L('Su 10.000 € investiti per 5 anni, quanto costa in totale?', 'On €10,000 invested for 5 years, what is the total cost?'), opts: ['85 €', '1.012 €', '0 €'], a: '1.012 €' },
    { k: 'bad', q: L('Nello scenario "sfavorevole" a 5 anni, quanto ti restituisce?', 'In the "unfavourable" 5-year scenario, how much do you get back?'), opts: ['6.900 €', '10.000 €', '12.800 €'], a: '6.900 €' },
  ];
  function kid() {
    const all = KIDQ.every(x => S.kid[x.k]);
    return `
      <h2>${tr(L('MiFID II e il KID 📄', 'MiFID II and the KID 📄'))}</h2>
      <p>${tr(L('La direttiva europea <b>MiFID II</b> protegge gli investitori: la banca deve profilarti con un questionario (esperienza, obiettivi, tolleranza al rischio), vendere solo prodotti <b>adeguati</b>, dichiarare tutti i costi prima e dopo. Per i prodotti "preassemblati" (fondi, polizze, certificati) devi ricevere il <b>KID</b>, un documento standard di 3 pagine. Leggi questo KID di un fondo inventato e rispondi.', 'The EU <b>MiFID II</b> directive protects investors: the bank must profile you with a questionnaire (experience, goals, risk tolerance), sell only <b>suitable</b> products and disclose all costs before and after. For "packaged" products (funds, insurance policies, certificates) you must receive a <b>KID</b>, a standard 3-page document. Read this made-up fund KID and answer.'))}</p>
      <div class="card" style="background:#fff;border:2px solid #d7e3ee">
        <p class="small"><b>${tr(L('Documento contenente le informazioni chiave', 'Key information document'))}</b> · Fondo Crescita Globale (${tr(L('esempio', 'example'))})</p>
        <p class="small">${tr(L('Indicatore sintetico di rischio', 'Summary risk indicator'))}: ${[1, 2, 3, 4, 5, 6, 7].map(n => `<span class="pill" style="${n === 5 ? 'background:var(--ink);color:#fff' : ''}">${n}</span>`).join(' ')}</p>
        <table class="fs"><tr><th>${tr(L('Scenari (10.000 € investiti)', 'Scenarios (€10,000 invested)'))}</th><th>1 ${tr(L('anno', 'year'))}</th><th>5 ${tr(L('anni', 'years'))}</th></tr>
          <tr><td>${tr(L('Stress', 'Stress'))}</td><td class="n">4.100 €</td><td class="n">3.900 €</td></tr>
          <tr><td>${tr(L('Sfavorevole', 'Unfavourable'))}</td><td class="n">8.200 €</td><td class="n">6.900 €</td></tr>
          <tr><td>${tr(L('Moderato', 'Moderate'))}</td><td class="n">10.500 €</td><td class="n">12.800 €</td></tr>
          <tr><td>${tr(L('Favorevole', 'Favourable'))}</td><td class="n">13.900 €</td><td class="n">17.600 €</td></tr></table>
        <table class="fs"><tr><th>${tr(L('Costi', 'Costs'))}</th><th>1 ${tr(L('anno', 'year'))}</th><th>5 ${tr(L('anni', 'years'))}</th></tr>
          <tr><td>${tr(L('Costi totali', 'Total costs'))}</td><td class="n">285 €</td><td class="n">1.012 €</td></tr>
          <tr><td>${tr(L('Incidenza annuale dei costi', 'Annual cost impact'))}</td><td class="n">2,9%</td><td class="n">1,9%</td></tr></table>
      </div>
      ${KIDQ.map(x => `<p><b>${tr(x.q)}</b></p><div class="seg-btns">${x.opts.map(o => btn(o, S.kid[x.k] === o ? (o === x.a ? 'primary' : '') : '', `data-kid="${x.k}|${o}"`)).join('')}
        ${S.kid[x.k] ? `<span class="pill">${S.kid[x.k] === x.a ? '✅' : '❌ ' + x.a}</span>` : ''}</div>`).join('')}
      ${all ? `<div class="callout fade-in">${tr(L('Due cose da guardare sempre nel KID: i <b>costi in euro</b> (qui oltre 1.000 € in 5 anni, quasi il 2% l\'anno: un ETF simile costa 5-10 volte meno) e gli scenari sfavorevole e di stress, che ricordano che puoi perdere. Il KID non dice se il prodotto è adatto a te: quello lo stabilisce la valutazione di adeguatezza MiFID.', 'Two things to always check in the KID: <b>costs in euros</b> (here over €1,000 in 5 years, almost 2% a year: a similar ETF costs 5-10 times less) and the unfavourable and stress scenarios, which remind you that you can lose. The KID doesn\'t say whether the product suits you: the MiFID suitability assessment does.'))}</div>` : ''}
      ${nav(all)}`;
  }

  const GW = [
    { k: 'g1', gw: true, t: L('"Fondo green": investe nel 40% in compagnie petrolifere perché "stanno pianificando la transizione", senza obiettivi misurabili.', '"Green fund": invests 40% in oil companies because they\'re "planning the transition", with no measurable targets.') },
    { k: 'g2', gw: false, t: L('Fondo classificato articolo 9 SFDR con obiettivo di riduzione delle emissioni, dati pubblicati ogni anno e verificati.', 'Fund classified as SFDR Article 9 with an emissions-reduction objective, data published yearly and verified.') },
    { k: 'g3', gw: true, t: L('Azienda che si dichiara "carbon neutral" comprando solo crediti di compensazione economici, mentre le sue emissioni crescono.', 'Company calling itself "carbon neutral" only by buying cheap offset credits while its emissions grow.') },
    { k: 'g4', gw: false, t: L('ETF che esclude armi e carbone e pubblica l\'elenco completo dei titoli in portafoglio.', 'ETF that excludes weapons and coal and publishes its full list of holdings.') },
    { k: 'g5', gw: true, t: L('Pubblicità con foreste e pannelli solari per un fondo che non ha alcun criterio ESG nel prospetto.', 'Ads full of forests and solar panels for a fund with no ESG criteria in its prospectus.') },
  ];
  function esg() {
    const all = GW.every(g => S.gw[g.k] != null);
    return `
      <h2>${tr(L('ESG e caccia al greenwashing 🌿', 'ESG and the greenwashing hunt 🌿'))}</h2>
      <p>${tr(L('<b>ESG</b> = ambiente (Environment), società (Social), governo societario (Governance). In Europa il regolamento <b>SFDR</b> classifica i fondi: articolo 6 (nessun obiettivo sostenibile), 8 (promuove caratteristiche ESG), 9 (ha un obiettivo sostenibile). Il <b>greenwashing</b> è presentare come sostenibile ciò che non lo è. Credibile o greenwashing?', '<b>ESG</b> = Environment, Social, Governance. In Europe the <b>SFDR</b> regulation classifies funds: Article 6 (no sustainability objective), 8 (promotes ESG characteristics), 9 (has a sustainable objective). <b>Greenwashing</b> is presenting as sustainable something that isn\'t. Credible or greenwashing?'))}</p>
      ${GW.map(g => { const v = S.gw[g.k], d = S.gwDone; return `<div class="leg-row"><span style="flex:1 1 220px">${tr(g.t)}</span>
        ${btn('✅', v === false ? 'primary' : '', `data-gw="${g.k}:0" ${d ? 'disabled' : ''}`)}${btn('🎭', v === true ? 'primary' : '', `data-gw="${g.k}:1" ${d ? 'disabled' : ''}`)}
        ${d ? `<span class="pill">${v === g.gw ? '✓' : '✗'} ${g.gw ? '🎭' : '✅'}</span>` : ''}</div>`; }).join('')}
      ${S.gwDone ? `<div class="callout fade-in">${tr(L('Segnali di greenwashing: parole vaghe senza numeri, nessun obiettivo misurabile, immagini al posto dei dati. Attenzione anche ai <b>rating ESG</b>: agenzie diverse danno voti molto diversi alla stessa azienda (la correlazione tra rating è bassa), quindi va letto <b>cosa</b> misurano.', 'Greenwashing signs: vague words without numbers, no measurable targets, images instead of data. Watch <b>ESG ratings</b> too: different agencies give very different scores to the same company (rating correlation is low), so read <b>what</b> they measure.'))}</div>`
        : btn(L('Controlla', 'Check'), 'primary block', `data-gwcheck ${all ? '' : 'disabled'}`)}
      ${nav(S.gwDone)}`;
  }

  LessonKit.start({
    id: 10, unit: PRO_UNIT, state: S, concepts: CONCEPTS,
    prevHref: 'modulo-9.html', reviewFrom: [8, 9], quizSize: 8,
    badge: { icon: '⚖️', name: L('Investitore in regola', 'Compliant investor') },
    next: L('Progetto ed esame finale', 'Final project and exam'), nextHref: 'modulo-11.html',
    steps: [
      { key: 'tax', label: L('Tasse e minusvalenze', 'Tax and capital losses'), view: taxes },
      { key: 'reg', label: L('Bollo e regimi', 'Stamp duty and regimes'), view: regimes },
      { key: 'kid', label: L('MiFID II e KID', 'MiFID II and KID'), view: kid },
      { key: 'esg', label: L('ESG e greenwashing', 'ESG and greenwashing'), view: esg },
    ],
    clicks: {
      inst: b => { S.tax.inst = b.dataset.inst; },
      regime: b => { S.regime = b.dataset.regime; },
      kid: b => { const [k, o] = b.dataset.kid.split('|'); S.kid[k] = o; },
      gw: b => { const [k, v] = b.dataset.gw.split(':'); S.gw[k] = v === '1'; },
      gwcheck: () => { S.gwDone = true; },
    },
    inputs: { 'tx-gain': v => { S.tax.gain = v; }, 'tx-loss': v => { S.tax.loss = v; } },
  });
})();
