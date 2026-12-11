// ============================================
// STRUCTURED PRODUCTS - MAIN APPLICATION
// ============================================

// Application State
const state = {
  currentPage: 'home',
  currentProduct: null,
  quiz: {
    active: false,
    questions: [],
    currentIndex: 0,
    answers: [],
    mode: null
  }
};

// Glossary Data
const GLOSSARY = [
  { term: "Autocall", definition: "A feature that automatically redeems the product early if certain conditions are met on observation dates." },
  { term: "Barrier", definition: "A price level that triggers specific payoff conditions when crossed by the underlying." },
  { term: "Capital Protection", definition: "A feature ensuring return of a minimum percentage of initial investment at maturity." },
  { term: "Coupon", definition: "A periodic payment made to investors, which can be fixed, conditional, or variable." },
  { term: "Credit Event", definition: "An occurrence such as default, failure to pay, or restructuring that triggers settlement in credit-linked products." },
  { term: "Digital Payoff", definition: "An all-or-nothing payoff based on whether a condition is met." },
  { term: "European Barrier", definition: "A barrier that is only observed at maturity, not during the product's life." },
  { term: "Issuer Risk", definition: "The risk that the issuer cannot fulfill payment obligations regardless of underlying performance." },
  { term: "Knock-In", definition: "A barrier that activates a feature when crossed." },
  { term: "Knock-Out", definition: "A barrier that deactivates a feature when crossed." },
  { term: "Maturity", definition: "The date when the product ends and final payoff is determined." },
  { term: "Memory Feature", definition: "A feature where missed coupons accumulate and are paid when conditions are later met." },
  { term: "Participation Rate", definition: "The percentage of underlying gains that the investor receives." },
  { term: "Path Dependency", definition: "When the final payoff depends on the underlying's journey, not just the ending level." },
  { term: "Recovery Rate", definition: "The percentage of face value returned after a credit event, typically around 40%." },
  { term: "Strike", definition: "The reference level against which performance is measured." },
  { term: "TARN", definition: "Target Redemption Note - redeems when accumulated coupons reach a predetermined target." },
  { term: "Underlying", definition: "The asset, index, or reference that determines the product's returns." },
  { term: "Worst-of", definition: "Payoff determined by the worst performing asset in a basket.", link: "worst-of-put" },
  // Options
  { term: "Call Option", definition: "The right, but not the obligation, to buy the underlying at the strike.", link: "call" },
  { term: "Put Option", definition: "The right, but not the obligation, to sell the underlying at the strike.", link: "put" },
  { term: "Premium", definition: "The price paid by the buyer of an option to the seller." },
  { term: "Moneyness", definition: "Position of the spot versus the strike: in-the-money, at-the-money or out-of-the-money." },
  { term: "Intrinsic Value", definition: "What an option would pay if exercised now, e.g. max(S − K, 0) for a call." },
  { term: "Time Value", definition: "Part of the premium above intrinsic value, reflecting the chance of further gains. It decays to zero at expiry." },
  { term: "Implied Volatility", definition: "The volatility that makes a pricing model match the market price of an option." },
  { term: "Volatility Skew", definition: "Implied volatility varying by strike; on equities, low-strike puts trade at higher volatility.", link: "risk-reversal" },
  { term: "Delta", definition: "Change in an option's value for a one-point move in the underlying; also the hedge ratio." },
  { term: "Gamma", definition: "Change in delta for a move in the underlying. Highest at-the-money near expiry." },
  { term: "Vega", definition: "Change in an option's value for a one-point change in implied volatility." },
  { term: "Theta", definition: "Daily loss of option value due to the passage of time (time decay)." },
  { term: "Put-Call Parity", definition: "C − P = S·e^(−qT) − K·e^(−rT) for European options with the same strike and expiry.", link: "put" },
  { term: "Straddle", definition: "Long call and long put at the same strike: a bet on a large move in either direction.", link: "straddle" },
  { term: "Digital Option", definition: "Pays a fixed amount if a condition is met, nothing otherwise. The building block of conditional coupons.", link: "digital-call" },
  { term: "Asian Option", definition: "Option whose payoff depends on the average price over a period.", link: "asian" },
  { term: "Quanto", definition: "Feature paying a foreign underlying's performance in another currency at a fixed exchange rate.", link: "quanto" },
  { term: "Correlation", definition: "Degree to which assets move together. Worst-of investors suffer when correlation falls." },
  // Bonds
  { term: "Par (Face Value)", definition: "Amount repaid at maturity, typically 100%. Bond prices are quoted as a percentage of par." },
  { term: "Yield to Maturity", definition: "Discount rate that equates the present value of a bond's cash flows to its price.", link: "fixed-rate-bond" },
  { term: "Zero-Coupon Bond", definition: "Bond paying no coupon, issued at a discount and redeemed at par.", link: "zero-coupon-bond" },
  { term: "Duration", definition: "Weighted average time of a bond's cash flows; modified duration gives the % price change for a 1% move in yields.", link: "fixed-rate-bond" },
  { term: "Convexity", definition: "Curvature of the price-yield relationship; improves the duration estimate for large moves." },
  { term: "DV01", definition: "Change in a bond's price for a one basis point (0.01%) change in yield." },
  { term: "Credit Spread", definition: "Extra yield over the risk-free rate demanded for an issuer's credit risk.", link: "corporate-bond" },
  { term: "Floating-Rate Note", definition: "Bond whose coupon resets to a reference rate plus a margin.", link: "frn" },
  { term: "Callable Bond", definition: "Bond the issuer can redeem early; the investor is short a call option.", link: "callable-bond" },
  { term: "Convertible Bond", definition: "Bond convertible into the issuer's shares: bond floor plus a call on the stock.", link: "convertible-bond" },
  { term: "Investment Grade", definition: "Credit rating of BBB− / Baa3 or above. Below is high yield." },
  { term: "Seniority", definition: "Rank of a debt claim in the repayment order if the issuer defaults." },
  { term: "Accrued Interest", definition: "Coupon earned since the last payment date, paid by the buyer to the seller on top of the clean price." }
];

