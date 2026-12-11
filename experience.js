// ============================================
// EXPERIENCE LAYER
// Icons, scroll animations, progress / XP / badges, toasts, confetti,
// quick checks, Products 101 widgets, "Guess the Payoff" game, flashcards.
// Progress is stored in localStorage only.
// ============================================

(function () {
  const COLORS = {
    indigo: '#1c5fae', violet: '#7a3ea0', pink: '#c91f28',
    teal: '#00784a', amber: '#c98a00', rose: '#c91f28', slate: '#94a3b8'
  };
  const STORE_KEY = 'sp-progress-v1';
  const LESSONS = ['basics', 'building-blocks', 'decomposition', 'key-terms', 'path-dependency', 'misconceptions'];

  // ------------------------------------------
  // ICONS (Lucide, loaded from CDN)
  // ------------------------------------------
  let iconQueued = false;
  function refreshIcons() {
    if (iconQueued) return;
    iconQueued = true;
    requestAnimationFrame(() => {
      iconQueued = false;
      if (window.lucide && document.querySelector('i[data-lucide]')) {
        lucide.createIcons({ attrs: { 'stroke-width': 2 } });
      }
    });
  }

  // ------------------------------------------
  // PROGRESS STORE
  // ------------------------------------------
  const defaults = () => ({
    xp: 0, lessons: [], qc: [], instruments: [], products: [],
    quizCorrect: 0, bestStreak: 0, bestScore: null, quizzes: 0, perfect: 0,
    gameBest: 0, flashKnown: [], badges: [], historian: false
  });

  let P;
  try { P = Object.assign(defaults(), JSON.parse(localStorage.getItem(STORE_KEY) || '{}')); }
  catch (e) { P = defaults(); }

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(P)); } catch (e) { /* private mode */ }
  }

  function addUnique(list, value) {
    if (P[list].includes(value)) return false;
    P[list].push(value);
    return true;
  }

  function addXp(amount, silent) {
    if (!amount) return 0;
    P.xp += amount;
    save();
    updateXpUi();
    const pill = document.getElementById('xpPill');
    if (pill && !silent) {
      pill.classList.remove('bump');
      void pill.offsetWidth;
      pill.classList.add('bump');
    }
    checkBadges();
    return amount;
  }

  const LEVELS = [
    [0, 'Rookie'], [100, 'Apprentice'], [300, 'Analyst'],
    [700, 'Structurer'], [1200, 'Trader'], [2000, 'Quant']
  ];

  function levelOf(xp) {
    let idx = 0;
    LEVELS.forEach(([min], i) => { if (xp >= min) idx = i; });
    return { n: idx + 1, name: LEVELS[idx][1] };
  }

  // ------------------------------------------
  // BADGES
  // ------------------------------------------
  const BADGES = [
    { id: 'first-steps', icon: 'footprints', name: 'First Steps', desc: 'Open a lesson', test: () => P.lessons.length >= 1 },
    { id: 'scholar', icon: 'graduation-cap', name: 'Scholar', desc: 'Pass all 6 quick checks', test: () => P.qc.length >= LESSONS.length },
    { id: 'explorer', icon: 'compass', name: 'Explorer', desc: 'Open 10 options or bonds', test: () => P.instruments.length >= 10 },
    { id: 'collector', icon: 'library', name: 'Collector', desc: 'Open 5 products', test: () => P.products.length >= 5 },
    { id: 'historian', icon: 'scroll', name: 'Historian', desc: 'Read the history timeline', test: () => P.historian },
    { id: 'quiz-rookie', icon: 'medal', name: 'Quiz Rookie', desc: 'Finish a quiz', test: () => P.quizzes >= 1 },
    { id: 'on-fire', icon: 'flame', name: 'On Fire', desc: '5 correct answers in a row', test: () => P.bestStreak >= 5 },
    { id: 'perfect', icon: 'crown', name: 'Perfect 10', desc: 'Score 10/10 in a quiz', test: () => P.perfect >= 1 },
    { id: 'chartist', icon: 'chart-spline', name: 'Chartist', desc: 'Score 800+ in Guess the Payoff', test: () => P.gameBest >= 800 },
    { id: 'memory', icon: 'brain', name: 'Memory Master', desc: 'Know 15 flashcards', test: () => P.flashKnown.length >= 15 },
    { id: 'interview-ready', icon: 'messages-square', name: 'Interview Ready', desc: 'Know 30 interview questions', test: () => typeof getInterviewProgress === 'function' && getInterviewProgress().known >= 30 }
  ];

  function checkBadges() {
    let changed = false;
    BADGES.forEach(b => {
      if (!P.badges.includes(b.id) && b.test()) {
        P.badges.push(b.id);
        changed = true;
        toast(b.icon, `Badge unlocked: ${b.name}`, b.desc);
        confetti(120);
      }
    });
    if (changed) { save(); renderJourney(); }
  }

  // ------------------------------------------
  // UI: XP pill, HUD, journey
  // ------------------------------------------
  function updateXpUi() {
    const el = document.getElementById('xpValue');
    if (el) el.textContent = P.xp;
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set('hudXp', P.xp);
    set('hudStreak', P.bestStreak);
    set('hudBest', P.bestScore === null ? '–' : `${P.bestScore}/10`);
    set('hudAnswered', P.quizCorrect);
    set('gameBest', P.gameBest ? `Best score: ${P.gameBest}` : '');

    // Sidebar footer: level and progress to the next one
    const lvl = levelOf(P.xp);
    const from = LEVELS[lvl.n - 1][0];
    const to = LEVELS[lvl.n] ? LEVELS[lvl.n][0] : null;
    set('sideLevel', `Level ${lvl.n} · ${lvl.name}`);
    set('sideXpText', to ? `${P.xp} XP · ${to - P.xp} to ${LEVELS[lvl.n][1]}` : `${P.xp} XP · max level`);
    const bar = document.getElementById('sideLevelBar');
    if (bar) bar.style.width = (to ? (P.xp - from) / (to - from) * 100 : 100) + '%';
    set('sideLessons', `${P.qc.length}/${LESSONS.length}`);
  }

  function renderJourney() {
    const bars = document.getElementById('journeyBars');
    if (!bars) return;
    const total = (typeof INSTRUMENTS !== 'undefined') ? INSTRUMENTS.length : 45;
    const prodTotal = (typeof PRODUCTS !== 'undefined') ? PRODUCTS.length : 19;
    const rows = [
      ['Lessons passed (quick checks)', P.qc.length, LESSONS.length],
      ['Options & bonds explored', P.instruments.length, total],
      ['Products explored', P.products.length, prodTotal],
      ['Badges unlocked', P.badges.length, BADGES.length]
    ];
    bars.innerHTML = rows.map(([label, n, of]) => `
      <div>
        <div class="journey-bar-head"><span>${label}</span><span>${n} / ${of}</span></div>
        <div class="bar"><div class="bar-fill" data-w="${Math.min(100, (n / of) * 100)}"></div></div>
      </div>`).join('');

    const pct = Math.round(rows.reduce((a, [, n, of]) => a + Math.min(1, n / of), 0) / rows.length * 100);
    document.getElementById('journeyPct').textContent = `${pct}%`;
    const lvl = levelOf(P.xp);
    const next = LEVELS[lvl.n] ? ` · ${LEVELS[lvl.n][0] - P.xp} XP to ${LEVELS[lvl.n][1]}` : '';
    document.getElementById('journeyLevel').textContent = `Level ${lvl.n} · ${lvl.name}${next}`;

    const grid = document.getElementById('badgeGrid');
    grid.innerHTML = BADGES.map(b => `
      <div class="badge ${P.badges.includes(b.id) ? 'unlocked' : ''}" title="${b.desc}">
        <span class="badge-icon"><i data-lucide="${b.icon}"></i></span>
        <strong>${b.name}</strong>
        <span>${b.desc}</span>
      </div>`).join('');
    refreshIcons();

    // Animate on next frame so the transition runs
    requestAnimationFrame(() => requestAnimationFrame(() => {
      bars.querySelectorAll('.bar-fill').forEach(f => { f.style.width = f.dataset.w + '%'; });
      const ring = document.getElementById('journeyRing');
      if (ring) ring.style.strokeDashoffset = 326.7 * (1 - pct / 100);
    }));
  }

  // ------------------------------------------
  // TOASTS & CONFETTI
  // ------------------------------------------
  function toast(icon, title, text) {
    const box = document.getElementById('toastContainer');
    if (!box) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `<span class="toast-icon"><i data-lucide="${icon}"></i></span><div><strong>${title}</strong><span>${text}</span></div>`;
    box.appendChild(t);
    refreshIcons();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 3600);
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let confettiParts = [];
  let confettiRunning = false;

  function confetti(n = 100) {
    if (reduceMotion) return;
    const canvas = document.getElementById('confettiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    const palette = [COLORS.indigo, COLORS.violet, COLORS.pink, COLORS.amber, COLORS.teal];
    for (let i = 0; i < n; i++) {
      confettiParts.push({
        x: innerWidth / 2 + (Math.random() - 0.5) * 200,
        y: innerHeight * 0.35,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 12 - 4,
        r: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        c: palette[i % palette.length],
        life: 0
      });
    }
    if (confettiRunning) return;
    confettiRunning = true;
    (function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      confettiParts.forEach(p => {
        p.vy += 0.32; p.vx *= 0.99;
        p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = Math.max(0, 1 - p.life / 160);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      confettiParts = confettiParts.filter(p => p.y < canvas.height + 40 && p.life < 160);
      if (confettiParts.length) requestAnimationFrame(frame);
      else { confettiRunning = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
    })();
  }

  // ------------------------------------------
  // SCROLL REVEAL & COUNT-UP
  // ------------------------------------------
  let revealObserver = null;

  function countUp(el) {
    const target = parseInt(el.textContent, 10);
    if (!target || el.dataset.counted) return;
    el.dataset.counted = '1';
    if (reduceMotion) return;
    const start = performance.now();
    const dur = 1200;
    (function tick(now) {
      const t = Math.min(1, (now - start) / dur);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }

  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
      return;
    }
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('visible');
        el.querySelectorAll('[data-count]').forEach(countUp);
        if (el.closest('.timeline') && !P.historian) {
          const items = document.querySelectorAll('.timeline-item');
          if (el === items[items.length - 1]) { P.historian = true; save(); checkBadges(); }
        }
        revealObserver.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    observeReveals();
  }

  function observeReveals() {
    if (!revealObserver) return;
    document.querySelectorAll('.page.active .reveal:not(.visible)').forEach((el, i) => {
      // Stagger siblings slightly
      el.style.transitionDelay = `${(i % 4) * 80}ms`;
      revealObserver.observe(el);
    });
  }

  // ------------------------------------------
  // FACTS
  // ------------------------------------------
  const FACTS = [
    ['lightbulb', 'A zero-coupon bond paying 100 in 5 years at a 3% rate costs about 86 today. The other 14 is the budget used to buy options in a capital-protected note.'],
    ['scroll', 'Aristotle tells how Thales of Miletus reserved olive presses before a big harvest. It is often cited as the first recorded option trade.'],
    ['landmark', 'The Dojima Rice Exchange in Osaka (1730) is considered the first organised futures market in the world.'],
    ['sigma', 'Louis Bachelier modelled option prices with random walks in his 1900 Paris thesis, 73 years before Black and Scholes.'],
    ['flame', 'In-out parity: a knock-in plus a knock-out with the same barrier always equals the vanilla option. Selling the knock-in is how autocalls fund their coupons.'],
    ['trending-down', 'A worst-of basket of 3 stocks is riskier than any one of them: the lower the correlation, the more likely one stock crashes.'],
    ['banknote', 'The word "coupon" comes from paper bonds: investors cut off a printed coupon each year and exchanged it for interest.'],
    ['activity', 'Gamma is highest for at-the-money options close to expiry. That is why hedging a barrier near the barrier date is so hard for traders.'],
    ['shield', 'Capital protection is only as good as the issuer: in 2008 holders of Lehman Brothers "protected" notes lost most of their capital.'],
    ['timer', 'Theta is the daily cost of holding an option. A 1-year at-the-money call loses value faster and faster as expiry gets closer.']
  ];
  let factIdx = 0;

  window.nextFact = function () {
    factIdx = (factIdx + 1) % FACTS.length;
    const text = document.getElementById('factText');
    const icon = document.getElementById('factEmoji');
    if (!text) return;
    text.classList.add('fade');
    setTimeout(() => {
      text.textContent = FACTS[factIdx][1];
      icon.innerHTML = `<i data-lucide="${FACTS[factIdx][0]}"></i>`;
      refreshIcons();
      text.classList.remove('fade');
    }, 300);
  };

  // ------------------------------------------
  // QUICK CHECKS (Products 101)
  // ------------------------------------------
  const QUICK_CHECKS = {
    'basics': {
      q: 'A structured product is legally...',
      choices: ['A fund managed by the bank', 'A debt security (note) issued by a bank', 'A bank deposit guaranteed by the state'],
      correct: 1,
      why: 'A structured note is a bond issued by the bank. That is why issuer credit risk matters even for "protected" products.'
    },
    'building-blocks': {
      q: 'Rates fall from 4% to 1%. What happens to the participation of a new capital-protected note?',
      choices: ['It goes up', 'It goes down', 'It does not change'],
      correct: 1,
      why: 'Lower rates make the zero-coupon bond more expensive, leaving a smaller budget for the calls. Try it with the slider above.'
    },
    'decomposition': {
      q: 'Where does the high coupon of a reverse convertible come from?',
      choices: ['The bank\'s own profit', 'The premium of a put sold by the investor', 'A call bought by the investor'],
      correct: 1,
      why: 'The investor is short a put. Its premium pays the coupon, and the investor takes the loss below the strike.'
    },
    'key-terms': {
      q: 'Why do low-strike puts usually have a higher implied volatility?',
      choices: ['Investors pay more for crash protection', 'They are less liquid, so cheaper', 'Black-Scholes requires it'],
      correct: 0,
      why: 'Demand for downside protection creates the equity skew. Products that sell low-strike puts (barriers, autocalls) benefit from it.'
    },
    'path-dependency': {
      q: 'A 60% continuous knock-in barrier is touched in year 1, and the stock ends at 110% in year 3. What happens?',
      choices: ['The investor loses 40%', 'Full capital back: the stock ended above the strike', 'The note is cancelled'],
      correct: 1,
      why: 'The put is knocked in, but it only pays off if the final level is below the strike (100%). At 110% it expires worthless.'
    },
    'misconceptions': {
      q: 'Which of these does capital protection NOT protect you from?',
      choices: ['A fall of the underlying', 'The default of the issuer', 'A rise in volatility'],
      correct: 1,
      why: 'Protection is a promise of the issuer. If the issuer defaults, the investor becomes a creditor and may lose most of the capital.'
    }
  };

  function renderQuickChecks() {
    document.querySelectorAll('.quick-check[data-qc]').forEach(box => {
      const id = box.dataset.qc;
      const qc = QUICK_CHECKS[id];
      if (!qc) return;
      const done = P.qc.includes(id);
      box.innerHTML = `
        <div class="quick-check-label"><i data-lucide="circle-help"></i> Quick check ${done ? '· passed' : '· +20 XP'}</div>
        <div class="quick-check-q">${qc.q}</div>
        <div class="quiz-choices">${qc.choices.map((c, i) => `<button class="quiz-choice" data-letter="${'ABC'[i]}" data-i="${i}">${c}</button>`).join('')}</div>
        <div class="quick-check-feedback"></div>`;
      box.querySelectorAll('.quiz-choice').forEach(btn => btn.addEventListener('click', () => {
        const i = +btn.dataset.i;
        const ok = i === qc.correct;
        box.querySelectorAll('.quiz-choice').forEach(b => { b.disabled = true; });
        btn.classList.add(ok ? 'correct' : 'incorrect');
        if (!ok) {
          box.querySelector(`[data-i="${qc.correct}"]`).classList.add('correct');
          box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
        }
        const fb = box.querySelector('.quick-check-feedback');
        let gained = 0;
        if (ok && addUnique('qc', id)) {
          gained = addXp(20);
          markLessonsDone();
          updateXpUi();
          if (P.qc.length === LESSONS.length) confetti(160);
        }
        fb.innerHTML = `<strong>${ok ? 'Correct!' : 'Not quite.'}</strong> ${qc.why}
          ${gained ? `<span class="xp-gain">+${gained} XP</span>` : ''}
          ${ok ? '' : ' <a href="#" class="qc-retry">Try again</a>'}`;
        const retry = fb.querySelector('.qc-retry');
        if (retry) retry.addEventListener('click', e => { e.preventDefault(); renderQuickChecks(); });
      }));
    });
    refreshIcons();
  }

  function markLessonsDone() {
    document.querySelectorAll('#page-learn .learn-nav-btn').forEach(b => {
      b.classList.toggle('done', P.qc.includes(b.dataset.section));
    });
  }

  // ------------------------------------------
  // PRODUCTS 101 WIDGETS
  // ------------------------------------------
  const charts = {};
  const baseScales = (xTitle, yTitle) => ({
    x: { type: 'linear', title: { display: !!xTitle, text: xTitle }, grid: { color: 'rgba(148,163,184,0.15)' } },
    y: { title: { display: !!yTitle, text: yTitle }, grid: { color: 'rgba(148,163,184,0.15)' } }
  });

  function cpnUpdate() {
    if (typeof blackScholes !== 'function' || typeof Chart === 'undefined') return;
    const r = +document.getElementById('cpnRate').value / 100;
    const T = +document.getElementById('cpnMat').value;
    const vol = +document.getElementById('cpnVol').value / 100;
    document.getElementById('cpnRateVal').textContent = `${(r * 100).toFixed(2)}%`;
    document.getElementById('cpnMatVal').textContent = `${T} year${T > 1 ? 's' : ''}`;
    document.getElementById('cpnVolVal').textContent = `${Math.round(vol * 100)}%`;

    const zc = 100 / Math.pow(1 + r, T);
    const fees = 0.5 * T;                       // illustrative distribution fee, 0.5% a year
    const budget = Math.max(0, 100 - zc - fees);
    const call = blackScholes(100, 100, T, Math.log(1 + r), 0, vol).call.price;
    const part = call > 0 ? budget / call : 0;

    const perfs = [];
    for (let x = -60; x <= 80; x += 2) perfs.push(x);
    const note = perfs.map(x => ({ x, y: 100 + part * Math.max(x, 0) }));
    const stock = perfs.map(x => ({ x, y: 100 + x }));

    document.getElementById('cpnMetrics').innerHTML = [
      ['Zero-coupon cost', zc.toFixed(1)],
      ['Fees', fees.toFixed(1)],
      ['Option budget', budget.toFixed(1)],
      ['ATM call price', call.toFixed(1)],
      ['Participation', `${Math.round(part * 100)}%`]
    ].map(([l, v]) => `<div class="mini-stat"><span class="mini-stat-label">${l}</span><span class="mini-stat-value">${v}</span></div>`).join('');

    if (charts.cpn) {
      charts.cpn.data.datasets[0].data = note;
      charts.cpn.data.datasets[0].label = `Protected note (${Math.round(part * 100)}% participation)`;
      charts.cpn.data.datasets[1].data = stock;
      charts.cpn.update();
      return;
    }
    charts.cpn = new Chart(document.getElementById('cpnChart'), {
      type: 'line',
      data: {
        datasets: [
          { label: 'Protected note', data: note, borderColor: COLORS.indigo, backgroundColor: 'rgba(28,95,174,0.08)', fill: 'origin', borderWidth: 3, pointRadius: 0 },
          { label: 'Holding the stock', data: stock, borderColor: COLORS.slate, borderDash: [6, 5], borderWidth: 2, pointRadius: 0 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false, animation: { duration: 400 },
        interaction: { intersect: false, mode: 'index' },
        plugins: { legend: { position: 'top' } },
        scales: Object.assign(baseScales('Underlying performance at maturity (%)', 'Redemption'), { y: { min: 30, grid: { color: 'rgba(148,163,184,0.15)' }, title: { display: true, text: 'Redemption' } } })
      }
    });
  }

  // Path simulator
  const pathStats = { n: 0, touched: 0 };
  function gaussian() {
    let u = 0, v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function simulatePath() {
    if (typeof Chart === 'undefined') return;
    const vol = +document.getElementById('pathSimVol').value / 100;
    const steps = 252 * 3, dt = 1 / 252, r = 0.03;
    let S = 100, min = 100;
    const pts = [{ x: 0, y: 100 }];
    for (let i = 1; i <= steps; i++) {
      S *= Math.exp((r - 0.5 * vol * vol) * dt + vol * Math.sqrt(dt) * gaussian());
      min = Math.min(min, S);
      if (i % 3 === 0 || i === steps) pts.push({ x: +(i / 252).toFixed(3), y: +S.toFixed(2) });
    }
    const touched = min <= 60;
    pathStats.n++;
    if (touched) pathStats.touched++;
    const finalLvl = S;
    let outcome;
    if (!touched) outcome = 'Barrier never touched: <strong>100% of capital back</strong> plus the coupons.';
    else if (finalLvl >= 100) outcome = 'Barrier touched, but the stock recovered above 100: <strong>100% of capital back</strong>.';
    else outcome = `Barrier touched and the stock ended below 100: <strong>the investor gets ${finalLvl.toFixed(0)}%</strong>, the same loss as the stock.`;

    document.getElementById('pathSimResult').innerHTML =
      `Final level <strong>${finalLvl.toFixed(1)}</strong>, lowest point <strong>${min.toFixed(1)}</strong>. ${outcome}
       <br><span class="text-muted">Paths simulated: ${pathStats.n} · barrier touched ${pathStats.touched} times (${Math.round(pathStats.touched / pathStats.n * 100)}%).</span>`;

    const color = touched ? COLORS.rose : COLORS.indigo;
    const ds = { label: 'Stock path', data: pts, borderColor: color, borderWidth: 2, pointRadius: 0, tension: 0 };
    const barrier = { label: 'Barrier 60', data: [{ x: 0, y: 60 }, { x: 3, y: 60 }], borderColor: COLORS.rose, borderDash: [6, 5], borderWidth: 1.5, pointRadius: 0 };
    const strike = { label: 'Strike 100', data: [{ x: 0, y: 100 }, { x: 3, y: 100 }], borderColor: COLORS.slate, borderDash: [3, 4], borderWidth: 1.5, pointRadius: 0 };

    if (charts.path) charts.path.destroy();
    charts.path = new Chart(document.getElementById('pathSimChart'), {
      type: 'line',
      data: { datasets: [ds, barrier, strike] },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: reduceMotion ? false : {
          x: { type: 'number', easing: 'linear', duration: 6, from: NaN, delay: ctx => ctx.type === 'data' && ctx.datasetIndex === 0 ? ctx.index * 6 : 0 },
          y: { type: 'number', easing: 'linear', duration: 6, from: ctx => ctx.index ? ctx.chart.getDatasetMeta(ctx.datasetIndex).data[ctx.index - 1]?.getProps(['y'], true).y : ctx.chart.scales.y.getPixelForValue(100), delay: ctx => ctx.type === 'data' && ctx.datasetIndex === 0 ? ctx.index * 6 : 0 }
        },
        plugins: { legend: { position: 'top' }, tooltip: { enabled: false } },
        scales: Object.assign(baseScales('Years', 'Stock level'), { x: { type: 'linear', min: 0, max: 3, title: { display: true, text: 'Years' }, grid: { color: 'rgba(148,163,184,0.15)' } } })
      }
    });
  }

  function initSmile() {
    if (charts.smile || typeof Chart === 'undefined') return;
    const pts = [], flat = [];
    for (let k = 60; k <= 140; k += 5) {
      const m = (100 - k) / 100;
      pts.push({ x: k, y: +(19 + 22 * m + 18 * m * m).toFixed(2) });
      flat.push({ x: k, y: 20 });
    }
    charts.smile = new Chart(document.getElementById('smileChart'), {
      type: 'line',
      data: {
        datasets: [
          { label: 'Market implied volatility (skew)', data: pts, borderColor: COLORS.pink, backgroundColor: 'rgba(214,38,46,0.08)', fill: 'origin', borderWidth: 3, pointRadius: 3, tension: 0.35 },
          { label: 'Black-Scholes (one volatility)', data: flat, borderColor: COLORS.slate, borderDash: [6, 5], borderWidth: 2, pointRadius: 0 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'top' }, tooltip: { callbacks: { label: c => `${c.dataset.label}: ${c.parsed.y.toFixed(1)}%` } } },
        scales: Object.assign(baseScales('Strike (% of spot)', 'Implied volatility (%)'), { y: { min: 10, title: { display: true, text: 'Implied volatility (%)' }, grid: { color: 'rgba(148,163,184,0.15)' } } })
      }
    });
  }

  function initLearnWidgets(section) {
    if (section === 'building-blocks' && !charts.cpn) cpnUpdate();
    if (section === 'key-terms') initSmile();
    if (section === 'path-dependency' && !charts.path) simulatePath();
  }

  // ------------------------------------------
  // QUIZ HOOKS (called from script.js)
  // ------------------------------------------
  let streak = 0;

  function setStreakUi() {
    const el = document.getElementById('quizStreak');
    if (!el) return;
    el.querySelector('span').textContent = streak;
    el.classList.toggle('hot', streak >= 3);
    el.classList.remove('hot'); void el.offsetWidth;
    if (streak >= 2) el.classList.add('hot');
  }

  window.SP = {
    progress() { return { instruments: P.instruments.slice(), products: P.products.slice(), last: P.lastStation || null }; },
    onQuizStart() { streak = 0; setStreakUi(); },
    onQuizAnswer(correct) {
      if (!correct) { streak = 0; setStreakUi(); return 0; }
      streak++;
      P.quizCorrect++;
      if (streak > P.bestStreak) P.bestStreak = streak;
      setStreakUi();
      const xp = Math.min(30, 10 + (streak - 1) * 2);
      if (streak === 5) toast('flame', '5 in a row!', 'Streak bonus: each answer is now worth more XP.');
      return addXp(xp);
    },
    onQuizComplete(score, total) {
      P.quizzes++;
      const scaled = Math.round(score / total * 10);
      if (P.bestScore === null || scaled > P.bestScore) P.bestScore = scaled;
      if (score === total) P.perfect++;
      save();
      addXp(20);
      if (score / total >= 0.8) confetti(score === total ? 220 : 120);
    },
    toast, confetti, addXp
  };

  // ------------------------------------------
  // GUESS THE PAYOFF GAME
  // ------------------------------------------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const SHAPES = [
    { id: 'call', name: 'Long Call', f: S => Math.max(S - 100, 0) },
    { id: 'put', name: 'Long Put', f: S => Math.max(100 - S, 0) },
    { id: 'short-put', name: 'Short Put', f: S => -Math.max(100 - S, 0) },
    { id: 'covered-call', name: 'Covered Call', f: S => Math.min(S, 110) - 100 },
    { id: 'protective-put', name: 'Protective Put', f: S => Math.max(S, 95) - 100 },
    { id: 'bull-call-spread', name: 'Bull Call Spread', f: S => clamp(S - 90, 0, 20) },
    { id: 'bear-put-spread', name: 'Bear Put Spread', f: S => clamp(110 - S, 0, 20) },
    { id: 'straddle', name: 'Long Straddle', f: S => Math.abs(S - 100) },
    { id: 'strangle', name: 'Long Strangle', f: S => Math.max(90 - S, 0) + Math.max(S - 110, 0) },
    { id: 'short-straddle', name: 'Short Straddle', f: S => -Math.abs(S - 100) },
    { id: 'butterfly', name: 'Butterfly', f: S => Math.max(0, 15 - Math.abs(S - 100)) },
    { id: 'collar', name: 'Collar', f: S => clamp(S, 90, 115) - 100 },
    { id: 'risk-reversal', name: 'Risk Reversal', f: S => Math.max(S - 110, 0) - Math.max(90 - S, 0) },
    { id: 'digital-call', name: 'Digital Call', f: S => (S >= 100 ? 15 : 0), stepped: true },
    { id: 'digital-put', name: 'Digital Put', f: S => (S < 100 ? 15 : 0), stepped: true }
  ];
  const game = { rounds: [], i: 0, score: 0, answered: false, t0: 0 };

  function shuffle(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }

  window.startPayoffGame = function () {
    game.rounds = shuffle(SHAPES).slice(0, 10);
    game.i = 0; game.score = 0;
    document.getElementById('quizStart').classList.add('hidden');
    document.getElementById('quizResults').classList.add('hidden');
    document.getElementById('quizActive').classList.add('hidden');
    document.getElementById('gamePanel').classList.remove('hidden');
    renderGameRound();
  };

  window.quitPayoffGame = function () {
    document.getElementById('gamePanel').classList.add('hidden');
    document.getElementById('quizStart').classList.remove('hidden');
    if (charts.game) { charts.game.destroy(); charts.game = null; }
  };

  function renderGameRound() {
    const shape = game.rounds[game.i];
    game.answered = false;
    game.t0 = performance.now();
    document.getElementById('gameRound').textContent = `${game.i + 1} / ${game.rounds.length}`;
    document.getElementById('gameProgress').style.width = `${(game.i + 1) / game.rounds.length * 100}%`;
    document.getElementById('gameScore').textContent = game.score;
    document.getElementById('gameFeedback').innerHTML = '';
    const nextBtn = document.getElementById('gameNextBtn');
    nextBtn.disabled = true;
    nextBtn.textContent = game.i === game.rounds.length - 1 ? 'See score' : 'Next';

    const pts = [];
    for (let S = 60; S <= 140; S += shape.stepped ? 0.5 : 1) pts.push({ x: S, y: shape.f(S) });
    if (charts.game) charts.game.destroy();
    charts.game = new Chart(document.getElementById('gameChart'), {
      type: 'line',
      data: {
        datasets: [
          { data: pts, borderColor: COLORS.violet, backgroundColor: 'rgba(122,62,160,0.1)', fill: 'origin', borderWidth: 3.5, pointRadius: 0, tension: 0 },
          { data: [{ x: 60, y: 0 }, { x: 140, y: 0 }], borderColor: COLORS.slate, borderWidth: 1, pointRadius: 0, borderDash: [4, 4] }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        animation: reduceMotion ? false : { duration: 900, easing: 'easeOutQuart' },
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: {
          x: { type: 'linear', min: 60, max: 140, title: { display: true, text: 'Underlying at maturity' }, grid: { color: 'rgba(148,163,184,0.15)' } },
          y: { suggestedMin: -25, suggestedMax: 25, title: { display: true, text: 'Payoff' }, grid: { color: 'rgba(148,163,184,0.15)' } }
        }
      }
    });

    const others = shuffle(SHAPES.filter(s => s.id !== shape.id)).slice(0, 3);
    const choices = shuffle([shape, ...others]);
    const box = document.getElementById('gameChoices');
    box.innerHTML = choices.map((c, i) => `<button class="quiz-choice" data-letter="${'ABCD'[i]}" data-id="${c.id}">${c.name}</button>`).join('');
    box.querySelectorAll('.quiz-choice').forEach(btn => btn.addEventListener('click', () => answerGame(btn, shape)));
  }

  function answerGame(btn, shape) {
    if (game.answered) return;
    game.answered = true;
    const ok = btn.dataset.id === shape.id;
    const secs = (performance.now() - game.t0) / 1000;
    const pts = ok ? 50 + Math.round(50 * Math.max(0, 1 - secs / 12)) : 0;
    game.score += pts;
    document.querySelectorAll('#gameChoices .quiz-choice').forEach(b => {
      b.disabled = true;
      if (b.dataset.id === shape.id) b.classList.add('correct');
    });
    if (!ok) {
      btn.classList.add('incorrect');
      const panel = document.getElementById('gamePanel');
      panel.classList.remove('shake'); void panel.offsetWidth; panel.classList.add('shake');
    }
    document.getElementById('gameScore').textContent = game.score;
    document.getElementById('gameFeedback').innerHTML = `
      <div class="quiz-explanation">
        <h3>${ok ? `Correct! <span class="xp-gain">+${pts} pts</span>` : `It was a ${shape.name}`}</h3>
        <a class="quiz-learn-more" href="#instrument-${shape.id}">Open the ${shape.name} fiche <i data-lucide="arrow-right"></i></a>
      </div>`;
    refreshIcons();
    document.getElementById('gameNextBtn').disabled = false;
  }

  window.nextGameRound = function () {
    if (!game.answered) return;
    if (game.i < game.rounds.length - 1) {
      game.i++;
      renderGameRound();
      return;
    }
    const best = game.score > P.gameBest;
    if (best) P.gameBest = game.score;
    save();
    const xp = addXp(Math.round(game.score / 10));
    document.getElementById('gameChoices').innerHTML = '';
    document.getElementById('gameFeedback').innerHTML = `
      <div class="results-summary mt-3">
        <div class="score-circle"><span class="score-number">${game.score}</span><span class="score-label">pts</span></div>
        <h2>${game.score >= 800 ? 'Payoff master!' : game.score >= 500 ? 'Nice eye!' : 'Keep practising!'}</h2>
        <p>${best ? 'New personal best. ' : ''}+${xp} XP earned.</p>
        <div class="results-actions mt-3">
          <button class="btn btn-primary" onclick="startPayoffGame()"><i data-lucide="rotate-ccw"></i> Play again</button>
          <button class="btn btn-secondary" onclick="quitPayoffGame()">Back to quizzes</button>
        </div>
      </div>`;
    refreshIcons();
    document.getElementById('gameNextBtn').disabled = true;
    if (game.score >= 600) confetti(180);
    updateXpUi();
  };

  // ------------------------------------------
  // FLASHCARDS
  // ------------------------------------------
  const flash = { deck: [], i: 0 };

  function buildDeck() {
    if (typeof GLOSSARY === 'undefined') return;
    const unknown = GLOSSARY.filter(g => !P.flashKnown.includes(g.term));
    flash.deck = shuffle(unknown.length ? unknown : GLOSSARY);
    flash.i = 0;
  }

  function showFlash() {
    const card = document.getElementById('flashcard');
    if (!card || !flash.deck.length) return;
    card.classList.remove('flipped');
    const item = flash.deck[flash.i % flash.deck.length];
    setTimeout(() => {
      document.getElementById('flashTerm').textContent = item.term;
      document.getElementById('flashDef').textContent = item.definition;
    }, card.classList.contains('flipped') ? 250 : 0);
    const total = typeof GLOSSARY !== 'undefined' ? GLOSSARY.length : 0;
    document.getElementById('flashProgress').textContent = `Card ${flash.i % flash.deck.length + 1} of ${flash.deck.length} · ${P.flashKnown.length} / ${total} known`;
  }

  function initFlashcards() {
    const card = document.getElementById('flashcard');
    if (!card) return;
    buildDeck();
    showFlash();
    const flip = () => card.classList.toggle('flipped');
    card.addEventListener('click', flip);
    card.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } });
    const advance = () => {
      card.classList.remove('flipped');
      setTimeout(() => { flash.i++; if (flash.i >= flash.deck.length) buildDeck(); showFlash(); }, 300);
    };
    document.getElementById('flashKnow').addEventListener('click', () => {
      const item = flash.deck[flash.i % flash.deck.length];
      if (addUnique('flashKnown', item.term)) addXp(3);
      advance();
    });
    document.getElementById('flashAgain').addEventListener('click', advance);
    document.getElementById('flashShuffle').addEventListener('click', () => { buildDeck(); showFlash(); });
  }

  // ------------------------------------------
  // PAGE TRACKING
  // ------------------------------------------
  function onPageChange(detail) {
    const page = detail.page || '';
    if (detail.instrument) { P.lastStation = detail.instrument; if (addUnique('instruments', detail.instrument)) addXp(5, true); }
    if (detail.product && addUnique('products', detail.product)) addXp(5, true);
    if (page === 'learn') {
      const active = document.querySelector('#page-learn .learn-nav-btn.active');
      if (active) visitLesson(active.dataset.section);
    }
    if (page === 'home') renderJourney();
    save();
    checkBadges();
    observeReveals();
    refreshIcons();
  }

  function visitLesson(section) {
    if (addUnique('lessons', section)) { save(); checkBadges(); }
    // Charts need the section visible to size correctly
    requestAnimationFrame(() => initLearnWidgets(section));
  }

  // ------------------------------------------
  // INIT
  // ------------------------------------------
  function init() {
    refreshIcons();
    new MutationObserver(refreshIcons).observe(document.body, { childList: true, subtree: true });

    const nav = document.querySelector('.main-nav');
    const onScroll = () => nav && nav.classList.toggle('scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    initReveal();
    updateXpUi();
    renderJourney();
    renderQuickChecks();
    markLessonsDone();
    initFlashcards();

    document.querySelectorAll('#page-learn .learn-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => visitLesson(btn.dataset.section));
    });

    ['cpnRate', 'cpnMat', 'cpnVol'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', cpnUpdate);
    });
    const simBtn = document.getElementById('pathSimBtn');
    if (simBtn) simBtn.addEventListener('click', simulatePath);
    const vol = document.getElementById('pathSimVol');
    if (vol) vol.addEventListener('input', () => { document.getElementById('pathSimVolVal').textContent = `${vol.value}%`; });

    document.addEventListener('pagechange', e => onPageChange(e.detail || {}));

    // The initial navigateTo ran before this script loaded
    const hash = location.hash.replace('#', '') || 'home';
    const detail = { page: hash };
    if (hash.startsWith('instrument-')) detail.instrument = hash.replace('instrument-', '');
    if (hash.startsWith('product-')) detail.product = hash.replace('product-', '');
    onPageChange(detail);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
