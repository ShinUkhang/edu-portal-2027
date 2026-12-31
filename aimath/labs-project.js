// 인공지능 수학 프로젝트 실험실 — labs-unit4.js 다음에 불러온다. 열 사람의 자료는 수업용으로 만들었다.
(() => {
  const { box, say, num, table, graph } = window.INFO_LABS.helpers;
  const { plane, side, press, RED, BLUE } = graph;
  const H = [150, 155, 158, 160, 163, 166, 168, 172, 177, 181], F = [219, 228, 226, 236, 234, 245, 240, 252, 254, 266];
  const n = H.length, x = H.map(h => h - 165), y = F.map(f => f - 240); // 평균 키 165, 평균 발 길이 240
  const mean = f => x.reduce((s, _, i) => s + f(i), 0) / n;
  const loss = a => mean(i => (y[i] - a * x[i]) ** 2), slope = a => mean(i => -2 * x[i] * (y[i] - a * x[i])), line = a => h => a * (h - 165) + 240;
  const people = (a, gap) => {
    const P = plane([145, 185, 200, 280], 5, 20, '키 (cm)', '발 길이 (mm)');
    return P.svg((gap ? H.map((h, i) => P.seg(h, F[i], h, line(a)(h), RED, 2)).join('') : '') + P.curve(line(a)) + H.map((h, i) => P.dot(h, F[i])).join(''), '열 사람의 키와 발 길이, 예측하는 직선');
  };

  function footguess(el) {
    const $ = box(el, '눈으로 직선 맞추기', '막대를 움직여 열 점에 가장 잘 맞는 직선을 만드세요. 점수를 보기 전에 모둠의 기울기를 먼저 정합니다.',
      `<div class="row"><label>기울기 a <input type="range" min="0" max="3" step="0.05" value="0" data-a> <b data-v></b></label><button class="btn small" data-show>점수 보기</button><button class="btn small" data-keep>이 값 적어 두기</button></div>${side('<div data-g></div>', '<div data-t></div>')}<div class="out" data-o aria-live="polite"></div>`);
    let open = false, keep = [];
    const draw = () => {
      const a = +$('[data-a]').value, abs = mean(i => Math.abs(y[i] - a * x[i]));
      $('[data-v]').textContent = num(a);
      $('[data-g]').innerHTML = people(a, open);
      $('[data-show]').textContent = open ? '점수 숨기기' : '점수 보기';
      $('[data-t]').innerHTML = keep.length ? table(open ? ['적어 둔 a', '떨어진 길이의 평균', '제곱의 평균'] : ['적어 둔 a'], keep.map(k => open ? [num(k), num(mean(i => Math.abs(y[i] - k * x[i])), 2) + 'mm', num(loss(k), 1)] : [num(k)])) : '';
      say($('[data-o]'), `키 170cm의 예측: ${num(line(a)(170), 1)}mm` + (open ? `\n떨어진 길이의 평균은 ${num(abs, 2)}mm, 제곱해서 평균 낸 값은 ${num(loss(a), 1)}입니다. 두 점수가 가장 좋다고 하는 a가 서로 같은가요?` : '\n모둠의 기울기를 정했으면 [이 값 적어 두기]를 누르세요.'));
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => {
      const d = e.target.dataset, a = +$('[data-a]').value;
      if ('show' in d) open = !open; else if ('keep' in d) keep = [...keep.filter(k => k !== a), a].slice(-6).sort((p, q) => p - q); else return;
      draw();
    });
    draw();
  }

  function footstep(el) {
    const K = [.0005, .005, .01, .012];
    const $ = box(el, '한 걸음씩 배우기', '왼쪽은 기울기 a마다 틀린 정도를 그린 곡선이고, 오른쪽은 그때의 직선입니다. 다음 점이 어디로 갈지 짚은 뒤 [한 걸음]을 누르세요.',
      `<div class="row">${K.map(k => `<button class="btn small" data-k="${k}">k = ${k}</button>`).join('')}</div><div class="row"><button class="btn primary small" data-n="1">한 걸음</button><button class="btn small" data-n="5">다섯 걸음</button><button class="btn small" data-re>처음으로</button></div>${side('<div data-g></div>', '<div data-h></div>')}<div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let k = .005, path = [0];
    const draw = () => {
      const m = path.length - 1, a = path[m], P = plane([-2, 5, 0, 800], 1, 100, '기울기 a', '틀린 정도 loss');
      press(el, '[data-k]', b => +b.dataset.k === k);
      $('[data-g]').innerHTML = P.svg(P.curve(loss, '#94a3b8') + path.slice(1).map((v, i) => P.seg(path[i], loss(path[i]), v, loss(v), BLUE, 1.5, '4 4')).join('') + path.map((v, i) => P.dot(v, loss(v), i === m ? RED : BLUE, i === m ? 8 : 5)).join(''), '기울기에 따른 틀린 정도와 지나온 점');
      $('[data-h]').innerHTML = people(a, true);
      const rows = path.map((v, i) => [i, num(v, 3), num(slope(v), 1), num(loss(v), 1)]);
      $('[data-t]').innerHTML = table(['걸음', 'a', 'slope', 'loss'], rows.slice(-6));
      el.querySelectorAll('[data-n]').forEach(b => { b.disabled = m >= 20; });
      const near = Math.abs(slope(a)) < 1, away = m > 1 && loss(a) > loss(path[m - 1]);
      say($('[data-o]'), near ? `${m}걸음 만에 곡선의 바닥 가까이에 왔습니다. slope가 0에 가까워 이제 거의 움직이지 않습니다. 키 170cm의 예측은 ${num(line(a)(170), 1)}mm입니다.` : away ? '바닥을 지나쳐 점점 멀어지고 있습니다. 걸음이 너무 큽니다.' : m >= 20 ? '스무 걸음을 걸었지만 아직 바닥에 닿지 못했습니다. k를 바꾸어 보세요.' : `slope는 ${num(slope(a), 1)}입니다. ${slope(a) < 0 ? '왼쪽이 높은 내리막이므로 a를 키워야' : '오른쪽이 높은 오르막이므로 a를 줄여야'} 합니다.`, near ? 'good' : away ? 'bad' : '');
    };
    el.addEventListener('click', e => {
      const d = e.target.dataset;
      if (d.k) { k = +d.k; path = [0]; } else if (d.n) { for (let i = 0; i < +d.n && path.length <= 20; i++) path.push(path[path.length - 1] - k * slope(path[path.length - 1])); } else if ('re' in d) path = [0]; else return;
      draw();
    });
    draw();
  }
  Object.assign(window.INFO_LABS, { footguess, footstep });
})();