// ============================================
// INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initMobileMenu();
  initLearnNavigation();
  renderFeaturedProducts();
  renderProductsGrid();
  renderGlossary();
  renderSiteCounts();
  if (typeof renderMath === 'function') {
    ['page-learn', 'page-resources'].forEach(id => renderMath(document.getElementById(id)));
  }

  // Handle initial hash
  const hash = window.location.hash.replace('#', '') || 'home';
  navigateTo(hash);
});

// Counts shown on the home page come from the data files
function renderSiteCounts() {
  const counts = {
    products: PRODUCTS.length,
    instruments: typeof INSTRUMENTS !== 'undefined' ? INSTRUMENTS.length : 0,
    quiz: QUIZ_QUESTIONS.length,
    interview: typeof INTERVIEW_QUESTIONS !== 'undefined' ? INTERVIEW_QUESTIONS.length : 0,
    modules: typeof COURSE !== 'undefined' ? COURSE.length : 0,
    lessons: typeof COURSE !== 'undefined' ? COURSE.reduce((n, m) => n + m.lessons.length, 0) : 0,
    labs: window.CourseLabs ? CourseLabs.names().length : 0,
    figures: window.CourseFigs ? CourseFigs.names().length : 0
  };
  document.querySelectorAll('[data-stat]').forEach(el => { el.textContent = counts[el.dataset.stat]; });
  document.querySelectorAll('[data-asset-count]').forEach(el => {
    el.textContent = PRODUCTS.filter(p => p.asset_class === el.dataset.assetCount).length;
  });
  if (typeof INSTRUMENTS !== 'undefined') {
    document.querySelectorAll('[data-family-total]').forEach(el => {
      const fams = el.dataset.familyTotal.split(',');
      el.textContent = INSTRUMENTS.filter(i => fams.includes(i.family)).length;
    });
  }
}

function openInstrumentFamily(family) {
  navigateTo('options-bonds');
  const select = document.getElementById('instrumentFamilyFilter');
  if (select) {
    select.value = family;
    renderInstrumentsGrid();
  }
}

// ============================================
// NAVIGATION
// ============================================

function initNavigation() {
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.dataset.page;
      navigateTo(page);
      closeMobileMenu();
    });
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#', '') || 'home';
    if (hash !== state.currentPage) {
      navigateTo(hash);
    }
  });
}

function navigateTo(page) {
  // Desk Course: map and module views are rendered by course.js
  if ((page === 'course' || page.startsWith('course-')) && typeof window.showCourse === 'function') {
    window.showCourse(page);
    return;
  }

  // Handle product detail
  if (page.startsWith('product-')) {
    const productId = page.replace('product-', '');
    showProductDetail(productId);
    return;
  }

  // Handle option / bond detail
  if (page.startsWith('instrument-')) {
    showInstrumentDetail(page.replace('instrument-', ''));
    return;
  }

  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Show target page
  const targetPage = document.getElementById(`page-${page}`);
  if (targetPage) {
    targetPage.classList.add('active');
    state.currentPage = page;
    window.location.hash = page;

    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === page);
    });

    // Scroll to top
    window.scrollTo(0, 0);
    document.dispatchEvent(new CustomEvent('pagechange', { detail: { page } }));
  }
}

// ============================================
// MOBILE MENU
// ============================================

// Sidebar navigation (hamburger menu)
function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const overlay = document.getElementById('sidebarOverlay');
  const search = document.getElementById('sidebarSearch');

  toggle.addEventListener('click', () => {
    document.body.classList.contains('sidebar-open') ? closeSidebar() : openSidebar();
  });
  overlay.addEventListener('click', closeSidebar);
  document.getElementById('sidebarClose').addEventListener('click', closeSidebar);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('sidebar-open')) closeSidebar();
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (e.key === '/' && !typing) { e.preventDefault(); openSidebar(); }
  });

  // Shortcuts that open a page and start something on it
  document.querySelectorAll('.side-link[data-action]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      closeSidebar();
      if (link.dataset.action === 'game') {
        navigateTo('quiz');
        if (typeof startPayoffGame === 'function') startPayoffGame();
      } else if (link.dataset.action === 'mock') {
        navigateTo('interview');
        if (typeof startMockInterview === 'function') startMockInterview();
      } else if (link.dataset.action === 'flashcards') {
        navigateTo('resources');
        setTimeout(() => document.getElementById('flashcard')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
      }
    });
  });

  // Counts next to the links
  const counts = {
    products: PRODUCTS.length,
    instruments: typeof INSTRUMENTS !== 'undefined' ? INSTRUMENTS.length : 0,
    quiz: QUIZ_QUESTIONS.length,
    interview: typeof INTERVIEW_QUESTIONS !== 'undefined' ? INTERVIEW_QUESTIONS.length : 0,
    course: typeof COURSE !== 'undefined' ? COURSE.length : ''
  };
  document.querySelectorAll('[data-side-count]').forEach(el => { el.textContent = counts[el.dataset.sideCount]; });

  search.addEventListener('input', () => renderSidebarSearch(search.value));
  search.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const first = document.querySelector('#sidebarResults a, #sidebarNav .side-link:not(.hidden)');
      if (first) first.click();
    }
  });

  initSidebarGroups();
  document.addEventListener('pagechange', (e) => {
    updateNavCurrent(e.detail || {});
    openActiveSidebarGroup();
  });
}

