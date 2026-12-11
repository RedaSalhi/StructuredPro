// ============================================
// STRUCTUREDPRO - NETWORK MAP
// Each structured product family is a metro line; its bond and options
// are the stations. Lines that share a component meet at an interchange.
// Stations carry progress marks: filled = opened, ring = not yet,
// flag = where you stopped.
// ============================================

(function () {
  const SVGNS = 'http://www.w3.org/2000/svg';

  // Line colours follow the asset class: warm for equity, blue for rates,
  // green for credit. Every line also carries its name and a pattern.
  const LINES = [
    { family: 'autocall', name: 'Autocall', asset: 'Equity', color: '#c91f28', pattern: 'solid',
      path: [[150, 180], [930, 180]], badge: [40, 166] },
    { family: 'reverse-convertible', name: 'Reverse Convertible', asset: 'Equity', color: '#e8730f', pattern: 'cased',
      path: [[500, 320], [930, 320]], badge: [936, 358], badgeAnchor: 'end' },
    { family: 'participation', name: 'Capital Protected', asset: 'Equity', color: '#b5177d', pattern: 'solid',
      path: [[500, 320], [420, 400], [90, 400]], badge: [70, 444] },
    { family: 'bonus', name: 'Bonus', asset: 'Equity', color: '#7b3b1e', pattern: 'dashed',
      path: [[340, 250], [340, 560]], badge: [300, 584] },
    { family: 'callable', name: 'ZC Digit Callable', asset: 'Rates', color: '#4a9ad8', pattern: 'cased',
      path: [[420, 104], [420, 240], [500, 320], [500, 460]], badge: [436, 104] },
    { family: 'tarn', name: 'TARN', asset: 'Rates', color: '#1c5fae', pattern: 'solid',
      path: [[500, 460], [930, 460]], badge: [936, 500], badgeAnchor: 'end' },
    { family: 'credit-linked', name: 'Credit-Linked Note', asset: 'Credit', color: '#00784a', pattern: 'solid',
      path: [[500, 320], [580, 400], [760, 400], [820, 460], [820, 560]], badge: [700, 584] }
  ];

  // Station positions on the home map and where their label sits.
  const STATIONS = {
    'fixed-rate-bond':   { x: 220, y: 180, lx: 0, ly: -18, a: 'middle' },
    'digital-call':      { x: 420, y: 180, lx: -16, ly: -16, a: 'end' },
    'down-and-in-put':   { x: 600, y: 180, lx: 0, ly: -18, a: 'middle' },
    'up-and-out-call':   { x: 760, y: 180, lx: 0, ly: -18, a: 'middle' },
    'worst-of-put':      { x: 900, y: 180, lx: 0, ly: -18, a: 'middle' },
    'zero-coupon-bond':  { x: 500, y: 320, lx: 16, ly: -16, a: 'start' },
    'short-put':         { x: 720, y: 320, lx: 0, ly: -16, a: 'middle' },
    'put':               { x: 880, y: 320, lx: 0, ly: -16, a: 'middle' },
    'call':              { x: 340, y: 400, lx: 18, ly: 30, a: 'start' },
    'bull-call-spread':  { x: 220, y: 400, lx: 0, ly: -18, a: 'middle' },
    'best-of-call':      { x: 100, y: 400, lx: 0, ly: -18, a: 'middle' },
    'down-and-out-put':  { x: 340, y: 280, lx: -14, ly: 5, a: 'end' },
    'protective-put':    { x: 340, y: 520, lx: -14, ly: 5, a: 'end' },
    'callable-bond':     { x: 500, y: 460, lx: -20, ly: 6, a: 'end' },
    'range-accrual':     { x: 660, y: 460, lx: 0, ly: 28, a: 'middle' },
    'frn':               { x: 820, y: 460, lx: 16, ly: -16, a: 'start' },
    'corporate-bond':    { x: 820, y: 540, lx: 16, ly: 5, a: 'start' }
  };

  const ASSET_COLORS = { Equity: '#c91f28', Rates: '#1c5fae', Credit: '#00784a' };

  function blocksFor(family) {
    return (typeof PAYOFF_BUILDING_BLOCKS !== 'undefined' && PAYOFF_BUILDING_BLOCKS[family]) || null;
  }
  function instrument(id) {
    return (typeof INSTRUMENTS !== 'undefined') ? INSTRUMENTS.find(i => i.id === id) : null;
  }
  function productsOf(family) {
    return (typeof PRODUCTS !== 'undefined') ? PRODUCTS.filter(p => p.payoff_family === family) : [];
  }
  function progress() {
    return (window.SP && SP.progress) ? SP.progress() : { instruments: [], products: [], last: null };
  }
  // All lines (every payoff family) that use a given component
  function linesThrough(id) {
    if (typeof PAYOFF_BUILDING_BLOCKS === 'undefined') return [];
    return Object.keys(PAYOFF_BUILDING_BLOCKS).filter(f => PAYOFF_BUILDING_BLOCKS[f].ids.includes(id));
  }
  function lineMeta(family) {
    const known = LINES.find(l => l.family === family);
    if (known) return known;
    const p = productsOf(family)[0];
    const asset = p ? ({ EQD: 'Equity', Rate: 'Rates', Credit: 'Credit' })[p.asset_class] || 'Equity' : 'Equity';
    const names = { orion: 'Orion', accrual: 'Daily Accrual', 'rates-exotic': 'Rates Autocall' };
    return { family, name: names[family] || family, asset, color: ASSET_COLORS[asset], pattern: 'solid' };
  }

  function el(tag, attrs, parent) {
    const n = document.createElementNS(SVGNS, tag);
    Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v));
    if (parent) parent.appendChild(n);
    return n;
  }
  function pathD(points) {
    return points.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  }

  function drawStroke(g, d, line, width) {
    const base = { d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    if (line.pattern === 'cased') {
      el('path', Object.assign({}, base, { stroke: line.color, 'stroke-width': width }), g);
      el('path', Object.assign({}, base, { stroke: '#fbfbf8', 'stroke-width': width * 0.36 }), g);
    } else if (line.pattern === 'dashed') {
      el('path', Object.assign({}, base, { stroke: line.color, 'stroke-width': width, 'stroke-linecap': 'butt', 'stroke-dasharray': `${width * 1.6} ${width * 0.7}` }), g);
    } else {
      el('path', Object.assign({}, base, { stroke: line.color, 'stroke-width': width }), g);
    }
  }

  function goToFamily(family) {
    const list = productsOf(family);
    if (list.length === 1) { location.hash = 'product-' + list[0].id; return; }
    if (typeof navigateTo === 'function') navigateTo('products');
    const sel = document.getElementById('payoffFilter');
    if (sel) { sel.value = family; sel.dispatchEvent(new Event('change', { bubbles: true })); }
  }

  // ------------------------------------------
  // Home network map
  // ------------------------------------------
  function renderNetwork(container, opts) {
    opts = opts || {};
    if (!container || typeof INSTRUMENTS === 'undefined') return;
    container.innerHTML = '';
    const prog = progress();
    const svg = el('svg', { viewBox: '0 0 1000 620', class: 'net-svg', role: 'img',
      'aria-label': 'Network map: each structured product is a line through the bonds and options it is built from' }, container);

    const linesG = el('g', { class: 'net-lines' }, svg);
    LINES.forEach(line => {
      const g = el('g', { class: 'net-line', 'data-family': line.family }, linesG);
      drawStroke(g, pathD(line.path), line, 12);
      const hit = el('path', { d: pathD(line.path), fill: 'none', stroke: 'transparent', 'stroke-width': 26, class: 'net-hit' }, g);
      hit.addEventListener('mouseenter', () => focusLine(svg, line.family));
      hit.addEventListener('mouseleave', () => focusLine(svg, null));
      hit.addEventListener('click', () => goToFamily(line.family));
    });
    if (opts.highlight) focusLine(svg, opts.highlight, true);

    // Line name badges
    const badgeG = el('g', { class: 'net-badges' }, svg);
    LINES.forEach(line => {
      const [bx, by] = line.badge;
      const w = line.name.length * 10.2 + 28;
      const x = line.badgeAnchor === 'end' ? bx - w : bx;
      const g = el('g', { class: 'net-badge', 'data-family': line.family, tabindex: 0, role: 'link',
        'aria-label': `${line.name} line, ${line.asset}` }, badgeG);
      el('rect', { x, y: by - 17, width: w, height: 32, rx: 4, fill: line.color }, g);
      if (line.pattern === 'cased') el('rect', { x: x + 3, y: by - 14, width: w - 6, height: 26, rx: 2.5, fill: 'none', stroke: ['#e8730f', '#4a9ad8'].includes(line.color.toLowerCase()) ? '#15181f' : '#fff', 'stroke-width': 2 }, g);
      if (line.pattern === 'dashed') el('rect', { x: x + 3, y: by - 14, width: w - 6, height: 26, rx: 2.5, fill: 'none', stroke: ['#e8730f', '#4a9ad8'].includes(line.color.toLowerCase()) ? '#15181f' : '#fff', 'stroke-width': 2, 'stroke-dasharray': '7 4' }, g);
      const light = ['#e8730f', '#4a9ad8'].includes(line.color.toLowerCase());
      const t = el('text', { x: x + 14, y: by + 5, class: 'net-badge-text' + (light ? ' on-light' : '') }, g);
      t.textContent = line.name.toUpperCase();
      g.addEventListener('mouseenter', () => focusLine(svg, line.family));
      g.addEventListener('mouseleave', () => focusLine(svg, opts.highlight || null));
      g.addEventListener('click', () => goToFamily(line.family));
      g.addEventListener('keydown', e => { if (e.key === 'Enter') goToFamily(line.family); });
    });

    // Stations
    const stG = el('g', { class: 'net-stations' }, svg);
    Object.entries(STATIONS).forEach(([id, s]) => {
      const inst = instrument(id);
      if (!inst) return;
      const through = LINES.filter(l => (blocksFor(l.family) || { ids: [] }).ids.includes(id)).map(l => l.family);
      const interchange = through.length > 1;
      const seen = prog.instruments.includes(id);
      const g = el('g', { class: 'net-station' + (interchange ? ' is-interchange' : '') + (seen ? ' is-seen' : ''),
        'data-lines': through.join(' '), tabindex: 0, role: 'link',
        'aria-label': `${inst.name}${interchange ? ', interchange' : ''}${seen ? ', opened' : ''}` }, stG);
      el('circle', { cx: s.x, cy: s.y, r: interchange ? 13 : 9, class: 'net-dot' }, g);
      if (seen) el('circle', { cx: s.x, cy: s.y, r: interchange ? 5.5 : 4, class: 'net-fill' }, g);
      if (prog.last === id) {
        const f = el('g', { class: 'net-flag', transform: `translate(${s.x + (interchange ? 9 : 6)} ${s.y - (interchange ? 34 : 30)})` }, g);
        el('line', { x1: 0, y1: 0, x2: 0, y2: 22 }, f);
        el('path', { d: 'M0 0 H16 L11 6 L16 12 H0 Z' }, f);
      }
      const t = el('text', { x: s.x + s.lx, y: s.y + s.ly, 'text-anchor': s.a, class: 'net-label' }, g);
      t.textContent = inst.name.replace(/\s*\(.*\)\s*/, '');
      const go = () => { location.hash = 'instrument-' + id; };
      g.addEventListener('click', go);
      g.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
      g.addEventListener('mouseenter', () => { svg.classList.add('has-station-focus'); through.forEach(f => svg.querySelectorAll(`.net-line[data-family="${f}"]`).forEach(n => n.classList.add('lit'))); });
      g.addEventListener('mouseleave', () => { svg.classList.remove('has-station-focus'); svg.querySelectorAll('.net-line.lit').forEach(n => n.classList.remove('lit')); });
    });
  }

  function focusLine(svg, family, sticky) {
    svg.classList.toggle('has-focus', !!family);
    svg.querySelectorAll('.net-line, .net-badge').forEach(n => n.classList.toggle('on', n.dataset.family === family));
    svg.querySelectorAll('.net-station').forEach(n => n.classList.toggle('on', !!family && n.dataset.lines.split(' ').includes(family)));
    if (sticky) svg.classList.add('is-sticky');
  }

  // Legend: every drawn line, its pattern and its product count, grouped by asset class
  function swatch(line) {
    const dash = line.pattern === 'dashed' ? ' stroke-dasharray="9 4"' : '';
    const casing = line.pattern === 'cased' ? '<path d="M4 7 H40" stroke="#fbfbf8" stroke-width="3" stroke-linecap="round"/>' : '';
    return `<svg class="legend-swatch" viewBox="0 0 44 14" aria-hidden="true"><path d="M4 7 H40" stroke="${line.color}" stroke-width="9" stroke-linecap="${dash ? 'butt' : 'round'}"${dash}/>${casing}</svg>`;
  }
  function renderLegend(container) {
    if (!container || typeof PRODUCTS === 'undefined') return;
    const groups = { Equity: [], Rates: [], Credit: [] };
    LINES.forEach(l => groups[l.asset].push(l));
    container.innerHTML = Object.entries(groups).map(([asset, lines]) => `
      <li class="legend-group"><span class="legend-asset">${asset}</span>
        <ul>${lines.map(l => { const n = productsOf(l.family).length; return `<li><button type="button" class="legend-line" data-family="${l.family}">${swatch(l)}<span>${l.name}</span><span class="legend-n">${n}</span></button></li>`; }).join('')}</ul>
      </li>`).join('');
    container.querySelectorAll('.legend-line').forEach(b => {
      const svg = document.querySelector('#networkMap .net-svg');
      b.addEventListener('click', () => goToFamily(b.dataset.family));
      b.addEventListener('mouseenter', () => svg && focusLine(svg, b.dataset.family));
      b.addEventListener('mouseleave', () => svg && focusLine(svg, null));
      b.addEventListener('focus', () => svg && focusLine(svg, b.dataset.family));
      b.addEventListener('blur', () => svg && focusLine(svg, null));
    });
  }

  // ------------------------------------------
  // Product page: the product's own line, station by station
  // ------------------------------------------
  function lineStrip(product) {
    const blocks = blocksFor(product.payoff_family);
    if (!blocks || typeof INSTRUMENTS === 'undefined') return '';
    const line = lineMeta(product.payoff_family);
    const prog = progress();
    const stops = blocks.ids.map(id => instrument(id)).filter(Boolean);
    const stations = stops.map(i => {
      const others = linesThrough(i.id).filter(f => f !== product.payoff_family).map(lineMeta);
      const seen = prog.instruments.includes(i.id);
      return `
        <li class="strip-stop${others.length ? ' is-interchange' : ''}${seen ? ' is-seen' : ''}${prog.last === i.id ? ' is-last' : ''}">
          <a href="#instrument-${i.id}" class="strip-link">
            <span class="strip-dot" aria-hidden="true"></span>
            <span class="strip-name">${i.name}</span>
            <span class="strip-role">${i.short_pitch || ''}</span>
          </a>
          ${others.length ? `<span class="strip-change">Change for ${others.map(o => `<button type="button" class="line-pill" style="--c:${o.color}" data-family="${o.family}">${o.name}</button>`).join(' ')}</span>` : ''}
          <span class="sr-only">${seen ? 'Opened' : 'Not opened yet'}</span>
        </li>`;
    }).join('');
    return `
      <div class="product-section line-section">
        <h2>The line: what this product is made of</h2>
        <p class="text-muted">Ride it station by station. Each stop opens the fiche of that bond or option, with its payoff, pricing and formulas. Filled stations are the ones you have opened.</p>
        <div class="strip" style="--c:${line.color}" data-pattern="${line.pattern}">
          <span class="line-pill strip-name-pill" style="--c:${line.color}">${line.name}<span class="pill-asset">${line.asset}</span></span>
          <ol class="strip-stops">${stations}</ol>
        </div>
        <div class="formula-card mt-3"><div class="formula-label">The line as a formula</div><div class="formula-tex" data-tex="${blocks.formula.replace(/"/g, '&quot;')}"></div></div>
      </div>`;
  }

  function wireStrip(root) {
    (root || document).querySelectorAll('.strip-change .line-pill').forEach(b =>
      b.addEventListener('click', () => goToFamily(b.dataset.family)));
  }

  function lineColorForProduct(product) {
    return lineMeta(product.payoff_family).color;
  }

  function refreshHome() {
    const map = document.getElementById('networkMap');
    renderNetwork(map);
    renderLegend(document.getElementById('networkLegend'));
    if (map && map.scrollWidth > map.clientWidth + 4) {
      const svg = map.querySelector('.net-svg');
      map.scrollLeft = Math.max(0, svg.getBoundingClientRect().width * 0.5 - map.clientWidth * 0.42);
    }
  }

  if (window.Chart && Chart.defaults) {
    Chart.defaults.font.family = "'Overpass', -apple-system, sans-serif";
    Chart.defaults.color = '#5b606b';
    Chart.defaults.borderColor = '#e6e6df';
  }
  document.addEventListener('DOMContentLoaded', refreshHome);
  document.addEventListener('pagechange', e => { if (e.detail && e.detail.page === 'home') refreshHome(); });

  window.Metro = { renderNetwork, lineStrip, wireStrip, lineMeta, lineColorForProduct, goToFamily, LINES, ASSET_COLORS };
})();
