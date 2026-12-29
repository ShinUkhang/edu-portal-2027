// 인공지능 수학 Ⅱ단원 실험실 — labs-unit1.js 다음에 불러온다(num, table, val을 거기서 가져온다).
(() => {
  const { box, say, num, table, val } = window.INFO_LABS.helpers;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const vec = v => `(${v.join(', ')})`, uniq = a => [...new Set(a)], sum = a => a.reduce((x, y) => x + y, 0);
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const frac = (a, b) => { const g = gcd(a, b) || 1; return b / g === 1 ? String(a / g) : `${a / g}/${b / g}`; };
  const cnt = v => Math.min(99, Math.max(0, Math.round(val(v))));
  const dist2 = (a, b) => sum(a.map((x, i) => (x - b[i]) ** 2)), dot = (a, b) => sum(a.map((x, i) => x * b[i]));
  const cos = (a, b) => { const m = Math.sqrt(dot(a, a) * dot(b, b)); return m ? dot(a, b) / m : null; };
  const root = n => { const r = Math.round(Math.sqrt(n)); return r * r === n ? String(r) : `√${num(n)} ≒ ${num(Math.sqrt(n))}`; };

  // ---------- 불용어와 단어집합 ----------
  function stopword(el) {
    // *가 붙은 것은 불용어
    const S = [['A', '도서관 창가 자리가 따뜻해서 책 읽기 좋다.', '도서관 창가 자리 가* 따뜻하다 책 읽다 좋다'], ['B', '이런 도서관은 자리도 넓고 책도 많다.', '이런* 도서관 은* 자리 도* 넓다 책 도* 많다'], ['C', '도서관에서 새로운 책을 읽고 또 책을 빌렸다.', '도서관 에서* 새롭다 책 을* 읽다 또* 책 을* 빌리다']]
      .map(([n, t, w]) => ({ n, t, w: w.split(' ').map(x => ({ x: x.replace('*', ''), stop: x.endsWith('*'), out: false })) }));
    const $ = box(el, '불용어 걷어 내기', '문장을 기본형 단어로 나누어 두었습니다. 내용을 알려 주지 않는 말을 눌러 빼세요. 다시 누르면 되돌아옵니다. 아래에서 단어집합과 벡터가 어떻게 달라지는지 살펴보세요.',
      `${S.map((s, i) => `<p><b>${s.n}</b> ${s.t}</p><div class="row">${s.w.map((w, j) => `<button class="btn small n-word" data-w="${i},${j}" aria-pressed="false">${w.x}</button>`).join('')}</div>`).join('')}<div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const sets = S.map(s => uniq(s.w.filter(w => !w.out).map(w => w.x))), U = uniq(sets.flat()), all = S.flatMap(s => s.w);
      const left = all.filter(w => w.stop && !w.out).length, lost = uniq(all.filter(w => !w.stop && w.out).map(w => w.x));
      $('[data-t]').innerHTML = table(['U의 단어', ...U], S.map((s, i) => [`<b>${s.n}</b>`, ...U.map(u => +sets[i].includes(u))]));
      const show = S.map((s, i) => `${s.n} = {${sets[i].join(', ')}}`).join('\n') + `\n전체집합 U의 원소는 ${U.length}개이므로 벡터는 ${U.length}차원입니다.`;
      say($('[data-o]'), show + (lost.length ? `\n내용을 담은 말도 빠졌습니다: ${lost.join(', ')}. 이 말이 없어도 문장의 특징을 알 수 있을까요?` : left ? `\n아직 빼지 않은 불용어가 ${left}개 있습니다.` : '\n불용어를 모두 뺐습니다. C에는 "책"이 두 번 나오는데 집합과 벡터에는 어떻게 적혔나요?'), !left && !lost.length ? 'good' : '');
    };
    el.addEventListener('click', e => {
      const k = e.target.dataset.w; if (!k) return;
      const [i, j] = k.split(','), w = S[i].w[j]; w.out = !w.out; e.target.setAttribute('aria-pressed', w.out); draw();
    });
    draw();
  }

  // ---------- 단어가방 ----------
  function wordbag(el) {
    const $ = box(el, '단어가방에 넣고 세기', '불용어를 뺀 단어를 띄어 쓰면 빈도수 벡터를 만들어 줍니다. 좋아하는 문구로 바꾸어 보세요. 글자가 하나라도 다르면 다른 단어로 셉니다.',
      `<label>글 A <textarea data-a rows="2">꿈 도전 실패 도전 성공 도전</textarea></label><label>글 B <textarea data-b rows="2">꿈 노력 성공 노력 꿈</textarea></label><div data-t></div><div class="row"><label>원-핫 벡터로 볼 단어 <select data-s></select></label></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const words = k => $(k).value.split(/\s+/).filter(Boolean).slice(0, 60), A = words('[data-a]'), B = words('[data-b]');
      const count = (W, u) => W.filter(w => w === u).length;
      const rows = uniq([...A, ...B]).map(u => [u, count(A, u), count(B, u)]).sort((x, y) => y[1] + y[2] - x[1] - x[2]).slice(0, 30), old = $('[data-s]').value;
      if (!rows.length) { $('[data-t]').innerHTML = ''; $('[data-s]').innerHTML = ''; return say($('[data-o]'), '단어를 띄어 써서 넣어 주세요.'); }
      $('[data-t]').innerHTML = table(['단어', ...rows.map(r => esc(r[0]))], [['<b>A</b>', ...rows.map(r => r[1])], ['<b>B</b>', ...rows.map(r => r[2])], ['<b>합계</b>', ...rows.map(r => r[1] + r[2])]]);
      $('[data-s]').innerHTML = rows.map(r => `<option${r[0] === old ? ' selected' : ''}>${esc(r[0])}</option>`).join('');
      const s = $('[data-s]').value, top = i => { const m = Math.max(...rows.map(r => r[i])); return m ? rows.filter(r => r[i] === m).map(r => r[0]).join(', ') + ` (${m}번)` : '없음'; };
      say($('[data-o]'), `두 글을 더한 횟수가 많은 단어부터 적었습니다. 벡터는 ${rows.length}차원입니다.\na = ${vec(rows.map(r => r[1]))}\nb = ${vec(rows.map(r => r[2]))}\n"${s}"의 원-핫 벡터: ${vec(rows.map(r => +(r[0] === s)))}\nA에서 가장 많이 나온 단어: ${top(1)}\nB에서 가장 많이 나온 단어: ${top(2)}`);
    };
    el.addEventListener('input', draw); draw();
  }

  // ---------- TF-IDF ----------
  function tfidf(el) {
    const W = ['떡볶이', '추천', '맵다', '양', '친절', '가깝다'], T = [[2, 1, 3, 0, 0, 0], [1, 1, 0, 2, 0, 1], [1, 1, 0, 1, 2, 0]], N = ['A', 'B', 'C'];
    const $ = box(el, 'TF-IDF 구하기', '떡볶이 가게 후기 세 편에 단어가 나온 횟수(TF)입니다. 숫자를 고치면 DF, IDF, TF-IDF가 차례로 다시 계산됩니다. 후기마다 가장 큰 값에 표시가 붙습니다.',
      `<div class="row"><label>IDF 구하는 방법 <select data-m><option value="n">n / DF</option><option value="l">log(n / DF)</option></select></label></div>${table(['TF', ...W], T.map((r, i) => [`<b>${N[i]}</b>`, ...r.map((v, j) => `<input type="number" class="n-cell" min="0" max="99" value="${v}" data-c="${i},${j}" aria-label="후기 ${N[i]}, ${W[j]}">`)]))}<div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const log = $('[data-m]').value === 'l', tf = T.map((r, i) => r.map((_, j) => cnt($(`[data-c="${i},${j}"]`)))), df = W.map((_, j) => tf.filter(r => r[j]).length);
      const idf = df.map(d => d ? log ? Math.log10(3 / d) : 3 / d : 0), v = tf.map(r => r.map((t, j) => t * idf[j]));
      const best = v.map(r => Math.max(...r)), hit = (i, j) => best[i] > 1e-9 && Math.abs(v[i][j] - best[i]) < 1e-9;
      const cell = (t, j) => !t ? '0' : log ? num(t * idf[j], 3) : frac(t * 3, df[j]);
      $('[data-t]').innerHTML = table(['', ...W], [['<b>DF</b>', ...df], [`<b>${log ? 'log(3/DF)' : 'IDF'}</b>`, ...df.map(d => d ? log ? num(Math.log10(3 / d), 3) : frac(3, d) : '-')], ...tf.map((r, i) => [`<b>TF-IDF(${N[i]})</b>`, ...r.map((t, j) => hit(i, j) ? `<mark><b>${cell(t, j)}</b></mark>` : cell(t, j))])]);
      const every = W.filter((_, j) => df[j] === 3);
      say($('[data-o]'), N.map((n, i) => `후기 ${n}에서 가장 중요한 단어: ${W.filter((_, j) => hit(i, j)).join(', ') || '없음'}`).join('\n') + (every.length ? `\n세 후기에 모두 나온 단어(${every.join(', ')})는 IDF가 ${log ? '0이라 몇 번 나와도 TF-IDF가 0입니다' : '1이라 TF-IDF가 TF와 같습니다'}.` : ''));
    };
    el.addEventListener('input', draw); draw();
  }

  // ---------- 단어 구름 ----------
  function cloud(el) {
    const DOC = { 천문반: '동아리 별 별 별 망원경 망원경 관측 관측 활동 활동 활동 학교 밤 모집 모집', 요리반: '동아리 요리 요리 요리 활동 활동 활동 재료 재료 레시피 시식 시식 학교 모집 모집', 영화반: '동아리 영화 영화 영화 촬영 촬영 편집 편집 활동 활동 활동 학교 상영 모집 모집', 봉사반: '동아리 봉사 봉사 봉사 활동 활동 활동 어르신 어르신 학교 캠페인 모집 모집' };
    const D = Object.entries(DOC).map(([n, t]) => [n, t.split(' ')]);
    const $ = box(el, '단어 구름 견주기', '동아리 소개 글 네 편에서 불용어를 뺀 단어입니다. 어느 단어가 크게 나올지 먼저 말하고 기준을 바꾸어 보세요.',
      `<div class="row"><label>글 <select data-d>${D.map(([n], i) => `<option value="${i}">${n}</option>`).join('')}</select></label><button class="btn small" data-k="tf">TF로 그리기</button><button class="btn small" data-k="ti">TF-IDF로 그리기</button><label>보여 줄 단어 <input type="range" min="1" max="9" value="9" data-n> <b data-nv></b></label></div><div class="n-cloud" data-c role="img"></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    let kind = 'tf';
    const draw = () => {
      const [name, words] = D[$('[data-d]').value], max = +$('[data-n]').value;
      const all = uniq(words).map(w => { const tf = words.filter(x => x === w).length, df = D.filter(d => d[1].includes(w)).length; return { w, tf, df, ti: tf * D.length / df }; }).sort((a, b) => b[kind] - a[kind]);
      const rows = all.slice(0, max), top = rows[0][kind];
      $('[data-nv]').textContent = `${rows.length}개`;
      el.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === kind));
      $('[data-c]').setAttribute('aria-label', '큰 것부터 ' + rows.map(r => r.w).join(', '));
      $('[data-c]').innerHTML = [...rows].sort((a, b) => a.w.localeCompare(b.w, 'ko')).map(r => `<span style="font-size:${Math.round(15 + 33 * r[kind] / top)}px" class="${r[kind] === top ? 'top' : ''}">${r.w}</span>`).join(' ');
      $('[data-t]').innerHTML = table(['단어', ...rows.map(r => r.w)], [['TF', ...rows.map(r => r.tf)], ['DF', ...rows.map(r => r.df)], ['TF-IDF', ...rows.map(r => r.ti)]]);
      const big = rows.filter(r => r[kind] === top).map(r => r.w).join(', ');
      say($('[data-o]'), kind === 'tf' ? `가장 큰 단어: ${big}\n다른 동아리를 골라도 똑같이 크게 나오는 단어가 있나요? 그 단어는 ${name}을 알려 줄까요?` : `가장 큰 단어: ${big}\n네 글에 모두 나온 "활동"과 "모집"은 작아졌습니다. 보여 줄 단어를 3개로 줄여 두 구름을 견주어 보세요.`);
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { if (e.target.dataset.k) { kind = e.target.dataset.k; draw(); } });
    draw();
  }

  // ---------- 감성 점수 ----------
  function senti(el) {
    // [단어, 점수, 뒤집는 말이 붙었는지, 공포 영화용 점수]
    const R = [
      ['떡볶이가 맛있고 양도 많아서 만족합니다. 조금 매웠어요.', 1, [['맛있다', 2], ['많다', 1], ['만족하다', 2], ['맵다', -1]]],
      ['친절하지 않고 맛있지도 않아요.', -1, [['친절하다', 2, 1], ['맛있다', 2, 1]]],
      ['너무 무서워서 소름이 돋았어요. 최고의 공포 영화!', 1, [['무섭다', -2, 0, 1], ['소름이 돋다', -1, 0, 1], ['최고', 2]]],
      ['맛이 나쁘지 않아요. 또 가고 싶어요.', 1, [['나쁘다', -2, 1], ['가고 싶다', 1]]],
      ['한 시간이나 기다리게 해 주셔서 정말 감사하네요.', -1, [['기다리다', 0], ['감사하다', 2]]]
    ], NAME = v => v > 0 ? '긍정' : v < 0 ? '부정' : '중립', sign = v => v > 0 ? '+' + v : v;
    const $ = box(el, '점수의 합으로 마음 읽기', '단어의 점수를 더해 리뷰를 분류합니다. 어느 리뷰에서 틀리는지 찾고, 규칙을 더하면 나아지는지 확인하세요. 점수는 수업용으로 정한 것입니다.',
      `<div class="row"><label><input type="checkbox" data-r="n"> "않다"가 붙으면 부호 뒤집기</label><label><input type="checkbox" data-r="h"> 공포 영화용 사전 쓰기</label></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const neg = $('[data-r="n"]').checked, hor = $('[data-r="h"]').checked; let ok = 0;
      const rows = R.map(([t, truth, w], i) => {
        const p = w.map(([x, v, n, h]) => [x, (hor && h !== undefined ? h : v) * (neg && n ? -1 : 1)]), s = sum(p.map(q => q[1])), hit = Math.sign(s) === truth; ok += hit;
        return [`${i + 1}. ${t}`, p.map(([x, v]) => `${x} ${sign(v)}`).join('<br>'), `<b>${sign(s)}</b> ${NAME(s)}`, NAME(truth), hit ? '<span class="s-ok">맞음</span>' : '<span class="s-no">틀림</span>'];
      });
      $('[data-t]').innerHTML = table(['리뷰', '단어와 점수', '합과 분류', '글쓴이의 마음', '판정'], rows);
      say($('[data-o]'), `리뷰 5개 가운데 ${ok}개를 맞혔습니다.\n` + (neg && hor ? '규칙을 두 개 더해도 틀리는 리뷰가 남습니다. 사람은 이 리뷰의 마음을 무엇을 보고 알아챘을까요?' : neg || hor ? '나아졌습니다. 아직 틀린 리뷰는 까닭이 서로 같을까요?' : '틀린 리뷰마다 까닭을 한마디로 적어 보세요.'));
    };
    el.addEventListener('change', draw); draw();
  }

  // ---------- 자카드 유사도 ----------
  function jaccard(el) {
    const P = ['조용하다', '넓다', '깨끗하다', '친절하다', '맛있다', '싸다', '빠르다', '편하다'], N = ['시끄럽다', '좁다', '더럽다', '불친절하다', '맛없다', '비싸다', '느리다', '불편하다'];
    const X = new Set(['조용하다', '넓다', '깨끗하다', '친절하다', '비싸다']);
    const chips = W => W.map(w => `<button class="btn small" data-x="${w}">${w}</button>`).join('');
    const $ = box(el, '겹치는 단어로 분류하기', '카페 리뷰 X에 나온 단어를 고르면 긍정 단어 집합 P, 부정 단어 집합 N과의 자카드 유사도를 구합니다.',
      `<p><b>P</b> 긍정 단어 8개</p><div class="row">${chips(P)}</div><p><b>N</b> 부정 단어 8개</p><div class="row">${chips(N)}</div><div class="row"><label>기준 k <input type="range" min="0.05" max="0.6" step="0.05" value="0.25" data-k> <b data-kv></b></label></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const k = +$('[data-k]').value, p = P.filter(w => X.has(w)).length, n = N.filter(w => X.has(w)).length, x = X.size, a = p / (8 + x - p), b = n / (8 + x - n), d = a - b;
      $('[data-kv]').textContent = num(k);
      el.querySelectorAll('[data-x]').forEach(t => t.setAttribute('aria-pressed', X.has(t.dataset.x)));
      const row = (s, i) => [`J(${s}, X)`, i, `8 + ${x} - ${i} = ${8 + x - i}`, `<b>${i}/${8 + x - i}</b> ≒ ${num(i / (8 + x - i), 3)}`];
      $('[data-t]').innerHTML = table(['', '교집합의 원소 수', '합집합의 원소 수', '자카드 유사도'], [row('P', p), row('N', n)]);
      if (!x) return say($('[data-o]'), 'X가 공집합입니다. 단어를 골라 주세요.');
      const eps = 1e-9, r = d >= k - eps ? '긍정' : d <= -k + eps ? '부정' : '중립';
      say($('[data-o]'), `J(P, X) - J(N, X) ≒ ${num(d, 3)}\n${r === '긍정' ? `k = ${num(k)} 이상이므로 긍정` : r === '부정' ? `-k = ${num(-k)} 이하이므로 부정` : `${num(-k)}와 ${num(k)} 사이이므로 중립`} 리뷰입니다.\n${p && n ? '긍정 단어와 부정 단어가 함께 있습니다. k를 움직이면 분류가 어디에서 바뀔까요?' : '한쪽 단어만 있습니다. 단어를 하나씩 더하면 유사도가 어떻게 커질까요?'}`, r === '긍정' ? 'good' : r === '부정' ? 'bad' : '');
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => { const w = e.target.dataset.x; if (w) { X.has(w) ? X.delete(w) : X.add(w); draw(); } });
    draw();
  }

  // ---------- 좌표평면의 화살표 ----------
  const PX = v => 60 + v * 38, PY = v => 440 - v * 38;
  const plane = (x, y) => Array.from({ length: 11 }, (_, i) => `<path d="M${PX(i)} ${PY(0)}V${PY(10)}M${PX(0)} ${PY(i)}H${PX(10)}" stroke="#e2e8f0" stroke-width="${i ? 1 : 2}"/><text x="${PX(i)}" y="462">${i}</text>${i ? `<text x="42" y="${PY(i) + 5}">${i}</text>` : ''}`).join('') + `<text x="250" y="485">${x} →</text><text x="60" y="38">${y} ↑</text>`;
  const arrow = (v, c, id) => v[0] || v[1] ? `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 10 5 0 10z" fill="${c}"/></marker></defs><path d="M${PX(0)} ${PY(0)}L${PX(v[0])} ${PY(v[1])}" stroke="${c}" stroke-width="4" marker-end="url(#${id})"/>` : `<circle cx="${PX(0)}" cy="${PY(0)}" r="6" fill="${c}"/>`;
  const tag = (v, c, t, up) => `<text x="${PX(v[0]) + 10}" y="${PY(v[1]) + (up ? -10 : 20)}" style="text-anchor:start;fill:${c}">${t}</text>`;
  const xy = (n, k, v) => `<label>${n} (<input type="number" class="n-cell" min="0" max="10" step="1" value="${v[0]}" data-v="${k}0" aria-label="${n}의 첫째 성분">, <input type="number" class="n-cell" min="0" max="10" step="1" value="${v[1]}" data-v="${k}1" aria-label="${n}의 둘째 성분">)</label>`;
  const read = ($, k) => [0, 1].map(i => Math.min(10, cnt($(`[data-v="${k}${i}"]`))));

  function euclid(el) {
    const $ = box(el, '끝점 사이의 거리', '두 글에 "맛"과 "가격"이 나온 횟수를 벡터로 나타냈습니다. 가로와 세로의 차를 먼저 세고 거리를 구해 보세요.',
      `<div class="row">${xy('글 A', 'a', [1, 5])}${xy('글 B', 'b', [5, 2])}</div><div class="cat-wrap"><svg viewBox="0 0 640 495" class="s-map" role="img" aria-label="좌표평면에 그린 두 벡터와 끝점을 이은 직각삼각형"><g data-g></g></svg></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const a = read($, 'a'), b = read($, 'b'), [p, q] = [b[0] - a[0], b[1] - a[1]], s = p * p + q * q;
      $('[data-g]').innerHTML = plane('맛', '가격') + `<path d="M${PX(a[0])} ${PY(a[1])}H${PX(b[0])}V${PY(b[1])}" fill="none" stroke="#64748b" stroke-width="2" stroke-dasharray="6 5"/>` + arrow(a, '#1d4ed8', 'eu-a') + arrow(b, '#b45309', 'eu-b') + `<path d="M${PX(a[0])} ${PY(a[1])}L${PX(b[0])} ${PY(b[1])}" stroke="#b91c1c" stroke-width="4"/>` + tag(a, '#1d4ed8', 'A', a[1] > b[1]) + tag(b, '#b45309', 'B', b[1] >= a[1]) +
        `<text x="475" y="120" style="text-anchor:start">가로의 차 ${Math.abs(p)}</text><text x="475" y="150" style="text-anchor:start">세로의 차 ${Math.abs(q)}</text><text x="475" y="180" style="text-anchor:start;fill:#b91c1c">빨간 선이 거리</text>`;
      say($('[data-o]'), `d(a, b) = √((${b[0]} - ${a[0]})² + (${b[1]} - ${a[1]})²) = √(${p * p} + ${q * q}) = ${root(s)}\n${s ? '단어가 하나 늘면 제곱해서 더하는 항도 하나 늘어납니다. 그림은 그릴 수 없어도 계산 방법은 같습니다.' : '두 벡터가 같으므로 거리가 0입니다. 가장 비슷한 경우입니다.'}`);
    };
    el.addEventListener('input', draw); draw();
  }

  function taste(el) {
    const WHO = [['나', 'm', [2, 4], '#1d4ed8'], ['가온', 'g', [4, 8], '#15803d'], ['나래', 'n', [4, 3], '#b45309']];
    const $ = box(el, '누가 나와 취향이 비슷할까', '한 달 동안 읽은 책과 본 영화의 수입니다. 거리로 판단할 때와 방향으로 판단할 때 답이 같은지 확인하세요.',
      `<div class="row">${WHO.map(([n, k, v]) => xy(n, k, v)).join('')}</div><div class="cat-wrap"><svg viewBox="0 0 640 495" class="s-map" role="img" aria-label="세 사람의 취향을 나타낸 벡터"><g data-g></g></svg></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const v = WHO.map(w => read($, w[1])), [m, ...o] = v;
      $('[data-g]').innerHTML = plane('책', '영화') + o.map((x, i) => `<path d="M${PX(m[0])} ${PY(m[1])}L${PX(x[0])} ${PY(x[1])}" stroke="${WHO[i + 1][3]}" stroke-width="2" stroke-dasharray="5 5"/>`).join('') + [2, 1, 0].map(i => arrow(v[i], WHO[i][3], 'ta-' + i)).join('') + WHO.map((w, i) => i ? tag(v[i], w[3], w[0], i === 1) : `<text x="${PX(m[0]) - 12}" y="${PY(m[1]) - 6}" style="text-anchor:end;fill:${w[3]}">나</text>`).join('') + '<text x="475" y="120" style="text-anchor:start">점선: 나와의 거리</text>';
      const r = o.map(x => { const c = cos(m, x); return { d: dist2(m, x), c, deg: c === null ? null : Math.acos(Math.min(1, c)) * 180 / Math.PI }; });
      $('[data-t]').innerHTML = table(['나와 견준 사람', '유클리드 유사도(거리)', '코사인 유사도', '이루는 각'], r.map((x, i) => [WHO[i + 1][0], root(x.d), x.c === null ? '구할 수 없음' : num(x.c, 3), x.c === null ? '-' : `약 ${num(x.deg, 1)}°`]));
      if (r.some(x => x.c === null)) return say($('[data-o]'), '(0, 0)은 방향이 없어 코사인 유사도를 구할 수 없습니다. 분모가 0이 되기 때문입니다.');
      const near = Math.abs(r[0].d - r[1].d) < 1e-9 ? null : r[0].d < r[1].d ? 0 : 1, like = Math.abs(r[0].c - r[1].c) < 1e-9 ? null : r[0].c > r[1].c ? 0 : 1, who = i => i === null ? '둘이 같음' : WHO[i + 1][0];
      say($('[data-o]'), `거리로 보면 더 비슷한 사람: ${who(near)}\n방향으로 보면 더 비슷한 사람: ${who(like)}\n${near !== like ? '판단이 갈렸습니다. 책과 영화 가운데 무엇을 더 좋아하는지, 얼마나 많이 보는지로 나누어 까닭을 말해 보세요.' : '두 기준의 판단이 같습니다. 판단이 갈리도록 수를 바꾸어 보세요.'}`);
    };
    el.addEventListener('input', draw); draw();
  }

  function simtable(el) {
    const W = ['맛', '양', '친절', '가격', '대기'], N = ['A', 'B', 'C'], V = [[4, 3, 1, 0, 0], [1, 1, 0, 0, 0], [0, 1, 1, 1, 0]], PAIR = [[0, 1], [1, 2], [0, 2]];
    const $ = box(el, '세 리뷰 견주기', '세 리뷰의 빈도수 벡터입니다. 리뷰 B는 아주 짧습니다. B를 이어 붙여 길게 만들면 두 유사도가 어떻게 달라질까요?',
      `${table(['빈도수', ...W], V.map((r, i) => [`<b>${N[i]}</b>`, ...r.map((v, j) => `<input type="number" class="n-cell" min="0" max="99" value="${v}" data-c="${i},${j}" aria-label="리뷰 ${N[i]}, ${W[j]}">`)]))}<div class="row"><button class="btn small" data-x3>B를 세 번 이어 붙이기</button><button class="btn small" data-re>처음 값으로</button></div><div data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const at = (i, j) => $(`[data-c="${i},${j}"]`);
    const draw = () => {
      const v = V.map((r, i) => r.map((_, j) => cnt(at(i, j)))), r = PAIR.map(([a, b]) => ({ n: `${N[a]}와 ${N[b]}`, d: dist2(v[a], v[b]), c: cos(v[a], v[b]) }));
      const near = Math.min(...r.map(x => x.d)), like = Math.max(...r.map(x => x.c ?? -1)), isLike = x => x.c !== null && like - x.c < 1e-9;
      $('[data-t]').innerHTML = table(['두 리뷰', '유클리드 유사도(거리)', '코사인 유사도'], r.map(x => [x.n, x.d === near ? `<mark>${root(x.d)}</mark>` : root(x.d), x.c === null ? '구할 수 없음' : isLike(x) ? `<mark>${num(x.c, 3)}</mark>` : num(x.c, 3)]));
      say($('[data-o]'), `거리로 볼 때 가장 비슷한 두 리뷰: ${r.filter(x => x.d === near).map(x => x.n).join(', ')}\n방향으로 볼 때 가장 비슷한 두 리뷰: ${r.filter(isLike).map(x => x.n).join(', ') || '없음'}\n이어 붙이기 전과 뒤에 변한 값과 변하지 않은 값을 적어 보세요.`);
    };
    el.addEventListener('input', draw);
    el.addEventListener('click', e => {
      if ('x3' in e.target.dataset) W.forEach((_, j) => { at(1, j).value = Math.min(99, cnt(at(1, j)) * 3); });
      else if ('re' in e.target.dataset) V.forEach((r, i) => r.forEach((x, j) => { at(i, j).value = x; })); else return;
      draw();
    });
    draw();
  }

  // ---------- 연습 문제 ----------
  const { drill, rnd, pick } = window.INFO_LABS.helpers;
  const shuffle = a => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = rnd(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const plus = a => a.map(v => v < 0 ? `(${v})` : v).join(' + ');
  const DRILL2 = {
    tfidf: () => {
      const df = pick([1, 2, 4]), tf = [rnd(1, 5), ...shuffle([1, 2, 3].map(i => i < df ? rnd(1, 5) : 0))], w = pick(['바다', '우주', '환경', '음악']);
      return { kind: 'TF-IDF', q: `글 A, B, C, D에 "${w}"가 차례로 ${tf.join('번, ')}번 나옵니다. "${w}"의 DF와 글 A에서의 TF-IDF를 구하세요. IDF는 n/DF로 정합니다.`, ask: [['DF', df], ['TF-IDF', tf[0] * 4 / df]], why: `한 번이라도 나온 글은 ${df}개이므로 DF = ${df}, IDF = 4 ÷ ${df} = ${4 / df}입니다. TF-IDF = ${tf[0]} × ${4 / df} = ${tf[0] * 4 / df}` };
    },
    senti: () => {
      const v = [1, 2, 3, 4, 5].map(() => rnd(-2, 2)), t = sum(v), k = t > 0 ? '긍정' : t < 0 ? '부정' : '중립';
      return { kind: '감성 점수', q: `리뷰에 나온 단어의 감성 점수가 ${v.join(', ')}입니다. 점수의 합을 구하고 긍정, 중립, 부정 가운데 하나로 나누세요.`, ask: [['합', t], ['분류', k]], why: `${plus(v)} = ${t}. 합이 ${t > 0 ? '0보다 크므로' : t < 0 ? '0보다 작으므로' : '0이므로'} ${k}입니다.` };
    },
    jaccard: () => {
      const w = shuffle(['산', '강', '바다', '하늘', '바람', '구름', '비', '눈', '별']), k = rnd(1, 3), a = rnd(1, 3), b = rnd(1, 3), A = shuffle(w.slice(0, k + a)), B = shuffle([...w.slice(0, k), ...w.slice(k + a, k + a + b)]);
      return { kind: '자카드 유사도', q: `A = {${A.join(', ')}}\nB = {${B.join(', ')}}\n교집합과 합집합의 원소의 개수를 구하고, 자카드 유사도를 분수로 말해 보세요.`, ask: [['교집합', k], ['합집합', k + a + b]], why: `교집합 {${w.slice(0, k).join(', ')}}의 원소는 ${k}개, 합집합은 ${k + a} + ${k + b} - ${k} = ${k + a + b}개입니다. 자카드 유사도는 ${frac(k, k + a + b)}` };
    },
    euclid: () => {
      const d = shuffle(pick([[1, 2, 2, 0], [0, 0, 3, 4], [1, 1, 1, 1], [2, 4, 4, 0], [1, 1, 3, 5]])).map(x => x * pick([1, -1])), b = d.map(x => rnd(0, 2) + Math.max(0, -x)), a = b.map((x, i) => x + d[i]), s = dist2(a, b);
      return { kind: '유클리드 유사도', q: `두 벡터 a = ${vec(a)}, b = ${vec(b)}에서 성분의 차를 제곱해 모두 더한 값과 유클리드 유사도를 구하세요.`, ask: [['제곱의 합', s], ['유사도', Math.sqrt(s)]], why: `같은 자리의 차는 ${d.join(', ')}입니다. 제곱해 더하면 ${d.map(x => x * x).join(' + ')} = ${s}이고, 유클리드 유사도는 √${s} = ${Math.sqrt(s)}입니다. 0에 가까울수록 비슷합니다.` };
    },
    cosine: () => {
      const V = [[1, 2, 2], [0, 3, 4], [2, 4, 4]], a = shuffle(pick(V)), b = shuffle(pick(V)), s = dot(a, b), la = Math.sqrt(dot(a, a)), lb = Math.sqrt(dot(b, b));
      return { kind: '코사인 유사도', q: `두 벡터 a = ${vec(a)}, b = ${vec(b)}에서 같은 자리의 성분끼리 곱해 더한 값과 두 벡터의 크기의 곱을 구하세요.`, ask: [['곱의 합', s], ['크기의 곱', la * lb]], why: `곱의 합은 ${a.map((x, i) => x * b[i]).join(' + ')} = ${s}, 크기는 각각 ${la}, ${lb}이므로 곱은 ${la * lb}입니다. 코사인 유사도는 ${s === la * lb ? '1이고, 두 벡터의 방향이 같습니다.' : `${frac(s, la * lb)}${s ? ` ≒ ${num(s / (la * lb))}` : ''}입니다.`}` };
    }
  };
  const drill2 = el => drill(el, 'Ⅱ단원 연습 문제', '누를 때마다 숫자가 바뀌는 문제가 나옵니다. TF-IDF, 감성 점수, 자카드, 유클리드, 코사인의 차례로 돌아갑니다.', Object.values(DRILL2));

  Object.assign(window.INFO_LABS, { drill2, stopword, wordbag, tfidf, cloud, senti, jaccard, euclid, taste, simtable });
  window.INFO_LABS.helpers.DRILL2 = DRILL2;
  window.INFO_LABS.helpers.sim = { dist2, dot, cos, frac };
})();
