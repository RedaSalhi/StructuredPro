// ============================================
// OPTIONS & BONDS LIBRARY
// Cards, detail pages, payoff plots, Monte Carlo, bond analytics.
// Formulas are LaTeX strings rendered with KaTeX.
// ============================================

const OB = {
  charts: {},
  current: null,
  seed: 7,
  RED: '#1c5fae',
  RED_FILL: 'rgba(28,95,174, 0.08)',
  GREY: '#94a3b8',
  DARK: '#c91f28',
  PATH_COLORS: ['#1c5fae', '#c91f28', '#00784a', '#c98a00', '#64748b'],
  MKT: { S: 100, r: 0.03, q: 0, vol: 0.2, T: 1 },   // pricing of vanilla legs
  MC: { r: 0.03, vol: 0.25 }                         // Monte Carlo for exotics
};

// ============================================
// MATH
// ============================================

function normPdf(x) {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

function normCdf(x) {
  // Abramowitz & Stegun 7.1.26
  const sign = x < 0 ? -1 : 1;
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
  return 0.5 * (1 + sign * erf);
}

// Black-Scholes with continuous dividend yield. Rates and vol as decimals.
function blackScholes(S, K, T, r, q, vol) {
  if (T <= 1e-8) {
    return {
      call: { price: Math.max(S - K, 0), delta: S > K ? 1 : 0, gamma: 0, vega: 0, theta: 0 },
      put: { price: Math.max(K - S, 0), delta: S < K ? -1 : 0, gamma: 0, vega: 0, theta: 0 }
    };
  }
  vol = Math.max(vol, 1e-6);
  const sqrtT = Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r - q + 0.5 * vol * vol) * T) / (vol * sqrtT);
  const d2 = d1 - vol * sqrtT;
  const dfq = Math.exp(-q * T), dfr = Math.exp(-r * T);
  const nd1 = normPdf(d1);
  const gamma = dfq * nd1 / (S * vol * sqrtT);
  const vega = S * dfq * nd1 * sqrtT / 100;
  const thetaCommon = -S * dfq * nd1 * vol / (2 * sqrtT);
  return {
    call: {
      price: S * dfq * normCdf(d1) - K * dfr * normCdf(d2),
      delta: dfq * normCdf(d1), gamma, vega,
      theta: (thetaCommon - r * K * dfr * normCdf(d2) + q * S * dfq * normCdf(d1)) / 365
    },
    put: {
      price: K * dfr * normCdf(-d2) - S * dfq * normCdf(-d1),
      delta: dfq * (normCdf(d1) - 1), gamma, vega,
      theta: (thetaCommon + r * K * dfr * normCdf(-d2) - q * S * dfq * normCdf(-d1)) / 365
    }
  };
}

// Seeded RNG so that paths are reproducible until the user asks for new ones
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand) {
  let u = 0;
  while (u === 0) u = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

// GBM paths starting at 100. Returns one path, or an array of correlated paths if assets > 1.
function simulate(rand, { T, steps, vol, r, assets = 1, rho = 0 }) {
  const dt = T / steps;
  const drift = (r - 0.5 * vol * vol) * dt;
  const sd = vol * Math.sqrt(dt);
  const paths = Array.from({ length: assets }, () => {
    const p = new Array(steps + 1);
    p[0] = 100;
    return p;
  });
  for (let i = 1; i <= steps; i++) {
    const common = gaussian(rand);
    for (let a = 0; a < assets; a++) {
      const z = assets > 1 ? Math.sqrt(rho) * common + Math.sqrt(1 - rho) * gaussian(rand) : common;
      paths[a][i] = paths[a][i - 1] * Math.exp(drift + sd * z);
    }
  }
  return assets > 1 ? paths : paths[0];
}

// ---------- Bonds ----------

function bondCashflows(spec, opts = {}) {
  const f = spec.freq || 1;
  const n = Math.max(1, Math.round(spec.maturity * f));
  const flows = [];
  const type = spec.type;

  if (type === 'zero') {
    flows.push({ t: spec.maturity, coupon: 0, principal: 100 });
    return flows;
  }

  if (type === 'amortizing') {
    let outstanding = 100;
    for (let k = 1; k <= n; k++) {
      const princ = 100 / n;
      flows.push({ t: k / f, coupon: spec.coupon / f * outstanding / 100, principal: princ });
      outstanding -= princ;
    }
    return flows;
  }

  if (type === 'linker') {
    const infl = (opts.inflation ?? spec.inflation ?? 0) / 100;
    for (let k = 1; k <= n; k++) {
      const ir = Math.pow(1 + infl, k / f);
      flows.push({ t: k / f, coupon: spec.coupon / f * ir, principal: k === n ? 100 * Math.max(ir, 1) : 0 });
    }
    return flows;
  }

  if (type === 'frn') {
    const index = spec.yield + (opts.shift || 0) / 100; // reference rate
    for (let k = 1; k <= n; k++) {
      flows.push({ t: k / f, coupon: (index + spec.coupon) / f, principal: k === n ? 100 : 0 });
    }
    return flows;
  }

  for (let k = 1; k <= n; k++) {
    const c = type === 'stepup' ? spec.steps[Math.min(k - 1, spec.steps.length - 1)] : spec.coupon;
    flows.push({ t: k / f, coupon: c / f, principal: k === n ? 100 : 0 });
  }
  return flows;
}

// Price and risk measures of a list of cash flows at yield y (in %)
function priceFlows(flows, yieldPct, f = 1) {
  const y = yieldPct / 100 / f;
  let price = 0, macNum = 0, convNum = 0;
  flows.forEach(cf => {
    const k = cf.t * f;
    const amt = cf.coupon + cf.principal;
    const pv = amt / Math.pow(1 + y, k);
    price += pv;
    macNum += cf.t * pv;
    convNum += pv * k * (k + 1);
  });
  const mac = macNum / price;
  const mod = mac / (1 + y);
  const convexity = convNum / (price * Math.pow(1 + y, 2) * f * f);
  return { price, mac, mod, convexity, dv01: mod * price / 10000 };
}

// Price of a plain fixed bond redeemed at `redemption` after `years`
function fixedPrice(coupon, yieldPct, years, f = 1, redemption = 100) {
  const n = Math.max(1, Math.round(years * f));
  const y = yieldPct / 100 / f;
  let p = 0;
  for (let k = 1; k <= n; k++) p += (coupon / f) / Math.pow(1 + y, k);
  return p + redemption / Math.pow(1 + y, n);
}

function bondPrice(spec, yieldPct, opts = {}) {
  const f = spec.freq || 1;
  switch (spec.type) {
    case 'perpetual':
      return perpetualPrice(spec.coupon, yieldPct);
    case 'callable': {
      let p = fixedPrice(spec.coupon, yieldPct, spec.maturity, f);
      for (let yr = spec.callYear; yr < spec.maturity; yr++) {
        p = Math.min(p, fixedPrice(spec.coupon, yieldPct, yr, f, spec.callPrice));
      }
      return p;
    }
    case 'puttable':
      return Math.max(fixedPrice(spec.coupon, yieldPct, spec.maturity, f), fixedPrice(spec.coupon, yieldPct, spec.putYear, f, spec.putPrice));
    case 'linker':
      // Real cash flows discounted at the real yield
      return priceFlows(bondCashflows(spec, { inflation: 0 }), yieldPct, f).price;
    case 'coco':
      return fixedPrice(spec.coupon, yieldPct, spec.maturity, f); // priced to first call
    default:
      return priceFlows(bondCashflows(spec, opts), yieldPct, f).price;
  }
}

function perpetualPrice(coupon, yieldPct) {
  return coupon / Math.max(yieldPct, 0.05) * 100;
}

function clnPrice(spec, hazardPct, recoveryPct, rfPct) {
  const lam = hazardPct / 100, R = recoveryPct / 100, r = rfPct / 100;
  let v = 0, prevQ = 1;
  for (let k = 1; k <= spec.maturity; k++) {
    const Q = Math.exp(-lam * k);
    const df = Math.pow(1 + r, -k);
    v += spec.coupon * Q * df + 100 * R * (prevQ - Q) * df;
    if (k === spec.maturity) v += 100 * Q * df;
    prevQ = Q;
  }
  return v;
}

function convertibleValue(spec, S, yieldPct) {
  const floor = fixedPrice(spec.coupon, yieldPct, spec.maturity, spec.freq || 1);
  const K = 100 / spec.ratio;
  const call = blackScholes(S, K, spec.maturity, 0.03, 0, spec.vol / 100).call;
  return { floor, parity: spec.ratio * S, value: floor + spec.ratio * call.price, delta: call.delta };
}

// ============================================
// SHARED UI HELPERS
// ============================================

const fmt = (v, d = 2) => (Number.isFinite(v) ? v.toFixed(d) : '—');

function range(min, max, step) {
  const out = [];
  for (let x = min; x <= max + 1e-9; x += step) out.push(Math.round(x * 1e4) / 1e4);
  return out;
}

function obTheme() {
  const css = getComputedStyle(document.documentElement);
  return { text: css.getPropertyValue('--color-text-muted').trim() || '#3a3a3a', grid: 'rgba(128, 128, 128, 0.15)' };
}

function destroyObCharts() {
  Object.values(OB.charts).forEach(c => c.destroy());
  OB.charts = {};
}

function obChart(key, canvasId, type, datasets, opts = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || typeof Chart === 'undefined') return;
  const t = obTheme();
  if (OB.charts[key]) OB.charts[key].destroy();
  const isBar = type === 'bar';
  OB.charts[key] = new Chart(canvas.getContext('2d'), {
    type,
    data: isBar ? { labels: opts.labels, datasets } : { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      interaction: { intersect: false, mode: isBar ? 'index' : 'nearest', axis: 'x' },
      plugins: {
        legend: { position: 'top', labels: { color: t.text, filter: i => !i.text.startsWith('_') } },
        tooltip: {
          filter: i => !i.dataset.label.startsWith('_'),
          callbacks: isBar ? {} : {
            title: items => `${opts.xTitle}: ${items[0].parsed.x.toFixed(opts.xDecimals ?? 1)}`,
            label: c => `${c.dataset.label}: ${c.parsed.y.toFixed(opts.yDecimals ?? 2)}`
          }
        }
      },
      scales: {
        x: {
          type: isBar ? 'category' : 'linear',
          stacked: isBar,
          min: opts.xMin, max: opts.xMax,
          title: { display: true, text: opts.xTitle, color: t.text },
          ticks: { color: t.text },
          grid: { color: t.grid }
        },
        y: {
          stacked: isBar,
          min: opts.yMin, max: opts.yMax,
          title: { display: true, text: opts.yTitle, color: t.text },
          ticks: { color: t.text },
          grid: { color: t.grid }
        }
      }
    }
  });
}