// Collapsible groups: only the groups you open stay open (remembered),
// plus the group of the page you are on.
const SIDEBAR_GROUPS_KEY = 'sp-sidebar-groups';

function getOpenGroups() {
  try { return JSON.parse(localStorage.getItem(SIDEBAR_GROUPS_KEY)) || []; } catch (e) { return []; }
}

function setGroupOpen(group, open, remember = true) {
  group.classList.toggle('open', open);
  group.querySelector('.side-group-title').setAttribute('aria-expanded', String(open));
  if (!remember) return;
  const name = group.dataset.group;
  const saved = getOpenGroups().filter(g => g !== name);
  if (open) saved.push(name);
  try { localStorage.setItem(SIDEBAR_GROUPS_KEY, JSON.stringify(saved)); } catch (e) { /* private mode */ }
}

function initSidebarGroups() {
  const saved = getOpenGroups();
  document.querySelectorAll('#sidebarNav .side-group').forEach(group => {
    setGroupOpen(group, saved.includes(group.dataset.group), false);
    group.querySelector('.side-group-title').addEventListener('click', () => {
      setGroupOpen(group, !group.classList.contains('open'));
    });
  });
}

function openActiveSidebarGroup() {
  const active = document.querySelector('#sidebarNav .side-link.active');
  const group = active && active.closest('.side-group');
  if (group && !group.classList.contains('open')) setGroupOpen(group, true, false);
  document.querySelectorAll('#sidebarNav .side-group').forEach(g => {
    g.classList.toggle('has-active', g === group);
  });
}

function openSidebar() {
  document.body.classList.add('sidebar-open');
  document.getElementById('menuToggle').setAttribute('aria-expanded', 'true');
  document.getElementById('sidebar').setAttribute('aria-hidden', 'false');
  setTimeout(() => document.getElementById('sidebarSearch').focus(), 250);
}

function closeSidebar() {
  document.body.classList.remove('sidebar-open');
  document.getElementById('menuToggle').setAttribute('aria-expanded', 'false');
  document.getElementById('sidebar').setAttribute('aria-hidden', 'true');
  const search = document.getElementById('sidebarSearch');
  if (search.value) { search.value = ''; renderSidebarSearch(''); }
}

const closeMobileMenu = closeSidebar;

// Search filters the menu links and also finds products and instruments
function renderSidebarSearch(query) {
  const q = query.trim().toLowerCase();
  const nav = document.getElementById('sidebarNav');
  nav.classList.toggle('searching', !!q);
  nav.querySelectorAll('.side-link').forEach(link => {
    link.classList.toggle('hidden', q && !link.textContent.toLowerCase().includes(q));
  });
  nav.querySelectorAll('.side-group').forEach(group => {
    group.classList.toggle('hidden', q && !group.querySelector('.side-link:not(.hidden)'));
  });

  const box = document.getElementById('sidebarResults');
  if (q.length < 2) { box.innerHTML = ''; return; }
  const items = [
    ...PRODUCTS.map(p => ({ name: p.name, hash: `product-${p.id}`, kind: 'Product', text: `${p.name} ${p.short_pitch || ''} ${p.asset_class}` })),
    ...(typeof INSTRUMENTS !== 'undefined' ? INSTRUMENTS.map(i => ({ name: i.name, hash: `instrument-${i.id}`, kind: i.family === 'bond' ? 'Bond' : 'Option', text: `${i.name} ${i.tag || ''} ${i.short_pitch || ''}` })) : []),
    ...(typeof COURSE !== 'undefined' ? COURSE.map(m => ({ name: m.title, hash: `course-${m.id}`, kind: 'Course', text: `${m.title} ${m.summary} ${m.lessons.map(l => l.title).join(' ')}` })) : [])
  ].filter(it => it.text.toLowerCase().includes(q));

  const byName = items.filter(it => it.name.toLowerCase().includes(q));
  const rest = items.filter(it => !it.name.toLowerCase().includes(q));
  const shown = byName.concat(rest).slice(0, 7);
  box.innerHTML = shown.length
    ? `<div class="side-group-title">Results</div>` + shown.map(it => `
        <a href="#${it.hash}" class="side-result" onclick="closeSidebar()">
          <span class="side-result-kind kind-${it.kind.toLowerCase()}">${it.kind}</span>
          <span>${it.name}</span>
        </a>`).join('')
    : (nav.querySelector('.side-link:not(.hidden)') ? '' : '<div class="side-empty">Nothing found. Try "barrier", "autocall" or "bond".</div>');
}

