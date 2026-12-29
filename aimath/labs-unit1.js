// 인공지능 수학 Ⅰ단원 실험실 — ../info/labs.js 다음에 불러온다.
(() => {
  const { box, say, classify } = window.INFO_LABS.helpers;
  const num = (v, d = 2) => String(+v.toFixed(d));
  const table = (head, rows) => `<div class="table-wrap"><table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const PAIRS = [[0, 0], [0, 1], [1, 0], [1, 1]];
  const mark = ok => ok ? '<span class="s-ok">맞음</span>' : '<span class="s-no">틀림</span>';
  const par = v => v < 0 ? `(${num(v)})` : num(v);
  const val = i => i.value.trim() === '' || !isFinite(i.value) ? 0 : +i.value;

  // ---------- 규칙 찾기 ----------
  function rulefind(el) {
    const DATA = [[1, 1], [2, 5], [4, 13]];
    const $ = box(el, '규칙 찾기', '출력 = w × 입력 + b 꼴의 규칙을 찾습니다. 오차의 합이 0이 되도록 w와 b를 직접 고치거나, 기계가 한 걸음씩 고치게 해 보세요.',
      `<div class="row"><label>w <input type="number" step="1" min="-20" max="20" value="0" data-w></label><label>b <input type="number" step="1" min="-20" max="20" value="0" data-b></label><button class="btn primary small" data-step>한 걸음 학습</button><button class="btn small" data-zero>처음부터</button></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let steps = 0;
    const err = (w, b) => DATA.reduce((s, [x, y]) => s + (w * x + b - y) ** 2, 0);
    const draw = note => {
      const w = val($('[data-w]')), b = val($('[data-b]')), e = err(w, b);
      $('[data-t]').innerHTML = table(['입력', '정답', '내 규칙의 출력', '오차의 제곱'], DATA.map(([x, y]) => [x, y, `${par(w)} × ${x} + ${par(b)} = <b>${num(w * x + b)}</b>`, num((w * x + b - y) ** 2)]));
      say($('[data-o]'), `오차의 제곱을 모두 더한 값: ${num(e)}${note ? '\n' + note : ''}${e === 0 ? `\n훈련 데이터를 모두 맞혔습니다. 이제 처음 보는 10을 넣으면 ${num(w * 10 + b)}입니다.` : ''}`, e === 0 ? 'good' : '');
    };
    el.addEventListener('input', () => { steps = 0; draw(); });
    el.addEventListener('click', e => {
      const t = e.target;
      if ('zero' in t.dataset) { steps = 0; $('[data-w]').value = $('[data-b]').value = 0; return draw(); }
      if (!('step' in t.dataset)) return;
      const w = val($('[data-w]')), b = val($('[data-b]')); let best = [w, b, err(w, b)];
      for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) { const v = err(w + i, b + j); if (v < best[2]) best = [w + i, b + j, v]; }
      if (best[0] === w && best[1] === b) return draw(err(w, b) ? '1씩 바꾸어서는 오차가 더 줄지 않습니다. 값을 직접 고쳐 보세요.' : '더 고칠 것이 없습니다.');
      steps++; $('[data-w]').value = best[0]; $('[data-b]').value = best[1];
      draw(`${steps}걸음: w와 b를 1씩 바꾸어 본 여덟 가지 가운데 오차가 가장 작은 쪽으로 옮겼습니다.`);
    });
    draw();
  }

  const learnkind = el => classify(el, '어떤 학습이 알맞을까', '무엇이 주어졌는지를 보고 고르세요.', [
    ['집의 넓이와 실제로 팔린 가격으로 새 집의 가격 예측하기', 's'], ['정답 없이 뉴스 기사를 비슷한 주제끼리 묶기', 'u'], ['넘어지면 감점, 나아가면 가점을 주며 로봇을 걷게 하기', 'r'],
    ['의사가 병의 유무를 적어 둔 사진으로 새 사진 판단하기', 's'], ['카드 사용 기록에서 평소와 다른 묶음 찾기(정답 표시 없음)', 'u'], ['이기면 보상을 받으며 수없이 게임을 되풀이하기', 'r']
  ], { s: '지도학습', u: '비지도학습', r: '강화 학습' }, '모두 맞혔습니다. 정답이 있으면 지도, 없으면 비지도, 보상으로 배우면 강화 학습입니다.', '정답이 주어졌는지, 보상을 받는지 다시 읽어 보세요.');

  // ---------- 퍼셉트론 ----------
  function neuron(el) {
    const NAME = ['비 예보가 있다', '하늘이 흐리다', '짐이 많다'];
    const F = { step: '계단함수', relu: '렐루 함수', sig: '시그모이드 함수' };
    const $ = box(el, '우산을 가져갈까', '세 가지 까닭을 저울질하는 퍼셉트론입니다. 출력이 1이면 우산을 가져갑니다. 가중치와 임곗값을 바꾸어 나만의 기준을 만들어 보세요.',
      `<div class="row">${NAME.map((n, i) => `<label><input type="checkbox" data-x="${i}"${i ? '' : ' checked'}> ${n}</label>`).join('')}</div>
       <div class="row">${[3, 2, -2].map((v, i) => `<label>w${'₁₂₃'[i]} <input type="number" step="1" min="-9" max="9" value="${v}" data-w="${i}"></label>`).join('')}<label>임곗값 c <input type="number" step="1" min="-20" max="20" value="3" data-c></label><label>활성화함수 <select data-f>${Object.entries(F).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label></div>
       <div class="cat-wrap"><svg viewBox="0 0 640 230" class="s-map" role="img" aria-label="세 입력이 가중치를 거쳐 하나로 모이고 출력되는 그림"><g data-g></g></svg></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const x = [0, 1, 2].map(i => +$(`[data-x="${i}"]`).checked), w = [0, 1, 2].map(i => val($(`[data-w="${i}"]`))), c = val($('[data-c]')), f = $('[data-f]').value;
      const s = x.reduce((a, v, i) => a + v * w[i], 0), y = f === 'step' ? +(s >= c) : f === 'relu' ? Math.max(0, s) : 1 / (1 + Math.exp(-s));
      $('[data-c]').disabled = f !== 'step';
      $('[data-g]').innerHTML = x.map((v, i) => { const Y = 40 + i * 75; return `<line x1="80" y1="${Y}" x2="300" y2="115" class="${v ? 'hot' : 'cold'}"/><circle cx="60" cy="${Y}" r="24" fill="${v ? '#dbeafe' : '#fff'}" stroke="#1d4ed8" stroke-width="2"/><text x="60" y="${Y + 5}">${v}</text><rect x="140" y="${Y + (115 - Y) * .36 - 14}" width="70" height="26" rx="6" fill="#fff" stroke="#cbd5e1"/><text x="175" y="${Y + (115 - Y) * .36 + 4}">× ${num(w[i])}</text>`; }).join('') +
        `<line x1="350" y1="115" x2="560" y2="115" class="${y > 0 ? 'hot' : 'cold'}"/><circle cx="330" cy="115" r="38" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/><text x="330" y="110">합</text><text x="330" y="131">${num(s)}</text><rect x="405" y="92" width="110" height="46" rx="8" fill="#fff" stroke="#64748b" stroke-width="2"/><text x="460" y="120">${f === 'step' ? `≥ ${num(c)} ?` : F[f].split(' ')[0]}</text><circle cx="585" cy="115" r="30" fill="${y > 0 ? '#dcfce7' : '#fee2e2'}" stroke="#334155" stroke-width="2"/><text x="585" y="121">${num(y)}</text>`;
      const line = `x = ${x.map((v, i) => `${v} × ${par(w[i])}`).join(' + ')} = ${num(s)}`;
      say($('[data-o]'), f === 'step' ? `${line}\n${num(s)} ${s >= c ? '≥' : '<'} ${num(c)}이므로 출력은 ${y}: 우산을 ${y ? '가져갑니다' : '두고 갑니다'}.` : f === 'relu' ? `${line}\n렐루 함수: ${s < 0 ? '음수이므로 0' : '0 이상이므로 그대로 ' + num(y)}. 출력이 1보다 커질 수도 있습니다.` : `${line}\n시그모이드 함수: 약 ${num(y, 3)}. 0과 1 사이의 값이라 "우산을 가져갈 정도"로 읽을 수 있습니다.`, f === 'step' && y ? 'good' : '');
    };
    el.addEventListener('input', draw); draw();
  }

  // ---------- 논리 카드 ----------
  const OPS = { '∨': (a, b) => a | b, '∧': (a, b) => a & b, '⊕': (a, b) => a ^ b, '⊽': (a, b) => 15 & ~(a | b), '⊼': (a, b) => 15 & ~(a & b) };
  // 네 경우(00, 01, 10, 11)의 진릿값을 4비트 수 하나로 다룬다. A = 0011, B = 0101
  const ATOM = { A: 3, B: 5 };
  // 카드 배열을 계산한다. 종류가 다른 연산을 괄호 없이 이으면 순서를 정할 수 없으므로 알려 준다.
  function readCards(cards) {
    let i = 0;
    const unit = () => {
      const t = cards[i++];
      if (t in ATOM) return ATOM[t];
      if (t === '~') return 15 & ~unit();
      if (t === '(') { const v = expr(); if (cards[i++] !== ')') throw '괄호를 닫아 주세요.'; return v; }
      throw t ? `"${t}" 앞에 A, B 또는 괄호가 필요합니다.` : '식이 아직 끝나지 않았습니다.';
    };
    const expr = () => {
      let v = unit(), op = null;
      while (cards[i] in OPS) {
        const t = cards[i++];
        if (op && (op !== t || t === '⊽' || t === '⊼')) throw '어느 연산을 먼저 할지 괄호로 나타내 주세요.';
        op = t; v = OPS[t](v, unit());
      }
      return v;
    };
    const v = expr();
    if (i < cards.length) throw cards[i] === ')' ? '여는 괄호가 없습니다.' : `"${cards[i]}" 앞에 연산 카드가 필요합니다.`;
    return v;
  }
  // 출력마다 가장 적은 카드 수를 구한다. 상태는 (진릿값, A와 B를 썼는지)이다.
  const FEWEST = (() => {
    const U = {}, E = {}, put = (T, k, c) => c < (T[k] ?? 99) && (T[k] = c, true);
    const key = (v, m) => v * 4 + m;
    put(U, key(3, 1), 1); put(U, key(5, 2), 1);
    for (let go = true; go;) {
      go = false;
      for (const k in U) { const v = k >> 2, m = k & 3; go = put(U, key(15 & ~v, m), U[k] + 1) || go; go = put(E, k, U[k]) || go; }
      // 같은 연산을 이어 쓴 식은 앞부분을 다시 식으로 볼 수 있다.
      for (const [t, f] of Object.entries(OPS)) {
        const C = {};
        for (const a in U) for (const b in U) put(C, key(f(a >> 2, b >> 2), (a & 3) | (b & 3)), U[a] + U[b] + 1);
        if ('∨∧⊕'.includes(t)) for (let more = true; more;) { more = false; for (const a in C) for (const b in U) more = put(C, key(f(a >> 2, b >> 2), (a & 3) | (b & 3)), C[a] + U[b] + 1) || more; }
        for (const k in C) go = put(E, k, C[k]) || go;
      }
      for (const k in E) go = put(U, k, E[k] + 2) || go;
    }
    return v => E[key(v, 3)];
  })();
  function logiccard(el) {
    const GOALS = [[1, 0, 0, 0], [0, 1, 1, 0], [1, 1, 0, 1], [0, 0, 1, 0], [1, 0, 0, 1], [1, 1, 1, 1], [0, 0, 0, 0]];
    const LIMIT = { '~': 2, '∨': 2, '∧': 2, '⊕': 2, '⊽': 2, '⊼': 2, '(': 2, ')': 2, A: 4, B: 4 };
    const NAME = { '~': 'NOT', '∨': 'OR', '∧': 'AND', '⊕': 'XOR', '⊽': 'NOR', '⊼': 'NAND', '(': '여는 괄호', ')': '닫는 괄호' };
    const $ = box(el, '논리 카드 게임', '카드를 눌러 목표 출력이 나오는 식을 만듭니다. A와 B를 한 번 이상 써야 합니다. 맞힌 뒤에는 카드를 더 줄여 보세요.',
      `<div class="row"><label>목표 출력 (00, 01, 10, 11) <select data-g>${GOALS.map((g, i) => `<option value="${i}">${g.join(', ')}</option>`).join('')}</select></label></div><div class="n-expr" data-e aria-live="polite"></div>
       <div class="row">${Object.keys(LIMIT).map(c => `<button class="btn" data-c="${c}">${c}${NAME[c] && !'()'.includes(c) ? `&nbsp;<small>${NAME[c]}</small>` : ''}</button>`).join('')}</div><div class="row"><button class="btn small" data-del>한 장 빼기</button><button class="btn small" data-clear>모두 빼기</button></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let cards = [], found = {};
    const draw = () => {
      const g = GOALS[$('[data-g]').value], goal = g.reduce((a, b) => a * 2 + b, 0), few = FEWEST(goal);
      $('[data-e]').textContent = cards.join(' ') || '카드를 골라 주세요';
      el.querySelectorAll('[data-c]').forEach(b => { b.disabled = cards.filter(c => c === b.dataset.c).length >= LIMIT[b.dataset.c]; });
      let v = null, why = '';
      if (cards.length) try { v = readCards(cards); } catch (e) { if (typeof e !== 'string') throw e; why = e; }
      const bit = i => v >> (3 - i) & 1;
      $('[data-t]').innerHTML = table(['A', 'B', '내 식의 출력', '목표', '판정'], PAIRS.map(([a, b], i) => [a, b, v === null ? '' : `<b>${bit(i)}</b>`, g[i], v === null ? '' : mark(bit(i) === g[i])]));
      if (v === null) return say($('[data-o]'), cards.length ? `카드 ${cards.length}장\n${why}` : '짝과 함께 어떤 연산에서 시작할지 이야기해 보세요.');
      if (v !== goal) return say($('[data-o]'), `카드 ${cards.length}장. 아직 목표와 다릅니다. 틀린 줄에서 어느 부분이 문제인지 찾아보세요.`);
      if (!cards.includes('A') || !cards.includes('B')) return say($('[data-o]'), '출력은 맞지만 A와 B를 모두 써야 합니다.');
      const set = found[goal] = found[goal] || new Set(); set.add(cards.join(''));
      say($('[data-o]'), `맞았습니다. 카드 ${cards.length}장, 이 목표로 찾은 식 ${set.size}개 (${set.size * 100}점)\n${cards.length > few ? '더 적은 카드로도 만들 수 있습니다.' : '이보다 적은 카드로는 만들 수 없습니다.'}`, 'good');
    };
    el.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.c) cards.push(t.dataset.c); else if ('del' in t.dataset) cards.pop(); else if ('clear' in t.dataset) cards = [];
      draw();
    });
    $('[data-g]').addEventListener('change', () => { cards = []; draw(); });
    draw();
  }

  // ---------- 임곗값과 직선 ----------
  const GOAL = { OR: [0, 1, 1, 1], AND: [0, 0, 0, 1], XOR: [0, 1, 1, 0] };
  function gate(el) {
    const X = v => 60 + (v + .5) * 100, Y = v => 230 - (v + .5) * 100;
    const $ = box(el, '임곗값으로 연산 바꾸기', '가중치를 정하면 네 경우의 합이 수직선에 찍힙니다. 임곗값 c를 움직여 정답이 1인 점만 c의 오른쪽(같은 자리 포함)에 오게 하세요.',
      `<div class="row"><label>만들 연산 <select data-m><option>OR</option><option>AND</option><option>XOR</option></select></label>${[['w', 'w₁', 1], ['v', 'w₂', 1]].map(([k, n, s]) => `<label>${n} <input type="number" min="-9" max="9" step="1" value="${s}" data-${k}></label>`).join('')}<label>임곗값 c <input type="range" min="-10" max="20" step="0.5" value="2.5" data-c> <b data-cv></b></label></div>
       <div class="cat-wrap"><svg viewBox="0 0 640 260" class="s-map" role="img" aria-label="왼쪽은 네 점과 직선, 오른쪽은 네 경우의 합을 나타낸 수직선"><g data-g></g></svg></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const m = $('[data-m]').value, goal = GOAL[m], w = val($('[data-w]')), v = val($('[data-v]')), c = +$('[data-c]').value;
      $('[data-cv]').textContent = num(c);
      const s = PAIRS.map(([a, b]) => a * w + b * v), out = s.map(t => +(t >= c)), ok = out.filter((o, i) => o === goal[i]).length;
      let g = '';
      for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) if ((-.5 + (i + .5) / 20) * w + (-.5 + (j + .5) / 20) * v >= c) g += `<rect x="${60 + i * 5}" y="${225 - j * 5}" width="5.3" height="5.3" fill="#bfdbfe"/>`;
      g += '<rect x="60" y="30" width="200" height="200" fill="none" stroke="#94a3b8"/>' + [0, 1].map(n => `<text x="${X(n)}" y="250">${n}</text><text x="44" y="${Y(n) + 5}">${n}</text>`).join('') + '<text x="280" y="250">x₁</text><text x="44" y="22">x₂</text>';
      g += PAIRS.map(([a, b], i) => `<circle cx="${X(a)}" cy="${Y(b)}" r="10" fill="${goal[i] ? '#1d4ed8' : '#fff'}" stroke="#1d4ed8" stroke-width="3"/>`).join('');
      // 수직선: 네 합과 c가 모두 들어오도록 눈금의 범위를 맞춘다.
      const lo = Math.min(...s, c) - 1, hi = Math.max(...s, c) + 1, N = t => 340 + (t - lo) / (hi - lo) * 270, seen = {};
      g += `<rect x="${N(c)}" y="60" width="${610 - N(c)}" height="110" fill="#dbeafe"/><line x1="340" x2="610" y1="170" y2="170" stroke="#334155" stroke-width="2"/><line x1="${N(c)}" x2="${N(c)}" y1="50" y2="178" stroke="#c2410c" stroke-width="3"/><text x="${N(c)}" y="42" fill="#c2410c">c = ${num(c)}</text>`;
      g += s.map((t, i) => { const k = seen[t] = (seen[t] || 0) + 1; return `<circle cx="${N(t)}" cy="${170 - k * 24}" r="9" fill="${goal[i] ? '#1d4ed8' : '#fff'}" stroke="#1d4ed8" stroke-width="3"/>${k === 1 ? `<text x="${N(t)}" y="194">${num(t)}</text>` : ''}`; }).join('') + '<circle cx="360" cy="228" r="8" fill="#1d4ed8"/><text x="376" y="233" style="text-anchor:start">정답 1</text><circle cx="460" cy="228" r="8" fill="#fff" stroke="#1d4ed8" stroke-width="3"/><text x="476" y="233" style="text-anchor:start">정답 0</text>';
      $('[data-g]').innerHTML = g;
      $('[data-t]').innerHTML = table(['x₁', 'x₂', '합', '출력', '정답', '판정'], PAIRS.map(([a, b], i) => [a, b, `${a} × ${par(w)} + ${b} × ${par(v)} = ${num(s[i])}`, `<b>${out[i]}</b>`, goal[i], mark(out[i] === goal[i])]));
      const top0 = Math.max(...s.filter((_, i) => !goal[i])), low1 = Math.min(...s.filter((_, i) => goal[i]));
      say($('[data-o]'), ok === 4 ? `${m}가 되었습니다. c를 어디까지 움직여도 될까요? 범위를 부등식으로 쓰고 양 끝 값도 넣어 보세요.` : m === 'XOR' ? `${ok}개 맞음. 정답 1인 점과 0인 점을 c 하나로 가를 수 있는 가중치가 있을까요? 아래 부등식 활동에서 따져 보세요.` : top0 < low1 ? `${ok}개 맞음. 정답 0인 합 가운데 가장 큰 것은 ${num(top0)}, 정답 1인 합 가운데 가장 작은 것은 ${num(low1)}입니다. c는 그 사이 어디에 있어야 할까요?` : `${ok}개 맞음. 이 가중치로는 c를 어디에 두어도 ${m}가 되지 않습니다. 가중치를 바꾸어 보세요.`, ok === 4 ? 'good' : '');
    };
    el.addEventListener('input', draw); draw();
  }

  // ---------- 두 층 퍼셉트론 ----------
  function xornet(el) {
    const KEYS = [['w₁₁', 'x₁ → z₁'], ['w₁₂', 'x₂ → z₁'], ['w₂₁', 'x₁ → z₂'], ['w₂₂', 'x₂ → z₂'], ['w₃₁', 'z₁ → y'], ['w₃₂', 'z₂ → y']];
    const $ = box(el, '두 층으로 XOR 만들기', '임곗값은 모든 퍼셉트론이 같이 씁니다. y의 출력이 0, 1, 1, 0이 되도록 가중치를 정해 보세요. (x₁, x₂)를 고르면 그 경우의 계산을 그림으로 보여 줍니다.',
      `<div class="row">${KEYS.map(([k, d], i) => `<label title="${d}">${k} <input type="number" min="-9" max="9" step="1" value="1" data-w="${i}" aria-label="${k}, ${d}"></label>`).join('')}<label>임곗값 c <input type="number" min="-9" max="9" step="1" value="2" data-c></label></div><div class="row"><button class="btn small" data-hint>힌트</button><button class="btn small" data-show>되는 예 보기</button></div>
       <div class="row">${PAIRS.map(([a, b], i) => `<button class="btn small" data-i="${i}">${a}, ${b}</button>`).join('')}</div><div class="cat-wrap"><svg viewBox="0 0 640 240" class="s-map" role="img" aria-label="입력층, 은닉층, 출력층을 이은 그림"><g data-g></g></svg></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let at = 3, hint = false;
    const draw = () => {
      const w = KEYS.map((_, i) => val($(`[data-w="${i}"]`))), c = val($('[data-c]')), f = s => +(s >= c);
      const run = PAIRS.map(([a, b]) => { const s = a * w[0] + b * w[1], t = a * w[2] + b * w[3], z = [f(s), f(t)], u = z[0] * w[4] + z[1] * w[5]; return { a, b, s, t, z, u, y: f(u) }; });
      const r = run[at], P = { x1: [70, 60], x2: [70, 180], z1: [320, 60], z2: [320, 180], y: [560, 120] };
      const line = (p, q, on, i, k) => { const [a, b] = P[p], [d, e] = P[q], x = a + (d - a) * k, y = b + (e - b) * k; return [`<line x1="${a}" y1="${b}" x2="${d}" y2="${e}" class="${on ? 'hot' : 'cold'}"/>`, `<rect x="${x - 21}" y="${y - 14}" width="42" height="26" rx="6" fill="#fff" stroke="#cbd5e1"/><text x="${x}" y="${y + 5}">${num(w[i])}</text>`]; };
      const L = [line('x1', 'z1', r.a, 0, .5), line('x2', 'z1', r.b, 1, .7), line('x1', 'z2', r.a, 2, .7), line('x2', 'z2', r.b, 3, .5), line('z1', 'y', r.z[0], 4, .5), line('z2', 'y', r.z[1], 5, .5)];
      const node = (p, v, n) => { const [x, y] = P[p]; return `<circle cx="${x}" cy="${y}" r="27" fill="${v ? '#dbeafe' : '#fff'}" stroke="#1d4ed8" stroke-width="2"/><text x="${x}" y="${y + 6}">${v}</text><text x="${x}" y="${y + (y > 120 ? 46 : -35)}">${n}</text>`; };
      $('[data-g]').innerHTML = L.map(x => x[0]).join('') + L.map(x => x[1]).join('') + node('x1', r.a, 'x₁') + node('x2', r.b, 'x₂') + node('z1', r.z[0], `z₁ (합 ${num(r.s)})`) + node('z2', r.z[1], `z₂ (합 ${num(r.t)})`) + node('y', r.y, `y (합 ${num(r.u)})`);
      el.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === at));
      $('[data-t]').innerHTML = table(['x₁', 'x₂', 'z₁', 'z₂', 'y', 'XOR', '판정'], run.map((q, i) => [q.a, q.b, q.z[0], q.z[1], `<b>${q.y}</b>`, GOAL.XOR[i], mark(q.y === GOAL.XOR[i])]));
      const ok = run.filter((q, i) => q.y === GOAL.XOR[i]).length;
      say($('[data-o]'), ok === 4 ? 'XOR를 만들었습니다. z₁과 z₂가 각각 어떤 연산을 맡았는지 표에서 읽어 말해 보세요.' : `${ok}개 맞음.${hint ? ' 힌트: z₁은 OR, z₂는 AND를 맡게 하고, y에서는 z₂의 가중치를 음수로 두어 보세요.' : ' z₁과 z₂에 서로 다른 일을 맡겨 보세요.'}`, ok === 4 ? 'good' : '');
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => {
      const t = e.target;
      if (t.dataset.i) at = +t.dataset.i; else if ('hint' in t.dataset) hint = true;
      else if ('show' in t.dataset) { [2, 2, 1, 1, 2, -2].forEach((v, i) => { $(`[data-w="${i}"]`).value = v; }); $('[data-c]').value = 2; } else return;
      draw();
    });
    draw();
  }

  // ---------- 전문가 시스템 ----------
  function expert(el) {
    const FACTS = ['잎이 노랗다', '잎이 축 처졌다', '흙이 젖어 있다', '흙이 말라 있다', '흙에서 냄새가 난다', '화분이 어두운 곳에 있다'];
    const RULES = [[['잎이 노랗다', '흙이 젖어 있다'], '물을 너무 자주 주었다'], [['잎이 축 처졌다', '흙이 말라 있다'], '물이 모자라다'], [['물을 너무 자주 주었다', '흙에서 냄새가 난다'], '뿌리가 상했을 수 있다'], [['뿌리가 상했을 수 있다'], '새 흙으로 옮겨 심기를 권한다'], [['물이 모자라다'], '물을 듬뿍 주기를 권한다'], [['잎이 노랗다', '화분이 어두운 곳에 있다'], '햇빛이 모자라다']];
    const $ = box(el, '화분을 돌보는 전문가 시스템', '관찰한 사실을 고르고 추론을 시작하세요. 조건이 모두 참인 규칙만 쓰입니다. 규칙은 수업용으로 간단히 만든 것입니다.',
      `<div class="row">${FACTS.map((f, i) => `<label><input type="checkbox" data-f="${i}"${[0, 2, 4].includes(i) ? ' checked' : ''}> ${f}</label>`).join('')}</div><h4>지식 베이스</h4><ol class="n-steps">${RULES.map(([a, b], i) => `<li data-r="${i}">규칙 ${i + 1}. <b>${a.join('</b> 그리고 <b>')}</b> → ${b}</li>`).join('')}</ol><div class="row"><button class="btn primary small" data-go>한 단계 추론</button><button class="btn small" data-re>처음부터</button></div><div class="out" data-o aria-live="polite"></div>`);
    let known, used;
    const facts = () => FACTS.filter((_, i) => $(`[data-f="${i}"]`).checked);
    const show = text => { el.querySelectorAll('[data-r]').forEach((li, i) => li.classList.toggle('on', used.includes(i))); say($('[data-o]'), `아는 사실: ${known.join(', ') || '없음'}\n${text}`); };
    const reset = () => { known = facts(); used = []; show('조건이 모두 참인 규칙을 먼저 찾아 손으로 짚어 보고, 단추를 눌러 확인하세요.'); };
    el.addEventListener('change', reset);
    el.addEventListener('click', e => {
      if ('re' in e.target.dataset) return reset();
      if (!('go' in e.target.dataset)) return;
      const i = RULES.findIndex(([a, b], k) => !used.includes(k) && !known.includes(b) && a.every(f => known.includes(f)));
      if (i < 0) return show(used.length ? '더 쓸 수 있는 규칙이 없습니다. 추론을 마칩니다.' : '맞는 규칙이 하나도 없어 답할 수 없습니다. 규칙에 없는 상황에는 답하지 못하는 것이 전문가 시스템의 한계입니다.');
      used.push(i); known = [...known, RULES[i][1]]; show(`쓰인 규칙: ${i + 1}번. 새로 알게 된 사실: ${RULES[i][1]}\n이 사실로 쓸 수 있는 규칙이 또 있을까요?`);
    });
    reset();
  }

  // ---------- 순서도 ----------
  function flow(el) {
    const $ = box(el, '순서도 따라가기', '← 는 오른쪽 값을 왼쪽 변수에 넣는다는 뜻입니다. 다음에 어느 칸으로 갈지 먼저 말하고 단추를 누르세요.',
      `<div class="row"><label>처음 a의 값 <input type="number" min="0" max="9" step="1" value="1" data-s></label><label>기준 a &gt; <input type="number" min="1" max="200" step="1" value="20" data-m></label><button class="btn primary small" data-go>다음 칸</button><button class="btn small" data-re>처음부터</button></div>
       <div class="cat-wrap"><svg viewBox="0 0 640 520" class="s-map" role="img" aria-label="a와 n의 값을 바꾸며 되풀이하는 순서도"><defs><marker id="flow-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 10 5 0 10z" fill="#334155"/></marker></defs><g data-g></g></svg></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let a, n, at, log;
    const lim = v => Math.min(200, Math.max(1, Math.round(val($('[data-m]')))));
    const wire = (d, t) => `<path d="${d}" fill="none" stroke="#334155" stroke-width="2" marker-end="url(#flow-tip)"/>${t || ''}`;
    const shape = (k, x, y, t) => { const on = at === k, st = `fill="${on ? '#fde68a' : '#fff'}" stroke="${on ? '#b45309' : '#475569'}" stroke-width="${on ? 4 : 2}"`; const s = k === 'start' || k === 'end' ? `<rect x="${x - 50}" y="${y - 18}" width="100" height="36" rx="18" ${st}/>` : k === 'odd' || k === 'big' ? `<path d="M${x} ${y - 30} ${x + 90} ${y} ${x} ${y + 30} ${x - 90} ${y}z" ${st}/>` : k === 'print' ? `<path d="M${x - 65} ${y - 22}h130v40q-32 -14 -65 0t-65 0z" ${st}/>` : `<rect x="${x - 80}" y="${y - 20}" width="160" height="40" ${st}/>`; return s + `<text x="${x}" y="${y + 5}">${t}</text>`; };
    const draw = text => {
      $('[data-g]').innerHTML = wire('M320 46V66') + wire('M320 108V140') + wire('M320 202V232', '<text x="342" y="222">예</text>') + wire('M230 172H120V232', '<text x="180" y="162">아니요</text>') + wire('M320 274V320') + wire('M120 274V297H318') + wire('M320 382V412', '<text x="342" y="402">예</text>') + wire('M410 352H540V274', '<text x="460" y="342">아니요</text>') + wire('M540 232V124H322') + wire('M320 450V480') +
        shape('start', 320, 28, '시작') + shape('set', 320, 88, 'a ← 처음 값, n ← 1') + shape('odd', 320, 172, 'n은 홀수?') + shape('dbl', 320, 254, 'a ← 2a') + shape('add', 120, 254, 'a ← a + 3') + shape('big', 320, 352, `a > ${lim()} ?`) + shape('next', 540, 254, 'n ← n + 1') + shape('print', 320, 432, 'a를 인쇄') + shape('end', 320, 498, '끝');
      $('[data-t]').innerHTML = log.length ? table(['n', 'a'], log.map(r => [r[0], `<b>${r[1]}</b>`])) : '';
      say($('[data-o]'), text, at === 'print' || at === 'end' ? 'good' : '');
    };
    const reset = () => { a = n = null; at = 'start'; log = []; draw('시작 칸에 있습니다.'); };
    const next = () => {
      if (at === 'start') { at = 'set'; a = Math.min(9, Math.max(0, Math.round(val($('[data-s]'))))); n = 1; log.push(['처음', a]); return draw(`a = ${a}, n = 1`); }
      if (at === 'set' || at === 'next') { at = 'odd'; return draw(`n = ${n}입니다. 홀수일까요?`); }
      if (at === 'odd') { const odd = n % 2; at = odd ? 'dbl' : 'add'; const old = a; a = odd ? 2 * a : a + 3; log.push([n, a]); return draw(odd ? `n이 홀수이므로 a는 2 × ${old} = ${a}` : `n이 짝수이므로 a는 ${old} + 3 = ${a}`); }
      if (at === 'dbl' || at === 'add') { at = 'big'; return draw(`a = ${a}입니다. ${lim()}보다 클까요?`); }
      if (at === 'big') { if (a > lim()) { at = 'print'; return draw(`인쇄되는 값: ${a}`); } at = 'next'; n++; return draw(`아직 ${lim()}보다 크지 않습니다. n = ${n}`); }
      if (at === 'print') { at = 'end'; return draw(`끝났습니다. 인쇄된 값은 ${a}입니다. 처음 값이나 기준을 바꾸면 몇 번 되풀이할까요?`); }
    };
    el.addEventListener('click', e => { if ('go' in e.target.dataset) next(); else if ('re' in e.target.dataset) reset(); });
    el.addEventListener('input', reset); reset();
  }

  const datakind = el => classify(el, '데이터 나누기', '표의 한 칸에 정해진 형식으로 적을 수 있는지 먼저 보고, 그다음 평균을 내는 것이 뜻이 있는지 생각하세요.', [
    ['하루 동안 걸은 거리(km)', 'c'], ['가장 좋아하는 과목', 'k'], ['친구에게 보낸 음성 메시지', 'u'], ['교실의 온도(℃)', 'c'], ['영화를 보고 쓴 감상문', 'u'], ['버스 노선 번호', 'k']
  ], { c: '정형 · 연속형', k: '정형 · 범주형', u: '비정형' }, '모두 맞혔습니다. 버스 번호는 숫자로 적지만 평균을 내도 뜻이 없으므로 범주형입니다.', '숫자로 적혀 있어도 평균에 뜻이 없으면 범주형입니다.');

  // ---------- 편향 ----------
  function bias(el) {
    // [붉은 정도, 크기] — 수업용으로 지어낸 자료. 가장 가까운 세 과일의 이름 가운데 많은 쪽으로 판단한다.
    const RED = [[9, 5], [8, 6], [9, 6], [8, 5], [7, 5], [9, 7]], GREEN = [[2, 4], [1, 5], [3, 5], [2, 6], [1, 6], [3, 6]], PEAR = [[1, 8], [2, 9], [3, 8], [2, 8], [1, 9], [3, 9]];
    const TEST = [['빨간 사과', '사과', [[8.5, 5.5], [7.5, 5.5], [9.5, 6], [8, 7], [7, 6], [9, 4.5], [8.5, 6.5], [7.5, 4.5], [9.5, 5], [8, 5.5]]], ['초록 사과', '사과', [[1.5, 4.5], [3.2, 6.8]]], ['배', '배', [[1.5, 8.5], [2.5, 8.5], [2, 7.6], [3, 8.6], [1, 8.4], [2.5, 9.4], [1.6, 9.2], [3.4, 8.2]]]];
    const $ = box(el, '사과와 배를 구별하는 인공지능', '빨간 사과 6개와 배 6개로 학습했습니다. 학습 데이터에 넣을 초록 사과의 수를 바꾸며 전체 정확도와 종류별 정확도를 견주어 보세요. 수업용으로 지어낸 자료입니다.',
      `<div class="row"><label>학습에 넣을 초록 사과 <input type="range" min="0" max="6" step="1" value="0" data-n> <b data-nv></b></label></div><div class="cat-wrap"><svg viewBox="0 0 640 300" class="s-map" role="img" aria-label="붉은 정도와 크기로 나타낸 학습 데이터와 시험 데이터"><g data-g></g></svg></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const X = v => 60 + v * 36, Y = v => 250 - (v - 3) * 32;
    const draw = () => {
      const n = +$('[data-n]').value, train = [...RED.map(p => [p, '사과', 'r']), ...GREEN.slice(0, n).map(p => [p, '사과', 'g']), ...PEAR.map(p => [p, '배', 'p'])];
      $('[data-nv]').textContent = n + '개';
      const judge = ([x, y]) => { const near = train.map(([p, k]) => [(p[0] - x) ** 2 + (p[1] - y) ** 2, k]).sort((a, b) => a[0] - b[0]).slice(0, 3); return near.filter(t => t[1] === '사과').length > 1 ? '사과' : '배'; };
      const res = TEST.map(([name, truth, pts]) => ({ name, all: pts.length, ok: pts.filter(p => judge(p) === truth).length, pts: pts.map(p => [p, judge(p) === truth]) }));
      const COLOR = { r: '#dc2626', g: '#65a30d', p: '#ca8a04' };
      $('[data-g]').innerHTML = '<path d="M60 20V250H430" fill="none" stroke="#475569" stroke-width="2"/><text x="245" y="282">붉은 정도 →</text><text x="60" y="14">크기 ↑</text>' +
        train.map(([p, , k]) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="8" fill="${COLOR[k]}"/>`).join('') +
        res.flatMap(r => r.pts).map(([p, ok]) => { const x = X(p[0]), y = Y(p[1]); return ok ? `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="#fff" stroke="#334155" stroke-width="2"/>` : `<path d="M${x - 7} ${y - 7}l14 14m0-14l-14 14" stroke="#b91c1c" stroke-width="4"/>`; }).join('') +
        [['r', '학습: 빨간 사과'], ['g', '학습: 초록 사과'], ['p', '학습: 배']].map(([k, t], i) => `<circle cx="460" cy="${50 + i * 32}" r="8" fill="${COLOR[k]}"/><text x="478" y="${55 + i * 32}" style="text-anchor:start">${t}</text>`).join('') + '<rect x="455" y="141" width="10" height="10" fill="#fff" stroke="#334155" stroke-width="2"/><text x="478" y="151" style="text-anchor:start">시험: 맞힘</text><path d="M453 171l14 14m0-14l-14 14" stroke="#b91c1c" stroke-width="4"/><text x="478" y="183" style="text-anchor:start">시험: 틀림</text>';
      const all = res.reduce((s, r) => s + r.all, 0), ok = res.reduce((s, r) => s + r.ok, 0), pct = (a, b) => `${a}/${b} = <b>${num(a / b * 100, 1)}%</b>`;
      $('[data-t]').innerHTML = table(['시험한 과일', '맞힌 비율'], [['<b>전체</b>', pct(ok, all)], ...res.map(r => [r.name, pct(r.ok, r.all)])]);
      const g = res[1];
      say($('[data-o]'), g.ok === 0 ? `전체로는 ${num(ok / all * 100, 1)}%를 맞혔지만 초록 사과는 하나도 맞히지 못했습니다.\n시험한 20개 가운데 초록 사과가 2개뿐이라 전체 정확도만 보면 문제가 드러나지 않습니다.` : g.ok < g.all ? '초록 사과를 일부 맞히기 시작했습니다. 초록 사과를 더 넣으면 어떻게 될까요?' : ok === all ? '모든 종류를 맞혔습니다. 데이터를 무작정 늘린 것이 아니라 빠져 있던 종류를 채웠습니다.' : '초록 사과는 모두 맞혔습니다. 다른 종류의 정확도가 떨어지지 않았는지도 살펴보세요.', ok === all ? 'good' : '');
    };
    el.addEventListener('input', draw); draw();
  }

  // ---------- 연습 문제 ----------
  // makers의 함수는 부를 때마다 숫자가 다른 문제 { kind, q, ask: [[이름, 답], …], why }를 만든다. 답은 문자열로 견준다.
  function drill(el, title, desc, makers) {
    const $ = box(el, title, desc, '<div data-q></div><div class="row"><button class="btn primary small" data-go>확인하기</button><button class="btn small" data-new>다음 문제</button><button class="btn small" data-why>풀이 보기</button></div><div class="out" data-o aria-live="polite"></div>');
    let at = 0, right = 0, solved, p;
    const clean = s => { const t = String(s).replace(/\s/g, ''); return /^-?\d+(\.\d+)?$/.test(t) && !/^0\d/.test(t) ? String(+t) : t; };
    const next = () => {
      p = makers[at++ % makers.length](); solved = false;
      $('[data-q]').innerHTML = `<p><b>${p.kind}</b></p><p style="white-space:pre-line">${p.q}</p><div class="row">${p.ask.map(([n], i) => `<label>${n} <input type="text" size="7" autocomplete="off" data-a="${i}"></label>`).join('')}</div>`;
      say($('[data-o]'), `맞힌 문제 ${right}개. 종이에 풀고 답을 넣으세요.`);
    };
    const check = () => {
      const ok = p.ask.map(([, a], i) => clean($(`[data-a="${i}"]`).value) === clean(a)), n = ok.filter(Boolean).length;
      if (n < ok.length) return say($('[data-o]'), `${ok.length}칸 가운데 ${n}칸이 맞았습니다. ${p.ask.filter((_, i) => !ok[i]).map(a => a[0]).join(', ')}을(를) 다시 확인하세요.`);
      if (!solved) { solved = true; right++; }
      say($('[data-o]'), `맞았습니다. 맞힌 문제 ${right}개\n${p.why}`, 'good');
    };
    el.addEventListener('click', e => { const d = e.target.dataset; if ('go' in d) check(); else if ('new' in d) next(); else if ('why' in d) { solved = true; say($('[data-o]'), p.why); } });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) check(); });
    next();
  }
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[rnd(0, a.length - 1)];
  const DRILL1 = {
    neuron: () => {
      const x = [rnd(1, 3), rnd(0, 3), rnd(-2, 2)], w = [rnd(1, 4), rnd(-3, 3), rnd(-3, 3)], s = x.reduce((a, v, i) => a + v * w[i], 0), c = s + rnd(-1, 1);
      return { kind: '퍼셉트론의 계산', q: `입력값이 ${x.join(', ')}이고 가중치가 차례로 ${w.join(', ')}입니다. 임곗값이 ${c}일 때, 곱해 더한 값과 출력을 구하세요.`, ask: [['곱해 더한 값', s], ['출력', +(s >= c)]], why: `${x.map((v, i) => `${par(v)} × ${par(w[i])}`).join(' + ')} = ${s}. ${s} ${s >= c ? '≥' : '<'} ${c}이므로 출력은 ${+(s >= c)}` };
    },
    range: () => {
      const w = rnd(1, 9), v = rnd(1, 9), and = pick([0, 1]), lo = and ? Math.max(w, v) : 0, hi = and ? w + v : Math.min(w, v);
      return { kind: '임곗값의 범위', q: `가중치가 ${w}, ${v}인 퍼셉트론이 논리${and ? '곱(AND)' : '합(OR)'}이 되는 임곗값 c의 범위를 "□ < c ≤ △" 꼴로 구하세요.`, ask: [['□', lo], ['△', hi]], why: `네 경우의 합은 0, ${v}, ${w}, ${w + v}입니다. 출력이 0이어야 하는 가장 큰 합 ${lo}보다 크고, 1이어야 하는 가장 작은 합 ${hi}보다 크지 않아야 합니다.` };
    },
    truth: () => {
      const F = [['~p ∧ q', (p, q) => !p && q], ['p ∨ ~q', (p, q) => p || !q], ['~(p ∨ q)', (p, q) => !(p || q)], ['~(p ∧ q)', (p, q) => !(p && q)], ['~p ⊕ q', (p, q) => !p !== !!q], ['(p ∨ q) ∧ ~p', (p, q) => (p || q) && !p], ['p ⊕ (p ∧ q)', (p, q) => !!p !== !!(p && q)]], [n, f] = pick(F), a = PAIRS.map(([p, q]) => +!!f(p, q));
      return { kind: '진리표', q: `(p, q)가 (0, 0), (0, 1), (1, 0), (1, 1)일 때 ${n}의 진릿값을 차례로 이어 쓰세요. 예: 0110`, ask: [['진릿값 네 개', a.join('')]], why: `차례로 ${a.join(', ')}입니다. 괄호 안과 ~를 먼저 계산합니다.` };
    },
    group: () => {
      const a = rnd(16, 19) * 4, b = rnd(1, 9), n = a + b;
      return { kind: '집단별 정확도', q: `인공지능이 A집단 80명 가운데 ${a}명, B집단 20명 가운데 ${b}명을 맞혔습니다. 전체 정확도와 B집단의 정확도는 각각 몇 %일까요? 수만 쓰세요.`, ask: [['전체', n], ['B집단', b * 5]], why: `전체는 (${a} + ${b}) ÷ 100 = ${n}%, B집단은 ${b} ÷ 20 = ${b * 5}%입니다. 전체만 보면 B집단의 결과가 가려집니다.` };
    }
  };
  const drill1 = el => drill(el, 'Ⅰ단원 연습 문제', '누를 때마다 숫자가 바뀌는 문제가 나옵니다. 퍼셉트론, 임곗값, 진리표, 정확도의 차례로 돌아갑니다.', Object.values(DRILL1));

  Object.assign(window.INFO_LABS.helpers, { num, table, val, drill, rnd, pick, DRILL1 });
  Object.assign(window.INFO_LABS, { drill1, rulefind, learnkind, neuron, logiccard, gate, xornet, expert, flow, datakind, bias });
  window.INFO_LABS.helpers.logic = { readCards, FEWEST };
})();
