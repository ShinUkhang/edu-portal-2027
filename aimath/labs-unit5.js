// 인공지능 수학 Ⅴ단원 실험실 — labs-unit4.js 다음에 불러온다(좌표평면과 추세선을 거기서 가져온다). 자료의 수는 모두 수업용으로 만들었다.
(() => {
  const { box, say, classify, num, table, val, drill, rnd, pick, opt, graph } = window.INFO_LABS.helpers;
  const { plane, side, press, josa, BLUE, RED, GREEN, INK } = graph, { fit } = opt;
  const sum = a => a.reduce((x, y) => x + y, 0), near = (a, b) => Math.abs(a - b) < 1e-9, pct = v => `${num(v * 100, 1)}%`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const vec = v => `(${v.map(x => num(x)).join(', ')})`;

  // ---------- 가중치로 고르기 ----------
  const TRIP = [['바다', [2, 2, 5]], ['산', [4, 3, 3]], ['도시', [3, 5, 3]]], CRIT = ['비용이 적게 든다', '가깝다', '할 거리가 많다'];
  const total = (s, w) => sum(s.map((v, i) => v * w[i]));
  function decide(el) {
    const $ = box(el, '무엇을 중요하게 볼까', '동아리에서 하루 여행을 갈 곳을 고릅니다. 점수는 5점에 가까울수록 좋습니다. 중요하게 볼 것의 가중치를 키우면 답이 바뀌는지 살펴보세요.',
      `${table(['', ...CRIT], [...TRIP.map(([n, s]) => [`<b>${n}</b>`, ...s]), ['<b>가중치</b>', ...CRIT.map((c, i) => `<input type="range" min="0" max="5" value="1" data-w="${i}" aria-label="${c}의 가중치"> <b data-v="${i}"></b>`)]])}<label><input type="checkbox" data-c> 조건: 비용 점수가 3점보다 낮은 곳은 갈 수 없다</label><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const won = new Set();
    const draw = () => {
      const w = [0, 1, 2].map(i => +$(`[data-w="${i}"]`).value), cut = $('[data-c]').checked, ok = TRIP.filter(([, s]) => !cut || s[0] >= 3), top = Math.max(...ok.map(([, s]) => total(s, w))), best = ok.filter(([, s]) => total(s, w) === top).map(t => t[0]);
      w.forEach((v, i) => { $(`[data-v="${i}"]`).textContent = v; });
      if (best.length === 1) won.add(best[0]);
      $('[data-t]').innerHTML = table(['장소', '총점 구하기', '총점'], TRIP.map(t => [t[0], t[1].map((v, i) => `${v} × ${w[i]}`).join(' + '), !ok.includes(t) ? '조건에 맞지 않음' : best.includes(t[0]) ? `<mark><b>${total(t[1], w)}</b></mark>` : total(t[1], w)]));
      say($('[data-o]'), `${top === 0 ? '가중치가 모두 0이라 고를 수 없습니다.' : best.length > 1 ? `${best.join(', ')}의 총점이 같습니다. 무엇을 더 살피면 좋을까요?` : `총점이 가장 큰 곳: ${best[0]}`}\n지금까지 1위가 된 곳: ${[...won].join(', ') || '없음'}\n${won.size < 3 ? '세 곳이 한 번씩 1위가 되도록 가중치를 바꾸어 보세요.' : '같은 점수표에서 세 곳이 모두 1위가 되었습니다. 가중치는 누가 정해야 할까요?'}`, won.size === 3 ? 'good' : '');
    };
    el.addEventListener('input', draw); draw();
  }

  // ---------- 막힐 확률과 길 고르기 ----------
  const ROAD = { free: 15, jam: 40, side: 25 }, mean = p => ROAD.free * (1 - p) + ROAD.jam * p;
  function route(el) {
    const $ = box(el, '어느 길로 갈까', `큰길은 막히지 않으면 ${ROAD.free}분, 막히면 ${ROAD.jam}분이 걸립니다. 골목길은 언제나 ${ROAD.side}분입니다. 막힐 확률을 바꾸고, 목표를 바꾸어 보세요.`,
      `<div class="row"><label>큰길이 막힐 확률 <input type="range" min="0" max="100" step="5" value="20" data-p> <b data-pv></b></label><button class="btn small" data-s="20">맑은 날 20%</button><button class="btn small" data-s="60">비 오는 날 60%</button></div><div class="row"><button class="btn small" data-g="m">목표: 평균 시간을 짧게</button><button class="btn small" data-g="t">목표: 30분 안에 도착할 확률을 크게</button></div>${side('<div data-f></div>', '<div data-t></div>')}<div class="out" data-o aria-live="polite"></div>`);
    let goal = 'm';
    const draw = () => {
      const p = +$('[data-p]').value / 100, a = mean(p), P = plane([0, 100, 0, 50], 20, 10, '큰길이 막힐 확률 (%)', '평균 시간 (분)');
      $('[data-pv]').textContent = pct(p); press(el, '[data-g]', b => b.dataset.g === goal);
      $('[data-f]').innerHTML = P.svg(P.curve(x => mean(x / 100)) + P.curve(() => ROAD.side, GREEN) + P.seg(p * 100, 0, p * 100, 50, '#94a3b8', 1.5, '5 5') + P.dot(p * 100, a, BLUE, 7) + P.dot(p * 100, ROAD.side, GREEN, 7) + `<text x="${P.X(97)}" y="${P.Y(mean(.97)) - 12}" style="text-anchor:end;fill:${BLUE}">큰길</text><text x="${P.X(97)}" y="${P.Y(ROAD.side) + 22}" style="text-anchor:end;fill:${GREEN}">골목길</text>`, '막힐 확률에 따른 두 길의 평균 시간');
      $('[data-t]').innerHTML = table(['', '큰길', '골목길'], [['100일 가운데 막히는 날', `${num(p * 100)}일`, '0일'], ['평균 시간', `<b>${num(a)}분</b>`, `<b>${ROAD.side}분</b>`], ['30분 안에 도착할 확률', `<b>${pct(1 - p)}</b>`, '<b>100%</b>']]);
      const m = near(a, ROAD.side) ? 0 : a < ROAD.side ? 1 : -1, t = p === 0 ? 0 : -1, s = goal === 'm' ? m : t, name = v => v === 0 ? '두 길이 같음' : v > 0 ? '큰길' : '골목길';
      say($('[data-o]'), `큰길의 평균 시간: ${ROAD.free} × ${num(1 - p)} + ${ROAD.jam} × ${num(p)} = ${num(a)}분\n이 목표에서 고를 길: ${name(s)}\n${m === 0 && p ? '평균 시간이 같아지는 확률입니다. 식 15 + 25p = 25로도 구해 보세요.' : m !== t && p ? '두 목표가 서로 다른 길을 고릅니다. 시험을 보러 가는 날이라면 어느 목표가 알맞을까요?' : m < 0 ? '두 목표가 모두 골목길을 고릅니다. 평균 시간으로 큰길을 고르려면 막힐 확률이 얼마보다 작아야 할까요?' : ''}`);
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.s) $('[data-p]').value = d.s; else if (d.g) goal = d.g; else return; draw(); });
    draw();
  }

  // ---------- 다음 단어 예측 ----------
  const BOOK = ['세종대왕은 조선의 왕이다', '정조는 조선의 왕이다', '이순신은 조선의 장군이다', '장영실은 조선의 과학자이다', '허준은 조선의 의관이다', '왕건은 고려의 왕이다', '강감찬은 고려의 장군이다', '최무선은 고려의 발명가이다'].map(s => s.split(' '));
  const guess = (who, n) => { const c = {}; BOOK.filter(s => s[1] === '조선의' && (n === 1 || s[0] === who)).forEach(s => { c[s[2]] = (c[s[2]] || 0) + 1; }); const t = sum(Object.values(c)); return Object.entries(c).map(([w, k]) => ({ w, k, p: k / t })).sort((a, b) => b.p - a.p); };
  function nextword(el) {
    const WHO = [['세종대왕은', '왕이다'], ['이순신은', '장군이다'], ['장영실은', '과학자이다'], ['김홍도는', '화가이다']];
    const $ = box(el, '그럴듯한 다음 단어', '문장 여덟 개만 읽은 아주 작은 언어 모델입니다. 다음에 올 단어의 확률을 구해 가장 큰 것을 붙입니다. 버튼을 누르기 전에 무엇이라고 답할지 예측하세요.',
      `<details><summary>읽은 문장 여덟 개 보기</summary><ol>${BOOK.map(s => `<li>${s.join(' ')}.</li>`).join('')}</ol></details><div class="row">${WHO.map(([w], i) => `<button class="btn small" data-w="${i}">${w} 조선의 …</button>`).join('')}</div><div class="row"><button class="btn small" data-n="1">바로 앞 단어 하나만 보기</button><button class="btn small" data-n="2">앞 단어 두 개 보기</button></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let i = 0, n = 1;
    const draw = () => {
      const [w, truth] = WHO[i], g = guess(w, n);
      press(el, '[data-w]', b => +b.dataset.w === i); press(el, '[data-n]', b => +b.dataset.n === n);
      $('[data-t]').innerHTML = g.length ? table([`"${n === 1 ? '' : w + ' '}조선의" 다음에 나온 단어`, '나온 횟수', '확률'], g.map((x, j) => [j ? x.w : `<mark><b>${x.w}</b></mark>`, `${x.k}번`, num(x.p)])) : '';
      const s = g.length ? `만든 문장: ${w} 조선의 ${g[0].w}.\n` : '';
      say($('[data-o]'), !g.length ? `"${w} 조선의"는 읽은 적이 없어 확률을 구할 수 없습니다. 모른다고 답하는 편이 나을까요, 앞 단어 하나만 보고 그럴듯하게 지어내는 편이 나을까요?` : g[0].w === truth ? `${s}${n === 1 ? '맞았습니다. 그런데 누구인지는 보지 않았으니 우연히 맞은 것입니다. 다른 사람도 눌러 보세요.' : '앞 단어를 더 많이 보니 맞는 문장이 되었습니다.'}` : `${s}말은 자연스럽지만 사실이 아닙니다(${w} ${truth}). 확률이 가장 큰 단어를 골랐을 뿐 사실인지는 확인하지 않았습니다.`, !g.length ? '' : g[0].w === truth ? 'good' : 'bad');
    };
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.w) i = +d.w; else if (d.n) n = +d.n; else return; draw(); });
    draw();
  }

  // ---------- 공정을 재는 여러 가지 값 ----------
  // 점수마다 사람 수. good은 실제로 일을 잘하는 사람, bad는 그렇지 않은 사람. 나 게시판의 점수는 같은 실력에도 10점 낮게 나온다고 정했다.
  const JOB = { 가: { good: { 60: 1, 70: 3, 80: 4, 90: 2 }, bad: { 40: 3, 50: 3, 60: 3, 70: 1 } }, 나: { good: { 50: 1, 60: 3, 70: 4, 80: 2 }, bad: { 30: 10, 40: 10, 50: 7, 60: 3 } } };
  const count = (c, t = 0) => sum(Object.entries(c).filter(([s]) => +s >= t).map(e => e[1]));
  const audit = (g, t) => { const { good, bad } = JOB[g], n = count(good) + count(bad), h = count(good, t) + count(bad, t), gh = count(good, t); return { n, h, g: count(good), gh, rate: h / n, chance: gh / count(good), right: h ? gh / h : null }; };
  function fair(el) {
    const G = Object.keys(JOB);
    const $ = box(el, '무엇이 같아야 공정할까', '가, 나 두 게시판을 보고 온 지원자에게 인공지능이 점수를 매겼습니다. 나 게시판 자료를 적게 배워 같은 실력에도 10점씩 낮게 줍니다. 파란 점은 실제로 일을 잘할 사람, 빈 점은 그렇지 않은 사람입니다(수업용으로 정함). 나의 기준을 움직여 (1) 합격률이 같아지는 곳, (2) 잘할 사람끼리의 합격률이 같아지는 곳을 찾으세요.',
      `<div class="row">${G.map(g => `<label>${g} 게시판의 합격 기준 <input type="range" min="30" max="100" step="10" value="70" data-c="${g}"> <b data-v="${g}"></b></label>`).join('')}</div>${side('<div data-f></div>', '<div data-t></div>')}<div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const t = G.map(g => +$(`[data-c="${g}"]`).value), r = G.map((g, i) => audit(g, t[i])), X = s => 70 + (s - 30) * 6, B = [170, 370];
      G.forEach((g, i) => { $(`[data-v="${g}"]`).textContent = t[i] + '점'; });
      $('[data-f]').innerHTML = `<svg viewBox="0 0 496 400" class="s-map" style="width:100%;min-width:0;max-width:520px" role="img" aria-label="두 게시판 지원자의 점수와 합격 기준">` + G.map((g, i) => {
        const b = B[i], dots = [30, 40, 50, 60, 70, 80, 90].map(s => { const a = JOB[g].good[s] || 0, n = a + (JOB[g].bad[s] || 0); return Array.from({ length: n }, (_, j) => `<circle cx="${X(s)}" cy="${b - 10 - j * 14}" r="5.5" fill="${j < a ? BLUE : '#fff'}" stroke="${j < a ? BLUE : '#64748b'}" stroke-width="1.5"/>`).join('') + `<text x="${X(s)}" y="${b + 18}">${s}</text>`; }).join('');
        return `${t[i] <= 90 ? `<rect x="${X(t[i]) - 30}" y="${b - 150}" width="${478 - X(t[i]) + 14}" height="150" fill="#dbeafe" opacity=".6"/>` : ''}<path d="M40 ${b}H462" stroke="#64748b" stroke-width="1.5"/>${dots}<path d="M${X(t[i]) - 30} ${b - 152}V${b}" stroke="${RED}" stroke-width="3"/><text x="456" y="${b - 132}" style="text-anchor:end">${g} 게시판</text>`;
      }).join('') + '</svg>';
      const c = v => v === null ? '-' : `<b>${pct(v)}</b>`;
      $('[data-t]').innerHTML = table(['', ...G], [['합격률', ...r.map(x => `${x.h}/${x.n} = ${c(x.rate)}`)], ['잘할 사람 가운데 합격', ...r.map(x => `${x.gh}/${x.g} = ${c(x.chance)}`)], ['합격자 가운데 잘할 사람', ...r.map(x => x.h ? `${x.gh}/${x.h} = ${c(x.right)}` : '-')]]);
      const [a, b] = r, some = a.h && b.h;
      say($('[data-o]'), !some ? '한쪽에서 아무도 합격하지 못했습니다. 기준을 낮추어 보세요.' : near(a.rate, b.rate) ? `(1) 합격률이 ${pct(a.rate)}로 같습니다. 그런데 합격자 가운데 잘할 사람의 비율은 ${pct(a.right)}와 ${pct(b.right)}로 달라졌습니다. 이것으로 충분할까요?` : near(a.chance, b.chance) ? `(2) 잘할 사람끼리의 합격률이 ${pct(a.chance)}로 같습니다. 그런데 전체 합격률은 ${pct(a.rate)}와 ${pct(b.rate)}로 다릅니다. 어느 값이 같아야 공정할까요?` : `기준은 ${t[0] === t[1] ? '똑같이' : '각각'} ${t[0] === t[1] ? t[0] + '점' : `${t[0]}점과 ${t[1]}점`}입니다.\n합격률의 차이 ${num(Math.abs(a.rate - b.rate) * 100, 1)}%p, 잘할 사람끼리의 합격률의 차이 ${num(Math.abs(a.chance - b.chance) * 100, 1)}%p`, some && (near(a.rate, b.rate) || near(a.chance, b.chance)) ? 'good' : '');
    };
    el.addEventListener('input', draw); draw();
  }

  const mathor = el => classify(el, '수학이 답할 물음, 사람이 정할 물음', '세거나 계산하면 누구나 같은 답을 얻는 물음인지, 무엇이 더 소중한지를 정해야 하는 물음인지 나누어 보세요.', [
    ['두 집단의 합격률은 몇 %p 차이가 나는가?', 'm'], ['합격률을 같게 할까, 잘할 사람끼리의 합격률을 같게 할까?', 'p'], ['학습 데이터에 어느 종류의 자료가 몇 개씩 들어 있는가?', 'm'],
    ['자율주행 자동차가 사고를 내면 누가 책임져야 하는가?', 'p'], ['합격 기준을 5점 낮추면 결과가 얼마나 달라지는가?', 'm'], ['정확도가 조금 낮더라도 까닭을 설명할 수 있는 모델을 쓸까?', 'p']
  ], { m: '계산하면 답이 나온다', p: '사람이 의논해 정한다' }, '모두 맞혔습니다. 계산한 값은 의논할 때의 근거가 됩니다. 계산이 의논을 대신하지는 않습니다.', '"얼마인가"를 묻는지, "무엇이 옳은가"를 묻는지 살펴보세요.');

  // ---------- 탐구의 단계 ----------
  const steps5 = el => classify(el, '지금 어느 단계일까', '어느 모둠이 "급식에서 남는 밥의 양 줄이기"를 탐구한 기록입니다. 다섯 단계 가운데 어디에서 한 일인지 고르세요.', [
    ['남은 밥의 무게를 2주 동안 재고, 그날의 식단과 기온을 표로 정리했다.', '2'], ['"기온으로 남는 밥의 양을 예측할 수 있을까?"로 물음을 좁혔다.', '1'], ['예측이 빗나간 날이 체육 대회였음을 찾고, 다음에는 행사도 넣기로 했다.', '5'],
    ['산점도에 추세선을 그리고 손실함수가 가장 작은 기울기를 구했다.', '3'], ['추세선의 식과 오차를 표로 만들고 어떤 수학을 썼는지 적었다.', '4']
  ], { 1: '1. 탐구 주제 선정', 2: '2. 자료 수집 및 분석', 3: '3. 탐구 수행', 4: '4. 탐구 결과 정리', 5: '5. 평가 및 고찰' }, '모두 맞혔습니다. 실제로는 5단계에서 찾은 문제 때문에 1단계나 2단계로 돌아가기도 합니다.', '무엇을 정한 것인지, 모은 것인지, 계산한 것인지, 정리한 것인지, 돌아본 것인지 살펴보세요.');

  // ---------- k-최근접 이웃 ----------
  // [기온(℃), 강수량(100 mm), 기르는 과일]
  const FARM = [[16, 15, '귤'], [15.5, 17, '귤'], [15, 13, '귤'], [16.5, 12, '귤'], [14, 16, '귤'], [14.5, 12, '귤'], [11, 12, '사과'], [12, 13, '사과'], [10.5, 10, '사과'], [12.5, 11, '사과'], [11.5, 14, '사과'], [14.2, 12.6, '사과']];
  const dist = (a, b, u) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * u);
  const vote = (list, p, k, u) => { const n = list.map(f => ({ f, d: dist(f, p, u) })).sort((a, b) => a.d - b.d).slice(0, k), c = n.filter(x => x.f[2] === '귤').length; return { n, c, ans: c * 2 === k ? '동점' : c * 2 > k ? '귤' : '사과' }; };
  const leave = (k, u) => FARM.filter((f, i) => vote(FARM.filter((_, j) => j !== i), f, k, u).ans === f[2]).length;
  function nearest(el) {
    const $ = box(el, '가까운 이웃에게 묻기', '마을마다 연평균 기온과 한 해 강수량, 잘 자라는 과일을 적었습니다. 새 마을(별)에는 무엇이 알맞을까요? 그림을 누르거나 값을 바꾸고, k와 강수량의 단위를 바꾸어 보세요.',
      `<div class="row"><label>기온(℃) <input type="number" class="n-cell" min="9" max="18" step="0.5" value="11.5" data-x></label><label>강수량(mm) <input type="number" min="800" max="1800" step="10" value="1560" style="width:86px" data-y></label><label>k <input type="range" min="1" max="12" value="3" data-k> <b data-kv></b></label></div><div class="row"><button class="btn small" data-u="1">강수량을 100 mm 단위로</button><button class="btn small" data-u="100">강수량을 mm 그대로</button><button class="btn primary small" data-test>k마다 시험하기</button></div>${side('<div data-f></div>', '<div data-t></div>')}<div data-l></div><div class="out" data-o aria-live="polite"></div>`);
    let u = 1, test = false;
    const draw = () => {
      const p = [Math.max(9, Math.min(18, val($('[data-x]')))), Math.max(8, Math.min(18, val($('[data-y]')) / 100))], k = +$('[data-k]').value, v = vote(FARM, p, k, u), r = v.n[k - 1].d, P = plane([9, 18, 8, 18], 1, 2, '연평균 기온 (℃)', '한 해 강수량 (100 mm)'), sx = P.X(1) - P.X(0), sy = P.Y(0) - P.Y(1);
      const mark = f => f[2] === '귤' ? `<circle cx="${P.X(f[0])}" cy="${P.Y(f[1])}" r="7" fill="#ea580c" stroke="#fff" stroke-width="1.5"/>` : `<rect x="${P.X(f[0]) - 7}" y="${P.Y(f[1]) - 7}" width="14" height="14" fill="${GREEN}" stroke="#fff" stroke-width="1.5"/>`;
      const star = Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - .5), q = i % 2 ? 5 : 12; return `${(P.X(p[0]) + q * Math.cos(a)).toFixed(1)},${(P.Y(p[1]) + q * Math.sin(a)).toFixed(1)}`; }).join(' ');
      $('[data-kv]').textContent = k; press(el, '[data-u]', b => +b.dataset.u === u); $('[data-test]').setAttribute('aria-pressed', test);
      $('[data-f]').innerHTML = P.svg(`<ellipse cx="${P.X(p[0])}" cy="${P.Y(p[1])}" rx="${r * sx}" ry="${r / u * sy}" fill="#dbeafe" fill-opacity=".6" stroke="${BLUE}" stroke-dasharray="5 5" stroke-width="1.5" ${P.clip}/>` + v.n.map(x => P.seg(p[0], p[1], x.f[0], x.f[1], '#94a3b8', 1.5)).join('') + FARM.map(mark).join('') + `<polygon points="${star}" fill="${RED}"/>`, '마을의 기온과 강수량, 새 마을에서 가까운 이웃');
      $('[data-t]').innerHTML = '<p>주황 원: 귤, 초록 네모: 사과</p>' + table(['차례', '과일', '기온의 차', `강수량의 차${u === 1 ? ' (100 mm)' : ' (mm)'}`, '거리'], v.n.slice(0, 7).map((x, i) => [i + 1, x.f[2], num(Math.abs(x.f[0] - p[0])), num(Math.abs(x.f[1] - p[1]) * u), num(x.d)])) + (k > 7 ? `<p>가까운 일곱 곳만 적었습니다.</p>` : '');
      $('[data-l]').innerHTML = test ? table(['k', ...[1, 3, 5, 7, 9, 11]], [['12곳을 하나씩 빼고 맞힌 수', ...[1, 3, 5, 7, 9, 11].map(q => `${leave(q, u)}곳`)]]) : '';
      say($('[data-o]'), `k = ${k}: 귤 ${v.c}표, 사과 ${k - v.c}표 → ${v.ans === '동점' ? '동점이라 정할 수 없습니다.' : `${v.ans}로 분류합니다.`}\n${u === 100 ? '수가 큰 강수량이 거리를 거의 혼자 정합니다. 기온이 크게 다른 마을도 이웃이 되었나요?' : '기온 1℃와 강수량 100 mm를 같은 크기로 보고 거리를 구했습니다.'}${test ? '\n마을 하나를 빼고 나머지 11곳으로 맞혀 보기를 12번 했습니다. k = 11이면 남은 모두에게 묻는 셈입니다. 무슨 일이 생겼나요?' : ''}`, v.ans === '동점' ? 'bad' : '');
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => {
      const d = e.target.dataset, s = e.target.closest('svg');
      if (d.u) u = +d.u; else if ('test' in d) test = !test;
      else if (s) { const b = s.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 496, y = (e.clientY - b.top) / b.height * 360, P = plane([9, 18, 8, 18], 1, 2, '', ''), sx = P.X(1) - P.X(0), sy = P.Y(0) - P.Y(1); $('[data-x]').value = Math.max(9, Math.min(18, Math.round((9 + (x - P.X(9)) / sx) * 10) / 10)); $('[data-y]').value = Math.max(800, Math.min(1800, Math.round((8 + (P.Y(8) - y) / sy) * 10) * 10)); }
      else return;
      draw();
    });
    draw();
  }

  // ---------- 해밍 거리로 분리배출 ----------
  const E = '000000000', B5 = '001111100', PIC = {
    '다른 페트병': ['000010000', '000010000', '000111000', '000111000', B5, '001101100', B5, B5, B5, B5],
    '캔': [E, E, E, B5, '011111110', '011111110', '011111110', '011111110', '011111110', B5],
    '옆으로 밀린 기준 병': null,
    '작은 페트병': [E, E, E, '000010000', '000111000', '000111000', '000111000', '000111000', '000111000', '000111000']
  }, BASE = ['000010000', '000111000', '000111000', B5, B5, B5, B5, B5, B5, B5];
  const move = (g, dx, dy) => g.map((r, y) => [...r].map((_, x) => (g[y - dy] || E)[x - dx] || '0').join(''));
  PIC['옆으로 밀린 기준 병'] = move(BASE, 1, 0);
  const ham = (a, b) => sum(a.map((r, y) => [...r].filter((c, x) => c !== b[y][x]).length));
  const align = g => { let b = [ham(BASE, g), 0, 0]; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const h = ham(BASE, move(g, dx, dy)); if (h < b[0]) b = [h, dx, dy]; } return b; };
  function recycle(el) {
    const N = Object.keys(PIC);
    const $ = box(el, '페트병을 골라내기', '그림을 가로 9칸, 세로 10칸의 0과 1로 나타냈습니다. 기준 병과 서로 다른 칸의 수가 해밍 거리입니다. 어느 그림의 거리가 가장 클지 먼저 예측하세요.',
      `<div class="row">${N.map((n, i) => `<button class="btn small" data-n="${i}">${n}</button>`).join('')}</div><div class="cat-wrap"><svg viewBox="0 0 496 190" class="s-map" style="width:100%;min-width:0;max-width:620px" role="img" aria-label="기준 병, 고른 그림, 서로 다른 칸"><g data-g></g></svg></div><div class="row">${[['←', -1, 0], ['→', 1, 0], ['↑', 0, -1], ['↓', 0, 1]].map(([t, x, y]) => `<button class="btn small" data-m="${x},${y}" aria-label="${{ '←': '왼쪽', '→': '오른쪽', '↑': '위', '↓': '아래' }[t]}으로 한 칸 옮기기">${t}</button>`).join('')}<button class="btn small" data-fit>가장 잘 겹치게 옮기기</button><label>페트병으로 볼 거리 <input type="range" min="0" max="30" value="8" data-k> <b data-kv></b></label></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let i = 0, g = PIC[N[0]], fitted = false;
    const grid = (a, x0, f, t) => `<text x="${x0 + 63}" y="16">${t}</text>` + a.map((r, y) => [...r].map((c, x) => `<rect x="${x0 + x * 14}" y="${26 + y * 14}" width="14" height="14" fill="${f(c, x, y)}" stroke="#cbd5e1"/>`).join('')).join('');
    const draw = () => {
      const k = +$('[data-k]').value, h = ham(BASE, g), ink = c => c === '1' ? '#334155' : '#fff';
      press(el, '[data-n]', b => +b.dataset.n === i); $('[data-kv]').textContent = `${k} 이하`;
      $('[data-g]').innerHTML = grid(BASE, 10, ink, '기준 병') + grid(g, 185, ink, N[i]) + grid(g, 360, (c, x, y) => c === BASE[y][x] ? '#f1f5f9' : '#dc2626', `다른 칸 ${h}개`);
      $('[data-t]').innerHTML = table(['그림', '그대로 잰 거리', '판정', ...(fitted ? ['옮겨 겹친 뒤의 거리', '판정'] : [])], N.map(n => { const a = ham(BASE, PIC[n]), b = align(PIC[n])[0], o = v => v <= k ? '페트병' : '페트병 아님'; return [n, a, o(a), ...(fitted ? [b, o(b)] : [])]; }));
      say($('[data-o]'), `${N[i]}의 해밍 거리는 지금 ${h}입니다.\n${fitted ? '옮겨 겹치니 밀린 병은 바로 알아봅니다. 작은 페트병은 옮겨도 잘 겹치지 않습니다. 옮기기 말고 무엇을 더 해야 할까요?' : h === 0 ? '기준 병과 완전히 겹쳤습니다. 자리만 맞추면 알아볼 수 있습니다.' : i === 2 && h > ham(BASE, PIC.캔) ? '기준과 똑같은 병을 한 칸 옮겼을 뿐인데 캔보다 거리가 큽니다. 왜 그럴까요?' : '네 그림을 모두 눌러 보고, 페트병 셋을 모두 골라내는 기준이 있는지 찾아보세요.'}`, fitted || h === 0 ? 'good' : i === 2 ? 'bad' : '');
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.n) { i = +d.n; g = PIC[N[i]]; } else if (d.m) g = move(g, ...d.m.split(',').map(Number)); else if ('fit' in d) { const [, x, y] = align(PIC[N[i]]); g = move(PIC[N[i]], x, y); fitted = true; } else return; draw(); });
    draw();
  }

  // ---------- 단어의 덧셈과 뺄셈 ----------
  const WORD = { 한국: [1, 6], 서울: [1, 2], 비빔밥: [2, 9], 일본: [4, 7], 도쿄: [4, 3], 초밥: [5, 10], 프랑스: [8, 6], 파리: [8, 1], 빵: [9, 9], 기차: [6, 2] };
  const calc = (a, b, c) => WORD[a].map((v, i) => v - WORD[b][i] + WORD[c][i]);
  const closest = (r, skip) => Object.keys(WORD).filter(w => !skip.includes(w)).map(w => [w, Math.hypot(WORD[w][0] - r[0], WORD[w][1] - r[1])]).sort((x, y) => x[1] - y[1]);
  function wordvec(el) {
    const W = Object.keys(WORD), S = [['한국', '서울', '도쿄'], ['초밥', '일본', '한국'], ['파리', '프랑스', '한국'], ['기차', '빵', '초밥']];
    const sel = (k, t) => `<select data-w="${k}" aria-label="${t}">${W.map(w => `<option>${w}</option>`).join('')}</select>`;
    const $ = box(el, '단어를 더하고 빼기', '뜻이 비슷한 관계는 비슷한 화살표가 되도록 단어를 놓았습니다. 계산한 자리에서 가장 가까운 단어가 답입니다. 벡터를 종이에 먼저 계산하고 확인하세요. 실제 단어 벡터는 성분이 수백 개입니다.',
      `<div class="row">${sel(0, '첫째 단어')} <b>-</b> ${sel(1, '빼는 단어')} <b>+</b> ${sel(2, '더하는 단어')}</div><div class="row">${S.map((s, i) => `<button class="btn small" data-s="${i}">${s[0]} - ${s[1]} + ${s[2]}</button>`).join('')}</div>${side('<div data-f></div>', '<div data-t></div>')}<div class="out" data-o aria-live="polite"></div>`);
    const set = s => s.forEach((w, i) => { $(`[data-w="${i}"]`).value = w; });
    const draw = () => {
      const [a, b, c] = [0, 1, 2].map(i => $(`[data-w="${i}"]`).value), r = calc(a, b, c), n = closest(r, [a, b, c]), P = plane([0, 11, 0, 11], 1, 1, '첫째 성분', '둘째 성분');
      const arrow = (p, q, col, id) => p[0] === q[0] && p[1] === q[1] ? '' : `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="${col}"/></marker></defs><path d="M${P.X(p[0])} ${P.Y(p[1])}L${P.X(q[0])} ${P.Y(q[1])}" stroke="${col}" stroke-width="3" marker-end="url(#${id})" ${P.clip}/>`;
      $('[data-f]').innerHTML = P.svg(arrow(WORD[b], WORD[a], BLUE, 'wv-a') + arrow(WORD[c], r, RED, 'wv-b') + W.map(w => P.dot(...WORD[w], [a, b, c].includes(w) ? BLUE : INK) + `<text x="${P.X(WORD[w][0]) + 9}" y="${P.Y(WORD[w][1]) - 7}" style="text-anchor:start">${w}</text>`).join('') + (r.every(v => v >= 0 && v <= 11) ? `<circle cx="${P.X(r[0])}" cy="${P.Y(r[1])}" r="10" fill="none" stroke="${RED}" stroke-width="3"/>` : ''), '단어의 벡터와 계산한 자리');
      $('[data-t]').innerHTML = table(['가까운 단어', '벡터', '거리'], n.slice(0, 4).map(([w, d], i) => [i ? w : `<mark><b>${w}</b></mark>`, vec(WORD[w]), num(d)]));
      say($('[data-o]'), `${vec(WORD[a])} - ${vec(WORD[b])} + ${vec(WORD[c])} = ${vec(r)}\n${a} - ${b} + ${c} → ${n[0][0]}\n${n[0][1] < .01 ? '계산한 자리에 단어가 있습니다. 파란 화살표를 옮긴 것이 빨간 화살표입니다.' : `계산에 쓴 단어를 빼면 그 자리에 단어가 없어, 거리가 ${num(n[0][1])}인 가장 가까운 단어를 답합니다. ${n[0][1] > 1.01 || a === '기차' ? '뜻이 통하는 답인가요?' : ''}`}`);
    };
    el.addEventListener('change', draw);
    el.addEventListener('click', e => { if (e.target.dataset.s) { set(S[e.target.dataset.s]); draw(); } });
    set(S[0]); draw();
  }

  // ---------- 탐구 계획 다듬기 ----------
  const PLAN = [
    ['매점의 찬 음료', '더운 날 음료가 모자라 못 사는 학생이 많다.', '하루 최고 기온', '팔린 찬 음료의 수', '추세선과 손실함수', '매점의 판매 기록 2주와 기상청 기온', '마지막 이틀을 빼고 구한 뒤, 그 이틀의 오차를 잰다.'],
    ['책 추천', '도서관에서 어떤 책을 고를지 모르는 학생이 많다.', '책 소개 글의 단어 빈도수 벡터', '비슷한 책의 순위', '코사인 유사도', '도서관 누리집의 책 소개 글 10편', '추천한 책을 친구 5명에게 보여 주고 읽고 싶은지 묻는다.'],
    ['페트병 분리배출', '캔과 페트병이 섞여 버려진다.', '물건의 흑백 그림', '페트병인지 아닌지', '행렬과 해밍 거리', '직접 찍은 물건 사진 20장', '기준을 정할 때 쓰지 않은 사진 5장으로 맞힌 비율을 구한다.'],
    ['나뭇잎 구별', '학교 숲의 나무 이름을 쉽게 알고 싶다.', '잎의 길이와 너비', '나무의 종류', 'k-최근접 이웃과 거리', '떨어진 잎 30장을 자로 재기', '잎을 하나씩 빼고 맞힌 비율을 구해 k를 정한다.']
  ], FIELD = ['누구의 어떤 불편인가', '입력(미리 알 수 있는 것)', '출력(알고 싶은 것)', '사용할 수학', '자료를 얻을 곳과 양', '맞았는지 확인하는 방법'];
  function planner(el) {
    const $ = box(el, '탐구 계획 다듬기', '여섯 칸을 채우면 한 문장으로 이어 줍니다. 예시를 눌러 살펴본 뒤 [모두 지우기]를 누르고 우리 모둠의 말로 채우세요. 저장되지 않으니 활동지에 옮겨 적으세요.',
      `<div class="row">${PLAN.map((p, i) => `<button class="btn small" data-e="${i}">예: ${p[0]}</button>`).join('')}<button class="btn small" data-x>모두 지우기</button></div>${FIELD.map((f, i) => `<label style="display:block;margin:8px 0">${f}<input type="text" data-i="${i}" maxlength="80" style="display:block;width:100%;box-sizing:border-box" autocomplete="off"></label>`).join('')}<div class="out" data-o aria-live="polite"></div>`);
    const at = i => $(`[data-i="${i}"]`);
    const draw = () => {
      const v = FIELD.map((_, i) => at(i).value.trim()), no = FIELD.filter((_, i) => !v[i]);
      const h = v[5], weak = h && !/\d|오차|비율|거리|손실|횟수|정확|개수|몇/.test(h);
      say($('[data-o]'), no.length === 6 ? '첫 칸부터 채워 보세요.' : `${v[0] || '(불편)'}\n→ [${v[1] || '입력'}]을(를) 넣으면 [${v[2] || '출력'}]이(가) 나오게 한다. 이때 [${v[3] || '수학'}]을(를) 쓴다.\n자료: ${v[4] || '(정하지 않음)'}\n확인: ${v[5] || '(정하지 않음)'}\n${no.length ? `아직 비어 있는 칸: ${no.map(s => s.replace(/\(.*\)/, '')).join(', ')}` : weak ? '확인하는 방법에 셀 수 있는 값이 없습니다. "좋아졌는지"를 어떤 수로 말할까요?' : '칸이 모두 찼습니다. 이 시간 안에 자료를 모을 수 있는지, 이름처럼 누구인지 알 수 있는 정보가 들어가지 않는지 확인하세요.'}`, no.length || weak ? '' : 'good');
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.e) FIELD.forEach((_, i) => { at(i).value = PLAN[d.e][i + 1]; }); else if ('x' in d) FIELD.forEach((_, i) => { at(i).value = ''; }); else return; draw(); });
    draw();
  }

  // ---------- 우리 자료로 추세선 구하기 ----------
  const parse = t => t.split(/\n/).map(s => s.trim()).filter(Boolean).slice(0, 60).map(s => s.split(/[\s,;\t]+/).map(Number));
  const nice = (lo, hi) => { const w = hi - lo || Math.abs(hi) || 1, e = 10 ** Math.floor(Math.log10(w / 5)), s = [1, 2, 5, 10].map(m => m * e).find(m => w / m <= 6); return [Math.floor(lo / s + 1e-9) * s, Math.ceil(hi / s - 1e-9) * s, s]; };
  const mse = (p, f) => sum(p.map(([x, y]) => (y - f(x)) ** 2)) / p.length;
  function mydata(el) {
    const DEMO = '0, 600\n5, 720\n10, 830\n15, 960\n20, 1060\n25, 1190\n30, 1290';
    const $ = box(el, '우리 자료 분석하기', '한 줄에 x, y를 하나씩 적거나 스프레드시트에서 두 열을 복사해 붙이세요. 마지막 줄들을 시험용으로 남기고 추세선을 구합니다. 처음 자료는 창문을 닫은 뒤 지난 시간과 교실의 이산화 탄소 농도를 본떠 만든 값입니다.',
      `<div class="row"><label>x의 이름 <input type="text" data-xn value="지난 시간(분)" maxlength="20" size="14"></label><label>y의 이름 <input type="text" data-yn value="이산화 탄소(ppm)" maxlength="20" size="16"></label></div>${side(`<label>자료 <textarea data-d rows="9" spellcheck="false">${DEMO}</textarea></label><div class="row"><label>시험용으로 남길 줄 <input type="number" class="n-cell" min="0" max="10" value="2" data-h></label><label>예측할 x <input type="number" step="any" value="40" style="width:86px" data-x></label></div>`, '<div data-f></div>')}<div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const p = parse($('[data-d]').value), bad = p.findIndex(q => q.length !== 2 || !q.every(Number.isFinite)), h = Math.max(0, Math.round(val($('[data-h]')))), A = p.slice(0, p.length - h), Z = h ? p.slice(-h) : [], stop = m => { $('[data-f]').innerHTML = $('[data-t]').innerHTML = ''; say($('[data-o]'), m, 'bad'); };
      if (bad >= 0) return stop(`${bad + 1}번째 줄을 읽을 수 없습니다. 숫자 두 개를 쉼표나 빈칸으로 나누어 적으세요. 천 단위 쉼표는 빼 주세요.`);
      if (A.length < 3) return stop('추세선을 구할 자료가 3줄 이상 필요합니다. 자료를 더 넣거나 시험용 줄을 줄이세요.');
      if (new Set(A.map(q => q[0])).size < 2) return stop('x의 값이 모두 같아 추세선의 기울기를 구할 수 없습니다.');
      const [a, b] = fit(A), f = x => a * x + b, m = sum(A.map(q => q[1])) / A.length, xs = p.map(q => q[0]), t = val($('[data-x]')), out = t < Math.min(...A.map(q => q[0])) || t > Math.max(...A.map(q => q[0]));
      const [x0, x1, sx] = nice(Math.min(...xs), Math.max(...xs)), ys = p.map(q => q[1]), [y0, y1, sy] = nice(Math.min(...ys, f(x0), f(x1)), Math.max(...ys, f(x0), f(x1))), P = plane([x0, x1 === x0 ? x0 + 1 : x1, y0, y1 === y0 ? y0 + 1 : y1], sx, sy, esc($('[data-xn]').value), esc($('[data-yn]').value));
      $('[data-f]').innerHTML = P.svg(P.curve(f) + P.curve(() => m, '#94a3b8', 2, '6 5') + Z.map(([x, y]) => P.seg(x, y, x, f(x))).join('') + A.map(q => P.dot(...q)).join('') + Z.map(q => P.dot(...q, GREEN, 7)).join(''), '우리 자료의 산점도와 추세선');
      $('[data-t]').innerHTML = table(['예측하는 방법', `배운 자료 ${A.length}개의 손실`, `시험 자료 ${Z.length}개의 손실`], [[`추세선 f(x) = ${num(a, 4)}x ${b < 0 ? '-' : '+'} ${num(Math.abs(b), 4)}`, f], [`늘 평균 ${num(m)}이라고 답하기`, () => m]].map(([n, g]) => [n, num(mse(A, g)), Z.length ? num(mse(Z, g)) : '-']));
      say($('[data-o]'), `손실은 오차의 제곱의 평균입니다.\n${Z.length ? mse(Z, f) < mse(Z, () => m) ? '처음 보는 시험 자료에서도 추세선이 평균보다 낫습니다. 추세선을 쓸 근거가 됩니다.' : '시험 자료에서는 추세선이 늘 평균을 답하는 것보다 못합니다. x가 y와 관계가 있는지 다시 살펴보세요.' : '시험용 자료를 남기지 않아 새 자료에서도 맞는지 알 수 없습니다.'}\nx = ${num(t)}일 때의 예측값은 ${num(f(t))}입니다.${out ? ' 추세선을 구한 자료의 범위를 벗어난 예측이므로 조심해서 써야 합니다.' : ''}`);
    };
    el.addEventListener('input', draw); draw();
  }

  // ---------- 연습 문제 ----------
  const bits = n => Array.from({ length: n }, () => rnd(0, 1)), flip = (a, n) => { const b = [...a], at = new Set(); while (at.size < n) at.add(rnd(0, a.length - 1)); at.forEach(i => { b[i] = 1 - b[i]; }); return b; };
  const DRILL5 = {
    score: () => {
      let a, b, w; do { a = [1, 2, 3].map(() => rnd(1, 5)); b = [1, 2, 3].map(() => rnd(1, 5)); w = [1, 2, 3].map(() => rnd(1, 4)); } while (total(a, w) === total(b, w));
      const A = total(a, w), B = total(b, w);
      return { kind: '가중치와 총점', q: `물건 A의 점수는 가격 ${a[0]}, 무게 ${a[1]}, 성능 ${a[2]}이고 물건 B의 점수는 가격 ${b[0]}, 무게 ${b[1]}, 성능 ${b[2]}입니다. 가중치가 차례로 ${w.join(', ')}일 때 총점을 각각 구하세요. 어느 것을 고를지도 말해 보세요.`, ask: [['A', A], ['B', B]], why: `A = ${a.map((v, i) => `${v} × ${w[i]}`).join(' + ')} = ${A}, B = ${b.map((v, i) => `${v} × ${w[i]}`).join(' + ')} = ${B}. 총점이 큰 ${A > B ? 'A' : 'B'}를 고릅니다.` };
    },
    time: () => {
      let f, j, p, s, m; do { f = rnd(2, 4) * 5; j = f + rnd(2, 5) * 10; p = pick([10, 20, 30, 40, 50]); m = f + (j - f) * p / 100; s = Math.round(m) + pick([-3, -2, 2, 3, 4]); } while (s <= f || s >= j);
      return { kind: '평균 시간으로 길 고르기', q: `버스는 길이 막히지 않으면 ${f}분, 막히면 ${j}분이 걸립니다. 지난 100일 가운데 ${p}일이 막혔습니다. 지하철은 언제나 ${s}분입니다. 버스의 평균 시간을 구하고, 평균 시간이 짧은 쪽을 쓰세요.`, ask: [['평균(분)', m], ['고를 것', m < s ? '버스' : '지하철']], why: `${f} × ${num(1 - p / 100)} + ${j} × ${num(p / 100)} = ${num(m)}분. ${num(m)}분과 ${s}분을 견주면 ${m < s ? josa('버스', '이', '가') : josa('지하철', '이', '가')} 짧습니다.` };
    },
    fair: () => {
      const n = pick([20, 25, 40, 50]), m = pick([20, 25, 40, 50]), u = 100 / n, v = 100 / m; let a, b; do { a = rnd(4, n - 4); b = rnd(4, m - 4); } while ((a * u) % 1 || (b * v) % 1 || a * u === b * v);
      return { kind: '집단별 합격률', q: `가 집단 ${n}명 가운데 ${a}명, 나 집단 ${m}명 가운데 ${b}명이 합격했습니다. 두 집단의 합격률은 각각 몇 %일까요? 수만 쓰세요. 차이는 몇 %p인지도 말해 보세요.`, ask: [['가', a * u], ['나', b * v]], why: `${a} ÷ ${n} = ${num(a * u)}%, ${b} ÷ ${m} = ${num(b * v)}%이므로 차이는 ${num(Math.abs(a * u - b * v))}%p입니다. 합격한 사람의 수가 아니라 비율로 견줍니다.` };
    },
    knn: () => {
      let p, q, d; do { p = [rnd(3, 7), rnd(3, 7)]; q = ['가', '가', '가', '나', '나'].map(c => [rnd(0, 10), rnd(0, 10), c]); d = q.map(x => [(x[0] - p[0]) ** 2 + (x[1] - p[1]) ** 2, x[2]]).sort((x, y) => x[0] - y[0]); } while (!d[0][0] || d[2][0] === d[3][0] || new Set(q.map(x => x.slice(0, 2).join())).size < 5);
      const c = d.slice(0, 3).filter(x => x[1] === '가').length, ans = c > 1 ? '가' : '나';
      return { kind: 'k-최근접 이웃', q: `가: ${q.slice(0, 3).map(x => `(${x[0]}, ${x[1]})`).join(', ')}\n나: ${q.slice(3).map(x => `(${x[0]}, ${x[1]})`).join(', ')}\n새 데이터 (${p.join(', ')})에서 가장 가까운 점까지의 거리의 제곱을 구하고, k = 3일 때 가와 나 가운데 어디로 분류할지 쓰세요.`, ask: [['거리의 제곱', d[0][0]], ['분류', ans]], why: `거리의 제곱을 작은 것부터 쓰면 ${d.map(x => `${x[0]}(${x[1]})`).join(', ')}입니다. 가까운 셋 가운데 가 ${c}개, 나 ${3 - c}개이므로 ${ans}로 분류합니다.` };
    },
    ham: () => {
      const a = bits(9), x = rnd(1, 3), y = rnd(4, 6), [m, n] = pick([[x, y], [y, x]]), b = flip(a, m), c = flip(a, n);
      return { kind: '해밍 거리로 분류', q: `기준: ${a.join(' ')}\nA: ${b.join(' ')}\nB: ${c.join(' ')}\n기준과 A, 기준과 B의 해밍 거리를 구하세요. 어느 쪽이 기준과 더 비슷한지도 말해 보세요.`, ask: [['A', m], ['B', n]], why: `A는 ${m}자리, B는 ${n}자리가 기준과 다릅니다. 거리가 작은 ${m < n ? 'A' : 'B'}가 더 비슷합니다.` };
    },
    word: () => {
      const a = [rnd(3, 9), rnd(3, 9)], b = [rnd(1, 6), rnd(1, 6)], c = [rnd(1, 9), rnd(1, 9)], r = a.map((v, i) => v - b[i] + c[i]);
      return { kind: '단어 벡터의 계산', q: `단어 "왕", "남자", "여자"의 벡터가 차례로 ${vec(a)}, ${vec(b)}, ${vec(c)}입니다. 왕 - 남자 + 여자를 계산하세요.`, ask: [['첫째 성분', r[0]], ['둘째 성분', r[1]]], why: `(${a[0]} - ${b[0]} + ${c[0]}, ${a[1]} - ${b[1]} + ${c[1]}) = ${vec(r)}. 이 자리에서 가장 가까운 단어를 찾아 답합니다.` };
    }
  };
  const drill5 = el => drill(el, 'Ⅴ단원 연습 문제', '누를 때마다 숫자가 바뀌는 문제가 나옵니다. 총점, 평균 시간, 합격률, 가까운 이웃, 해밍 거리, 단어 벡터의 차례로 돌아갑니다.', Object.values(DRILL5));

  Object.assign(window.INFO_LABS, { decide, route, nextword, fair, mathor, steps5, nearest, recycle, wordvec, planner, mydata, drill5 });
  window.INFO_LABS.helpers.DRILL5 = DRILL5;
  window.INFO_LABS.helpers.inquiry = { TRIP, total, mean, guess, audit, FARM, vote, leave, PIC, BASE, ham, align, WORD, calc, closest };
})();
