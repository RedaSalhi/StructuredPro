// ============================================
// DESK COURSE
// A training path in six lines. Each module is a station; inside it,
// lessons are stops on a rail, then interview drills and a checkpoint.
// Content lives in data/course-p*.js, interactive labs in course-labs.js.
// ============================================

(function () {
  const KEY = 'sp-course-v1';
  const PASS = 0.7;

  const PARTS = {
    1: { roman: 'I', name: 'Markets and options', c: '#c91f28' },
    2: { roman: 'II', name: 'Vanilla options', c: '#7a3ea0' },
    3: { roman: 'III', name: 'Exotic options', c: '#e8730f', light: true },
    4: { roman: 'IV', name: 'Volatility modelling', c: '#b5177d' },
    5: { roman: 'V', name: 'Interest rates', c: '#1c5fae' },
    6: { roman: 'VI', name: 'Quant toolkit', c: '#c98a00', light: true }
  };

  const modules = () => (typeof COURSE !== 'undefined' ? COURSE : []);
  const byId = id => modules().find(m => m.id === id);

  // ---------- progress store ----------
  let S = load();
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY)) || {};
      return { done: s.done || {}, drills: s.drills || {}, cp: s.cp || {}, last: s.last || null };
    } catch (e) {
      return { done: {}, drills: {}, cp: {}, last: null };
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode */ }
  }
  const xp = (n, silent) => (window.SP && SP.addXp ? SP.addXp(n, silent) : 0);
  const toast = (...a) => window.SP && SP.toast && SP.toast(...a);

  function moduleStats(m) {
    const read = m.lessons.filter(l => S.done[`${m.id}/${l.id}`]).length;
    const drills = m.drills.filter((d, i) => S.drills[`${m.id}/${i}`] === 'got').length;
    const cp = S.cp[m.id];
    const cleared = !!(cp && cp.best / cp.total >= PASS);
    return { read, drills, cleared, cp };
  }

  function totals() {
    let lessons = 0, read = 0, cleared = 0, drills = 0, minutes = 0;
    modules().forEach(m => {
      const st = moduleStats(m);
      lessons += m.lessons.length; read += st.read; drills += m.drills.length; minutes += m.minutes;
      if (st.cleared) cleared++;
    });
    return { lessons, read, cleared, drills, minutes, modules: modules().length };
  }

  function nextStop() {
    for (const m of modules()) {
      for (const l of m.lessons) if (!S.done[`${m.id}/${l.id}`]) return { m, l };
      if (!moduleStats(m).cleared) return { m, l: { id: 'checkpoint', title: 'Checkpoint' } };
    }
    return null;
  }

  // ---------- math, icons, charts ----------
  function typeset(el) {
    if (!el) return;
    const run = () => {
      if (typeof renderMathInElement === 'undefined') return false;
      renderMathInElement(el, {
        delimiters: [
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false
      });
      return true;
    };
    if (!run()) window.addEventListener('load', run, { once: true });
  }
  function icons() {
    if (typeof lucide !== 'undefined') lucide.createIcons({ attrs: { 'stroke-width': 2 } });
  }
  function clearLabCharts() {
    if (typeof OB === 'undefined') return;
    Object.keys(OB.charts).forEach(k => {
      if (k.startsWith('c_')) { OB.charts[k].destroy(); delete OB.charts[k]; }
    });
  }

  const pill = (p, label) =>
    `<span class="line-pill cpill${p.light ? ' on-light' : ''}" style="--c:${p.c}">${label}</span>`;

  // ---------- page switching (mirrors navigateTo) ----------
  function showPage(hash) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const page = document.getElementById('page-course');
    page.classList.add('active');
    if (typeof state !== 'undefined') state.currentPage = hash;
    if (window.location.hash.replace('#', '') !== hash) window.location.hash = hash;
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === 'course');
    });
    document.dispatchEvent(new CustomEvent('pagechange', { detail: { page: 'course' } }));
    return page;
  }

  window.showCourse = function (hash) {
    const page = showPage(hash);
    clearLabCharts();
    const rest = hash.replace(/^course-?/, '');
    if (!rest) {
      renderMap(page);
      window.scrollTo(0, 0);
      requestAnimationFrame(() => window.scrollTo(0, 0));
      return;
    }
    const [modId, stop] = rest.split('/');
    const m = byId(modId);
    if (!m) { renderMap(page); window.scrollTo(0, 0); return; }
    renderModule(page, m, stop);
  };

  // ============================================
  // THE MAP
  // ============================================
  function renderMap(page) {
    const t = totals();
    const pct = t.lessons ? Math.round(t.read / t.lessons * 100) : 0;
    const next = nextStop();
    const parts = {};
    modules().forEach(m => (parts[m.part] = parts[m.part] || []).push(m));

    page.innerHTML = `
      <div class="page-header course-header">
        <p class="course-kicker">Desk training · interview track</p>
        <h1>Desk Course</h1>
        <p>A market-finance training in six lines, from what a desk does to Dupire, Longstaff-Schwartz and CMS replication. Every lesson keeps the full derivations, with interactive labs you can play with, interview drills with model answers, and a checkpoint to clear each station.</p>
        <dl class="sign-table course-signs">
          <div class="sign-row"><dt>Stations</dt><dd>${t.modules} modules</dd></div>
          <div class="sign-row"><dt>Stops</dt><dd>${t.lessons} lessons</dd></div>
          <div class="sign-row"><dt>Interview drills</dt><dd>${t.drills}</dd></div>
          <div class="sign-row"><dt>Journey time</dt><dd>${Math.round(t.minutes / 60)} h</dd></div>
          <div class="sign-row"><dt>Your progress</dt><dd>${pct}% · ${t.cleared}/${t.modules} cleared</dd></div>
        </dl>
        <div class="course-cta">
          ${next
            ? `<a class="btn btn-primary" href="#course-${next.m.id}/${next.l.id}">${t.read ? 'Continue' : 'Board the first train'} <i data-lucide="arrow-right"></i></a>
               <span class="course-next">Next stop: <strong>${esc(next.l.title)}</strong> · ${esc(next.m.title)}</span>`
            : `<span class="course-next"><strong>Every station cleared.</strong> Revisit any module, or run the drills again before an interview.</span>`}
        </div>
      </div>

      <div class="course-map">
        ${Object.keys(parts).sort().map(k => {
          const p = PARTS[k];
          const ms = parts[k];
          const mins = ms.reduce((a, m) => a + m.minutes, 0);
          return `
          <section class="cline" style="--c:${p.c}" aria-label="Line ${p.roman}: ${p.name}">
            <header class="cline-head">
              <span class="cline-badge${p.light ? ' on-light' : ''}">${p.roman}</span>
              <div>
                <h2>${p.name}</h2>
                <span>${ms.length} module${ms.length > 1 ? 's' : ''} · ${ms.reduce((a, m) => a + m.lessons.length, 0)} lessons · ${mins} min</span>
              </div>
            </header>
            <ol class="cline-track">
              ${ms.map(m => {
                const st = moduleStats(m);
                const cls = [st.cleared ? 'is-cleared' : '', st.read === m.lessons.length ? 'is-read' : '', st.read > 0 ? 'is-started' : ''].join(' ');
                return `
                <li class="cstation ${cls}">
                  <a href="#course-${m.id}">
                    <span class="cstation-dot" aria-hidden="true"></span>
                    <span class="cstation-name">${esc(m.title)}</span>
                    <span class="cstation-meta">${m.lessons.length} lessons · ${m.minutes} min</span>
                    <span class="cstation-state">${st.cleared
                      ? '<i data-lucide="flag"></i> Cleared'
                      : st.read ? `${st.read}/${m.lessons.length} read` : 'Not started'}</span>
                  </a>
                </li>`;
              }).join('')}
            </ol>
          </section>`;
        }).join('')}
      </div>
      <p class="course-source">Adapted and translated from a French desk handbook on equity and rates derivatives, with corrections noted in the text. Formulas render with KaTeX; labs run in your browser.</p>`;
    icons();
  }

  // ============================================
  // A MODULE
  // ============================================
  function renderModule(page, m, stop) {
    const p = PARTS[m.part];
    const stops = [...m.lessons.map(l => l.id), 'drills', 'checkpoint'];
    if (!stops.includes(stop)) {
      const firstUnread = m.lessons.find(l => !S.done[`${m.id}/${l.id}`]);
      stop = firstUnread ? firstUnread.id : m.lessons[0].id;
    }
    const idx = modules().indexOf(m);
    const prevM = modules()[idx - 1], nextM = modules()[idx + 1];
    const st = moduleStats(m);
    const sameModule = page.querySelector(`.course-module[data-module="${m.id}"]`);

    if (!sameModule) {
      page.innerHTML = `
        <div class="course-module" data-module="${m.id}" style="--c:${p.c}">
          <header class="course-head">
            <div class="course-head-rail" aria-hidden="true"><span></span></div>
            <nav class="course-crumbs" aria-label="Breadcrumb">
              <a href="#course"><i data-lucide="map"></i> Desk Course</a>
              <span aria-hidden="true">/</span>
              ${pill(p, `Line ${p.roman} · ${p.name}`)}
            </nav>
            <h1>${esc(m.title)}</h1>
            <p class="course-summary">${esc(m.summary)}</p>
            <dl class="sign-table">
              <div class="sign-row"><dt>Lessons</dt><dd>${m.lessons.length}</dd></div>
              <div class="sign-row"><dt>Time</dt><dd>${m.minutes} min</dd></div>
              <div class="sign-row"><dt>Interview drills</dt><dd>${m.drills.length}</dd></div>
              <div class="sign-row"><dt>Checkpoint</dt><dd id="cmCp"></dd></div>
            </dl>
          </header>
          <div class="course-body">
            <nav class="lesson-rail" aria-label="Lessons in this module"><ol id="cmRail"></ol></nav>
            <article class="course-lesson" id="cmLesson" tabindex="-1"></article>
          </div>
          <nav class="course-modnav">
            ${prevM ? `<a href="#course-${prevM.id}" class="course-modlink"><i data-lucide="arrow-left"></i><span><small>Previous station</small>${esc(prevM.title)}</span></a>` : '<span></span>'}
            ${nextM ? `<a href="#course-${nextM.id}" class="course-modlink next"><span><small>Next station</small>${esc(nextM.title)}</span><i data-lucide="arrow-right"></i></a>` : '<a href="#course" class="course-modlink next"><span><small>End of the line</small>Back to the map</span><i data-lucide="map"></i></a>'}
          </nav>
        </div>`;
    }

    S.last = `${m.id}/${stop}`;
    save();
    renderRail(m, stop);
    page.querySelector('#cmCp').textContent = st.cp
      ? `${st.cp.best}/${st.cp.total}${st.cleared ? ' · cleared' : ''}`
      : `${m.checkpoint.length} questions`;

    const box = page.querySelector('#cmLesson');
    if (stop === 'drills') renderDrills(box, m);
    else if (stop === 'checkpoint') renderCheckpoint(box, m);
    else renderLesson(box, m, m.lessons.find(l => l.id === stop));

    icons();
    if (sameModule) {
      const top = box.getBoundingClientRect().top + window.scrollY - 90;
      if (window.scrollY > top) window.scrollTo(0, top);
    } else {
      window.scrollTo(0, 0);
    }
  }

  function renderRail(m, stop) {
    const rail = document.getElementById('cmRail');
    const st = moduleStats(m);
    rail.innerHTML = m.lessons.map((l, i) => {
      const done = S.done[`${m.id}/${l.id}`];
      return `<li class="rail-stop${done ? ' is-done' : ''}${l.id === stop ? ' is-here' : ''}">
        <a href="#course-${m.id}/${l.id}" ${l.id === stop ? 'aria-current="step"' : ''}>
          <span class="rail-dot" aria-hidden="true"></span>
          <span class="rail-n">${i + 1}</span><span class="rail-name">${esc(l.title)}</span>
        </a></li>`;
    }).join('') + `
      <li class="rail-stop rail-special${st.drills === m.drills.length ? ' is-done' : ''}${stop === 'drills' ? ' is-here' : ''}">
        <a href="#course-${m.id}/drills" ${stop === 'drills' ? 'aria-current="step"' : ''}>
          <span class="rail-dot" aria-hidden="true"></span>
          <span class="rail-n"><i data-lucide="messages-square"></i></span><span class="rail-name">Interview drills <em>${st.drills}/${m.drills.length}</em></span>
        </a></li>
      <li class="rail-stop rail-special rail-terminus${st.cleared ? ' is-done' : ''}${stop === 'checkpoint' ? ' is-here' : ''}">
        <a href="#course-${m.id}/checkpoint" ${stop === 'checkpoint' ? 'aria-current="step"' : ''}>
          <span class="rail-dot" aria-hidden="true"></span>
          <span class="rail-n"><i data-lucide="flag"></i></span><span class="rail-name">Checkpoint${st.cleared ? ' <em>cleared</em>' : ''}</span>
        </a></li>`;
  }

  // ---------- lesson ----------
  function renderLesson(box, m, l) {
    const i = m.lessons.indexOf(l);
    const next = m.lessons[i + 1];
    const prev = m.lessons[i - 1];
    const key = `${m.id}/${l.id}`;
    box.innerHTML = `
      <p class="lesson-kicker">Stop ${i + 1} of ${m.lessons.length}</p>
      <h2 class="lesson-title">${esc(l.title)}</h2>
      <div class="lesson-body">${l.body}</div>
      <footer class="lesson-nav">
        ${prev ? `<a class="btn btn-secondary btn-sm" href="#course-${m.id}/${prev.id}"><i data-lucide="arrow-left"></i> ${esc(prev.title)}</a>` : '<span></span>'}
        <button class="btn btn-primary" id="cmNext" type="button">
          ${S.done[key] ? '' : '<span class="lesson-xp">+5 XP</span>'}
          ${next ? `Next stop: ${esc(next.title)}` : 'Interview drills'} <i data-lucide="arrow-right"></i>
        </button>
      </footer>`;

    box.querySelectorAll('.lesson-body .c-table').forEach(t => {
      if (t.parentElement.classList.contains('table-scroll')) return;
      const w = document.createElement('div');
      w.className = 'table-scroll';
      t.replaceWith(w);
      w.appendChild(t);
    });
    typeset(box.querySelector('.lesson-body'));
    if (window.CourseLabs) {
      box.querySelectorAll('[data-lab]').forEach(el => CourseLabs.mount(el, typeset));
    }
    if (window.CourseFigs) {
      box.querySelectorAll('[data-fig]').forEach(el => CourseFigs.mount(el, typeset));
    }
    box.querySelector('#cmNext').addEventListener('click', () => {
      if (!S.done[key]) {
        S.done[key] = 1;
        save();
        xp(5);
        if (moduleStats(m).read === m.lessons.length) {
          toast('book-check', 'All lessons read', `${m.title}: now drill the interview questions, then clear the checkpoint.`);
        }
      }
      window.location.hash = `course-${m.id}/${next ? next.id : 'drills'}`;
    });
  }

  // ---------- drills ----------
  function renderDrills(box, m) {
    box.innerHTML = `
      <p class="lesson-kicker">Interview drills</p>
      <h2 class="lesson-title">Say it out loud, then check</h2>
      <p class="lesson-lead">These are the questions this module gets you asked. Answer aloud as you would in front of a trader, then reveal the model answer and grade yourself honestly. Questions you mark <em>review</em> stay highlighted.</p>
      <ol class="drill-list">
        ${m.drills.map((d, i) => {
          const k = `${m.id}/${i}`;
          const g = S.drills[k];
          return `<li class="drill${g ? ' is-' + g : ''}" data-k="${k}">
            <p class="drill-q">${d.q}</p>
            <button class="btn btn-secondary btn-sm drill-reveal" type="button" aria-expanded="false"><i data-lucide="eye"></i> Show the model answer</button>
            <div class="drill-a" hidden>
              <div class="drill-a-text">${d.a}</div>
              <div class="drill-grade">
                <button class="btn btn-sm drill-got" type="button"><i data-lucide="check"></i> Nailed it</button>
                <button class="btn btn-sm drill-review" type="button"><i data-lucide="bookmark"></i> Review later</button>
              </div>
            </div>
          </li>`;
        }).join('')}
      </ol>
      <footer class="lesson-nav">
        <a class="btn btn-secondary btn-sm" href="#course-${m.id}/${m.lessons[m.lessons.length - 1].id}"><i data-lucide="arrow-left"></i> Last lesson</a>
        <a class="btn btn-primary" href="#course-${m.id}/checkpoint">Checkpoint <i data-lucide="arrow-right"></i></a>
      </footer>`;
    typeset(box);

    box.querySelectorAll('.drill').forEach(li => {
      const k = li.dataset.k;
      const ans = li.querySelector('.drill-a');
      const btn = li.querySelector('.drill-reveal');
      btn.addEventListener('click', () => {
        const open = ans.hidden;
        ans.hidden = !open;
        btn.setAttribute('aria-expanded', String(open));
        btn.innerHTML = open ? '<i data-lucide="eye-off"></i> Hide the answer' : '<i data-lucide="eye"></i> Show the model answer';
        icons();
      });
      const grade = g => {
        const first = S.drills[k] !== 'got' && g === 'got';
        S.drills[k] = g;
        save();
        li.classList.remove('is-got', 'is-review');
        li.classList.add('is-' + g);
        if (first) xp(3, true);
        renderRail(byId(k.split('/')[0]), 'drills');
        icons();
      };
      li.querySelector('.drill-got').addEventListener('click', () => grade('got'));
      li.querySelector('.drill-review').addEventListener('click', () => grade('review'));
    });
  }

  // ---------- checkpoint ----------
  function renderCheckpoint(box, m) {
    const qs = m.checkpoint;
    const need = Math.ceil(qs.length * PASS);
    let answered = 0, score = 0;
    box.innerHTML = `
      <p class="lesson-kicker">Checkpoint</p>
      <h2 class="lesson-title">Clear the station</h2>
      <p class="lesson-lead">${qs.length} questions, one try each. Get ${need} right to clear <strong>${esc(m.title)}</strong> and earn 25 XP.</p>
      <div class="cp-list">
        ${qs.map((q, i) => `
          <div class="quick-check cp-q" data-i="${i}">
            <span class="quick-check-label"><i data-lucide="circle-help"></i> Question ${i + 1}</span>
            <p class="quick-check-q">${q.q}</p>
            <div class="quiz-choices">
              ${q.choices.map((c, j) => `<button class="quiz-choice" type="button" data-j="${j}">${c}</button>`).join('')}
            </div>
            <div class="quick-check-feedback" hidden></div>
          </div>`).join('')}
      </div>
      <div class="cp-result" id="cpResult" hidden></div>
      <footer class="lesson-nav">
        <a class="btn btn-secondary btn-sm" href="#course-${m.id}/drills"><i data-lucide="arrow-left"></i> Drills</a>
        <a class="btn btn-secondary btn-sm" href="#course"><i data-lucide="map"></i> Course map</a>
      </footer>`;
    typeset(box);

    box.querySelectorAll('.cp-q').forEach(card => {
      const q = qs[+card.dataset.i];
      card.querySelectorAll('.quiz-choice').forEach(b => b.addEventListener('click', () => {
        const j = +b.dataset.j;
        const ok = j === q.correct;
        card.querySelectorAll('.quiz-choice').forEach(x => {
          x.disabled = true;
          if (+x.dataset.j === q.correct) x.classList.add('correct');
        });
        if (!ok) b.classList.add('incorrect');
        const fb = card.querySelector('.quick-check-feedback');
        fb.hidden = false;
        fb.className = `quick-check-feedback ${ok ? 'good' : 'bad'}`;
        fb.innerHTML = `<strong>${ok ? 'Correct.' : 'Not quite.'}</strong> ${q.why}`;
        typeset(fb);
        answered++;
        if (ok) score++;
        if (answered === qs.length) finish();
      }));
    });

    function finish() {
      const prev = S.cp[m.id];
      const wasCleared = !!(prev && prev.best / prev.total >= PASS);
      const best = Math.max(score, prev ? prev.best : 0);
      S.cp[m.id] = { best, total: qs.length };
      save();
      const passed = score >= need;
      const out = document.getElementById('cpResult');
      out.hidden = false;
      out.className = `cp-result ${passed ? 'pass' : 'fail'}`;
      const nextM = modules()[modules().indexOf(m) + 1];
      out.innerHTML = `
        <span class="cp-score">${score}<small>/${qs.length}</small></span>
        <div>
          <strong>${passed ? 'Station cleared.' : `Not yet: ${need} needed.`}</strong>
          <p>${passed
            ? (nextM ? `Next station on the network: ${esc(nextM.title)}.` : 'That was the last station of the course.')
            : 'Reread the lessons where you hesitated, then take the checkpoint again.'}</p>
          <div class="cp-actions">
            <button class="btn btn-secondary btn-sm" type="button" id="cpRetry"><i data-lucide="rotate-ccw"></i> Retake</button>
            ${passed && nextM ? `<a class="btn btn-primary btn-sm" href="#course-${nextM.id}">Next station <i data-lucide="arrow-right"></i></a>` : ''}
          </div>
        </div>`;
      out.querySelector('#cpRetry').addEventListener('click', () => {
        renderCheckpoint(box, m);
        icons();
        box.scrollIntoView({ block: 'start' });
      });
      if (passed && !wasCleared) {
        xp(25);
        toast('flag', 'Station cleared', `${m.title}: ${score}/${qs.length} on the checkpoint.`);
        if (window.SP && SP.confetti) SP.confetti(score === qs.length ? 200 : 110);
      }
      renderRail(m, 'checkpoint');
      document.getElementById('cmCp').textContent = `${best}/${qs.length}${best / qs.length >= PASS ? ' · cleared' : ''}`;
      icons();
      out.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // Home and sidebar teasers
  function renderTeasers() {
    const t = totals();
    const c = document.querySelector('[data-side-count="course"]');
    if (c) c.textContent = t.modules;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderTeasers);
  else renderTeasers();

  window.CourseProgress = { totals, nextStop, parts: PARTS };
})();