function updateNavCurrent(detail) {
  const el = document.getElementById('navCurrent');
  if (!el) return;
  let label = '';
  if (detail.product) {
    label = (PRODUCTS.find(p => p.id === detail.product) || {}).name || '';
  } else if (detail.instrument && typeof INSTRUMENTS !== 'undefined') {
    label = (INSTRUMENTS.find(i => i.id === detail.instrument) || {}).name || '';
  } else {
    const link = document.querySelector(`.side-link[data-page="${detail.page}"] .side-label`);
    label = link ? link.textContent : '';
  }
  el.textContent = label;
  el.classList.toggle('hidden', !label);
  el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap');
}


// ============================================
// PRODUCTS GRID
// ============================================

function renderProductsGrid(filters = {}) {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;

  let products = [...PRODUCTS];

  // Apply filters
  if (filters.assetClass) {
    products = products.filter(p => p.asset_class === filters.assetClass);
  }
  if (filters.protection !== undefined) {
    products = products.filter(p => p.capital_protected === (filters.protection === 'true'));
  }
  if (filters.payoffFamily) {
    products = products.filter(p => p.payoff_family === filters.payoffFamily);
  }
  if (filters.search) {
    const search = filters.search.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(search) ||
      p.short_pitch.toLowerCase().includes(search)
    );
  }

  // Apply sorting
  if (filters.sortBy === 'complexity') {
    products.sort((a, b) => a.complexity - b.complexity);
  } else if (filters.sortBy === 'asset_class') {
    products.sort((a, b) => a.asset_class.localeCompare(b.asset_class));
  } else {
    products.sort((a, b) => a.name.localeCompare(b.name));
  }

  grid.innerHTML = products.map(product => createProductCard(product)).join('');

  // Add click handlers
  grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('keydown', e => { if (e.key === 'Enter') card.click(); });
    card.addEventListener('click', () => {
      const productId = card.dataset.productId;
      navigateTo(`product-${productId}`);
    });
  });
}

function createProductCard(product) {
  const complexityDots = Array(5).fill(0).map((_, i) =>
    `<span class="complexity-dot ${i < product.complexity ? 'active' : ''}"></span>`
  ).join('');

  const line = window.Metro ? Metro.lineMeta(product.payoff_family) : { name: product.payoff_family, asset: product.asset_class, color: '#15181f' };
  return `
    <div class="product-card" data-product-id="${product.id}" style="--c:${line.color}" role="link" tabindex="0" aria-label="${product.name}, ${line.name} line">
      <div class="card-line" aria-hidden="true"><span class="card-line-stub"></span><span class="card-station"></span></div>
      <div class="product-card-header">
        <span class="line-pill" style="--c:${line.color}">${line.name}<span class="pill-asset">${line.asset}</span></span>
        <h3>${product.name}</h3>
        <p class="product-pitch">${product.short_pitch}</p>
      </div>
      <div class="product-card-body">
        <div class="product-meta">
          <span class="meta-chip">${product.coupon_type} coupon</span>
          ${product.capital_protected ? '<span class="meta-chip">Protected</span>' : ''}
        </div>
      </div>
      <div class="product-card-footer">
        <span class="complexity-label">Complexity</span>
        <div class="complexity-meter" title="Complexity: ${product.complexity}/5" aria-label="Complexity ${product.complexity} of 5">
          ${complexityDots}
        </div>
      </div>
    </div>
  `;
}

function renderFeaturedProducts() {
  const container = document.getElementById('featuredProducts');
  if (!container) return;

  const featured = PRODUCTS.slice(0, 4);
  container.innerHTML = featured.map(product => createProductCard(product)).join('');

  container.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('keydown', e => { if (e.key === 'Enter') card.click(); });
    card.addEventListener('click', () => {
      const productId = card.dataset.productId;
      navigateTo(`product-${productId}`);
    });
  });
}

// Initialize filter event listeners
document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('productSearch');
  const assetClassFilter = document.getElementById('assetClassFilter');
  const protectionFilter = document.getElementById('protectionFilter');
  const payoffFilter = document.getElementById('payoffFilter');
  const sortBy = document.getElementById('sortBy');

  const applyFilters = () => {
    renderProductsGrid({
      search: searchInput?.value || '',
      assetClass: assetClassFilter?.value || '',
      protection: protectionFilter?.value || undefined,
      payoffFamily: payoffFilter?.value || '',
      sortBy: sortBy?.value || 'name'
    });
  };

  searchInput?.addEventListener('input', applyFilters);
  assetClassFilter?.addEventListener('change', applyFilters);
  protectionFilter?.addEventListener('change', applyFilters);
  payoffFilter?.addEventListener('change', applyFilters);
  sortBy?.addEventListener('change', applyFilters);
});

function filterByAssetClass(assetClass) {
  navigateTo('products');
  setTimeout(() => {
    const filter = document.getElementById('assetClassFilter');
    if (filter) {
      filter.value = assetClass;
      filter.dispatchEvent(new Event('change'));
    }
  }, 100);
}

