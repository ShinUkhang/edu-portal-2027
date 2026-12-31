// 카이사르 암호 실험실. 포털 실습실(labs.js)과 정보 수업(info/labs-unit2.js)이 함께 쓴다. 모양은 caesar.css
(() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const letters = s => s.toUpperCase().replace(/[^A-Z]/g, '');
  const say = (node, text, kind = '') => { node.textContent = text; node.className = 'out ' + kind; };
  const shift = (s, k) => s.toUpperCase().replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + k + 260) % 26 + 65));
  const AZ = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'], mod = n => (n % 26 + 26) % 26;
  const row = (k, name) => `<div class="cz-row" data-${k} role="group" aria-label="${name} 알파벳">${AZ.map((c, i) => `<button type="button" data-i="${i}" aria-label="${name} ${c}">${c}<small></small></button>`).join('')}</div>`;
  const title = '카이사르 암호 만들고 깨기', desc = '알파벳을 누르면 짝이 되는 글자를 화살표로 보여 줍니다. 평문 줄을 누르면 암호화, 암호문 줄을 누르면 복호화입니다. 키를 바꾸며 화살표가 어떻게 달라지는지 보세요.';
  const html = `<div class="row"><input type="text" value="SEE YOU AT LUNCH" maxlength="60" aria-label="문장" style="flex:1;min-width:200px"><label>키 <input type="number" min="1" max="25" value="3" data-k></label></div><div class="row"><button class="btn primary small" data-e>암호화</button><button class="btn small" data-d>복호화</button><button class="btn small" data-b>모든 키로 풀어 보기</button></div>
       <div class="cz"><b class="cz-lp">평문</b>${row('p', '평문')}<svg data-w aria-hidden="true"></svg>${row('c', '암호문')}<b class="cz-lc">암호문</b></div>
       <p class="cz-say" data-t aria-live="polite"></p><div class="cz-text" data-s role="group" aria-label="문장의 글자 짝"></div><div class="out" data-o aria-live="polite"></div>`;

  function bind(el) {
    const $ = s => el.querySelector(s);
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

  window.CAESAR_LAB = { title, desc, html, bind, shift };
})();
