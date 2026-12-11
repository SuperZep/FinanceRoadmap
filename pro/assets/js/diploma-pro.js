/*
 * PDF del corso Pro: diploma "Investitore Professionale" e memo d'investimento del progetto finale.
 * Usa MiniPDF (../assets/js/pdf.js).
 */
(function () {
  const { tr } = I18N;
  const L = (it, en) => ({ it, en });
  const NAVY = '#0f1d33', TEAL = '#0b6e99', GOLD = '#c9971c', MUTED = '#5c6b82';
  const dateStr = d => new Date(d || Date.now()).toLocaleDateString(I18N.lang === 'en' ? 'en-GB' : 'it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
  const fileName = (base, name) => `${base}-${(name || 'studente').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase()}.pdf`;

  function diplomaDoc({ name, percent, date }) {
    const d = MiniPDF(842, 595), W = 842, cx = W / 2;
    d.rect(0, 0, W, 595, { fill: '#fbfcfe' });
    d.rect(0, 0, W, 64, { fill: NAVY });
    d.rect(0, 64, W, 6, { fill: GOLD });
    d.rect(26, 96, W - 52, 470, { stroke: TEAL, width: 1.5 });
    d.text(tr(L('CORSO AVANZATO DI FINANZA', 'ADVANCED FINANCE COURSE')), cx, 40, { size: 13, bold: true, color: '#ffffff', align: 'center' });
    d.text(tr(L('Diploma di Investitore Professionale', 'Professional Investor Diploma')), cx, 152, { size: 36, bold: true, color: NAVY, align: 'center' });
    d.text(tr(L('Professional Investor Diploma', 'Diploma di Investitore Professionale')), cx, 178, { size: 13, color: MUTED, align: 'center' });
    d.text(tr(L('conferito a', 'awarded to')), cx, 228, { size: 14, color: MUTED, align: 'center' });
    const nm = name || '—';
    let size = 36;
    while (d.textWidth(nm, size, true) > 640 && size > 18) size -= 2;
    d.text(nm, cx, 276, { size, bold: true, color: NAVY, align: 'center' });
    d.line(cx - 230, 292, cx + 230, 292, { color: GOLD, width: 2 });
    d.paragraph(tr(L(
      `per aver completato i 10 moduli del corso (analisi di bilancio, valutazione d'azienda, obbligazioni, macroeconomia, teoria del portafoglio, rischio e performance, derivati, investimenti alternativi, finanza comportamentale, fiscalità ed ESG), il progetto finale con memo d'investimento e superato l'esame finale con il ${percent}%.`,
      `for completing the 10 course modules (financial statement analysis, company valuation, fixed income, macroeconomics, portfolio theory, risk and performance, derivatives, alternative investments, behavioural finance, tax and ESG), the final project with an investment memo, and passing the final exam with ${percent}%.`)),
      cx - 300, 326, 600, { size: 12.5, color: NAVY, align: 'center', lineHeight: 19 });
    d.circle(150, 478, 50, { fill: NAVY });
    d.circle(150, 478, 43, { stroke: GOLD, width: 2 });
    d.text('PRO', 150, 472, { size: 18, bold: true, color: GOLD, align: 'center' });
    d.text(`${percent}%`, 150, 492, { size: 11, bold: true, color: '#ffffff', align: 'center' });
    d.text(dateStr(date), 420, 488, { size: 13, bold: true, align: 'center', color: NAVY });
    d.line(330, 500, 510, 500, { color: MUTED });
    d.text(tr(L('Data', 'Date')), 420, 516, { size: 10, color: MUTED, align: 'center' });
    d.line(590, 500, 770, 500, { color: MUTED });
    d.text(tr(L('Il docente', 'The teacher')), 680, 516, { size: 10, color: MUTED, align: 'center' });
    d.text(tr(L('Corso educativo: non è un titolo professionale abilitante e non costituisce consulenza finanziaria.', 'Educational course: not a licensing qualification and not financial advice.')), cx, 552, { size: 9, color: MUTED, align: 'center' });
    return d;
  }

  function memoDoc(p) {
    const d = MiniPDF(595, 842), M = 50, Wt = 595 - 2 * M;
    const num = (v, k) => I18N.num(v, k == null ? 1 : k);
    d.rect(0, 0, 595, 96, { fill: NAVY });
    d.rect(0, 96, 595, 4, { fill: GOLD });
    d.text(tr(L('Memo d\'investimento', 'Investment memo')), M, 50, { size: 22, bold: true, color: '#ffffff' });
    d.text(`Ceramica Adriatica S.p.A. · ${p.name || ''}${p.name ? ' · ' : ''}${dateStr()}`, M, 76, { size: 11, color: '#cfe6f3' });
    let y = 132;
    const h = t => { d.text(t, M, y, { size: 13, bold: true, color: TEAL }); y += 20; };
    const row = (a, b) => { d.text(a, M, y, { size: 11, color: MUTED }); d.text(b, M + Wt, y, { size: 11, bold: true, align: 'right', color: NAVY }); d.line(M, y + 6, M + Wt, y + 6, { color: '#e3ebf2' }); y += 20; };
    h(tr(L('1. Valutazione (DCF)', '1. Valuation (DCF)')));
    row(tr(L('Crescita FCF anni 1-5 / perpetua / WACC', 'FCF growth yrs 1-5 / perpetual / WACC')), `${num(p.v.g1)}% / ${num(p.v.g2, 2)}% / ${num(p.v.wacc, 2)}%`);
    row(tr(L('Valore per azione / prezzo', 'Value per share / price')), `${I18N.money(p.value, 2)} / ${I18N.money(p.price, 2)}`);
    row(tr(L('Margine di sicurezza', 'Margin of safety')), `${num(p.mos * 100, 0)}%`);
    row(tr(L('Decisione', 'Decision')), p.decision);
    y += 8;
    h(tr(L('2. Portafoglio del cliente (100.000 €, 10 anni)', '2. Client portfolio (€100,000, 10 years)')));
    p.weights.filter(([, w]) => w > 0).forEach(([n, w]) => row(n, `${w}%`));
    row(tr(L('Rendimento atteso / volatilità / Sharpe', 'Expected return / volatility / Sharpe')), `${num(p.mu, 2)}% / ${num(p.sd, 2)}% / ${num(p.sharpe, 2)}`);
    y += 8;
    h(tr(L('3. Tesi e difesa', '3. Thesis and defence')));
    y = d.paragraph(p.memo || '—', M, y, Wt, { size: 10.5, lineHeight: 14.5, color: NAVY }) + 10;
    if (p.rules && p.rules.length && window.PRO_RULE_TEXT) {
      h(tr(L('4. Le mie regole (Investment Policy Statement)', '4. My rules (Investment Policy Statement)')));
      p.rules.forEach(k => { const t = window.PRO_RULE_TEXT[k]; if (!t || y > 790) return; d.circle(M + 4, y - 4, 3, { fill: GOLD }); y = d.paragraph(tr(t), M + 14, y, Wt - 14, { size: 10, lineHeight: 13.5 }) + 4; });
    }
    d.text(tr(L('Progetto didattico del corso Investitore Professionale · non è una raccomandazione d\'investimento.', 'Teaching project of the Professional Investor course · not an investment recommendation.')), 297, 822, { size: 8.5, color: MUTED, align: 'center' });
    return d;
  }

  // testi delle regole del modulo 9 (per il memo)
  window.PRO_RULE_TEXT = {
    ips: L('Scrivo obiettivi, orizzonte e rischio massimo prima di investire', 'I write down goals, horizon and maximum risk before investing'),
    rebal: L('Ribilancio una volta l\'anno o quando un peso si sposta di oltre 5 punti', 'I rebalance once a year or when a weight drifts by more than 5 points'),
    max: L('Nessuna singola azione oltre il 5% del portafoglio', 'No single share above 5% of the portfolio'),
    check: L('Prima di comprare compilo una checklist (tesi, valutazione, cosa mi farebbe cambiare idea)', 'Before buying I fill in a checklist (thesis, valuation, what would change my mind)'),
    premortem: L('Faccio un "pre-mortem" prima di ogni investimento', 'I run a "pre-mortem" before each investment'),
    journal: L('Tengo un diario delle decisioni e lo rileggo', 'I keep a decision journal and reread it'),
    news: L('Non compro né vendo il giorno stesso di una notizia forte', 'I don\'t buy or sell on the same day as big news'),
    auto: L('Automatizzo i versamenti (PAC) per non dover scegliere il momento', 'I automate contributions (regular plan) so I don\'t have to time the market'),
  };

  window.ProDiploma = {
    download(info) { diplomaDoc(info).download(fileName(I18N.lang === 'en' ? 'professional-investor-diploma' : 'diploma-investitore-professionale', info.name)); },
    downloadMemo(p) { memoDoc(p).download(fileName(I18N.lang === 'en' ? 'investment-memo' : 'memo-investimento', p.name)); },
    diplomaBytes: info => diplomaDoc(info).bytes(),
    memoBytes: p => memoDoc(p).bytes(),
  };
})();
