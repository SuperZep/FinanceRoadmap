/*
 * Modulo 9 · Finanza comportamentale
 * Gioco di Kahneman-Tversky (avversione alle perdite) → riconosci il bias → bolle e crash storici
 * → il tuo processo disciplinato (regole salvate per il progetto finale) → ripasso → quiz.
 */
(function () {
  const { tr, money } = I18N;
  const { btn, nav, L } = LessonKit;

  const CONCEPTS = {
    'loss-aversion': L('avversione alle perdite e prospect theory', 'loss aversion and prospect theory'),
    biases: L('bias cognitivi (ancoraggio, eccesso di fiducia, gregge...)', 'cognitive biases (anchoring, overconfidence, herding...)'),
    bubbles: L('bolle e crash storici', 'historical bubbles and crashes'),
    process: L('processo d\'investimento disciplinato', 'disciplined investment process'),
  };

  const IPS_KEY = 'jri-pro-rules';
  const saved = (() => { try { return JSON.parse(localStorage.getItem(IPS_KEY) || '[]'); } catch (e) { return []; } })();
  const S = { g1: null, g2: null, bias: {}, biasDone: false, crash: null, rules: saved };

  function prospect() {
    return `
      <h2>${tr(L('Due scelte, un cervello 🧠', 'Two choices, one brain 🧠'))}</h2>
      <p><b>1.</b> ${tr(L('Cosa preferisci?', 'Which do you prefer?'))}</p>
      <div class="choices">
        <button class="choice ${S.g1 === 'sure' ? 'selected' : ''}" data-g1="sure"><strong>${tr(L(`${money(500)} sicuri`, `${money(500)} for sure`))}</strong></button>
        <button class="choice ${S.g1 === 'bet' ? 'selected' : ''}" data-g1="bet"><strong>${tr(L(`50% di vincere ${money(1000)}, 50% niente`, `50% chance of ${money(1000)}, 50% nothing`))}</strong></button></div>
      ${S.g1 ? `<p class="fade-in"><b>2.</b> ${tr(L('E adesso?', 'And now?'))}</p>
      <div class="choices fade-in">
        <button class="choice ${S.g2 === 'sure' ? 'selected' : ''}" data-g2="sure"><strong>${tr(L(`Perdere ${money(500)} sicuri`, `Lose ${money(500)} for sure`))}</strong></button>
        <button class="choice ${S.g2 === 'bet' ? 'selected' : ''}" data-g2="bet"><strong>${tr(L(`50% di perdere ${money(1000)}, 50% niente`, `50% chance of losing ${money(1000)}, 50% nothing`))}</strong></button></div>` : ''}
      ${S.g2 ? `<div class="callout fade-in">${tr(L(`Le due scommesse hanno lo stesso valore atteso dell'opzione sicura. Eppure la maggior parte delle persone sceglie <b>il sicuro nei guadagni</b> e <b>la scommessa nelle perdite</b>${S.g1 === 'sure' && S.g2 === 'bet' ? ', proprio come te' : ''}. Kahneman e Tversky (prospect theory, Nobel 2002): una perdita fa male circa <b>il doppio</b> di quanto piace un guadagno della stessa cifra. In borsa diventa l'<b>effetto disposizione</b>: si vendono troppo presto i titoli in guadagno e si tengono troppo a lungo quelli in perdita, "sperando di tornare in pari".`, `Both bets have the same expected value as the sure option. Yet most people choose <b>the sure thing for gains</b> and <b>the gamble for losses</b>${S.g1 === 'sure' && S.g2 === 'bet' ? ', just like you' : ''}. Kahneman and Tversky (prospect theory, Nobel 2002): a loss hurts about <b>twice</b> as much as an equal gain pleases. In markets it becomes the <b>disposition effect</b>: selling winners too early and holding losers too long, "hoping to break even".`))}</div>` : ''}
      ${nav(!!S.g2)}`;
  }

  const BIASES = { anchor: L('Ancoraggio', 'Anchoring'), over: L('Eccesso di fiducia', 'Overconfidence'), herd: L('Effetto gregge', 'Herding'), confirm: L('Bias di conferma', 'Confirmation bias'), recency: L('Bias di recenza', 'Recency bias'), dispo: L('Effetto disposizione', 'Disposition effect') };
  const CASES = [
    { k: 'c1', b: 'anchor', t: L('"L\'ho comprata a 40 €, ora è a 25 €: non vendo finché non torna a 40." (il prezzo d\'acquisto non dice nulla sul valore futuro)', '"I bought it at €40, now it\'s €25: I won\'t sell until it\'s back to 40." (the purchase price says nothing about future value)') },
    { k: 'c2', b: 'over', t: L('"Faccio trading tutti i giorni: io sono sopra la media." (circa l\'80% dei guidatori si crede sopra la media)', '"I trade every day: I\'m above average." (about 80% of drivers think they\'re above average)') },
    { k: 'c3', b: 'herd', t: L('"Tutti i miei amici comprano questa crypto: non posso restare fuori!" (FOMO)', '"All my friends are buying this crypto: I can\'t miss out!" (FOMO)') },
    { k: 'c4', b: 'confirm', t: L('"Leggo solo i forum che dicono che la mia azione salirà."', '"I only read the forums saying my stock will go up."') },
    { k: 'c5', b: 'recency', t: L('"La borsa è salita 3 anni di fila: continuerà così per sempre."', '"The market rose 3 years in a row: it\'ll keep going forever."') },
    { k: 'c6', b: 'dispo', t: L('"Vendo subito i titoli che guadagnano il 10%, ma tengo quelli a −40%."', '"I sell my 10% winners straight away, but keep my −40% losers."') },
  ];
  function biases() {
    const all = CASES.every(c => S.bias[c.k]);
    const score = CASES.filter(c => S.bias[c.k] === c.b).length;
    return `
      <h2>${tr(L('Riconosci il bias 🔍', 'Spot the bias 🔍'))}</h2>
      <p>${tr(L('Per ogni frase scegli il bias cognitivo giusto.', 'For each sentence pick the right cognitive bias.'))}</p>
      ${CASES.map(c => { const v = S.bias[c.k], d = S.biasDone; return `<div class="card" style="background:var(--soft);padding:10px 12px;margin:8px 0"><p style="margin:0 0 6px">${tr(c.t)}</p>
        <div class="seg-btns">${Object.entries(BIASES).map(([k, n]) => btn(n, v === k ? (d && k !== c.b ? '' : 'primary') : (d && k === c.b ? 'primary' : ''), `data-bias="${c.k}:${k}" ${d ? 'disabled' : ''}`)).join('')}</div>
        ${d ? `<span class="pill">${v === c.b ? '✅' : '❌ ' + tr(BIASES[c.b])}</span>` : ''}</div>`; }).join('')}
      ${S.biasDone ? `<div class="callout fade-in">${tr(L(`${score} su 6. Sapere che i bias esistono aiuta poco: anche gli esperti ci cascano. Funzionano meglio le <b>regole scritte prima</b>, quando si è a mente fredda (ultimo passo).`, `${score} of 6. Knowing biases exist helps little: experts fall for them too. What works better is <b>rules written in advance</b>, with a cool head (last step).`))}</div>`
        : btn(L('Controlla', 'Check'), 'primary block', `data-biascheck ${all ? '' : 'disabled'}`)}
      ${nav(S.biasDone)}`;
  }

  const CRASHES = {
    tulip: { y: '1637', t: L('Tulipani olandesi', 'Dutch tulips'), d: L('Uno dei primi casi di mania speculativa raccontati: bulbi rari scambiati a prezzi altissimi, poi crollati in poche settimane. Gli storici oggi pensano che la portata sia stata esagerata, ma resta il simbolo delle bolle.', 'One of the first recorded speculative manias: rare bulbs traded at enormous prices, then collapsing within weeks. Historians now think its scale was exaggerated, but it remains the symbol of bubbles.') },
    dotcom: { y: '2000', t: L('Bolla dot-com', 'Dot-com bubble'), d: L('Negli anni \'90 bastava avere ".com" nel nome per salire. Il Nasdaq toccò il massimo nel marzo 2000, poi perse circa il 78% entro l\'ottobre 2002. Racconto tipico: "questa volta è diverso, contano gli utenti, non gli utili". Internet ha davvero cambiato il mondo, ma molte aziende sono fallite: si può avere ragione sulla tecnologia e torto sul prezzo.', 'In the 1990s having ".com" in your name was enough to rise. The Nasdaq peaked in March 2000, then lost about 78% by October 2002. Typical story: "this time is different, users matter, not profits". The internet really did change the world, but many companies went bust: you can be right about the technology and wrong about the price.') },
    gfc: { y: '2008', t: L('Crisi finanziaria globale', 'Global financial crisis'), d: L('Mutui subprime impacchettati in titoli complessi, leva altissima nelle banche, rating troppo generosi. Con il fallimento di Lehman Brothers (settembre 2008) il sistema si bloccò. L\'S&P 500 perse circa il 57% tra ottobre 2007 e marzo 2009. Lezione: leva + illiquidità + fiducia cieca nei modelli.', 'Subprime mortgages packaged into complex securities, very high bank leverage, overly generous ratings. With the collapse of Lehman Brothers (September 2008) the system froze. The S&P 500 lost about 57% between October 2007 and March 2009. Lesson: leverage + illiquidity + blind faith in models.') },
    covid: { y: '2020', t: L('Crash Covid', 'Covid crash'), d: L('Tra febbraio e marzo 2020 l\'S&P 500 perse circa il 34% in poco più di un mese, uno dei crolli più rapidi della storia. Con interventi enormi di banche centrali e governi recuperò i massimi in circa 5 mesi. Chi vendette nel panico a marzo perse la ripresa: il costo del market timing.', 'Between February and March 2020 the S&P 500 fell about 34% in just over a month, one of the fastest crashes in history. With huge central bank and government action it regained its highs in about 5 months. Those who panic-sold in March missed the rebound: the cost of market timing.') },
  };
  function crashes() {
    const c = S.crash && CRASHES[S.crash];
    const phases = [[0, 10], [1, 12], [2, 15], [3, 20], [4, 30], [5, 45], [6, 70], [7, 100], [7.5, 80], [8, 92], [9, 55], [10, 35], [11, 22], [12, 18], [13, 20]];
    return `
      <h2>${tr(L('Anatomia di una bolla 🫧', 'Anatomy of a bubble 🫧'))}</h2>
      ${xyChart({ series: [{ pts: phases, color: '#e4572e', width: 3.5 }], vlines: [{ x: 2, label: tr(L('esperti', 'smart money')) }, { x: 5, label: tr(L('media', 'media')) }, { x: 7, label: tr(L('mania', 'mania')) }, { x: 9, label: tr(L('panico', 'panic')) }],
        xFmt: () => '', yFmt: () => '', xTitle: tr(L('tempo →', 'time →')), yMin: 0, yMax: 110 })}
      <p>${tr(L('Le bolle seguono spesso lo stesso copione: una storia nuova e vera, prezzi che salgono, credito facile, il pubblico che entra per ultimo ("anche il tassista ne parla"), un picco con una falsa ripresa ("bull trap") e infine il panico. Tocca un episodio.', 'Bubbles often follow the same script: a new, true story, rising prices, easy credit, the public joining last ("even the taxi driver talks about it"), a peak with a false rebound ("bull trap") and finally panic. Tap an episode.'))}</p>
      <div class="choices">${Object.entries(CRASHES).map(([k, v]) => `<button class="choice ${S.crash === k ? 'selected' : ''}" data-crash="${k}"><span class="emoji">${v.y}</span><strong>${tr(v.t)}</strong></button>`).join('')}</div>
      ${c ? `<div class="callout fade-in" data-key="cr${S.crash}">${tr(c.d)}</div>` : ''}
      ${nav(!!S.crash)}`;
  }

  const RULES = [
    { k: 'ips', t: L('Scrivo obiettivi, orizzonte e rischio massimo prima di investire', 'I write down goals, horizon and maximum risk before investing') },
    { k: 'rebal', t: L('Ribilancio una volta l\'anno o quando un peso si sposta di oltre 5 punti', 'I rebalance once a year or when a weight drifts by more than 5 points') },
    { k: 'max', t: L('Nessuna singola azione oltre il 5% del portafoglio', 'No single share above 5% of the portfolio') },
    { k: 'check', t: L('Prima di comprare compilo una checklist (tesi, valutazione, cosa mi farebbe cambiare idea)', 'Before buying I fill in a checklist (thesis, valuation, what would change my mind)') },
    { k: 'premortem', t: L('Faccio un "pre-mortem": immagino che l\'investimento sia andato male e chiedo perché', 'I run a "pre-mortem": I imagine the investment went wrong and ask why') },
    { k: 'journal', t: L('Tengo un diario delle decisioni e lo rileggo', 'I keep a decision journal and reread it') },
    { k: 'news', t: L('Non compro né vendo il giorno stesso di una notizia forte', 'I don\'t buy or sell on the same day as big news') },
    { k: 'auto', t: L('Automatizzo i versamenti (PAC) per non dover scegliere il momento', 'I automate contributions (regular plan) so I don\'t have to time the market') },
  ];
  function rules() {
    return `
      <h2>${tr(L('Il tuo processo disciplinato 📋', 'Your disciplined process 📋'))}</h2>
      <p>${tr(L('I professionisti battono i bias con le <b>regole</b>, non con la forza di volontà. Scegli almeno 4 regole per la tua "Investment Policy Statement": finiranno nel report del progetto finale.', 'Professionals beat biases with <b>rules</b>, not willpower. Pick at least 4 rules for your "Investment Policy Statement": they\'ll go into your final project report.'))}</p>
      <div class="flag-list">${RULES.map(r => { const on = S.rules.includes(r.k); return `<button class="flag ${on ? 'on' : ''}" data-rule="${r.k}"><span>${on ? '☑️' : '⬜'}</span><span>${tr(r.t)}</span></button>`; }).join('')}</div>
      ${S.rules.length >= 4 ? `<div class="callout fade-in">✅ ${tr(L(`${S.rules.length} regole salvate. Warren Buffett: "Il mercato è un meccanismo per trasferire denaro dagli impazienti ai pazienti."`, `${S.rules.length} rules saved. Warren Buffett: "The stock market is a device for transferring money from the impatient to the patient."`))}</div>` : ''}
      ${nav(S.rules.length >= 4, S.rules.length >= 4 ? null : L('Scegli almeno 4 regole', 'Pick at least 4 rules'))}`;
  }

  LessonKit.start({
    id: 9, unit: PRO_UNIT, state: S, concepts: CONCEPTS,
    prevHref: 'modulo-8.html', reviewFrom: [7, 8], quizSize: 8,
    badge: { icon: '🧠', name: L('Investitore a mente fredda', 'Cool-headed investor') },
    next: L('Fiscalità, regole ed ESG', 'Tax, regulation and ESG'), nextHref: 'modulo-10.html',
    steps: [
      { key: 'prospect', label: L('Avversione alle perdite', 'Loss aversion'), view: prospect },
      { key: 'biases', label: L('Riconosci il bias', 'Spot the bias'), view: biases },
      { key: 'crashes', label: L('Bolle e crash', 'Bubbles and crashes'), view: crashes },
      { key: 'rules', label: L('Le tue regole', 'Your rules'), view: rules },
    ],
    clicks: {
      g1: b => { S.g1 = b.dataset.g1; },
      g2: b => { S.g2 = b.dataset.g2; },
      bias: b => { const [c, k] = b.dataset.bias.split(':'); S.bias[c] = k; },
      biascheck: () => { S.biasDone = true; },
      crash: b => { S.crash = b.dataset.crash; },
      rule: b => { const k = b.dataset.rule; S.rules = S.rules.includes(k) ? S.rules.filter(x => x !== k) : S.rules.concat(k); localStorage.setItem(IPS_KEY, JSON.stringify(S.rules)); },
    },
  });
  window.PRO_RULES = RULES;
})();
