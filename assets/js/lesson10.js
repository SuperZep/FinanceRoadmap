/*
 * Lezione 10 · Rischio, asset e tassi d'interesse
 * Gancio (il termostato) → le famiglie di investimenti → il termostato FED/BCE
 * → l'altalena obbligazioni-tassi → gioco "Notizie dalle banche centrali" → ripasso (7-9) → quiz.
 */
(function () {
  const { tr, money, num } = I18N;
  const { btn, slider, nav, L } = LessonKit;

  const CONCEPTS = {
    'central-banks': L('banche centrali e tassi', 'central banks and rates'),
    expectations: L('aspettative e sorprese', 'expectations and surprises'),
    'bond-rates': L('obbligazioni e tassi', 'bonds and rates'),
    'asset-classes': L('le classi di investimento', 'asset classes'),
  };

  const ASSETS = [
    { k: 'cash', icon: '🏦', t: L('Liquidità', 'Cash'), risk: 1, color: '#3cc6a1',
      d: L('Conto corrente, conto deposito, titoli a brevissimo. Quasi nessun rischio di perdere euro, ma l\'inflazione ti mangia il potere d\'acquisto.', 'Current account, savings account, very short-term bills. Almost no risk of losing euros, but inflation eats your purchasing power.') },
    { k: 'bond', icon: '📜', t: L('Obbligazioni', 'Bonds'), risk: 2, color: '#4aa3ff',
      d: L('Presti soldi a uno Stato o a un\'azienda e ricevi interessi. Più è lunga la durata o meno affidabile chi chiede il prestito, più rischio (e più interesse).', 'You lend money to a government or company and get interest. The longer the term or the less reliable the borrower, the more risk (and interest).') },
    { k: 'stock', icon: '📈', t: L('Azioni', 'Shares'), risk: 4, color: '#6c4dff',
      d: L('Pezzetti di aziende. Nel lungo periodo hanno reso più di tutto il resto, ma possono perdere anche il 30-50% in una crisi.', 'Small pieces of companies. Over the long run they have beaten everything else, but they can drop 30-50% in a crisis.') },
    { k: 'gold', icon: '🥇', t: L('Oro e materie prime', 'Gold and commodities'), risk: 3, color: '#f5b81c',
      d: L('Non pagano interessi né dividendi. L\'oro spesso tiene quando c\'è paura o inflazione alta, ma può restare fermo per anni.', 'They pay no interest or dividends. Gold often holds up when there\'s fear or high inflation, but it can go nowhere for years.') },
    { k: 'house', icon: '🏠', t: L('Immobili', 'Real estate'), risk: 3, color: '#ff8a5b',
      d: L('Case e uffici: rendono affitti e possono rivalutarsi. Servono tanti soldi, sono difficili da vendere in fretta e risentono dei tassi sui mutui.', 'Homes and offices: they earn rent and can grow in value. They need lots of money, are hard to sell quickly and depend on mortgage rates.') },
  ];

  // Gioco finale: tre notizie, effetto (in %) su ciascun asset. Esempi didattici, non dati reali.
  const NEWS = [
    { icon: '📰', t: L('La BCE alza i tassi di 0,25%, esattamente come tutti si aspettavano.', 'The ECB raises rates by 0.25%, exactly as everyone expected.'),
      fx: { cash: 0.5, bond: -0.3, stock: 0.4, gold: 0 },
      why: L('Notizia già "nel prezzo": i mercati si erano già adattati. Quasi nessun movimento.', 'News already "priced in": markets had already adjusted. Hardly any movement.') },
    { icon: '⚡', t: L('SORPRESA! La FED alza i tassi di 0,75% mentre tutti si aspettavano 0,25%.', 'SURPRISE! The FED raises rates by 0.75% when everyone expected 0.25%.'),
      fx: { cash: 0.8, bond: -6, stock: -9, gold: -2 },
      why: L('È la sorpresa a muovere i mercati: obbligazioni e azioni scendono, la liquidità non soffre.', 'Surprises move markets: bonds and shares fall, cash doesn\'t suffer.') },
    { icon: '🌤️', t: L('L\'inflazione scende più del previsto: le banche centrali fanno capire che taglieranno i tassi.', 'Inflation falls more than expected: central banks hint they will cut rates.'),
      fx: { cash: 0.3, bond: 5, stock: 8, gold: 3 },
      why: L('Tassi attesi più bassi: le vecchie obbligazioni valgono di più e le azioni festeggiano.', 'Lower expected rates: old bonds are worth more and shares celebrate.') },
  ];
  const GAME_ASSETS = ['cash', 'bond', 'stock', 'gold'];

  const S = {
    hook: null, seen: {}, assetOpen: null,
    rate: 2, rates: {}, bank: 'bce',
    seesaw: null,
    mix: { cash: 250, bond: 250, stock: 250, gold: 250 }, round: -1,
  };

  function hook() {
    const opts = [
      { k: 'up', icon: '⬆️', t: L('Alza i tassi d\'interesse', 'Raise interest rates') },
      { k: 'down', icon: '⬇️', t: L('Abbassa i tassi d\'interesse', 'Lower interest rates') },
    ];
    return `
      <h2>${tr(L('Il termostato dell\'economia 🌡️', 'The economy\'s thermostat 🌡️'))}</h2>
      <p>${tr(L('L\'economia "scotta": tutti comprano, i negozi alzano i prezzi e l\'inflazione arriva al 6% (l\'obiettivo è circa 2%). Sei la banca centrale. Cosa fai per raffreddarla?', 'The economy is "overheating": everyone is buying, shops raise prices and inflation hits 6% (the target is about 2%). You are the central bank. What do you do to cool it down?'))}</p>
      <div class="choices">${opts.map(o => `<button class="choice ${S.hook === o.k ? 'selected' : ''}" data-hook="${o.k}"><span class="emoji">${o.icon}</span><strong>${tr(o.t)}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in">${S.hook === 'up' ? '🎯 ' + tr(L('Esatto!', 'Right!')) : '🤔 ' + tr(L('Al contrario!', 'The other way round!'))}
        ${tr(L('Con tassi più alti prestiti e mutui costano di più e risparmiare rende di più: la gente spende meno e i prezzi frenano. Se invece l\'economia è "fredda", la banca centrale abbassa i tassi per scaldarla.', 'With higher rates, loans and mortgages cost more and saving pays more: people spend less and prices slow down. When the economy is "cold", the central bank lowers rates to warm it up.'))}</div>` : ''}
      ${nav(!!S.hook)}`;
  }

  function assets() {
    const all = Object.keys(S.seen).length === ASSETS.length;
    const a = ASSETS.find(x => x.k === S.assetOpen);
    return `
      <h2>${tr(L('Le famiglie degli investimenti 🧩', 'The investment families 🧩'))}</h2>
      <p>${tr(L('Si chiamano <b>classi di investimento</b> (asset class). Tocca ogni famiglia per scoprirla: i pallini indicano quanto "ballano" i prezzi.', 'They\'re called <b>asset classes</b>. Tap each family to discover it: the dots show how much prices "wobble".'))}</p>
      <div class="asset-grid">${ASSETS.map(x => `<button class="asset-tile ${S.assetOpen === x.k ? 'on' : ''} ${S.seen[x.k] ? 'seen' : ''}" data-asset="${x.k}" style="--c:${x.color}">
        <span class="emoji">${x.icon}</span><b>${tr(x.t)}</b><span class="risk-dots">${'●'.repeat(x.risk)}${'○'.repeat(5 - x.risk)}</span></button>`).join('')}</div>
      ${a ? `<div class="callout fade-in" data-key="a-${a.k}"><b>${a.icon} ${tr(a.t)}</b> · ${tr(L('rischio', 'risk'))} ${a.risk}/5<br>${tr(a.d)}</div>` : ''}
      ${all ? `<p class="small muted center fade-in">${tr(L('Regola d\'oro: più rendimento atteso = più rischio. Nessuna famiglia vince sempre.', 'Golden rule: more expected return = more risk. No family wins every time.'))}</p>` : ''}
      ${nav(all)}`;
  }

  function payment(principal, annualPct, years) {
    const r = annualPct / 100 / 12, n = years * 12;
    return r === 0 ? principal / n : principal * r / (1 - Math.pow(1 + r, -n));
  }
  function bondPrice(coupon, yieldPct, years) {
    const y = yieldPct / 100;
    let p = 0;
    for (let t = 1; t <= years; t++) p += coupon / Math.pow(1 + y, t);
    return p + 100 / Math.pow(1 + y, years);
  }

  function thermostat() {
    const r = S.rate;
    const mortgage = payment(150000, r + 1.5, 25);
    const saving = 1000 * Math.max(0, r - 0.5) / 100;
    const bp = bondPrice(2, r, 10);
    const tried = Object.keys(S.rates).length >= 3;
    const temp = r <= 1 ? '🥵' : r >= 4 ? '🥶' : '🙂';
    return `
      <h2>${tr(L('Gira tu il termostato 🎛️', 'Turn the thermostat yourself 🎛️'))}</h2>
      <div class="tabs">${[['bce', L('🇪🇺 BCE', '🇪🇺 ECB')], ['fed', L('🇺🇸 FED', '🇺🇸 FED')]].map(([k, t]) => `<button class="${S.bank === k ? 'on' : ''}" data-bank="${k}">${tr(t)}</button>`).join('')}</div>
      <p class="small">${S.bank === 'bce'
        ? tr(L('La <b>BCE</b> (Banca Centrale Europea, Francoforte) decide i tassi per i Paesi che usano l\'euro. Il suo compito principale: tenere l\'inflazione vicina al 2%.', 'The <b>ECB</b> (European Central Bank, Frankfurt) sets rates for the countries using the euro. Its main job: keep inflation close to 2%.'))
        : tr(L('La <b>FED</b> (Federal Reserve, Washington) decide i tassi del dollaro. Deve tenere bassa l\'inflazione e alta l\'occupazione. Siccome il dollaro conta in tutto il mondo, le sue scelte muovono tutti i mercati.', 'The <b>FED</b> (Federal Reserve, Washington) sets dollar rates. It must keep inflation low and employment high. Since the dollar matters worldwide, its choices move every market.'))}</p>
      ${slider('rate', L('Tasso ufficiale', 'Policy rate'), r, 0, 6, 0.25, `${num(r, 2)}% ${temp}`)}
      <table class="sim text">
        <tr><td>🏠 ${tr(L('Rata di un mutuo da 150.000 € (25 anni)', 'Payment on a €150,000 mortgage (25 years)'))}</td><td><b>${money(mortgage)}</b>/${tr(L('mese', 'month'))}</td></tr>
        <tr><td>🐷 ${tr(L('Interessi in un anno su 1.000 € in un conto deposito', 'Yearly interest on €1,000 in a savings account'))}</td><td><b>${money(saving)}</b></td></tr>
        <tr><td>📜 ${tr(L('Prezzo di una vecchia obbligazione al 2% (10 anni, valore 100)', 'Price of an old 2% bond (10 years, face value 100)'))}</td><td><b>${num(bp, 1)}</b></td></tr>
      </table>
      ${tried ? `<div class="callout fade-in">${tr(L('Tassi su ⬆️: mutui più cari, risparmi premiati, vecchie obbligazioni che valgono meno. Tassi giù ⬇️: tutto al contrario. Per questo tutti aspettano le decisioni di BCE e FED!', 'Rates up ⬆️: dearer mortgages, rewarded savings, old bonds worth less. Rates down ⬇️: the opposite. That\'s why everyone waits for ECB and FED decisions!'))}</div>`
        : `<p class="small muted center">${tr(L('Prova almeno tre livelli diversi del tasso.', 'Try at least three different rate levels.'))}</p>`}
      <p class="small muted">${tr(L('Numeri di esempio: banche e mercati aggiungono i loro margini.', 'Example figures: banks and markets add their own margins.'))}</p>
      ${nav(tried)}`;
  }

  function seesaw() {
    const opts = [
      { k: 'down', t: L('Scende sotto 100', 'Falls below 100') },
      { k: 'same', t: L('Resta 100', 'Stays at 100') },
      { k: 'up', t: L('Sale sopra 100', 'Rises above 100') },
    ];
    const tilt = S.seesaw ? 14 : 0;
    return `
      <h2>${tr(L('L\'altalena: tassi e obbligazioni ⚖️', 'The seesaw: rates and bonds ⚖️'))}</h2>
      <p>${tr(L('Hai comprato a 100 € un\'obbligazione che paga il <b>2%</b> l\'anno. Il giorno dopo i tassi salgono e le nuove obbligazioni pagano il <b>4%</b>. Se vuoi vendere la tua, che prezzo ti offriranno?', 'You bought a bond for €100 that pays <b>2%</b> a year. The next day rates rise and new bonds pay <b>4%</b>. If you want to sell yours, what price will people offer?'))}</p>
      <div class="seesaw" aria-hidden="true">
        <div class="seesaw-beam" style="transform:rotate(${tilt}deg)"><span>📈 ${tr(L('tassi', 'rates'))}</span><span>📜 ${tr(L('prezzo', 'price'))}</span></div>
        <div class="seesaw-pivot"></div>
      </div>
      <div class="seg wide">${opts.map(o => `<button class="${S.seesaw === o.k ? 'on' : ''}" data-seesaw="${o.k}">${tr(o.t)}</button>`).join('')}</div>
      ${S.seesaw ? `<div class="callout fade-in">${S.seesaw === 'down' ? '🎯 ' + tr(L('Giusto!', 'Right!')) : '🤔 ' + tr(L('Non proprio.', 'Not quite.'))}
        ${tr(L('Nessuno paga 100 per il tuo 2% se con 100 compra un 4% nuovo: il prezzo della tua obbligazione deve <b>scendere</b>. Tassi e prezzi delle obbligazioni vanno come un\'altalena: uno su, l\'altro giù. Più è lunga la durata, più forte l\'effetto.', 'Nobody pays 100 for your 2% when 100 buys a new 4%: your bond\'s price must <b>fall</b>. Rates and bond prices move like a seesaw: one up, the other down. The longer the term, the stronger the effect.'))}</div>` : ''}
      ${nav(!!S.seesaw)}`;
  }

  const total = () => GAME_ASSETS.reduce((s, k) => s + S.mix[k], 0);
  function valueAfter(mix, rounds) {
    const v = Object.assign({}, mix);
    for (let i = 0; i < rounds; i++) GAME_ASSETS.forEach(k => { v[k] *= 1 + NEWS[i].fx[k] / 100; });
    return GAME_ASSETS.reduce((s, k) => s + v[k], 0);
  }
  function game() {
    const ok = total() === 1000;
    const started = S.round >= 0;
    const done = S.round >= NEWS.length - 1;
    const a = k => ASSETS.find(x => x.k === k);
    const shown = NEWS.slice(0, S.round + 1);
    const mine = valueAfter(S.mix, S.round + 1);
    const allStock = valueAfter({ cash: 0, bond: 0, stock: 1000, gold: 0 }, NEWS.length);
    const allCash = valueAfter({ cash: 1000, bond: 0, stock: 0, gold: 0 }, NEWS.length);
    return `
      <h2>${tr(L('Gioco: notizie dalle banche centrali 📡', 'Game: news from the central banks 📡'))}</h2>
      ${!started ? `<p>${tr(L('Dividi 1.000 € tra quattro famiglie. Poi arriveranno tre notizie: guarda come reagisce il tuo portafoglio.', 'Split €1,000 across four families. Then three news flashes will arrive: watch how your portfolio reacts.'))}</p>
        ${GAME_ASSETS.map(k => slider('g-' + k, L(`${a(k).icon} ${tr(a(k).t)}`, `${a(k).icon} ${tr(a(k).t)}`), S.mix[k], 0, 1000, 50, money(S.mix[k]))).join('')}
        <div class="stack">${GAME_ASSETS.filter(k => S.mix[k] > 0).map(k => `<div style="flex:${S.mix[k]};background:${a(k).color}">${a(k).icon}</div>`).join('')}</div>
        <div class="left-pill ${total() > 1000 ? 'over' : ok ? 'zero' : ''}">${ok ? '✅ ' + money(1000) : total() < 1000 ? tr(L(`Da investire: ${money(1000 - total())}`, `Left to invest: ${money(1000 - total())}`)) : tr(L(`Troppo: ${money(total() - 1000)} in più`, `Too much: ${money(total() - 1000)} over`))}</div>
        <div class="row">${btn(L('📡 Accendi le notizie', '📡 Turn on the news'), 'primary', `data-news ${ok ? '' : 'disabled'}`)}</div>`
      : `<div class="news-list">${shown.map((n, i) => `<div class="news fade-in" data-key="n${i}"><div class="news-t">${n.icon} ${tr(n.t)}</div>
          <div class="news-fx">${GAME_ASSETS.map(k => `<span class="${n.fx[k] > 0 ? 'up' : n.fx[k] < 0 ? 'down' : ''}">${a(k).icon} ${n.fx[k] > 0 ? '+' : ''}${num(n.fx[k], 1)}%</span>`).join('')}</div>
          <p class="small">${tr(n.why)}</p></div>`).join('')}</div>
        <div class="big-number">${money(mine)}</div>
        <p class="center small muted">${tr(L('il tuo portafoglio', 'your portfolio'))} (${mine >= 1000 ? '+' : ''}${money(mine - 1000)})</p>
        ${!done ? `<div class="row">${btn(L('📡 Notizia successiva', '📡 Next news'), 'primary', 'data-news')}</div>`
          : `<div class="callout fade-in">${tr(L(`Tutto in azioni: ${money(allStock)}. Tutto in liquidità: ${money(allCash)}. Tu: ${money(mine)}. Le notizie <b>attese</b> muovono poco, le <b>sorprese</b> tanto. Nessuno sa in anticipo quale sarà la prossima: per questo conviene diversificare.`, `All in shares: ${money(allStock)}. All in cash: ${money(allCash)}. You: ${money(mine)}. <b>Expected</b> news moves little, <b>surprises</b> move a lot. Nobody knows the next one in advance: that\'s why diversifying pays.`))}</div>
            <div class="row">${btn(L('🔁 Rigioca', '🔁 Play again'), '', 'data-replay')}</div>`}`}
      <p class="small muted">${tr(L('Notizie ed effetti inventati a scopo didattico.', 'News and effects invented for teaching.'))}</p>
      ${nav(done)}`;
  }

  LessonKit.start({
    id: 10,
    state: S,
    concepts: CONCEPTS,
    reviewFrom: [7, 8, 9],
    quizSize: 10,
    badge: { icon: '🌡️', name: L('Maestro del termostato', 'Thermostat master') },
    next: L('Scuole di pensiero per il portafoglio', 'Portfolio schools of thought'),
    nextHref: 'lesson-11.html',
    steps: [
      { key: 'hook', label: L('Il gancio', 'The hook'), view: hook },
      { key: 'assets', label: L('Le famiglie degli investimenti', 'The investment families'), view: assets },
      { key: 'thermo', label: L('BCE e FED', 'ECB and FED'), view: thermostat },
      { key: 'seesaw', label: L('L\'altalena', 'The seesaw'), view: seesaw },
      { key: 'game', label: L('Gioco: le notizie', 'Game: the news'), view: game },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      asset: b => { S.assetOpen = b.dataset.asset; S.seen[b.dataset.asset] = true; },
      bank: b => { S.bank = b.dataset.bank; },
      seesaw: b => { S.seesaw = b.dataset.seesaw; },
      news: () => { if (total() === 1000) S.round = Math.min(NEWS.length - 1, S.round + 1); },
      replay: () => { S.round = -1; },
    },
    inputs: Object.assign(
      { rate: v => { S.rate = v; S.rates[v] = true; } },
      Object.fromEntries(GAME_ASSETS.map(k => ['g-' + k, v => { S.mix[k] = v; }]))
    ),
  });
})();
