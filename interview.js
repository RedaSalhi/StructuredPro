// ============================================
// INTERVIEW PREP
// Question browser with self-grading, and a timed mock interview.
// Progress is stored in localStorage (sp-interview-v1).
// ============================================

(function () {
  if (typeof INTERVIEW_QUESTIONS === 'undefined') return;

  const STORE_KEY = 'sp-interview-v1';
  const MOCK_SIZE = 5;
  const MOCK_SECONDS = 120;

  // Stable id from the question text, so adding questions later keeps progress
  function hashId(text) {
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
    return 'q' + (h >>> 0).toString(36);
  }
  const QUESTIONS = INTERVIEW_QUESTIONS.map(q => Object.assign({ id: hashId(q.q) }, q));

  let S;
  try { S = Object.assign({ known: [], review: [], bestMock: null }, JSON.parse(localStorage.getItem(STORE_KEY) || '{}')); }
  catch (e) { S = { known: [], review: [], bestMock: null }; }
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } };

  const filters = { topic: '', level: '', status: '', search: '' };
  const opened = new Set();

  function status(id) {
    if (S.known.includes(id)) return 'known';
    if (S.review.includes(id)) return 'review';
    return 'new';
  }

  function setStatus(id, value) {
    const wasKnown = S.known.includes(id);
    S.known = S.known.filter(x => x !== id);
    S.review = S.review.filter(x => x !== id);
    if (value === 'known') S.known.push(id);
    if (value === 'review') S.review.push(id);
    save();
    if (value === 'known' && !wasKnown && window.SP) SP.addXp(5);
    updateHud();
  }

  function linkFor(q) {
    if (!q.link) return null;
    const inst = typeof INSTRUMENTS !== 'undefined' && INSTRUMENTS.find(i => i.id === q.link);
    if (inst) return { href: `#instrument-${inst.id}`, name: inst.name };
    const prod = typeof PRODUCTS !== 'undefined' && PRODUCTS.find(p => p.id === q.link);
    if (prod) return { href: `#product-${prod.id}`, name: prod.name };
    return null;
  }

  function levelDots(level) {
    return `<span class="iv-level" title="Level ${level}">${[1, 2, 3].map(n => `<i class="${n <= level ? 'on' : ''}"></i>`).join('')}</span>`;
  }

  function math(el) {
    if (typeof renderInlineMath === 'function') renderInlineMath(el);
  }

  // ------------------------------------------
  // BROWSER
  // ------------------------------------------
  function updateHud() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('ivTotal', QUESTIONS.length);
    set('ivKnown', S.known.length);
    set('ivReview', S.review.length);
    set('ivBestMock', S.bestMock === null ? '–' : `${S.bestMock}/${MOCK_SIZE * 2}`);
  }

  function renderTopics() {
    const box = document.getElementById('ivTopics');
    const chips = [['', 'All', QUESTIONS.length, 'layers']].concat(
      Object.entries(INTERVIEW_TOPICS).map(([k, t]) => [k, t.name, QUESTIONS.filter(q => q.topic === k).length, t.icon])
    );
    box.innerHTML = chips.map(([k, name, n, icon]) =>
      `<button class="topic-chip ${filters.topic === k ? 'active' : ''}" data-topic="${k}"><i data-lucide="${icon}"></i>${name} <span>${n}</span></button>`
    ).join('');
    box.querySelectorAll('.topic-chip').forEach(b => b.addEventListener('click', () => {
      filters.topic = b.dataset.topic;
      renderTopics();
      renderList();
    }));
  }

  function filtered() {
    const q = filters.search.trim().toLowerCase();
    return QUESTIONS.filter(item =>
      (!filters.topic || item.topic === filters.topic) &&
      (!filters.level || item.level === +filters.level) &&
      (!filters.status || status(item.id) === filters.status) &&
      (!q || (item.q + ' ' + item.a).toLowerCase().includes(q))
    );
  }

  function cardHtml(item, i) {
    const st = status(item.id);
    const link = linkFor(item);
    const topic = INTERVIEW_TOPICS[item.topic];
    const src = INTERVIEW_SOURCES[item.source];
    return `
      <article class="iv-card ${st} ${opened.has(item.id) ? 'open' : ''}" data-id="${item.id}" style="animation-delay:${Math.min(i, 10) * 30}ms">
        <div class="iv-meta">
          <span class="iv-topic"><i data-lucide="${topic.icon}"></i>${topic.name}</span>
          ${levelDots(item.level)}
          <span>${src ? src.name : ''}</span>
          <span class="iv-status ${st}">${st === 'known' ? 'I knew it' : st === 'review' ? 'To review' : ''}</span>
        </div>
        <div class="iv-q">${item.q}</div>
        <div class="iv-answer"><div><div class="iv-answer-inner">${item.a}</div></div></div>
        <div class="iv-actions">
          <button class="btn btn-primary btn-sm iv-toggle">${opened.has(item.id) ? 'Hide answer' : 'Show answer'}</button>
          <button class="btn btn-secondary btn-sm btn-know ${st === 'known' ? 'active-known' : ''}"><i data-lucide="thumbs-up"></i> I knew it</button>
          <button class="btn btn-secondary btn-sm btn-review ${st === 'review' ? 'active-review' : ''}"><i data-lucide="bookmark"></i> Review later</button>
          ${link ? `<a class="iv-study" href="${link.href}">Study: ${link.name} <i data-lucide="arrow-right"></i></a>` : ''}
        </div>
      </article>`;
  }

  function renderList() {
    const list = document.getElementById('ivList');
    const items = filtered();
    list.innerHTML = items.length
      ? items.map(cardHtml).join('')
      : '<div class="iv-empty">No question matches these filters.</div>';
    math(list);

    list.querySelectorAll('.iv-card').forEach(card => {
      const id = card.dataset.id;
      card.querySelector('.iv-toggle').addEventListener('click', e => {
        const open = !card.classList.contains('open');
        card.classList.toggle('open', open);
        open ? opened.add(id) : opened.delete(id);
        e.currentTarget.textContent = open ? 'Hide answer' : 'Show answer';
      });
      card.querySelector('.btn-know').addEventListener('click', () => {
        setStatus(id, status(id) === 'known' ? 'new' : 'known');
        refreshCard(card);
      });
      card.querySelector('.btn-review').addEventListener('click', () => {
        setStatus(id, status(id) === 'review' ? 'new' : 'review');
        refreshCard(card);
      });
    });
  }

  // Update one card in place (keeps the list order and the open answer)
  function refreshCard(card) {
    const id = card.dataset.id;
    const st = status(id);
    card.classList.remove('known', 'review', 'new');
    card.classList.add(st);
    card.querySelector('.iv-status').className = `iv-status ${st}`;
    card.querySelector('.iv-status').textContent = st === 'known' ? 'I knew it' : st === 'review' ? 'To review' : '';
    card.querySelector('.btn-know').classList.toggle('active-known', st === 'known');
    card.querySelector('.btn-review').classList.toggle('active-review', st === 'review');
  }

  // ------------------------------------------
  // MOCK INTERVIEW
  // ------------------------------------------
  const mock = { items: [], i: 0, score: 0, timer: null, left: 0, revealed: false };

  function shuffle(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }

  function startMock() {
    const topic = document.getElementById('ivMockTopic').value;
    const pool = QUESTIONS.filter(q => !topic || q.topic === topic);
    // Questions to review come first, then the ones never seen
    const ordered = shuffle(pool).sort((a, b) => rank(a) - rank(b));
    mock.items = ordered.slice(0, Math.min(MOCK_SIZE, pool.length));
    mock.i = 0;
    mock.score = 0;
    document.getElementById('ivBrowse').classList.add('hidden');
    document.querySelector('.iv-mock-card').classList.add('hidden');
    document.getElementById('ivMockPanel').classList.remove('hidden');
    renderMockRound();
    document.getElementById('ivMockPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function rank(q) {
    const st = status(q.id);
    return st === 'review' ? 0 : st === 'new' ? 1 : 2;
  }

  function stopTimer() {
    clearInterval(mock.timer);
    mock.timer = null;
  }

  function quitMock() {
    stopTimer();
    document.getElementById('ivMockPanel').classList.add('hidden');
    document.getElementById('ivBrowse').classList.remove('hidden');
    document.querySelector('.iv-mock-card').classList.remove('hidden');
    renderList();
  }

  function setTimerText() {
    const el = document.getElementById('ivTimer');
    const m = Math.floor(mock.left / 60), s = mock.left % 60;
    el.querySelector('span').textContent = `${m}:${String(s).padStart(2, '0')}`;
    el.classList.toggle('low', mock.left <= 20 && !mock.revealed);
  }

  function renderMockRound() {
    const item = mock.items[mock.i];
    const topic = INTERVIEW_TOPICS[item.topic];
    mock.revealed = false;
    document.getElementById('ivMockRound').textContent = `${mock.i + 1} / ${mock.items.length}`;
    document.getElementById('ivMockProgress').style.width = `${(mock.i + 1) / mock.items.length * 100}%`;
    document.getElementById('ivMockControls').classList.remove('hidden');
    const body = document.getElementById('ivMockBody');
    body.innerHTML = `
      <div class="iv-meta"><span class="iv-topic"><i data-lucide="${topic.icon}"></i>${topic.name}</span>${levelDots(item.level)}</div>
      <div class="iv-mock-q">${item.q}</div>
      <div class="iv-mock-hint"><i data-lucide="mic"></i> Answer out loud as if the interviewer were in front of you, then reveal the model answer.</div>`;
    math(body);

    stopTimer();
    mock.left = MOCK_SECONDS;
    setTimerText();
    mock.timer = setInterval(() => {
      mock.left--;
      setTimerText();
      if (mock.left <= 0) { stopTimer(); reveal(); }
    }, 1000);
  }

  function reveal() {
    if (mock.revealed) return;
    mock.revealed = true;
    stopTimer();
    setTimerText();
    const item = mock.items[mock.i];
    const link = linkFor(item);
    document.getElementById('ivMockControls').classList.add('hidden');
    const body = document.getElementById('ivMockBody');
    body.querySelector('.iv-mock-hint').outerHTML = `
      <div class="iv-answer-inner">${item.a}</div>
      ${link ? `<a class="iv-study" style="margin:0 0 var(--space-md)" href="${link.href}" target="_self">Study: ${link.name} <i data-lucide="arrow-right"></i></a>` : ''}
      <p class="text-muted">How did you do?</p>
      <div class="iv-grade">
        <button class="btn btn-secondary" data-g="0"><i data-lucide="circle-x"></i> Missed it</button>
        <button class="btn btn-secondary" data-g="1"><i data-lucide="circle-dot"></i> Partly</button>
        <button class="btn btn-primary" data-g="2"><i data-lucide="circle-check"></i> Nailed it</button>
      </div>`;
    math(body);
    body.querySelectorAll('.iv-grade .btn').forEach(b => b.addEventListener('click', () => grade(+b.dataset.g)));
  }

  function grade(points) {
    const item = mock.items[mock.i];
    mock.score += points;
    setStatus(item.id, points === 2 ? 'known' : 'review');
    if (mock.i < mock.items.length - 1) {
      mock.i++;
      renderMockRound();
    } else {
      finishMock();
    }
  }

  function finishMock() {
    const max = mock.items.length * 2;
    if (mock.items.length === MOCK_SIZE && (S.bestMock === null || mock.score > S.bestMock)) S.bestMock = mock.score;
    save();
    updateHud();
    const xp = window.SP ? SP.addXp(mock.score * 4) : 0;
    if (window.SP && mock.score >= max * 0.8) SP.confetti(160);
    const msg = mock.score >= max * 0.8 ? 'Ready for the desk!' : mock.score >= max * 0.5 ? 'Good, keep practising' : 'Review the flagged questions';
    document.getElementById('ivMockBody').innerHTML = `
      <div class="results-summary mt-3">
        <div class="score-circle"><span class="score-number">${mock.score}</span><span class="score-label">/ ${max}</span></div>
        <h2>${msg}</h2>
        <p>Questions you did not nail are now marked "To review" and will come first in the next mock.${xp ? ` +${xp} XP.` : ''}</p>
        <div class="results-actions mt-3">
          <button class="btn btn-primary" id="ivAgain"><i data-lucide="rotate-ccw"></i> New mock</button>
          <button class="btn btn-secondary" id="ivBack">Back to the questions</button>
        </div>
      </div>`;
    document.getElementById('ivMockControls').classList.add('hidden');
    document.getElementById('ivAgain').addEventListener('click', startMock);
    document.getElementById('ivBack').addEventListener('click', quitMock);
  }

  // ------------------------------------------
  // INIT
  // ------------------------------------------
  function init() {
    if (!document.getElementById('ivList')) return;

    const topicSel = document.getElementById('ivMockTopic');
    Object.entries(INTERVIEW_TOPICS).forEach(([k, t]) => {
      topicSel.insertAdjacentHTML('beforeend', `<option value="${k}">${t.name}</option>`);
    });

    document.getElementById('ivSources').innerHTML = Object.values(INTERVIEW_SOURCES)
      .filter(s => s.url)
      .map(s => `<li><a href="${s.url}" target="_blank" rel="noopener">${s.name}</a></li>`)
      .join('');

    document.getElementById('ivSearch').addEventListener('input', e => { filters.search = e.target.value; renderList(); });
    document.getElementById('ivLevel').addEventListener('change', e => { filters.level = e.target.value; renderList(); });
    document.getElementById('ivStatus').addEventListener('change', e => { filters.status = e.target.value; renderList(); });
    document.getElementById('ivMockBtn').addEventListener('click', startMock);
    document.getElementById('ivMockQuit').addEventListener('click', quitMock);
    document.getElementById('ivMockReveal').addEventListener('click', reveal);

    // Leaving the page stops the timer
    document.addEventListener('pagechange', e => {
      if (e.detail && e.detail.page !== 'interview' && mock.timer) quitMock();
    });

    // Round cards jump to a topic in the browser
    document.querySelectorAll('[data-iv-topic]').forEach(btn => btn.addEventListener('click', () => {
      filters.topic = btn.dataset.ivTopic;
      renderTopics();
      renderList();
      document.getElementById('ivBrowse').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));

    updateHud();
    renderTopics();
    renderList();
  }

  window.startMockInterview = function () {
    if (document.getElementById('ivMockPanel').classList.contains('hidden')) startMock();
  };
  window.getInterviewProgress = () => ({ known: S.known.length, total: QUESTIONS.length });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
