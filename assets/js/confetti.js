/* Coriandoli per festeggiare (nessuna libreria). */
(function () {
  window.confetti = function (n) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('canvas');
    c.className = 'confetti';
    const W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio;
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    const colors = ['#ff5fa2', '#ffd23f', '#3ee6c1', '#6c4dff', '#2f9bff', '#ff8a3d'];
    const parts = Array.from({ length: n || 140 }, () => ({
      x: W / 2 + (Math.random() - .5) * W * .3, y: H * .35,
      vx: (Math.random() - .5) * 22 * devicePixelRatio, vy: (-Math.random() * 18 - 6) * devicePixelRatio,
      s: (6 + Math.random() * 8) * devicePixelRatio, r: Math.random() * 6, vr: (Math.random() - .5) * .4,
      c: colors[(Math.random() * colors.length) | 0],
    }));
    let t = 0;
    (function frame() {
      ctx.clearRect(0, 0, W, H);
      parts.forEach(p => {
        p.vy += .5 * devicePixelRatio; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore();
      });
      if (++t < 160) requestAnimationFrame(frame); else c.remove();
    })();
  };
})();