const lineDs = (label, data, color, o = {}) => ({
  label, data,
  borderColor: color,
  backgroundColor: o.fill ? OB.RED_FILL : color,
  borderWidth: o.width ?? 2.5,
  borderDash: o.dash || [],
  pointRadius: o.points ?? 0,
  showLine: o.showLine ?? true,
  fill: o.fill ? 'origin' : false,
  spanGaps: false,
  tension: 0
});

const hline = (label, y, xMin, xMax) => lineDs(label, [{ x: xMin, y }, { x: xMax, y }], OB.GREY, { width: 1, dash: [4, 4] });
const vline = (label, x, yMin, yMax) => lineDs(label, [{ x, y: yMin }, { x, y: yMax }], OB.GREY, { width: 1, dash: [4, 4] });

function renderMath(el) {
  if (!el) return;
  if (typeof katex !== 'undefined') {
    el.querySelectorAll('[data-tex]').forEach(node => {
      katex.render(node.dataset.tex, node, { displayMode: true, throwOnError: false });
    });
  }
  if (typeof renderMathInElement !== 'undefined') {
    renderMathInElement(el, { delimiters: [{ left: '\\(', right: '\\)', display: false }], throwOnError: false });
  }
}

function slider(id, label, min, max, step, value, unit = '') {
  return `
    <label class="ob-slider">
      <span>${label}: <strong id="${id}Val">${value}${unit}</strong></span>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}" data-unit="${unit}">
    </label>`;
}

function bindSliders(ids, onChange) {
  ids.forEach(id => {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('input', () => {
      document.getElementById(`${id}Val`).textContent = input.value + (input.dataset.unit || '');
      onChange();
    });
  });
}

const val = id => parseFloat(document.getElementById(id).value);

function metric(label, value, cls = '', sub = '') {
  return `<div class="mini-stat"><span class="mini-stat-label">${label}</span><span class="mini-stat-value ${cls}">${value}</span>${sub ? `<span class="mini-stat-sub">${sub}</span>` : ''}</div>`;
}

// ============================================
// LIBRARY (cards)
// ============================================

function instrumentThumb(inst) {
  // Small SVG preview of the payoff / cash flows
  const W = 120, H = 48, pad = 4;
  let pts = [];
  const c = inst.chart;
  if (c.kind === 'option') {
    pts = range(60, 140, 2).map(s => [s, c.legs.reduce((sum, l) => sum + l.qty * legPayoff(l, s), 0)]);
  } else if (c.kind === 'exotic') {
    const xMin = c.xMin ?? 50, xMax = c.xMax ?? 150;
    pts = range(xMin, xMax, (xMax - xMin) / 60).map(x => [x, c.lines[0].f(x)]).filter(p => p[1] !== null);
    if (c.lines[1]) {
      const alt = range(xMin, xMax, (xMax - xMin) / 60).map(x => [x, c.lines[1].f(x)]).filter(p => p[1] !== null);
      return thumbSvg([pts, alt], W, H, pad);
    }
  } else {
    const flows = c.type === 'perpetual' ? bondCashflows({ ...c, type: 'fixed', maturity: 8 }) : bondCashflows(c).slice(0, 12);
    const max = Math.max(...flows.map(f => f.coupon + f.principal));
    const bw = (W - 2 * pad) / flows.length;
    const bars = flows.map((f, i) => {
      const h = Math.max(2, (f.coupon + f.principal) / max * (H - 2 * pad));
      return `<rect x="${pad + i * bw + 1}" y="${H - pad - h}" width="${Math.max(bw - 2, 1)}" height="${h}" rx="1" class="${f.principal > 0 ? 'thumb-bar-main' : 'thumb-bar'}"/>`;
    }).join('');
    return `<svg class="instrument-thumb" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${bars}</svg>`;
  }
  return thumbSvg([pts], W, H, pad);
}

