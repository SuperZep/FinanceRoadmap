/* Barra in alto: logo, monete, interruttore lingua. */
(function () {
  const bar = document.createElement('header');
  bar.className = 'topbar';
  bar.innerHTML = `
    <a class="logo" href="index.html">🐷 <span data-it="Investitore Junior" data-en="Junior Investor"></span></a>
    <span class="spacer"></span>
    <span class="coins" title="Monete / Coins">🪙 <span id="coin-count">${Store.coins}</span></span>
    <div class="lang-switch" role="group" aria-label="Lingua / Language">
      <button data-lang="it">IT</button><button data-lang="en">EN</button>
    </div>`;
  document.body.prepend(bar);
  window.updateCoins = () => { document.getElementById('coin-count').textContent = Store.coins; };
})();
