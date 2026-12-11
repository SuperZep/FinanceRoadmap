/*
 * Grafico XY in SVG per i simulatori Pro (payoff, frontiera, curve dei tassi...).
 * xyChart({
 *   series: [{ pts: [[x, y], ...], color, dash, width, area }],
 *   dots:   [{ x, y, color, r, label }],
 *   vlines: [{ x, color, label }], hlines: [{ y, color, label }],
 *   xFmt, yFmt, xTitle, yTitle, height, xMin, xMax, yMin, yMax, zero: true
 * })
 */
(function () {
  const nice = (lo, hi, n) => {
    const span = hi - lo || 1, raw = span / n, mag = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(s => s >= raw);
    const t = []; for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) t.push(+v.toFixed(10));
    return t;
  };
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  window.xyChart = function (o) {
    const W = 360, H = o.height || 230, pl = 48, pr = 12, pt = 12, pb = o.xTitle ? 38 : 24;
    const xs = [], ys = [];
    (o.series || []).forEach(s => s.pts.forEach(([x, y]) => { if (isFinite(x) && isFinite(y)) { xs.push(x); ys.push(y); } }));
    (o.dots || []).forEach(d => { xs.push(d.x); ys.push(d.y); });
    let x0 = o.xMin != null ? o.xMin : Math.min(...xs), x1 = o.xMax != null ? o.xMax : Math.max(...xs);
    let y0 = o.yMin != null ? o.yMin : Math.min(...ys), y1 = o.yMax != null ? o.yMax : Math.max(...ys);
    if (o.zero) { y0 = Math.min(0, y0); y1 = Math.max(0, y1); }
    if (o.yMin == null && o.yMax == null) { const p = (y1 - y0) * 0.08 || 1; y0 -= p; y1 += p; }
    const X = x => pl + (x - x0) / (x1 - x0 || 1) * (W - pl - pr);
    const Y = y => H - pb - (y - y0) / (y1 - y0 || 1) * (H - pt - pb);
    const xf = o.xFmt || (v => v), yf = o.yFmt || (v => v);
    const clampY = y => Math.max(y0, Math.min(y1, y));
    const path = pts => pts.filter(([x, y]) => isFinite(y)).map(([x, y], i) => `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(clampY(y)).toFixed(1)}`).join(' ');
    const yt = nice(y0, y1, 4), xt = nice(x0, x1, 5);
    return `<svg class="chart xy" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.aria || '')}">
      <g class="grid">
        ${yt.map(t => `<line x1="${pl}" x2="${W - pr}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${pl - 6}" y="${Y(t) + 4}" text-anchor="end">${esc(yf(t))}</text>`).join('')}
        ${xt.map(t => `<text x="${X(t)}" y="${H - pb + 15}" text-anchor="middle">${esc(xf(t))}</text>`).join('')}
        ${y0 < 0 && y1 > 0 ? `<line x1="${pl}" x2="${W - pr}" y1="${Y(0)}" y2="${Y(0)}" class="axis0"/>` : ''}
      </g>
      ${o.xTitle ? `<text class="ttl" x="${(pl + W - pr) / 2}" y="${H - 4}" text-anchor="middle">${esc(o.xTitle)}</text>` : ''}
      ${o.yTitle ? `<text class="ttl" x="12" y="${pt + (H - pt - pb) / 2}" text-anchor="middle" transform="rotate(-90 12 ${pt + (H - pt - pb) / 2})">${esc(o.yTitle)}</text>` : ''}
      ${(o.vlines || []).map(v => `<line x1="${X(v.x)}" x2="${X(v.x)}" y1="${pt}" y2="${H - pb}" stroke="${v.color || '#b9aefc'}" stroke-dasharray="4 4"/>${v.label ? `<text x="${X(v.x) + 4}" y="${pt + 10}" class="lbl">${esc(v.label)}</text>` : ''}`).join('')}
      ${(o.hlines || []).map(v => `<line x1="${pl}" x2="${W - pr}" y1="${Y(v.y)}" y2="${Y(v.y)}" stroke="${v.color || '#b9aefc'}" stroke-dasharray="4 4"/>${v.label ? `<text x="${W - pr - 4}" y="${Y(v.y) - 4}" text-anchor="end" class="lbl">${esc(v.label)}</text>` : ''}`).join('')}
      ${(o.series || []).map(s => s.cloud
        ? s.pts.map(([x, y]) => `<circle cx="${X(x).toFixed(1)}" cy="${Y(y).toFixed(1)}" r="${s.r || 1.6}" fill="${s.color}" opacity="${s.opacity || .45}"/>`).join('')
        : `<path class="line" d="${path(s.pts)}" stroke="${s.color}" style="stroke-width:${s.width || 3}"${s.dash ? ' stroke-dasharray="6 5"' : ''}/>`).join('')}
      ${(o.dots || []).map(d => `<circle cx="${X(d.x)}" cy="${Y(clampY(d.y))}" r="${d.r || 6}" fill="${d.color || 'var(--brand)'}" stroke="#fff" stroke-width="2"/>${d.label ? `<text x="${X(d.x) + 9}" y="${Y(clampY(d.y)) - 7}" class="lbl">${esc(d.label)}</text>` : ''}`).join('')}
    </svg>`;
  };
})();
