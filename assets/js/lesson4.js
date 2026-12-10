/*
 * Lezione 4 · Conto, carte e pagamenti digitali
 * Gancio → conto corrente e IBAN → debito/credito/prepagata → gioco "Quale carta?"
 * → bonus "Truffa o no?" → ripasso (lezioni 2-3) → quiz finale.
 */
(function () {
  const { tr, money } = I18N;
  const { btn, nav, L } = LessonKit;

  const CONCEPTS = {
    cards: L('carte di debito, credito e prepagate', 'debit, credit and prepaid cards'),
    'bank-account': L('conto corrente e IBAN', 'current account and IBAN'),
    phishing: L('truffe online e phishing', 'online scams and phishing'),
    fees: L('commissioni', 'fees'),
  };

  const IBAN = [
    { k: 'cc', txt: 'IT', c: '#ff5fa2', t: L('Paese', 'Country'), d: L('IT = Italia. Ogni Paese ha la sua sigla.', 'IT = Italy. Each country has its own code.') },
    { k: 'ck', txt: '60', c: '#ff8a3d', t: L('Cifre di controllo', 'Check digits'), d: L('Servono a scoprire errori di battitura.', 'They catch typos.') },
    { k: 'cin', txt: 'X', c: '#f5b301', t: 'CIN', d: L('Un altro carattere di controllo.', 'Another check character.') },
    { k: 'abi', txt: '05428', c: '#17b26a', t: 'ABI', d: L('Il codice della banca.', 'The bank code.') },
    { k: 'cab', txt: '11101', c: '#2f9bff', t: 'CAB', d: L('Il codice della filiale.', 'The branch code.') },
    { k: 'acc', txt: '000000123456', c: '#6c4dff', t: L('Numero di conto', 'Account number'), d: L('Il tuo conto, unico nella banca.', 'Your account, unique within the bank.') },
  ];

  const CARDS = {
    debit: { icon: '💳', name: L('Debito (bancomat)', 'Debit'), color: '#17b26a',
      pts: [L('I soldi escono <b>subito</b> dal tuo conto.', 'Money leaves your account <b>immediately</b>.'),
            L('Non puoi spendere più di quello che hai (salvo fido).', 'You can\'t spend more than you have (unless you have an overdraft).'),
            L('Per pagare nei negozi e prelevare contanti.', 'For paying in shops and withdrawing cash.')] },
    credit: { icon: '💎', name: L('Credito', 'Credit'), color: '#6c4dff',
      pts: [L('La banca paga per te, tu restituisci <b>dopo</b> (di solito il mese seguente).', 'The bank pays for you, you pay back <b>later</b> (usually next month).'),
            L('È un piccolo prestito: se rateizzi o ritardi, paghi interessi alti.', 'It\'s a small loan: if you spread payments or pay late, you pay high interest.'),
            L('Di solito si ottiene da maggiorenni, con un reddito.', 'Usually only for adults with an income.')] },
    prepaid: { icon: '🎫', name: L('Prepagata', 'Prepaid'), color: '#ff8a3d',
      pts: [L('Prima la <b>ricarichi</b>, poi spendi solo quello che hai caricato.', 'First you <b>top it up</b>, then you spend only what you loaded.'),
            L('Spesso ha un IBAN e la possono avere anche i minorenni.', 'Often has an IBAN and can be used by under-18s.'),
            L('Ottima per gli acquisti online: se la rubano, rischi solo il credito caricato.', 'Great for online shopping: if stolen, you only risk the loaded money.')] },
  };

  const SCEN = [
    { icon: '🛒', t: L('Compri per la prima volta su un sito che non conosci bene.', 'You buy for the first time from a website you don\'t know well.'), a: 'prepaid',
      why: L('Con la prepagata, se qualcosa va storto, rischi solo i soldi caricati.', 'With prepaid, if something goes wrong, you only risk the loaded money.') },
    { icon: '🏧', t: L('Devi prelevare 20 € in contanti per la gita.', 'You need to withdraw €20 in cash for a school trip.'), a: 'debit',
      why: L('Il bancomat (debito) preleva dal tuo conto, di solito senza costi alla tua banca.', 'A debit card takes cash from your account, usually free at your own bank.') },
    { icon: '🚗', t: L('Hai 25 anni e noleggi un\'auto: chiedono una garanzia.', 'You\'re 25 and renting a car: they ask for a deposit.'), a: 'credit',
      why: L('Molti noleggi e hotel chiedono una carta di credito per "bloccare" una cauzione.', 'Many car rentals and hotels want a credit card to "hold" a deposit.') },
    { icon: '🎒', t: L('I tuoi genitori vogliono darti la paghetta su una carta, senza rischio di andare in rosso.', 'Your parents want to give you pocket money on a card, with no risk of going overdrawn.'), a: 'prepaid',
      why: L('La prepagata si ferma a zero: perfetta per imparare a gestire un budget (lezione 2).', 'Prepaid stops at zero: perfect for learning to manage a budget (lesson 2).') },
    { icon: '☕', t: L('Paghi la colazione al bar con lo smartphone.', 'You pay for breakfast at a café with your phone.'), a: 'debit',
      why: L('Il telefono usa una carta collegata: con la debito i soldi escono subito dal conto, così sai sempre quanto hai.', 'The phone uses a linked card: with debit, money leaves your account straight away, so you always know what you have.') },
  ];

  const SMS = [
    { from: 'BancaXYZ', t: L('Il tuo conto è stato BLOCCATO. Verifica subito i tuoi dati qui: bancaxyz-sicurezza.info/login', 'Your account has been BLOCKED. Verify your details now here: bankxyz-security.info/login'), scam: true,
      why: L('Fretta + link strano che non è il sito ufficiale = phishing.', 'Urgency + odd link that isn\'t the official site = phishing.') },
    { from: 'BancaXYZ', t: L('Pagamento di 4,50 € presso BAR SPORT con la carta ****1234.', 'Payment of €4.50 at BAR SPORT with card ****1234.'), scam: false,
      why: L('Una notifica senza link e senza richieste: se il pagamento è tuo, è tutto ok.', 'A notification with no link and no requests: if you made that payment, all is fine.') },
    { from: '+39 333 ...', t: L('Ciao sono io, ho cambiato numero! Mi servono 50 € urgenti, ti spiego dopo 🙏', 'Hi it\'s me, new number! I need €50 urgently, will explain later 🙏'), scam: true,
      why: L('Numero nuovo + urgenza + soldi: chiama il numero vecchio per verificare.', 'New number + urgency + money: call the old number to check.') },
    { from: 'Corriere', t: L('Il tuo pacco è in giacenza. Paga 1,99 € per la consegna: bit.ly/pacco-xx', 'Your parcel is on hold. Pay €1.99 for delivery: bit.ly/parcel-xx'), scam: true,
      why: L('Piccola cifra e link accorciato: vogliono i dati della tua carta.', 'Small amount and shortened link: they want your card details.') },
    { from: 'BancaXYZ', t: L('Il codice per accedere all\'app è 482913. Non condividerlo con nessuno, nemmeno con noi.', 'Your app login code is 482913. Don\'t share it with anyone, not even us.'), scam: false,
      why: L('È il codice che hai chiesto tu entrando nell\'app. Messaggio vero, ma non dirlo mai a nessuno.', 'It\'s the code you requested when logging into the app. Real message, but never tell anyone.') },
  ];

  const S = { hook: null, iban: [], card: 'debit', scen: {}, sms: {} };

  function hook() {
    const opts = [
      { k: 'phone', t: L('Dal telefono', 'From the phone') },
      { k: 'shop', t: L('Dal negozio', 'From the shop') },
      { k: 'acc', t: L('Dal mio conto o dalla carta collegata', 'From my account or linked card') },
    ];
    return `
      <h2>${tr(L('Tap! 📱 Gelato pagato.', 'Tap! 📱 Ice cream paid.'))}</h2>
      <p>${tr(L('Avvicini il telefono al POS, bip, e il gelato è tuo. Ma da dove escono <b>davvero</b> i soldi?', 'You hold your phone to the card reader, beep, and the ice cream is yours. But where does the money <b>really</b> come from?'))}</p>
      <div class="choices">${opts.map(o => `<button class="choice ${S.hook === o.k ? 'selected' : ''}" data-hook="${o.k}"><strong>${tr(o.t)}</strong></button>`).join('')}</div>
      ${S.hook ? `<div class="callout fade-in"><p><strong>${S.hook === 'acc' ? tr(L('Esatto! 🎯', 'Exactly! 🎯')) : tr(L('Non proprio!', 'Not quite!'))}</strong>
        ${tr(L('Il telefono è solo un "telecomando": dietro c\'è sempre una carta, e dietro la carta un conto con soldi veri. I tuoi.', 'The phone is just a "remote control": behind it there\'s always a card, and behind the card an account with real money. Yours.'))}</p>
        <p style="margin:0">${tr(L('Oggi scopri come funzionano conto e carte, e come difenderti dalle truffe.', 'Today you\'ll learn how accounts and cards work, and how to protect yourself from scams.'))}</p></div>` : ''}
      ${nav(!!S.hook)}`;
  }

  function account() {
    const all = S.iban.length === IBAN.length;
    return `
      <h2>${tr(L('Il conto corrente e l\'IBAN 🏦', 'The current account and IBAN 🏦'))}</h2>
      <p>${tr(L('Il <b>conto corrente</b> è la "casa" dei tuoi soldi in banca: ci arriva lo stipendio, partono bollette e pagamenti con carta. Ogni conto ha un <b>IBAN</b>, che è come il suo indirizzo.', 'A <b>current account</b> is your money\'s "home" at the bank: your salary arrives there, bills and card payments go out. Every account has an <b>IBAN</b>, which is like its address.'))}</p>
      <h3>${tr(L('Tocca ogni pezzo di questo IBAN (finto):', 'Tap each part of this (fake) IBAN:'))}</h3>
      <div class="iban">${IBAN.map((p, i) => `<button class="iban-part ${S.iban.includes(i) ? 'open' : ''}" style="--c:${p.c}" data-iban="${i}">${p.txt}</button>`).join('')}</div>
      <div class="iban-info">${S.iban.map(i => `<div class="fade-in"><i style="background:${IBAN[i].c}"></i><b>${tr(IBAN[i].t)}</b>: ${tr(IBAN[i].d)}</div>`).join('')}</div>
      ${all ? `<div class="note">🔐 ${tr(L('L\'IBAN puoi darlo a chi deve mandarti soldi (per esempio il datore di lavoro). <b>PIN, password e codici</b> invece non si danno a <b>nessuno</b>, mai.', 'You can give your IBAN to someone who needs to pay you (like an employer). <b>PINs, passwords and codes</b>, though, go to <b>no one</b>, ever.'))}</div>
        <p class="small muted">${tr(L('Occhio ai costi: canone mensile, commissioni sui bonifici o sui prelievi. 3 € al mese sono 36 € l\'anno!', 'Watch the costs: monthly fees, transfer or withdrawal charges. €3 a month is €36 a year!'))}</p>` : ''}
      ${nav(all)}`;
  }

  function cards() {
    const c = CARDS[S.card];
    return `
      <h2>${tr(L('Tre carte, tre regole 💳', 'Three cards, three rules 💳'))}</h2>
      <div class="tabs">${Object.entries(CARDS).map(([k, v]) => `<button class="${S.card === k ? 'on' : ''}" data-card="${k}">${v.icon} ${tr(v.name)}</button>`).join('')}</div>
      <div class="bank-card" style="--c:${c.color}" data-key="${S.card}">
        <div class="bc-chip"></div><div class="bc-name">${tr(c.name)}</div><div class="bc-num">•••• •••• •••• 1234</div>
      </div>
      <ul class="pts">${c.pts.map(p => `<li>${tr(p)}</li>`).join('')}</ul>
      ${nav(true)}`;
  }

  function quale() {
    const done = Object.keys(S.scen).length === SCEN.length;
    const ok = SCEN.filter((s, i) => S.scen[i] === s.a).length;
    return `
      <h2>${tr(L('Gioco: quale carta? 🤔', 'Game: which card? 🤔'))}</h2>
      <p>${tr(L('Per ogni situazione scegli lo strumento migliore.', 'For each situation pick the best tool.'))}</p>
      ${SCEN.map((s, i) => {
        const pick = S.scen[i];
        return `<div class="scen ${pick ? (pick === s.a ? 'right' : 'wrong') : ''}">
          <p><span class="emoji">${s.icon}</span> ${tr(s.t)}</p>
          <div class="seg wide">${Object.entries(CARDS).map(([k, v]) => `<button class="${pick === k ? 'on' : ''}" data-scen="${i}" data-v="${k}" ${pick ? 'disabled' : ''}>${v.icon} ${tr(v.name).split(' ')[0]}</button>`).join('')}</div>
          ${pick ? `<p class="small fade-in">${pick === s.a ? '✅' : `❌ ${tr(L('Meglio:', 'Better:'))} <b>${tr(CARDS[s.a].name)}</b>.`} ${tr(s.why)}</p>` : ''}
        </div>`;
      }).join('')}
      ${done ? `<div class="callout fade-in center"><b>${ok} / ${SCEN.length}</b> ${ok >= 4 ? '🏆' : '💪'}</div>` : ''}
      ${nav(done)}`;
  }

  function scam() {
    const done = Object.keys(S.sms).length === SMS.length;
    const ok = SMS.filter((m, i) => S.sms[i] === (m.scam ? 'scam' : 'ok')).length;
    return `
      <h2>${tr(L('Bonus: truffa o no? 🎣', 'Bonus: scam or not? 🎣'))}</h2>
      <p>${tr(L('Questi messaggi (finti, scritti per il corso) arrivano sul tuo telefono. Quali sono truffe?', 'These messages (fake, written for the course) land on your phone. Which ones are scams?'))}</p>
      <div class="phone">${SMS.map((m, i) => {
        const pick = S.sms[i];
        const right = pick && pick === (m.scam ? 'scam' : 'ok');
        return `<div class="sms ${pick ? (right ? 'right' : 'wrong') : ''}">
          <div class="sms-from">${m.from}</div><div class="sms-bubble">${tr(m.t)}</div>
          ${pick ? `<p class="small fade-in">${right ? '✅' : '❌'} ${m.scam ? '🚨 ' + tr(L('Truffa!', 'Scam!')) : '👍 ' + tr(L('Sicuro', 'Safe'))} ${tr(m.why)}</p>`
            : `<div class="row"><button class="btn" data-sms="${i}" data-v="ok">👍 ${tr(L('Sicuro', 'Safe'))}</button><button class="btn" data-sms="${i}" data-v="scam">🚨 ${tr(L('Truffa', 'Scam'))}</button></div>`}
        </div>`;
      }).join('')}</div>
      ${done ? `<div class="callout fade-in"><b>${ok} / ${SMS.length}.</b> ${tr(L('Regola d\'oro: la banca non ti chiede mai dati o codici. Se hai dubbi, chiudi e contatta la banca dall\'app o dal numero ufficiale.', 'Golden rule: your bank never asks for details or codes. If in doubt, close it and contact the bank via the app or official number.'))}</div>` : ''}
      ${nav(done)}`;
  }

  LessonKit.start({
    id: 4,
    state: S,
    concepts: CONCEPTS,
    reviewFrom: [2, 3],
    quizSize: 10,
    badge: { icon: '🛡️', name: L('Guardiano delle carte', 'Card guardian') },
    next: L('Lavoro, stipendio e tasse', 'Work, salary and taxes'),
    nextHref: 'lesson-5.html',
    steps: [
      { key: 'hook', label: L('Il gancio', 'The hook'), view: hook },
      { key: 'account', label: L('Conto e IBAN', 'Account and IBAN'), view: account },
      { key: 'cards', label: L('Le carte', 'Cards'), view: cards },
      { key: 'quale', label: L('Gioco: quale carta?', 'Game: which card?'), view: quale },
      { key: 'scam', label: L('Truffa o no?', 'Scam or not?'), view: scam },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      iban: b => { const i = Number(b.dataset.iban); if (!S.iban.includes(i)) S.iban.push(i); },
      card: b => { S.card = b.dataset.card; },
      scen: b => { S.scen[b.dataset.scen] = b.dataset.v; },
      sms: b => {
        S.sms[b.dataset.sms] = b.dataset.v;
        if (Object.keys(S.sms).length === SMS.length && SMS.every((m, i) => S.sms[i] === (m.scam ? 'scam' : 'ok')) && window.confetti) setTimeout(() => confetti(80), 150);
      },
    },
  });
})();
