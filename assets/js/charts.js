/*
 * Piccolo grafico a linee in SVG, usato dalle lezioni 8-11.
 * lineChart({ series: [{ values, color }], labels: [...], xLabels: [...], height })
 */
(function () {
  const { num } = I18N;
  const short = v => Math.abs(v) >= 10000 ? `${num(v / 1000, 0)}k` : num(v, 0);
  window.lineChart = function ({ series, xLabels, height, baseline, aria }) {
    const W = 340, H = height || 200, pl = 46, pr = 10, pt = 10, pb = 22;
    const all = series.flatMap(s => s.values).concat(baseline != null ? [baseline] : []);
    let max = Math.max(...all), min = Math.min(...all);
    const pad = (max - min) * 0.08 || 1; max += pad; min = Math.max(0, min - pad);
    const n = series[0].values.length - 1;
    const x = i => pl + (i / n) * (W - pl - pr);
    const y = v => H - pb - ((v - min) / (max - min)) * (H - pt - pb);
    const path = a => a.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const ticks = [0, 0.5, 1].map(f => min + f * (max - min));
    const xl = xLabels || [];
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${aria || ''}">
      <g class="grid">${ticks.map(t => `<line x1="${pl}" x2="${W - pr}" y1="${y(t)}" y2="${y(t)}"/><text x="${pl - 6}" y="${y(t) + 4}" text-anchor="end">${short(t)} €</text>`).join('')}
      ${baseline != null ? `<line x1="${pl}" x2="${W - pr}" y1="${y(baseline)}" y2="${y(baseline)}" stroke-dasharray="4 4" style="stroke:#b9aefc"/>` : ''}</g>
      ${xl.map(([i, t]) => `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${t}</text>`).join('')}
      ${series.map(s => `<path class="line" d="${path(s.values)}" stroke="${s.color}"${s.dash ? ' stroke-dasharray="6 5"' : ''}/>`).join('')}
    </svg>`;
  };
  /* numeri casuali "a campana" */
  window.gaussRandom = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
})();