function thumbSvg(series, W, H, pad) {
  const all = series.flat();
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
  const xMin = Math.min(...xs), xMax = Math.max(...xs);
  let yMin = Math.min(...ys, 0), yMax = Math.max(...ys, 0);
  if (yMax - yMin < 1e-9) yMax = yMin + 1;
  const sx = x => pad + (x - xMin) / (xMax - xMin) * (W - 2 * pad);
  const sy = y => H - pad - (y - yMin) / (yMax - yMin) * (H - 2 * pad);
  const zero = `<line x1="${pad}" x2="${W - pad}" y1="${sy(0)}" y2="${sy(0)}" class="thumb-axis"/>`;
  const lines = series.map((s, i) =>
    `<polyline points="${s.map(p => `${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(' ')}" class="${i === 0 ? 'thumb-line' : 'thumb-line-alt'}"/>`
  ).join('');
  return `<svg class="instrument-thumb" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${zero}${lines}</svg>`;
}

function createInstrumentCard(inst) {
  const dots = Array(5).fill(0).map((_, i) => `<span class="complexity-dot ${i < inst.complexity ? 'active' : ''}"></span>`).join('');
  return `
    <div class="product-card instrument-card" data-instrument-id="${inst.id}">
      <div class="product-card-header">
        <h3>
          ${inst.name}
          <span class="asset-badge family-${inst.family}">${INSTRUMENT_FAMILIES[inst.family].short}</span>
        </h3>
        <p class="product-pitch">${inst.short_pitch}</p>
      </div>
      <div class="product-card-body">
        ${instrumentThumb(inst)}
        <div class="product-meta">
          <span class="meta-chip">${inst.tag}</span>
          <span class="meta-chip">${inst.view}</span>
        </div>
      </div>
      <div class="product-card-footer">
        <div class="complexity-meter" title="Complexity: ${inst.complexity}/5">${dots}</div>
        <span class="btn btn-sm btn-secondary">View Details</span>
      </div>
    </div>`;
}

function renderInstrumentsGrid() {
  const grid = document.getElementById('instrumentsGrid');
  if (!grid) return;
  const search = (document.getElementById('instrumentSearch').value || '').toLowerCase();
  const family = document.getElementById('instrumentFamilyFilter').value;
  const sort = document.getElementById('instrumentSort').value;
  const order = ['vanilla', 'strategy', 'exotic', 'bond'];

  let list = INSTRUMENTS.filter(i =>
    (!family || family.split(',').includes(i.family)) &&
    (!search || [i.name, i.short_pitch, i.tag, i.view].join(' ').toLowerCase().includes(search))
  );
  if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
  else if (sort === 'complexity') list.sort((a, b) => a.complexity - b.complexity);
  else list.sort((a, b) => order.indexOf(a.family) - order.indexOf(b.family));

  grid.innerHTML = list.length
    ? list.map(createInstrumentCard).join('')
    : '<p class="text-muted text-center">No instrument matches your search.</p>';

  grid.querySelectorAll('.instrument-card').forEach(card => {
    card.addEventListener('click', () => navigateTo(`instrument-${card.dataset.instrumentId}`));
  });

  document.querySelectorAll('.family-card').forEach(card => {
    card.classList.toggle('active', card.dataset.family === family);
  });
}

function filterInstrumentFamily(family) {
  const select = document.getElementById('instrumentFamilyFilter');
  select.value = select.value === family ? '' : family;
  renderInstrumentsGrid();
}

// ============================================
// DETAIL PAGE
// ============================================

function showInstrumentDetail(id) {
  const inst = INSTRUMENTS.find(i => i.id === id);
  if (!inst) {
    navigateTo('options-bonds');
    return;
  }
  OB.current = inst;
  OB.seed = 7;

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-instrument-detail').classList.add('active');
  document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.page === 'options-bonds'));
  state.currentPage = `instrument-${id}`;
  if (window.location.hash !== `#instrument-${id}`) window.location.hash = `instrument-${id}`;

  destroyObCharts();
  const container = document.getElementById('instrumentDetailContent');
  container.innerHTML = renderInstrumentDetail(inst);
  renderMath(container);
  initFAQAccordions();
  document.dispatchEvent(new CustomEvent('pagechange', { detail: { page: `instrument-${id}`, instrument: id } }));
  initInstrumentCharts(inst);
  window.scrollTo(0, 0);
}

