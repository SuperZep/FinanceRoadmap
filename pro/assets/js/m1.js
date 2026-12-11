/*
 * Modulo 1 · Analisi di bilancio
 * Gancio (utile ≠ cassa) → i tre prospetti collegati → cruscotto degli indici con DuPont
 * → caccia ai segnali d'allarme contabili → quiz.
 */
(function () {
  const { tr } = I18N;
  const { btn, slider, nav, L } = LessonKit;
  const { pct, fx, mln } = Fin;

  const CONCEPTS = {
    statements: L('i tre prospetti e i loro collegamenti', 'the three statements and how they link'),
    margins: L('margini (lordo, EBITDA, EBIT, netto)', 'margins (gross, EBITDA, EBIT, net)'),
    returns: L('ROE, ROIC e DuPont', 'ROE, ROIC and DuPont'),
    fcf: L('free cash flow', 'free cash flow'),
    leverage: L('leva e solidità (debito/EBITDA, copertura interessi)', 'leverage and solvency (debt/EBITDA, interest cover)'),
    'red-flags': L('segnali d\'allarme contabili', 'accounting red flags'),
  };

  const S = {
    hook: null,
    link: null,
    d: { rev: 500, gm: 40, opex: 22, da: 30, capex: 40, nwc: 10, nd: 200, tax: 24 },
    flags: {}, checked: false,
  };

  function model(d) {
    const rev = d.rev, gross = rev * d.gm / 100, opex = rev * d.opex / 100;
    const ebitda = gross - opex, ebit = ebitda - d.da;
    const interest = d.nd * 0.06, ebt = ebit - interest;
    const taxes = Math.max(0, ebt) * d.tax / 100, ni = ebt - taxes;
    const ic = 500, equity = ic - d.nd;
    const nopat = ebit * (1 - d.tax / 100);
    const fcf = nopat + d.da - d.capex - d.nwc;
    return { rev, gross, opex, ebitda, ebit, interest, ebt, taxes, ni, ic, equity, nopat, fcf,
      gmP: gross / rev, ebitdaP: ebitda / rev, ebitP: ebit / rev, netP: ni / rev,
      roe: ni / equity, roic: nopat / ic, ndE: d.nd / ebitda, cover: interest ? ebit / interest : Infinity,
      turnover: rev / ic, lev: ic / equity, fcfConv: ni ? fcf / ni : 0 };
  }

  function hook() {
    const opts = [
      { k: 'fraud', t: L('Per forza una frode', 'It must be fraud') },
      { k: 'cash', t: L('L\'utile è un\'opinione contabile, la cassa è un fatto: i soldi possono essere bloccati in crediti, magazzino, investimenti', 'Profit is an accounting opinion, cash is a fact: money can be tied up in receivables, inventory, investment') },
      { k: 'tax', t: L('Colpa delle tasse', 'It\'s the taxes') },
    ];
    return `
      <h2>${tr(L('Utile in crescita, cassa in calo 🤨', 'Rising profit, falling cash 🤨'))}</h2>
      <p>${tr(L('Un\'azienda annuncia <b>utili record</b> per il terzo anno di fila. Eppure sul conto corrente ha sempre meno soldi e chiede un nuovo prestito. Com\'è possibile?', 'A company reports <b>record profits</b> for the third year running. Yet it has less and less cash in the bank and asks for a new loan. How can that be?'))}</p>
      <div class="choices">${opts.map(o => `<button class="choice ${S.hook === o.k ? 'selected' : ''}" data-hook="${o.k}"><strong>${tr(o.t)}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in">${S.hook === 'cash' ? '✅ ' : ''}${tr(L('Il conto economico registra ricavi e costi <b>quando maturano</b> (competenza), non quando si incassano. Se i clienti pagano a 150 giorni, il ricavo c\'è ma la cassa no. Per questo un analista legge sempre <b>tutti e tre</b> i prospetti. Non sempre è frode, ma è il primo segnale da indagare.', 'The income statement records revenue and costs <b>when earned</b> (accrual basis), not when cash moves. If customers pay in 150 days, the revenue is there but the cash isn\'t. That\'s why an analyst always reads <b>all three</b> statements. It isn\'t always fraud, but it\'s the first thing to investigate.'))}</div>` : ''}
      ${nav(!!S.hook)}`;
  }

  function statements() {
    const m = model({ rev: 500, gm: 40, opex: 22, da: 30, capex: 40, nwc: 10, nd: 200, tax: 24 });
    const links = {
      ni: L('L\'<b>utile netto</b> (36,5 M€) va nel patrimonio netto dello stato patrimoniale (se non distribuito come dividendo) ed è il punto di partenza del rendiconto finanziario (metodo indiretto).', '<b>Net income</b> (€36.5M) flows into shareholders\' equity on the balance sheet (unless paid as dividends) and is the starting line of the cash flow statement (indirect method).'),
      da: L('Gli <b>ammortamenti</b> riducono l\'utile ma non escono dalla cassa: nel rendiconto si <b>risommano</b>. Nello stato patrimoniale riducono il valore delle immobilizzazioni.', '<b>Depreciation</b> reduces profit but no cash leaves: in the cash flow statement it is <b>added back</b>. On the balance sheet it reduces fixed assets.'),
      nwc: L('Se crediti e magazzino crescono, il <b>capitale circolante</b> assorbe cassa: nel rendiconto è un segno meno, anche se l\'utile non cambia.', 'If receivables and inventory grow, <b>working capital</b> absorbs cash: it\'s a minus in the cash flow statement even though profit doesn\'t change.'),
      capex: L('Il <b>capex</b> (investimenti in impianti) non passa dal conto economico: va nelle immobilizzazioni e verrà ammortizzato negli anni.', '<b>Capex</b> (investment in plant) doesn\'t go through the income statement: it goes into fixed assets and is depreciated over the years.'),
    };
    const row = (k, a, v, cls) => `<tr class="${cls || ''}" ${k ? `data-click data-link="${k}" style="cursor:pointer"` : ''}><td>${k ? '🔗 ' : ''}${tr(a)}</td><td class="n">${fx(v, 1)}</td></tr>`;
    return `
      <h2>${tr(L('I tre prospetti di Alfa Bike S.p.A. 🚲', 'The three statements of Alfa Bike S.p.A. 🚲'))}</h2>
      <p>${tr(L('Un\'azienda inventata che produce bici elettriche (milioni di €). Tocca le righe con 🔗 per vedere come i prospetti si parlano.', 'A made-up e-bike maker (€ millions). Tap the 🔗 rows to see how the statements talk to each other.'))}</p>
      <div class="split stack-sm">
        <div><h4>${tr(L('Conto economico', 'Income statement'))}</h4><table class="fs">
          ${row(null, L('Ricavi', 'Revenue'), m.rev)}
          ${row(null, L('Costo del venduto', 'Cost of goods sold'), -(m.rev - m.gross))}
          ${row(null, L('Margine lordo', 'Gross profit'), m.gross, 'tot')}
          ${row(null, L('Costi operativi', 'Operating costs'), -m.opex)}
          ${row(null, 'EBITDA', m.ebitda, 'tot')}
          ${row('da', L('Ammortamenti', 'Depreciation & amortisation'), -30)}
          ${row(null, L('EBIT (risultato operativo)', 'EBIT (operating profit)'), m.ebit, 'tot')}
          ${row(null, L('Interessi', 'Interest'), -m.interest)}
          ${row(null, L('Imposte', 'Taxes'), -m.taxes)}
          ${row('ni', L('Utile netto', 'Net income'), m.ni, 'tot')}
        </table></div>
        <div><h4>${tr(L('Stato patrimoniale (sintesi)', 'Balance sheet (summary)'))}</h4><table class="fs">
          ${row('capex', L('Immobilizzazioni', 'Fixed assets'), 380)}
          ${row('nwc', L('Capitale circolante netto', 'Net working capital'), 120)}
          ${row(null, L('Capitale investito', 'Invested capital'), 500, 'tot')}
          ${row(null, L('Patrimonio netto', 'Shareholders\' equity'), 300)}
          ${row(null, L('Debito finanziario netto', 'Net financial debt'), 200)}
          ${row(null, L('Fonti totali', 'Total funding'), 500, 'tot')}
        </table>
        <h4>${tr(L('Rendiconto finanziario', 'Cash flow statement'))}</h4><table class="fs">
          ${row('ni', L('Utile netto', 'Net income'), m.ni)}
          ${row('da', L('+ Ammortamenti', '+ Depreciation'), 30)}
          ${row('nwc', L('− Aumento circolante', '− Increase in working capital'), -10)}
          ${row(null, L('Flusso operativo', 'Operating cash flow'), m.ni + 20, 'tot')}
          ${row('capex', L('− Capex', '− Capex'), -40)}
          ${row(null, L('Flusso dopo investimenti', 'Cash flow after investment'), m.ni - 20, 'tot')}
        </table></div>
      </div>
      ${S.link ? `<div class="callout fade-in" data-key="lk${S.link}">${tr(links[S.link])}</div>` : `<p class="small muted">${tr(L('👆 Tocca una riga con 🔗', '👆 Tap a 🔗 row'))}</p>`}
      <details class="deep"><summary>${tr(L('Approfondimento: EBITDA, il numero preferito dei manager', 'Deep dive: EBITDA, management\'s favourite number'))}</summary>
        <p>${tr(L('L\'EBITDA ignora ammortamenti, interessi e tasse: utile per confrontare aziende con debiti e impianti diversi, ma non è cassa. Un\'azienda che deve rifare gli impianti ogni 5 anni ha un EBITDA bello e un free cash flow brutto. Attenzione anche all\'"EBITDA rettificato": spesso esclude costi che si ripetono ogni anno.', 'EBITDA ignores depreciation, interest and taxes: handy to compare companies with different debt and assets, but it isn\'t cash. A company that must rebuild its plant every 5 years has a nice EBITDA and an ugly free cash flow. Beware of "adjusted EBITDA" too: it often leaves out costs that recur every year.'))}</p></details>
      ${nav(!!S.link)}`;
  }

  function dashboard() {
    const d = S.d, m = model(d);
    const k = (label, v, good) => `<div class="kpi ${good === true ? 'good' : good === false ? 'bad' : ''}"><b>${v}</b><span>${tr(label)}</span></div>`;
    return `
      <h2>${tr(L('Il cruscotto dell\'analista 🎛️', 'The analyst\'s dashboard 🎛️'))}</h2>
      <p>${tr(L('Muovi le leve di Alfa Bike e guarda come cambiano margini, rendimenti e solidità. Il capitale investito resta 500 M€: cambiando il debito netto cambi solo <b>come</b> è finanziato (tasso sul debito 6%).', 'Move Alfa Bike\'s levers and watch margins, returns and solvency change. Invested capital stays at €500M: changing net debt only changes <b>how</b> it\'s funded (6% interest rate on debt).'))}</p>
      ${slider('d-rev', L('Ricavi', 'Revenue'), d.rev, 300, 800, 10, mln(d.rev))}
      ${slider('d-gm', L('Margine lordo %', 'Gross margin %'), d.gm, 20, 60, 1, fx(d.gm, 2) + '%')}
      ${slider('d-opex', L('Costi operativi (% ricavi)', 'Operating costs (% of revenue)'), d.opex, 10, 40, 1, fx(d.opex, 2) + '%')}
      ${slider('d-capex', L('Capex annuo', 'Annual capex'), d.capex, 10, 120, 5, mln(d.capex))}
      ${slider('d-nwc', L('Aumento del circolante', 'Increase in working capital'), d.nwc, -20, 60, 5, mln(d.nwc))}
      ${slider('d-nd', L('Debito finanziario netto', 'Net financial debt'), d.nd, 0, 450, 10, mln(d.nd))}
      <div class="kpis">
        ${k(L('Margine EBITDA', 'EBITDA margin'), pct(m.ebitdaP))}
        ${k(L('Margine EBIT', 'EBIT margin'), pct(m.ebitP))}
        ${k(L('Margine netto', 'Net margin'), pct(m.netP), m.netP > 0)}
        ${k('ROE', pct(m.roe), m.roe > 0.1 ? true : m.roe < 0 ? false : null)}
        ${k('ROIC', pct(m.roic), m.roic > 0.09 ? true : m.roic < 0.05 ? false : null)}
        ${k(L('Free cash flow', 'Free cash flow'), mln(m.fcf), m.fcf > 0)}
        ${k(L('Debito netto / EBITDA', 'Net debt / EBITDA'), m.ebitda > 0 ? fx(m.ndE, 1) + 'x' : '—', m.ebitda > 0 && m.ndE < 2.5 ? true : m.ndE > 4 || m.ebitda <= 0 ? false : null)}
        ${k(L('Copertura interessi (EBIT/int.)', 'Interest cover (EBIT/int.)'), isFinite(m.cover) ? fx(m.cover, 1) + 'x' : '∞', m.cover > 4 ? true : m.cover < 2 ? false : null)}
      </div>
      <div class="formula">DuPont: ROE = ${tr(L('margine netto', 'net margin'))} × ${tr(L('rotazione', 'turnover'))} × ${tr(L('leva', 'leverage'))}
       ${pct(m.roe)} = ${pct(m.netP)} × ${fx(m.turnover, 2)} × ${fx(m.lev, 2)}</div>
      <div class="callout">${tr(m.lev > 2.2 && m.roe > m.roic
        ? L('Vedi? Con più debito il <b>ROE sale</b> anche se l\'azienda non è diventata più brava (il ROIC è lo stesso). È la leva: amplifica i guadagni, ma anche le perdite, e la copertura degli interessi peggiora.', 'See? With more debt <b>ROE rises</b> although the business hasn\'t got any better (ROIC is the same). That\'s leverage: it magnifies gains, but losses too, and interest cover gets worse.')
        : L('Prova ad alzare il debito netto: il ROE sale, il ROIC no. Poi abbassa il margine lordo e guarda cosa succede alla copertura degli interessi.', 'Try raising net debt: ROE goes up, ROIC doesn\'t. Then cut the gross margin and watch what happens to interest cover.'))}</div>
      <details class="deep"><summary>${tr(L('Approfondimento: ROIC contro costo del capitale', 'Deep dive: ROIC versus the cost of capital'))}</summary>
        <p>${tr(L('ROIC = NOPAT / capitale investito, con NOPAT = EBIT × (1 − aliquota). Un\'azienda crea valore solo se il ROIC supera il costo medio del capitale (WACC, modulo 2). Crescere con un ROIC sotto il WACC <b>distrugge</b> valore: più si investe, peggio è. FCF = NOPAT + ammortamenti − capex − aumento del circolante.', 'ROIC = NOPAT / invested capital, with NOPAT = EBIT × (1 − tax rate). A company creates value only if ROIC beats its weighted average cost of capital (WACC, module 2). Growing with ROIC below WACC <b>destroys</b> value: the more you invest, the worse it gets. FCF = NOPAT + depreciation − capex − increase in working capital.'))}</p></details>
      ${nav(true)}`;
  }

  const BETA = {
    years: ['2023', '2024', '2025'],
    rows: [
      [L('Ricavi', 'Revenue'), [100, 120, 145]],
      [L('Utile netto', 'Net income'), [10, 14, 19]],
      [L('Flusso di cassa operativo', 'Operating cash flow'), [12, 6, -4]],
      [L('Crediti verso clienti', 'Trade receivables'), [20, 38, 62]],
      [L('Magazzino', 'Inventory'), [15, 22, 35]],
      [L('Costi di sviluppo capitalizzati', 'Capitalised development costs'), [2, 8, 15]],
    ],
  };
  const FLAGS = [
    { k: 'dso', on: true, t: L('I crediti crescono molto più dei ricavi: i giorni d\'incasso (DSO) passano da 73 a 156', 'Receivables grow much faster than revenue: days sales outstanding (DSO) go from 73 to 156') },
    { k: 'cfo', on: true, t: L('L\'utile sale ma il flusso di cassa operativo diventa negativo', 'Profit rises but operating cash flow turns negative') },
    { k: 'capit', on: true, t: L('Sempre più costi vengono capitalizzati (in bilancio come attività) invece che spesati', 'More and more costs are capitalised (booked as assets) instead of expensed') },
    { k: 'audit', on: true, t: L('Nel 2025 l\'azienda ha cambiato revisore e ha ritardato la pubblicazione del bilancio', 'In 2025 the company changed auditor and delayed publishing its accounts') },
    { k: 'growth', on: false, t: L('I ricavi crescono di circa il 20% all\'anno', 'Revenue grows by about 20% a year') },
    { k: 'margin', on: false, t: L('Il margine netto è stabile, intorno al 10-13%', 'The net margin is steady, around 10-13%') },
  ];
  function flags() {
    const c = S.checked;
    const score = FLAGS.filter(f => !!S.flags[f.k] === f.on).length;
    return `
      <h2>${tr(L('Caccia ai segnali d\'allarme 🚩', 'Red flag hunt 🚩'))}</h2>
      <p>${tr(L('Beta Tech S.p.A. (inventata) piace molto ai mercati. Seleziona <b>tutti e soli</b> i veri segnali d\'allarme.', 'Beta Tech S.p.A. (made up) is a market darling. Select <b>all and only</b> the real red flags.'))}</p>
      <table class="fs"><tr><th>M€</th>${BETA.years.map(y => `<th>${y}</th>`).join('')}</tr>
        ${BETA.rows.map(([l, v]) => `<tr><td>${tr(l)}</td>${v.map(x => `<td class="n">${x}</td>`).join('')}</tr>`).join('')}</table>
      <div class="flag-list">${FLAGS.map(f => {
        const sel = !!S.flags[f.k];
        const cls = c ? (f.on ? 'right' : sel ? 'wrong' : '') : sel ? 'on' : '';
        return `<button class="flag ${cls}" data-flag="${f.k}" ${c ? 'disabled' : ''}><span>${c ? (f.on ? '🚩' : '✔️') : sel ? '☑️' : '⬜'}</span><span>${tr(f.t)}</span></button>`;
      }).join('')}</div>
      ${c ? `<div class="callout fade-in">${tr(L(`${score} su 6 giuste. Crescita e margini stabili non sono un problema in sé. I quattro segnali insieme raccontano una storia classica: ricavi "spinti" (vendite con pagamenti lunghissimi o non incassabili), costi nascosti nello stato patrimoniale, e un revisore che se ne va. È lo schema di molti scandali, da Parmalat (2003) a Wirecard (2020).`, `${score} of 6 right. Growth and steady margins aren't problems in themselves. The four flags together tell a classic story: "pushed" revenue (sales on very long or uncollectable terms), costs hidden on the balance sheet, and an auditor walking away. It\'s the pattern of many scandals, from Parmalat (2003) to Wirecard (2020).`))}</div>
        ${btn(L('Riprova', 'Try again'), '', 'data-reflags')}`
        : btn(L('Controlla', 'Check'), 'primary block', `data-checkflags ${Object.values(S.flags).some(Boolean) ? '' : 'disabled'}`)}
      <details class="deep"><summary>${tr(L('Approfondimento: la qualità degli utili', 'Deep dive: earnings quality'))}</summary>
        <p>${tr(L('Un test semplice: confronta per più anni l\'utile netto con il flusso di cassa operativo. Se l\'utile è sistematicamente più alto, la differenza (gli "accrual") sta gonfiando i conti. Altri indizi: DSO e giorni di magazzino in aumento, molte voci "non ricorrenti" ogni anno, cambi di principi contabili, operazioni con parti correlate.', 'A simple test: compare net income with operating cash flow over several years. If profit is consistently higher, the gap ("accruals") is inflating the numbers. Other clues: rising DSO and inventory days, lots of "one-off" items every year, changes in accounting policies, related-party transactions.'))}</p></details>
      ${nav(c)}`;
  }

  LessonKit.start({
    id: 1,
    unit: PRO_UNIT,
    state: S,
    concepts: CONCEPTS,
    reviewFrom: [],
    quizSize: 8,
    badge: { icon: '📑', name: L('Lettore di bilanci', 'Statement reader') },
    next: L('Valutazione d\'azienda', 'Company valuation'),
    nextHref: 'modulo-2.html',
    steps: [
      { key: 'hook', label: L('Utile o cassa?', 'Profit or cash?'), view: hook },
      { key: 'fs', label: L('I tre prospetti', 'The three statements'), view: statements },
      { key: 'dash', label: L('Indici e DuPont', 'Ratios and DuPont'), view: dashboard },
      { key: 'flags', label: L('Segnali d\'allarme', 'Red flags'), view: flags },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      link: b => { S.link = b.dataset.link; },
      flag: b => { S.flags[b.dataset.flag] = !S.flags[b.dataset.flag]; },
      checkflags: () => { S.checked = true; },
      reflags: () => { S.checked = false; S.flags = {}; },
    },
    inputs: Object.fromEntries(['rev', 'gm', 'opex', 'capex', 'nwc', 'nd'].map(k => ['d-' + k, v => { S.d[k] = v; }])),
  });
})();
