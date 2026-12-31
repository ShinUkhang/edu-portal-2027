// 프로젝트 2 실험실 — labs-unit4.js 다음에 불러온다. 숫자 그림은 수업용으로 만들었다.
(() => {
  const { box, say, num, image, graph } = window.INFO_LABS.helpers;
  const { conv, grid, setHtml, tiles } = image, { plane, press, RED, BLUE, INK } = graph;
  const bits = s => s.split(' ').map(r => [...r].map(Number)), copy = m => m.map(r => [...r]), text = m => m.map(r => r.join('')).join(' ');
  const S = [
    [1, '0000000 0001000 0001000 0001000 0001000 0001000 0000000'], [1, '0000000 0001000 0011000 0001000 0001000 0001000 0000000'],
    [1, '0000000 0000100 0000100 0001000 0001000 0001000 0000000'], [1, '0000000 0001000 0011000 0001000 0001000 0011100 0000000'],
    [2, '0000000 0111100 0000100 0111100 0100000 0111100 0000000'], [2, '0000000 0011100 0000100 0001000 0010000 0011100 0000000'],
    [2, '0000000 0011000 0100100 0001000 0010000 0111100 0000000'], [2, '0000000 0111110 0000100 0001000 0010000 0111110 0000000']
  ].map(([t, s]) => [t, bits(s)]);
  const shift = (m, d) => d > 0 ? m.map(r => [0, ...r.slice(0, -1)]) : d < 0 ? m.map(r => [...r.slice(1), 0]) : m;
  const thumb = (m, name) => `<svg viewBox="0 0 7 7" width="72" height="72" role="img" aria-label="${name}" style="display:block;border-radius:6px"><rect width="7" height="7" fill="#0f172a"/>${m.flatMap((r, i) => r.map((v, j) => v ? `<rect x="${j}" y="${i}" width="1" height="1" fill="#fff"/>` : '')).join('')}</svg>`;

  function pixelvote(el) {
    let W = bits(Array(7).fill('0000000').join(' ')), d = 0;
    const $ = box(el, '칸에 표 주기', '왼쪽 판의 칸을 누르면 +1, -1, 0으로 바뀝니다. 글씨가 있는 칸의 표를 모두 더해 0보다 크면 2, 아니면 1이라고 답합니다. 여덟 장을 모두 맞혀 보세요.',
      `<div class="row"><b>그림</b><button class="btn small" data-d="-1">왼쪽으로 밀기</button><button class="btn small" data-d="0">제자리</button><button class="btn small" data-d="1">오른쪽으로 밀기</button><button class="btn small" data-new>표 모두 지우기</button></div><div data-g></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const R = S.map(([t, m]) => { const p = shift(m, d), s = p.reduce((a, r, i) => a + r.reduce((b, v, j) => b + v * W[i][j], 0), 0); return [t, p, s, s > 0 ? 2 : 1]; }), ok = R.filter(r => r[0] === r[3]).length, used = W.flat().filter(Boolean).length;
      press(el, '[data-d]', b => +b.dataset.d === d);
      setHtml($('[data-g]'), tiles(['칸마다 주는 표', grid(W, { key: 'w', name: '표', text: v => v > 0 ? '+1' : v < 0 ? '-1' : '', bg: v => v > 0 ? '#bfdbfe' : v < 0 ? '#fecaca' : '#f8fafc' })],
        ['그림 여덟 장', `<div style="display:flex;flex-wrap:wrap;gap:12px;max-width:380px">${R.map(([t, p, s, a], i) => `<div style="width:80px;text-align:center;font-size:.85rem;padding:4px;border-radius:8px;background:${t === a ? '#dcfce7' : '#fee2e2'}">${thumb(p, `숫자 ${t} 그림`)}점수 ${s}<br><b>${a}</b>${t === a ? ' 맞음' : ' 틀림'}</div>`).join('')}</div>`]));
      say($('[data-o]'), !used ? '아직 표가 없어 모두 0점이고, 전부 1이라고 답합니다. 네 장만 맞습니다. 2에만 있는 칸을 찾아 +1을 주세요.' : `여덟 장 가운데 ${ok}장을 맞혔습니다.${d ? ' 그림은 한 칸 밀렸지만 표는 그대로입니다. 사람 눈에는 같은 숫자인데 결과도 같은가요?' : ok === 8 ? ' 이제 표는 그대로 두고 그림을 밀어 보세요.' : ''}`, ok === 8 ? 'good' : d && used ? 'bad' : '');
    };
    el.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return; const k = t.dataset;
      if (k.p) { const [, i, j] = k.p.split(','); W[i][j] = W[i][j] === 0 ? 1 : W[i][j] === 1 ? -1 : 0; } else if (k.d) d = +k.d; else if ('new' in k) W = W.map(r => r.map(() => 0)); else return;
      draw();
    });
    draw();
  }

  const V = [[-1, 1], [-1, 1]], H = [[-1, -1], [1, 1]];
  const pad = m => [Array(9).fill(0), ...m.map(r => [0, ...r, 0]), Array(9).fill(0)];
  const maps = m => [V, H].map(F => conv(pad(m), F).map(r => r.map(v => Math.max(0, v)))), total = m => m.flat().reduce((a, b) => a + b, 0);
  const known = S.map(([t, m]) => [t, ...maps(m).map(total)]);
  function strokelab(el) {
    let A = copy(S[1][1]);
    const $ = box(el, '획 점수', '칸을 눌러 1이나 2를 그리세요. 오른쪽 두 표는 창이 찾아낸 세로획과 가로획이고, 진한 칸일수록 값이 큽니다. 기계를 속이는 숫자도 만들어 보세요.',
      `<div class="row"><button class="btn small" data-s="1">1 불러오기</button><button class="btn small" data-s="4">2 불러오기</button><button class="btn small" data-m="-1">왼쪽으로 밀기</button><button class="btn small" data-m="1">오른쪽으로 밀기</button><button class="btn small" data-new>모두 지우기</button></div><div data-g></div><div class="out" data-o aria-live="polite"></div><p style="margin:10px 0 4px"><b>코드에 넣을 글자</b></p><div class="row"><input readonly data-code aria-label="코드에 넣을 글자" style="flex:1 1 260px;min-width:0;font-family:var(--mono)"><button class="btn small" data-copy>글자 복사</button></div>`);
    const draw = () => {
      const [a, b] = maps(A), v = total(a), h = total(b), P = plane([0, 32, 0, 32], 4, 4, '세로획 점수 v', '가로획 점수 h'), tone = c => x => x ? `hsl(${c} 80% ${92 - x * 16}%)` : '#f8fafc';
      setHtml($('[data-g]'), tiles(['내가 그린 숫자', grid(A, { bit: 1, key: 'a', name: '그림', text: () => '' })], [`세로획: 합 ${v}`, grid(a, { bg: tone(215), text: x => x || '', name: '세로획' })], [`가로획: 합 ${h}`, grid(b, { bg: tone(30), text: x => x || '', name: '가로획' })],
        ['여덟 장과 견주기', `<div style="width:340px;max-width:100%">${P.svg(P.curve(x => x, '#94a3b8', 2, '6 5') + known.map(([t, x, y]) => P.dot(x, y, t === 1 ? BLUE : '#b45309')).join('') + P.dot(v, h, RED, 9), '세로획 점수와 가로획 점수의 산점도')}</div>`]));
      $('[data-code]').value = text(A);
      say($('[data-o]'), v + h === 0 ? '아직 글씨가 없습니다.' : `v = ${num(v)}, h = ${num(h)}이므로 ${h > v ? 2 : 1}라고 답합니다. 맞나요?\n파란 점은 1, 갈색 점은 2, 큰 빨간 점은 지금 그린 숫자입니다. 점선보다 위에 있으면 2라고 답합니다.`.replace('1라고', '1이라고'));
    };
    el.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return; const k = t.dataset;
      if (k.p) { const [, i, j] = k.p.split(','); A[i][j] = 1 - A[i][j]; }
      else if (k.s) A = copy(S[+k.s][1]);
      else if (k.m) { const c = k.m === '1' ? 6 : 0; if (A.some(r => r[c])) return say($('[data-o]'), '더 밀면 글씨가 잘립니다. 반대쪽으로 밀어 보세요.', 'bad'); A = shift(A, +k.m); }
      else if ('new' in k) A = A.map(r => r.map(() => 0));
      else if ('copy' in k) { const i = $('[data-code]'); i.select(); return Promise.resolve(navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).then(() => { t.textContent = '복사했습니다'; }, () => { t.textContent = '글자를 직접 복사하세요'; }).then(() => setTimeout(() => { t.textContent = '글자 복사'; }, 1500)); }
      else return;
      draw();
    });
    draw();
  }
  Object.assign(window.INFO_LABS, { pixelvote, strokelab });
})();
