// ============================================
// DESK COURSE · LABS
// Small interactive models placed inside lessons with
// <div class="lab" data-lab="name"></div>. Everything is computed live.
// Relies on fundamentals.js: normCdf, normPdf, blackScholes, mulberry32,
// gaussian, simulate, slider, bindSliders, metric, obChart, lineDs, OB.
// ============================================

(function () {
  const C = {
    blue: '#1c5fae', red: '#c91f28', green: '#00784a', violet: '#7a3ea0',
    ochre: '#c98a00', orange: '#e8730f', sky: '#4a9ad8', magenta: '#b5177d',
    brown: '#7b3b1e', grey: '#94a3b8', ink: '#15181f'
  };
  const N = x => normCdf(x);
  const n = x => normPdf(x);
  const f2 = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '—');
  const pct = (v, d = 1) => (Number.isFinite(v) ? (v * 100).toFixed(d) + '%' : '—');
  let uid = 0;

  const LABS = {};

  // ---------- shared helpers ----------
  function frame(el, title, inner, note) {
    el.innerHTML = `
      <div class="lab-head"><span class="lab-tag"><i data-lucide="flask-conical"></i> Lab</span><h3 class="lab-title">${title}</h3></div>
      ${inner}
      ${note ? `<p class="lab-note">${note}</p>` : ''}`;
  }
  const canvas = id => `<div class="chart-container lab-chart"><canvas id="${id}X"></canvas></div>`;
  const controls = html => `<div class="ob-controls">${html}</div>`;
  const metrics = id => `<div class="ob-metrics" id="${id}"></div>`;
  const setHtml = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  const v = id => parseFloat(document.getElementById(id).value);
  const sel = id => document.getElementById(id).value;
  const chart = (key, id, ds, opts) => obChart('c_' + key, id + 'X', 'line', ds, opts);
  const pts = (xs, f) => xs.map(x => ({ x, y: f(x) }));
  const grid = (a, b, steps) => Array.from({ length: steps + 1 }, (_, i) => a + (b - a) * i / steps);
  const select = (id, options, label) => `
    <label class="ob-slider"><span>${label}</span>
      <select id="${id}" class="filter-select">${options.map(([val, txt]) => `<option value="${val}">${txt}</option>`).join('')}</select>
    </label>`;
  const button = (id, icon, text, cls = 'btn-secondary') =>
    `<button type="button" class="btn ${cls} btn-sm" id="${id}"><i data-lucide="${icon}"></i> ${text}</button>`;
  const toolbar = html => `<div class="ob-chart-toolbar lab-toolbar">${html}</div>`;
  const on = (id, ev, fn) => { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn); };

  function bsCall(S, K, T, r, q, s) { return blackScholes(S, K, T, r, q, s).call.price; }
  function bsPut(S, K, T, r, q, s) { return blackScholes(S, K, T, r, q, s).put.price; }
  function d12(S, K, T, r, q, s) {
    const d1 = (Math.log(S / K) + (r - q + 0.5 * s * s) * T) / (s * Math.sqrt(T));
    return [d1, d1 - s * Math.sqrt(T)];
  }
  function black(F, K, T, s) { // undiscounted Black call
    if (K <= 0) return F - K;
    const sd = s * Math.sqrt(T);
    const d1 = (Math.log(F / K) + 0.5 * sd * sd) / sd;
    return F * N(d1) - K * N(d1 - sd);
  }
  function solve3(A, b) { // Gaussian elimination, 3x3
    const M = A.map((row, i) => [...row, b[i]]);
    for (let c = 0; c < 3; c++) {
      let p = c;
      for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]];
      for (let r = 0; r < 3; r++) {
        if (r === c) continue;
        const f = M[r][c] / M[c][c];
        for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k];
      }
    }
    return M.map((row, i) => row[3] / row[i]);
  }
  function regress(X, Y) { // least squares of Y on (1, X, X^2)
    const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
    X.forEach((x, i) => {
      const f = [1, x, x * x];
      for (let r = 0; r < 3; r++) { b[r] += f[r] * Y[i]; for (let c = 0; c < 3; c++) A[r][c] += f[r] * f[c]; }
    });
    return solve3(A, b);
  }

  // ============================================
  // PART I
  // ============================================
  LABS['cg-note'] = (el, id) => {
    frame(el, 'Build a capital-guaranteed note',
      controls(
        slider(id + 'r', 'Zero-coupon rate (issuer funding)', 0, 6, 0.1, 3, '%') +
        slider(id + 'n', 'Maturity', 1, 10, 1, 5, ' y') +
        slider(id + 'x', 'Price of the ATM call, % of nominal', 5, 40, 0.5, 18, '%') +
        slider(id + 'g', 'Capital guaranteed', 80, 100, 1, 100, '%')
      ) + metrics(id + 'm') + canvas(id + 'c'),
      'Higher rates or a longer maturity make the zero-coupon cheaper and the option budget larger. Guaranteeing 90% instead of 100% frees more budget still. The client gives up the dividends and the downside below the guarantee.');
    const draw = () => {
      const r = v(id + 'r') / 100, nY = v(id + 'n'), X = v(id + 'x'), G = v(id + 'g');
      const zc = G / Math.pow(1 + r, nY), budget = 100 - zc, part = budget / X;
      setHtml(id + 'm',
        metric('Zero-coupon', f2(zc) + '%') + metric('Option budget', f2(budget) + '%') +
        metric('Participation', pct(part, 0), part >= 1 ? 'up' : ''));
      const xs = grid(-60, 80, 70);
      chart(id, id + 'c', [
        lineDs('Note at maturity', pts(xs, p => G + part * Math.max(p, 0)), C.blue),
        lineDs('Holding the index', pts(xs, p => 100 + p), C.grey, { dash: [5, 4] })
      ], { xTitle: 'Index performance (%)', yTitle: 'Redemption (% of nominal)', xMin: -60, xMax: 80, xDecimals: 0 });
    };
    bindSliders([id + 'r', id + 'n', id + 'x', id + 'g'], draw);
    draw();
  };

  LABS['payoffs'] = (el, id) => {
    frame(el, 'The four elementary profiles',
      controls(
        select(id + 'p', [['lc', 'Long call'], ['sc', 'Short call'], ['lp', 'Long put'], ['sp', 'Short put']], 'Position') +
        slider(id + 'k', 'Strike', 80, 120, 1, 100, '') +
        slider(id + 'q', 'Premium', 0, 20, 0.5, 6, '')
      ) + metrics(id + 'm') + canvas(id + 'c'));
    const draw = () => {
      const p = sel(id + 'p'), K = v(id + 'k'), prem = v(id + 'q');
      const call = p[1] === 'c', sign = p[0] === 'l' ? 1 : -1;
      const pay = S => sign * ((call ? Math.max(S - K, 0) : Math.max(K - S, 0)) - prem);
      const be = call ? K + prem : K - prem;
      const maxG = sign > 0 ? (call ? 'unlimited' : f2(K - prem)) : f2(prem);
      const maxL = sign > 0 ? f2(prem) : (call ? 'unlimited' : f2(K - prem));
      setHtml(id + 'm', metric('Break-even', f2(be, 1)) + metric('Max gain', maxG, 'up') + metric('Max loss', maxL, 'down'));
      const xs = grid(50, 150, 100);
      chart(id, id + 'c', [
        lineDs('P&L at expiry', pts(xs, pay), sign > 0 ? C.blue : C.red, { fill: true }),
        lineDs('_zero', [{ x: 50, y: 0 }, { x: 150, y: 0 }], C.grey, { width: 1, dash: [4, 4] })
      ], { xTitle: 'Spot at expiry', yTitle: 'P&L', xMin: 50, xMax: 150 });
    };
    on(id + 'p', 'change', draw);
    bindSliders([id + 'k', id + 'q'], draw);
    draw();
  };

  LABS['put-time-value'] = (el, id) => {
    frame(el, 'Negative time value of a deep ITM European put',
      controls(
        slider(id + 'r', 'Rate r', 0, 10, 0.25, 5, '%') +
        slider(id + 's', 'Volatility', 5, 60, 1, 20, '%') +
        slider(id + 't', 'Time to expiry', 0.1, 5, 0.1, 2, ' y')
      ) + metrics(id + 'm') + canvas(id + 'c'),
      'The put starts at \\(Ke^{-r(T-t)}\\) when the spot is zero and crosses the intrinsic value at \\(S^*\\). Left of \\(S^*\\) the European put is worth less than exercising, which an American holder would do. Set r to zero and the crossing disappears.');
    const K = 100;
    const draw = () => {
      const r = v(id + 'r') / 100, s = v(id + 's') / 100, T = v(id + 't');
      const P = S => (S <= 0 ? K * Math.exp(-r * T) : bsPut(S, K, T, r, 0, s));
      let star = null;
      if (r > 0) {
        let a = 1e-6, b = K;
        for (let i = 0; i < 60; i++) { const m = (a + b) / 2; (P(m) - (K - m) < 0) ? (a = m) : (b = m); }
        star = (a + b) / 2;
      }
      setHtml(id + 'm',
        metric('Put at S = 0', f2(K * Math.exp(-r * T))) +
        metric('Crossing S*', star ? f2(star) : 'none (r = 0)') +
        metric('Time value at S = 50', f2(P(50) - 50), P(50) - 50 < 0 ? 'down' : 'up'));
      const xs = grid(0, 160, 80);
      chart(id, id + 'c', [
        lineDs('European put', pts(xs, P), C.blue),
        lineDs('Intrinsic K − S', pts(xs, S => Math.max(K - S, 0)), C.grey, { dash: [5, 4] })
      ], { xTitle: 'Spot', yTitle: 'Value', xMin: 0, xMax: 160, yMin: 0 });
    };
    bindSliders([id + 'r', id + 's', id + 't'], draw);
    draw();
  };

  LABS['forward'] = (el, id) => {
    frame(el, 'Forward price by cash and carry',
      controls(
        slider(id + 'S', 'Spot', 50, 150, 1, 100, '') +
        slider(id + 'r', 'Rate r', 0, 8, 0.1, 3, '%') +
        slider(id + 'd', 'Dividend yield D', 0, 8, 0.1, 2, '%') +
        slider(id + 'p', 'Repo', 0, 3, 0.05, 0.5, '%') +
        slider(id + 't', 'Maturity', 0, 10, 0.25, 5, ' y')
      ) + metrics(id + 'm') + canvas(id + 'c'));
    const draw = () => {
      const S = v(id + 'S'), r = v(id + 'r') / 100, D = v(id + 'd') / 100, rp = v(id + 'p') / 100, T = v(id + 't');
      const F = t => S * Math.exp((r - D - rp) * t);
      setHtml(id + 'm', metric('Forward', f2(F(T))) + metric('Basis F − S', f2(F(T) - S), F(T) >= S ? 'up' : 'down') + metric('Carry r − D − repo', pct(r - D - rp, 2)));
      const xs = grid(0, 10, 40);
      chart(id, id + 'c', [
        lineDs('Forward curve', pts(xs, F), C.red),
        lineDs('Spot', [{ x: 0, y: S }, { x: 10, y: S }], C.grey, { width: 1, dash: [4, 4] }),
        lineDs('_T', [{ x: T, y: F(T) }], C.ink, { points: 6, showLine: false })
      ], { xTitle: 'Maturity (years)', yTitle: 'Price', xMin: 0, xMax: 10 });
    };
    bindSliders([id + 'S', id + 'r', id + 'd', id + 'p', id + 't'], draw);
    draw();
  };

  // ============================================
  // PART II
  // ============================================
  LABS['gbm'] = (el, id) => {
    let seed = 11;
    frame(el, 'Geometric Brownian motion',
      controls(slider(id + 'mu', 'Drift μ', -10, 20, 1, 8, '%') + slider(id + 's', 'Volatility σ', 5, 80, 1, 30, '%')) +
      toolbar(button(id + 'b', 'shuffle', 'New paths')) + metrics(id + 'm') + canvas(id + 'c'),
      'The mean of \\(S_T\\) is \\(S_0e^{\\mu T}\\), but the median is \\(S_0e^{(\\mu - \\sigma^2/2)T}\\): with high volatility most paths end below the mean, pulled up by a few large winners. That gap is the \\(-\\tfrac12\\sigma^2\\) of Itô.');
    const draw = () => {
      const mu = v(id + 'mu') / 100, s = v(id + 's') / 100;
      const rand = mulberry32(seed);
      const paths = Array.from({ length: 14 }, () => simulate(rand, { T: 1, steps: 126, vol: s, r: mu }));
      const r2 = mulberry32(seed + 999);
      const ends = Array.from({ length: 6000 }, () => 100 * Math.exp((mu - 0.5 * s * s) + s * gaussian(r2))).sort((a, b) => a - b);
      const mean = ends.reduce((a, b) => a + b, 0) / ends.length;
      setHtml(id + 'm',
        metric('Mean S_T (sim)', f2(mean), '', 'theory ' + f2(100 * Math.exp(mu))) +
        metric('Median S_T (sim)', f2(ends[3000]), '', 'theory ' + f2(100 * Math.exp(mu - 0.5 * s * s))) +
        metric('P(S_T < 100)', pct(ends.filter(x => x < 100).length / ends.length, 0)));
      chart(id, id + 'c', paths.map((p, i) => lineDs('_p' + i, p.map((y, k) => ({ x: k / 126, y })), OB.PATH_COLORS[i % 5], { width: 1.4 })),
        { xTitle: 'Time (years)', yTitle: 'Price', xMin: 0, xMax: 1 });
    };
    bindSliders([id + 'mu', id + 's'], draw);
    on(id + 'b', 'click', () => { seed++; draw(); });
    draw();
  };

  LABS['bs-pricer'] = (el, id) => {
    frame(el, 'Black-Scholes pricer',
      controls(
        slider(id + 'S', 'Spot S', 50, 150, 1, 100, '') + slider(id + 'K', 'Strike K', 50, 150, 1, 100, '') +
        slider(id + 'T', 'Maturity T', 0.05, 3, 0.05, 1, ' y') + slider(id + 'r', 'Rate r', 0, 10, 0.25, 5, '%') +
        slider(id + 'q', 'Dividend yield q', 0, 8, 0.25, 0, '%') + slider(id + 's', 'Volatility σ', 5, 80, 1, 20, '%')
      ) + metrics(id + 'm') + canvas(id + 'c'),
      'Defaults give the textbook 10.45 call. The parity line checks \\(C - P = Se^{-qT} - Ke^{-rT}\\) to the cent.');
    const draw = () => {
      const S = v(id + 'S'), K = v(id + 'K'), T = v(id + 'T'), r = v(id + 'r') / 100, q = v(id + 'q') / 100, s = v(id + 's') / 100;
      const b = blackScholes(S, K, T, r, q, s);
      const [d1, d2] = d12(S, K, T, r, q, s);
      setHtml(id + 'm',
        metric('Call', f2(b.call.price), 'up') + metric('Put', f2(b.put.price), 'down') +
        metric('d1 / d2', f2(d1, 3) + ' / ' + f2(d2, 3)) + metric('N(d1) / N(d2)', f2(N(d1), 3) + ' / ' + f2(N(d2), 3)) +
        metric('C − P', f2(b.call.price - b.put.price), '', 'Se^{-qT} − Ke^{-rT} = ' + f2(S * Math.exp(-q * T) - K * Math.exp(-r * T))));
      const xs = grid(40, 160, 60);
      chart(id, id + 'c', [
        lineDs('Call', pts(xs, x => bsCall(x, K, T, r, q, s)), C.blue),
        lineDs('Put', pts(xs, x => bsPut(x, K, T, r, q, s)), C.red),
        lineDs('_payoff c', pts(xs, x => Math.max(x - K, 0)), C.grey, { width: 1, dash: [4, 4] }),
        lineDs('_payoff p', pts(xs, x => Math.max(K - x, 0)), C.grey, { width: 1, dash: [4, 4] }),
        lineDs('_spot', [{ x: S, y: b.call.price }, { x: S, y: b.put.price }], C.ink, { points: 5, showLine: false })
      ], { xTitle: 'Spot', yTitle: 'Value', xMin: 40, xMax: 160, yMin: 0 });
    };
    bindSliders(['S', 'K', 'T', 'r', 'q', 's'].map(k => id + k), draw);
    draw();
  };

  function crr(type, Nn, S = 100, K = 100, T = 1, r = 0.05, s = 0.2) {
    const dt = T / Nn, u = Math.exp(s * Math.sqrt(dt)), d = 1 / u;
    const p = (Math.exp(r * dt) - d) / (u - d), df = Math.exp(-r * dt);
    const call = type === 'ec';
    const am = type === 'ap';
    let V = Array.from({ length: Nn + 1 }, (_, j) => {
      const ST = S * Math.pow(u, j) * Math.pow(d, Nn - j);
      return call ? Math.max(ST - K, 0) : Math.max(K - ST, 0);
    });
    for (let i = Nn - 1; i >= 0; i--) {
      for (let j = 0; j <= i; j++) {
        let val = df * (p * V[j + 1] + (1 - p) * V[j]);
        if (am) val = Math.max(val, K - S * Math.pow(u, j) * Math.pow(d, i - j));
        V[j] = val;
      }
    }
    return V[0];
  }

  LABS['binomial'] = (el, id) => {
    frame(el, 'Cox-Ross-Rubinstein tree',
      controls(
        select(id + 'k', [['ec', 'European call'], ['ep', 'European put'], ['ap', 'American put']], 'Option') +
        slider(id + 'n', 'Number of steps N', 1, 300, 1, 50, '')
      ) + metrics(id + 'm') + canvas(id + 'c'),
      'S = K = 100, T = 1, r = 5%, σ = 20%, with \\(u = e^{\\sigma\\sqrt{\\Delta t}}\\), \\(d = 1/u\\) and \\(p = (e^{r\\Delta t} - d)/(u - d)\\). The tree oscillates around Black-Scholes and converges like 1/N. For the American put, compare it with the European price: the gap is the early-exercise premium.');
    let cache = {};
    const draw = () => {
      const k = sel(id + 'k'), Nn = v(id + 'n');
      if (!cache[k]) cache[k] = Array.from({ length: 150 }, (_, i) => ({ x: i + 1, y: crr(k, i + 1) }));
      const bs = blackScholes(100, 100, 1, 0.05, 0, 0.2);
      const ref = k === 'ec' ? bs.call.price : bs.put.price;
      const tree = crr(k, Nn);
      setHtml(id + 'm',
        metric('Tree price', f2(tree, 4)) +
        metric(k === 'ap' ? 'European put (BS)' : 'Black-Scholes', f2(ref, 4)) +
        metric(k === 'ap' ? 'Early-exercise premium' : 'Error', f2(tree - ref, 4)));
      chart(id, id + 'c', [
        lineDs('Tree price vs N', cache[k], C.violet, { width: 1.5 }),
        lineDs(k === 'ap' ? 'European put (BS)' : 'Black-Scholes', [{ x: 1, y: ref }, { x: 150, y: ref }], C.grey, { width: 1, dash: [4, 4] })
      ], { xTitle: 'Steps N', yTitle: 'Price', xMin: 1, xMax: 150, xDecimals: 0, yDecimals: 4 });
    };
    on(id + 'k', 'change', draw);
    bindSliders([id + 'n'], draw);
    draw();
  };

  function greek(type, g, S, K, T, r, q, s) {
    const [d1, d2] = d12(S, K, T, r, q, s);
    const eq = Math.exp(-q * T), er = Math.exp(-r * T), sq = Math.sqrt(T);
    const call = type === 'call';
    switch (g) {
      case 'price': return call ? S * eq * N(d1) - K * er * N(d2) : K * er * N(-d2) - S * eq * N(-d1);
      case 'delta': return call ? eq * N(d1) : eq * (N(d1) - 1);
      case 'gamma': return eq * n(d1) / (S * s * sq);
      case 'vega': return S * eq * n(d1) * sq / 100;
      case 'theta': {
        const common = -S * eq * n(d1) * s / (2 * sq);
        return (call ? common + q * S * eq * N(d1) - r * K * er * N(d2) : common - q * S * eq * N(-d1) + r * K * er * N(-d2)) / 365;
      }
      case 'rho': return (call ? K * T * er * N(d2) : -K * T * er * N(-d2)) / 100;
    }
    return 0;
  }

  LABS['greeks'] = (el, id) => {
    frame(el, 'Greeks across spot and time',
      controls(
        select(id + 'g', [['delta', 'Delta'], ['gamma', 'Gamma'], ['vega', 'Vega (per vol point)'], ['theta', 'Theta (per day)'], ['rho', 'Rho (per 1% rate)'], ['price', 'Price']], 'Greek') +
        select(id + 't', [['call', 'Call'], ['put', 'Put']], 'Option') +
        slider(id + 's', 'Volatility', 5, 60, 1, 20, '%') + slider(id + 'r', 'Rate', 0, 8, 0.25, 3, '%')
      ) + canvas(id + 'c'),
      'Strike 100. As expiry approaches, gamma and theta concentrate around the strike and delta turns into a step. Vega does the opposite: long-dated options carry the most.');
    const draw = () => {
      const g = sel(id + 'g'), t = sel(id + 't'), s = v(id + 's') / 100, r = v(id + 'r') / 100;
      const xs = grid(50, 150, 100);
      const T = [[1, '1 year', C.blue], [0.25, '3 months', C.violet], [1 / 52, '1 week', C.red]];
      chart(id, id + 'c', T.map(([tt, lab, col]) => lineDs(lab, pts(xs, x => greek(t, g, x, 100, tt, r, 0, s)), col)),
        { xTitle: 'Spot', yTitle: g, xMin: 50, xMax: 150, yDecimals: 4 });
    };
    on(id + 'g', 'change', draw); on(id + 't', 'change', draw);
    bindSliders([id + 's', id + 'r'], draw);
    draw();
  };

  LABS['breakeven'] = (el, id) => {
    frame(el, 'Gamma against theta: the break-even move',
      controls(
        slider(id + 'S', 'Spot', 50, 200, 1, 100, '') + slider(id + 's', 'Implied volatility', 5, 80, 1, 20, '%') +
        slider(id + 'd', 'Holding period', 1, 20, 1, 1, ' d')
      ) + metrics(id + 'm') + canvas(id + 'c'),
      'Long an ATM 6-month option, delta-hedged, zero rates. With r = 0, Black-Scholes gives \\(\\theta = -\\tfrac12\\sigma^2S^2\\Gamma\\) exactly, so the P&L \\(\\tfrac12\\Gamma\\Delta S^2 + \\theta\\Delta t\\) crosses zero at \\(\\Delta S = \\pm S\\sigma\\sqrt{\\Delta t}\\) (252 business days a year).');
    const draw = () => {
      const S = v(id + 'S'), s = v(id + 's') / 100, days = v(id + 'd'), T = 0.5;
      const [d1] = d12(S, S, T, 0, 0, s);
      const G = n(d1) / (S * s * Math.sqrt(T));
      const th = -0.5 * s * s * S * S * G;
      const dt = days / 252, be = S * s * Math.sqrt(dt);
      setHtml(id + 'm',
        metric('Gamma', f2(G, 4)) + metric('Theta over the period', f2(th * dt, 3), 'down') +
        metric('Break-even move', '±' + f2(be), '', pct(be / S, 2) + ' of spot'));
      const xs = grid(-3 * be, 3 * be, 80);
      chart(id, id + 'c', [
        lineDs('P&L of the hedged long option', pts(xs, x => 0.5 * G * x * x + th * dt), C.blue, { fill: true }),
        lineDs('_zero', [{ x: -3 * be, y: 0 }, { x: 3 * be, y: 0 }], C.grey, { width: 1, dash: [4, 4] }),
        lineDs('Break-even', [{ x: -be, y: 0 }, { x: be, y: 0 }], C.red, { points: 6, showLine: false })
      ], { xTitle: 'Spot move ΔS', yTitle: 'P&L', xMin: -3 * be, xMax: 3 * be, yDecimals: 3 });
    };
    bindSliders([id + 'S', id + 's', id + 'd'], draw);
    draw();
  };

  LABS['delta-hedge'] = (el, id) => {
    let seed = 3;
    frame(el, 'Sell a call, hedge it daily',
      controls(slider(id + 'rv', 'Realised volatility', 10, 50, 1, 28, '%')) +
      toolbar(button(id + 'b', 'shuffle', 'New path') + button(id + 'x', 'layers', 'Run 300 paths')) +
      metrics(id + 'm') + canvas(id + 'c'),
      'Short a 1-year call struck at 110, sold at 30% implied, spot 100, zero rates, rehedged daily at the implied vol. With realised below implied the average P&L is positive, yet single paths can lose: the P&L is \\(\\sum\\tfrac12\\Gamma S^2(\\sigma_{imp}^2 - r_t^2)\\), weighted by the dollar gamma along the path.');
    const K = 110, iv = 0.3, T = 1, steps = 252;
    function run(rand, rv) {
      const dt = T / steps;
      let S = 100;
      const prem = bsCall(S, K, T, 0, 0, iv);
      let delta = blackScholes(S, K, T, 0, 0, iv).call.delta;
      let cash = prem - delta * S;
      const pnl = [{ x: 0, y: 0 }], spot = [{ x: 0, y: S }];
      let sumsq = 0;
      for (let i = 1; i <= steps; i++) {
        const S1 = S * Math.exp(-0.5 * rv * rv * dt + rv * Math.sqrt(dt) * gaussian(rand));
        sumsq += Math.log(S1 / S) ** 2;
        S = S1;
        const tau = T - i * dt;
        const val = tau > 1e-9 ? bsCall(S, K, tau, 0, 0, iv) : Math.max(S - K, 0);
        pnl.push({ x: i * dt, y: cash + delta * S - val });
        spot.push({ x: i * dt, y: S });
        if (tau > 1e-9) {
          const nd = blackScholes(S, K, tau, 0, 0, iv).call.delta;
          cash -= (nd - delta) * S;
          delta = nd;
        }
      }
      return { pnl, spot, final: pnl[pnl.length - 1].y, real: Math.sqrt(sumsq / T), prem };
    }
    let batch = '';
    const draw = () => {
      const rv = v(id + 'rv') / 100;
      const res = run(mulberry32(seed), rv);
      setHtml(id + 'm',
        metric('Premium received', f2(res.prem)) + metric('Final P&L', f2(res.final), res.final >= 0 ? 'up' : 'down') +
        metric('Realised vol on this path', pct(res.real)) + batch);
      chart(id, id + 'c', [lineDs('Hedged P&L', res.pnl, C.blue, { fill: true })],
        { xTitle: 'Time (years)', yTitle: 'P&L per share', xMin: 0, xMax: 1 });
    };
    bindSliders([id + 'rv'], () => { batch = ''; draw(); });
    on(id + 'b', 'click', () => { seed++; draw(); });
    on(id + 'x', 'click', () => {
      const rv = v(id + 'rv') / 100, rand = mulberry32(seed * 7 + 1);
      const fin = Array.from({ length: 300 }, () => run(rand, rv).final);
      const mean = fin.reduce((a, b) => a + b, 0) / fin.length;
      const sd = Math.sqrt(fin.reduce((a, b) => a + (b - mean) ** 2, 0) / fin.length);
      batch = metric('300 paths: mean P&L', f2(mean), mean >= 0 ? 'up' : 'down', 'sd ' + f2(sd) + ', ' + pct(fin.filter(x => x > 0).length / 300, 0) + ' positive');
      draw();
    });
    draw();
  };

  LABS['newton'] = (el, id) => {
    frame(el, 'Implied volatility by Newton-Raphson',
      controls(
        slider(id + 'p', 'Market call price', 2, 30, 0.05, 10.45, '') +
        slider(id + 'g', 'Initial guess σ₀', 5, 150, 1, 60, '%')
      ) + `<div class="table-scroll"><table class="c-table num lab-table" id="${id}t"></table></div>` + canvas(id + 'c'),
      'S = K = 100, T = 1, r = 5%. Each step follows the tangent, whose slope is the vega. Convergence is quadratic: the number of correct digits roughly doubles each iteration.');
    const S = 100, K = 100, T = 1, r = 0.05;
    const price = s => bsCall(S, K, T, r, 0, s);
    const vega = s => { const [d1] = d12(S, K, T, r, 0, s); return S * n(d1) * Math.sqrt(T); };
    const draw = () => {
      const target = v(id + 'p');
      let s = v(id + 'g') / 100;
      const rows = [], marks = [];
      for (let i = 0; i < 7; i++) {
        const c = price(s), err = c - target;
        rows.push(`<tr><td>${i}</td><td>${pct(s, 4)}</td><td>${f2(c, 5)}</td><td>${err.toExponential(2)}</td></tr>`);
        marks.push({ x: s * 100, y: c });
        if (Math.abs(err) < 1e-10) break;
        s = Math.max(0.005, s - err / vega(s));
      }
      setHtml(id + 't', `<thead><tr><th>n</th><th>σₙ</th><th>C(σₙ)</th><th>C(σₙ) − C</th></tr></thead><tbody>${rows.join('')}</tbody>`);
      const xs = grid(1, 150, 75);
      chart(id, id + 'c', [
        lineDs('C(σ)', pts(xs, x => price(x / 100)), C.violet),
        lineDs('Market price', [{ x: 1, y: target }, { x: 150, y: target }], C.grey, { width: 1, dash: [4, 4] }),
        lineDs('Iterates', marks, C.red, { points: 5, width: 1, dash: [2, 3] })
      ], { xTitle: 'Volatility (%)', yTitle: 'Call price', xMin: 0, xMax: 150 });
    };
    bindSliders([id + 'p', id + 'g'], draw);
    draw();
  };

  function smileVol(k, T, atm, skew, curv) {
    return Math.max(0.02, atm - skew * k / Math.sqrt(T) + curv * k * k / Math.sqrt(T));
  }

  LABS['smile'] = (el, id) => {
    frame(el, 'Smile and skew across maturities',
      controls(
        slider(id + 'a', 'ATM volatility', 10, 50, 1, 22, '%') + slider(id + 'k', 'Skew', 0, 40, 1, 15, '') +
        slider(id + 'c', 'Convexity', 0, 100, 1, 25, '')
      ) + metrics(id + 'm') + canvas(id + 'c'),
      'A stylised equity surface: vol falls with the strike (skew) and curves up on the wings (smile). Both scale like \\(1/\\sqrt T\\), so short maturities are steeper, as the lesson explains with the short-gamma argument.');
    const draw = () => {
      const atm = v(id + 'a') / 100, sk = v(id + 'k') / 100, cv = v(id + 'c') / 100;
      const ks = grid(60, 140, 80);
      const T = [[0.25, '3 months', C.red], [1, '1 year', C.violet], [3, '3 years', C.blue]];
      const at1 = m => smileVol(Math.log(m / 100), 1, atm, sk, cv);
      setHtml(id + 'm', metric('1y vol at 90%', pct(at1(90))) + metric('1y vol at 110%', pct(at1(110))) + metric('1y skew 90 − 110', f2((at1(90) - at1(110)) * 100, 1) + ' pts'));
      chart(id, id + 'c', T.map(([t, lab, col]) => lineDs(lab, pts(ks, K => smileVol(Math.log(K / 100), t, atm, sk, cv) * 100), col)),
        { xTitle: 'Strike (% of forward)', yTitle: 'Implied vol (%)', xMin: 60, xMax: 140 });
    };
    bindSliders([id + 'a', id + 'k', id + 'c'], draw);
    draw();
  };

  const PRESETS = {
    bull: [['C', 1, 90], ['C', -1, 110]],
    bear: [['P', 1, 110], ['P', -1, 90]],
    straddle: [['C', 1, 100], ['P', 1, 100]],
    strangle: [['C', 1, 110], ['P', 1, 90]],
    butterfly: [['C', 1, 90], ['C', -2, 100], ['C', 1, 110]],
    condor: [['C', -1, 80], ['C', 1, 95], ['C', 1, 105], ['C', -1, 120]],
    collar: [['S', 1, 0], ['P', 1, 90], ['C', -1, 110]],
    rr: [['P', -1, 90], ['C', 1, 110]]
  };

  LABS['builder'] = (el, id) => {
    let legs = PRESETS.bull.map(l => [...l]);
    frame(el, 'Strategy builder',
      `<div class="lab-chips" id="${id}p">
        ${[['bull', 'Bull call spread'], ['bear', 'Bear put spread'], ['straddle', 'Straddle'], ['strangle', 'Strangle'], ['butterfly', 'Butterfly'], ['condor', 'Short condor'], ['collar', 'Collar'], ['rr', 'Risk reversal']]
          .map(([k, t]) => `<button type="button" class="topic-chip" data-p="${k}">${t}</button>`).join('')}
      </div>
      <div id="${id}l" class="lab-legs"></div>
      ${toolbar(button(id + 'a', 'plus', 'Add a leg'))}
      ${metrics(id + 'm')}${canvas(id + 'c')}`,
      'Slopes add up: each long call adds +1 above its strike, each long put −1 below it, the underlying +1 everywhere. Value today uses σ 20%, 6 months, r 2%.');
    const value = (S, T) => legs.reduce((a, [t, q, K]) => {
      if (t === 'S') return a + q * S;
      if (T <= 0) return a + q * (t === 'C' ? Math.max(S - K, 0) : Math.max(K - S, 0));
      return a + q * (t === 'C' ? bsCall(S, K, T, 0.02, 0, 0.2) : bsPut(S, K, T, 0.02, 0, 0.2));
    }, 0);
    const renderLegs = () => {
      setHtml(id + 'l', legs.map(([t, q, K], i) => `
        <div class="lab-leg" data-i="${i}">
          <input type="number" class="search-input" value="${q}" step="1" aria-label="Quantity" data-f="q">
          <select class="filter-select" data-f="t" aria-label="Instrument">
            <option value="C"${t === 'C' ? ' selected' : ''}>Call</option><option value="P"${t === 'P' ? ' selected' : ''}>Put</option><option value="S"${t === 'S' ? ' selected' : ''}>Underlying</option>
          </select>
          <label class="lab-leg-k"${t === 'S' ? ' hidden' : ''}>K <input type="number" class="search-input" value="${K}" step="5" min="1" aria-label="Strike" data-f="K"></label>
          <button type="button" class="lab-leg-x" aria-label="Remove leg"><i data-lucide="x"></i></button>
        </div>`).join(''));
      document.querySelectorAll(`#${id}l .lab-leg`).forEach(row => {
        const i = +row.dataset.i;
        row.querySelectorAll('[data-f]').forEach(inp => inp.addEventListener('change', () => {
          const f = inp.dataset.f;
          if (f === 'q') legs[i][1] = parseFloat(inp.value) || 0;
          if (f === 'K') legs[i][2] = Math.max(1, parseFloat(inp.value) || 100);
          if (f === 't') { legs[i][0] = inp.value; if (inp.value !== 'S' && !legs[i][2]) legs[i][2] = 100; renderLegs(); }
          draw();
        }));
        row.querySelector('.lab-leg-x').addEventListener('click', () => { legs.splice(i, 1); renderLegs(); draw(); });
      });
      if (typeof lucide !== 'undefined') lucide.createIcons({ attrs: { 'stroke-width': 2 } });
    };
    const draw = () => {
      const xs = grid(50, 150, 100);
      const ks = [...new Set(legs.filter(l => l[0] !== 'S').map(l => l[2]))].sort((a, b) => a - b);
      const cuts = [50, ...ks, 150];
      const slopes = cuts.slice(0, -1).map((a, i) => {
        const b = cuts[i + 1], m1 = a + (b - a) * 0.25, m2 = a + (b - a) * 0.75;
        return Math.round((value(m2, 0) - value(m1, 0)) / (m2 - m1) * 100) / 100;
      });
      setHtml(id + 'm',
        metric('Cost today', f2(value(100, 0.5) - (legs.some(l => l[0] === 'S') ? 0 : 0))) +
        metric('Slopes by region', slopes.map(s => (s > 0 ? '+' : '') + s).join(' | ')));
      chart(id, id + 'c', [
        lineDs('Payoff at maturity', pts(xs, x => value(x, 0)), C.blue),
        lineDs('Value today', pts(xs, x => value(x, 0.5)), C.violet, { dash: [5, 4], width: 2 })
      ], { xTitle: 'Spot', yTitle: 'Value', xMin: 50, xMax: 150 });
    };
    document.querySelectorAll(`#${id}p [data-p]`).forEach(b => b.addEventListener('click', () => {
      legs = PRESETS[b.dataset.p].map(l => [...l]);
      document.querySelectorAll(`#${id}p [data-p]`).forEach(x => x.classList.toggle('active', x === b));
      renderLegs(); draw();
    }));
    on(id + 'a', 'click', () => { legs.push(['C', 1, 100]); renderLegs(); draw(); });
    document.querySelector(`#${id}p [data-p="bull"]`).classList.add('active');
    renderLegs(); draw();
  };

  LABS['cppi'] = (el, id) => {
    let seed = 5;
    frame(el, 'CPPI on a five-year horizon',
      controls(
        slider(id + 'm', 'Multiplier 1/PM', 1, 8, 0.5, 4, '') + slider(id + 'f', 'Guaranteed level at maturity', 70, 100, 1, 90, '%') +
        slider(id + 's', 'Volatility of the risky asset', 5, 50, 1, 20, '%')
      ) + toolbar(button(id + 'b', 'shuffle', 'New path')) + metrics(id + 'm2') + canvas(id + 'c'),
      'Daily rebalancing, risky drift 6%, safe rate 2%, exposure capped at 100% of the NAV. The fund buys after rises and sells after falls. A fall larger than 1/multiplier in one day breaks the floor: that is the gap risk the bank keeps.');
    const draw = () => {
      const m = v(id + 'm'), fl = v(id + 'f'), s = v(id + 's') / 100;
      const T = 5, steps = 252 * T, dt = 1 / 252, r = 0.02, mu = 0.06;
      const rand = mulberry32(seed);
      let nav = 100, risky = 100, gaps = 0, minCush = Infinity;
      const NAV = [{ x: 0, y: nav }], RL = [], RISK = [{ x: 0, y: 100 }];
      for (let i = 0; i <= steps; i++) {
        const t = i * dt, floor = fl * Math.exp(-r * (T - t));
        if (i % 5 === 0) RL.push({ x: t, y: floor });
        if (i === steps) break;
        const cushion = Math.max(nav - floor, 0);
        minCush = Math.min(minCush, cushion);
        const E = Math.min(m * cushion, nav);
        const ret = Math.exp((mu - 0.5 * s * s) * dt + s * Math.sqrt(dt) * gaussian(rand)) - 1;
        risky *= 1 + ret;
        nav = E * (1 + ret) + (nav - E) * Math.exp(r * dt);
        if (nav < fl * Math.exp(-r * (T - t - dt))) gaps++;
        if (i % 5 === 4) { NAV.push({ x: t + dt, y: nav }); RISK.push({ x: t + dt, y: risky }); }
      }
      setHtml(id + 'm2',
        metric('Final NAV', f2(nav), nav >= fl ? 'up' : 'down') + metric('Risky asset', f2(risky)) +
        metric('Days below the floor', String(gaps), gaps ? 'down' : ''));
      chart(id, id + 'c', [
        lineDs('CPPI NAV', NAV, C.ochre),
        lineDs('Floor RL(t)', RL, C.ink, { dash: [5, 4], width: 1.5 }),
        lineDs('Risky asset', RISK, C.grey, { width: 1.5 })
      ], { xTitle: 'Years', yTitle: 'Value', xMin: 0, xMax: 5 });
    };
    bindSliders([id + 'm', id + 'f', id + 's'], draw);
    on(id + 'b', 'click', () => { seed++; draw(); });
    draw();
  };

  LABS['collar'] = (el, id) => {
    frame(el, 'Collar on 1,000 shares bought at 72',
      controls(
        slider(id + 'p', 'Put strike (bought)', 60, 72, 0.5, 70, '') + slider(id + 'c', 'Call strike (sold)', 72, 90, 0.5, 75, '') +
        slider(id + 's', 'Volatility', 10, 50, 1, 25, '%') + slider(id + 't', 'Maturity', 0.25, 1, 0.05, 0.5, ' y')
      ) + metrics(id + 'm') + canvas(id + 'c'),
      'The book\'s example uses a 70 put and a 75 call at zero net cost. Move the strikes to see the trade-off: a higher floor costs upside. A positive net cost means you pay for the protection.');
    const draw = () => {
      const Kp = v(id + 'p'), Kc = v(id + 'c'), s = v(id + 's') / 100, T = v(id + 't'), r = 0.02, S0 = 72, q = 1000;
      const net = (bsPut(S0, Kp, T, r, 0, s) - bsCall(S0, Kc, T, r, 0, s)) * q;
      const pnl = S => (S - S0) * q + (Math.max(Kp - S, 0) - Math.max(S - Kc, 0)) * q - net;
      setHtml(id + 'm',
        metric('Net premium', '$' + f2(net, 0), net > 0 ? 'down' : 'up') + metric('Max loss', '$' + f2(pnl(0), 0), 'down') +
        metric('Max gain', '$' + f2(pnl(200), 0), 'up'));
      const xs = grid(50, 95, 90);
      chart(id, id + 'c', [
        lineDs('Shares + collar', pts(xs, pnl), C.violet),
        lineDs('Shares alone', pts(xs, S => (S - S0) * q), C.grey, { dash: [5, 4] })
      ], { xTitle: 'Share price at maturity', yTitle: 'P&L ($)', xMin: 50, xMax: 95, yDecimals: 0 });
    };
    bindSliders([id + 'p', id + 'c', id + 's', id + 't'], draw);
    draw();
  };

  // ============================================
  // PART III
  // ============================================
  function digit(S, K, T, r, D, s, put) {
    const [, d2] = d12(S, K, T, r, D, s);
    const c = Math.exp(-r * T) * N(d2);
    return put ? Math.exp(-r * T) - c : c;
  }

  LABS['digital-spread'] = (el, id) => {
    frame(el, 'A digital is a tight call spread',
      controls(slider(id + 'h', 'Call-spread width K₂ − K₁', 0.5, 20, 0.5, 6, '') + slider(id + 't', 'Time to expiry', 0.02, 2, 0.02, 0.5, ' y')) +
      metrics(id + 'm') + canvas(id + 'c') + canvas(id + 'd'),
      'Strike 100, σ 20%, r 2%. The call spread \\((C_{K_1} - C_{K_2})/h\\) converges to the digital as \\(h \\to 0\\). Its delta is capped, while the digital\'s delta explodes at the strike near expiry. That is why desks hedge digitals as call spreads (the gap).');
    const draw = () => {
      const h = v(id + 'h'), T = v(id + 't'), r = 0.02, s = 0.2, K1 = 100 - h / 2, K2 = 100 + h / 2;
      const cs = S => (bsCall(S, K1, T, r, 0, s) - bsCall(S, K2, T, r, 0, s)) / h;
      const dg = S => digit(S, 100, T, r, 0, s);
      const del = f => S => (f(S + 0.01) - f(S - 0.01)) / 0.02;
      const xs = grid(70, 130, 120);
      const maxD = xs.reduce((m, x) => Math.max(m, del(dg)(x)), 0), maxC = xs.reduce((m, x) => Math.max(m, del(cs)(x)), 0);
      setHtml(id + 'm', metric('Digital at 100', f2(dg(100), 4)) + metric('Spread / h at 100', f2(cs(100), 4)) +
        metric('Max delta', f2(maxD, 3) + ' vs ' + f2(maxC, 3), '', 'digital vs spread'));
      chart(id, id + 'c', [
        lineDs('Digital call', pts(xs, dg), C.orange),
        lineDs('Call spread / h', pts(xs, cs), C.blue, { dash: [5, 4] })
      ], { xTitle: 'Spot', yTitle: 'Value', xMin: 70, xMax: 130, yDecimals: 4 });
      chart(id + 'd', id + 'd', [
        lineDs('Digital delta', pts(xs, del(dg)), C.orange),
        lineDs('Call-spread delta', pts(xs, del(cs)), C.blue, { dash: [5, 4] })
      ], { xTitle: 'Spot', yTitle: 'Delta', xMin: 70, xMax: 130, yDecimals: 4 });
    };
    bindSliders([id + 'h', id + 't'], draw);
    draw();
  };

  function digitGreek(g, S, K, T, r, D, s, put) {
    const [d1, d2] = d12(S, K, T, r, D, s);
    const er = Math.exp(-r * T), sq = Math.sqrt(T), sign = put ? -1 : 1;
    switch (g) {
      case 'price': return digit(S, K, T, r, D, s, put);
      case 'delta': return sign * er * n(d2) / (s * S * sq);
      case 'gamma': return -sign * er * d1 * n(d2) / (s * s * S * S * T);
      case 'vega': return -sign * er * n(d2) * (sq + d2 / s) / 100;
      case 'theta': return (r * (put ? er * (1 - N(d2)) : er * N(d2)) + sign * er * n(d2) * (d1 / (2 * T) - (r - D) / (s * sq))) / 365;
    }
    return 0;
  }

  LABS['digital-greeks'] = (el, id) => {
    frame(el, 'Digital Greeks from the table',
      controls(
        select(id + 'g', [['price', 'Value'], ['delta', 'Delta'], ['gamma', 'Gamma'], ['vega', 'Vega (per vol point)'], ['theta', 'Theta ∂V/∂t (per day)']], 'Greek') +
        select(id + 't', [['c', 'Binary call'], ['p', 'Binary put']], 'Option') +
        slider(id + 's', 'Volatility', 5, 60, 1, 20, '%')
      ) + canvas(id + 'c'),
      'Strike 100, r 2%, no dividend. Delta is a bell (the vanilla gamma, up to S/K). Gamma and vega change sign at the strike, and every Greek sharpens as expiry nears.');
    const draw = () => {
      const g = sel(id + 'g'), put = sel(id + 't') === 'p', s = v(id + 's') / 100;
      const xs = grid(60, 140, 160);
      const T = [[1, '1 year', C.blue], [0.25, '3 months', C.violet], [0.04, '2 weeks', C.orange]];
      chart(id, id + 'c', T.map(([t, lab, col]) => lineDs(lab, pts(xs, x => digitGreek(g, x, 100, t, 0.02, 0, s, put)), col)),
        { xTitle: 'Spot', yTitle: g, xMin: 60, xMax: 140, yDecimals: 5 });
    };
    on(id + 'g', 'change', draw); on(id + 't', 'change', draw);
    bindSliders([id + 's'], draw);
    draw();
  };

  // ---------- Longstaff-Schwartz, the 8-path example ----------
  const LSM_PATHS = [
    [1, 1.09, 1.08, 1.34], [1, 1.16, 1.26, 1.54], [1, 1.22, 1.07, 1.03], [1, 0.93, 0.97, 0.92],
    [1, 1.11, 1.56, 1.52], [1, 0.76, 0.77, 0.90], [1, 0.92, 0.84, 1.01], [1, 0.88, 1.22, 1.34]
  ];
  function lsmSteps() {
    const K = 1.1, df = Math.exp(-0.06);
    let cf = LSM_PATHS.map(p => ({ t: 3, v: Math.max(K - p[3], 0) }));
    const steps = [{ t: 3, cf: cf.map(c => ({ ...c })) }];
    for (const t of [2, 1]) {
      const itm = LSM_PATHS.map((p, i) => i).filter(i => K - LSM_PATHS[i][t] > 0);
      const X = itm.map(i => LSM_PATHS[i][t]);
      const Y = itm.map(i => cf[i].v * Math.pow(df, cf[i].t - t));
      const beta = regress(X, Y);
      const rows = itm.map((i, k) => {
        const ex = K - X[k], cont = beta[0] + beta[1] * X[k] + beta[2] * X[k] * X[k];
        return { i, x: X[k], y: Y[k], ex, cont, exercise: ex > cont };
      });
      rows.forEach(r => { if (r.exercise) cf[r.i] = { t, v: r.ex }; });
      steps.push({ t, beta, rows, cf: cf.map(c => ({ ...c })) });
    }
    const us = cf.reduce((a, c) => a + c.v * Math.pow(df, c.t), 0) / 8;
    const eu = LSM_PATHS.reduce((a, p) => a + Math.max(K - p[3], 0), 0) * Math.pow(df, 3) / 8;
    return { steps, us, eu };
  }

  LABS['lsm'] = (el, id) => {
    const R = lsmSteps();
    let step = 0;
    frame(el, 'Run Longstaff-Schwartz by hand',
      `<ol class="lab-stepper" id="${id}s">
        ${['Paths', 't = 3', 't = 2', 't = 1', 'Price'].map((s, i) => `<li><button type="button" data-i="${i}">${s}</button></li>`).join('')}
      </ol>
      <div class="lab-step-text" id="${id}x"></div>
      <div class="table-scroll"><table class="c-table num lab-table" id="${id}t"></table></div>
      ${canvas(id + 'c')}
      ${toolbar(button(id + 'p', 'arrow-left', 'Back') + button(id + 'n', 'arrow-right', 'Next step', 'btn-primary'))}`,
      'American put, K = 1.10, r = 6%, exercise at t = 1, 2, 3. The regression uses (1, X, X²) on in-the-money paths only; every coefficient is recomputed here.');
    const K = 1.1;
    const fmtb = b => `\\(\\mathbb{E}[Y\\mid X] = ${b[0].toFixed(3)} ${b[1] >= 0 ? '+' : '-'} ${Math.abs(b[1]).toFixed(3)}X ${b[2] >= 0 ? '+' : '-'} ${Math.abs(b[2]).toFixed(3)}X^2\\)`;
    const cfTable = cf => `<thead><tr><th>Path</th><th>t = 1</th><th>t = 2</th><th>t = 3</th></tr></thead><tbody>${cf.map((c, i) =>
      `<tr><td>${i + 1}</td>${[1, 2, 3].map(t => `<td${c.t === t && c.v > 0 ? ' class="hit"' : ''}>${c.t === t && c.v > 0 ? c.v.toFixed(2) : '0'}</td>`).join('')}</tr>`).join('')}</tbody>`;
    const draw = () => {
      document.querySelectorAll(`#${id}s button`).forEach(b => b.classList.toggle('active', +b.dataset.i === step));
      document.getElementById(id + 'p').disabled = step === 0;
      document.getElementById(id + 'n').disabled = step === 4;
      const x = document.getElementById(id + 'x');
      let datasets = [], opts = {};
      if (step === 0) {
        x.innerHTML = '<p>Eight risk-neutral paths of the stock. The put pays \\((1.10 - S)^+\\) when exercised. Work backwards from maturity.</p>';
        setHtml(id + 't', `<thead><tr><th>Path</th><th>t = 0</th><th>t = 1</th><th>t = 2</th><th>t = 3</th></tr></thead><tbody>${LSM_PATHS.map((p, i) => `<tr><td>${i + 1}</td>${p.map(v => `<td>${v.toFixed(2)}</td>`).join('')}</tr>`).join('')}</tbody>`);
        datasets = LSM_PATHS.map((p, i) => lineDs('_p' + i, p.map((y, t) => ({ x: t, y })), OB.PATH_COLORS[i % 5], { width: 1.6, points: 3 }));
        datasets.push(lineDs('Strike 1.10', [{ x: 0, y: K }, { x: 3, y: K }], C.ink, { width: 1, dash: [4, 4] }));
        opts = { xTitle: 'Time', yTitle: 'Stock price', xMin: 0, xMax: 3, xDecimals: 0 };
      } else if (step === 1) {
        x.innerHTML = '<p>At maturity the holder exercises whenever the put is in the money. These are the cash flows of a European put.</p>';
        setHtml(id + 't', cfTable(R.steps[0].cf));
        datasets = [lineDs('Payoff at t = 3', LSM_PATHS.map((p, i) => ({ x: i + 1, y: Math.max(K - p[3], 0) })), C.orange, { points: 5, showLine: false })];
        opts = { xTitle: 'Path', yTitle: 'Cash flow', xMin: 0.5, xMax: 8.5, xDecimals: 0 };
      } else if (step === 2 || step === 3) {
        const s = R.steps[step - 1], t = s.t;
        x.innerHTML = `<p>At t = ${t}, regress the discounted future cash flows Y on the price X, in-the-money paths only: ${fmtb(s.beta)}. Exercise where the exercise value beats the fitted continuation value.</p>`;
        setHtml(id + 't', `<thead><tr><th>Path</th><th>X</th><th>Y</th><th>Exercise</th><th>Continuation</th><th>Decision</th></tr></thead><tbody>${s.rows.map(r =>
          `<tr${r.exercise ? ' class="hit-row"' : ''}><td>${r.i + 1}</td><td>${r.x.toFixed(2)}</td><td>${r.y.toFixed(4)}</td><td>${r.ex.toFixed(2)}</td><td>${r.cont.toFixed(4)}</td><td>${r.exercise ? 'exercise' : 'continue'}</td></tr>`).join('')}</tbody>`);
        const xs = grid(0.7, 1.1, 40);
        datasets = [
          lineDs('Y (discounted realised flows)', s.rows.map(r => ({ x: r.x, y: r.y })), C.blue, { points: 6, showLine: false }),
          lineDs('Fitted continuation', pts(xs, X => s.beta[0] + s.beta[1] * X + s.beta[2] * X * X), C.violet),
          lineDs('Exercise value 1.10 − X', pts(xs, X => K - X), C.orange, { dash: [5, 4] })
        ];
        opts = { xTitle: 'Stock price X at t = ' + t, yTitle: 'Value', xMin: 0.7, xMax: 1.1 };
      } else {
        x.innerHTML = `<p>Final stopping rule: each path keeps its first optimal exercise. Discount each cash flow to 0 and average:</p>
          <p class="lab-big">American \\(\\approx ${R.us.toFixed(4)}\\) &nbsp;·&nbsp; European \\(\\approx ${R.eu.toFixed(4)}\\)</p>`;
        setHtml(id + 't', cfTable(R.steps[2].cf));
        datasets = [
          lineDs('Exercise time per path', R.steps[2].cf.map((c, i) => ({ x: i + 1, y: c.v > 0 ? c.t : 0 })), C.red, { points: 7, showLine: false })
        ];
        opts = { xTitle: 'Path', yTitle: 'Exercise date (0 = never)', xMin: 0.5, xMax: 8.5, yMin: 0, yMax: 3.5, xDecimals: 0 };
      }
      if (window.renderMathInElement) renderMathInElement(x, { delimiters: [{ left: '\\(', right: '\\)', display: false }], throwOnError: false });
      chart(id, id + 'c', datasets, opts);
    };
    document.querySelectorAll(`#${id}s button`).forEach(b => b.addEventListener('click', () => { step = +b.dataset.i; draw(); }));
    on(id + 'p', 'click', () => { step = Math.max(0, step - 1); draw(); });
    on(id + 'n', 'click', () => { step = Math.min(4, step + 1); draw(); });
    draw();
  };

  // Down-and-in put, H < K, continuous monitoring (Hull / Reiner-Rubinstein)
  function putDI(S, K, H, T, r, s) {
    if (S <= H) return bsPut(S, K, T, r, 0, s);
    const sq = s * Math.sqrt(T), lam = (r + s * s / 2) / (s * s);
    const x1 = Math.log(S / H) / sq + lam * sq;
    const y = Math.log(H * H / (S * K)) / sq + lam * sq;
    const y1 = Math.log(H / S) / sq + lam * sq;
    const er = Math.exp(-r * T), a = Math.pow(H / S, 2 * lam), b = Math.pow(H / S, 2 * lam - 2);
    return -S * N(-x1) + K * er * N(-x1 + sq) + S * a * (N(y) - N(y1)) - K * er * b * (N(y - sq) - N(y1 - sq));
  }
  // Up-and-in call, H > K (Hull), no dividend
  function callUI(S, K, H, T, r, s) {
    if (S >= H) return bsCall(S, K, T, r, 0, s);
    const sq = s * Math.sqrt(T), lam = (r + s * s / 2) / (s * s);
    const x1 = Math.log(S / H) / sq + lam * sq;
    const y = Math.log(H * H / (S * K)) / sq + lam * sq;
    const y1 = Math.log(H / S) / sq + lam * sq;
    const er = Math.exp(-r * T);
    return S * N(x1) - K * er * N(x1 - sq) - S * Math.pow(H / S, 2 * lam) * (N(-y) - N(-y1)) +
      K * er * Math.pow(H / S, 2 * lam - 2) * (N(-y + sq) - N(-y1 + sq));
  }
  const callUO = (S, K, H, T, r, s) => (S >= H ? 0 : Math.max(0, bsCall(S, K, T, r, 0, s) - callUI(S, K, H, T, r, s)));

  LABS['autocall-vega'] = (el, id) => {
    frame(el, 'Vega of the down-and-in put the desk is long',
      controls(
        slider(id + 'h', 'PDI barrier', 50, 80, 1, 60, '%') + slider(id + 't', 'Maturity', 1, 8, 0.5, 5, ' y') +
        slider(id + 's', 'Volatility', 10, 40, 1, 25, '%')
      ) + canvas(id + 'c'),
      'ATM PDI with a continuously monitored barrier, closed form, r 1%. As spot falls, vega rises (negative vanna), peaks, then collapses toward the barrier. After a 10-point vol rise the curve drops where the barrier is likely to be hit (negative vomma). The dotted line is an 80% put of the same notional, the usual vega hedge. The autocall trigger, which also lowers vega near the recall level, is not modelled here.');
    const draw = () => {
      const H = v(id + 'h'), T = v(id + 't'), s = v(id + 's') / 100, r = 0.01;
      const vega = (f, x, vol) => (f(x, vol + 0.005) - f(x, vol - 0.005)) / 1;
      const pdi = (x, vol) => putDI(x, 100, H, T, r, vol);
      const p80 = (x, vol) => bsPut(x, 80, T, r, 0, vol);
      const xs = grid(H + 0.5, 130, 90);
      chart(id, id + 'c', [
        lineDs(`PDI vega, σ ${Math.round(s * 100)}%`, pts(xs, x => vega(pdi, x, s)), C.orange),
        lineDs(`PDI vega, σ ${Math.round(s * 100) + 10}%`, pts(xs, x => vega(pdi, x, s + 0.1)), C.magenta, { dash: [6, 4] }),
        lineDs('80% put vega', pts(xs, x => vega(p80, x, s)), C.grey, { dash: [2, 3], width: 2 })
      ], { xTitle: 'Spot (% of initial)', yTitle: 'Vega (per vol point)', xMin: H, xMax: 130, yMin: 0, yDecimals: 3 });
    };
    bindSliders([id + 'h', id + 't', id + 's'], draw);
    draw();
  };

  const BARRIERS = {
    cdo: ['Down-and-out call', 'call', 'down', 'out'], cuo: ['Up-and-out call', 'call', 'up', 'out'],
    cdi: ['Down-and-in call', 'call', 'down', 'in'], cui: ['Up-and-in call', 'call', 'up', 'in'],
    puo: ['Up-and-out put', 'put', 'up', 'out'], pdo: ['Down-and-out put', 'put', 'down', 'out'],
    pui: ['Up-and-in put', 'put', 'up', 'in'], pdi: ['Down-and-in put', 'put', 'down', 'in']
  };

  LABS['barrier-payoff'] = (el, id) => {
    let seed = 21;
    frame(el, 'Knock-in, knock-out on a simulated path',
      controls(
        select(id + 'y', Object.entries(BARRIERS).map(([k, b]) => [k, b[0]]), 'Barrier option') +
        slider(id + 'k', 'Strike', 70, 130, 1, 100, '') + slider(id + 'h', 'Barrier', 60, 140, 1, 80, '')
      ) + toolbar(button(id + 'b', 'shuffle', 'New path') + button(id + 'x', 'calculator', 'Check in + out = vanilla')) +
      metrics(id + 'm') + canvas(id + 'c'),
      'Spot 100, 1 year, σ 25%, r 2%, daily monitoring. The parity check prices the option, its twin (in ↔ out) and the vanilla on the same 4,000 Monte Carlo paths.');
    let check = '';
    const draw = () => {
      const [name, kind, dir, io] = BARRIERS[sel(id + 'y')];
      const K = v(id + 'k'), H = v(id + 'h');
      const path = simulate(mulberry32(seed), { T: 1, steps: 252, vol: 0.25, r: 0.02 });
      const valid = dir === 'down' ? H < 100 : H > 100;
      const touched = path.some(x => (dir === 'down' ? x <= H : x >= H));
      const ST = path[path.length - 1];
      const van = kind === 'call' ? Math.max(ST - K, 0) : Math.max(K - ST, 0);
      const alive = io === 'out' ? !touched : touched;
      setHtml(id + 'm', valid
        ? metric('Barrier touched', touched ? 'yes' : 'no', touched ? 'down' : '') + metric('Option alive at expiry', alive ? 'yes' : 'no') +
          metric('Payoff', f2(alive ? van : 0), alive && van > 0 ? 'up' : '') + check
        : metric('Barrier', `move it ${dir === 'down' ? 'below' : 'above'} the spot (100) for a ${dir} option`, 'down'));
      chart(id, id + 'c', [
        lineDs('Path', path.map((y, i) => ({ x: i / 252, y })), C.blue, { width: 1.8 }),
        lineDs('Barrier', [{ x: 0, y: H }, { x: 1, y: H }], C.red, { width: 2, dash: [6, 4] }),
        lineDs('Strike', [{ x: 0, y: K }, { x: 1, y: K }], C.grey, { width: 1, dash: [3, 3] })
      ], { xTitle: 'Time (years)', yTitle: name, xMin: 0, xMax: 1 });
    };
    on(id + 'y', 'change', () => {
      const dir = BARRIERS[sel(id + 'y')][2];
      const h = document.getElementById(id + 'h');
      h.value = dir === 'down' ? 80 : 120;
      document.getElementById(id + 'hVal').textContent = h.value;
      check = ''; draw();
    });
    bindSliders([id + 'k', id + 'h'], () => { check = ''; draw(); });
    on(id + 'b', 'click', () => { seed++; draw(); });
    on(id + 'x', 'click', () => {
      const [, kind, dir] = BARRIERS[sel(id + 'y')];
      const K = v(id + 'k'), H = v(id + 'h'), rand = mulberry32(99), df = Math.exp(-0.02);
      let inn = 0, out = 0, van = 0;
      for (let p = 0; p < 4000; p++) {
        const path = simulate(rand, { T: 1, steps: 252, vol: 0.25, r: 0.02 });
        const touched = path.some(x => (dir === 'down' ? x <= H : x >= H));
        const ST = path[252], pay = kind === 'call' ? Math.max(ST - K, 0) : Math.max(K - ST, 0);
        van += pay; touched ? (inn += pay) : (out += pay);
      }
      check = metric('In + out', f2(df * (inn + out) / 4000), '', 'in ' + f2(df * inn / 4000) + ' + out ' + f2(df * out / 4000)) +
        metric('Vanilla (MC / BS)', f2(df * van / 4000) + ' / ' + f2(kind === 'call' ? bsCall(100, K, 1, 0.02, 0, 0.25) : bsPut(100, K, 1, 0.02, 0, 0.25)));
      draw();
    });
    draw();
  };

  LABS['cuo-greeks'] = (el, id) => {
    frame(el, 'Up-and-out call near its barrier',
      controls(
        select(id + 'g', [['price', 'Value'], ['delta', 'Delta'], ['vega', 'Vega (per vol point)']], 'Show') +
        slider(id + 'h', 'Barrier H', 105, 170, 1, 130, '') + slider(id + 't', 'Maturity', 0.1, 2, 0.05, 1, ' y') +
        slider(id + 's', 'Volatility', 10, 50, 1, 25, '%')
      ) + canvas(id + 'c'),
      'Strike 100, r 2%, \\(C_{UO} = C - C_{UI}\\) with the closed form above. Near the barrier the delta and the vega turn negative: a rise, or more volatility, brings the knock-out closer.');
    const draw = () => {
      const g = sel(id + 'g'), H = v(id + 'h'), T = v(id + 't'), s = v(id + 's') / 100, r = 0.02;
      const uo = (x, vol = s) => callUO(x, 100, H, T, r, vol);
      const va = (x, vol = s) => bsCall(x, 100, T, r, 0, vol);
      const f = g === 'price' ? (fn => x => fn(x))
        : g === 'delta' ? (fn => x => (fn(x + 0.05) - fn(x - 0.05)) / 0.1)
          : (fn => x => (fn(x, s + 0.005) - fn(x, s - 0.005)));
      const xs = grid(60, H - 0.1, 120);
      chart(id, id + 'c', [
        lineDs('Up-and-out call', pts(xs, f(uo)), C.orange),
        lineDs('Vanilla call', pts(xs, f(va)), C.grey, { dash: [5, 4] }),
        lineDs('_zero', [{ x: 60, y: 0 }, { x: H, y: 0 }], C.grey, { width: 1, dash: [2, 3] })
      ], { xTitle: 'Spot', yTitle: g, xMin: 60, xMax: H, yDecimals: 3 });
    };
    on(id + 'g', 'change', draw);
    bindSliders([id + 'h', id + 't', id + 's'], draw);
    draw();
  };

  const CORR = [
    ['Worst-of call', String.raw`\(P = \max\left(\min_i\frac{S_{i,T}}{S_{i,0}} - K,\ 0\right)\)`, 'long',
      'Long correlation. With low correlation one stock is likely to lag and set the minimum. When the stocks move together, the worst performs like the others.'],
    ['Best-of call', String.raw`\(P = \max\left(\max_i\frac{S_{i,T}}{S_{i,0}} - K,\ 0\right)\)`, 'short',
      'Short correlation. Diversity helps: with low correlation the chance that at least one stock rallies is higher.'],
    ['Basket call', String.raw`\(P = \max\left(\text{AVG}_i\frac{S_{i,T}}{S_{i,0}} - K,\ 0\right)\)`, 'long',
      'Long correlation. Basket variance is \\(\\sum w_iw_j\\rho_{ij}\\sigma_i\\sigma_j\\): it rises with correlation, and so does the call.'],
    ['Call dispersion', String.raw`\(P = \tfrac13\sum_i\max\left(\frac{S_{i,T}}{S_{i,0}} - K, 0\right) - \max\left(\tfrac13\sum_i\frac{S_{i,T}}{S_{i,0}} - K, 0\right)\)`, 'short',
      'Short correlation. The single-stock calls do not depend on correlation, and you are short the basket call, which is long correlation.']
  ];

  LABS['correlation'] = (el, id) => {
    el.classList.add('lab');
    frame(el, 'Correlation signs: call it, then check it',
      `<div class="corr-cards">${CORR.map(([t, f], i) => `
        <div class="corr-card" data-i="${i}">
          <h4>${t}</h4><p class="corr-f">${f}</p>
          <div class="corr-btns">
            <button type="button" class="btn btn-secondary btn-sm" data-a="long">Long correlation</button>
            <button type="button" class="btn btn-secondary btn-sm" data-a="short">Short correlation</button>
          </div>
          <p class="corr-why" hidden></p>
        </div>`).join('')}</div>
      <h4 class="lab-sub">Check with Monte Carlo</h4>
      <p class="lab-note">Three stocks, σ 25%, 1 year, r = 0, strike 100%. Prices in % of notional, all on the same random numbers. A rising line means long correlation.</p>
      ${canvas(id + 'c')}`);
    el.querySelectorAll('.corr-card').forEach(card => {
      const [, , ans, why] = CORR[+card.dataset.i];
      card.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
        card.querySelectorAll('[data-a]').forEach(x => { x.disabled = true; if (x.dataset.a === ans) x.classList.add('is-right'); });
        if (b.dataset.a !== ans) b.classList.add('is-wrong');
        const w = card.querySelector('.corr-why');
        w.hidden = false;
        w.innerHTML = `<strong>${b.dataset.a === ans ? 'Right.' : 'No.'}</strong> ${why}`;
        if (window.renderMathInElement) renderMathInElement(w, { delimiters: [{ left: '\\(', right: '\\)', display: false }], throwOnError: false });
        if (b.dataset.a === ans && window.SP) SP.addXp(2, true);
      }));
    });
    const rand = mulberry32(17), M = 5000;
    const Z = Array.from({ length: M }, () => [gaussian(rand), gaussian(rand), gaussian(rand), gaussian(rand)]);
    const rhos = grid(0, 0.95, 19);
    const res = rhos.map(rho => {
      const acc = [0, 0, 0, 0];
      Z.forEach(z => {
        const p = [0, 1, 2].map(i => Math.exp(-0.5 * 0.0625 + 0.25 * (Math.sqrt(rho) * z[3] + Math.sqrt(1 - rho) * z[i])));
        const avg = (p[0] + p[1] + p[2]) / 3;
        acc[0] += Math.max(Math.min(...p) - 1, 0);
        acc[1] += Math.max(Math.max(...p) - 1, 0);
        acc[2] += Math.max(avg - 1, 0);
        acc[3] += (Math.max(p[0] - 1, 0) + Math.max(p[1] - 1, 0) + Math.max(p[2] - 1, 0)) / 3 - Math.max(avg - 1, 0);
      });
      return acc.map(a => a / M);
    });
    const cols = [C.red, C.blue, C.violet, C.orange];
    chart(id, id + 'c', CORR.map(([t], k) => lineDs(t, rhos.map((r, i) => ({ x: r, y: 100 * res[i][k] })), cols[k])),
      { xTitle: 'Correlation ρ', yTitle: 'Price (% of notional)', xMin: 0, xMax: 0.95, yMin: 0, xDecimals: 2, yDecimals: 2 });
  };

  // ============================================
  // PART IV
  // ============================================
  LABS['varswap'] = (el, id) => {
    frame(el, 'Variance swap against volatility swap',
      controls(slider(id + 'k', 'Strike (vol points)', 10, 40, 0.5, 24, '') + slider(id + 'n', 'Vega notional', 50, 200, 10, 100, 'k$')) +
      metrics(id + 'm') + canvas(id + 'c'),
      'Same vega notional for both, \\(M_{var} = \\text{Vega notional}/(2K)\\). They agree to first order at the strike. Away from it the variance payoff is above: it gains more and loses less.');
    const draw = () => {
      const K = v(id + 'k'), VN = v(id + 'n') * 1000, M = VN / (2 * K);
      const xs = grid(5, 50, 90);
      setHtml(id + 'm', metric('Variance notional', '$' + f2(M, 0), '', 'per variance point') +
        metric(`Realised ${K + 6}`, '$' + f2(M * ((K + 6) ** 2 - K * K) / 1000, 0) + 'k', 'up', 'vol swap $' + f2(VN * 6 / 1000, 0) + 'k') +
        metric(`Realised ${K - 6}`, '$' + f2(M * ((K - 6) ** 2 - K * K) / 1000, 0) + 'k', 'down', 'vol swap −$' + f2(VN * 6 / 1000, 0) + 'k'));
      chart(id, id + 'c', [
        lineDs('Variance swap', pts(xs, s => M * (s * s - K * K) / 1e6), C.magenta),
        lineDs('Volatility swap', pts(xs, s => VN * (s - K) / 1e6), C.blue, { dash: [5, 4] })
      ], { xTitle: 'Realised volatility', yTitle: 'Payoff ($m)', xMin: 5, xMax: 50, yDecimals: 3 });
    };
    bindSliders([id + 'k', id + 'n'], draw);
    draw();
  };

  LABS['log-strip'] = (el, id) => {
    frame(el, 'The 1/K² strip, and why the var strike sits above ATM',
      controls(
        slider(id + 'd', 'Strike spacing ΔK', 2, 25, 1, 10, '') + slider(id + 'a', 'ATM volatility', 10, 40, 1, 20, '%') +
        slider(id + 'k', 'Skew', 0, 40, 1, 0, '')
      ) + metrics(id + 'm') + canvas(id + 'c'),
      'Left: the payoff \\(\\frac2T\\left(\\frac{S_T - F}{F} - \\ln\\frac{S_T}{F}\\right)\\) and its replication with OTM puts and calls weighted \\(2\\Delta K/(TK^2)\\), F = 100, T = 1, r = 0. The metrics price the fair variance strike from the full strip with the chosen skew: with no skew it equals ATM vol, with skew it rises.');
    const F = 100, T = 1;
    const draw = () => {
      const dK = v(id + 'd'), atm = v(id + 'a') / 100, sk = v(id + 'k') / 100;
      const strikes = [];
      for (let K = dK; K <= 400; K += dK) strikes.push(K);
      const target = S => (2 / T) * ((S - F) / F - Math.log(S / F));
      const rep = S => strikes.reduce((a, K) => {
        const w = 2 * dK / (T * K * K) * (Math.abs(K - F) < 1e-9 ? 0.5 : 1);
        if (K < F) return a + w * Math.max(K - S, 0);
        if (K > F) return a + w * Math.max(S - K, 0);
        return a + w * Math.abs(S - K);
      }, 0);
      const vol = K => Math.max(0.03, atm - sk * Math.log(K / F));
      let integ = 0;
      for (let K = 1; K <= 500; K += 0.5) {
        const pr = K < F ? bsPut(F, K, T, 0, 0, vol(K)) : bsCall(F, K, T, 0, 0, vol(K));
        integ += pr / (K * K) * 0.5;
      }
      const kvar = Math.sqrt((2 / T) * integ);
      setHtml(id + 'm', metric('Fair variance strike', pct(kvar, 2)) + metric('ATM vol', pct(atm, 2)) + metric('Vol at 90% strike', pct(vol(90), 2)));
      const xs = grid(30, 200, 170);
      chart(id, id + 'c', [
        lineDs('Target payoff', pts(xs, target), C.magenta),
        lineDs('Option strip', pts(xs, rep), C.blue, { dash: [5, 4], width: 2 })
      ], { xTitle: 'S at maturity', yTitle: 'Payoff', xMin: 30, xMax: 200, yDecimals: 3 });
    };
    bindSliders([id + 'd', id + 'a', id + 'k'], draw);
    draw();
  };

  function expSqrt(m, d, nu) {
    if (d <= 0) return Math.sqrt(Math.max(m, 0));
    let s = 0;
    for (let x = -8; x <= 8; x += 0.01) s += Math.sqrt(m + d * Math.exp(-nu * nu / 2 + nu * x)) * n(x) * 0.01;
    return s;
  }

  LABS['volswap'] = (el, id) => {
    frame(el, 'Vol swap strike by moment matching',
      controls(
        slider(id + 'v', 'Variance strike (vol pts)', 10, 50, 0.5, 25, '') +
        slider(id + 'w', 'Std dev of realised variance', 0, 150, 5, 60, '% of mean') +
        slider(id + 'm', 'Known (past) share m', 0, 90, 5, 0, '% of mean')
      ) + metrics(id + 'mm') + canvas(id + 'c'),
      '\\(\\Sigma^2 \\approx m + d\\,e^{-\\nu^2/2 + \\nu N}\\) with \\(d = \\mathbb{E}\\Sigma^2 - m\\) and \\(\\nu^2 = \\ln(1 + \\text{Var}\\,\\Sigma^2/d^2)\\). The expectation of the square root is integrated numerically. The past part m damps the convexity: a seasoned swap has less uncertainty left.');
    const draw = () => {
      const sv = v(id + 'v'), E = sv * sv, sd = v(id + 'w') / 100 * E, m = v(id + 'm') / 100 * E;
      const vol = w => {
        const d = E - m, sdv = w / 100 * E;
        const nu = d > 0 ? Math.sqrt(Math.log(1 + (sdv * sdv) / (d * d))) : 0;
        return expSqrt(m, d, nu);
      };
      const k = vol(v(id + 'w'));
      setHtml(id + 'mm', metric('√E[Σ²] (var strike)', f2(sv)) + metric('E[√Σ²] (vol strike)', f2(k)) + metric('Convexity adjustment', f2(sv - k) + ' pts', 'down'));
      const xs = grid(0, 150, 30);
      chart(id, id + 'c', [
        lineDs('Vol swap strike', pts(xs, vol), C.blue),
        lineDs('Variance strike in vol', [{ x: 0, y: sv }, { x: 150, y: sv }], C.magenta, { dash: [5, 4] })
      ], { xTitle: 'Std dev of realised variance (% of mean)', yTitle: 'Strike (vol points)', xMin: 0, xMax: 150 });
    };
    bindSliders([id + 'v', id + 'w', id + 'm'], draw);
    draw();
  };

  LABS['breeden'] = (el, id) => {
    frame(el, 'Density from call prices (Breeden-Litzenberger)',
      controls(slider(id + 'a', 'ATM volatility', 10, 40, 1, 20, '%') + slider(id + 'k', 'Skew', 0, 60, 1, 20, '') + slider(id + 't', 'Maturity', 0.25, 3, 0.25, 1, ' y')) +
      metrics(id + 'm') + canvas(id + 'c'),
      'Call prices from a skewed smile, differentiated twice in the strike with a butterfly of width 0.5: \\(f(K) \\approx [C(K + h) - 2C(K) + C(K - h)]/h^2\\), r = 0. Skew fattens the left tail and thins the right one. Push it far enough and the density turns negative: the smile then admits a butterfly arbitrage.');
    const F = 100;
    const draw = () => {
      const atm = v(id + 'a') / 100, sk = v(id + 'k') / 100, T = v(id + 't');
      const vol = K => Math.max(0.02, atm - sk * Math.log(K / F) / Math.sqrt(T));
      const Cs = K => bsCall(F, K, T, 0, 0, vol(K));
      const Cf = K => bsCall(F, K, T, 0, 0, atm);
      const h = 0.5;
      const dens = c => K => (c(K + h) - 2 * c(K) + c(K - h)) / (h * h);
      const ks = grid(20, 220, 400);
      const fs = ks.map(dens(Cs));
      let mass = 0, mean = 0, left = 0, leftF = 0, minF = Infinity;
      ks.forEach((K, i) => {
        const w = 0.5; mass += fs[i] * w; mean += K * fs[i] * w; minF = Math.min(minF, fs[i]);
        if (K < 80) { left += fs[i] * w; leftF += dens(Cf)(K) * w; }
      });
      setHtml(id + 'm', metric('Total mass', f2(mass, 3)) + metric('Mean', f2(mean, 2), '', 'forward 100') +
        metric('P(S_T < 80)', pct(left), '', 'flat vol ' + pct(leftF)) +
        (minF < -1e-6 ? metric('Arbitrage', 'negative density', 'down') : ''));
      chart(id, id + 'c', [
        lineDs('Implied density (smile)', ks.map((x, i) => ({ x, y: fs[i] })), C.magenta),
        lineDs('Lognormal (flat ATM vol)', pts(ks, dens(Cf)), C.grey, { dash: [5, 4] })
      ], { xTitle: 'S at maturity', yTitle: 'Density', xMin: 20, xMax: 220, yDecimals: 5 });
    };
    bindSliders([id + 'a', id + 'k', id + 't'], draw);
    draw();
  };

  LABS['local-vol'] = (el, id) => {
    frame(el, 'Local vol from the implied smile (Gatheral)',
      controls(
        slider(id + 'a', 'ATM volatility', 10, 40, 1, 20, '%') + slider(id + 'b', 'Skew (−∂σ/∂y)', 0, 40, 1, 15, '') +
        slider(id + 'c', 'Curvature', 0, 100, 5, 20, '') + slider(id + 't', 'Maturity', 0.1, 3, 0.1, 0.5, ' y')
      ) + metrics(id + 'm') + canvas(id + 'c'),
      'Implied vol \\(\\sigma(y) = a - by + cy^2\\) in log-moneyness, flat in maturity, so \\(\\partial w/\\partial T = \\sigma^2\\). Local vol is steeper than implied: near the money its slope is about twice the implied slope. That is the classic rule of thumb, and the reason local vol\'s forward smile flattens.');
    const draw = () => {
      const a = v(id + 'a') / 100, b = v(id + 'b') / 100, c = v(id + 'c') / 100, T = v(id + 't');
      const s = y => Math.max(0.02, a - b * y + c * y * y);
      const s1 = y => -b + 2 * c * y, s2 = () => 2 * c;
      const loc = y => {
        const sig = s(y), w = sig * sig * T, wy = 2 * sig * s1(y) * T, wyy = 2 * T * (s1(y) ** 2 + sig * s2());
        const den = 1 - (y / w) * wy + 0.25 * (-0.25 - 1 / w + (y * y) / (w * w)) * wy * wy + 0.5 * wyy;
        return den > 0 ? Math.sqrt(sig * sig / den) : NaN;
      };
      const ys = grid(-0.5, 0.4, 90);
      const slopeL = (loc(0.01) - loc(-0.01)) / 0.02, slopeI = (s(0.01) - s(-0.01)) / 0.02;
      setHtml(id + 'm', metric('ATM implied / local', pct(s(0)) + ' / ' + pct(loc(0))) + metric('Slope ratio at the money', f2(slopeL / slopeI, 2), '', 'local / implied'));
      chart(id, id + 'c', [
        lineDs('Implied', ys.map(y => ({ x: 100 * Math.exp(y), y: s(y) * 100 })), C.blue),
        lineDs('Local (Gatheral)', ys.map(y => ({ x: 100 * Math.exp(y), y: loc(y) * 100 })), C.magenta)
      ], { xTitle: 'Strike (% of forward)', yTitle: 'Volatility (%)', xMin: 60, xMax: 150 });
    };
    bindSliders([id + 'a', id + 'b', id + 'c', id + 't'], draw);
    draw();
  };

  // Black-Scholes-Barenblatt on a log grid, explicit scheme, r = 0
  function bsb(payoff, T, sLow, sHigh, side) {
    const x0 = Math.log(10), x1 = Math.log(600), dx = 0.02;
    const M = Math.round((x1 - x0) / dx);
    const xs = Array.from({ length: M + 1 }, (_, i) => x0 + i * dx);
    const smax = Math.max(sLow, sHigh);
    const dt0 = 0.9 * dx * dx / (smax * smax), steps = Math.ceil(T / dt0), dt = T / steps;
    let V = xs.map(x => payoff(Math.exp(x)));
    for (let k = 0; k < steps; k++) {
      const W = V.slice();
      for (let i = 1; i < M; i++) {
        const vx = (V[i + 1] - V[i - 1]) / (2 * dx), vxx = (V[i + 1] - 2 * V[i] + V[i - 1]) / (dx * dx);
        const gam = vxx - vx;
        const s = side === 'ask' ? (gam > 0 ? sHigh : sLow) : (gam > 0 ? sLow : sHigh);
        W[i] = V[i] + dt * 0.5 * s * s * gam;
      }
      W[0] = 2 * W[1] - W[2]; W[M] = 2 * W[M - 1] - W[M - 2];
      V = W;
    }
    return S => {
      const x = (Math.log(S) - x0) / dx, i = Math.floor(x), t = x - i;
      return V[i] * (1 - t) + V[i + 1] * t;
    };
  }

  LABS['uvm'] = (el, id) => {
    frame(el, 'Uncertain volatility: the bid and the offer of a call spread',
      controls(slider(id + 'l', 'σ min', 5, 30, 1, 15, '%') + slider(id + 'h', 'σ max', 15, 50, 1, 30, '%')) +
      metrics(id + 'm') + canvas(id + 'c'),
      'Long the 90 call, short the 110 call, 1 year, r = 0, solved by finite differences on the Barenblatt PDE. The offer uses σmax where gamma is positive and σmin where it is negative; the bid does the reverse. The offer sits above Black-Scholes at either constant vol.');
    const pay = S => Math.max(S - 90, 0) - Math.max(S - 110, 0);
    const draw = () => {
      let lo = v(id + 'l') / 100, hi = v(id + 'h') / 100;
      if (hi < lo) [lo, hi] = [hi, lo];
      const ask = bsb(pay, 1, lo, hi, 'ask'), bid = bsb(pay, 1, lo, hi, 'bid');
      const bsv = s => S => bsCall(S, 90, 1, 0, 0, s) - bsCall(S, 110, 1, 0, 0, s);
      setHtml(id + 'm', metric('UVM offer', f2(ask(100), 3), 'down') + metric('UVM bid', f2(bid(100), 3), 'up') +
        metric('BS at σ min / σ max', f2(bsv(lo)(100), 3) + ' / ' + f2(bsv(hi)(100), 3)));
      const xs = grid(60, 150, 90);
      chart(id, id + 'c', [
        lineDs('Offer (seller)', pts(xs, ask), C.red),
        lineDs('Bid (buyer)', pts(xs, bid), C.green),
        lineDs('BS at σ min', pts(xs, bsv(lo)), C.grey, { dash: [5, 4], width: 1.5 }),
        lineDs('BS at σ max', pts(xs, bsv(hi)), C.grey, { dash: [2, 3], width: 1.5 })
      ], { xTitle: 'Spot', yTitle: 'Call spread value', xMin: 60, xMax: 150, yDecimals: 3 });
    };
    bindSliders([id + 'l', id + 'h'], draw);
    draw();
  };

  // ============================================
  // PART V
  // ============================================
  LABS['bootstrap'] = (el, id) => {
    frame(el, 'Bootstrap a mono-curve',
      controls(
        slider(id + 'a', 'Cash 3M', 0, 8, 0.05, 3.0, '%') + slider(id + 'b', 'Cash 6M', 0, 8, 0.05, 3.2, '%') +
        slider(id + 'c', 'FRA 6×12', 0, 8, 0.05, 3.5, '%') + slider(id + 'd', 'Swap 2Y (semi-annual)', 0, 8, 0.05, 3.6, '%')
      ) + `<div class="table-scroll"><table class="c-table num lab-table" id="${id}t"></table></div>` + canvas(id + 'c'),
      'Exactly the book\'s sequence. The 2-year swap has two unknowns, \\(DF_{18M}\\) and \\(DF_{2Y}\\): \\(DF_{18M}\\) is interpolated log-linearly between \\(DF_{12M}\\) and \\(DF_{2Y}\\), and the equation is solved for \\(DF_{2Y}\\) by bisection.');
    const draw = () => {
      const r3 = v(id + 'a') / 100, r6 = v(id + 'b') / 100, f = v(id + 'c') / 100, c2 = v(id + 'd') / 100;
      const df3 = 1 / (1 + r3 * 0.25), df6 = 1 / (1 + r6 * 0.5), df12 = df6 / (1 + f * 0.5);
      const g = d24 => c2 * 0.5 * (df6 + df12 + Math.sqrt(df12 * d24) + d24) - (1 - d24);
      let lo = 0.5, hi = 1.2;
      for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; g(m) > 0 ? (hi = m) : (lo = m); }
      const df24 = (lo + hi) / 2, df18 = Math.sqrt(df12 * df24);
      const rows = [
        ['Cash 3M', '\\(1/(1 + R\\delta)\\)', 0.25, df3], ['Cash 6M', '\\(1/(1 + R\\delta)\\)', 0.5, df6],
        ['FRA 6×12', '\\(DF_{6M}/(1 + F\\delta)\\)', 1, df12], ['(interpolated)', '\\(\\sqrt{DF_{12M}DF_{2Y}}\\)', 1.5, df18],
        ['Swap 2Y', '\\(C\\sum\\delta DF = 1 - DF_{2Y}\\)', 2, df24]
      ];
      setHtml(id + 't', `<thead><tr><th>Instrument</th><th>Equation</th><th>T</th><th>DF</th><th>Zero (cont.)</th></tr></thead><tbody>${rows.map(([a, e, t, d]) =>
        `<tr><td>${a}</td><td>${e}</td><td>${t}</td><td>${d.toFixed(6)}</td><td>${pct(-Math.log(d) / t, 3)}</td></tr>`).join('')}</tbody>`);
      const t = document.getElementById(id + 't');
      if (window.renderMathInElement) renderMathInElement(t, { delimiters: [{ left: '\\(', right: '\\)', display: false }], throwOnError: false });
      const dfs = [[0, 1], [0.25, df3], [0.5, df6], [1, df12], [1.5, df18], [2, df24]];
      const fwd = dfs.slice(1).map(([tt, d], i) => ({ x: (dfs[i][0] + tt) / 2, y: 100 * (dfs[i][1] / d - 1) / (tt - dfs[i][0]) }));
      chart(id, id + 'c', [
        lineDs('Zero rate', dfs.slice(1).map(([tt, d]) => ({ x: tt, y: -100 * Math.log(d) / tt })), C.blue, { points: 4 }),
        lineDs('Forward rate per period', fwd, C.orange, { points: 4, dash: [5, 4] })
      ], { xTitle: 'Maturity (years)', yTitle: 'Rate (%)', xMin: 0, xMax: 2.1, yDecimals: 3 });
    };
    bindSliders([id + 'a', id + 'b', id + 'c', id + 'd'], draw);
    draw();
  };

  const CUBE_T = ['1M', '3M', '6M', '1Y', '2Y', '3Y', '4Y', '5Y', '7Y'];
  const CUBE = [
    ['1M', [1.1335, 1.1335, 1.1335, 1.5974, 1.6015, 1.8729, 2.3513, 2.5408, 2.9097]],
    ['2M', [1.2625, 1.2625, 1.2625, 1.5667, 1.6176, 1.8667, 2.2923, 2.6197, 3.0602]],
    ['3M', [1.2752, 1.2825, 1.2752, 1.5876, 1.6691, 1.8851, 2.2587, 2.6074, 3.0684]],
    ['6M', [1.3863, 1.3961, 1.6282, 1.4963, 1.6652, 1.8551, 2.2497, 2.6111, 3.1955]],
    ['9M', [1.4415, 1.4416, 1.7021, 1.6297, 1.8144, 2.0930, 2.3996, 2.6887, 3.2460]],
    ['1Y', [1.6869, 1.4595, 1.9719, 1.7031, 1.9850, 2.2044, 2.5021, 2.8557, 3.4214]],
    ['2Y', [2.4929, 2.5593, 2.5181, 2.4632, 2.6698, 2.9347, 3.1260, 3.3831, 3.7993]],
    ['3Y', [3.4956, 3.5223, 3.3700, 3.2262, 3.3319, 3.5011, 3.6745, 3.8642, 4.1233]],
    ['4Y', [4.2220, 4.1638, 3.9370, 3.6976, 3.7683, 3.8595, 4.0081, 4.1497, 4.3477]],
    ['5Y', [4.9440, 4.7616, 4.3986, 4.0598, 4.0757, 4.1603, 4.2427, 4.3448, 4.4706]],
    ['7Y', [5.1838, 5.0213, 4.7246, 4.3603, 4.3849, 4.4118, 4.4371, 4.4669, 4.5107]],
    ['10Y', [5.1781, 4.9852, 4.7960, 4.4000, 4.4388, 4.4608, 4.4748, 4.4718, 4.4976]],
    ['12Y', [5.0087, 4.8349, 4.6699, 4.3594, 4.3828, 4.4234, 4.4386, 4.4204, 4.4091]],
    ['15Y', [4.8491, 4.7620, 4.5951, 4.2462, 4.2781, 4.2841, 4.2972, 4.2856, 4.2501]]
  ];
  const yrs = s => (s.endsWith('M') ? parseFloat(s) / 12 : parseFloat(s));

  LABS['vol-cube'] = (el, id) => {
    frame(el, 'The ATM slice of the cube',
      `<div class="lab-chips" id="${id}p">
        <button type="button" class="topic-chip active" data-s="none">Whole matrix</button>
        <button type="button" class="topic-chip" data-s="col3m">Tenor 3M column (caps)</button>
        <button type="button" class="topic-chip" data-s="anti">Co-terminal 8Y (callable)</button>
        <button type="button" class="topic-chip" data-s="col5y">Tenor 5Y column (CMS)</button>
      </div>
      <div class="table-scroll"><table class="c-table num cube" id="${id}t"></table></div>`,
      'Rows: option maturity. Columns: tenor of the underlying rate. Values as given in the book. The co-terminal diagonal keeps maturity + tenor = 8 years, the swaptions a Bermudan callable into an 8-year final maturity is hedged with.');
    const lo = 1.1, hi = 5.2;
    const pick = (s, ri, ci) => {
      const m = yrs(CUBE[ri][0]), t = yrs(CUBE_T[ci]);
      if (s === 'col3m') return ci === 1;
      if (s === 'col5y') return ci === 7;
      if (s === 'anti') return Math.abs(m + t - 8) < 1e-9;
      return false;
    };
    const draw = s => {
      setHtml(id + 't', `<thead><tr><th>Maturity \\ Tenor</th>${CUBE_T.map(t => `<th>${t}</th>`).join('')}</tr></thead><tbody>${CUBE.map(([m, row], ri) =>
        `<tr><th>${m}</th>${row.map((val, ci) => {
          const a = (val - lo) / (hi - lo);
          const bg = `rgba(28,95,174,${(0.08 + 0.82 * a).toFixed(3)})`;
          const on = pick(s, ri, ci), dim = s !== 'none' && !on;
          return `<td style="background:${bg};color:${a > 0.55 ? '#fff' : '#15181f'}" class="${on ? 'on' : ''}${dim ? ' dim' : ''}">${val.toFixed(2)}</td>`;
        }).join('')}</tr>`).join('')}</tbody>`);
    };
    document.querySelectorAll(`#${id}p [data-s]`).forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll(`#${id}p [data-s]`).forEach(x => x.classList.toggle('active', x === b));
      draw(b.dataset.s);
    }));
    draw('none');
  };

  LABS['hull-white'] = (el, id) => {
    let seed = 9;
    frame(el, 'Hull-White short rate',
      controls(
        slider(id + 'a', 'Mean reversion a', 0.01, 1, 0.01, 0.1, '') + slider(id + 's', 'Volatility σ', 0.2, 3, 0.1, 1, '%') +
        slider(id + 'l', 'Long-run level θ/a', -1, 6, 0.25, 3, '%') + slider(id + 'r', 'Today\'s short rate r₀', -1, 6, 0.25, 1, '%')
      ) + toolbar(button(id + 'b', 'shuffle', 'New paths')) + metrics(id + 'm') + canvas(id + 'c'),
      'Paths use the exact Gaussian transition. The band is mean ± 2 standard deviations from the closed forms. The zero-coupon uses \\(A(0,T)e^{-r_0B(0,T)}\\) with constant θ, and is checked against Monte Carlo.');
    const draw = () => {
      const a = v(id + 'a'), s = v(id + 's') / 100, L = v(id + 'l') / 100, r0 = v(id + 'r') / 100, th = L * a, T = 10;
      const mean = t => Math.exp(-a * t) * r0 + L * (1 - Math.exp(-a * t));
      const sd = t => Math.sqrt(s * s / (2 * a) * (1 - Math.exp(-2 * a * t)));
      const B = (1 - Math.exp(-a * T)) / a;
      const lnA = -L * (T - B) + (s * s / (2 * a * a)) * (T - B) - (s * s / (4 * a)) * B * B;
      const zc = Math.exp(lnA - r0 * B);
      const rand = mulberry32(seed), steps = 120, dt = T / steps;
      const e = Math.exp(-a * dt), sdt = Math.sqrt(s * s / (2 * a) * (1 - e * e));
      const show = [];
      let mc = 0;
      for (let p = 0; p < 1500; p++) {
        let r = r0, I = 0;
        const path = p < 12 ? [{ x: 0, y: r * 100 }] : null;
        for (let k = 1; k <= steps; k++) {
          const rn = r * e + L * (1 - e) + sdt * gaussian(rand);
          I += 0.5 * (r + rn) * dt; r = rn;
          if (path) path.push({ x: k * dt, y: r * 100 });
        }
        mc += Math.exp(-I);
        if (path) show.push(path);
      }
      mc /= 1500;
      const pNeg = N(-mean(T) / sd(T));
      setHtml(id + 'm',
        metric('E[r₁₀] / sd', pct(mean(T), 2) + ' / ' + pct(sd(T), 2)) + metric('Long-run sd σ/√(2a)', pct(s / Math.sqrt(2 * a), 2)) +
        metric('P(r₁₀ < 0)', pct(pNeg), pNeg > 0.05 ? 'down' : '') +
        metric('ZC(0,10) closed form', f2(zc, 4), '', 'MC ' + f2(mc, 4) + ' · yield ' + pct(-Math.log(zc) / T, 2)));
      const ts = grid(0, T, 40);
      chart(id, id + 'c', [
        ...show.map((p, i) => lineDs('_p' + i, p, OB.PATH_COLORS[i % 5], { width: 1 })),
        lineDs('Mean', pts(ts, t => mean(t) * 100), C.ink, { width: 2.5 }),
        lineDs('± 2 sd', pts(ts, t => (mean(t) + 2 * sd(t)) * 100), C.grey, { dash: [5, 4], width: 1.5 }),
        lineDs('_lo', pts(ts, t => (mean(t) - 2 * sd(t)) * 100), C.grey, { dash: [5, 4], width: 1.5 })
      ], { xTitle: 'Years', yTitle: 'Short rate (%)', xMin: 0, xMax: 10, yDecimals: 2 });
    };
    bindSliders([id + 'a', id + 's', id + 'l', id + 'r'], draw);
    on(id + 'b', 'click', () => { seed++; draw(); });
    draw();
  };

  LABS['mapping'] = (el, id) => {
    frame(el, 'Mapping a Gaussian factor onto a market law',
      controls(slider(id + 'w', 'Weight of the calm regime', 0.3, 1, 0.05, 0.75, '') + slider(id + 'h', 'Vol of the stressed regime', 20, 80, 5, 45, '%')) +
      metrics(id + 'm') + canvas(id + 'c'),
      'The model factor X is standard normal. The market law of the fixing S is a mixture of two lognormals (calm 15%, stressed σ₂, both with mean 100): fat tails, a smile. The map \\(S = F^{-1}_{mkt}(\\Phi(X))\\) reproduces that law exactly at this date, whatever the model. The plain lognormal map with the same ATM-ish vol is shown for comparison.');
    const draw = () => {
      const w = v(id + 'w'), s2 = v(id + 'h') / 100, s1 = 0.15;
      const cdf = S => w * N((Math.log(S / 100) + 0.5 * s1 * s1) / s1) + (1 - w) * N((Math.log(S / 100) + 0.5 * s2 * s2) / s2);
      const inv = u => { let lo = 1, hi = 2000; for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; cdf(m) < u ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
      const sEq = Math.sqrt(w * s1 * s1 + (1 - w) * s2 * s2);
      const xs = grid(-3, 3, 60);
      const q = u => inv(u);
      setHtml(id + 'm', metric('1% quantile', f2(q(0.01), 1), '', 'lognormal ' + f2(100 * Math.exp(-0.5 * sEq * sEq - 2.326 * sEq), 1)) +
        metric('99% quantile', f2(q(0.99), 1), '', 'lognormal ' + f2(100 * Math.exp(-0.5 * sEq * sEq + 2.326 * sEq), 1)));
      chart(id, id + 'c', [
        lineDs('Mapped S = F⁻¹(Φ(X))', pts(xs, x => inv(N(x))), C.blue),
        lineDs('Plain lognormal', pts(xs, x => 100 * Math.exp(-0.5 * sEq * sEq + sEq * x)), C.grey, { dash: [5, 4] })
      ], { xTitle: 'Model factor X', yTitle: 'Market fixing S', xMin: -3, xMax: 3 });
    };
    bindSliders([id + 'w', id + 'h'], draw);
    draw();
  };

  LABS['cms'] = (el, id) => {
    frame(el, 'Replicate a CMS caplet with payer swaptions',
      controls(
        slider(id + 's', 'Forward swap rate S₀', 1, 6, 0.1, 3, '%') + slider(id + 'v', 'Swaption vol (lognormal)', 10, 40, 1, 25, '%') +
        slider(id + 't', 'Fixing date T₀', 1, 10, 1, 5, ' y') + slider(id + 'n', 'Swap tenor', 2, 30, 1, 10, ' y') +
        slider(id + 'k', 'Caplet strike', 0.5, 6, 0.1, 3, '%') + slider(id + 'x', 'Strike step Δx', 5, 50, 5, 25, ' bp')
      ) + metrics(id + 'm') + canvas(id + 'c'),
      'Flat curve, annual swap, caplet paid one year after fixing. \\(G(S) = (1 + S)^{-1}/\\sum_{i=1}^{n}(1 + S)^{-i}\\) rises with S, so the weights \\(N_m\\) beyond \\(N_0\\) are positive. The replicated price exceeds the naive one, \\(G(S_0)C_0(K)\\): that gap is the CMS convexity.');
    const draw = () => {
      const S0 = v(id + 's') / 100, sig = v(id + 'v') / 100, T0 = v(id + 't'), nT = v(id + 'n'), K = v(id + 'k') / 100, dx = v(id + 'x') / 10000;
      const ann = S => { let a = 0; for (let i = 1; i <= nT; i++) a += Math.pow(1 + S, -i); return a; };
      const G = S => Math.pow(1 + S, -1) / ann(S);
      const bpv0 = Math.pow(1 + S0, -T0) * ann(S0);
      const C0 = x => bpv0 * black(S0, x, T0, sig);
      const M = Math.ceil((S0 * Math.exp(6 * sig * Math.sqrt(T0)) - K) / dx) + 2;
      const xm = m => K + m * dx;
      const Nm = [G(K + dx)];
      for (let m = 1; m < M; m++) Nm.push((m + 1) * (G(xm(m + 1)) - G(xm(m))) - (m - 1) * (G(xm(m)) - G(xm(m - 1))));
      const rep = Nm.reduce((a, w, m) => a + w * C0(xm(m)), 0);
      const naive = G(S0) * C0(K);
      setHtml(id + 'm',
        metric('Replicated caplet', f2(rep * 1e4, 2) + ' bp', '', 'N₀ = G(K + Δx) = ' + f2(Nm[0], 4)) + metric('Naive G(S₀)·C₀(K)', f2(naive * 1e4, 2) + ' bp') +
        metric('Convexity', f2((rep - naive) * 1e4, 2) + ' bp', 'up', pct(rep / naive - 1, 1) + ' of the naive price'));
      const show = Nm.slice(1, 31).map(w => w * 1e4);
      obChart('c_' + id, id + 'cX', 'bar', [{
        label: 'Extra swaption notional Nₘ, m ≥ 1 (×10⁻⁴)', data: show, backgroundColor: C.sky, borderWidth: 0
      }], { labels: show.map((_, m) => (xm(m + 1) * 100).toFixed(2) + '%'), xTitle: 'Swaption strike', yTitle: 'Notional ×10⁻⁴' });
    };
    bindSliders(['s', 'v', 't', 'n', 'k', 'x'].map(k => id + k), draw);
    draw();
  };

  // ============================================
  // PART VI
  // ============================================
  LABS['clt'] = (el, id) => {
    let seed = 4;
    frame(el, 'The central limit theorem at work',
      controls(
        select(id + 'd', [['exp', 'Exponential (skewed)'], ['uni', 'Uniform'], ['ber', 'Bernoulli p = 0.1'], ['ln', 'Lognormal σ = 1']], 'Distribution of each Xᵢ') +
        slider(id + 'n', 'Number of terms n', 1, 200, 1, 3, '')
      ) + toolbar(button(id + 'b', 'shuffle', 'Resample')) + canvas(id + 'c'),
      'Histogram of \\(U_n = (S_n - n\\mu)/(\\sigma\\sqrt n)\\) over 6,000 draws, against the standard normal density. Skewed laws need a larger n before the bell appears.');
    const D = {
      exp: [r => -Math.log(1 - r()), 1, 1], uni: [r => r(), 0.5, Math.sqrt(1 / 12)],
      ber: [r => (r() < 0.1 ? 1 : 0), 0.1, Math.sqrt(0.09)],
      ln: [r => Math.exp(gaussian(r)), Math.exp(0.5), Math.sqrt((Math.E - 1) * Math.E)]
    };
    const draw = () => {
      const [gen, mu, sd] = D[sel(id + 'd')], nn = v(id + 'n'), rand = mulberry32(seed);
      const bins = 48, lo = -4, w = 8 / bins, h = new Array(bins).fill(0), M = 6000;
      for (let k = 0; k < M; k++) {
        let s = 0;
        for (let i = 0; i < nn; i++) s += gen(rand);
        const u = (s - nn * mu) / (sd * Math.sqrt(nn));
        const b = Math.floor((u - lo) / w);
        if (b >= 0 && b < bins) h[b]++;
      }
      const labels = h.map((_, i) => (lo + (i + 0.5) * w).toFixed(2));
      obChart('c_' + id, id + 'cX', 'bar', [
        { label: 'Histogram of Uₙ', data: h.map(c => c / (M * w)), backgroundColor: 'rgba(201,138,0,0.55)', borderWidth: 0, stack: 'a' },
        { type: 'line', label: 'N(0,1) density', data: labels.map(x => n(+x)), borderColor: C.ink, borderWidth: 2, pointRadius: 0, stack: 'b' }
      ], { labels, xTitle: 'Uₙ', yTitle: 'Density' });
    };
    on(id + 'd', 'change', draw);
    bindSliders([id + 'n'], draw);
    on(id + 'b', 'click', () => { seed++; draw(); });
    draw();
  };

  function fdCall(M, Nt, { S0 = 100, K = 100, T = 1, r = 0.05, q = 0, s = 0.2, xmax = 1 } = {}) {
    const dx = xmax / M, dt = T / Nt, nu = r - q - 0.5 * s * s;
    const pu = s * s * dt / (2 * dx * dx) + nu * dt / (2 * dx);
    const pd = s * s * dt / (2 * dx * dx) - nu * dt / (2 * dx);
    const pm = 1 - r * dt - s * s * dt / (dx * dx);
    let C = Array.from({ length: 2 * M + 1 }, (_, j) => Math.max(S0 * Math.exp((j - M) * dx) - K, 0));
    for (let k = 0; k < Nt; k++) {
      const D = C.slice();
      for (let j = 1; j < 2 * M; j++) D[j] = pm * C[j] + pu * C[j + 1] + pd * C[j - 1];
      D[0] = 2 * D[1] - D[2];
      D[2 * M] = 2 * D[2 * M - 1] - D[2 * M - 2];
      C = D;
    }
    return { C, dx, pm };
  }

  LABS['fd'] = (el, id) => {
    frame(el, 'Explicit finite differences, live',
      controls(slider(id + 'm', 'Space steps M (grid has 2M)', 10, 120, 2, 50, '') + slider(id + 'n', 'Time steps N', 20, 600, 5, 110, '')) +
      metrics(id + 'mm') + canvas(id + 'c'),
      'S₀ = K = 100, T = 1, r = 5%, σ = 20%, grid \\(x \\in [-1, 1]\\). Stability needs \\(N \\ge 0.04M^2\\). Drop N below that and \\(p_m\\) turns negative: the solution oscillates and blows up.');
    const draw = () => {
      const M = v(id + 'm'), Nt = v(id + 'n');
      const { C, dx, pm } = fdCall(M, Nt);
      const price = C[M], bs = bsCall(100, 100, 1, 0.05, 0, 0.2);
      const stable = pm >= 0 && Number.isFinite(price) && Math.abs(price) < 1e4;
      setHtml(id + 'mm',
        metric('FD price', stable ? f2(price, 4) : 'unstable', stable ? '' : 'down') + metric('Black-Scholes', f2(bs, 4)) +
        metric('Error', stable ? f2(price - bs, 4) : '—') + metric('Stability', `N ≥ ${Math.ceil(0.04 * M * M)}`, pm >= 0 ? 'up' : 'down', 'p_m = ' + f2(pm, 3)));
      const data = [];
      for (let j = 0; j <= 2 * M; j++) {
        const S = 100 * Math.exp((j - M) * dx);
        if (S >= 50 && S <= 180) data.push({ x: S, y: Math.max(-40, Math.min(120, C[j])) });
      }
      const xs = grid(50, 180, 65);
      chart(id, id + 'c', [
        lineDs('Finite differences', data, C.ochre, { points: 2 }),
        lineDs('Black-Scholes', pts(xs, x => bsCall(x, 100, 1, 0.05, 0, 0.2)), C.ink, { dash: [5, 4], width: 1.5 })
      ], { xTitle: 'Spot', yTitle: 'Call value at t = 0', xMin: 50, xMax: 180, yMin: -40, yMax: 120 });
    };
    bindSliders([id + 'm', id + 'n'], draw);
    draw();
  };

  // ---------- mount ----------
  window.CourseLabs = {
    mount(el, typeset) {
      const name = el.dataset.lab;
      if (!LABS[name] || el.dataset.mounted) return;
      el.dataset.mounted = '1';
      el.classList.add('lab');
      const id = 'lab' + (++uid) + '_';
      try {
        LABS[name](el, id);
        const note = el.querySelector('.lab-note');
        if (typeset) el.querySelectorAll('.lab-note, .corr-f').forEach(n => typeset(n));
        void note;
      } catch (e) {
        el.innerHTML = `<p class="lab-note">This lab could not start (${e.message}).</p>`;
        console.error('lab', name, e);
      }
    },
    names: () => Object.keys(LABS),
    _test: { lsmSteps, putDI, callUI, callUO, fdCall, bsb }
  };
})();
