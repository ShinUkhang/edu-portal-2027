// 인공지능 심화 실험실 — labs.js 다음에 불러온다. 2026년 활동지와 계산 시트를 화면으로 옮겼다.
(() => {
  const { box, say, classify } = window.INFO_LABS.helpers;
  const all = (el, s) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = (v, d = 2) => String(+v.toFixed(d));
  const table = (head, rows) => `<div class="table-wrap"><table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const PAIRS = [[0, 0], [0, 1], [1, 0], [1, 1]];
  const GOAL = { AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], NAND: [1, 1, 1, 0], XOR: [0, 1, 1, 0] };

  // ---------- 퍼셉트론 ----------
  function percep(el) {
    const X = v => 60 + (v + 0.5) * 120, Y = v => 270 - (v + 0.5) * 120;
    const $ = box(el, '퍼셉트론으로 나누기', '파란 칸은 1, 흰 칸은 0을 내보내는 곳입니다. 가중치와 편향을 움직여 채운 점(정답 1)만 파란 칸에 들어가게 하세요. XOR도 해 보세요.',
      `<div class="row"><label>만들 연산 <select data-m><option>AND</option><option>OR</option><option>XOR</option></select></label></div>
       <div class="cat-wrap"><svg viewBox="0 0 520 300" class="s-map u-plot" style="cursor:default" role="img" aria-label="두 입력을 축으로 한 평면과 네 점"><g data-g></g></svg></div>
       <div class="row">${[['w', '가중치 w1', 1], ['v', '가중치 w2', 1], ['b', '편향 b', 0.5]].map(([k, n, s]) => `<label>${n} <input type="range" min="-4" max="4" step="0.5" value="${s}" data-${k}> <b data-${k}v></b></label>`).join('')}</div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const [w, v, b] = ['w', 'v', 'b'].map(k => +$(`[data-${k}]`).value), goal = GOAL[$('[data-m]').value], f = (x, y) => w * x + v * y + b;
      ['w', 'v', 'b'].forEach(k => { $(`[data-${k}v]`).textContent = $(`[data-${k}]`).value; });
      let g = '';
      for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) { const x = -0.5 + (i + 0.5) / 20, y = -0.5 + (j + 0.5) / 20; if (f(x, y) > 0) g += `<rect x="${60 + i * 6}" y="${264 - j * 6}" width="6.3" height="6.3" fill="#bfdbfe"/>`; }
      g += `<rect x="60" y="30" width="240" height="240" fill="none" stroke="#94a3b8"/><line x1="${X(0)}" x2="${X(0)}" y1="30" y2="270" stroke="#94a3b8" stroke-dasharray="4 4"/><line x1="60" x2="300" y1="${Y(0)}" y2="${Y(0)}" stroke="#94a3b8" stroke-dasharray="4 4"/>`;
      g += [0, 1].map(n => `<text x="${X(n)}" y="290">${n}</text><text x="44" y="${Y(n) + 5}">${n}</text>`).join('') + '<text x="315" y="290" style="text-anchor:start">x1</text><text x="44" y="22">x2</text>';
      g += PAIRS.map(([x, y], i) => `<circle cx="${X(x)}" cy="${Y(y)}" r="11" fill="${goal[i] ? '#1d4ed8' : '#fff'}" stroke="#1d4ed8" stroke-width="3"/>`).join('');
      g += '<circle cx="345" cy="90" r="9" fill="#1d4ed8"/><text x="365" y="95" style="text-anchor:start">정답이 1인 점</text><circle cx="345" cy="125" r="9" fill="#fff" stroke="#1d4ed8" stroke-width="3"/><text x="365" y="130" style="text-anchor:start">정답이 0인 점</text><rect x="335" y="150" width="20" height="20" fill="#bfdbfe"/><text x="365" y="166" style="text-anchor:start">1을 내보내는 곳</text>';
      $('[data-g]').innerHTML = g;
      const out = PAIRS.map(([x, y]) => +(f(x, y) > 0)), ok = out.filter((o, i) => o === goal[i]).length;
      $('[data-t]').innerHTML = table(['x1', 'x2', 'w1·x1 + w2·x2 + b', '내보낸 값', '정답', '판정'], PAIRS.map(([x, y], i) => [x, y, num(f(x, y), 1), `<b>${out[i]}</b>`, goal[i], out[i] === goal[i] ? '<span class="s-ok">맞음</span>' : '<span class="s-no">틀림</span>']));
      const xor = $('[data-m]').value === 'XOR';
      say($('[data-o]'), ok === 4 ? '네 경우를 모두 맞혔습니다. 다른 값으로도 될까요? 편향을 어디까지 바꾸어도 되는지 찾아보세요.' : `${ok}개 맞음. ${xor ? 'XOR는 직선 하나로 3개까지만 맞힐 수 있습니다. 왜 그런지 점의 자리를 보고 말해 보세요.' : '틀린 점이 어느 쪽 칸으로 가야 하는지 보고 직선을 옮겨 보세요.'}`, ok === 4 ? 'good' : '');
    };
    el.addEventListener('input', draw); draw();
  }

  // ---------- 두 층 ----------
  function twolayer(el) {
    const W = { AND: [2, 2, -2.5], OR: [2, 2, -1], NAND: [-2, -2, 2.5] };
    const run = (k, a, b) => +(W[k][0] * a + W[k][1] * b + W[k][2] > 0);
    const sel = (k, n) => `<label>${n} <select data-${k}>${Object.keys(W).map(x => `<option>${x}</option>`).join('')}</select></label>`;
    const $ = box(el, '두 층으로 XOR 만들기', '퍼셉트론 세 개를 고릅니다. n1과 n2가 먼저 판단하고, 마지막 퍼셉트론은 n1과 n2만 봅니다. 결과가 0, 1, 1, 0이 되게 하세요.',
      `<div class="row">${sel('p', '은닉층 n1')}${sel('q', '은닉층 n2')}${sel('r', '출력층')}</div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const [p, q, r] = ['p', 'q', 'r'].map(k => $(`[data-${k}]`).value);
      const rows = PAIRS.map(([a, b], i) => { const n = run(p, a, b), m = run(q, a, b), y = run(r, n, m); return [a, b, n, m, `<b>${y}</b>`, GOAL.XOR[i], y === GOAL.XOR[i] ? '<span class="s-ok">맞음</span>' : '<span class="s-no">틀림</span>']; });
      $('[data-t]').innerHTML = table(['x1', 'x2', 'n1', 'n2', '결과', 'XOR 정답', '판정'], rows);
      const ok = rows.filter(x => x[6].includes('s-ok')).length;
      say($('[data-o]'), `가중치와 편향: ${[['n1', p], ['n2', q], ['출력', r]].map(([n, k]) => `${n} ${k}(${W[k].join(', ')})`).join(' / ')}\n${ok === 4 ? 'XOR를 만들었습니다. n1과 n2가 무엇을 하나씩 맡았는지 말로 설명해 보세요.' : `${ok}개 맞음. "하나라도 참"과 "둘 다 참은 아님"을 함께 만족해야 합니다.`}`, ok === 4 ? 'good' : '');
    };
    el.addEventListener('change', draw); draw();
  }

  // ---------- 문장 ----------
  const TEXTS = ['AI는 문제를 해결합니다', '데이터가 중요 자원입니다', 'AI는 데이터를 분석합니다', '문제를 해결하는 데이터가 중요'];
  const NEW = 'AI는 데이터가 중요 해결하는 자원입니다';
  // 띄어쓰기로 나누고 문장 부호와 한 글자 낱말은 뺀다.
  const tokens = s => s.replace(/[.,!?"'“”]/g, ' ').split(/\s+/).filter(w => w.length > 1);
  const count = (a, w) => a.filter(x => x === w).length;
  const compare = (a, b) => {
    const words = [...new Set([...a, ...b])], A = words.map(w => count(a, w)), B = words.map(w => count(b, w));
    const size = v => Math.sqrt(v.reduce((s, x) => s + x * x, 0)), dot = A.reduce((s, x, i) => s + x * B[i], 0);
    return { dist: size(A.map((x, i) => x - B[i])), cos: size(A) && size(B) ? dot / size(A) / size(B) : 0 };
  };
  const field = (v, n) => `<label style="display:flex;gap:8px;align-items:center;margin:6px 0"><b style="min-width:72px">${n}</b><input type="text" maxlength="60" value="${esc(v)}" style="flex:1;min-width:0;border:1px solid #94a3b8;border-radius:8px;padding:8px 10px"></label>`;

  function textvec(el) {
    const $ = box(el, '문장 비교하기', '문장을 단어로 나누어 개수를 셉니다. 비교 문장과 가장 비슷한 문장을 먼저 예측하고, 문장을 바꾸어 보세요. 한 글자 낱말과 문장 부호는 뺍니다.',
      `${TEXTS.map((t, i) => field(t, `문장 ${i + 1}`)).join('')}${field(NEW, '비교 문장')}<div data-t></div><div data-r></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const list = all(el, 'input').map(i => tokens(i.value)), words = [...new Set(list.flat())].sort((a, b) => a.localeCompare(b, 'ko'));
      $('[data-t]').innerHTML = table(['', ...words.map(esc)], list.map((l, i) => [`<b>${i < 4 ? `문장 ${i + 1}` : '비교 문장'}</b>`, ...words.map(w => { const n = count(l, w); return n ? `<b>${n}</b>` : 0; })]));
      const res = list.slice(0, 4).map(l => compare(l, list[4]));
      $('[data-r]').innerHTML = table(['', '유클리드 거리 (작을수록 비슷)', '코사인 유사도 (1에 가까울수록 비슷)'], res.map((r, i) => [`<b>문장 ${i + 1}</b>`, r.dist.toFixed(2), r.cos.toFixed(2)]));
      const near = Math.min(...res.map(r => r.dist)), like = Math.max(...res.map(r => r.cos));
      const pick = (k, v) => res.map((r, i) => Math.abs(r[k] - v) < 1e-9 ? i + 1 : 0).filter(Boolean).join(', ');
      say($('[data-o]'), !list[4].length ? '비교 문장을 써 주세요.' : like === 0 ? '비교 문장과 겹치는 단어가 하나도 없습니다. 뜻이 비슷해도 글자가 다르면 0입니다.' : `거리로 고른 문장: ${pick('dist', near)}번 / 코사인으로 고른 문장: ${pick('cos', like)}번\n두 방법의 답이 서로 다르게 나오도록 문장을 바꿀 수 있을까요? 길이가 아주 다른 문장을 넣어 보세요.`);
    };
    el.addEventListener('input', draw); draw();
  }

  function tfidf(el) {
    const L = TEXTS.map(tokens), words = [...new Set(L.flat())].sort((a, b) => a.localeCompare(b, 'ko'));
    const $ = box(el, '단어의 무게', '단어를 고르면 문장마다 TF, IDF, 둘을 곱한 값을 계산합니다. 여러 문장에 나오는 단어와 한 문장에만 나오는 단어를 견주어 보세요.',
      `<div class="row"><label>단어 <select data-w>${words.map(w => `<option${w === '문제를' ? ' selected' : ''}>${w}</option>`).join('')}</select></label></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const w = $('[data-w]').value, df = L.filter(l => l.includes(w)).length, idf = Math.log(L.length / (df + 1)) + 1;
      $('[data-t]').innerHTML = table(['문장', 'TF', 'IDF', 'TF-IDF'], L.map((l, i) => { const n = count(l, w); return [TEXTS[i], `${n}/${l.length}`, idf.toFixed(2), `<b>${(n / l.length * idf).toFixed(2)}</b>`]; }));
      say($('[data-o]'), `"${w}" 단어가 든 문장: 4개 가운데 ${df}개\nIDF = ln(4 ÷ ${df + 1}) + 1 = ${idf.toFixed(2)}\n${df > 1 ? '여러 문장에 나와서 무게가 가볍습니다.' : '한 문장에만 나와서 무게가 무겁습니다.'}`);
    };
    el.addEventListener('change', draw); draw();
  }

  // ---------- 스팸 확률 ----------
  const MAIL = [['비밀번호 확인을 위한 2차 인증입니다.', 0], ['간편 가입 암 보험', 1], ['비밀번호가 초기화되었으니 확인해 주세요.', 0], ['문의하신 견적서가 나왔습니다.', 0], ['당신의 비밀번호는?', 1], ['로그인되었습니다.', 1], ['당신의 비밀번호를 확인해 주세요.', 1], ['접속 정보를 확인해 주세요.', 0], ['비밀번호 찾기 결과 확인', 1], ['비밀번호가 해킹되었습니다', 1]];
  function spamprob(el) {
    const $ = box(el, '스팸 확률 구하기', '단어를 쓰면 그 단어가 든 메시지에 색이 칠해집니다. 두 확률의 나누는 수가 어떻게 다른지 보세요. 스팸 문장을 지어 더할 수도 있습니다.',
      `<div class="row"><label>단어 <input type="text" maxlength="12" value="비밀번호" data-w></label><button class="btn small" data-set="비밀번호">비밀번호</button><button class="btn small" data-set="확인">확인</button><button class="btn small" data-set="당신">당신</button></div>
       <div class="row"><input type="text" maxlength="40" placeholder="내가 지은 스팸 문장" aria-label="내가 지은 스팸 문장" data-n style="flex:1;min-width:180px"><button class="btn small" data-add>스팸으로 더하기</button><button class="btn small" data-back>처음 데이터로</button></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let list = [...MAIL];
    const draw = () => {
      const w = $('[data-w]').value.trim(), has = m => w && m[0].includes(w);
      $('[data-t]').innerHTML = table(['번호', '메시지', '구분', '단어'], list.map((m, i) => [i + 1, esc(m[0]), m[1] ? '<span class="s-no">스팸</span>' : '<span class="s-ok">정상</span>', has(m) ? '<span class="s-maybe">있음</span>' : '']));
      const s = list.filter(m => m[1]).length, h = list.filter(has).length, both = list.filter(m => m[1] && has(m)).length;
      say($('[data-o]'), !w ? '단어를 써 주세요.' : `스팸 ${s}개, "${w}" 단어가 든 메시지 ${h}개, 둘 다인 메시지 ${both}개\nP(단어|스팸) = ${both}/${s} = ${(both / s).toFixed(2)}\nP(스팸|단어) = ${h ? `${both}/${h} = ${(both / h).toFixed(2)}` : '단어가 든 메시지가 없어 구할 수 없음'}${h && h === s ? '\n나누는 두 수가 우연히 같아서 확률도 같습니다. 다른 단어로 바꾸어 보세요.' : ''}`);
    };
    el.addEventListener('click', e => {
      const t = e.target;
      if (t.dataset.set) $('[data-w]').value = t.dataset.set;
      else if ('add' in t.dataset) { const v = $('[data-n]').value.trim(); if (v && list.length < 20) { list.push([v, 1]); $('[data-n]').value = ''; } }
      else if ('back' in t.dataset) list = [...MAIL]; else return;
      draw();
    });
    $('[data-w]').addEventListener('input', draw); draw();
  }

  // ---------- 이미지 행렬 ----------
  const paint = (m, color) => `<div class="a-img" style="--w:${m[0].length}">${m.flat().map(v => { const c = color(v); return `<span style="background:rgb(${c.join()});color:${c[0] * .299 + c[1] * .587 + c[2] * .114 > 130 ? '#0f172a' : '#fff'}">${Array.isArray(v) ? '' : num(v, 0)}</span>`; }).join('')}</div>`;
  function pixelmat(el) {
    const Z = [0, 0, 0, 0, 0], R = [Z, [0, 60, 150, 240, 0], [0, 60, 150, 240, 0], [0, 60, 150, 240, 0], Z], G = [Z, [0, 40, 40, 40, 0], [0, 120, 120, 120, 0], [0, 220, 220, 220, 0], Z], B = [Z, [0, 240, 130, 20, 0], [0, 240, 130, 20, 0], [0, 240, 130, 20, 0], Z];
    const HOW = { w: ['가중치', (r, g, b) => .299 * r + .587 * g + .114 * b], a: ['평균', (r, g, b) => (r + g + b) / 3], x: ['최댓값', Math.max], n: ['최솟값', Math.min] };
    const $ = box(el, '이미지 행렬 바꾸기', '위의 세 표를 겹치면 컬러 그림이 됩니다. 흑백으로 바꾼 표에 연산을 하기 전에 숫자를 예측하세요.',
      `<div class="a-row"><figure>${paint(R, v => [v, 0, 0])}<figcaption>R (빨강)</figcaption></figure><figure>${paint(G, v => [0, v, 0])}<figcaption>G (초록)</figcaption></figure><figure>${paint(B, v => [0, 0, v])}<figcaption>B (파랑)</figcaption></figure><figure>${paint(R.map((r, i) => r.map((v, j) => [v, G[i][j], B[i][j]])), v => v)}<figcaption>겹친 컬러</figcaption></figure></div>
       <div class="row"><label>흑백으로 바꾸는 법 <select data-h>${Object.entries(HOW).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label></div><div class="a-row"><figure data-b></figure><figure data-a></figure></div>
       <div class="row"><button class="btn small" data-k="0.5">0.5배</button><button class="btn small" data-k="2">2배</button><button class="btn small" data-tr>전치</button><button class="btn small" data-inv>255에서 빼기</button><button class="btn small" data-back>처음으로</button></div><div class="out" data-o aria-live="polite"></div>`);
    let base, now, cut;
    const start = () => { const f = HOW[$('[data-h]').value][1]; base = R.map((r, i) => r.map((v, j) => Math.round(f(v, G[i][j], B[i][j])))); now = base; cut = 0; };
    const draw = text => {
      const gray = v => [v, v, v];
      $('[data-b]').innerHTML = paint(base, gray) + '<figcaption>흑백으로 바꾼 표</figcaption>'; $('[data-a]').innerHTML = paint(now, gray) + '<figcaption>연산한 결과</figcaption>'; say($('[data-o]'), text);
    };
    const first = () => { start(); draw('연산을 눌러 보세요. 같은 연산을 여러 번 이어서 할 수도 있습니다.'); };
    $('[data-h]').addEventListener('change', first);
    el.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if ('back' in t.dataset) return first();
      if (t.dataset.k) { const k = +t.dataset.k; const over = now.flat().filter(v => v * k > 255).length; cut += over; now = now.map(r => r.map(v => Math.min(255, Math.round(v * k)))); return draw(over ? `${over}칸이 255를 넘어 255로 잘렸습니다. 이제 0.5배를 해도 원래 숫자로 돌아가지 않습니다.` : k < 1 ? '모든 칸이 어두워졌습니다.' : '모든 칸이 밝아졌습니다.'); }
      if ('tr' in t.dataset) { now = now[0].map((_, j) => now.map(r => r[j])); return draw('행과 열을 바꾸었습니다. 한 번 더 누르면 어떻게 될까요?'); }
      if ('inv' in t.dataset) { now = now.map(r => r.map(v => 255 - v)); draw('밝은 곳과 어두운 곳이 서로 바뀌었습니다. 사진 필름과 같은 모습입니다.'); }
    });
    first();
  }

  // ---------- 합성곱 ----------
  const ONE = [[0, 0, 0, 3, 0, 0], [0, 0, 3, 3, 0, 0], [0, 0, 0, 3, 0, 0], [0, 0, 0, 3, 0, 0], [0, 0, 0, 3, 0, 0], [0, 0, 3, 3, 3, 0]];
  const TWO = [[0, 2, 3, 3, 1, 0], [2, 3, 3, 3, 3, 0], [0, 0, 1, 3, 2, 0], [0, 1, 3, 1, 0, 0], [1, 3, 2, 0, 0, 0], [3, 3, 3, 3, 3, 1]];
  const FILT = { v: ['세로', [[0, 1, 0], [0, 1, 0], [0, 1, 0]]], h: ['가로', [[0, 0, 0], [1, 1, 1], [0, 0, 0]]], d: ['대각선 ↙', [[0, 0, 1], [0, 1, 0], [1, 0, 0]]] };
  const conv = (m, f) => Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => f.reduce((s, row, i) => s + row.reduce((q, k, j) => q + k * m[r + i][c + j], 0), 0)));
  const pool = m => [0, 2].map(r => [0, 2].map(c => Math.max(m[r][c], m[r][c + 1], m[r + 1][c], m[r + 1][c + 1])));
  const total = m => m.flat().reduce((a, b) => a + b, 0);
  function judge(img) { const n = img.map(r => r.map(v => v / 3)), V = total(pool(conv(n, FILT.v[1]))), H = total(pool(conv(n, FILT.h[1]))); return { V, H, s: V - H - 1 }; }
  function convlab(el) {
    const $ = box(el, '필터로 숫자 읽기', '칸을 누르면 밝기가 0 → 1 → 2 → 3으로 바뀝니다. 필터를 고르고 결과 칸을 누르면 어떤 계산으로 나왔는지 보여 줍니다.',
      `<div class="row"><button class="btn small" data-p="1">숫자 1</button><button class="btn small" data-p="2">숫자 2</button><button class="btn small" data-p="0">모두 지우기</button><label>필터 <select data-f>${Object.entries(FILT).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label></div>
       <div class="a-row"><figure><div class="a-img big" style="--w:6" data-i></div><figcaption>① 그림 (6×6)</figcaption></figure><figure><div class="a-img" style="--w:3" data-k></div><figcaption>② 필터 (3×3)</figcaption></figure><figure><div class="a-img" style="--w:4" data-c></div><figcaption>③ 합성곱 (4×4)</figcaption></figure><figure><div class="a-img" style="--w:2" data-m></div><figcaption>④ 맥스풀링 (2×2)</figcaption></figure></div><div class="out" data-e aria-live="polite"></div><div class="out" data-o aria-live="polite"></div>`);
    let img, at = [0, 0];
    const shade = (v, max) => { const t = Math.min(1, v / max), c = [255, 247, 237].map((w, i) => Math.round(w + ([154, 52, 18][i] - w) * t)); return `background:rgb(${c.join()});color:${t > .5 ? '#fff' : '#0f172a'}`; };
    const draw = () => {
      const f = FILT[$('[data-f]').value][1], n = img.map(r => r.map(v => v / 3)), c = conv(n, f), p = pool(c), [r, q] = at;
      $('[data-i]').innerHTML = img.flat().map((v, i) => { const y = Math.floor(i / 6), x = i % 6, on = y >= r && y < r + 3 && x >= q && x < q + 3; return `<button data-x="${i}" class="${on ? 'on' : ''}" style="${shade(v, 3)}" aria-label="${y + 1}행 ${x + 1}열, 밝기 ${v}">${v}</button>`; }).join('');
      $('[data-k]').innerHTML = f.flat().map(v => `<span style="${shade(v, 1)}">${v}</span>`).join('');
      $('[data-c]').innerHTML = c.flat().map((v, i) => `<button data-y="${i}" class="${i === r * 4 + q ? 'on' : ''}" style="${shade(v, 3)}" aria-label="합성곱 ${Math.floor(i / 4) + 1}행 ${i % 4 + 1}열">${num(v)}</button>`).join('');
      $('[data-m]').innerHTML = p.flat().map(v => `<span style="${shade(v, 3)}">${num(v)}</span>`).join('');
      const terms = f.flatMap((row, i) => row.map((k, j) => k ? num(n[r + i][q + j]) : null)).filter(x => x !== null);
      say($('[data-e]'), `테두리를 친 칸: 밝기를 3으로 나눈 뒤 필터가 1인 자리만 더합니다. ${terms.join(' + ')} = ${num(c[r][q])}\n벡터로 펴기: (${p.flat().map(v => num(v)).join(', ')})`);
      const z = judge(img);
      say($('[data-o]'), total(img) === 0 ? '그림이 비어 있습니다. 숫자를 그려 보세요.' : `판단: 세로 필터의 합 ${num(z.V)} - 가로 필터의 합 ${num(z.H)} - 1 = ${num(z.s)}\n${z.s > 0 ? '0보다 크므로 "1"이라고 읽었습니다.' : '0 이하이므로 "2"라고 읽었습니다.'} 이 기준은 예시 두 장만 보고 사람이 정한 것입니다. 틀리게 읽는 그림을 찾아보세요.`);
    };
    const load = m => { img = m.map(r => [...r]); draw(); };
    $('[data-f]').addEventListener('change', draw);
    el.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.p) load({ 0: ONE.map(r => r.map(() => 0)), 1: ONE, 2: TWO }[t.dataset.p]);
      else if (t.dataset.x) { const i = +t.dataset.x, y = Math.floor(i / 6); img[y][i % 6] = (img[y][i % 6] + 1) % 4; draw(); $(`[data-x="${i}"]`).focus(); }
      else if (t.dataset.y) { at = [Math.floor(t.dataset.y / 4), t.dataset.y % 4]; draw(); $(`[data-y="${t.dataset.y}"]`).focus(); }
    });
    load(ONE);
  }

  // ---------- 경사하강법 ----------
  function descent(el) {
    // 활동지의 값: x = 2, y = 2, w = 2, b = 2. 이 길에서는 늘 b = w / 2 + 1이므로 손실은 ½(2.5w - 1)²이다.
    const x = 2, y = 2, X = w => 260 + (w - .4) * 110, Y = l => 250 - l * 11, loss = w => (2.5 * w - 1) ** 2 / 2;
    const curve = Array.from({ length: 81 }, (_, i) => { const w = -1.6 + i * .05; return `${X(w).toFixed(1)},${Y(loss(w)).toFixed(1)}`; }).join(' ');
    const $ = box(el, '골짜기로 내려가기', 'x = 2, y = 2인 데이터 하나를 배웁니다. w = 2, b = 2에서 시작합니다. 학습률을 정하고 [한 걸음]을 누르기 전에 점이 어디로 갈지 짚어 보세요.',
      `<div class="cat-wrap"><svg viewBox="0 0 520 290" class="s-map u-plot" style="cursor:default" role="img" aria-label="가중치에 따른 손실 곡선과 학습 과정"><clipPath id="a-des"><rect x="40" y="15" width="440" height="245"/></clipPath><rect x="40" y="15" width="440" height="235" fill="#f8fafc" stroke="#94a3b8"/><polyline points="${curve}" fill="none" stroke="#94a3b8" stroke-width="3" clip-path="url(#a-des)"/>${[-1, 0, 1, 2].map(v => `<text x="${X(v)}" y="268">${v}</text>`).join('')}${[0, 10, 20].map(v => `<text x="22" y="${Y(v) + 5}">${v}</text>`).join('')}<text x="260" y="286">가중치 w</text><text x="70" y="34">손실 L</text><g data-g clip-path="url(#a-des)"></g></svg></div>
       <div class="row"><label>학습률 <select data-r>${[.02, .05, .1, .2, .3, .4, .5].map(v => `<option${v === .1 ? ' selected' : ''}>${v}</option>`).join('')}</select></label><button class="btn primary small" data-step>한 걸음</button><button class="btn small" data-ten>10걸음</button><button class="btn small" data-new>처음부터</button></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let path;
    const last = () => path[path.length - 1];
    const step = () => { const p = last(), r = +$('[data-r]').value, e = p.w * x + p.b - y; if (path.length < 60 && Math.abs(e) < 1e4) path.push({ w: p.w - r * e * x, b: p.b - r * e }); };
    const L = p => (p.w * x + p.b - y) ** 2 / 2;
    const draw = () => {
      $('[data-g]').innerHTML = `<polyline points="${path.map(p => `${X(p.w)},${Y(L(p))}`).join(' ')}" fill="none" stroke="#c2410c" stroke-width="2" stroke-dasharray="5 4"/>` + path.map((p, i) => `<circle cx="${X(p.w)}" cy="${Y(L(p))}" r="${i === path.length - 1 ? 9 : 5}" fill="${i === path.length - 1 ? '#c2410c' : '#fdba74'}" stroke="#9a3412"/>`).join('');
      $('[data-t]').innerHTML = table(['걸음', 'w', 'b', '예측', '손실'], path.map((p, i) => [i, num(p.w, 3), num(p.b, 3), num(p.w * x + p.b, 3), num(L(p), 3)]).slice(-6));
      const p = last(), n = path.length - 1, e = p.w * x + p.b - y, was = n ? L(path[n - 1]) : 0;
      say($('[data-o]'), !n ? `지금 예측은 ${num(p.w * x + p.b)}, 정답은 2입니다. w의 기울기는 (${num(e)}) × 2 = ${num(e * 2)}이므로 w를 줄여야 합니다.` : L(p) < 1e-4 ? `${n}걸음 만에 골짜기에 닿았습니다. 예측은 ${num(p.w * x + p.b, 3)}입니다. 데이터가 하나뿐이라 손실이 0이 되는 (w, b)는 이 밖에도 많습니다.` : L(p) > was ? `손실 ${num(was)} → ${num(L(p))}: 커졌습니다. 걸음이 너무 커서 골짜기를 넘어 튀어 나갑니다.${Y(L(p)) < 15 ? ' 점이 그림 밖으로 나갔습니다.' : ''}` : `손실 ${num(was, 3)} → ${num(L(p), 3)}: 줄었습니다.${e * (path[n - 1].w * x + path[n - 1].b - y) < 0 ? ' 골짜기를 넘나들고 있습니다.' : ''}`, L(p) < 1e-4 ? 'good' : n && L(p) > was ? 'bad' : '');
    };
    const reset = () => { path = [{ w: 2, b: 2 }]; draw(); };
    $('[data-step]').addEventListener('click', () => { step(); draw(); });
    $('[data-ten]').addEventListener('click', () => { for (let i = 0; i < 10; i++) step(); draw(); });
    $('[data-new]').addEventListener('click', reset); $('[data-r]').addEventListener('change', reset); reset();
  }

  // ---------- 활성화 함수 ----------
  function activ(el) {
    const sig = v => 1 / (1 + Math.exp(-v));
    const F = { step: ['계단', v => +(v > 0), v => v === 0 ? NaN : 0], sig: ['시그모이드', sig, v => sig(v) * (1 - sig(v))], relu: ['렐루', v => Math.max(0, v), v => v === 0 ? NaN : +(v > 0)], soft: ['소프트플러스', v => Math.log(1 + Math.exp(v)), sig] };
    const X = v => 260 + v * 52, Y = v => 235 - v * 48, xs = Array.from({ length: 161 }, (_, i) => +(-4 + i * .05).toFixed(2));
    // 계단처럼 끊어지는 곳에서는 선을 나누어 그린다.
    const line = (f, color, dash) => { const parts = [[]]; xs.forEach((v, i) => { const y = f(v); if (Number.isNaN(y)) return parts.push([]); const p = parts[parts.length - 1]; if (p.length && Math.abs(y - f(xs[i - 1])) > .5) parts.push([]); parts[parts.length - 1].push(`${X(v)},${Y(y).toFixed(1)}`); }); return parts.map(p => `<polyline points="${p.join(' ')}" fill="none" stroke="${color}" stroke-width="4"${dash ? ' stroke-dasharray="7 5"' : ''}/>`).join(''); };
    const $ = box(el, '활성화 함수 그래프', '함수를 고르고 입력값을 움직여 보세요. 그래프를 먼저 활동지에 그린 뒤 확인하면 좋습니다.',
      `<div class="row">${Object.entries(F).map(([k, v]) => `<button class="btn small" data-f="${k}" aria-pressed="${k === 'step'}">${v[0]}</button>`).join('')}<label><input type="checkbox" data-d> 기울기도 보기</label></div>
       <div class="cat-wrap"><svg viewBox="0 0 520 280" class="s-map u-plot" style="cursor:default" role="img" aria-label="활성화 함수의 그래프"><line x1="40" x2="480" y1="${Y(0)}" y2="${Y(0)}" stroke="#64748b"/><line x1="${X(0)}" x2="${X(0)}" y1="20" y2="255" stroke="#64748b"/>${[-4, -2, 2, 4].map(v => `<text x="${X(v)}" y="256">${v}</text>`).join('')}${[1, 2, 3, 4].map(v => `<line x1="40" x2="480" y1="${Y(v)}" y2="${Y(v)}" stroke="#e2e8f0"/><text x="${X(0) - 14}" y="${Y(v) + 5}">${v}</text>`).join('')}<g data-g></g></svg></div>
       <div class="v-key"><span style="--c:#1d4ed8">━ 함수의 값</span><span style="--c:#c2410c" data-kd hidden>╌ 기울기</span></div>
       <div class="row"><label>입력 x <input type="range" min="-4" max="4" step="0.5" value="1" data-x> <b data-xv></b></label></div><div class="out" data-o aria-live="polite"></div>`);
    const NOTE = { step: '값은 0 또는 1뿐이고, 기울기는 0입니다(x = 0에서는 정할 수 없음).', sig: '값은 0과 1 사이에 있지만 0과 1에는 닿지 않습니다.', relu: '음수는 모두 0, 양수는 그대로 내보냅니다.', soft: '렐루를 부드럽게 한 모양입니다. 0보다 늘 큽니다.' };
    let k = 'step';
    const draw = () => {
      const x = +$('[data-x]').value, [n, f, d] = F[k], on = $('[data-d]').checked, s = d(x);
      all(el, '[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === k)); $('[data-kd]').hidden = !on; $('[data-xv]').textContent = x;
      $('[data-g]').innerHTML = line(f, '#1d4ed8') + (on ? line(d, '#c2410c', true) : '') + `<circle cx="${X(x)}" cy="${Y(f(x))}" r="8" fill="#1d4ed8" stroke="#fff" stroke-width="2"/>` + (on && !Number.isNaN(s) ? `<circle cx="${X(x)}" cy="${Y(s)}" r="7" fill="#c2410c" stroke="#fff" stroke-width="2"/>` : '');
      say($('[data-o]'), `${n}(${x}) = ${num(f(x), 3)}${on ? `, 기울기 ${Number.isNaN(s) ? '정할 수 없음' : num(s, 3)}` : ''}\n${NOTE[k]}`);
    };
    el.addEventListener('click', e => { if (e.target.dataset.f) { k = e.target.dataset.f; draw(); } });
    el.addEventListener('input', draw); draw();
  }

  // ---------- 이미지 분류의 층 ----------
  const layerkind = el => classify(el, '어느 층이 하는 일일까', '이미지를 두 종류로 나누는 모델입니다. 설명에 맞는 층을 고르세요.', [
    ['픽셀 값을 0과 1 사이로 맞춘다', 'n'], ['작은 창을 옮기며 무늬를 찾는다', 'c'], ['네 칸 가운데 가장 큰 값만 남긴다', 'p'], ['학습할 때 일부 값을 무작위로 꺼 과적합을 줄인다', 'd'], ['표를 한 줄로 길게 편다', 'f'], ['점수를 합이 1인 확률로 바꾼다', 's']
  ], { n: '정규화', c: '합성곱', p: '맥스풀링', d: '드롭아웃', f: '벡터화', s: '소프트맥스' }, '모두 맞혔습니다. 위에서 아래로 읽으면 사진이 지나가는 순서입니다.', '무엇을 넣어 무엇이 나오는지 생각해 보세요.');

  // ---------- 소프트맥스 ----------
  function softmax(el) {
    const $ = box(el, '점수를 확률로', '모델이 낸 두 점수를 움직여 보세요. 두 점수를 똑같이 1씩 올리면 확률이 어떻게 될지 먼저 예측하세요.',
      `<div class="row"><label>"1"의 점수 <input type="range" min="-3" max="5" step="0.1" value="0.5" data-a> <b data-av></b></label><label>"2"의 점수 <input type="range" min="-3" max="5" step="0.1" value="1.2" data-b> <b data-bv></b></label><button class="btn small" data-up>둘 다 1 올리기</button></div>
       <div class="s-race"><div><b>"1"일 확률</b><i><em data-p></em></i><span data-pv></span></div><div><b>"2"일 확률</b><i><em data-q></em></i><span data-qv></span></div></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const a = +$('[data-a]').value, b = +$('[data-b]').value, A = Math.exp(a), B = Math.exp(b), p = A / (A + B);
      $('[data-av]').textContent = a.toFixed(1); $('[data-bv]').textContent = b.toFixed(1);
      $('[data-p]').style.width = p * 100 + '%'; $('[data-q]').style.width = (1 - p) * 100 + '%';
      $('[data-pv]').textContent = (p * 100).toFixed(1) + '%'; $('[data-qv]').textContent = ((1 - p) * 100).toFixed(1) + '%';
      say($('[data-o]'), `e^${a.toFixed(1)} = ${A.toFixed(2)}, e^${b.toFixed(1)} = ${B.toFixed(2)}\n"2"일 확률 = ${B.toFixed(2)} ÷ (${A.toFixed(2)} + ${B.toFixed(2)}) = ${(1 - p).toFixed(2)}\n점수의 차이: ${(b - a).toFixed(1)}. 차이가 같으면 확률도 같습니다.`);
    };
    $('[data-up]').addEventListener('click', () => { const a = $('[data-a]'), b = $('[data-b]'); if (+a.value > 4 || +b.value > 4) return say($('[data-o]'), '점수가 끝에 닿았습니다. 두 점수를 먼저 낮추어 주세요.'); a.value = +a.value + 1; b.value = +b.value + 1; draw(); });
    el.addEventListener('input', draw); draw();
  }

  // ---------- 평가 지표 ----------
  function metrics(el) {
    const cellIn = (k, v, n) => `<label>${n}<br><input type="number" min="0" max="999" value="${v}" data-${k}></label>`;
    const $ = box(el, '평가 지표 계산하기', '활동지의 혼동행렬입니다. 0이 양성, 1이 음성입니다. 숫자를 바꾸고 다섯 지표를 손으로 구한 뒤 확인하세요.',
      `<div class="table-wrap"><table><tr><th></th><th>실제 0 (양성)</th><th>실제 1 (음성)</th></tr><tr><th>예측 0 (양성)</th><td>${cellIn('tp', 3, '바르게 찾음')}</td><td>${cellIn('fp', 2, '잘못 찾음')}</td></tr><tr><th>예측 1 (음성)</th><td>${cellIn('fn', 1, '놓침')}</td><td>${cellIn('tn', 4, '바르게 거름')}</td></tr></table></div>
       <div class="row"><button class="btn small" data-all>모두 양성이라고 하기</button><button class="btn small" data-back>처음 값으로</button></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const K = ['tp', 'fp', 'fn', 'tn'], set = v => K.forEach((k, i) => { $(`[data-${k}]`).value = v[i]; });
    const draw = () => {
      const [tp, fp, fn, tn] = K.map(k => Math.max(0, Math.floor(+$(`[data-${k}]`).value || 0))), frac = (a, b) => b ? [`${a}/${b}`, (a / b).toFixed(2)] : ['나눌 수 없음', '-'];
      const P = tp + fp ? tp / (tp + fp) : 0, R = tp + fn ? tp / (tp + fn) : 0;
      $('[data-t]').innerHTML = table(['지표', '뜻', '식', '값'], [['정확도', '전체 가운데 맞힌 비율', ...frac(tp + tn, tp + fp + fn + tn)], ['정밀도', '양성이라고 한 것 가운데 진짜', ...frac(tp, tp + fp)], ['재현율', '진짜 양성 가운데 찾은 것', ...frac(tp, tp + fn)], ['특이도', '진짜 음성 가운데 거른 것', ...frac(tn, tn + fp)], ['F1 점수', '정밀도와 재현율의 조화평균', '2PR ÷ (P + R)', P + R ? (2 * P * R / (P + R)).toFixed(2) : '-']]);
      say($('[data-o]'), tp + fn && R === 1 && tn === 0 && fp ? '모두 양성이라고 하면 재현율은 1이지만 특이도는 0입니다. 재현율 하나만 보면 속기 쉽습니다.' : '놓치면 위험한 문제에서는 재현율을, 잘못 찾으면 곤란한 문제에서는 정밀도를 먼저 봅니다.');
    };
    $('[data-all]').addEventListener('click', () => { const v = K.map(k => +$(`[data-${k}]`).value || 0); set([v[0] + v[2], v[1] + v[3], 0, 0]); draw(); });
    $('[data-back]').addEventListener('click', () => { set([3, 2, 1, 4]); draw(); });
    el.addEventListener('input', draw); draw();
  }

  Object.assign(window.INFO_LABS, { percep, twolayer, textvec, tfidf, spamprob, pixelmat, convlab, descent, activ, layerkind, softmax, metrics, testAi: { tokens, compare, conv, pool, judge, ONE, TWO, TEXTS, NEW } });
})();
