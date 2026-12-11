/* Mappa del corso Investitore Professionale: 10 moduli + esame finale. */
(function () {
  const L = (it, en) => ({ it, en });
  window.COURSE = [
    { id: 1, icon: '📑', href: 'modulo-1.html', title: L('Analisi di bilancio', 'Financial statement analysis') },
    { id: 2, icon: '🧮', href: 'modulo-2.html', title: L('Valutazione d\'azienda', 'Company valuation') },
    { id: 3, icon: '📜', href: 'modulo-3.html', title: L('Obbligazioni avanzate', 'Advanced fixed income') },
    { id: 4, icon: '🏛️', href: 'modulo-4.html', title: L('Macroeconomia e cicli', 'Macroeconomics and cycles') },
    { id: 5, icon: '🎯', href: 'modulo-5.html', title: L('Teoria del portafoglio', 'Portfolio theory') },
    { id: 6, icon: '📉', href: 'modulo-6.html', title: L('Misurare rischio e performance', 'Measuring risk and performance') },
    { id: 7, icon: '⚙️', href: 'modulo-7.html', title: L('Derivati: futures e opzioni', 'Derivatives: futures and options') },
    { id: 8, icon: '🏗️', href: 'modulo-8.html', title: L('Investimenti alternativi', 'Alternative investments') },
    { id: 9, icon: '🧠', href: 'modulo-9.html', title: L('Finanza comportamentale', 'Behavioural finance') },
    { id: 10, icon: '⚖️', href: 'modulo-10.html', title: L('Fiscalità, regole ed ESG', 'Tax, regulation and ESG') },
    { id: 11, icon: '🎓', href: 'modulo-11.html', title: L('Progetto ed esame finale', 'Final project and exam') },
  ];
})();
