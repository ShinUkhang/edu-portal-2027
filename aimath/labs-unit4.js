// 인공지능 수학 Ⅳ단원 실험실 — labs-unit1.js 다음에 불러온다. 자료의 수는 모두 수업용으로 만들었다.
(() => {
  const { box, say, num, table, val, drill, rnd, pick } = window.INFO_LABS.helpers;
  const sum = a => a.reduce((x, y) => x + y, 0), par = v => v < 0 ? `(${num(v, 4)})` : num(v, 4);
  const press = (el, sel, on) => el.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', on(b)));
  const side = (...a) => `<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin:12px 0">${a.map(h => `<div style="flex:1 1 300px;min-width:0;max-width:520px">${h}</div>`).join('')}</div>`;
  // 받침이 있으면 앞의 조사, 없으면 뒤의 조사를 붙인다.
  const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? a : b);
  const mul = (a, x = 'x') => a === 0 ? '0' : a === 1 ? x : num(a) + x;
  const BLUE = '#1d4ed8', RED = '#b91c1c', GREEN = '#15803d', INK = '#0f172a';

  // ---------- 좌표평면 ----------
  // r = [x0, x1, y0, y1], 눈금은 sx, sy마다. P.X, P.Y로 자리를 구하고 P.svg(그림, 설명)으로 완성한다.
  let uid = 0;
  const plane = ([x0, x1, y0, y1], sx, sy, xl, yl) => {
    const W = 496, H = 360, l = 54, r = 468, t = 30, b = 314, id = 'u4c' + ++uid;
    const X = v => l + (v - x0) / (x1 - x0) * (r - l), Y = v => b - (v - y0) / (y1 - y0) * (b - t);
    const tick = (a, z, s) => { const o = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= z + 1e-9; v += s) o.push(+v.toFixed(6)); return o; };
    const grid = tick(x0, x1, sx).map(v => `<path d="M${X(v)} ${t}V${b}" stroke="${v === 0 ? '#64748b' : '#e2e8f0'}" stroke-width="${v === 0 ? 1.5 : 1}"/><text x="${X(v)}" y="${b + 18}">${num(v)}</text>`).join('') + tick(y0, y1, sy).map(v => `<path d="M${l} ${Y(v)}H${r}" stroke="${v === 0 ? '#64748b' : '#e2e8f0'}" stroke-width="${v === 0 ? 1.5 : 1}"/><text x="${l - 8}" y="${Y(v) + 5}" style="text-anchor:end">${num(v)}</text>`).join('');
    const curve = (f, c = BLUE, w = 3, dash = '') => {
      const span = y1 - y0, p = Array.from({ length: 121 }, (_, i) => { const x = x0 + (x1 - x0) * i / 120; return `${X(x).toFixed(1)} ${Y(Math.max(y0 - span, Math.min(y1 + span, f(x)))).toFixed(1)}`; });
      return `<path d="M${p.join('L')}" fill="none" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} clip-path="url(#${id})"/>`;
    };
    const dot = (x, y, c = INK, s = 5.5) => x < x0 - 1e-9 || x > x1 + 1e-9 || y < y0 - 1e-9 || y > y1 + 1e-9 ? '' : `<circle cx="${X(x)}" cy="${Y(y)}" r="${s}" fill="${c}" stroke="#fff" stroke-width="1.5"/>`;
    const seg = (a, c, d, e, col = RED, w = 3, dash = '') => `<path d="M${X(a)} ${Y(c)}L${X(d)} ${Y(e)}" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''} clip-path="url(#${id})"/>`;
    const svg = (inner, label) => `<svg viewBox="0 0 ${W} ${H}" class="s-map" style="width:100%;min-width:0;max-width:520px" role="img" aria-label="${label}"><defs><clipPath id="${id}"><rect x="${l}" y="${t}" width="${r - l}" height="${b - t}"/></clipPath></defs>${grid}<text x="${(l + r) / 2}" y="${H - 6}">${xl}</text><text x="8" y="16" style="text-anchor:start">${yl}</text>${inner}</svg>`;
    return { X, Y, curve, dot, seg, svg, clip: `clip-path="url(#${id})"` };
  };

  // ---------- 계산 ----------
  const fit = p => { const n = p.length, mx = sum(p.map(q => q[0])) / n, my = sum(p.map(q => q[1])) / n, a = sum(p.map(q => (q[0] - mx) * (q[1] - my))) / sum(p.map(q => (q[0] - mx) ** 2)); return [a, my - a * mx]; };
  const loss = (p, a) => sum(p.map(([x, y]) => (y - a * x) ** 2)) / p.length;
  // f(x) = ax의 손실함수를 pa² + qa + r로 나타낼 때의 계수
  const coef = p => [sum(p.map(([x]) => x * x)) / p.length, -2 * sum(p.map(([x, y]) => x * y)) / p.length, sum(p.map(([, y]) => y * y)) / p.length];
  const best = p => sum(p.map(([x, y]) => x * y)) / sum(p.map(([x]) => x * x));
  const through = p => x => sum(p.map(([a, b], i) => b * p.reduce((s, [c], j) => j === i ? s : s * (x - c) / (a - c), 1)));
  const lineText = (a, b) => `f(x) = ${mul(a)}${Math.abs(b) < .005 ? '' : ` ${b < 0 ? '-' : '+'} ${num(Math.abs(b))}`}`;
  const quadText = (p, q, r, x = 'x') => `${p === 1 ? '' : p === -1 ? '-' : num(p)}${x}²${q ? ` ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : num(Math.abs(q))}${x}` : ''}${r ? ` ${r < 0 ? '-' : '+'} ${num(Math.abs(r))}` : ''}`;

  // ---------- 상대도수가 가까워지는 값 ----------
  function relfreq(el) {
    const T = [['동전', '앞면', .5], ['윷가락', '배(평평한 면)', .58], ['압정', '바늘이 위로', .67]];
    const $ = box(el, '던질수록 가까워지는 값', '물건을 고르고 여러 번 던져 보세요. 상대도수가 얼마에 가까워지는지 적은 뒤에, 컴퓨터에 넣어 둔 값을 확인합니다. 윷가락과 압정의 값은 수업용으로 정한 것이며 실제 물건마다 다릅니다.',
      `<div class="row">${T.map(([n], i) => `<button class="btn small" data-k="${i}">${n}</button>`).join('')}</div><div class="row"><button class="btn primary small" data-n="10">10번 던지기</button><button class="btn small" data-n="100">100번 던지기</button><button class="btn small" data-n="1000">1000번 던지기</button><button class="btn small" data-new>처음부터</button><button class="btn small" data-show>넣어 둔 값 보기</button></div><div data-g></div><div class="out" data-o aria-live="polite"></div>`);
    let k = 0, h = [], open = false;
    const draw = () => {
      const n = h.length, x1 = Math.max(20, n), P = plane([0, x1, 0, 1], x1 / 4, .2, '던진 횟수', `${T[k][1]}의 상대도수`), step = Math.max(1, Math.floor(n / 240));
      const pts = h.map((c, i) => [i + 1, c / (i + 1)]).filter(([i]) => i % step === 0 || i === n);
      $('[data-g]').innerHTML = P.svg((open ? P.seg(0, T[k][2], x1, T[k][2], RED, 2, '6 5') : '') + (n ? `<path d="M${pts.map(([a, b]) => `${P.X(a).toFixed(1)} ${P.Y(b).toFixed(1)}`).join('L')}" fill="none" stroke="${BLUE}" stroke-width="2.5"/>` : ''), '던진 횟수에 따른 상대도수의 꺾은선');
      press(el, '[data-k]', b => +b.dataset.k === k);
      say($('[data-o]'), n ? `${n}번 가운데 ${h[n - 1]}번: 상대도수 ${num(h[n - 1] / n, 3)}${open ? `\n넣어 둔 값은 ${T[k][2]}이고 차이는 ${num(Math.abs(h[n - 1] / n - T[k][2]), 3)}입니다. 다시 처음부터 던지면 똑같은 값이 나올까요?` : n < 1000 ? '\n꺾은선이 아직 크게 흔들리나요? 더 던져 보세요.' : '\n꺾은선이 잠잠해졌습니다. 확률이 얼마라고 짐작하나요?'}` : '아직 던지지 않았습니다.');
    };
    el.addEventListener('click', e => {
      const d = e.target.dataset;
      if (d.k) { k = +d.k; h = []; open = false; } else if (d.n) { let c = h[h.length - 1] || 0; for (let i = 0; i < +d.n && h.length < 20000; i++) { c += Math.random() < T[k][2]; h.push(c); } } else if ('new' in d) { h = []; open = false; } else if ('show' in d) open = true; else return;
      draw();
    });
    draw();
  }

  // ---------- 조건에 따라 달라지는 확률 ----------
  function condprob(el) {
    // 칸의 차례: 먹구름·비, 먹구름·비 안 옴, 맑음·비, 맑음·비 안 옴
    const Q = [['100일 전체에서 비가 올 확률', [0, 1, 2, 3], [0, 2]], ['먹구름이 있을 때 비가 올 확률', [0, 1], [0]], ['먹구름이 없을 때 비가 올 확률', [2, 3], [2]], ['비가 왔을 때 먹구름이 있었을 확률', [0, 2], [0]]];
    const cell = (v, i, t) => `<input type="number" class="n-cell" min="0" value="${v}" data-c="${i}" aria-label="${t}">`;
    const $ = box(el, '무엇을 전체로 볼까', '아침 하늘과 그날의 날씨를 100일 동안 적은 표입니다. 물음을 바꾸면 분모가 되는 칸(노란색)과 분자가 되는 칸(파란 테두리)이 달라집니다. 누르기 전에 어느 칸이 분모인지 먼저 짚어 보세요.',
      `<div class="row">${Q.map(([t], i) => `<button class="btn small" data-q="${i}">${t}</button>`).join('')}</div>${table(['', '비가 옴', '비가 안 옴'], [['<b>아침에 먹구름 있음</b>', cell(18, 0, '먹구름 있고 비가 옴'), cell(12, 1, '먹구름 있고 비가 안 옴')], ['<b>아침에 먹구름 없음</b>', cell(4, 2, '먹구름 없고 비가 옴'), cell(66, 3, '먹구름 없고 비가 안 옴')]])}<div class="out" data-o aria-live="polite"></div>`);
    let k = 0;
    const draw = () => {
      const v = [0, 1, 2, 3].map(i => Math.max(0, Math.round(val($(`[data-c="${i}"]`))))), [t, all, hit] = Q[k], n = sum(all.map(i => v[i])), m = sum(hit.map(i => v[i]));
      press(el, '[data-q]', b => +b.dataset.q === k);
      [0, 1, 2, 3].forEach(i => { const s = $(`[data-c="${i}"]`).style; s.background = all.includes(i) ? '#fef3c7' : '#fff'; s.outline = hit.includes(i) ? `3px solid ${BLUE}` : 'none'; });
      say($('[data-o]'), n ? `${t.replace('100일', `${sum(v)}일`)}\n분모 ${n}일, 분자 ${m}일: ${m}/${n} = ${num(m / n, 3)}${n < 10 ? '\n분모가 10일도 되지 않습니다. 하루만 달라져도 확률이 크게 바뀝니다.' : k === 1 ? '\n전체에서 구한 확률과 견주어 보세요. 먹구름을 보면 예측이 얼마나 달라지나요?' : k === 3 ? '\n"먹구름이 있을 때 비가 올 확률"과 분자는 같고 분모가 다릅니다.' : ''}` : '분모가 되는 칸이 모두 0이라 확률을 구할 수 없습니다.');
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { if (e.target.dataset.q) { k = +e.target.dataset.q; draw(); } });
    draw();
  }

  // ---------- 함께 산 물건으로 추천하기 ----------
  const RECEIPTS = ['라면 김밥 물', '라면 김밥 물', '라면 김밥', '라면 물', '라면 김밥 물', '라면 물', '라면 김밥 물', '빵 우유', '빵 우유 물', '빵 우유', '빵 주스 물', '빵 우유 물', '물', '물', '주스 물', '주스 물 김밥', '우유 주스', '물', '김밥 물', '물 빵 우유'].map(s => s.split(' '));
  const GOODS = ['라면', '김밥', '빵', '우유', '주스', '물'];
  const together = a => { const R = RECEIPTS.filter(r => r.includes(a)); return { n: R.length, rows: GOODS.filter(g => g !== a).map(g => { const c = R.filter(r => r.includes(g)).length, all = RECEIPTS.filter(r => r.includes(g)).length; return { g, c, all, p: c / R.length, q: all / RECEIPTS.length }; }) }; };
  function recommend(el) {
    const $ = box(el, '무엇을 추천할까', '가게 영수증 20장의 기록입니다. 손님이 고른 물건을 누르면, 그 물건이 있는 영수증에서 다른 물건이 나온 비율을 구합니다.',
      `<div class="row">${GOODS.map(g => `<button class="btn small" data-g="${g}">${g}</button>`).join('')}</div><details><summary>영수증 20장 보기</summary><ol>${RECEIPTS.map(r => `<li>${r.join(', ')}</li>`).join('')}</ol></details><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let a = '라면';
    const draw = () => {
      const { n, rows } = together(a), top = Math.max(...rows.map(r => r.p)), up = Math.max(...rows.map(r => r.p - r.q)), near = (x, y) => Math.abs(x - y) < 1e-9, mark = (on, t) => on ? `<mark><b>${t}</b></mark>` : t, names = f => rows.filter(f).map(r => r.g).join(', ');
      press(el, '[data-g]', b => b.dataset.g === a);
      $('[data-t]').innerHTML = table(['물건', `${a} 영수증 ${n}장 가운데`, '비율', '전체 20장에서의 비율', '늘어난 정도'], rows.map(r => [r.g, `${r.c}장`, mark(near(r.p, top), num(r.p)), num(r.q), mark(near(r.p - r.q, up), (r.p - r.q > 0 ? '+' : '') + num(r.p - r.q))]));
      const A = names(r => near(r.p, top)), B = names(r => near(r.p - r.q, up));
      say($('[data-o]'), `${josa(a, '을', '를')} 산 손님이 가장 많이 함께 산 것: ${A}\n평소보다 가장 많이 늘어난 것: ${B}\n${A === B ? '두 기준의 추천이 같습니다. 다른 물건도 눌러 보세요.' : `추천이 갈렸습니다. ${josa(A, '은', '는')} ${josa(a, '을', '를')} 사지 않아도 많이 사는 물건인가요?`}`);
    };
    el.addEventListener('click', e => { if (e.target.dataset.g) { a = e.target.dataset.g; draw(); } });
    draw();
  }

  // ---------- 배우지 않은 그림 ----------
  function unknown(el) {
    const N = ['개', '고양이', '그 밖'], S = { 개: [18, 2, 1], 고양이: [1, 19, 1], 북극곰: [6, 2, 12], 자동차: [1, 1, 18] };
    const $ = box(el, '모른다고 말하지 못하는 인공지능', '개와 고양이 사진만 배운 인공지능에게 여러 사진을 보여 줍니다. 닮은 정도의 점수를 합이 100%가 되게 나누어 답합니다. 점수는 수업용으로 정한 것입니다.',
      `<div class="row">${Object.keys(S).map(k => `<button class="btn small" data-k="${k}">${k} 사진</button>`).join('')}<label><input type="checkbox" data-c> "그 밖" 사진도 배우게 하기</label></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let k = '개';
    const draw = () => {
      const n = $('[data-c]').checked ? 3 : 2, s = S[k].slice(0, n), all = sum(s), p = s.map(v => v / all * 100), top = Math.max(...p);
      press(el, '[data-k]', b => b.dataset.k === k);
      $('[data-t]').innerHTML = table(['답', '점수', '확률로 나타낸 값', ''], s.map((v, i) => [N[i], v, `<b>${num(p[i], 1)}%</b>`, `<span style="display:inline-block;height:14px;width:${Math.round(p[i] * 1.8)}px;background:${p[i] === top ? BLUE : '#94a3b8'};border-radius:3px"></span>`]));
      const known = k === '개' || k === '고양이', w = N[p.indexOf(top)];
      say($('[data-o]'), p.filter(v => v === top).length > 1 ? '두 답이 똑같이 50%입니다. 무엇인지 모르겠다는 뜻일까요, 반은 개이고 반은 고양이라는 뜻일까요?' : `가장 큰 답: ${w} ${num(top, 1)}%\n${known ? '배운 종류의 사진이라 알맞게 답했습니다.' : n === 2 ? `${josa(k, '은', '는')} 배운 적이 없는데도 ${josa(w, '이라고', '라고')} 답합니다. 확률의 합이 100%라고 해서 정답이 그 안에 있다는 뜻은 아닙니다.` : `"그 밖"을 고를 수 있게 되었습니다. 배우게 할 종류는 누가 정할까요?`}`, known || n === 3 ? 'good' : 'bad');
    };
    el.addEventListener('click', e => { if (e.target.dataset.k) { k = e.target.dataset.k; draw(); } });
    el.addEventListener('change', draw); draw();
  }

  // ---------- 추세선과 오차 ----------
  const DRINK = [[10, 12], [14, 20], [18, 22], [22, 35], [26, 38], [30, 50]];
  function fitline(el) {
    const $ = box(el, '추세선을 직접 맞추기', '하루 최고 기온 x(℃)와 매점에서 팔린 찬 음료 y(개)입니다. 기울기와 y절편을 움직여 점에 가까운 직선을 만드세요. 빨간 선분의 길이가 오차의 크기입니다.',
      `<div class="row"><label>기울기 a <input type="range" min="-1" max="4" step="0.05" value="0" data-a> <b data-av></b></label><label>y절편 b <input type="range" min="-30" max="40" step="0.5" value="29.5" data-b> <b data-bv></b></label></div><div class="row"><button class="btn small" data-fit>컴퓨터가 찾은 추세선</button><button class="btn small" data-flat>수평선으로</button></div>${side('<div data-g></div>', '<div data-t></div>')}<div class="out" data-o aria-live="polite"></div>`);
    let ab = [0, 29.5];
    const draw = () => {
      const [a, b] = ab, f = x => a * x + b, P = plane([0, 40, 0, 60], 10, 10, '최고 기온 (℃)', '팔린 음료 (개)'), e = DRINK.map(([x, y]) => y - f(x)), s = sum(e), t = sum(e.map(Math.abs));
      $('[data-av]').textContent = num(a); $('[data-bv]').textContent = num(b);
      $('[data-g]').innerHTML = P.svg(DRINK.map(([x, y]) => P.seg(x, y, x, f(x))).join('') + P.curve(f) + DRINK.map(p => P.dot(...p)).join(''), '기온과 음료 판매량의 산점도, 추세선과 오차');
      $('[data-t]').innerHTML = table(['x', 'y', '예측값 f(x)', '오차 y - f(x)'], DRINK.map(([x, y], i) => [x, y, num(f(x)), num(e[i])]));
      say($('[data-o]'), `${lineText(a, b)}\n오차의 합 ${num(s)}, 오차의 크기의 합 ${num(t)}\n${Math.abs(s) < .5 && t > 40 ? '오차의 합은 0인데 직선은 점의 흐름을 따라가지 못합니다. 오차를 그냥 더하면 무슨 일이 생기나요?' : t < 17 ? `점의 흐름을 잘 따라갑니다. 기온이 34℃일 때는 약 ${num(f(34), 0)}개로 예측합니다. 0℃일 때의 예측 ${num(f(0), 1)}개는 믿을 만할까요?` : '오차의 크기의 합이 더 작아지도록 움직여 보세요.'}`, t < 17 ? 'good' : '');
    };
    el.addEventListener('input', () => { ab = [+$('[data-a]').value, +$('[data-b]').value]; draw(); });
    el.addEventListener('click', e => { const d = e.target.dataset; if ('fit' in d) ab = fit(DRINK); else if ('flat' in d) ab = [0, 29.5]; else return; $('[data-a]').value = ab[0]; $('[data-b]').value = ab[1]; draw(); });
    draw();
  }

  // ---------- 데이터의 범위와 예측 ----------
  const CUP = [10, 11, 13, 14, 16, 19, 24, 29, 36, 42].map((y, i) => [i + 1, y]);
  function rangefit(el) {
    const $ = box(el, '어디부터 보느냐에 따라 달라지는 예측', '어느 학교에서 다회용 컵을 쓰는 학생의 비율(%)을 달마다 조사했습니다. 추세선에 쓸 달의 범위를 바꾸고 15번째 달을 예측해 보세요.',
      `<div class="row"><label>첫 달 <input type="range" min="1" max="8" value="1" data-s> <b data-sv></b></label><label>마지막 달 <input type="range" min="3" max="10" value="10" data-e> <b data-ev></b></label><button class="btn small" data-keep>이 예측 적어 두기</button></div>${side('<div data-g></div>', '<div data-t></div>')}<div class="out" data-o aria-live="polite"></div>`);
    let keep = [], now;
    const draw = () => {
      const s = +$('[data-s]').value, e = Math.max(s + 2, +$('[data-e]').value), use = CUP.filter(([x]) => x >= s && x <= e), [a, b] = fit(use), f = x => a * x + b, P = plane([0, 16, 0, 100], 2, 20, '달', '비율 (%)');
      $('[data-e]').value = e; $('[data-sv]').textContent = s; $('[data-ev]').textContent = e;
      now = [`${s}~${e}번째 달`, use.length, lineText(a, b), num(f(15), 1)];
      $('[data-g]').innerHTML = P.svg(P.curve(f) + CUP.map(([x, y]) => P.dot(x, y, x >= s && x <= e ? INK : '#94a3b8')).join('') + P.dot(15, f(15), RED, 7), '달마다 조사한 비율과 고른 범위의 추세선');
      $('[data-t]').innerHTML = table(['범위', '자료 수', '추세선', '15번째 달'], [...keep, now.map(v => `<b>${v}</b>`)]);
      say($('[data-o]'), `${now[0]}의 자료 ${use.length}개로 예측하면 15번째 달은 ${now[3]}%입니다.\n${keep.length ? '적어 둔 예측과 얼마나 다른가요? 어느 범위를 고를지 근거를 말해 보세요.' : '[이 예측 적어 두기]를 누르고 범위를 바꾸어 견주어 보세요.'}`);
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { if ('keep' in e.target.dataset) { keep = [...keep, now].slice(-4); draw(); } });
    draw();
  }

  // ---------- 모든 점을 지나는 곡선 ----------
  const SEEN = [[1, 2], [2, 3], [3, 8], [5, 10], [6, 12], [8, 16]], FRESH = [[4, 8], [7, 14], [9, 19]];
  const MODELS = { line: ['직선', (([a, b]) => x => a * x + b)(fit(SEEN))], all: ['모든 점을 지나는 곡선', through(SEEN)] };
  const avgErr = (f, p) => sum(p.map(([x, y]) => Math.abs(y - f(x)))) / p.length;
  function overfit(el) {
    const $ = box(el, '점을 모두 지나면 좋은 추세선일까', '검은 점 6개로 두 추세선을 만들었습니다. 어느 쪽이 새 데이터를 더 잘 예측할지 먼저 정하고, 새 데이터(초록 점)를 열어 보세요. 표의 수는 오차의 크기의 평균입니다.',
      `<div class="row"><button class="btn small" data-m="line">직선</button><button class="btn small" data-m="all">모든 점을 지나는 곡선</button><button class="btn primary small" data-new aria-pressed="false">새 데이터 열기</button></div>${side('<div data-g></div>', '<div data-t></div>')}<div class="out" data-o aria-live="polite"></div>`);
    let m = 'all', open = false;
    const draw = () => {
      const f = MODELS[m][1], P = plane([0, 10, -5, 25], 1, 5, 'x', 'y');
      press(el, '[data-m]', b => b.dataset.m === m); $('[data-new]').setAttribute('aria-pressed', open);
      $('[data-g]').innerHTML = P.svg(P.curve(f) + (open ? FRESH.map(([x, y]) => P.seg(x, y, x, f(x))).join('') : '') + SEEN.map(p => P.dot(...p)).join('') + (open ? FRESH.map(p => P.dot(...p, GREEN, 7)).join('') : ''), `${MODELS[m][0]}과 데이터`);
      $('[data-t]').innerHTML = table(['추세선', '배운 점 6개', '새 점 3개'], Object.values(MODELS).map(([n, g]) => [n, num(avgErr(g, SEEN)), open ? num(avgErr(g, FRESH)) : '?']));
      say($('[data-o]'), !open ? '배운 점만 보면 모든 점을 지나는 곡선의 오차가 0입니다. x = 4, 7, 9에서는 어떨까요?' : `${MODELS[m][0]}의 예측값: x = 7에서 ${num(f(7), 1)}(실제 14), x = 9에서 ${num(f(9), 1)}(실제 19)\n배운 데이터에만 지나치게 맞춘 추세선은 새 데이터에서 크게 빗나갈 수 있습니다.`);
    };
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.m) m = d.m; else if ('new' in d) open = !open; else return; draw(); });
    draw();
  }

  // ---------- 오차의 제곱 ----------
  const SPROUT = [[1, 1], [2, 3], [3, 7]], WALK = [[1, 2], [2, 2], [2, 3], [3, 5]];
  function errsq(el) {
    const $ = box(el, '오차를 정사각형으로 바꾸기', '싹이 튼 지 x주 된 식물의 키 y(cm)입니다. 기울기 a를 움직이면 오차를 한 변으로 하는 정사각형이 커지거나 작아집니다. 넓이의 평균이 손실함수의 값입니다.',
      `<div class="row"><label>기울기 a <input type="range" min="0" max="4" step="0.1" value="1" data-a> <b data-av></b></label><button class="btn small" data-keep>이 값 적어 두기</button></div>${side('<div data-g></div>', '<div data-t></div><div data-k></div>')}<div class="out" data-o aria-live="polite"></div>`);
    let keep = [], now;
    const draw = () => {
      const a = +$('[data-a]').value, P = plane([0, 9 * 414 / 284, 0, 9], 1, 1, 'x (주)', 'y (cm)'), e = SPROUT.map(([x, y]) => y - a * x), L = loss(SPROUT, a), u = P.Y(0) - P.Y(1); // 가로와 세로의 한 칸을 같게
      $('[data-av]').textContent = num(a); now = [num(a), num(sum(e)), num(L, 3)];
      $('[data-g]').innerHTML = P.svg(SPROUT.map(([x, y], i) => { const s = Math.abs(e[i]) * u; return `<rect x="${P.X(x)}" y="${P.Y(Math.max(y, a * x))}" width="${s}" height="${s}" fill="#fecaca" fill-opacity=".6" stroke="${RED}" stroke-width="2" ${P.clip}/>`; }).join('') + P.curve(x => a * x) + SPROUT.map(p => P.dot(...p)).join(''), '세 점과 추세선, 오차를 한 변으로 하는 정사각형');
      $('[data-t]').innerHTML = table(['x', 'y', '예측값 ax', '오차', '오차의 제곱'], SPROUT.map(([x, y], i) => [x, y, num(a * x), num(e[i]), num(e[i] ** 2)]));
      $('[data-k]').innerHTML = keep.length ? table(['a', '오차의 합', '손실함수 L(a)'], keep) : '';
      say($('[data-o]'), `L(${num(a)}) = (${e.map(v => num(v * v)).join(' + ')}) ÷ 3 = ${num(L, 3)}, 오차의 합은 ${num(sum(e))}\n${Math.abs(L - 1) < 1e-9 ? '이 데이터에서 만들 수 있는 가장 작은 값입니다. 그런데 오차의 합은 0이 아닙니다.' : '정사각형의 넓이가 전체로 가장 작아지는 a를 찾아보세요.'}`, Math.abs(L - 1) < 1e-9 ? 'good' : '');
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { if ('keep' in e.target.dataset) { keep = [...keep.filter(r => r[0] !== now[0]), now].slice(-6).sort((x, y) => x[0] - y[0]); draw(); } });
    draw();
  }

  // ---------- 손실함수의 그래프 ----------
  function lossbowl(el) {
    const S = [['식물의 키', SPROUT, 9], ['걸어서 간 거리', WALK, 9]];
    const $ = box(el, '추세선 하나는 포물선 위의 점 하나', '왼쪽에서 기울기 a를 정하면 추세선이, 오른쪽에서는 그 추세선의 손실함수의 값이 점으로 나타납니다. 점이 가장 낮은 곳에 올 때 추세선은 어떤 모습인가요?',
      `<div class="row">${S.map(([n], i) => `<button class="btn small" data-k="${i}">${n}</button>`).join('')}<label>기울기 a <input type="range" min="0" max="4" step="0.05" value="0.5" data-a> <b data-av></b></label><button class="btn small" data-clear>지나온 점 지우기</button></div>${side('<div data-g></div>', '<div data-h></div>')}<div class="out" data-o aria-live="polite"></div>`);
    let k = 0, seen = new Set();
    const draw = () => {
      const a = +$('[data-a]').value, D = S[k][1], L = loss(D, a), m = best(D), P = plane([0, 4, 0, S[k][2]], 1, 1, 'x', 'y'), Q = plane([0, 4, 0, 20], 1, 5, '기울기 a', '손실함수 L(a)'), [p, q, r] = coef(D);
      seen.add(a); $('[data-av]').textContent = num(a); press(el, '[data-k]', b => +b.dataset.k === k);
      $('[data-g]').innerHTML = P.svg(D.map(([x, y]) => P.seg(x, y, x, a * x)).join('') + P.curve(x => a * x) + D.map(z => P.dot(...z)).join(''), '데이터와 추세선');
      $('[data-h]').innerHTML = Q.svg((seen.size > 24 ? Q.curve(x => loss(D, x), '#94a3b8', 2) : '') + [...seen].map(x => Q.dot(x, loss(D, x), '#94a3b8', 4)).join('') + Q.dot(a, L, RED, 8), '기울기에 따른 손실함수의 값');
      const ok = Math.abs(a - m) < 1e-9;
      say($('[data-o]'), `f(x) = ${mul(a)}일 때 L(${num(a)}) = ${num(L, 3)}${ok ? `\n가장 낮은 곳입니다. L(a) = ${num(p, 3)}(a - ${num(m)})² + ${num(loss(D, m), 3)}이므로 최적 추세선은 f(x) = ${num(m)}x입니다.` : seen.size > 24 ? '\n지나온 점이 포물선을 이룹니다. 꼭짓점의 a를 찾아보세요.' : '\na를 천천히 끝에서 끝까지 움직여 점이 그리는 모양을 보세요.'}`, ok ? 'good' : '');
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.k) { k = +d.k; seen = new Set(); } else if ('clear' in d) seen = new Set(); else return; draw(); });
    draw();
  }

  // ---------- 표로 좁혀 가기 ----------
  const RULER = [[9.6, 10], [19.5, 20], [29.1, 30], [38.9, 40]];
  function lossgrid(el) {
    const $ = box(el, '표로 최적의 a 좁혀 가기', '거리 센서로 잰 값 x(cm)와 자로 잰 값 y(cm)입니다. 센서의 값에 얼마를 곱하면 자로 잰 값에 가장 가까울까요? 손실함수의 값이 가장 작은 줄을 찾고, 그 둘레를 더 잘게 나누어 봅니다.',
      `${table(['센서로 잰 값 x', ...RULER.map(p => p[0])], [['<b>자로 잰 값 y</b>', ...RULER.map(p => p[1])]])}<div class="row"><label>시작 값 <input type="number" class="n-cell" step="any" value="0.8" data-s></label><label>간격 <select data-d><option>0.1</option><option>0.01</option><option>0.001</option></select></label><button class="btn primary small" data-zoom>가장 작은 값 둘레를 열 배 자세히</button><button class="btn small" data-re>처음으로</button></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let at = 0;
    const draw = () => {
      const s = val($('[data-s]')), d = +$('[data-d]').value, A = Array.from({ length: 9 }, (_, i) => +(s + i * d).toFixed(4)), V = A.map(a => loss(RULER, a)), lo = Math.min(...V); at = V.indexOf(lo);
      $('[data-t]').innerHTML = table(['a', '손실함수 L(a)'], A.map((a, i) => i === at ? [`<mark><b>${num(a, 4)}</b></mark>`, `<mark><b>${num(V[i], 5)}</b></mark>`] : [num(a, 4), num(V[i], 5)]));
      const edge = at === 0 || at === 8;
      $('[data-zoom]').disabled = edge || d === .001;
      say($('[data-o]'), edge ? `표의 ${at ? '맨 아래' : '맨 위'}에서 가장 작습니다. 더 작은 값이 표 밖에 있을 수 있으니 시작 값을 ${at ? '늘려' : '줄여'} 보세요.` : `이 표에서는 a = ${num(A[at], 4)}일 때 가장 작습니다.${d === .001 ? `\n이차함수의 꼭짓점을 바로 구하면 a = ${num(best(RULER), 5)}입니다. 표로 찾은 값과 얼마나 다른가요?` : '\n진짜 최적의 값은 이 값의 앞뒤 한 칸 사이에 있습니다.'}`, d === .001 && !edge ? 'good' : '');
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => {
      const t = e.target.dataset, d = +$('[data-d]').value;
      if ('zoom' in t) { const c = val($('[data-s]')) + at * d; $('[data-d]').value = String(+(d / 10).toFixed(3)); $('[data-s]').value = +(c - 4 * d / 10).toFixed(4); } else if ('re' in t) { $('[data-s]').value = .8; $('[data-d]').value = '0.1'; } else return;
      draw();
    });
    draw();
  }

  // ---------- 눈을 가리고 골짜기 내려가기 ----------
  function blind(el) {
    const $ = box(el, '눈을 가리고 골짜기 내려가기', '골짜기의 어딘가에 서 있습니다. 발밑의 기울기만 알 수 있고 열 걸음까지 갈 수 있습니다. 오른쪽으로 가려면 양수, 왼쪽으로 가려면 음수를 넣으세요. 가장 낮은 곳에 더 가까운 사람이 이깁니다.',
      '<div class="row"><label>옮길 거리 <input type="number" class="n-cell" step="0.1" value="1" data-d></label><button class="btn primary small" data-go>한 걸음</button><button class="btn small" data-end>눈 뜨기</button><button class="btn small" data-new>새 골짜기</button></div><div data-t></div><div data-g></div><div class="out" data-o aria-live="polite"></div>');
    let p, g, path, open;
    const slope = x => 2 * p * (x - g), start = () => { p = pick([.25, .5, 1]); g = pick([-1, 1]) * rnd(20, 70) / 10; path = [0]; open = false; };
    const draw = () => {
      const x = path[path.length - 1], n = path.length - 1;
      $('[data-t]').innerHTML = table(['걸음', '자리', '발밑의 기울기'], path.map((v, i) => [i || '출발', num(v), num(slope(v))]));
      $('[data-go]').disabled = open || n >= 10;
      if (!open) { $('[data-g]').innerHTML = ''; return say($('[data-o]'), n >= 10 ? '열 걸음을 모두 걸었습니다. 눈을 떠 보세요.' : `남은 걸음 ${10 - n}번. 기울기의 부호와 크기를 보고 다음 걸음을 정하세요.`); }
      const f = v => p * (v - g) ** 2, xs = [...path, g], lo = Math.floor(Math.min(...xs) - 2), hi = Math.ceil(Math.max(...xs) + 2), top = Math.max(4, ...path.map(f)) * 1.15, P = plane([lo, hi, 0, top], Math.max(1, Math.round((hi - lo) / 8)), Math.max(1, Math.round(top / 5)), '자리', '높이');
      $('[data-g]').innerHTML = P.svg(P.curve(f, '#94a3b8', 3) + path.slice(1).map((v, i) => P.seg(path[i], f(path[i]), v, f(v), BLUE, 1.5, '4 4')).join('') + path.map((v, i) => P.dot(v, f(v), i === n ? RED : BLUE, i === n ? 8 : 5)).join(''), '골짜기의 모양과 걸어온 자리');
      const d = Math.abs(x - g);
      say($('[data-o]'), `가장 낮은 곳은 ${num(g)}, 마지막 자리는 ${num(x)}이므로 ${num(d)}만큼 떨어져 있습니다.\n어떤 규칙으로 걸음의 방향과 크기를 정했는지 짝에게 설명해 보세요.`, d < .2 ? 'good' : '');
    };
    el.addEventListener('click', e => { const d = e.target.dataset; if ('go' in d) { path.push(+Math.max(-50, Math.min(50, path[path.length - 1] + val($('[data-d]')))).toFixed(3)); } else if ('end' in d) open = true; else if ('new' in d) start(); else return; draw(); });
    start(); draw();
  }

  // ---------- 두 점을 잇는 직선에서 접선으로 ----------
  function secant(el) {
    const H = [2, 1, .5, .1, .01, .001];
    const $ = box(el, '두 점이 가까워지면', '곡선 y = x² 위에 점 P와 Q가 있습니다. Q를 P에 가까이 옮기면서 직선 PQ의 기울기가 어떤 값에 가까워지는지 찾아보세요. Q가 왼쪽에서 다가와도 같은 값이 나올까요?',
      `<div class="row"><label>P의 x좌표 t <input type="range" min="-1" max="1.5" step="0.5" value="1" data-x> <b data-xv></b></label><label><input type="checkbox" data-m> Q를 왼쪽에 놓기</label></div><div class="row">${H.map(h => `<button class="btn small" data-h="${h}">h = ${h}</button>`).join('')}</div>${side('<div data-g></div>', '<div data-t></div>')}<div class="out" data-o aria-live="polite"></div>`);
    let at = 0;
    const draw = () => {
      const t = +$('[data-x]').value, sg = $('[data-m]').checked ? -1 : 1, f = x => x * x, h = H[at] * sg, k = d => (f(t + d) - f(t)) / d, P = plane([-4, 4, -2, 14], 1, 2, 'x', 'y');
      $('[data-xv]').textContent = num(t); press(el, '[data-h]', b => +b.dataset.h === H[at]);
      $('[data-g]').innerHTML = P.svg(P.curve(f, '#94a3b8') + P.curve(x => f(t) + k(h) * (x - t), RED, 2.5) + P.dot(t, f(t), BLUE, 7) + P.dot(t + h, f(t + h), GREEN, 6), '곡선 위의 두 점 P와 Q를 지나는 직선');
      $('[data-t]').innerHTML = table(['h', 'Q의 x좌표', '직선 PQ의 기울기'], H.slice(0, at + 1).map(v => [num(v * sg, 3), num(t + v * sg, 3), `<b>${num(k(v * sg), 4)}</b>`]));
      say($('[data-o]'), `직선 PQ의 기울기 ${num(k(h), 4)}\n${at < 3 ? 'h를 더 작게 하면 어떤 값에 가까워질지 예상해 보세요.' : `h가 0에 가까워질수록 ${num(2 * t)}에 가까워집니다. 이 값이 점 P에서 그은 접선의 기울기입니다.`}\nh에 0을 바로 넣으면 0 ÷ 0이 되어 계산할 수 없습니다.`, at >= 3 ? 'good' : '');
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { if (e.target.dataset.h) { at = H.indexOf(+e.target.dataset.h); draw(); } });
    draw();
  }

  // ---------- 이차함수의 미분계수 ----------
  function tangent(el) {
    const $ = box(el, '접선의 기울기 읽기', '이차함수를 정하고 점을 움직여 접선의 기울기가 어떻게 변하는지 보세요. 기울기가 0이 되는 곳은 어디인가요?',
      `<div class="row"><label>x²의 계수 <select data-p>${[.5, 1, 2, -1].map(v => `<option${v === 1 ? ' selected' : ''}>${v}</option>`).join('')}</select></label><label>x의 계수 <input type="range" min="-6" max="6" value="-4" data-q> <b data-qv></b></label><label>상수항 <input type="range" min="-3" max="6" value="5" data-r> <b data-rv></b></label><label>점의 x좌표 t <input type="range" min="-3" max="6" step="0.5" value="0" data-x> <b data-xv></b></label></div>${side('<div data-g></div>', '<div data-t></div>')}<div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const [p, q, r, t] = ['p', 'q', 'r', 'x'].map(k => +$(`[data-${k}]`).value), f = x => p * x * x + q * x + r, d = x => 2 * p * x + q, P = plane([-4, 7, -8, 14], 1, 2, 'x', 'y'), v = -q / (2 * p);
      $('[data-qv]').textContent = q; $('[data-rv]').textContent = r; $('[data-xv]').textContent = num(t);
      $('[data-g]').innerHTML = P.svg(P.curve(f, '#94a3b8') + P.curve(x => f(t) + d(t) * (x - t), RED, 2.5) + P.dot(t, f(t), BLUE, 7), '이차함수의 그래프와 접선');
      $('[data-t]').innerHTML = table(['x', '함숫값 f(x)', "미분계수 f'(x)"], [-2, -1, 0, 1, 2].map(i => +(t + i).toFixed(2)).map(x => x === t ? [`<b>${num(x)}</b>`, `<b>${num(f(x))}</b>`, `<mark><b>${num(d(x))}</b></mark>`] : [num(x), num(f(x)), num(d(x))]));
      say($('[data-o]'), `f(x) = ${quadText(p, q, r)}\nf'(${num(t)}) = 2 × ${par(p)} × ${par(t)} + ${par(q)} = ${num(d(t))}\n${Math.abs(d(t)) < 1e-9 ? `접선이 수평입니다. 여기에서 함숫값이 ${p > 0 ? '가장 작습니다' : '가장 큽니다'}.` : `오른쪽으로 조금 가면 함숫값이 ${d(t) > 0 ? '커집니다' : '작아집니다'}.${p > 0 ? ` 가장 낮은 곳은 ${d(t) > 0 ? '왼쪽' : '오른쪽'}에 있습니다.` : ''}`}\n표에서 x가 1 커질 때마다 미분계수는 ${num(2 * p)}만큼 변합니다. 미분계수가 0인 x는 ${num(v, 3)}입니다.`, Math.abs(d(t)) < 1e-9 ? 'good' : '');
    };
    el.addEventListener('input', draw); draw();
  }

  // ---------- 경사하강법 ----------
  const TRIO = [[1, 1], [1, 3], [2, 4]]; // L(a) = 2a² - 8a + 26/3, L'(a) = 4a - 8, 최적의 a = 2
  const Lt = a => loss(TRIO, a), dL = a => 4 * a - 8;
  const walk = (a0, k, n) => { const p = [a0]; for (let i = 0; i < n && Math.abs(p[i]) < 1e6; i++) p.push(p[i] - k * dL(p[i])); return p; };
  function gdstep(el) {
    const $ = box(el, '한 걸음씩 내려가기', "세 점 (1, 1), (1, 3), (2, 4)의 손실함수는 L(a) = 2a² - 8a + 26/3이고 L'(a) = 4a - 8입니다. 다음 a의 값을 종이에 먼저 구하고 [한 걸음]을 누르세요.",
      `<div class="row"><label>초깃값 <input type="number" class="n-cell" step="0.5" value="0" data-a></label><label>학습률 k <input type="number" class="n-cell" step="0.05" min="0" value="0.1" data-k></label><button class="btn primary small" data-n="1">한 걸음</button><button class="btn small" data-n="100">|L'(a)| &lt; 0.01까지</button><button class="btn small" data-re>처음으로</button></div>${side('<div data-g></div>', '<div data-h></div>')}<div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let path, k;
    const start = () => { path = [Math.max(-50, Math.min(50, val($('[data-a]'))))]; k = Math.max(0, val($('[data-k]'))); };
    const draw = () => {
      const n = path.length - 1, a = path[n], done = Math.abs(dL(a)) < .01, big = Math.abs(a) >= 1e4, P = plane([-1, 5, 0, 24], 1, 4, '기울기 a', '손실함수 L(a)'), Q = plane([0, 3, 0, 8], 1, 2, 'x', 'y');
      $('[data-g]').innerHTML = P.svg(P.curve(Lt, '#94a3b8') + path.slice(1).map((v, i) => P.seg(path[i], Lt(path[i]), v, Lt(v), BLUE, 1.5, '4 4')).join('') + path.map((v, i) => P.dot(v, Lt(v), i === n ? RED : BLUE, i === n ? 8 : 5)).join(''), '손실함수의 그래프와 지나온 점');
      $('[data-h]').innerHTML = Q.svg(path.slice(-6, -1).map(v => Q.curve(x => v * x, '#93c5fd', 1.5)).join('') + Q.curve(x => a * x, RED) + TRIO.map(p => Q.dot(...p)).join(''), '세 점과 갱신되는 추세선');
      const rows = path.map((v, i) => [i ? `${i}회` : '초깃값', num(v, 5), num(dL(v), 5), num(Lt(v), 5)]);
      $('[data-t]').innerHTML = table(['갱신', 'a', "L'(a)", 'L(a)'], rows.length > 9 ? [...rows.slice(0, 4), ['…', '…', '…', '…'], ...rows.slice(-4)] : rows);
      $('[data-n="1"]').disabled = $('[data-n="100"]').disabled = done || big;
      const calc = n ? `${num(path[n - 1], 5)} - ${num(k, 3)} × ${num(dL(path[n - 1]), 5) < 0 ? `(${num(dL(path[n - 1]), 5)})` : num(dL(path[n - 1]), 5)} = ${num(a, 5)}\n` : '';
      say($('[data-o]'), calc + (done ? `${n}회 만에 기울기의 크기가 0.01보다 작아져 멈춥니다. 추세선은 f(x) = ${num(a, 5)}x입니다.${Math.abs(a - 2) > 1e-12 ? ' 정확한 값 2에 충분히 가깝지만 2는 아닙니다.' : ''}` : big ? '점점 멀어져 멈추지 않습니다. 학습률을 줄여 보세요.' : n >= 100 ? '100번을 갱신해도 멈추지 못했습니다. 학습률을 살펴보세요.' : `지금 기울기는 ${num(dL(a), 5)}입니다. ${dL(a) < 0 ? '음수이므로 a를 키워야' : '양수이므로 a를 줄여야'} 합니다.`), done ? 'good' : big || n >= 100 ? 'bad' : '');
    };
    el.addEventListener('input', () => { start(); draw(); });
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.n) { for (let i = 0; i < +d.n && Math.abs(dL(path[path.length - 1])) >= .01 && Math.abs(path[path.length - 1]) < 1e4; i++) path.push(path[path.length - 1] - k * dL(path[path.length - 1])); } else if ('re' in d) start(); else return; draw(); });
    start(); draw();
  }

  // ---------- 학습률 견주기 ----------
  function rate(el) {
    const K = [.02, .1, .25, .4, .5, .55];
    const kind = k => k < .06 ? '너무 느리다' : k < .25 ? '한쪽에서 다가간다' : k === .25 ? '한 번에 도착한다' : k < .5 ? '좌우로 오가며 다가간다' : k === .5 ? '제자리를 오간다' : '점점 멀어진다';
    const $ = box(el, '보폭을 바꾸면', "앞 실험실과 같은 손실함수 L(a) = 2a² - 8a + 26/3입니다. 초깃값 0에서 학습률만 바꾸어 10번 갱신합니다. 누르기 전에 어떤 길을 갈지 손가락으로 그려 보세요.",
      `<div class="row">${K.map(k => `<button class="btn small" data-k="${k}">k = ${k}</button>`).join('')}</div>${side('<div data-g></div>', '<div data-h></div>')}<div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let k = .1; const tried = new Set([.1]);
    const draw = () => {
      const p = walk(0, k, 10), P = plane([-4, 8, 0, 50], 2, 10, '기울기 a', '손실함수 L(a)'), Q = plane([0, 10, 0, 24], 1, 4, '갱신 횟수', '손실함수의 값');
      press(el, '[data-k]', b => +b.dataset.k === k);
      $('[data-g]').innerHTML = P.svg(P.curve(Lt, '#94a3b8') + p.slice(1).map((v, i) => P.seg(p[i], Lt(p[i]), v, Lt(v), BLUE, 1.5)).join('') + p.map((v, i) => P.dot(v, Lt(v), i ? BLUE : RED, i ? 5 : 7)).join(''), '손실함수 위에서 지나온 길. 빨간 점이 출발점');
      $('[data-h]').innerHTML = Q.svg(p.slice(1).map((v, i) => Q.seg(i, Lt(p[i]), i + 1, Lt(v), BLUE, 2.5)).join('') + p.map((v, i) => Q.dot(i, Lt(v), BLUE, 4)).join(''), '갱신 횟수에 따른 손실함수의 값');
      $('[data-t]').innerHTML = table(['학습률 k', '10회 갱신한 a', '손실함수의 값', '어떻게 움직이나'], K.filter(v => tried.has(v)).map(v => { const a = walk(0, v, 10)[10]; return [v === k ? `<b>${v}</b>` : v, num(a, 3), num(Lt(a), 3), kind(v)]; }));
      say($('[data-o]'), `k = ${k}: ${p.slice(0, 5).map(v => num(v, 3)).join(' → ')} → …\n${kind(k)}. 최적의 a는 2입니다.\n${tried.size < K.length ? '다른 학습률도 모두 눌러 표를 채워 보세요.' : '학습률이 얼마를 넘으면 멀어지기 시작하나요? 이 값은 손실함수마다 다릅니다.'}`, k >= .5 ? 'bad' : k < .06 ? '' : 'good');
    };
    el.addEventListener('click', e => { if (e.target.dataset.k) { k = +e.target.dataset.k; tried.add(k); draw(); } });
    draw();
  }

  // ---------- 연습 문제 ----------
  const list = p => p.map(([x, y]) => `(${x}, ${y})`).join(', ');
  const DRILL4 = {
    cond: () => {
      const n = pick([20, 25, 40, 50]), a = rnd(2, n / 5 - 1) * 5, r = pick([10, 20, 25]), b = rnd(1, Math.floor(r / 5)) * 5 - pick([0, 1]);
      return { kind: '조건이 있을 때의 확률', q: `안내 문자를 받은 ${n}명 가운데 ${a}명, 받지 않은 ${r}명 가운데 ${b}명이 행사에 왔습니다. 안내 문자를 받은 사람이 올 확률을 소수로 구하고, 행사에 온 사람은 모두 몇 명인지 쓰세요.`, ask: [['확률', +(a / n).toFixed(4)], ['온 사람', a + b]], why: `문자를 받은 ${n}명만 전체로 봅니다. ${a}/${n} = ${num(a / n, 4)}. 온 사람은 ${a} + ${b} = ${a + b}명이고, 온 사람 가운데 문자를 받은 비율은 ${a}/${a + b}로 앞의 확률과 다릅니다.` };
    },
    error: () => {
      const a = pick([-3, -2, 2, 3, 4]), x = rnd(2, 8), b = a < 0 ? rnd(25, 40) : rnd(1, 10), e = pick([-3, -2, -1, 1, 2, 3]), f = a * x + b;
      return { kind: '예측값과 오차', q: `추세선이 f(x) = ${a}x + ${b}이고, x = ${x}일 때 실제 측정값이 ${f + e}입니다. 예측값과 오차를 구하세요.`, ask: [['예측값', f], ['오차', e]], why: `f(${x}) = ${par(a)} × ${x} + ${b} = ${f}. 오차는 실제 측정값에서 예측값을 빼므로 ${f + e} - ${f} = ${e}입니다.` };
    },
    loss: () => {
      const a = rnd(1, 3), e = pick([[1, -1, 2], [2, -2, 1], [-1, 2, 2], [1, 1, -1], [3, 0, -3], [0, -2, 4], [2, 2, -1]]).map(v => v * pick([1, -1])), X = pick([[1, 2, 3], [2, 3, 4], [3, 4, 5]]), p = X.map((x, i) => [x + 2, a * (x + 2) + e[i]]), s = sum(e.map(v => v * v));
      return { kind: '손실함수의 값', q: `세 점 ${list(p)}와 추세선 f(x) = ${a}x가 있습니다. 오차의 제곱을 모두 더한 값과, 이를 점의 개수로 나눈 손실함수의 값을 구하세요. 나누어떨어지지 않으면 분수로 쓰세요.`, ask: [['제곱의 합', s], ['손실', s % 3 ? `${s}/3` : s / 3]], why: `오차는 차례로 ${e.map(v => v === 0 ? 0 : v).join(', ')}이고 제곱의 합은 ${e.map(v => v * v).join(' + ')} = ${s}입니다. 손실함수의 값은 ${s} ÷ 3${s % 3 ? '' : ` = ${s / 3}`}입니다.` };
    },
    best: () => {
      const m = rnd(2, 5), p = pick([1, 2, 3, 4]), r = rnd(1, 9), q = -2 * p * m, c = p * m * m + r;
      return { kind: '최적 추세선', q: `추세선 f(x) = ax의 손실함수가 L(a) = ${quadText(p, q, c, 'a')}입니다. 최적 추세선의 기울기 a와 손실함수의 최솟값을 구하세요.`, ask: [['a', m], ['최솟값', r]], why: `L(a) = ${p === 1 ? '' : p}(a - ${m})² + ${r}이므로 a = ${m}일 때 최솟값 ${r}입니다. 최적 추세선은 f(x) = ${m}x입니다.` };
    },
    deriv: () => {
      const p = pick([1, 2, 3, -1, -2]), q = pick([-7, -5, -4, -2, 1, 3, 6]), r = rnd(1, 9), t = rnd(-2, 4), d = 2 * p * t + q;
      return { kind: '이차함수의 미분계수', q: `이차함수 f(x) = ${quadText(p, q, r)}에 대하여 x = ${t}에서의 미분계수를 구하고, 이 점에서 오른쪽으로 조금 가면 함숫값이 커지는지 작아지는지 쓰세요. 변하는 방향이 없으면 "그대로"라고 쓰세요.`, ask: [["f'", d], ['함숫값', d > 0 ? '커진다' : d < 0 ? '작아진다' : '그대로']], why: `f'(${t}) = 2 × ${par(p)} × ${par(t)} + ${par(q)} = ${d}. ${d > 0 ? '양수이므로 커집니다.' : d < 0 ? '음수이므로 작아집니다.' : '0이므로 접선이 수평입니다.'}` };
    },
    descent: () => {
      const p = pick([1, 2, 3]), m = rnd(1, 5), q = -2 * p * m, c = p * m * m + rnd(1, 5), a = m + pick([-3, -2, 2, 3, 5]), k = pick([.1, .2]), d = 2 * p * a + q, b = +(a - k * d).toFixed(6);
      return { kind: '경사하강법', q: `손실함수 L(a) = ${quadText(p, q, c, 'a')}에서 초깃값이 ${a}, 학습률이 ${k}입니다. L'(${a})의 값과 1회 갱신한 a의 값을 구하세요.`, ask: [["L'", d], ['갱신한 a', b]], why: `L'(a) = ${2 * p}a - ${-q}이므로 L'(${a}) = ${d}. 갱신한 값은 ${a} - ${k} × ${par(d)} = ${b}입니다.` };
    }
  };
  const drill4 = el => drill(el, 'Ⅳ단원 연습 문제', '누를 때마다 숫자가 바뀌는 문제가 나옵니다. 조건이 있는 확률, 오차, 손실함수, 최적 추세선, 미분계수, 경사하강법의 차례로 돌아갑니다.', Object.values(DRILL4));

  Object.assign(window.INFO_LABS, { relfreq, condprob, recommend, unknown, fitline, rangefit, overfit, errsq, lossbowl, lossgrid, blind, secant, tangent, gdstep, rate, drill4 });
  window.INFO_LABS.helpers.graph = { plane, side, press, josa, BLUE, RED, GREEN, INK };
  window.INFO_LABS.helpers.DRILL4 = DRILL4;
  window.INFO_LABS.helpers.opt = { fit, loss, coef, best, walk, together, avgErr, MODELS, SEEN, FRESH, CUP, DRINK, RULER, SPROUT, WALK };
})();