function renderInstrumentDetail(inst) {
  const fam = INSTRUMENT_FAMILIES[inst.family];
  const terms = Object.entries(inst.key_terms).map(([k, v]) => `<div class="sign-row"><dt>${formatLabel(k)}</dt><dd>${v}</dd></div>`).join('');
  const famColor = inst.family === 'bond' ? '#c98a00' : '#7a3ea0';
  const formulas = inst.formulas.map(f => `
    <div class="formula-card">
      <div class="formula-label">${f.label}</div>
      <div class="formula-tex" data-tex="${f.tex.replace(/"/g, '&quot;')}"></div>
    </div>`).join('');
  const steps = inst.mechanics.map((m, i) => `<div class="mechanics-step"><span class="step-number">${i + 1}</span><p>${m}</p></div>`).join('');
  const scen = (key, title) => `
    <div class="scenario-card ${key}">
      <div class="scenario-header"><h3>${title}</h3></div>
      <div class="scenario-body">
        <div class="scenario-metric"><strong>${inst.family === 'bond' ? 'Market' : 'Underlying'}:</strong> ${inst.scenarios[key].underlying}</div>
        <div class="scenario-metric"><strong>Result:</strong> ${inst.scenarios[key].return}</div>
        <p class="scenario-desc">${inst.scenarios[key].description}</p>
      </div>
    </div>`;
  const faq = inst.faq.map(item => `
    <div class="faq-item">
      <button class="faq-question">${item.q}<span class="faq-toggle">+</span></button>
      <div class="faq-answer"><p>${item.a}</p></div>
    </div>`).join('');

  return `
    <div class="product-detail">
      <div class="product-hero line-header" style="--c:${famColor}">
        <div class="line-header-rail" aria-hidden="true"><span></span></div>
        <div class="product-hero-header">
          <div>
            <h1>${inst.name}</h1>
            <p class="product-pitch">${inst.short_pitch}</p>
            <span class="asset-badge hero-pill family-${inst.family}">${fam.label}</span>
          </div>
        </div>
        <div class="suitable-for">
          <h3>Market view</h3>
          <ul class="suitable-list"><li>${inst.view}</li><li>${inst.tag}</li></ul>
        </div>
        <dl class="sign-table">${terms}</dl>
      </div>

      <div class="product-section">
        <h2>Formulas</h2>
        <div class="formula-grid">${formulas}</div>
      </div>

      <div class="product-section" id="instrumentCharts">
        ${chartSectionHtml(inst)}
      </div>

      <div class="product-section">
        <h2>How It Works</h2>
        <div class="mechanics-timeline">${steps}</div>
        <div class="scenarios-section mt-4">
          <h3>Scenarios</h3>
          <div class="scenarios-grid">
            ${scen('bull', inst.family === 'bond' ? 'Favourable' : 'Bull Case')}
            ${scen('base', 'Base Case')}
            ${scen('bear', inst.family === 'bond' ? 'Adverse' : 'Bear Case')}
          </div>
        </div>
      </div>

      <div class="product-section">
        <h2>In Structured Products</h2>
        <div class="callout">${inst.sp_usage}</div>
      </div>

      <div class="product-section">
        <h2>Key Risks</h2>
        <div class="risk-meter">
          <div class="risk-category">
            <h3>Complexity</h3>
            <div class="risk-bar"><div class="risk-bar-fill ${inst.complexity <= 2 ? 'low' : inst.complexity <= 3 ? 'medium' : 'high'}" style="width:${inst.complexity * 20}%"></div></div>
          </div>
        </div>
        <ul class="risks-list">${inst.risks.map(r => `<li><span class="risk-icon"><i data-lucide="triangle-alert"></i></span> ${r}</li>`).join('')}</ul>
      </div>

      <div class="product-section">
        <h2>Frequently Asked Questions</h2>
        <div class="faq-list">${faq}</div>
      </div>

      <div class="disclosure-box warning">
        <p><strong>Important:</strong> Illustrative figures computed with simplified models (Black-Scholes, flat curves, Monte Carlo). For education only, not investment advice.</p>
      </div>

      <div class="mt-4">
        <button class="btn btn-secondary" onclick="navigateTo('options-bonds')">← Back to Options &amp; Bonds</button>
      </div>
    </div>`;
}

function chartSectionHtml(inst) {
  const c = inst.chart;
  if (c.kind === 'option') {
    return `
      <h2>Payoff Plot</h2>
      <div class="ob-controls">
        ${slider('obVol', 'Volatility', 5, 60, 1, 20, '%')}
        ${slider('obT', 'Time to expiry', 0, 2, 0.05, 1, ' y')}
      </div>
      <div class="ob-metrics" id="obMetrics"></div>
      <div class="chart-container"><canvas id="obChartMain"></canvas></div>
      <p class="text-muted text-center chart-caption">Red: P&amp;L at expiry, net of the premium paid at inception (σ 20%, 1 year, r 3%). Dashed: P&amp;L today for the chosen volatility and time to expiry.</p>
      <h3 class="mt-4">Greeks</h3>
      <div class="ob-chart-toolbar">
        <select id="obGreek" class="filter-select">
          <option value="delta">Delta</option>
          <option value="gamma">Gamma</option>
          <option value="vega">Vega (per vol point)</option>
          <option value="theta">Theta (per day)</option>
        </select>
      </div>
      <div class="chart-container"><canvas id="obChartGreek"></canvas></div>`;
  }

  if (c.kind === 'exotic') {
    return `
      <h2>Payoff Plot</h2>
      <div class="ob-metrics" id="obMetrics"></div>
      <div class="chart-container"><canvas id="obChartMain"></canvas></div>
      <p class="text-muted text-center chart-caption">Payoff at maturity${c.lines.length > 1 ? ' in each scenario' : ''}.</p>
      ${c.paths ? `
        <h3 class="mt-4">Simulated Paths</h3>
        <div class="ob-chart-toolbar">
          <button class="btn btn-sm btn-secondary" id="obResimulate">Simulate new paths</button>
        </div>
        <div class="chart-container"><canvas id="obChartPaths"></canvas></div>
        <ul class="path-outcomes" id="obPathOutcomes"></ul>` : ''}`;
  }

  // Bonds
  const controls = {
    frn: slider('obX', 'Change in reference rate', -200, 200, 25, 0, ' bp'),
    cln: slider('obX', 'Default intensity λ', 0, 10, 0.25, c.hazard, '%'),
    convertible: slider('obX', 'Share price', 20, 250, 5, c.stock, ''),
    linker: slider('obX', 'Real yield', -1, 5, 0.1, c.yield, '%') + slider('obInfl', 'Inflation', -1, 8, 0.25, c.inflation, '%')
  }[c.type] || slider('obX', 'Yield', 0, Math.max(12, c.yield * 2), 0.1, c.yield, '%');

  const titles = {
    zero: ['Pull to Par', 'Price vs Yield'],
    frn: ['Cash Flows', 'Price vs Rate Move: FRN vs Fixed'],
    cln: ['Cash Flows: No Default vs Credit Event', 'Price vs Default Intensity'],
    convertible: ['Value vs Share Price', 'Cash Flows of the Bond Floor'],
    coco: ['Payoff vs Bank Capital (CET1)', 'Price vs Yield (to first call)'],
    callable: ['Cash Flows', 'Price vs Yield: Callable vs Straight'],
    puttable: ['Cash Flows', 'Price vs Yield: Puttable vs Straight'],
    linker: ['Nominal Cash Flows (with inflation)', 'Price vs Real Yield']
  }[c.type] || ['Cash Flows', 'Price vs Yield'];

  return `
    <h2>Interactive Analysis</h2>
    <div class="ob-controls">${controls}</div>
    <div class="ob-metrics" id="obMetrics"></div>
    <h3 class="mt-4">${titles[0]}</h3>
    <div class="chart-container"><canvas id="obChartMain"></canvas></div>
    <h3 class="mt-4">${titles[1]}</h3>
    <div class="chart-container"><canvas id="obChartSecond"></canvas></div>
    <p class="text-muted text-center chart-caption" id="obCaption"></p>`;
}

function initInstrumentCharts(inst) {
  const c = inst.chart;
  if (c.kind === 'option') {
    bindSliders(['obVol', 'obT'], () => renderOptionCharts(inst));
    document.getElementById('obGreek').addEventListener('change', () => renderOptionCharts(inst));
    renderOptionCharts(inst);
  } else if (c.kind === 'exotic') {
    renderExoticCharts(inst);
    const btn = document.getElementById('obResimulate');
    if (btn) btn.addEventListener('click', () => { OB.seed += 101; renderExoticPaths(inst); });
  } else {
    bindSliders(['obX', 'obInfl'], () => renderBondCharts(inst));
    renderBondCharts(inst);
  }
}

// ============================================
// OPTIONS & STRATEGIES
// ============================================

function legValue(leg, S, T, vol) {
  if (leg.type === 'stock') return S;
  return blackScholes(S, leg.K, T, OB.MKT.r, OB.MKT.q, vol)[leg.type].price;
}

