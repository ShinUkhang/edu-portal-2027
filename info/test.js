(() => {
  const ALL = window.UNIT_TESTS, id = new URLSearchParams(location.search).get('id') || 'u1', T = ALL[id], $ = s => document.querySelector(s), main = $('#test');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 시험 번호의 앞 글자로 과목을 안다. [이름, 과목 첫 화면, 다시 볼 수업의 주소 앞부분]
  const SUBJECTS = {
    u: ['정보', 'index.html', 'index.html#'], am: ['인공지능 수학', '../aimath/index.html', '../aimath/index.html#'], ai: ['인공지능 기초', '../index.html#ai-basics', '../index.html#ai-basics/'],
    ds: ['데이터 과학', '../index.html#data-science', '../index.html#data-science/'], sw: ['소프트웨어와 생활', '../index.html#sw-life', '../index.html#sw-life/']
  };
  const prefix = id.replace(/\d+$/, ''), [subject, home, lesson] = SUBJECTS[prefix] || SUBJECTS.u;
  $('.brand').textContent = subject; $('.brand').href = $('#toc-link').href = home;
  if (!T) { main.innerHTML = '<p>시험을 찾을 수 없습니다. <a href="../index.html">통합 포털로 가기</a></p>'; return; }
  document.title = `${subject} ${T.title}`;
  const fields = T.q.map(q => q.f || [q.blank ? { l: '', b: q.blank } : { l: '', o: q.o, a: q.a }]);
  const siblings = Object.keys(ALL).filter(k => k.replace(/\d+$/, '') === prefix), next = siblings[siblings.indexOf(id) + 1];

  // 탭을 닫으면 사라지는 저장소만 쓴다. 학교 공용 PC에서 앞사람의 답이 남지 않는다.
  const KEY = 'unit-test-2-' + id, fresh = () => ({ view: 'intro', ans: {}, only: null, hint: {}, tried: {} });
  let S = fresh();
  try { S = { ...S, ...JSON.parse(sessionStorage.getItem(KEY) || '{}') }; } catch (e) { /* 저장된 답을 읽지 못하면 새로 시작한다 */ }
  const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 저장하지 못해도 시험은 볼 수 있다 */ } };

  // 띄어쓰기, 대소문자, 괄호 차이는 틀린 것으로 보지 않는다. 숫자의 점, 쉼표, 음수 부호는 남긴다.
  const norm = s => { const t = String(s).toLowerCase().replace(/[−–]/g, '-').replace(/[\s·'"()\[\]]/g, ''); return /\d/.test(t) ? t : t.replace(/[.,-]/g, ''); };
  const list = () => S.only || T.q.map((_, i) => i);
  const value = (i, k) => (S.ans[i] || [])[k];
  const none = v => v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length);
  const empty = i => fields[i].some((_, k) => none(value(i, k)));
  const same = (f, v) => !none(v) && (f.b ? f.b.some(b => norm(b) === norm(v)) : Array.isArray(f.a) ? Array.isArray(v) && f.a.length === v.length && f.a.every(x => v.includes(x)) : v === f.a);
  function right(i) {
    if (!T.q[i].free) return fields[i].every((f, k) => same(f, value(i, k)));
    // 순서를 따지지 않는 빈칸: 정답을 하나씩 짝지어 모두 쓰였는지 본다.
    const left = [...fields[i]];
    return fields[i].every((_, k) => { const at = left.findIndex(f => same(f, value(i, k))); return at >= 0 && left.splice(at, 1); });
  }
  const text = q => esc(q.text).replace(/\[(빈칸|[가-마])\]/g, '<span class="t-blank">$1</span>');
  const answer = f => f.b ? f.b[0] : [].concat(f.a).map(a => f.o[a]).join(', ');
  const mine = (f, v) => none(v) ? '쓰지 않음' : f.b ? v : [].concat(v).map(a => f.o[a]).join(', ');
  const each = (i, show) => fields[i].map((f, k) => (f.l ? f.l + ' ' : '') + show(f, value(i, k))).join(' / ');

  const cards = c => `<div class="concepts">${c.map(([a, b]) => `<div><strong>${esc(a)}</strong><p>${esc(b)}</p></div>`).join('')}</div>`;
  const concepts = () => {
    if (T.concepts) return T.concepts.map(([t, c]) => `<h4>${esc(t)}</h4>${cards(c)}`).join('') + pairs();
    return `<h4>핵심 개념</h4>${cards(T.q.map(q => q.idea).filter(([a], i, all) => all.findIndex(x => x[0] === a) === i))}` + pairs();
  };
  const pairs = () => T.confuse ? `<h4>헷갈리기 쉬운 짝</h4><div class="table-wrap"><table><tr><th>짝</th><th>가르는 방법</th></tr>${T.confuse.map(([a, b]) => `<tr><td><b>${esc(a)}</b></td><td>${esc(b)}</td></tr>`).join('')}</table></div>` : '';

  function input(i, k) {
    const f = fields[i][k], v = value(i, k), many = Array.isArray(f.a);
    if (f.b) return `<label class="t-fill">${esc(f.l || '답')} <input type="text" data-i="${i}" data-k="${k}" value="${esc(none(v) ? '' : v)}" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`;
    return `<div class="t-pick" role="group" aria-label="${esc(f.l || '보기')}">${f.l ? `<b>${esc(f.l)}</b>` : ''}<div class="t-opts">${f.o.map((o, n) => `<label><input type="${many ? 'checkbox' : 'radio'}" name="q${i}-${k}" data-i="${i}" data-k="${k}" value="${n}"${(many ? (v || []).includes(n) : v === n) ? ' checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>${many ? '<small>모두 고르세요.</small>' : ''}</div>`;
  }
  // 문항 하나를 채점한 결과. 틀렸을 때는 정답을 바로 알려 주지 않고 힌트로 이끈다.
  const verdict = i => !S.tried[i] || empty(i) ? '' : right(i) ? `<p class="t-ok">맞았습니다. ${esc(T.q[i].why)}</p>` : `<p class="t-no">아직 아닙니다. ${S.hint[i] ? '힌트를 다시 읽고 답을 고쳐 보세요.' : '힌트를 보고 다시 생각해 보세요.'}</p>`;
  const hint = i => S.hint[i] ? `<p class="t-hint"><b>힌트</b> ${esc(T.q[i].hint)}</p>` : '';

  const views = {
    intro: () => `<p class="question">책을 덮고, 배운 것을 꺼내어 써 보자.</p>
      <ul class="goals"><li>모두 ${T.q.length}문항, 약 ${T.minutes}분입니다.</li><li>${esc(T.note)}</li><li>막히면 [힌트]를, 답이 맞는지 바로 알고 싶으면 [이 문제 채점]을 누르세요.</li><li>다 풀고 전체 채점을 하면 문항마다 해설과 개념 설명이 나옵니다.</li><li>성적에 들어가지 않는 연습입니다. 답은 이 탭을 닫으면 지워집니다.</li></ul>
      <div class="row"><button class="btn primary t-big" data-do="start">시험 시작</button><button class="btn t-big" data-do="learn">개념 먼저 보기</button></div>
      <h4>${esc(subject)}의 단원 마무리 시험</h4><div class="row">${siblings.map(k => k === id ? `<span class="btn small" aria-current="page">${esc(ALL[k].title)} (지금)</span>` : `<a class="btn small" href="test.html?id=${k}">${esc(ALL[k].title)}</a>`).join('')}</div>`,
    learn: () => `${concepts()}<div class="row"><button class="btn primary t-big" data-do="start">책을 덮고 시험 시작</button></div>`,
    exam: () => {
      let kind = '';
      return `<form id="exam">${S.only ? '<p class="question">틀린 문제만 다시 풉니다.</p>' : ''}${list().map(i => {
        const q = T.q[i], head = q.kind !== kind ? `<h4>${esc(kind = q.kind)}</h4>` : '';
        return `${head}<fieldset class="t-q" id="q${i}"><legend><b>${i + 1}.</b> ${text(q)}</legend><div class="t-fields">${fields[i].map((_, k) => input(i, k)).join('')}</div>
          <div class="t-tools"><button type="button" class="btn small" data-hint="${i}">힌트</button><button type="button" class="btn small" data-check="${i}">이 문제 채점</button></div><div class="t-say" aria-live="polite">${hint(i)}${verdict(i)}</div></fieldset>`;
      }).join('')}<div class="t-bar"><span id="left" role="status"></span><button class="btn primary">전체 채점하기</button></div></form>`;
    },
    result: () => {
      const ids = list(), ok = ids.filter(right), wrong = ids.filter(i => !right(i)), alone = ok.filter(i => !S.hint[i] && !S.tried[i]).length;
      const again = wrong.filter((i, at) => wrong.findIndex(j => T.q[j].go === T.q[i].go) === at);
      return `<div class="t-score"><strong>${ok.length} / ${ids.length}</strong><b>${Math.round(ok.length / ids.length * 100)}점</b><p>${wrong.length ? `다시 볼 문항: ${wrong.map(i => `<a href="#r${i}">${i + 1}번</a>`).join(', ')}` : '모두 맞았습니다. 해설의 까닭까지 짝에게 말할 수 있으면 완성입니다.'}<br><small>힌트와 중간 채점 없이 맞힌 문항 ${alone}개 · 힌트를 본 문항 ${ids.filter(i => S.hint[i]).length}개</small></p></div>
        <div class="row no-print">${wrong.length ? '<button class="btn primary" data-do="retry">틀린 문제만 다시 풀기</button>' : ''}<button class="btn" data-do="restart">처음부터 다시</button><button class="btn" data-do="learn">개념 정리 보기</button>${next ? `<a class="btn" href="test.html?id=${next}">다음 단원 시험</a>` : ''}</div>
        ${again.length ? `<div class="row no-print"><b>다시 볼 수업</b>${again.map(i => `<a class="btn small" href="${lesson}${T.q[i].go}">${esc(T.q[i].idea[0])}</a>`).join('')}</div>` : ''}
        <h4>해설과 개념</h4>${ids.map(i => {
          const q = T.q[i], good = right(i);
          return `<article class="t-r ${good ? 'good' : 'bad'}" id="r${i}"><p class="t-text"><b>${i + 1}.</b> ${text(q)}</p>
            <p class="t-mine"><b>${good ? '맞음' : '틀림'}</b> 내 답: ${esc(each(i, mine))}${good ? '' : `<br>정답: <b>${esc(each(i, answer))}</b>`}</p>
            <p><b>해설</b> ${esc(q.why)}</p>${q.not ? `<p><b>주의할 점</b> ${esc(q.not)}</p>` : ''}
            <div class="t-idea"><b>개념: ${esc(q.idea[0])}</b><p>${esc(q.idea[1])}</p><small>교과서 ${q.page}쪽 · <a href="${lesson}${q.go}">수업에서 다시 보기</a></small></div></article>`;
        }).join('')}`;
    }
  };
  function count() {
    const el = $('#left'); if (!el) return;
    const n = list().filter(empty).length;
    el.textContent = n ? `남은 문항 ${n}개` : '모두 풀었습니다';
  }
  const say = (i, extra = '') => { $(`#q${i} .t-say`).innerHTML = hint(i) + (extra || verdict(i)); };
  function show(view) {
    if (view) S.view = view;
    if (!views[S.view]) S.view = 'intro';
    save();
    main.innerHTML = `<div class="kicker">${esc(subject)} · 단원 마무리 · ${esc(T.book)}</div><h3>${esc(T.title)}</h3>${views[S.view]()}`;
    count(); window.scrollTo({ top: 0, behavior: 'instant' });
  }
  main.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.hint) { const i = +b.dataset.hint; S.hint[i] = 1; save(); return say(i); }
    if (b.dataset.check) {
      const i = +b.dataset.check;
      if (empty(i)) return say(i, '<p class="t-no">답을 먼저 모두 채워 주세요.</p>');
      S.tried[i] = 1; save(); return say(i);
    }
    const act = b.dataset.do; if (!act) return;
    if (act === 'learn') return show('learn');
    if (act === 'retry') { S.only = list().filter(i => !right(i)); S.only.forEach(i => { delete S.ans[i]; delete S.hint[i]; delete S.tried[i]; }); return show('exam'); }
    S = fresh(); show('exam');
  });
  main.addEventListener('input', e => {
    const { i, k } = e.target.dataset; if (i === undefined) return;
    const a = S.ans[i] = S.ans[i] || [], f = fields[i][k];
    a[k] = f.b ? e.target.value.trim() : Array.isArray(f.a) ? [...main.querySelectorAll(`[name="q${i}-${k}"]:checked`)].map(x => +x.value) : +e.target.value;
    // 답을 고치면 앞의 채점 결과를 지운다. 다시 채점할 때까지 맞았는지 알 수 없게 한다.
    const old = $(`#q${i} .t-ok, #q${i} .t-no`); if (old) old.remove();
    save(); count();
  });
  main.addEventListener('keydown', e => {
    // 빈칸에서 Enter를 누르면 전체 채점이 아니라 그 문제만 채점한다.
    if (e.key === 'Enter' && e.target.matches('.t-fill input') && !e.isComposing) { e.preventDefault(); $(`[data-check="${e.target.dataset.i}"]`).click(); }
  });
  main.addEventListener('submit', e => {
    e.preventDefault();
    const left = list().filter(empty);
    // 빈 문항이 있으면 한 번 알려 주고, 다시 누르면 그대로 채점한다.
    if (left.length && !e.target.dataset.warned) {
      e.target.dataset.warned = 1;
      $('#left').textContent = `${left.map(i => i + 1 + '번').join(', ')}이 비어 있습니다. 그대로 채점하려면 한 번 더 누르세요.`;
      return $('#q' + left[0]).scrollIntoView({ block: 'center' });
    }
    show('result');
  });
  show();
})();
