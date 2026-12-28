// 3단원 알고리즘 실험실 — labs.js 다음에 불러온다.
(() => {
  const { box, say } = window.INFO_LABS.helpers;
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // 숫자 뒤에 붙는 조사: j(25, '을') → 25를
  const j = (n, c) => n + (/[2459]$/.test(n) ? { 을: '를', 은: '는', 이: '가', 과: '와' }[c] : c);
  const range = n => Array.from({ length: n }, (_, i) => i);
  const qr = (n, page, name) => `<a class="btn small" href="https://qr.cmass.kr/542/${n}" target="_blank" rel="noopener">${page}쪽 QR: ${name} 영상</a>`;
  const press = (el, attr, v) => el.querySelectorAll(`[data-${attr}]`).forEach(b => b.setAttribute('aria-pressed', b.dataset[attr] === v));

  // 장면을 앞뒤로 넘기는 공통 단추
  const BAR = `<div class="row"><button class="btn small" data-prev>이전 장면</button><button class="btn primary small" data-next>다음 장면</button><button class="btn small" data-auto>자동 재생</button><button class="btn small" data-first>처음으로</button><span data-at></span></div>`;
  function player(el, draw, speed = 1300) {
    let frames = [], i = 0, timer = 0;
    const $ = s => el.querySelector(s);
    const stop = () => { clearInterval(timer); timer = 0; $('[data-auto]').textContent = '자동 재생'; };
    const show = () => { draw(frames[i], i); $('[data-at]').textContent = `${i + 1} / ${frames.length}`; $('[data-prev]').disabled = i === 0; $('[data-next]').disabled = i === frames.length - 1; };
    const step = d => { i = Math.max(0, Math.min(frames.length - 1, i + d)); show(); if (i === frames.length - 1) stop(); };
    $('[data-prev]').addEventListener('click', () => { stop(); step(-1); });
    $('[data-next]').addEventListener('click', () => { stop(); step(1); });
    $('[data-first]').addEventListener('click', () => { stop(); i = 0; show(); });
    $('[data-auto]').addEventListener('click', () => {
      if (timer) return stop();
      if (i === frames.length - 1) { i = 0; show(); }
      $('[data-auto]').textContent = '멈추기';
      timer = setInterval(() => el.isConnected ? step(1) : clearInterval(timer), speed);
    });
    return f => { stop(); frames = f; i = 0; show(); };
  }

  // ---------- 컴퓨터가 풀 수 있을까 ----------
  function solvable(el) {
    const Q = [
      ['25명의 이름을 가나다순으로 놓기', 1, '처음 상태(섞인 이름), 목표 상태(가나다순), 비교하는 과정이 모두 분명합니다.'],
      ['우리 반에서 가장 멋진 그림 고르기', 0, '"멋지다"의 기준이 없습니다. 투표를 가장 많이 받은 그림이라고 정하면 풀 수 있습니다.'],
      ['두 역 사이를 가장 적게 갈아타는 길 찾기', 1, '역과 노선의 연결, 출발과 도착이 정해져 있습니다.'],
      ['재미있는 여행 코스 만들기', 0, '무엇이 재미있는지, 시간과 돈은 얼마인지 정해지지 않았습니다.'],
      ['1만 원으로 살 수 있는 빵의 조합 모두 찾기', 1, '빵의 값과 한도가 정해져 있어 빠짐없이 따져 볼 수 있습니다.'],
      ['친구와 화해하는 가장 좋은 방법 찾기', 0, '사람의 마음은 상태와 목표를 분명한 값으로 나타내기 어렵습니다. 컴퓨터는 의견을 도울 수는 있습니다.']
    ];
    const $ = box(el, '컴퓨터가 풀 수 있을까?', '처음 상태, 목표 상태, 과정을 분명하게 말할 수 있는지 따져 보고 고르세요.',
      `<p class="question" data-q></p><div class="row"><button class="btn small" data-a="1">이대로 풀 수 있다</button><button class="btn small" data-a="0">기준을 더 정해야 한다</button><button class="btn primary small" data-more>다음 문제</button></div><div class="out" data-o aria-live="polite"></div>`);
    let i = 0, score = 0, first = true;
    const draw = () => { $('[data-q]').textContent = `${i + 1}/${Q.length}  ${Q[i][0]}`; $('[data-more]').hidden = true; first = true; el.querySelectorAll('[data-a]').forEach(b => b.disabled = false); say($('[data-o]'), `한 번에 맞힌 문제: ${score}개`); };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a) {
        if (+b.dataset.a !== Q[i][1]) { first = false; return say($('[data-o]'), '다시 생각해 보세요. 다른 사람도 똑같은 답을 고를 만큼 기준이 분명한가요?', 'bad'); }
        if (first) score++;
        el.querySelectorAll('[data-a]').forEach(x => x.disabled = true);
        say($('[data-o]'), Q[i][2] + (i === Q.length - 1 ? `\n끝! ${Q.length}개 중 ${score}개를 한 번에 맞혔습니다.` : ''), 'good');
        $('[data-more]').textContent = i === Q.length - 1 ? '다시 하기' : '다음 문제'; $('[data-more]').hidden = false;
      } else if ('more' in b.dataset) { if (i === Q.length - 1) { i = 0; score = 0; } else i++; draw(); }
    });
    draw();
  }

  // ---------- 다리 일곱 개 ----------
  const BRIDGES = [['A', 'B', 'M250 150Q190 95 250 45'], ['A', 'B', 'M290 150Q350 95 290 45'], ['A', 'C', 'M250 180Q190 235 250 285'], ['A', 'C', 'M290 180Q350 235 290 285'], ['A', 'D', 'M300 165L540 165'], ['B', 'D', 'M300 40Q480 45 550 140'], ['C', 'D', 'M300 290Q480 285 550 190'], ['A', 'B', 'M270 145L270 60'], ['C', 'D', 'M300 300Q560 330 575 192']];
  const degrees = n => { const d = { A: 0, B: 0, C: 0, D: 0 }; BRIDGES.slice(0, n).forEach(([a, b]) => { d[a]++; d[b]++; }); return d; };
  function bridge(el) {
    const P = { A: [270, 165], B: [270, 40], C: [270, 290], D: [570, 165] };
    const $ = box(el, '다리 일곱 개 건너기', '강과 섬이 있는 옛 도시의 다리를 점과 선으로 바꾼 그림입니다. 출발할 땅을 고르고, 모든 다리를 한 번씩만 건너 출발한 곳으로 돌아와 보세요.',
      `<div class="row"><label>출발하는 땅 <select data-s><option>A</option><option>B</option><option>C</option><option>D</option></select></label><label>다리 <select data-n><option value="7">원래대로 7개</option><option value="8">1개 더 놓기 (8개)</option><option value="9">2개 더 놓기 (9개)</option></select></label><button class="btn small" data-back>한 칸 되돌리기</button><button class="btn small" data-again>처음부터</button></div>
       <div class="cat-wrap"><svg class="s-map" viewBox="120 0 520 335" role="group" aria-label="땅 네 곳과 다리를 나타낸 그래프. 다리를 눌러 건넙니다."></svg></div><div class="out" data-o aria-live="polite"></div>`);
    let path, used;
    const at = () => path[path.length - 1], total = () => +$('[data-n]').value;
    const draw = () => {
      const n = total(), d = degrees(n);
      $('svg').innerHTML = BRIDGES.slice(0, n).map(([a, b, p], i) => {
        const can = !used.includes(i) && (a === at() || b === at());
        return `<path d="${p}" fill="none" stroke="${used.includes(i) ? '#cbd5e1' : i > 6 ? '#0f766e' : '#b45309'}" stroke-width="9" ${used.includes(i) ? 'stroke-dasharray="4 9"' : ''}/>` +
          (can ? `<path d="${p}" fill="none" stroke="transparent" stroke-width="34" data-b="${i}" tabindex="0" role="button" aria-label="${at()}에서 ${a === at() ? b : a}로 가는 다리 ${i + 1}" style="cursor:pointer"/>` : '');
      }).join('') + Object.entries(P).map(([k, [x, y]]) => `<circle cx="${x}" cy="${y}" r="29" fill="${k === at() ? '#2563eb' : '#dbeafe'}" stroke="#1d4ed8" stroke-width="3"/><text x="${x}" y="${y + 1}" style="fill:${k === at() ? '#fff' : '#0f172a'}">${k}</text><text x="${x}" y="${y + 18}" style="font-size:12px;fill:${k === at() ? '#fff' : '#334155'}">다리 ${d[k]}</text>`).join('');
      const stuck = !el.querySelector('[data-b]'), odd = Object.values(d).filter(v => v % 2).length, msg = `지나온 길: ${path.join(' → ')}\n건넌 다리 ${used.length} / ${n}`;
      if (used.length === n) return say($('[data-o]'), msg + (at() === path[0] ? '\n모든 다리를 건너 출발한 곳으로 돌아왔습니다! 땅마다 닿은 다리가 모두 짝수입니다.' : `\n모든 다리를 건넜지만 출발한 ${path[0]}가 아니라 ${at()}에서 끝났습니다. 다리가 홀수인 땅은 몇 곳인가요?`), at() === path[0] ? 'good' : '');
      if (stuck) return say($('[data-o]'), msg + `\n더 건널 다리가 없습니다. 땅에 적힌 다리 수가 홀수인 곳이 ${odd}곳입니다. 홀수이면 들어온 뒤 나가지 못하는 때가 생깁니다.`, 'bad');
      say($('[data-o]'), msg + `\n지금 있는 ${at()}에 닿은 다리를 누르세요.`);
    };
    const start = () => { path = [$('[data-s]').value]; used = []; draw(); };
    const cross = t => { const b = t.closest('[data-b]'); if (!b) return; const i = +b.dataset.b, [x, y] = BRIDGES[i]; used.push(i); path.push(x === at() ? y : x); draw(); };
    $('svg').addEventListener('click', e => cross(e.target));
    $('svg').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cross(e.target); const b = el.querySelector('[data-b]'); if (b) b.focus(); } });
    el.addEventListener('change', start);
    $('[data-again]').addEventListener('click', start);
    $('[data-back]').addEventListener('click', () => { if (used.length) { used.pop(); path.pop(); draw(); } });
    start();
  }

  // ---------- 하노이 탑 ----------
  const hanoiMoves = (n, a = 0, b = 1, c = 2) => n ? [...hanoiMoves(n - 1, a, c, b), [a, c], ...hanoiMoves(n - 1, b, a, c)] : [];
  function hanoi(el) {
    const $ = box(el, '하노이 탑', '기둥을 누르면 맨 위 원반을 들고, 다른 기둥을 누르면 내려놓습니다. A의 원반을 모두 C로 옮기세요. 큰 원반은 작은 원반 위에 놓을 수 없습니다.',
      `<div class="row"><label>원반 <select data-n>${[1, 2, 3, 4, 5].map(n => `<option${n === 3 ? ' selected' : ''}>${n}</option>`).join('')}</select> 개</label><button class="btn small" data-again>처음부터</button><button class="btn small" data-demo>풀이 보기</button></div><div class="h-pegs">${['A', 'B', 'C'].map((k, i) => `<button data-peg="${i}"><span></span><b>${k}</b></button>`).join('')}</div><div class="out" data-o aria-live="polite"></div>`);
    const COLOR = ['#2563eb', '#0f766e', '#b45309', '#be123c', '#7c3aed'];
    let peg, held, count, timer;
    const n = () => +$('[data-n]').value, best = () => 2 ** n() - 1;
    const draw = () => el.querySelectorAll('[data-peg]').forEach((b, i) => {
      b.firstElementChild.innerHTML = [...peg[i]].reverse().map((d, k) => `<i class="${held === i && !k ? 'up' : ''}" style="width:${30 + d * 13}%;background:${COLOR[d - 1]}">${d}</i>`).join('');
      b.setAttribute('aria-label', `${'ABC'[i]} 기둥, 원반 ${peg[i].length ? peg[i].join(', ') : '없음'}`);
    });
    const move = (a, b) => { peg[b].push(peg[a].pop()); count++; };
    const start = () => { clearInterval(timer); peg = [range(n()).map(i => n() - i), [], []]; held = null; count = 0; draw(); say($('[data-o]'), `가장 적게 옮기면 몇 번일까요? 먼저 예측하고 시작하세요.`); };
    el.addEventListener('change', start);
    $('[data-again]').addEventListener('click', start);
    $('[data-demo]').addEventListener('click', () => {
      start(); const list = hanoiMoves(n());
      timer = setInterval(() => {
        if (!el.isConnected) return clearInterval(timer);
        const [a, b] = list.shift(), d = peg[a][peg[a].length - 1]; move(a, b); draw();
        say($('[data-o]'), `${count}번째: ${d}번 원반을 ${'ABC'[a]}에서 ${'ABC'[b]}로` + (d === n() ? '. 가장 큰 원반이 움직이는 순간입니다. 나머지는 어디에 모여 있나요?' : '') + (list.length ? '' : `\n끝. 모두 ${count}번입니다.`), list.length ? '' : 'good');
        if (!list.length) clearInterval(timer);
      }, 1100);
    });
    el.querySelectorAll('[data-peg]').forEach(b => b.addEventListener('click', () => {
      clearInterval(timer); const i = +b.dataset.peg;
      if (held === null) { if (!peg[i].length) return say($('[data-o]'), '이 기둥에는 들 원반이 없습니다.', 'bad'); held = i; draw(); return say($('[data-o]'), `${peg[i][peg[i].length - 1]}번 원반을 들었습니다. 내려놓을 기둥을 누르세요.`); }
      const from = held; held = null;
      if (from === i) { draw(); return say($('[data-o]'), '원반을 제자리에 내려놓았습니다.'); }
      if (peg[i].length && peg[i][peg[i].length - 1] < peg[from][peg[from].length - 1]) { draw(); return say($('[data-o]'), '작은 원반 위에 큰 원반을 놓을 수 없습니다.', 'bad'); }
      move(from, i); draw();
      if (peg[2].length === n()) say($('[data-o]'), count === best() ? `성공! 가장 적은 ${count}번 만에 옮겼습니다. 원반을 하나 늘리면 몇 번일까요?` : `옮겼습니다. ${count}번 걸렸습니다. 더 적게 옮길 수 있습니다.`, count === best() ? 'good' : '');
      else say($('[data-o]'), `옮긴 횟수: ${count}번`);
    }));
    start();
  }

  // ---------- 수행 시간 ----------
  const GROWTH = [['O(1)', '식으로 한 번에 계산하기', () => 3], ['O(log n)', '정렬된 명단에서 절반씩 버리며 찾기 (13차시)', n => Math.floor(Math.log2(n)) + 1], ['O(n)', '명단을 차례로 한 번 훑기', n => n], ['O(n²)', '모든 사람이 모든 사람과 비교하기', n => n * n], ['O(2ⁿ)', '하노이 탑 옮기기', n => 2n ** BigInt(n)]];
  const clock = s => s < .001 ? '눈 깜짝할 사이' : s < 1 ? `${s.toFixed(3)}초` : s < 60 ? `${s.toFixed(1)}초` : s < 3600 ? `${(s / 60).toFixed(1)}분` : s < 86400 ? `${(s / 3600).toFixed(1)}시간` : s < 31536000 ? `${(s / 86400).toFixed(1)}일` : `약 ${Math.round(s / 31536000).toLocaleString('ko-KR')}년`;
  function growth(el) {
    const $ = box(el, '입력이 커지면 얼마나 걸릴까?', 'n을 10에서 20, 30으로 바꾸기 전에 어느 줄이 가장 많이 늘어날지 예측하세요.',
      `<div class="row"><label>입력 크기 n <input type="range" min="1" max="60" value="10" data-n> <b data-v></b></label>${[10, 20, 30, 60].map(n => `<button class="btn small" data-set="${n}">${n}</button>`).join('')}</div><div class="table-wrap"><table data-t></table></div><div class="out" data-o aria-live="polite"></div>`);
    const run = () => {
      const n = +$('[data-n]').value; $('[data-v]').textContent = n;
      $('[data-t]').innerHTML = `<tr><th>모양</th><th>예</th><th>연산 횟수</th><th>1초에 1억 번 계산하면</th></tr>` + GROWTH.map(([o, t, f]) => `<tr><td><b>${o}</b></td><td>${t}</td><td>${f(n).toLocaleString('ko-KR')}</td><td>${clock(Number(f(n)) / 1e8)}</td></tr>`).join('');
      say($('[data-o]'), n < 25 ? '아직은 어느 방법이든 금방 끝납니다. n을 더 키워 보세요.' : `O(n²)은 ${(n * n).toLocaleString('ko-KR')}번인데 O(2ⁿ)은 ${(2n ** BigInt(n)).toLocaleString('ko-KR')}번입니다. 컴퓨터가 10배 빨라져도 n을 서너 개 늘리면 도로 느려집니다.`);
    };
    $('[data-n]').addEventListener('input', run);
    el.querySelectorAll('[data-set]').forEach(b => b.addEventListener('click', () => { $('[data-n]').value = b.dataset.set; run(); }));
    run();
  }

  // ---------- 정렬 장면 만들기 ----------
  // 장면: a 값의 배열, mark 위치별 색, tag 위치별 이름표, text 설명
  function bubbleFrames(src) {
    const a = [...src], n = a.length, f = []; let cmp = 0, mv = 0;
    const add = (text, mark = {}, done = n) => { for (let i = done; i < n; i++) mark[i] = 'done'; f.push({ a: [...a], mark, tag: {}, text, cmp, mv }); };
    add('시작합니다. 이웃한 두 값만 비교할 수 있습니다.');
    for (let end = n - 1; end > 0; end--) {
      for (let i = 0; i < end; i++) {
        cmp++; add(`${j(a[i], '과')} ${j(a[i + 1], '을')} 비교합니다. 바꿀까요, 그대로 둘까요?`, { [i]: 'cmp', [i + 1]: 'cmp' }, end + 1);
        if (a[i] > a[i + 1]) { [a[i], a[i + 1]] = [a[i + 1], a[i]]; mv++; add(`왼쪽이 더 크므로 바꿉니다.`, { [i]: 'cmp', [i + 1]: 'cmp' }, end + 1); }
        else add('순서가 맞으므로 그대로 둡니다.', { [i]: 'cmp', [i + 1]: 'cmp' }, end + 1);
      }
      add(`한 바퀴가 끝났습니다. ${a[end]}의 자리가 정해졌습니다.`, {}, end);
    }
    add(`정렬이 끝났습니다. 비교 ${cmp}번, 교환 ${mv}번입니다.`, {}, 0);
    return f;
  }
  function insertFrames(src) {
    const a = [...src], n = a.length, f = []; let cmp = 0, mv = 0;
    const add = (text, mark, sorted) => { for (let i = 0; i < sorted; i++) mark[i] = mark[i] || 'done'; f.push({ a: [...a], mark, tag: {}, text, cmp, mv }); };
    add('첫 번째 값은 이미 정렬된 것으로 봅니다.', {}, 1);
    for (let i = 1; i < n; i++) {
      let k = i; add(`${j(a[k], '을')} 꺼내 정렬된 앞부분에 끼웁니다. 어디에 들어갈까요?`, { [k]: 'pivot' }, i);
      while (k > 0) {
        cmp++;
        if (a[k - 1] <= a[k]) { add(`${j(a[k - 1], '은')} ${a[k]}보다 크지 않습니다. 여기서 멈춥니다.`, { [k]: 'pivot', [k - 1]: 'cmp' }, i + 1); break; }
        [a[k - 1], a[k]] = [a[k], a[k - 1]]; mv++; k--;
        add(`${j(a[k + 1], '이')} 더 크므로 한 칸 뒤로 밉니다.`, { [k]: 'pivot', [k + 1]: 'cmp' }, i + 1);
      }
      add(`앞에서부터 ${i + 1}개가 정렬되었습니다.`, {}, i + 1);
    }
    add(`정렬이 끝났습니다. 비교 ${cmp}번, 이동 ${mv}번입니다.`, {}, n);
    return f;
  }
  // 첫 값을 피벗으로 두고 low와 high를 양쪽에서 옮기는 방법
  function quickFrames(src) {
    const a = [...src], fixed = new Set(), f = []; let mv = 0;
    const add = (text, L, R, tag = {}, p = -1) => {
      const mark = {};
      a.forEach((_, i) => { if (fixed.has(i)) mark[i] = 'done'; else if (i < L || i > R) mark[i] = 'off'; else if (i === p) mark[i] = 'pivot'; });
      Object.keys(tag).forEach(i => { if (!mark[i]) mark[i] = 'cmp'; });
      if (p >= 0) tag[p] = tag[p] ? '피벗, ' + tag[p] : '피벗';
      f.push({ a: [...a], mark, tag, text, cmp: null, mv });
    };
    const names = (lo, hi) => { const t = {}; if (lo < a.length) t[lo] = 'low'; if (hi >= 0) t[hi] = t[hi] ? 'low, high' : 'high'; return t; };
    add('시작합니다. 맨 왼쪽 값을 피벗으로 고릅니다.', 0, a.length - 1);
    const sort = (L, R) => {
      if (L > R) return;
      if (L === R) { fixed.add(L); return add(`${a[L]}만 남았으므로 자리가 정해졌습니다.`, L, R); }
      const p = a[L]; let lo = L + 1, hi = R;
      add(`피벗은 ${p}입니다. low는 피벗보다 큰 값을, high는 작은 값을 찾습니다.`, L, R, names(lo, hi), L);
      for (;;) {
        while (lo <= R && a[lo] < p) lo++;
        while (hi > L && a[hi] > p) hi--;
        if (lo >= hi) break;
        add(`low는 ${a[lo]}, high는 ${a[hi]}에서 멈췄습니다. 두 값을 어떻게 할까요?`, L, R, names(lo, hi), L);
        [a[lo], a[hi]] = [a[hi], a[lo]]; mv++;
        add('서로 바꿉니다. 작은 값은 왼쪽, 큰 값은 오른쪽으로 갔습니다.', L, R, names(lo, hi), L);
      }
      add('low와 high가 엇갈렸습니다. 피벗이 들어갈 자리는 high입니다.', L, R, hi === L ? names(lo, -1) : names(lo, hi), L);
      if (hi !== L) { [a[L], a[hi]] = [a[hi], a[L]]; mv++; }
      fixed.add(hi);
      add(`${p}의 자리가 정해졌습니다. 왼쪽은 모두 더 작고 오른쪽은 모두 더 큽니다.`, L, R);
      sort(L, hi - 1); sort(hi + 1, R);
    };
    sort(0, a.length - 1);
    f.push({ a: [...a], mark: Object.fromEntries(a.map((_, i) => [i, 'done'])), tag: {}, text: `정렬이 끝났습니다. 교환 ${mv}번입니다.`, cmp: null, mv });
    return f;
  }

  const SHAPES = { mix: '섞인 데이터', asc: '이미 정렬됨', desc: '거꾸로 놓임' };
  const make = (shape, vals) => shape === 'asc' ? [...vals].sort((a, b) => a - b) : shape === 'desc' ? [...vals].sort((a, b) => b - a) : shuffle(vals);
  function bars(el, title, desc, algos, links) {
    const VALS = [12, 25, 38, 46, 59, 67, 81];
    const $ = box(el, title, desc,
      `<div class="row">${links}</div><div class="row">${Object.keys(algos).length > 1 ? Object.entries(algos).map(([k, [name]]) => `<button class="btn small" data-algo="${k}">${name}</button>`).join('') : ''}<label>처음 상태 <select data-shape>${Object.entries(SHAPES).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label><button class="btn small" data-new>새로 섞기</button></div>
       <div class="v-bars" data-c>${VALS.map(v => `<div data-v="${v}"><small></small><i style="height:${v * 1.5}px"></i><b>${v}</b></div>`).join('')}</div>${BAR}<div class="out" data-o aria-live="polite"></div>
       <div class="v-key"><span class="cmp">비교 중</span><span class="pivot">${algos.quick ? '피벗' : '꺼낸 값'}</span><span class="done">정렬된 부분</span></div>`);
    let algo = Object.keys(algos)[0];
    const load = player(el, f => {
      f.a.forEach((v, i) => { const d = $(`[data-v="${v}"]`); d.style.left = `${i * 100 / f.a.length}%`; d.className = f.mark[i] || ''; d.firstElementChild.textContent = f.tag[i] || ''; });
      say($('[data-o]'), `${f.text}\n[${f.a.join(', ')}]  ${f.cmp === null ? '' : `비교 ${f.cmp}번 · `}${algo === 'insert' ? '이동' : '교환'} ${f.mv}번`, Object.values(f.mark).filter(m => m === 'done').length === f.a.length ? 'good' : '');
    });
    const fresh = () => { press(el, 'algo', algo); load(algos[algo][1](make($('[data-shape]').value, VALS))); };
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.algo) { algo = b.dataset.algo; fresh(); } else if ('new' in b.dataset) { $('[data-shape]').value = 'mix'; fresh(); } });
    $('[data-shape]').addEventListener('change', fresh);
    fresh();
  }
  const sortview = el => bars(el, '정렬 관찰실', '다음 장면을 누르기 전에 어떻게 될지 짝에게 먼저 말해 보세요. 같은 데이터에서 두 방법의 비교 횟수도 견주어 봅니다.', { bubble: ['버블 정렬', bubbleFrames], insert: ['삽입 정렬', insertFrames] }, qr(26, 103, '버블 정렬') + qr(27, 104, '삽입 정렬'));
  const quickview = el => bars(el, '퀵 정렬 관찰실', '피벗의 자리가 정해지는 순간을 찾아보세요. 처음 상태를 "이미 정렬됨"으로 바꾸면 무엇이 달라질까요?', { quick: ['퀵 정렬', quickFrames] }, qr(28, 105, '퀵 정렬'));

  // ---------- 정렬 경주 ----------
  const COUNT = {
    bubble: a => a.length * (a.length - 1) / 2,
    insert: src => { const a = [...src]; let c = 0; for (let i = 1; i < a.length; i++) { const v = a[i]; let j = i; while (j > 0) { c++; if (a[j - 1] <= v) break; a[j] = a[j - 1]; j--; } a[j] = v; } return c; },
    quick: a => { if (a.length <= 1) return 0; const [p, ...r] = a; return r.length + COUNT.quick(r.filter(x => x < p)) + COUNT.quick(r.filter(x => x >= p)); }
  };
  function sortrace(el) {
    const NAME = { bubble: '버블 정렬', insert: '삽입 정렬', quick: '퀵 정렬' };
    const $ = box(el, '정렬 경주', '비교를 가장 적게 하는 방법이 이깁니다. 데이터의 상태를 고르고 1등을 예측한 뒤 출발하세요.',
      `<div class="row"><label>개수 <input type="range" min="10" max="500" step="10" value="200" data-n> <b data-nv></b></label><label>처음 상태 <select data-shape>${Object.entries(SHAPES).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label><label>1등 예측 <select data-g>${Object.entries(NAME).map(([k, t]) => `<option value="${k}">${t}</option>`).join('')}</select></label><button class="btn primary small" data-start>출발</button></div>
       <div class="s-race">${Object.entries(NAME).map(([k, t]) => `<div><span>${t}</span><i><em data-b="${k}"></em></i><b data-r="${k}"></b></div>`).join('')}</div><div class="out" data-o aria-live="polite"></div><p><small>막대가 짧을수록 비교를 적게 한 것입니다. 버블 정렬은 끝까지 도는 방법, 퀵 정렬은 첫 값을 피벗으로 쓰는 방법입니다.</small></p>`);
    const reset = () => { $('[data-nv]').textContent = $('[data-n]').value + '개'; Object.keys(NAME).forEach(k => { $(`[data-b="${k}"]`).style.width = '0'; $(`[data-r="${k}"]`).textContent = ''; }); say($('[data-o]'), '예측을 고르고 출발을 누르세요.'); };
    $('[data-n]').addEventListener('input', reset); $('[data-shape]').addEventListener('change', reset);
    $('[data-start]').addEventListener('click', () => {
      const n = +$('[data-n]').value, shape = $('[data-shape]').value, a = make(shape, range(n)), c = Object.fromEntries(Object.keys(NAME).map(k => [k, COUNT[k](a)]));
      const min = Math.min(...Object.values(c)), max = Math.max(...Object.values(c)), win = Object.keys(c).filter(k => c[k] === min);
      Object.keys(c).forEach(k => { $(`[data-b="${k}"]`).style.width = `${Math.max(.5, c[k] / max * 100)}%`; $(`[data-r="${k}"]`).textContent = `${c[k].toLocaleString('ko-KR')}번`; });
      const why = { mix: '피벗이 데이터를 두 쪽으로 나누어 준 덕분입니다. 개수를 늘리면 차이가 더 벌어집니다.', asc: '삽입 정렬은 바로 앞 값만 보고 멈춥니다. 퀵 정렬은 늘 가장 작은 값이 피벗이 되어 나누어지지 않습니다.', desc: '세 방법 모두 가장 많이 비교하는 상황입니다. 퀵 정렬도 피벗을 다르게 고르면 빨라집니다.' }[shape];
      const ok = win.includes($('[data-g]').value);
      say($('[data-o]'), (win.length === 3 ? '세 방법이 비겼습니다. ' : `${ok ? '예측이 맞았습니다. ' : ''}1등은 ${win.map(k => NAME[k]).join(', ')}입니다. `) + why, ok && win.length < 3 ? 'good' : '');
    });
    reset();
  }

  // ---------- 카드 찾기 게임 ----------
  const binarySteps = (a, t) => { const s = []; let low = 0, high = a.length - 1; while (low <= high) { const mid = (low + high) >> 1; s.push({ low, high, mid }); if (a[mid] === t) break; if (a[mid] < t) low = mid + 1; else high = mid - 1; } return s; };
  function searchgame(el) {
    const $ = box(el, '카드 찾기 게임', '작은 수부터 차례로 놓인 카드 31장이 뒤집혀 있습니다. 가장 적게 뒤집어 목표 숫자를 찾으세요.',
      `<p><b data-q></b></p><div class="v-cards" data-c></div><div class="row"><button class="btn small" data-new>새 게임</button></div><div class="out" data-o aria-live="polite"></div>`);
    let a, goal, n, lo, hi;
    const start = () => {
      let v = 0; a = range(31).map(() => v += 1 + Math.floor(Math.random() * 5)); goal = Math.floor(Math.random() * 31); n = 0; lo = 0; hi = 30;
      $('[data-q]').textContent = `목표 숫자: ${a[goal]}`;
      $('[data-c]').innerHTML = a.map((_, i) => `<button data-i="${i}" aria-label="${i + 1}번째 카드">?</button>`).join('');
      say($('[data-o]'), '어느 카드를 먼저 뒤집어야 가장 많은 카드를 버릴 수 있을까요?');
    };
    $('[data-new]').addEventListener('click', start);
    $('[data-c]').addEventListener('click', e => {
      const b = e.target.closest('[data-i]'); if (!b || b.disabled) return;
      const i = +b.dataset.i; n++; b.textContent = a[i]; b.disabled = true; b.className = i === goal ? 'hit' : 'open';
      if (i === goal) { el.querySelectorAll('[data-i]').forEach(x => x.disabled = true); return say($('[data-o]'), `찾았습니다! ${n}번 만에 찾았습니다. 늘 남은 카드의 가운데를 고르면 어떤 숫자든 5번 안에 찾을 수 있습니다.`, n <= 5 ? 'good' : ''); }
      if (i < goal) lo = Math.max(lo, i + 1); else hi = Math.min(hi, i - 1);
      el.querySelectorAll('[data-i]').forEach((x, k) => { if ((k < lo || k > hi) && !x.disabled) { x.disabled = true; x.className = 'gone'; } });
      say($('[data-o]'), `${j(a[i], '은')} 목표보다 ${i < goal ? '작습니다. 왼쪽은 모두 볼 필요가 없습니다.' : '큽니다. 오른쪽은 모두 볼 필요가 없습니다.'}\n${n}번 뒤집음 · 남은 후보 ${hi - lo + 1}장`);
    });
    start();
  }

  // ---------- 탐색 경주 ----------
  function searchrace(el) {
    const A = [3, 7, 11, 16, 20, 24, 29, 33, 38, 42, 47, 51, 56, 60, 65];
    const $ = box(el, '탐색 경주: 순차 대 이진', '같은 숫자를 두 방법으로 동시에 찾습니다. 순차 탐색이 이기는 숫자도 찾아보세요.',
      `<div class="row">${qr(29, 111, '이진 탐색')}</div><div class="row"><label>찾을 숫자 <select data-t>${A.map(v => `<option${v === 51 ? ' selected' : ''}>${v}</option>`).join('')}<option value="50">50 (없는 숫자)</option></select></label></div>
       <b>순차 탐색</b><div class="v-cells" data-l></div><b>이진 탐색</b><div class="v-cells" data-r></div>${BAR}<div class="out" data-o aria-live="polite"></div>`);
    const cells = (f) => A.map((v, i) => { const [c, t] = f(i); return `<span class="${c}"><small>${t || ''}</small>${v}</span>`; }).join('');
    const load = player(el, ({ k, t, lin, bin }) => {
      const L = Math.min(k, lin), B = Math.min(k, bin.length), s = bin[B - 1], at = A.indexOf(t);
      $('[data-l]').innerHTML = cells(i => i < L - 1 ? ['gone'] : i === L - 1 ? [i === at ? 'hit' : k > lin ? 'gone' : 'open', '확인'] : ['']);
      $('[data-r]').innerHTML = cells(i => !s ? [''] : [i === s.mid ? (i === at ? 'hit' : 'open') : i < s.low || i > s.high ? 'gone' : '', [i === s.low && 'low', i === s.mid && 'mid', i === s.high && 'high'].filter(Boolean).join(' ')]);
      const word = (n, max) => k < max ? `${n}번 확인하는 중` : at < 0 ? `${max}번 만에 "없다"는 것을 알았습니다` : `${max}번 만에 찾았습니다`;
      const end = k >= Math.max(lin, bin.length);
      say($('[data-o]'), k === 0 ? `${j(t, '을')} 찾습니다. 각각 몇 번 만에 끝날까요?` : `순차 탐색: ${word(L, lin)}\n이진 탐색: ${word(B, bin.length)}` + (end ? `\n${lin === bin.length ? '비겼습니다.' : (lin < bin.length ? '순차 탐색' : '이진 탐색') + '이 더 빨랐습니다.'}` : ''), end ? 'good' : '');
    }, 1000);
    const run = () => { const t = +$('[data-t]').value, at = A.indexOf(t), lin = at < 0 ? A.length : at + 1, bin = binarySteps(A, t); load(range(Math.max(lin, bin.length) + 1).map(k => ({ k, t, lin, bin }))); };
    $('[data-t]').addEventListener('change', run);
    run();
  }

  // ---------- 학교 탐험: 너비 우선과 깊이 우선 ----------
  const MAP = { 교문: ['운동장', '본관'], 운동장: ['교문', '체육관'], 본관: ['교문', '급식실', '도서관'], 체육관: ['운동장', '급식실'], 급식실: ['본관', '체육관'], 도서관: ['본관'] };
  function bfsFrames(s) {
    const f = [], seen = [s], q = [s], out = [];
    f.push({ now: null, out: [], wait: [s], text: `${s}부터 대기열에 넣고 시작합니다.` });
    while (q.length) {
      const now = q.shift(), add = MAP[now].filter(p => !seen.includes(p)); out.push(now); seen.push(...add); q.push(...add);
      f.push({ now, out: [...out], wait: [...q], text: `맨 앞의 ${now}에 들릅니다. ` + (add.length ? `새로 발견한 ${add.join(', ')}이(가) 줄의 맨 뒤에 섭니다.` : '새로 발견한 곳이 없습니다.') });
    }
    return f;
  }
  function dfsFrames(s) {
    const f = [], out = [], path = [];
    f.push({ now: null, out: [], wait: [], text: `${s}에서 한 갈래를 골라 끝까지 가 봅니다.` });
    const go = p => {
      out.push(p); path.push(p); f.push({ now: p, out: [...out], wait: [...path], text: `${p}에 들릅니다.` });
      for (const x of MAP[p]) if (!out.includes(x)) { go(x); if (out.length < Object.keys(MAP).length) f.push({ now: p, out: [...out], wait: [...path], back: true, text: `${x} 쪽은 더 갈 곳이 없어 ${p} 쪽으로 되돌아옵니다.` }); }
      path.pop();
    };
    go(s); return f;
  }
  function graphwalk(el) {
    const P = { 교문: [85, 150], 운동장: [240, 60], 본관: [240, 240], 체육관: [440, 60], 급식실: [440, 170], 도서관: [440, 285] };
    const names = Object.keys(MAP);
    const $ = box(el, '학교 탐험', '이어진 길을 따라 모든 곳을 한 번씩 들릅니다. 이웃은 아래 코드에 적힌 순서대로 봅니다. 다음 장면을 누르기 전에 어디로 갈지 맞혀 보세요.',
      `<div class="row"><button class="btn small" data-algo="bfs">너비 우선 탐색</button><button class="btn small" data-algo="dfs">깊이 우선 탐색</button><label>출발 <select data-s>${names.map(n => `<option>${n}</option>`).join('')}</select></label></div><div class="cat-wrap"><svg class="s-map" viewBox="20 10 500 320" role="img" aria-label="교문, 운동장, 본관, 체육관, 급식실, 도서관을 잇는 길 그림"></svg></div>${BAR}<div class="out" data-o aria-live="polite"></div>`);
    let algo = 'bfs';
    const load = player(el, f => {
      $('svg').innerHTML = names.flatMap(a => MAP[a].filter(b => a < b).map(b => `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="#94a3b8" stroke-width="6"/>`)).join('') +
        names.map(n => { const [x, y] = P[n], k = f.out.indexOf(n), now = f.now === n, wait = algo === 'bfs' && f.wait.includes(n); return `<rect x="${x - 48}" y="${y - 24}" width="96" height="48" rx="12" fill="${now ? '#2563eb' : k >= 0 ? '#dcfce7' : wait ? '#fef9c3' : '#fff'}" stroke="${k >= 0 ? '#16a34a' : wait ? '#ca8a04' : '#64748b'}" stroke-width="3"/><text x="${x}" y="${y + 5}" style="fill:${now ? '#fff' : '#0f172a'}">${k >= 0 ? k + 1 + '. ' : ''}${n}</text>`; }).join('');
      const end = f.out.length === names.length;
      say($('[data-o]'), `${f.text}\n들른 순서: ${f.out.join(' → ') || '아직 없음'}\n${algo === 'bfs' ? '기다리는 줄(대기열): ' : '지금 걸어온 길: '}${f.wait.join(algo === 'bfs' ? ', ' : ' → ') || '없음'}` + (end ? '\n모든 곳에 들렀습니다.' : ''), end ? 'good' : '');
    }, 1500);
    const run = () => { press(el, 'algo', algo); load((algo === 'bfs' ? bfsFrames : dfsFrames)($('[data-s]').value)); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-algo]'); if (b) { algo = b.dataset.algo; run(); } });
    $('[data-s]').addEventListener('change', run);
    run();
  }

  Object.assign(window.INFO_LABS, { solvable, bridge, hanoi, growth, sortview, quickview, sortrace, searchgame, searchrace, graphwalk, testPy3: { bubbleFrames, insertFrames, quickFrames, COUNT, binarySteps, hanoiMoves, bfsFrames, dfsFrames, degrees, shuffle } });
})();
