// ============================================
// HOME · FEATURE SHOWCASE
// Live previews of each part of the site, built from the real data:
// a course figure, a mini pricer, a product payoff, an interview
// question and a quiz question.
// ============================================

(function () {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const typeset = el => {
    if (el && typeof renderMathInElement !== 'undefined') {
      renderMathInElement(el, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false });
    }
  };
  const icons = () => { if (typeof lucide !== 'undefined') lucide.createIcons({ attrs: { 'stroke-width': 2 } }); };
  const r1 = v => Math.round(v * 10) / 10;

  // ---------- course lines + live figure ----------
  function courseTile() {
    const box = $('bentoLines');
    const parts = window.CourseProgress && CourseProgress.parts;
    if (box && parts && typeof COURSE !== 'undefined') {
      box.innerHTML = Object.keys(parts).map(k => {
        const p = parts[k];
        const n = COURSE.filter(m => String(m.part) === k).reduce((a, m) => a + m.lessons.length, 0);
        return `<a class="bento-line${p.light ? ' on-light' : ''}" href="#course" style="--c:${p.c}"><b>${p.roman}</b>${esc(p.name)}<span>${n}</span></a>`;
      }).join('');
    }
    const fig = document.querySelector('.bento-demo [data-fig]');
    if (fig && window.CourseFigs) CourseFigs.mount(fig, typeset);
  }

  // ---------- product payoff: reverse convertible ----------
  function payoffTile() {
    const box = $('bentoPayoff');
    if (!box) return;
    const W = 320, H = 150, l = 34, r = 12, t = 14, b = 26, cpn = 8;
    const X = s => l + (s - 40) / (140 - 40) * (W - l - r);
    const Y = v => H - b - (v - 30) / (120 - 30) * (H - t - b);
    const pay = s => (s >= 100 ? 100 + cpn : s + cpn);
    const pts = [40, 100, 140].map(s => `${r1(X(s))},${r1(Y(pay(s)))}`).join(' ');
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="bento-svg" role="img" aria-label="Reverse convertible payoff">
      <line class="g" x1="${l}" x2="${W - r}" y1="${Y(100)}" y2="${Y(100)}"/>
      <line class="k" x1="${l}" x2="${W - r}" y1="${H - b}" y2="${H - b}"/>
      <line class="k" x1="${l}" x2="${l}" y1="${t - 4}" y2="${H - b}"/>
      <line class="d" x1="${X(40)}" y1="${Y(40)}" x2="${X(120)}" y2="${Y(120)}"/>
      <polyline class="a" points="${pts}"/>
      <circle class="fa" cx="${X(100)}" cy="${Y(108)}" r="4.5"/>
      <text x="${l - 6}" y="${Y(100) + 4}" text-anchor="end">100</text>
      <text x="${X(100)}" y="${H - 8}" text-anchor="middle">strike</text>
      <text x="${W - r}" y="${H - 8}" text-anchor="end">final level</text>
      <text x="${X(100)}" y="${Y(108) - 12}" text-anchor="middle" class="b">100 + coupon</text>
      <text x="${X(66)}" y="${Y(66 + cpn) - 12}" text-anchor="middle" class="b">short put</text>
    </svg>`;
  }

  // ---------- mini pricer ----------
  function pricerTile() {
    const box = $('bentoPricer');
    if (!box || typeof blackScholes !== 'function') return;
    box.innerHTML = `
      <div class="bento-readout">
        <div><span>Call price</span><b id="bpPrice">—</b></div>
        <div><span>Delta</span><b id="bpDelta">—</b></div>
        <div><span>Vega</span><b id="bpVega">—</b></div>
      </div>
      <div class="bento-mini" id="bpChart" aria-hidden="true"></div>
      <label class="bento-range"><span>Spot <b id="bpSv">100</b></span><input type="range" id="bpS" min="60" max="140" step="1" value="100"></label>
      <label class="bento-range"><span>Volatility <b id="bpVv">20%</b></span><input type="range" id="bpV" min="5" max="60" step="1" value="20"></label>
      <p class="bento-small">Strike 100, one year, rate 2%.</p>`;
    const K = 100, T = 1, r = 0.02;
    const draw = () => {
      const S = +$('bpS').value, v = +$('bpV').value / 100;
      $('bpSv').textContent = S; $('bpVv').textContent = Math.round(v * 100) + '%';
      const c = blackScholes(S, K, T, r, 0, v).call;
      $('bpPrice').textContent = c.price.toFixed(2);
      $('bpDelta').textContent = c.delta.toFixed(2);
      $('bpVega').textContent = Number.isFinite(c.vega) ? c.vega.toFixed(2) : '—';
      const W = 320, H = 110, l = 6, rr = 6, t = 8, b = 14;
      const X = s => l + (s - 60) / 80 * (W - l - rr);
      const Y = p => H - b - p / 50 * (H - t - b);
      const curve = [], intr = [];
      for (let s = 60; s <= 140; s += 2) {
        curve.push(`${r1(X(s))},${r1(Y(blackScholes(s, K, T, r, 0, v).call.price))}`);
        intr.push(`${r1(X(s))},${r1(Y(Math.max(s - K, 0)))}`);
      }
      $('bpChart').innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="bento-svg">
        <line class="k" x1="${l}" x2="${W - rr}" y1="${H - b}" y2="${H - b}"/>
        <polyline class="d" points="${intr.join(' ')}"/>
        <polyline class="a" points="${curve.join(' ')}"/>
        <line class="g" x1="${X(S)}" x2="${X(S)}" y1="${t}" y2="${H - b}"/>
        <circle class="fa" cx="${X(S)}" cy="${Y(c.price)}" r="5"/>
      </svg>`;
    };
    ['bpS', 'bpV'].forEach(id => $(id).addEventListener('input', draw));
    draw();
  }

  // ---------- interview question ----------
  function interviewTile() {
    const box = $('bentoQA');
    if (!box || typeof INTERVIEW_QUESTIONS === 'undefined') return;
    const pool = INTERVIEW_QUESTIONS.filter(q => q.level <= 2 && q.a && q.a.length < 520);
    let i = Math.floor(Math.random() * pool.length);
    const show = () => {
      const q = pool[i];
      const topic = (typeof INTERVIEW_TOPICS !== 'undefined' && INTERVIEW_TOPICS[q.topic]) ? INTERVIEW_TOPICS[q.topic].name : '';
      box.innerHTML = `
        <p class="bento-q-topic">${esc(topic)} · level ${q.level}</p>
        <p class="bento-q">${q.q}</p>
        <div class="bento-a" hidden>${q.a}</div>
        <div class="bento-qa-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-qa="reveal"><i data-lucide="eye"></i> Show the answer</button>
          <button type="button" class="bento-link" data-qa="next">Another question <i data-lucide="refresh-cw"></i></button>
        </div>`;
      typeset(box);
      icons();
    };
    const tb = $('bentoTopics');
    if (tb && typeof INTERVIEW_TOPICS !== 'undefined') {
      const n = {};
      INTERVIEW_QUESTIONS.forEach(q => { n[q.topic] = (n[q.topic] || 0) + 1; });
      const keys = Object.keys(INTERVIEW_TOPICS).filter(k => n[k]);
      tb.innerHTML = `<p class="bento-small">${keys.length} topics, from Greeks to the fit questions</p><ul>` +
        keys.map(k => `<li><i data-lucide="${esc(INTERVIEW_TOPICS[k].icon)}"></i>${esc(INTERVIEW_TOPICS[k].name)}<b>${n[k]}</b></li>`).join('') + '</ul>';
    }
    box.addEventListener('click', e => {
      const btn = e.target.closest('[data-qa]');
      if (!btn) return;
      if (btn.dataset.qa === 'reveal') {
        const a = box.querySelector('.bento-a');
        a.hidden = !a.hidden;
        btn.innerHTML = a.hidden ? '<i data-lucide="eye"></i> Show the answer' : '<i data-lucide="eye-off"></i> Hide the answer';
        icons();
      } else {
        i = (i + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
        show();
      }
    });
    show();
  }

  // ---------- quiz question ----------
  function quizTile() {
    const box = $('bentoQuiz');
    if (!box || typeof QUIZ_QUESTIONS === 'undefined') return;
    const pool = QUIZ_QUESTIONS.filter(q => Array.isArray(q.choices) && q.choices.length >= 3 && q.question.length < 140 && q.choices.every(c => String(c).length < 90));
    let i = Math.floor(Math.random() * pool.length);
    const show = () => {
      const q = pool[i];
      box.innerHTML = `
        <p class="bento-q">${q.question}</p>
        <div class="bento-choices">${q.choices.map((c, k) => `<button type="button" class="bento-choice" data-k="${k}">${c}</button>`).join('')}</div>
        <p class="bento-verdict" hidden></p>`;
      typeset(box);
    };
    box.addEventListener('click', e => {
      const btn = e.target.closest('.bento-choice');
      if (btn && !btn.disabled) {
        const q = pool[i], k = +btn.dataset.k;
        box.querySelectorAll('.bento-choice').forEach(b => {
          b.disabled = true;
          if (+b.dataset.k === q.correct) b.classList.add('is-right');
        });
        if (k !== q.correct) btn.classList.add('is-wrong');
        const v = box.querySelector('.bento-verdict');
        v.hidden = false;
        v.innerHTML = `<b>${k === q.correct ? 'Correct.' : 'Not quite.'}</b> ${q.explanation || ''} <button type="button" class="bento-link" data-next>Next question <i data-lucide="arrow-right"></i></button>`;
        typeset(v);
        icons();
        return;
      }
      if (e.target.closest('[data-next]')) {
        i = (i + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
        show();
      }
    });
    show();
  }

  // ---------- shortcuts ----------
  function actions() {
    document.querySelectorAll('[data-home-action]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.homeAction === 'mock') {
        navigateTo('interview');
        if (typeof startMockInterview === 'function') startMockInterview();
      } else if (b.dataset.homeAction === 'game') {
        navigateTo('quiz');
        if (typeof startPayoffGame === 'function') startPayoffGame();
      }
    }));
  }

  function init() {
    [courseTile, payoffTile, pricerTile, interviewTile, quizTile, actions].forEach(fn => {
      try { fn(); } catch (err) { console.error('Home showcase:', fn.name, err); }
    });
    icons();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
