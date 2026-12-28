// 5단원 실험실 — labs.js 다음에 불러온다. 사람, 메시지, 앱은 모두 지어낸 것이다.
(() => {
  const { box, say, classify } = window.INFO_LABS.helpers;
  const all = (el, s) => [...el.querySelectorAll(s)];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const techrole = el => classify(el, '어떤 기술일까', '여러 기술이 함께 쓰입니다. 문장에서 가장 중심이 되는 기술을 고르세요.', [
    ['축사의 온도계가 1분마다 값을 네트워크로 보낸다', 'i'], ['기침 소리를 듣고 아픈 돼지를 가려낸다', 'a'],
    ['집과 학교에서 같은 문서를 이어서 고친다', 'c'], ['1년 치 교통카드 기록 수억 건을 살펴 새 버스 노선을 찾는다', 'b'],
    ['가로등이 고장을 스스로 관리소에 알린다', 'i'], ['작은 회사가 서버를 사지 않고 인터넷으로 빌려 쓴다', 'c'],
    ['사진을 보고 잎의 병 이름을 알려 준다', 'a'], ['수많은 환자의 생활 기록을 모아 병과 습관의 관계를 찾는다', 'b']
  ], { i: '사물 인터넷', c: '클라우드', b: '빅데이터', a: '인공지능' }, '모두 맞혔습니다. 스마트 축사에서 네 기술이 일하는 순서를 말해 보세요.', '사물이 보내는지, 빌려 쓰는지, 아주 많은 기록을 살피는지, 배워서 판단하는지 구별해 보세요.');

  // ---------- 기술 섞기 ----------
  function techmix(el) {
    const T = ['투명 모니터', '자율주행', '웨어러블', '메타버스', '인공지능 비서', '사물 인터넷 센서', '드론', '디지털 트윈', '음성 인식', '3D 프린터'];
    const P = ['교실', '급식실', '병원', '농장', '박물관', '버스 정류장', '바닷가', '전통 시장', '놀이터', '재난 현장'];
    const W = ['처음 온 외국인', '휠체어를 타는 사람', '혼자 사는 어르신', '아이를 데리고 온 가족', '밤늦게 일하는 사람', '눈이 잘 보이지 않는 사람', '시험을 앞둔 학생'];
    const $ = box(el, '기술 섞기', '두 기술, 장소, 도울 사람을 뽑아 새로운 쓰임을 한 문장으로 만드세요. 마음에 드는 칸은 고정하고 나머지만 다시 뽑을 수 있습니다.',
      `<div class="u-cards">${['기술 1', '기술 2', '장소', '도울 사람'].map((n, i) => `<div><small>${n}</small><b data-c="${i}"></b><label><input type="checkbox" data-l="${i}"> 고정</label></div>`).join('')}</div><div class="row"><button class="btn primary small" data-roll>다시 뽑기</button></div><div class="out" data-o aria-live="polite"></div>`);
    const v = [];
    const roll = () => {
      [T, T, P, W].forEach((list, i) => { if ($(`[data-l="${i}"]`).checked) return; let x; do x = pick(list); while (i < 2 && x === v[1 - i]); v[i] = x; $(`[data-c="${i}"]`).textContent = x; });
      say($('[data-o]'), `문장 틀: ${v[2]}에서 ${v[3]}의 [어떤 어려움]을 ${v[0]} + ${v[1]} 기술로 [어떻게] 돕는다.\n질문 1. 바로 생길 변화는? 질문 2. 그 변화가 또 부르는 변화는? 질문 3. 이 기술을 쓰지 못하는 사람은 누구일까?`);
    };
    $('[data-roll]').addEventListener('click', roll); roll();
  }

  // ---------- 할 일 나누기 ----------
  function worktask(el) {
    const JOB = {
      간호사: ['체온과 혈압을 재어 기록하기', '약의 종류와 양 확인하기', '불안해하는 환자 안심시키기', '갑자기 나빠진 상태 알아차리기', '근무 순서 짜기'],
      '그래픽 디자이너': ['고객이 바라는 것 알아내기', '시안 여러 장 그리기', '저작권 문제 확인하기', '사진 배경 지우기', '마지막 안을 고르고 설명하기'],
      농부: ['물과 비료 주기', '병든 잎 찾기', '무엇을 심을지 정하기', '익은 열매 따기', '손님과 믿음 쌓기'],
      교사: ['객관식 채점하기', '학생의 고민 듣기', '수업 자료 만들기', '모둠의 다툼 풀기', '출결 기록하기'],
      '택배 기사': ['배송 순서 정하기', '무거운 상자 옮기기', '잘못 온 물건 해결하기', '배송 완료 알리기', '계단 많은 집에 전달하기']
    };
    const WHO = ['기계에 맡김', '함께 함', '사람이 함'];
    const $ = box(el, '할 일 나누기', '직업을 다섯 가지 일로 쪼갰습니다. 10년 뒤 누가 하면 좋을지 정하고 까닭을 말해 보세요. 정답은 없습니다.',
      `<div class="row"><label>직업 <select data-j>${Object.keys(JOB).map(j => `<option>${j}</option>`).join('')}</select></label></div><div class="table-wrap" data-t></div><div class="u-share" data-b aria-hidden="true"></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const v = all(el, '[data-w]').map(s => s.value), n = WHO.map((_, i) => v.filter(x => x === String(i)).length), left = v.filter(x => x === '').length;
      $('[data-b]').innerHTML = n.map((c, i) => c ? `<span class="w${i}" style="flex:${c}">${WHO[i]} ${c}</span>` : '').join('');
      say($('[data-o]'), left ? `${left}가지 일이 남았습니다.` : `${WHO.map((w, i) => `${w} ${n[i]}`).join(', ')}\n${n[0] === 5 ? '모두 기계에 맡겼습니다. 잘못되었을 때 책임지고 설명할 사람은 누구인가요?' : n[2] === 5 ? '모두 사람이 합니다. 사람이 지치거나 시간이 모자랄 때 도움받을 일은 없을까요?' : '줄어든 시간을 어떤 일에 더 쓰면 좋을까요? 짝과 다르게 고른 일을 하나 찾아 까닭을 견주어 보세요.'}`);
    };
    const load = () => { $('[data-t]').innerHTML = `<table>${JOB[$('[data-j]').value].map(t => `<tr><td>${t}</td><td><select data-w aria-label="${t}"><option value="">선택</option>${WHO.map((w, i) => `<option value="${i}">${w}</option>`).join('')}</select></td></tr>`).join('')}</table>`; draw(); };
    $('[data-j]').addEventListener('change', load); $('[data-t]').addEventListener('change', draw); load();
  }

  // ---------- 역량 그래프 ----------
  function radar(el) {
    const N = ['지식 정보 처리', '컴퓨팅 사고', '창의적 사고', '협력적 소통', '공동체 역량'], CX = 250, CY = 165, R = 115;
    const now = [3, 2, 3, 4, 3], need = [4, 4, 4, 4, 3];
    const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return [CX + Math.cos(a) * R * v / 5, CY + Math.sin(a) * R * v / 5]; };
    const poly = a => a.map((v, i) => pt(i, v).map(x => x.toFixed(1)).join(',')).join(' ');
    const $ = box(el, '역량 그래프', '관심 분야에 필요한 정도와 지금의 나를 1~5점으로 정하세요. 차이가 큰 곳이 첫걸음을 내디딜 곳입니다. 점수는 저장되지 않습니다.',
      `<div class="cat-wrap"><svg viewBox="0 0 500 320" class="s-map u-plot" role="img" aria-label="다섯 가지 역량의 방사형 그래프">${[1, 2, 3, 4, 5].map(v => `<polygon points="${poly(Array(5).fill(v))}" fill="none" stroke="#cbd5e1"/>`).join('')}${N.map((n, i) => { const [x, y] = pt(i, 5.9); return `<line x1="${CX}" y1="${CY}" x2="${pt(i, 5)[0]}" y2="${pt(i, 5)[1]}" stroke="#cbd5e1"/><text x="${x}" y="${y + 5}" style="text-anchor:${['middle', 'start', 'start', 'end', 'end'][i]}">${n}</text>`; }).join('')}<polygon data-need fill="none" stroke="#c2410c" stroke-width="3" stroke-dasharray="7 5"/><polygon data-now fill="rgba(29,78,216,.22)" stroke="#1d4ed8" stroke-width="3"/></svg></div>
       <div class="v-key"><span>━ 지금의 나 (파란 면)</span><span>╌ 필요한 정도 (주황 점선)</span></div>
       <div class="table-wrap"><table><tr><th>역량</th><th>지금의 나</th><th>필요한 정도</th></tr>${N.map((n, i) => `<tr><td>${n}</td>${[now, need].map((a, k) => `<td><input type="range" min="1" max="5" value="${a[i]}" data-k="${k}" data-i="${i}" aria-label="${n} ${k ? '필요한 정도' : '지금의 나'}"> <b>${a[i]}</b></td>`).join('')}</tr>`).join('')}</table></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      $('[data-now]').setAttribute('points', poly(now)); $('[data-need]').setAttribute('points', poly(need));
      const gap = need.map((v, i) => v - now[i]), m = Math.max(...gap);
      say($('[data-o]'), m <= 0 ? '필요한 정도를 모두 채웠습니다. 더 도전할 분야를 찾거나, 점수의 근거가 되는 경험을 하나씩 떠올려 보세요.' : `차이가 가장 큰 역량: ${N.filter((_, i) => gap[i] === m).join(', ')} (${m}점)\n이번 학기에 할 수 있는 작은 일을 기한과 함께 정해 보세요.`);
    };
    el.addEventListener('input', e => { const t = e.target; if (!('i' in t.dataset)) return; (t.dataset.k === '1' ? need : now)[+t.dataset.i] = +t.value; t.nextElementSibling.textContent = t.value; draw(); });
    draw();
  }

  const infokind = el => classify(el, '지킬까, 나눌까', '이 정보가 널리 알려지면 누구에게 좋고 누가 다칠 수 있는지 생각하고 고르세요.', [
    ['친구가 병원에서 진료받은 내용', 'k'], ['산사태로 막힌 도로의 위치', 's'], ['가족의 통장 번호와 비밀번호', 'k'], ['새로 퍼지는 악성 코드의 특징과 막는 방법', 's'],
    ['군부대의 경비 근무 시간표', 'k'], ['우리 동네의 미세 먼지 농도', 's'], ['짝이 지금 있는 실시간 위치', 'k'], ['누구나 지원할 수 있는 청소년 일자리 공고', 's']
  ], { k: '지켜야 할 정보', s: '나누면 이로운 정보' }, '모두 맞혔습니다. "실시간 위치"를 나누어야 할 때는 언제일까요?', '한 사람이나 나라의 안전을 해칠 수 있는지 살펴보세요.');

  // ---------- 조각 맞추기 ----------
  function mosaic(el) {
    // 지어낸 학생 300명. 같은 수열을 써서 누구의 화면에서나 같은 결과가 나오게 한다.
    let seed = 7; const rnd = n => { seed = (seed * 16807) % 2147483647; return seed % n; };
    const ME = { g: 2, b: 3, c: 4, m: 5 };
    const who = [ME, ...Array.from({ length: 299 }, () => ({ g: 1 + rnd(3), b: 1 + rnd(6), c: 1 + rnd(10), m: 1 + rnd(12) }))];
    // 넷이 모두 겹치는 사람이 있으면 생일 달을 바꾸어 마지막에 한 명만 남게 한다.
    who.slice(1).forEach(p => { if (p.g === 2 && p.b === 3 && p.c === 4 && p.m === 5) p.m = 9; });
    const POST = [['g', '"수학여행 다음 주다!" 2학년만 가는 행사', '학년'], ['b', '"3번 버스 또 만원…" 등굣길 사진', '타는 버스'], ['c', '체육관에서 배드민턴 라켓을 든 손', '동아리'], ['m', '"5월은 내 생일 있는 달" 케이크 사진', '생일이 있는 달']];
    const $ = box(el, '조각 맞추기', '학생이 300명인 가상의 학교에서 "달빛고래"라는 별명의 학생이 올린 글입니다. 이름도 얼굴도 없습니다. 게시물을 하나씩 더하면 몇 명이 남을지 먼저 예측하세요.',
      `<div class="u-posts">${POST.map(([k, t, n]) => `<label><input type="checkbox" value="${k}"><span>${t}</span><small>알 수 있는 것: ${n}</small></label>`).join('')}</div><div class="u-dots" data-d aria-hidden="true"></div><div class="out" data-o aria-live="polite"></div>`);
    const draw = () => {
      const on = all(el, 'input:checked').map(i => i.value), ok = who.map(p => on.every(k => p[k] === ME[k])), n = ok.filter(Boolean).length;
      $('[data-d]').innerHTML = who.map((_, i) => ok[(i * 77) % 300] ? '<i class="on"></i>' : '<i></i>').join('');
      say($('[data-o]'), `남은 사람: ${n}명\n${n === 1 ? '한 명으로 정해졌습니다. 하나씩은 흔한 이야기였지만 모으면 이름표가 됩니다. 어느 게시물을 빼거나 고치면 가장 안전해질까요?' : on.length ? `게시물 ${on.length}개로 ${300 - n}명이 빠졌습니다.` : '아직 아무 게시물도 보지 않았습니다.'}`, n === 1 ? 'bad' : '');
    };
    el.addEventListener('change', draw); draw();
  }

  // ---------- 꼭 필요한 만큼만 ----------
  function permission(el) {
    const ITEM = [['학교 이름', 1, '학교마다 메뉴가 달라서 필요합니다.'], ['알림 보내기', 1, '아침에 메뉴를 알려 주려면 필요합니다.'], ['피하고 싶은 알레르기 음식', 2, '표시 기능을 쓸 때만 필요합니다. 건강 정보이므로 기기 안에만 두고, 원하는 사람만 넣게 합니다.'], ['연락처', 0, '메뉴를 보여 주는 데 필요 없고 친구들의 번호까지 넘어갑니다.'], ['정확한 위치', 0, '학교 이름을 고르면 되므로 필요 없습니다.'], ['마이크', 0, '소리를 들을 까닭이 없습니다.'], ['사진첩 전체', 0, '급식 사진을 올리는 기능이 있더라도 고른 사진만 주면 됩니다.'], ['이름과 생년월일', 0, '누구인지 몰라도 메뉴를 보여 줄 수 있습니다.']];
    const $ = box(el, '꼭 필요한 만큼만', '학교 급식 메뉴를 보여 주는 가상의 앱 "오늘급식"이 아래 여덟 가지를 요구합니다. 허용할 것만 고르세요.',
      `<div class="u-posts">${ITEM.map(([n], i) => `<label><input type="checkbox" data-i="${i}"><span>${n}</span><small data-r="${i}"></small></label>`).join('')}</div><div class="row"><button class="btn primary small" data-ok>확인하기</button></div><div class="out" data-o aria-live="polite">앱의 목적을 먼저 한 문장으로 말해 보세요.</div>`);
    $('[data-ok]').addEventListener('click', () => {
      const on = ITEM.map((_, i) => $(`[data-i="${i}"]`).checked);
      ITEM.forEach(([, need, why], i) => { const r = $(`[data-r="${i}"]`); r.textContent = `${['필요 없음', '필요함', '선택'][need]}: ${why}`; r.className = need === 2 || on[i] === !!need ? 's-good' : 's-bad'; });
      const over = ITEM.filter(([, n], i) => !n && on[i]).length, miss = ITEM.filter(([, n], i) => n === 1 && !on[i]).length;
      say($('[data-o]'), !over && !miss ? '목적에 꼭 필요한 것만 허용했습니다. 실제 앱에서도 까닭을 알 수 없는 권한은 거절해 보세요.' : `필요 없는데 허용한 것 ${over}개, 필요한데 거절한 것 ${miss}개입니다. 아래 까닭을 읽고 다시 골라 보세요.`, !over && !miss ? 'good' : '');
    });
  }

  const ciakind = el => classify(el, '세 원칙 가운데 무엇이 깨졌나', '가장 직접 깨진 원칙을 하나 고르세요.', [
    ['접속이 한꺼번에 몰려 수강 신청 사이트가 멈추었다', 'a'], ['퇴직한 직원이 아직도 고객 명단을 볼 수 있다', 'c'],
    ['누군가 계좌 번호를 몰래 다른 번호로 바꾸었다', 'i'], ['랜섬웨어가 파일을 잠가 과제를 열 수 없다', 'a'],
    ['공용 컴퓨터에 로그인을 남겨 두어 다른 사람이 메일을 읽었다', 'c'], ['내려받은 파일이 원래와 다르게 고쳐져 있었다', 'i']
  ], { c: '기밀성', i: '무결성', a: '가용성' }, '모두 맞혔습니다. 실제 사건에서는 두 가지 이상이 함께 깨지기도 합니다.', '훔쳐보았는지, 바뀌었는지, 쓸 수 없게 되었는지 물어보세요.');

  // ---------- 수상한 문자 ----------
  function phish(el) {
    const MSG = [
      ['모르는 번호 010-0000-0000', [['[빠른택배]', 0, '회사 이름은 누구나 흉내 낼 수 있습니다. 이름만으로는 진짜인지 알 수 없습니다.'], ['고객님의 주소가 틀려', 0, '흔한 핑계이지만 이것만으로 단정할 수는 없습니다.'], ['오늘 안에 확인하지 않으면 반송됩니다.', 1, '서두르게 해서 생각할 틈을 빼앗습니다.'], ['ppareun-taekbae.check-kr.example', 1, '회사 이름을 섞었지만 진짜 주인은 맨 끝의 check-kr.example입니다.'], ['앱을 설치하고', 1, '문자로 받은 앱은 악성 코드일 수 있습니다. 앱은 공식 스토어에서만 받습니다.'], ['수수료 500원을 결제하세요.', 1, '적은 돈이라 안심하게 하고 카드 정보를 빼냅니다.']]],
      ['프로필이 친구와 같은 계정', [['나야!', 0, '프로필 사진과 이름은 베낄 수 있습니다. 이것만으로 친구라고 믿지 않습니다.'], ['폰이 고장 나서 이 계정으로 보내.', 1, '원래 번호로 확인하지 못하게 막는 말입니다.'], ['지금 통화는 안 돼.', 1, '목소리로 확인하지 못하게 합니다.'], ['인증 번호가 갈 텐데 나한테 알려 줘.', 1, '인증 번호는 내 계정의 두 번째 열쇠입니다. 누구에게도 알려 주지 않습니다.'], ['다른 애들한테는 비밀이야.', 1, '주변에 물어보지 못하게 만드는 말입니다.']]]
    ];
    const $ = box(el, '수상한 문자', '지어낸 메시지입니다. 위험을 알려 주는 부분을 모두 눌러 보세요. 이름처럼 그것만으로는 판단할 수 없는 부분도 섞여 있습니다.',
      `<div class="row">${MSG.map((_, i) => `<button class="btn small" data-m="${i}">메시지 ${i + 1}</button>`).join('')}</div><div class="u-msg" data-b></div><div class="out" data-o aria-live="polite"></div>`);
    let cur = 0, found;
    const show = i => {
      cur = i; found = new Set(); all(el, '[data-m]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === i));
      $('[data-b]').innerHTML = `<small>${MSG[i][0]}</small>${MSG[i][1].map(([t], k) => `<button data-p="${k}">${t}</button>`).join(' ')}`;
      say($('[data-o]'), `위험한 부분은 모두 ${MSG[i][1].filter(p => p[1]).length}곳입니다.`);
    };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if ('m' in b.dataset) return show(+b.dataset.m);
      if (!('p' in b.dataset)) return;
      const [t, bad, why] = MSG[cur][1][+b.dataset.p], total = MSG[cur][1].filter(p => p[1]).length;
      b.className = bad ? 'hit' : 'meh'; if (bad) found.add(b.dataset.p);
      say($('[data-o]'), `"${t}"\n${why}\n${found.size === total ? `${total}곳을 모두 찾았습니다. 이제 어떻게 확인할까요? 메시지 속 링크나 번호가 아니라 원래 알던 앱과 번호로 확인합니다.` : `찾은 곳 ${found.size} / ${total}`}`, found.size === total ? 'good' : '');
    });
    show(0);
  }

  // ---------- 비밀번호 시간 ----------
  function pwtime(el) {
    const SET = [['숫자 (10가지)', 10], ['소문자 (26가지)', 26], ['소문자 + 숫자 (36가지)', 36], ['대소문자 + 숫자 (62가지)', 62], ['대소문자 + 숫자 + 특수 문자 (94가지)', 94]];
    const $ = box(el, '비밀번호를 모두 시도하는 시간', '진짜 비밀번호를 넣지 않습니다. 문자의 종류와 길이만 바꿉니다. 1초에 100억 번 시도한다고 할 때, 모두 해 보는 데 걸리는 시간을 예측하세요.',
      `<div class="table-wrap"><table><tr><th></th><th>문자 종류</th><th>길이</th><th>모두 해 보는 시간</th></tr>${['가', '나'].map((n, i) => `<tr><th>${n}</th><td><select data-s="${i}" aria-label="${n} 문자 종류">${SET.map(([t], k) => `<option value="${k}" ${k === (i ? 1 : 4) ? 'selected' : ''}>${t}</option>`).join('')}</select></td><td><input type="range" min="4" max="20" value="${i ? 12 : 8}" data-l="${i}" aria-label="${n} 길이"> <b data-n="${i}"></b></td><td data-t="${i}"></td></tr>`).join('')}</table></div><div class="out" data-o aria-live="polite"></div>`);
    const big = v => v < 10 ? +v.toFixed(1) : v < 1e4 ? Math.round(v).toLocaleString() : v < 1e8 ? Math.round(v / 1e4).toLocaleString() + '만 ' : v < 1e12 ? Math.round(v / 1e8).toLocaleString() + '억 ' : Math.round(v / 1e12).toLocaleString() + '조 ';
    const time = s => {
      if (s < 1) return '1초도 안 됨';
      const [u, n] = [[31557600, '년'], [86400, '일'], [3600, '시간'], [60, '분'], [1, '초']].find(([u]) => s >= u);
      return s / u >= 1e16 ? '1경 년보다 긴 시간' : `약 ${big(s / u)}${n}`;
    };
    const draw = () => {
      const w = [0, 1].map(i => { const k = SET[+$(`[data-s="${i}"]`).value][1], l = +$(`[data-l="${i}"]`).value, n = k ** l; $(`[data-n="${i}"]`).textContent = l + '자리'; $(`[data-t="${i}"]`).textContent = time(n / 1e10); return n; });
      const r = Math.max(...w) / Math.min(...w);
      say($('[data-o]'), r === 1 ? '두 비밀번호의 경우의 수가 같습니다.' : `${w[0] > w[1] ? '가' : '나'}의 경우의 수가 ${r < 1e4 ? +r.toFixed(1) : r < 1e8 ? '약 ' + Math.round(r / 1e4).toLocaleString() + '만 ' : '1억 '}배${r >= 1e8 ? '보다 더' : ''} 많습니다.\n무작위로 만든 비밀번호일 때의 계산입니다. 이름, 생일, 흔한 낱말은 공격하는 쪽이 먼저 넣어 보므로 이보다 훨씬 빨리 뚫립니다.`);
    };
    el.addEventListener('input', draw); draw();
  }

  Object.assign(window.INFO_LABS, { techrole, techmix, worktask, radar, infokind, mosaic, permission, ciakind, phish, pwtime });
})();
