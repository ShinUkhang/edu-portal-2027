(function () {
  'use strict';

  const STORAGE_KEY = 'edu_portal_2027_v1';
  const SUBJECT_ORDER = ['info', 'ai-math', 'ai-basics', 'data-science', 'sw-life'];

  // Escape HTML safely
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // Load persisted state
  function loadState() {
    const fallback = {
      portalTitle: '2027 정보·AI·수학 통합 수업 포털',
      mode: 'student', // 'teacher' | 'student'. 처음 여는 사람은 학생 모드
      boardZoom: false,
      currentView: 'home', // 'home' | 'winter' | 'overview-eval' | 'subject:<id>'
      currentTab: 'lessons', // 'lessons' | 'labs' | 'plan' | 'assessment' | 'study'
      unitFilter: 'all',
      winterFilter: 'all',
      expandedLessons: { 'info-1-1': true },
      lessonStatus: {},
      lessonChecks: {},
      lessonMemos: {},
      subjectNotes: {},
      toolChecks: {},
      customCredits: {},
      customUnitHours: {},
      customAssessments: {},
      customRubrics: {},
      customSeuteukNotes: {}
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Object.assign(fallback, parsed);
    } catch (e) {
      return fallback;
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast('저장 공간이 부족해 로컬 저장에 실패했습니다. JSON 백업을 사용해 주세요.');
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function getSubjects() {
    const db = window.CURRICULUM_DB || {};
    return SUBJECT_ORDER.map((id) => db[id]).filter(Boolean);
  }

  function getSubject(id) {
    return (window.CURRICULUM_DB || {})[id] || null;
  }

  function getSubjectCredits(subj) {
    return state.customCredits[subj.id] || { credits: subj.creditsDefault, hours: subj.hoursDefault };
  }

  function getUnitHours(unit) {
    const v = state.customUnitHours[unit.id];
    return typeof v === 'number' && !isNaN(v) ? v : unit.defaultHours;
  }

  function getAssessments(subj) {
    if (Array.isArray(state.customAssessments[subj.id])) {
      return state.customAssessments[subj.id];
    }
    return clone(subj.defaultAssessments);
  }

  function getRubric(task) {
    if (Array.isArray(state.customRubrics[task.id])) {
      return state.customRubrics[task.id];
    }
    return clone(task.rubric);
  }

  function getLessonChecks(lessonId) {
    return Object.assign(
      { concept: false, lab: false, material: false, eval: false },
      state.lessonChecks[lessonId] || {}
    );
  }

  function getLessonStatus(lessonId) {
    return state.lessonStatus[lessonId] || 'todo';
  }

  // Compute progress for a subject based on 4-stage checks + status
  function getSubjectStudyProgress(subj) {
    let totalChecks = 0;
    let doneChecks = 0;
    let doneLessons = 0;
    let totalLessons = 0;

    subj.units.forEach((u) => {
      u.lessons.forEach((l) => {
        totalLessons += 1;
        if (getLessonStatus(l.id) === 'done') doneLessons += 1;
        const c = getLessonChecks(l.id);
        ['concept', 'lab', 'material', 'eval'].forEach((k) => {
          totalChecks += 1;
          if (c[k]) doneChecks += 1;
        });
      });
    });

    const pct = totalChecks > 0 ? Math.round((doneChecks / totalChecks) * 100) : 0;
    return { pct, doneChecks, totalChecks, doneLessons, totalLessons };
  }

  function getGlobalStudyProgress() {
    let total = 0;
    let done = 0;
    getSubjects().forEach((s) => {
      const p = getSubjectStudyProgress(s);
      total += p.totalChecks;
      done += p.doneChecks;
    });
    return { pct: total > 0 ? Math.round((done / total) * 100) : 0, done, total };
  }

  // Sync topbar & sidebar chrome
  function renderChrome() {
    document.getElementById('portalTitleDisplay').textContent = state.portalTitle;
    document.title = state.portalTitle;

    document.body.classList.toggle('student-mode', state.mode === 'student');
    document.body.classList.toggle('board-zoom', !!state.boardZoom);

    document.getElementById('btnStudentMode').classList.toggle('active', state.mode === 'student');
    document.getElementById('btnTeacherMode').classList.toggle('active', state.mode === 'teacher');
    document.getElementById('btnBoardZoom').classList.toggle('active', !!state.boardZoom);

    const gProg = getGlobalStudyProgress();
    const badge = document.getElementById('winterGlobalPct');
    if (badge) badge.textContent = gProg.pct + '%';

    // Sidebar navigation lists by semester
    const semMap = {
      '2학년-1학기': document.getElementById('navSem21'),
      '2학년-2학기': document.getElementById('navSem22'),
      '3학년-1학기': document.getElementById('navSem31'),
      '3학년-2학기': document.getElementById('navSem32')
    };
    Object.values(semMap).forEach((el) => { if (el) el.innerHTML = ''; });

    getSubjects().forEach((s) => {
      const key = s.grade + '-' + s.semester;
      const container = semMap[key];
      if (!container) return;
      const prog = getSubjectStudyProgress(s);
      const active = state.currentView === 'subject:' + s.id;
      const btn = document.createElement('button');
      btn.className = 'nav-item' + (active ? ' active' : '');
      btn.setAttribute('data-view', 'subject:' + s.id);
      if (active) {
        btn.style.background = s.accentSoft;
        btn.style.color = s.accent;
        btn.style.borderColor = s.accentBorder;
      }
      btn.innerHTML =
        '<span class="nav-dot" style="background:' + s.accent + '"></span>' +
        '<span class="nav-label">' + esc(s.name) + '</span>' +
        '<span class="nav-badge teacher-only">' + prog.pct + '%</span>';
      btn.addEventListener('click', () => navigate('subject:' + s.id, 'lessons'));
      container.appendChild(btn);
    });

    // Top static nav items
    ['navHome', 'navWinter', 'navOverviewEval'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.toggle('active', el.getAttribute('data-view') === state.currentView);
    });
  }

  // ==================== URL HASH (단원별 링크) ====================
  // #info/1-1 → 정보 1-1, #info/labs → 정보 실습실, #info → 정보 목차
  const HASH_TABS = ['labs', 'plan', 'assessment', 'study'];

  function findLesson(subj, test) {
    return subj.units.flatMap((u) => u.lessons).find(test);
  }

  function currentHash() {
    if (state.currentView === 'home') return '';
    if (!state.currentView.startsWith('subject:')) return state.currentView;
    const subj = getSubject(state.currentView.replace('subject:', ''));
    if (!subj) return '';
    const hidden = state.mode === 'student' && state.currentTab === 'study';
    if (HASH_TABS.includes(state.currentTab) && !hidden) return subj.id + '/' + state.currentTab;
    const lesson = findLesson(subj, (l) => l.id === state.unitFilter);
    return lesson ? subj.id + '/' + lesson.code : subj.id;
  }

  // 주소에 맞게 화면 상태를 바꾼다. 알 수 없는 주소면 false
  function applyHash(hash) {
    const [head, part] = hash.split('/');
    if (!head) {
      state.currentView = 'home';
      return true;
    }
    if (head === 'winter' || head === 'overview-eval') {
      state.currentView = state.mode === 'student' ? 'home' : head;
      return true;
    }
    const subj = getSubject(head);
    if (!subj) return false;
    const lesson = part && findLesson(subj, (l) => l.code === part);
    state.currentView = 'subject:' + subj.id;
    state.currentTab = HASH_TABS.includes(part) ? part : 'lessons';
    if (state.mode === 'student' && state.currentTab === 'study') state.currentTab = 'lessons';
    state.unitFilter = lesson ? lesson.id : 'all';
    return true;
  }

  function syncHash(replace) {
    const next = currentHash();
    if (location.hash.slice(1) === next) return;
    if (replace) location.replace('#' + next);
    else location.hash = next;
  }

  function navigate(view, tab, lessonId) {
    if (state.mode === 'student' && (view === 'winter' || view === 'overview-eval')) {
      view = 'home';
    }
    state.currentView = view;
    if (tab) state.currentTab = tab;
    state.unitFilter = lessonId || 'all';
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // 소단원에 이어진 수업 묶음마다 수업, 실험실, 코드, 활동지 단추를 만든다 (data/lesson-links.js)
  function renderLessonLinks(id) {
    const rows = (window.LESSON_LINKS || {})[id];
    if (!rows) return '';
    return `<ul class="go-list">${rows.map(([dir, hash, title, has, sheet]) => {
      const page = `${dir}/index.html#${hash}`, name = esc(title);
      if (hash.startsWith('test:')) return `<li><span>${name}</span><div class="pill-row"><a class="btn primary" href="${dir}/test.html?id=${hash.slice(5)}" aria-label="${name} 보기">시험 보기</a></div></li>`;
      return `<li><span>${name}</span><div class="pill-row">
        <a class="btn primary" href="${page}" aria-label="${name} 수업 열기">수업 열기</a>
        ${has.includes('l') ? `<a class="btn" href="${page}/labs" aria-label="${name} 실험실">실험실</a>` : ''}
        ${has.includes('c') ? `<a class="btn" href="${page}/code" aria-label="${name} 코드">코드</a>` : ''}
        <a class="btn" href="${dir}/worksheet.html?id=${sheet || hash}" aria-label="${name} 활동지">활동지</a>
      </div></li>`;
    }).join('')}</ul>`;
  }

  // ==================== VIEW: HOME DASHBOARD ====================
  function renderHome() {
    const subjects = getSubjects();
    const totalStandards = subjects.reduce((a, s) => a + s.standardsList.length, 0);
    const totalLessons = subjects.reduce((a, s) => a + s.units.reduce((x, u) => x + u.lessons.length, 0), 0);
    const totalUnits = subjects.reduce((a, s) => a + s.units.length, 0);
    const gProg = getGlobalStudyProgress();

    const groups = [
      { label: '2학년 1학기', ids: ['info', 'ai-math'] },
      { label: '2학년 2학기', ids: ['ai-basics'] },
      { label: '3학년 1학기', ids: ['data-science'] },
      { label: '3학년 2학기', ids: ['sw-life'] }
    ];

    let html = `
      <section class="card start-card no-print">
        <h2>수업 시작하기</h2>
        <div class="start-grid">
          ${[['info', 'info', '진도 2시간 + 파이썬 1시간'], ['ai-math', 'aimath', '2시간 묶음과 단원 마무리']].map(([id, dir, note]) => {
            const s = getSubject(id);
            return `<a class="start-btn" href="${dir}/index.html"><strong>${s.icon} ${esc(s.name)} 수업 열기</strong><small>${esc(s.grade)} ${esc(s.semester)} · ${note}</small></a>`;
          }).join('')}
        </div>
      </section>

      <section class="hero-banner">
        <div>
          <div class="pill-row" style="margin-bottom:8px;">
            <span class="pill" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.25);">2022 개정 교육과정 · 씨마스 교과서 기반</span>
            <span class="pill" style="background:rgba(255,255,255,0.16);color:#fff;border-color:rgba(255,255,255,0.25);">${state.mode === 'teacher' ? '👨‍🏫 교사 연구·평가 모드' : '👩‍🎓 학생 수업 모드'}</span>
          </div>
          <h1>${esc(state.portalTitle)}</h1>
          <p>겨울방학 교재 연구부터 연간 교수학습·평가 운영계획, 수행평가 루브릭, 1년간 차시별 수업 진행까지 5개 과목을 하나의 웹 페이지에서 통합 운영합니다.</p>
          <p class="no-print" style="margin-top:14px;"><a href="${HARDWARE_SITE}#signal-flow" target="_blank" rel="noopener" style="display:inline-block;padding:10px 16px;border-radius:10px;background:#fff;color:#0f172a;font-weight:700;text-decoration:none;">하드웨어 실습 열기: 센서, LED, 화면 연결하기</a>
            <a href="${window.PUBLIC_DATA.SITE}#curriculum" target="_blank" rel="noopener" style="display:inline-block;margin-top:8px;padding:10px 16px;border-radius:10px;background:#fff;color:#0f172a;font-weight:700;text-decoration:none;">공공데이터 탐구 열기: 기온, 인구, 지하철</a></p>
        </div>
        <div class="hero-stats">
          <div class="hero-stat"><div class="hero-stat-num">5</div><div class="hero-stat-lbl">담당 과목</div></div>
          <div class="hero-stat"><div class="hero-stat-num">${totalUnits}</div><div class="hero-stat-lbl">대단원 (${totalLessons}소단원)</div></div>
          <div class="hero-stat"><div class="hero-stat-num">${totalStandards}</div><div class="hero-stat-lbl">국가 성취기준</div></div>
          <div class="hero-stat teacher-only"><div class="hero-stat-num">${gProg.pct}%</div><div class="hero-stat-lbl">교재연구 진척</div></div>
        </div>
      </section>

      <div class="section-heading">
        <h2>📅 1년간 학년·학기별 수업 로드맵</h2>
        <span class="sub">과목을 클릭하면 해당 과목 수업·연구 허브로 바로 이동합니다</span>
      </div>
      <div class="timeline-grid">
        ${groups.map((g) => `
          <div class="timeline-col">
            <div class="timeline-col-head"><span>${esc(g.label)}</span><span>${g.ids.length}과목</span></div>
            ${g.ids.map((id) => {
              const s = getSubject(id);
              const cr = getSubjectCredits(s);
              return `
                <div class="timeline-chip" style="--chip-accent:${s.accent}" data-open-subject="${s.id}">
                  <span>${s.icon}</span>
                  <span>${esc(s.name)}</span>
                  <small>${cr.credits}학점</small>
                </div>
              `;
            }).join('')}
          </div>
        `).join('')}
      </div>

      <div class="section-heading">
        <h2>📚 담당 5개 과목 바로가기</h2>
        <div class="pill-row teacher-only">
          <button class="btn sm" id="homeGoWinterBtn">❄️ 겨울방학 교재연구실 열기</button>
          <button class="btn sm" id="homeGoEvalBtn">📑 5과목 평가계획 총람</button>
        </div>
      </div>
      <div class="subject-grid">
        ${subjects.map((s) => {
          const cr = getSubjectCredits(s);
          const prog = getSubjectStudyProgress(s);
          const evals = getAssessments(s);
          const perfWeight = evals.filter((e) => e.type === '수행').reduce((a, e) => a + Number(e.weight || 0), 0);
          return `
            <article class="subject-card" style="--card-accent:${s.accent};--card-soft:${s.accentSoft};--card-border:${s.accentBorder};" data-open-subject="${s.id}">
              <div class="subject-card-top">
                <div class="subject-icon">${s.icon}</div>
                <div class="pill-row">
                  <span class="pill accent">${esc(s.grade)} ${esc(s.semester)}</span>
                  <span class="pill">${esc(s.category)}</span>
                </div>
              </div>
              <h3>${esc(s.name)}</h3>
              <p>${esc(s.summary)}</p>
              <div class="card-metrics">
                <div><strong>${cr.credits}학점</strong>${cr.hours}차시</div>
                <div><strong>${s.standardsList.length}개</strong>성취기준</div>
                <div><strong>수행 ${perfWeight}%</strong>평가비율</div>
              </div>
              <div class="progress-wrap teacher-only">
                <div class="progress-head">
                  <span>❄️ 겨울방학 교재연구</span>
                  <span>${prog.doneChecks}/${prog.totalChecks} 항목 (${prog.pct}%)</span>
                </div>
                <div class="progress-bar"><div class="progress-fill" style="width:${prog.pct}%"></div></div>
              </div>
            </article>
          `;
        }).join('')}
      </div>

      <div class="callout" style="margin-top:24px;">
        <strong>💡 활용 팁:</strong> 수업 시간에는 상단의 <strong>👩‍🎓 학생 수업</strong> 모드로 전환하면 교사 연구 메모·평가 계획·로컬 원본 경로가 숨겨지고 깔끔한 수업 화면만 보입니다. 겨울방학 동안 작성한 연구 메모와 수정한 평가계획은 브라우저에 자동 저장되며, 상단 <strong>💾 백업</strong> 버튼으로 언제든 JSON 파일로 보관·이동할 수 있습니다.
      </div>
    `;

    return html;
  }

  // ==================== VIEW: WINTER BREAK STUDY ROOM ====================
  function renderWinterRoom() {
    const subjects = getSubjects();
    const gProg = getGlobalStudyProgress();
    const filter = state.winterFilter || 'all';
    const visibleSubjects = filter === 'all' ? subjects : subjects.filter((s) => s.id === filter);

    return `
      <div class="subject-header" style="--subj-accent:#0F172A;">
        <div class="subject-header-top">
          <div>
            <div class="pill-row"><span class="pill">❄️ 겨울방학 교재 연구 & 공부 트래커</span></div>
            <h1>5개 과목 겨울방학 교재 연구실</h1>
            <p>각 소단원별로 <strong>① 개념 이해 → ② 실습 직접 실행 → ③ 활동지·PPT 검토 → ④ 평가문항 구상</strong> 4단계를 체크하며 방학 동안 체계적으로 공부하고 메모를 축적하세요.</p>
          </div>
          <div style="text-align:right;min-width:190px;">
            <div style="font-size:28px;font-weight:800;font-family:var(--font-mono);color:var(--primary);">${gProg.pct}%</div>
            <div style="font-size:12.5px;color:var(--muted);">전체 ${gProg.done} / ${gProg.total} 체크 완료</div>
          </div>
        </div>
        <div class="progress-bar" style="margin-top:14px;height:10px;"><div class="progress-fill" style="width:${gProg.pct}%;background:var(--primary);"></div></div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <h3>과목 필터</h3>
          <div class="pill-row">
            <button class="btn sm ${filter === 'all' ? 'primary' : ''}" data-winter-filter="all">전체 5과목</button>
            ${subjects.map((s) => {
              const p = getSubjectStudyProgress(s);
              return `<button class="btn sm ${filter === s.id ? 'primary' : ''}" data-winter-filter="${s.id}">${s.icon} ${esc(s.shortName)} (${p.pct}%)</button>`;
            }).join('')}
          </div>
        </div>
      </div>

      ${visibleSubjects.map((s) => {
        const prog = getSubjectStudyProgress(s);
        return `
          <div class="card" style="border-top:4px solid ${s.accent};">
            <div class="card-title-row">
              <h3>${s.icon} ${esc(s.name)} <span class="pill" style="margin-left:6px;">${esc(s.grade)} ${esc(s.semester)}</span></h3>
              <div class="pill-row">
                <span class="pill mono">${prog.pct}% (${prog.doneChecks}/${prog.totalChecks})</span>
                <button class="btn sm" data-open-subject="${s.id}">과목 페이지 이동 →</button>
              </div>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th style="width:90px;">단원</th>
                    <th>소단원명 (교과서 쪽수)</th>
                    <th style="width:370px;">4단계 교재 연구 체크</th>
                    <th style="width:220px;">핵심 메모</th>
                  </tr>
                </thead>
                <tbody>
                  ${s.units.map((u) => u.lessons.map((l) => {
                    const chk = getLessonChecks(l.id);
                    const memo = state.lessonMemos[l.id] || '';
                    return `
                      <tr>
                        <td><span class="pill mono">${esc(u.code)}-${esc(l.code.split('-')[1] || l.code)}</span></td>
                        <td>
                          <strong>${esc(l.title)}</strong>
                          <div style="font-size:12px;color:var(--muted);margin-top:2px;">${esc(l.pages)} · ${esc(l.standards.join(', '))}</div>
                        </td>
                        <td>
                          <div style="display:flex;flex-wrap:wrap;gap:6px;">
                            ${[
                              ['concept', '개념 이해'],
                              ['lab', '실습 실행'],
                              ['material', 'PPT·활동지'],
                              ['eval', '평가 구상']
                            ].map(([k, lbl]) => `
                              <label class="check-pill ${chk[k] ? 'checked' : ''}">
                                <input type="checkbox" data-chk-lesson="${l.id}" data-chk-key="${k}" ${chk[k] ? 'checked' : ''} />
                                ${lbl}
                              </label>
                            `).join('')}
                          </div>
                        </td>
                        <td>
                          <input type="text" placeholder="핵심 질문·보완점 메모..." value="${esc(memo)}" data-quick-memo="${l.id}" />
                        </td>
                      </tr>
                    `;
                  }).join('')).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
      }).join('')}
    `;
  }

  // ==================== VIEW: 5-SUBJECT EVALUATION OVERVIEW ====================
  function renderOverviewEval() {
    const subjects = getSubjects();
    return `
      <div class="subject-header" style="--subj-accent:#1E293B;">
        <div class="subject-header-top">
          <div>
            <div class="pill-row"><span class="pill">📑 연간 평가계획 총람</span></div>
            <h1>5개 과목 교수학습 및 평가 운영계획 한눈에 보기</h1>
            <p>각 과목 탭에서 수정한 학점·차시·지필/수행 비율이 실시간으로 반영됩니다. 상단 인쇄(🖨️) 버튼으로 학기 초 결재 참고표(PDF)로 저장할 수 있습니다.</p>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>학년·학기</th>
                <th>과목명 (유형)</th>
                <th>학점 / 차시</th>
                <th>지필평가 비율</th>
                <th>수행평가 비율</th>
                <th>합계</th>
                <th>주요 수행평가 영역</th>
                <th class="no-print">편집</th>
              </tr>
            </thead>
            <tbody>
              ${subjects.map((s) => {
                const cr = getSubjectCredits(s);
                const evals = getAssessments(s);
                const written = evals.filter((e) => e.type === '지필').reduce((a, e) => a + Number(e.weight || 0), 0);
                const perf = evals.filter((e) => e.type === '수행').reduce((a, e) => a + Number(e.weight || 0), 0);
                const sum = written + perf;
                const perfNames = evals.filter((e) => e.type === '수행').map((e) => `${e.name} (${e.weight}%)`);
                return `
                  <tr>
                    <td><strong>${esc(s.grade)} ${esc(s.semester)}</strong></td>
                    <td>
                      <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:${s.accent};margin-right:6px;"></span>
                      <strong>${esc(s.name)}</strong>
                      <div style="font-size:12px;color:var(--muted);">${esc(s.category)} · ${esc(s.publisher)}</div>
                    </td>
                    <td class="mono">${cr.credits}학점 / ${cr.hours}차시</td>
                    <td class="mono">${written}%</td>
                    <td class="mono">${perf}%</td>
                    <td>
                      <span class="pill" style="${sum === 100 ? 'background:var(--success-soft);color:var(--success);border-color:#A7F3D0;' : 'background:var(--danger-soft);color:var(--danger);border-color:#FECACA;'}">
                        ${sum}% ${sum === 100 ? '✓' : '⚠'}
                      </span>
                    </td>
                    <td>${perfNames.length ? perfNames.map((n) => `<div>• ${esc(n)}</div>`).join('') : '<span style="color:var(--muted);">없음</span>'}</td>
                    <td class="no-print"><button class="btn sm" data-open-subject-tab="${s.id}:plan">비율 수정</button></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="callout warn">
        <strong>📌 2022 개정 고교학점제 학점이수 인정기준 공통 안내 (한국교육과정평가원 기준):</strong>
        모든 과목은 <strong>출석률 2/3 이상</strong> 및 <strong>학업 성취율 40% 이상</strong> 충족 시 학점을 취득합니다. 성취율 40% 미만 미도달 예상 학생에게는 학기 중 예방지도를, 미도달 확정 학생에게는 학기 말·방학 중 보충지도(1학점당 5시수 기준, 총 운영 시수의 2/3 이상 참여 시 성취도 E 부여)를 운영합니다.
      </div>
    `;
  }

  // ==================== VIEW: SUBJECT WORKSPACE ====================
  function renderSubjectWorkspace(subj) {
    const cr = getSubjectCredits(subj);
    const prog = getSubjectStudyProgress(subj);
    const labs = window.PORTAL_LABS ? window.PORTAL_LABS.getLabsForSubject(subj.id) : [];
    let tab = state.mode === 'student' && state.currentTab === 'study' ? 'lessons' : state.currentTab;
    if (tab === 'labs' && !labs.length) tab = 'lessons';
    const totalAllocated = subj.units.reduce((a, u) => a + getUnitHours(u), 0);

    let tabBody = '';
    if (tab === 'lessons') tabBody = renderTabLessons(subj);
    else if (tab === 'labs') tabBody = renderTabLabs(subj, labs);
    else if (tab === 'plan') tabBody = renderTabPlan(subj, cr, totalAllocated);
    else if (tab === 'assessment') tabBody = renderTabAssessment(subj);
    else if (tab === 'study') tabBody = renderTabStudy(subj, prog);

    return `
      <section class="subject-header" style="--subj-accent:${subj.accent};--card-soft:${subj.accentSoft};--card-accent:${subj.accent};--card-border:${subj.accentBorder};">
        <div class="subject-header-top">
          <div>
            <div class="pill-row">
              <span class="pill accent">${esc(subj.grade)} ${esc(subj.semester)}</span>
              <span class="pill">${esc(subj.category)}</span>
              <span class="pill mono">${cr.credits}학점 · ${cr.hours}차시</span>
              <span class="pill">${esc(subj.publisher)}</span>
            </div>
            <h1><span>${subj.icon}</span> ${esc(subj.name)}</h1>
            <p>${esc(subj.summary)}</p>
            ${subj.id === 'info' ? `<p style="margin-top:12px;"><a href="info/index.html" style="display:inline-block;padding:10px 16px;border-radius:10px;background:${subj.accent};color:#fff;font-weight:700;text-decoration:none;">수업 열기: 진도 2시간 + 파이썬 1시간</a></p>` : subj.id === 'ai-math' ? `<p style="margin-top:12px;"><a href="aimath/index.html" style="display:inline-block;padding:10px 16px;border-radius:10px;background:${subj.accent};color:#fff;font-weight:700;text-decoration:none;">수업 열기: 2시간 묶음과 17주 운영표</a></p>` : ''}
          </div>
          <div class="teacher-only" style="min-width:190px;background:var(--surface-alt);border:1px solid var(--border);border-radius:12px;padding:12px 14px;">
            <div style="font-size:12px;color:var(--muted);font-weight:600;">❄️ 겨울방학 교재연구 진척</div>
            <div style="display:flex;align-items:baseline;justify-content:space-between;margin:4px 0 6px;">
              <strong style="font-size:20px;font-family:var(--font-mono);color:${subj.accent};">${prog.pct}%</strong>
              <span style="font-size:12px;color:var(--muted);">${prog.doneChecks}/${prog.totalChecks} 항목</span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:${prog.pct}%;background:${subj.accent};"></div></div>
          </div>
        </div>
      </section>

      <nav class="tab-bar no-print" style="--subj-accent:${subj.accent};">
        <button class="tab-btn ${tab === 'lessons' ? 'active' : ''}" data-switch-tab="lessons">📚 차시별 수업 허브</button>
        ${labs.length ? `<button class="tab-btn ${tab === 'labs' ? 'active' : ''}" data-switch-tab="labs">🧪 인터랙티브 실습실 (${labs.length})</button>` : ''}
        <button class="tab-btn ${tab === 'plan' ? 'active' : ''}" data-switch-tab="plan">📋 교수학습·평가 계획</button>
        <button class="tab-btn ${tab === 'assessment' ? 'active' : ''}" data-switch-tab="assessment">🎯 수행평가 · 최소성취 · 세특</button>
        ${state.mode === 'student' ? '' : `<button class="tab-btn ${tab === 'study' ? 'active' : ''}" data-switch-tab="study">❄️ 겨울방학 연구 노트</button>`}
      </nav>

      ${tabBody}
    `;
  }

  // Tab 1.5: Interactive Labs
  function renderTabLabs(subj, labs) {
    return `
      <div class="callout">
        <strong>🧪 브라우저 즉시 실행 교실 실습실:</strong> 별도 프로그램 설치 없이 학생 노트북·태블릿과 전자칠판에서 바로 조작하며 <strong>${esc(subj.name)}</strong> 핵심 원리를 체험할 수 있습니다.
      </div>
      ${labs.map((lab) => `
        <div id="sim-${lab.id}" class="lab-anchor" style="margin-bottom:6px;font-size:13px;color:var(--muted);">
          <span class="pill mono">${esc(lab.unit)}</span> ${esc(lab.desc)}
        </div>
        ${window.PORTAL_LABS.renderLabShell(lab.id)}
      `).join('')}
    `;
  }

  // 센서와 보드를 쓰는 소단원에서 함께 여는 하드웨어 실습 사이트
  const HARDWARE_SITE = 'https://shinukhang.github.io/hardware-convergence-lab/';
  const HARDWARE_LESSONS = {
    'info-1-2': '교과서 26쪽의 초음파 센서를 실제로 구현한 자료입니다. 스마트 조명 수업과 같은 보드를 쓰고 LED의 핀(GPIO 18)도 같습니다.',
    'sw-2-1': '교과서의 라즈베리 파이 피코와 보드, 핀 번호는 다릅니다. 센서(입력)와 LED, 화면(출력)이 어떻게 이어지는지 살펴보세요.',
    'sw-2-2': '창작물을 설계할 때 배선, 신호의 방향, 오류를 찾는 순서를 참고하세요. 피코를 쓴다면 핀 번호는 따로 확인합니다.'
  };
  function renderHardwareCard(l) {
    if (!HARDWARE_LESSONS[l.id]) return '';
    const links = [['signal-flow', '전기와 신호의 흐름'], ['wiring', '배선과 핀 연결표'], ['code-secrets', '거리와 화면 좌표 시뮬레이터'], ['troubleshooting', '오류 해결']];
    return `
      <div class="visual-card" style="margin-top:14px;">
        <div class="visual-card-head"><strong>하드웨어 실습: 라즈베리 파이 4로 초음파 센서, LED, 화면 연결하기</strong></div>
        <p style="margin:0 0 10px;font-size:13.5px;">전원에서 나온 전기는 장치를 지나 접지(GND)로 돌아옵니다. 신호는 센서에서 보드로 들어오고, 보드에서 LED와 화면으로 나갑니다. ${esc(HARDWARE_LESSONS[l.id])}</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px">${links.map(([h, t], i) => `<a class="btn sm ${i ? '' : 'primary'}" href="${HARDWARE_SITE}#${h}" target="_blank" rel="noopener">${t}</a>`).join('')}</div>
      </div>`;
  }

  // 라즈베리 파이 전용 모드: 단계별 코드와 줄마다의 설명 (details의 piMode)
  function renderPiMode(id, m) {
    return `
      <div class="visual-card pi-mode">
        <div class="visual-card-head"><strong>🍓 ${esc(m.title)}</strong></div>
        <p>${esc(m.intro)}</p>
        <details class="pi-ready"><summary>실행하기 전에</summary><ol>${m.ready.map((r) => `<li>${esc(r)}</li>`).join('')}</ol></details>
        <div class="pi-tabs no-print">${m.steps.map((s, i) => `<button type="button" class="btn sm ${i ? '' : 'primary'}" data-pi-step="${i}" aria-pressed="${!i}">${esc(s.tab)}</button>`).join('')}</div>
        ${m.steps.map((s, i) => `
          <section class="pi-step ${i ? 'is-off' : ''}" data-pi-panel="${i}">
            <h5>${esc(s.title)}</h5>
            <p>${esc(s.about)}</p>
            <div class="code-card">
              <div class="code-card-head"><span>💻 파이썬 (gpiozero)</span><button class="btn sm" data-copy-code="${id}-pi${i}">📋 코드 복사</button></div>
              <pre class="code-pre" id="code-${id}-pi${i}">${esc(s.code)}</pre>
            </div>
            <table class="pi-explain"><thead><tr><th>코드</th><th>하는 일</th></tr></thead><tbody>${s.explain.map(([c, d]) => `<tr><td><code>${esc(c)}</code></td><td>${esc(d)}</td></tr>`).join('')}</tbody></table>
            <p class="pi-fix"><strong>잘 안 될 때</strong> ${esc(s.fix)}</p>
          </section>`).join('')}
      </div>`;
  }

  function renderLessonDetailBlock(l, subj) {
    const det = (window.LESSON_DETAILS || {})[l.id];
    if (!det) return '';
    const isOpen = state.expandedLessons[l.id] !== false; // 한 소단원만 보이므로 처음부터 펼쳐 둔다
    return `
      <div class="detail-toggle-row no-print">
        <div class="pill-row">
          <button class="btn sm ${isOpen ? 'primary' : ''}" data-toggle-detail="${l.id}">
            ${isOpen ? '▾ 상세 수업·핵심정리·퀴즈 접기' : '▸ 상세 수업 흐름 · 핵심 정리 · 코드 · 형성 퀴즈 펼치기'}
          </button>
          ${det.labId ? `<button class="btn sm" data-switch-tab="labs" data-lab-target="${det.inlineLabs ? det.inlineLabs[0] : det.labId}">🧪 이 단원 시뮬레이터 열기</button>` : ''}
        </div>
        <span style="font-size:12px;color:var(--muted);">수업 흐름 · 핵심 정리${det.codeExample || det.piMode ? ' · 실습 코드' : ''}${det.quiz ? ' · 형성퀴즈 ' + det.quiz.length + '문항' : ''}</span>
      </div>
      ${isOpen ? `
        <div class="detail-body">
          <div class="flow-strip">
            ${det.flow.map((f) => `<div class="flow-step"><strong>${esc(f.phase)}</strong>${esc(f.text)}</div>`).join('')}
          </div>
          ${det.visualHtml ? det.visualHtml : ''}
          ${det.inlineLabs && window.PORTAL_LABS ? det.inlineLabs.map((lid) => window.PORTAL_LABS.renderLabShell(lid)).join('') : (det.inlineLab && det.labId && window.PORTAL_LABS ? window.PORTAL_LABS.renderLabShell(det.labId) : '')}
          <div class="deep-note-grid">
            ${det.deepNotes.map((n) => `
              <div class="deep-note-card">
                <h5>📌 ${esc(n.title)}</h5>
                <ul>${n.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
              </div>
            `).join('')}
          </div>
          ${det.piMode ? renderPiMode(l.id, det.piMode) : ''}
          ${det.codeExample ? `
            <div class="code-card">
              <div class="code-card-head">
                <span>💻 ${esc(det.codeExample.title)}</span>
                <button class="btn sm" data-copy-code="${l.id}">📋 코드 복사</button>
              </div>
              <pre class="code-pre" id="code-${l.id}">${esc(det.codeExample.code)}</pre>
            </div>
          ` : ''}
          ${det.quiz && det.quiz.length ? `
            <div class="quiz-box">
              <div style="font-weight:700;font-size:13.5px;margin-bottom:6px;">✅ 단원 형성평가 미니 퀴즈 (보기를 클릭하면 즉시 채점됩니다)</div>
              ${det.quiz.map((q, qi) => `
                <div class="quiz-item" data-quiz-box="${l.id}-${qi}">
                  <div class="quiz-q">Q${qi + 1}. ${esc(q.q)}</div>
                  <div class="quiz-opts">
                    ${q.options.map((op, oi) => `
                      <button type="button" class="quiz-opt-btn" data-quiz-pick="${l.id}:${qi}:${oi}">${oi + 1}) ${esc(op)}</button>
                    `).join('')}
                  </div>
                  <div class="quiz-exp hidden" data-quiz-exp="${l.id}-${qi}"></div>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      ` : ''}
    `;
  }

  // Tab 1: Lessons Hub
  function renderTabLessons(subj) {
    const all = subj.units.flatMap((u) => u.lessons);
    const at = all.findIndex((l) => l.id === state.unitFilter);
    const units = at < 0 ? [] : subj.units.filter((u) => u.lessons.includes(all[at])).map((u) => Object.assign({}, u, { lessons: [all[at]] }));
    const move = (l, text) => l ? `<button class="btn" data-unit-filter="${l.id}">${text}</button>` : '';
    const nav = at < 0 ? '' : `<div class="pill-row no-print" style="margin-bottom:14px;">${move(all[at - 1], '이전')}<button class="btn" data-unit-filter="all">목차</button>${move(all[at + 1], '다음')}</div>`;
    const toc = `
      <div class="card">
        <div class="card-title-row"><h3>목차</h3><span style="font-size:12.5px;color:var(--muted);">누른 소단원만 화면에 나옵니다. 모두 ${all.length}개</span></div>
        ${subj.units.map((u) => `
          <h4 class="toc-unit">${esc(u.code)}. ${esc(u.title)}</h4>
          ${u.lessons.map((l) => `<button class="toc-item" data-unit-filter="${l.id}"><strong style="color:${subj.accent};">${esc(l.code)}</strong><span>${esc(l.title)}</span><small>${esc(l.pages)} · 약 ${l.hours}차시</small></button>${renderLessonLinks(l.id)}`).join('')}
        `).join('')}
      </div>`;

    return `
      ${at < 0 ? toc : nav}
      ${units.map((u) => `
        <section class="unit-block" style="--subj-accent:${subj.accent};">
          <div class="unit-head">
            <div class="unit-head-left">
              <span class="unit-code">${esc(u.code)}</span>
              <span class="unit-title">${esc(u.title)}</span>
              <span class="pill mono">${esc(u.pages)}</span>
              <span class="pill mono">권장 ${getUnitHours(u)}차시</span>
            </div>
            <div class="pill-row">
              ${u.standards.map((st) => `<span class="pill mono">${esc(st)}</span>`).join('')}
            </div>
          </div>

          <div class="lesson-list">
            ${u.lessons.map((l) => {
              const st = getLessonStatus(l.id);
              const memo = state.lessonMemos[l.id] || '';
              return `
                <article class="lesson-card" id="lesson-${l.id}">
                  <div class="lesson-top">
                    <div>
                      <div class="pill-row" style="margin-bottom:5px;">
                        <span class="pill mono" style="background:${subj.accentSoft};color:${subj.accent};border-color:${subj.accentBorder};">${esc(l.code)}</span>
                        <span class="pill mono">${esc(l.pages)}</span>
                        <span class="pill mono">약 ${l.hours}차시</span>
                        ${l.standards.map((c) => `<span class="pill mono">${esc(c)}</span>`).join('')}
                      </div>
                      <div class="lesson-title">${esc(l.title)}</div>
                    </div>
                  </div>

                  ${renderLessonLinks(l.id)}

                  <div class="lesson-grid">
                    <div class="lesson-box">
                      <h4>🎯 학습 목표</h4>
                      <ul>${l.objectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
                    </div>
                    <div class="lesson-box">
                      <h4>🔑 핵심 개념 & 용어</h4>
                      <div class="tag-list">${l.concepts.map((c) => `<span class="tag">${esc(c)}</span>`).join('')}</div>
                    </div>
                  </div>

                  <div class="lesson-grid">
                    <div class="lesson-box">
                      <h4>🧪 주요 탐구·실습 활동</h4>
                      <div>${esc(l.activities)}</div>
                    </div>
                    <div class="lesson-box">
                      <h4>🛠️ 활용 도구·환경</h4>
                      <div class="tag-list">${l.tools.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
                    </div>
                  </div>

                  ${renderHardwareCard(l)}
                  ${window.PUBLIC_DATA.html(l.id, 'teacher-only')}
                  ${renderLessonDetailBlock(l, subj)}

                  <div class="teacher-drawer teacher-only">
                    <div class="teacher-drawer-head">
                      <span>👨‍🏫 교사 교재연구 & 수업 팁</span>
                      <div class="status-seg">
                        <button class="status-chip ${st === 'todo' ? 'active' : ''}" data-set-status="${l.id}:todo" data-st="todo">미시작</button>
                        <button class="status-chip ${st === 'doing' ? 'active' : ''}" data-set-status="${l.id}:doing" data-st="doing">연구중</button>
                        <button class="status-chip ${st === 'done' ? 'active' : ''}" data-set-status="${l.id}:done" data-st="done">연구완료 ✓</button>
                      </div>
                    </div>
                    <div style="font-size:13.5px;color:#78350F;margin-bottom:6px;">${esc(l.teacherTips)}</div>
                    <div style="font-size:12px;color:#92400E;">📁 로컬 원본 참고: <code style="font-family:var(--font-mono);">${esc(l.localRef)}</code> (온라인 배포 시 미포함)</div>
                    <textarea class="memo-input" data-lesson-memo="${l.id}" placeholder="이 단원에 대한 겨울방학 연구 메모, 수업 아이디어, 예상 질문, 지필/수행 출제 포인트를 기록하세요...">${esc(memo)}</textarea>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </section>
      `).join('')}
      ${nav}

      <div class="card ${at < 0 ? '' : 'hidden'}">
        <div class="card-title-row"><h3>🛠️ 이 과목 주요 실습 도구 및 소프트웨어</h3></div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>도구 / 플랫폼</th><th>유형</th><th>활용 단원 및 용도</th></tr></thead>
            <tbody>
              ${subj.tools.map((t) => `
                <tr>
                  <td><strong>${esc(t.name)}</strong></td>
                  <td><span class="pill">${esc(t.type)}</span></td>
                  <td>${esc(t.usage)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Tab 2: Curriculum & Evaluation Plan
  function renderTabPlan(subj, cr, totalAllocated) {
    const evals = getAssessments(subj);
    const writtenSum = evals.filter((e) => e.type === '지필').reduce((a, e) => a + Number(e.weight || 0), 0);
    const perfSum = evals.filter((e) => e.type === '수행').reduce((a, e) => a + Number(e.weight || 0), 0);
    const totalWeight = writtenSum + perfSum;
    const isTeacher = state.mode === 'teacher';

    return `
      <div class="card">
        <div class="card-title-row">
          <h3>⚙️ 학점 및 연간 시수 설정</h3>
          <div class="pill-row">
            ${subj.creditOptions.map((opt) => `
              <button class="btn sm ${cr.credits === opt.credits && cr.hours === opt.hours ? 'primary' : ''} ${isTeacher ? '' : 'hidden'}"
                data-set-credit="${subj.id}:${opt.credits}:${opt.hours}">${esc(opt.label)}</button>
            `).join('')}
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;">
          <div class="lesson-box"><h4>과목 유형</h4><strong>${esc(subj.category)} (${esc(subj.grade)} ${esc(subj.semester)})</strong></div>
          <div class="lesson-box"><h4>기준 학점 / 시수</h4><strong>${cr.credits}학점 · 총 ${cr.hours}차시</strong></div>
          <div class="lesson-box"><h4>단원 배당 차시 합계</h4><strong style="color:${totalAllocated === cr.hours ? 'var(--success)' : 'var(--warn)'};">${totalAllocated}차시 ${totalAllocated === cr.hours ? '(일치 ✓)' : '(기준 대비 ' + (totalAllocated - cr.hours > 0 ? '+' : '') + (totalAllocated - cr.hours) + ')'}</strong></div>
          <div class="lesson-box"><h4>채택 교과서</h4><strong>${esc(subj.publisher)}</strong></div>
        </div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <h3>📊 평가 영역 및 반영 비율 (지필 · 수행)</h3>
          <div class="pill-row teacher-only">
            <button class="btn sm" data-eval-preset="${subj.id}:60-40">프리셋 60:40</button>
            <button class="btn sm" data-eval-preset="${subj.id}:50-50">프리셋 50:50</button>
            <button class="btn sm" data-eval-preset="${subj.id}:40-60">프리셋 40:60</button>
            <button class="btn sm" data-eval-preset="${subj.id}:0-100">수행 100%</button>
            <button class="btn sm primary" data-add-eval="${subj.id}">+ 평가 영역 추가</button>
            <button class="btn sm" data-reset-eval="${subj.id}">기본안 복원</button>
          </div>
        </div>

        <div class="weight-meter ${totalWeight === 100 ? 'ok' : 'bad'}">
          <span>지필평가 ${writtenSum}% + 수행평가 ${perfSum}% = 합계 ${totalWeight}%</span>
          <span>${totalWeight === 100 ? '✅ 반영 비율 합계 100% 정상' : '⚠️ 합계가 100%가 되도록 비율을 조정하세요'}</span>
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:90px;">구분</th>
                <th>평가 영역명</th>
                <th style="width:95px;">반영비율(%)</th>
                <th style="width:120px;">평가 시기</th>
                <th>평가 범위</th>
                <th>평가 방법</th>
                ${isTeacher ? '<th style="width:66px;" class="no-print">삭제</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${evals.map((ev, idx) => `
                <tr>
                  <td>
                    ${isTeacher ? `
                      <select data-eval-field="${subj.id}:${idx}:type">
                        <option value="지필" ${ev.type === '지필' ? 'selected' : ''}>지필</option>
                        <option value="수행" ${ev.type === '수행' ? 'selected' : ''}>수행</option>
                      </select>
                    ` : `<span class="pill">${esc(ev.type)}</span>`}
                  </td>
                  <td>${isTeacher ? `<input type="text" value="${esc(ev.name)}" data-eval-field="${subj.id}:${idx}:name" />` : `<strong>${esc(ev.name)}</strong>`}</td>
                  <td>${isTeacher ? `<input type="number" min="0" max="100" value="${ev.weight}" data-eval-field="${subj.id}:${idx}:weight" />` : `<strong class="mono">${ev.weight}%</strong>`}</td>
                  <td>${isTeacher ? `<input type="text" value="${esc(ev.timing)}" data-eval-field="${subj.id}:${idx}:timing" />` : esc(ev.timing)}</td>
                  <td>${isTeacher ? `<input type="text" value="${esc(ev.scope)}" data-eval-field="${subj.id}:${idx}:scope" />` : esc(ev.scope)}</td>
                  <td>${isTeacher ? `<input type="text" value="${esc(ev.method)}" data-eval-field="${subj.id}:${idx}:method" />` : esc(ev.method)}</td>
                  ${isTeacher ? `<td class="no-print"><button class="btn sm danger" data-del-eval="${subj.id}:${idx}">삭제</button></td>` : ''}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <h3>🗓️ 대단원별 시수 배당 및 성취기준 연계표</h3>
          <span style="font-size:12.5px;color:var(--muted);">교사 모드에서 단원별 배당 차시를 직접 조정할 수 있습니다</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:70px;">대단원</th>
                <th>단원명 (교과서 쪽수)</th>
                <th style="width:110px;">배당 차시</th>
                <th>연계 교육과정 성취기준</th>
              </tr>
            </thead>
            <tbody>
              ${subj.units.map((u) => `
                <tr>
                  <td><span class="pill mono">${esc(u.code)}</span></td>
                  <td><strong>${esc(u.title)}</strong> <span style="color:var(--muted);font-size:12.5px;">(${esc(u.pages)})</span></td>
                  <td>
                    ${isTeacher
                      ? `<input type="number" min="1" max="40" value="${getUnitHours(u)}" data-unit-hours="${u.id}" />`
                      : `<strong class="mono">${getUnitHours(u)}차시</strong>`}
                  </td>
                  <td><div class="pill-row">${u.standards.map((c) => `<span class="pill mono">${esc(c)}</span>`).join('')}</div></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <h3>📜 2022 개정 교육과정 성취기준 전체 (${subj.standardsList.length}개)</h3>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th style="width:130px;">성취기준 코드</th><th style="width:170px;">영역</th><th>성취기준 내용</th></tr></thead>
            <tbody>
              ${subj.standardsList.map((st) => `
                <tr>
                  <td><span class="pill mono">${esc(st.code)}</span></td>
                  <td><strong>${esc(st.area)}</strong></td>
                  <td>${esc(st.desc)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Tab 3: Performance Tasks, Minimum Achievement & Seuteuk
  function renderTabAssessment(subj) {
    const isTeacher = state.mode === 'teacher';
    const seuteukNote = state.customSeuteukNotes[subj.id] || '';

    return `
      <div class="section-heading" style="margin-top:0;">
        <h2>🎯 교과서 연계 수행평가 과제 및 채점 기준표 (루브릭)</h2>
        <span class="sub">${isTeacher ? '채점 기준표의 상·중·하 문구를 클릭해 학교 실정에 맞게 바로 수정할 수 있습니다' : '수행평가 과제 단계와 평가 기준을 확인하세요'}</span>
      </div>

      ${subj.performanceTasks.map((task) => {
        const rubric = getRubric(task);
        return `
          <article class="pt-card">
            <div class="card-title-row" style="margin-bottom:8px;">
              <div>
                <div class="pill-row" style="margin-bottom:5px;">
                  <span class="pill">${esc(task.unit)}</span>
                  <span class="pill mono">${esc(task.pages)}</span>
                  ${task.standards.map((c) => `<span class="pill mono">${esc(c)}</span>`).join('')}
                </div>
                <h3 style="margin:0;font-size:17px;">${esc(task.title)}</h3>
              </div>
              <div class="pill-row no-print">
                <button class="btn sm primary" data-open-worksheet="${subj.id}:${task.id}">🖨️ 학생용 활동지 보기·인쇄</button>
                ${isTeacher ? `<button class="btn sm" data-reset-rubric="${task.id}">기본 루브릭 복원</button>` : ''}
              </div>
            </div>
            <p style="margin:0 0 8px;color:var(--ink-2);font-size:14px;">${esc(task.summary)}</p>

            <div class="step-chips">
              ${task.steps.map((st, i) => `<span class="step-chip"><strong>Step ${i + 1}.</strong> ${esc(st)}</span>`).join('')}
            </div>

            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th style="width:180px;">평가 요소</th>
                    <th>상 (우수)</th>
                    <th>중 (보통)</th>
                    <th>하 (노력 요함)</th>
                  </tr>
                </thead>
                <tbody>
                  ${rubric.map((row, rIdx) => `
                    <tr>
                      <td>
                        ${isTeacher
                          ? `<textarea class="rubric-cell-edit" style="font-weight:700;" data-rubric="${task.id}:${rIdx}:criterion">${esc(row.criterion)}</textarea>`
                          : `<strong>${esc(row.criterion)}</strong>`}
                      </td>
                      <td>
                        ${isTeacher
                          ? `<textarea class="rubric-cell-edit" data-rubric="${task.id}:${rIdx}:high">${esc(row.high)}</textarea>`
                          : esc(row.high)}
                      </td>
                      <td>
                        ${isTeacher
                          ? `<textarea class="rubric-cell-edit" data-rubric="${task.id}:${rIdx}:mid">${esc(row.mid)}</textarea>`
                          : esc(row.mid)}
                      </td>
                      <td>
                        ${isTeacher
                          ? `<textarea class="rubric-cell-edit" data-rubric="${task.id}:${rIdx}:low">${esc(row.low)}</textarea>`
                          : esc(row.low)}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </article>
        `;
      }).join('')}

      <div class="card teacher-only">
        <div class="card-title-row">
          <h3>🛡️ 최소 성취수준 보장지도 (학점 이수 기준 · 예방/보충지도)</h3>
          <span class="pill">${esc(subj.minAchievement.source)}</span>
        </div>
        <div class="callout warn">${esc(subj.minAchievement.policy)}</div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th style="width:200px;">영역</th><th>최소 능력 수행 특성 (성취율 40% 도달 목표)</th><th style="width:260px;">예방·보충 지도 전략</th></tr></thead>
            <tbody>
              ${subj.minAchievement.areas.map((a) => `
                <tr>
                  <td><strong>${esc(a.area)}</strong></td>
                  <td><ul style="margin:0;padding-left:18px;">${a.minimalAbilities.map((m) => `<li>${esc(m)}</li>`).join('')}</ul></td>
                  <td>${esc(a.strategy)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card teacher-only">
        <div class="card-title-row">
          <h3>✍️ 세부능력 및 특기사항 (세특) 관찰 포인트 & 기록 가이드</h3>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th style="width:190px;">단원</th><th>수업·수행 중 핵심 관찰 포인트</th><th style="width:260px;">핵심 기록 키워드</th></tr></thead>
            <tbody>
              ${subj.seteukPoints.map((sp) => `
                <tr>
                  <td><strong>${esc(sp.unit)}</strong></td>
                  <td>${esc(sp.focus)}</td>
                  <td><div class="tag-list">${sp.keywords.map((k) => `<span class="tag">${esc(k)}</span>`).join('')}</div></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div style="margin-top:14px;">
          <label style="font-size:13px;font-weight:700;color:var(--ink-2);">📝 ${esc(subj.name)} 세특 관찰 기록 메모 / 학교별 유의사항</label>
          <textarea class="memo-input" data-seuteuk-note="${subj.id}" placeholder="수행평가와 연계해 학생별 과정·성장·진로 연결 포인트를 어떻게 관찰·기록할지 메모해 두세요...">${esc(seuteukNote)}</textarea>
        </div>
      </div>
    `;
  }

  // Tab 4: Subject Winter Break Study Note (Teacher Only)
  function renderTabStudy(subj, prog) {
    const subjNote = state.subjectNotes[subj.id] || '';
    return `
      <div class="card">
        <div class="card-title-row">
          <h3>❄️ ${esc(subj.name)} 겨울방학 교재 연구 체크리스트</h3>
          <span class="pill mono">${prog.doneChecks}/${prog.totalChecks} 완료 (${prog.pct}%)</span>
        </div>
        <div class="callout">
          📁 <strong>로컬 원본 자료 참고 경로:</strong> <code style="font-family:var(--font-mono);">${esc(subj.localRefHint)}</code>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:85px;">단원</th>
                <th>소단원명 (쪽수)</th>
                <th>4단계 연구 체크</th>
                <th style="width:240px;">개인 연구 메모</th>
              </tr>
            </thead>
            <tbody>
              ${subj.units.map((u) => u.lessons.map((l) => {
                const chk = getLessonChecks(l.id);
                const memo = state.lessonMemos[l.id] || '';
                return `
                  <tr>
                    <td><span class="pill mono">${esc(l.code)}</span></td>
                    <td><strong>${esc(l.title)}</strong><div style="font-size:12px;color:var(--muted);">${esc(l.pages)}</div></td>
                    <td>
                      <div style="display:flex;flex-wrap:wrap;gap:6px;">
                        ${[
                          ['concept', '개념 이해'],
                          ['lab', '실습 실행'],
                          ['material', 'PPT·활동지'],
                          ['eval', '평가 구상']
                        ].map(([k, lbl]) => `
                          <label class="check-pill ${chk[k] ? 'checked' : ''}">
                            <input type="checkbox" data-chk-lesson="${l.id}" data-chk-key="${k}" ${chk[k] ? 'checked' : ''} />
                            ${lbl}
                          </label>
                        `).join('')}
                      </div>
                    </td>
                    <td><input type="text" value="${esc(memo)}" data-quick-memo="${l.id}" placeholder="메모 입력..." /></td>
                  </tr>
                `;
              }).join('')).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-title-row">
          <h3>💻 실습 환경·도구 사전 세팅 체크리스트 (개학 전 필수 점검)</h3>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${subj.tools.map((t, idx) => {
            const key = subj.id + ':' + idx;
            const checked = !!state.toolChecks[key];
            return `
              <label class="check-pill ${checked ? 'checked' : ''}" style="padding:10px 14px;justify-content:space-between;width:100%;">
                <span style="display:flex;align-items:center;gap:10px;">
                  <input type="checkbox" data-tool-check="${key}" ${checked ? 'checked' : ''} />
                  <span><strong>${esc(t.name)}</strong> — <span style="color:var(--muted);">${esc(t.usage)}</span></span>
                </span>
                <span class="pill">${esc(t.type)}</span>
              </label>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-title-row"><h3>📓 ${esc(subj.name)} 종합 연구 노트 (겨울방학 정리)</h3></div>
        <textarea class="memo-input" style="min-height:150px;" data-subject-note="${subj.id}" placeholder="저자 직강 연수 핵심 포인트, 타 과목(예: 정보 ↔ 인공지능 수학 ↔ 인공지능 기초 ↔ 데이터 과학) 연계 아이디어, 학교 컴퓨터실/교구 구매 목록 등을 자유롭게 기록하세요...">${esc(subjNote)}</textarea>
      </div>
    `;
  }

  // ==================== GLOBAL SEARCH ====================
  function buildSearchIndex() {
    const items = [];
    getSubjects().forEach((s) => {
      items.push({ type: '과목', subjId: s.id, tab: 'lessons', title: `${s.name} (${s.grade} ${s.semester})`, sub: s.summary, text: `${s.name} ${s.grade} ${s.semester} ${s.summary}` });
      s.units.forEach((u) => {
        u.lessons.forEach((l) => {
          items.push({
            type: '단원', lessonId: l.id,
            subjId: s.id,
            tab: 'lessons',
            title: `[${s.shortName}] ${l.code} ${l.title}`,
            sub: `${l.pages} · ${l.concepts.slice(0, 4).join(', ')}`,
            text: `${s.name} ${u.title} ${l.title} ${l.concepts.join(' ')} ${l.activities} ${l.standards.join(' ')} ${l.tools.join(' ')}`
          });
        });
      });
      s.standardsList.forEach((st) => {
        items.push({
          type: '성취기준',
          subjId: s.id,
          tab: 'plan',
          title: `${st.code} (${s.shortName} · ${st.area})`,
          sub: st.desc,
          text: `${st.code} ${st.area} ${st.desc} ${s.name}`
        });
      });
      s.performanceTasks.forEach((pt) => {
        items.push({
          type: '수행평가',
          subjId: s.id,
          tab: 'assessment',
          title: `[${s.shortName} 수행] ${pt.title}`,
          sub: `${pt.pages} · ${pt.summary}`,
          text: `${s.name} ${pt.title} ${pt.summary} ${pt.standards.join(' ')}`
        });
      });
    });
    return items;
  }

  const SEARCH_INDEX = buildSearchIndex();

  function setupGlobalSearch() {
    const input = document.getElementById('globalSearchInput');
    const dropdown = document.getElementById('searchDropdown');
    if (!input || !dropdown) return;

    // '사물인터넷'과 '사물 인터넷'을 모두 찾도록 띄어쓰기를 무시한다
    const norm = (t) => t.toLowerCase().replace(/\s+/g, '');
    let hits = [];
    let active = 0;

    const setActive = (i) => {
      active = i;
      dropdown.querySelectorAll('.search-hit').forEach((el, idx) => el.classList.toggle('active', idx === i));
      const el = dropdown.querySelector('.search-hit.active');
      if (el) el.scrollIntoView({ block: 'nearest' });
    };

    const openHit = (h) => {
      if (!h) return;
      hits = [];
      dropdown.classList.add('hidden');
      input.value = '';
      input.blur();
      navigate('subject:' + h.subjId, h.tab, h.lessonId);
    };

    input.addEventListener('input', () => {
      const q = norm(input.value);
      hits = [];
      if (!q) {
        dropdown.classList.add('hidden');
        dropdown.innerHTML = '';
        return;
      }
      hits = SEARCH_INDEX.filter((it) => norm(it.text).includes(q)).slice(0, 12);
      if (!hits.length) {
        dropdown.innerHTML = '<div class="search-hit"><div class="search-hit-title" style="color:var(--muted);">검색 결과가 없습니다.</div></div>';
      } else {
        dropdown.innerHTML = hits.map((h, i) => `
          <div class="search-hit" data-hit-idx="${i}">
            <div class="search-hit-top"><span class="pill">${esc(h.type)}</span></div>
            <div class="search-hit-title">${esc(h.title)}</div>
            <div style="font-size:12px;color:var(--muted);">${esc(h.sub)}</div>
          </div>
        `).join('');
        dropdown.querySelectorAll('.search-hit').forEach((el, idx) => {
          el.addEventListener('click', () => openHit(hits[idx]));
        });
        setActive(0);
      }
      dropdown.classList.remove('hidden');
    });

    // Enter: 고른 결과 열기, ↑↓: 고르기, Esc: 닫기
    let enterWhileComposing = false;
    input.addEventListener('keydown', (e) => {
      if (e.isComposing) { // 한글을 조합하는 중이면 글자가 완성된 뒤에 연다
        enterWhileComposing = e.code === 'Enter' || e.code === 'NumpadEnter';
        return;
      }
      if (dropdown.classList.contains('hidden') || !hits.length) return;
      if (e.key === 'Enter') openHit(hits[active]);
      else if (e.key === 'ArrowDown') setActive((active + 1) % hits.length);
      else if (e.key === 'ArrowUp') setActive((active + hits.length - 1) % hits.length);
      else if (e.key === 'Escape') dropdown.classList.add('hidden');
      else return;
      e.preventDefault();
    });
    input.addEventListener('compositionend', () => {
      if (!enterWhileComposing) return;
      enterWhileComposing = false;
      setTimeout(() => openHit(hits[active]), 0);
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrap')) dropdown.classList.add('hidden');
    });
  }

  // ==================== EVENT BINDING FOR DYNAMIC CANVAS ====================
  function bindCanvasEvents() {
    const canvas = document.getElementById('mainCanvas');

    canvas.querySelectorAll('[data-open-subject]').forEach((el) => {
      el.addEventListener('click', () => navigate('subject:' + el.getAttribute('data-open-subject'), 'lessons'));
    });

    canvas.querySelectorAll('[data-open-subject-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        const [sid, t] = el.getAttribute('data-open-subject-tab').split(':');
        navigate('subject:' + sid, t);
      });
    });

    const homeW = document.getElementById('homeGoWinterBtn');
    if (homeW) homeW.addEventListener('click', () => navigate('winter'));
    const homeE = document.getElementById('homeGoEvalBtn');
    if (homeE) homeE.addEventListener('click', () => navigate('overview-eval'));

    canvas.querySelectorAll('[data-switch-tab]').forEach((el) => {
      el.addEventListener('click', () => {
        state.currentTab = el.getAttribute('data-switch-tab');
        saveState();
        render();
        const sim = document.getElementById('sim-' + el.getAttribute('data-lab-target'));
        if (sim) sim.scrollIntoView({ block: 'start' });
      });
    });

    canvas.querySelectorAll('[data-unit-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        state.unitFilter = el.getAttribute('data-unit-filter');
        saveState();
        render();
        const tabs = document.querySelector('.tab-bar');
        if (tabs) window.scrollTo(0, tabs.offsetTop - 70);
      });
    });

    canvas.querySelectorAll('[data-winter-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        state.winterFilter = el.getAttribute('data-winter-filter');
        render();
      });
    });

    // Lesson study status buttons
    canvas.querySelectorAll('[data-set-status]').forEach((el) => {
      el.addEventListener('click', () => {
        const [lid, st] = el.getAttribute('data-set-status').split(':');
        state.lessonStatus[lid] = st;
        if (st === 'done') {
          state.lessonChecks[lid] = { concept: true, lab: true, material: true, eval: true };
        }
        saveState();
        render();
        showToast(st === 'done' ? '단원 연구를 완료로 표시했습니다!' : '연구 상태를 변경했습니다.');
      });
    });

    // 4-stage winter break checkboxes
    canvas.querySelectorAll('[data-chk-lesson]').forEach((el) => {
      el.addEventListener('change', () => {
        const lid = el.getAttribute('data-chk-lesson');
        const key = el.getAttribute('data-chk-key');
        const cur = getLessonChecks(lid);
        cur[key] = el.checked;
        state.lessonChecks[lid] = cur;
        const doneCount = ['concept', 'lab', 'material', 'eval'].filter((k) => cur[k]).length;
        state.lessonStatus[lid] = doneCount === 4 ? 'done' : doneCount > 0 ? 'doing' : 'todo';
        saveState();
        render();
      });
    });

    // Tool checkboxes
    canvas.querySelectorAll('[data-tool-check]').forEach((el) => {
      el.addEventListener('change', () => {
        state.toolChecks[el.getAttribute('data-tool-check')] = el.checked;
        saveState();
        render();
      });
    });

    // Lesson memos (textarea & quick input)
    canvas.querySelectorAll('[data-lesson-memo], [data-quick-memo]').forEach((el) => {
      const lid = el.getAttribute('data-lesson-memo') || el.getAttribute('data-quick-memo');
      el.addEventListener('input', () => {
        state.lessonMemos[lid] = el.value;
        saveState();
      });
    });

    // Subject comprehensive study notes
    canvas.querySelectorAll('[data-subject-note]').forEach((el) => {
      el.addEventListener('input', () => {
        state.subjectNotes[el.getAttribute('data-subject-note')] = el.value;
        saveState();
      });
    });

    // Seuteuk notes
    canvas.querySelectorAll('[data-seuteuk-note]').forEach((el) => {
      el.addEventListener('input', () => {
        state.customSeuteukNotes[el.getAttribute('data-seuteuk-note')] = el.value;
        saveState();
      });
    });

    // Credit preset selector
    canvas.querySelectorAll('[data-set-credit]').forEach((el) => {
      el.addEventListener('click', () => {
        const [sid, credits, hours] = el.getAttribute('data-set-credit').split(':');
        state.customCredits[sid] = { credits: Number(credits), hours: Number(hours) };
        saveState();
        render();
        showToast(`${credits}학점 (${hours}차시) 기준으로 변경되었습니다.`);
      });
    });

    // Unit hours edit
    canvas.querySelectorAll('[data-unit-hours]').forEach((el) => {
      el.addEventListener('change', () => {
        const uid = el.getAttribute('data-unit-hours');
        const val = Math.max(1, parseInt(el.value, 10) || 1);
        state.customUnitHours[uid] = val;
        saveState();
        render();
      });
    });

    // Assessment plan edits
    canvas.querySelectorAll('[data-eval-field]').forEach((el) => {
      el.addEventListener('change', () => {
        const [sid, idxStr, field] = el.getAttribute('data-eval-field').split(':');
        const subj = getSubject(sid);
        const list = getAssessments(subj);
        const idx = Number(idxStr);
        if (list[idx]) {
          list[idx][field] = field === 'weight' ? Math.max(0, Math.min(100, Number(el.value) || 0)) : el.value;
          state.customAssessments[sid] = list;
          saveState();
          render();
        }
      });
    });

    canvas.querySelectorAll('[data-add-eval]').forEach((el) => {
      el.addEventListener('click', () => {
        const sid = el.getAttribute('data-add-eval');
        const subj = getSubject(sid);
        const list = getAssessments(subj);
        list.push({
          id: sid + '-ev-' + Date.now(),
          type: '수행',
          name: '새 수행평가 영역',
          weight: 0,
          timing: '시기 입력',
          scope: '단원 범위',
          method: '실습·보고서'
        });
        state.customAssessments[sid] = list;
        saveState();
        render();
        showToast('평가 영역이 추가되었습니다. 반영 비율을 조정하세요.');
      });
    });

    canvas.querySelectorAll('[data-del-eval]').forEach((el) => {
      el.addEventListener('click', () => {
        const [sid, idxStr] = el.getAttribute('data-del-eval').split(':');
        const subj = getSubject(sid);
        const list = getAssessments(subj);
        list.splice(Number(idxStr), 1);
        state.customAssessments[sid] = list;
        saveState();
        render();
        showToast('평가 영역을 삭제했습니다.');
      });
    });

    canvas.querySelectorAll('[data-reset-eval]').forEach((el) => {
      el.addEventListener('click', () => {
        const sid = el.getAttribute('data-reset-eval');
        delete state.customAssessments[sid];
        saveState();
        render();
        showToast('출판사 기본 평가계획으로 복원했습니다.');
      });
    });

    // Rubric editing + auto height
    function autoResize(ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.max(76, ta.scrollHeight + 4) + 'px';
    }
    canvas.querySelectorAll('[data-rubric]').forEach((el) => {
      autoResize(el);
      el.addEventListener('input', () => {
        autoResize(el);
        const [taskId, rIdxStr, field] = el.getAttribute('data-rubric').split(':');
        // Find task
        let foundTask = null;
        getSubjects().forEach((s) => {
          s.performanceTasks.forEach((pt) => { if (pt.id === taskId) foundTask = pt; });
        });
        if (!foundTask) return;
        const rub = getRubric(foundTask);
        const rIdx = Number(rIdxStr);
        if (rub[rIdx]) {
          rub[rIdx][field] = el.value;
          state.customRubrics[taskId] = rub;
          saveState();
        }
      });
    });

    canvas.querySelectorAll('[data-reset-rubric]').forEach((el) => {
      el.addEventListener('click', () => {
        const taskId = el.getAttribute('data-reset-rubric');
        delete state.customRubrics[taskId];
        saveState();
        render();
        showToast('기본 채점 기준표로 복원했습니다.');
      });
    });

    // Stage 2: Toggle lesson details
    canvas.querySelectorAll('[data-toggle-detail]').forEach((el) => {
      el.addEventListener('click', () => {
        const lid = el.getAttribute('data-toggle-detail');
        state.expandedLessons[lid] = state.expandedLessons[lid] === false;
        saveState();
        render();
      });
    });

    // 라즈베리 파이 전용 모드의 단계 바꾸기
    canvas.querySelectorAll('[data-pi-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const box = btn.closest('.pi-mode');
        box.querySelectorAll('[data-pi-step]').forEach((b) => {
          b.classList.toggle('primary', b === btn);
          b.setAttribute('aria-pressed', b === btn);
        });
        box.querySelectorAll('[data-pi-panel]').forEach((p) => p.classList.toggle('is-off', p.dataset.piPanel !== btn.dataset.piStep));
      });
    });

    // Copy code snippet
    canvas.querySelectorAll('[data-copy-code]').forEach((el) => {
      el.addEventListener('click', () => {
        const lid = el.getAttribute('data-copy-code');
        const pre = document.getElementById('code-' + lid);
        if (!pre) return;
        const text = pre.textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => showToast('실습 코드를 클립보드에 복사했습니다!'));
        } else {
          showToast('코드를 드래그해 복사해 주세요.');
        }
      });
    });

    // Interactive quiz answer check
    canvas.querySelectorAll('[data-quiz-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [lid, qiStr, oiStr] = btn.getAttribute('data-quiz-pick').split(':');
        const det = (window.LESSON_DETAILS || {})[lid];
        if (!det || !det.quiz) return;
        const q = det.quiz[Number(qiStr)];
        const picked = Number(oiStr);
        const box = canvas.querySelector(`[data-quiz-box="${lid}-${qiStr}"]`);
        const expEl = canvas.querySelector(`[data-quiz-exp="${lid}-${qiStr}"]`);
        if (box) {
          box.querySelectorAll('.quiz-opt-btn').forEach((b, idx) => {
            b.classList.remove('correct', 'wrong');
            if (idx === q.ans) b.classList.add('correct');
            else if (idx === picked) b.classList.add('wrong');
          });
        }
        if (expEl) {
          const ok = picked === q.ans;
          expEl.innerHTML = `<strong>${ok ? '✅ 정답입니다!' : '❌ 오답입니다. 정답은 ' + (q.ans + 1) + '번입니다.'}</strong> ${esc(q.exp)}`;
          expEl.classList.remove('hidden');
        }
      });
    });

    // Assessment weight presets (60:40, 50:50, 40:60, 0:100)
    canvas.querySelectorAll('[data-eval-preset]').forEach((el) => {
      el.addEventListener('click', () => {
        const [sid, preset] = el.getAttribute('data-eval-preset').split(':');
        const subj = getSubject(sid);
        if (!subj) return;
        let next = [];
        if (preset === '60-40') {
          next = [
            { id: sid + '-m', type: '지필', name: '1차 지필평가 (중간)', weight: 30, timing: '중간고사', scope: '전반부 단원', method: '선택형 + 서·논술형' },
            { id: sid + '-f', type: '지필', name: '2차 지필평가 (기말)', weight: 30, timing: '기말고사', scope: '후반부 단원', method: '선택형 + 서·논술형' },
            { id: sid + '-p1', type: '수행', name: '수행평가 1 (실습·탐구)', weight: 20, timing: '학기 중', scope: '핵심 단원', method: '실습·보고서' },
            { id: sid + '-p2', type: '수행', name: '수행평가 2 (프로젝트)', weight: 20, timing: '학기 말', scope: '종합 프로젝트', method: '프로젝트·발표' }
          ];
        } else if (preset === '50-50') {
          next = [
            { id: sid + '-m', type: '지필', name: '1차 지필평가 (중간)', weight: 25, timing: '중간고사', scope: '전반부 단원', method: '선택형 + 서·논술형' },
            { id: sid + '-f', type: '지필', name: '2차 지필평가 (기말)', weight: 25, timing: '기말고사', scope: '후반부 단원', method: '선택형 + 서·논술형' },
            { id: sid + '-p1', type: '수행', name: '수행평가 1 (실습·탐구)', weight: 25, timing: '학기 중', scope: '핵심 단원', method: '실습·보고서' },
            { id: sid + '-p2', type: '수행', name: '수행평가 2 (프로젝트)', weight: 25, timing: '학기 말', scope: '종합 프로젝트', method: '프로젝트·발표' }
          ];
        } else if (preset === '40-60') {
          next = [
            { id: sid + '-f', type: '지필', name: '지필평가 (1회 실시)', weight: 40, timing: '기말고사', scope: '핵심 개념 단원', method: '선택형 + 서·논술형' },
            { id: sid + '-p1', type: '수행', name: '수행평가 1 (실습·과정)', weight: 30, timing: '학기 중', scope: '전반부 단원', method: '실습·활동지' },
            { id: sid + '-p2', type: '수행', name: '수행평가 2 (프로젝트)', weight: 30, timing: '학기 말', scope: '후반부 프로젝트', method: '프로젝트·발표' }
          ];
        } else {
          next = [
            { id: sid + '-p1', type: '수행', name: '수행평가 1 (개념·탐구)', weight: 30, timing: '학기 초~중', scope: '전반부 단원', method: '활동지·실습' },
            { id: sid + '-p2', type: '수행', name: '수행평가 2 (실습·분석)', weight: 35, timing: '학기 중', scope: '중반부 단원', method: '실습 보고서' },
            { id: sid + '-p3', type: '수행', name: '수행평가 3 (융합 프로젝트)', weight: 35, timing: '학기 말', scope: '종합 프로젝트', method: '산출물·발표' }
          ];
        }
        state.customAssessments[sid] = next;
        saveState();
        render();
        showToast(`평가 비율 프리셋(${preset.replace('-', ':')})을 적용했습니다.`);
      });
    });

    // Open Printable A4 Student Worksheet Modal
    canvas.querySelectorAll('[data-open-worksheet]').forEach((el) => {
      el.addEventListener('click', () => {
        const [sid, tid] = el.getAttribute('data-open-worksheet').split(':');
        const subj = getSubject(sid);
        const task = subj && subj.performanceTasks.find((t) => t.id === tid);
        if (!subj || !task) return;
        openWorksheetModal(subj, task);
      });
    });

    // Mount interactive labs if present on current canvas
    if (window.PORTAL_LABS) {
      window.PORTAL_LABS.mountLabs(canvas);
    }
  }

  function openWorksheetModal(subj, task) {
    const modal = document.getElementById('worksheetModal');
    const paper = document.getElementById('worksheetContent');
    if (!modal || !paper) return;
    const rubric = getRubric(task);
    paper.innerHTML = `
      <div class="ws-header">
        <div>
          <div style="font-size:12.5px;color:#475569;font-weight:700;">${esc(subj.grade)} ${esc(subj.semester)} · ${esc(subj.name)} 수행평가 활동지 (${esc(task.pages)})</div>
          <div class="ws-title">${esc(task.title)}</div>
        </div>
        <div class="ws-student-box">
          <span>학년: ___</span><span>반: ___</span><span>번호: ___</span><span>이름: ____________</span>
        </div>
      </div>

      <div style="background:#F8FAFC;border:1px solid #CBD5E1;border-radius:6px;padding:10px 14px;margin-bottom:14px;font-size:13px;">
        <strong>[과제 안내]</strong> ${esc(task.summary)}<br/>
        <strong>[연계 성취기준]</strong> ${esc(task.standards.join(', '))}
      </div>

      <h4 style="margin:14px 0 6px;font-size:14.5px;">1. 단계별 수행 기록</h4>
      ${task.steps.map((st, i) => `
        <div style="font-size:13px;font-weight:700;margin-top:8px;">Step ${i + 1}. ${esc(st)}</div>
        <div class="ws-write-box">※ 탐구 내용·설계 과정·실행 결과·근거를 구체적으로 작성하세요.</div>
      `).join('')}

      <h4 style="margin:16px 0 8px;font-size:14.5px;">2. 채점 기준표 (루브릭)</h4>
      <table class="data-table" style="border:1px solid #CBD5E1;">
        <thead>
          <tr><th style="width:150px;">평가 요소</th><th>상 (우수)</th><th>중 (보통)</th><th>하 (노력 요함)</th></tr>
        </thead>
        <tbody>
          ${rubric.map((r) => `
            <tr>
              <td><strong>${esc(r.criterion)}</strong></td>
              <td>${esc(r.high)}</td>
              <td>${esc(r.mid)}</td>
              <td>${esc(r.low)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>

      <h4 style="margin:16px 0 8px;font-size:14.5px;">3. 자기 성찰 및 동료 피드백</h4>
      <div class="ws-write-box" style="min-height:60px;">※ 활동을 통해 새롭게 알게 된 점, 어려웠던 부분과 해결 방법, 개선하고 싶은 점을 기록하세요.</div>
    `;
    modal.classList.remove('hidden');
  }

  // Main render dispatcher
  function render() {
    renderChrome();
    const canvas = document.getElementById('mainCanvas');
    if (!canvas) return;

    if (state.currentView === 'home') {
      canvas.innerHTML = renderHome();
    } else if (state.currentView === 'winter') {
      canvas.innerHTML = renderWinterRoom();
    } else if (state.currentView === 'overview-eval') {
      canvas.innerHTML = renderOverviewEval();
    } else if (state.currentView.startsWith('subject:')) {
      const id = state.currentView.replace('subject:', '');
      const subj = getSubject(id);
      canvas.innerHTML = subj ? renderSubjectWorkspace(subj) : renderHome();
    } else {
      canvas.innerHTML = renderHome();
    }

    bindCanvasEvents();
    syncHash();
  }

  // ==================== STATIC TOPBAR / SIDEBAR CONTROLS ====================
  function initControls() {
    document.getElementById('brandHomeBtn').addEventListener('click', () => navigate('home'));
    document.getElementById('navHome').addEventListener('click', () => navigate('home'));
    document.getElementById('navWinter').addEventListener('click', () => navigate('winter'));
    document.getElementById('navOverviewEval').addEventListener('click', () => navigate('overview-eval'));

    document.getElementById('btnStudentMode').addEventListener('click', () => {
      state.mode = 'student';
      if (state.currentView === 'winter' || state.currentView === 'overview-eval') {
        state.currentView = 'home';
      }
      saveState();
      render();
      showToast('학생 수업 모드로 전환되었습니다 (교사 메모·평가 관리 숨김).');
    });

    document.getElementById('btnTeacherMode').addEventListener('click', () => {
      state.mode = 'teacher';
      saveState();
      render();
      showToast('교사 연구·평가 모드로 전환되었습니다.');
    });

    document.getElementById('btnBoardZoom').addEventListener('click', () => {
      state.boardZoom = !state.boardZoom;
      saveState();
      renderChrome();
      showToast(state.boardZoom ? '전자칠판 확대 보기 활성화' : '기본 글자 크기로 복귀');
    });

    document.getElementById('btnPrintPage').addEventListener('click', () => {
      document.body.classList.remove('printing-worksheet');
      window.print();
    });

    const btnCloseWs = document.getElementById('btnCloseWorksheet');
    const btnPrintWs = document.getElementById('btnPrintWorksheet');
    const wsModal = document.getElementById('worksheetModal');
    if (btnCloseWs && wsModal) {
      btnCloseWs.addEventListener('click', () => wsModal.classList.add('hidden'));
      wsModal.addEventListener('click', (e) => { if (e.target === wsModal) wsModal.classList.add('hidden'); });
    }
    if (btnPrintWs) {
      btnPrintWs.addEventListener('click', () => {
        document.body.classList.add('printing-worksheet');
        window.print();
        setTimeout(() => document.body.classList.remove('printing-worksheet'), 400);
      });
    }

    document.getElementById('btnEditPortalTitle').addEventListener('click', () => {
      const next = prompt('포털 상단 제목을 입력하세요 (예: 2027 ○○고 정보·AI·수학 수업 포털):', state.portalTitle);
      if (next && next.trim()) {
        state.portalTitle = next.trim();
        saveState();
        render();
        showToast('포털 제목이 변경되었습니다.');
      }
    });

    // Export JSON backup
    document.getElementById('btnExportJson').addEventListener('click', () => {
      const payload = {
        exportedAt: new Date().toISOString(),
        version: 'v1',
        state: state
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = '수업포털_교재연구_평가계획_백업_' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('교재연구 메모와 평가계획 백업 파일(JSON)을 저장했습니다.');
    });

    // Import JSON backup
    document.getElementById('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          const imported = parsed.state || parsed;
          state = Object.assign(state, imported);
          saveState();
          render();
          showToast('백업 데이터를 성공적으로 불러왔습니다!');
        } catch (err) {
          showToast('올바른 JSON 백업 파일이 아닙니다.');
        }
      };
      reader.readAsText(file, 'utf-8');
      e.target.value = '';
    });

    setupGlobalSearch();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initControls();
    if (location.hash.length > 1) applyHash(location.hash.slice(1));
    syncHash(true);
    render();
    window.addEventListener('hashchange', () => {
      const hash = location.hash.slice(1);
      if (hash === currentHash()) return;
      if (applyHash(hash)) {
        saveState();
        render();
        window.scrollTo(0, 0);
      } else {
        syncHash(true);
      }
    });
  });
})();
