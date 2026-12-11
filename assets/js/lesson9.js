/*
 * Lezione 9 · Rischio, diversificazione e truffe
 * Gancio (le uova) → gioco della diversificazione → orizzonte temporale
 * → "Le montagne russe del mercato" (emozioni) → "Truffa o no?" → ripasso (7-8) → quiz.
 */
(function () {
  const { tr, money, num } = I18N;
  const { btn, slider, nav, L } = LessonKit;

  const CONCEPTS = {
    diversification: L('diversificazione', 'diversification'),
    'time-horizon': L('orizzonte temporale e volatilità', 'time horizon and volatility'),
    emotions: L('emozioni: paura e FOMO', 'emotions: fear and FOMO'),
    scams: L('truffe e segnali d\'allarme', 'scams and red flags'),
  };

  // Escursione indicativa dei rendimenti medi annui di un indice azionario mondiale
  // per periodi di diversa lunghezza (valori arrotondati, a scopo didattico).
  const HORIZON = [
    { y: 1, lo: -40, hi: 45 }, { y: 3, lo: -18, hi: 28 }, { y: 5, lo: -8, hi: 22 },
    { y: 10, lo: -3, hi: 16 }, { y: 20, lo: 2, hi: 12 },
  ];

  const POSTS = [
    { who: '@giulia.lifestyle', t: L('Ho lasciato la scuola e guadagno 5.000 € al mese col trading! Il mio corso costa solo 497 € 💸', 'I dropped out and make €5,000 a month trading! My course is only €497 💸'), scam: true,
      why: L('Chi guadagna davvero col trading non ha bisogno di venderti corsi. Spesso le foto di lusso sono affittate.', 'People really making money trading don\'t need to sell you courses. Luxury photos are often rented.') },
    { who: 'InvestPlus Club', t: L('Rendimento GARANTITO del 15% al mese. Porta 3 amici e il tuo bonus raddoppia!', 'GUARANTEED 15% a month. Bring 3 friends and your bonus doubles!'), scam: true,
      why: L('Garanzia + "porta amici" = schema Ponzi: i guadagni dei primi sono pagati coi soldi dei nuovi.', 'Guarantee + "bring friends" = Ponzi scheme: early "profits" are paid with newcomers\' money.') },
    { who: 'Notizie Economia', t: L('Borse in calo del 3% oggi dopo dati deboli sull\'economia.', 'Markets fall 3% today after weak economic data.'), scam: false,
      why: L('Nessuna truffa: i mercati salgono e scendono. Una giornata storta non cambia un piano di lungo periodo.', 'Not a scam: markets go up and down. One bad day doesn\'t change a long-term plan.') },
    { who: '+44 7700 ...', t: L('Ciao! Sono un consulente, ti ho trovato su Instagram. Ho un\'opportunità riservata: rispondi entro 2 ore!', 'Hi! I\'m an adviser, found you on Instagram. I have an exclusive opportunity: reply within 2 hours!'), scam: true,
      why: L('Contatto non richiesto + fretta + "riservato". I consulenti veri non ti cercano sui social.', 'Unsolicited contact + urgency + "exclusive". Real advisers don\'t hunt you on social media.') },
    { who: 'Banca XYZ', t: L('Il fondo che hai scelto ha costi annui dello 0,3%. Ecco il documento con rischi e costi (KID).', 'The fund you chose has 0.3% annual costs. Here is the document with risks and costs (KID).'), scam: false,
      why: L('Costi chiari e documenti ufficiali sono segnali di serietà. In Italia puoi verificare chi è autorizzato sul sito della Consob.', 'Clear costs and official documents are good signs. In Italy you can check who is authorised on the Consob website.') },
  ];

  const S = { hook: null, divN: 1, divRuns: [], horizon: 1, coaster: null, posts: {} };

  function hook() {
    const opts = [{ k: 'one', icon: '🧺', t: L('Tutte e 12 in un cesto', 'All 12 in one basket') }, { k: 'many', icon: '🧺🧺🧺', t: L('4 cesti da 3 uova', '4 baskets of 3 eggs') }];
    return `
      <h2>${tr(L('Le uova e il cesto 🥚', 'Eggs and baskets 🥚'))}</h2>
      <p>${tr(L('Devi portare 12 uova a casa, in bici, su una strada piena di buche. Come le trasporti?', 'You have to carry 12 eggs home by bike, on a road full of potholes. How do you carry them?'))}</p>
      <div class="choices">${opts.map(o => `<button class="choice ${S.hook === o.k ? 'selected' : ''}" data-hook="${o.k}"><span class="emoji">${o.icon}</span><strong>${tr(o.t)}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in">${S.hook === 'many' ? '🎯 ' : '😬 '}${tr(L('Se cade l\'unico cesto, perdi tutto. Con 4 cesti, una buca ti fa perdere al massimo 3 uova. Con i soldi è uguale: si chiama <b>diversificazione</b>.', 'If the only basket falls, you lose everything. With 4 baskets, a pothole costs you 3 eggs at most. Money works the same way: it\'s called <b>diversification</b>.'))}</div>` : ''}
      ${nav(!!S.hook)}`;
  }

  function runDiv(n) {
    // ogni azienda: 10% di probabilità di crollare (−90%), altrimenti rendimento casuale
    let total = 0;
    for (let i = 0; i < n; i++) {
      const r = Math.random() < 0.1 ? -0.9 : 0.08 + 0.3 * gaussRandom();
      total += (1000 / n) * (1 + Math.max(-0.95, r));
    }
    return total;
  }
  function diversify() {
    const runs = S.divRuns;
    const by = n => runs.filter(r => r.n === n).map(r => r.v);
    const rows = [1, 5, 30].map(n => ({ n, v: by(n) }));
    return `
      <h2>${tr(L('Gioco: quante aziende? 🎲', 'Game: how many companies? 🎲'))}</h2>
      <p>${tr(L('Investi 1.000 € per un anno. Ogni azienda ha il 10% di probabilità di andare malissimo. Scegli in quante aziende dividere i soldi e lancia più volte.', 'You invest €1,000 for a year. Each company has a 10% chance of doing terribly. Choose how many companies to split the money across and roll several times.'))}</p>
      <div class="seg wide">${[1, 5, 30].map(n => `<button class="${S.divN === n ? 'on' : ''}" data-divn="${n}">${n} ${tr(n === 1 ? L('azienda', 'company') : L('aziende', 'companies'))}</button>`).join('')}</div>
      <div class="row">${btn(L('🎲 Lancia 1 anno', '🎲 Roll 1 year'), 'primary', 'data-divrun')}${btn(L('🎲 ×10', '🎲 ×10'), '', 'data-divrun10')}</div>
      ${runs.length ? `<table class="sim fade-in"><tr><th></th><th>${tr(L('Lanci', 'Rolls'))}</th><th>${tr(L('Peggiore', 'Worst'))}</th><th>${tr(L('Migliore', 'Best'))}</th></tr>
        ${rows.map(r => `<tr><td>${r.n} 🏢</td><td>${r.v.length}</td><td>${r.v.length ? money(Math.min(...r.v)) : '–'}</td><td>${r.v.length ? money(Math.max(...r.v)) : '–'}</td></tr>`).join('')}</table>` : ''}
      ${rows.filter(r => r.v.length >= 5).length >= 2 ? `<div class="callout fade-in">${tr(L('Più aziende = risultati meno estremi: il peggio fa molto meno male. La diversificazione non elimina il rischio, ma toglie quello di "puntare tutto sul cavallo sbagliato".', 'More companies = less extreme results: the worst case hurts much less. Diversification doesn\'t remove risk, but it removes the risk of "betting everything on the wrong horse".'))}</div>`
        : `<p class="small muted center">${tr(L('Fai almeno 5 lanci con due scelte diverse.', 'Roll at least 5 times with two different choices.'))}</p>`}
      ${nav(rows.filter(r => r.v.length >= 5).length >= 2)}`;
  }

  function horizon() {
    const h = HORIZON[S.horizon];
    const pct = v => (v + 45) / 90 * 100;
    return `
      <h2>${tr(L('Il tempo calma le onde 🌊', 'Time calms the waves 🌊'))}</h2>
      <p>${tr(L('L\'<b>orizzonte temporale</b> è per quanto tempo lasci investiti i soldi. Guarda quanto possono variare i rendimenti medi annui delle borse mondiali, in base a quanti anni resti investito.', 'Your <b>time horizon</b> is how long you leave money invested. See how much world stock markets\' average yearly returns can vary, depending on how many years you stay invested.'))}</p>
      <div class="seg wide">${HORIZON.map((x, i) => `<button class="${S.horizon === i ? 'on' : ''}" data-hz="${i}">${x.y} ${tr(x.y === 1 ? L('anno', 'yr') : L('anni', 'yrs'))}</button>`).join('')}</div>
      <div class="range-box">
        <div class="range-zero" style="left:${pct(0)}%"></div>
        <div class="range-bar" style="left:${pct(h.lo)}%;width:${pct(h.hi) - pct(h.lo)}%"></div>
        <span class="range-lo" style="left:${pct(h.lo)}%">${h.lo > 0 ? '+' : ''}${h.lo}%</span>
        <span class="range-hi" style="left:${pct(h.hi)}%">+${h.hi}%</span>
      </div>
      <div class="callout">${h.y <= 3 ? tr(L('Su pochi anni può succedere di tutto, anche perdere molto. I soldi che ti servono a breve non vanno in borsa.', 'Over a few years anything can happen, including big losses. Money you need soon doesn\'t belong in shares.'))
        : tr(L('Su periodi lunghi gli alti e bassi si compensano di più e il campo si restringe. Ma il passato non garantisce il futuro.', 'Over long periods ups and downs balance out more and the range narrows. But the past doesn\'t guarantee the future.'))}</div>
      <p class="small muted">${tr(L('Valori indicativi e arrotondati, a scopo didattico, sulle borse mondiali degli ultimi decenni.', 'Rounded, indicative figures for teaching, based on world stock markets over recent decades.'))}</p>
      ${nav(true)}`;
  }

  // Percorso fisso (stilizzato): sale, crolla del 30%, poi recupera
  const PATH = [1000, 1060, 1120, 1180, 1100, 900, 780, 760, 820, 900, 980, 1060, 1150, 1230, 1290];
  function coaster() {
    const C = S.coaster;
    const at = 7;
    const shown = C ? PATH : PATH.slice(0, at + 1);
    const padded = shown.concat(Array(PATH.length - shown.length).fill(shown[shown.length - 1]));
    return `
      <h2>${tr(L('Le montagne russe del mercato 🎢', 'The market rollercoaster 🎢'))}</h2>
      <p>${tr(L('Hai investito 1.000 € in un ETF mondiale per i prossimi 10 anni. Dopo qualche mese arriva una crisi: il tuo investimento è sceso a <b>760 €</b>. Tutti sui social parlano di disastro. Cosa fai?', 'You invested €1,000 in a world ETF for the next 10 years. A few months later a crisis hits: your investment is down to <b>€760</b>. Everyone online says it\'s a disaster. What do you do?'))}</p>
      <div data-key="c${C || ''}">${lineChart({ series: [{ values: padded, color: C ? 'var(--brand)' : 'var(--pink)' }], baseline: 1000, xLabels: [[0, tr(L('inizio', 'start'))], [at, tr(L('oggi', 'today'))], [14, '+18 ' + tr(L('mesi', 'months'))]] })}</div>
      ${!C ? `<div class="row">${btn(L('😱 Vendo tutto!', '😱 Sell everything!'), '', 'data-coast="sell"')}${btn(L('🧘 Resto calmo e aspetto', '🧘 Stay calm and wait'), 'primary', 'data-coast="hold"')}</div>`
        : `<div class="callout fade-in">${C === 'sell'
          ? tr(L(`Hai venduto a ${money(760)}: la perdita da "sulla carta" è diventata vera. Chi è rimasto, 18 mesi dopo era a ${money(1290)}.`, `You sold at ${money(760)}: the "paper" loss became real. Those who stayed were at ${money(1290)} 18 months later.`))
          : tr(L(`Hai resistito! 18 mesi dopo il tuo investimento vale ${money(1290)}. Non va sempre così in fretta, ma vendere nel panico è uno degli errori più comuni.`, `You held on! 18 months later your investment is worth ${money(1290)}. Recoveries aren't always this fast, but panic selling is one of the most common mistakes.`))}
          <p class="small" style="margin:8px 0 0">${tr(L('Due emozioni pericolose: la <b>paura</b> (vendere quando scende) e la <b>FOMO</b>, la paura di restare fuori (comprare quando tutti ne parlano).', 'Two dangerous emotions: <b>fear</b> (selling when it falls) and <b>FOMO</b>, fear of missing out (buying when everyone talks about it).'))}</p></div>`}
      <p class="small muted">${tr(L('Percorso di esempio, non dati reali.', 'Example path, not real data.'))}</p>
      ${nav(!!C)}`;
  }

  function scams() {
    const done = Object.keys(S.posts).length === POSTS.length;
    const ok = POSTS.filter((p, i) => S.posts[i] === (p.scam ? 'scam' : 'ok')).length;
    return `
      <h2>${tr(L('Truffa o no? 🕵️', 'Scam or not? 🕵️'))}</h2>
      <p>${tr(L('Messaggi e post finti, scritti per il corso.', 'Fake messages and posts, written for the course.'))}</p>
      <div class="phone">${POSTS.map((m, i) => {
        const pick = S.posts[i];
        const right = pick && pick === (m.scam ? 'scam' : 'ok');
        return `<div class="sms ${pick ? (right ? 'right' : 'wrong') : ''}">
          <div class="sms-from">${m.who}</div><div class="sms-bubble">${tr(m.t)}</div>
          ${pick ? `<p class="small fade-in">${right ? '✅' : '❌'} ${m.scam ? '🚨 ' + tr(L('Truffa!', 'Scam!')) : '👍 ' + tr(L('Non è una truffa', 'Not a scam'))} ${tr(m.why)}</p>`
            : `<div class="row"><button class="btn" data-post="${i}" data-v="ok">👍 ${tr(L('Ok', 'Fine'))}</button><button class="btn" data-post="${i}" data-v="scam">🚨 ${tr(L('Truffa', 'Scam'))}</button></div>`}
        </div>`;
      }).join('')}</div>
      ${done ? `<div class="callout fade-in"><b>${ok} / ${POSTS.length}.</b> ${tr(L('Segnali d\'allarme: guadagni garantiti, fretta, "porta un amico", contatti non richiesti, vite di lusso esibite.', 'Red flags: guaranteed gains, urgency, "bring a friend", unsolicited contact, showy luxury lifestyles.'))}</div>` : ''}
      ${nav(done)}`;
  }

  LessonKit.start({
    id: 9,
    state: S,
    concepts: CONCEPTS,
    reviewFrom: [7, 8],
    quizSize: 10,
    badge: { icon: '🧺', name: L('Maestro dei cesti', 'Basket master') },
    next: L('Rischio, asset e tassi d\'interesse', 'Risk, assets and interest rates'),
    nextHref: 'lesson-10.html',
    steps: [
      { key: 'hook', label: L('Il gancio', 'The hook'), view: hook },
      { key: 'div', label: L('Gioco: la diversificazione', 'Game: diversification'), view: diversify },
      { key: 'hz', label: L('Orizzonte temporale', 'Time horizon'), view: horizon },
      { key: 'coaster', label: L('Le montagne russe', 'The rollercoaster'), view: coaster },
      { key: 'scams', label: L('Truffa o no?', 'Scam or not?'), view: scams },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      divn: b => { S.divN = Number(b.dataset.divn); },
      divrun: () => { S.divRuns.push({ n: S.divN, v: runDiv(S.divN) }); },
      divrun10: () => { for (let i = 0; i < 10; i++) S.divRuns.push({ n: S.divN, v: runDiv(S.divN) }); },
      hz: b => { S.horizon = Number(b.dataset.hz); },
      coast: b => { S.coaster = b.dataset.coast; },
      post: b => {
        S.posts[b.dataset.post] = b.dataset.v;
        if (Object.keys(S.posts).length === POSTS.length && POSTS.every((m, i) => S.posts[i] === (m.scam ? 'scam' : 'ok')) && window.confetti) setTimeout(() => confetti(80), 150);
      },
    },
  });
})();
