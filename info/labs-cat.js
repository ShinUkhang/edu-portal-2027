// 우편배달 고양이 — IP 주소와 맥(MAC) 주소가 하는 일을 비교하는 애니메이션. labs.js 다음에 불러온다.
(() => {
  const { box, say } = window.INFO_LABS.helpers;

  // 고양이가 멈추는 자리
  const AT = { me: [188, 140], friend: [188, 328], sw1: [265, 178], rt: [460, 150], sw2: [655, 178], dst: [732, 140] };
  const MY = '192.168.1.10', FR = '192.168.1.20', DST = '192.168.2.30';
  const MISSIONS = {
    same: {
      to: FR, target: 'friend',
      steps: [
        { t: '1. 같은 동네일까?', d: '마스크가 255인 칸만 비교합니다. 192.168.1과 192.168.1이 같으니 같은 동네입니다. 라우터를 거치지 않고 바로 배달합니다.', mac: ['AA', '?'], path: ['me'], hi: ['friend'] },
        { t: '2. 맥 주소 물어보기', d: `우리 동네 전체에 외칩니다. "${FR} 쓰는 분, 맥 주소가 뭐예요?" 친구만 "저예요, BB!" 하고 대답합니다. 이 과정을 ARP라고 합니다.`, mac: ['AA', 'BB'], path: ['me'], ring: 1, hi: ['friend'] },
        { t: '3. 스위치로 출발', d: '고양이가 조끼에는 IP 주소, 목걸이에는 맥 주소를 달고 출발합니다.', mac: ['AA', 'BB'], path: ['me', 'sw1'], hi: ['sw1'] },
        { t: '4. 스위치는 목걸이를 본다', d: '스위치는 맥 주소 BB를 보고 친구 집 쪽으로 보냅니다. 친구가 목걸이와 조끼를 확인하고 편지를 받습니다.', mac: ['AA', 'BB'], path: ['sw1', 'friend'], hi: ['friend'] },
        { t: '5. 답장을 들고 돌아오기', d: '답장에서는 보내는 쪽과 받는 쪽이 서로 바뀝니다. IP 주소도 맥 주소도 자리를 바꿉니다.', back: 1, mac: ['BB', 'AA'], path: ['friend', 'sw1', 'me'], hi: ['me'] }
      ]
    },
    diff: {
      to: DST, target: 'dst',
      steps: [
        { t: '1. 같은 동네일까?', d: '세 번째 칸이 1과 2로 다르니 다른 동네입니다. 직접 갈 수 없어서 동네 출입문인 게이트웨이(라우터)에 맡깁니다.', mac: ['AA', '?'], path: ['me'], hi: ['rt'] },
        { t: '2. 출입문의 맥 주소 물어보기', d: '"192.168.1.1 쓰는 분, 맥 주소가 뭐예요?" 라우터가 "R1이요!" 하고 대답합니다. 외치는 소리는 라우터를 넘어가지 않아서, 2반 서버의 맥 주소는 알 수 없습니다.', mac: ['AA', 'R1'], path: ['me'], ring: 1, hi: ['rt'] },
        { t: '3. 라우터까지 가기', d: '조끼의 IP는 최종 목적지인 2반 서버, 목걸이의 맥은 바로 다음에 들를 라우터입니다. 두 주소가 가리키는 곳이 다릅니다.', mac: ['AA', 'R1'], path: ['me', 'sw1', 'rt'], hi: ['rt'] },
        { t: '4. 목걸이 갈아 끼우기', d: '라우터는 조끼의 IP를 보고 2반 쪽으로 보낼지 정합니다. 그리고 목걸이를 R2 → CC로 갈아 끼웁니다. 조끼는 그대로입니다.', swap: 1, mac: ['R2', 'CC'], path: ['rt'], hi: ['rt'] },
        { t: '5. 2반 서버에 도착', d: '2반 스위치가 맥 주소 CC를 보고 서버로 보냅니다. 출발할 때와 비교하면 IP는 같고 맥만 바뀌었습니다.', mac: ['R2', 'CC'], path: ['rt', 'sw2', 'dst'], hi: ['dst'] },
        { t: '6. 답장: 라우터까지', d: '서버도 1반이 다른 동네임을 알고, 자기 동네 출입문인 R2로 답장을 보냅니다.', back: 1, mac: ['CC', 'R2'], path: ['dst', 'sw2', 'rt'], hi: ['rt'] },
        { t: '7. 답장: 우리 집까지', d: '라우터가 목걸이를 R1 → AA로 다시 갈아 끼웁니다. 답장이 도착했습니다.', back: 1, swap: 1, mac: ['R1', 'AA'], path: ['rt', 'sw1', 'me'], hi: ['me'] }
      ]
    }
  };

  const house = (id, x, y, name, ip, mac, color) => `<g data-n="${id}"><rect class="glow" x="${x - 72}" y="${y - 50}" width="144" height="132" rx="12"/>
    <path d="M${x - 38} ${y - 8} L${x} ${y - 42} L${x + 38} ${y - 8} Z" fill="${color}"/><rect x="${x - 30}" y="${y - 8}" width="60" height="38" fill="#fff" stroke="${color}" stroke-width="3"/><rect x="${x - 8}" y="${y + 6}" width="16" height="24" rx="2" fill="${color}"/>
    <text x="${x}" y="${y + 47}" class="nm">${name}</text><text x="${x}" y="${y + 63}" class="ipt">${ip}</text><text x="${x}" y="${y + 78}" class="mct">맥 ${mac}</text></g>`;
  const sw = (id, x, y) => `<g data-n="${id}"><rect class="glow" x="${x - 46}" y="${y - 24}" width="92" height="48" rx="12"/><rect x="${x - 38}" y="${y - 17}" width="76" height="34" rx="7" fill="#334155"/><text x="${x}" y="${y + 6}" class="nm" style="fill:#fff">스위치</text></g>`;

  // 제미나이가 그린 고양이 다섯 장. 발끝(y = 27)과 몸 크기가 같아 보이도록 높이와 자리를 맞춘다.
  const pose = (name, x, w, h) => `<image class="p-${name}" href="img/cat-${name}.png" x="${x}" y="${27 - h}" width="${w}" height="${h}"/>`;
  const CAT = `<ellipse class="shade" cy="27" rx="38" ry="4"/><g data-flip><g class="cat" data-pose="stand">${pose('stand', -45, 90, 80)}${pose('walk1', -45, 91, 80)}${pose('walk2', -45, 92, 80)}${pose('ask', -45, 96, 80)}${pose('collar', -45, 115, 86)}</g></g>`;

  const PACE = 11, HOLD = 1400; // 1칸에 걸리는 시간, 목걸이를 바꾸며 서 있는 시간(밀리초)
  const ANSWER = { same: { at: 'translate(212 306)', t: '저예요, BB!' }, diff: { at: 'translate(460 176)', t: 'R1이요!' } };
  const walkTime = s => s.path.slice(1).reduce((t, p, i) => t + Math.hypot(AT[p][0] - AT[s.path[i]][0], AT[p][1] - AT[s.path[i]][1]) * PACE, s.swap ? HOLD : 0);
  const sceneTime = s => Math.max(walkTime(s) + 1500, 2000 + s.d.length * 75);

  function cat(el) {
    const $ = box(el, '우편배달 고양이', '고양이는 패킷입니다. 조끼의 IP 주소는 최종 목적지, 목걸이의 맥 주소는 바로 다음에 들를 곳을 알려 줍니다.',
      `<div class="row"><button class="btn small" data-m="same">1반 친구에게 (${FR})</button><button class="btn small" data-m="diff">2반 서버에게 (${DST})</button></div>
      <div class="table-wrap"><table class="cat-ip"><tr><th>서브넷 마스크</th>${[255, 255, 255, 0].map(x => `<td>${x}</td>`).join('')}</tr><tr><th>우리 집</th>${MY.split('.').map(x => `<td>${x}</td>`).join('')}</tr><tr data-to></tr><tr data-cmp></tr></table></div>
      <div class="row" data-ask><b>두 주소는 같은 동네일까요?</b><button class="btn small" data-g="same">같은 동네</button><button class="btn small" data-g="diff">다른 동네</button></div>
      <div class="cat-wrap"><svg class="cat-map" viewBox="0 0 920 416" role="img" aria-label="1반 동네와 2반 동네가 라우터로 이어진 그림. 고양이가 편지를 배달한다.">
        <defs><clipPath id="cat-town"><rect x="8" y="6" width="352" height="404" rx="16"/></clipPath></defs>
        <rect x="8" y="6" width="352" height="404" rx="16" fill="#eff6ff" stroke="#93c5fd" stroke-width="2"/><rect x="560" y="6" width="352" height="404" rx="16" fill="#f0fdf4" stroke="#86efac" stroke-width="2"/>
        <text x="24" y="31" class="town">1반 동네 192.168.1.□</text><text x="576" y="31" class="town">2반 동네 192.168.2.□</text>
        <g stroke="#94a3b8" stroke-width="5"><path d="M90 130 L265 225 L90 315 M265 225 H655 M830 130 L655 225 L830 315" fill="none"/></g>
        <g data-ring clip-path="url(#cat-town)"><circle cx="90" cy="125"/><circle cx="90" cy="125"/></g>
        ${house('me', 90, 118, '우리 집', MY, 'AA', '#2563eb')}${house('friend', 90, 308, '친구 집', FR, 'BB', '#0891b2')}${house('dst', 830, 118, '2반 서버', DST, 'CC', '#16a34a')}${house('etc', 830, 308, '2반 학생', '192.168.2.40', 'DD', '#65a30d')}
        ${sw('sw1', 265, 225)}${sw('sw2', 655, 225)}
        <g data-n="rt"><rect class="glow" x="366" y="184" width="188" height="128" rx="12"/><rect x="418" y="196" width="84" height="54" rx="8" fill="#7c3aed"/><text x="460" y="229" class="nm" style="fill:#fff">라우터</text><text x="460" y="268" class="nm">게이트웨이(출입문)</text><text x="460" y="286" class="mct">1반 쪽 192.168.1.1 · 맥 R1</text><text x="460" y="303" class="mct">2반 쪽 192.168.2.1 · 맥 R2</text></g>
        <g class="talk" data-ask1><rect x="236" y="104" width="120" height="28" rx="9"/><text x="296" y="123">맥 주소가 뭐예요?</text></g><g class="talk late" data-ans><rect x="-48" y="-19" width="96" height="28" rx="9"/><text></text></g>
        <g data-cat>${CAT}<g transform="translate(0 -80)"><rect x="-78" y="-23" width="156" height="43" rx="9" fill="#fff" stroke="#475569" stroke-width="1.500"/><text y="-6" class="ipt" data-bi></text><text y="12" class="mct" data-bm></text></g></g>
      </svg></div>
      <div class="row"><button class="btn small" data-play>▶ 영상처럼 이어 보기</button><button class="btn small" data-prev>이전</button><button class="btn primary small" data-next>다음</button><button class="btn small" data-again>이 장면 다시 보기</button><a class="btn small" data-film download>동영상 파일 받기 (MP4)</a></div>
      <div class="out" data-o aria-live="polite"></div>
      <div class="table-wrap"><table class="cat-tag"><tr><th>고양이가 단 이름표</th><th>보내는 쪽</th><th>받는 쪽</th><th>출발할 때와 비교</th></tr><tr data-ri></tr><tr data-rm></tr></table></div>`);

    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let key = 'same', n = 0, solved = false, run = 0, timer = 0;
    const put = ([x, y]) => $('[data-cat]').setAttribute('transform', `translate(${x} ${y})`);
    const look = name => { $('[data-pose]').dataset.pose = name; };
    // 장면마다 처음 자세(first)로 잠깐 서 있다가 걷고, 다 걸으면 멈춘 자세가 된다.
    const walk = (path, first = 'stand') => {
      const id = ++run, pts = path.map(p => AT[p]), g = $('[data-cat]');
      let i = 0, start = null;
      look(first);
      if (calm || pts.length < 2) return put(pts[pts.length - 1]);
      put(pts[0]);
      let wait = first === 'stand' ? 0 : HOLD;
      const face = () => $('[data-flip]').setAttribute('transform', pts[i + 1][0] < pts[i][0] ? 'scale(-1 1)' : '');
      face();
      const frame = now => {
        if (id !== run) return;
        if (start === null) start = now;
        if (wait) { if (now - start < wait) return requestAnimationFrame(frame); wait = 0; start = now; }
        look('walk');
        const [a, b] = [pts[i], pts[i + 1]], ms = Math.hypot(b[0] - a[0], b[1] - a[1]) * PACE, k = Math.min(1, (now - start) / ms);
        put([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
        if (k === 1) { i++; start = null; if (i === pts.length - 1) return look('stand'); face(); }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    };
    // 이어 보기: 걷는 시간과 글을 읽을 시간을 따져 다음 장면으로 넘긴다.
    const stop = () => { clearTimeout(timer); timer = 0; $('[data-play]').textContent = '▶ 영상처럼 이어 보기'; };
    const play = () => {
      draw(); $('[data-play]').textContent = '⏸ 멈추기';
      timer = setTimeout(() => { if (n === MISSIONS[key].steps.length - 1) return stop(); n++; play(); }, sceneTime(MISSIONS[key].steps[n]));
    };
    const draw = () => {
      const m = MISSIONS[key], s = m.steps[n], to = m.to.split('.'), me = MY.split('.');
      el.querySelectorAll('[data-m]').forEach(b => { const on = b.dataset.m === key; b.classList.toggle('primary', on); b.setAttribute('aria-pressed', on); });
      $('[data-to]').innerHTML = `<th>받는 집</th>${to.map(x => `<td>${x}</td>`).join('')}`;
      $('[data-cmp]').innerHTML = `<th>비교</th>${to.map((x, i) => !solved ? '<td>?</td>' : i === 3 ? '<td>안 봄</td>' : x === me[i] ? '<td class="same">같음</td>' : '<td class="diff">다름</td>').join('')}`;
      $('[data-ask]').hidden = solved;
      $('[data-prev]').disabled = !solved || n === 0;
      $('[data-next]').disabled = !solved || n === m.steps.length - 1;
      $('[data-again]').disabled = !solved;
      $('[data-flip]').setAttribute('transform', '');
      const ip = s.back ? [m.to, MY] : [MY, m.to], mac = solved ? s.mac : ['AA', '?'];
      $('[data-bi]').textContent = `IP → ${ip[1]}`;
      $('[data-bm]').textContent = `맥 → ${mac[1]}`;
      el.querySelectorAll('[data-n]').forEach(g => g.classList.toggle('on', solved && s.hi.includes(g.dataset.n)));
      $('[data-ring]').classList.toggle('on', solved && !!s.ring);
      $('[data-ask1]').classList.toggle('on', solved && !!s.ring); $('[data-ans]').classList.toggle('on', solved && !!s.ring);
      $('[data-ans]').setAttribute('transform', ANSWER[key].at); $('[data-ans] text').textContent = ANSWER[key].t;
      $('[data-film]').href = `video/cat-${key}.mp4`;
      // 답장은 첫 답장 장면과, 가는 길은 처음 정해진 맥 주소와 비교한다.
      const base = m.steps.find(x => !!x.back === !!s.back && x.mac[1] !== '?').mac, changed = mac[1] !== '?' && mac.join() !== base.join();
      $('[data-ri]').innerHTML = `<th>조끼 · IP 주소</th><td>${ip[0]}</td><td>${ip[1]}</td><td>${s.back ? '답장이라 서로 바뀜' : '그대로'}</td>`;
      $('[data-rm]').innerHTML = `<th>목걸이 · 맥 주소</th><td>${mac[0]}</td><td>${mac[1]}</td><td class="${changed ? 'diff' : ''}">${mac[1] === '?' ? '아직 모름' : changed ? '라우터에서 바뀜' : s.back ? '답장용으로 새로 씀' : '그대로'}</td>`;
      if (!solved) { walk(['me']); return say($('[data-o]'), '위 표에서 마스크가 255인 칸끼리 비교하고 답을 골라 보세요.'); }
      say($('[data-o]'), `${s.t}\n${s.d}`, n === m.steps.length - 1 ? 'good' : '');
      walk(s.path, s.ring ? 'ask' : s.swap ? 'collar' : 'stand');
    };
    el.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => { stop(); key = b.dataset.m; n = 0; solved = false; draw(); }));
    el.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => {
      stop();
      if (b.dataset.g !== key) return say($('[data-o]'), key === 'same' ? '마지막 칸은 마스크가 0이라 비교하지 않습니다. 앞의 세 칸만 다시 보세요.' : '세 번째 칸을 다시 보세요. 마스크가 255인데 숫자가 서로 다릅니다.', 'bad');
      solved = true; draw(); $('[data-next]').focus({ preventScroll: true });
    }));
    $('[data-prev]').addEventListener('click', () => { stop(); n--; draw(); });
    $('[data-next]').addEventListener('click', () => { stop(); n++; draw(); });
    $('[data-again]').addEventListener('click', () => { stop(); draw(); });
    $('[data-play]').addEventListener('click', () => { if (timer) return stop(); if (!solved || n === MISSIONS[key].steps.length - 1) n = 0; solved = true; play(); });
    draw();
  }

  window.INFO_LABS.cat = cat;
  window.INFO_LABS.catFilm = { AT, MISSIONS, ANSWER, PACE, HOLD, walkTime, sceneTime };
})();
