// 4단원 실험실 — labs.js 다음에 불러온다. 모든 데이터는 수업용으로 지어낸 값이다.
(() => {
  const { box, say, classify } = window.INFO_LABS.helpers;
  const COLORS = ['#1d4ed8', '#c2410c', '#0f766e', '#7c3aed'];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const all = (el, s) => [...el.querySelectorAll(s)];
  // SVG 안에서 누른 곳을 viewBox 좌표로 바꾼다.
  const at = (svg, e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  const press = (btns, on) => btns.forEach(b => b.setAttribute('aria-pressed', b === on));

  const agentkind = el => classify(el, '에이전트 가려내기', '모두 저절로 움직입니다. 경험이나 데이터로 배워 행동을 바꾸는지 물어보세요.', [
    ['사람이 다가오면 열리는 자동문', 'rule'], ['내가 끝까지 들은 곡을 배워 다음 곡을 고르는 음악 앱', 'smart'],
    ['설정한 온도보다 더우면 켜지는 에어컨', 'rule'], ['수많은 도로 영상을 배워 운전하는 자동차', 'smart'],
    ['동전을 넣으면 음료가 나오는 자판기', 'rule'], ['신고된 메일을 배워 스팸을 거르는 메일함', 'smart'],
    ['아침 7시마다 울리는 알람', 'rule'], ['수없이 두어 보며 실력이 느는 바둑 프로그램', 'smart']
  ], { rule: '에이전트 (정해진 규칙)', smart: '지능 에이전트 (학습과 추론)' }, '모두 맞혔습니다. 자동문이 지능 에이전트가 되려면 무엇을 배우게 해야 할까요?', '배우는 부분이 있는지 다시 살펴보세요.');

  // ---------- 로봇 청소기 대결 ----------
  function cleanbot(el) {
    const W = 8, H = 5, N = W * H, CELLS = 12;
    const $ = box(el, '로봇 청소기 대결', '두 로봇은 하루에 12칸만 청소할 수 있고, 먼지는 밤사이 다시 쌓입니다. 규칙 로봇은 늘 왼쪽 위부터 12칸을, 배우는 로봇은 먼지가 많았던 10칸과 새로운 2칸을 갑니다. 20일 뒤 누가 더 많이 치울까요?',
      `<div class="u-two"><div><b>규칙 로봇</b><div class="u-grid" data-g="0" style="--w:${W}"></div></div><div><b>배우는 로봇</b><div class="u-grid" data-g="1" style="--w:${W}"></div></div></div>
       <div class="row"><button class="btn primary small" data-d="1">하루 청소</button><button class="btn small" data-d="10">10일 청소</button><button class="btn small" data-move>가구 옮기기</button><button class="btn small" data-new>처음부터</button></div>
       <p><small>숫자는 그날 치운 먼지의 양, 노란 칸은 배우는 로봇이 "먼지가 많다"고 기억하는 곳입니다.</small></p><div class="out" data-o aria-live="polite"></div>`);
    let hot, est, day, sum, last;
    const spots = [[10, 11, 20, 21, 28, 29, 36, 37], [14, 15, 22, 23, 33, 34, 24, 25]];
    let where = 0;
    const draw = note => {
      [0, 1].forEach(r => $(`[data-g="${r}"]`).innerHTML = Array.from({ length: N }, (_, i) => `<span class="${last[r].has(i) ? 'on' : ''} ${r && est[i] > 3.2 ? 'mem' : ''}">${last[r].has(i) ? last[r].get(i) : ''}</span>`).join(''));
      const avg = r => day ? (sum[r] / day).toFixed(1) : 0;
      say($('[data-o]'), day ? `${day}일째. 오늘 치운 먼지: 규칙 ${[...last[0].values()].reduce((a, b) => a + b, 0)}, 배우는 로봇 ${[...last[1].values()].reduce((a, b) => a + b, 0)}\n하루 평균: 규칙 ${avg(0)}, 배우는 로봇 ${avg(1)}${note ? '\n' + note : ''}` : '예측한 뒤 [하루 청소]를 눌러 보세요.');
    };
    const reset = () => { where = 0; hot = new Set(spots[0]); est = Array(N).fill(3); day = 0; sum = [0, 0]; last = [new Map(), new Map()]; draw(); };
    const oneDay = () => {
      const dirt = Array.from({ length: N }, (_, i) => hot.has(i) ? 4 + Math.floor(Math.random() * 3) : Math.floor(Math.random() * 3));
      const order = [...Array(N).keys()].map(i => [est[i] + Math.random() * .01, i]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
      const go = order.slice(0, CELLS - 2), rest = order.slice(CELLS - 2);
      while (go.length < CELLS) go.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
      last = [new Map([...Array(CELLS).keys()].map(i => [i, dirt[i]])), new Map(go.map(i => [i, dirt[i]]))];
      go.forEach(i => est[i] += .5 * (dirt[i] - est[i]));
      last.forEach((m, r) => m.forEach(v => sum[r] += v)); day++;
    };
    all(el, '[data-d]').forEach(b => b.addEventListener('click', () => { for (let i = 0; i < +b.dataset.d; i++) oneDay(); draw(); }));
    $('[data-move]').addEventListener('click', () => { where = 1 - where; hot = new Set(spots[where]); sum = [0, 0]; day = 0; oneDay(); draw('가구를 옮겨 더러워지는 곳이 바뀌었습니다. 날짜와 평균을 새로 셉니다. 배우는 로봇은 며칠 만에 따라잡을까요?'); });
    $('[data-new]').addEventListener('click', reset);
    reset();
  }

  // ---------- 얼음 호수 (Q학습) ----------
  function frozenlake(el) {
    const MAP = 'SFFFFHFHFFFHHFFG', ARROW = ['←', '↓', '→', '↑'];
    const move = (s, a) => { const r = s >> 2, c = s & 3; return a === 0 ? r * 4 + Math.max(c - 1, 0) : a === 1 ? Math.min(r + 1, 3) * 4 + c : a === 2 ? r * 4 + Math.min(c + 1, 3) : Math.max(r - 1, 0) * 4 + c; };
    const $ = box(el, '얼음 호수에서 길 배우기', '출발(왼쪽 위)에서 도착(오른쪽 아래)까지 갑니다. 구멍에 빠지면 처음부터 다시 합니다. 규칙은 아무도 알려 주지 않고, 도착했을 때만 보상 1점을 받습니다. 몇 번쯤 해 보면 길을 찾을까요?',
      `<div class="u-lake" data-g></div><div class="row"><button class="btn small" data-t="1">1번 해 보기</button><button class="btn primary small" data-t="100">100번 학습</button><button class="btn small" data-t="2000">2000번 학습</button><button class="btn small" data-walk>배운 대로 걷기</button><button class="btn small" data-new>모두 잊기</button></div>
       <div class="row"><label><input type="checkbox" data-s> 미끄러운 얼음 (가려던 쪽과 양옆으로 3분의 1씩)</label></div><div class="out" data-o aria-live="polite"></div>`);
    let Q, n, timer;
    const slip = () => $('[data-s]').checked;
    const step = (s, a) => move(s, slip() ? (a + pick([3, 0, 1])) % 4 : a);
    const best = s => { const m = Math.max(...Q[s]); return pick([0, 1, 2, 3].filter(a => Q[s][a] === m)); };
    const learn = () => {
      const eps = Math.max(.2, 1 - n / 500), lr = slip() ? .1 : .5; let s = 0, k = 0;
      while (k++ < 100 && 'SF'.includes(MAP[s])) {
        const a = Math.random() < eps ? pick([0, 1, 2, 3]) : best(s), t = step(s, a);
        Q[s][a] += lr * ((MAP[t] === 'G' ? 1 : .95 * Math.max(...Q[t])) - Q[s][a]); s = t;
      }
      n++;
    };
    const walk = () => { const p = [0]; while (p.length < 101 && 'SF'.includes(MAP[p[p.length - 1]])) p.push(step(p[p.length - 1], best(p[p.length - 1]))); return p; };
    const draw = me => {
      $('[data-g]').innerHTML = [...MAP].map((c, s) => {
        const m = Math.max(...Q[s]), known = 'SF'.includes(c) && m > 1e-6;
        return `<span class="${c === 'H' ? 'hole' : c === 'G' ? 'goal' : ''} ${s === me ? 'me' : ''}" style="${known ? `background:rgba(34,197,94,${.12 + .6 * m})` : ''}"><small>${{ S: '출발', H: '구멍', G: '도착', F: '' }[c]}</small>${c === 'H' ? '' : s === me ? '●' : known ? ARROW[best(s)] : ''}</span>`;
      }).join('');
    };
    const report = () => { let w = 0; for (let i = 0; i < 300; i++) { const p = walk(); w += MAP[p[p.length - 1]] === 'G'; } const r = Math.round(w / 3); say($('[data-o]'), `지금까지 ${n.toLocaleString()}번 학습했습니다. 배운 대로 300번 걸으면 성공률은 약 ${r}%입니다.\n${r < 5 ? '아직 도착해 본 경험이 거의 없어 어디가 좋은지 모릅니다.' : slip() ? '화살표가 구멍의 반대쪽을 향하기도 합니다. 미끄러질 것을 생각한 선택입니다.' : r > 95 ? '도착점에서 가까운 칸부터 거꾸로 화살표가 정해졌습니다. 초록색이 진할수록 좋은 칸입니다.' : '길을 찾아 가는 중입니다.'}`, r > 95 ? 'good' : ''); };
    const reset = () => { clearInterval(timer); Q = Array.from({ length: 16 }, () => [0, 0, 0, 0]); n = 0; draw(0); say($('[data-o]'), '아직 아무것도 배우지 않았습니다. 먼저 [1번 해 보기]를 몇 번 눌러 보세요.'); };
    all(el, '[data-t]').forEach(b => b.addEventListener('click', () => { clearInterval(timer); for (let i = 0; i < +b.dataset.t; i++) learn(); draw(0); report(); }));
    $('[data-walk]').addEventListener('click', () => {
      clearInterval(timer); const p = walk(); let i = 0; draw(p[0]);
      timer = setInterval(() => { if (!el.isConnected) return clearInterval(timer); i++; if (i >= p.length || i > 40) { clearInterval(timer); const e = MAP[p[p.length - 1]]; say($('[data-o]'), e === 'G' ? `${p.length - 1}걸음 만에 도착했습니다.` : e === 'H' ? `${p.length - 1}걸음 만에 구멍에 빠졌습니다.` : '너무 오래 헤매 그만두었습니다.', e === 'G' ? 'good' : 'bad'); } else draw(p[i]); }, 260);
    });
    $('[data-new]').addEventListener('click', reset); $('[data-s]').addEventListener('change', reset);
    reset();
  }

  const teamrole = el => classify(el, '역할 나누기', '도서관 추천 서비스를 함께 만듭니다. 누가 맡으면 더 좋을지 고르고, 까닭을 한마디씩 말해 보세요.', [
    ['책 10만 권의 대출 기록에서 함께 빌린 책 찾기', 'a'], ['서비스가 이루려는 목표 정하기', 'h'],
    ['새 책이 들어올 때마다 목록 고치기', 'a'], ['추천이 특정 주제를 차별하지 않는지 판단하기', 'h'],
    ['학생 1000명에게 저마다 다른 추천 목록 만들기', 'a'], ['책을 읽고 힘들어하는 학생의 이야기 들어 주기', 'h'],
    ['잘못된 추천에 책임지고 사과하기', 'h'], ['밤새 들어온 간단한 질문에 답하기', 'a']
  ], { h: '사람이 이끈다', a: '인공지능이 이끈다' }, '모두 맞혔습니다. 인공지능이 이끄는 일에서도 사람이 확인해야 할 것이 있을까요?', '많은 양을 빠르게 되풀이하는 일인지, 가치와 책임이 필요한 일인지 살펴보세요.');

  // ---------- 맡기는 기준 ----------
  function handoff(el) {
    const BIN = [[55, 100], [65, 100], [75, 150], [85, 250], [95, 400]], HUMAN = .05;
    const $ = box(el, '어디까지 맡길까', '택배 상자 사진 1000장에서 파손을 찾습니다. 인공지능은 사진마다 얼마나 확신하는지도 말합니다. 확신이 기준보다 낮은 사진만 사람에게 넘깁니다. 사람은 한 장에 30초가 걸리고 5%를 틀립니다.',
      `<div class="row"><label>맡기는 기준: 확신 <select data-t><option value="0">모두 인공지능에게</option><option value="60">60% 이상</option><option value="70">70% 이상</option><option value="80">80% 이상</option><option value="90">90% 이상</option><option value="101">모두 사람에게</option></select></label></div><div class="table-wrap" data-b></div><div class="out" data-o aria-live="polite"></div>`);
    const calc = t => BIN.reduce((r, [c, n]) => c >= t ? [r[0] + n * (100 - c) / 100, r[1]] : [r[0] + n * HUMAN, r[1] + n], [0, 0]);
    const draw = () => {
      const t = +$('[data-t]').value, [err, n] = calc(t);
      $('[data-b]').innerHTML = `<table><tr><th>인공지능의 확신</th><th>사진</th><th>맡는 쪽</th><th>예상 실수</th></tr>${BIN.map(([c, k]) => `<tr><td>${c}% 안팎</td><td>${k}장</td><td class="${c >= t ? 'u-ai' : 'u-hu'}">${c >= t ? '인공지능' : '사람'}</td><td>${+(k * (c >= t ? (100 - c) / 100 : HUMAN)).toFixed(1)}건</td></tr>`).join('')}</table>`;
      say($('[data-o]'), `실수 약 ${Math.round(err)}건, 사람이 일한 시간 ${n / 2}분\n${t === 0 ? '사람은 쉬지만 확신이 낮은 사진에서 실수가 많습니다.' : t > 100 ? '실수는 적지만 여덟 시간이 넘게 걸립니다.' : '다른 기준과 비교해 보세요. 실수 한 건의 피해가 크다면 어느 쪽을 고를까요?'}`);
    };
    $('[data-t]').addEventListener('change', draw); draw();
  }

  // ---------- 스팸 거르기 ----------
  function spamrule(el) {
    const S = ['무료 당첨 링크 클릭', '당첨 축하 무료 선물', '이벤트 당첨 계좌 입력', '무료 이벤트 링크 클릭'];
    const H = ['내일 과제 제출 안내', '급식 이벤트 안내', '학교 축제 이벤트 신청', '과제 링크 공유 안내'];
    const NEW = ['코인 투자 링크', '투자 상담 클릭'];
    const TEST = [['당첨 선물 링크', 1], ['도서관 이벤트 안내', 0], ['과제 제출 링크', 0], ['무료 급식 안내', 0], ['택배 주소 확인 클릭', 1], ['코인 투자 상담', 1]];
    const $ = box(el, '스팸 거르기: 내 규칙과 배운 모델', '왼쪽 훈련 메일을 보고 "이 낱말이 있으면 스팸"이라는 규칙을 만드세요. 모델은 같은 메일에서 낱말마다 점수(스팸에 나온 횟수 - 정상에 나온 횟수)를 스스로 구합니다.',
      `<div class="u-two"><div><b>훈련 메일: 스팸</b><ul data-s></ul></div><div><b>훈련 메일: 정상</b><ul>${H.map(x => `<li>${x}</li>`).join('')}</ul></div></div>
       <p><b>내 규칙:</b> 스팸으로 볼 낱말을 고르세요.</p><div class="row">${['무료', '당첨', '이벤트', '링크', '클릭', '선물'].map(w => `<label><input type="checkbox" value="${w}"> ${w}</label>`).join('')}</div>
       <div class="row"><button class="btn primary small" data-run>새 메일 6통으로 시험하기</button><button class="btn small" data-more>새로 나온 스팸 2통 더 학습시키기</button></div><div class="table-wrap" data-b></div><div class="out" data-o aria-live="polite">규칙을 정하고 시험해 보세요.</div>`);
    let more = false;
    const spam = () => more ? S.concat(NEW) : S;
    const list = () => $('[data-s]').innerHTML = spam().map(x => `<li>${x}</li>`).join('');
    const run = () => {
      const rule = all(el, 'input:checked').map(i => i.value), score = {};
      spam().forEach(m => m.split(' ').forEach(w => score[w] = (score[w] || 0) + 1)); H.forEach(m => m.split(' ').forEach(w => score[w] = (score[w] || 0) - 1));
      let a = 0, b = 0; const name = v => v ? '스팸' : '정상';
      $('[data-b]').innerHTML = `<table><tr><th>새 메일</th><th>실제</th><th>내 규칙</th><th>배운 모델 (점수)</th></tr>${TEST.map(([m, y]) => {
        const w = m.split(' '), r = +w.some(x => rule.includes(x)), p = w.reduce((s, x) => s + (score[x] || 0), 0), g = +(p > 0); a += r === y; b += g === y;
        return `<tr><td>${m}</td><td>${name(y)}</td><td class="${r === y ? 's-ok' : 's-no'}">${name(r)}</td><td class="${g === y ? 's-ok' : 's-no'}">${name(g)} (${w.map(x => score[x] || 0).join(' + ').replace(/\+ -/g, '- ')} = ${p})</td></tr>`;
      }).join('')}</table>`;
      say($('[data-o]'), `내 규칙 ${a}통, 배운 모델 ${b}통을 맞혔습니다.\n${more ? '새 스팸을 학습하자 "투자"의 점수가 올랐습니다. 내 규칙으로도 거르려면 누군가 낱말을 더 찾아 넣어야 합니다.' : '모델은 처음 보는 낱말만 있는 메일을 판단하지 못했습니다. 어떻게 하면 좋을까요?'}`);
    };
    $('[data-run]').addEventListener('click', run);
    $('[data-more]').addEventListener('click', () => { more = true; $('[data-more]').disabled = true; list(); run(); });
    list();
  }

  const mltype = el => classify(el, '학습 유형 고르기', '정답이 있는지, 비슷한 것끼리 묶는지, 보상을 받는지 살펴보세요.', [
    ['"강아지", "고양이"라고 적힌 사진으로 배워 새 사진의 이름 맞히기', 's'], ['정답 없이 비슷한 뉴스끼리 묶기', 'u'],
    ['넘어지면 감점, 앞으로 가면 가점을 받으며 걷기 배우는 로봇', 'r'], ['지난 집값 기록으로 새 집의 값 예측하기', 's'],
    ['구매 습관이 비슷한 고객 무리 찾기', 'u'], ['점수를 높이려고 게임을 수만 번 되풀이하는 프로그램', 'r']
  ], { s: '지도학습', u: '비지도학습', r: '강화 학습' }, '모두 맞혔습니다. 집값처럼 숫자도 정답(레이블)이 될 수 있습니다.', '정답, 묶음, 보상 가운데 무엇이 있는지 찾아보세요.');

  // ---------- k-최근접 이웃 ----------
  function knn(el) {
    const P = [[.2, .35, 0], [.3, .3, 0], [.35, .45, 0], [.25, .5, 0], [.4, .35, 0], [.3, .7, 0], [.2, .62, 0], [.7, .55, 1], [.8, .6, 1], [.6, .7, 1], [.75, .4, 1], [.9, .53, 1], [.65, .85, 1], [.55, .52, 1]];
    const NAME = ['고양이', '개'], X = u => 50 + u * 420, Y = v => 270 - v * 250;
    const $ = box(el, 'k-최근접 이웃', '그림을 눌러 새 동물(별)을 놓으세요. 가장 가까운 k마리가 투표합니다. 먼저 답을 예측하고 k와 정규화를 바꿔 보세요.',
      `<div class="cat-wrap"><svg viewBox="0 0 500 310" class="s-map u-plot" role="img" aria-label="무게와 몸길이에 따른 개와 고양이"><rect x="50" y="20" width="420" height="250" fill="#f8fafc" stroke="#94a3b8"/><text x="260" y="300">무게 0~10kg →</text><text x="-145" y="30" transform="rotate(-90)">몸길이 200~800mm →</text><g data-g></g></svg></div>
       <div class="v-key"><span style="--c:${COLORS[1]}">● 고양이</span><span style="--c:${COLORS[0]}">■ 개</span></div>
       <div class="row"><label>k <select data-k><option>1</option><option selected>3</option><option>5</option><option>7</option><option value="14">14 (전체)</option></select></label><label><input type="checkbox" data-n checked> 정규화하기</label></div><div class="out" data-o aria-live="polite"></div>`);
    let q = [.32, .55];
    const mark = ([u, v, c]) => c ? `<rect x="${X(u) - 7}" y="${Y(v) - 7}" width="14" height="14" fill="${COLORS[0]}"/>` : `<circle cx="${X(u)}" cy="${Y(v)}" r="8" fill="${COLORS[1]}"/>`;
    const draw = () => {
      const k = +$('[data-k]').value, norm = $('[data-n]').checked;
      const d = p => norm ? Math.hypot(p[0] - q[0], p[1] - q[1]) : Math.hypot((p[0] - q[0]) * 10, (p[1] - q[1]) * 600);
      const near = [...P].sort((a, b) => d(a) - d(b)).slice(0, k), dog = near.filter(p => p[2]).length;
      $('[data-g]').innerHTML = near.map(p => `<line x1="${X(q[0])}" y1="${Y(q[1])}" x2="${X(p[0])}" y2="${Y(p[1])}" stroke="#475569" stroke-width="2" stroke-dasharray="5 4"/>`).join('') + P.map(mark).join('') + `<text x="${X(q[0])}" y="${Y(q[1]) + 9}" style="font-size:28px" fill="#a16207">★</text>`;
      const tie = dog * 2 === k;
      say($('[data-o]'), `새 동물: 무게 ${(q[0] * 10).toFixed(1)}kg, 몸길이 ${Math.round(200 + q[1] * 600)}mm\n이웃 ${k}마리의 투표: 고양이 ${k - dog}, 개 ${dog} → ${tie ? '같은 표라서 정할 수 없습니다.' : NAME[+(dog * 2 > k)]}\n${k === 14 ? '전체에게 물으면 어디에 놓아도 결과가 같습니다.' : norm ? '무게와 몸길이를 0~1로 맞추어 거리를 쟀습니다.' : '단위가 큰 몸길이(mm)가 거리를 거의 정합니다. 무게가 많이 다른 동물이 이웃으로 뽑히지 않았나요?'}`);
    };
    $('svg').addEventListener('click', e => { const [x, y] = at($('svg'), e); q = [Math.min(1, Math.max(0, (x - 50) / 420)), Math.min(1, Math.max(0, (270 - y) / 250))]; draw(); });
    $('[data-k]').addEventListener('change', draw); $('[data-n]').addEventListener('change', draw); draw();
  }

  // ---------- 의사결정트리 ----------
  function treegame(el) {
    const Q = ['털이 있는가?', '날개가 있는가?', '물에서 사는가?', '다리가 넷인가?', '아가미가 있는가?'];
    const A = [['고양이', 1, '10010'], ['토끼', 1, '10010'], ['박쥐', 1, '11000'], ['고래', 1, '00100'], ['참새', 0, '01000'], ['펭귄', 0, '01100'], ['연어', 0, '00101'], ['거북', 0, '00110']];
    const $ = box(el, '스무고개로 포유류 찾기', '질문을 골라 동물을 나누세요. 한 종류만 남은 묶음은 끝납니다. 모두 나누는 데 필요한 질문을 가장 적게 해 보세요.',
      `<div data-t class="u-tree"></div><div class="row"><button class="btn small" data-new>처음부터</button></div><div class="out" data-o aria-live="polite"></div>`);
    let ask;
    const node = (key, list) => {
      const pure = list.every(a => a[1] === list[0][1]), names = list.map(a => a[0]).join(', ');
      if (pure) return `<div class="leaf"><b>${list[0][1] ? '포유류' : '포유류 아님'}</b> ${names}</div>`;
      const usable = Q.map((_, i) => i).filter(i => new Set(list.map(a => a[2][i])).size > 1);
      const head = `<div class="mixed"><b>섞여 있음</b> ${names}<br><select data-k="${key}" aria-label="${names}을 나눌 질문"><option value="">질문 고르기</option>${usable.map(i => `<option value="${i}" ${ask[key] === i ? 'selected' : ''}>${Q[i]}</option>`).join('')}</select></div>`;
      const i = ask[key]; if (i === undefined) return head;
      return head + `<ul>${[['예', '1'], ['아니요', '0']].map(([t, v]) => `<li><small>${t}</small>${node(key + v, list.filter(a => a[2][i] === v))}</li>`).join('')}</ul>`;
    };
    const draw = () => {
      $('[data-t]').innerHTML = node('r', A);
      const n = Object.keys(ask).length, left = all(el, '.mixed select').filter(s => !s.value).length;
      say($('[data-o]'), left ? `질문 ${n}개를 썼습니다. 아직 섞인 묶음이 ${left}개 있습니다.` : `질문 ${n}개로 모두 나누었습니다. ${n === 4 ? '가장 적은 수입니다.' : '더 적게 할 수 있습니다. 첫 질문을 바꾸어 보세요.'}`, left ? '' : 'good');
    };
    $('[data-t]').addEventListener('change', e => { const k = e.target.dataset.k; Object.keys(ask).filter(x => x.startsWith(k)).forEach(x => delete ask[x]); if (e.target.value !== '') ask[k] = +e.target.value; draw(); });
    $('[data-new]').addEventListener('click', () => { ask = {}; draw(); });
    ask = {}; draw();
  }

  // ---------- 직선 맞추기 ----------
  function fitline(el) {
    const P = [[60, 28], [90, 34], [120, 55], [150, 58], [180, 80], [210, 83], [240, 104], [280, 112]];
    const X = v => 55 + v * 1.35, Y = v => 270 - v * 1.7, n = P.length;
    const mx = P.reduce((s, p) => s + p[0], 0) / n, my = P.reduce((s, p) => s + p[1], 0) / n;
    const W = P.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / P.reduce((s, p) => s + (p[0] - mx) ** 2, 0), B = my - W * mx;
    const mse = (w, b) => P.reduce((s, p) => s + (p[1] - w * p[0] - b) ** 2, 0) / n;
    const $ = box(el, '직선 맞추기', '가로는 하루 관객 수, 세로는 팔린 팝콘의 수입니다. 기울기와 절편을 움직여 빨간 오차를 줄여 보세요. 짝보다 작은 오차를 만들면 이깁니다.',
      `<div class="cat-wrap"><svg viewBox="0 0 500 310" class="s-map u-plot" role="img" aria-label="관객 수와 팝콘 판매량"><clipPath id="u-fit"><rect x="55" y="15" width="430" height="255"/></clipPath><rect x="55" y="15" width="430" height="255" fill="#f8fafc" stroke="#94a3b8"/>${[0, 100, 200, 300].map(v => `<text x="${X(v)}" y="289">${v}</text>`).join('')}${[50, 100].map(v => `<text x="32" y="${Y(v) + 5}">${v}</text>`).join('')}<text x="270" y="306">관객 수(명)</text><g data-g clip-path="url(#u-fit)"></g></svg></div>
       <div class="row"><label>기울기 <input type="range" min="0" max="1" step="0.01" value="0.2" data-w> <b data-wv></b></label><label>절편 <input type="range" min="-30" max="60" step="1" value="40" data-b> <b data-bv></b></label><button class="btn small" data-best>컴퓨터가 찾은 직선</button></div><div class="out" data-o aria-live="polite"></div>`);
    let best = false, mine = Infinity;
    const draw = () => {
      const w = best ? W : +$('[data-w]').value, b = best ? B : +$('[data-b]').value, e = mse(w, b);
      if (!best) mine = Math.min(mine, e);
      $('[data-wv]').textContent = w.toFixed(2); $('[data-bv]').textContent = b.toFixed(best ? 1 : 0);
      $('[data-g]').innerHTML = P.map(([x, y]) => `<line x1="${X(x)}" x2="${X(x)}" y1="${Y(y)}" y2="${Y(w * x + b)}" stroke="#dc2626" stroke-width="3"/>`).join('') + `<line x1="${X(0)}" y1="${Y(b)}" x2="${X(320)}" y2="${Y(w * 320 + b)}" stroke="#0f172a" stroke-width="3"/>` + P.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="${COLORS[0]}"/>`).join('');
      say($('[data-o]'), `평균 제곱 오차: ${e.toFixed(1)}${best ? `\n이보다 작은 오차를 만드는 직선은 없습니다. 내가 찾은 가장 작은 오차는 ${mine.toFixed(1)}입니다.\n관객 200명이면 팝콘 ${Math.round(W * 200 + B)}통을 예측합니다.` : `\n지금까지 가장 작은 오차: ${mine.toFixed(1)}`}`, best ? 'good' : '');
    };
    ['w', 'b'].forEach(k => $(`[data-${k}]`).addEventListener('input', () => { best = false; draw(); }));
    $('[data-best]').addEventListener('click', () => { best = true; $('[data-w]').value = W; $('[data-b]').value = B; draw(); });
    draw();
  }

  // ---------- k-평균 ----------
  function kmeans(el) {
    const BASE = [[95, 80], [120, 60], [140, 95], [105, 110], [150, 65], [80, 100], [125, 85], [160, 100], [350, 70], [375, 95], [400, 60], [420, 90], [360, 115], [390, 80], [430, 65], [345, 95], [220, 220], [250, 200], [280, 235], [240, 245], [265, 215], [300, 210], [215, 195], [285, 190]];
    const $ = box(el, 'k-평균으로 묶기', '정답이 없는 점들입니다. [한 걸음]을 누르기 전에 색이 바뀔 점과 중심점(X)이 옮겨 갈 자리를 예측하세요. 빈 곳을 누르면 점을 더할 수 있습니다.',
      `<div class="cat-wrap"><svg viewBox="0 0 500 290" class="s-map u-plot" role="img" aria-label="k-평균 군집"><rect x="10" y="10" width="480" height="270" fill="#f8fafc" stroke="#94a3b8"/><g data-g></g></svg></div>
       <div class="row"><label>k <select data-k><option>1</option><option>2</option><option selected>3</option><option>4</option></select></label><button class="btn primary small" data-step>한 걸음</button><button class="btn small" data-end>끝까지</button><button class="btn small" data-new>중심점 다시 찍기</button><button class="btn small" data-base>점 되돌리기</button></div><div class="out" data-o aria-live="polite"></div>`);
    let pts = BASE.map(p => [...p]), cen, own, next, moves;
    const near = p => cen.reduce((b, c, i) => Math.hypot(c[0] - p[0], c[1] - p[1]) < Math.hypot(cen[b][0] - p[0], cen[b][1] - p[1]) ? i : b, 0);
    const sse = () => pts.reduce((s, p, i) => s + (p[0] - cen[own[i]][0]) ** 2 + (p[1] - cen[own[i]][1]) ** 2, 0) / 100;
    const shape = (x, y, c) => c === undefined ? `<circle cx="${x}" cy="${y}" r="7" fill="#94a3b8"/>` : [`<circle cx="${x}" cy="${y}" r="7.5" fill="${COLORS[0]}"/>`, `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="${COLORS[1]}"/>`, `<path d="M${x} ${y - 9}l9 16h-18z" fill="${COLORS[2]}"/>`, `<path d="M${x} ${y - 9}l9 9-9 9-9-9z" fill="${COLORS[3]}"/>`][c];
    const draw = () => $('[data-g]').innerHTML = pts.map((p, i) => shape(p[0], p[1], own ? own[i] : undefined)).join('') + cen.map(([x, y], i) => `<path d="M${x - 10} ${y - 10}l20 20M${x + 10} ${y - 10}l-20 20" stroke="#fff" stroke-width="9"/><path d="M${x - 10} ${y - 10}l20 20M${x + 10} ${y - 10}l-20 20" stroke="${COLORS[i]}" stroke-width="5"/>`).join('');
    const reset = () => { const k = +$('[data-k]').value; cen = Array.from({ length: k }, () => [30 + Math.random() * 440, 30 + Math.random() * 230]); own = null; next = 'assign'; moves = 0; draw(); say($('[data-o]'), `중심점 ${k}개를 아무 데나 찍었습니다. 이제 점마다 가장 가까운 중심점을 따라갑니다.`); };
    const step = () => {
      if (next === 'done') return;
      if (next === 'assign') {
        const now = pts.map(near), changed = own ? now.filter((c, i) => c !== own[i]).length : pts.length; own = now;
        if (!changed) { next = 'done'; say($('[data-o]'), `바뀐 점이 없습니다. 중심점을 ${moves}번 옮기고 끝났습니다.\n거리 제곱합: ${Math.round(sse())} (100으로 나눈 값)\n중심점을 다시 찍어도 같은 결과가 나오는지 확인해 보세요.`, 'good'); }
        else { next = 'move'; say($('[data-o]'), `점 ${changed}개의 무리가 ${moves ? '바뀌었습니다' : '정해졌습니다'}. 거리 제곱합: ${Math.round(sse())}\n다음에는 중심점이 자기 무리의 평균 자리로 갑니다.`); }
      } else {
        cen = cen.map((c, i) => { const g = pts.filter((_, j) => own[j] === i); return g.length ? [g.reduce((s, p) => s + p[0], 0) / g.length, g.reduce((s, p) => s + p[1], 0) / g.length] : c; });
        moves++; next = 'assign'; say($('[data-o]'), `중심점을 옮겼습니다(${moves}번째). 거리 제곱합: ${Math.round(sse())}\n다음에는 점마다 가장 가까운 중심점을 다시 찾습니다.`);
      }
      draw();
    };
    $('[data-step]').addEventListener('click', step);
    $('[data-end]').addEventListener('click', () => { for (let i = 0; i < 200 && next !== 'done'; i++) step(); });
    $('[data-new]').addEventListener('click', reset); $('[data-k]').addEventListener('change', reset);
    $('[data-base]').addEventListener('click', () => { pts = BASE.map(p => [...p]); reset(); });
    $('svg').addEventListener('click', e => { const [x, y] = at($('svg'), e); if (x > 18 && x < 482 && y > 18 && y < 272 && pts.length < 80) { pts.push([x, y]); own = null; next = 'assign'; moves = 0; draw(); say($('[data-o]'), `점을 더했습니다. 모두 ${pts.length}개입니다. [한 걸음]으로 다시 묶어 보세요.`); } });
    reset();
  }

  const mlpick = el => classify(el, '알맞은 방법 고르기', '맞혀야 할 답이 종류인지, 숫자인지, 답이 없는지, 배울 규칙이 있는지 차례로 물어보세요.', [
    ['센서 값으로 물이 "안전"인지 "오염"인지 가리기', 'c'], ['날씨와 요일로 내일 전기 사용량(kWh) 예측하기', 'r'],
    ['정답 없이 대출 기록이 비슷한 독자 묶기', 'g'], ['지난 당첨 번호로 다음 로또 번호 맞히기', 'x'],
    ['바다 사진에서 듀공인지 아닌지 가리기', 'c'], ['기온과 바람으로 초미세 먼지 농도(㎍/㎥) 예측하기', 'r'],
    ['물건값에 세금 10%를 더해 계산하기', 'x'], ['AIS를 끈 위치가 가까운 것끼리 묶기', 'g']
  ], { c: '분류', r: '회귀', g: '군집', x: '기계학습에 맞지 않음' }, '모두 맞혔습니다. 규칙이 아예 없을 때도, 규칙이 이미 분명할 때도 기계학습은 필요하지 않습니다.', '답의 모양을 먼저 살펴보세요.');

  // ---------- 혼동행렬 ----------
  function confusion(el) {
    const SICK = [45, 60, 75, 90], WELL = [2, 4, 5, 7, 8, 10, 11, 12, 14, 15, 16, 18, 19, 20, 21, 23, 24, 25, 26, 28, 29, 30, 31, 32, 33, 34, 35, 36, 38, 39, 42, 47, 48, 52, 56, 63];
    const X = v => 30 + v * 4.4;
    const $ = box(el, '정확도의 함정', '40명이 검사를 받았고 실제 환자는 4명입니다. 점수가 기준 이상이면 "환자"로 예측합니다. 환자를 한 명도 놓치지 않으면서 헛걱정을 줄여 보세요.',
      `<div class="cat-wrap"><svg viewBox="0 0 500 120" class="s-map u-plot" role="img" aria-label="검사 점수"><line x1="30" x2="470" y1="90" y2="90" stroke="#475569"/>${[0, 50, 100].map(v => `<text x="${X(v)}" y="112">${v}</text>`).join('')}<g data-g></g></svg></div><div class="v-key"><span style="--c:#c2410c">◆ 실제 환자</span><span style="--c:#94a3b8">● 실제 정상</span></div>
       <div class="row"><label>기준 점수 <input type="range" min="0" max="100" step="5" value="100" data-t> <b data-v></b></label></div><div class="table-wrap" data-b></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const t = +$('[data-t]').value, tp = SICK.filter(v => v >= t).length, fn = 4 - tp, fp = WELL.filter(v => v >= t).length, tn = 36 - fp;
      $('[data-v]').textContent = t + '점';
      $('[data-g]').innerHTML = WELL.map((v, i) => `<circle cx="${X(v)}" cy="${[78, 62, 46][i % 3]}" r="6" fill="#94a3b8"/>`).join('') + SICK.map(v => `<path d="M${X(v)} 18l9 10-9 10-9-10z" fill="#c2410c"/>`).join('') + `<line x1="${X(t)}" x2="${X(t)}" y1="8" y2="90" stroke="#1d4ed8" stroke-width="3" stroke-dasharray="6 4"/>`;
      $('[data-b]').innerHTML = `<table><tr><th></th><th>"환자"로 예측</th><th>"정상"으로 예측</th></tr><tr><th>실제 환자</th><td class="s-ok">${tp}명 (찾음)</td><td class="${fn ? 's-no' : ''}">${fn}명 (놓침)</td></tr><tr><th>실제 정상</th><td class="${fp ? 's-maybe' : ''}">${fp}명 (헛걱정)</td><td class="s-ok">${tn}명 (맞음)</td></tr></table>`;
      say($('[data-o]'), `정확도 ${((tp + tn) / 40 * 100).toFixed(1)}%, 찾은 환자 4명 중 ${tp}명\n${tp === 0 ? '정확도는 높지만 환자를 한 명도 찾지 못했습니다. 모두 "정상"이라고만 해도 이 점수가 나옵니다.' : fn ? '놓친 환자가 있습니다. 기준을 낮추면 어떻게 될까요?' : fp > 5 ? '환자를 모두 찾았지만 헛걱정하는 사람이 많습니다.' : '환자를 모두 찾으면서 헛걱정도 가장 적은 기준입니다.'}`, tp === 0 ? 'bad' : fn ? '' : 'good');
    };
    $('[data-t]').addEventListener('input', draw); draw();
  }

  Object.assign(window.INFO_LABS, { agentkind, cleanbot, frozenlake, teamrole, handoff, spamrule, mltype, knn, treegame, fitline, kmeans, mlpick, confusion });
})();