// ============================================
// PRODUCT DETAIL
// ============================================

function showProductDetail(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) {
    navigateTo('products');
    return;
  }

  state.currentProduct = product;

  // Hide all pages and show product detail
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const detailPage = document.getElementById('page-product-detail');
  detailPage.classList.add('active');
  document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.page === 'products'));
  state.currentPage = `product-${productId}`;

  const container = document.getElementById('productDetailContent');
  container.innerHTML = renderProductDetail(product);

  initProductChart(product);
  if (window.ProductSim) {
    try { ProductSim.mount(container, product, window.Metro ? Metro.lineMeta(product.payoff_family).color : null); }
    catch (e) { console.error(e); const el = document.getElementById('productSimSection'); if (el) el.remove(); }
  } else {
    const el = document.getElementById('productSimSection'); if (el) el.remove();
  }
  if (typeof renderMath === 'function') renderMath(container);

  // Initialize FAQ accordions
  initFAQAccordions();
  if (window.Metro) Metro.wireStrip(container);

  window.scrollTo(0, 0);
  document.dispatchEvent(new CustomEvent('pagechange', { detail: { page: `product-${productId}`, product: productId } }));
}

function renderProductDetail(product) {
  const keyTermsHtml = Object.entries(product.key_terms).map(([key, value]) =>
    `<div class="sign-row"><dt>${formatLabel(key)}</dt><dd>${value}</dd></div>`
  ).join('');
  const heroLine = window.Metro ? Metro.lineMeta(product.payoff_family) : { name: product.payoff_family, asset: product.asset_class, color: '#15181f' };

  const mechanicsHtml = product.payoff_mechanics.map((step, i) =>
    `<div class="mechanics-step">
      <span class="step-number">${i + 1}</span>
      <p>${step}</p>
    </div>`
  ).join('');

  const risksHtml = product.risks.map(risk =>
    `<li><span class="risk-icon"><i data-lucide="triangle-alert"></i></span> ${risk}</li>`
  ).join('');

  const faqHtml = product.faq.map(item =>
    `<div class="faq-item">
      <button class="faq-question">
        ${item.q}
        <span class="faq-toggle">+</span>
      </button>
      <div class="faq-answer">
        <p>${item.a}</p>
      </div>
    </div>`
  ).join('');

  return `
    <div class="product-detail">
      <!-- Hero Section -->
      <div class="product-hero line-header" style="--c:${heroLine.color}">
        <div class="line-header-rail" aria-hidden="true"><span></span></div>
        <div class="product-hero-header">
          <div>
            <h1>${product.name}</h1>
            <p class="product-pitch">${product.short_pitch}</p>
            <span class="line-pill hero-pill" style="--c:${heroLine.color}">${heroLine.name} line<span class="pill-asset">${heroLine.asset}</span></span>
          </div>
          <div class="hero-actions-right">
            <button class="btn btn-secondary" onclick="shareProduct('${product.id}')">Share</button>
          </div>
        </div>

        <div class="suitable-for">
          <h3>Best For</h3>
          <ul class="suitable-list">
            ${product.suitable_for.map(s => `<li>${s}</li>`).join('')}
          </ul>
        </div>

        <dl class="sign-table">
          ${keyTermsHtml}
        </dl>
      </div>

      <!-- How It Works -->
      <div class="product-section">
        <h2>How It Works</h2>
        <div class="mechanics-timeline">
          ${mechanicsHtml}
        </div>

        <!-- Scenarios -->
        <div class="scenarios-section mt-4">
          <h3>Performance Scenarios</h3>
          <div class="scenarios-grid">
            <div class="scenario-card bull">
              <div class="scenario-header">
                <span class="scenario-icon"> </span>
                <h3>Bull Case</h3>
              </div>
              <div class="scenario-body">
                <div class="scenario-metric"><strong>Underlying:</strong> ${product.scenarios.bull.underlying}</div>
                <div class="scenario-metric"><strong>Return:</strong> ${product.scenarios.bull.return}</div>
                <p class="scenario-desc">${product.scenarios.bull.description}</p>
              </div>
            </div>
            <div class="scenario-card base">
              <div class="scenario-header">
                <span class="scenario-icon"> </span>
                <h3>Base Case</h3>
              </div>
              <div class="scenario-body">
                <div class="scenario-metric"><strong>Underlying:</strong> ${product.scenarios.base.underlying}</div>
                <div class="scenario-metric"><strong>Return:</strong> ${product.scenarios.base.return}</div>
                <p class="scenario-desc">${product.scenarios.base.description}</p>
              </div>
            </div>
            <div class="scenario-card bear">
              <div class="scenario-header">
                <span class="scenario-icon"> </span>
                <h3>Bear Case</h3>
              </div>
              <div class="scenario-body">
                <div class="scenario-metric"><strong>Underlying:</strong> ${product.scenarios.bear.underlying}</div>
                <div class="scenario-metric"><strong>Return:</strong> ${product.scenarios.bear.return}</div>
                <p class="scenario-desc">${product.scenarios.bear.description}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Client/Sales Explanations -->
        <div class="content-block mt-4">
          <h3>Client Explanation</h3>
          <p>${product.client_explanation}</p>
        </div>

        ${product.sales_explanation || product.sales_talking_points ? `
        <div class="sales-only">
          ${product.sales_explanation ? `<h3>Sales Explanation</h3>
          <p>${product.sales_explanation}</p>` : ''}
          ${product.sales_talking_points ? `<h3 class="mt-3">Talking Points</h3>
          <ul>
            ${product.sales_talking_points.map(t => `<li>${t}</li>`).join('')}
          </ul>` : ''}
        </div>` : ''}
      </div>

      <!-- Payoff Plot -->
      <div class="product-section" id="productPayoffSection">
        <h2>Payoff Plot</h2>
        <div class="chart-container">
          <canvas id="productPayoffChart"></canvas>
        </div>
        <p class="text-muted text-center chart-caption">
          Illustrative payoff at maturity based on the defined scenarios.
        </p>
      </div>

      <div class="product-section psim" id="productSimSection"></div>

      ${window.Metro ? Metro.lineStrip(product) : renderBuildingBlocks(product)}

      <!-- Risks -->
      <div class="product-section">
        <h2>Key Risks & Considerations</h2>
        <div class="risk-meter">
          <div class="risk-category">
            <h3>Complexity</h3>
            <div class="risk-bar">
              <div class="risk-bar-fill ${product.complexity <= 2 ? 'low' : product.complexity <= 3 ? 'medium' : 'high'}" style="width: ${product.complexity * 20}%"></div>
            </div>
          </div>
          <div class="risk-category">
            <h3>Capital Risk</h3>
            <div class="risk-bar">
              <div class="risk-bar-fill ${product.capital_protected ? 'low' : 'high'}" style="width: ${product.capital_protected ? '20%' : '80%'}"></div>
            </div>
          </div>
          <div class="risk-category">
            <h3>Issuer Risk</h3>
            <div class="risk-bar">
              <div class="risk-bar-fill medium" style="width: 60%"></div>
            </div>
          </div>
        </div>
        <ul class="risks-list">
          ${risksHtml}
        </ul>
      </div>

      <!-- FAQ -->
      <div class="product-section">
        <h2>Frequently Asked Questions</h2>
        <div class="faq-list">
          ${faqHtml}
        </div>
      </div>

      <!-- Disclosure -->
      <div class="disclosure-box warning">
        <p><strong>Important:</strong> This is for educational and marketing purposes only. Not investment advice.
        Capital is at risk. Please review the full term sheet.</p>
        <a href="#compliance" onclick="navigateTo('compliance')">View full disclosures</a>
      </div>

      <!-- Back Button -->
      <div class="mt-4">
        <button class="btn btn-secondary" onclick="navigateTo('products')">← Back to Products</button>
      </div>
    </div>
  `;
}

