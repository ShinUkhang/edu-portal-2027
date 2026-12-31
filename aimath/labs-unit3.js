// 인공지능 수학 Ⅲ단원 실험실 — labs-unit1.js, labs-unit2.js 다음에 불러온다.
(() => {
  const { box, say, num, table, val, drill, rnd, pick } = window.INFO_LABS.helpers;
  const zeros = (h, w, v = 0) => Array.from({ length: h }, () => Array(w).fill(v)), copy = m => m.map(r => [...r]);
  const bits = s => s.trim().split(/\s+/).map(r => [...r].map(Number));
  const clip = v => Math.min(255, Math.max(0, Math.round(v))), T = m => m[0].map((_, j) => m.map(r => r[j]));
  const conv = (A, B, s = 1) => { const o = []; for (let i = 0; i + B.length <= A.length; i += s) { const r = []; for (let j = 0; j + B[0].length <= A[0].length; j += s) r.push(B.reduce((a, b, p) => a + b.reduce((c, x, q) => c + x * A[i + p][j + q], 0), 0)); o.push(r); } return o; };
  const matmul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const par = v => v < 0 ? `(${num(v)})` : num(v);
  const press = (el, sel, on) => el.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', on(b)));
  const setHtml = (node, html) => { const a = document.activeElement, k = node.contains(a) && a.dataset.p; node.innerHTML = html; if (k) node.querySelector(`[data-p="${k}"]`)?.focus(); };

  // ---------- 그림 조각 ----------
  const ink = g => g > 140 ? '#0f172a' : '#fff';
  // 행렬을 칸으로 그린다. bit이면 0은 검은색, 1은 흰색. key를 주면 누를 수 있는 칸이 된다.
  const grid = (m, { bit, key, on, name = '칸', text = v => v, bg } = {}) => `<div class="a-img" style="grid-template-columns:repeat(${m[0].length},minmax(0,34px))" role="group" aria-label="${name}">${m.map((r, i) => r.map((v, j) => {
    const g = bit ? v * 255 : v, st = `background:${bg ? bg(v) : `rgb(${g},${g},${g})`};color:${bg ? '#0f172a' : ink(g)}`, cls = on && on(i, j) ? ' class="on"' : '';
    return key ? `<button type="button" data-p="${key},${i},${j}" style="${st}"${cls} aria-label="${name} ${i + 1}행 ${j + 1}열, 값 ${v}">${text(v)}</button>` : `<span style="${st}"${cls}>${text(v)}</span>`;
  }).join('')).join('')}</div>`;
  const side = (...a) => `<div style="display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start;margin:12px 0">${a.map(([t, h]) => `<div style="max-width:100%;overflow-x:auto;padding:3px"><p style="margin:0 0 6px"><b>${t}</b></p>${h}</div>`).join('')}</div>`;
  const canvas = (k, label) => `<canvas data-${k} role="img" aria-label="${label}" style="width:240px;max-width:100%;height:auto;image-rendering:pixelated;border:1px solid #cbd5e1;border-radius:8px;display:block"></canvas>`;
  const paint = (cv, px) => {
    const h = px.length, w = px[0].length, c = cv.getContext('2d'); cv.width = w; cv.height = h;
    const d = c.createImageData(w, h);
    px.forEach((r, i) => r.forEach((p, j) => { const q = Array.isArray(p) ? p : [p, p, p]; d.data.set([clip(q[0]), clip(q[1]), clip(q[2]), 255], (i * w + j) * 4); }));
    c.putImageData(d, 0, 0);
  };
  // 수업용으로 그린 두 장면. x, y는 0과 1 사이이고 색 (r, g, b)를 돌려준다.
  const day = (x, y) => {
    if ((x - .78) ** 2 + (y - .2) ** 2 < .008) return [255, 214, 64];
    if (y > .74) return Math.abs(x - .5) < (y - .7) * .55 ? [214, 190, 150] : [96, 160, 72];
    if (x > .36 && x < .64 && y > .5) return x > .46 && x < .54 && y > .6 ? [112, 66, 40] : (x > .39 && x < .44 || x > .56 && x < .61) && y > .56 && y < .64 ? [250, 240, 170] : [214, 120, 88];
    if (y > .34 && y <= .5 && Math.abs(x - .5) < (y - .34) * 1.15) return [150, 48, 44];
    if (y > .42 + .3 * Math.abs(x - .16) || y > .5 + .35 * Math.abs(x - .88)) return [88, 122, 140];
    return [120 + 80 * y, 180 + 50 * y, 240];
  };
  const night = (x, y) => {
    if ((x - .24) ** 2 + (y - .22) ** 2 < .012 && (x - .285) ** 2 + (y - .2) ** 2 > .01) return [250, 244, 200];
    if (y > .8) return Math.sin(x * 40 + y * 60) > .8 ? [90, 120, 170] : [24, 44, 92];
    const k = Math.floor(x * 7), top = [.5, .36, .56, .28, .46, .6, .4][Math.min(6, k)], u = x * 7 - k;
    if (y > top) return u > .2 && u < .8 && (u * 5 % 1.6) < .8 && (y * 16 % 1) < .5 ? [250, 214, 96] : [44, 48, 72];
    return [14 + 30 * y, 18 + 34 * y, 60 + 70 * y];
  };
  const shot = (f, n) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => f((j + .5) / n, (i + .5) / n)));
  const gray = px => px.map(r => r.map(p => (p[0] + p[1] + p[2]) / 3));

  // ---------- 픽셀 그리기 ----------
  function pixeldraw(el) {
    const PIC = { 하트: '1111111 1001001 0000000 0000000 1000001 1100011 1110111', 화살표: '1110111 1100111 1000000 0000000 1000000 1100111 1110111', 우산: '1110111 1000001 0000000 1110111 1110111 1110101 1110001' };
    let A = bits(PIC.우산), hide = false;
    const $ = box(el, '픽셀로 그리고 행렬로 읽기', '칸을 누르면 검은색 0과 흰색 1이 바뀝니다. 그림을 가리고 행렬만 보여 주면 짝이 무슨 그림인지 맞힐 수 있을까요?',
      `<div class="row">${Object.keys(PIC).map(k => `<button class="btn small" data-k="${k}">${k}</button>`).join('')}<button class="btn small" data-new>모두 흰색</button><button class="btn small" data-hide aria-pressed="false">그림 가리기</button></div><div data-g></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const plain = `<div class="a-img" style="grid-template-columns:repeat(7,minmax(0,34px))">${A.flat().map(v => `<span style="background:#fff">${v}</span>`).join('')}</div>`;
      setHtml($('[data-g]'), side(...(hide ? [] : [['이미지', grid(A, { bit: 1, key: 'a', name: '이미지' })]]), ['7 × 7 행렬 A', plain]));
      const n = A.flat().filter(v => !v).length, sym = A.every((r, i) => r.every((v, j) => v === A[j][i]));
      $('[data-hide]').setAttribute('aria-pressed', hide);
      say($('[data-o]'), hide ? '행렬에서 0이 있는 칸만 종이에 색칠해 보세요. 다 그렸으면 [그림 가리기]를 다시 눌러 확인합니다.' : `검은 픽셀 ${n}개, 흰 픽셀 ${49 - n}개\n(3, 5) 성분은 위에서 셋째, 왼쪽에서 다섯째 칸이고 값은 ${A[2][4]}입니다.${sym ? '\n대각선에 대하여 대칭인 그림입니다.' : ''}`);
    };
    el.addEventListener('click', e => {
      const d = e.target.dataset;
      if (d.p) { const [, i, j] = d.p.split(','); A[i][j] = 1 - A[i][j]; } else if (d.k) { A = bits(PIC[d.k]); hide = false; } else if ('new' in d) { A = zeros(7, 7, 1); hide = false; } else if ('hide' in d) hide = !hide; else return;
      draw();
    });
    draw();
  }

  // ---------- 해상도 ----------
  function resolution(el) {
    const N = [4, 8, 16, 32, 64, 128];
    const $ = box(el, '해상도 바꾸기', '같은 장면을 픽셀 수를 달리해 나타냅니다. 무엇인지 알아볼 수 있는 가장 낮은 해상도를 찾아보세요.',
      `<div class="row"><label>해상도 <input type="range" min="0" max="5" value="1" data-n> <b data-nv></b></label></div>${canvas('c', '해상도에 따라 달라지는 풍경 그림')}<div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const n = N[$('[data-n]').value]; $('[data-nv]').textContent = `${n} × ${n}`; paint($('[data-c]'), shot(day, n));
      say($('[data-o]'), `픽셀은 ${n} × ${n} = ${(n * n).toLocaleString()}개, 컬러로 적으려면 수가 ${(n * n * 3).toLocaleString()}개 필요합니다.\n${n > 4 ? `가로와 세로가 각각 절반인 ${n / 2} × ${n / 2}보다 픽셀이 4배 많습니다.` : '한 단계 올리면 픽셀은 몇 배가 될까요?'}`);
    };
    el.addEventListener('input', draw); draw();
  }

  // ---------- 색 섞기 ----------
  function rgbmix(el) {
    const X = [[[255, 0, 0], [255, 255, 255], [30, 90, 200]], [[255, 200, 0], [120, 120, 120], [0, 0, 0]]], K = ['R', 'G', 'B'], KO = ['빨강', '초록', '파랑'];
    let at = [0, 0];
    const $ = box(el, '빛을 섞어 색 만들기', '바꿀 픽셀을 누르고 세 빛의 세기를 움직이세요. 아래의 세 행렬에서 같은 자리의 수가 함께 바뀝니다.',
      `<div data-g></div>${K.map((k, i) => `<div class="row"><label>${KO[i]}(${k}) <input type="range" min="0" max="255" data-c="${i}"> <b data-v="${i}"></b></label></div>`).join('')}<div class="row">${[['노랑', '255,255,0'], ['자홍', '255,0,255'], ['청록', '0,255,255'], ['주황', '255,120,0'], ['회색', '128,128,128']].map(([n, c]) => `<button class="btn small" data-s="${c}">${n}</button>`).join('')}</div><div data-m></div><div class="out" data-o aria-live="polite"></div>`);
    const tint = [v => `rgb(255,${255 - v * .55},${255 - v * .55})`, v => `rgb(${255 - v * .55},255,${255 - v * .55})`, v => `rgb(${255 - v * .55},${255 - v * .55},255)`];
    const draw = () => {
      const p = X[at[0]][at[1]];
      setHtml($('[data-g]'), `<div class="a-img" style="--w:3;grid-template-columns:repeat(3,72px)">${X.map((r, i) => r.map((c, j) => `<button type="button" data-p="x,${i},${j}" style="height:72px;background:rgb(${c})" class="${i === at[0] && j === at[1] ? 'on' : ''}" aria-label="${i + 1}행 ${j + 1}열, 색 ${c.join(', ')}"></button>`).join('')).join('')}</div>`);
      p.forEach((v, i) => { $(`[data-c="${i}"]`).value = v; $(`[data-v="${i}"]`).textContent = v; });
      $('[data-m]').innerHTML = side(...K.map((k, c) => [`행렬 ${k}`, grid(X.map(r => r.map(q => q[c])), { bg: tint[c], on: (i, j) => i === at[0] && j === at[1], name: `행렬 ${k}` })]));
      const same = p[0] === p[1] && p[1] === p[2];
      say($('[data-o]'), `${at[0] + 1}행 ${at[1] + 1}열의 색상 정보는 (${p.join(', ')})입니다.\n${same ? `세 수가 같으므로 ${p[0] === 0 ? '검은색' : p[0] === 255 ? '흰색' : '회색'}입니다.` : '세 수가 서로 다르므로 색이 보입니다. 세 수를 모두 같게 만들면 어떻게 될까요?'}`);
    };
    el.addEventListener('input', e => { if (e.target.dataset.c) { X[at[0]][at[1]][e.target.dataset.c] = +e.target.value; draw(); } });
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.p) at = d.p.split(',').slice(1).map(Number); else if (d.s) X[at[0]][at[1]] = d.s.split(',').map(Number); else return; draw(); });
    draw();
  }

  // ---------- 밝기 변환 ----------
  function brightness(el) {
    const src = shot(day, 72), A = [[10, 60, 100], [150, 200, 240]];
    const $ = box(el, '더해서 밝게, 곱해서 밝게', '한 가지 방법을 고르고 수를 바꾸어 보세요. [되돌리기]를 켜면 바꾼 이미지에 반대 계산을 합니다. 처음과 똑같아질까요?',
      `<div class="row"><button class="btn small" data-m="add">R + tJ</button><button class="btn small" data-m="mul">sR</button><label><span data-l></span> <input type="range" data-t aria-label="더하거나 곱할 수"> <b data-tv></b></label><label><input type="checkbox" data-b> 되돌리기</label></div>${side(['원본', canvas('c0', '원본 풍경')], ['<span data-n2></span>', canvas('c1', '밝기를 바꾼 풍경')])}<div data-g></div><div class="out" data-o aria-live="polite"></div>`);
    let mode = 'add';
    const setup = () => { const t = $('[data-t]'); [t.min, t.max, t.step, t.value] = mode === 'add' ? [-150, 150, 10, 60] : [.2, 3, .1, 1.5]; };
    const draw = () => {
      const t = +$('[data-t]').value, back = $('[data-b]').checked, add = mode === 'add';
      const go = v => clip(add ? v + t : v * t), f = v => back ? clip(add ? go(v) - t : go(v) / t) : go(v);
      press(el, '[data-m]', b => b.dataset.m === mode);
      $('[data-l]').textContent = add ? 't' : 's'; $('[data-tv]').textContent = num(t); $('[data-n2]').textContent = back ? '바꾼 뒤 되돌린 이미지' : '바꾼 이미지';
      paint($('[data-c0]'), src); paint($('[data-c1]'), src.map(r => r.map(p => p.map(f))));
      const cut = (i, j) => { const v = add ? A[i][j] + t : A[i][j] * t; return v > 255 || v < 0; }, B = A.map(r => r.map(f)), diff = (i, j) => B[i][j] !== A[i][j];
      $('[data-g]').innerHTML = side(['픽셀 여섯 개의 값', grid(A)], [back ? '되돌린 값' : '바꾼 값', grid(B, { on: back ? diff : cut })]);
      const nCut = A.flat().filter((_, k) => cut(Math.floor(k / 3), k % 3)).length, bad = B.flat().filter((v, k) => v !== A.flat()[k]).length;
      say($('[data-o]'), back ? (bad ? `파란 테두리의 ${bad}칸이 처음 값으로 돌아오지 못했습니다. ${nCut ? '0이나 255에서 잘렸을 때 원래 값을 잃었기 때문입니다.' : '정수로 반올림하면서 생긴 작은 차이입니다.'}` : '여섯 칸 모두 처음 값으로 돌아왔습니다. 잘리거나 반올림으로 달라진 칸이 없었기 때문입니다.') : `${(add ? t === 0 : t === 1) ? '변하지 않습니다.' : (add ? t > 0 : t > 1) ? '밝아집니다.' : '어두워집니다.'} ${nCut ? `파란 테두리의 ${nCut}칸은 0이나 255에서 잘렸습니다.` : '잘린 칸은 없습니다.'}\n${add ? '모든 칸이 같은 만큼 변합니다.' : '값이 큰 칸일수록 많이 변합니다.'} 두 방법에서 값이 10인 칸이 어떻게 다른지 견주어 보세요.`, back ? bad ? 'bad' : 'good' : '');
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { if (e.target.dataset.m) { mode = e.target.dataset.m; setup(); draw(); } });
    setup(); draw();
  }

  // ---------- 부분 밝기 ----------
  function partlight(el) {
    const src = shot(day, 72), M = zeros(4, 4, 1); M[2][1] = M[2][2] = 1.5;
    const $ = box(el, '원하는 곳만 밝게', '그림을 16구역으로 나누었습니다. 곱할 수를 고르고 T의 칸을 누르세요. 집만 밝게 하고 나머지는 어둡게 만들어 보세요.',
      `<div class="row"><b>칠할 수</b>${[0, .5, 1, 1.5, 2].map(v => `<button class="btn small" data-v="${v}">${v}</button>`).join('')}<button class="btn small" data-re>모두 1로</button></div><div data-g></div>${side(['R∘T, G∘T, B∘T로 만든 이미지', canvas('c', '구역마다 밝기를 바꾼 풍경')])}<div class="out" data-o aria-live="polite"></div>`);
    let v = 1.5;
    const draw = () => {
      press(el, '[data-v]', b => +b.dataset.v === v);
      setHtml($('[data-g]'), side(['행렬 T', grid(M, { key: 't', name: 'T', bg: x => x > 1 ? '#fef3c7' : x === 1 ? '#fff' : '#cbd5e1' })]));
      paint($('[data-c]'), src.map((r, i) => r.map((p, j) => p.map(c => c * M[Math.floor(i / 18)][Math.floor(j / 18)]))));
      const f = M.flat(), c = k => f.filter(k).length;
      say($('[data-o]'), `밝아진 구역 ${c(x => x > 1)}개, 그대로인 구역 ${c(x => x === 1)}개, 어두워진 구역 ${c(x => x < 1)}개\n실제로는 픽셀마다 곱할 수가 있어 T도 이미지와 같은 72 × 72 행렬입니다. 여기서는 18 × 18칸씩 같은 수를 썼습니다.`);
    };
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.p) { const [, i, j] = d.p.split(','); M[i][j] = v; } else if (d.v) v = +d.v; else if ('re' in d) M.forEach(r => r.fill(1)); else return; draw(); });
    draw();
  }

  // ---------- 흑백 변환 ----------
  function togray(el) {
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const $ = box(el, '다른 색, 같은 회색', '두 색을 골라 흑백으로 바꾸어 보세요. 서로 다른 두 색이 같은 회색이 되게 만들 수 있을까요?',
      `${side(['컬러', canvas('c0', '컬러 풍경')], ['세 행렬의 평균', canvas('c1', '흑백 풍경')])}<div class="row"><label>색 가 <input type="color" value="#e05a1e" data-a></label><label>색 나 <input type="color" value="#2878c8" data-b></label><button class="btn small" data-hint>같은 회색인 두 색 보기</button></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const px = shot(day, 72); paint($('[data-c0]'), px); paint($('[data-c1]'), gray(px));
    const sw = c => `<span style="display:inline-block;width:56px;height:26px;border:1px solid #94a3b8;border-radius:6px;background:rgb(${c})"></span>`;
    const draw = () => {
      const C = ['a', 'b'].map(k => hex($(`[data-${k}]`).value)), g = C.map(c => Math.round((c[0] + c[1] + c[2]) / 3));
      $('[data-t]').innerHTML = table(['', '색', '(r, g, b)', '평균', '흑백'], C.map((c, i) => [`<b>${'가나'[i]}</b>`, sw(c), `(${c.join(', ')})`, `(${c.join(' + ')}) ÷ 3 ≒ ${g[i]}`, sw([g[i], g[i], g[i]])]));
      const eq = g[0] === g[1], diff = String(C[0]) !== String(C[1]);
      say($('[data-o]'), eq && diff ? `서로 다른 색이 똑같이 (${g[0]}, ${g[0]}, ${g[0]})이 되었습니다. 이 회색만 보고 처음 색을 알아낼 수 있을까요?` : eq ? '두 색이 같습니다. 한쪽 색을 바꾸어 보세요.' : `두 회색의 차이는 ${Math.abs(g[0] - g[1])}입니다. 차이가 0이 되도록 색을 조절해 보세요.`, eq && diff ? 'good' : '');
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { if ('hint' in e.target.dataset) { $('[data-a]').value = '#c86400'; $('[data-b]').value = '#1e7896'; draw(); } });
    draw();
  }

  // ---------- 겹치기 ----------
  function overlap(el) {
    const X = shot(day, 72), Y = shot(night, 72), at = [44, 28];
    const $ = box(el, '낮이 밤으로 바뀌는 장면', 'X는 낮, Y는 밤입니다. 가중치 a를 1에서 0으로 천천히 옮겨 보세요. 표시한 픽셀 하나의 값도 함께 따라가 봅니다.',
      `<div class="row"><label>가중치 a <input type="range" min="0" max="1" step="0.05" value="0.7" data-a> <b data-av></b></label><button class="btn small" data-play>1에서 0으로 재생</button></div>${side(['aX + (1 - a)Y', canvas('c', '낮과 밤을 겹친 그림')])}<div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let timer;
    const draw = () => {
      const a = +$('[data-a]').value, b = 1 - a, x = X[at[0]][at[1]].map(Math.round), y = Y[at[0]][at[1]].map(Math.round);
      $('[data-av]').textContent = num(a); paint($('[data-c]'), X.map((r, i) => r.map((p, j) => p.map((c, k) => a * c + b * Y[i][j][k]))));
      $('[data-t]').innerHTML = table([`${at[0] + 1}행 ${at[1] + 1}열의 픽셀`, 'X', 'Y', `${num(a)}X + ${num(b)}Y`], ['R', 'G', 'B'].map((k, i) => [`<b>${k}</b>`, x[i], y[i], `${num(a)} × ${x[i]} + ${num(b)} × ${y[i]} ≒ <b>${clip(a * x[i] + b * y[i])}</b>`]));
      say($('[data-o]'), a === 1 ? 'X만 보입니다.' : a === 0 ? 'Y만 보입니다.' : Math.abs(a - .5) < .001 ? '두 이미지를 같은 비율로 섞었습니다. 그래도 어느 쪽이 더 눈에 띄는 곳이 있나요?' : `${a > .5 ? 'X' : 'Y'}가 더 선명하게 보입니다. 섞은 값은 언제나 두 값 사이에 있습니다.`);
    };
    const stop = () => { clearInterval(timer); timer = null; };
    el.addEventListener('input', () => { stop(); draw(); });
    el.addEventListener('click', e => {
      if (!('play' in e.target.dataset)) return;
      stop(); const s = $('[data-a]'); s.value = 1; draw();
      timer = setInterval(() => { if (!el.isConnected || +s.value <= 0) return stop(); s.value = +s.value - .05; draw(); }, 180);
    });
    draw();
  }

  // ---------- 골라 붙이기 ----------
  function cutpaste(el) {
    const A = bits('11111111 11000011 10111101 10100101 10111101 10111101 11000011 11111111'), B = bits('11111111 11111111 11011011 11111111 10111101 11000011 11111111 11111111');
    const n = 8, SET = { '위쪽 절반': i => i < 4, '왼쪽 절반': (i, j) => j < 4, '바둑판': (i, j) => (i + j) % 2 === 0, '모두 1': () => true, '모두 0': () => false };
    let P = zeros(n, n).map((r, i) => r.map((_, j) => +SET['왼쪽 절반'](i, j)));
    const $ = box(el, '0과 1로 골라 붙이기', '행렬 P의 칸을 누르면 0과 1이 바뀝니다. 1인 자리는 A에서, 0인 자리는 B에서 가져옵니다. 얼굴의 테두리는 A, 웃는 입은 B가 되도록 P를 만들어 보세요.',
      `<div class="row">${Object.keys(SET).map(k => `<button class="btn small" data-k="${k}">${k}</button>`).join('')}</div><div data-g></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const C = A.map((r, i) => r.map((v, j) => v * P[i][j] + B[i][j] * (1 - P[i][j])));
      setHtml($('[data-g]'), side(['이미지 A', grid(A, { bit: 1 })], ['이미지 B', grid(B, { bit: 1 })], ['행렬 P (누르는 곳)', grid(P, { key: 'p', name: 'P', bg: v => v ? '#bfdbfe' : '#fff' })], ['C = A∘P + B∘(J - P)', grid(C, { bit: 1 })]));
      const one = P.flat().filter(Boolean).length, i = 4, j = 1;
      const face = A.every((r, i) => r.every((v, j) => v || C[i][j] === 0)), mouth = B.every((r, i) => r.every((v, j) => v || C[i][j] === 0));
      say($('[data-o]'), `A에서 ${one}칸, B에서 ${64 - one}칸을 가져왔습니다.\n5행 2열: ${A[i][j]} × ${P[i][j]} + ${B[i][j]} × (1 - ${P[i][j]}) = ${C[i][j]}${face && mouth ? '\nA의 검은 칸과 B의 검은 칸이 모두 들어 있습니다.' : ''}`, face && mouth ? 'good' : '');
    };
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.p) { const [, i, j] = d.p.split(','); P[i][j] = 1 - P[i][j]; } else if (d.k) P = P.map((r, i) => r.map((_, j) => +SET[d.k](i, j))); else return; draw(); });
    draw();
  }

  // ---------- 전치행렬 ----------
  function transpose(el) {
    let A = bits('000000 011111 000111 011111'), view = 't';
    const $ = box(el, '행과 열을 바꾸면', '왼쪽 그림의 칸을 눌러 그림을 바꾸어 보세요. 전치한 것과 돌린 것은 어떻게 다를까요? 테두리를 친 칸이 어디로 가는지 따라가 보세요.',
      `<div class="row"><button class="btn small" data-m="t">전치</button><button class="btn small" data-m="tt">전치 두 번</button><button class="btn small" data-m="r">시계 방향으로 90° 돌리기</button></div><div data-g></div><div class="out" data-o aria-live="polite"></div>`);
    const NAME = { t: 'A의 전치행렬', tt: '전치를 두 번 한 행렬', r: '시계 방향으로 90° 돌린 그림' }, MOVE = { t: (i, j) => [j, i], tt: (i, j) => [i, j], r: (i, j) => [j, 3 - i] };
    const draw = () => {
      const B = view === 't' ? T(A) : view === 'tt' ? T(T(A)) : T(A).map(r => [...r].reverse()), s = [1, 4], e = MOVE[view](...s);
      press(el, '[data-m]', b => b.dataset.m === view);
      setHtml($('[data-g]'), side([`A (${A.length} × ${A[0].length} 행렬)`, grid(A, { bit: 1, key: 'a', name: 'A', on: (i, j) => i === s[0] && j === s[1] })], [`${NAME[view]} (${B.length} × ${B[0].length} 행렬)`, grid(B, { bit: 1, on: (i, j) => i === e[0] && j === e[1] })]));
      const c = MOVE[view](0, 0);
      say($('[data-o]'), `(${s[0] + 1}, ${s[1] + 1}) 성분이 (${e[0] + 1}, ${e[1] + 1}) 성분으로 갔습니다. 왼쪽 위 (1, 1) 성분은 ${c[0] || c[1] ? `(${c[0] + 1}, ${c[1] + 1})로 옮겨집니다` : '제자리에 있습니다'}.\n${view === 't' ? '첫째 행이 첫째 열이 되었습니다. 왼쪽 위에서 시작하는 대각선으로 접은 모양입니다.' : view === 'tt' ? '처음 그림과 같습니다. 전치는 잃는 것이 없는 변환입니다.' : '전치한 뒤 좌우를 뒤집으면 이 그림이 됩니다. 전치만 한 그림과 견주어 보세요.'}`);
    };
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.p) { const [, i, j] = d.p.split(','); A[i][j] = 1 - A[i][j]; } else if (d.m) view = d.m; else return; draw(); });
    draw();
  }

  // ---------- 손글씨와 해밍 거리 ----------
  const DIGIT = { 0: bits('110011 101101 101101 101101 101101 110011'), 1: bits('110111 100111 110111 110111 110111 100011'), 7: bits('100001 111101 111011 110111 110111 110111') };
  const ham = (a, b) => a.flat().filter((v, i) => v !== b.flat()[i]).length;
  function handwriting(el) {
    const START = bits('110111 110111 110111 110111 110111 110111');
    let D = copy(START);
    const $ = box(el, '해밍 거리로 숫자 맞히기', '왼쪽에 숫자를 써 보세요. 숫자 0, 1, 7의 본보기와 다른 칸을 세어 가장 적은 숫자를 답으로 고릅니다. 맞혔으면 한 칸 밀어 보세요.',
      `<div class="row"><b>본보기 불러오기</b>${Object.keys(DIGIT).map(k => `<button class="btn small" data-k="${k}">${k}</button>`).join('')}<button class="btn small" data-m="1">오른쪽으로 밀기</button><button class="btn small" data-m="-1">왼쪽으로 밀기</button><button class="btn small" data-new>모두 지우기</button></div><div data-g></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const h = Object.entries(DIGIT).map(([k, m]) => [k, ham(D, m)]), min = Math.min(...h.map(x => x[1])), win = h.filter(x => x[1] === min).map(x => x[0]);
      setHtml($('[data-g]'), side(['내가 쓴 숫자 D', grid(D, { bit: 1, key: 'd', name: 'D' })], ...h.map(([k, d]) => [`본보기 ${k}: H(D, ${k}) = ${win.includes(k) ? `<mark>${d}</mark>` : d}`, grid(DIGIT[k], { bit: 1, on: (i, j) => DIGIT[k][i][j] !== D[i][j] })])));
      say($('[data-o]'), `파란 테두리는 D와 다른 칸입니다.\n${min === 0 ? `본보기 ${win[0]}과 똑같습니다. 이제 한 칸 밀어 보세요. 사람 눈에는 같은 숫자인데 답도 같을까요?` : win.length > 1 ? `${win.join('과 ')}까지의 거리가 ${min}으로 같아 하나로 정할 수 없습니다.` : `거리가 ${min}으로 가장 작은 ${win[0]}으로 분류합니다. 이 답이 맞나요?`}`);
    };
    el.addEventListener('click', e => {
      const d = e.target.dataset;
      if (d.p) { const [, i, j] = d.p.split(','); D[i][j] = 1 - D[i][j]; } else if (d.k) D = copy(DIGIT[d.k]); else if (d.m) D = D.map(r => d.m === '1' ? [1, ...r.slice(0, -1)] : [...r.slice(1), 1]); else if ('new' in d) D = zeros(6, 6, 1); else return;
      draw();
    });
    draw();
  }

  // ---------- 층 하나의 계산 ----------
  function layer(el) {
    const X = [1, 0, 2], W = [[3, 1], [4, 2], [-1, 5]];
    const inp = (k, v, n) => `<input type="number" class="n-cell" min="-99" max="99" value="${v}" data-c="${k}" aria-label="${n}">`;
    const $ = box(el, '화살표와 행렬 잇기', '다음 층의 동그라미를 고르면 그리로 들어가는 화살표와 W의 열이 함께 표시됩니다. 수를 바꾸어 XW를 구해 보세요.',
      `<div class="row"><button class="btn small" data-j="0">y₁로 들어가는 계산</button><button class="btn small" data-j="1">y₂로 들어가는 계산</button></div><div class="cat-wrap"><svg viewBox="0 0 410 300" class="s-map" style="width:100%;min-width:0;max-width:520px" role="img" aria-label="앞 층의 동그라미 세 개와 다음 층의 동그라미 두 개를 이은 그림"><g data-g></g></svg></div>${side(['X (1 × 3)', table(['x₁', 'x₂', 'x₃'], [X.map((v, i) => inp('x' + i, v, `x ${i + 1}`))])], ['W (3 × 2)', `<div data-w>${table(['', 'y₁로', 'y₂로'], W.map((r, i) => [`<b>x${'₁₂₃'[i]}에서</b>`, ...r.map((v, j) => inp(`w${i}${j}`, v, `W의 ${i + 1}행 ${j + 1}열`))]))}</div>`])}<div class="out" data-o aria-live="polite"></div>`);
    let at = 0;
    const draw = () => {
      const g = k => Math.max(-99, Math.min(99, val($(`[data-c="${k}"]`)))), x = X.map((_, i) => g('x' + i)), w = W.map((r, i) => r.map((_, j) => g(`w${i}${j}`))), y = matmul([x], w)[0];
      const px = i => 55 + i * 95, py = j => 100 + j * 100;
      const line = (i, j) => `<path d="M94 ${px(i)}L310 ${py(j)}" class="${j === at ? 'hot' : 'cold'}"/>`;
      $('[data-g]').innerHTML = [0, 1, 2].map(i => line(i, 1 - at)).join('') + [0, 1, 2].map(i => line(i, at) + `<g><rect x="136" y="${px(i) + (py(at) - px(i)) * .306 - 15}" width="48" height="26" rx="6" fill="#fff" stroke="#1d4ed8"/><text x="160" y="${px(i) + (py(at) - px(i)) * .306 + 4}">${num(w[i][at])}</text></g>`).join('') +
        x.map((v, i) => `<circle cx="66" cy="${px(i)}" r="28" fill="#dcfce7" stroke="#15803d" stroke-width="2"/><text x="66" y="${px(i) + 5}">${num(v)}</text><text x="18" y="${px(i) + 5}">x${'₁₂₃'[i]}</text>`).join('') +
        y.map((v, j) => `<circle cx="340" cy="${py(j)}" r="30" fill="${j === at ? '#dbeafe' : '#f1f5f9'}" stroke="#1d4ed8" stroke-width="2"/><text x="340" y="${py(j) + 5}">${num(v)}</text><text x="390" y="${py(j) + 5}">y${'₁₂'[j]}</text>`).join('');
      press(el, '[data-j]', b => +b.dataset.j === at);
      el.querySelectorAll('[data-w] tr').forEach(r => [...r.children].forEach((c, k) => { c.style.background = k === at + 1 ? '#dbeafe' : ''; }));
      say($('[data-o]'), `y${'₁₂'[at]} = ${x.map((v, i) => `${par(v)} × ${par(w[i][at])}`).join(' + ')} = ${num(y[at])}\nXW = (${y.map(v => num(v)).join(', ')})이고 1 × 3 행렬과 3 × 2 행렬의 곱이라 1 × 2 행렬입니다.`);
    };
    el.addEventListener('input', draw); el.addEventListener('click', e => { if (e.target.dataset.j) { at = +e.target.dataset.j; draw(); } }); draw();
  }

  // ---------- 합성곱 ----------
  function convolve(el) {
    const A = [[1, 0, 2, 1, 0], [2, 1, 0, 3, 1], [0, 1, 1, 0, 2], [1, 3, 0, 1, 0], [0, 1, 2, 0, 1]], B = [[1, 0], [0, 1]];
    const $ = box(el, '창을 옮기며 곱해 더하기', '파란 테두리가 지금 계산하는 곳입니다. 답을 먼저 구하고 [다음 자리]를 누르세요. B의 수와 옮기는 칸 수도 바꿀 수 있습니다.',
      `<div class="row"><b>옮기는 칸 수</b><button class="btn small" data-s="1">1칸</button><button class="btn small" data-s="2">2칸</button><button class="btn primary small" data-go>다음 자리</button><button class="btn small" data-all>모두 구하기</button><button class="btn small" data-re>처음부터</button></div><div class="row"><b>필터 B</b>${B.map((r, p) => r.map((v, q) => `<input type="number" min="-9" max="9" value="${v}" data-b="${p}${q}" aria-label="B의 ${p + 1}행 ${q + 1}열" class="n-cell">`).join('')).join('<span>/</span>')}</div><div data-g></div><div class="out" data-o aria-live="polite"></div>`);
    let step = 1, k = 0;
    const draw = () => {
      const b = B.map((r, p) => r.map((_, q) => Math.max(-9, Math.min(9, Math.round(val($(`[data-b="${p}${q}"]`))))))), C = conv(A, b, step), w = C[0].length, total = C.length * w;
      k = Math.min(k, total); const i = Math.floor(Math.min(k, total - 1) / w), j = Math.min(k, total - 1) % w, done = k >= total, y = i * step, x = j * step;
      press(el, '[data-s]', t => +t.dataset.s === step); $('[data-go]').disabled = done;
      $('[data-g]').innerHTML = side(['이미지 A (5 × 5)', grid(A, { bg: v => `hsl(215 40% ${98 - v * 9}%)`, on: (r, c) => !done && r >= y && r < y + 2 && c >= x && c < x + 2 })], ['필터 B', grid(b, { bg: () => '#fef3c7' })], [`A⊛B (${C.length} × ${w})`, grid(C.map((r, p) => r.map((v, q) => p * w + q < k ? v : '?')), { bg: v => v === '?' ? '#f1f5f9' : '#dcfce7', on: (p, q) => !done && p === i && q === j })]);
      const expr = b.flatMap((r, p) => r.map((v, q) => `${A[y + p][x + q]} × ${par(v)}`)).join(' + ');
      say($('[data-o]'), done ? `모두 구했습니다. ${step === 1 ? '한 칸씩 옮기면 5 - 2 + 1 = 4이므로 4 × 4 행렬입니다. 두 칸씩 옮기면 크기가 어떻게 될까요?' : '두 칸씩 옮기면 창이 한 줄에 두 번 놓여 2 × 2 행렬입니다. 한 번도 계산에 쓰이지 않은 행과 열을 찾아보세요.'}` : `(${i + 1}, ${j + 1}) 성분: ${expr} = ?\n${k ? `바로 앞의 답은 ${C[Math.floor((k - 1) / w)][(k - 1) % w]}이었습니다.` : 'B의 0과 곱하는 칸은 계산하지 않아도 됩니다.'}`, done ? 'good' : '');
    };
    el.addEventListener('input', () => { k = 0; draw(); });
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.s) { step = +d.s; k = 0; } else if ('go' in d) k++; else if ('all' in d) k = 99; else if ('re' in d) k = 0; else return; draw(); });
    draw();
  }

  // ---------- 필터 ----------
  function filterlab(el) {
    const F = { 부드럽게: [[1, 1, 1], [1, 1, 1], [1, 1, 1], 9], 선명하게: [[-1, -1, -1], [-1, 9, -1], [-1, -1, -1], 1], '세로 경계선': [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1], 1], '가로 경계선': [[-1, -2, -1], [0, 0, 0], [1, 2, 1], 1], 모서리: [[2, 0, -2], [0, 0, 0], [-2, 0, 2], 1], 그대로: [[0, 0, 0], [0, 1, 0], [0, 0, 0], 1] };
    const src = { 풍경: gray(shot(day, 96)), 밤: gray(shot(night, 96)) }; let pic = '풍경';
    const $ = box(el, '필터가 찾는 것', '필터를 고르기 전에 그림이 어떻게 바뀔지 말해 보세요. 수를 직접 고치면 나만의 필터가 됩니다.',
      `<div class="row">${Object.keys(src).map(k => `<button class="btn small" data-i="${k}">${k}</button>`).join('')}</div><div class="row">${Object.keys(F).map(k => `<button class="btn small" data-k="${k}">${k}</button>`).join('')}</div>${side(['필터', `<div class="a-img" style="grid-template-columns:repeat(3,62px)">${Array.from({ length: 9 }, (_, i) => `<input type="number" class="n-cell" min="-20" max="20" data-c="${i}" aria-label="필터의 ${Math.floor(i / 3) + 1}행 ${i % 3 + 1}열">`).join('')}</div><p style="margin:6px 0"><label>나누는 수 <input type="number" class="n-cell" min="1" max="99" data-c="9"></label></p>`], ['원본 (96 × 96)', canvas('c0', '흑백 원본')], ['합성곱 결과 (94 × 94)', canvas('c1', '필터를 쓴 결과')])}<div class="out" data-o aria-live="polite"></div>`);
    const load = k => { F[k].flat().forEach((v, i) => { $(`[data-c="${i}"]`).value = v; }); };
    const draw = () => {
      const v = Array.from({ length: 10 }, (_, i) => val($(`[data-c="${i}"]`))), d = v[9] || 1, B = [0, 3, 6].map(i => v.slice(i, i + 3).map(x => x / d)), sum = B.flat().reduce((a, b) => a + b, 0), R = conv(src[pic], B);
      const now = Object.keys(F).find(k => F[k].flat().every((x, i) => x === (i === 9 ? d : v[i])));
      paint($('[data-c0]'), src[pic]); paint($('[data-c1]'), R);
      press(el, '[data-i]', b => b.dataset.i === pic); press(el, '[data-k]', b => b.dataset.k === now);
      const flat = R.flat(), neg = Math.round(flat.filter(x => x < -.5).length / flat.length * 100);
      say($('[data-o]'), `필터의 성분을 모두 더하면 ${num(sum)}입니다. 값이 모두 100인 고른 곳에서는 결과가 ${num(100 * sum)}이 됩니다.\n${Math.abs(sum) < 1e-9 ? '합이 0이라 고른 곳은 검게 되고 변하는 곳만 남습니다.' : Math.abs(sum - 1) < 1e-9 ? '합이 1이라 고른 곳의 밝기는 그대로입니다.' : '합이 1이 아니어서 전체 밝기도 달라집니다.'}${neg ? `\n결과의 ${neg}%는 0보다 작아 검은색으로 잘렸습니다. 밝은 곳에서 어두운 곳으로 바뀌는 경계가 여기에 숨어 있습니다.` : ''}`);
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { const d = e.target.dataset; if (d.k) load(d.k); else if (d.i) pic = d.i; else return; draw(); });
    load('세로 경계선'); draw();
  }

  // ---------- 단원 마무리 연습 문제 ----------
  // 문제에 행렬을 넣을 때 쓴다. 왼쪽과 오른쪽에 괄호 모양의 선을 그린다.
  const show = (name, m) => `<span style="display:inline-flex;align-items:center;gap:6px;margin:6px 18px 6px 0"><b>${name} =</b><span style="display:inline-grid;grid-template-columns:repeat(${m[0].length},auto);gap:2px 14px;border:solid #334155;border-width:0 2px;border-radius:8px;padding:4px 10px;text-align:right">${m.flat().map(v => `<span>${v}</span>`).join('')}</span></span>`;
  const rows = m => m.map((r, i) => `${i + 1}행 (${r.join(', ')})`).join(', ');
  const DRILL3 = {
    bright: () => {
      const t = rnd(3, 9) * 10, a = rnd(26 - t / 10, 25) * 10, b = rnd(1, 12) * 10;
      return { kind: '밝기 변환', q: `흑백 이미지에 ${t}J를 더해 밝게 했습니다. 처음 값이 ${b}, ${a}인 두 픽셀은 바뀐 이미지에서 얼마가 될까요?`, ask: [[`${b}인 픽셀`, clip(b + t)], [`${a}인 픽셀`, clip(a + t)]], why: `${b} + ${t} = ${b + t}, ${a} + ${t} = ${a + t}. 255보다 큰 값은 255로 씁니다.` };
    },
    gray: () => {
      const g = rnd(6, 18) * 10, p = rnd(1, 5) * 10, q = rnd(1, 5) * 10, c = [g + p, g + q - p, g - q].sort(() => Math.random() - .5);
      return { kind: '흑백 변환', q: `색상 정보가 (${c.join(', ')})인 픽셀을 세 수의 평균으로 흑백으로 바꾸면 픽셀값은 얼마일까요?`, ask: [['픽셀값', g]], why: `(${c.join(' + ')}) ÷ 3 = ${g}이고, 바뀐 색은 (${g}, ${g}, ${g})입니다.` };
    },
    blend: () => {
      const a = rnd(1, 9), x = rnd(1, 25) * 10, y = rnd(1, 25) * 10, v = (a * x + (10 - a) * y) / 10;
      return { kind: '겹치기', q: `같은 자리의 픽셀값이 X는 ${x}, Y는 ${y}입니다. X의 가중치가 ${a / 10}일 때 aX + (1 - a)Y의 값을 구하세요.`, ask: [['값', v]], why: `${a / 10} × ${x} + ${(10 - a) / 10} × ${y} = ${v}` };
    },
    hamming: () => {
      const A = zeros(3, 4).map(r => r.map(() => rnd(0, 1))), B = A.map(r => r.map(v => Math.random() < .35 ? 1 - v : v));
      return { kind: '해밍 거리', q: `두 행렬의 해밍 거리 H(A, B)를 구하세요.\n${show('A', A)}${show('B', B)}`, ask: [['H(A, B)', ham(A, B)]], why: `행마다 다른 칸이 ${A.map((r, i) => r.filter((v, j) => v !== B[i][j]).length).join('개, ')}개이므로 모두 ${ham(A, B)}개입니다.` };
    },
    product: () => {
      const X = [[rnd(1, 4), rnd(0, 3), rnd(1, 3)]], W = zeros(3, 2).map(r => r.map(() => rnd(-2, 4))), y = matmul(X, W)[0];
      return { kind: '행렬의 곱셈', q: `XW = (y₁, y₂)일 때 y₁과 y₂를 구하세요.\n${show('X', X)}${show('W', W)}`, ask: [['y₁', y[0]], ['y₂', y[1]]], why: y.map((v, j) => `y${'₁₂'[j]} = ${X[0].map((x, i) => `${x} × ${par(W[i][j])}`).join(' + ')} = ${v}`).join('\n') };
    },
    conv: () => {
      const A = zeros(3, 3).map(r => r.map(() => rnd(0, 4))), B = pick([[[1, 0], [0, 1]], [[0, 1], [1, 0]], [[1, 1], [0, 1]], [[1, -1], [1, -1]], [[2, 0], [0, 1]]]), C = conv(A, B);
      return { kind: '합성곱', q: `창을 한 칸씩 옮기며 A⊛B를 구하세요.\n${show('A', A)}${show('B', B)}`, ask: C.flatMap((r, i) => r.map((v, j) => [`(${i + 1}, ${j + 1})`, v])), why: `A⊛B는 ${rows(C)}입니다. 겹친 네 칸끼리 곱해 모두 더합니다.` };
    }
  };
  const drill3 = el => drill(el, 'Ⅲ단원 연습 문제', '누를 때마다 숫자가 바뀌는 문제가 나옵니다. 밝기, 흑백, 겹치기, 해밍 거리, 행렬의 곱셈, 합성곱의 차례로 돌아갑니다.', Object.values(DRILL3));

  Object.assign(window.INFO_LABS, { pixeldraw, resolution, rgbmix, brightness, partlight, togray, overlap, cutpaste, transpose, handwriting, layer, convolve, filterlab, drill3 });
  window.INFO_LABS.helpers.image = { conv, matmul, ham, DIGIT, DRILL3, grid, setHtml, tiles: side };
})();
