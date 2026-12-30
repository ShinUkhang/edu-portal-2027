// 사물 인터넷의 네 요소를 장면 그림, 실제 서비스, 우리가 만든 장치로 살펴보는 실험실 세 가지.
(() => {
  const { box, say } = INFO_LABS.helpers;
  const ZONES = { D: ['디바이스', '#0f766e', '#ccfbf1', 125], N: ['네트워크', '#1d4ed8', '#dbeafe', 355], P: ['플랫폼', '#6d28d9', '#ede9fe', 585], C: ['서비스', '#c2410c', '#ffedd5', 815] };

  // ---------- 그림 조각: 가운데가 (0, 0)이고 가로세로 190 안에 그린다 ----------
  const r = (x, y, w, h, f, rx = 4, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${more}/>`;
  const c = (x, y, q, f, more = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${more}/>`;
  const p = (d, s, w = 4, f = 'none', more = '') => `<path d="${d}" stroke="${s}" stroke-width="${w}" fill="${f}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const t = (x, y, s, size = 14, f = '#0f172a') => `<text x="${x}" y="${y}" style="font-size:${size}px;fill:${f}">${s}</text>`;
  const waves = (x, y, col, up = true) => [16, 28, 40].map(q => p(up ? `M${x - q * .8} ${y - q * .6}A${q} ${q} 0 0 1 ${x + q * .8} ${y - q * .6}` : `M${x + q * .6} ${y - q * .8}A${q} ${q} 0 0 1 ${x + q * .6} ${y + q * .8}`, col, 4, 'none', 'class="wave"')).join('');
  const phone = (x, y, lines) => r(x - 42, y - 78, 84, 156, '#1e293b', 12) + r(x - 36, y - 66, 72, 130, '#fff', 4) + lines;
  const board = (x, y, w = 120) => r(x - w / 2, y - 38, w, 76, '#15803d', 7) + [...Array(12)].map((_, i) => c(x - w / 2 + 12 + i * (w - 24) / 11, y - 30, 2.6, '#facc15')).join('') + r(x - 14, y - 12, 28, 28, '#1e293b', 3) + r(x + w / 2 - 20, y - 14, 22, 14, '#cbd5e1', 2) + r(x + w / 2 - 20, y + 6, 22, 14, '#cbd5e1', 2);
  const micro = (x, y, on) => r(x - 46, y - 38, 92, 76, '#0f172a', 12) + [...Array(25)].map((_, i) => r(x - 21 + (i % 5) * 9, y - 24 + Math.floor(i / 5) * 9, 5, 6, on.includes(i) ? '#f87171' : '#475569', 1)).join('') + c(x - 34, y, 6, '#94a3b8') + c(x + 34, y, 6, '#94a3b8') + [-34, -17, 0, 17, 34].map(k => r(x + k - 5, y + 27, 10, 11, '#facc15', 1)).join('');
  const router = (x, y, col = '#1d4ed8') => r(x - 46, y, 92, 30, '#f8fafc', 8, 'stroke="#334155" stroke-width="3"') + p(`M${x - 32} ${y}V${y - 34}M${x + 32} ${y}V${y - 34}`, '#334155', 5) + c(x - 26, y + 15, 4, '#22c55e') + c(x - 12, y + 15, 4, '#22c55e') + waves(x, y - 14, col);
  const cloud = inner => p('M-62 42a30 30 0 0 1-4-60a42 42 0 0 1 80-14a34 34 0 0 1 48 26a25 25 0 0 1 0 48z', '#6d28d9', 4, '#f5f3ff') + inner;
  const chart = p('M-40 26V-12M-40 26H42', '#6d28d9', 3) + [[-28, 12], [-10, 20], [8, 15], [26, 32]].map(([x, h], i) => r(x, 26 - h, 12, h, i === 3 ? '#f97316' : '#a78bfa', 1)).join('');

  const ART = {
    bus: () => r(-86, -44, 172, 78, '#2563eb', 12) + [-74, -36, 2].map(x => r(x, -32, 32, 28, '#dbeafe', 4)).join('') + r(44, -32, 34, 52, '#bfdbfe', 4) + [-48, 48].map(x => c(x, 36, 17, '#1e293b') + c(x, 36, 7, '#cbd5e1')).join('') + r(-16, -56, 32, 12, '#facc15', 4) + waves(0, -54, '#0f766e') + c(80, 22, 5, '#fef08a'),
    tower: () => p('M-28 74 0-30 28 74M-20 44H20M-12 14H12M-20 44 12 14M20 44-12 14', '#334155', 5) + c(0, -34, 8, '#1d4ed8') + waves(0, -34, '#1d4ed8'),
    buscenter: () => cloud(p('M-46 20Q-20-24 4 6T48-8', '#a78bfa', 5) + [[-46, 20], [-14, -4], [22, 8], [48, -8]].map(([x, y]) => c(x, y, 6, '#2563eb')).join('')),
    stop: () => p('M-58 80V-60', '#334155', 7) + r(-62, -72, 134, 78, '#0f172a', 8) + t(6, -46, '우리학교 앞', 14, '#e2e8f0') + t(6, -14, '3분 뒤 도착', 19, '#fbbf24') + r(-26, 40, 92, 9, '#94a3b8', 3) + p('M-14 49V78M54 49V78', '#94a3b8', 6),
    watch: () => r(-26, -86, 52, 172, '#334155', 14) + r(-42, -46, 84, 92, '#0f172a', 20) + p('M-32 4H-14L-6-18 6 24 14 4H32', '#f43f5e', 4) + t(0, -20, '심박', 13, '#e2e8f0') + t(0, 38, '92', 15, '#fff'),
    phonelink: () => phone(34, 0, waves(34, 0, '#1d4ed8') + c(34, 8, 7, '#1d4ed8')) + p('M-72-22-48 22-60 34V-34L-48-22-72 22', '#1d4ed8', 5) + p('M-32 0H-16', '#1d4ed8', 4, 'none', 'stroke-dasharray="2 8"'),
    health: () => cloud(chart),
    healthapp: () => phone(0, 0, c(0, -38, 13, '#fecdd3') + t(0, -33, '♥', 16, '#e11d48') + t(0, -4, '평소보다', 14) + t(0, 16, '높아요', 14) + r(-28, 32, 56, 20, '#ffedd5', 6) + t(0, 47, '쉬기', 13, '#9a3412')),
    bike: (on = false) => [-50, 50].map(x => c(x, 32, 30, 'none', 'stroke="#334155" stroke-width="6"')).join('') + p('M-50 32-20-18H34L6 32H-50M-20-18 6 32M34-18 50 32M34-18 28-38H46M-20-18-24-32M-36-32H-12', '#0f766e', 6) + r(-68, 6, 34, 24, '#facc15', 5) + t(-51, 23, on ? '열림' : '잠금', 12) + waves(-51, 2, '#0f766e'),
    bikeserver: () => cloud(t(0, -4, '7번 자전거', 15, '#4c1d95') + t(0, 18, '빌릴 수 있음', 14, '#4c1d95')),
    bikeapp: () => phone(0, 0, r(-22, -52, 44, 44, '#fff', 2, 'stroke="#0f172a" stroke-width="3"') + [[-17, -47], [7, -47], [-17, -23]].map(([x, y]) => r(x, y, 10, 10, '#0f172a', 1)).join('') + r(-2, -32, 7, 7, '#0f172a', 1) + r(10, -22, 7, 7, '#0f172a', 1) + r(-29, 14, 58, 28, '#c2410c', 7) + t(0, 33, '빌리기', 14, '#fff')),
    lamp: (on = false) => board(0, 44, 136) + p('M-8-32V14M8-32V14', '#64748b', 3) + r(-13, -22, 10, 22, '#d6b98c', 3) + r(-13, -17, 10, 3, '#b91c1c', 0) + r(-13, -10, 10, 3, '#7c2d12', 0) + p('M-15-32V-54a15 15 0 0 1 30 0V-32z', '#b91c1c', 3, on ? '#fde047' : '#fecaca') + (on ? p('M0-78V-88M-24-66-32-73M24-66 32-73M-27-46H-37M27-46H37', '#eab308', 5) : ''),
    wifi: () => router(0, 24),
    blynk: () => cloud(t(0, -6, '가상 핀 V2', 14, '#4c1d95') + t(0, 18, '켜기 = 1', 17, '#4c1d95')),
    lampapp: () => phone(0, 0, t(0, -40, '교실 전등', 13) + r(-28, -22, 56, 30, '#c2410c', 15) + c(14, -7, 11, '#fff') + t(0, 36, '켜기', 16)),
    vending: () => '<g transform="translate(-10 0)">' + p('M63-8V8', '#334155', 4) + r(-62, -84, 92, 166, '#b91c1c', 8) + r(-54, -74, 60, 94, '#fff1f2', 4) + [0, 1, 2].map(i => r(-46, -66 + i * 30, 14, 22, i ? '#fca5a5' : '#e2e8f0', 3) + r(-26, -66 + i * 30, 14, 22, i ? '#fca5a5' : '#e2e8f0', 3)).join('') + r(-50, 40, 66, 26, '#1e293b', 4) + r(12, -70, 12, 20, '#facc15', 2) + board(62, 44, 66) + r(40, -30, 46, 22, '#1d4ed8', 4) + c(52, -19, 8, '#cbd5e1') + c(74, -19, 8, '#cbd5e1') + '</g>',
    stock: () => cloud(t(0, -16, '1층 6개', 14, '#4c1d95') + t(0, 5, '2층 2개', 15, '#b91c1c') + t(0, 26, '3층 5개', 14, '#4c1d95')),
    stockapp: () => phone(0, 0, t(0, -42, '2층', 16) + t(0, -20, '콜라 2개', 14, '#b91c1c') + r(-30, -4, 60, 46, '#ffedd5', 6) + t(0, 15, '오늘', 13, '#9a3412') + t(0, 33, '채우기', 14, '#9a3412')),
    micro: () => micro(0, 6, [1, 5, 7, 11, 3, 8, 13, 18, 23]) + waves(0, -34, '#0f766e') + t(0, 74, '교실 뒤 벽', 14, '#475569'),
    gateway: () => micro(-46, -22, [6, 7, 8, 11, 13, 16, 17, 18]) + board(30, 48, 104) + p('M-46 16V56H-24', '#334155', 4) + waves(-46, -52, '#1d4ed8'),
    classes: () => cloud(chart),
    warmapp: () => phone(0, 0, t(0, -40, '2-3 교실', 14) + t(0, -10, '29℃', 24, '#c2410c') + r(-30, 10, 60, 40, '#ffedd5', 6) + t(0, 27, '창문을', 13, '#9a3412') + t(0, 44, '열어 주세요', 12, '#9a3412'))
  };

  // ---------- 예시: z는 [그림, 이름, 하는 일], steps는 [요소, 옮기는 데이터, 설명], stop은 멈췄을 때 ----------
  const CASES = {
    bus: { name: '버스 도착 안내', kind: '실제 서비스',
      z: { D: ['bus', '버스의 단말기', '위성 신호로 버스의 위치를 알아낸다'], N: ['tower', '이동 통신망', '달리는 버스의 위치를 보낸다'], P: ['buscenter', '교통 정보 서버', '모든 버스의 위치를 모아 도착할 때를 계산한다'], C: ['stop', '정류장 전광판과 앱', '기다리는 사람에게 남은 시간을 보여 준다'] },
      steps: [['D', '지금 위치', '버스의 단말기가 지금 위치를 알아냅니다.'], ['N', '지금 위치', '이동 통신망이 위치를 서버로 나릅니다.'], ['P', '3분 남음', '서버가 남은 거리와 길의 상황으로 도착할 때를 계산합니다.'], ['C', '3분 뒤', '전광판과 앱이 "3분 뒤 도착"이라고 알려 줍니다.']],
      stop: { D: '이 버스의 위치만 알 수 없습니다. 다른 버스의 안내는 그대로 나옵니다.', N: '버스는 달리지만 새 위치가 오지 않습니다. 안내가 틀리거나 사라집니다.', P: '모든 버스의 도착 안내가 한꺼번에 멈춥니다. 위치가 와도 계산할 곳이 없습니다.', C: '이 전광판만 꺼집니다. 같은 정보를 휴대폰 앱으로는 볼 수 있습니다.' } },
    watch: { name: '스마트워치 건강 기록', kind: '실제 서비스',
      z: { D: ['watch', '손목의 시계', '센서가 빛으로 맥박을 잰다'], N: ['phonelink', '블루투스와 인터넷', '시계에서 휴대폰으로, 휴대폰에서 서버로 보낸다'], P: ['health', '건강 기록 서버', '며칠 동안의 기록을 모아 평소와 견준다'], C: ['healthapp', '건강 앱', '그래프로 보여 주고 쉬라고 알린다'] },
      steps: [['D', '맥박 92', '시계의 센서가 1분 동안의 맥박을 잽니다.'], ['N', '맥박 92', '블루투스로 휴대폰에 보내고, 휴대폰이 인터넷으로 서버에 보냅니다.'], ['P', '평소 70', '서버가 지난 기록과 견주어 평소보다 높다는 것을 찾습니다.'], ['C', '알림', '앱이 "평소보다 높아요"라고 알리고 그래프를 보여 줍니다.']],
      stop: { D: '잴 수 없으니 새 기록이 없습니다. 지난 기록은 앱에서 볼 수 있습니다.', N: '시계는 맥박을 계속 재지만 앱에 새 기록이 올라오지 않습니다. 시계에 쌓아 두었다가 다시 이어지면 보내는 제품이 많습니다.', P: '시계는 지금 맥박을 보여 주지만, 여러 날의 기록을 모아 견주는 일은 멈춥니다.', C: '기록은 서버에 쌓이고 있지만 볼 화면이 없습니다.' } },
    bike: { name: '공유 자전거 빌리기', kind: '실제 서비스',
      z: { D: ['bike', '자전거의 잠금장치', '명령을 받으면 잠금을 푼다. 위치도 알린다'], N: ['tower', '이동 통신망', '서버의 명령을 자전거까지 나른다'], P: ['bikeserver', '대여 서버', '빌릴 수 있는 자전거인지 확인하고 기록한다'], C: ['bikeapp', '대여 앱', 'QR 코드를 찍고 [빌리기]를 누른다'] },
      steps: [['C', '7번 빌리기', '사용자가 QR 코드를 찍고 [빌리기]를 누릅니다. 이번에는 서비스에서 출발합니다.'], ['P', '확인', '서버가 7번 자전거를 빌릴 수 있는지 확인하고 기록합니다.'], ['N', '잠금 풀기', '이동 통신망이 명령을 자전거까지 나릅니다.'], ['D', '철컥', '잠금장치의 모터가 움직여 잠금이 풀립니다. 모터는 액추에이터입니다.']],
      stop: { D: '명령은 도착했지만 잠금이 풀리지 않습니다. 다른 자전거는 빌릴 수 있습니다.', N: '서버에는 빌린 것으로 적혔는데 자전거는 잠겨 있을 수 있습니다. 그래서 풀렸다는 대답을 받은 뒤에 요금을 매기도록 만들어야 합니다.', P: '모든 자전거를 빌릴 수 없습니다. 플랫폼이 멈추면 피해가 가장 넓습니다.', C: '앱이 열리지 않으면 자전거가 멀쩡해도 빌릴 방법이 없습니다.' } },
    lamp: { name: '원격 조명', kind: '라즈베리 파이',
      z: { D: ['lamp', '라즈베리 파이와 LED', '받은 값이 1이면 LED를 켠다'], N: ['wifi', '교실의 와이파이', '인터넷에서 온 값을 라즈베리 파이로 나른다'], P: ['blynk', 'Blynk 서버', '앱이 보낸 값을 가상 핀에 담아 전한다'], C: ['lampapp', '앱의 단추', '밖에서도 눌러서 켠다'] },
      steps: [['C', 'V2 = 1', '여행지에서 앱의 단추를 켜기로 바꿉니다.'], ['P', 'V2 = 1', '플랫폼이 가상 핀 V2에 1을 담아 둡니다.'], ['N', 'V2 = 1', '라즈베리 파이가 와이파이로 V2의 값을 가져옵니다.'], ['D', 'led.on()', '값이 1이므로 라즈베리 파이가 led.on()을 실행하고 LED가 켜집니다.']],
      stop: { D: '앱에는 켜짐으로 보이는데 LED는 꺼져 있습니다. 배선과 프로그램을 살펴봅니다.', N: '앱의 단추는 눌리지만 라즈베리 파이가 새 값을 받지 못합니다. LED는 마지막 상태로 남습니다.', P: '같은 와이파이에 있어도 앱으로는 켤 수 없습니다. 앱과 라즈베리 파이를 이어 주는 곳이 사라졌기 때문입니다.', C: '서버와 라즈베리 파이는 기다리고 있지만 명령을 내릴 단추가 없습니다.' } },
    vending: { name: '스마트 자판기', kind: '라즈베리 파이',
      z: { D: ['vending', '초음파 센서와 라즈베리 파이', '거리를 재어 남은 음료의 수를 센다'], N: ['wifi', '학교의 와이파이', '남은 개수를 서버로 보낸다'], P: ['stock', '재고 서버', '층마다 남은 개수를 모아 견준다'], C: ['stockapp', '관리하는 분의 앱', '어디를 먼저 채울지 알려 준다'] },
      steps: [['D', '콜라 2개', '초음파 센서로 음료까지의 거리를 재고, 라즈베리 파이가 2개 남았다고 계산합니다.'], ['N', '콜라 2개', '와이파이로 남은 개수를 보냅니다.'], ['P', '2층이 적음', '서버가 세 층의 재고를 견주어 2층이 가장 적다는 것을 찾습니다.'], ['C', '2층 채우기', '앱이 "2층 자판기를 채우세요"라고 알립니다. 헛걸음이 줄어듭니다.']],
      stop: { D: '센서가 잘못 재면 가득 찬 자판기를 비었다고 알릴 수 있습니다.', N: '자판기는 음료를 계속 팔지만 재고를 멀리서 볼 수 없습니다. 우리가 시뮬레이터에서 본 자판기가 이 상태입니다.', P: '개수를 받아 모을 곳이 없습니다. 층마다 견줄 수도 없습니다.', C: '서버는 2층이 비어 가는 것을 알지만 채우러 갈 사람은 모릅니다.' } },
    micro: { name: '교실 온도 알리미', kind: '마이크로비트',
      z: { D: ['micro', '마이크로비트', '들어 있는 온도 센서로 온도를 잰다'], N: ['gateway', '라디오와 게이트웨이', '받는 마이크로비트와 라즈베리 파이가 인터넷으로 넘긴다'], P: ['classes', '온도 기록 서버', '교실마다 온도를 모아 더운 교실을 찾는다'], C: ['warmapp', '알림 화면', '그 교실에 창문을 열라고 알린다'] },
      steps: [['D', '29℃', '교실 뒤 벽의 마이크로비트가 온도를 잽니다.'], ['N', '29℃', '마이크로비트에는 와이파이가 없습니다. 라디오로 다른 마이크로비트에 보내고, 선으로 이어진 라즈베리 파이가 인터넷으로 넘깁니다. 이렇게 이어 주는 장치를 게이트웨이라고 합니다.'], ['P', '28℃ 넘음', '서버가 정해 둔 28℃보다 높은 교실을 찾습니다.'], ['C', '알림', '2-3 교실에 "창문을 열어 주세요"라고 알립니다.']],
      stop: { D: '이 교실의 온도만 비어 있습니다. 건전지가 다 되었는지 먼저 살펴봅니다.', N: '마이크로비트의 화면에는 온도가 나오지만 다른 곳에서는 볼 수 없습니다. 이때는 사물 인터넷이 아니라 온도계입니다.', P: '온도는 오지만 모으고 견줄 곳이 없습니다.', C: '더운 교실을 찾아도 아무도 알림을 받지 못합니다.' } }
  };

  INFO_LABS.iotscene = el => {
    const $ = box(el, '네 요소를 그림으로 따라가기', '예시를 고르고 [다음]을 눌러 데이터를 따라가 보세요. 그다음 한 곳을 멈추고, 무엇이 안 될지 먼저 예측합니다. 서비스와 플랫폼 사이도 인터넷으로 이어지지만, 그림에는 사물 쪽 네트워크만 그렸습니다.',
      `<div class="row">${Object.entries(CASES).map(([k, x]) => `<button class="btn small" data-k="${k}">${x.name}<small class="i-kind">${x.kind}</small></button>`).join('')}</div>
       <div class="cat-wrap"><svg class="i-map" viewBox="0 0 940 348" role="img" aria-label="디바이스, 네트워크, 플랫폼, 서비스를 차례로 이은 그림"><g data-g></g><g class="token" data-token><rect x="-62" y="-17" width="124" height="34" rx="17"/><text y="6"></text></g></svg></div>
       <div class="row"><button class="btn primary small" data-next>다음</button><button class="btn small" data-first>처음으로</button><label>멈출 곳 <select data-x><option value="">없음</option>${Object.entries(ZONES).map(([z, v]) => `<option value="${z}">${v[0]}</option>`).join('')}</select></label></div>
       <div class="out" data-o aria-live="polite"></div>`);
    let key = 'bus', at = -1;
    const draw = () => {
      const x = CASES[key], broken = $('[data-x]').value, order = x.steps.map(s => s[0]), halt = broken && at >= 0 && order[at] === broken, back = order[0] === 'C';
      el.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === key));
      $('[data-g]').innerHTML = [240, 470, 700].map(m => p(`M${m - 14} 150H${m + 14}M${back ? `${m - 4} 140 ${m - 14} 150 ${m - 4} 160` : `${m + 4} 140 ${m + 14} 150 ${m + 4} 160`}`, '#64748b', 5)).join('') + Object.entries(ZONES).map(([z, [label, dark, light, cx]]) => {
        const i = order.indexOf(z), on = i === at, bad = broken === z;
        const done = z === 'D' && on && !bad;
        return `<g class="${on ? 'on' : ''}"><rect x="${cx - 98}" y="44" width="196" height="212" rx="14" fill="${bad ? '#fef2f2' : on ? light : '#fff'}" stroke="${bad ? '#dc2626' : dark}" stroke-width="${on || bad ? 5 : 2}"/><g transform="translate(${cx} 150)"${bad ? ' opacity=".4"' : ''}>${ART[x.z[z][0]](done)}</g>${bad ? p(`M${cx - 34} 116 ${cx + 34} 184M${cx + 34} 116 ${cx - 34} 184`, '#dc2626', 11) : ''}<rect x="${cx - 98}" y="266" width="196" height="72" rx="10" fill="${dark}"/><text x="${cx}" y="293" style="font-size:19px;font-weight:800;fill:#fff">${label} (${z})</text><text x="${cx}" y="320" style="font-size:15px;fill:#fff">${x.z[z][1]}</text></g>`;
      }).join('');
      const token = $('[data-token]');
      token.style.opacity = at < 0 ? 0 : 1;
      token.style.transform = `translate(${ZONES[order[Math.max(at, 0)]][3]}px, 24px)`;
      token.classList.toggle('bad', !!halt);
      token.querySelector('text').textContent = halt ? '여기서 멈춤' : at < 0 ? '' : x.steps[at][1];
      const end = halt || at === x.steps.length - 1;
      $('[data-next]').disabled = !!end;
      if (at < 0) return say($('[data-o]'), broken ? `${ZONES[broken][0]}이(가) 멈췄습니다. 무엇은 되고 무엇은 안 될지 먼저 말해 본 뒤 [다음]을 누르세요.`.replace('이(가)', broken === 'P' ? '이' : '가') : `${x.name}: 네 그림이 각각 무슨 일을 할지 짝에게 말해 본 뒤 [다음]을 누르세요.\n` + Object.keys(ZONES).map(z => `${ZONES[z][0]}: ${x.z[z][2]}`).join('\n'));
      const lines = x.steps.slice(0, halt ? at : at + 1).map((s, i) => `${i + 1}. ${ZONES[s[0]][0]}: ${s[2]}`);
      if (halt) lines.push(`${ZONES[broken][0]}에서 멈춤: ${x.stop[broken]}`);
      else if (end) lines.push('한 바퀴를 다 돌았습니다. 멈출 곳을 하나 골라 다시 해 보세요.');
      say($('[data-o]'), lines.join('\n'), halt ? 'bad' : end ? 'good' : '');
    };
    el.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { key = b.dataset.k; at = -1; $('[data-x]').value = ''; draw(); }));
    $('[data-next]').addEventListener('click', () => { at++; draw(); });
    $('[data-first]').addEventListener('click', () => { at = -1; draw(); });
    $('[data-x]').addEventListener('change', () => { at = -1; draw(); });
    draw();
  };

  // ---------- 장면에서 네 요소 찾기 (제미나이로 만든 그림): [요소, 이름, 가로 %, 세로 %], 보이지 않는 요소, 설명 ----------
  const SCENES = {
    bus: ['버스 정류장', '교복을 입은 학생 두 명이 정류장의 전광판을 보고, 파란 버스가 다가온다. 버스에서 기지국, 구름 서버, 전광판으로 화살표가 이어진다.', [['D', '버스의 단말기', 25, 94], ['N', '이동 통신망', 41.7, 12], ['P', '교통 정보 서버', 81, 16], ['C', '도착 안내 전광판', 89, 47]], '', '화살표를 따라가면 버스의 위치가 도착 안내로 바뀌는 순서가 됩니다. 전광판의 빈 화면에는 무엇이 나와야 할까요?'],
    vending: ['스마트 자판기', '복도의 빨간 자판기 안에 초음파 센서와 초록색 보드가 있고 캔이 두 개 남았다. 관리하는 분이 휴대폰을 보며 상자를 실은 손수레를 끌고 온다.', [['D', '초음파 센서와 라즈베리 파이', 26, 6], ['C', '관리하는 분의 앱', 81, 28]], '네트워크(학교의 와이파이)와 플랫폼(재고 서버)', '관리하는 분은 캔이 적게 남은 것을 어떻게 알고 왔을까요? 보이지 않는 두 요소가 그 사이를 이었습니다.\n그림의 센서는 잘 보이도록 앞을 향하게 그렸습니다. 실제로는 음료 쪽을 향해야 거리를 잴 수 있습니다.'],
    class: ['교실의 원격 조명', '왼쪽은 기차역에서 휴대폰의 단추를 누르는 학생, 오른쪽은 빈 교실의 라즈베리 파이와 켜진 빨간 LED. 휴대폰에서 구름 서버, 공유기, 보드로 화살표가 이어진다.', [['C', '앱의 단추', 38, 69], ['P', 'Blynk 서버', 50, 4], ['N', '교실의 와이파이', 85, 40], ['D', '라즈베리 파이와 LED', 72, 95]], '', '이번에는 서비스에서 출발해 디바이스에서 끝납니다. 버스 정류장과 화살표의 방향을 견주어 보세요.\n그림에는 저항이 보이지 않습니다. 실제로 연결할 때는 LED에 저항을 꼭 함께 연결합니다.'],
    microbit: ['교실 온도 알리미', '더운 교실의 뒤 벽에 마이크로비트가 붙어 있고 전파가 퍼진다. 앞 책상에는 다른 마이크로비트가 라즈베리 파이에 이어져 있다. 창가의 학생이 휴대폰 알림을 보고 창문을 연다.', [['D', '온도를 재는 마이크로비트', 32, 22], ['N', '라디오와 게이트웨이', 24, 75], ['C', '휴대폰 알림', 83, 24]], '플랫폼(온도 기록 서버)', '벽의 마이크로비트에는 와이파이가 없습니다. 책상의 마이크로비트가 라디오로 받고, 선으로 이어진 라즈베리 파이가 인터넷으로 넘깁니다.'],
    watch: ['스마트워치', '운동장에서 학생이 손목의 시계를 본다. 확대한 그림에서 시계의 초록빛이 손목을 비춘다. 주머니의 휴대폰에서 구름 서버로 화살표가 이어진다.', [['D', '시계의 맥박 센서', 61, 45], ['N', '블루투스와 인터넷', 54, 59], ['P', '건강 기록 서버', 83, 4]], '서비스(건강 앱의 그래프와 알림)', '휴대폰이 주머니에 있어 앱의 화면이 보이지 않습니다. 화면에는 무엇이 나오면 좋을까요?\n확대한 그림의 초록빛은 피부 아래를 지나는 피의 변화를 읽어 맥박을 세는 데 씁니다.'],
    bike: ['공유 자전거', '대여소에 초록색 자전거 세 대가 있고 학생이 휴대폰으로 가운데 자전거를 빌린다. 휴대폰, 기지국, 구름 서버가 화살표로 이어진다.', [['D', '열린 잠금장치', 54, 73], ['N', '이동 통신망', 41.7, 12], ['P', '대여 서버', 80, 17], ['C', '대여 앱', 69, 34]], '', '처음 그림에는 빠진 길이 있습니다. 서버의 명령이 기지국을 거쳐 자전거로 가야 잠금이 풀립니다. 빨간 화살표가 그 길입니다.', 'M770 172 606 210M620 197 606 210 624 216M578 296 740 440M738 422 740 440 722 436']
  };
  INFO_LABS.iotphoto = el => {
    const $ = box(el, '장면에서 네 요소 찾기', '이름표를 보기 전에 디바이스, 네트워크, 플랫폼, 서비스를 손가락으로 짚어 보세요. 그림에 보이지 않는 요소가 있는 장면도 있습니다.',
      `<div class="row">${Object.entries(SCENES).map(([k, x]) => `<button class="btn small" data-k="${k}">${x[0]}</button>`).join('')}</div>
       <div class="i-photo"><img data-img width="1344" height="756"><svg viewBox="0 0 1344 756" aria-hidden="true"><path data-way/></svg><div data-tags></div></div>
       <div class="row"><button class="btn primary small" data-show></button><a class="btn small" data-big target="_blank" rel="noopener">그림만 크게 보기</a><small class="i-kind">제미나이로 만든 그림</small></div>
       <div class="out" data-o aria-live="polite"></div>`);
    let key = 'bus', open = false;
    const draw = () => {
      const [name, alt, tags, hidden, talk, way] = SCENES[key], src = `img/iot-${key}.jpg`, img = $('[data-img]');
      el.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === key));
      if (img.getAttribute('src') !== src) img.src = src;
      img.alt = `${name}: ${alt}`;
      $('[data-big]').href = src;
      $('[data-way]').setAttribute('d', open && way ? way : '');
      $('[data-tags]').innerHTML = open ? tags.map(([z, what, x, y]) => `<span class="i-tag" style="left:${x}%;top:clamp(13px,${y}%,calc(100% - 13px));background:${ZONES[z][1]}"><b>${ZONES[z][0]}</b><i>${what}</i></span>`).join('') : '';
      $('[data-show]').textContent = open ? '이름표 숨기기' : '이름표 보기';
      say($('[data-o]'), open ? [...tags.map(([z, what]) => `${ZONES[z][0]}: ${what}`), hidden && `그림에 보이지 않는 요소: ${hidden}`, talk].filter(Boolean).join('\n') : '네 요소를 모두 찾았나요? 보이지 않는 것이 있다면 무엇인지 짝에게 말한 뒤 [이름표 보기]를 누르세요.', open ? 'good' : '');
    };
    el.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { key = b.dataset.k; open = false; draw(); }));
    $('[data-show]').addEventListener('click', () => { open = !open; draw(); });
    draw();
  };

  // ---------- 우리가 만든 것에는 무엇이 있을까 ----------
  const MADE = [
    ['LED 깜빡이', '라즈베리 파이가 1초마다 LED를 켜고 끈다.', 'D', '보드와 LED뿐입니다. 데이터를 주고받지 않습니다.'],
    ['자동 전등', '인체 감지 센서가 움직임을 알아채면 LED가 켜진다.', 'D', '스스로 판단하지만 보드 안에서 끝납니다. 자동 장치이고, 아직 사물 인터넷은 아닙니다.'],
    ['마이크로비트 온도계', '마이크로비트가 온도를 재어 자기 화면에 보여 준다.', 'D', '센서와 화면이 한 장치 안에 있습니다. 네트워크를 끊어도 똑같이 동작합니다.'],
    ['브라우저 조명', '같은 와이파이의 브라우저에서 단추를 눌러 LED를 켠다.', 'DNC', '와이파이로 이어지고 사용자가 누를 단추도 있습니다. 데이터를 모아 관리하고 멀리 있는 사용자와 이어 주는 플랫폼이 없습니다.'],
    ['Blynk 원격 조명', '앱의 단추를 누르면 Blynk 서버와 와이파이를 거쳐 LED가 켜진다.', 'DNPC', '네 요소가 모두 있어 집 밖에서도 켤 수 있습니다.'],
    ['교실 온도 알리미', '마이크로비트가 보낸 온도를 서버가 모아 더운 교실에 알린다.', 'DNPC', '온도계에 네트워크, 플랫폼, 서비스를 더한 것입니다. 센서는 그대로인데 할 수 있는 일이 달라졌습니다.']
  ];
  INFO_LABS.iothave = el => {
    const $ = box(el, '우리가 만든 것에는 무엇이 있을까', '있는 요소에 모두 표시하세요. 아래로 갈수록 무엇이 늘어나는지, 그래서 무엇을 할 수 있게 되는지 말해 봅니다.',
      `<div class="table-wrap"><table class="i-have"><tr><th>만든 것</th>${Object.entries(ZONES).map(([z, v]) => `<th>${v[0]} (${z})</th>`).join('')}<th>확인</th></tr>${MADE.map(([n, d], i) => `<tr><td><b>${n}</b><br><small>${d}</small></td>${Object.entries(ZONES).map(([z, v]) => `<td><input type="checkbox" data-i="${i}" data-z="${z}" aria-label="${n}: ${v[0]}"></td>`).join('')}<td data-r="${i}"></td></tr>`).join('')}</table></div>
       <div class="row"><button class="btn primary small" data-go>확인하기</button><button class="btn small" data-clear>모두 지우기</button></div><div class="out" data-o aria-live="polite">표시한 뒤 확인하기를 누르세요.</div>`);
    const picked = i => [...el.querySelectorAll(`[data-i="${i}"]:checked`)].map(b => b.dataset.z).join('');
    $('[data-go]').addEventListener('click', () => {
      let ok = 0;
      MADE.forEach(([, , a, why], i) => {
        const v = picked(i), good = v === a, cell = $(`[data-r="${i}"]`);
        const extra = [...v].filter(z => !a.includes(z)).length, less = [...a].filter(z => !v.includes(z)).length;
        ok += good; cell.className = !v ? '' : good ? 's-yes' : 's-not';
        cell.textContent = !v ? '아직 표시하지 않음' : good ? '맞음. ' + why : [less && `빠뜨린 것 ${less}개`, extra && `잘못 표시한 것 ${extra}개`].filter(Boolean).join(', ');
      });
      say($('[data-o]'), ok === MADE.length ? '모두 맞았습니다. 자동 전등을 사물 인터넷으로 바꾸려면 무엇을 더해야 할까요?' : `${MADE.length}개 중 ${ok}개를 맞혔습니다. "네트워크를 끊어도 똑같이 동작하나?"라고 물어보세요.`, ok === MADE.length ? 'good' : '');
    });
    $('[data-clear]').addEventListener('click', () => { el.querySelectorAll('input').forEach(b => b.checked = false); el.querySelectorAll('[data-r]').forEach(d => { d.textContent = ''; d.className = ''; }); say($('[data-o]'), '표시한 뒤 확인하기를 누르세요.'); });
  };
  INFO_LABS.helpers.iot = { CASES, MADE, ART };
})();