function legPayoff(leg, S) {
  if (leg.type === 'stock') return S;
  return leg.type === 'call' ? Math.max(S - leg.K, 0) : Math.max(leg.K - S, 0);
}

function legGreek(leg, S, T, vol, greek) {
  if (leg.type === 'stock') return greek === 'delta' ? 1 : 0;
  return blackScholes(S, leg.K, T, OB.MKT.r, OB.MKT.q, vol)[leg.type][greek];
}

function renderOptionCharts(inst) {
  const legs = inst.chart.legs;
  const vol = val('obVol') / 100, T = val('obT');
  const M = OB.MKT;
  const cost = legs.reduce((s, l) => s + l.qty * legValue(l, M.S, M.T, M.vol), 0);
  const optCost = legs.filter(l => l.type !== 'stock').reduce((s, l) => s + l.qty * legValue(l, M.S, M.T, M.vol), 0);
  const xMin = 50, xMax = 150;
  const xs = range(xMin, xMax, 0.5);
  const expiry = xs.map(s => ({ x: s, y: legs.reduce((a, l) => a + l.qty * legPayoff(l, s), 0) - cost }));
  const today = xs.map(s => ({ x: s, y: legs.reduce((a, l) => a + l.qty * legValue(l, s, T, vol), 0) - cost }));

  // Extremes (include S = 0, edges with slope mean unlimited)
  const atZero = legs.reduce((a, l) => a + l.qty * legPayoff(l, 0), 0) - cost;
  const ys = expiry.map(p => p.y).concat(atZero);
  const slopeHi = expiry[expiry.length - 1].y - expiry[expiry.length - 2].y;
  const maxGain = slopeHi > 1e-9 ? 'Unlimited' : fmt(Math.max(...ys));
  const maxLoss = slopeHi < -1e-9 ? 'Unlimited' : fmt(Math.min(...ys));
  const be = [];
  for (let i = 1; i < expiry.length; i++) {
    const a = expiry[i - 1], b = expiry[i];
    if ((a.y < 0) !== (b.y < 0)) be.push((a.x - a.y * (b.x - a.x) / (b.y - a.y)).toFixed(1));
  }
  const g = k => legs.reduce((a, l) => a + l.qty * legGreek(l, 100, Math.max(T, 1e-6), vol, k), 0);

  document.getElementById('obMetrics').innerHTML =
    metric(`Premium ${optCost >= 0 ? 'paid' : 'received'}`, fmt(Math.abs(optCost))) +
    metric('Max gain', maxGain, 'up') +
    metric('Max loss', maxLoss, 'down') +
    metric('Break-even', be.join(' / ') || '—') +
    metric('Delta', fmt(g('delta'), 3), '', 'at spot 100') +
    metric('Gamma', fmt(g('gamma'), 4)) +
    metric('Vega', fmt(g('vega'), 3)) +
    metric('Theta / day', fmt(g('theta'), 4));

  obChart('main', 'obChartMain', 'line', [
    hline('_zero', 0, xMin, xMax),
    lineDs('P&L at expiry', expiry, OB.RED, { width: 3, fill: true }),
    lineDs(`P&L today (σ ${Math.round(vol * 100)}%, T ${T.toFixed(2)}y)`, today, OB.DARK, { width: 2, dash: [6, 4] }),
    vline('_spot', 100, Math.min(...ys.slice(0, -1), ...today.map(p => p.y)), Math.max(...expiry.map(p => p.y), ...today.map(p => p.y)))
  ], { xTitle: 'Underlying price', yTitle: 'Profit / loss', xMin, xMax });

  const greek = document.getElementById('obGreek').value;
  const tg = Math.max(T, 0.01);
  const gData = xs.map(s => ({ x: s, y: legs.reduce((a, l) => a + l.qty * legGreek(l, s, tg, vol, greek), 0) }));
  obChart('greek', 'obChartGreek', 'line', [
    hline('_zero', 0, xMin, xMax),
    lineDs(`Position ${greek}`, gData, OB.RED, { width: 2.5 })
  ], { xTitle: 'Underlying price', yTitle: greek[0].toUpperCase() + greek.slice(1), xMin, xMax, yDecimals: 4 });
}

// ============================================
// EXOTICS
// ============================================

function renderExoticCharts(inst) {
  const c = inst.chart;
  const xMin = c.xMin ?? 50, xMax = c.xMax ?? 150;
  const xs = range(xMin, xMax, (xMax - xMin) / 240);
  const colors = [OB.RED, OB.DARK, OB.GREY];
  const datasets = [hline('_zero', 0, xMin, xMax)];
  let yMin = 0, yMax = 0;
  c.lines.forEach((line, i) => {
    const data = xs.map(x => ({ x, y: line.f(x) }));
    data.forEach(p => { if (p.y !== null) { yMin = Math.min(yMin, p.y); yMax = Math.max(yMax, p.y); } });
    datasets.push(lineDs(line.label, data, colors[i], { width: i === 0 ? 3 : 2, dash: i === 0 ? [] : [6, 4], fill: i === 0 && c.lines.length === 1 }));
  });
  (c.vlines || []).forEach(v => datasets.push(vline(v.label, v.x, yMin, yMax * 1.05 || 1)));

  obChart('main', 'obChartMain', 'line', datasets, {
    xTitle: c.xLabel || 'Underlying at maturity (% of initial)', yTitle: c.yLabel || 'Payoff', xMin, xMax
  });

  // Monte Carlo price
  const metricsEl = document.getElementById('obMetrics');
  if (c.mc) {
    const res = monteCarlo(c);
    let html = metric('Indicative price', fmt(res.price), '', `Monte Carlo, ${res.n.toLocaleString()} paths`);
    if (res.compare !== null) {
      html += metric(c.mc.compare.label, fmt(res.compare));
      if (!c.mc.compare.undiscounted && res.compare > 0) {
        html += metric('Ratio', `${fmt(res.price / res.compare * 100, 0)}%`, '', 'exotic / comparison');
      }
    }
    html += metric('Assumptions', `σ ${OB.MC.vol * 100}% · r ${OB.MC.r * 100}%`, '', `${c.T} year${c.T > 1 ? 's' : ''}${c.assets ? ` · ${c.assets} assets, ρ ${c.rho}` : ''}`);
    metricsEl.innerHTML = html;
  } else {
    metricsEl.innerHTML = '';
  }

  if (c.paths) renderExoticPaths(inst);
}

function monteCarlo(c) {
  const rand = mulberry32(12345);
  const T = c.T || 1;
  const steps = Math.round((c.steps || 252) * T);
  const n = c.assets ? 1500 : 3000;
  let sum = 0, sumCmp = 0;
  for (let i = 0; i < n; i++) {
    const p = simulate(rand, { T, steps, vol: OB.MC.vol, r: OB.MC.r, assets: c.assets || 1, rho: c.rho || 0 });
    sum += c.mc.payoff(p);
    if (c.mc.compare) sumCmp += c.mc.compare.payoff(p);
  }
  const df = Math.exp(-OB.MC.r * T);
  return {
    n,
    price: df * sum / n,
    compare: c.mc.compare ? (c.mc.compare.undiscounted ? 1 : df) * sumCmp / n : null
  };
}

