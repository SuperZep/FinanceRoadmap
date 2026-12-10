/*
 * Lezione 1 · Il denaro e le tue scelte
 * Gancio → bisogni e desideri → gioco "Bisogno o desiderio?" (carte da trascinare)
 * → costo-opportunità → trucchi del marketing → quiz finale.
 */
(function () {
  const { tr, money } = I18N;
  const { btn, nav, L } = LessonKit;

  const CONCEPTS = {
    'needs-wants': L('bisogni e desideri', 'needs and wants'),
    'opportunity-cost': L('costo-opportunità', 'opportunity cost'),
    'impulse-buying': L('acquisti d\'impulso', 'impulse buying'),
    'marketing-tricks': L('trucchi del marketing', 'marketing tricks'),
  };

  const CARDS = [
    { icon: '🥪', name: L('Pranzo', 'Lunch'), a: 'need', why: L('Mangiare è un bisogno.', 'Eating is a need.') },
    { icon: '📺', name: L('Abbonamento allo streaming', 'Streaming subscription'), a: 'want', why: L('Bello, ma si vive anche senza.', 'Nice, but you can live without it.') },
    { icon: '🚌', name: L('Abbonamento del bus per la scuola', 'Bus pass for school'), a: 'need', why: L('Ti serve per andare a scuola.', 'You need it to get to school.') },
    { icon: '📱', name: L('Cover glitterata per il telefono', 'Glitter phone case'), a: 'want', why: L('Una cover semplice protegge uguale.', 'A plain case protects just as well.') },
    { icon: '⚽', name: L('Scarpe da calcio', 'Football boots'), a: 'depends', why: L('Se giochi in squadra sono un bisogno; il modello top del campione è un desiderio.', 'If you play on a team they are a need; the star player\'s top model is a want.') },
    { icon: '🎮', name: L('Skin per un videogioco', 'Video game skin'), a: 'want', why: L('Pura estetica: un desiderio.', 'Pure looks: a want.') },
    { icon: '🧥', name: L('Giacca per l\'inverno', 'Winter jacket'), a: 'need', why: L('Proteggersi dal freddo è un bisogno (la giacca firmata è un desiderio).', 'Keeping warm is a need (the designer one is a want).') },
    { icon: '👓', name: L('Occhiali da vista', 'Prescription glasses'), a: 'need', why: L('Vedere bene è un bisogno.', 'Seeing well is a need.') },
    { icon: '🎤', name: L('Biglietto per un concerto', 'Concert ticket'), a: 'want', why: L('Un desiderio, anche bellissimo!', 'A want, even a great one!') },
    { icon: '📶', name: L('Giga per il telefono', 'Mobile data'), a: 'depends', why: L('Un po\' di connessione serve (scuola, famiglia); 200 GB per i video sono un desiderio.', 'Some data is needed (school, family); 200 GB for videos is a want.') },
  ];

  const HOOK = [
    { k: 'game', icon: '🎮', t: L('Compro subito il videogioco nuovo (50 €)', 'Buy the new video game right away (€50)'), lose: L('l\'uscita con gli amici e i risparmi', 'going out with friends and savings') },
    { k: 'out', icon: '🍕', t: L('Pizza e cinema con gli amici (25 €), il resto lo metto da parte', 'Pizza and cinema with friends (€25), and save the rest'), lose: L('il videogioco, per ora', 'the video game, for now') },
    { k: 'save', icon: '🐷', t: L('Metto tutto da parte per le scarpe nuove', 'Save it all for new trainers'), lose: L('il divertimento di questo weekend', 'fun this weekend') },
    { k: 'shop', icon: '🛍️', t: L('Guardo cosa c\'è in offerta online e vedo', 'Look at online deals and see'), lose: L('il controllo: spesso le offerte decidono per te', 'control: deals often decide for you') },
  ];

  const OPP = [
    { k: 'cinema', icon: '🎬', t: L('Cinema con gli amici', 'Cinema with friends'), cost: 10, h: 2 },
    { k: 'gym', icon: '🏀', t: L('Partita al campetto', 'Game at the court'), cost: 0, h: 2 },
    { k: 'mall', icon: '🛍️', t: L('Giro al centro commerciale', 'Trip to the mall'), cost: 30, h: 3 },
    { k: 'study', icon: '📚', t: L('Ripassare per la verifica di lunedì', 'Study for Monday\'s test'), cost: 0, h: 3 },
  ];

  const TRICKS = [
    { ad: L('⏰ SOLO OGGI! −60% su tutto!', '⏰ TODAY ONLY! −60% on everything!'), trick: L('Fretta finta', 'Fake urgency'),
      tip: L('Se è davvero un affare, lo sarà anche domani. Aspetta 24 ore.', 'If it\'s really a bargain, it will still be one tomorrow. Wait 24 hours.') },
    { ad: L('🔥 Ultimi 2 pezzi disponibili!', '🔥 Only 2 left in stock!'), trick: L('Scarsità', 'Scarcity'),
      tip: L('Ci fa sembrare la cosa più preziosa. Chiediti: la volevo anche prima di leggerlo?', 'It makes things look more precious. Ask yourself: did I want it before reading that?') },
    { ad: L('✨ "Lo uso tutti i giorni, link in bio!" #adv', '✨ "I use it every day, link in bio!" #ad'), trick: L('Influencer pagato', 'Paid influencer'),
      tip: L('#adv vuol dire pubblicità. Cerca recensioni di persone normali.', '#ad means advertising. Look for reviews from regular people.') },
    { ad: L('💳 Compra ora, paghi tra 30 giorni!', '💳 Buy now, pay in 30 days!'), trick: L('Dolore rimandato', 'Delayed pain'),
      tip: L('Pagare dopo non vuol dire pagare meno. Ne parliamo nella lezione 6.', 'Paying later doesn\'t mean paying less. More in lesson 6.') },
    { ad: L('🔔 "Il tuo carrello ti sta aspettando..."', '🔔 "Your cart is waiting for you..."'), trick: L('Notifica che ti richiama', 'Pull-back notification'),
      tip: L('Disattiva le notifiche dei negozi: meno tentazioni.', 'Turn off shop notifications: fewer temptations.') },
  ];

  const S = {
    hook: null,
    nw: null,          // carta "il telefono" nella spiegazione
    swipe: { i: 0, res: [], last: null },
    opp: null,
    flipped: [],
  };

  /* ---------- viste ---------- */
  function hook() {
    const pick = HOOK.find(h => h.k === S.hook);
    return `
      <h2>${tr(L('Hai 50 € di paghetta. Cosa fai? 💸', 'You have €50 of pocket money. What do you do? 💸'))}</h2>
      <div class="choices">${HOOK.map(h => `<button class="choice ${S.hook === h.k ? 'selected' : ''}" data-hook="${h.k}">
        <span class="emoji">${h.icon}</span><strong>${tr(h.t)}</strong></button>`).join('')}</div>
      ${pick ? `<div class="callout fade-in">
        <p><strong>${tr(L('Nessuna risposta è sbagliata!', 'No answer is wrong!'))}</strong>
        ${tr(L(`Ma nota una cosa: scegliendo questa, rinunci a ${tr(pick.lose)}.`, `But notice this: by choosing this, you give up ${tr(pick.lose)}.`))}</p>
        <p style="margin:0">${tr(L('Ogni volta che usi i soldi scegli, e ogni scelta ha un prezzo nascosto. Oggi impari a scegliere apposta, non per caso.', 'Every time you use money you choose, and every choice has a hidden price. Today you learn to choose on purpose, not by accident.'))}</p>
      </div>` : ''}
      ${nav(!!pick)}`;
  }

  function needsWants() {
    return `
      <h2>${tr(L('Bisogni e desideri 🧠', 'Needs and wants 🧠'))}</h2>
      <div class="split">
        <div class="split-col need"><div class="split-title">✅ ${tr(L('Bisogno', 'Need'))}</div>
          <p>${tr(L('Qualcosa che ti serve per vivere, stare bene, andare a scuola.', 'Something you need to live, be well, go to school.'))}</p>
          <div class="chips"><span>🥪</span><span>🏠</span><span>🚌</span><span>💊</span><span>🧥</span></div></div>
        <div class="split-col want"><div class="split-title">✨ ${tr(L('Desiderio', 'Want'))}</div>
          <p>${tr(L('Qualcosa che ti piacerebbe avere, ma senza cui puoi vivere.', 'Something you\'d like to have, but can live without.'))}</p>
          <div class="chips"><span>🎮</span><span>👟</span><span>🎧</span><span>🍩</span><span>📺</span></div></div>
      </div>
      <p>${tr(L('I desideri non sono "cattivi": rendono la vita più bella! Il punto è <strong>riconoscerli</strong>, così decidi tu e non la pubblicità.', 'Wants aren\'t "bad": they make life more fun! The point is to <strong>recognise them</strong>, so you decide and not the ads.'))}</p>
      <h3>${tr(L('E il telefono? 📱', 'What about a phone? 📱'))}</h3>
      <div class="row">
        ${btn(L('Bisogno', 'Need'), S.nw === 'need' ? 'primary' : '', 'data-nw="need"')}
        ${btn(L('Desiderio', 'Want'), S.nw === 'want' ? 'primary' : '', 'data-nw="want"')}
      </div>
      ${S.nw ? `<div class="callout fade-in"><strong>${tr(L('Tutte e due! 🤯', 'Both! 🤯'))}</strong>
        ${tr(L('Un telefono semplice per chiamare e studiare può essere un bisogno. L\'ultimo modello da 1.200 € è un desiderio. Spesso il bisogno è la versione base, il desiderio è la versione extra.', 'A simple phone to call and study can be a need. The latest €1,200 model is a want. Often the need is the basic version and the want is the extra version.'))}</div>` : ''}
      ${nav(!!S.nw)}`;
  }

  function swipe() {
    const W = S.swipe;
    const done = W.i >= CARDS.length;
    if (done) {
      const ok = W.res.filter(Boolean).length;
      return `
        <h2>${tr(L('Bisogno o desiderio? 🃏', 'Need or want? 🃏'))}</h2>
        <div class="center fade-in"><div class="big-number">${ok} / ${CARDS.length}</div>
          <p>${ok >= 8 ? tr(L('Fortissimo! Hai l\'occhio da esperto. 🦅', 'Awesome! You have an expert eye. 🦅')) : tr(L('Buon inizio! Guarda le carte "dipende":', 'Good start! Look at the "it depends" cards:'))}</p></div>
        <div class="callout"><strong>${tr(L('Le carte "dipende" 🤔', 'The "it depends" cards 🤔'))}</strong>
          <ul>${CARDS.filter(c => c.a === 'depends').map(c => `<li>${c.icon} <b>${tr(c.name)}</b>: ${tr(c.why)}</li>`).join('')}</ul>
          <p class="small" style="margin:0">${tr(L('La stessa cosa può essere un bisogno per una persona e un desiderio per un\'altra. Conta la tua situazione.', 'The same thing can be a need for one person and a want for another. Your situation matters.'))}</p></div>
        ${btn(L('Gioca di nuovo', 'Play again'), '', 'data-replay')}
        ${nav(true)}`;
    }
    const c = CARDS[W.i];
    const last = W.last;
    return `
      <h2>${tr(L('Bisogno o desiderio? 🃏', 'Need or want? 🃏'))}</h2>
      <p>${tr(L('Trascina la carta: <b>a sinistra</b> se è un bisogno, <b>a destra</b> se è un desiderio. Oppure usa i bottoni.', 'Drag the card: <b>left</b> for a need, <b>right</b> for a want. Or use the buttons.'))}</p>
      <div class="swipe-area">
        <div class="swipe-hint left">✅ ${tr(L('Bisogno', 'Need'))}</div>
        <div class="swipe-hint right">✨ ${tr(L('Desiderio', 'Want'))}</div>
        ${W.i + 1 < CARDS.length ? `<div class="swipe-card under"><div class="sc-icon">${CARDS[W.i + 1].icon}</div></div>` : ''}
        <div class="swipe-card top" data-key="card${W.i}"><div class="sc-icon">${c.icon}</div><div class="sc-name">${tr(c.name)}</div>
          <div class="small muted">${W.i + 1} / ${CARDS.length}</div></div>
      </div>
      <div class="row">
        ${btn(L('← Bisogno', '← Need'), 'need-btn', 'data-sw="need"')}
        ${btn(L('Desiderio →', 'Want →'), 'want-btn', 'data-sw="want"')}
      </div>
      ${last ? `<div class="toast ${last.ok ? 'ok' : 'ko'}" data-key="${W.i}">${last.ok ? '👍' : '🤔'} <b>${last.icon} ${tr(last.name)}</b>: ${tr(last.why)}</div>` : ''}
      ${nav(false)}`;
  }
  function answerCard(choice) {
    const W = S.swipe, c = CARDS[W.i];
    if (!c) return;
    const ok = c.a === 'depends' || c.a === choice;
    W.res.push(ok);
    W.last = Object.assign({ ok }, c);
    W.i += 1;
    if (W.i >= CARDS.length && W.res.filter(Boolean).length >= 8 && window.confetti) setTimeout(() => confetti(80), 200);
  }

  function opportunity() {
    const pick = OPP.find(o => o.k === S.opp);
    return `
      <h2>${tr(L('Il costo-opportunità 🔀', 'Opportunity cost 🔀'))}</h2>
      <p>${tr(L('È sabato. Hai <b>30 €</b> e <b>3 ore libere</b>. Puoi fare una sola cosa. Quale scegli?', 'It\'s Saturday. You have <b>€30</b> and <b>3 free hours</b>. You can only do one thing. Which do you pick?'))}</p>
      <div class="choices">${OPP.map(o => `<button class="choice ${S.opp === o.k ? 'selected' : ''}" data-opp="${o.k}"><span class="emoji">${o.icon}</span>
        <span><strong>${tr(o.t)}</strong><br><span class="small muted">${o.cost ? money(o.cost) : tr(L('gratis', 'free'))} · ${o.h} ${tr(L('ore', 'hours'))}</span></span></button>`).join('')}</div>
      ${pick ? `<div class="callout fade-in">
        <p><strong>${tr(L('Hai scelto', 'You chose'))}: ${pick.icon} ${tr(pick.t)}.</strong></p>
        <p>${tr(L('Il tuo costo-opportunità è la cosa migliore a cui hai rinunciato. Per te potrebbe essere:', 'Your opportunity cost is the best thing you gave up. For you it could be:'))}
          ${OPP.filter(o => o !== pick).map(o => `${o.icon} ${tr(o.t)}`).join(', ')}.</p>
        <p style="margin:0">${tr(L(`E non solo soldi: hai usato anche ${pick.h} ore. ${pick.cost ? `Ti restano ${money(30 - pick.cost)}.` : 'E ti restano tutti i 30 €!'}`, `And not just money: you also used ${pick.h} hours. ${pick.cost ? `You have ${money(30 - pick.cost)} left.` : 'And you still have all €30!'}`))}</p>
      </div>
      <div class="note">💡 ${tr(L('Prima di comprare, chiediti: "Cosa NON potrò fare con questi soldi?"', 'Before you buy, ask yourself: "What will I NOT be able to do with this money?"'))}</div>` : ''}
      ${nav(!!pick)}`;
  }

  function tricks() {
    const n = S.flipped.length;
    return `
      <h2>${tr(L('Smaschera i trucchi 🕵️', 'Expose the tricks 🕵️'))}</h2>
      <p>${tr(L('Pubblicità e social sono progettati per farti spendere. Tocca ogni messaggio per scoprire il trucco.', 'Ads and social media are designed to make you spend. Tap each message to reveal the trick.'))}</p>
      <div class="flip-grid">${TRICKS.map((t, i) => {
        const open = S.flipped.includes(i);
        return `<button class="flip ${open ? 'open' : ''}" data-flip="${i}">
          ${open ? `<span class="flip-trick">🎯 ${tr(t.trick)}</span><span class="small">${tr(t.tip)}</span>` : `<span class="flip-ad">${tr(t.ad)}</span><span class="small muted">${tr(L('Tocca per smascherare', 'Tap to expose'))}</span>`}
        </button>`;
      }).join('')}</div>
      <p class="small muted center">${n} / ${TRICKS.length} ${tr(L('trucchi scoperti', 'tricks found'))}</p>
      ${nav(n >= 3, n >= TRICKS.length ? L('Al quiz finale →', 'To the final quiz →') : null)}`;
  }

  /* ---------- trascinamento delle carte ---------- */
  function initSwipe(el) {
    let card = null, x0 = 0, dx = 0;
    el.addEventListener('pointerdown', e => {
      const c = e.target.closest('.swipe-card:not(.under)');
      if (!c) return;
      card = c; x0 = e.clientX; dx = 0;
      c.setPointerCapture(e.pointerId);
      c.style.transition = 'none';
    });
    el.addEventListener('pointermove', e => {
      if (!card) return;
      dx = e.clientX - x0;
      card.style.transform = `translateX(${dx}px) rotate(${dx / 15}deg)`;
      el.querySelector('.swipe-hint.left').style.opacity = dx < -30 ? 1 : .35;
      el.querySelector('.swipe-hint.right').style.opacity = dx > 30 ? 1 : .35;
    });
    const end = () => {
      if (!card) return;
      const c = card; card = null;
      if (Math.abs(dx) > 80) {
        c.style.transition = 'transform .25s ease';
        c.style.transform = `translateX(${dx > 0 ? 500 : -500}px) rotate(${dx > 0 ? 25 : -25}deg)`;
        setTimeout(() => { answerCard(dx > 0 ? 'want' : 'need'); LessonKit.render(true); }, 200);
      } else {
        c.style.transition = 'transform .2s ease';
        c.style.transform = '';
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  LessonKit.start({
    id: 1,
    state: S,
    concepts: CONCEPTS,
    reviewFrom: [],
    quizSize: 8,
    badge: { icon: '🧠', name: L('Scelte da campione', 'Smart chooser') },
    next: L('Il budget: dai un lavoro a ogni euro', 'Budgeting: give every euro a job'),
    nextHref: 'lesson-2.html',
    steps: [
      { key: 'hook', label: L('Il gancio', 'The hook'), view: hook },
      { key: 'nw', label: L('Bisogni e desideri', 'Needs and wants'), view: needsWants },
      { key: 'swipe', label: L('Gioco: bisogno o desiderio?', 'Game: need or want?'), view: swipe },
      { key: 'opp', label: L('Il costo-opportunità', 'Opportunity cost'), view: opportunity },
      { key: 'tricks', label: L('I trucchi del marketing', 'Marketing tricks'), view: tricks },
    ],
    clicks: {
      hook: b => { S.hook = b.dataset.hook; },
      nw: b => { S.nw = b.dataset.nw; },
      sw: b => { answerCard(b.dataset.sw); },
      replay: () => { S.swipe = { i: 0, res: [], last: null }; },
      opp: b => { S.opp = b.dataset.opp; },
      flip: b => { const i = Number(b.dataset.flip); if (!S.flipped.includes(i)) S.flipped.push(i); },
    },
    after(S, el) {
      if (!S._swipeInit) { S._swipeInit = true; initSwipe(el); }
    },
  });
})();