// Options and bonds each payoff family is built from (ids in data/instruments.js)
const PAYOFF_BUILDING_BLOCKS = {
  autocall: {
    formula: String.raw`\text{Bond} + \sum_i \text{Digital}_i - P_{\text{DI}}(K, B)\ \text{(early knock-out at the autocall level)}`,
    ids: ['fixed-rate-bond', 'digital-call', 'down-and-in-put', 'up-and-out-call', 'worst-of-put']
  },
  bonus: {
    formula: String.raw`S + P_{\text{DO}}(K = \text{bonus level},\ B)`,
    ids: ['down-and-out-put', 'protective-put', 'call']
  },
  participation: {
    formula: String.raw`\text{Bond} + p \times C(K)`,
    ids: ['call', 'bull-call-spread', 'best-of-call', 'zero-coupon-bond']
  },
  orion: {
    formula: String.raw`\frac{100}{(1+y)^T} + \frac{1}{n}\sum_j \left|\frac{S^{(j)}_T}{S^{(j)}_0} - 1\right| \mathbb{1}_{\{\text{no barrier hit}\}}`,
    ids: ['zero-coupon-bond', 'straddle', 'up-and-out-call', 'down-and-out-put']
  },
  accrual: {
    formula: String.raw`\text{Bond} + \sum_d \frac{c}{N}\,\mathbb{1}_{\{S_d \ge B\}}`,
    ids: ['range-accrual', 'digital-call', 'fixed-rate-bond']
  },
  tarn: {
    formula: String.raw`\text{Bond} + \text{Coupons until } \textstyle\sum c_i \ge \text{target}`,
    ids: ['frn', 'range-accrual', 'callable-bond']
  },
  callable: {
    formula: String.raw`\text{Zero-coupon} + \text{Digital on rates} - \text{Issuer call}`,
    ids: ['zero-coupon-bond', 'callable-bond', 'digital-call']
  },
  'rates-exotic': {
    formula: String.raw`\text{Bond} + \text{Digitals on rates} - \text{Knock-out}`,
    ids: ['frn', 'digital-put', 'callable-bond']
  },
  'credit-linked': {
    formula: String.raw`\text{Funded note} + \text{Sold CDS},\quad s \approx \lambda(1 - R)`,
    ids: ['corporate-bond', 'frn', 'zero-coupon-bond']
  },
  'reverse-convertible': {
    formula: String.raw`\text{Bond} + \text{Coupon} - P(K = 100\%)`,
    ids: ['zero-coupon-bond', 'short-put', 'put']
  }
};

