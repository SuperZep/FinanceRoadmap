/*
 * PDF del diploma "Investitore Junior" e del piano personale (lezione 13).
 * Usa MiniPDF (pdf.js).
 */
(function () {
  const { tr } = I18N;
  const L = (it, en) => ({ it, en });
  const BRAND = '#6c4dff', PINK = '#ff5fa2', GOLD = '#f5b81c', INK = '#1d1a3a', MUTED = '#6b678c';
  const dateStr = d => new Date(d || Date.now()).toLocaleDateString(I18N.lang === 'en' ? 'en-GB' : 'it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
  const fileName = (base, name) => `${base}-${(name || 'studente').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase()}.pdf`;

  function diplomaDoc({ name, percent, date }) {
    const d = MiniPDF(842, 595), W = 842, cx = W / 2;
    d.rect(0, 0, W, 595, { fill: '#fbfaff' });
    d.rect(22, 22, W - 44, 551, { stroke: BRAND, width: 6 });
    d.rect(34, 34, W - 68, 527, { stroke: PINK, width: 1.5 });
    d.rect(34, 34, W - 68, 10, { fill: BRAND });
    d.text(tr(L('CORSO DI EDUCAZIONE FINANZIARIA', 'FINANCIAL EDUCATION COURSE')), cx, 92, { size: 13, bold: true, color: MUTED, align: 'center' });
    d.text(tr(L('Diploma di Investitore Junior', 'Junior Investor Diploma')), cx, 150, { size: 40, bold: true, color: BRAND, align: 'center' });
    d.text(tr(L('Junior Investor Diploma', 'Diploma di Investitore Junior')), cx, 178, { size: 14, color: MUTED, align: 'center' });
    d.text(tr(L('conferito a', 'awarded to')), cx, 232, { size: 15, color: MUTED, align: 'center' });
    const nm = name || '—';
    let size = 38;
    while (d.textWidth(nm, size, true) > 640 && size > 18) size -= 2;
    d.text(nm, cx, 282, { size, bold: true, color: INK, align: 'center' });
    d.line(cx - 230, 298, cx + 230, 298, { color: GOLD, width: 2 });
    d.paragraph(tr(L(
      `per aver completato le 13 lezioni del corso (budget, risparmio, conto e carte, tasse, debiti, interesse composto, investimenti, rischio e truffe, tassi, portafogli, cripto e assicurazioni) e superato l'esame finale con il ${percent}%.`,
      `for completing all 13 lessons of the course (budgeting, saving, bank accounts and cards, taxes, debt, compound interest, investing, risk and scams, interest rates, portfolios, crypto and insurance) and passing the final exam with ${percent}%.`)),
      cx - 290, 334, 580, { size: 13.5, color: INK, align: 'center', lineHeight: 20 });
    // sigillo
    d.circle(150, 470, 52, { fill: GOLD });
    d.circle(150, 470, 44, { stroke: '#ffffff', width: 2 });
    d.text('JUNIOR', 150, 462, { size: 13, bold: true, color: '#ffffff', align: 'center' });
    d.text('INVESTOR', 150, 478, { size: 13, bold: true, color: '#ffffff', align: 'center' });
    d.text(`${percent}%`, 150, 496, { size: 11, bold: true, color: '#ffffff', align: 'center' });
    // data e firma
    d.text(dateStr(date), 420, 480, { size: 13, bold: true, align: 'center' });
    d.line(330, 492, 510, 492, { color: MUTED });
    d.text(tr(L('Data', 'Date')), 420, 508, { size: 10, color: MUTED, align: 'center' });
    d.line(590, 492, 770, 492, { color: MUTED });
    d.text(tr(L('Il docente', 'The teacher')), 680, 508, { size: 10, color: MUTED, align: 'center' });
    d.text(tr(L('Corso educativo: non è un titolo professionale e non consiglia prodotti finanziari.', 'Educational course: not a professional qualification; it does not recommend financial products.')), cx, 548, { size: 9, color: MUTED, align: 'center' });
    return d;
  }

  function planDoc(p) {
    const d = MiniPDF(595, 842), M = 56, Wt = 595 - 2 * M;
    const money = v => I18N.money(v);
    d.rect(0, 0, 595, 120, { fill: BRAND });
    d.text(tr(L('Il mio piano da Investitore Junior', 'My Junior Investor plan')), M, 62, { size: 24, bold: true, color: '#ffffff' });
    d.text(`${p.name || ''}${p.name ? ' · ' : ''}${dateStr()}`, M, 92, { size: 12, color: '#e9e4ff' });
    let y = 160;
    const h = t => { d.text(t, M, y, { size: 14, bold: true, color: BRAND }); y += 22; };
    const row = (a, b) => { d.text(a, M, y, { size: 12, color: MUTED }); d.text(b, M + Wt, y, { size: 12, bold: true, align: 'right' }); d.line(M, y + 8, M + Wt, y + 8, { color: '#e6e1ff' }); y += 26; };
    h(tr(L('1. Il mio obiettivo', '1. My goal')));
    row(tr(L('Obiettivo', 'Goal')), p.goal || '—');
    row(tr(L('Quanto costa', 'Cost')), money(p.amount));
    row(tr(L('Metto da parte ogni mese', 'I set aside each month')), money(p.save));
    row(tr(L('Ci arrivo in', 'I get there in')), p.months ? `${p.months} ${tr(L('mesi', 'months'))}` : '—');
    y += 12;
    h(tr(L('2. Il mio budget mensile (regola 50/30/20)', '2. My monthly budget (50/30/20 rule)')));
    row(tr(L('Entrate al mese', 'Monthly income')), money(p.income));
    row(tr(L('Bisogni (50%)', 'Needs (50%)')), money(p.income * 0.5));
    row(tr(L('Desideri (30%)', 'Wants (30%)')), money(p.income * 0.3));
    row(tr(L('Risparmio (20%)', 'Savings (20%)')), money(p.income * 0.2));
    y += 12;
    h(tr(L('3. Le mie regole', '3. My rules')));
    (p.rules.length ? p.rules : [tr(L('(nessuna scelta)', '(none chosen)'))]).forEach(r => {
      d.circle(M + 5, y - 4, 3.5, { fill: PINK });
      y = d.paragraph(r, M + 18, y, Wt - 18, { size: 12 }) + 6;
    });
    if (p.report && p.report.length) {
      y += 12;
      h(tr(L('4. La mia pagella dal gioco "La vita in 10 anni"', '4. My report card from "Life in 10 years"')));
      p.report.forEach(([a, v]) => row(a, String(v)));
    }
    d.text(tr(L('Corso di educazione finanziaria · materiale educativo, non è una consulenza.', 'Financial education course · educational material, not advice.')), 297, 806, { size: 9, color: MUTED, align: 'center' });
    return d;
  }

  window.Diploma = {
    download(info) { diplomaDoc(info).download(fileName(I18N.lang === 'en' ? 'junior-investor-diploma' : 'diploma-investitore-junior', info.name)); },
    downloadPlan(plan) { planDoc(plan).download(fileName(I18N.lang === 'en' ? 'my-plan' : 'il-mio-piano', plan.name)); },
    diplomaBytes: info => diplomaDoc(info).bytes(),
    planBytes: plan => planDoc(plan).bytes(),
  };
})();
