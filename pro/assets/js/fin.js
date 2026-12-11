/*
 * Matematica finanziaria per i simulatori del corso Pro.
 * Tutte le funzioni sono pure: tassi in forma decimale (0.05 = 5%).
 */
(function () {
  const sum = a => a.reduce((s, x) => s + x, 0);
  const mean = a => sum(a) / a.length;
  const stdev = a => { const m = mean(a); return Math.sqrt(sum(a.map(x => (x - m) ** 2)) / (a.length - 1)); };

  /* --- DCF --- */
  // FCF che cresce a g1 per n anni, poi valore terminale di Gordon a g2, scontato al wacc
  function dcf({ fcf0, g1, years, g2, wacc, netDebt, shares }) {
    const flows = [];
    let f = fcf0, pv = 0;
    for (let t = 1; t <= years; t++) { f *= 1 + g1; const d = f / (1 + wacc) ** t; flows.push({ t, fcf: f, pv: d }); pv += d; }
    const tv = wacc > g2 ? f * (1 + g2) / (wacc - g2) : NaN;
    const pvTv = tv / (1 + wacc) ** years;
    const ev = pv + pvTv;
    const equity = ev - netDebt;
    return { flows, pvFlows: pv, tv, pvTv, ev, equity, perShare: equity / shares, tvShare: pvTv / ev };
  }
  const wacc = ({ e, d, ke, kd, tax }) => (e * ke + d * kd * (1 - tax)) / (e + d);
  const capm = (rf, beta, mrp) => rf + beta * mrp;

  /* --- Obbligazioni (cedola annuale) --- */
  function bondCash(face, coupon, years) {
    const c = [];
    for (let t = 1; t <= years; t++) c.push({ t, cf: face * coupon + (t === years ? face : 0) });
    return c;
  }
  function bondPrice(face, coupon, years, y) { return sum(bondCash(face, coupon, years).map(({ t, cf }) => cf / (1 + y) ** t)); }
  function bondStats(face, coupon, years, y) {
    const cs = bondCash(face, coupon, years);
    const P = sum(cs.map(({ t, cf }) => cf / (1 + y) ** t));
    const mac = sum(cs.map(({ t, cf }) => t * cf / (1 + y) ** t)) / P;
    const mod = mac / (1 + y);
    const conv = sum(cs.map(({ t, cf }) => t * (t + 1) * cf / (1 + y) ** (t + 2))) / P;
    return { price: P, macaulay: mac, modified: mod, convexity: conv };
  }
  function ytm(price, face, coupon, years) {
    let lo = -0.5, hi = 1;
    for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (bondPrice(face, coupon, years, m) > price) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  /* --- Portafoglio --- */
  // assets: [{ mu, sd }], corr: matrice, w: pesi
  function portStats(w, assets, corr) {
    let mu = 0, v = 0;
    for (let i = 0; i < w.length; i++) {
      mu += w[i] * assets[i].mu;
      for (let j = 0; j < w.length; j++) v += w[i] * w[j] * assets[i].sd * assets[j].sd * corr[i][j];
    }
    return { mu, sd: Math.sqrt(Math.max(0, v)) };
  }
  // Frontiera per 2 attività (senza vendite allo scoperto)
  function frontier2(a, b, rho, steps) {
    const pts = [];
    for (let k = 0; k <= (steps || 50); k++) {
      const w = k / (steps || 50);
      pts.push(Object.assign({ w }, portStats([w, 1 - w], [a, b], [[1, rho], [rho, 1]])));
    }
    return pts;
  }
  // Portafogli casuali per 3 attività: nuvola + frontiera approssimata
  function cloud3(assets, corr, n) {
    const pts = [];
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {
      const w = [i / n, j / n, (n - i - j) / n];
      pts.push(Object.assign({ w }, portStats(w, assets, corr)));
    }
    return pts;
  }
  const sharpe = (mu, sd, rf) => sd > 0 ? (mu - rf) / sd : 0;

  /* --- Serie storiche --- */
  function gauss() { return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); }
  // rendimenti mensili simulati (con eventuale crash)
  function simReturns(months, muY, sdY, crash) {
    const m = muY / 12, s = sdY / Math.sqrt(12), r = [];
    for (let i = 0; i < months; i++) r.push(m + s * gauss());
    if (crash) for (let k = 0; k < crash.len; k++) if (r[crash.at + k] != null) r[crash.at + k] = crash.r;
    return r;
  }
  function equity(rets, start) { const e = [start || 100]; rets.forEach(r => e.push(e[e.length - 1] * (1 + r))); return e; }
  function maxDrawdown(eq) {
    let peak = eq[0], mdd = 0, at = 0, peakAt = 0, ddPeak = 0;
    eq.forEach((v, i) => { if (v > peak) { peak = v; peakAt = i; } const dd = v / peak - 1; if (dd < mdd) { mdd = dd; at = i; ddPeak = peakAt; } });
    return { mdd, at, peakAt: ddPeak };
  }
  function riskStats(rets, rfY) {
    const rf = (rfY || 0) / 12;
    const m = mean(rets), s = stdev(rets);
    const down = rets.map(r => Math.min(0, r - rf));
    const dd = Math.sqrt(sum(down.map(x => x * x)) / rets.length);
    const eq = equity(rets);
    const years = rets.length / 12;
    const cagr = (eq[eq.length - 1] / eq[0]) ** (1 / years) - 1;
    const sorted = rets.slice().sort((a, b) => a - b);
    const var95 = -sorted[Math.floor(0.05 * sorted.length)];
    return {
      cagr, volY: s * Math.sqrt(12),
      sharpe: s ? (m - rf) / s * Math.sqrt(12) : 0,
      sortino: dd ? (m - rf) / dd * Math.sqrt(12) : 0,
      mdd: maxDrawdown(eq).mdd, var95, eq,
    };
  }

  /* --- Opzioni --- */
  function ncdf(x) {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp(-x * x / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p;
  }
  const npdf = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  // Black-Scholes europeo; T in anni
  function bs({ S, K, T, r, sigma, type }) {
    if (T <= 0 || sigma <= 0) {
      const iv = type === 'call' ? Math.max(0, S - K) : Math.max(0, K - S);
      return { price: iv, delta: type === 'call' ? (S > K ? 1 : 0) : (S < K ? -1 : 0), gamma: 0, vega: 0, theta: 0 };
    }
    const sq = Math.sqrt(T);
    const d1 = (Math.log(S / K) + (r + sigma * sigma / 2) * T) / (sigma * sq), d2 = d1 - sigma * sq;
    const disc = Math.exp(-r * T);
    const call = type === 'call';
    const price = call ? S * ncdf(d1) - K * disc * ncdf(d2) : K * disc * ncdf(-d2) - S * ncdf(-d1);
    const delta = call ? ncdf(d1) : ncdf(d1) - 1;
    const gamma = npdf(d1) / (S * sigma * sq);
    const vega = S * npdf(d1) * sq / 100; // per 1 punto di volatilità
    const theta = (call
      ? -S * npdf(d1) * sigma / (2 * sq) - r * K * disc * ncdf(d2)
      : -S * npdf(d1) * sigma / (2 * sq) + r * K * disc * ncdf(-d2)) / 365; // al giorno
    return { price, delta, gamma, vega, theta };
  }
  // payoff a scadenza di una gamba: { kind: 'call'|'put'|'stock', side: 1|-1, K, prem, qty }
  function legPayoff(leg, S) {
    const q = leg.qty || 1;
    if (leg.kind === 'stock') return leg.side * (S - leg.K) * q;
    const iv = leg.kind === 'call' ? Math.max(0, S - leg.K) : Math.max(0, leg.K - S);
    return leg.side * (iv - leg.prem) * q;
  }

  /* --- formattazione (usa I18N) --- */
  const pct = (x, d) => isFinite(x) ? `${I18N.num(x * 100, d == null ? 1 : d)}%` : '—';
  const fx = (x, d) => isFinite(x) ? I18N.num(x, d == null ? 2 : d) : '—';
  const eur = (x, d) => isFinite(x) ? I18N.money(x, d) : '—';
  const mln = x => isFinite(x) ? `${I18N.num(x, 1)} M€` : '—';

  window.Fin = { pct, fx, eur, mln, sum, mean, stdev, dcf, wacc, capm, bondPrice, bondStats, ytm, portStats, frontier2, cloud3, sharpe, gauss, simReturns, equity, maxDrawdown, riskStats, ncdf, bs, legPayoff };
})();
