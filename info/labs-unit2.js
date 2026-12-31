// 2단원 실험실 — labs.js 다음에 불러온다.
(() => {
  const { box, say, classify, planner } = window.INFO_LABS.helpers;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const letters = s => s.toUpperCase().replace(/[^A-Z]/g, '');
  const num = (n, d = 2) => String(+n.toFixed(d));
  const ratio = (a, b) => num(a / b);

  // ---------- 압축 ----------
  const rleEncode = s => (s.match(/(.)\1*/g) || []).map(r => r[0] + r.length).join('');
  function rle(el) {
    const $ = box(el, '런 길이 부호화', '영문자를 넣으면 이어지는 횟수로 압축합니다. 글자와 숫자 하나를 각각 1바이트로 계산합니다. 압축비가 1보다 작아지는 문자열을 찾아보세요.',
      `<div class="row"><input type="text" value="AAADDBOOOO" maxlength="60" aria-label="압축할 영문자" style="flex:1;min-width:200px"></div><div class="row">${['NOOOOOOOOOO', 'YEEEEEAH', 'HURRAY'].map(w => `<button class="btn small" data-w="${w}">${w}</button>`).join('')}</div><div class="out" data-o aria-live="polite"></div>`);
    const run = () => {
      const s = letters($('input').value);
      if (!s) return say($('[data-o]'), '영문자를 입력하세요.', 'bad');
      const c = rleEncode(s), r = s.length / c.length;
      say($('[data-o]'), `압축 전: ${s} (${s.length}바이트)\n압축 후: ${c} (${c.length}바이트)\n압축비: ${s.length} ÷ ${c.length} = ${ratio(s.length, c.length)}\n` + (r > 1 ? '크기가 줄었습니다.' : r === 1 ? '크기가 그대로입니다.' : '오히려 커졌습니다. 이어지는 글자가 적기 때문입니다.'), r > 1 ? 'good' : r < 1 ? 'bad' : '');
    };
    $('input').addEventListener('input', run);
    el.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => { $('input').value = b.dataset.w; run(); }));
    run();
  }

  function huffCodes(s) {
    const seen = [...new Set(s)], f = Object.fromEntries(seen.map(c => [c, [...s].filter(x => x === c).length]));
    let q = seen.map(c => ({ n: f[c], c })).sort((a, b) => b.n - a.n);
    if (q.length === 1) return { f, seen, codes: { [seen[0]]: '0' } };
    while (q.length > 1) { // 가장 작은 둘을 묶고, 정렬 순서가 앞인 쪽에 0을 준다
      const r = q.pop(), l = q.pop(), m = { n: l.n + r.n, l, r };
      let i = q.findIndex(x => x.n < m.n); if (i < 0) i = q.length;
      q.splice(i, 0, m);
    }
    const codes = {};
    (function walk(t, p) { if (t.c) codes[t.c] = p; else { walk(t.l, p + '0'); walk(t.r, p + '1'); } })(q[0], '');
    return { f, seen, codes };
  }
  function huffman(el) {
    const $ = box(el, '허프만 부호화', '자주 나오는 글자에 짧은 부호를 줍니다. 트리를 손으로 먼저 그린 뒤 비교하세요. 0과 1의 자리는 달라도 전체 비트 수가 같으면 맞습니다.',
      `<div class="row"><input type="text" value="AAADDBOOOO" maxlength="60" aria-label="부호화할 영문자" style="flex:1;min-width:200px"></div><div class="table-wrap" data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const run = () => {
      const s = letters($('input').value);
      if (!s) { $('[data-t]').innerHTML = ''; return say($('[data-o]'), '영문자를 입력하세요.', 'bad'); }
      const { f, seen, codes } = huffCodes(s), w = seen.length.toString(2).length;
      const dict = Object.fromEntries(seen.map((c, i) => [c, (i + 1).toString(2).padStart(w, '0')]));
      $('[data-t]').innerHTML = `<table><tr><th>글자</th><th>나온 횟수</th><th>사전 코드</th><th>허프만 부호</th></tr>${[...seen].sort((a, b) => f[b] - f[a]).map(c => `<tr><td>${c}</td><td>${f[c]}</td><td>${dict[c]}</td><td>${codes[c]}</td></tr>`).join('')}</table>`;
      const h = [...s].map(c => codes[c]).join('');
      say($('[data-o]'), `원본: ${s.length}글자 × 8비트 = ${s.length * 8}비트\n사전 압축: ${s.length * w}비트, 압축비 ${ratio(8, w)}\n허프만: ${h}\n→ ${h.length}비트, 압축비 ${ratio(s.length * 8, h.length)}\n(부호표를 저장하는 공간은 뺀 값입니다.)`);
    };
    $('input').addEventListener('input', run);
    run();
  }

  function lossy(el) {
    const W = 480, H = 360, NAMES = ['빨강', '초록', '파랑'];
    const pic = (k, label, cap) => `<figure style="flex:1 1 240px;max-width:${W}px;margin:0"><canvas width="${W}" height="${H}" ${k} style="width:100%;cursor:crosshair" role="img" aria-label="${label}"></canvas><figcaption>${cap}</figcaption></figure>`;
    const $ = box(el, '색 단계를 줄이면', '사진의 한 점은 빨강, 초록, 파랑의 밝기로 저장합니다. 단계는 색 하나의 밝기를 가장 어두운 0부터 가장 밝은 값까지 몇 칸으로 나누는지를 뜻합니다. 몇 단계부터 차이가 눈에 띄나요?',
      `<div class="row"><label>색마다 <select data-s><option value="256">256 (원본)</option><option>64</option><option selected>16</option><option>8</option><option>4</option><option>2</option></select> 단계</label></div>
       <div class="row" style="align-items:flex-start">${pic('data-a', '원본 학교 사진', '원본 (256단계)')}${pic('data-b', '단계를 줄인 학교 사진', '단계를 줄인 사진')}</div>
       <p style="margin:12px 0 4px"><b>빨강 하나만 보면</b> 위는 256단계, 아래는 고른 단계입니다.</p>
       <canvas width="512" height="56" data-r style="width:100%;height:56px" role="img" aria-label="빨강의 밝기 단계 비교"></canvas>
       <p style="margin:12px 0 4px"><b>동그라미 친 점의 색</b> 사진을 누르면 다른 점을 볼 수 있습니다.</p>
       <div class="table-wrap" data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const a = $('[data-a]').getContext('2d', { willReadFrequently: true }), b = $('[data-b]').getContext('2d'), r = $('[data-r]').getContext('2d');
    let src = null, px = 150, py = 200;
    const level = (v, n) => Math.floor(v * n / 256), back = (k, n) => Math.round(k * 255 / (n - 1));
    const ring = c => [['#000', 5], ['#fff', 2.5]].forEach(([color, w]) => { c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.arc(px, py, 10, 0, 7); c.stroke(); });
    const run = () => {
      if (!src) return;
      const n = +$('[data-s]').value, bits = Math.log2(n), out = b.createImageData(W, H);
      for (let i = 0; i < src.data.length; i++) out.data[i] = i % 4 === 3 ? 255 : back(level(src.data[i], n), n);
      a.putImageData(src, 0, 0); b.putImageData(out, 0, 0); ring(a); ring(b);
      for (let x = 0; x < 512; x++) {
        const v = x >> 1;
        r.fillStyle = `rgb(${v},0,0)`; r.fillRect(x, 0, 1, 26);
        r.fillStyle = `rgb(${back(level(v, n), n)},0,0)`; r.fillRect(x, 30, 1, 26);
      }
      const at = (py * W + px) * 4, was = [0, 1, 2].map(i => src.data[at + i]), now = was.map(v => back(level(v, n), n));
      const chip = c => `<span style="display:inline-block;width:1.6em;height:1.1em;vertical-align:middle;border:1px solid #64748b;background:rgb(${c})"></span>`;
      $('[data-t]').innerHTML = `<table><tr><th>색</th><th>원래 값 ${chip(was)}</th><th>몇 번 단계 (0~${n - 1})</th><th>저장하는 ${bits}비트</th><th>다시 볼 때 값 ${chip(now)}</th></tr>${NAMES.map((name, i) => { const k = level(was[i], n); return `<tr><td>${name}</td><td>${was[i]}</td><td>${k}</td><td>${k.toString(2).padStart(bits, '0')}</td><td>${now[i]}</td></tr>`; }).join('')}</table>`;
      const full = W * H * 3, small = full * bits / 8;
      say($('[data-o]'), `${n}단계 = 2의 ${bits}제곱 → 한 색에 ${bits}비트, 한 점에 ${bits} × 3 = ${bits * 3}비트\n만들 수 있는 색: ${n} × ${n} × ${n} = ${(n ** 3).toLocaleString()}가지\n크기: ${full.toLocaleString()}바이트 → ${small.toLocaleString()}바이트, 압축비 8 ÷ ${bits} = ${ratio(8, bits)}\n` + (n === 256 ? '원본과 같습니다. 단계를 줄여 보세요.' : `원래 값 ${256 / n}개가 한 단계로 묶입니다. 묶인 값은 서로 구별할 수 없어 원본으로 되돌릴 수 없습니다.`));
    };
    ['[data-a]', '[data-b]'].forEach(k => $(k).addEventListener('click', e => {
      const q = e.currentTarget.getBoundingClientRect();
      px = Math.min(W - 1, Math.max(0, Math.floor((e.clientX - q.left) * W / q.width)));
      py = Math.min(H - 1, Math.max(0, Math.floor((e.clientY - q.top) * H / q.height)));
      run();
    }));
    $('[data-s]').addEventListener('change', run);
    const img = new Image();
    img.onload = () => { a.drawImage(img, 0, 0, W, H); src = a.getImageData(0, 0, W, H); run(); };
    img.onerror = () => say($('[data-o]'), '사진을 불러오지 못했습니다. 페이지를 새로 고치세요.', 'bad');
    img.src = window.PHOTO_SCHOOL || '';
    if (!window.PHOTO_SCHOOL) img.onerror();
  }
  function frame(el) {
    const $ = box(el, '바뀐 칸만 저장하기', '영상은 사진(장면)을 여러 장 이어 놓은 것입니다. 공(●)이 한 장면마다 오른쪽으로 한 칸씩 갑니다. 한 장면은 25칸이고, 한 칸을 저장하는 데 10바이트가 듭니다.',
      `<div class="row"><label>장면 수 <input type="number" min="2" max="60" value="3" data-n></label><label>움직이는 공 <select data-k>${[0, 1, 2, 3, 4, 5].map(k => `<option${k === 1 ? ' selected' : ''}>${k}</option>`).join('')}</select> 개</label><label><input type="checkbox" data-c> 카메라도 움직임</label></div>
       <p class="fr-h"><b>① 화면에 보이는 장면</b> 모두 저장하면 장면마다 25칸을 다 저장합니다.</p><div class="fr" data-a></div>
       <p class="fr-h"><b>② 바뀐 칸만 저장</b> 첫 장면은 통째로, 다음부터는 앞 장면과 달라진 칸만 저장합니다. 점선 칸은 앞 장면을 그대로 씁니다.</p><div class="fr" data-g></div>
       <div class="out" data-o aria-live="polite"></div>`);
    const run = () => {
      const n = +$('[data-n]').value, k = +$('[data-k]').value, cam = $('[data-c]').checked;
      if (!Number.isInteger(n) || n < 2 || n > 60) { $('[data-a]').innerHTML = $('[data-g]').innerHTML = ''; return say($('[data-o]'), '장면 수는 2부터 60까지의 정수로 입력하세요.', 'bad'); }
      const ch = cam ? 25 : 2 * k, all = 250 * n, diff = 250 + (n - 1) * ch * 10, show = Math.min(n, 4);
      const scene = (j, part) => { // j번째 장면(0부터). part면 앞 장면과 달라진 칸만 남긴다
        const cells = Array.from({ length: 25 }, (_, i) => {
          const r = Math.floor(i / 5), c = i % 5, ball = r < k && c === j, left = r < k && c === j - 1;
          if (part && j && !cam && !ball && !left) return '<span class="keep"></span>';
          return `<span class="${(c + (cam ? j : 0)) % 2 ? 'b' : ''}${part && j ? ' new' : ''}">${ball ? '●' : ''}</span>`;
        }).join('');
        const count = part && j ? ch : 25;
        return `<figure><figcaption>장면 ${j + 1}</figcaption><div class="frame" role="img" aria-label="장면 ${j + 1}, 저장하는 칸 ${count}개">${cells}</div><p>${count}칸 × 10<br><b>${count * 10}바이트</b></p></figure>`;
      };
      const more = n > show ? `<p class="fr-more">… 장면 ${n}까지<br>같은 방법</p>` : '';
      $('[data-a]').innerHTML = Array.from({ length: show }, (_, j) => scene(j, false)).join('') + more;
      $('[data-g]').innerHTML = Array.from({ length: show }, (_, j) => scene(j, true)).join('') + more;
      const sum = (x, y) => n <= 4 ? [x, ...Array(n - 1).fill(y)].join(' + ') : `${x} + ${y} × ${n - 1}장`;
      say($('[data-o]'), `① 모두 저장: ${sum(250, 250)} = ${all.toLocaleString()}바이트\n② 바뀐 칸만 저장: ${sum(250, ch * 10)} = ${diff.toLocaleString()}바이트\n압축비: ${all.toLocaleString()} ÷ ${diff.toLocaleString()} = ${ratio(all, diff)}\n`
        + (cam ? '카메라가 움직이면 배경까지 모든 칸이 바뀌어 하나도 줄지 않습니다.' : k ? `공 하나가 움직이면 공이 떠난 칸과 도착한 칸, 2칸이 바뀝니다. 공이 ${k}개이므로 장면마다 2 × ${k} = ${ch}칸입니다.` : '움직이는 것이 없으면 첫 장면만 저장하면 됩니다.'), cam ? 'bad' : 'good');
    };
    el.addEventListener('input', run);
    run();
  }

  // ---------- 암호 ----------
  const shift = (s, k) => s.toUpperCase().replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 260) % 26 + 65));
  function caesar(el) {
    const AZ = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], mod = n => (n % 26 + 26) % 26;
    const row = (k, name) => `<div class="cz-row" data-${k} role="group" aria-label="${name} 알파벳">${AZ.map((c, i) => `<button type="button" data-i="${i}" aria-label="${name} ${c}">${c}<small></small></button>`).join('')}</div>`;
    const $ = box(el, '카이사르 암호 만들고 깨기', '알파벳을 누르면 짝이 되는 글자를 화살표로 보여 줍니다. 평문 줄을 누르면 암호화, 암호문 줄을 누르면 복호화입니다. 키를 바꾸며 화살표가 어떻게 달라지는지 보세요.',
      `<div class="row"><input type="text" value="SEE YOU AT LUNCH" maxlength="60" aria-label="문장" style="flex:1;min-width:200px"><label>키 <input type="number" min="1" max="25" value="3" data-k></label></div><div class="row"><button class="btn primary small" data-e>암호화</button><button class="btn small" data-d>복호화</button><button class="btn small" data-b>모든 키로 풀어 보기</button></div>
       <div class="cz"><b class="cz-lp">평문</b>${row('p', '평문')}<svg data-w aria-hidden="true"></svg>${row('c', '암호문')}<b class="cz-lc">암호문</b></div>
       <p class="cz-say" data-t aria-live="polite"></p><div class="cz-text" data-s role="group" aria-label="문장의 글자 짝"></div><div class="out" data-o aria-live="polite"></div>`);
    let mode = 1, dir = 1, at = 18; // at: 화살표가 출발하는 글자의 번호, dir: 1이면 암호화
    const key = () => { const k = +$('[data-k]').value; return Number.isInteger(k) && k >= 1 && k <= 25 ? k : 0; };
    const text = () => $('input[type=text]').value;

    const arrow = () => {
      const svg = $('[data-w]'), r = svg.getBoundingClientRect(), k = key(), w = r.width, h = r.height;
      if (!w || !k) { svg.innerHTML = ''; return; }
      const tall = matchMedia('(max-width: 700px)').matches, step = (tall ? h : w) / 26, end = tall ? w : h;
      const line = from => { // from: 출발 칸. 끝을 넘으면 26칸 옮긴 선을 하나 더 그려 반대쪽에서 이어지게 한다
        const p = (i, d) => tall ? [d, (i + .5) * step] : [(i + .5) * step, d];
        const [x1, y1] = p(from, dir > 0 ? 3 : end - 3), [x2, y2] = p(from + dir * k, dir > 0 ? end - 3 : 3);
        const n = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / n, uy = (y2 - y1) / n, bx = x2 - ux * 15, by = y2 - uy * 15;
        return `<line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}"/><polygon points="${x2},${y2} ${bx - uy * 8},${by + ux * 8} ${bx + uy * 8},${by - ux * 8}"/>`;
      };
      const to = at + dir * k;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.innerHTML = line(at) + (to > 25 || to < 0 ? line(at - dir * 26) : '');
    };

    const draw = () => {
      const k = key(), to = mod(at + dir * k), p = dir > 0 ? at : to, c = dir > 0 ? to : at;
      [['p', p, dir < 0], ['c', c, dir > 0]].forEach(([name, on, arrive]) => el.querySelectorAll(`[data-${name}] button`).forEach((b, i) => {
        const n = mod(dir * (i - at)), pass = k && arrive && n <= k; // 도착하는 줄에서 몇 칸째인지 센다
        b.className = (k && i === on ? 'on' : pass ? 'pass' : '');
        b.setAttribute('aria-pressed', !!k && i === on);
        b.lastChild.textContent = pass ? n : '';
      }));
      $('[data-t]').innerHTML = k ? `<b class="${dir > 0 ? 'p' : 'c'}">${AZ[at]}</b> → <b class="${dir > 0 ? 'c' : 'p'}">${AZ[to]}</b> ${dir > 0 ? '암호화: 뒤로' : '복호화: 앞으로'} ${k}칸 갑니다.${at + dir * k > 25 ? ' Z 다음은 다시 A입니다.' : at + dir * k < 0 ? ' A 앞은 다시 Z입니다.' : ''}` : '';
      const s = text().toUpperCase();
      $('[data-s]').innerHTML = k ? [...s].map(ch => {
        const i = AZ.indexOf(ch);
        if (i < 0) return `<span class="cz-gap">${esc(ch)}</span>`;
        const a = mode > 0 ? i : mod(i - k), b = mod(a + k);
        return `<button type="button" data-from="${i}" class="${a === p ? 'on' : ''}" aria-label="평문 ${AZ[a]}, 암호문 ${AZ[b]}"><span>${AZ[a]}</span><i>${mode > 0 ? '↓' : '↑'}</i><span>${AZ[b]}</span></button>`;
      }).join('') : '';
      arrow();
    };

    const go = () => {
      const k = key();
      draw();
      if (!k) return say($('[data-o]'), '키는 1부터 25까지의 정수입니다.', 'bad');
      if (!/[A-Za-z]/.test(text())) return say($('[data-o]'), '영문 문장을 입력하세요.', 'bad');
      say($('[data-o]'), `${mode > 0 ? '암호문' : '평문'}: ${shift(text(), mode * k)}`, 'good');
    };
    const start = m => { mode = dir = m; const f = letters(text())[0]; if (f) at = AZ.indexOf(f); go(); };
    $('[data-p]').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { dir = 1; at = +b.dataset.i; draw(); } });
    $('[data-c]').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { dir = -1; at = +b.dataset.i; draw(); } });
    $('[data-s]').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const n = [...$('[data-s]').children].indexOf(b);
      dir = mode; at = +b.dataset.from; draw();
      $('[data-s]').children[n].focus({ preventScroll: true });
    });
    $('[data-e]').addEventListener('click', () => start(1));
    $('[data-d]').addEventListener('click', () => start(-1));
    $('[data-k]').addEventListener('input', go);
    $('input[type=text]').addEventListener('input', go);
    $('[data-b]').addEventListener('click', () => say($('[data-o]'), '위 문장을 암호문으로 보고 25개 키를 모두 해 본 결과입니다. 읽히는 줄을 찾으세요.\n' + Array.from({ length: 25 }, (_, i) => `키 ${i + 1}: ${shift(text(), -(i + 1))}`).join('\n')));
    if (window.ResizeObserver) new ResizeObserver(arrow).observe($('.cz'));
    start(1);
  }

  const permute = (s, key, dec) => {
    const n = key.length, out = [];
    for (let i = 0; i < s.length; i += n) {
      const part = [...s.slice(i, i + n)], order = key.filter(k => k <= part.length); // 마지막 묶음이 짧으면 있는 자리만 쓴다
      const r = [];
      order.forEach((k, j) => { if (dec) r[k - 1] = part[j]; else r[j] = part[k - 1]; });
      out.push(r.join(''));
    }
    return out;
  };
  function transpose(el) {
    const $ = box(el, '전치 암호', '키의 길이만큼 글자를 묶고 순서를 바꿉니다. 키 312는 "셋째, 첫째, 둘째 글자 순서로 적기"입니다. 빈칸은 뺍니다.',
      `<div class="row"><input type="text" value="ROMA AT SIX" maxlength="60" data-s aria-label="문장" style="flex:1;min-width:200px"><label>키 <input type="text" value="312" maxlength="8" data-k style="width:110px"></label></div><div class="row"><button class="btn primary small" data-e>암호화</button><button class="btn small" data-d>복호화</button></div><div class="out" data-o aria-live="polite"></div>`);
    const go = dec => {
      const s = $('[data-s]').value.replace(/\s/g, ''), key = [...$('[data-k]').value.trim()].map(Number);
      if (!s) return say($('[data-o]'), '문장을 입력하세요.', 'bad');
      if (key.length < 2 || [...key].sort((a, b) => a - b).some((k, i) => k !== i + 1)) return say($('[data-o]'), '키는 1부터 차례대로 한 번씩 쓴 숫자여야 합니다. 예: 312, 4213', 'bad');
      const r = permute(s, key, dec);
      say($('[data-o]'), `${dec ? '평문' : '암호문'}: ${r.join('')}\n묶음별: ${r.join(' | ')}`, 'good');
    };
    $('[data-e]').addEventListener('click', () => go(false));
    $('[data-d]').addEventListener('click', () => go(true));
    go(false);
  }

  function hash(el) {
    const $ = box(el, '해시값 비교하기', '두 글을 SHA-256으로 바꿔 비교합니다. 실제로 쓰는 비밀번호는 넣지 마세요.',
      `<div class="row"><input type="text" value="이 글은 원본입니다." data-a aria-label="첫 번째 글" style="flex:1;min-width:220px"></div><div class="row"><input type="text" value="이 글은 원본입니다" data-b aria-label="두 번째 글" style="flex:1;min-width:220px"></div><div class="out" data-o aria-live="polite" style="font-family:var(--mono);font-size:.84rem"></div>`);
    if (!window.crypto || !crypto.subtle) return say($('[data-o]'), '이 주소에서는 해시를 계산할 수 없습니다. https 주소로 열어 주세요.', 'bad');
    const sha = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');
    let turn = 0;
    const run = async () => {
      const t = ++turn, [a, b] = await Promise.all([sha($('[data-a]').value), sha($('[data-b]').value)]);
      if (t !== turn) return;
      const d = [...a].filter((c, i) => c !== b[i]).length;
      say($('[data-o]'), `첫째: ${a}\n둘째: ${b}\n` + (d ? `64자리 중 ${d}자리가 다릅니다.` : '두 글이 같아 해시값도 같습니다.'), d ? '' : 'good');
    };
    el.addEventListener('input', run);
    run();
  }

  const crypto_ = el => classify(el, '어떤 암호화를 쓸까?', '상황에 알맞은 암호화 방식을 고르세요.',
    [['쇼핑몰이 회원의 비밀번호를 저장한다', 'H'], ['나와 짝이 정한 암호로 한글 문서를 잠근다', 'S'], ['계약서를 내가 보냈다는 것을 증명한다', 'A'], ['내려받은 파일이 바뀌지 않았는지 검사한다', 'H'], ['처음 연락하는 사람에게 그 사람의 공개키로 비밀을 보낸다', 'A'], ['은행 서버와 OTP 기기가 같은 비밀키를 나눠 갖는다', 'S']],
    { H: '단방향', S: '대칭', A: '비대칭' }, '모두 맞았습니다. 되돌려야 하는지, 키를 미리 나눌 수 있는지로 설명해 보세요.', '원래 내용을 되돌려야 하는지, 같은 키를 미리 나눌 수 있는지 따져 보세요.');

  function keycount(el) {
    const $ = box(el, '키가 몇 개 필요할까?', '모든 사람이 서로 비밀 대화를 하려고 합니다. 사람 수를 바꾸며 필요한 키의 수를 비교하세요.',
      `<div class="row"><label>사람 수 <input type="number" min="2" max="100000" value="5" data-n></label></div><div class="out" data-o aria-live="polite"></div>`);
    const run = () => {
      const n = +$('[data-n]').value;
      if (!Number.isInteger(n) || n < 2 || n > 100000) return say($('[data-o]'), '2부터 100000까지의 정수를 입력하세요.', 'bad');
      say($('[data-o]'), `대칭: 두 사람마다 키 1개 → ${n} × ${n - 1} ÷ 2 = ${(n * (n - 1) / 2).toLocaleString()}개\n비대칭: 한 사람마다 공개키와 개인키 → ${n} × 2 = ${(2 * n).toLocaleString()}개`);
    };
    el.addEventListener('input', run);
    run();
  }

  // ---------- 데이터 ----------
  const collect = el => classify(el, '어떻게 모을까?', '질문에 답하기에 가장 알맞은 수집 방법을 고르세요.',
    [['지난 20년 동안 우리 도시의 강수량', 'P'], ['우리 반 학생의 하루 스마트폰 사용 시간', 'D'], ['우리 교실의 시간대별 이산화탄소 농도', 'D'], ['전국 초등학교의 위치', 'P'], ['허용된 뉴스 사이트에서 매일 바뀌는 기사 제목', 'W']],
    { P: '공공 데이터', W: '웹 크롤링', D: '직접 수집' }, '모두 맞았습니다. 각각 출처, 허용 여부, 동의 중 무엇을 확인해야 하는지도 말해 보세요.', '이미 공공 기관이 공개한 자료인지, 우리만 잴 수 있는 자료인지 생각해 보세요.');

  function clean(el) {
    const rows = [[1, 7], [2, 6.5], [3, null], [4, 8], [5, 7], [6, 72], [7, 6], [8, 7], [2, 6.5], [9, 7.5]];
    const $ = box(el, '전처리에 따라 결과가 바뀐다', '학생 9명의 수면 시간을 적은 연습용 가상 데이터입니다. 이상한 곳을 먼저 찾고, 처리 방법을 바꿔 보세요.',
      `<div class="row"><label><input type="checkbox" data-d> 겹친 행 지우기</label><label>72시간은 <select data-o1><option value="keep">그대로 두기</option><option value="drop">제외하기</option><option value="fix">7.2로 고치기</option></select></label><label>빈값은 <select data-m><option value="skip">제외하기</option><option value="mean">평균으로 채우기</option></select></label></div><div class="table-wrap"><table data-t></table></div><div class="out" data-o aria-live="polite"></div>`);
    const run = () => {
      let r = rows.map(([id, v], i) => ({ id, v, note: '', dup: i === 8 }));
      if ($('[data-d]').checked) r.forEach(x => { if (x.dup) x.note = '지움(중복)'; });
      const o = $('[data-o1]').value;
      r.forEach(x => { if (x.v === 72) { if (o === 'drop') x.note = '제외(이상치)'; if (o === 'fix') { x.v = 7.2; x.fixed = '고침(72 → 7.2)'; } } });
      const use = () => r.filter(x => !x.note && x.v !== null);
      const avg = a => a.reduce((s, x) => s + x.v, 0) / a.length;
      const hole = r.find(x => x.v === null);
      if ($('[data-m]').value === 'mean') { hole.v = avg(use()); hole.fixed = '평균으로 채움'; } else hole.note = '제외(결측치)';
      const u = use(), s = u.map(x => x.v).sort((a, b) => a - b), m = s.length >> 1, med = s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
      $('[data-t]').innerHTML = `<tr><th>학생 번호</th><th>수면 시간</th><th>처리</th></tr>${r.map(x => `<tr${x.note ? ' style="color:#64748b;text-decoration:line-through"' : ''}><td>${x.id}</td><td>${x.v === null ? '(빈값)' : num(x.v)}</td><td>${x.note || x.fixed || ''}</td></tr>`).join('')}`;
      say($('[data-o]'), `분석에 쓴 값: ${u.length}개\n평균: ${num(avg(u))}시간\n중앙값: ${num(med)}시간` + (o === 'fix' ? '\n7.2는 추측입니다. 응답자에게 확인하지 않았다면 고쳤다고 단정할 수 없습니다.' : ''), avg(u) > 12 ? 'bad' : '');
    };
    el.addEventListener('input', run);
    run();
  }

  // 그래프: 한 가지 색만 쓰고, 값은 말풍선(title)과 표로도 확인할 수 있다
  const MIN = [10, 12, 15, 15, 18, 20, 20, 22, 25, 25, 28, 30, 30, 32, 35, 35, 38, 40, 42, 45];
  const KCAL = [62, 70, 95, 88, 120, 118, 140, 150, 160, 175, 190, 205, 195, 230, 240, 260, 255, 290, 300, 330];
  const GROUP = [...'AABABABABBABABABBABB'], KIND = ['달리기', '걷기', '걷기', '줄넘기', '걷기', '달리기', '걷기', '자전거', '걷기', '달리기', '걷기', '자전거', '달리기', '걷기', '달리기', '자전거', '걷기', '달리기', '줄넘기', '달리기'];
  const X0 = 56, X1 = 580, Y0 = 250, Y1 = 20;
  const svg = (label, xName, yName, max, step, inner) => {
    let g = '';
    for (let v = 0; v <= max; v += step) { const y = Y0 - (Y0 - Y1) * v / max; g += `<line x1="${X0}" x2="${X1}" y1="${y}" y2="${y}" stroke="#e2e8f0"/><text x="${X0 - 8}" y="${y + 5}" text-anchor="end">${v}</text>`; }
    return `<svg viewBox="0 0 600 310" class="chart" role="img" aria-label="${label}">${g}${inner}<text x="${(X0 + X1) / 2}" y="302" text-anchor="middle">${xName}</text><text x="6" y="12">${yName}</text></svg>`;
  };
  const yOf = (v, max) => Y0 - (Y0 - Y1) * v / max;
  const bar = (x, w, v, max, tip) => { const y = yOf(v, max), h = Y0 - y, r = Math.min(4, h); return v ? `<path d="M${x} ${Y0}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${Y0}Z" fill="#2563eb"><title>${tip}</title></path><text x="${x + w / 2}" y="${y - 5}" text-anchor="middle">${v}</text>` : ''; };
  const quart = a => { const s = [...a].sort((x, y) => x - y), q = p => { const i = (s.length - 1) * p, f = Math.floor(i); return s[f] + (s[Math.min(f + 1, s.length - 1)] - s[f]) * (i - f); }; return [s[0], q(.25), q(.5), q(.75), s[s.length - 1]]; };
  const DRAW = {
    scatter: () => { const px = m => X0 + (X1 - X0) * m / 50; return svg('운동 시간과 열량의 산점도', '운동 시간(분)', '열량(kcal)', 350, 50, [0, 10, 20, 30, 40, 50].map(m => `<text x="${px(m)}" y="${Y0 + 20}" text-anchor="middle">${m}</text>`).join('') + MIN.map((m, i) => `<circle cx="${px(m)}" cy="${yOf(KCAL[i], 350)}" r="6" fill="#2563eb" stroke="#fff" stroke-width="2"><title>${m}분, ${KCAL[i]}kcal</title></circle>`).join('')); },
    hist: () => { const c = Array(7).fill(0); KCAL.forEach(v => c[Math.floor(v / 50)]++); const w = (X1 - X0) / 7; return svg('열량의 히스토그램', '열량(kcal)', '인원(명)', 6, 1, c.map((n, i) => bar(X0 + i * w + 1, w - 2, n, 6, `${i * 50} 이상 ${i * 50 + 50} 미만: ${n}명`)).join('') + Array.from({ length: 8 }, (_, i) => `<text x="${X0 + i * w}" y="${Y0 + 20}" text-anchor="middle">${i * 50}</text>`).join('')); },
    box: () => svg('반별 열량의 박스 플롯', '반', '열량(kcal)', 350, 50, ['A', 'B'].map((g, i) => { const [a, b, c, d, e] = quart(KCAL.filter((_, j) => GROUP[j] === g)), x = 200 + i * 230, y = v => yOf(v, 350); return `<g><title>${g}반: 최솟값 ${a}, 중앙값 ${num(c, 1)}, 최댓값 ${e}</title><line x1="${x}" x2="${x}" y1="${y(a)}" y2="${y(e)}" stroke="#1e3a8a" stroke-width="2"/><rect x="${x - 45}" y="${y(d)}" width="90" height="${y(b) - y(d)}" rx="4" fill="#bfdbfe" stroke="#1e3a8a" stroke-width="2"/><line x1="${x - 45}" x2="${x + 45}" y1="${y(c)}" y2="${y(c)}" stroke="#1e3a8a" stroke-width="4"/></g><text x="${x + 54}" y="${y(c) + 5}">중앙값 ${num(c, 1)}</text><text x="${x}" y="${Y0 + 20}" text-anchor="middle">${g}반</text>`; }).join('')),
    bar: () => { const k = [...new Set(KIND)].map(n => [n, KIND.filter(x => x === n).length]).sort((a, b) => b[1] - a[1]), w = (X1 - X0) / k.length; return svg('운동 종류별 인원 막대그래프', '운동 종류', '인원(명)', 10, 2, k.map(([n, v], i) => bar(X0 + i * w + w / 2 - 30, 60, v, 10, `${n}: ${v}명`) + `<text x="${X0 + i * w + w / 2}" y="${Y0 + 20}" text-anchor="middle">${n}</text>`).join('')); }
  };
  function chart(el) {
    const names = { scatter: '산점도', hist: '히스토그램', box: '박스 플롯', bar: '막대그래프' };
    const qs = [['운동 시간이 길수록 열량을 더 많이 쓸까?', 'scatter', '두 수치가 함께 변하는지 점의 흐름으로 볼 수 있습니다.'], ['열량을 얼마쯤 쓴 학생이 가장 많을까?', 'hist', '구간별 인원으로 어디에 몰려 있는지 볼 수 있습니다.'], ['A반과 B반의 열량 분포는 어떻게 다를까?', 'box', '반별 중앙값과 퍼진 정도를 나란히 비교할 수 있습니다.'], ['어떤 운동을 한 학생이 가장 많을까?', 'bar', '항목별 인원을 막대의 길이로 비교할 수 있습니다.']];
    const show = { scatter: '두 수치의 관계', hist: '열량 구간별 인원', box: '반별 열량 분포', bar: '운동 종류별 인원' };
    const $ = box(el, '질문에 맞는 그래프 고르기', '학생 20명의 운동 기록(연습용 가상 데이터)입니다. 질문을 고르고 알맞은 그래프를 찾아보세요. 점이나 막대에 마우스를 올리면 값이 보입니다.',
      `<div class="row"><label>질문 <select data-q style="max-width:100%">${qs.map((q, i) => `<option value="${i}">${q[0]}</option>`).join('')}</select></label></div><div class="row">${Object.entries(names).map(([k, n]) => `<button class="btn small" data-c="${k}">${n}</button>`).join('')}</div><div data-p></div><div class="out" data-o aria-live="polite">그래프를 하나 골라 보세요.</div><details><summary>데이터 표 보기</summary><div class="table-wrap"><table><tr><th>학생</th><th>반</th><th>운동</th><th>시간(분)</th><th>열량(kcal)</th></tr>${MIN.map((m, i) => `<tr><td>${i + 1}</td><td>${GROUP[i]}</td><td>${KIND[i]}</td><td>${m}</td><td>${KCAL[i]}</td></tr>`).join('')}</table></div></details>`);
    $('[data-q]').addEventListener('change', () => { $('[data-p]').innerHTML = ''; say($('[data-o]'), '그래프를 하나 골라 보세요.'); });
    el.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => {
      const [, want, why] = qs[$('[data-q]').value], k = b.dataset.c, ok = k === want;
      $('[data-p]').innerHTML = DRAW[k]();
      say($('[data-o]'), ok ? `알맞은 그래프입니다. ${why}` : `${names[k]}에서 볼 수 있는 것: ${show[k]}. 이 질문의 답이 바로 보이나요? 다른 그래프도 골라 보세요.`, ok ? 'good' : '');
    }));
  }

  function axis(el) {
    const $ = box(el, '축의 시작값 바꾸기', '두 반의 행사 참여율(연습용 가상 데이터)입니다. 값은 그대로 두고 세로축의 시작값만 바꿔 보세요.',
      `<div class="row"><label>세로축 시작 <input type="range" min="0" max="50" step="5" value="0" data-s> <b data-v></b></label></div><div data-p></div><div class="out" data-o aria-live="polite"></div>`);
    const run = () => {
      const s = +$('[data-s]').value, top = 60, v = [['1반', 52], ['2반', 55]], y = x => Y0 - (Y0 - Y1) * (x - s) / (top - s);
      $('[data-v]').textContent = s + '%';
      const ticks = Array.from({ length: 6 }, (_, i) => s + (top - s) * i / 5);
      $('[data-p]').innerHTML = `<svg viewBox="0 0 600 310" class="chart" role="img" aria-label="세로축이 ${s}%에서 시작하는 참여율 막대그래프">${ticks.map(t => `<line x1="${X0}" x2="${X1}" y1="${y(t)}" y2="${y(t)}" stroke="#e2e8f0"/><text x="${X0 - 8}" y="${y(t) + 5}" text-anchor="end">${num(t, 0)}</text>`).join('')}${v.map(([n, x], i) => { const cx = 210 + i * 220; return `<path d="M${cx - 40} ${Y0}V${y(x) + 4}Q${cx - 40} ${y(x)} ${cx - 36} ${y(x)}H${cx + 36}Q${cx + 40} ${y(x)} ${cx + 40} ${y(x) + 4}V${Y0}Z" fill="#2563eb"><title>${n}: ${x}%</title></path><text x="${cx}" y="${y(x) - 6}" text-anchor="middle">${x}%</text><text x="${cx}" y="${Y0 + 20}" text-anchor="middle">${n}</text>`; }).join('')}<text x="6" y="12">참여율(%)</text></svg>`;
      const r = (55 - s) / (52 - s);
      say($('[data-o]'), `실제 차이: 3%p (55 ÷ 52 = 약 1.06배)\n막대 길이로 보이는 차이: 약 ${num(r)}배` + (s ? '\n값은 같은데 차이가 더 커 보입니다.' : ''), s >= 40 ? 'bad' : '');
    };
    $('[data-s]').addEventListener('input', run);
    run();
  }

  const planner2 = el => planner(el, 'info-planner2-v1', '데이터 분석 설계 도우미', [['질문', '데이터로 답할 수 있는 질문인가요?'], ['데이터와 출처', '이름, 제공 기관, 기준일을 적으세요.'], ['전처리 기록', '무엇을 왜 지우거나 고쳤나요?'], ['시각화', '어떤 그래프를 골랐고, 왜 알맞은가요?'], ['알게 된 사실', '그래프에서 바로 읽을 수 있는 것만 쓰세요.'], ['예방 제안', '앞의 사실과 어떻게 이어지나요?'], ['한계와 윤리', '데이터가 말해 주지 않는 것, 개인 정보 문제를 쓰세요.']]);

  Object.assign(window.INFO_LABS, { rle, huffman, lossy, frame, caesar, transpose, hash, crypto: crypto_, keycount, collect, clean, chart, axis, planner2, test2: { rleEncode, huffCodes, shift, permute, quart } });
})();
