// 인터랙티브 교실 실습 시뮬레이터 (2학년 1학기 정보 3종 + 인공지능 수학 4종)
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  const LAB_META = {
    'info': [
      { id: 'info-google-flow', unit: 'Ⅰ-1', title: '🏫 우리 학교 PC에서 구글(google.com) 접속하기 (6단계)', desc: '학교 컴퓨터의 네트워크 설정 화면을 본뜬 예시(IPv4·서브넷 마스크·게이트웨이·DNS·IPv6·MAC)을 바탕으로 google.com에 접속되는 6단계 과정을 단계별로 추적합니다.' },
      { id: 'info-network', unit: 'Ⅰ-1', title: 'IPv4(32비트) & IPv6(128비트) 실시간 비트 계산기', desc: 'IPv4 4개 옥텟(0~255)을 8비트 2진수 자릿값(128·64·…·1)으로 직접 켜고 끄며 계산하고, IPv6 16진수 블록의 16비트·128비트 구조를 체험합니다.' },
      { id: 'info-iot', unit: 'Ⅰ-2', title: '스마트 교실 IoT 센서·액추에이터 시뮬레이터', desc: '인체감지(PIR)·조도·온도 센서 입력에 따라 LED·환기팬이 자동 제어되는 MicroPython 로직을 실시간으로 체험합니다.' },
      { id: 'info-crypto', unit: 'Ⅱ-1', title: '데이터 압축(RLE) & 시저 암호 체험기', desc: '런렝스(RLE) 무손실 압축률과 시저 치환 암호의 암호화·복호화 과정을 실시간으로 실험합니다.' },
      { id: 'info-sort', unit: 'Ⅲ-1', title: '정렬(버블/삽입) & 탐색(순차/이진) 시각화 스텝퍼', desc: '정렬과 탐색 알고리즘의 단계별 동작과 비교·교환 횟수를 막대 그래프로 비교 분석합니다.' }
    ],
    'ai-math': [
      { id: 'am-perceptron', unit: 'Ⅰ-1', title: '퍼셉트론 결정경계 & AND/OR/XOR 탐구기', desc: '가중치 w₁, w₂와 임계값 θ를 조절해 직선 경계로 AND·OR는 분리되지만 XOR은 불가능함을 직관적으로 확인합니다.' },
      { id: 'am-text', unit: 'Ⅱ-1~2', title: '텍스트 벡터화 · 자카드/유클리드/코사인 유사도 계산기', desc: '두 문장을 단어집합과 빈도수 벡터로 변환하고 세 가지 유사도 지표의 차이를 실시간으로 계산합니다.' },
      { id: 'am-matrix', unit: 'Ⅲ-1~2', title: '이미지 픽셀 행렬 연산 & 합성곱(Convolution) 실험실', desc: '5×5 흑백 이미지 행렬의 밝기 변환(X+tJ), 전치행렬(Xᵀ), 3×3 합성곱 필터 연산을 직접 체험합니다.' },
      { id: 'am-gd', unit: 'Ⅳ-2', title: '손실함수 L(a) & 경사하강법 학습률(k) 시뮬레이터', desc: '초깃값 a₀와 학습률 k를 조절하며 추세선 y=ax의 최적화 수렴 및 과도한 학습률로 인한 발산 현상을 관찰합니다.' }
    ]
  };

  function getLabsForSubject(subjId) {
    return LAB_META[subjId] || [];
  }

  function renderLabShell(labId) {
    if (labId === 'info-google-flow') return htmlInfoGoogleFlow();
    if (labId === 'info-network') return htmlInfoNetwork();
    if (labId === 'info-iot') return htmlInfoIot();
    if (labId === 'info-crypto') return htmlInfoCrypto();
    if (labId === 'info-sort') return htmlInfoSort();
    if (labId === 'am-perceptron') return htmlAmPerceptron();
    if (labId === 'am-text') return htmlAmText();
    if (labId === 'am-matrix') return htmlAmMatrix();
    if (labId === 'am-gd') return htmlAmGd();
    return '';
  }

  function mountLabs(root) {
    if (!root) return;
    root.querySelectorAll('[data-lab-mount]').forEach((box) => {
      const id = box.getAttribute('data-lab-mount');
      if (id === 'info-google-flow') bindInfoGoogleFlow(box);
      else if (id === 'info-network') bindInfoNetwork(box);
      else if (id === 'info-iot') bindInfoIot(box);
      else if (id === 'info-crypto') bindInfoCrypto(box);
      else if (id === 'info-sort') bindInfoSort(box);
      else if (id === 'am-perceptron') bindAmPerceptron(box);
      else if (id === 'am-text') bindAmText(box);
      else if (id === 'am-matrix') bindAmMatrix(box);
      else if (id === 'am-gd') bindAmGd(box);
    });
  }

  // ==================== -1. INFO: School PC -> Google 6-Step Connection Simulator ====================
  function htmlInfoGoogleFlow() {
    return `
      <div class="lab-box" data-lab-mount="info-google-flow">
        <div class="lab-head">
          <strong>🏫 우리 학교 PC에서 구글(www.google.com)에 접속하는 6단계 과정</strong>
          <div class="pill-row">
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;">
              내 자리 PC 번호: <code>10.20.30.</code>
              <input type="number" min="1" max="253" value="35" data-gf-host style="width:58px;padding:4px 6px;border:1px solid var(--border-strong);border-radius:6px;font-family:var(--font-mono);font-weight:700;text-align:center;" />
            </label>
            <button class="btn sm" data-gf-prev>◀ 이전</button>
            <button class="btn sm primary" data-gf-next>▶ 다음 단계</button>
            <button class="btn sm" data-gf-reset>🔄 1단계로</button>
          </div>
        </div>

        <div class="callout"><strong>수업용 예시 값입니다.</strong> 내 PC의 실제 값은 명령 프롬프트에서 <code>ipconfig /all</code>로 확인하세요. <code>10.x.x.x</code>, <code>172.16.x.x~172.31.x.x</code>, <code>192.168.x.x</code>는 학교나 집 안에서만 쓰는 사설 IP라서, 인터넷으로 나갈 때 공인 IP로 바뀝니다(4단계 NAT).</div>

        <!-- Windows Network Settings Screen Mockup + Interactive Field Inspector -->
        <div class="lab-grid-2" style="margin-bottom:14px;">
          <div class="win-net-card">
            <div class="win-net-head">🪟 학교 PC에서 조회하는 네트워크 속성 화면 (항목을 클릭해 역할 확인)</div>
            <div class="win-net-list" data-gf-winlist></div>
          </div>
          <div class="lab-panel" style="display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <div style="font-size:12px;font-weight:700;color:var(--primary);margin-bottom:4px;">📌 선택한 설정 항목 해설</div>
              <div data-gf-field-info style="font-size:13.5px;line-height:1.6;"></div>
            </div>
            <div style="margin-top:12px;padding:10px 12px;background:#fff;border:1px dashed var(--border-strong);border-radius:8px;font-size:12.5px;">
              <strong>💻 교실 실습 미션 (Win + R → <code>cmd</code> 입력):</strong><br/>
              1) <code>ipconfig /all</code> → 내 IPv4·게이트웨이·DNS·MAC 확인<br/>
              2) <code>nslookup www.google.com</code> → DNS가 알려준 구글 실제 IP 확인<br/>
              3) <code>tracert www.google.com</code> → 게이트웨이(<code>10.20.30.254</code>)부터 구글까지 거치는 라우터 경로 추적!
            </div>
          </div>
        </div>

        <!-- Step Selector Pills -->
        <div class="gf-steps-bar" data-gf-stepbar></div>

        <!-- Interactive SVG Route Map -->
        <div class="svg-wrap" style="border:1px solid var(--border);padding:8px;margin-top:10px;" data-gf-svg></div>

        <!-- Step Detail Explanation & Packet Header -->
        <div class="lab-result" data-gf-detail style="margin-top:10px;"></div>
      </div>
    `;
  }

  function bindInfoGoogleFlow(box) {
    const hostEl = box.querySelector('[data-gf-host]');
    const winListEl = box.querySelector('[data-gf-winlist]');
    const fieldInfoEl = box.querySelector('[data-gf-field-info]');
    const stepBarEl = box.querySelector('[data-gf-stepbar]');
    const svgEl = box.querySelector('[data-gf-svg]');
    const detailEl = box.querySelector('[data-gf-detail]');

    let step = 0; // 0..5
    let selectedField = 'ipv4';

    function getHost() {
      return Math.max(1, Math.min(253, parseInt(hostEl.value, 10) || 35));
    }

    function getFields(h) {
      return [
        { key: 'assign', label: 'IP 할당', val: '수동 (고정 IP)', desc: '학교 컴퓨터실은 좌석 관리를 위해 DHCP(자동) 대신 관리자가 자리마다 번호를 지정하는 <strong>수동(고정 IP)</strong> 방식을 자주 사용합니다.' },
        { key: 'ipv4', label: 'IPv4 주소', val: `10.20.30.${h}`, desc: `우리 컴퓨터실 안에서 <strong>내 PC를 구분하는 고유 주소</strong>입니다. <code>10.x.x.x</code>는 학교·기관 내부에서만 쓰는 <strong>사설 IP</strong> 대역입니다.` },
        { key: 'mask', label: 'IPv4 서브넷 마스크', val: '255.255.255.0', desc: `앞 3칸(<code>10.20.30</code>)이 <strong>같은 교실(서브넷) 네트워크 주소</strong>, 마지막 1칸(<code>.${h}</code>)이 개별 PC 번호임을 구분합니다. 즉 <code>10.20.30.1 ~ 254</code>가 같은 교실 식구입니다.` },
        { key: 'gw', label: 'IPv4 기본 게이트웨이', val: '10.20.30.254', desc: '우리 교실(서브넷) 밖 외부 인터넷(구글·네이버 등)으로 나갈 때 반드시 거쳐야 하는 <strong>학교 라우터(출입문) 주소</strong>입니다.' },
        { key: 'dns', label: 'IPv4 DNS 서버', val: '168.126.63.1 / 168.126.63.2', desc: '사람이 입력한 도메인 이름(<code>www.google.com</code>)을 컴퓨터가 찾아갈 수 있는 <strong>IP 주소로 번역해 주는 전화번호부 서버</strong>(KT DNS)입니다. 1번이 장애 시 2번(보조)이 응답합니다.' },
        { key: 'speed', label: '링크 속도(수신/전송)', val: '1000/1000 (Mbps)', desc: '내 PC와 교실 스위치 사이가 <strong>1Gbps(초당 1,000메가비트)</strong> 유선 이더넷 케이블로 고속 연결되어 있음을 뜻합니다.' },
        { key: 'ipv6', label: '링크-로컬 IPv6 주소', val: 'fe80::1234:5678:9abc:def0%6', desc: '같은 교실(링크) 내부 통신을 위해 운영체제가 자동 생성한 <strong>128비트 IPv6 주소</strong>입니다. 연속된 0 블록을 <code>::</code>로 줄여 쓴 예입니다.' },
        { key: 'mac', label: '물리적 주소 (MAC)', val: '00:00:5E:00:53:01', desc: '랜카드를 만들 때 넣는 <strong>세계 유일의 하드웨어 주소(48비트, 16진수 12자리)</strong>입니다. 교실 <strong>스위치</strong>가 내 PC 포트를 정확히 찾아 전달할 때 사용합니다.' }
      ];
    }

    function getSteps(h) {
      const myIp = `10.20.30.${h}`;
      return [
        {
          short: '1. 주소 입력·판별',
          title: 'Step 1. 브라우저에 www.google.com 입력 & 내부/외부 네트워크 판별',
          activeNodes: ['pc'],
          activeEdges: [],
          packet: `출발지: ${myIp} | 서브넷 마스크: 255.255.255.0 → 구글은 외부 네트워크!`,
          desc: `학생이 크롬/엣지 주소창에 <strong>www.google.com</strong>을 입력합니다. 내 PC(<code>${myIp}</code>)는 먼저 서브넷 마스크(<code>255.255.255.0</code>)를 기준으로 목적지가 우리 교실(<code>10.20.30.x</code>) 내부가 아님을 알고 <strong>외부 라우터(게이트웨이)</strong>로 보내야 한다고 판단합니다.`,
          focusField: 'mask'
        },
        {
          short: '2. DNS 질의 전송',
          title: 'Step 2. "구글 IP가 뭐야?" — DNS 서버(168.126.63.1)에게 물어보기',
          activeNodes: ['pc', 'sw', 'rt', 'dns'],
          activeEdges: ['pc-sw', 'sw-rt', 'rt-dns'],
          packet: `질의 패킷: ${myIp} → (스위치·게이트웨이 10.20.30.254) → DNS 168.126.63.1`,
          desc: `컴퓨터는 영문 주소만으로는 찾아갈 수 없습니다. 내 PC가 설정된 <strong>DNS 서버(168.126.63.1)</strong>로 "<code>www.google.com</code>의 IP 주소를 알려줘!"라는 질의 패킷을 보냅니다. 이 패킷은 교실 <strong>스위치</strong>(MAC <code>00:00:5E:00:53:01</code> 확인)와 학교 <strong>게이트웨이(10.20.30.254)</strong>를 통과해 외부 DNS 서버로 나갑니다.`,
          focusField: 'dns'
        },
        {
          short: '3. DNS 응답 수신',
          title: 'Step 3. DNS 서버가 www.google.com의 실제 IP 주소 회신',
          activeNodes: ['dns', 'rt', 'sw', 'pc'],
          activeEdges: ['rt-dns', 'sw-rt', 'pc-sw'],
          packet: `응답 패킷: DNS 168.126.63.1 → ${myIp} ("www.google.com = 142.250.xxx.xxx")`,
          desc: `KT DNS 서버(<code>168.126.63.1</code>)가 <code>www.google.com</code>에 대응하는 구글 서버의 IPv4 주소(예: <code>142.250.xxx.xxx</code> — 지역·시점에 따라 최적 구글 서버 IP 반환)를 찾아 내 PC(<code>${myIp}</code>)로 돌려줍니다.`,
          focusField: 'dns'
        },
        {
          short: '4. 게이트웨이·NAT 통과',
          title: 'Step 4. 교실 스위치 & 학교 라우터(10.20.30.254) 통과 + 사설→공인 IP 변환(NAT)',
          activeNodes: ['pc', 'sw', 'rt'],
          activeEdges: ['pc-sw', 'sw-rt'],
          packet: `HTTP(S) 요청: 사설 IP ${myIp} → 학교 라우터(10.20.30.254)에서 학교 공인 IP로 변환(NAT)`,
          desc: `이제 구글 IP를 알게 된 내 PC가 <strong>1000Mbps 유선 랜</strong>으로 요청 패킷을 교실 스위치 → 학교 <strong>기본 게이트웨이(10.20.30.254)</strong>로 보냅니다. 이때 <code>10.20.30.${h}</code>는 학교 내부용 <strong>사설 IP</strong>이므로, 학교/교육청 라우터가 외부에서 통신 가능한 <strong>공인 IP</strong>로 주소를 변환(NAT)해 인터넷으로 내보냅니다.`,
          focusField: 'gw'
        },
        {
          short: '5. WAN 라우팅 → 구글',
          title: 'Step 5. 인터넷(WAN) 라우터 경로 탐색 → 구글 서버 도착 및 응답 생성',
          activeNodes: ['rt', 'wan', 'google'],
          activeEdges: ['rt-wan', 'wan-google'],
          packet: `패킷 전송: 학교 공인 IP → 인터넷 여러 라우터(최적 경로) → Google 서버`,
          desc: `분할된 패킷들이 인터넷(WAN)의 수많은 라우터를 거치며 가장 빠르고 덜 혼잡한 길(라우팅)을 찾아 <strong>Google 서버</strong>에 도착합니다. 구글 서버는 검색 메인 화면 데이터(HTML·CSS·이미지)를 다시 여러 개의 패킷으로 쪼개어 학교 공인 IP로 회신합니다.`,
          focusField: 'speed'
        },
        {
          short: '6. 패킷 재조립 · 화면 표시',
          title: 'Step 6. 학교 라우터 → 교실 스위치(MAC) → 내 PC 도착 & 화면 완성!',
          activeNodes: ['google', 'wan', 'rt', 'sw', 'pc'],
          activeEdges: ['wan-google', 'rt-wan', 'sw-rt', 'pc-sw'],
          packet: `응답 도착: Google → 라우터(NAT 복원: ${myIp}) → 스위치(MAC 00:00:5E:00:53:01) → 내 PC!`,
          desc: `학교 라우터가 응답 패킷의 목적지를 다시 내 자리 IP(<code>${myIp}</code>)로 복원하고, 교실 <strong>스위치</strong>가 내 랜카드 <strong>MAC 주소(00:00:5E:00:53:01)</strong>가 연결된 포트로 정확히 배달합니다. 내 PC가 패킷들을 순서대로 재조립하면 눈 깜짝할 사이(약 0.03~0.08초) 브라우저에 Google 화면이 열립니다!`,
          focusField: 'mac'
        }
      ];
    }

    function renderSvg(st, h) {
      const hasN = (id) => st.activeNodes.includes(id);
      const hasE = (id) => st.activeEdges.includes(id);
      const nFill = (id, base) => hasN(id) ? base : '#F8FAFC';
      const nStroke = (id, base) => hasN(id) ? base : '#CBD5E1';
      const nText = (id) => hasN(id) ? '#FFFFFF' : '#334155';
      const eStroke = (id) => hasE(id) ? '#2563EB' : '#CBD5E1';
      const eWidth = (id) => hasE(id) ? '3.5' : '1.8';

      return `
        <svg viewBox="0 0 900 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="학교 PC에서 구글 서버까지 6단계 접속 경로">
          <!-- Edges -->
          <line x1="158" y1="125" x2="222" y2="125" stroke="${eStroke('pc-sw')}" stroke-width="${eWidth('pc-sw')}"/>
          <line x1="342" y1="125" x2="404" y2="125" stroke="${eStroke('sw-rt')}" stroke-width="${eWidth('sw-rt')}"/>
          <line x1="472" y1="90" x2="472" y2="58" stroke="${eStroke('rt-dns')}" stroke-width="${eWidth('rt-dns')}" stroke-dasharray="5,3"/>
          <line x1="540" y1="125" x2="594" y2="125" stroke="${eStroke('rt-wan')}" stroke-width="${eWidth('rt-wan')}"/>
          <line x1="704" y1="125" x2="752" y2="125" stroke="${eStroke('wan-google')}" stroke-width="${eWidth('wan-google')}"/>

          <!-- DNS Server (Top above router) -->
          <rect x="382" y="8" width="180" height="50" rx="10" fill="${nFill('dns', '#7C3AED')}" stroke="${nStroke('dns', '#6D28D9')}" stroke-width="2"/>
          <text x="472" y="29" text-anchor="middle" font-size="12" font-weight="800" fill="${nText('dns')}">📖 DNS 서버 (KT)</text>
          <text x="472" y="46" text-anchor="middle" font-size="11" fill="${hasN('dns') ? '#EDE9FE' : '#64748B'}">168.126.63.1 / .2</text>

          <!-- Node 1: My School PC -->
          <rect x="14" y="86" width="144" height="78" rx="10" fill="${nFill('pc', '#2563EB')}" stroke="${nStroke('pc', '#1D4ED8')}" stroke-width="2"/>
          <text x="86" y="109" text-anchor="middle" font-size="12.5" font-weight="800" fill="${nText('pc')}">💻 내 학교 PC</text>
          <text x="86" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="${hasN('pc') ? '#DBEAFE' : '#2563EB'}">10.20.30.${h}</text>
          <text x="86" y="145" text-anchor="middle" font-size="9.5" fill="${hasN('pc') ? '#BFDBFE' : '#64748B'}">MAC 00:00:5E:00:53:01</text>

          <!-- Node 2: Classroom Switch -->
          <rect x="222" y="90" width="120" height="70" rx="10" fill="${nFill('sw', '#0284C7')}" stroke="${nStroke('sw', '#0369A1')}" stroke-width="2"/>
          <text x="282" y="116" text-anchor="middle" font-size="12.5" font-weight="800" fill="${nText('sw')}">🔌 교실 스위치</text>
          <text x="282" y="135" text-anchor="middle" font-size="10.5" fill="${hasN('sw') ? '#E0F2FE' : '#64748B'}">LAN 내부 분배</text>
          <text x="282" y="150" text-anchor="middle" font-size="9.5" fill="${hasN('sw') ? '#BAE6FD' : '#94A3B8'}">1000Mbps · MAC</text>

          <!-- Node 3: School Router / Gateway -->
          <rect x="404" y="90" width="136" height="70" rx="10" fill="${nFill('rt', '#059669')}" stroke="${nStroke('rt', '#047857')}" stroke-width="2"/>
          <text x="472" y="114" text-anchor="middle" font-size="12" font-weight="800" fill="${nText('rt')}">🚦 학교 라우터</text>
          <text x="472" y="132" text-anchor="middle" font-size="10.5" font-weight="700" fill="${hasN('rt') ? '#D1FAE5' : '#059669'}">10.20.30.254</text>
          <text x="472" y="148" text-anchor="middle" font-size="9.5" fill="${hasN('rt') ? '#A7F3D0' : '#64748B'}">게이트웨이 · NAT</text>

          <!-- Node 4: Internet WAN -->
          <ellipse cx="649" cy="125" rx="55" ry="36" fill="${nFill('wan', '#D97706')}" stroke="${nStroke('wan', '#B45309')}" stroke-width="2"/>
          <text x="649" y="121" text-anchor="middle" font-size="12.5" font-weight="800" fill="${nText('wan')}">🌐 인터넷</text>
          <text x="649" y="138" text-anchor="middle" font-size="10" fill="${hasN('wan') ? '#FEF3C7' : '#64748B'}">WAN 라우팅</text>

          <!-- Node 5: Google Server -->
          <rect x="752" y="90" width="134" height="70" rx="10" fill="${nFill('google', '#E11D48')}" stroke="${nStroke('google', '#BE123C')}" stroke-width="2"/>
          <text x="819" y="116" text-anchor="middle" font-size="12.5" font-weight="800" fill="${nText('google')}">🔎 Google 서버</text>
          <text x="819" y="135" text-anchor="middle" font-size="10.5" fill="${hasN('google') ? '#FFE4E6' : '#64748B'}">www.google.com</text>
          <text x="819" y="150" text-anchor="middle" font-size="9.5" fill="${hasN('google') ? '#FECDD3' : '#94A3B8'}">142.250.xxx.xxx</text>

          <!-- Subnet brace -->
          <rect x="10" y="176" width="534" height="30" rx="6" fill="#EFF6FF" stroke="#BFDBFE"/>
          <text x="277" y="195" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1D4ED8">우리 학교 교실 서브넷 (네트워크 10.20.30.0 / 마스크 255.255.255.0 · 사설 IP 대역)</text>
        </svg>
      `;
    }

    function render() {
      const h = getHost();
      const fields = getFields(h);
      const steps = getSteps(h);
      const st = steps[step];

      winListEl.innerHTML = fields.map((f) => `
        <button type="button" class="win-net-row ${selectedField === f.key ? 'active' : ''}" data-gf-field="${f.key}">
          <span class="win-net-k">${esc(f.label)}:</span>
          <span class="win-net-v">${esc(f.val)}</span>
        </button>
      `).join('');
      winListEl.querySelectorAll('[data-gf-field]').forEach((b) => {
        b.addEventListener('click', () => { selectedField = b.getAttribute('data-gf-field'); render(); });
      });

      const curField = fields.find((f) => f.key === selectedField) || fields[1];
      fieldInfoEl.innerHTML = `<strong>${esc(curField.label)}</strong> (<code class="mono-hl">${esc(curField.val)}</code>)<div style="margin-top:6px;">${curField.desc}</div>`;

      stepBarEl.innerHTML = steps.map((s, idx) => `
        <button type="button" class="gf-step-pill ${idx === step ? 'active' : idx < step ? 'done' : ''}" data-gf-jump="${idx}">
          ${esc(s.short)}
        </button>
      `).join('');
      stepBarEl.querySelectorAll('[data-gf-jump]').forEach((b) => {
        b.addEventListener('click', () => {
          step = Number(b.getAttribute('data-gf-jump'));
          selectedField = getSteps(getHost())[step].focusField;
          render();
        });
      });

      svgEl.innerHTML = renderSvg(st, h);
      detailEl.innerHTML = `
        <div style="font-weight:800;font-size:14.5px;color:var(--ink);margin-bottom:6px;">${esc(st.title)}</div>
        <div style="margin-bottom:8px;"><span class="mono-hl" style="font-size:12px;">📦 ${esc(st.packet)}</span></div>
        <div style="font-size:13.5px;color:var(--ink-2);line-height:1.65;">${st.desc}</div>
      `;
    }

    hostEl.addEventListener('input', render);
    box.querySelector('[data-gf-prev]').addEventListener('click', () => {
      step = Math.max(0, step - 1);
      selectedField = getSteps(getHost())[step].focusField;
      render();
    });
    box.querySelector('[data-gf-next]').addEventListener('click', () => {
      step = Math.min(5, step + 1);
      selectedField = getSteps(getHost())[step].focusField;
      render();
    });
    box.querySelector('[data-gf-reset]').addEventListener('click', () => {
      step = 0;
      selectedField = 'ipv4';
      render();
    });

    render();
  }

  // ==================== 0. INFO: IPv4 (32-bit) & IPv6 (128-bit) Bit Calculator ====================
  function htmlInfoNetwork() {
    return `
      <div class="lab-box" data-lab-mount="info-network">
        <div class="lab-head">
          <strong>🌐 IPv4 (32비트) &amp; IPv6 (128비트) 인터랙티브 비트 계산기 (Ⅰ-1)</strong>
          <div class="pill-row">
            <button class="btn sm" data-ip4-preset="10.20.30.35">학교 PC: 10.20.30.35</button>
            <button class="btn sm" data-ip4-preset="192.168.1.130">교과서 예: 192.168.1.130</button>
            <button class="btn sm" data-ip4-preset="255.255.255.0">서브넷: 255.255.255.0</button>
          </div>
        </div>
        <div class="lab-grid-2">
          <div class="lab-panel">
            <h4 style="margin:0 0 8px;">1) IPv4 (8비트 × 4옥텟 = 32비트) 변환 &amp; 비트 토글</h4>
            <div class="ip4-inputs">
              <input type="number" min="0" max="255" value="192" data-ip4-oct="0" aria-label="첫 번째 옥텟" /><span>.</span>
              <input type="number" min="0" max="255" value="168" data-ip4-oct="1" aria-label="두 번째 옥텟" /><span>.</span>
              <input type="number" min="0" max="255" value="1" data-ip4-oct="2" aria-label="세 번째 옥텟" /><span>.</span>
              <input type="number" min="0" max="255" value="130" data-ip4-oct="3" aria-label="네 번째 옥텟" />
            </div>
            <div class="ip-msg" data-ip4-msg aria-live="polite"></div>
            <div style="font-size:12px;color:var(--muted);margin:8px 0 6px;">아래 첫 번째~네 번째 옥텟의 <strong>비트 버튼(0/1)을 직접 클릭</strong>하면 10진수 합산 과정을 확인할 수 있습니다.</div>
            <div data-ip4-oct-tabs class="pill-row" style="margin-bottom:8px;"></div>
            <div class="bit-row" data-ip4-bits></div>
            <div class="lab-result" data-ip4-out></div>
          </div>

          <div class="lab-panel">
            <h4 style="margin:0 0 8px;">2) IPv6 (16진수 4자리 × 8블록 = 128비트) 계산</h4>
            <div class="pill-row" style="margin-bottom:8px;">
              <button class="btn sm" data-ip6-preset="2001">2001</button>
              <button class="btn sm" data-ip6-preset="0db8">0db8</button>
              <button class="btn sm" data-ip6-preset="8a2e">8a2e</button>
              <button class="btn sm" data-ip6-preset="ffff">ffff</button>
            </div>
            <label style="font-size:12.5px;font-weight:700;">IPv6 1개 블록 (16진수 4자리 입력: 0~9, a~f)</label>
            <input type="text" class="lab-input" maxlength="4" value="0db8" data-ip6-in style="font-family:var(--font-mono);font-weight:700;letter-spacing:0.12em;margin-top:4px;" />
            <div class="ip-msg" data-ip6-msg aria-live="polite"></div>
            <div class="lab-result" data-ip6-out></div>
          </div>
        </div>
      </div>
    `;
  }

  function bindInfoNetwork(box) {
    const octInputs = Array.from(box.querySelectorAll('[data-ip4-oct]'));
    const tabsEl = box.querySelector('[data-ip4-oct-tabs]');
    const bitsEl = box.querySelector('[data-ip4-bits]');
    const ip4Out = box.querySelector('[data-ip4-out]');
    const ip6In = box.querySelector('[data-ip6-in]');
    const ip6Out = box.querySelector('[data-ip6-out]');
    const WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1];
    let activeOct = 0;

    function getOcts() {
      return octInputs.map((el) => Math.max(0, Math.min(255, parseInt(el.value, 10) || 0)));
    }

    function renderIp4() {
      const octs = getOcts();
      const val = octs[activeOct];
      const binStr = val.toString(2).padStart(8, '0');

      tabsEl.innerHTML = octs.map((v, idx) =>
        `<button type="button" class="btn sm ${idx === activeOct ? 'primary' : ''}" data-sel-oct="${idx}">${idx + 1}옥텟 (${v})</button>`
      ).join('');
      tabsEl.querySelectorAll('[data-sel-oct]').forEach((b) => {
        b.addEventListener('click', () => { activeOct = Number(b.getAttribute('data-sel-oct')); renderIp4(); });
      });

      bitsEl.innerHTML = WEIGHTS.map((w, bi) => {
        const on = binStr[bi] === '1';
        return `<button type="button" class="bit-btn ${on ? 'on' : ''}" data-flip-bit="${bi}"><small>${w}</small><strong>${on ? 1 : 0}</strong></button>`;
      }).join('');
      bitsEl.querySelectorAll('[data-flip-bit]').forEach((b) => {
        b.addEventListener('click', () => {
          const bi = Number(b.getAttribute('data-flip-bit'));
          const next = octs[activeOct] ^ WEIGHTS[bi];
          octInputs[activeOct].value = next;
          renderIp4();
        });
      });

      const activeTerms = WEIGHTS.filter((w, bi) => binStr[bi] === '1');
      const sumExpr = activeTerms.length ? activeTerms.join(' + ') + ' = ' + val : '0';
      const full32 = octs.map((v) => v.toString(2).padStart(8, '0')).join('.');
      ip4Out.innerHTML =
        `<div><strong>${activeOct + 1}번째 옥텟 계산:</strong> ${sumExpr} → <code class="mono-hl">${binStr}</code> (8비트)</div>` +
        `<div style="margin-top:6px;"><strong>전체 32비트 표현:</strong><br/><code style="font-family:var(--font-mono);font-size:12px;word-break:break-all;">${full32}</code></div>` +
        `<div style="margin-top:4px;font-size:12px;color:var(--muted);">총 경우의 수 = 2⁸ × 2⁸ × 2⁸ × 2⁸ = <strong>2³² = 4,294,967,296개</strong> (약 43억 개)</div>`;
    }

    function renderIp6() {
      const clean = (ip6In.value || '').toLowerCase().replace(/[^0-9a-f]/g, '').padStart(4, '0').slice(0, 4);
      const digits = clean.split('');
      const rows = digits.map((ch) => {
        const d = parseInt(ch, 16);
        const b4 = d.toString(2).padStart(4, '0');
        return `<div class="hex-chip"><span class="hex-d">${ch.toUpperCase()}</span><small>10진 ${d}</small><code class="mono-hl">${b4}</code></div>`;
      }).join('');
      const b16 = digits.map((ch) => parseInt(ch, 16).toString(2).padStart(4, '0')).join(' ');
      ip6Out.innerHTML =
        `<div style="font-size:12.5px;margin-bottom:6px;"><strong>16진수 1자리 = 4비트 → 4자리(1블록) = 16비트</strong></div>` +
        `<div class="hex-grid">${rows}</div>` +
        `<div style="margin-top:8px;"><strong>16비트 이진수:</strong> <code style="font-family:var(--font-mono);font-size:12px;">${b16}</code></div>` +
        `<div style="margin-top:6px;font-size:12px;color:var(--muted);">IPv6 전체 8블록 예시: <code>2001:${esc(clean)}:85a3:0000:0000:8a2e:0370:7334</code><br/>전체 비트 = 16비트 × 8블록 = <strong>128비트 (2¹²⁸ ≈ 3.4×10³⁸개)</strong></div>`;
    }

    // 입력창의 값과 계산에 쓰는 값이 항상 같도록 바로잡는다.
    const ip4Msg = box.querySelector('[data-ip4-msg]');
    const ip6Msg = box.querySelector('[data-ip6-msg]');
    octInputs.forEach((el, idx) => {
      el.addEventListener('input', () => {
        const n = Number(el.value);
        const ok = !el.validity.badInput && Number.isInteger(n) && n >= 0 && n <= 255;
        ip4Msg.textContent = ok ? '' : '0~255 사이의 정수만 쓸 수 있어 값을 고쳤습니다.';
        if (!ok) el.value = Math.max(0, Math.min(255, Math.trunc(n)));
        activeOct = idx;
        renderIp4();
      });
      el.addEventListener('change', () => { if (el.value === '') { el.value = 0; renderIp4(); } });
    });
    box.querySelectorAll('[data-ip4-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.getAttribute('data-ip4-preset').split('.').forEach((v, i) => { octInputs[i].value = v; });
        activeOct = 0;
        ip4Msg.textContent = '';
        renderIp4();
      });
    });
    ip6In.addEventListener('input', () => {
      const clean = ip6In.value.replace(/[^0-9a-f]/gi, '');
      ip6Msg.textContent = clean === ip6In.value ? '' : '0~9와 a~f만 쓸 수 있어 다른 글자를 지웠습니다.';
      if (clean !== ip6In.value) ip6In.value = clean;
      renderIp6();
    });
    box.querySelectorAll('[data-ip6-preset]').forEach((btn) => {
      btn.addEventListener('click', () => { ip6In.value = btn.getAttribute('data-ip6-preset'); ip6Msg.textContent = ''; renderIp6(); });
    });

    renderIp4();
    renderIp6();
  }

  // ==================== 1. INFO: IoT Simulator ====================
  function htmlInfoIot() {
    return `
      <div class="lab-box" data-lab-mount="info-iot">
        <div class="lab-head">
          <strong>🔌 스마트 교실 IoT 센서·액추에이터 시뮬레이터 (Ⅰ-2)</strong>
          <span class="pill">입력(센서) → 처리(ESP32) → 출력(액추에이터)</span>
        </div>
        <div class="lab-grid-2">
          <div class="lab-panel">
            <label class="lab-ctrl">
              <span>🚶 인체감지 센서 (PIR): <strong data-iot-pir-val>감지됨 (1)</strong></span>
              <input type="checkbox" data-iot-pir checked />
            </label>
            <label class="lab-ctrl">
              <span>☀️ 조도 센서 (밝기): <strong data-iot-lux-val>250 lux</strong></span>
              <input type="range" min="0" max="1000" value="250" data-iot-lux />
            </label>
            <label class="lab-ctrl">
              <span>🌡️ 온도 센서: <strong data-iot-temp-val>28 °C</strong></span>
              <input type="range" min="15" max="36" value="28" data-iot-temp />
            </label>
            <div class="iot-actuators">
              <div class="iot-device" data-iot-lamp>💡 교실 전등: <strong>ON</strong></div>
              <div class="iot-device" data-iot-fan>🌀 환기·냉방 팬: <strong>ON</strong></div>
            </div>
          </div>
          <div class="lab-panel">
            <div style="font-size:12px;color:var(--muted);margin-bottom:6px;font-weight:700;">실시간 MicroPython 제어 로직 실행 상태</div>
            <pre class="code-pre" data-iot-code></pre>
          </div>
        </div>
      </div>
    `;
  }

  function bindInfoIot(box) {
    const pir = box.querySelector('[data-iot-pir]');
    const lux = box.querySelector('[data-iot-lux]');
    const temp = box.querySelector('[data-iot-temp]');
    const update = () => {
      const p = pir.checked ? 1 : 0;
      const l = Number(lux.value);
      const t = Number(temp.value);
      box.querySelector('[data-iot-pir-val]').textContent = p ? '감지됨 (1)' : '미감지 (0)';
      box.querySelector('[data-iot-lux-val]').textContent = l + ' lux (기준 < 400)';
      box.querySelector('[data-iot-temp-val]').textContent = t + ' °C (기준 ≥ 27)';

      const lampOn = p === 1 && l < 400;
      const fanOn = p === 1 && t >= 27;

      const lampEl = box.querySelector('[data-iot-lamp]');
      const fanEl = box.querySelector('[data-iot-fan]');
      lampEl.className = 'iot-device ' + (lampOn ? 'on' : 'off');
      lampEl.innerHTML = '💡 교실 전등: <strong>' + (lampOn ? 'ON (점등)' : 'OFF (절전)') + '</strong>';
      fanEl.className = 'iot-device ' + (fanOn ? 'on' : 'off');
      fanEl.innerHTML = '🌀 환기·냉방 팬: <strong>' + (fanOn ? 'ON (가동)' : 'OFF (정지)') + '</strong>';

      box.querySelector('[data-iot-code]').textContent =
        `pir = ${p}   # 인체감지\n` +
        `lux = ${l}  # 조도(lux)\n` +
        `temp = ${t}  # 온도(°C)\n\n` +
        `if pir == 1 and lux < 400:\n` +
        `    lamp.on()   # -> ${lampOn ? '실행됨 (전등 ON)' : '건너뜀'}\n` +
        `else:\n` +
        `    lamp.off()  # -> ${!lampOn ? '실행됨 (전등 OFF)' : '건너뜀'}\n\n` +
        `if pir == 1 and temp >= 27:\n` +
        `    fan.on()    # -> ${fanOn ? '실행됨 (팬 ON)' : '건너뜀'}\n` +
        `else:\n` +
        `    fan.off()   # -> ${!fanOn ? '실행됨 (팬 OFF)' : '건너뜀'}`;
    };
    [pir, lux, temp].forEach((el) => el.addEventListener('input', update));
    update();
  }

  // ==================== 2. INFO: RLE Compression & Caesar Cipher ====================
  function htmlInfoCrypto() {
    return `
      <div class="lab-box" data-lab-mount="info-crypto">
        <div class="lab-head">
          <strong>🔐 데이터 압축(RLE) & 시저 암호화 체험기 (Ⅱ-1)</strong>
          <span class="pill">무손실 압축 효율 · 치환형 암호화</span>
        </div>
        <div class="lab-grid-2">
          <div class="lab-panel">
            <h4 style="margin:0 0 8px;">1) 런렝스(RLE) 압축 실험</h4>
            <input type="text" class="lab-input" data-rle-in value="BBBBKKKKAAABBTTTPPPP" placeholder="반복 문자를 입력하세요..." />
            <div class="lab-result" data-rle-out></div>
          </div>
          <div class="lab-panel">
            <h4 style="margin:0 0 8px;">2) 시저 암호화 / 복호화 (영문 대소문자)</h4>
            <input type="text" class="lab-input" data-cae-in value="HELLO INFO CLASS" placeholder="영문 평문 입력..." />
            <label class="lab-ctrl" style="margin-top:8px;">
              <span>🔑 암호 키 (이동 칸 수): <strong data-cae-key-val>3</strong></span>
              <input type="range" min="1" max="25" value="3" data-cae-key />
            </label>
            <div class="lab-result" data-cae-out></div>
          </div>
        </div>
      </div>
    `;
  }

  function bindInfoCrypto(box) {
    const rleIn = box.querySelector('[data-rle-in]');
    const rleOut = box.querySelector('[data-rle-out]');
    const caeIn = box.querySelector('[data-cae-in]');
    const caeKey = box.querySelector('[data-cae-key]');
    const caeOut = box.querySelector('[data-cae-out]');

    function updateRle() {
      const s = rleIn.value;
      if (!s) { rleOut.innerHTML = '문자열을 입력해 주세요.'; return; }
      let enc = '';
      let cnt = 1;
      for (let i = 1; i <= s.length; i++) {
        if (s[i] === s[i - 1]) cnt++;
        else { enc += s[i - 1] + cnt; cnt = 1; }
      }
      const ratio = ((1 - enc.length / s.length) * 100).toFixed(1);
      rleOut.innerHTML =
        `<div>원본 길이: <strong>${s.length}자</strong> → 압축 결과: <code class="mono-hl">${esc(enc)}</code> (<strong>${enc.length}자</strong>)</div>` +
        `<div style="margin-top:4px;color:${Number(ratio) > 0 ? 'var(--success)' : 'var(--warn)'};font-weight:700;">` +
        (Number(ratio) > 0 ? `✅ 용량 ${ratio}% 절감 (반복 패턴이 많아 효율적)` : `⚠️ 용량 ${Math.abs(ratio)}% 증가 (반복이 적은 데이터는 RLE에 비효율적)`) + `</div>`;
    }

    function shiftText(text, k) {
      return text.replace(/[a-zA-Z]/g, (ch) => {
        const base = ch <= 'Z' ? 65 : 97;
        return String.fromCharCode(((ch.charCodeAt(0) - base + k + 26) % 26) + base);
      });
    }

    function updateCaesar() {
      const k = Number(caeKey.value);
      box.querySelector('[data-cae-key-val]').textContent = '+' + k;
      const cipher = shiftText(caeIn.value, k);
      const restored = shiftText(cipher, -k);
      caeOut.innerHTML =
        `<div>🔒 암호문 (+${k}): <code class="mono-hl">${esc(cipher)}</code></div>` +
        `<div style="margin-top:4px;">🔓 복호문 (-${k}): <code>${esc(restored)}</code></div>`;
    }

    rleIn.addEventListener('input', updateRle);
    caeIn.addEventListener('input', updateCaesar);
    caeKey.addEventListener('input', updateCaesar);
    updateRle();
    updateCaesar();
  }

  // ==================== 3. INFO: Sorting & Search Visualizer ====================
  function htmlInfoSort() {
    return `
      <div class="lab-box" data-lab-mount="info-sort">
        <div class="lab-head">
          <strong>📊 정렬(버블·삽입) & 이진 탐색 시각화 스텝퍼 (Ⅲ-1)</strong>
          <div class="pill-row">
            <select data-sort-algo class="lab-select">
              <option value="bubble">버블 정렬 (Bubble Sort)</option>
              <option value="insertion">삽입 정렬 (Insertion Sort)</option>
              <option value="binary">이진 탐색 (정렬 후 중간값 비교)</option>
            </select>
            <button class="btn sm primary" data-sort-step>▶ 한 단계 실행</button>
            <button class="btn sm" data-sort-reset>🔄 새 데이터</button>
          </div>
        </div>
        <div class="sort-bars" data-sort-bars></div>
        <div class="lab-result" data-sort-log style="margin-top:10px;"></div>
      </div>
    `;
  }

  function bindInfoSort(box) {
    const algoSel = box.querySelector('[data-sort-algo]');
    const barsEl = box.querySelector('[data-sort-bars]');
    const logEl = box.querySelector('[data-sort-log]');
    let steps = [];
    let curStep = 0;

    function genBubbleSteps(arr) {
      const a = arr.slice();
      const out = [{ arr: a.slice(), hi: [], cmp: 0, swp: 0, msg: '초기 배열 준비 완료. [한 단계 실행]을 눌러 비교·교환을 관찰하세요.' }];
      let cmp = 0, swp = 0;
      for (let i = 0; i < a.length - 1; i++) {
        for (let j = 0; j < a.length - 1 - i; j++) {
          cmp++;
          let msg = `인접 원소 [${j}](${a[j]})와 [${j + 1}](${a[j + 1]}) 비교`;
          if (a[j] > a[j + 1]) {
            const t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
            swp++;
            msg += ' → 앞 값이 크므로 교환!';
          } else {
            msg += ' → 유지';
          }
          out.push({ arr: a.slice(), hi: [j, j + 1], cmp, swp, msg });
        }
      }
      out.push({ arr: a.slice(), hi: [], cmp, swp, msg: `✅ 버블 정렬 완료! (총 비교 ${cmp}회, 교환 ${swp}회)` });
      return out;
    }

    function genInsertionSteps(arr) {
      const a = arr.slice();
      const out = [{ arr: a.slice(), hi: [], cmp: 0, swp: 0, msg: '초기 배열 준비 완료. 앞부분을 정렬 영역으로 넓혀갑니다.' }];
      let cmp = 0, swp = 0;
      for (let i = 1; i < a.length; i++) {
        const key = a[i];
        let j = i - 1;
        while (j >= 0 && a[j] > key) {
          cmp++; swp++;
          a[j + 1] = a[j];
          out.push({ arr: a.slice(), hi: [j, j + 1], cmp, swp, msg: `키(${key}) 삽입 위해 ${a[j]}을 오른쪽으로 이동` });
          j--;
        }
        if (j >= 0) cmp++;
        a[j + 1] = key;
        out.push({ arr: a.slice(), hi: [j + 1], cmp, swp, msg: `키(${key})를 인덱스 [${j + 1}] 위치에 삽입` });
      }
      out.push({ arr: a.slice(), hi: [], cmp, swp, msg: `✅ 삽입 정렬 완료! (총 비교 ${cmp}회, 이동 ${swp}회)` });
      return out;
    }

    function genBinarySteps(arr) {
      const a = arr.slice().sort((x, y) => x - y);
      const target = a[Math.floor(Math.random() * a.length)];
      const out = [{ arr: a.slice(), hi: [], cmp: 0, swp: 0, msg: `정렬된 배열에서 목표값 [${target}]을 이진 탐색합니다.` }];
      let lo = 0, hi = a.length - 1, cmp = 0;
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        cmp++;
        if (a[mid] === target) {
          out.push({ arr: a.slice(), hi: [mid], cmp, swp: 0, msg: `✅ ${cmp}번 비교 만에 중간 인덱스 [${mid}](값 ${a[mid]})에서 목표값 발견!` });
          break;
        } else if (a[mid] < target) {
          out.push({ arr: a.slice(), hi: [lo, mid, hi], cmp, swp: 0, msg: `범위 [${lo}..${hi}] 중간 [${mid}](${a[mid]}) < ${target} → 오른쪽 절반 탐색` });
          lo = mid + 1;
        } else {
          out.push({ arr: a.slice(), hi: [lo, mid, hi], cmp, swp: 0, msg: `범위 [${lo}..${hi}] 중간 [${mid}](${a[mid]}) > ${target} → 왼쪽 절반 탐색` });
          hi = mid - 1;
        }
      }
      return out;
    }

    function renderFrame() {
      const f = steps[curStep];
      const maxV = Math.max(...f.arr, 1);
      barsEl.innerHTML = f.arr.map((v, i) => {
        const active = f.hi.includes(i);
        const h = Math.round((v / maxV) * 110) + 22;
        return `<div class="sort-bar ${active ? 'active' : ''}" style="height:${h}px;"><span>${v}</span></div>`;
      }).join('');
      logEl.innerHTML = `<strong>단계 ${curStep}/${steps.length - 1}</strong> · 비교 ${f.cmp}회 · 교환/이동 ${f.swp}회<br/>${esc(f.msg)}`;
    }

    function reset() {
      const raw = Array.from({ length: 8 }, () => Math.floor(Math.random() * 85) + 10);
      const algo = algoSel.value;
      steps = algo === 'bubble' ? genBubbleSteps(raw) : algo === 'insertion' ? genInsertionSteps(raw) : genBinarySteps(raw);
      curStep = 0;
      renderFrame();
    }

    box.querySelector('[data-sort-step]').addEventListener('click', () => {
      if (curStep < steps.length - 1) { curStep++; renderFrame(); }
    });
    box.querySelector('[data-sort-reset]').addEventListener('click', reset);
    algoSel.addEventListener('change', reset);
    reset();
  }

  // ==================== 4. AI MATH: Perceptron Decision Boundary ====================
  function htmlAmPerceptron() {
    return `
      <div class="lab-box" data-lab-mount="am-perceptron">
        <div class="lab-head">
          <strong>🧠 퍼셉트론 결정경계 & AND/OR/XOR 탐구기 (Ⅰ-1)</strong>
          <div class="pill-row">
            <button class="btn sm" data-p-preset="and">AND 프리셋</button>
            <button class="btn sm" data-p-preset="or">OR 프리셋</button>
            <button class="btn sm" data-p-preset="xor">XOR 도전 (선형 분리 불가 확인)</button>
          </div>
        </div>
        <div class="lab-grid-2">
          <div class="lab-panel" style="text-align:center;">
            <canvas width="300" height="250" data-p-canvas style="max-width:100%;border:1px solid var(--border);border-radius:8px;background:#fff;"></canvas>
            <div style="font-size:12px;color:var(--muted);margin-top:6px;">파란 영역: 출력 1 (w₁x₁ + w₂x₂ ≥ θ) / 직선: 결정경계</div>
          </div>
          <div class="lab-panel">
            <label class="lab-ctrl"><span>w₁ (x₁ 가중치): <strong data-p-w1-v>0.5</strong></span><input type="range" min="-2" max="2" step="0.1" value="0.5" data-p-w1 /></label>
            <label class="lab-ctrl"><span>w₂ (x₂ 가중치): <strong data-p-w2-v>0.5</strong></span><input type="range" min="-2" max="2" step="0.1" value="0.5" data-p-w2 /></label>
            <label class="lab-ctrl"><span>θ (임계값): <strong data-p-th-v>0.7</strong></span><input type="range" min="-2" max="2" step="0.1" value="0.7" data-p-th /></label>
            <div data-p-table style="margin-top:10px;"></div>
          </div>
        </div>
      </div>
    `;
  }

  function bindAmPerceptron(box) {
    const w1El = box.querySelector('[data-p-w1]');
    const w2El = box.querySelector('[data-p-w2]');
    const thEl = box.querySelector('[data-p-th]');
    const canvas = box.querySelector('[data-p-canvas]');
    const ctx = canvas.getContext('2d');
    let targetMode = 'and';

    const TARGETS = {
      and: [0, 0, 0, 1],
      or: [0, 1, 1, 1],
      xor: [0, 1, 1, 0]
    };
    const PTS = [[0, 0], [0, 1], [1, 0], [1, 1]];

    function draw() {
      const w1 = Number(w1El.value);
      const w2 = Number(w2El.value);
      const th = Number(thEl.value);
      box.querySelector('[data-p-w1-v]').textContent = w1.toFixed(1);
      box.querySelector('[data-p-w2-v]').textContent = w2.toFixed(1);
      box.querySelector('[data-p-th-v]').textContent = th.toFixed(1);

      const W = canvas.width, H = canvas.height;
      const toX = (x) => 55 + x * 170;
      const toY = (y) => 195 - y * 145;

      ctx.clearRect(0, 0, W, H);
      // Shade active region coarsely
      for (let gx = -0.25; gx <= 1.35; gx += 0.05) {
        for (let gy = -0.25; gy <= 1.35; gy += 0.05) {
          if (w1 * gx + w2 * gy >= th) {
            ctx.fillStyle = 'rgba(37, 99, 235, 0.08)';
            ctx.fillRect(toX(gx) - 5, toY(gy) - 5, 10, 10);
          }
        }
      }
      // Axes
      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(35, toY(0)); ctx.lineTo(285, toY(0)); ctx.moveTo(toX(0), 230); ctx.lineTo(toX(0), 20); ctx.stroke();
      ctx.fillStyle = '#64748B'; ctx.font = '11px sans-serif';
      ctx.fillText('x₁', 275, toY(0) + 14); ctx.fillText('x₂', toX(0) - 18, 28);

      // Decision line w1*x + w2*y = th
      ctx.strokeStyle = '#059669'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      if (Math.abs(w2) > 0.05) {
        const yA = (th - w1 * (-0.3)) / w2;
        const yB = (th - w1 * 1.4) / w2;
        ctx.moveTo(toX(-0.3), toY(yA));
        ctx.lineTo(toX(1.4), toY(yB));
      } else if (Math.abs(w1) > 0.05) {
        const x0 = th / w1;
        ctx.moveTo(toX(x0), 15);
        ctx.lineTo(toX(x0), 235);
      }
      ctx.stroke();

      // Points
      const goal = TARGETS[targetMode];
      let matchAll = true;
      let rows = '';
      PTS.forEach(([x1, x2], i) => {
        const z = w1 * x1 + w2 * x2;
        const y = z >= th ? 1 : 0;
        const ok = y === goal[i];
        if (!ok) matchAll = false;
        ctx.beginPath();
        ctx.arc(toX(x1), toY(x2), 11, 0, Math.PI * 2);
        ctx.fillStyle = goal[i] === 1 ? '#2563EB' : '#F1F5F9';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = ok ? '#059669' : '#DC2626';
        ctx.stroke();
        ctx.fillStyle = goal[i] === 1 ? '#fff' : '#0F172A';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(String(goal[i]), toX(x1) - 3.5, toY(x2) + 4);
        rows += `<tr><td>(${x1}, ${x2})</td><td class="mono">${z.toFixed(1)}</td><td class="mono">${y}</td><td class="mono">${goal[i]} ${ok ? '✅' : '❌'}</td></tr>`;
      });

      const statusBanner = targetMode === 'xor'
        ? `<div style="margin-top:8px;font-size:12.5px;color:var(--danger);font-weight:700;">💡 XOR은 대각선 (0,1)·(1,0)이 1이고 (0,0)·(1,1)이 0이어서 어떤 직선 1개로도 모두 ✅를 만들 수 없습니다!</div>`
        : `<div style="margin-top:8px;font-size:12.5px;color:${matchAll ? 'var(--success)' : 'var(--warn)'};font-weight:700;">${matchAll ? '✅ ' + targetMode.toUpperCase() + ' 게이트 완벽 구현 성공!' : '슬라이더를 조절해 목표값과 일치시켜 보세요.'}</div>`;

      box.querySelector('[data-p-table]').innerHTML =
        `<table class="data-table"><thead><tr><th>(x₁,x₂)</th><th>가중합 z</th><th>출력 y</th><th>목표(${targetMode.toUpperCase()})</th></tr></thead><tbody>${rows}</tbody></table>` + statusBanner;
    }

    [w1El, w2El, thEl].forEach((el) => el.addEventListener('input', draw));
    box.querySelectorAll('[data-p-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        targetMode = btn.getAttribute('data-p-preset');
        if (targetMode === 'and') { w1El.value = 0.5; w2El.value = 0.5; thEl.value = 0.8; }
        else if (targetMode === 'or') { w1El.value = 0.5; w2El.value = 0.5; thEl.value = 0.3; }
        else { w1El.value = 0.8; w2El.value = 0.8; thEl.value = 0.5; }
        draw();
      });
    });
    draw();
  }

  // ==================== 5. AI MATH: Text Vector & 3 Similarities ====================
  function htmlAmText() {
    return `
      <div class="lab-box" data-lab-mount="am-text">
        <div class="lab-head">
          <strong>📝 텍스트 벡터화 · 자카드 / 유클리드 / 코사인 유사도 계산기 (Ⅱ-1~2)</strong>
          <span class="pill">빈도수 벡터 · 3대 유사도 실시간 비교</span>
        </div>
        <div class="lab-grid-2">
          <div>
            <label style="font-size:12.5px;font-weight:700;">문서 A (띄어쓰기로 핵심 단어 구분)</label>
            <input type="text" class="lab-input" data-txt-a value="인공지능 수학 원리 데이터 분석 인공지능" />
          </div>
          <div>
            <label style="font-size:12.5px;font-weight:700;">문서 B</label>
            <input type="text" class="lab-input" data-txt-b value="인공지능 수학 벡터 행렬 데이터" />
          </div>
        </div>
        <div class="lab-result" data-txt-out style="margin-top:12px;"></div>
      </div>
    `;
  }

  function bindAmText(box) {
    const aEl = box.querySelector('[data-txt-a]');
    const bEl = box.querySelector('[data-txt-b]');
    const out = box.querySelector('[data-txt-out]');

    function calc() {
      const tokA = aEl.value.trim().split(/\s+/).filter(Boolean);
      const tokB = bEl.value.trim().split(/\s+/).filter(Boolean);
      const vocab = Array.from(new Set([...tokA, ...tokB]));
      if (!vocab.length) { out.innerHTML = '단어를 입력해 주세요.'; return; }

      const vecA = vocab.map((w) => tokA.filter((x) => x === w).length);
      const vecB = vocab.map((w) => tokB.filter((x) => x === w).length);

      const setA = new Set(tokA), setB = new Set(tokB);
      const inter = vocab.filter((w) => setA.has(w) && setB.has(w)).length;
      const jaccard = inter / vocab.length;

      let sq = 0, dot = 0, magA = 0, magB = 0;
      for (let i = 0; i < vocab.length; i++) {
        sq += (vecA[i] - vecB[i]) ** 2;
        dot += vecA[i] * vecB[i];
        magA += vecA[i] ** 2;
        magB += vecB[i] ** 2;
      }
      const euclid = Math.sqrt(sq);
      const cosine = (magA && magB) ? dot / (Math.sqrt(magA) * Math.sqrt(magB)) : 0;

      out.innerHTML = `
        <div style="font-size:13px;margin-bottom:8px;">
          <strong>전체 단어집합 U:</strong> { ${vocab.map(esc).join(', ')} }<br/>
          <strong>벡터 a:</strong> <code class="mono-hl">(${vecA.join(', ')})</code> &nbsp; | &nbsp;
          <strong>벡터 b:</strong> <code class="mono-hl">(${vecB.join(', ')})</code>
        </div>
        <div class="sim-metric-row">
          <div class="sim-card"><span>자카드 유사도 J(A,B)</span><strong>${jaccard.toFixed(3)}</strong><small>1에 가까울수록 유사</small></div>
          <div class="sim-card"><span>유클리드 거리 d(a,b)</span><strong>${euclid.toFixed(3)}</strong><small>0에 가까울수록 유사</small></div>
          <div class="sim-card"><span>코사인 유사도 C(a,b)</span><strong>${cosine.toFixed(3)}</strong><small>1에 가까울수록 유사</small></div>
        </div>
      `;
    }

    aEl.addEventListener('input', calc);
    bEl.addEventListener('input', calc);
    calc();
  }

  // ==================== 6. AI MATH: Image Matrix & Convolution Lab ====================
  function htmlAmMatrix() {
    return `
      <div class="lab-box" data-lab-mount="am-matrix">
        <div class="lab-head">
          <strong>🖼️ 이미지 픽셀 행렬 연산 & 3×3 합성곱(Convolution) 실험실 (Ⅲ-1~2)</strong>
          <div class="pill-row">
            <button class="btn sm" data-m-op="bright">밝기 변환 (X + tJ)</button>
            <button class="btn sm" data-m-op="transpose">전치행렬 대칭 (Xᵀ)</button>
            <button class="btn sm" data-m-op="conv">합성곱 필터 (X ⊛ K)</button>
          </div>
        </div>
        <div class="lab-grid-2">
          <div class="lab-panel">
            <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;">원본 5×5 흑백 이미지 행렬 X (칸 클릭 시 밝기 토글)</div>
            <div class="px-grid" data-m-src></div>
            <label class="lab-ctrl" style="margin-top:10px;">
              <span>☀️ 밝기 변화량 t: <strong data-m-t-v>+40</strong></span>
              <input type="range" min="-100" max="100" step="10" value="40" data-m-t />
            </label>
          </div>
          <div class="lab-panel">
            <div style="font-size:12.5px;font-weight:700;margin-bottom:6px;" data-m-out-title>변환 결과 행렬</div>
            <div class="px-grid" data-m-dst></div>
            <div style="font-size:12px;color:var(--muted);margin-top:8px;" data-m-desc></div>
          </div>
        </div>
      </div>
    `;
  }

  function bindAmMatrix(box) {
    let mat = [
      [30, 30, 200, 30, 30],
      [30, 200, 200, 30, 30],
      [30, 30, 200, 30, 30],
      [30, 30, 200, 30, 30],
      [30, 200, 200, 200, 30]
    ]; // 숫자 '1' 형태
    const KERNEL = [
      [-1, 0, 1],
      [-1, 0, 1],
      [-1, 0, 1]
    ]; // 세로 윤곽선(엣지) 검출 필터
    let op = 'bright';
    const tEl = box.querySelector('[data-m-t]');
    const srcEl = box.querySelector('[data-m-src]');
    const dstEl = box.querySelector('[data-m-dst]');

    function clamp(v) { return Math.max(0, Math.min(255, Math.round(v))); }

    function renderGrid(el, arr, clickable) {
      const cols = arr[0].length;
      el.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
      el.innerHTML = '';
      arr.forEach((row, r) => row.forEach((val, c) => {
        const bg = clamp(val);
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'px-cell';
        cell.style.background = `rgb(${bg},${bg},${bg})`;
        cell.style.color = bg > 125 ? '#0F172A' : '#FFFFFF';
        cell.textContent = val;
        if (clickable) {
          cell.addEventListener('click', () => {
            mat[r][c] = mat[r][c] > 120 ? 30 : 200;
            update();
          });
        }
        el.appendChild(cell);
      }));
    }

    function update() {
      const t = Number(tEl.value);
      box.querySelector('[data-m-t-v]').textContent = (t >= 0 ? '+' : '') + t;
      renderGrid(srcEl, mat, true);

      let outArr, title, desc;
      if (op === 'bright') {
        outArr = mat.map((row) => row.map((v) => clamp(v + t)));
        title = `밝기 변환 결과: Y = X + (${t})J`;
        desc = '모든 픽셀 성분에 실수 t를 더해 전체 밝기를 조절합니다 (0~255 범위 유지).';
      } else if (op === 'transpose') {
        outArr = mat[0].map((_, c) => mat.map((row) => row[c]));
        title = '전치행렬 결과: Y = Xᵀ (주대각선 대칭)';
        desc = '(i, j) 성분과 (j, i) 성분을 서로 맞바꾸어 이미지를 대각선 방향으로 대칭 변환합니다.';
      } else {
        outArr = [];
        for (let r = 0; r <= 2; r++) {
          const row = [];
          for (let c = 0; c <= 2; c++) {
            let s = 0;
            for (let kr = 0; kr < 3; kr++)
              for (let kc = 0; kc < 3; kc++)
                s += mat[r + kr][c + kc] * KERNEL[kr][kc];
            row.push(s);
          }
          outArr.push(row);
        }
        title = '합성곱(X ⊛ K) 3×3 특징 맵 (세로 윤곽선 필터)';
        desc = '3×3 필터 [[-1,0,1],[-1,0,1],[-1,0,1]]을 이동하며 곱의 합을 계산하면 밝기가 급변하는 세로 경계(엣지)가 큰 절댓값으로 드러납니다.';
      }
      box.querySelector('[data-m-out-title]').textContent = title;
      box.querySelector('[data-m-desc]').textContent = desc;
      renderGrid(dstEl, outArr, false);
    }

    tEl.addEventListener('input', update);
    box.querySelectorAll('[data-m-op]').forEach((btn) => {
      btn.addEventListener('click', () => { op = btn.getAttribute('data-m-op'); update(); });
    });
    update();
  }

  // ==================== 7. AI MATH: Loss Function & Gradient Descent ====================
  function htmlAmGd() {
    return `
      <div class="lab-box" data-lab-mount="am-gd">
        <div class="lab-head">
          <strong>📉 손실함수 L(a) & 경사하강법 학습률(k) 시뮬레이터 (Ⅳ-2)</strong>
          <div class="pill-row">
            <button class="btn sm primary" data-gd-step>▶ 1회 학습 갱신</button>
            <button class="btn sm" data-gd-preset="slow">느린 학습 (k=0.02)</button>
            <button class="btn sm" data-gd-preset="good">적절한 학습 (k=0.12)</button>
            <button class="btn sm danger" data-gd-preset="diverge">발산 체험 (k=0.45)</button>
          </div>
        </div>
        <div class="lab-grid-2">
          <div class="lab-panel">
            <canvas width="320" height="230" data-gd-canvas style="max-width:100%;border:1px solid var(--border);border-radius:8px;background:#fff;"></canvas>
            <div style="font-size:12px;color:var(--muted);margin-top:6px;">포물선 L(a) = (1/3)·Σ(yᵢ - axᵢ)² 위에서 접선의 기울기 방향으로 a 갱신</div>
          </div>
          <div class="lab-panel">
            <div style="font-size:12.5px;color:var(--muted);margin-bottom:8px;">예제 데이터: (1, 2), (2, 4.2), (3, 5.8) → 최적 기울기 a* ≈ 1.986</div>
            <label class="lab-ctrl"><span>초깃값 a₀: <strong data-gd-a0-v>0.2</strong></span><input type="range" min="-0.5" max="4.2" step="0.1" value="0.2" data-gd-a0 /></label>
            <label class="lab-ctrl"><span>학습률 k: <strong data-gd-k-v>0.12</strong></span><input type="range" min="0.01" max="0.50" step="0.01" value="0.12" data-gd-k /></label>
            <div class="lab-result" data-gd-log style="margin-top:10px;"></div>
          </div>
        </div>
      </div>
    `;
  }

  function bindAmGd(box) {
    const DATA = [[1, 2], [2, 4.2], [3, 5.8]];
    // L(a) = mean((y - ax)^2) = (14/3)a^2 - (55.6/3)a + (55.28/3)
    const L = (a) => DATA.reduce((s, [x, y]) => s + (y - a * x) ** 2, 0) / DATA.length;
    const dL = (a) => DATA.reduce((s, [x, y]) => s + (-2 * x * (y - a * x)), 0) / DATA.length;

    const a0El = box.querySelector('[data-gd-a0]');
    const kEl = box.querySelector('[data-gd-k]');
    const canvas = box.querySelector('[data-gd-canvas]');
    const ctx = canvas.getContext('2d');
    const logEl = box.querySelector('[data-gd-log]');

    let history = [Number(a0El.value)];

    function draw() {
      const k = Number(kEl.value);
      box.querySelector('[data-gd-a0-v]').textContent = Number(a0El.value).toFixed(1);
      box.querySelector('[data-gd-k-v]').textContent = k.toFixed(2);

      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      const minA = -1, maxA = 5;
      const maxL = 32;
      const toX = (a) => 34 + ((a - minA) / (maxA - minA)) * (W - 50);
      const toY = (lv) => H - 28 - (Math.min(lv, maxL) / maxL) * (H - 46);

      // Axes
      ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(30, H - 28); ctx.lineTo(W - 10, H - 28); ctx.moveTo(toX(0), 15); ctx.lineTo(toX(0), H - 24); ctx.stroke();

      // Parabola L(a)
      ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let a = minA; a <= maxA; a += 0.05) {
        const px = toX(a), py = toY(L(a));
        if (a === minA) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // History path
      ctx.strokeStyle = '#D97706'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      history.forEach((a, idx) => {
        const px = toX(Math.max(minA, Math.min(maxA, a)));
        const py = toY(L(a));
        if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Current point
      const curA = history[history.length - 1];
      const curL = L(curA);
      const grad = dL(curA);
      const cx = toX(Math.max(minA, Math.min(maxA, curA)));
      const cy = toY(curL);
      ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#DC2626'; ctx.fill();

      const diverging = history.length > 1 && curL > L(history[history.length - 2]) + 0.01;
      logEl.innerHTML =
        `<div><strong>${history.length - 1}회 갱신 후:</strong> a = <code class="mono-hl">${curA.toFixed(4)}</code></div>` +
        `<div>손실함수 L(a) = <strong>${curL.toFixed(4)}</strong> · 미분계수 L'(a) = <strong>${grad.toFixed(3)}</strong></div>` +
        `<div style="margin-top:4px;font-size:12.5px;color:${diverging ? 'var(--danger)' : Math.abs(grad) < 0.15 ? 'var(--success)' : 'var(--ink-2)'};font-weight:700;">` +
        (diverging ? '⚠️ 학습률 k가 너무 커서 손실함수가 오히려 커지고(발산) 있습니다!' : Math.abs(grad) < 0.15 ? '✅ 최적 추세선 기울기(a* ≈ 1.986)에 근접했습니다!' : '식: aₙ₊₁ = aₙ - k · L\'(aₙ) — [1회 학습 갱신]을 눌러 이동을 관찰하세요.') + `</div>`;
    }

    function reset() {
      history = [Number(a0El.value)];
      draw();
    }

    box.querySelector('[data-gd-step]').addEventListener('click', () => {
      const cur = history[history.length - 1];
      const next = cur - Number(kEl.value) * dL(cur);
      history.push(Math.max(-50, Math.min(50, next)));
      draw();
    });
    a0El.addEventListener('input', reset);
    kEl.addEventListener('input', draw);
    box.querySelectorAll('[data-gd-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-gd-preset');
        a0El.value = 0.2;
        kEl.value = p === 'slow' ? 0.02 : p === 'good' ? 0.12 : 0.45;
        reset();
      });
    });
    draw();
  }

  window.PORTAL_LABS = { getLabsForSubject, renderLabShell, mountLabs };
})();
