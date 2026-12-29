// 진도 트랙 실험실. 각 함수는 빈 요소를 받아 실험 화면을 그린다.
window.INFO_LABS = (() => {
  const box = (el, title, desc, html) => {
    el.className = 'lab';
    el.innerHTML = `<h5>실험실: ${title}</h5><p>${desc}</p>${html}`;
    return s => el.querySelector(s);
  };
  const say = (node, text, kind = '') => { node.textContent = text; node.className = 'out ' + kind; };
  const parseIp = s => {
    const p = s.trim().split('.');
    return p.length === 4 && p.every(x => /^\d{1,3}$/.test(x) && +x <= 255) ? p.map(Number) : null;
  };

  function ip(el) {
    const $ = box(el, 'IP 주소를 2진수로', '네 칸에 숫자를 넣으면 컴퓨터가 다루는 32비트로 바꿔 줍니다. 256도 넣어 보세요.',
      `<div class="row">${[192, 168, 1, 130].map((v, i) => `<input type="number" min="0" max="255" value="${v}" aria-label="${i + 1}번째 칸">`).join('<b>.</b>')}</div><div class="table-wrap" data-t></div><div class="out" data-o aria-live="polite"></div>`);
    const inputs = [...el.querySelectorAll('input')];
    const draw = () => {
      const v = inputs.map(i => i.value);
      const bad = v.findIndex(x => !/^\d+$/.test(x) || +x > 255);
      if (bad >= 0) { $('[data-t]').innerHTML = ''; return say($('[data-o]'), `${bad + 1}번째 칸은 0부터 255까지의 정수여야 합니다. 8비트로는 256가지 값을 나타내고, 가장 큰 값은 255입니다.`, 'bad'); }
      const w = [128, 64, 32, 16, 8, 4, 2, 1];
      $('[data-t]').innerHTML = `<table class="bits"><tr><th>값</th>${w.map(x => `<th>${x}</th>`).join('')}</tr>${v.map(x => `<tr><th>${+x}</th>${w.map(b => `<td class="${+x & b ? 'on' : ''}">${+x & b ? 1 : 0}</td>`).join('')}</tr>`).join('')}</table>`;
      const n = +v[0], parts = w.filter(b => n & b);
      say($('[data-o]'), `첫 칸 ${n} = ${parts.join(' + ') || 0}\n전체 32비트: ${v.map(x => (+x).toString(2).padStart(8, '0')).join('.')}`);
    };
    inputs.forEach(i => i.addEventListener('input', draw));
    draw();
  }

  function packet(el) {
    const $ = box(el, '패킷으로 나누고 다시 맞추기', '보낼 문장을 패킷으로 나눠 뒤섞인 순서로 도착시킵니다. 조건을 바꾸며 받은 문장을 비교하세요.',
      `<div class="row"><input type="text" maxlength="40" value="내일 3교시는 컴퓨터실에서 만나요" aria-label="보낼 문장" style="flex:1;min-width:220px"></div>
       <div class="row"><label><input type="checkbox" data-n checked> 패킷에 번호 붙이기</label><label><input type="checkbox" data-l> 패킷 하나 잃어버리기</label><button class="btn primary small" data-go>전송하기</button></div>
       <b>도착한 순서</b><div class="chips" data-c></div><div class="out" data-o aria-live="polite"></div>`);
    const send = () => {
      const chars = [...$('input[type=text]').value];
      if (!chars.length) { $('[data-c]').innerHTML = ''; return say($('[data-o]'), '보낼 문장을 입력하세요.', 'bad'); }
      let ps = [];
      for (let i = 0; i < chars.length; i += 3) ps.push({ no: i / 3 + 1, t: chars.slice(i, i + 3).join('') });
      const total = ps.length, original = ps.map(p => p.no).join();
      let lost = null;
      if ($('[data-l]').checked && total > 1) lost = ps.splice(Math.floor(Math.random() * total), 1)[0];
      const before = ps.map(p => p.no).join();
      for (let tries = 0; tries < 10 && (tries === 0 || (ps.length > 1 && ps.map(p => p.no).join() === before)); tries++)
        for (let i = ps.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ps[i], ps[j]] = [ps[j], ps[i]]; }
      const num = $('[data-n]').checked;
      $('[data-c]').replaceChildren(...ps.map(p => { const c = document.createElement('span'); c.className = 'chip'; c.textContent = (num ? `${p.no}/${total} ` : '') + `[${p.t}]`; return c; }));
      if (num) {
        const got = [];
        for (let i = 1; i <= total; i++) got.push((ps.find(p => p.no === i) || { t: '□□□' }).t);
        say($('[data-o]'), `받은 문장: ${got.join('')}\n` + (lost ? `${lost.no}번이 없다는 것을 알 수 있으니 그 패킷만 다시 요청합니다.` : '번호 순서대로 맞춰 원래 문장을 되찾았습니다.'), lost ? '' : 'good');
      } else say($('[data-o]'), `받은 문장: ${ps.map(p => p.t).join('')}\n순서를 알 수 없습니다.` + (lost ? ' 무엇이 빠졌는지도 알 수 없습니다.' : ''), 'bad');
    };
    $('[data-go]').addEventListener('click', send);
    send();
  }

  function subnet(el) {
    const $ = box(el, '같은 서브넷일까?', '두 기기의 IP 주소와 서브넷 마스크를 넣어 보세요. 마스크가 255인 칸끼리 비교합니다.',
      `<div class="row"><label>기기 1 <input type="text" value="192.168.1.130" data-a></label><label>기기 2 <input type="text" value="192.168.2.7" data-b></label><label>마스크 <select data-m><option>255.255.255.0</option><option>255.255.0.0</option></select></label></div><div class="out" data-o aria-live="polite"></div>`);
    const run = () => {
      const a = parseIp($('[data-a]').value), b = parseIp($('[data-b]').value), m = parseIp($('[data-m]').value);
      if (!a || !b) return say($('[data-o]'), 'IP 주소는 0~255 숫자 네 칸을 마침표로 구분해 입력하세요.', 'bad');
      const net = x => x.map((v, i) => v & m[i]).join('.');
      const same = net(a) === net(b);
      say($('[data-o]'), `기기 1의 네트워크: ${net(a)}\n기기 2의 네트워크: ${net(b)}\n` + (same ? '같은 서브넷입니다. 라우터를 거치지 않고 통신할 수 있습니다.' : '서로 다른 서브넷입니다. 게이트웨이(라우터)를 거쳐야 합니다.'), same ? 'good' : '');
    };
    el.addEventListener('input', run);
    run();
  }

  const POS = { A: [70, 150], B: [220, 50], C: [310, 140], D: [230, 260], E: [410, 270], F: [540, 140] };
  const EDGE = { AB: 2, AD: 3, BC: 1, CD: 1, CE: 4, CF: 2, DE: 2, EF: 1 };
  const cost = (a, b) => EDGE[a + b] || EDGE[b + a];
  const allRoutes = () => {
    const out = [];
    (function go(p, t) {
      const last = p[p.length - 1];
      if (last === 'F') return out.push([p, t]);
      Object.keys(POS).forEach(n => { const c = cost(last, n); if (c && !p.includes(n)) go(p + n, t + c); });
    })('A', 0);
    return out.sort((x, y) => x[1] - y[1] || x[0].length - y[0].length);
  };
  function route(el) {
    const $ = box(el, '가장 빠른 길 찾기', 'A(서울)에서 F(보스턴)까지 도시를 차례로 누르세요. 선 위의 숫자는 걸리는 시간입니다.',
      `<svg class="route" viewBox="0 0 610 320" role="group" aria-label="도시와 연결 시간 그림">
        ${Object.entries(EDGE).map(([k, v]) => { const [a, b] = [POS[k[0]], POS[k[1]]], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; return `<line data-e="${k}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#94a3b8" stroke-width="4"/><circle cx="${x}" cy="${y}" r="14" fill="#fff" stroke="#94a3b8"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#b91c1c">${v}</text>`; }).join('')}
        ${Object.entries(POS).map(([n, [x, y]]) => `<g class="node" data-n="${n}" tabindex="0" role="button" aria-label="도시 ${n}"><circle cx="${x}" cy="${y}" r="25" fill="#fff" stroke="#2563eb" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="18" font-weight="800">${n}</text></g>`).join('')}
      </svg>
      <div class="row"><button class="btn small" data-reset>처음부터</button><button class="btn small" data-all>모든 경로 비교</button></div>
      <div class="out" data-o aria-live="polite"></div><div class="table-wrap" data-h></div>`);
    let path = 'A', found = {};
    const total = p => [...p].slice(1).reduce((s, n, i) => s + cost(p[i], n), 0);
    const draw = msg => {
      el.querySelectorAll('[data-e]').forEach(l => { const k = l.dataset.e, on = path.includes(k) || path.includes(k[1] + k[0]); l.setAttribute('stroke', on ? '#2563eb' : '#94a3b8'); l.setAttribute('stroke-width', on ? 7 : 4); });
      el.querySelectorAll('.node circle').forEach(c => c.setAttribute('fill', path.includes(c.parentNode.dataset.n) ? '#dbeafe' : '#fff'));
      say($('[data-o]'), `${[...path].join(' → ')}   걸린 시간: ${total(path)}` + (msg ? '\n' + msg : ''), path.endsWith('F') ? 'good' : '');
      const list = Object.entries(found).sort((a, b) => a[1] - b[1]);
      $('[data-h]').innerHTML = list.length ? `<table style="margin-top:10px"><tr><th>찾은 경로</th><th>시간</th></tr>${list.map(([p, t]) => `<tr><td>${[...p].join(' → ')}</td><td>${t}</td></tr>`).join('')}</table>` : '';
    };
    const pick = n => {
      if (path.endsWith('F')) path = 'A';
      if (n === 'A') { path = 'A'; return draw(); }
      if (path.includes(n)) return draw('이미 지나온 도시입니다.');
      if (!cost(path[path.length - 1], n)) return draw(`${path[path.length - 1]}에서 ${n}(으)로 바로 가는 길이 없습니다.`);
      path += n;
      if (n === 'F') found[path] = total(path);
      draw(n === 'F' ? '도착했습니다. 더 빠른 길이 있을까요?' : '');
    };
    el.querySelectorAll('.node').forEach(g => {
      g.addEventListener('click', () => pick(g.dataset.n));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(g.dataset.n); } });
    });
    $('[data-reset]').addEventListener('click', () => { path = 'A'; found = {}; draw(); });
    $('[data-all]').addEventListener('click', () => { allRoutes().forEach(([p, t]) => found[p] = t); draw('같은 도시를 두 번 지나지 않는 모든 경로입니다.'); });
    draw();
  }

  const dnpc = el => classify(el, '스마트 화분 분류하기', '스마트 화분의 각 부분이 네 가지 구성 요소 중 어디에 속하는지 고르세요.',
    [['흙의 수분을 재는 센서', 'D'], ['측정값을 보내는 와이파이', 'N'], ['수분값을 저장하고 분석하는 클라우드', 'P'], ['"물 줄 때가 됐어요" 알림', 'S'], ['물을 내보내는 펌프', 'D'], ['앱의 물 주기 버튼 화면', 'S']],
    { D: '디바이스', N: '네트워크', P: '플랫폼', S: '서비스' }, '모두 맞았습니다. 데이터가 흐르는 순서대로 설명해 보세요.', '센서와 펌프는 물건에 직접 달려 있는 장치입니다.');

  function classify(el, title, desc, items, names, done, hint) {
    const $ = box(el, title, desc,
      `<div class="table-wrap"><table>${items.map(([t], i) => `<tr><td>${t}</td><td><select aria-label="${t.replace(/"/g, '')}" data-i="${i}"><option value="">선택</option>${Object.entries(names).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></td><td data-r="${i}"></td></tr>`).join('')}</table></div>
       <div class="row"><button class="btn primary small" data-go>확인하기</button></div><div class="out" data-o aria-live="polite">모두 골라 보세요.</div>`);
    $('[data-go]').addEventListener('click', () => {
      let ok = 0;
      items.forEach(([, a], i) => { const v = $(`[data-i="${i}"]`).value, r = v === a; ok += r; $(`[data-r="${i}"]`).textContent = !v ? '아직 고르지 않음' : r ? '맞음' : '다시 생각하기'; });
      say($('[data-o]'), ok === items.length ? done : `${items.length}개 중 ${ok}개를 맞혔습니다. ${hint}`, ok === items.length ? 'good' : '');
    });
  }

  function pir(el) {
    const code = ['from gpiozero import LED, MotionSensor', 'from time import sleep', 'led = LED(18)', 'pir = MotionSensor(17)', 'while True:', '    if pir.value == 1:', '        led.on()', '    else:', '        led.off()', '    sleep(0.1)'];
    const $ = box(el, '스마트 조명 시뮬레이터', '움직임을 만들어 보고, 어느 줄이 실행되는지 확인하세요. 누르기 전에 결과를 먼저 예측합니다.',
      `<div class="pir"><div class="room" data-room><strong data-led></strong><span data-val></span></div><div class="code-lines">${code.map((c, i) => `<div data-l="${i}">${c}</div>`).join('')}</div></div>
       <div class="row"><button class="btn primary small" data-move>움직이기</button><label>감지 유지 시간 <input type="range" min="1" max="8" value="3" data-s> <b data-sv></b></label></div><div class="out" data-o aria-live="polite"></div>`);
    let timer;
    const set = v => {
      $('[data-room]').classList.toggle('lit', !!v);
      $('[data-led]').textContent = v ? 'LED 켜짐' : 'LED 꺼짐';
      $('[data-val]').textContent = `pir.value = ${v}`;
      const run = v ? [4, 5, 6, 9] : [4, 5, 7, 8, 9];
      el.querySelectorAll('[data-l]').forEach(d => d.classList.toggle('run', run.includes(+d.dataset.l)));
      say($('[data-o]'), v ? '센서값이 1이므로 if 아래가 실행되어 LED가 켜집니다.' : '센서값이 0이므로 else 아래가 실행되어 LED가 꺼집니다. 반복은 계속되고 있습니다.');
    };
    const sv = () => $('[data-sv]').textContent = $('[data-s]').value + '초';
    $('[data-s]').addEventListener('input', sv);
    $('[data-move]').addEventListener('click', () => { clearTimeout(timer); set(1); timer = setTimeout(() => set(0), $('[data-s]').value * 1000); });
    sv(); set(0);
  }

  function cloud(el) {
    const steps = ['스마트폰 앱', '플랫폼(Blynk)', '와이파이', '라즈베리 파이', 'LED'];
    const faults = { none: ['고장 없음', 9], app: ['앱이 로그아웃됨', 0], wifi: ['집 와이파이가 꺼짐', 2], pin: ['LED 신호선이 빠짐', 4] };
    const $ = box(el, '원격 조명, 어디에서 멈췄을까?', '무작위 고장을 만든 뒤 앱 버튼을 눌러 신호가 어디까지 갔는지 보고 원인을 맞혀 보세요.',
      `<div class="row"><button class="btn small" data-new>무작위 고장 만들기</button><button class="btn primary small" data-go>앱에서 켜기</button></div><div class="chips" data-c></div>
       <div class="row"><label>원인은? <select data-g>${Object.entries(faults).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join('')}</select></label><button class="btn small" data-check>확인하기</button></div><div class="out" data-o aria-live="polite"></div>`);
    let f = 'none';
    const draw = on => $('[data-c]').innerHTML = steps.map((s, i) => `<span class="chip ${!on ? '' : i < faults[f][1] ? 'on' : i === faults[f][1] ? 'fail' : ''}">${s}</span>`).join('');
    $('[data-new]').addEventListener('click', () => { const k = Object.keys(faults); f = k[Math.floor(Math.random() * k.length)]; draw(false); say($('[data-o]'), '상태가 바뀌었습니다. 앱에서 켜 보세요.'); });
    $('[data-go]').addEventListener('click', () => { draw(true); say($('[data-o]'), f === 'none' ? '신호가 끝까지 도착해 불이 켜졌습니다.' : `불이 켜지지 않습니다. 신호가 ${steps[faults[f][1]]}에서 멈췄습니다.`, f === 'none' ? 'good' : 'bad'); });
    $('[data-check]').addEventListener('click', () => { const r = $('[data-g]').value === f; say($('[data-o]'), r ? `맞습니다. ${faults[f][0]}.` : '아직 아닙니다. 신호가 멈춘 곳을 다시 살펴보세요.', r ? 'good' : 'bad'); });
    draw(false);
    say($('[data-o]'), '앱에서 켜기를 눌러 정상일 때의 흐름을 먼저 확인하세요.');
  }

  const planner = el => makePlanner(el, 'info-planner-v1', '프로젝트 설계 도우미', [['주제', '누가 어디에서 겪는 어떤 불편을 해결하나요?'], ['디바이스(D)', '어떤 센서로 무엇을 재고, 무엇이 움직이나요?'], ['네트워크(N)', '데이터를 어떤 통신으로 보내나요?'], ['플랫폼(P)', '데이터를 어디에 모으고 어떻게 판단하나요?'], ['서비스(C)', '사용자는 무엇을 보거나 할 수 있나요?'], ['동작 과정', '센서가 값을 재는 순간부터 순서대로 써 보세요.'], ['걱정되는 점', '고장, 네트워크 끊김, 개인 정보 문제에 어떻게 대비하나요?']]);
  function makePlanner(el, KEY, title, f) {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* 저장 공간을 쓸 수 없으면 빈칸으로 시작 */ }
    const $ = box(el, title, '쓴 내용은 이 브라우저에만 저장됩니다. 공용 컴퓨터에서는 끝난 뒤 모두 지우기를 누르세요.',
      f.map(([t, h], i) => `<label style="display:block;margin:10px 0"><b>${t}</b><br><small>${h}</small><textarea data-i="${i}"></textarea></label>`).join('') +
      `<div class="row"><button class="btn primary small" data-check>빠진 곳 확인</button><button class="btn small" data-copy>내용 복사</button><button class="btn small" data-clear>모두 지우기</button></div><div class="out" data-o aria-live="polite">빈칸을 모두 채워 보세요.</div>`);
    const areas = [...el.querySelectorAll('textarea')];
    areas.forEach((a, i) => { a.value = saved[i] || ''; });
    const save = () => { try { localStorage.setItem(KEY, JSON.stringify(areas.map(a => a.value))); } catch (e) { /* 저장하지 못해도 작성은 계속할 수 있음 */ } };
    el.addEventListener('input', save);
    $('[data-check]').addEventListener('click', () => { const m = f.filter((_, i) => !areas[i].value.trim()).map(x => x[0]); say($('[data-o]'), m.length ? `아직 비어 있는 칸: ${m.join(', ')}` : '모든 칸을 채웠습니다. 앞뒤 내용이 끊기지 않고 이어지는지 소리 내어 읽어 보세요.', m.length ? '' : 'good'); });
    $('[data-copy]').addEventListener('click', async () => {
      const text = f.map(([t], i) => `[${t}]\n${areas[i].value}`).join('\n\n');
      try { await navigator.clipboard.writeText(text); say($('[data-o]'), '복사했습니다. 문서에 붙여 넣으세요.', 'good'); }
      catch (e) { say($('[data-o]'), '복사하지 못했습니다. 칸의 내용을 직접 선택해 복사하세요.', 'bad'); }
    });
    $('[data-clear]').addEventListener('click', () => { if (confirm('설계 내용을 모두 지울까요?')) { areas.forEach(a => a.value = ''); try { localStorage.removeItem(KEY); } catch (e) { /* 이미 비어 있음 */ } say($('[data-o]'), '모두 지웠습니다.'); } });
  }

  return { ip, packet, subnet, route, dnpc, pir, cloud, planner, allRoutes, helpers: { box, say, classify, planner: makePlanner } };
})();
