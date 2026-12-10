/* Nickname divertenti generati a caso: così nessuno deve mettere il vero nome in classifica. */
(function () {
  const animals = [['🦊', 'Volpe', 'Fox'], ['🐺', 'Lupo', 'Wolf'], ['🦉', 'Gufo', 'Owl'], ['🐯', 'Tigre', 'Tiger'],
    ['🐼', 'Panda', 'Panda'], ['🦁', 'Leone', 'Lion'], ['🐬', 'Delfino', 'Dolphin'], ['🦅', 'Aquila', 'Eagle'],
    ['🐢', 'Tartaruga', 'Turtle'], ['🦄', 'Unicorno', 'Unicorn'], ['🐙', 'Polpo', 'Octopus'], ['🐝', 'Ape', 'Bee'],
    ['🐧', 'Pinguino', 'Penguin'], ['🦈', 'Squalo', 'Shark'], ['🐸', 'Rana', 'Frog'], ['🐿️', 'Scoiattolo', 'Squirrel']];
  const adj = [['Saggio', 'Wise'], ['Veloce', 'Swift'], ['Furbo', 'Clever'], ['Dorato', 'Golden'], ['Calmo', 'Calm'],
    ['Audace', 'Bold'], ['Paziente', 'Patient'], ['Brillante', 'Bright'], ['Astuto', 'Smart'], ['Tenace', 'Tough']];
  window.randomNickname = function () {
    const a = animals[Math.floor(Math.random() * animals.length)];
    const d = adj[Math.floor(Math.random() * adj.length)];
    const n = Math.floor(Math.random() * 90 + 10);
    const it = I18N.lang === 'it';
    return { avatar: a[0], nickname: it ? `${a[1]}${d[0]}${n}` : `${d[1]}${a[2]}${n}` };
  };
  window.AVATARS = animals.map(a => a[0]).concat(['🐷', '🚀', '⚡', '💎']);
})();
