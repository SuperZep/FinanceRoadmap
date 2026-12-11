/* Barra in alto: logo, serie di giorni, monete, interruttore lingua. */
(function () {
  // Ogni corso può avere il suo marchio (vedi pro/assets/js/pro-config.js)
  const B = Object.assign({ icon: '🐷', it: 'Investitore Junior', en: 'Junior Investor', home: 'index.html', leaderboard: 'leaderboard.html' }, window.JRI_BRAND || {});
  const bar = document.createElement('header');
  bar.className = 'topbar';
  bar.innerHTML = `
    <a class="logo" href="${B.home}"><span class="pig">${B.icon}</span> <span class="name" data-it="${B.it}" data-en="${B.en}"></span></a>
    <span class="spacer"></span>
    ${B.leaderboard ? `<a class="chip-stat trophy" href="${B.leaderboard}" title="Classifica / Leaderboard">🏆</a>` : ''}
    <span class="chip-stat streak" title="Giorni di fila / Day streak">🔥 <span id="streak-count">${Store.streak}</span></span>
    <span class="chip-stat coins" title="Monete / Coins">🪙 <span id="coin-count">${Store.coins}</span></span>
    <div class="lang-switch" role="group" aria-label="Lingua / Language">
      <button data-lang="it">IT</button><button data-lang="en">EN</button>
    </div>`;
  document.body.prepend(bar);
  window.updateCoins = () => {
    const c = document.getElementById('coin-count');
    if (c.textContent !== String(Store.coins)) {
      c.textContent = Store.coins;
      const chip = c.parentElement; chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump');
    }
    document.getElementById('streak-count').textContent = Store.streak;
  };
})();
