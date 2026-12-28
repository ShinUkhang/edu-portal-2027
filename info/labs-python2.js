// 파이썬 5~8차시 실험실 — labs.js 다음에 불러온다.
(() => {
  const { box, say } = window.INFO_LABS.helpers;

  const rangeValues = (a, b, s) => { const r = []; for (let i = a; s > 0 ? i < b : i > b; i += s) r.push(i); return r; };
  function range(el) {
    const $ = box(el, 'range가 만드는 값', '시작, 끝, 간격을 바꾸기 전에 어떤 값이 나올지 먼저 말해 보세요.',
      `<div class="row">${[['시작', 0], ['끝', 5], ['간격', 1]].map(([t, v], i) => `<label>${t} <input type="number" min="-50" max="50" value="${v}" data-i="${i}"></label>`).join('')}</div><div class="chips" data-c></div><div class="out" data-o aria-live="polite"></div>`);
    const run = () => {
      const f = [0, 1, 2].map(i => $(`[data-i="${i}"]`).value), [a, b, s] = f.map(Number);
      $('[data-c]').innerHTML = '';
      if (f.some(x => x === '') || [a, b, s].some(x => !Number.isInteger(x) || Math.abs(x) > 50)) return say($('[data-o]'), '-50부터 50까지의 정수를 입력하세요.', 'bad');
      if (s === 0) return say($('[data-o]'), '간격은 0이 될 수 없습니다. 파이썬에서도 ValueError가 납니다.', 'bad');
      const r = rangeValues(a, b, s);
      $('[data-c]').innerHTML = r.map(x => `<span class="chip on">${x}</span>`).join('');
      say($('[data-o]'), `range(${a}, ${b}, ${s}) → ${r.length}번 반복\n` + (r.length ? `끝값(${b})은 포함하지 않습니다.` : '만들어지는 값이 없어 한 번도 반복하지 않습니다. 시작에서 끝으로 가는 방향과 간격의 부호를 비교하세요.'));
    };
    el.addEventListener('input', run);
    run();
  }

  function grid(el) {
    const T = [[3, 5, 2, 8], [4, 1, 6, 0], [7, 9, 5, 3]];
    const $ = box(el, '행과 열로 칸 찾기', '목표가 가리키는 칸을 누르세요. 행과 열은 모두 0부터 셉니다.',
      `<p><b data-q></b></p><div class="table-wrap"><table>${T.map((r, i) => `<tr>${r.map((v, j) => `<td><button class="btn small" data-r="${i}" data-k="${j}" aria-label="${i + 1}번째 줄 ${j + 1}번째 칸, 값 ${v}">${v}</button></td>`).join('')}</tr>`).join('')}</table></div><div class="row"><button class="btn small" data-new>다른 문제</button></div><div class="out" data-o aria-live="polite">칸을 골라 보세요.</div>`);
    let r = 1, c = 2;
    const ask = () => { $('[data-q]').textContent = `목표: table[${r}][${c}]`; };
    $('[data-new]').addEventListener('click', () => {
      const old = r * 4 + c, n = (old + 1 + Math.floor(Math.random() * 11)) % 12;
      r = Math.floor(n / 4); c = n % 4; ask(); say($('[data-o]'), '칸을 골라 보세요.');
    });
    el.querySelectorAll('[data-r]').forEach(b => b.addEventListener('click', () => {
      const y = +b.dataset.r, x = +b.dataset.k, ok = y === r && x === c;
      say($('[data-o]'), ok ? `맞았습니다. ${r + 1}번째 줄, ${c + 1}번째 칸의 값은 ${T[r][c]}입니다.` : `누른 칸은 table[${y}][${x}]입니다. ` + (y === c && x === r ? '행과 열을 바꾸어 생각했습니다.' : '행 번호로 줄을 먼저 찾아보세요.'), ok ? 'good' : 'bad');
    }));
    ask();
  }

  Object.assign(window.INFO_LABS, { range, grid, testPy2: { rangeValues } });
})();
