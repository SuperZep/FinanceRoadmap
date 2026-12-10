/* Barra in alto: logo, serie di giorni, monete, interruttore lingua. */
(function () {
  const bar = document.createElement('header');
  bar.className = 'topbar';
  bar.innerHTML = `
    <a class="logo" href="index.html"><span class="pig">🐷</span> <span class="name" data-it="Investitore Junior" data-en="Junior Investor"></span></a>
    <span class="spacer"></span>
    <a class="chip-stat trophy" href="leaderboard.html" title="Classifica / Leaderboard">🏆</a>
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