function renderExoticPaths(inst) {
  const c = inst.chart;
  const cfg = c.paths;
  const rand = mulberry32(OB.seed);
  const T = c.T || 1;
  const perYear = c.steps || 252;
  const steps = Math.round(perYear * T);
  const time = i => i / perYear;
  const datasets = [];
  const outcomes = [];
  let yMin = Infinity, yMax = -Infinity;

  const scenarios = cfg.multi ? [simulate(rand, { T, steps, vol: OB.MC.vol, r: OB.MC.r, assets: c.assets, rho: c.rho })] :
    Array.from({ length: 5 }, (_, i) => simulate(rand, { T, steps, vol: c.pathVols ? c.pathVols[i] : OB.MC.vol, r: OB.MC.r }));

  if (cfg.multi) {
    scenarios[0].forEach((p, a) => {
      datasets.push(lineDs(`Stock ${String.fromCharCode(65 + a)}`, p.map((y, i) => ({ x: time(i), y })), OB.PATH_COLORS[a], { width: 1.8 }));
      yMin = Math.min(yMin, ...p); yMax = Math.max(yMax, ...p);
    });
    outcomes.push(cfg.outcome(scenarios[0]));
  } else {
    scenarios.forEach((p, k) => {
      const color = OB.PATH_COLORS[k];
      datasets.push(lineDs(`Path ${k + 1}`, p.map((y, i) => ({ x: time(i), y })), color, { width: 1.6 }));
      yMin = Math.min(yMin, ...p); yMax = Math.max(yMax, ...p);
      if (cfg.series === 'average') {
        const avg = []; let s = 0;
        p.forEach((y, i) => { s += y; avg.push({ x: time(i), y: s / (i + 1) }); });
        datasets.push(lineDs(`_avg${k}`, avg, color, { width: 1, dash: [3, 3] }));
      } else if (cfg.series === 'max') {
        const mx = []; let m = -Infinity;
        p.forEach((y, i) => { m = Math.max(m, y); mx.push({ x: time(i), y: m }); });
        datasets.push(lineDs(`_max${k}`, mx, color, { width: 1, dash: [3, 3] }));
      } else if (cfg.series === 'resets') {
        const pts = [];
        for (let i = 0; i < p.length; i += cfg.resetEvery) pts.push({ x: time(i), y: p[i] });
        datasets.push(lineDs(`_resets${k}`, pts, color, { points: 4, showLine: false }));
      }
      outcomes.push(`<span class="path-dot" style="background:${color}"></span> Path ${k + 1}: ${cfg.outcome(p)}`);
    });
  }

  (cfg.hlines || []).forEach(h => {
    datasets.push(hline(h.label, h.y, 0, T));
    yMin = Math.min(yMin, h.y); yMax = Math.max(yMax, h.y);
  });
  if (cfg.vmarkFrac) datasets.push(vline('Choice date', T * cfg.vmarkFrac, yMin, yMax));

  obChart('paths', 'obChartPaths', 'line', datasets, {
    xTitle: 'Time (years)', yTitle: 'Level (% of initial)', xMin: 0, xMax: T, xDecimals: 2
  });

  const note = cfg.series === 'average' ? '<li class="text-muted">Dashed lines: running average.</li>' :
    cfg.series === 'max' ? '<li class="text-muted">Dashed lines: running maximum.</li>' :
    cfg.series === 'resets' ? '<li class="text-muted">Dots: yearly reset dates.</li>' : '';
  document.getElementById('obPathOutcomes').innerHTML = outcomes.map(o => `<li>${o}</li>`).join('') + note;
}

// ============================================
// BONDS
// ============================================

function renderBondCharts(inst) {
  const c = inst.chart;
  const x = val('obX');
  const f = c.freq || 1;
  const metricsEl = document.getElementById('obMetrics');
  const caption = document.getElementById('obCaption');
  caption.textContent = '';

  switch (c.type) {
    case 'frn': return renderFrn(c, x, metricsEl, caption);
    case 'cln': return renderCln(c, x, metricsEl, caption);
    case 'convertible': return renderConvertible(c, x, metricsEl, caption);
    case 'coco': return renderCoco(c, x, metricsEl, caption);
    case 'perpetual': return renderPerpetual(c, x, metricsEl, caption);
    default: break;
  }

  const yld = x;
  const opts = c.type === 'linker' ? { inflation: val('obInfl') } : {};
  const flows = bondCashflows(c, opts);
  const realFlows = c.type === 'linker' ? bondCashflows(c, { inflation: 0 }) : flows;
  const risk = priceFlows(realFlows, yld, f);
  const price = bondPrice(c, yld);

  // Metrics
  let html = metric('Price (% of par)', fmt(price, 3), '', price > 100.005 ? 'premium' : price < 99.995 ? 'discount' : 'at par');
  if (c.type === 'callable' || c.type === 'puttable') {
    const straight = fixedPrice(c.coupon, yld, c.maturity, f);
    html += metric('Straight bond', fmt(straight, 3));
    html += metric(c.type === 'callable' ? 'Call option value' : 'Put option value', fmt(Math.abs(straight - price), 3), c.type === 'callable' ? 'down' : 'up');
  } else {
    html += metric('Current yield', `${fmt(flows[0].coupon * f / price * 100)}%`);
  }
  html += metric('Macaulay duration', `${fmt(risk.mac)} y`) +
    metric('Modified duration', fmt(risk.mod)) +
    metric('Convexity', fmt(risk.convexity, 1)) +
    metric('DV01 (per 100)', fmt(risk.dv01, 4));
  if (c.type === 'amortizing') {
    const wal = flows.reduce((s, cf) => s + cf.t * cf.principal / 100, 0);
    html += metric('Weighted average life', `${fmt(wal)} y`);
  }
  if (c.type === 'linker') {
    const infl = val('obInfl');
    html += metric('Breakeven nominal yield', `${fmt(((1 + yld / 100) * (1 + infl / 100) - 1) * 100)}%`, '', 'Fisher: (1+real)(1+π) − 1');
  }
  if (c.spread) html += metric('Of which credit spread', `${fmt(c.spread)}%`, '', `risk-free ≈ ${fmt(yld - c.spread)}%`);
  metricsEl.innerHTML = html;

  // Chart 1: cash flows, or pull to par for zero-coupon
  if (c.type === 'zero') {
    const pts = range(0, c.maturity, c.maturity / 60).map(t => ({ x: t, y: 100 / Math.pow(1 + yld / 100, c.maturity - t) }));
    obChart('main', 'obChartMain', 'line', [
      lineDs('Value of the zero-coupon', pts, OB.RED, { width: 3, fill: true }),
      hline('Par', 100, 0, c.maturity)
    ], { xTitle: 'Time (years)', yTitle: 'Price', xMin: 0, xMax: c.maturity, xDecimals: 2 });
  } else {
    cashflowChart('main', 'obChartMain', flows, yld, f);
  }

  // Chart 2: price vs yield
  const yMinX = Math.max(-1, yld - 5), yMaxX = yld + 5;
  const curve = range(yMinX, yMaxX, 0.1).map(y => ({ x: y, y: bondPrice(c, y) }));
  const datasets = [lineDs(c.type === 'callable' ? 'Callable bond' : c.type === 'puttable' ? 'Puttable bond' : 'Bond price', curve, OB.RED, { width: 3 })];
  if (c.type === 'callable' || c.type === 'puttable') {
    datasets.push(lineDs('Straight bond', range(yMinX, yMaxX, 0.1).map(y => ({ x: y, y: fixedPrice(c.coupon, y, c.maturity, f) })), OB.DARK, { width: 2, dash: [6, 4] }));
    caption.textContent = c.type === 'callable'
      ? 'When yields fall, the issuer is expected to call: the price is capped near the call price (negative convexity).'
      : 'When yields rise, the investor puts the bond back: the price has a floor.';
  } else {
    datasets.push(lineDs('Duration approximation', range(yMinX, yMaxX, 0.5).map(y => ({ x: y, y: price * (1 - risk.mod * (y - yld) / 100) })), OB.DARK, { width: 1.5, dash: [6, 4] }));
    caption.textContent = 'The gap between the curve and the dashed tangent is convexity: gains when yields fall exceed losses when they rise.';
  }
  datasets.push(lineDs('Current', [{ x: yld, y: price }], OB.RED, { points: 5, showLine: false }));
  obChart('second', 'obChartSecond', 'line', datasets, {
    xTitle: c.type === 'linker' ? 'Real yield (%)' : 'Yield (%)', yTitle: 'Price (% of par)', xMin: yMinX, xMax: yMaxX, xDecimals: 2
  });
}

