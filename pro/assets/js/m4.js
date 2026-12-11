/*
 * Modulo 4 · Macroeconomia e cicli
 * Gioco "Sei la BCE" → regola di Taylor → il ciclo economico e gli asset → QE/QT
 * → leggere un comunicato (falco o colomba?) → ripasso → quiz.
 */
(function () {
  const { tr } = I18N;
  const { btn, slider, nav, L } = LessonKit;
  const { fx } = Fin;

  const CONCEPTS = {
    'policy-rates': L('politica monetaria e tassi ufficiali', 'monetary policy and policy rates'),
    inflation: L('inflazione e obiettivo del 2%', 'inflation and the 2% target'),
    taylor: L('regola di Taylor', 'Taylor rule'),
    cycle: L('ciclo economico e asset', 'business cycle and assets'),
    'qe-qt': L('quantitative easing e tightening', 'quantitative easing and tightening'),
    'hawk-dove': L('leggere un comunicato: falchi e colombe', 'reading a statement: hawks and doves'),
  };

  const ROUNDS = [
    { inf: 6.5, gdp: 2.5, best: 'up', t: L('Inflazione al 6,5%, economia ancora in crescita, disoccupazione bassa.', 'Inflation at 6.5%, the economy still growing, unemployment low.'),
      why: L('Inflazione lontanissima dal 2% ed economia forte: si alza. Aspettare troppo rischia di "ancorare" aspettative d\'inflazione alte.', 'Inflation far from 2% and a strong economy: hike. Waiting too long risks "anchoring" high inflation expectations.') },
    { inf: 0.3, gdp: -1.5, best: 'down', t: L('Recessione, inflazione quasi a zero, banche che prestano poco.', 'Recession, inflation near zero, banks lending little.'),
      why: L('Rischio deflazione e recessione: si taglia (e, se i tassi sono già a zero, si usano strumenti come il QE).', 'Deflation and recession risk: cut (and if rates are already at zero, use tools like QE).') },
    { inf: 2.1, gdp: 1.2, best: 'hold', t: L('Inflazione al 2,1%, crescita moderata, nessuno shock in vista.', 'Inflation at 2.1%, moderate growth, no shocks in sight.'),
      why: L('Obiettivo raggiunto: la mossa migliore è non fare nulla e restare "dipendenti dai dati".', 'Target reached: the best move is to do nothing and stay "data-dependent".') },
    { inf: 4.0, gdp: -0.5, best: 'hold', t: L('Shock energetico: inflazione al 4% perché il gas è salito, ma l\'economia rallenta.', 'Energy shock: inflation at 4% because gas prices jumped, but the economy is slowing.'),
      why: L('Il dilemma più difficile (stagflazione). Molte banche centrali "guardano attraverso" uno shock d\'offerta temporaneo, a meno che non si trasmetta a salari e prezzi: tenere e vigilare è la risposta più difesa, ma è dibattuta.', 'The hardest dilemma (stagflation). Many central banks "look through" a temporary supply shock unless it spreads to wages and prices: holding and watching is the most defended answer, but it\'s debated.') },
  ];
  const S = { r: 0, picks: [], t: { inf: 3, gap: 0, rstar: 0.5 }, phase: null, hd: {}, hdDone: false };

  function bce() {
    const done = S.picks.length === ROUNDS.length;
    const i = Math.min(S.r, ROUNDS.length - 1), R = ROUNDS[i], pick = S.picks[i];
    const score = S.picks.filter((p, k) => p === ROUNDS[k].best).length;
    const A = { up: L('⬆️ Alzo i tassi', '⬆️ Hike rates'), hold: L('⏸️ Tengo fermi', '⏸️ Hold'), down: L('⬇️ Taglio i tassi', '⬇️ Cut rates') };
    return `
      <h2>${tr(L('Sei la BCE 🏛️', 'You are the ECB 🏛️'))}</h2>
      <p>${tr(L('Il mandato della BCE è la <b>stabilità dei prezzi</b>: inflazione al 2% nel medio periodo. La FED americana ha un doppio mandato: prezzi stabili e massima occupazione. Il loro strumento principale è il tasso d\'interesse a breve.', 'The ECB\'s mandate is <b>price stability</b>: 2% inflation over the medium term. The US Fed has a dual mandate: stable prices and maximum employment. Their main tool is the short-term interest rate.'))}</p>
      <div class="card" style="background:var(--soft)"><div class="q-meta"><span>${tr(L('Riunione', 'Meeting'))} ${i + 1} / ${ROUNDS.length}</span><span class="pill">${tr(L('Inflazione', 'Inflation'))} ${fx(R.inf, 1)}% · ${tr(L('PIL', 'GDP'))} ${fx(R.gdp, 1)}%</span></div>
        <p><b>${tr(R.t)}</b></p>
        <div class="seg-btns">${Object.keys(A).map(k => btn(A[k], pick === k ? (k === R.best ? 'primary' : '') : '', `data-bce="${k}" ${pick ? 'disabled' : ''}`)).join('')}</div>
        ${pick ? `<div class="feedback ${pick === R.best ? 'ok' : 'ko'} fade-in" data-key="b${i}"><strong>${pick === R.best ? '✅' : '🤔'} ${tr(L('La scelta più difesa', 'The most defended choice'))}: ${tr(A[R.best])}</strong><p>${tr(R.why)}</p></div>
          ${i + 1 < ROUNDS.length ? btn(L('Prossima riunione →', 'Next meeting →'), 'primary', 'data-bcenext') : ''}` : ''}
      </div>
      ${done ? `<div class="callout fade-in">${tr(L(`Hai preso ${score} decisioni su 4 come i manuali. Nota la lezione: la politica monetaria agisce con <b>ritardi lunghi e variabili</b> (12-24 mesi) e ogni decisione si basa su previsioni incerte.`, `You made ${score} of 4 textbook decisions. Note the lesson: monetary policy works with <b>long and variable lags</b> (12-24 months) and every decision rests on uncertain forecasts.`))}</div>` : ''}
      ${nav(done)}`;
  }

  function taylor() {
    const t = S.t;
    const rate = t.rstar + t.inf + 0.5 * (t.inf - 2) + 0.5 * t.gap;
    return `
      <h2>${tr(L('La regola di Taylor 📏', 'The Taylor rule 📏'))}</h2>
      <p>${tr(L('Nel 1993 l\'economista John Taylor propose una formula che descrive bene come si comportano le banche centrali. Non è una legge, ma un punto di riferimento che gli analisti usano per capire se i tassi sono "troppo alti" o "troppo bassi".', 'In 1993 economist John Taylor proposed a formula that describes central bank behaviour well. It isn\'t a law, but a benchmark analysts use to judge whether rates are "too high" or "too low".'))}</p>
      ${slider('t-inf', L('Inflazione', 'Inflation'), t.inf, -1, 10, 0.25, fx(t.inf, 2) + '%')}
      ${slider('t-gap', L('Output gap (PIL rispetto al potenziale)', 'Output gap (GDP vs potential)'), t.gap, -5, 5, 0.25, fx(t.gap, 2) + '%')}
      ${slider('t-rstar', L('Tasso reale neutrale r*', 'Neutral real rate r*'), t.rstar, -1, 3, 0.25, fx(t.rstar, 2) + '%')}
      <div class="formula">i = r* + π + ${fx(0.5)} × (π − 2%) + ${fx(0.5)} × gap
i = ${fx(t.rstar, 2)} + ${fx(t.inf, 2)} + ${fx(0.5)} × (${fx(t.inf - 2, 2)}) + ${fx(0.5)} × (${fx(t.gap, 2)}) = ${fx(rate, 2)}%</div>
      <div class="kpis"><div class="kpi ${rate < 0 ? 'bad' : ''}"><b>${fx(rate, 2)}%</b><span>${tr(L('Tasso suggerito', 'Suggested rate'))}</span></div>
        <div class="kpi"><b>${fx(rate - t.inf, 2)}%</b><span>${tr(L('Tasso reale (i − π)', 'Real rate (i − π)'))}</span></div></div>
      <div class="callout">${tr(rate < 0
        ? L('La regola chiede tassi <b>negativi</b>: qui le banche centrali si scontrano con il "limite inferiore" e passano a strumenti non convenzionali come il QE (vedi sotto).', 'The rule calls for <b>negative</b> rates: this is where central banks hit the "lower bound" and switch to unconventional tools like QE (see below).')
        : L('Il principio chiave (di Taylor): quando l\'inflazione sale di 1 punto, il tasso deve salire di <b>più</b> di 1 punto, così il tasso reale aumenta e frena davvero l\'economia.', 'The key (Taylor) principle: when inflation rises by 1 point, the rate must rise by <b>more</b> than 1 point, so the real rate goes up and actually slows the economy.'))}</div>
      <details class="deep"><summary>${tr(L('Approfondimento: quantitative easing e tightening', 'Deep dive: quantitative easing and tightening'))}</summary>
        <p>${tr(L('Con il <b>QE</b> la banca centrale compra in massa titoli di Stato (e a volte societari) creando riserve: abbassa i rendimenti a lungo termine, spinge gli investitori verso attività più rischiose e alza i prezzi di azioni e immobili. La BCE lo ha usato dal 2015 e poi durante la pandemia (PEPP). Con il <b>QT</b> fa il contrario: lascia scadere i titoli senza reinvestirli, riducendo il bilancio. Per un investitore: il QE tende a sostenere tutti gli asset, il QT toglie questo "vento a favore".', 'With <b>QE</b> the central bank buys government (and sometimes corporate) bonds in bulk by creating reserves: it lowers long-term yields, pushes investors toward riskier assets and lifts share and property prices. The ECB used it from 2015 and again during the pandemic (PEPP). With <b>QT</b> it does the opposite: it lets bonds mature without reinvesting, shrinking its balance sheet. For investors: QE tends to support all assets, QT removes that "tailwind".'))}</p></details>
      ${nav(true)}`;
  }

  const PHASES = {
    rec: { icon: '🌱', t: L('Ripresa', 'Recovery'), d: L('Tassi bassi, utili che ripartono. Di solito vanno bene azioni cicliche e piccole società, obbligazioni societarie high yield.', 'Low rates, profits picking up. Cyclical shares, small caps and high-yield bonds usually do well.') },
    exp: { icon: '☀️', t: L('Espansione', 'Expansion'), d: L('Crescita solida, la banca centrale comincia ad alzare. Azioni ancora bene (tecnologia, industria); obbligazioni lunghe soffrono il rialzo dei tassi.', 'Solid growth, the central bank starts hiking. Shares still fine (tech, industrials); long bonds suffer from rising rates.') },
    peak: { icon: '⛰️', t: L('Picco / surriscaldamento', 'Peak / overheating'), d: L('Inflazione alta, tassi alti, curva piatta o invertita. Spesso brillano materie prime ed energia; liquidità e titoli brevi diventano interessanti.', 'High inflation, high rates, flat or inverted curve. Commodities and energy often shine; cash and short bonds become attractive.') },
    con: { icon: '🌧️', t: L('Contrazione / recessione', 'Contraction / recession'), d: L('Utili in calo, la banca centrale taglia. Titoli di Stato lunghi e settori difensivi (sanità, beni di prima necessità, utility) tengono meglio.', 'Profits falling, the central bank cuts. Long government bonds and defensive sectors (healthcare, staples, utilities) hold up better.') },
  };
  function cycle() {
    const p = S.phase && PHASES[S.phase];
    return `
      <h2>${tr(L('Il ciclo economico 🔄', 'The business cycle 🔄'))}</h2>
      <p>${tr(L('Le economie alternano fasi di crescita e di rallentamento. Ogni fase tende a premiare asset diversi: è la base della "rotazione settoriale". Tocca una fase.', 'Economies alternate between growth and slowdown. Each phase tends to reward different assets: that\'s the basis of "sector rotation". Tap a phase.'))}</p>
      <div class="choices">${Object.entries(PHASES).map(([k, v]) => `<button class="choice ${S.phase === k ? 'selected' : ''}" data-phase="${k}"><span class="emoji">${v.icon}</span><strong>${tr(v.t)}</strong></button>`).join('')}</div>
      ${p ? `<div class="callout fade-in" data-key="ph${S.phase}">${tr(p.d)}</div>` : ''}
      <div class="callout">${tr(L('⚠️ Sono tendenze storiche, non regole. Le borse anticipano l\'economia di 6-9 mesi: quando la recessione è sui giornali, spesso il mercato ha già toccato il fondo. Indovinare le fasi in tempo reale è difficilissimo.', '⚠️ These are historical tendencies, not rules. Markets lead the economy by 6-9 months: when the recession is in the papers, the market has often already bottomed. Calling the phases in real time is very hard.'))}</div>
      ${nav(!!S.phase)}`;
  }

  const SENT = [
    { k: 'a', h: 'hawk', t: L('"Il Consiglio è determinato ad assicurare che l\'inflazione ritorni tempestivamente all\'obiettivo."', '"The Council is determined to ensure that inflation returns to target in a timely manner."') },
    { k: 'b', h: 'dove', t: L('"Le prospettive di crescita restano orientate al ribasso."', '"Risks to the growth outlook remain tilted to the downside."') },
    { k: 'c', h: 'hawk', t: L('"Le pressioni salariali restano forti."', '"Wage pressures remain strong."') },
    { k: 'd', h: 'dove', t: L('"L\'inflazione di fondo continua a diminuire."', '"Underlying inflation continues to ease."') },
    { k: 'e', h: 'hawk', t: L('"Non escludiamo ulteriori aumenti, se necessari."', '"We do not rule out further increases if needed."') },
    { k: 'f', h: 'dove', t: L('"La politica monetaria è ora sufficientemente restrittiva."', '"Monetary policy is now sufficiently restrictive."') },
  ];
  function hawkDove() {
    const all = SENT.every(s => S.hd[s.k]);
    const score = SENT.filter(s => S.hd[s.k] === s.h).length;
    return `
      <h2>${tr(L('Falco o colomba? 🦅🕊️', 'Hawk or dove? 🦅🕊️'))}</h2>
      <p>${tr(L('I mercati leggono ogni parola dei comunicati delle banche centrali. <b>Falco</b> (hawkish) = tono che fa pensare a tassi più alti. <b>Colomba</b> (dovish) = tono che fa pensare a tagli. Classifica queste frasi (stile comunicato BCE).', 'Markets read every word of central bank statements. <b>Hawkish</b> = a tone pointing to higher rates. <b>Dovish</b> = a tone pointing to cuts. Classify these sentences (ECB-statement style).'))}</p>
      ${SENT.map(s => { const v = S.hd[s.k], c = S.hdDone; return `<div class="leg-row"><span style="flex:1 1 220px">${tr(s.t)}</span>
        ${btn('🦅', v === 'hawk' ? (c ? (s.h === 'hawk' ? 'primary' : '') : 'primary') : '', `data-hd="${s.k}:hawk" ${c ? 'disabled' : ''}`)}
        ${btn('🕊️', v === 'dove' ? (c ? (s.h === 'dove' ? 'primary' : '') : 'primary') : '', `data-hd="${s.k}:dove" ${c ? 'disabled' : ''}`)}
        ${c ? `<span class="pill ${s.h}">${s.h === 'hawk' ? '🦅' : '🕊️'} ${v === s.h ? '✓' : '✗'}</span>` : ''}</div>`; }).join('')}
      ${S.hdDone ? `<div class="callout fade-in">${tr(L(`${score} su 6. Il giorno del comunicato, le parole possono muovere euro, rendimenti e borse più della decisione sui tassi, che spesso è già prevista dal mercato.`, `${score} of 6. On statement day, the words can move the euro, yields and stocks more than the rate decision, which the market has often already priced in.`))}</div>`
        : btn(L('Controlla', 'Check'), 'primary block', `data-hdcheck ${all ? '' : 'disabled'}`)}
      ${nav(S.hdDone)}`;
  }

  LessonKit.start({
    id: 4, unit: PRO_UNIT, state: S, concepts: CONCEPTS,
    prevHref: 'modulo-3.html', reviewFrom: [2, 3], quizSize: 8,
    badge: { icon: '🏛️', name: L('Macro analista', 'Macro analyst') },
    next: L('Teoria del portafoglio', 'Portfolio theory'), nextHref: 'modulo-5.html',
    steps: [
      { key: 'bce', label: L('Gioco: sei la BCE', 'Game: you are the ECB'), view: bce },
      { key: 'taylor', label: L('Regola di Taylor e QE', 'Taylor rule and QE'), view: taylor },
      { key: 'cycle', label: L('Ciclo economico', 'Business cycle'), view: cycle },
      { key: 'hd', label: L('Leggere un comunicato', 'Reading a statement'), view: hawkDove },
    ],
    clicks: {
      bce: b => { if (!S.picks[S.r]) S.picks[S.r] = b.dataset.bce; },
      bcenext: () => { S.r += 1; },
      phase: b => { S.phase = b.dataset.phase; },
      hd: b => { const [k, v] = b.dataset.hd.split(':'); S.hd[k] = v; },
      hdcheck: () => { S.hdDone = true; },
    },
    inputs: { 't-inf': v => { S.t.inf = v; }, 't-gap': v => { S.t.gap = v; }, 't-rstar': v => { S.t.rstar = v; } },
  });
})();
