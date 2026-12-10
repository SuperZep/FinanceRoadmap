/* Lingua IT/EN: la scelta resta salvata nel browser. */
(function () {
  const KEY = 'jri-lang';
  let lang = localStorage.getItem(KEY) || ((navigator.language || 'it').startsWith('it') ? 'it' : 'en');
  const listeners = [];

  function tr(v) {
    if (v == null) return '';
    if (typeof v === 'string' || typeof v === 'number') return String(v);
    return v[lang] != null ? v[lang] : v.it;
  }

  function money(n, digits) {
    const d = digits == null ? (Math.abs(n) >= 100 || Number.isInteger(n) ? 0 : 2) : digits;
    return new Intl.NumberFormat(lang === 'it' ? 'it-IT' : 'en-IE', {
      style: 'currency', currency: 'EUR', minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always',
    }).format(n);
  }

  function num(n, digits) {
    return new Intl.NumberFormat(lang === 'it' ? 'it-IT' : 'en-IE', {
      maximumFractionDigits: digits == null ? 1 : digits, useGrouping: 'always',
    }).format(n);
  }

  function applyStatic(root) {
    (root || document).querySelectorAll('[data-it]').forEach(el => {
      el.textContent = lang === 'it' ? el.dataset.it : el.dataset.en;
    });
    document.documentElement.lang = lang;
    document.querySelectorAll('.lang-switch button').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === lang);
      b.setAttribute('aria-pressed', b.dataset.lang === lang);
    });
  }

  function setLang(l) {
    lang = l;
    localStorage.setItem(KEY, l);
    applyStatic();
    listeners.forEach(fn => fn(l));
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.lang-switch button').forEach(b =>
      b.addEventListener('click', () => setLang(b.dataset.lang)));
    applyStatic();
  });

  window.I18N = {
    get lang() { return lang; },
    tr, money, num, setLang, applyStatic,
    onChange(fn) { listeners.push(fn); },
  };
})();