function cashflowChart(key, canvasId, flows, yld, f, extra = []) {
  const shown = flows.slice(0, 40);
  const labels = shown.map(cf => (f === 1 ? `Y${cf.t}` : `${cf.t.toFixed(2)}`));
  const pv = shown.map(cf => (cf.coupon + cf.principal) / Math.pow(1 + yld / 100 / f, cf.t * f));
  obChart(key, canvasId, 'bar', [
    { label: 'Coupon', data: shown.map(cf => cf.coupon), backgroundColor: OB.RED, stack: 'cf' },
    { label: 'Principal', data: shown.map(cf => cf.principal), backgroundColor: OB.DARK, stack: 'cf' },
    { label: 'Present value', data: pv, backgroundColor: 'rgba(138, 138, 138, 0.45)', stack: 'pv' },
    ...extra
  ], { labels, xTitle: 'Payment date', yTitle: 'Amount (per 100 nominal)' });
}

function renderFrn(c, shiftBp, metricsEl, caption) {
  const f = c.freq;
  const index = c.yield;                       // reference rate today, %
  const fixedCoupon = index + c.coupon;        // equivalent fixed bond coupon
  // Current coupon already fixed; after the shift the FRN reprices at the next reset
  const newRate = index + shiftBp / 100 + c.coupon;
  const frnPrice = sb => (100 + (index + c.coupon) / f) / (1 + (index + sb / 100 + c.coupon) / 100 / f);
  const fixPrice = sb => fixedPrice(fixedCoupon, fixedCoupon + sb / 100, c.maturity, f);
  const flows = bondCashflows(c, { shift: shiftBp });

  metricsEl.innerHTML =
    metric('FRN price', fmt(frnPrice(shiftBp), 3)) +
    metric('Fixed bond price', fmt(fixPrice(shiftBp), 3), shiftBp > 0 ? 'down' : shiftBp < 0 ? 'up' : '') +
    metric('Next coupons (annual rate)', `${fmt(newRate)}%`, '', `index ${fmt(index + shiftBp / 100)}% + margin ${fmt(c.coupon)}%`) +
    metric('Rate duration', `${fmt(1 / f)} y`, '', 'time to next reset') +
    metric('Fixed bond duration', `${fmt(priceFlows(bondCashflows({ ...c, type: 'fixed', coupon: fixedCoupon }), fixedCoupon, f).mod)}`);

  cashflowChart('main', 'obChartMain', flows, newRate, f);
  const xs = range(-200, 200, 10);
  obChart('second', 'obChartSecond', 'line', [
    lineDs('FRN', xs.map(x => ({ x, y: frnPrice(x) })), OB.RED, { width: 3 }),
    lineDs(`Fixed ${fmt(fixedCoupon)}% bond, ${c.maturity}y`, xs.map(x => ({ x, y: fixPrice(x) })), OB.DARK, { width: 2, dash: [6, 4] }),
    lineDs('Current', [{ x: shiftBp, y: frnPrice(shiftBp) }], OB.RED, { points: 5, showLine: false })
  ], { xTitle: 'Parallel rate move (bp)', yTitle: 'Price', xMin: -200, xMax: 200, xDecimals: 0 });
  caption.textContent = 'Coupons follow the reference rate, so the FRN price barely moves while the fixed-rate bond swings with rates.';
}

function renderCln(c, hazard, metricsEl, caption) {
  const R = c.recovery, rf = c.yield;
  const price = clnPrice(c, hazard, R, rf);
  const surv = Math.exp(-hazard / 100 * c.maturity);
  metricsEl.innerHTML =
    metric('Fair value', fmt(price, 2), '', `coupon ${c.coupon}%, risk-free ${rf}%`) +
    metric('Implied CDS spread', `${fmt(hazard * (1 - R / 100), 2)}%`, '', 'λ × (1 − R)') +
    metric(`Survival to ${c.maturity}y`, `${fmt(surv * 100, 1)}%`) +
    metric(`Default before ${c.maturity}y`, `${fmt((1 - surv) * 100, 1)}%`, 'down') +
    metric('Recovery', `${R}%`);

  const years = range(1, c.maturity, 1);
  const labels = years.map(y => `Y${y}`);
  const noDef = years.map(y => c.coupon + (y === c.maturity ? 100 : 0));
  const def = years.map(y => (y < 3 ? c.coupon : y === 3 ? R : 0));
  obChart('main', 'obChartMain', 'bar', [
    { label: 'No credit event', data: noDef, backgroundColor: OB.RED },
    { label: 'Credit event in year 3', data: def, backgroundColor: OB.DARK }
  ], { labels, xTitle: 'Payment date', yTitle: 'Cash flow' });
  // Bars side by side
  OB.charts.main.options.scales.x.stacked = false;
  OB.charts.main.options.scales.y.stacked = false;
  OB.charts.main.update();

  const xs = range(0, 10, 0.25);
  obChart('second', 'obChartSecond', 'line', [
    lineDs('CLN value', xs.map(x => ({ x, y: clnPrice(c, x, R, rf) })), OB.RED, { width: 3 }),
    hline('Par', 100, 0, 10),
    lineDs('Current', [{ x: hazard, y: price }], OB.RED, { points: 5, showLine: false })
  ], { xTitle: 'Default intensity λ (% per year)', yTitle: 'Value', xMin: 0, xMax: 10 });
  caption.textContent = 'The note is worth par when the coupon fairly compensates the default risk; higher default intensity lowers its value.';
}

