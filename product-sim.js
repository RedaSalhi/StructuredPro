// ============================================
// PRODUCT PAGES · "SIMULATE A LIFE"
// One simulated life of the note (path, observation dates, coupons, outcome)
// and 1,000 lives drawn as a cloud: what the client gets back against the
// final level. For path-dependent notes that cloud is the payoff.
// Illustrative terms, zero drift, constant volatility: a teaching model, not a pricer.
// Relies on fundamentals.js: mulberry32, gaussian, slider, bindSliders.
// ============================================

(function () {
  const C = { blue: '#1c5fae', red: '#c91f28', green: '#00784a', ochre: '#b07800', violet: '#7a3ea0', grey: '#646b76', ink: '#15181f' };
  const r1 = v => Math.round(v * 10) / 10;
  const f = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '—');
  const yrs = t => (t < 1 / 12 ? `${Math.max(1, Math.round(t * 252))} trading day${Math.round(t * 252) > 1 ? 's' : ''}` : t < 1 ? `${Math.max(1, Math.round(t * 12))} month${Math.round(t * 12) > 1 ? 's' : ''}` : `${f(t, t % 1 ? 1 : 0)} year${t === 1 ? '' : 's'}`);

  // ---------- svg kit ----------
  const txt = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}"${o.a ? ` text-anchor="${o.a}"` : ''}${o.c ? ` class="${o.c}"` : ''} style="font-size:calc(var(--fsc, 1) * ${o.s || 13}px)${o.b ? ';font-weight:800' : ''}${o.fill ? `;fill:${o.fill}` : ''}">${s}</text>`;
  const ln = (x1, y1, x2, y2, c = 'k', extra = '') => `<line class="${c}" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"${extra}/>`;
  const dot = (x, y, r, c, extra = '') => `<circle class="${c}" cx="${r1(x)}" cy="${r1(y)}" r="${r}"${extra}/>`;
  function niceTicks(a, b, n = 5) {
    const raw = (b - a) / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(s => s >= raw) || raw;
    const out = [];
    for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
    return out;
  }
  let uid = 0;
  function frame(o) {
    const P = Object.assign({ W: 600, H: 300, l: 54, r: 16, t: 28, b: 42 }, o);
    P.X = x => P.l + (x - P.x[0]) / (P.x[1] - P.x[0]) * (P.W - P.l - P.r);
    P.Y = y => P.H - P.b - (y - P.y[0]) / (P.y[1] - P.y[0]) * (P.H - P.t - P.b);
    P.id = 'psc' + (++uid);
    P.clip = `<clipPath id="${P.id}"><rect x="${P.l}" y="${P.t - 6}" width="${P.W - P.l - P.r + 4}" height="${P.H - P.t - P.b + 12}"/></clipPath>`;
    P.cp = ` clip-path="url(#${P.id})"`;
    return P;
  }
  function axes(P, xt, yt, xl, yl, yfmt = v => v) {
    let s = P.clip;
    yt.forEach(v => { s += ln(P.l, P.Y(v), P.W - P.r, P.Y(v), 'g') + txt(P.l - 8, P.Y(v) + 4, yfmt(v), { a: 'end', c: 'tm' }); });
    s += ln(P.l, P.H - P.b, P.W - P.r, P.H - P.b, 'k ax') + ln(P.l, P.t - 6, P.l, P.H - P.b, 'k ax');
    xt.forEach(([v, lab]) => { s += ln(P.X(v), P.H - P.b, P.X(v), P.H - P.b + 5, 'k ax') + txt(P.X(v), P.H - P.b + 19, lab, { a: 'middle', c: 'tm' }); });
    if (xl) s += txt(P.W - P.r, P.H - 6, xl, { a: 'end', b: 1 });
    if (yl) s += txt(P.l + 6, P.t - 12, yl, { b: 1 });
    return s;
  }
  const poly = (P, pts, cls, extra = '') => `<path class="${cls}" d="M${pts.map(([x, y]) => r1(P.X(x)) + ',' + r1(P.Y(y))).join('L')}"${extra}/>`;

  // ---------- models ----------
  // Driftless GBM, one-factor correlation. Returns arrays starting at 100.
  function gbm(rng, n, rho, vol, years, spy) {
    const steps = Math.round(years * spy), dt = 1 / spy, sd = vol * Math.sqrt(dt), mu = -0.5 * vol * vol * dt;
    const a = Math.sqrt(rho), b = Math.sqrt(1 - rho);
    const P = Array.from({ length: n }, () => { const p = new Float64Array(steps + 1); p[0] = 100; return p; });
    for (let i = 1; i <= steps; i++) {
      const Z = gaussian(rng);
      for (let j = 0; j < n; j++) {
        const z = n > 1 ? a * Z + b * gaussian(rng) : Z;
        P[j][i] = P[j][i - 1] * Math.exp(mu + sd * z);
      }
    }
    return P;
  }
  // Mean-reverting normal rate (Vasicek), in % units.
  function ou(rng, x0, kappa, theta, sig, years, spy) {
    const steps = Math.round(years * spy), dt = 1 / spy, p = new Float64Array(steps + 1);
    p[0] = x0;
    for (let i = 1; i <= steps; i++) p[i] = p[i - 1] + kappa * (theta - p[i - 1]) * dt + sig * Math.sqrt(dt) * gaussian(rng);
    return p;
  }
  const worst = (P, i) => Math.min(...P.map(p => p[i]));
  const best = (P, i) => Math.max(...P.map(p => p[i]));
  const avg = (P, i) => P.reduce((s, p) => s + p[i], 0) / P.length;
  const series = (P, fn) => { const n = P[0].length, o = new Float64Array(n); for (let i = 0; i < n; i++) o[i] = fn(P, i); return o; };

  const CATS = {
    called: ['Called early', C.green], par: ['Capital back', C.blue], loss: ['Capital loss', C.red],
    up: ['Upside paid', C.green], bonus: ['Bonus paid', C.violet], target: ['Target hit early', C.green],
    maturity: ['Ran to maturity', C.blue], event: ['Credit event', C.red], none: ['No credit event', C.green]
  };

  // Generic equity autocall engine.
  // o: per (observations a year), years, obs(P,i) observed level, coupon(L,k,st) coupon paid at date k,
  // recall(P,i,k,L) early redemption test, recallExtra(k), capB capital barrier, final(P,i,L,st) optional maturity override.
  function autocall(o) {
    return (P, prm, spy) => {
      const N = Math.round(o.years * o.per), marks = [], st = { missed: 0, paid: 0 };
      const level = typeof o.observed === 'function' ? o.observed(P) : P[0];
      for (let k = 1; k <= N; k++) {
        const i = Math.round(k / o.per * spy), t = k / o.per, L = o.obs(P, i);
        const c = o.coupon ? o.coupon(L, k, st, prm) : 0;
        st.paid += c;
        const isRecall = k < N && (o.recallFrom || 1) <= k && o.recall(P, i, k, L, prm);
        marks.push([t, L, isRecall ? 'fcall' : (c > 0 ? 'fgreen' : 'fw-k'), c > 0 ? `+${f(c, c % 1 ? 1 : 0)}` : '']);
        if (isRecall) {
          const ex = o.recallExtra ? o.recallExtra(k) : 0;
          st.paid += ex;
          return {
            end: i, cat: 'called', paid: 100 + st.paid, x: L, marks, level,
            outcome: `Called on ${o.dateName ? o.dateName(k) : 'date ' + k} (${yrs(t)}): the client receives <strong>100 + ${f(st.paid, 1)} = ${f(100 + st.paid, 1)}</strong>.`
          };
        }
      }
      const iN = Math.round(o.years * spy), L = o.obs(P, iN);
      if (o.final) return Object.assign({ end: iN, marks, level, x: L }, o.final(P, iN, L, st, prm));
      const lost = L < prm.capB;
      return {
        end: iN, marks, level, x: L, cat: lost ? 'loss' : 'par', paid: (lost ? L : 100) + st.paid,
        outcome: lost
          ? `Never called, final level ${f(L, 0)}% is below the ${prm.capB}% capital barrier: the client receives <strong>${f(L, 1)}</strong>${st.paid ? ` plus ${f(st.paid, 1)} of coupons = ${f(L + st.paid, 1)}` : ''}.`
          : `Never called, final level ${f(L, 0)}% is above the ${prm.capB}% barrier: <strong>100${st.paid ? ` + ${f(st.paid, 1)} of coupons = ${f(100 + st.paid, 1)}` : ' back'}</strong>.`
      };
    };
  }
  const vol = (d = 25) => ['vol', 'Volatility (%)', 10, 50, 1, d];
  const rho = ['rho', 'Correlation (%)', 0, 90, 10, 60];
  const capB = (d = 60) => ['capB', 'Capital barrier (%)', 40, 90, 5, d];
  const eqAxis = { yl: 'underlying, % of initial', sx: 'final level (%)' };

  // ---------- one spec per product ----------
  const SPECS = {
    athena: Object.assign({
      years: 5, spy: 52, assets: 1, sliders: [vol(), capB(60)],
      terms: '5 years, annual observation. Called at or above 100% with 8% per year elapsed. At maturity: 100 if the final level is at or above the capital barrier, the final level otherwise.',
      levels: p => [[100, 'recall 100%', C.green], [p.capB, `capital barrier ${p.capB}%`, C.red]],
      run: autocall({ per: 1, years: 5, obs: (P, i) => P[0][i], recall: (P, i, k, L) => L >= 100, recallExtra: k => 8 * k, dateName: k => 'anniversary ' + k,
        final: (P, i, L, st, p) => L >= 100 ? { cat: 'called', paid: 140, outcome: `Final level ${f(L, 0)}%, at or above 100%: <strong>100 + 5 × 8 = 140</strong>.` }
          : L >= p.capB ? { cat: 'par', paid: 100, outcome: `Final level ${f(L, 0)}%, between the barrier and 100%: <strong>100 back</strong>, no coupon.` }
            : { cat: 'loss', paid: L, outcome: `Final level ${f(L, 0)}%, below the ${p.capB}% barrier: the client receives <strong>${f(L, 1)}</strong>.` } })
    }, eqAxis),

    athena_apollon_oxygen: Object.assign({
      years: 5, spy: 52, assets: 1, sliders: [vol(), capB(60)],
      terms: '5 years, annual observation. Called at or above 100% with a recall coupon of 8% per year elapsed. At maturity: 140 at or above 100%; 110 between the 80% coupon barrier and 100%; 100 between the capital barrier and 80%; the final level below the capital barrier.',
      levels: p => [[100, 'recall 100%', C.green], [80, 'coupon barrier 80%', C.ochre], [p.capB, `capital barrier ${p.capB}%`, C.red]],
      run: autocall({ per: 1, years: 5, obs: (P, i) => P[0][i], recall: (P, i, k, L) => L >= 100, recallExtra: k => 8 * k, dateName: k => 'anniversary ' + k,
        final: (P, i, L, st, p) => L >= 100 ? { cat: 'called', paid: 140, outcome: `Final level ${f(L, 0)}%: recall coupon at maturity, <strong>140</strong>.` }
          : L >= 80 ? { cat: 'par', paid: 110, outcome: `Final level ${f(L, 0)}%, above the 80% coupon barrier: <strong>100 + 10 = 110</strong>.` }
            : L >= p.capB ? { cat: 'par', paid: 100, outcome: `Final level ${f(L, 0)}%, between the barriers: <strong>100 back</strong>.` }
              : { cat: 'loss', paid: L, outcome: `Final level ${f(L, 0)}%, below the ${p.capB}% capital barrier: <strong>${f(L, 1)}</strong>.` } })
    }, eqAxis),

    phoenix_autocall: Object.assign({
      years: 4, spy: 52, assets: 1, sliders: [vol(), capB(60)],
      terms: '4 years, semi-annual observation. 4% coupon on each date the underlying is at or above the 70% coupon barrier. From the second date, called at or above 100%. At maturity: 100 above the capital barrier, the final level below.',
      levels: p => [[100, 'recall 100%', C.green], [70, 'coupon barrier 70%', C.ochre], [p.capB, `capital barrier ${p.capB}%`, C.red]],
      run: autocall({ per: 2, years: 4, recallFrom: 2, obs: (P, i) => P[0][i], coupon: L => (L >= 70 ? 4 : 0), recall: (P, i, k, L) => L >= 100, dateName: k => 'date ' + k })
    }, eqAxis),

    phoenix_double: Object.assign({
      years: 4, spy: 52, assets: 1, sliders: [vol(), capB(60)],
      terms: '4 years, semi-annual observation. 3% coupon at or above the 70% coupon barrier, doubled to 6% at or above the 100% recall threshold. From the second date, called at or above 100%. At maturity: 100 above the capital barrier, the final level below.',
      levels: p => [[100, 'recall 100% (double coupon)', C.green], [70, 'coupon barrier 70%', C.ochre], [p.capB, `capital barrier ${p.capB}%`, C.red]],
      run: autocall({ per: 2, years: 4, recallFrom: 2, obs: (P, i) => P[0][i], coupon: L => (L >= 100 ? 6 : L >= 70 ? 3 : 0), recall: (P, i, k, L) => L >= 100, dateName: k => 'date ' + k })
    }, eqAxis),

    phoenix_combo: {
      years: 5, spy: 52, assets: 3, sliders: [vol(), rho, capB(60)], yl: 'worst-of, % of initial', sx: 'final worst-of (%)',
      observed: P => series(P, worst), observedName: 'worst-of',
      terms: 'Worst-of three stocks, 5 years, annual observation. Between the 70% coupon barrier and 100%: 5% coupon. At or above 100%: recall coupon of 10% per year elapsed, and the note is redeemed. At maturity: 100 above the capital barrier, the worst-of final level below.',
      levels: p => [[100, 'recall 100%', C.green], [70, 'coupon barrier 70%', C.ochre], [p.capB, `capital barrier ${p.capB}%`, C.red]],
      run: autocall({ per: 1, years: 5, obs: worst, coupon: L => (L >= 70 && L < 100 ? 5 : 0), recall: (P, i, k, L) => L >= 100, recallExtra: k => 10 * k, dateName: k => 'anniversary ' + k })
    },

    darwin: {
      years: 2, spy: 52, assets: 3, sliders: [vol(), rho], yl: 'level, % of initial', sx: 'final worst-of (%)',
      observed: P => series(P, worst), observedName: 'worst-of',
      bands: [[0.375, 0.875, 'recall on worst-of'], [0.875, 1.375, 'on basket'], [1.375, 1.875, 'on best-of']],
      terms: 'Three stocks, 2 years, quarterly observation. 2% quarterly coupon when the worst-of is at or above 70%, with memory of missed coupons. Recall at 100%, tested on the worst-of (quarters 2 to 3), then the basket average (4 to 5), then the best-of (6 to 7). At maturity: 100 if the worst-of is at or above 70%, its final level otherwise.',
      levels: () => [[100, 'recall 100%', C.green], [70, 'coupon and capital barrier 70%', C.red]],
      run: autocall({
        per: 4, years: 2, recallFrom: 2, obs: worst, dateName: k => 'quarter ' + k,
        coupon: (L, k, st) => { if (L >= 70) { const c = 2 + st.missed; st.missed = 0; return c; } st.missed += 2; return 0; },
        recall: (P, i, k) => (k <= 3 ? worst(P, i) : k <= 5 ? avg(P, i) : best(P, i)) >= 100,
        final: (P, i, L, st) => L >= 70 ? { cat: 'par', paid: 100 + st.paid, outcome: `Never called, worst-of ${f(L, 0)}% at or above 70%: <strong>100 + ${f(st.paid, 0)} of coupons = ${f(100 + st.paid, 0)}</strong>.` }
          : { cat: 'loss', paid: L + st.paid, outcome: `Never called, worst-of ${f(L, 0)}% below 70%: the client receives <strong>${f(L, 1)}</strong>${st.paid ? ` plus ${f(st.paid, 0)} of coupons already paid` : ''}.` }
      })
    },

    autocall_magnet: {
      years: 3, spy: 52, assets: 3, sliders: [vol(), rho], yl: 'worst-of, % of initial', sx: 'final worst-of (%)',
      observed: P => series(P, worst), observedName: 'worst-of',
      terms: 'Worst-of three stocks, 3 years, quarterly observation. 3% coupon every quarter whatever happens (12% a year). Called when the worst-of is at or above the autocall barrier, which starts at 100% and is reset down to the worst-of level after each miss, floored at 75% (the magnet). At maturity: 100 if the worst-of is at or above 60%, its final level otherwise.',
      levels: () => [[75, 'barrier floor 75%', C.ochre], [60, 'low strike 60%', C.red]],
      run: (P, prm, spy) => {
        const N = 12, marks = [], level = series(P, worst), step = [];
        let bar = 100, paid = 0;
        for (let k = 1; k <= N; k++) {
          const i = Math.round(k / 4 * spy), t = k / 4, L = worst(P, i);
          paid += 3;
          step.push([(k - 1) / 4, bar], [t, bar]);
          if (k < N && L >= bar) {
            marks.push([t, L, 'fcall', '+3']);
            return { end: i, cat: 'called', paid: 100 + paid, x: L, marks, level, steps: step, outcome: `Quarter ${k}: worst-of ${f(L, 0)}% is above the ${f(bar, 0)}% autocall barrier, called: <strong>100 + ${paid} of coupons = ${100 + paid}</strong>.` };
          }
          marks.push([t, L, 'fgreen', '+3']);
          bar = Math.max(75, Math.min(bar, L));
        }
        const iN = Math.round(3 * spy), L = worst(P, iN), lost = L < 60;
        return { end: iN, cat: lost ? 'loss' : 'par', paid: (lost ? L : 100) + paid, x: L, marks, level, steps: step,
          outcome: lost ? `Never called, worst-of ${f(L, 0)}% below the 60% low strike: <strong>${f(L, 1)}</strong> plus ${paid} of coupons = ${f(L + paid, 1)}.` : `Never called, worst-of ${f(L, 0)}% at or above 60%: <strong>100 + ${paid} of coupons = ${100 + paid}</strong>.` };
      }
    },

    enhanced_autocall_guaranteed: {
      years: 2, spy: 52, assets: 8, sliders: [vol(30), rho], yl: 'level, % of initial', sx: 'final full basket (%)',
      observed: P => series(P, avg), observedName: 'full basket (8 stocks)',
      second: P => series(P, (Q, i) => { const v = Q.map(p => p[i]).sort((a, b) => a - b); return (v[0] + v[1] + v[2]) / 3; }), secondName: 'sub-basket (3 worst)',
      terms: 'Eight stocks, 2 years, quarterly observation. 3.5% coupon every quarter, guaranteed (14% a year). Called when the full basket is up on a quarterly date. At maturity: 100 if the full basket is up; otherwise 100 if the sub-basket of the three worst stocks is down less than 40%, its final level if not.',
      levels: () => [[100, 'autocall 100%', C.green], [60, 'sub-basket barrier 60%', C.red]],
      run: (P, prm, spy) => {
        const marks = [], level = series(P, avg);
        let paid = 0;
        for (let k = 1; k <= 8; k++) {
          const i = Math.round(k / 4 * spy), L = avg(P, i);
          paid += 3.5;
          if (k < 8 && L > 100) {
            marks.push([k / 4, L, 'fcall', '+3.5']);
            return { end: i, cat: 'called', paid: 100 + paid, x: L, marks, level, outcome: `Quarter ${k}: the full basket is up (${f(L, 0)}%), called: <strong>100 + ${f(paid, 1)} of coupons = ${f(100 + paid, 1)}</strong>.` };
          }
          marks.push([k / 4, L, 'fgreen', '+3.5']);
        }
        const iN = Math.round(2 * spy), L = avg(P, iN), v = P.map(p => p[iN]).sort((a, b) => a - b), sub = (v[0] + v[1] + v[2]) / 3;
        if (L >= 100) return { end: iN, cat: 'par', paid: 100 + paid, x: L, marks, level, outcome: `Full basket up at maturity: <strong>100 + ${f(paid, 1)} = ${f(100 + paid, 1)}</strong>.` };
        if (sub >= 60) return { end: iN, cat: 'par', paid: 100 + paid, x: L, marks, level, outcome: `Full basket down (${f(L, 0)}%) but the sub-basket is at ${f(sub, 0)}%, above 60%: <strong>100 + ${f(paid, 1)} = ${f(100 + paid, 1)}</strong>.` };
        return { end: iN, cat: 'loss', paid: sub + paid, x: L, marks, level, outcome: `Full basket down and the sub-basket at ${f(sub, 0)}%, below 60%: the client receives <strong>${f(sub, 1)}</strong> plus ${f(paid, 1)} of guaranteed coupons = ${f(sub + paid, 1)}.` };
      }
    },

    'athena-daily': Object.assign({ dots: [['c', 'called'], ['r', 'below the barrier at maturity'], ['w', 'above it at maturity']],
      years: 3, spy: 252, assets: 1, sliders: [vol(20), capB(65), ['nc', 'Non-call period (months)', 0, 12, 1, 3]], sx: 'life of the note (years)',
      terms: '3 years, observed every trading day once the non-call period is over (set it to 0 for a recall from day one). Called the first day the underlying is at or above 100%, with 6.5% a year accrued daily. At maturity: 100 plus the accrued coupon above the capital barrier, the final level below.',
      levels: p => [[100, 'daily recall 100%', C.green], [p.capB, `capital barrier ${p.capB}%`, C.red]],
      run: (P, prm, spy) => {
        const p = P[0], n = 3 * spy;
        for (let i = Math.max(1, Math.round(prm.nc / 12 * spy)); i < n; i++) if (p[i] >= 100) {
          const t = i / spy, c = 6.5 * t;
          return { end: i, cat: 'called', paid: 100 + c, x: t, marks: [[t, p[i], 'fcall', '']], outcome: `Called on trading day ${i} (${yrs(t)}): <strong>100 + ${f(c, 2)} accrued = ${f(100 + c, 2)}</strong>.` };
        }
        const L = p[n], lost = L < prm.capB;
        return { end: n, cat: lost ? 'loss' : 'par', paid: lost ? L : 119.5, x: 3, marks: [[3, L, lost ? 'fred' : 'fw-k', '']],
          outcome: lost ? `Never back to 100%, final level ${f(L, 0)}% below the barrier: <strong>${f(L, 1)}</strong>.` : `Never back to 100%, final level ${f(L, 0)}% above the barrier: <strong>100 + 19.5 accrued = 119.5</strong>.` };
      }
    }, { yl: 'underlying, % of initial' }),

    'daily-accrual': Object.assign({ dots: [['g', 'green tick: a day that accrues']],
      years: 1, spy: 252, assets: 1, sliders: [vol(20), ['acc', 'Accrual barrier (%)', 60, 100, 5, 75]],
      terms: '1 year, 252 trading days. Each day at or above the accrual barrier earns 1/252 of a 10% coupon. At maturity: 100 if the final level is at or above 65%, the final level otherwise, plus the accrued coupon.',
      levels: p => [[p.acc, `accrual barrier ${p.acc}%`, C.green], [65, 'capital barrier 65%', C.red]],
      run: (P, prm, spy) => {
        const p = P[0], n = spy;
        let days = 0;
        const shade = [];
        for (let i = 1; i <= n; i++) { const on = p[i] >= prm.acc; if (on) days++; shade.push(on); }
        const c = 10 * days / n, L = p[n], lost = L < 65;
        return { end: n, cat: lost ? 'loss' : 'par', paid: (lost ? L : 100) + c, x: L, shade, marks: [[1, L, lost ? 'fred' : 'fw-k', '']],
          outcome: `${days} of ${n} days at or above ${prm.acc}%: coupon ${f(c, 2)}. Final level ${f(L, 0)}%: <strong>${lost ? f(L, 1) : '100'} + ${f(c, 2)} = ${f((lost ? L : 100) + c, 2)}</strong>.` };
      }
    }, eqAxis),

    orion: { dots: ['r'],
      years: 1, spy: 252, assets: 3, sliders: [vol(25), rho], yl: 'level, % of initial', sx: 'average final level (%)', thinColors: true,
      terms: 'Three stocks, 1 year, barriers watched every day. Each stock that never touches 70% or 130% scores its absolute performance; one that touches either scores a 6.5% rebate. At maturity: 100 plus the average score. Capital protected.',
      levels: () => [[130, 'up barrier 130%', C.red], [70, 'down barrier 70%', C.red]],
      run: (P, prm, spy) => {
        const n = spy, marks = [];
        const sc = P.map(p => {
          let hit = -1;
          for (let i = 1; i <= n; i++) if (p[i] <= 70 || p[i] >= 130) { hit = i; break; }
          if (hit >= 0) marks.push([hit / spy, p[hit], 'fred', '']);
          return hit >= 0 ? 6.5 : Math.abs(p[n] - 100);
        });
        const m = sc.reduce((a, b) => a + b, 0) / 3, k = sc.filter(v => v === 6.5).length;
        return { end: n, cat: k === 3 ? 'par' : 'up', paid: 100 + m, x: avg(P, n), marks,
          outcome: `Scores ${sc.map(v => f(v, 1) + '%').join(', ')} (${k} barrier${k === 1 ? '' : 's'} touched). Average ${f(m, 2)}%: <strong>${f(100 + m, 2)}</strong>.` };
      },
      cats: { up: ['At least one stock scored', C.green], par: ['All three on the rebate', C.blue] }
    },

    bonus_certificate: Object.assign({ dots: ['r'],
      years: 2, spy: 252, assets: 1, sliders: [vol(25), ['bar', 'Barrier (%)', 50, 85, 5, 70]],
      terms: '2 years, barrier watched every day. Barrier never touched: at least the 115 bonus level, the final level above it, capped at 140. Barrier touched: the final level, capped at 140.',
      levels: p => [[140, 'cap 140%', C.grey], [115, 'bonus 115%', C.violet], [p.bar, `barrier ${p.bar}%`, C.red]],
      run: (P, prm, spy) => {
        const p = P[0], n = 2 * spy;
        let hit = -1;
        for (let i = 1; i <= n; i++) if (p[i] <= prm.bar) { hit = i; break; }
        const L = p[n], marks = hit >= 0 ? [[hit / spy, p[hit], 'fred', '']] : [];
        if (hit < 0) { const v = Math.max(115, Math.min(L, 140)); return { end: n, cat: L > 115 ? 'up' : 'bonus', paid: v, x: L, marks, outcome: `Barrier never touched, final level ${f(L, 0)}%: <strong>${f(v, 1)}</strong>${L <= 115 ? ' (the bonus)' : ''}.` }; }
        const v = Math.min(L, 140);
        return { end: n, cat: v < 100 ? 'loss' : 'up', paid: v, x: L, marks, outcome: `Barrier touched after ${yrs(hit / spy)}: the bonus is gone. Final level ${f(L, 0)}%: <strong>${f(v, 1)}</strong>.` };
      }
    }, eqAxis),

    'airbag-bonus': Object.assign({ dots: ['r'],
      years: 2, spy: 252, assets: 1, sliders: [vol(25)],
      terms: '2 years, 70% barrier watched every day, 105 bonus. Barrier never touched: at least 105, the final level above. Barrier touched: at or above 100% the final level; below, the airbag scales the loss from the barrier: 100 × final / 70, never more than 100.',
      levels: () => [[105, 'bonus 105%', C.violet], [70, 'barrier 70%', C.red]],
      run: (P, prm, spy) => {
        const p = P[0], n = 2 * spy;
        let hit = -1;
        for (let i = 1; i <= n; i++) if (p[i] <= 70) { hit = i; break; }
        const L = p[n], marks = hit >= 0 ? [[hit / spy, p[hit], 'fred', '']] : [];
        if (hit < 0) { const v = Math.max(105, L); return { end: n, cat: L > 105 ? 'up' : 'bonus', paid: v, x: L, marks, outcome: `Barrier never touched, final level ${f(L, 0)}%: <strong>${f(v, 1)}</strong>.` }; }
        const v = L >= 100 ? L : Math.min(100, 100 * L / 70);
        return { end: n, cat: v < 100 ? 'loss' : 'up', paid: v, x: L, marks, outcome: `Barrier touched. Final level ${f(L, 0)}%${L < 100 ? `: airbag, 100 × ${f(L, 0)} / 70` : ''}: <strong>${f(v, 1)}</strong>${L < 70 ? ` instead of ${f(L, 1)} without the airbag` : ''}.` };
      }
    }, eqAxis),

    outperformer: Object.assign({ dots: [['g', 'above the floor'], ['r', 'below the floor']],
      years: 3, spy: 52, assets: 1, sliders: [vol(25), ['g', 'Gearing (×)', 1, 3, 0.5, 1.5]],
      terms: '3 years, observed at maturity only. Floor 100%, cap 130%. Between them the client earns the gearing times the rise; above the cap the payout is fixed; below the floor the client takes the fall one for one.',
      levels: () => [[130, 'cap 130%', C.grey], [100, 'floor 100%', C.ink]],
      run: (P, prm, spy) => {
        const n = 3 * spy, L = P[0][n], g = prm.g;
        const v = L >= 130 ? 100 + g * 30 : L >= 100 ? 100 + g * (L - 100) : L;
        return { end: n, cat: L >= 100 ? 'up' : 'loss', paid: v, x: L, marks: [[3, L, L >= 100 ? 'fgreen' : 'fred', '']],
          outcome: `Final level ${f(L, 0)}%: <strong>${f(v, 1)}</strong>${L >= 100 && L < 130 ? ` (100 + ${g} × ${f(L - 100, 1)})` : L >= 130 ? ' (capped)' : ''}.` };
      }
    }, eqAxis),

    'reverse-convertible': Object.assign({ dots: [['g', 'at or above the strike'], ['r', 'below the strike']],
      years: 1, spy: 252, assets: 1, sliders: [vol(25)],
      terms: '1 year, 10% coupon paid whatever happens, strike 100%. At maturity: 100 at or above the strike, the final level below it.',
      levels: () => [[100, 'strike 100%', C.ink]],
      run: (P, prm, spy) => {
        const L = P[0][spy], v = Math.min(L, 100) + 10;
        return { end: spy, cat: L >= 100 ? 'par' : v >= 100 ? 'up' : 'loss', paid: v, x: L, marks: [[1, L, L >= 100 ? 'fgreen' : 'fred', '+10']],
          outcome: `Final level ${f(L, 0)}%: <strong>${L >= 100 ? '100' : f(L, 1)} + 10 coupon = ${f(v, 1)}</strong>.` };
      },
      cats: { par: ['Capital back', C.blue], up: ['Below strike, coupon covers it', C.ochre], loss: ['Net loss', C.red] }
    }, eqAxis),

    // ---------- rates ----------
    'tarn-slope': { dots: [['g', 'coupon paid'], ['c', 'target reached'], ['w', 'zero coupon']],
      kind: 'rate', years: 10, spy: 52, sliders: [['sig', 'Slope volatility (bp a year)', 10, 120, 5, 50], ['theta', 'Long-run slope (bp)', 0, 200, 10, 80]],
      yl: 'CMS 30Y − CMS 5Y (%)', sx: 'year the note ends', yfmt: v => f(v, v % 1 ? 1 : 0) + '%',
      sample: (rng, p, spy) => ou(rng, 0.6, 0.3, p.theta / 100, p.sig / 100, 10, spy),
      terms: '10 years, annual coupons: 0.75% in years 1 to 4, then 300% × (CMS 30Y − CMS 5Y), floored at 0. Redeemed at 100 once the coupons add up to the 6% target (the last coupon is cut to land on 6%). Slope modelled as mean-reverting, starting at 0.60%.',
      levels: () => [[0, 'flat curve', C.grey]],
      run: (p, prm, spy) => {
        const marks = [];
        let tot = 0;
        for (let k = 1; k <= 10; k++) {
          const i = k * spy, s = p[i];
          let c = k <= 4 ? 0.75 : Math.max(0, 3 * s);
          c = Math.min(c, 6 - tot); tot += c;
          marks.push([k, s, tot >= 6 - 1e-9 ? 'fcall' : c > 0 ? 'fgreen' : 'fw-k', c > 0 ? `+${f(c, 2)}` : '']);
          if (tot >= 6 - 1e-9 && k < 10) return { end: i, cat: 'target', paid: 106, x: k, marks, outcome: `Year ${k}: the coupons reach the 6% target, redeemed early: <strong>100 + 6 = 106</strong>.` };
        }
        return { end: 10 * spy, cat: tot >= 6 - 1e-9 ? 'target' : 'maturity', paid: 100 + tot, x: 10, marks, outcome: `Target ${tot >= 6 - 1e-9 ? 'reached in the last year' : 'never reached'}: after 10 years the client receives <strong>100 + ${f(tot, 2)} = ${f(100 + tot, 2)}</strong>.` };
      }
    },

    zero_coupon_callable_rates: {
      kind: 'rate', years: 10, spy: 52, sliders: [['sig', 'Rate volatility (bp a year)', 20, 150, 5, 80]],
      yl: 'CMS 10Y (%)', sx: 'year the note ends', yfmt: v => f(v, v % 1 ? 1 : 0) + '%',
      sample: (rng, p, spy) => ou(rng, 2.5, 0.1, 2.5, p.sig / 100, 10, spy),
      terms: '10 years. Each year the CMS 10Y fixes at or below the 3% coupon barrier, a 5% coupon is recorded; all recorded coupons are paid when the note ends. Assumed issuer rule: the issuer calls on an anniversary when the CMS 10Y is at or below 2%, since the note has become expensive for it. Capital protected. CMS 10Y modelled as mean-reverting, starting at 2.5%.',
      levels: () => [[3, 'coupon barrier 3%', C.green], [2, 'assumed call level 2%', C.ochre]],
      run: (p, prm, spy) => {
        const marks = [];
        let tot = 0;
        for (let k = 1; k <= 10; k++) {
          const i = k * spy, r = p[i], c = r <= 3 ? 5 : 0;
          tot += c;
          const call = k < 10 && r <= 2;
          marks.push([k, r, call ? 'fcall' : c ? 'fgreen' : 'fw-k', c ? '+5' : '']);
          if (call) return { end: i, cat: 'called', paid: 100 + tot, x: k, marks, outcome: `Year ${k}: CMS 10Y at ${f(r, 2)}%, the issuer calls: <strong>100 + ${tot} of recorded coupons = ${100 + tot}</strong>.` };
        }
        return { end: 10 * spy, cat: 'maturity', paid: 100 + tot, x: 10, marks, outcome: `Not called: at year 10 the client receives <strong>100 + ${tot} of recorded coupons = ${100 + tot}</strong>.` };
      },
      cats: { called: ['Called by the issuer', C.green], maturity: ['Ran to maturity', C.blue] }
    },

    'bearish-autocall-rate': {
      kind: 'rate', years: 6, spy: 52, sliders: [['sig', 'Rate volatility (bp a year)', 20, 150, 5, 80]],
      yl: '10Y swap rate (%)', sx: 'final 10Y swap rate (%)', yfmt: v => f(v, v % 1 ? 1 : 0) + '%',
      sample: (rng, p, spy) => ou(rng, 3, 0.1, 3, p.sig / 100, 6, spy),
      terms: '6 years, annual observation, 10Y swap starting at 3%. 7% coupon each year the rate is at or below the 3.5% coupon barrier. Called when the rate is at or below the 2.75% trigger. At maturity: 100, minus 10 for each point the rate ends above 4% (illustrative loss rule, after the product\'s bear scenario).',
      levels: () => [[4, 'loss above 4%', C.red], [3.5, 'coupon barrier 3.5%', C.ochre], [2.75, 'autocall trigger 2.75%', C.green]],
      run: (p, prm, spy) => {
        const marks = [];
        let tot = 0;
        for (let k = 1; k <= 6; k++) {
          const i = k * spy, r = p[i], c = r <= 3.5 ? 7 : 0;
          tot += c;
          const call = k < 6 && r <= 2.75;
          marks.push([k, r, call ? 'fcall' : c ? 'fgreen' : 'fw-k', c ? '+7' : '']);
          if (call) return { end: i, cat: 'called', paid: 100 + tot, x: r, marks, outcome: `Year ${k}: the 10Y is at ${f(r, 2)}%, below the trigger, called: <strong>100 + ${tot} = ${100 + tot}</strong>.` };
        }
        const r = p[6 * spy], red = r > 4 ? Math.max(0, 100 - 10 * (r - 3)) : 100;
        return { end: 6 * spy, cat: red < 100 ? 'loss' : 'par', paid: red + tot, x: r, marks, outcome: red < 100 ? `Final rate ${f(r, 2)}%, above 4%: capital <strong>${f(red, 1)}</strong> plus ${tot} of coupons = ${f(red + tot, 1)}.` : `Final rate ${f(r, 2)}%: <strong>100 + ${tot} of coupons = ${100 + tot}</strong>.` };
      }
    },

    // ---------- credit ----------
    cln: creditSpec(1, 7, '5 years, 7% coupon a year (floating rate plus spread, held flat here). A credit event stops the coupons and the note pays the 40% recovery. No event: 100 at maturity.'),
    'leveraged-cln': creditSpec(3, 12, '5 years, 12% coupon a year, 3× leverage. A credit event costs 3 × 60% = 180%, capped at the whole notional: the note pays 0. No event: 100 at maturity.')
  };

  function creditSpec(lev, cpn, terms) {
    return {
      kind: 'credit', dots: [['r', 'credit event'], ['g', 'no event by maturity']], years: 5, spy: 52, sliders: [['s0', 'Starting spread (bp)', 50, 800, 25, 250], ['sv', 'Spread volatility (%)', 10, 100, 5, 50]],
      yl: 'credit spread (bp)', sx: 'life of the note (years)', yfmt: v => f(v, 0),
      terms: terms + ' Default intensity = spread / (1 − 40% recovery); spread modelled as driftless lognormal.',
      sample: (rng, p, spy) => {
        const n = 5 * spy, s = new Float64Array(n + 1), sv = p.sv / 100, dt = 1 / spy;
        s[0] = p.s0;
        for (let i = 1; i <= n; i++) s[i] = s[i - 1] * Math.exp(-0.5 * sv * sv * dt + sv * Math.sqrt(dt) * gaussian(rng));
        s.E = -Math.log(1 - rng());
        return s;
      },
      levels: () => [],
      run: (s, prm, spy) => {
        const n = 5 * spy, rec = Math.max(0, 100 - lev * 60);
        let H = 0;
        for (let i = 1; i <= n; i++) {
          H += s[i] / 1e4 / 0.6 / spy;
          if (H >= s.E) {
            const t = i / spy, c = cpn * Math.floor(t);
            return { end: i, cat: 'event', paid: c + rec, x: t, marks: [[t, s[i], 'fred', '']], outcome: `Credit event after ${yrs(t)} (spread ${f(s[i], 0)} bp): coupons stop at ${c}, the note pays <strong>${rec}</strong>. Total received <strong>${f(c + rec, 0)}</strong>.` };
          }
        }
        return { end: n, cat: 'none', paid: 100 + 5 * cpn, x: 5, marks: [[5, s[n], 'fgreen', '']], outcome: `No credit event in 5 years: <strong>100 + 5 × ${cpn} = ${100 + 5 * cpn}</strong>.` };
      }
    };
  }

  // ---------- rendering ----------
  const params = (spec, pre) => Object.fromEntries(spec.sliders.map(([k]) => [k, parseFloat(document.getElementById(pre + k).value) / (k === 'vol' || k === 'rho' ? 100 : 1)]));
  const sample = (spec, rng, prm) => spec.sample ? spec.sample(rng, prm, spec.spy) : gbm(rng, spec.assets, prm.rho || 0, prm.vol, spec.years, spec.spy);
  const catsOf = spec => Object.assign({}, CATS, spec.cats || {});

  function drawLife(spec, P, life, prm, W = 600) {
    const isEq = !spec.kind, spy = spec.spy, end = life.end;
    const H = W < 480 ? 280 : 300;
    const down = arr => { const out = [], k = Math.max(1, Math.floor(end / 320)); for (let i = 0; i <= end; i += k) out.push([i / spy, arr[i]]); if ((end % k)) out.push([end / spy, arr[end]]); return out; };
    const thin = isEq ? P : [];
    const bold = isEq ? (life.level || P[0]) : P;
    const second = isEq && spec.second ? spec.second(P) : null;
    let vals = [];
    (isEq && P.length > 1 ? P : [bold]).forEach(a => { for (let i = 0; i <= end; i++) vals.push(a[i]); });
    const lv = spec.levels(prm);
    lv.forEach(l => vals.push(l[0]));
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = (hi - lo) * 0.08 || 1;
    lo -= pad; hi += pad * 1.6;
    if (isEq) { lo = Math.min(lo, 50); hi = Math.max(hi, 120); }
    const Pf = frame({ W, H, x: [0, spec.years], y: [lo, hi], l: W < 480 ? 44 : 54 });
    const xt = []; const stp = spec.years <= 2 ? 0.25 : 1;
    for (let v = stp; v <= spec.years + 1e-9; v += stp) xt.push([v, spec.years <= 2 ? (Number.isInteger(v) ? 'y' + v : '') : 'y' + v]);
    let s = axes(Pf, xt.filter(([, l]) => l), niceTicks(lo, hi, 5), 'years', spec.yl, spec.yfmt || (v => v + '%'));
    (spec.bands || []).forEach(([a, b, lab]) => { s += `<rect class="psim-band" x="${r1(Pf.X(a))}" y="${Pf.t}" width="${r1(Pf.X(b) - Pf.X(a))}" height="${Pf.H - Pf.t - Pf.b}"/>` + txt((Pf.X(a) + Pf.X(b)) / 2, Pf.t + 14, lab, { a: 'middle', s: 11, c: 'tm' }); });
    if (life.shade) {
      let d = '';
      life.shade.forEach((on, j) => { if (on) d += `M${r1(Pf.X((j + 0.5) / spy))},${Pf.H - Pf.b}v-6`; });
      s += `<path d="${d}" stroke="${C.green}" stroke-width="1.6"/>`;
    }
    lv.forEach(([y, lab, col]) => { s += ln(Pf.l, Pf.Y(y), Pf.W - Pf.r, Pf.Y(y), 'd', ` stroke="${col}" stroke-width="1.8"`) + txt(Pf.W - Pf.r - 2, Pf.Y(y) - 5, lab, { a: 'end', s: 11, fill: col, c: 'halo' }); });
    if (life.steps) s += poly(Pf, life.steps, 'thin', ` stroke="${C.ochre}" stroke-width="2"`);
    if (isEq && P.length > 1) thin.forEach((a, j) => { s += poly(Pf, down(a), 'thin', ` stroke="${spec.thinColors ? ['#4a9ad8', '#b5177d', '#c98a00'][j % 3] : '#b9bfc9'}"${Pf.cp}`); });
    if (second) s += poly(Pf, down(second), 'thin', ` stroke="${C.red}" stroke-width="2.2" stroke-dasharray="5 4"${Pf.cp}`);
    if (!(isEq && spec.thinColors)) s += poly(Pf, down(bold), 'a', Pf.cp);
    (life.marks || []).forEach(([t, y, cls, lab]) => {
      s += cls === 'fcall' ? dot(Pf.X(t), Pf.Y(y), 7.5, 'fgreen', ' stroke="#fff" stroke-width="2.5"') : dot(Pf.X(t), Pf.Y(y), 5, cls);
      if (lab) s += txt(Pf.X(t), Pf.Y(y) - (cls === 'fcall' ? 13 : 10), lab, { a: 'middle', s: 11, b: 1, c: 'halo' });
    });
    if (end < spec.years * spy) s += ln(Pf.X(end / spy), Pf.t, Pf.X(end / spy), Pf.H - Pf.b, 'thin', ` stroke="${C.green}" stroke-width="1.5"`) + txt(Pf.X(end / spy) + 6, Pf.H - Pf.b - 8, 'ends here', { s: 11, b: 1, fill: C.green });
    return `<svg class="fig-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="One simulated life of the note">${s}</svg>`;
  }

  const DOTS = { g: 'coupon paid', c: 'called', w: 'no coupon', r: 'barrier touched' };
  function dotsKey(spec) {
    const d = spec.dots || ['g', 'c', 'w'];
    return d.length ? `<span class="psim-dots">${d.map(k => Array.isArray(k) ? `<b class="${k[0]}"></b>${k[1]}` : `<b class="${k}"></b>${DOTS[k]}`).join(' ')}</span>` : '';
  }
  function keyHtml(spec) {
    const items = [];
    if (!spec.kind) {
      if (spec.thinColors) items.push(['#4a9ad8', 'stock A'], ['#b5177d', 'stock B'], ['#c98a00', 'stock C']);
      else {
        if (spec.assets > 1) items.push(['#b9bfc9', 'each stock']);
        items.push(['var(--c)', spec.observedName || 'underlying']);
        if (spec.second) items.push([C.red, spec.secondName, 1]);
      }
    } else items.push(['var(--c)', spec.yl.replace(/ \(.*\)$/, '')]);
    return `<div class="fig-key">${items.map(([c, l, d]) => `<span><i style="--k:${c}"${d ? ' class="dash"' : ''}></i>${l}</span>`).join('')}${dotsKey(spec)}</div>`;
  }

  function drawCloud(spec, lives, me, W = 600) {
    const H = W < 480 ? 280 : 300, cats = catsOf(spec);
    const xs = lives.map(l => l.x), ys = lives.map(l => l.paid);
    const q = (a, p) => { const b = a.slice().sort((u, v) => u - v); return b[Math.floor(p * (b.length - 1))]; };
    let x0 = q(xs, 0.005), x1 = q(xs, 0.995);
    if (spec.sx.startsWith('year') || spec.sx.startsWith('life')) { x0 = 0; x1 = spec.years; }
    if (x1 - x0 < 1e-6) { x0 -= 1; x1 += 1; }
    const px = (x1 - x0) * 0.04; x0 -= px; x1 += px;
    let y0 = Math.min(...ys), y1 = Math.max(...ys);
    const py = (y1 - y0) * 0.08 || 2; y0 = Math.min(y0 - py, 95); y1 = Math.max(y1 + py, 105);
    const Pf = frame({ W, H, x: [x0, x1], y: [y0, y1], l: W < 480 ? 40 : 54 });
    const fx = spec.kind === 'rate' && !spec.sx.startsWith('year') ? (v => f(v, v % 1 ? 1 : 0) + '%') : (spec.sx.startsWith('year') || spec.sx.startsWith('life') ? (v => v) : (v => v + '%'));
    let s = axes(Pf, niceTicks(x0, x1, W < 480 ? 4 : 6).map(v => [v, fx(v)]), niceTicks(y0, y1, 5), spec.sx, 'what the client gets back (coupons included)', v => v);
    s += ln(Pf.l, Pf.Y(100), Pf.W - Pf.r, Pf.Y(100), 'thin', ` stroke="${C.ink}" stroke-dasharray="4 4"`) + txt(Pf.l + 6, Pf.Y(100) - 6, '100 invested', { s: 11, c: 'tm' });
    const jit = spec.sx.startsWith('year');
    s += `<g${Pf.cp}>` + lives.map((l, j) => {
      const xj = jit ? l.x + ((j * 0.6180339) % 1 - 0.5) * 0.35 : l.x;
      return `<circle cx="${r1(Pf.X(xj))}" cy="${r1(Pf.Y(l.paid))}" r="2.6" fill="${cats[l.cat][1]}" fill-opacity="0.42"/>`;
    }).join('') + '</g>';
    if (me) s += dot(Pf.X(me.x), Pf.Y(me.paid), 7, 'fw-k', ' stroke-width="2.5"') + txt(Pf.X(me.x) + 10, Pf.Y(me.paid) - 9, 'this life', { s: 12, b: 1, c: 'halo' });
    return `<svg class="fig-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="1,000 simulated lives: amount received against final level">${s}</svg>`;
  }

  function tallyHtml(spec, lives) {
    const cats = catsOf(spec), n = lives.length, cnt = {};
    lives.forEach(l => { cnt[l.cat] = (cnt[l.cat] || 0) + 1; });
    const mean = lives.reduce((a, l) => a + l.paid, 0) / n;
    const lossP = lives.filter(l => l.paid < 100 - 1e-9).length / n;
    const life = lives.reduce((a, l) => a + l.end / spec.spy, 0) / n;
    const order = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
    return `<dl class="psim-stats">
        <div><dt>Average received</dt><dd>${f(mean, 1)}</dd></div>
        <div><dt>Average life</dt><dd>${f(life, 1)} y</dd></div>
        <div><dt>Ends below 100</dt><dd>${f(lossP * 100, 0)}%</dd></div>
      </dl>
      <ul class="psim-bars">${order.map(k => `<li><span><i style="background:${cats[k][1]}"></i>${cats[k][0]}</span><b>${f(cnt[k] / n * 100, 0)}%</b><em style="--w:${r1(cnt[k] / n * 100)}%;--k:${cats[k][1]}"></em></li>`).join('')}</ul>`;
  }

  // Chart width in viewBox units follows the box on screen, so text keeps its size on a phone.
  const wOf = id => { const el = document.getElementById(id); const w = el ? el.clientWidth : 600; return Math.round(Math.max(300, Math.min(600, w || 600))); };

  function mount(container, product, color) {
    const host = container.querySelector('#productSimSection');
    const spec = SPECS[product.id];
    if (!host) return;
    if (!spec || typeof gaussian !== 'function') { host.remove(); return; }
    const pre = 'psim' + (++uid);
    host.style.setProperty('--c', color || C.ink);
    const sl = spec.sliders.map(([k, lab, a, b, st, d]) => slider(pre + k, lab, a, b, st, d)).join('');
    host.innerHTML = `
      <h2>Simulate a life</h2>
      <p class="psim-intro">One run of the market, date by date, and what the note pays. Change the market, simulate again, then look at a thousand lives at once.</p>
      <figure class="fig psim-fig">
        <div class="fig-art is-live">
          <span class="fig-live"><i data-lucide="mouse-pointer-click"></i> Interactive</span>
          <div id="${pre}Art"></div>
          ${keyHtml(spec)}
        </div>
        <div class="ob-controls fig-controls">${sl}
          <div class="fig-btns"><button type="button" class="btn btn-primary btn-sm" id="${pre}Go"><i data-lucide="shuffle"></i> Simulate a life</button></div>
        </div>
        <div class="fig-out" id="${pre}Out" aria-live="polite"></div>
      </figure>
      <h3 class="psim-h3">A thousand lives: the payoff, simulated</h3>
      <p class="psim-intro">Each dot is one simulated life: across, ${spec.sx}; up, everything the client gets back per 100 invested.</p>
      <div class="psim-mc">
        <div class="fig-art psim-cloud" id="${pre}Cloud"></div>
        <div class="psim-tally" id="${pre}Tally"></div>
      </div>
      <p class="psim-terms"><strong>Illustrative terms.</strong> ${spec.terms} ${spec.kind ? '' : 'Prices move with no drift and constant volatility.'} A teaching model, not a price.</p>`;
    let seed = 7, mcSeed = 1, lives = [], me = null;
    const run = (sd, prm) => { const rng = mulberry32(sd * 2654435761 >>> 0); const P = sample(spec, rng, prm); return { P, life: spec.run(P, prm, spec.spy) }; };
    const drawOne = () => {
      const prm = params(spec, pre), { P, life } = run(seed, prm);
      document.getElementById(pre + 'Art').innerHTML = drawLife(spec, P, life, prm, wOf(pre + 'Art'));
      document.getElementById(pre + 'Out').innerHTML = life.outcome;
      me = life;
    };
    const drawMany = () => {
      const prm = params(spec, pre);
      lives = [];
      for (let j = 0; j < 1000; j++) lives.push(run(100000 + mcSeed * 1000 + j, prm).life);
      document.getElementById(pre + 'Tally').innerHTML = tallyHtml(spec, lives);
      document.getElementById(pre + 'Cloud').innerHTML = drawCloud(spec, lives, me, wOf(pre + 'Cloud'));
    };
    const redrawCloud = () => { if (lives.length) document.getElementById(pre + 'Cloud').innerHTML = drawCloud(spec, lives, me, wOf(pre + 'Cloud')); };
    let tm;
    bindSliders(spec.sliders.map(([k]) => pre + k), () => { drawOne(); clearTimeout(tm); tm = setTimeout(drawMany, 120); });
    document.getElementById(pre + 'Go').addEventListener('click', () => { seed++; drawOne(); redrawCloud(); });
    drawOne(); drawMany();
    let lastW = wOf(pre + 'Art'), rt;
    const onResize = () => {
      if (!document.body.contains(host)) { window.removeEventListener('resize', onResize); return; }
      clearTimeout(rt);
      rt = setTimeout(() => { if (!document.body.contains(host)) return; const w = wOf(pre + 'Art'); if (w !== lastW) { lastW = w; drawOne(); redrawCloud(); } }, 150);
    };
    window.addEventListener('resize', onResize);
    if (window.lucide) lucide.createIcons();
  }

  window.ProductSim = { mount, has: id => !!SPECS[id], ids: () => Object.keys(SPECS) };
})();
