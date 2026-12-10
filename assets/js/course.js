/* Mappa del corso: 13 lezioni. Tutte le lezioni esistono. */
(function () {
  const L = (it, en) => ({ it, en });
  window.COURSE = [
    { id: 1, icon: '🧠', href: 'lesson-1.html', title: L('Il denaro e le tue scelte', 'Money and your choices') },
    { id: 2, icon: '📊', href: 'lesson-2.html', title: L('Il budget: dai un lavoro a ogni euro', 'Budgeting: give every euro a job') },
    { id: 3, icon: '🎯', href: 'lesson-3.html', title: L('Risparmiare con un obiettivo', 'Saving with a goal') },
    { id: 4, icon: '💳', href: 'lesson-4.html', title: L('Conto, carte e pagamenti digitali', 'Bank accounts, cards and digital payments') },
    { id: 5, icon: '🧾', href: 'lesson-5.html', title: L('Lavoro, stipendio e tasse', 'Work, salary and taxes') },
    { id: 6, icon: '⚖️', href: 'lesson-6.html', title: L('Debiti e credito: amici o nemici?', 'Debt and credit: friend or foe?') },
    { id: 7, icon: '❄️', title: L('L\'interesse composto: la magia del tempo', 'Compound interest: the magic of time'), href: 'lesson-7.html' },
    { id: 8, icon: '🍕', href: 'lesson-8.html', title: L('Investire: azioni, obbligazioni, fondi', 'Investing: stocks, bonds and funds') },
    { id: 9, icon: '🛡️', href: 'lesson-9.html', title: L('Rischio, diversificazione e truffe', 'Risk, diversification and scams') },
    { id: 10, icon: '🌡️', href: 'lesson-10.html', title: L('Rischio, asset e tassi d\'interesse', 'Risk, assets and interest rates') },
    { id: 11, icon: '🧭', href: 'lesson-11.html', title: L('Le scuole di pensiero sul portafoglio', 'Schools of thought in portfolio management') },
    { id: 12, icon: '🪙', href: 'lesson-12.html', title: L('Cripto e assicurazioni', 'Crypto and insurance') },
    { id: 13, icon: '🎓', href: 'lesson-13.html', title: L('Il tuo piano da Investitore Junior', 'Your Junior Investor plan') },
  ];
})();