function renderConvertible(c, S, metricsEl, caption) {
  const v = convertibleValue(c, S, c.yield);
  metricsEl.innerHTML =
    metric('Convertible value', fmt(v.value)) +
    metric('Bond floor', fmt(v.floor), '', `PV at ${c.yield}% credit yield`) +
    metric('Parity', fmt(v.parity), '', `${fmt(c.ratio, 3)} shares × ${S}`) +
    metric('Conversion premium', `${fmt((v.value / v.parity - 1) * 100, 1)}%`) +
    metric('Equity delta', `${fmt(v.delta * 100, 0)}%`) +
    metric('Conversion price', fmt(100 / c.ratio, 1));

  const xs = range(0, 250, 2.5).map(x => Math.max(x, 0.5));
  const yTop = Math.max(...xs.map(x => convertibleValue(c, x, c.yield).value));
  obChart('main', 'obChartMain', 'line', [
    lineDs('Convertible value', xs.map(x => ({ x, y: convertibleValue(c, x, c.yield).value })), OB.RED, { width: 3 }),
    lineDs('Parity (conversion value)', xs.map(x => ({ x, y: c.ratio * x })), OB.DARK, { width: 2, dash: [6, 4] }),
    lineDs('Bond floor', xs.map(x => ({ x, y: v.floor })), OB.GREY, { width: 2, dash: [3, 3] }),
    vline('_spot', S, 0, yTop),
    lineDs('Current', [{ x: S, y: v.value }], OB.RED, { points: 5, showLine: false })
  ], { xTitle: 'Share price', yTitle: 'Value (% of par)', xMin: 0, xMax: 250 });
  cashflowChart('second', 'obChartSecond', bondCashflows({ ...c, type: 'fixed' }), c.yield, c.freq || 1);
  caption.textContent = 'Low share price: the convertible behaves like a bond (floor). High share price: it tracks the shares (parity).';
}

function renderCoco(c, yld, metricsEl, caption) {
  const price = fixedPrice(c.coupon, yld, c.maturity, c.freq || 1);
  const risk = priceFlows(bondCashflows({ ...c, type: 'fixed' }), yld, c.freq || 1);
  metricsEl.innerHTML =
    metric('Price to first call', fmt(price, 3)) +
    metric('Coupon', `${c.coupon}%`, '', 'discretionary') +
    metric('Trigger', `CET1 ${c.trigger}%`) +
    metric('Modified duration (to call)', fmt(risk.mod)) +
    metric('Perpetual price (never called)', fmt(perpetualPrice(c.coupon, yld), 2), '', 'extension risk');

  const xs = range(2, 16, 0.05);
  obChart('main', 'obChartMain', 'line', [
    lineDs('Principal (write-down)', xs.map(x => ({ x, y: x >= c.trigger ? 100 : 0 })), OB.RED, { width: 3, fill: true }),
    lineDs('Principal (conversion, shares at 30%)', xs.map(x => ({ x, y: x >= c.trigger ? 100 : 30 })), OB.DARK, { width: 2, dash: [6, 4] }),
    vline(`Trigger ${c.trigger}%`, c.trigger, 0, 110)
  ], { xTitle: 'Bank CET1 ratio (%)', yTitle: 'Claim value', xMin: 2, xMax: 16 });

  const ys = range(Math.max(0.5, yld - 5), yld + 5, 0.1);
  obChart('second', 'obChartSecond', 'line', [
    lineDs('Priced to first call', ys.map(y => ({ x: y, y: fixedPrice(c.coupon, y, c.maturity, c.freq || 1) })), OB.RED, { width: 3 }),
    lineDs('Never called (perpetual)', ys.map(y => ({ x: y, y: perpetualPrice(c.coupon, y) })), OB.DARK, { width: 2, dash: [6, 4] }),
    lineDs('Current', [{ x: yld, y: price }], OB.RED, { points: 5, showLine: false })
  ], { xTitle: 'Yield (%)', yTitle: 'Price', xMin: ys[0], xMax: ys[ys.length - 1] });
  caption.textContent = 'If the bank is expected not to call, the bond is valued as a perpetual and its rate sensitivity jumps.';
}

function renderPerpetual(c, yld, metricsEl, caption) {
  const y = Math.max(yld, 0.05);
  const price = perpetualPrice(c.coupon, y);
  metricsEl.innerHTML =
    metric('Price', fmt(price, 2), '', 'C / y') +
    metric('Macaulay duration', `${fmt((1 + y / 100) / (y / 100), 1)} y`) +
    metric('Modified duration', fmt(100 / y, 1), '', '1 / y') +
    metric('Convexity', fmt(2 / Math.pow(y / 100, 2), 0)) +
    metric('If yield +1%', `${fmt((perpetualPrice(c.coupon, y + 1) / price - 1) * 100)}%`, 'down');

  cashflowChart('main', 'obChartMain', bondCashflows({ ...c, type: 'fixed', maturity: 30 }).map(cf => ({ ...cf, principal: 0 })), y, 1);
  const ys = range(1, 12, 0.1);
  obChart('second', 'obChartSecond', 'line', [
    lineDs('Perpetual', ys.map(v => ({ x: v, y: perpetualPrice(c.coupon, v) })), OB.RED, { width: 3 }),
    lineDs(`${c.coupon}% 10-year bond`, ys.map(v => ({ x: v, y: fixedPrice(c.coupon, v, 10) })), OB.DARK, { width: 2, dash: [6, 4] }),
    lineDs('Current', [{ x: y, y: price }], OB.RED, { points: 5, showLine: false })
  ], { xTitle: 'Yield (%)', yTitle: 'Price', xMin: 1, xMax: 12 });
  caption.textContent = 'Coupons continue forever (first 30 years shown, no principal). Its price is far more sensitive to yields than a 10-year bond.';
}

// ============================================
// INIT
// ============================================

function initOptionsBondsLibrary() {
  if (!document.getElementById('instrumentsGrid')) return;

  document.querySelectorAll('[data-family-count]').forEach(el => {
    el.textContent = INSTRUMENTS.filter(i => i.family === el.dataset.familyCount).length;
  });
  document.getElementById('instrumentSearch').addEventListener('input', renderInstrumentsGrid);
  document.getElementById('instrumentFamilyFilter').addEventListener('change', renderInstrumentsGrid);
  document.getElementById('instrumentSort').addEventListener('change', renderInstrumentsGrid);
  renderInstrumentsGrid();
}

function initInstrumentChartsRedraw() {
  const inst = OB.current;
  const c = inst.chart;
  if (c.kind === 'option') renderOptionCharts(inst);
  else if (c.kind === 'exotic') renderExoticCharts(inst);
  else renderBondCharts(inst);
}

document.addEventListener('DOMContentLoaded', initOptionsBondsLibrary);