function renderBuildingBlocks(product) {
  const blocks = PAYOFF_BUILDING_BLOCKS[product.payoff_family];
  if (!blocks || typeof INSTRUMENTS === 'undefined') return '';
  const cards = blocks.ids
    .map(id => INSTRUMENTS.find(i => i.id === id))
    .filter(Boolean)
    .map(i => `
      <a class="block-chip" href="#instrument-${i.id}">
        <span class="asset-badge family-${i.family}">${INSTRUMENT_FAMILIES[i.family].short}</span>
        <strong>${i.name}</strong>
        <span>${i.short_pitch}</span>
      </a>`).join('');
  return `
      <div class="product-section">
        <h2>Building Blocks</h2>
        <p class="text-muted">How this product is put together. Click a component for its payoff, pricing and formulas.</p>
        <div class="formula-card mt-3"><div class="formula-tex" data-tex="${blocks.formula.replace(/"/g, '&quot;')}"></div></div>
        <div class="block-chips">${cards}</div>
      </div>`;
}

function formatLabel(key) {
  return key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

function initFAQAccordions() {
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      item.classList.toggle('active');
    });
  });
}

// ============================================
// LEARN NAVIGATION
// ============================================

function initLearnNavigation() {
  document.querySelectorAll('.learn-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const section = btn.dataset.section;
      // Scope to this page's container so each learn-style page keeps its own state
      const container = btn.closest('.learn-container');

      container.querySelectorAll('.learn-nav-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      container.querySelectorAll('.learn-section').forEach(s => s.classList.remove('active'));
      document.getElementById(`learn-${section}`).classList.add('active');
    });
  });
}

// ============================================
// QUIZ
// ============================================

function startQuiz(mode, topic = null) {
  let questions = [...QUIZ_QUESTIONS];

  // Filter by mode/topic
  if (mode === 'beginner') {
    questions = questions.filter(q => q.difficulty === 'beginner');
  } else if (mode === 'intermediate') {
    questions = questions.filter(q => q.difficulty === 'intermediate');
  } else if (mode === 'advanced') {
    questions = questions.filter(q => q.difficulty === 'advanced');
  } else if (mode === 'topic' && topic) {
    questions = questions.filter(q => q.tags.includes(topic));
  }

  // Shuffle and take 10
  questions = shuffleArray(questions).slice(0, 10);

  state.quiz = {
    active: true,
    questions,
    currentIndex: 0,
    answers: new Array(questions.length).fill(null),
    xp: [],
    mode
  };
  if (window.SP) SP.onQuizStart();

  document.getElementById('quizStart').classList.add('hidden');
  document.getElementById('quizActive').classList.remove('hidden');
  document.getElementById('quizResults').classList.add('hidden');

  renderQuizQuestion();
}

function renderQuizQuestion() {
  const { questions, currentIndex, answers } = state.quiz;
  const question = questions[currentIndex];

  // Update progress
  const progress = ((currentIndex + 1) / questions.length) * 100;
  document.getElementById('quizProgressBar').style.width = `${progress}%`;
  document.getElementById('quizProgressText').textContent = `${currentIndex + 1} / ${questions.length}`;

  // Update buttons
  document.getElementById('quizPrevBtn').disabled = currentIndex === 0;
  document.getElementById('quizNextBtn').textContent = currentIndex === questions.length - 1 ? 'Finish' : 'Next';

  // Render question
  const container = document.getElementById('quizQuestionContainer');
  const selectedAnswer = answers[currentIndex];
  const isAnswered = selectedAnswer !== null;

  const choicesHtml = question.choices.map((choice, i) => {
    let classes = 'quiz-choice';
    if (selectedAnswer === i) {
      classes += ' selected';
      if (isAnswered) {
        classes += i === question.correct ? ' correct' : ' incorrect';
      }
    } else if (isAnswered && i === question.correct) {
      classes += ' correct';
    }

    return `<button class="${classes}" data-index="${i}" data-letter="${'ABCDEF'[i]}" ${isAnswered ? 'disabled' : ''}>${choice}</button>`;
  }).join('');

  // A question can link to an option/bond fiche or to a structured product
  let related = null;
  if (question.link) {
    const inst = typeof INSTRUMENTS !== 'undefined' ? INSTRUMENTS.find(i => i.id === question.link) : null;
    const prod = PRODUCTS.find(p => p.id === question.link);
    if (inst) related = { name: inst.name, href: `#instrument-${inst.id}` };
    else if (prod) related = { name: prod.name, href: `#product-${prod.id}` };
  }
  const explanationHtml = isAnswered ? `
    <div class="quiz-explanation">
      <h3>${selectedAnswer === question.correct ? '<i data-lucide="circle-check"></i> Correct!' : '<i data-lucide="circle-x"></i> Not quite'}${state.quiz.xp && state.quiz.xp[currentIndex] ? `<span class="xp-gain">+${state.quiz.xp[currentIndex]} XP</span>` : ''}</h3>
      <p>${question.explanation}</p>
      ${related ? `<a class="quiz-learn-more" href="${related.href}">Learn more: ${related.name} →</a>` : ''}
    </div>
  ` : '';

  container.innerHTML = `
    <div class="quiz-question">${question.question}</div>
    <div class="quiz-choices">${choicesHtml}</div>
    ${explanationHtml}
  `;
  renderInlineMath(container);

  // Add choice handlers
  container.querySelectorAll('.quiz-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      if (answers[currentIndex] === null) {
        answers[currentIndex] = parseInt(btn.dataset.index);
        const isCorrect = answers[currentIndex] === question.correct;
        if (window.SP) {
          state.quiz.xp = state.quiz.xp || [];
          state.quiz.xp[currentIndex] = SP.onQuizAnswer(isCorrect);
        }
        renderQuizQuestion();
        if (!isCorrect) {
          container.classList.remove('shake');
          void container.offsetWidth;
          container.classList.add('shake');
        }
      }
    });
  });
}

