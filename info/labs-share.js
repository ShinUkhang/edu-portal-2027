// '파일과 사진 공유하기' 실험실
(() => {
  const { box, say } = window.INFO_LABS.helpers;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const options = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('');

  // ---------- 1. 조건을 바꾸며 되는 방법 찾기 ----------
  function sharenet(el) {
    const $ = box(el, '우리 교실에서 될까?', '조건을 우리 교실과 똑같이 맞춰 보세요. 바꾸기 전에 어떤 방법이 되고 안 될지 먼저 말해 봅니다.',
      `<div class="row"><label>인터넷 <select data-k="net">${options({ on: '됨', off: '안 됨' })}</select></label>
        <label>거리 <select data-k="near">${options({ yes: '같은 교실', no: '다른 도시' })}</select></label>
        <label>와이파이 <select data-k="wifi">${options({ iso: '같은 와이파이, 기기끼리 통신 막힘', open: '같은 와이파이, 기기끼리 통신 됨', diff: '서로 다른 와이파이' })}</select></label>
        <label>휴대폰 <select data-k="os">${options({ aa: '안드로이드끼리', ii: '아이폰끼리', ai: '안드로이드와 아이폰' })}</select></label></div>
       <div class="table-wrap"><table data-t></table></div><div class="out" data-o aria-live="polite"></div>`);
    const run = () => {
      const c = Object.fromEntries([...el.querySelectorAll('[data-k]')].map(s => [s.dataset.k, s.value]));
      const near = c.near === 'yes', net = c.net === 'on';
      const far = '가까이 있어야 연결됩니다.';
      const web = net ? ['ok', '인터넷만 되면 거리와 와이파이 종류에 상관없습니다.'] : ['no', '서버까지 가야 하는데 인터넷이 끊겨 있습니다.'];
      const rows = [
        ['블루투스 (휴대폰)', !near ? ['no', far] : c.os === 'aa' ? ['ok', '와이파이도 인터넷도 쓰지 않고 두 기기를 바로 잇습니다.'] : ['no', '아이폰은 블루투스 메뉴로 사진을 주고받을 수 없습니다.']],
        ['퀵쉐어·에어드롭', !near ? ['no', '바로 보내려면 가까이 있어야 합니다.'] : c.os === 'ai' ? ['maybe', '일부 최신 안드로이드폰만 아이폰과 주고받을 수 있습니다.'] : ['ok', '공유기를 거치지 않고 기기끼리 바로 이어 인터넷이 없어도 됩니다.']],
        ['카카오톡', web], ['클라우드', web],
        ['공유 폴더 (컴퓨터)', !near || c.wifi === 'diff' ? ['no', '같은 네트워크가 아니라 상대 컴퓨터를 찾지 못합니다.'] : c.wifi === 'iso' ? ['no', '학교에서 기기끼리의 통신을 막아 두면 같은 와이파이라도 보이지 않습니다.'] : ['ok', '같은 네트워크라 인터넷이 없어도 열 수 있습니다. 공유 설정은 켜야 합니다.']]
      ];
      const mark = { ok: '된다', no: '안 된다', maybe: '기종 확인' };
      $('[data-t]').innerHTML = `<tr><th>방법</th><th>결과</th><th>까닭</th></tr>` + rows.map(([n, [k, t]]) => `<tr><td><b>${n}</b></td><td class="s-${k}">${mark[k]}</td><td>${t}</td></tr>`).join('');
      const ok = rows.filter(r => r[1][0] === 'ok').map(r => r[0]);
      say($('[data-o]'), ok.length ? `지금 조건에서 쓸 수 있는 방법: ${ok.join(', ')}` : '지금 조건에서 확실히 되는 방법이 없습니다. 어떤 조건 하나를 바꾸면 될까요?', ok.length ? 'good' : 'bad');
    };
    el.addEventListener('change', run); run();
  }

  // ---------- 2. 교과서 QR 탐험대 ----------
  const QR = {
    win: ['윈도우', 19, 4, '영상에서 공유할 사람으로 누구를 추가했나요? 그 선택은 안전할까요?', ['폴더의 속성 창을 연다', '[공유] 탭을 누른다', '[공유] 단추를 누른다', '사용자를 추가하고 권한을 정한다', '[공유]를 눌러 마친다', '다른 컴퓨터에서 네트워크 경로로 연다'], 'Everyone(모든 사람)을 추가했습니다. 간편하지만 넓은 권한이므로 실제로는 필요한 사람만 고릅니다.'],
    mac: ['맥OS', 19, 62, '파일 공유 단추는 설정의 어느 메뉴 안에 있나요?', ['시스템 설정을 연다', '[일반]을 누른다', '[공유]를 누른다', '[파일 공유]를 켜고 세부 설정을 연다', '공유할 폴더를 추가한다', '사용자 권한을 확인하고 마친다'], '시스템 설정의 [일반] 안에 있는 [공유]에서 켭니다.'],
    and: ['안드로이드', 20, 5, '사진이 전송되기 전에 받는 사람이 꼭 해야 하는 일은 무엇일까요?', ['갤러리에서 사진을 고른다', '[공유]를 누른다', '[블루투스]를 고른다', '받을 기기를 고른다', '받는 기기에서 수락한다'], '전송 요청을 수락해야 합니다. 모르는 기기의 요청은 거절합니다.'],
    ios: ['iOS', 20, 63, '공유 단추는 화면의 어느 쪽에 있나요?', ['사진을 연다', '왼쪽 아래의 공유 단추를 누른다', '[AirDrop]을 누른다', '주변의 기기를 고른다', '받는 기기에서 수락한다'], '사진을 열면 왼쪽 아래에 있습니다.']
  };
  function shareqr(el) {
    const $ = box(el, '교과서 QR 탐험대', '모둠마다 하나를 맡아 교과서의 QR을 찍거나 아래 단추로 영상을 봅니다. 그다음 순서를 맞추고, 다른 모둠에게 가르쳐 주세요.',
      `<div class="row">${Object.entries(QR).map(([k, q]) => `<button class="btn small" data-q="${k}">${q[0]} (${q[1]}쪽)</button>`).join('')}</div>
       <div class="row"><a class="btn primary small" data-link target="_blank" rel="noopener"></a></div>
       <p data-ask></p><b>순서대로 누르기</b><div class="chips s-steps" data-c></div><ol class="s-done" data-d></ol>
       <div class="row"><button class="btn small" data-again>다시 섞기</button></div><div class="out" data-o aria-live="polite"></div>`);
    let cur = 'win', at = 0, miss = 0;
    const load = k => {
      cur = k; at = 0; miss = 0; const q = QR[k];
      el.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === k));
      $('[data-link]').href = `https://qr.cmass.kr/542/${q[2]}`; $('[data-link]').textContent = `${q[1]}쪽 ${q[0]} 영상 열기`;
      $('[data-ask]').textContent = '영상을 보며 찾기: ' + q[3];
      $('[data-c]').innerHTML = shuffle(q[4].map((t, i) => [t, i])).map(([t, i]) => `<button class="btn small" data-i="${i}">${t}</button>`).join('');
      $('[data-d]').innerHTML = '';
      say($('[data-o]'), '첫 번째 단계부터 차례로 누르세요.');
    };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.q) return load(b.dataset.q);
      if ('again' in b.dataset) return load(cur);
      if (!b.dataset.i) return;
      const q = QR[cur];
      if (+b.dataset.i !== at) { miss++; return say($('[data-o]'), `아직 그 단계가 아닙니다. ${at + 1}번째에 할 일을 찾아보세요.`, 'bad'); }
      const li = document.createElement('li'); li.textContent = q[4][at++]; $('[data-d]').append(li); b.remove();
      if (at === q[4].length) say($('[data-o]'), `순서를 모두 맞혔습니다. 틀린 횟수: ${miss}번\n${q[5]}`, 'good');
      else say($('[data-o]'), '맞습니다. 다음 단계는?');
    });
    load('win');
  }

  // ---------- 3. 전송 경주 ----------
  function sharerace(el) {
    const SPEED = { bt: ['블루투스', n => n * 4 * 8 / 2], near: ['퀵쉐어·에어드롭', n => n * 4 * 8 / 200], talk: ['카카오톡 (일반 화질)', n => n * .5 * 8 / 20 + n * .5 * 8 / 50], cloud: ['클라우드 (원본)', n => n * 4 * 8 / 20 + n * 4 * 8 / 50] };
    const time = s => s < 60 ? `${s < 10 ? s.toFixed(1) : Math.round(s)}초` : `${Math.floor(s / 60)}분 ${Math.round(s % 60)}초`;
    const $ = box(el, '사진 전송 경주', '한 장에 4MB인 사진을 보냅니다. 출발하기 전에 1등과 꼴찌를 예측하세요.',
      `<div class="row"><label>사진 <input type="range" min="1" max="100" value="100" data-n> <b data-nv></b></label><label>1등 예측 <select data-g>${options(Object.fromEntries(Object.entries(SPEED).map(([k, v]) => [k, v[0]])))}</select></label><button class="btn primary small" data-go>출발</button></div>
       <div class="s-race">${Object.entries(SPEED).map(([k, v]) => `<div><span>${v[0]}</span><i><em data-b="${k}"></em></i><b data-r="${k}"></b></div>`).join('')}</div><div class="out" data-o aria-live="polite"></div>
       <p><small>비교하려고 정한 속도: 블루투스 초당 2Mb, 기기끼리 직접 200Mb, 교실 인터넷 올리기 20Mb·내려받기 50Mb. 일반 화질은 한 장을 0.5MB로 줄인다고 보았습니다. 실제 속도는 기기와 장소에 따라 다릅니다.</small></p>`);
    let timer;
    const reset = () => {
      clearTimeout(timer);
      $('[data-nv]').textContent = `${$('[data-n]').value}장 (${$('[data-n]').value * 4}MB)`;
      el.querySelectorAll('[data-b]').forEach(b => { b.style.transition = 'none'; b.style.width = '0'; });
      el.querySelectorAll('[data-r]').forEach(b => b.textContent = '');
      say($('[data-o]'), '예측을 고르고 출발을 누르세요.');
    };
    $('[data-n]').addEventListener('input', reset);
    $('[data-go]').addEventListener('click', () => {
      reset();
      const n = +$('[data-n]').value, t = Object.fromEntries(Object.entries(SPEED).map(([k, v]) => [k, v[1](n)]));
      const order = Object.keys(t).sort((a, b) => t[a] - t[b]), max = t[order[3]], total = calm() ? 0 : 6;
      void el.offsetWidth;
      Object.keys(t).forEach(k => {
        // 차이가 커도 눈으로 볼 수 있게 화면 속 시간은 제곱근으로 줄인다.
        const s = total * Math.sqrt(t[k] / max), b = $(`[data-b="${k}"]`);
        b.style.transition = `width ${s}s linear`; b.style.width = '100%';
        $(`[data-r="${k}"]`).textContent = '';
      });
      say($('[data-o]'), '보내는 중입니다.');
      timer = setTimeout(() => {
        order.forEach((k, i) => $(`[data-r="${k}"]`).textContent = `${i + 1}등 ${time(t[k])}`);
        const right = $('[data-g]').value === order[0];
        say($('[data-o]'), `${right ? '예측이 맞았습니다.' : `1등은 ${SPEED[order[0]][0]}입니다.`} 카카오톡이 빠른 것은 사진을 작게 줄였기 때문입니다. 원본이 필요하다면 순위를 어떻게 다시 매겨야 할까요?`, right ? 'good' : '');
      }, total * 1000 + 50);
    });
    reset();
  }

  // ---------- 4. 사진이 지나가는 길 ----------
  function sharepath(el) {
    const P = { a: [90, 230], b: [590, 230], ap: [230, 130], ap2: [450, 130], sv: [340, 45] };
    const WAY = {
      bt: ['블루투스', ['a', 'b'], '두 기기를 바로 잇습니다. 공유기와 인터넷을 거치지 않습니다.', true],
      near: ['퀵쉐어·에어드롭', ['a', 'b'], '블루투스로 상대를 찾은 뒤, 기기끼리 바로 잇는 빠른 와이파이로 보냅니다.', true],
      folder: ['공유 폴더', ['a', 'ap', 'b'], '같은 공유기 안에서만 오갑니다. 바깥 인터넷으로 나가지 않습니다.'],
      talk: ['카카오톡', ['a', 'ap', 'sv', 'ap2', 'b'], '회사의 서버를 거쳐 상대에게 갑니다. 일반 화질이면 사진이 작아집니다.'],
      cloud: ['클라우드', ['a', 'ap', 'sv', 'ap2', 'b'], '서버에 원본을 저장해 두고, 권한이 있는 사람이 링크로 엽니다. 올린 파일은 서버에 남습니다.']
    };
    // 거리: [그림에 쓸 말, 표에 쓸 설명]. 제품이 안내하는 값과 흔한 실내 환경을 바탕으로 한 어림값이다.
    const FAR = {
      bt: ['약 10m 안', '벽이나 사람이 가로막으면 더 짧아집니다.'],
      near: ['약 10m 안', '블루투스로 상대를 찾으므로 가까이 있어야 합니다.'],
      folder: ['같은 공유기 안 (실내 약 20~50m)', '와이파이가 닿는 곳까지입니다. 유선 랜으로 이어져 있으면 더 멀어도 됩니다.'],
      talk: ['거리 제한 없음', '두 사람 모두 인터넷이 되어야 합니다.'],
      cloud: ['거리 제한 없음', '두 사람 모두 인터넷이 되어야 합니다.']
    };
    const phone = ([x, y], name) => `<rect x="${x - 26}" y="${y - 44}" width="52" height="88" rx="9" fill="#0f172a"/><rect x="${x - 21}" y="${y - 36}" width="42" height="68" rx="3" fill="#dbeafe"/><text x="${x}" y="${y + 64}">${name}</text>`;
    const router = ([x, y], name) => `<path d="M${x - 16} ${y - 12}v-22M${x + 16} ${y - 12}v-22" stroke="#0f766e" stroke-width="4"/><rect x="${x - 34}" y="${y - 14}" width="68" height="28" rx="7" fill="#0f766e"/><circle cx="${x - 18}" cy="${y}" r="4" fill="#fff"/><circle cx="${x - 4}" cy="${y}" r="4" fill="#fff"/><text x="${x}" y="${y + 34}" data-lab-r>${name}</text>`;
    const $ = box(el, '사진이 지나가는 길', '방법을 누르면 사진이 움직입니다. 어디를 거치는지, 얼마나 멀리 보낼 수 있는지, 어디에 사본이 남는지 살펴보세요.',
      `<div class="row">${Object.entries(WAY).map(([k, w]) => `<button class="btn small" data-w="${k}">${w[0]}</button>`).join('')}</div>
       <div class="cat-wrap"><svg class="s-map" viewBox="0 0 680 310" role="img" aria-label="보내는 휴대폰, 공유기, 서버, 받는 휴대폰을 잇는 그림">
        <polyline data-line fill="none" stroke="#2563eb" stroke-width="5" stroke-dasharray="3 10" stroke-linecap="round"/>
        ${phone(P.a, '보내는 사람')}${phone(P.b, '받는 사람')}${router(P.ap, '공유기')}<g data-far>${router(P.ap2, '상대 쪽 공유기')}</g>
        <g><path d="M300 66a20 20 0 0 1 4-39 28 28 0 0 1 53-6 23 23 0 0 1 23 45z" fill="#e0e7ff" stroke="#4f46e5" stroke-width="3"/><text x="340" y="54">서버</text></g>
        <g data-copy><rect x="396" y="24" width="36" height="28" rx="4" fill="#fff" stroke="#c2410c" stroke-width="3"/><path d="M400 47l9-11 7 7 5-5 7 9z" fill="#c2410c"/><text x="478" y="44" style="fill:#c2410c">사본 저장</text></g>
        <g data-photo><rect x="-18" y="-14" width="36" height="28" rx="4" fill="#fff" stroke="#c2410c" stroke-width="3"/><path d="M-14 9l9-11 7 7 5-5 7 9z" fill="#c2410c"/><circle cx="8" cy="-6" r="3" fill="#c2410c"/></g>
        <g><path d="M136 274H544M146 267l-10 7 10 7M534 267l10 7-10 7" fill="none" stroke="#475569" stroke-width="2.5"/><rect data-fr y="259" height="30" rx="15" fill="#fef9c3" stroke="#ca8a04" stroke-width="2"/><text x="340" y="279" data-ft></text></g>
       </svg></div><div class="out" data-o aria-live="polite"></div>
       <div class="table-wrap" style="margin-top:12px"><table><tr><th>방법</th><th>전송 가능 거리</th><th>알아 둘 점</th></tr>${Object.keys(WAY).map(k => `<tr data-tr="${k}"><td><b>${WAY[k][0]}</b></td><td>${FAR[k][0]}</td><td>${FAR[k][1]}</td></tr>`).join('')}</table></div>
       <p><small>거리는 장애물이 적을 때의 어림값이며 기종과 장소에 따라 다릅니다.</small></p>`);
    let anim;
    const show = k => {
      const [, way, text, direct] = WAY[k], pts = way.map(p => P[p]), svr = way.includes('sv');
      el.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === k));
      $('[data-line]').setAttribute('points', pts.map(p => p.join()).join(' '));
      $('[data-far]').style.opacity = svr ? 1 : .15;
      $('[data-copy]').style.display = svr ? '' : 'none';
      const small = k === 'talk', at = (p, s = 1) => `translate(${p[0]}px,${p[1]}px) scale(${s})`;
      if (anim) anim.cancel();
      const last = at(P.b, small ? .6 : 1), ph = $('[data-photo]');
      ph.style.transform = last;
      if (!calm()) anim = ph.animate(pts.map((p, i) => ({ transform: at(p, small && i >= 2 ? .6 : 1) })), { duration: direct ? 1800 : pts.length * 800, easing: 'linear' });
      const w = k === 'folder' ? 270 : 170;
      $('[data-fr]').setAttribute('x', 340 - w / 2); $('[data-fr]').setAttribute('width', w); $('[data-ft]').textContent = FAR[k][0];
      el.querySelectorAll('[data-tr]').forEach(r => r.style.background = r.dataset.tr === k ? '#dbeafe' : '');
      say($('[data-o]'), `${WAY[k][0]}: ${text}\n전송 가능 거리: ${FAR[k][0]}. ${FAR[k][1]}`);
    };
    el.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) show(b.dataset.w); });
    show('bt');
  }

  // ---------- 5. 권한 ----------
  function shareperm(el) {
    const $ = box(el, '공유 권한 실험실', '체험 학습 사진 폴더의 공유 설정을 바꿔 보세요. 모둠원 한 명이 링크를 다른 단체 채팅방에 실수로 올렸습니다.',
      `<div class="row"><label>볼 수 있는 대상 <select data-w>${options({ link: '링크가 있는 모든 사용자', only: '제한됨 (초대한 사람만)' })}</select></label><label>역할 <select data-r>${options({ edit: '편집자', comment: '댓글 작성자', view: '뷰어' })}</select></label></div>
       <div class="table-wrap"><table data-t></table></div><div class="out" data-o aria-live="polite"></div>`);
    const run = () => {
      const open = $('[data-w]').value === 'link', r = $('[data-r]').value;
      const can = yes => [yes, yes && r !== 'view', yes && r === 'edit'].map(v => `<td class="${v ? 's-ok' : 's-no'}">${v ? '가능' : '불가'}</td>`).join('');
      $('[data-t]').innerHTML = `<tr><th>누가</th><th>보기</th><th>댓글</th><th>고치기·지우기</th></tr>` + [['초대한 모둠원', true], ['링크를 받은 다른 반 학생', open], ['링크를 전달받은 모르는 사람', open]].map(([n, y]) => `<tr><td><b>${n}</b></td>${can(y)}</tr>`).join('');
      const [t, k] = open ? (r === 'edit' ? ['모르는 사람이 사진을 지울 수도 있습니다. 가장 위험한 설정입니다.', 'bad'] : ['지우지는 못해도 모르는 사람이 친구들의 얼굴을 볼 수 있습니다.', 'bad'])
        : r === 'view' ? ['링크가 퍼져도 초대한 사람만 볼 수 있습니다. 보기만 필요하다면 가장 알맞습니다.', 'good'] : ['바깥 사람은 막았습니다. 모둠원에게 이 역할까지 꼭 필요한지 생각해 보세요.', ''];
      say($('[data-o]'), t + (open || r !== 'view' ? '' : '\n그래도 내려받은 사진까지 막아 주지는 못합니다.'), k);
    };
    el.addEventListener('change', run); run();
  }

  // ---------- 6. 작전 게임 ----------
  function sharemission(el) {
    const WAYS = { bt: '블루투스', near: '퀵쉐어·에어드롭', talk: '카카오톡', cloud: '클라우드', folder: '공유 폴더', stop: '보내지 않는다' };
    const M = [
      ['인터넷이 안 되는 산속 버스 안. 안드로이드폰을 쓰는 옆자리 친구에게 사진 3장을 보낸다.', ['bt', 'near'], '기기끼리 바로 잇는 방법은 인터넷이 없어도 됩니다.'],
      ['전학 간 친구와 원본 사진 100장을 함께 보고 싶다.', ['cloud'], '멀고 용량이 크므로 클라우드 폴더에 초대하는 것이 알맞습니다.'],
      ['모둠원 네 명이 발표 자료 하나를 각자 집에서 함께 고친다.', ['cloud'], '한 파일을 함께 고치려면 클라우드가 알맞습니다. 파일을 주고받으면 여러 판이 생겨 헷갈립니다.'],
      ['결석한 친구에게 칠판의 준비물 사진 한 장을 빨리 알려 준다.', ['talk'], '작은 사진 한 장을 멀리 있는 한 사람에게 보내는 데 편리합니다.'],
      ['아이폰을 쓰는 짝에게 화질을 그대로 살린 1분 영상을 보낸다. 나도 아이폰을 쓴다.', ['near'], '가까이 있는 아이폰끼리는 에어드롭이 빠르고 화질도 유지됩니다.'],
      ['컴퓨터실의 PC가 모두 같은 네트워크에 있고 기기끼리 통신도 된다. 인터넷 없이 수업 파일을 나눠 준다.', ['folder'], '같은 네트워크의 컴퓨터끼리는 공유 폴더로 나눌 수 있습니다.'],
      ['친구가 졸다가 찍힌 웃긴 사진을 단체 채팅방에 올리려고 한다. 친구는 아직 모른다.', ['stop'], '방법보다 먼저 확인할 것은 동의입니다. 허락 없이 얼굴 사진을 퍼뜨리면 안 됩니다.']
    ];
    const $ = box(el, '공유 작전 게임', '상황을 읽고 가장 알맞은 방법을 고르세요. 상황은 모두 7개입니다.',
      `<p class="question" data-m></p><div class="row" data-b>${Object.entries(WAYS).map(([k, v]) => `<button class="btn small" data-a="${k}">${v}</button>`).join('')}</div><div class="out" data-o aria-live="polite"></div><div class="row"><button class="btn primary small" data-next>다음 상황</button></div>`);
    let list, i, score, first;
    const draw = () => { $('[data-m]').textContent = `${i + 1}/${M.length}  ${list[i][0]}`; first = true; $('[data-next]').hidden = true; $('[data-b]').hidden = false; say($('[data-o]'), `지금까지 한 번에 맞힌 상황: ${score}개`); };
    const start = () => { list = shuffle([...M]); i = 0; score = 0; $('[data-next]').textContent = '다음 상황'; draw(); };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a) {
        const ok = list[i][1].includes(b.dataset.a);
        if (ok && first) score++;
        first = false;
        if (!ok) return say($('[data-o]'), '더 알맞은 방법이 있습니다. 거리, 인터넷, 용량, 동의를 차례로 따져 보세요.', 'bad');
        say($('[data-o]'), `알맞은 선택입니다. ${list[i][2]}` + (i === M.length - 1 ? `\n작전 끝! 7개 중 ${score}개를 한 번에 맞혔습니다.` : ''), 'good');
        $('[data-b]').hidden = true; $('[data-next]').hidden = false;
        if (i === M.length - 1) $('[data-next]').textContent = '다시 도전하기';
      } else if ('next' in b.dataset) { if (i === M.length - 1) start(); else { i++; draw(); } }
    });
    start();
  }

  Object.assign(window.INFO_LABS, { sharenet, shareqr, sharerace, sharepath, shareperm, sharemission });
})();
