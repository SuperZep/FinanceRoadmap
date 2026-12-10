/*
 * Lezione 12 · Cripto e assicurazioni
 * Gancio (+300% in un mese!) → cos'è una cripto + "Le montagne russe" → chiavi e wallet
 * → "Truffa cripto o no?" → "La piscina dei rischi" → premio, franchigia, massimale
 * → "Assicuro o no?" → ripasso (lezioni 3, 6, 7) → quiz finale.
 */
(function () {
  const { tr, money, num } = I18N;
  const { btn, slider, nav, L } = LessonKit;

  const CONCEPTS = {
    'crypto-basics': L('cos\'è una criptovaluta', 'what a cryptocurrency is'),
    volatility: L('volatilità', 'volatility'),
    'crypto-keys': L('chiavi e wallet', 'keys and wallets'),
    'crypto-scams': L('truffe cripto', 'crypto scams'),
    'insurance-basics': L('come funziona un\'assicurazione', 'how insurance works'),
    'premium-deductible': L('premio, franchigia e massimale', 'premium, deductible and limit'),
    'insurance-choice': L('cosa conviene assicurare', 'what is worth insuring'),
  };

  /* numeri casuali "a campana" (Box-Muller) */
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  function simulateYear() {
    let f = 1000, c = 1000;
    const fund = [f], cry = [c];
    for (let m = 0; m < 12; m++) {
      f *= 1 + 0.005 + 0.03 * gauss();
      c *= Math.max(0.35, 1 + 0.01 + 0.22 * gauss());
      fund.push(f); cry.push(c);
    }
    return { fund, cry };
  }

  const POSTS = [
    { who: '@crypto_king_official ✔️', t: L('🎁 GIVEAWAY! Mandaci 0,1 BTC e te ne restituiamo 0,2 entro un\'ora! Solo oggi!', '🎁 GIVEAWAY! Send us 0.1 BTC and we\'ll send back 0.2 within an hour! Today only!'), scam: true,
      why: L('Il "raddoppio" è la truffa più classica. Le spunte blu si possono comprare o falsificare.', '"Doubling" is the oldest scam. Blue ticks can be bought or faked.') },
    { who: '@lucas.trader', t: L('🚀 Ho trovato la nuova moneta che farà x100! Compratela ADESSO prima che esploda, link in bio', '🚀 Found the new coin that will go x100! Buy it NOW before it explodes, link in bio'), scam: true,
      why: L('Spesso chi lo scrive ha già comprato e vuole venderti la moneta a prezzo alto ("pump and dump").', 'Often the poster already bought and wants to sell it to you at a high price ("pump and dump").') },
    { who: 'Notizie Economia', t: L('Il prezzo del bitcoin è sceso del 12% questa settimana dopo i forti rialzi di ottobre.', 'Bitcoin\'s price fell 12% this week after strong gains in October.'), scam: false,
      why: L('Non è una truffa: è solo la volatilità delle cripto raccontata da una notizia.', 'Not a scam: it\'s just crypto volatility reported in the news.') },
    { who: 'Supporto Wallet 🛟', t: L('Abbiamo rilevato un problema sul tuo wallet. Per sbloccarlo inviaci le 12 parole della tua seed phrase.', 'We detected a problem with your wallet. To unlock it, send us the 12 words of your seed phrase.'), scam: true,
      why: L('Nessun supporto vero chiede mai la seed phrase. Con quelle parole ti svuotano il wallet.', 'No real support ever asks for a seed phrase. With those words they empty your wallet.') },
    { who: '@miner.pro', t: L('Rendimento GARANTITO del 2% al giorno sulle tue cripto. Porta un amico e guadagni di più!', 'GUARANTEED 2% a day on your crypto. Bring a friend and earn more!'), scam: true,
      why: L('Rendimento garantito + "porta un amico" = schema piramidale (lezione 9).', 'Guaranteed return + "bring a friend" = pyramid scheme (lesson 9).') },
  ];

  const INSURE = [
    { icon: '🛵', t: L('L\'assicurazione RC per il motorino', 'Liability insurance for your scooter'), a: 'yes', why: L('È obbligatoria e copre danni agli altri che potrebbero costare moltissimo.', 'It\'s compulsory and covers damage to others that could cost a fortune.') },
    { icon: '🎧', t: L('Una polizza per cuffie da 30 €', 'A policy for €30 headphones'), a: 'no', why: L('Danno piccolo: lo copre il fondo emergenze. Il premio non vale la pena.', 'Small loss: the emergency fund covers it. The premium isn\'t worth it.') },
    { icon: '✈️', t: L('Assicurazione sanitaria per una vacanza studio negli USA', 'Health insurance for a study trip to the USA'), a: 'yes', why: L('Un ricovero all\'estero può costare decine di migliaia di euro: rischio raro ma enorme.', 'A hospital stay abroad can cost tens of thousands: rare but huge risk.') },
    { icon: '🖱️', t: L('"Garanzia estesa" da 15 € su un mouse da 20 €', '€15 "extended warranty" on a €20 mouse'), a: 'no', why: L('Costa quasi quanto l\'oggetto. In più in UE hai già 2 anni di garanzia legale.', 'Costs almost as much as the item. And in the EU you already get a 2-year legal guarantee.') },
    { icon: '⚽', t: L('RC per i danni che potresti causare ad altri (es. vetro rotto con la palla)', 'Liability for damage you might cause others (e.g. breaking a window with a ball)'), a: 'yes', why: L('Spesso costa poco ed è legata all\'assicurazione di famiglia: chiedi ai tuoi genitori.', 'Often cheap and part of the family policy: ask your parents.') },
  ];

  const S = { hook: null, sims: [], seed: null, posts: {}, broken: 5, repair: 250, insure: {} };

  function hook() {
    const opts = [{ k: 'in', t: L('Entro anche io, subito!', 'I\'m in, right now!') }, { k: 'wait', t: L('Prima voglio capire di cosa si tratta', 'I want to understand it first') }];
    return `
      <h2>${tr(L('+300% in un mese! 🚀', '+300% in a month! 🚀'))}</h2>
      <p>${tr(L('Tuo cugino ti mostra il telefono: "Ho comprato una cripto e in un mese è salita del 300%! Entri anche tu?"', 'Your cousin shows you his phone: "I bought a crypto and it went up 300% in a month! Want in?"'))}</p>
      <div class="choices">${opts.map(o => `<button class="choice ${S.hook === o.k ? 'selected' : ''}" data-hook="${o.k}"><strong>${tr(o.t)}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in"><p><strong>${S.hook === 'wait' ? tr(L('Mossa da Investitore Junior! 🧠', 'A true Junior Investor move! 🧠')) : tr(L('Frena un attimo! ✋', 'Hold on a second! ✋'))}</strong>
        ${tr(L('Quello che sale del 300% in un mese può anche scendere dell\'80% nel mese dopo. E tanti post "sono diventato ricco" non raccontano le perdite.', 'What rises 300% in a month can also fall 80% the next. And many "I got rich" posts don\'t mention the losses.'))}</p>
        <p style="margin:0">${tr(L('Oggi due temi: le <b>cripto</b> (rischio altissimo) e le <b>assicurazioni</b> (lo strumento per proteggersi dai rischi).', 'Today two topics: <b>crypto</b> (very high risk) and <b>insurance</b> (the tool to protect yourself from risks).'))}</p></div>` : ''}
      ${nav(!!S.hook)}`;
  }

  function chart(sim) {
    const W = 340, H = 190, pl = 46, pr = 10, pt = 10, pb = 22;
    const all = sim.fund.concat(sim.cry);
    const max = Math.max(...all) * 1.08, min = Math.min(0, ...all);
    const x = m => pl + m / 12 * (W - pl - pr);
    const y = v => H - pb - (v - min) / (max - min) * (H - pt - pb);
    const path = a => a.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const ticks = [0, 0.5, 1].map(f => min + f * (max - min) / 1.08);
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${tr(L('Grafico di un anno simulato', 'Chart of a simulated year'))}">
      <g class="grid">${ticks.map(t => `<line x1="${pl}" x2="${W - pr}" y1="${y(t)}" y2="${y(t)}"/><text x="${pl - 6}" y="${y(t) + 4}" text-anchor="end">${num(t, 0)} €</text>`).join('')}
      <line x1="${pl}" x2="${W - pr}" y1="${y(1000)}" y2="${y(1000)}" stroke-dasharray="4 4" style="stroke:#b9aefc"/></g>
      ${[0, 3, 6, 9, 12].map(m => `<text x="${x(m)}" y="${H - 6}" text-anchor="middle">${m}</text>`).join('')}
      <path class="line" d="${path(sim.fund)}" stroke="var(--ok)"/>
      <path class="line" d="${path(sim.cry)}" stroke="var(--pink)"/>
    </svg>`;
  }
  function crypto() {
    const last = S.sims[S.sims.length - 1];
    const finals = S.sims.map(s => s.cry[12]);
    return `
      <h2>${tr(L('Cos\'è una cripto? 🪙', 'What is crypto? 🪙'))}</h2>
      <p>${tr(L('Una <b>criptovaluta</b> (come bitcoin) è una moneta solo digitale. I passaggi di mano sono scritti in un grande registro pubblico, la <b>blockchain</b>, copiato su migliaia di computer. Non c\'è una banca centrale né uno Stato che la garantisce: vale quanto le persone sono disposte a pagarla.', 'A <b>cryptocurrency</b> (like bitcoin) is a purely digital currency. Transfers are written in a big public ledger, the <b>blockchain</b>, copied on thousands of computers. No central bank or State backs it: it\'s worth what people will pay for it.'))}</p>
      <h3>${tr(L('Le montagne russe 🎢', 'The rollercoaster 🎢'))}</h3>
      <p class="small">${tr(L('1.000 € seguono per 12 mesi due percorsi simulati: un fondo diversificato e una cripto. Premi più volte e guarda quanto cambia.', '€1,000 follows two simulated paths for 12 months: a diversified fund and a crypto. Press several times and see how much it changes.'))}</p>
      ${btn(last ? L('Simula un altro anno 🔄', 'Simulate another year 🔄') : L('Simula un anno ▶️', 'Simulate a year ▶️'), 'primary block', 'data-sim')}
      ${last ? `<div class="legend"><span><i style="background:var(--ok)"></i>${tr(L('Fondo diversificato', 'Diversified fund'))}: <b>${money(last.fund[12])}</b></span>
          <span><i style="background:var(--pink)"></i>${tr(L('Cripto', 'Crypto'))}: <b>${money(last.cry[12])}</b></span></div>
        <div data-key="sim${S.sims.length}" class="fade-in">${chart(last)}</div>
        ${S.sims.length >= 3 ? `<div class="callout">${tr(L(`In ${S.sims.length} anni simulati la cripto è finita tra <b>${money(Math.min(...finals))}</b> e <b>${money(Math.max(...finals))}</b>. Questa è la <b>volatilità</b>: nessuno sa in anticipo come andrà.`, `In ${S.sims.length} simulated years the crypto ended between <b>${money(Math.min(...finals))}</b> and <b>${money(Math.max(...finals))}</b>. That's <b>volatility</b>: nobody knows in advance how it will go.`))}</div>` : `<p class="small muted center">${tr(L('Simula almeno 3 anni per continuare.', 'Simulate at least 3 years to continue.'))}</p>`}` : ''}
      <p class="small muted">${tr(L('Simulazione di esempio, non sono prezzi veri. In Italia le piattaforme cripto sono per maggiorenni; nell\'UE devono essere autorizzate (regolamento MiCA).', 'Example simulation, not real prices. In Italy crypto platforms are for adults only; in the EU they must be authorised (MiCA rules).'))}</p>
      ${nav(S.sims.length >= 3)}`;
  }

  function keys() {
    const opts = [{ k: 'support', t: L('Il supporto della piattaforma', 'The platform\'s support team') }, { k: 'friend', t: L('Il mio migliore amico', 'My best friend') }, { k: 'none', t: L('Nessuno, mai', 'No one, ever') }];
    return `
      <h2>${tr(L('Chiavi e wallet 🔑', 'Keys and wallets 🔑'))}</h2>
      <div class="split">
        <div class="split-col need"><div class="split-title">👛 Wallet</div><p>${tr(L('L\'"portafoglio" digitale dove tieni le cripto. Può stare su un\'app, una piattaforma o un dispositivo.', 'The digital "wallet" where you keep crypto. It can be an app, a platform or a device.'))}</p></div>
        <div class="split-col want"><div class="split-title">🔑 ${tr(L('Chiave privata', 'Private key'))}</div><p>${tr(L('La chiave della cassaforte. Chi ce l\'ha, controlla i soldi.', 'The key to the safe. Whoever has it controls the money.'))}</p></div>
      </div>
      <div class="seed">${['mela', 'fiume', 'treno', 'luna', 'sale', 'verde', 'nodo', 'pane', 'gatto', 'vela', 'neve', 'oro'].map((w, i) => `<span><small>${i + 1}</small>${S.seed === 'none' ? w : '•••'}</span>`).join('')}</div>
      <p class="small">${tr(L('La <b>seed phrase</b> è una lista di 12-24 parole che rigenera la chiave. Se la perdi, nessuno può restituirti le cripto: non c\'è una banca da chiamare.', 'The <b>seed phrase</b> is a list of 12-24 words that recreates the key. If you lose it, no one can give your crypto back: there\'s no bank to call.'))}</p>
      <h3>${tr(L('Chi può chiederti la seed phrase?', 'Who can ask for your seed phrase?'))}</h3>
      <div class="choices">${opts.map(o => `<button class="choice ${S.seed === o.k ? 'selected' : ''}" data-seed="${o.k}"><strong>${tr(o.t)}</strong></button>`).join('')}</div>
      ${S.seed ? `<div class="callout fade-in">${S.seed === 'none' ? '✅ ' : '❌ '}${tr(L('<b>Nessuno, mai.</b> Né il supporto, né gli amici, né un "esperto" sui social. Chi te la chiede vuole svuotarti il wallet. Le transazioni cripto non si possono annullare.', '<b>No one, ever.</b> Not support, not friends, not a social media "expert". Whoever asks wants to empty your wallet. Crypto transactions can\'t be reversed.'))}</div>` : ''}
      ${nav(!!S.seed)}`;
  }

  function scams() {
    const done = Object.keys(S.posts).length === POSTS.length;
    const ok = POSTS.filter((p, i) => S.posts[i] === (p.scam ? 'scam' : 'ok')).length;
    return `
      <h2>${tr(L('Truffa cripto o no? 🎣', 'Crypto scam or not? 🎣'))}</h2>
      <p>${tr(L('Post finti, scritti per il corso. Quali sono truffe?', 'Fake posts, written for the course. Which are scams?'))}</p>
      <div class="phone">${POSTS.map((m, i) => {
        const pick = S.posts[i];
        const right = pick && pick === (m.scam ? 'scam' : 'ok');
        return `<div class="sms ${pick ? (right ? 'right' : 'wrong') : ''}">
          <div class="sms-from">${m.who}</div><div class="sms-bubble">${tr(m.t)}</div>
          ${pick ? `<p class="small fade-in">${right ? '✅' : '❌'} ${m.scam ? '🚨 ' + tr(L('Truffa!', 'Scam!')) : '📰 ' + tr(L('Non è una truffa', 'Not a scam'))} ${tr(m.why)}</p>`
            : `<div class="row"><button class="btn" data-post="${i}" data-v="ok">👍 ${tr(L('Ok', 'Fine'))}</button><button class="btn" data-post="${i}" data-v="scam">🚨 ${tr(L('Truffa', 'Scam'))}</button></div>`}
        </div>`;
      }).join('')}</div>
      ${done ? `<div class="callout fade-in"><b>${ok} / ${POSTS.length}.</b> ${tr(L('Segnali d\'allarme: guadagni garantiti, fretta, "raddoppio", richiesta di parole segrete, "porta un amico".', 'Red flags: guaranteed gains, urgency, "doubling", requests for secret words, "bring a friend".'))}</div>` : ''}
      ${nav(done)}`;
  }

  function pool() {
    const N = 100, PREM = 20, COST = 300;
    const fund = N * PREM, need = S.broken * COST;
    const ok = fund >= need;
    const fair = Math.ceil(need / N * 1.15);
    return `
      <h2>${tr(L('La piscina dei rischi 🏊', 'The risk pool 🏊'))}</h2>
      <p>${tr(L(`Un'<b>assicurazione</b> funziona così: <b>${N} ragazzi</b> pagano <b>${money(PREM)}</b> l'anno ciascuno (il <b>premio</b>). Chi rompe il telefono riceve <b>${money(COST)}</b> per ripararlo. Tanti pagano poco, per coprire i pochi che hanno un danno grande.`, `<b>Insurance</b> works like this: <b>${N} teens</b> each pay <b>${money(PREM)}</b> a year (the <b>premium</b>). Whoever breaks their phone gets <b>${money(COST)}</b> to fix it. Many pay a little to cover the few with a big loss.`))}</p>
      ${slider('broken', L('Telefoni rotti in un anno', 'Phones broken in a year'), S.broken, 0, 12, 1, S.broken)}
      <div class="pool">${Array.from({ length: N }, (_, i) => `<span>${i < S.broken ? '💥' : '📱'}</span>`).join('')}</div>
      <div class="jars">
        <div class="jar"><div class="jar-fill" style="height:100%;background:var(--c-save)"></div><b>${money(fund)}</b><span>${tr(L('Premi raccolti', 'Premiums in'))}</span></div>
        <div class="jar ${ok ? '' : 'debt'}"><div class="jar-fill" style="height:${Math.min(100, need / fund * 100)}%;background:var(--c-want)"></div><b>${money(need)}</b><span>${tr(L('Riparazioni', 'Repairs'))}</span></div>
      </div>
      <div class="callout" data-key="pool${ok}">${ok
        ? tr(L(`La piscina basta! Restano ${money(fund - need)} per i costi dell'assicurazione. Ognuno ha pagato poco ed è stato protetto da un danno di ${money(COST)}.`, `The pool is enough! ${money(fund - need)} is left for the insurer's costs. Everyone paid a little and was protected from a ${money(COST)} loss.`))
        : tr(L(`La piscina non basta! Se si rompono così tanti telefoni, l'anno dopo il premio deve salire a circa ${money(fair)}. Per questo i premi dipendono da quanto è probabile il danno.`, `The pool isn't enough! If this many phones break, next year the premium must rise to about ${money(fair)}. That's why premiums depend on how likely the loss is.`))}</div>
      ${nav(true)}`;
  }

  function terms() {
    const DED = 50, LIMIT = 500;
    const pays = Math.min(Math.max(0, S.repair - DED), LIMIT);
    const you = S.repair - pays;
    return `
      <h2>${tr(L('Tre parole da conoscere 📖', 'Three words to know 📖'))}</h2>
      <div class="terms">
        <div><b>💶 ${tr(L('Premio', 'Premium'))}</b><span>${tr(L('Quanto paghi tu per essere assicurato (sì, il "premio" lo paghi tu!).', 'What you pay to be insured.'))}</span></div>
        <div><b>✂️ ${tr(L('Franchigia', 'Deductible'))}</b><span>${tr(L(`La parte del danno che resta sempre a te. Qui: ${money(DED)}.`, `The part of the loss you always pay. Here: ${money(DED)}.`))}</span></div>
        <div><b>🧱 ${tr(L('Massimale', 'Coverage limit'))}</b><span>${tr(L(`Il massimo che l'assicurazione paga. Qui: ${money(LIMIT)}.`, `The most the insurer will pay. Here: ${money(LIMIT)}.`))}</span></div>
      </div>
      ${slider('repair', L('Costo della riparazione', 'Repair cost'), S.repair, 20, 800, 10, money(S.repair))}
      <div class="stack">${pays ? `<div style="flex:${pays};background:var(--ok)">${money(pays)}</div>` : ''}<div style="flex:${you};background:var(--pink)">${money(you)}</div></div>
      <div class="legend"><span><i style="background:var(--ok)"></i>${tr(L('Paga l\'assicurazione', 'Insurer pays'))}</span><span><i style="background:var(--pink)"></i>${tr(L('Paghi tu', 'You pay'))}</span></div>
      <p class="small">${S.repair <= DED ? tr(L('Danno sotto la franchigia: paghi tutto tu.', 'Loss below the deductible: you pay it all.'))
        : S.repair - DED > LIMIT ? tr(L('Hai superato il massimale: la parte in più la paghi tu.', 'Over the limit: you pay the extra.'))
        : tr(L(`${money(S.repair)} − ${money(DED)} di franchigia = ${money(pays)} pagati dall'assicurazione.`, `${money(S.repair)} − ${money(DED)} deductible = ${money(pays)} paid by the insurer.`))}</p>
      <div class="note">💡 ${tr(L('Franchigia più alta = premio più basso, ma più spesa per te quando succede qualcosa.', 'Higher deductible = lower premium, but you pay more when something happens.'))}</div>
      ${nav(true)}`;
  }

  function insure() {
    const done = Object.keys(S.insure).length === INSURE.length;
    const ok = INSURE.filter((d, i) => S.insure[i] === d.a).length;
    return `
      <h2>${tr(L('Assicuro o no? 🤔', 'Insure it or not? 🤔'))}</h2>
      <p>${tr(L('Regola: assicura i danni <b>grandi e rari</b> che non potresti pagare. Quelli <b>piccoli</b> coprili con il fondo emergenze (lezione 3).', 'Rule: insure <b>big, rare</b> losses you couldn\'t pay. Cover <b>small</b> ones with your emergency fund (lesson 3).'))}</p>
      ${INSURE.map((d, i) => {
        const pick = S.insure[i];
        return `<div class="scen ${pick ? (pick === d.a ? 'right' : 'wrong') : ''}"><p><span class="emoji">${d.icon}</span> ${tr(d.t)}</p>
          <div class="seg wide"><button class="${pick === 'yes' ? 'on' : ''}" data-ins="${i}" data-v="yes" ${pick ? 'disabled' : ''}>🛡️ ${tr(L('Assicuro', 'Insure'))}</button>
          <button class="${pick === 'no' ? 'on' : ''}" data-ins="${i}" data-v="no" ${pick ? 'disabled' : ''}>🐷 ${tr(L('Fondo emergenze', 'Emergency fund'))}</button></div>
          ${pick ? `<p class="small fade-in">${pick === d.a ? '✅' : '❌'} ${tr(d.why)}</p>` : ''}</div>`;
      }).join('')}
      ${done ? `<div class="callout fade-in center"><b>${ok} / ${INSURE.length}</b> ${ok >= 4 ? '🏆' : '💪'}</div>` : ''}
      ${nav(done)}`;
  }

  LessonKit.start({
    id: 12,
    prevHref: null, // le lezioni 8-11 non ci sono ancora
    state: S,
    concepts: CONCEPTS,
    reviewFrom: [3, 6, 7],
    quizSize: 10,
    badge: { icon: '🛡️', name: L('Scudo anti-rischio', 'Risk shield') },
    next: L('Il tuo piano da Investitore Junior', 'Your Junior Investor plan'),
    steps: [
      { key: 'hook', label: L('Il gancio', 'The hook'), view: hook },
      { key: 'crypto', label: L('Cripto e volatilità', 'Crypto and volatility'), view: crypto },
      { key: 'keys', label: L('Chiavi e wallet', 'Keys and wallets'), view: keys },
      { key: 'scams', label: L('Truffa cripto o no?', 'Crypto scam or not?'), view: scams },
      { key: 'pool', label: L('Gioco: la piscina dei rischi', 'Game: the risk pool'), view: pool },
      { key: 'terms', label: L('Premio, franchigia, massimale', 'Premium, deductible, limit'), view: terms },
      { key: 'insure', label: L('Assicuro o no?', 'Insure it or not?'), view: insure },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      sim: () => { S.sims.push(simulateYear()); },
      seed: b => { S.seed = b.dataset.seed; },
      post: b => {
        S.posts[b.dataset.post] = b.dataset.v;
        if (Object.keys(S.posts).length === POSTS.length && POSTS.every((m, i) => S.posts[i] === (m.scam ? 'scam' : 'ok')) && window.confetti) setTimeout(() => confetti(80), 150);
      },
      ins: b => { S.insure[b.dataset.ins] = b.dataset.v; },
    },
    inputs: {
      broken: v => { S.broken = v; },
      repair: v => { S.repair = v; },
    },
  });
})();