function nextQuestion() {
  const { questions, currentIndex, answers } = state.quiz;

  if (answers[currentIndex] === null) {
    const container = document.getElementById('quizQuestionContainer');
    container.classList.remove('shake');
    void container.offsetWidth;
    container.classList.add('shake');
    return;
  }

  if (currentIndex < questions.length - 1) {
    state.quiz.currentIndex++;
    renderQuizQuestion();
  } else {
    showQuizResults();
  }
}

function previousQuestion() {
  if (state.quiz.currentIndex > 0) {
    state.quiz.currentIndex--;
    renderQuizQuestion();
  }
}

function showQuizResults() {
  const { questions, answers } = state.quiz;

  let correct = 0;
  questions.forEach((q, i) => {
    if (answers[i] === q.correct) correct++;
  });

  document.getElementById('quizActive').classList.add('hidden');
  document.getElementById('quizResults').classList.remove('hidden');

  document.getElementById('quizScore').textContent = correct;
  document.querySelector('.score-label').textContent = `/ ${questions.length}`;

  const percentage = (correct / questions.length) * 100;
  let message, description;

  if (percentage >= 80) {
    message = 'Excellent!';
    description = 'You have a strong understanding of structured products.';
  } else if (percentage >= 60) {
    message = 'Good Job!';
    description = 'You have solid knowledge, but there\'s room to improve.';
  } else {
    message = 'Keep Learning!';
    description = 'Review Products 101 and the Options & Bonds pages to strengthen your understanding.';
  }

  document.getElementById('resultsMessage').textContent = message;
  document.getElementById('resultsDescription').textContent = description;

  // Render breakdown
  const breakdownHtml = questions.map((q, i) => {
    const isCorrect = answers[i] === q.correct;
    return `
      <div class="result-item${isCorrect ? '' : ' wrong'}">
        <span class="result-icon">${isCorrect ? '✓' : '✗'}</span>
        <div>
          <div class="result-question">${q.question}</div>
          <div class="result-answer">Your answer: ${q.choices[answers[i]]} ${isCorrect ? '' : `(Correct: ${q.choices[q.correct]})`}</div>
        </div>
      </div>
    `;
  }).join('');

  const breakdown = document.getElementById('resultsBreakdown');
  breakdown.innerHTML = breakdownHtml;
  renderInlineMath(breakdown);
  if (window.SP) SP.onQuizComplete(correct, questions.length, state.quiz.mode);
}

function resetQuiz() {
  state.quiz = {
    active: false,
    questions: [],
    currentIndex: 0,
    answers: [],
    mode: null
  };

  document.getElementById('quizStart').classList.remove('hidden');
  document.getElementById('quizActive').classList.add('hidden');
  document.getElementById('quizResults').classList.add('hidden');
}

// Render LaTeX written between \\( \\) (KaTeX auto-render, loaded in index.html)
function renderInlineMath(el) {
  if (el && typeof renderMathInElement !== 'undefined') {
    renderMathInElement(el, {
      delimiters: [{ left: '\\(', right: '\\)', display: false }],
      throwOnError: false
    });
  }
}

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// ============================================
// GLOSSARY
// ============================================

function renderGlossary() {
  const container = document.getElementById('glossaryList');
  if (!container) return;

  const renderItems = (items) => {
    container.innerHTML = items.map(item => `
      <div class="glossary-item">
        <div class="glossary-term">${item.term}</div>
        <p class="glossary-definition">${item.definition}
          ${item.link ? `<a class="glossary-link" href="#instrument-${item.link}">See details →</a>` : ''}</p>
      </div>
    `).join('');
  };

  GLOSSARY.sort((a, b) => a.term.localeCompare(b.term));
  renderItems(GLOSSARY);

  // Search functionality
  const searchInput = document.getElementById('glossarySearch');
  searchInput?.addEventListener('input', (e) => {
    const search = e.target.value.toLowerCase();
    const filtered = GLOSSARY.filter(item =>
      item.term.toLowerCase().includes(search) ||
      item.definition.toLowerCase().includes(search)
    );
    renderItems(filtered);
  });
}

// ============================================
// UTILITIES
// ============================================

function shareProduct(productId) {
  const url = `${window.location.origin}${window.location.pathname}#product-${productId}`;

  if (navigator.share) {
    navigator.share({
      title: 'Structured Product',
      url: url
    });
  } else {
    navigator.clipboard.writeText(url).then(() => {
      alert('Link copied to clipboard!');
    });
  }
}
