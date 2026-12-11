// ============================================
// DESK COURSE · FIGURES
// Explanatory diagrams placed inside lessons with
// <figure class="fig" data-fig="name"></figure>.
// Pure inline SVG (no images), some of them interactive.
// Relies on fundamentals.js: normCdf, normPdf, mulberry32, gaussian, slider, bindSliders.
// ============================================

(function () {
  const N = x => normCdf(x);
  const n = x => normPdf(x);
  const f = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '—');
  const pc = (v, d = 1) => (Number.isFinite(v) ? (v * 100).toFixed(d) + '%' : '—');
  const C = {
    blue: '#1c5fae', red: '#c91f28', green: '#00784a', violet: '#7a3ea0',
    ochre: '#c98a00', orange: '#e8730f', sky: '#4a9ad8', magenta: '#b5177d', grey: '#9aa1ad', ink: '#15181f'
  };
  let uid = 0;
  const FIGS = {};

  // ---------- svg kit ----------
  const r1 = v => Math.round(v * 10) / 10;
  function svg(w, h, body, label, minw) {
    return `<svg class="fig-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}"${minw ? ` style="--minw:${minw}px"` : ''}>${body}</svg>`;
  }
  function t(x, y, s, o = {}) {
    const a = o.a ? ` text-anchor="${o.a}"` : '';
    const w = o.b ? ' font-weight="800"' : (o.w ? ` font-weight="${o.w}"` : '');
    const c = o.c ? ` class="${o.c}"` : '';
    const fs = o.s || 14;
    const st = ` style="font-size:calc(var(--fsc, 1) * ${fs}px)${o.fill ? `;fill:${o.fill}` : ''}"`;
    const rot = o.rot ? ` transform="rotate(${o.rot} ${r1(x)} ${r1(y)})"` : '';
    return `<text x="${r1(x)}" y="${r1(y)}" font-size="${fs}"${a}${w}${c}${st}${rot}>${s}</text>`;
  }
  const sub = s => `<tspan dy="0.32em" font-size="0.72em">${s}</tspan><tspan dy="-0.32em">​</tspan>`;
  const sup = s => `<tspan dy="-0.45em" font-size="0.72em">${s}</tspan><tspan dy="0.45em">​</tspan>`;
  const ln = (x1, y1, x2, y2, c = 'k', extra = '') => `<line class="${c}" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"${extra}/>`;
  const pth = (d, c = 'k', extra = '') => `<path class="${c}" d="${d}"${extra}/>`;
  const rect = (x, y, w, h, c = 'box', rx = 3, extra = '') => `<rect class="${c}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${rx}"${extra}/>`;
  const dot = (x, y, r = 4, c = 'fk', extra = '') => `<circle class="${c}" cx="${r1(x)}" cy="${r1(y)}" r="${r}"${extra}/>`;
  function head(x1, y1, x2, y2, size = 9, c = 'fk') {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p1 = [x2 - size * Math.cos(a - 0.42), y2 - size * Math.sin(a - 0.42)];
    const p2 = [x2 - size * Math.cos(a + 0.42), y2 - size * Math.sin(a + 0.42)];
    return `<polygon class="${c}" points="${r1(x2)},${r1(y2)} ${r1(p1[0])},${r1(p1[1])} ${r1(p2[0])},${r1(p2[1])}"/>`;
  }
  function arrow(x1, y1, x2, y2, c = 'k', hc = 'fk', extra = '') {
    const a = Math.atan2(y2 - y1, x2 - x1);
    return ln(x1, y1, x2 - 6 * Math.cos(a), y2 - 6 * Math.sin(a), c, extra) + head(x1, y1, x2, y2, 9, hc);
  }
  // polyline arrow: pts [[x,y],...]
  function parrow(pts, c = 'k', hc = 'fk', extra = '') {
    const [xa, ya] = pts[pts.length - 2], [xb, yb] = pts[pts.length - 1];
    const a = Math.atan2(yb - ya, xb - xa);
    const q = pts.slice(0, -1).concat([[xb - 6 * Math.cos(a), yb - 6 * Math.sin(a)]]);
    return pth('M' + q.map(p => r1(p[0]) + ',' + r1(p[1])).join('L'), c, extra) + head(xa, ya, xb, yb, 9, hc);
  }
  function node(x, y, w, h, label, subl, c = 'box', lc) {
    return rect(x, y, w, h, c) +
      t(x + w / 2, y + (subl ? h / 2 - 3 : h / 2 + 5), label, { a: 'middle', b: 1, s: 15, fill: lc }) +
      (subl ? t(x + w / 2, y + h / 2 + 14, subl, { a: 'middle', s: 12, c: 'tm' }) : '');
  }

  // function plot frame
  function plot(o) {
    const P = Object.assign({ W: 560, H: 300, l: 52, r: 18, t: 26, b: 40 }, o);
    P.X = x => P.l + (x - P.x[0]) / (P.x[1] - P.x[0]) * (P.W - P.l - P.r);
    P.Y = y => P.H - P.b - (y - P.y[0]) / (P.y[1] - P.y[0]) * (P.H - P.t - P.b);
    const span = P.y[1] - P.y[0];
    const cy = y => Math.max(P.y[0] - span, Math.min(P.y[1] + span, y));
    P.fn = (fn, a = P.x[0], b = P.x[1], k = 160) => 'M' + Array.from({ length: k + 1 }, (_, i) => {
      const x = a + (b - a) * i / k; return r1(P.X(x)) + ',' + r1(P.Y(cy(fn(x))));
    }).join('L');
    P.pts = pts => 'M' + pts.map(([x, y]) => r1(P.X(x)) + ',' + r1(P.Y(cy(y)))).join('L');
    P.area = (fa, fb, a, b, k = 120) => {
      const xs = Array.from({ length: k + 1 }, (_, i) => a + (b - a) * i / k);
      return 'M' + xs.map(x => r1(P.X(x)) + ',' + r1(P.Y(cy(fa(x))))).join('L') + 'L' +
        xs.slice().reverse().map(x => r1(P.X(x)) + ',' + r1(P.Y(cy(fb(x))))).join('L') + 'Z';
    };
    P.id = 'fc' + (++uid);
    P.clip = `<clipPath id="${P.id}"><rect x="${P.l}" y="${P.t - 4}" width="${P.W - P.l - P.r}" height="${P.H - P.t - P.b + 8}"/></clipPath>`;
    P.cp = ` clip-path="url(#${P.id})"`;
    P.axes = (ax = {}) => {
      let s = P.clip;
      const yb = P.H - P.b;
      (ax.yt || []).forEach(([v]) => { s += ln(P.l, P.Y(v), P.W - P.r, P.Y(v), 'g'); });
      (ax.xg || []).forEach(v => { s += ln(P.X(v), P.t, P.X(v), yb, 'g'); });
      const x0 = ax.xAt !== undefined ? P.Y(ax.xAt) : yb;
      s += ln(P.l, x0, P.W - P.r, x0, 'k ax') + ln(P.l, P.t - 6, P.l, yb, 'k ax');
      (ax.xt || []).forEach(([v, lab]) => { s += ln(P.X(v), x0, P.X(v), x0 + 5, 'k ax') + t(P.X(v), yb + 19, lab, { a: 'middle', s: 13, c: 'tm' }); });
      (ax.yt || []).forEach(([v, lab]) => { s += t(P.l - 8, P.Y(v) + 4, lab, { a: 'end', s: 13, c: 'tm' }); });
      if (ax.xl) s += t(P.W - P.r, yb + 36, ax.xl, { a: 'end', s: 13, b: 1 });
      if (ax.yl) s += t(P.l + 6, P.t - 10, ax.yl, { s: 13, b: 1 });
      return s;
    };
    return P;
  }
  const key = items => `<div class="fig-key">${items.map(([c, lab, dash]) =>
    `<span><i style="--k:${c}"${dash ? ' class="dash"' : ''}></i>${lab}</span>`).join('')}</div>`;

  // ---------- frame ----------
  function frame(el, o) {
    const id = 'fg' + (++uid);
    el.innerHTML = `
      <p class="fig-swipe"><i data-lucide="move-horizontal"></i> Swipe sideways to see the whole figure</p>
      <div class="fig-art${o.interactive ? ' is-live' : ''}" id="${id}A">
        ${o.interactive ? '<span class="fig-live"><i data-lucide="mouse-pointer-click"></i> Interactive</span>' : ''}
        <div id="${id}S">${o.art || ''}</div>
        ${o.keyHtml || ''}
      </div>
      ${o.controls ? `<div class="ob-controls fig-controls">${o.controls}</div>` : ''}
      ${o.out ? `<div class="fig-out" id="${id}O" aria-live="polite"></div>` : ''}
      <figcaption><span class="fig-num">Figure</span>${o.caption}</figcaption>`;
    const artEl = document.getElementById(id + 'A');
    requestAnimationFrame(() => {
      if (artEl.scrollWidth > artEl.clientWidth + 4) el.classList.add('fig-scrolls');
    });
    return {
      id,
      art: html => { document.getElementById(id + 'S').innerHTML = html; },
      out: html => { const e = document.getElementById(id + 'O'); if (e) e.innerHTML = html; }
    };
  }
  const val = id => parseFloat(document.getElementById(id).value);
  const btn = (id, icon, text, cls = 'btn-secondary') => `<button type="button" class="btn ${cls} btn-sm" id="${id}"><i data-lucide="${icon}"></i> ${text}</button>`;
  const chips = (id, items, active) => `<div class="fig-chips" id="${id}" role="group">${items.map(([v, lab]) =>
    `<button type="button" class="topic-chip${v === active ? ' active' : ''}" data-v="${v}" aria-pressed="${v === active}">${lab}</button>`).join('')}</div>`;
  function onChips(id, fn) {
    const box = document.getElementById(id);
    box.addEventListener('click', e => {
      const b = e.target.closest('button[data-v]');
      if (!b) return;
      box.querySelectorAll('button').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', x === b); });
      fn(b.dataset.v);
    });
  }
  const on = (id, ev, fn) => { const e = document.getElementById(id); if (e) e.addEventListener(ev, fn); };
  const ids = (p, names) => names.map(s => p + s);

  // ---------- finance helpers ----------
  function bs(S, K, T, r, s, q = 0) {
    if (T <= 1e-9) return { c: Math.max(S - K, 0), p: Math.max(K - S, 0), delta: S > K ? 1 : 0, gamma: 0, vega: 0, d1: S > K ? 9 : -9, d2: S > K ? 9 : -9 };
    const sd = s * Math.sqrt(T);
    const d1 = (Math.log(S / K) + (r - q + 0.5 * s * s) * T) / sd, d2 = d1 - sd;
    const dq = Math.exp(-q * T), dr = Math.exp(-r * T);
    return {
      c: S * dq * N(d1) - K * dr * N(d2), p: K * dr * N(-d2) - S * dq * N(-d1), d1, d2,
      delta: dq * N(d1), gamma: dq * n(d1) / (S * sd), vega: S * dq * n(d1) * Math.sqrt(T),
      theta: -S * dq * n(d1) * s / (2 * Math.sqrt(T)) - r * K * dr * N(d2) + q * S * dq * N(d1)
    };
  }
  function amPut(S, K, T, r, s, steps = 120) {
    const dt = T / steps, u = Math.exp(s * Math.sqrt(dt)), p = (Math.exp(r * dt) - 1 / u) / (u - 1 / u), disc = Math.exp(-r * dt);
    const v = new Float64Array(steps + 1);
    for (let i = 0; i <= steps; i++) v[i] = Math.max(K - S * Math.pow(u, steps - 2 * i), 0);
    for (let j = steps - 1; j >= 0; j--) {
      for (let i = 0; i <= j; i++) v[i] = Math.max(disc * (p * v[i] + (1 - p) * v[i + 1]), K - S * Math.pow(u, j - 2 * i));
    }
    return v[0];
  }
  function bm(seed, k, T = 1) { // Brownian path on k steps
    const rnd = mulberry32(seed), out = [0], dt = T / k;
    for (let i = 0; i < k; i++) out.push(out[i] + gaussian(rnd) * Math.sqrt(dt));
    return out;
  }

  // =====================================================
  // PART I · MARKETS
  // =====================================================

  FIGS['cg-split'] = el => {
    const r = 0.03, yrs = 5, zc = 100 / Math.pow(1 + r, yrs), bud = 100 - zc, X = 0.20, part = bud / (X * 100);
    const W = 560, H = 300, base = 280, sc = 1.8, bw = 118;
    const yOf = v => base - v * sc;
    let s = '';
    // day 0 bar
    s += t(40 + bw / 2, 30, 'Day 0', { a: 'middle', b: 1, s: 14 });
    s += rect(40, yOf(100), bw, bud * sc, 'fa-soft', 2) + rect(40, yOf(zc), bw, zc * sc, 'box', 2);
    s += t(40 + bw / 2, yOf(zc) + zc * sc / 2 - 4, 'Zero-coupon', { a: 'middle', b: 1, s: 14 });
    s += t(40 + bw / 2, yOf(zc) + zc * sc / 2 + 14, f(zc, 1), { a: 'middle', s: 13, c: 'tm' });
    s += t(40 + bw + 10, yOf(100) + bud * sc / 2 + 5, `option budget ${f(bud, 1)}`, { s: 13, b: 1 });
    s += ln(30, yOf(100), 40 + bw + 8, yOf(100), 'k d');
    s += t(26, yOf(100) + 4, '100', { a: 'end', s: 13, b: 1 });
    // arrow to maturity
    s += arrow(300, 170, 380, 170, 'k');
    s += t(340, 160, `${yrs} years`, { a: 'middle', s: 12, c: 'tm' });
    s += t(340, 190, `ZC rate ${pc(r, 0)}`, { a: 'middle', s: 12, c: 'tm' });
    // maturity bar
    const x2 = 400;
    s += t(x2 + bw / 2, 30, 'Maturity', { a: 'middle', b: 1, s: 14 });
    s += rect(x2, yOf(100), bw, 100 * sc, 'box', 2);
    s += t(x2 + bw / 2, yOf(50) - 4, 'Capital', { a: 'middle', b: 1, s: 14 });
    s += t(x2 + bw / 2, yOf(50) + 14, '100 guaranteed', { a: 'middle', s: 13, c: 'tm' });
    s += rect(x2, yOf(100) - 50, bw, 48, 'fa-soft dash-a', 2);
    s += t(x2 + bw / 2, yOf(100) - 30, `${pc(part, 0)} ×`, { a: 'middle', b: 1, s: 14 });
    s += t(x2 + bw / 2, yOf(100) - 13, 'max(0, perf)', { a: 'middle', s: 13 });
    s += ln(x2 - 6, base, x2 + bw + 6, base, 'k ax') + ln(34, base, 40 + bw + 6, base, 'k ax');
    const c = frame(el, {
      art: svg(W, H, s, 'Capital guaranteed note decomposition'),
      caption: `The note on day 0 and at maturity. With a ${pc(r, 0)} zero-coupon rate over ${yrs} years, the zero-coupon costs ${f(zc, 2)} and leaves ${f(bud, 2)} to buy the option. If that option costs ${pc(X, 0)} of nominal, the participation is ${f(bud, 2)} / ${f(X * 100, 0)} = ${pc(part, 0)}.`
    });
    return c;
  };

  FIGS['desk-org'] = el => {
    const W = 580, H = 300;
    let s = '';
    s += t(80, 22, 'CLIENTS', { a: 'middle', b: 1, s: 12, c: 'tm' });
    s += t(290, 22, 'FRONT OFFICE', { a: 'middle', b: 1, s: 12, c: 'tm' });
    s += t(500, 22, 'MARKETS', { a: 'middle', b: 1, s: 12, c: 'tm' });
    const cl = [['Retail', 'networks, private banks'], ['Institutionals', 'insurers, pension funds'], ['Corporates', 'companies, SMEs']];
    cl.forEach(([a, b], i) => { s += node(10, 40 + i * 86, 140, 58, a, b); });
    const fo = [['Sales', 'sell the products'], ['Structuring', 'build and price'], ['Trading', 'hedge and manage']];
    fo.forEach(([a, b], i) => { s += node(215, 40 + i * 86, 150, 58, a, b, i === 1 ? 'box-a' : 'box'); });
    s += node(430, 126, 140, 58, 'Hedge', 'listed and OTC');
    // clients -> sales
    cl.forEach((_, i) => { s += arrow(150, 69 + i * 86, 215, 69, 'm', 'fm'); });
    s += t(183, 58, 'needs', { a: 'middle', s: 12, c: 'tm' });
    // sales <-> structuring <-> trading
    s += arrow(276, 98, 276, 126, 'k') + arrow(304, 126, 304, 98, 'k');
    s += arrow(276, 184, 276, 212, 'k') + arrow(304, 212, 304, 184, 'k');
    s += t(372, 116, 'term sheet', { s: 12, c: 'tm' });
    s += t(372, 202, 'price, risk', { s: 12, c: 'tm' });
    // trading -> market
    s += parrow([[365, 241], [500, 241], [500, 184]], 'a', 'fa');
    s += t(436, 260, 'delta, vega hedges', { a: 'middle', s: 12, c: 'tm' });
    frame(el, {
      art: svg(W, H, s, 'Front office organisation', 460),
      caption: 'Sales bring client needs, structuring turns them into a product and a price, trading carries and hedges the risk on the market.'
    });
  };

  FIGS['emtn'] = el => {
    const W = 600, H = 380;
    const B = { client: [16, 70], struct: [230, 70], treas: [444, 70], rates: [444, 290], exotic: [230, 290] };
    const bw = 140, bh = 58;
    const L = {
      client: ['Client', 'buys the note'], struct: ['Structuring', 'book de montage'], treas: ['Treasury', 'funding'],
      rates: ['Vanilla rates', 'trading book'], exotic: ['Exotic equity', 'trading book']
    };
    let s = '';
    Object.keys(B).forEach(k => { s += `<g data-k="${k}">${node(B[k][0], B[k][1], bw, bh, L[k][0], L[k][1])}</g>`; });
    const g = (k, inner) => `<g data-k="${k}">${inner}</g>`;
    s += g('a1', arrow(156, 99, 230, 99, 'k') + t(193, 90, '100', { a: 'middle', b: 1, s: 14 }) + t(193, 120, '1', { a: 'middle', s: 11, c: 'tm' }));
    s += g('a2', arrow(370, 99, 444, 99, 'k') + t(407, 90, '100', { a: 'middle', b: 1, s: 14 }) + t(407, 120, '2', { a: 'middle', s: 11, c: 'tm' }));
    s += g('a3', arrow(514, 128, 514, 290, 'k d') + t(504, 196, 'Euribor + spread', { a: 'end', b: 1, s: 13 }) + t(504, 213, 'running, 3 · 4', { a: 'end', s: 12, c: 'tm' }));
    s += g('a4', arrow(444, 319, 370, 319, 'k') + t(407, 310, 'upfront', { a: 'middle', b: 1, s: 13 }) + t(407, 340, '4 · 5', { a: 'middle', s: 11, c: 'tm' }));
    s += g('a5', parrow([[230, 336], [86, 336], [86, 128]], 'a', 'fa') + t(96, 240, 'option payoff', { b: 1, s: 13 }) + t(96, 256, 'at maturity · 6', { s: 12, c: 'tm' }));
    s += g('a6', parrow([[514, 70], [514, 34], [100, 34], [100, 70]], 'a', 'fa') + t(307, 26, '100 returned at maturity · 6', { a: 'middle', b: 1, s: 13 }));
    s += g('opt', t(300, 372, 'buys the option', { a: 'middle', s: 12, c: 'tm' }));
    const steps = [
      ['The client pays 100 for the note.', ['a1', 'client', 'struct']],
      ['The 100 is placed with Treasury for the life of the deal.', ['a2', 'struct', 'treas']],
      ['Treasury pays an interbank rate plus a spread on the deposit. The spread reflects the bank\'s credit and liquidity.', ['a3', 'treas']],
      ['Those floating flows go, as they come, to the vanilla rates book, which pays their value upfront at the start.', ['a3', 'a4', 'rates']],
      ['The upfront reaches the exotic equity book, which uses it to buy the option.', ['a4', 'exotic', 'opt']],
      ['At maturity the exotic book pays the option payoff and Treasury returns the 100: the client receives 100 + payoff.', ['a5', 'a6', 'client', 'exotic', 'treas']]
    ];
    const p = 'em' + (++uid);
    const c = frame(el, {
      interactive: true,
      art: svg(W, H, s, 'EMTN booking flows', 480),
      controls: `<div class="fig-stepper">${btn(p + 'p', 'arrow-left', 'Back')}${btn(p + 'n', 'arrow-right', 'Next step', 'btn-primary')}${btn(p + 'a', 'eye', 'Show all')}</div>`,
      out: true,
      caption: 'The flows behind one structured note. Solid arrows happen at inception, the dashed one runs during the life of the deal, the coloured ones at maturity. Step through them in order.'
    });
    let k = -1;
    const art = document.getElementById(c.id + 'S');
    const show = () => {
      const onSet = k < 0 ? null : new Set(steps[k][1]);
      art.querySelectorAll('[data-k]').forEach(g2 => g2.classList.toggle('is-off', !!onSet && !onSet.has(g2.dataset.k)));
      c.out(k < 0 ? '<span class="fig-step">All</span> Every flow of the note. Press <strong>Next step</strong> to follow them one by one.'
        : `<span class="fig-step">${k + 1}/6</span> ${steps[k][0]}`);
    };
    el.querySelectorAll('.fig-stepper .btn').forEach((b, i) => {
      b.addEventListener('click', () => {
        if (i === 0) k = k <= 0 ? -1 : k - 1;
        if (i === 1) k = k >= 5 ? 0 : k + 1;
        if (i === 2) k = -1;
        show();
      });
    });
    show();
  };

  // =====================================================
  // PART I · OPTION BASICS
  // =====================================================

  FIGS['parity'] = el => {
    const W = 580, H = 250, K = 100;
    const panel = (x0, title, legs, sumLab) => {
      const P = plot({ W, H, l: x0 + 10, r: W - x0 - 250, t: 40, b: 36, x: [40, 160], y: [0, 170] });
      let s = P.clip + ln(P.l, P.Y(0), P.W - P.r, P.Y(0), 'k ax') + ln(P.l, P.t - 6, P.l, P.Y(0), 'k ax');
      s += t(P.l, 22, title, { b: 1, s: 15 });
      legs.forEach(([fn, col]) => { s += pth(P.fn(fn), 'thin d', ` stroke="${col}"${P.cp}`); });
      s += pth(P.fn(S => Math.max(K, S)), 'a', P.cp);
      s += ln(P.X(K), P.Y(0), P.X(K), P.Y(0) + 5, 'k ax') + t(P.X(K), P.Y(0) + 18, 'K', { a: 'middle', s: 13, c: 'tm' });
      s += t(P.X(160) - 2, P.Y(160) - 8, sumLab, { a: 'end', s: 12, b: 1 });
      s += t(P.W - P.r, P.Y(0) + 18, 'S' + sub('T'), { a: 'end', s: 13, c: 'tm' });
      return s;
    };
    let s = panel(0, 'Call + zero-coupon K', [[S => Math.max(S - K, 0), C.blue], [() => K, C.grey]], 'max(K, S' + sub('T') + ')');
    s += t(W / 2, H / 2, '=', { a: 'middle', s: 34, b: 1 });
    s += panel(310, 'Put + share', [[S => Math.max(K - S, 0), C.red], [S => S, C.grey]], 'max(K, S' + sub('T') + ')');
    frame(el, {
      art: svg(W, H, s, 'Put-call parity payoffs', 460),
      keyHtml: key([[C.blue, 'call', 1], [C.red, 'put', 1], [C.grey, 'cash K or share', 1], ['var(--c)', 'portfolio']]),
      caption: 'Both portfolios pay exactly max(K, S<sub>T</sub>) at maturity, with nothing in between. Same terminal value, so the same value today: C + Ke<sup>−r(T−t)</sup> = P + S.'
    });
  };

  FIGS['time-value'] = el => {
    const p = 'tv' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: chips(p + 'k', [['call', 'Call'], ['put', 'Put']], 'call') + slider(p + 'T', 'Time to maturity (years)', 0.05, 3, 0.05, 1) + slider(p + 'r', 'Rate (%)', 0, 10, 0.5, 5),
      out: true,
      keyHtml: key([['var(--c)', 'premium'], [C.ink, 'intrinsic value'], ['var(--c-soft)', 'time value > 0'], ['#f3c4c6', 'time value < 0']]),
      caption: 'Premium = intrinsic value + time value. The gap is widest at the money. Switch to the put: deep in the money, the European premium falls <em>below</em> its intrinsic value when rates are positive. Set the rate to 0 and the negative zone disappears.'
    });
    let kind = 'call';
    const draw = () => {
      const T = val(p + 'T'), r = val(p + 'r') / 100, K = 100, sg = 0.25;
      const P = plot({ x: [40, 160], y: [0, 62] });
      const prem = S => (kind === 'call' ? bs(S, K, T, r, sg).c : bs(S, K, T, r, sg).p);
      const intr = S => (kind === 'call' ? Math.max(S - K, 0) : Math.max(K - S, 0));
      let s = P.axes({ xt: [[60, '60'], [80, '80'], [100, 'K = 100'], [120, '120'], [140, '140']], yt: [[0, '0'], [20, '20'], [40, '40'], [60, '60']], xl: 'spot S', yl: 'value' });
      s += pth(P.area(S => Math.max(prem(S), intr(S)), intr, 40, 160), 'fsh', P.cp);
      s += pth(P.area(intr, S => Math.min(prem(S), intr(S)), 40, 160), 'fneg', P.cp);
      s += pth(P.fn(intr), 'k', P.cp) + pth(P.fn(prem), 'a', P.cp);
      // negative time value boundary
      let neg = null;
      if (kind === 'put') for (let S = 40; S <= 100; S += 0.25) if (prem(S) < intr(S) - 1e-6) neg = S;
      if (neg) s += t(P.X(48), P.Y(intr(48)) - 26, 'negative time value', { s: 12, b: 1, fill: C.red });
      c.art(svg(560, 300, s, 'Intrinsic and time value'));
      const tvATM = prem(K) - intr(K);
      c.out(`Time value at the money: <strong>${f(tvATM)}</strong>` + (kind === 'put' ? (neg ? ` · negative below S ≈ <strong>${f(neg, 0)}</strong>` : ' · never negative here') : ''));
    };
    bindSliders([p + 'T', p + 'r'], draw);
    onChips(p + 'k', v => { kind = v; draw(); });
    draw();
  };

  FIGS['early-exercise'] = el => {
    const p = 'ee' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 'r', 'Rate (%)', 0, 12, 0.5, 6) + slider(p + 's', 'Volatility (%)', 10, 50, 1, 25),
      out: true,
      keyHtml: key([[C.ink, 'exercise now: K − S'], [C.blue, 'European put', 1], ['var(--c)', 'American put']]),
      caption: 'K = 100, one year. The European put dips under the exercise value deep in the money; the American put never does, because it can always be exercised. Their gap is the early-exercise premium. Set the rate to 0: the two curves merge.'
    });
    const draw = () => {
      const r = val(p + 'r') / 100, s = val(p + 's') / 100, K = 100, T = 1;
      const P = plot({ x: [40, 140], y: [0, 62] });
      const xs = Array.from({ length: 51 }, (_, i) => 40 + i * 2);
      const am = xs.map(S => [S, amPut(S, K, T, r, s, 90)]);
      let out = P.axes({ xt: [[50, '50'], [75, '75'], [100, 'K'], [125, '125']], yt: [[0, '0'], [20, '20'], [40, '40'], [60, '60']], xl: 'spot S', yl: 'put value' });
      out += pth(P.fn(S => Math.max(K - S, 0)), 'k', P.cp);
      out += pth(P.fn(S => bs(S, K, T, r, s).p), 'thin d', ` stroke="${C.blue}"${P.cp}`);
      out += pth(P.pts(am), 'a', P.cp);
      // exercise boundary: largest S where American = intrinsic
      let bnd = null;
      am.forEach(([S, v]) => { if (Math.abs(v - (K - S)) < 1e-3 && K - S > 0) bnd = S; });
      if (bnd) out += ln(P.X(bnd), P.Y(0), P.X(bnd), P.Y(K - bnd), 'm d') + t(P.X(bnd) + 4, P.Y(0) - 8, 'exercise below ≈ ' + f(bnd, 0), { s: 12, b: 1 });
      c.art(svg(560, 300, out, 'American versus European put'));
      const prem = amPut(80, K, T, r, s, 150) - bs(80, K, T, r, s).p;
      c.out(`Early-exercise premium at S = 80: <strong>${f(prem)}</strong>` + (r === 0 ? ' · zero rates: never exercise early' : ''));
    };
    bindSliders([p + 'r', p + 's'], draw);
    draw();
  };

  // =====================================================
  // PART I · STOCHASTIC
  // =====================================================

  FIGS['two-views'] = el => {
    const p = 'tw' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 't', 'Fix t', 0.1, 0.95, 0.05, 0.6) + `<div class="fig-btns">${btn(p + 'n', 'shuffle', 'New world ω')}</div>`,
      keyHtml: key([['var(--c)', 'fix ω: one path'], [C.grey, 'other states of the world'], [C.ink, 'fix t: the law of X(t)']]),
      caption: 'One object, two readings. Fixing the state of the world ω gives a path, an ordinary function of time. Fixing the date t gives a random variable, whose spread grows like √t.'
    });
    let seed = 7;
    const draw = () => {
      const tt = val(p + 't');
      const k = 120, P = plot({ W: 560, H: 300, r: 110, x: [0, 1], y: [-2.6, 2.6] });
      let s = P.axes({ xt: [[0, '0'], [0.5, '0.5'], [1, 'T']], yt: [[-2, '−2'], [0, '0'], [2, '2']], xl: 'time', yl: 'X(t, ω)' });
      const paths = Array.from({ length: 9 }, (_, j) => bm(seed * 31 + j, k));
      paths.forEach((w, j) => { if (j) s += pth(P.pts(w.map((y, i) => [i / k, y])), 'thin', ` stroke="${C.grey}"${P.cp}`); });
      s += pth(P.pts(paths[0].map((y, i) => [i / k, y])), 'a', P.cp);
      const ix = Math.round(tt * k);
      s += ln(P.X(tt), P.t - 4, P.X(tt), P.H - P.b, 'k d');
      paths.forEach((w, j) => { s += dot(P.X(tt), P.Y(w[ix]), j ? 3 : 4.5, j ? 'fk' : 'fa'); });
      // sideways density of X(t) ~ N(0, t)
      const sd = Math.sqrt(tt), x0 = P.W - P.r + 12;
      const dens = Array.from({ length: 81 }, (_, i) => { const y = -2.6 + 5.2 * i / 80; return [x0 + 58 * n(y / sd) / sd, P.Y(y)]; });
      s += pth('M' + dens.map(([x, y]) => r1(x) + ',' + r1(y)).join('L'), 'k');
      s += ln(x0, P.t, x0, P.H - P.b, 'k ax');
      s += t(x0 + 4, P.t - 8, 'law of X(' + f(tt, 2) + ')', { s: 12, b: 1 });
      s += t(x0 + 4, P.H - P.b + 18, 'σ = √t = ' + f(sd, 2), { s: 12, c: 'tm' });
      c.art(svg(560, 300, s, 'Paths and marginal law of a stochastic process'));
    };
    bindSliders([p + 't'], draw);
    on(p + 'n', 'click', () => { seed++; draw(); });
    draw();
  };

  FIGS['markov'] = el => {
    const W = 560, H = 270;
    const P = plot({ W, H, x: [0, 1.6], y: [70, 135], b: 34 });
    let s = P.axes({ xt: [[0, 't₀'], [1, 't' + sub('m−1')], [1.6, 't' + sub('m')]], xl: '', yl: 'X(t)' });
    const h1 = [[0, 88], [0.15, 95], [0.3, 91], [0.45, 102], [0.6, 99], [0.75, 108], [0.9, 104], [1, 110]];
    const h2 = [[0, 124], [0.15, 118], [0.3, 121], [0.45, 112], [0.6, 116], [0.75, 106], [0.9, 113], [1, 110]];
    s += pth(P.pts(h1), 'thin', ` stroke="${C.blue}"`) + pth(P.pts(h2), 'thin', ` stroke="${C.red}"`);
    s += t(P.X(0.05), P.Y(86) + 18, 'history A', { s: 12, b: 1, fill: C.blue }) + t(P.X(0.05), P.Y(126) - 8, 'history B', { s: 12, b: 1, fill: C.red });
    // fan
    const x1 = 1, y1 = 110;
    s += pth(P.area(x => y1 + 1.64 * 14 * Math.sqrt(x - x1), x => y1 - 1.64 * 14 * Math.sqrt(x - x1), 1, 1.6), 'fsh');
    [-1.64, 0, 1.64].forEach(z => { s += pth(P.fn(x => y1 + z * 14 * Math.sqrt(x - x1), 1, 1.6), z ? 'thin d' : 'a', z ? ` stroke="${C.grey}"` : ''); });
    s += dot(P.X(1), P.Y(110), 5.5, 'fa');
    s += t(P.X(1) - 8, P.Y(110) - 12, 'same present', { a: 'end', s: 12, b: 1 });
    s += t(P.X(1.58), P.Y(110) - 36, 'same law', { a: 'end', s: 13, b: 1 });
    s += t(P.X(1.58), P.Y(110) - 20, 'for both histories', { a: 'end', s: 12, c: 'tm' });
    frame(el, {
      art: svg(W, H, s, 'Markov property'),
      caption: 'Two different pasts reach the same value at t<sub>m−1</sub>. For a Markov process the law of X(t<sub>m</sub>) is the same in both cases: the past acts only through the present.'
    });
  };

  FIGS['scaling'] = el => {
    const p = 'sc' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: chips(p + 'k', [['4', 'N = 4'], ['16', '16'], ['64', '64'], ['1024', '1024']], '16') + `<div class="fig-btns">${btn(p + 'n', 'shuffle', 'New path')}</div>`,
      out: true,
      keyHtml: key([['var(--c)', 'Σ u' + '<sub>i</sub>√Δt'], [C.grey, '±√t and ±2√t', 1]]),
      caption: 'The same Brownian path seen with N = 4 to 1024 steps. Each step is u<sub>i</sub>√Δt with u<sub>i</sub> ~ N(0,1). Refining the grid adds detail without changing the scale: W(T) keeps variance NΔt = T, and the path stays mostly inside the ±2√t envelope.'
    });
    let seed = 3, N0 = 16;
    const draw = () => {
      const fine = bm(seed, 1024);
      const P = plot({ x: [0, 1], y: [-3, 3] });
      let s = P.axes({ xt: [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, 'T = 1']], yt: [[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']], xl: 'time', yl: 'W(t)' });
      [1, 2].forEach(z => { s += pth(P.fn(x => z * Math.sqrt(x), 0, 1), 'thin d', ` stroke="${C.grey}"`) + pth(P.fn(x => -z * Math.sqrt(x), 0, 1), 'thin d', ` stroke="${C.grey}"`); });
      const st = 1024 / N0, pts = [];
      for (let i = 0; i <= N0; i++) pts.push([i / N0, fine[i * st]]);
      s += pth(P.pts(pts), 'a', P.cp);
      if (N0 <= 16) pts.forEach(([x, y]) => { s += dot(P.X(x), P.Y(y), 3.2, 'fa'); });
      c.art(svg(560, 300, s, 'Random walk converging to Brownian motion'));
      c.out(`N = ${N0} steps · Δt = ${f(1 / N0, 4)} · step size √Δt = ${f(Math.sqrt(1 / N0), 3)} · W(T) = <strong>${f(fine[1024])}</strong>`);
    };
    onChips(p + 'k', v => { N0 = +v; draw(); });
    on(p + 'n', 'click', () => { seed++; draw(); });
    draw();
  };

  // =====================================================
  // PART II · BLACK-SCHOLES
  // =====================================================

  FIGS['replication'] = el => {
    const W = 560, H = 290;
    let s = '';
    const A = [280, 50], Bp = [100, 230], Cp = [460, 230];
    s += pth(`M${A[0]},${A[1]}L${Bp[0]},${Bp[1]}L${Cp[0]},${Cp[1]}Z`, 'g', ' stroke-width="2"');
    s += node(A[0] - 75, A[1] - 26, 150, 52, 'Option', 'O(t, S)', 'box-a');
    s += node(Bp[0] - 75, Bp[1] - 26, 150, 52, 'Underlying', 'δ shares');
    s += node(Cp[0] - 75, Cp[1] - 26, 150, 52, 'Risk-free', 'earns r dt');
    s += t(280, 160, 'over [t, t + dt]', { a: 'middle', s: 13, c: 'tm' });
    s += t(280, 178, 'any one = a mix of the other two', { a: 'middle', s: 14, b: 1 });
    s += t(130, 130, 'δ = ∂O/∂S', { a: 'middle', s: 13, b: 1, rot: -45 });
    s += t(428, 130, 'π − δS in cash', { a: 'middle', s: 13, b: 1, rot: 45 });
    s += t(280, 250, 'rebalance δ continuously', { a: 'middle', s: 13, c: 'tm' });
    frame(el, {
      art: svg(W, H, s, 'Local redundancy of three assets', 440),
      caption: 'The heart of Black-Scholes: option, share and cash are locally redundant. Hold δ = ∂O/∂S shares and the rest in cash, rebalance at every instant, and the portfolio tracks the option to the end. No arbitrage then forces the PDE.'
    });
  };

  FIGS['q-density'] = el => {
    const p = 'qd' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 'K', 'Strike K', 60, 150, 1, 110) + slider(p + 's', 'Volatility (%)', 5, 60, 1, 25) + slider(p + 'T', 'Maturity (years)', 0.25, 5, 0.25, 1),
      out: true,
      keyHtml: key([['var(--c)', 'risk-neutral density of S' + '<sub>T</sub>'], ['var(--c-soft)', 'P(S' + '<sub>T</sub> > K) = N(d' + '<sub>2</sub>)']]),
      caption: 'Under the risk-neutral measure S<sub>T</sub> is lognormal around the forward. The shaded area is the probability of exercise, N(d<sub>2</sub>). S<sub>0</sub> = 100, r = 2%.'
    });
    const draw = () => {
      const K = val(p + 'K'), sg = val(p + 's') / 100, T = val(p + 'T'), r = 0.02, S0 = 100;
      const m = Math.log(S0) + (r - sg * sg / 2) * T, sd = sg * Math.sqrt(T);
      const dens = x => (x <= 0 ? 0 : n((Math.log(x) - m) / sd) / (x * sd));
      let ymax = 0;
      for (let x = 5; x < 300; x += 1) ymax = Math.max(ymax, dens(x));
      const P = plot({ x: [0, 250], y: [0, ymax * 1.15] });
      let s = P.axes({ xt: [[0, '0'], [50, '50'], [100, '100'], [150, '150'], [200, '200'], [250, '250']], xl: 'S' + sub('T'), yl: 'density' });
      s += pth(P.area(dens, () => 0, K, 250), 'fsh', P.cp);
      s += pth(P.fn(dens, 0.5, 250, 240), 'a', P.cp);
      s += ln(P.X(K), P.t, P.X(K), P.H - P.b, 'k d') + t(P.X(K) + 5, P.t + 10, 'K = ' + K, { s: 13, b: 1 });
      const fwd = S0 * Math.exp(r * T);
      s += ln(P.X(fwd), P.H - P.b, P.X(fwd), P.H - P.b - 8, 'k') + t(P.X(fwd), P.H - P.b - 12, 'fwd', { a: 'middle', s: 11, c: 'tm' });
      c.art(svg(560, 300, s, 'Risk-neutral density'));
      const b = bs(S0, K, T, r, sg);
      c.out(`N(d<sub>2</sub>) = <strong>${pc(N(b.d2))}</strong> · N(d<sub>1</sub>) = ${pc(N(b.d1))} · call = ${f(b.c)}`);
    };
    bindSliders([p + 'K', p + 's', p + 'T'], draw);
    draw();
  };

  FIGS['atmf'] = el => {
    const P = plot({ x: [0, 1.2], y: [0, 0.5] });
    let s = P.axes({ xt: [[0, '0'], [0.2, '0.2'], [0.4, '0.4'], [0.6, '0.6'], [0.8, '0.8'], [1, '1'], [1.2, '1.2']], yt: [[0, '0'], [0.1, '0.1'], [0.2, '0.2'], [0.3, '0.3'], [0.4, '0.4']], xl: 'σ√T', yl: 'C / S' });
    const exact = x => 2 * N(x / 2) - 1;
    s += pth(P.fn(x => 0.4 * x, 0, 1.2), 'k d');
    s += pth(P.fn(exact, 0, 1.2), 'a');
    s += dot(P.X(0.2), P.Y(exact(0.2)), 4.5, 'fa');
    s += t(P.X(0.2) + 8, P.Y(exact(0.2)) + 18, '20% vol, 1 year: 0.0797 vs 0.08', { s: 12, b: 1 });
    s += t(P.X(0.98), P.Y(0.45), '0.4 σ√T', { a: 'end', s: 13, b: 1 });
    s += t(P.X(1.19), P.Y(0.25), 'exact: 2N(σ√T/2) − 1', { a: 'end', s: 13, b: 1, fill: 'var(--c)' });
    frame(el, {
      art: svg(560, 300, s, 'At the money forward approximation'),
      keyHtml: key([['var(--c)', 'exact ATMF call / S'], [C.ink, '0.4 σ√T', 1]]),
      caption: 'The rule of thumb is a first-order expansion, with 1/√(2π) ≈ 0.4. It is excellent while σ√T stays below about 0.5, then overprices because the exact curve bends.'
    });
  };

  FIGS['quanto'] = el => {
    const p = 'qt' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 'rho', 'Correlation ρ(X, S)', -1, 1, 0.05, 0.5) + slider(p + 'sS', 'σ share (%)', 5, 50, 1, 25) + slider(p + 'sX', 'σ FX (%)', 2, 25, 1, 10),
      out: true,
      keyHtml: key([[C.ink, 'plain forward (drift r' + '<sub>f</sub>)', 1], ['var(--c)', 'quanto forward (drift r' + '<sub>f</sub> − ρσ' + '<sub>S</sub>σ' + '<sub>X</sub>)']]),
      caption: 'The quanto adjustment over five years, with r<sub>f</sub> = 3% and S<sub>0</sub> = 100. Positive correlation lowers the quanto forward, so a quanto call is cheaper; negative correlation raises it.'
    });
    const draw = () => {
      const rho = val(p + 'rho'), sS = val(p + 'sS') / 100, sX = val(p + 'sX') / 100, rf = 0.03;
      const adj = rho * sS * sX;
      const P = plot({ x: [0, 5], y: [80, 135] });
      let s = P.axes({ xt: [[0, '0'], [1, '1y'], [2, '2y'], [3, '3y'], [4, '4y'], [5, '5y']], yt: [[80, '80'], [100, '100'], [120, '120']], xl: 'maturity', yl: 'forward' });
      s += pth(P.fn(T => 100 * Math.exp(rf * T), 0, 5), 'k d', P.cp);
      s += pth(P.area(T => 100 * Math.exp(rf * T), T => 100 * Math.exp((rf - adj) * T), 0, 5), 'fsh', P.cp);
      s += pth(P.fn(T => 100 * Math.exp((rf - adj) * T), 0, 5), 'a', P.cp);
      c.art(svg(560, 300, s, 'Quanto forward'));
      c.out(`Quanto adjustment ρσ<sub>S</sub>σ<sub>X</sub> = <strong>${f(adj * 1e4, 0)} bp</strong> a year · 5y quanto forward ${f(100 * Math.exp((rf - adj) * 5))} vs ${f(100 * Math.exp(rf * 5))}`);
    };
    bindSliders([p + 'rho', p + 'sS', p + 'sX'], draw);
    draw();
  };

  FIGS['dividend-drop'] = el => {
    const P = plot({ x: [0, 1], y: [84, 112], H: 260 });
    let s = P.axes({ xt: [[0, '0'], [0.35, 'ex-div 1'], [0.75, 'ex-div 2'], [1, 'T']], xg: [0.35, 0.75], yt: [[90, '90'], [100, '100'], [110, '110']], xl: '', yl: 'share price' });
    const w = bm(11, 200), D = 5, drops = [70, 150];
    const pts = [];
    let shift = 0;
    const jumps = [];
    for (let i = 0; i <= 200; i++) {
      const y = 101 + w[i] * 5 - shift;
      if (drops.includes(i)) { pts.push([i / 200, y]); shift += D; pts.push([i / 200, y - D]); jumps.push([i / 200, y, y - D]); continue; }
      pts.push([i / 200, y]);
    }
    s += pth(P.pts(pts), 'a', P.cp);
    jumps.forEach(([x, a, b]) => {
      s += arrow(P.X(x) + 16, P.Y(a), P.X(x) + 16, P.Y(b), 'k');
      s += t(P.X(x) + 24, P.Y((a + b) / 2) + 5, '− D', { s: 13, b: 1 });
    });
    frame(el, {
      art: svg(560, 260, s, 'Share price dropping by the dividend'),
      caption: 'On each ex-dividend date the share drops by the cash paid out. A forward or a call must account for every drop before maturity: Merton handles them as a continuous yield q.'
    });
  };

  // =====================================================
  // PART II · GREEKS
  // =====================================================

  FIGS['delta-curves'] = el => {
    const p = 'dc' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 'T', 'Time to maturity (days)', 1, 730, 1, 180) + chips(p + 'k', [['call', 'Call'], ['put', 'Put']], 'call'),
      out: true,
      keyHtml: key([['var(--c)', 'delta at the chosen maturity'], [C.grey, '2 years', 1], [C.ink, 'at expiry', 1]]),
      caption: 'K = 100, σ = 20%, r = 0. As expiry approaches the delta curve steepens into a step: 1 in the money, 0 out of the money, still about 0.5 at the money.'
    });
    let kind = 'call';
    const draw = () => {
      const T = val(p + 'T') / 365, K = 100, sg = 0.2;
      const d = (S, TT) => (kind === 'call' ? bs(S, K, TT, 0, sg).delta : bs(S, K, TT, 0, sg).delta - 1);
      const lo = kind === 'call' ? 0 : -1, hi = kind === 'call' ? 1 : 0;
      const P = plot({ x: [60, 140], y: [lo - 0.05, hi + 0.05] });
      let s = P.axes({ xt: [[60, '60'], [80, '80'], [100, 'K'], [120, '120'], [140, '140']], yt: kind === 'call' ? [[0, '0'], [0.5, '0.5'], [1, '1']] : [[-1, '−1'], [-0.5, '−0.5'], [0, '0']], xl: 'spot S', yl: 'delta' });
      s += pth(P.fn(S => d(S, 2), 60, 140), 'thin d', ` stroke="${C.grey}"${P.cp}`);
      s += pth(P.pts([[60, kind === 'call' ? 0 : -1], [100, kind === 'call' ? 0 : -1], [100, kind === 'call' ? 1 : 0], [140, kind === 'call' ? 1 : 0]]), 'thin d', ` stroke="${C.ink}"${P.cp}`);
      s += pth(P.fn(S => d(S, T), 60, 140, 240), 'a', P.cp);
      c.art(svg(560, 300, s, 'Delta against spot'));
      c.out(`Delta at S = 90: <strong>${f(d(90, T))}</strong> · at the money: <strong>${f(d(100, T))}</strong> · at S = 110: <strong>${f(d(110, T))}</strong>`);
    };
    bindSliders([p + 'T'], draw);
    onChips(p + 'k', v => { kind = v; draw(); });
    draw();
  };

  FIGS['gamma-tangent'] = el => {
    const p = 'gt' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 'S', 'Spot S at M', 70, 130, 1, 95) + slider(p + 'd', 'Move ΔS', -25, 25, 1, 15),
      out: true,
      caption: 'The call price is convex. After a move ΔS, the delta-only estimate lands on the tangent at M″. The true price is M′, higher by about ½Γ(ΔS)². K = 100, σ = 25%, six months.'
    });
    const draw = () => {
      const S0 = val(p + 'S'), dS = val(p + 'd'), K = 100, T = 0.5, sg = 0.25;
      const pr = S => bs(S, K, T, 0, sg).c, b0 = bs(S0, K, T, 0, sg);
      const P = plot({ x: [60, 150], y: [-4, 52] });
      let s = P.axes({ xt: [[60, '60'], [80, '80'], [100, 'K'], [120, '120'], [140, '140']], yt: [[0, '0'], [20, '20'], [40, '40']], xl: 'spot S', yl: 'call price' });
      s += pth(P.fn(S => Math.max(S - K, 0), 60, 150), 'thin d', ` stroke="${C.grey}"${P.cp}`);
      s += pth(P.fn(pr, 60, 150), 'a', P.cp);
      s += pth(P.fn(S => b0.c + b0.delta * (S - S0), 60, 150), 'k', P.cp);
      const S1 = S0 + dS, M1 = pr(S1), M2 = b0.c + b0.delta * dS;
      s += ln(P.X(S1), P.Y(M2), P.X(S1), P.Y(M1), 'k', ' stroke-width="3"');
      s += dot(P.X(S0), P.Y(b0.c), 5.5, 'fk') + t(P.X(S0) - 8, P.Y(b0.c) - 10, 'M', { a: 'end', s: 15, b: 1 });
      s += dot(P.X(S1), P.Y(M1), 5.5, 'fa') + t(P.X(S1) + 8, P.Y(M1) - 6, 'M′', { s: 15, b: 1 });
      s += dot(P.X(S1), P.Y(M2), 5.5, 'fw-k') + t(P.X(S1) + 8, P.Y(M2) + 14, 'M″', { s: 15, b: 1 });
      c.art(svg(560, 300, s, 'Gamma as convexity'));
      c.out(`Delta at M: <strong>${f(b0.delta)}</strong> · true change ${f(M1 - b0.c)} · delta estimate ${f(b0.delta * dS)} · gap M′ − M″ = <strong>${f(M1 - M2)}</strong> vs ½Γ(ΔS)² = ${f(0.5 * b0.gamma * dS * dS)}`);
    };
    bindSliders([p + 'S', p + 'd'], draw);
    draw();
  };

  FIGS['greek-shapes'] = el => {
    const W = 580, H = 280, K = 100, sg = 0.2;
    const A = plot({ W, H, l: 40, r: 310, x: [60, 140], y: [0, 60] });
    let s = A.axes({ xt: [[60, '60'], [100, 'K'], [140, '140']], xl: 'spot', yl: 'vega (per 1.00 vol)' });
    [[0.25, C.grey], [1, C.blue], [2, 'var(--c)']].forEach(([T, col]) => { s += pth(A.fn(S => bs(S, K, T, 0, sg).vega, 60, 140), 'a', ` style="stroke:${col}"${A.cp}`); });
    s += t(A.X(100), A.Y(bs(100, K, 2, 0, sg).vega) - 8, '2y', { a: 'middle', s: 12, b: 1 });
    s += t(A.X(100), A.Y(bs(100, K, 1, 0, sg).vega) - 6, '1y', { a: 'middle', s: 12, b: 1 });
    s += t(A.X(100), A.Y(bs(100, K, 0.25, 0, sg).vega) - 6, '3m', { a: 'middle', s: 12, b: 1 });
    const B = plot({ W, H, l: 340, r: 14, x: [0, 1], y: [-30, 0] });
    s += B.axes({ xt: [[0, 'expiry'], [0.5, '6m'], [1, '1y']], xl: 'time left', yl: 'theta (per year)' });
    [[100, 'var(--c)', 'ATM'], [85, C.blue, 'S = 85'], [115, C.grey, 'S = 115']].forEach(([S, col, lab]) => {
      s += pth(B.fn(T => bs(S, K, Math.max(T, 0.004), 0, sg).theta, 0.004, 1, 200), 'a', ` style="stroke:${col}"${B.cp}`);
    });
    s += t(B.X(0.06), B.Y(-28), 'ATM theta explodes', { s: 12, b: 1 });
    frame(el, {
      art: svg(W, H, s, 'Vega and theta shapes', 480),
      keyHtml: key([['var(--c)', 'longest maturity / ATM'], [C.blue, '1y / S = 85'], [C.grey, '3m / S = 115']]),
      caption: 'Left: vega peaks at the money and grows with maturity (∝ √T). Right: theta is most negative at the money and accelerates as expiry approaches, while away from the money it fades. K = 100, σ = 20%, r = 0.'
    });
  };

  // =====================================================
  // PART II · HEDGING AND VOL
  // =====================================================

  FIGS['smile-delta'] = el => {
    const p = 'sd' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 'k', 'Skew: vol change per 10% of strike (pts)', -6, 2, 0.5, -3),
      out: true,
      keyHtml: key([[C.ink, 'Black-Scholes delta', 1], ['var(--c)', 'smile delta = δ' + '<sub>BS</sub> + ν ∂σ/∂K']]),
      caption: 'Call deltas across strikes for S = 100, one year, 20% at the money. With a negative skew, ν∂σ/∂K is negative and the smile delta sits below the Black-Scholes delta. Flatten the skew to 0 and the curves merge.'
    });
    const draw = () => {
      const sk = val(p + 'k') / 100 / 0.1, S = 100, T = 1;
      const vol = K => Math.max(0.05, 0.2 + sk * Math.log(K / S));
      const P = plot({ x: [70, 130], y: [0, 1] });
      let s = P.axes({ xt: [[70, '70'], [85, '85'], [100, '100'], [115, '115'], [130, '130']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'strike K', yl: 'call delta' });
      const dBS = K => bs(S, K, T, 0, vol(K)).delta;
      const dSm = K => dBS(K) + bs(S, K, T, 0, vol(K)).vega * (sk / K);
      s += pth(P.fn(dBS, 70, 130), 'k d', P.cp) + pth(P.fn(dSm, 70, 130), 'a', P.cp);
      c.art(svg(560, 300, s, 'Smile-adjusted delta'));
      c.out(`At the money: δ<sub>BS</sub> = <strong>${f(dBS(100))}</strong> · δ<sub>smile</sub> = <strong>${f(dSm(100))}</strong>`);
    };
    bindSliders([p + 'k'], draw);
    draw();
  };

  FIGS['realised-vol'] = el => {
    const p = 'rv' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 's', 'True volatility (%)', 5, 60, 1, 20) + slider(p + 'w', 'Window (days)', 10, 120, 5, 20) + `<div class="fig-btns">${btn(p + 'n', 'shuffle', 'New year of prices')}</div>`,
      out: true,
      keyHtml: key([['var(--c)', 'rolling historical vol'], [C.ink, 'true vol', 1]]),
      caption: 'One year of daily prices with a known volatility, and the rolling estimate σ<sub>H</sub> = √252 × standard deviation of log-returns. Short windows react fast but are noisy; long windows are stable but lag.'
    });
    let seed = 21;
    const draw = () => {
      const sg = val(p + 's') / 100, w = val(p + 'w');
      const rnd = mulberry32(seed), days = 252 + 120, R = [];
      for (let i = 0; i < days; i++) R.push(sg / Math.sqrt(252) * gaussian(rnd) - 0.5 * sg * sg / 252);
      const S = [100];
      R.forEach(r => S.push(S[S.length - 1] * Math.exp(r)));
      const est = [];
      for (let i = 120; i < days; i++) {
        const win = R.slice(i - w, i), m = win.reduce((a, b) => a + b, 0) / w;
        est.push([(i - 120) / 252, Math.sqrt(252 * win.reduce((a, b) => a + (b - m) * (b - m), 0) / (w - 1))]);
      }
      const px = S.slice(120).map((v, i) => [i / 252, v]);
      const lo = Math.min(...px.map(q => q[1])), hi = Math.max(...px.map(q => q[1]));
      const A = plot({ H: 170, b: 14, x: [0, 1], y: [lo * 0.97, hi * 1.03] });
      let s = A.axes({ yt: [], xl: '', yl: 'price' }) + pth(A.pts(px), 'k thin', A.cp);
      const vmax = Math.max(sg * 2, ...est.map(q => q[1])) * 1.05;
      const B = plot({ H: 330, t: 196, x: [0, 1], y: [0, vmax] });
      s += B.axes({ xt: [[0, '0'], [0.25, '3m'], [0.5, '6m'], [0.75, '9m'], [1, '1y']], yt: [[0, '0'], [sg, pc(sg, 0)]], xl: 'time', yl: 'volatility' });
      s += ln(B.l, B.Y(sg), B.W - B.r, B.Y(sg), 'k d') + pth(B.pts(est), 'a', B.cp);
      c.art(svg(560, 330, s, 'Rolling historical volatility'));
      const errs = est.map(q => q[1] - sg);
      const rmse = Math.sqrt(errs.reduce((a, b) => a + b * b, 0) / errs.length);
      c.out(`Typical estimation error with a ${w}-day window: <strong>±${f(rmse * 100, 1)} vol points</strong> (theory ≈ σ/√(2w) = ${f(sg / Math.sqrt(2 * w) * 100, 1)})`);
    };
    bindSliders([p + 's', p + 'w'], draw);
    on(p + 'n', 'click', () => { seed++; draw(); });
    draw();
  };

  // =====================================================
  // PART II · STRATEGIES
  // =====================================================

  FIGS['calendar'] = el => {
    const K = 100, T1 = 0.25, T2 = 0.75, r = 0;
    const cost = bs(100, K, T2, r, 0.2).c - bs(100, K, T1, r, 0.2).c;
    const pnl = (S, v) => bs(S, K, T2 - T1, r, v).c - Math.max(S - K, 0) - cost;
    const P = plot({ x: [70, 130], y: [-6, 6] });
    let s = P.axes({ xAt: 0, xt: [[70, '70'], [85, '85'], [100, 'K'], [115, '115'], [130, '130']], yt: [[-6, '−6'], [-3, '−3'], [0, '0'], [3, '3'], [6, '6']], xl: 'spot at T₁', yl: 'P&amp;L at T₁' });
    s += pth(P.area(S => Math.max(0, pnl(S, 0.2)), () => 0, 70, 130), 'fsh', P.cp);
    s += pth(P.fn(S => pnl(S, 0.25), 70, 130), 'thin', ` stroke="${C.blue}"${P.cp}`);
    s += pth(P.fn(S => pnl(S, 0.2), 70, 130), 'a', P.cp);
    s += t(P.X(100), P.Y(pnl(100, 0.25)) - 8, 'implied vol up', { a: 'middle', s: 12, b: 1, fill: C.blue });
    s += t(P.X(72), P.Y(-4.6), 'spot ran away', { s: 12, c: 'tm' });
    frame(el, {
      art: svg(560, 300, s, 'Long calendar spread profile'),
      keyHtml: key([['var(--c)', 'vol unchanged at 20%'], [C.blue, 'vol up to 25%']]),
      caption: `Long calendar: buy the 9-month call, sell the 3-month call, both struck at 100 (net cost ${f(cost)}). P&L when the short option expires. It wins if spot stays near the strike, loses if spot runs away, and gains when implied vol rises.`
    });
  };

  FIGS['vol-target'] = el => {
    const p = 'vt' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 'v', 'Vol target (%)', 5, 30, 1, 12) + slider(p + 'c', 'Exposure cap (%)', 100, 200, 10, 150) + `<div class="fig-btns">${btn(p + 'n', 'shuffle', 'New market')}</div>`,
      out: true,
      keyHtml: key([[C.grey, 'underlying'], ['var(--c)', 'vol target index'], [C.ink, 'exposure', 1]]),
      caption: 'Two years: a calm market, then a stressed regime with 45% vol, then calm again. Exposure = min(cap, target / realised vol over 20 days). The index cuts risk when vol spikes, so its own vol stays close to the target.'
    });
    let seed = 5;
    const draw = () => {
      const tgt = val(p + 'v') / 100, cap = val(p + 'c') / 100;
      const rnd = mulberry32(seed), days = 504;
      const vol = i => (i > 200 && i < 300 ? 0.45 : 0.12);
      const R = [];
      for (let i = 0; i < days + 20; i++) R.push(vol(i - 20) / Math.sqrt(252) * gaussian(rnd) + (vol(i - 20) > 0.2 ? -0.0012 : 0.0004));
      let u = 100, x = 100;
      const U = [[0, 100]], X = [[0, 100]], E = [], RX = [];
      for (let i = 20; i < days + 20; i++) {
        const win = R.slice(i - 20, i), rv = Math.sqrt(252 * win.reduce((a, b) => a + b * b, 0) / 20);
        const e = Math.min(cap, tgt / rv);
        u *= Math.exp(R[i]); x *= 1 + e * (Math.exp(R[i]) - 1);
        RX.push(Math.log(1 + e * (Math.exp(R[i]) - 1)));
        U.push([(i - 19) / 252, u]); X.push([(i - 19) / 252, x]); E.push([(i - 19) / 252, e]);
      }
      const all = U.concat(X).map(q => q[1]);
      const A = plot({ H: 190, b: 14, x: [0, 2], y: [Math.min(...all) * 0.95, Math.max(...all) * 1.05] });
      let s = A.axes({ yt: [[100, '100']], yl: 'level' });
      s += ln(A.X(200 / 252), A.t, A.X(200 / 252), A.H - A.b, 'g') + ln(A.X(300 / 252), A.t, A.X(300 / 252), A.H - A.b, 'g');
      s += t((A.X(200 / 252) + A.X(300 / 252)) / 2, A.t + 10, 'stress', { a: 'middle', s: 12, b: 1, fill: C.red });
      s += pth(A.pts(U), 'thin', ` stroke="${C.grey}"${A.cp}`) + pth(A.pts(X), 'a', A.cp);
      const B = plot({ H: 330, t: 214, x: [0, 2], y: [0, cap * 1.08] });
      s += B.axes({ xt: [[0, '0'], [0.5, '6m'], [1, '1y'], [1.5, '18m'], [2, '2y']], yt: [[0, '0%'], [1, '100%']], xl: 'time', yl: 'exposure' });
      s += pth(B.pts(E), 'k thin', B.cp);
      c.art(svg(560, 330, s, 'Vol target index'));
      const sd = a => { const m = a.reduce((q, b) => q + b, 0) / a.length; return Math.sqrt(252 * a.reduce((q, b) => q + (b - m) * (b - m), 0) / (a.length - 1)); };
      c.out(`Realised vol · underlying <strong>${pc(sd(R.slice(20)), 0)}</strong> · vol target index <strong>${pc(sd(RX), 0)}</strong> (target ${pc(tgt, 0)})`);
    };
    bindSliders([p + 'v', p + 'c'], draw);
    on(p + 'n', 'click', () => { seed++; draw(); });
    draw();
  };

  FIGS['vix-curve'] = el => {
    const p = 'vx' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: chips(p + 'k', [['c', 'Contango (calm)'], ['b', 'Backwardation (stress)']], 'c'),
      out: true,
      caption: 'The VIX futures curve. In contango each future rolls down towards a lower spot VIX, so a long position bleeds and a short shorter-dated leg earns carry. In backwardation the roll works for the long position, which also protects the portfolio.'
    });
    const draw = k => {
      const months = [0, 1, 2, 3, 4, 5, 6, 7];
      const lv = k === 'c' ? m => 14 + 7 * (1 - Math.exp(-m / 2.5)) : m => 42 - 16 * (1 - Math.exp(-m / 2.2));
      const P = plot({ x: [0, 7], y: [10, 46] });
      let s = P.axes({ xt: months.map(m => [m, m ? m + 'm' : 'spot']), yt: [[10, '10'], [20, '20'], [30, '30'], [40, '40']], xl: 'maturity', yl: 'VIX level' });
      s += pth(P.fn(lv, 0, 7), 'a');
      months.forEach(m => { s += dot(P.X(m), P.Y(lv(m)), m ? 4 : 6, m ? 'fa' : 'fk'); });
      const m0 = 3;
      s += parrow([[P.X(m0), P.Y(lv(m0)) - 14], [P.X(m0 - 1), P.Y(lv(m0)) - 14], [P.X(m0 - 1), P.Y(lv(m0 - 1)) - 10]], 'k', 'fk');
      s += t(P.X(m0 - 0.5), P.Y(lv(m0)) - 22, 'roll-down', { a: 'middle', s: 12, b: 1 });
      c.art(svg(560, 300, s, 'VIX futures term structure'));
      c.out(k === 'c' ? 'Contango: long 3m VIX futures for protection, short 1m futures for carry.' : 'Backwardation: long VIX futures only. Protection plus a favourable roll.');
    };
    onChips(p + 'k', draw);
    draw('c');
  };

  // =====================================================
  // PART III · DIGITALS, CALLABLES, BARRIERS
  // =====================================================

  FIGS['digital-shape'] = el => {
    const p = 'dg' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 'T', 'Time to maturity (days)', 2, 730, 1, 120),
      out: true,
      keyHtml: key([[C.ink, 'payoff at maturity'], ['var(--c)', 'binary call value'], ['var(--c-soft)', 'time value > 0'], ['#f3c4c6', 'time value < 0']]),
      caption: 'A binary call paying 1 above K = 100 (σ = 20%, r = 2%). Before maturity the value is an S-curve, e<sup>−rT</sup>N(d<sub>2</sub>). Time value is positive out of the money and negative in the money. As expiry nears, the curve sharpens into the step.'
    });
    const draw = () => {
      const T = val(p + 'T') / 365, K = 100, r = 0.02, sg = 0.2;
      const v = S => Math.exp(-r * T) * N(bs(S, K, T, r, sg).d2);
      const pay = S => (S > K ? 1 : 0);
      const P = plot({ x: [60, 140], y: [-0.05, 1.08] });
      let s = P.axes({ xt: [[60, '60'], [80, '80'], [100, 'K'], [120, '120'], [140, '140']], yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'spot S', yl: 'value' });
      s += pth(P.area(S => Math.max(v(S), pay(S)), pay, 60, 99.99), 'fsh', P.cp);
      s += pth(P.area(pay, S => Math.min(v(S), pay(S)), 100.01, 140), 'fneg', P.cp);
      s += pth(P.pts([[60, 0], [100, 0], [100, 1], [140, 1]]), 'k', P.cp) + pth(P.fn(v, 60, 140, 240), 'a', P.cp);
      c.art(svg(560, 300, s, 'Binary call value'));
      const sd = sg * Math.sqrt(T);
      c.out(`Value at the money: <strong>${f(v(100), 3)}</strong> · delta at the money ≈ <strong>${f(Math.exp(-r * T) * n(bs(100, K, T, r, sg).d2) / (100 * sd), 3)}</strong> per unit of spot`);
    };
    bindSliders([p + 'T'], draw);
    draw();
  };

  FIGS['gap-triangle'] = el => {
    const P = plot({ x: [80, 120], y: [-0.1, 1.25] });
    let s = P.axes({ xt: [[88, 'K − ε'], [100, 'K']], yt: [[0, '0'], [1, '1']], xl: 'S' + sub('T'), yl: 'payout' });
    s += pth(P.pts([[88, 0], [100, 1], [100, 0]]) + 'Z', 'fsh');
    s += pth(P.pts([[80, 0], [100, 0], [100, 1], [120, 1]]), 'k');
    s += pth(P.pts([[80, 0], [88, 0], [100, 1], [120, 1]]), 'a');
    s += t(P.X(95), P.Y(0.3), 'gap', { a: 'middle', s: 13, b: 1 });
    s += t(P.X(84), P.Y(0.62), 'slope 1/ε', { s: 13, b: 1 });
    s += t(P.X(84), P.Y(0.62) + 16, '= max delta', { s: 12, c: 'tm' });
    s += t(P.X(119), P.Y(1) - 10, 'digital', { a: 'end', s: 12, b: 1 });
    frame(el, {
      art: svg(560, 280, s, 'Gap triangle on a digital'),
      keyHtml: key([[C.ink, 'digital payoff'], ['var(--c)', 'gapped payoff (call spread / ε)']]),
      caption: 'The bank selling a digital books it as a call spread between K − ε and K, scaled by 1/ε. The gapped payoff is always at least the digital, so the bank over-hedges, and the delta can never exceed 1/ε. A wider ε for illiquid names or large notionals.'
    });
  };

  FIGS['lsm-idea'] = el => {
    const W = 580, H = 270;
    let s = '';
    const panel = (x0, title, subt) => t(x0, 22, title, { b: 1, s: 15 }) + t(x0, 40, subt, { s: 12, c: 'tm' });
    s += panel(14, 'Nested Monte Carlo', 'a new simulation from every node');
    s += panel(310, 'Longstaff-Schwartz', 'one simulation, one regression per date');
    // left: main paths with sub-fans at t1
    const L = plot({ W, H, l: 24, r: 310, t: 56, b: 30, x: [0, 1], y: [-1.6, 1.6] });
    s += L.clip + ln(L.l, L.H - L.b, L.W - L.r, L.H - L.b, 'k ax');
    [0.6, -0.2, -0.9].forEach((y, j) => {
      s += pth(L.pts([[0, 0], [0.2, y * 0.4], [0.45, y]]), 'k thin');
      s += dot(L.X(0.45), L.Y(y), 3.5, 'fa');
      for (let q = 0; q < 6; q++) {
        const w = bm(40 + j * 7 + q, 12, 1);
        s += pth(L.pts(w.map((v, i) => [0.45 + 0.55 * i / 12, y + v * 0.45])), 'thin', ` stroke="${C.grey}"${L.cp}`);
      }
    });
    s += t(L.X(0.45), L.H - L.b + 18, 't' + sub('j'), { a: 'middle', s: 13, c: 'tm' }) + t(L.X(1), L.H - L.b + 18, 'T', { a: 'middle', s: 13, c: 'tm' });
    s += t(L.X(0.72), L.t + 2, 'n² paths', { a: 'middle', s: 13, b: 1, fill: C.red });
    // right: paths and regression at tj
    const R = plot({ W, H, l: 320, r: 16, t: 56, b: 30, x: [0, 1], y: [-1.6, 1.6] });
    s += R.clip + ln(R.l, R.H - R.b, R.W - R.r, R.H - R.b, 'k ax');
    for (let q = 0; q < 9; q++) {
      const w = bm(80 + q, 24, 1);
      s += pth(R.pts(w.map((v, i) => [i / 24, v * 0.9])), 'thin', ` stroke="${C.grey}"${R.cp}`);
      if (Math.abs(w[12] * 0.9) < 1.5) s += dot(R.X(0.5), R.Y(w[12] * 0.9), 3, 'fk');
    }
    s += ln(R.X(0.5), R.t, R.X(0.5), R.H - R.b, 'a d');
    s += parrow([[R.X(0.97), R.t + 12], [R.X(0.56), R.t + 12]], 'k', 'fk');
    s += t(R.X(0.76), R.t + 4, 'discounted cash flows', { a: 'middle', s: 12, b: 1 });
    s += t(R.X(0.5), R.H - R.b + 18, 't' + sub('j'), { a: 'middle', s: 13, c: 'tm' });
    s += t(R.X(0.5) - 8, R.t + 30, 'regress, compare', { a: 'end', s: 12, b: 1 });
    frame(el, {
      art: svg(W, H, s, 'Nested Monte Carlo versus Longstaff-Schwartz', 480),
      caption: 'To decide whether to exercise at t<sub>j</sub> you need the continuation value. Nested Monte Carlo relaunches a simulation from every node, which costs n² paths. LSM reuses the same paths: it regresses the discounted future cash flows on the spot at t<sub>j</sub> and reads the continuation value off the fitted curve.'
    });
  };

  FIGS['autocall-life'] = el => {
    const p = 'ac' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 's', 'Volatility (%)', 10, 50, 1, 25) + slider(p + 'b', 'PDI barrier (%)', 40, 80, 5, 60) + `<div class="fig-btns">${btn(p + 'n', 'shuffle', 'Simulate a life', 'btn-primary')}${btn(p + 'r', 'rotate-ccw', 'Reset tally')}</div>`,
      out: true,
      keyHtml: key([['var(--c)', 'underlying path'], [C.green, 'autocall trigger 100%', 1], [C.red, 'PDI barrier (American)', 1]]),
      caption: 'A 6-year autocall, 8% coupon a year. On each anniversary, at or above 100% the note is called: 100 + coupons. Never called: 100 back at maturity, unless the barrier was touched <em>and</em> the final level is below 100, in which case the client takes the loss. Simulate a few lives and watch the tally.'
    });
    let seed = 13;
    const tally = { called: 0, par: 0, loss: 0 };
    const draw = (sim) => {
      const sg = val(p + 's') / 100, bar = val(p + 'b'), yrs = 6, steps = 252 * yrs, r = 0.02, cpn = 8;
      const rnd = mulberry32(seed * 7919);
      const path = [[0, 100]];
      let S = 100, hit = false, called = 0, hitAt = null;
      for (let i = 1; i <= steps; i++) {
        S *= Math.exp((r - sg * sg / 2) / 252 + sg / Math.sqrt(252) * gaussian(rnd));
        if (i % 3 === 0 || i === steps) path.push([i / 252, S]);
        if (!hit && S <= bar) { hit = true; hitAt = [i / 252, S]; }
        if (i % 252 === 0 && S >= 100) { called = i / 252; break; }
      }
      const last = path[path.length - 1];
      let outcome, cls;
      if (called) { outcome = `Called in year ${called}: the client receives <strong>${100 + cpn * called}</strong>.`; cls = 'called'; }
      else if (hit && last[1] < 100) { outcome = `Barrier touched and final level ${f(last[1], 0)}%: the client receives <strong>${f(last[1], 1)}</strong>.`; cls = 'loss'; }
      else { outcome = `Never called, capital protected: the client receives <strong>100</strong>.`; cls = 'par'; }
      if (sim) tally[cls]++;
      const ymax = Math.max(160, ...path.map(q => q[1])) * 1.02, ymin = Math.min(30, ...path.map(q => q[1]));
      const P = plot({ x: [0, 6], y: [ymin, ymax] });
      let s = P.axes({ xt: [1, 2, 3, 4, 5, 6].map(y => [y, 'y' + y]), xg: [1, 2, 3, 4, 5, 6], yt: [[bar, bar + '%'], [100, '100%'], [150, '150%']], xl: 'observation dates', yl: 'underlying, % of initial' });
      s += ln(P.l, P.Y(100), P.W - P.r, P.Y(100), 'd', ` stroke="${C.green}" stroke-width="2"`);
      s += ln(P.l, P.Y(bar), P.W - P.r, P.Y(bar), 'd', ` stroke="${C.red}" stroke-width="2"`);
      s += pth(P.pts(path), 'a', P.cp);
      [1, 2, 3, 4, 5, 6].forEach(y => {
        const q = path.find(pp => pp[0] >= y - 1e-9);
        if (q && q[0] <= last[0] + 1e-9) s += dot(P.X(y), P.Y(q[1]), 5, q[1] >= 100 ? 'fgreen' : 'fw-k');
      });
      if (hitAt) s += dot(P.X(hitAt[0]), P.Y(hitAt[1]), 6, 'fred');
      if (called) s += t(P.X(called) + 10, P.Y(last[1]) + 22, 'called', { s: 13, b: 1, fill: C.green });
      c.art(svg(560, 300, s, 'Life of an autocall'));
      const tot = tally.called + tally.par + tally.loss;
      c.out(`${outcome}${tot ? `<span class="fig-tally">Tally over ${tot}: called ${tally.called} · 100 back ${tally.par} · loss ${tally.loss}</span>` : ''}`);
    };
    bindSliders([p + 's', p + 'b'], () => draw(false));
    on(p + 'n', 'click', () => { seed++; draw(true); });
    on(p + 'r', 'click', () => { tally.called = tally.par = tally.loss = 0; draw(false); });
    draw(false);
  };

  FIGS['barrier-gallery'] = el => {
    const W = 290, H = 170, cx = 0, cy = 4;
    const cell = (title, up, knock, alive) => {
      const P = plot({ W, H, l: 8, r: 12, t: 34, b: 24, x: [0, 1], y: [70, 130] });
      let s = t(cx + 8, cy + 16, title, { b: 1, s: 15 });
      s += ln(P.l, P.H - P.b, P.W - P.r, P.H - P.b, 'k ax') + ln(P.l, P.t, P.l, P.H - P.b, 'k ax');
      const B = up ? 118 : 82;
      s += ln(P.l, P.Y(B), P.W - P.r, P.Y(B), 'd', ` stroke="${C.red}" stroke-width="2"`);
      s += t(P.l + 6, P.Y(B) + (up ? -7 : 17), 'H', { s: 12, fill: C.red, b: 1 });
      const w = bm(up ? 12 : 19, 60);
      const pts = w.map((v, i) => [i / 60, 100 + (up ? 1 : -1) * (Math.abs(v) * 14 + i * 0.25)]);
      let hitI = pts.findIndex(q => (up ? q[1] >= B : q[1] <= B));
      if (hitI < 0) hitI = pts.length - 1;
      const pre = pts.slice(0, hitI + 1), post = pts.slice(hitI);
      const grey = ` stroke="${C.grey}"`;
      s += pth(P.pts(pre), alive ? 'thin' : 'a', alive ? grey : '') + pth(P.pts(post), alive ? 'a' : 'thin d', alive ? '' : grey);
      s += dot(P.X(pts[hitI][0]), P.Y(pts[hitI][1]), 5, 'fred');
      s += t(P.W - P.r, P.t - 6, knock, { a: 'end', s: 12, b: 1, fill: alive ? C.green : C.red });
      return svg(W, H, s, title + ' barrier');
    };
    const cells = [
      cell('Up-and-out', true, 'touched: dies', false), cell('Up-and-in', true, 'touched: comes alive', true),
      cell('Down-and-out', false, 'touched: dies', false), cell('Down-and-in', false, 'touched: comes alive', true)
    ];
    frame(el, {
      art: `<div class="fig-grid">${cells.join('')}</div>`,
      caption: 'The same event, the underlying touching H, kills an "out" option and creates an "in" option. Hence in-out parity: an "in" plus an "out" with the same strike and barrier is the vanilla.'
    });
  };

  // =====================================================
  // PART IV · VOLATILITY
  // =====================================================

  FIGS['varswap-legs'] = el => {
    const p = 'vs' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 't', 'Time elapsed (% of the life)', 0, 100, 5, 40) + slider(p + 'r', 'Vol realised so far (%)', 5, 60, 1, 28) + slider(p + 'i', 'Implied vol for the rest (%)', 5, 60, 1, 22),
      out: true,
      caption: 'Because variance is additive, a var swap in its life is worth the realised variance so far plus the implied variance for the remaining time, weighted by time. Strike K = 20%, vega notional 100,000, so M = 100,000 / (2 × 20) = 2,500 per variance point.'
    });
    const draw = () => {
      const tf = val(p + 't') / 100, sr = val(p + 'r'), si = val(p + 'i'), K = 20, M = 100000 / (2 * K);
      const expVar = tf * sr * sr + (1 - tf) * si * si;
      const W = 560, H = 210, x0 = 40, x1 = 520, sc = (x1 - x0) / 1;
      let s = '';
      s += t(x0, 24, 'Expected variance at maturity', { b: 1, s: 14 });
      s += rect(x0, 40, sc * tf, 46, 'fa-solid', 2) + rect(x0 + sc * tf, 40, sc * (1 - tf), 46, 'fa-soft', 2);
      if (tf > 0.12) s += t(x0 + sc * tf / 2, 68, `realised ${sr}²`, { a: 'middle', s: 13, b: 1, fill: '#fff' });
      if (tf < 0.88) s += t(x0 + sc * tf + sc * (1 - tf) / 2, 68, `implied ${si}²`, { a: 'middle', s: 13, b: 1 });
      s += t(x0, 108, 't / T = ' + f(tf, 2), { s: 12, c: 'tm' }) + t(x1, 108, '(T − t) / T = ' + f(1 - tf, 2), { a: 'end', s: 12, c: 'tm' });
      // payoff line
      s += t(x0, 146, 'Long var swap receives', { s: 13 });
      s += t(x0, 170, `M × (σ²${sub('r')} − K²) = ${f(M, 0)} × (${f(expVar, 1)} − ${K * K})`, { s: 15, b: 1 });
      const pv = M * (expVar - K * K);
      s += t(x0, 196, `= ${pv >= 0 ? '+' : '−'}${Math.abs(pv).toLocaleString('en-US', { maximumFractionDigits: 0 })} expected at maturity`, { s: 14, b: 1, fill: pv >= 0 ? C.green : C.red });
      c.art(svg(W, H, s, 'Variance swap additivity'));
      c.out(`Expected realised vol over the life: <strong>${f(Math.sqrt(expVar), 1)}%</strong> against a strike of ${K}%`);
    };
    bindSliders([p + 't', p + 'r', p + 'i'], draw);
    draw();
  };

  FIGS['forward-smile'] = el => {
    const P = plot({ x: [0.7, 1.3], y: [0.1, 0.42] });
    let s = P.axes({ xt: [[0.7, '70%'], [0.85, '85%'], [1, '100%'], [1.15, '115%'], [1.3, '130%']], yt: [[0.15, '15%'], [0.25, '25%'], [0.35, '35%']], xl: 'moneyness K / S', yl: 'implied vol' });
    const today = k => 0.2 - 0.32 * Math.log(k) + 0.35 * Math.log(k) ** 2;
    const lv = k => 0.21 - 0.04 * Math.log(k) + 0.02 * Math.log(k) ** 2;
    const sv = k => 0.225 - 0.14 * Math.log(k) + 0.4 * Math.log(k) ** 2;
    s += pth(P.fn(today), 'k');
    s += pth(P.fn(lv), 'thin d', ` stroke="${C.grey}"`);
    s += pth(P.fn(sv), 'a');
    s += t(P.X(0.72), P.Y(today(0.72)) - 8, 'today, 3 months', { s: 12, b: 1 });
    s += t(P.X(0.72), P.Y(lv(0.72)) + 20, 'local vol: flat', { s: 12, b: 1, fill: '#6b7280' });
    s += t(P.X(1.28), P.Y(sv(1.28)) - 12, 'stochastic vol', { a: 'end', s: 12, b: 1, fill: 'var(--c)' });
    frame(el, {
      art: svg(560, 300, s, 'Forward smile under local and stochastic vol'),
      keyHtml: key([[C.ink, 'spot smile, 3 months'], [C.grey, '3-month smile in one year, local vol', 1], ['var(--c)', 'same, stochastic vol']]),
      caption: 'Illustrative shapes. Local vol fits today\'s smile perfectly but predicts a forward smile that flattens out. A stochastic vol model keeps slope (from the spot-vol correlation ρ) and convexity (from the vol of vol). Cliquets, one-touches and autocalls depend on it.'
    });
  };

  FIGS['cliquet'] = el => {
    const p = 'cq' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 's', 'Volatility (%)', 5, 50, 1, 20) + `<div class="fig-btns">${btn(p + 'n', 'shuffle', 'New path')}</div>`,
      out: true,
      caption: 'A four-period cliquet: each period holds an at-the-money call struck at the spot on its start date. Strikes reset, so each performance max(0, S<sub>i+1</sub>/S<sub>i</sub> − 1) is recorded and the sum is paid. Every leg is a forward-start option: its value depends on the future smile.'
    });
    let seed = 2;
    const draw = () => {
      const sg = val(p + 's') / 100, per = 4, k = 63;
      const rnd = mulberry32(seed * 131);
      const path = [[0, 100]];
      let S = 100;
      for (let i = 1; i <= per * k; i++) { S *= Math.exp(-sg * sg / 504 + sg / Math.sqrt(252) * gaussian(rnd)); path.push([i / k, S]); }
      const ys = path.map(q => q[1]);
      const P = plot({ H: 300, t: 40, x: [0, 4], y: [Math.min(...ys) * 0.97, Math.max(...ys) * 1.02] });
      let s = P.axes({ xt: [[0, 'T₀'], [1, 'T₁'], [2, 'T₂'], [3, 'T₃'], [4, 'T₄']], xg: [1, 2, 3], xl: '', yl: '' });
      s += pth(P.pts(path), 'a', P.cp);
      let total = 0;
      const parts = [];
      for (let j = 0; j < per; j++) {
        const s0 = path[j * k][1], s1 = path[(j + 1) * k][1], perf = Math.max(0, s1 / s0 - 1);
        total += perf; parts.push(perf);
        s += ln(P.X(j), P.Y(s0), P.X(j + 1), P.Y(s0), 'k d');
        s += dot(P.X(j), P.Y(s0), 4, 'fk');
        s += t(P.X(j + 0.5), P.t + 4, perf > 0 ? '+' + pc(perf, 1) : '0', { a: 'middle', s: 13, b: 1, fill: perf > 0 ? C.green : C.grey });
      }
      c.art(svg(560, 300, s, 'Cliquet resets'));
      c.out(`Recorded performances ${parts.map(x => pc(x, 1)).join(' + ')} = <strong>${pc(total, 1)}</strong> of notional`);
    };
    bindSliders([p + 's'], draw);
    on(p + 'n', 'click', () => { seed++; draw(); });
    draw();
  };

  // =====================================================
  // PART V · RATES
  // =====================================================

  FIGS['swap-legs'] = el => {
    const W = 580, H = 290, x0 = 40, x1 = 540, mid = 150;
    const X = y => x0 + (x1 - x0) * y / 2;
    let s = ln(x0, mid, x1, mid, 'k ax');
    [0, 0.5, 1, 1.5, 2].forEach(y => { s += ln(X(y), mid - 4, X(y), mid + 4, 'k ax') + t(X(y), mid + (y % 1 ? 20 : 20), y ? y + 'y' : 'today', { a: 'middle', s: 12, c: 'tm' }); });
    const fl = [2.1, 2.6, 2.4, 3.0];
    [0.5, 1, 1.5, 2].forEach((y, i) => {
      const h = 22 + fl[i] * 18;
      s += arrow(X(y) - 8, mid - 8, X(y) - 8, mid - 8 - h, 'a', 'fa', ' stroke-width="4"');
      s += t(X(y) - 8, mid - 16 - h, `E6M`, { a: 'middle', s: 12, b: 1 });
    });
    [1, 2].forEach(y => {
      s += arrow(X(y) + 8, mid + 30, X(y) + 8, mid + 30 + 80, 'k', 'fk', ' stroke-width="4"');
      s += t(X(y) + 16, mid + 30 + 72, 'F', { s: 14, b: 1 });
    });
    s += t(x0, 30, 'receive Euribor 6M, every 6 months', { s: 13, b: 1 });
    s += t(x0, H - 8, 'pay fixed F, once a year', { s: 13, b: 1 });
    s += t(x1, 30, 'fixed 6 months before payment', { a: 'end', s: 12, c: 'tm' });
    frame(el, {
      art: svg(W, H, s, 'Cash flows of a fixed versus floating swap', 460),
      keyHtml: key([['var(--c)', 'floating leg (received)'], [C.ink, 'fixed leg (paid)']]),
      caption: 'The buyer of a 2-year fixed 1Y / Euribor 6M swap. Floating amounts are unknown today, each fixed six months before it is paid. Fixed amounts are known from the start. No principal is exchanged.'
    });
  };

  FIGS['telescoping'] = el => {
    const r = 0.035, Tn = 5;
    const DF = T => Math.exp(-r * T);
    const P = plot({ x: [0, 5.6], y: [0.78, 1.02] });
    let s = P.axes({ xt: [0, 1, 2, 3, 4, 5].map(y => [y, y ? 'T' + sub(y) : 'T' + sub('0')]), yt: [[0.8, '0.80'], [0.9, '0.90'], [1, '1']], xl: '', yl: 'discount factor' });
    s += pth(P.fn(DF, 0, 5.4), 'k thin');
    for (let i = 1; i <= Tn; i++) {
      const a = DF(i - 1), b = DF(i);
      s += rect(P.X(i) - 9, P.Y(a), 18, P.Y(b) - P.Y(a), i % 2 ? 'fa-solid' : 'fa-soft', 1);
      s += ln(P.X(i - 1), P.Y(a), P.X(i) - 9, P.Y(a), 'g d');
      s += dot(P.X(i), P.Y(b), 3.5, 'fk');
    }
    s += dot(P.X(0), P.Y(1), 3.5, 'fk');
    const xb = P.X(5.35);
    s += ln(xb, P.Y(1), xb, P.Y(DF(5)), 'k') + ln(xb - 5, P.Y(1), xb + 5, P.Y(1), 'k') + ln(xb - 5, P.Y(DF(5)), xb + 5, P.Y(DF(5)), 'k');
    s += t(xb - 8, (P.Y(1) + P.Y(DF(5))) / 2 - 4, '1 − DF(T' + sub('N') + ')', { a: 'end', s: 13, b: 1 });
    s += t(xb - 8, (P.Y(1) + P.Y(DF(5))) / 2 + 13, '= floating leg', { a: 'end', s: 12, c: 'tm' });
    frame(el, {
      art: svg(560, 300, s, 'Floating leg telescoping'),
      caption: 'Each floating payment is worth L δ DF<sub>T<sub>i</sub></sub> = DF<sub>T<sub>i−1</sub></sub> − DF<sub>T<sub>i</sub></sub>: one step down the discount curve. Stack the steps and the floating leg is worth 1 − DF<sub>T<sub>N</sub></sub>, whatever the payment frequency.'
    });
  };

  FIGS['curve-dag'] = el => {
    const W = 580, H = 330;
    let s = '';
    s += t(150, 22, 'EUR', { a: 'middle', b: 1, s: 13, c: 'tm' }) + t(430, 22, 'USD', { a: 'middle', b: 1, s: 13, c: 'tm' });
    const nd = (x, y, num, lab, inst, c2) => rect(x, y, 220, 62, c2 || 'box') +
      `<circle class="fk" cx="${x + 22}" cy="${y + 31}" r="13"/>` + t(x + 22, y + 36, num, { a: 'middle', s: 13, b: 1, fill: '#fff' }) +
      t(x + 44, y + 27, lab, { s: 14, b: 1 }) + t(x + 44, y + 46, inst, { s: 11, c: 'tm' });
    s += nd(40, 36, '1', 'EUR discount', 'cash, futures, collateralised swaps');
    s += nd(40, 140, '2', 'EUR 6M estimation', 'CIM 6M / EONIA basis swaps');
    s += nd(320, 36, '3', 'USD discount', 'cash, futures, collateralised swaps');
    s += nd(320, 140, '4', 'USD 3M estimation', 'uncollateralised 3M swaps');
    s += nd(180, 254, '5', 'EUR CSA USD', 'USD-collateralised XCCY swaps', 'box-a');
    s += arrow(150, 98, 150, 140, 'k') + arrow(430, 98, 430, 140, 'k');
    s += parrow([[40, 67], [22, 67], [22, 285], [180, 285]], 'm', 'fm');
    s += parrow([[540, 67], [558, 67], [558, 285], [400, 285]], 'm', 'fm');
    s += arrow(150, 202, 240, 254, 'k') + arrow(430, 202, 340, 254, 'k');
    frame(el, {
      art: svg(W, H, s, 'Build order of a multi-curve stripper', 480),
      caption: 'Build order for discounting EUR flows collateralised in USD. Each estimation curve is stripped on top of its discount curve; the cross-currency swaps then tie everything together into curve 5.'
    });
  };

  FIGS['girsanov'] = el => {
    const p = 'gv' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 'l', 'Market price of risk λ = (μ − r)/σ', -1.5, 1.5, 0.05, 0.6),
      out: true,
      keyHtml: key([[C.ink, 'law of W' + '<sub>1</sub> under P'], ['var(--c)', 'law of W' + '<sub>1</sub> under Q'], [C.grey, 'density dQ/dP', 1]]),
      caption: 'Girsanov at T = 1. Under Q, Ŵ = W + λT is a Brownian motion, so W<sub>1</sub> itself is centred at −λ. The density Z = exp(−λW − λ²/2) reweights the paths: it is large where W is low and averages to 1 under P.'
    });
    const draw = () => {
      const l = val(p + 'l');
      const P = plot({ x: [-4, 4], y: [0, 0.5] });
      let s = P.axes({ xt: [[-3, '−3'], [-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2'], [3, '3']], yt: [[0, '0'], [0.2, '0.2'], [0.4, '0.4']], xl: 'W' + sub('1'), yl: 'density' });
      s += pth(P.fn(x => Math.exp(-l * x - l * l / 2) * 0.1, -4, 4), 'thin d', ` stroke="${C.grey}"${P.cp}`);
      s += pth(P.fn(x => n(x), -4, 4), 'k');
      s += pth(P.area(x => n(x + l), () => 0, -4, 4), 'fsh') + pth(P.fn(x => n(x + l), -4, 4), 'a');
      if (Math.abs(l) > 0.15) s += arrow(P.X(0), P.Y(0.43), P.X(-l), P.Y(0.43), 'k', 'fk') + t((P.X(0) + P.X(-l)) / 2, P.Y(0.43) - 8, 'shift −λ', { a: 'middle', s: 12, b: 1 });
      c.art(svg(560, 300, s, 'Girsanov change of measure'));
      c.out(`E<sup>P</sup>[Z] = 1 · drift μ = r + λσ becomes r under Q · scale shown ×0.1 for dQ/dP`);
    };
    bindSliders([p + 'l'], draw);
    draw();
  };

  FIGS['numeraire-map'] = el => {
    const W = 580, H = 250;
    let s = '';
    const cols = [20, 210, 400], cw = [170, 170, 170];
    ['Numeraire N', 'Measure', 'Martingale (price / N)'].forEach((h, i) => { s += t(cols[i], 22, h.toUpperCase(), { s: 12, b: 1, c: 'tm' }); });
    const rows = [
      ['Bank account B' + sub('t'), 'Q, risk-neutral', 'any price / B' + sub('t')],
      ['Zero-coupon ZC(t, T)', 'Q' + sup('T') + ', T-forward', 'forward Libor, prices'],
      ['Annuity BPV' + sub('t'), 'Q' + sup('BPV') + ', swap measure', 'forward swap rate']
    ];
    rows.forEach((r, j) => {
      const y = 38 + j * 66;
      r.forEach((cell, i) => {
        s += rect(cols[i], y, cw[i], 48, i === 2 ? 'box-a' : 'box');
        s += t(cols[i] + cw[i] / 2, y + 29, cell, { a: 'middle', s: 13, b: i === 0 ? 1 : 0, w: i === 0 ? 800 : 600 });
        if (i < 2) s += arrow(cols[i] + cw[i] + 2, y + 24, cols[i + 1] - 2, y + 24, 'm', 'fm');
      });
    });
    s += t(W / 2, H - 12, 'dQ' + sup('N') + '/dQ = N' + sub('T') + ' / (N' + sub('0') + ' B' + sub('T') + ')', { a: 'middle', s: 14, b: 1 });
    frame(el, {
      art: svg(W, H, s, 'Numeraires and their measures', 480),
      caption: 'Pick the numeraire that makes your payoff simple. Under the measure attached to a numeraire N, every traded price divided by N is a martingale. Caplets use the T-forward measure, swaptions the annuity measure.'
    });
  };

  FIGS['payment-delay'] = el => {
    const W = 560, H = 180, y = 92, x0 = 40, x1 = 520;
    let s = ln(x0, y, x1, y, 'k ax');
    const pts = [[x0, '0', 'today'], [300, 'T', 'flow observed'], [460, 'T' + sub('p'), 'flow paid']];
    pts.forEach(([x, lab, d]) => { s += ln(x, y - 6, x, y + 6, 'k ax') + t(x, y + 26, lab, { a: 'middle', s: 15, b: 1 }) + t(x, y + 44, d, { a: 'middle', s: 12, c: 'tm' }); });
    s += pth(`M300,${y - 10} C340,${y - 60} 420,${y - 60} 460,${y - 10}`, 'a') + head(440, y - 32, 460, y - 10, 9, 'fa');
    s += t(380, y - 58, 'delay T → T' + sub('p'), { a: 'middle', s: 13, b: 1 });
    s += t(x0, 26, 'Convexity adjustment ∝ Cov(Flux' + sub('T') + ', L(T, T' + sub('p') + '))', { s: 14, b: 1 });
    frame(el, {
      art: svg(W, H, s, 'Payment delay timeline'),
      caption: 'A flow fixed at T but paid at T<sub>p</sub> is discounted with the rates of [T, T<sub>p</sub>], which are themselves random. If the flow and that rate move together the adjustment is non-zero; with deterministic rates it disappears.'
    });
  };

  // =====================================================
  // PART VI · PROBABILITY AND NUMERICS
  // =====================================================

  FIGS['rv-map'] = el => {
    const W = 580, H = 260;
    let s = '';
    s += `<ellipse class="box" cx="140" cy="130" rx="118" ry="96"/>`;
    s += `<ellipse class="fsh-s" cx="112" cy="104" rx="56" ry="40"/>`;
    s += t(36, 40, 'Ω', { s: 22, b: 1 }) + t(84, 86, 'X' + sup('−1') + '(B)', { a: 'middle', s: 13, b: 1 });
    const om = [[90, 120], [130, 98], [160, 170], [200, 140], [96, 186]];
    om.forEach(([x, y]) => { s += dot(x, y, 4, 'fk'); });
    s += t(206, 136, 'ω', { s: 15, b: 1 });
    const ax = 220;
    s += ln(330, ax, 560, ax, 'k ax');
    s += t(560, ax + 22, 'ℝ', { a: 'end', s: 16, b: 1 });
    s += rect(372, ax - 7, 84, 14, 'fa-solid', 2) + t(414, ax + 24, 'B', { a: 'middle', s: 14, b: 1 });
    const img = [[396, ax], [430, ax], [500, ax], [540, ax], [350, ax]];
    om.forEach(([x, y], i) => {
      s += pth(`M${x + 5},${y}C${(x + img[i][0]) / 2 + 40},${y - 40} ${img[i][0] - 30},${ax - 60} ${img[i][0]},${ax - 8}`, i < 2 ? 'a thin' : 'm thin');
      s += dot(img[i][0], ax, 4, i < 2 ? 'fa' : 'fk');
    });
    s += t(440, 60, 'X : Ω → ℝ', { a: 'middle', s: 16, b: 1 });
    s += t(440, 80, 'measurable: X' + sup('−1') + '(B) is an event', { a: 'middle', s: 12, c: 'tm' });
    frame(el, {
      art: svg(W, H, s, 'A random variable maps outcomes to numbers', 460),
      caption: 'A random variable sends each outcome ω to a number. Measurability asks that for every Borel set B, the outcomes landing in B form an event, so that P(X ∈ B) makes sense.'
    });
  };

  FIGS['jensen'] = el => {
    const g = x => x * x / 4 + 0.4;
    const P = plot({ x: [-0.5, 4.5], y: [0, 5.6] });
    let s = P.axes({ xt: [[1, 'x₁'], [2.5, 'E X'], [4, 'x₂']], yt: [], xl: 'x', yl: 'g(x) convex' });
    s += pth(P.fn(g, -0.5, 4.5), 'a');
    s += ln(P.X(1), P.Y(g(1)), P.X(4), P.Y(g(4)), 'k');
    const m = 2.5, chord = (g(1) + g(4)) / 2;
    s += ln(P.X(m), P.Y(0), P.X(m), P.Y(chord), 'g d');
    s += dot(P.X(1), P.Y(g(1)), 4.5, 'fk') + dot(P.X(4), P.Y(g(4)), 4.5, 'fk');
    s += dot(P.X(m), P.Y(chord), 5.5, 'fk') + dot(P.X(m), P.Y(g(m)), 5.5, 'fa');
    s += t(P.X(m) - 10, P.Y(chord) - 4, 'E[g(X)]', { a: 'end', s: 14, b: 1 });
    s += t(P.X(m) + 10, P.Y(g(m)) + 18, 'g(E X)', { s: 14, b: 1 });
    frame(el, {
      art: svg(560, 300, s, 'Jensen inequality'),
      caption: 'X takes x<sub>1</sub> or x<sub>2</sub> with probability ½. The average of g sits on the chord, above g of the average. That gap is the time value of an option, the var-vs-vol swap spread and every convexity adjustment.'
    });
  };

  FIGS['normal'] = el => {
    const p = 'nm' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: slider(p + 'm', 'Mean m', -2, 2, 0.1, 0) + slider(p + 's', 'Standard deviation σ', 0.4, 2, 0.05, 1),
      keyHtml: key([['var(--c)', 'N(m, σ²) density'], ['var(--c-soft)', '±1σ: 68.3%  ±2σ: 95.4%  ±3σ: 99.7%']]),
      caption: 'The Gaussian density. Whatever m and σ, the mass within one, two and three standard deviations is the same: 68.3%, 95.4%, 99.7%. In risk terms, a 2σ daily move should happen about once a month.'
    });
    const draw = () => {
      const m = val(p + 'm'), sg = val(p + 's');
      const d = x => n((x - m) / sg) / sg;
      const P = plot({ x: [-6, 6], y: [0, 1.05] });
      let s = P.axes({ xt: [-6, -4, -2, 0, 2, 4, 6].map(v => [v, v < 0 ? '−' + -v : '' + v]), yt: [[0, '0'], [0.5, '0.5'], [1, '1']], xl: 'x', yl: 'density' });
      [3, 2, 1].forEach((k, i) => { s += pth(P.area(d, () => 0, m - k * sg, m + k * sg), 'fsh', ` style="fill-opacity:${0.1 + 0.08 * i}"${P.cp}`); });
      s += pth(P.fn(d, -6, 6, 240), 'a', P.cp);
      [1, 2, 3].forEach(k => {
        [-1, 1].forEach(sn => { const x = m + sn * k * sg; if (x > -6 && x < 6) s += ln(P.X(x), P.Y(0), P.X(x), P.Y(d(x)), 'g'); });
      });
      s += t(P.X(m), P.Y(d(m)) - 8, 'm = ' + f(m, 1), { a: 'middle', s: 12, b: 1 });
      c.art(svg(560, 300, s, 'Normal density'));
    };
    bindSliders([p + 'm', p + 's'], draw);
    draw();
  };

  FIGS['convergence-map'] = el => {
    const W = 580, H = 236;
    let s = '';
    s += node(20, 30, 150, 56, 'almost sure', 'P(lim X' + sub('n') + ' = X) = 1');
    s += node(20, 144, 150, 56, 'in L' + sup('r'), 'E|X' + sub('n') + ' − X|' + sup('r') + ' → 0');
    s += node(220, 87, 150, 56, 'in probability', 'P(|X' + sub('n') + ' − X| > ε) → 0', 'box-a');
    s += node(420, 87, 140, 56, 'in law', 'F' + sub('n') + ' → F');
    s += arrow(170, 58, 220, 104, 'k') + arrow(170, 172, 220, 126, 'k') + arrow(370, 115, 420, 115, 'k');
    s += t(290, 180, 'the converses fail in general', { a: 'middle', s: 12, c: 'tm' });
    s += t(290, 222, 'LLN: weak law in probability, strong law almost surely', { a: 'middle', s: 12, c: 'tm' });
    s += t(490, 170, 'CLT lives here', { a: 'middle', s: 12, b: 1 });
    frame(el, {
      art: svg(W, H, s, 'Modes of convergence', 460),
      caption: 'Almost sure and L<sup>r</sup> convergence both imply convergence in probability, which implies convergence in law. Monte Carlo relies on the strong law (almost sure) for consistency and on the CLT (in law) for its error bars.'
    });
  };

  FIGS['projection'] = el => {
    const W = 560, H = 270;
    let s = '';
    s += pth('M60,200 L300,240 L520,180 L280,140 Z', 'fsh-s') + pth('M60,200 L300,240 L520,180 L280,140 Z', 'g');
    s += t(470, 226, 'L²(𝒢): 𝒢-measurable variables', { a: 'end', s: 12, c: 'tm' });
    const O = [180, 196], Xp = [330, 50], Pj = [330, 186];
    s += arrow(O[0], O[1], Xp[0], Xp[1], 'k', 'fk', ' stroke-width="2.5"') + t(Xp[0] + 8, Xp[1] + 4, 'X', { s: 16, b: 1 });
    s += arrow(O[0], O[1], Pj[0], Pj[1], 'a', 'fa', ' stroke-width="3"') + t(Pj[0] + 8, Pj[1] + 16, 'E(X | 𝒢)', { s: 15, b: 1 });
    s += ln(Xp[0], Xp[1] + 4, Pj[0], Pj[1] - 4, 'k d');
    s += pth(`M${Pj[0]},${Pj[1] - 14} L${Pj[0] + 12},${Pj[1] - 15} L${Pj[0] + 12},${Pj[1] - 2}`, 'k thin');
    s += t(338, 118, 'residual ⟂ every', { s: 12, c: 'tm' }) + t(338, 133, '𝒢-measurable variable', { s: 12, c: 'tm' });
    s += dot(O[0], O[1], 3.5, 'fk') + t(O[0] - 8, O[1] + 4, '0', { a: 'end', s: 13 });
    frame(el, {
      art: svg(W, H, s, 'Conditional expectation as a projection'),
      caption: 'For square-integrable X, E(X | 𝒢) is the closest 𝒢-measurable variable to X: the orthogonal projection. Least squares computes exactly that, which is why Longstaff-Schwartz regresses.'
    });
  };

  FIGS['fd-mesh'] = el => {
    const p = 'fd' + (++uid);
    const c = frame(el, {
      interactive: true,
      controls: chips(p + 'k', [['dt', '∂u/∂t forward'], ['dx', '∂u/∂x centred'], ['dxx', '∂²u/∂x²'], ['bs', 'Explicit BS step']], 'dt'),
      out: true,
      caption: 'The mesh (x<sub>i</sub>, t<sub>n</sub>) and the nodes each difference operator uses. Click a node to move the stencil. The Black-Scholes scheme runs backward from the payoff at maturity: three known values at t<sub>n+1</sub> give one new value at t<sub>n</sub>, weighted by p<sub>d</sub>, p<sub>m</sub>, p<sub>u</sub>.'
    });
    let mode = 'dt', ci = 5, cn = 2;
    const I = 10, NN = 5, W = 560, H = 310, x0 = 60, y0 = 260, dx = 46, dt = 46;
    const X = i => x0 + i * dx, Y = k => y0 - k * dt;
    const draw = () => {
      let s = '';
      for (let k = 0; k <= NN; k++) s += ln(X(0), Y(k), X(I), Y(k), 'g');
      for (let i = 0; i <= I; i++) s += ln(X(i), Y(0), X(i), Y(NN), 'g');
      s += t(X(I) + 10, Y(0) + 4, 'x', { s: 13, b: 1 }) + t(X(0) - 10, Y(NN) - 10, 't', { s: 13, b: 1 });
      s += t(X(0), y0 + 22, 'x' + sub('min'), { a: 'middle', s: 12, c: 'tm' }) + t(X(I), y0 + 22, 'x' + sub('max'), { a: 'middle', s: 12, c: 'tm' });
      s += t(X(I / 2), y0 + 22, '← dx →', { a: 'middle', s: 12, c: 'tm' });
      if (mode === 'bs') s += t(X(I / 2), Y(NN) - 14, 'payoff at maturity (known)', { a: 'middle', s: 12, b: 1 });
      const used = [], target = [];
      let n0 = cn;
      if (mode === 'dt') { used.push([ci, cn], [ci, cn + 1]); }
      if (mode === 'dx') { used.push([ci - 1, cn], [ci + 1, cn]); target.push([ci, cn]); }
      if (mode === 'dxx') { used.push([ci - 1, cn], [ci, cn], [ci + 1, cn]); target.push([ci, cn]); }
      if (mode === 'bs') { used.push([ci - 1, cn + 1], [ci, cn + 1], [ci + 1, cn + 1]); target.push([ci, cn]); }
      for (let k = 0; k <= NN; k++) for (let i = 0; i <= I; i++) {
        const isU = used.some(q => q[0] === i && q[1] === k), isT = target.some(q => q[0] === i && q[1] === k);
        const edge = i === 0 || i === I;
        s += `<circle class="fd-node${isU ? ' u' : ''}${isT ? ' t' : ''}${edge ? ' e' : ''}" data-i="${i}" data-n="${k}" cx="${X(i)}" cy="${Y(k)}" r="${isU || isT ? 8 : 5}" tabindex="-1"/>`;
      }
      if (mode === 'bs') {
        [['p' + sub('d'), -1], ['p' + sub('m'), 0], ['p' + sub('u'), 1]].forEach(([lab, d]) => {
          s += arrow(X(ci + d), Y(cn + 1) + 9, X(ci) + d * 7, Y(cn) - 9, 'a', 'fa');
          s += t(X(ci + d) + (d ? d * 12 : 10), Y(cn + 1) + 26, lab, { a: 'middle', s: 13, b: 1 });
        });
      }
      s += t(X(0) - 14, Y(0) + 4, 'n = 0', { a: 'end', s: 11, c: 'tm' });
      s += t(X(0) - 14, Y(NN) + 4, 'n = ' + NN, { a: 'end', s: 11, c: 'tm' });
      c.art(svg(W, H, s, 'Finite difference mesh and stencils', 440));
      const txt = {
        dt: `(u<sub>i,n+1</sub> − u<sub>i,n</sub>) / dt · first order, O(dt)`,
        dx: `(u<sub>i+1,n</sub> − u<sub>i−1,n</sub>) / (2dx) · centred, O(dx²)`,
        dxx: `(u<sub>i+1,n</sub> − 2u<sub>i,n</sub> + u<sub>i−1,n</sub>) / dx² · O(dx²)`,
        bs: `C<sub>i</sub><sup>n</sup> = p<sub>m</sub>C<sub>i</sub><sup>n+1</sup> + p<sub>u</sub>C<sub>i+1</sub><sup>n+1</sup> + p<sub>d</sub>C<sub>i−1</sub><sup>n+1</sup> · stable only if p<sub>m</sub> ≥ 0`
      }[mode];
      c.out(`Node (i = ${ci}, n = ${n0}) · ${txt}`);
    };
    document.getElementById(c.id + 'S').addEventListener('click', e => {
      const q = e.target.closest('.fd-node');
      if (!q) return;
      ci = Math.min(I - 1, Math.max(1, +q.dataset.i));
      cn = Math.min(NN - 1, +q.dataset.n);
      draw();
    });
    onChips(p + 'k', v => { mode = v; draw(); });
    draw();
  };

  // ---------- mount ----------
  function mount(el, typeset) {
    const name = el.dataset.fig;
    if (!FIGS[name] || el.dataset.mounted) return;
    el.dataset.mounted = '1';
    try {
      FIGS[name](el);
    } catch (err) {
      console.error('Figure failed:', name, err);
      el.innerHTML = '<p class="lab-note">This figure could not load.</p>';
    }
    if (typeset) typeset(el);
  }

  window.CourseFigs = { mount, names: () => Object.keys(FIGS) };
})();
