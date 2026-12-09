// ============================================
// ABOUT PAGE
// Project charts drawn from the project outputs in data/about-data.js
// ============================================

(function () {
  const C = { indigo: '#4f46e5', pink: '#ec4899', teal: '#0d9488', amber: '#f59e0b', slate: '#94a3b8', ink: '#334155' };
  const charts = {};
  let tvView = 'g';
  let drawn = false;

  const grid = { color: 'rgba(148,163,184,0.15)' };
  const time = d => new Date(d + 'T00:00:00').getTime();
  const yearTick = v => new Date(v).getFullYear();
  const pts = (xs, ys) => xs.map((x, i) => ({ x, y: ys[i] }));

  function base(extra) {
    return Object.assign({
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 900, easing: 'easeOutQuart' },
      interaction: { intersect: false, mode: 'index' },
      plugins: { legend: { position: 'top', labels: { usePointStyle: true, boxWidth: 8 } } }
    }, extra);
  }

  function line(label, data, color, width, extra) {
    return Object.assign({ label, data, borderColor: color, backgroundColor: color, borderWidth: width, pointRadius: 0, tension: 0.15 }, extra);
  }

  function make(id, config) {
    if (charts[id]) charts[id].destroy();
    const el = document.getElementById(id);
    if (!el) return;
    charts[id] = new Chart(el, config);
  }

  function drawTv() {
    const D = window.DATA;
    if (!D || !D.tv) return;
    const timeX = { type: 'linear', grid, ticks: { callback: yearTick, maxTicksLimit: 7 } };
    if (tvView === 'g') {
      const x = D.tv.d.map(time);
      make('aboutTv', {
        type: 'line',
        data: { datasets: [
          line('Nasdaq-100', pts(x, D.tv.n), C.slate, 1.6),
          line('Index 5.5% vol', pts(x, D.tv.i), C.indigo, 3, { fill: 'origin', backgroundColor: 'rgba(79,70,229,0.08)' })
        ] },
        options: base({
          scales: { x: timeX, y: { type: 'logarithmic', grid, ticks: { callback: v => [100, 200, 400].includes(v) ? '$' + v : '' } } },
          plugins: { legend: { position: 'top' }, tooltip: { callbacks: { title: i => new Date(i[0].parsed.x).toLocaleDateString('en-GB'), label: c => `${c.dataset.label}: $${c.parsed.y.toFixed(0)}` } } }
        })
      });
    } else {
      const x = D.tvx.d.map(time);
      make('aboutTv', {
        type: 'line',
        data: { datasets: [
          line('Equity exposure', pts(x, D.tvx.e), C.indigo, 1.8, { fill: 'origin', backgroundColor: 'rgba(79,70,229,0.12)' }),
          line('Estimated vol', pts(x, D.tvx.v), C.amber, 2)
        ] },
        options: base({
          scales: { x: timeX, y: { min: 0, max: 100, grid, ticks: { callback: v => v + '%' } } },
          plugins: { legend: { position: 'top' }, tooltip: { callbacks: { title: i => new Date(i[0].parsed.x).toLocaleDateString('en-GB'), label: c => `${c.dataset.label}: ${c.parsed.y.toFixed(1)}%` } } }
        })
      });
    }
  }

  function drawUp() {
    const D = window.DATA;
    if (!D || !D.up) return;
    const x = D.up.d.map(time);
    make('aboutUp', {
      type: 'line',
      data: { datasets: [
        line('S&P 500 TR', pts(x, D.up.b), C.slate, 1.6),
        line('Uptrend GTR', pts(x, D.up.i), C.pink, 2.8, { fill: 'origin', backgroundColor: 'rgba(236,72,153,0.07)' })
      ] },
      options: base({
        scales: {
          x: { type: 'linear', grid, ticks: { callback: yearTick, maxTicksLimit: 9 } },
          y: { type: 'logarithmic', min: 700, grid, ticks: { callback: v => [1000, 2000, 5000, 10000].includes(v) ? v / 1000 + 'k' : '' } }
        },
        plugins: { legend: { position: 'top' }, tooltip: { callbacks: { title: i => new Date(i[0].parsed.x).toLocaleDateString('en-GB'), label: c => `${c.dataset.label}: ${Math.round(c.parsed.y).toLocaleString('en')}` } } }
      })
    });
  }

  function drawWo() {
    const D = window.DATA;
    if (!D || !D.wo) return;
    const by = k => D.wo.filter(r => r[0] === k).map(r => ({ x: r[1], y: r[2] * 100 }));
    make('aboutWo', {
      type: 'line',
      data: { datasets: [
        line('Strike 110%', by(1.1), C.indigo, 2.6, { pointRadius: 5, tension: 0.3 }),
        line('Strike 100%', by(1.0), C.pink, 2.6, { pointRadius: 5, tension: 0.3 }),
        line('Strike 90%', by(0.9), C.teal, 2.6, { pointRadius: 5, tension: 0.3 })
      ] },
      options: base({
        scales: {
          x: { type: 'linear', min: 0, max: 0.9, grid, title: { display: true, text: 'Correlation ρ' } },
          y: { min: 10, max: 40, grid, ticks: { callback: v => v + '%' } }
        },
        plugins: { legend: { position: 'top' }, tooltip: { callbacks: { title: i => `Correlation ${i[0].parsed.x}`, label: c => `${c.dataset.label}: ${c.parsed.y.toFixed(1)}%` } } }
      })
    });
  }

  // Euro Stoxx 50 hedges, same model as in the project: 1-year Black–Scholes with a VSTOXX-driven skew
  function nc(x) {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp(-x * x / 2);
    const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    return x > 0 ? 1 - p : p;
  }
  function put(K, v) {
    const T = 1, r = 0.0225, q = 0.03, s = v * Math.sqrt(T);
    const d1 = (Math.log(1 / K) + (r - q + v * v / 2) * T) / s, d2 = d1 - s;
    return K * Math.exp(-r * T) * nc(-d2) - Math.exp(-q * T) * nc(-d1);
  }

  function drawPf() {
    const slider = document.getElementById('aboutVx');
    if (!slider) return;
    const v0 = slider.value / 100;
    const iv = K => v0 + 0.35 * (1 - K);
    const p90 = put(0.9, iv(0.9)), p80 = put(0.8, iv(0.8)), ps = p90 - p80;
    document.getElementById('aboutVxVal').textContent = slider.value;
    const xs = [];
    for (let m = -40; m <= 30; m++) xs.push(m);
    const s1 = xs.map(m => m + Math.max(0, 0.9 - (1 + m / 100)) * 100 - p90 * 100);
    const s2 = xs.map(m => m + (Math.max(0, 0.9 - (1 + m / 100)) - Math.max(0, 0.8 - (1 + m / 100))) * 100 - ps * 100);
    document.getElementById('aboutPfCaption').textContent =
      `The 90% put costs ${(p90 * 100).toFixed(1)}% of the index and caps the loss near ${(10 + p90 * 100).toFixed(0)}%. The put spread costs ${(ps * 100).toFixed(1)}% but only protects between −10% and −20%.`;
    const data = [
      line('Index only', pts(xs, xs), C.slate, 1.6, { borderDash: [5, 4] }),
      line('90/80 put spread', pts(xs, s2), C.pink, 2.2),
      line('90% put', pts(xs, s1), C.indigo, 3)
    ];
    if (charts.aboutPf) {
      charts.aboutPf.data.datasets.forEach((d, i) => { d.data = data[i].data; });
      charts.aboutPf.update('none');
      return;
    }
    make('aboutPf', {
      type: 'line',
      data: { datasets: data },
      options: base({
        scales: {
          x: { type: 'linear', min: -40, max: 30, grid, title: { display: true, text: 'Index move over one year' }, ticks: { callback: v => (v > 0 ? '+' : '') + v + '%' } },
          y: { min: -42, max: 32, grid, ticks: { callback: v => (v > 0 ? '+' : '') + v + '%' } }
        },
        plugins: { legend: { position: 'top' }, tooltip: { callbacks: { title: i => `Index ${i[0].parsed.x > 0 ? '+' : ''}${i[0].parsed.x}%`, label: c => `${c.dataset.label}: ${c.parsed.y > 0 ? '+' : ''}${c.parsed.y.toFixed(1)}%` } } }
      })
    });
  }

  function drawMh() {
    const D = window.DATA;
    if (!D || !D.mh) return;
    const h = [...Array(24).keys()];
    make('aboutMh', {
      type: 'line',
      data: { datasets: [
        line('Historical median', pts(h, D.mh.map(r => r[0])), C.slate, 1.8),
        line('OLS', pts(h, D.mh.map(r => r[1])), C.amber, 1.6),
        line('XGBoost', pts(h, D.mh.map(r => r[2])), C.teal, 3, { fill: 'origin', backgroundColor: 'rgba(13,148,136,0.08)' })
      ] },
      options: base({
        scales: {
          x: { type: 'linear', min: 0, max: 23, grid, ticks: { stepSize: 3, callback: v => v + 'h' } },
          y: { min: 2, max: 8, grid, title: { display: true, text: 'Minutes' } }
        },
        plugins: { legend: { position: 'top' }, tooltip: { callbacks: { title: i => `${i[0].parsed.x}:00`, label: c => `${c.dataset.label}: ${c.parsed.y.toFixed(2)} min` } } }
      })
    });
  }

  function drawAll() {
    if (typeof Chart === 'undefined') return;
    drawn = true;
    drawTv(); drawUp(); drawWo(); drawPf(); drawMh();
  }

  function init() {
    const toggle = document.getElementById('tvToggle');
    if (toggle) toggle.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      toggle.querySelectorAll('button').forEach(x => x.classList.toggle('active', x === b));
      tvView = b.dataset.v;
      drawTv();
    }));

    const vx = document.getElementById('aboutVx');
    if (vx) vx.addEventListener('input', drawPf);

    const filters = document.getElementById('projectFilters');
    if (filters) filters.querySelectorAll('.topic-chip').forEach(btn => btn.addEventListener('click', () => {
      filters.querySelectorAll('.topic-chip').forEach(b => b.classList.toggle('active', b === btn));
      const f = btn.dataset.filter;
      document.querySelectorAll('#page-about [data-cat]').forEach(card => {
        card.classList.toggle('hidden', f !== 'all' && !card.dataset.cat.split(' ').includes(f));
      });
    }));

    const copy = document.getElementById('copyEmailBtn');
    if (copy) copy.addEventListener('click', () => {
      const email = 'salhi.reda47@gmail.com';
      const done = () => window.SP && SP.toast('copy', 'Email copied', email);
      if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, done);
      else done();
    });

    document.addEventListener('pagechange', e => {
      if (e.detail && e.detail.page === 'about' && !drawn) requestAnimationFrame(drawAll);
    });
    if ((location.hash.replace('#', '') || 'home') === 'about') requestAnimationFrame(drawAll);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
