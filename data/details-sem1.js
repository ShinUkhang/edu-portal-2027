// 2학년 1학기 상세 수업 자료 (정보 · 인공지능 수학)
// 2022 개정 교육과정 · 씨마스 교과서 구성 기반 재구성 (저작권 원본 미포함)
window.LESSON_DETAILS = {
  // ==================== 2학년 1학기: 정보 ====================
  'info-1-1': {
    labId: 'info-network',
    inlineLabs: ['info-google-flow', 'info-network'],
    flow: [
      { phase: '도입 (5분)', text: '교실 PC·스마트폰이 멀리 있는 친구와 사진을 주고받는 경로를 생각 열기 질문으로 탐색' },
      { phase: '전개 (35분)', text: '스위치·라우터 역할 비교 및 서브넷 구성도(pp.14~15) → IPv4(32비트)/IPv6(128비트) 비트 계산 실습 → DNS·DHCP·ping/ipconfig 환경 확인(pp.16~17)' },
      { phase: '정리 (10분)', text: '네트워크 구성 요소·IP 비트 계산 퀴즈 및 맞춤 활동(p.22)으로 핵심 정리' }
    ],
    visualHtml: `
      <div class="visual-card">
        <div class="visual-card-head">
          <strong>🖼️ 그림으로 이해하는 스위치(Switch) vs 라우터(Router) & 교실 네트워크 구성도 (교과서 pp. 13~15)</strong>
          <span class="pill">내부 연결(LAN) vs 외부 길 안내(WAN)</span>
        </div>
        <div class="svg-wrap">
          <svg viewBox="0 0 920 350" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="스위치와 라우터 비교 및 학교 간 네트워크 패킷 전송 구성도">
            <defs>
              <marker id="arrBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563EB"/>
              </marker>
              <marker id="arrTeal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#059669"/>
              </marker>
            </defs>

            <!-- Top Row: Hardware visual comparison -->
            <!-- Switch Box -->
            <rect x="16" y="12" width="430" height="132" rx="12" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1.5"/>
            <text x="32" y="36" font-size="14" font-weight="800" fill="#1D4ED8">① 스위치 (Switch) — 같은 네트워크(교실·서브넷) 내부 연결</text>
            <!-- Switch Illustration -->
            <rect x="34" y="50" width="158" height="44" rx="6" fill="#1E293B" stroke="#334155" stroke-width="1.5"/>
            <circle cx="48" cy="64" r="3" fill="#22C55E"/><circle cx="58" cy="64" r="3" fill="#22C55E"/><circle cx="68" cy="64" r="3" fill="#FACC15"/>
            <rect x="44" y="74" width="14" height="12" rx="2" fill="#3B82F6"/>
            <rect x="64" y="74" width="14" height="12" rx="2" fill="#3B82F6"/>
            <rect x="84" y="74" width="14" height="12" rx="2" fill="#3B82F6"/>
            <rect x="104" y="74" width="14" height="12" rx="2" fill="#3B82F6"/>
            <rect x="124" y="74" width="14" height="12" rx="2" fill="#60A5FA"/>
            <rect x="144" y="74" width="14" height="12" rx="2" fill="#60A5FA"/>
            <rect x="164" y="74" width="14" height="12" rx="2" fill="#94A3B8"/>
            <text x="113" y="109" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">다수의 LAN 포트 (RJ-45)</text>
            <!-- Switch explanation -->
            <text x="206" y="64" font-size="12" font-weight="700" fill="#0F172A">• 역할: 같은 교실(LAN) PC·프린터 연결</text>
            <text x="206" y="83" font-size="12" fill="#334155">• 기준: 기기 고유 주소(MAC)로 전달</text>
            <text x="206" y="102" font-size="12" fill="#334155">• 비유: 아파트 같은 동 안의 우편함 분배</text>
            <text x="206" y="121" font-size="11.5" font-weight="700" fill="#1D4ED8">→ 서로 다른 외부 네트워크로는 못 나감</text>

            <!-- Router Box -->
            <rect x="474" y="12" width="430" height="132" rx="12" fill="#ECFDF5" stroke="#A7F3D0" stroke-width="1.5"/>
            <text x="490" y="36" font-size="14" font-weight="800" fill="#047857">② 라우터 (Router · 게이트웨이) — 서로 다른 네트워크 연결 &amp; 길 안내</text>
            <!-- Router Illustration -->
            <line x1="514" y1="74" x2="506" y2="52" stroke="#0F172A" stroke-width="3.5" stroke-linecap="round"/>
            <line x1="604" y1="74" x2="612" y2="52" stroke="#0F172A" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M 500 56 Q 494 51 500 46" fill="none" stroke="#10B981" stroke-width="1.8"/>
            <path d="M 618 56 Q 624 51 618 46" fill="none" stroke="#10B981" stroke-width="1.8"/>
            <rect x="496" y="70" width="126" height="30" rx="7" fill="#0F172A" stroke="#334155" stroke-width="1.5"/>
            <circle cx="512" cy="85" r="3.5" fill="#10B981"/><circle cx="524" cy="85" r="3.5" fill="#38BDF8"/>
            <rect x="544" y="78" width="18" height="13" rx="2" fill="#F59E0B"/>
            <rect x="568" y="78" width="14" height="13" rx="2" fill="#3B82F6"/>
            <rect x="588" y="78" width="14" height="13" rx="2" fill="#3B82F6"/>
            <text x="559" y="116" text-anchor="middle" font-size="11" font-weight="700" fill="#334155">WAN(외부) + LAN(내부) + 무선</text>
            <!-- Router explanation -->
            <text x="636" y="64" font-size="12" font-weight="700" fill="#0F172A">• 역할: 서로 다른 서브넷·인터넷(WAN) 연결</text>
            <text x="636" y="83" font-size="12" fill="#334155">• 기준: IP 주소 보고 최적 경로(라우팅) 선택</text>
            <text x="636" y="102" font-size="12" fill="#334155">• 비유: 고속도로 분기점 · 내비게이션</text>
            <text x="636" y="121" font-size="11.5" font-weight="700" fill="#047857">→ 가정용 Wi-Fi 공유기 = 라우터+스위치+AP</text>

            <!-- Bottom Row: Classroom Subnet -> Router -> WAN -> Other School Subnet -->
            <rect x="16" y="160" width="888" height="178" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>
            <text x="32" y="184" font-size="13.5" font-weight="800" fill="#0F172A">③ A학교 1반(서브넷)에서 B학교 1반(서브넷)으로 데이터가 이동하는 전체 흐름</text>

            <!-- School A LAN -->
            <rect x="30" y="198" width="235" height="124" rx="10" fill="#FFFFFF" stroke="#93C5FD" stroke-width="1.5" stroke-dasharray="5,3"/>
            <text x="42" y="216" font-size="11.5" font-weight="700" fill="#1D4ED8">A학교 1반 서브넷 (LAN · 192.168.1.x)</text>
            <rect x="42" y="228" width="76" height="44" rx="6" fill="#EFF6FF" stroke="#3B82F6"/>
            <text x="80" y="248" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F172A">💻 학생 PC</text>
            <text x="80" y="264" text-anchor="middle" font-size="10" fill="#475569">192.168.1.130</text>
            <rect x="42" y="280" width="76" height="30" rx="6" fill="#F1F5F9" stroke="#94A3B8"/>
            <text x="80" y="299" text-anchor="middle" font-size="10.5" fill="#334155">💻 친구 PC</text>
            <rect x="158" y="244" width="94" height="44" rx="7" fill="#1D4ED8"/>
            <text x="205" y="264" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFFFF">스위치</text>
            <text x="205" y="280" text-anchor="middle" font-size="10" fill="#DBEAFE">교실 내부 분배</text>
            <line x1="118" y1="250" x2="156" y2="262" stroke="#2563EB" stroke-width="2" marker-end="url(#arrBlue)"/>
            <line x1="118" y1="295" x2="156" y2="274" stroke="#94A3B8" stroke-width="1.5"/>

            <!-- Router A -->
            <rect x="292" y="240" width="96" height="52" rx="8" fill="#059669"/>
            <text x="340" y="262" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFFFF">라우터 A</text>
            <text x="340" y="279" text-anchor="middle" font-size="10" fill="#D1FAE5">게이트웨이 .1.1</text>
            <line x1="252" y1="266" x2="288" y2="266" stroke="#2563EB" stroke-width="2.2" marker-end="url(#arrBlue)"/>

            <!-- WAN Cloud -->
            <ellipse cx="460" cy="266" rx="52" ry="34" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2"/>
            <text x="460" y="262" text-anchor="middle" font-size="12.5" font-weight="800" fill="#92400E">인터넷</text>
            <text x="460" y="278" text-anchor="middle" font-size="10.5" font-weight="700" fill="#B45309">(WAN · 패킷)</text>
            <line x1="388" y1="266" x2="405" y2="266" stroke="#059669" stroke-width="2.2" marker-end="url(#arrTeal)"/>

            <!-- Router B -->
            <rect x="532" y="240" width="96" height="52" rx="8" fill="#059669"/>
            <text x="580" y="262" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFFFF">라우터 B</text>
            <text x="580" y="279" text-anchor="middle" font-size="10" fill="#D1FAE5">경로 수신</text>
            <line x1="512" y1="266" x2="528" y2="266" stroke="#059669" stroke-width="2.2" marker-end="url(#arrTeal)"/>

            <!-- School B LAN -->
            <rect x="655" y="198" width="235" height="124" rx="10" fill="#FFFFFF" stroke="#93C5FD" stroke-width="1.5" stroke-dasharray="5,3"/>
            <text x="667" y="216" font-size="11.5" font-weight="700" fill="#1D4ED8">B학교 1반 서브넷 (LAN · 172.16.2.x)</text>
            <rect x="668" y="244" width="94" height="44" rx="7" fill="#1D4ED8"/>
            <text x="715" y="264" text-anchor="middle" font-size="12" font-weight="800" fill="#FFFFFF">스위치</text>
            <text x="715" y="280" text-anchor="middle" font-size="10" fill="#DBEAFE">교실 내부 전달</text>
            <rect x="794" y="242" width="84" height="48" rx="6" fill="#EFF6FF" stroke="#3B82F6"/>
            <text x="836" y="263" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0F172A">💻 수신 PC</text>
            <text x="836" y="279" text-anchor="middle" font-size="10" fill="#475569">172.16.2.45</text>
            <line x1="628" y1="266" x2="664" y2="266" stroke="#2563EB" stroke-width="2.2" marker-end="url(#arrBlue)"/>
            <line x1="762" y1="266" x2="790" y2="266" stroke="#2563EB" stroke-width="2.2" marker-end="url(#arrBlue)"/>
          </svg>
        </div>
      </div>

      <div class="visual-card">
        <div class="visual-card-head">
          <strong>🔢 IPv4 (32비트) vs IPv6 (128비트) 주소 예시 및 비트(Bit) 계산 완벽 정리</strong>
          <span class="pill mono">2³² ≈ 43억 개 vs 2¹²⁸ ≈ 3.4×10³⁸ 개</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width:95px;">구분</th>
                <th style="width:120px;">전체 비트 수</th>
                <th>표기 구조 &amp; 실제 예시</th>
                <th>비트(Bit) 계산 풀이</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong style="color:#2563EB;">IPv4</strong></td>
                <td><span class="pill mono">32비트</span><br/><small>(8비트 × 4칸)</small></td>
                <td>
                  10진수 <code>0~255</code> 4개 영역을 마침표(<code>.</code>)로 구분<br/>
                  • 예시 1 (교과서 p.16): <code class="mono-hl">192.168.1.130</code><br/>
                  • 예시 2 (DNS 변환): <code class="mono-hl">110.165.22.169</code>
                </td>
                <td>
                  • 1칸(옥텟) = 8비트 → 2⁸ = <strong>256가지</strong> (0 ~ 255)<br/>
                  • <code>192</code> = 128+64 = <code>11000000</code>₂<br/>
                  • <code>168</code> = 128+32+8 = <code>10101000</code>₂<br/>
                  • <code>1</code> = 1 = <code>00000001</code>₂, <code>130</code> = 128+2 = <code>10000010</code>₂<br/>
                  • 전체 주소 수: <strong>2³² = 4,294,967,296개</strong> (약 43억 개 → 고갈!)
                </td>
              </tr>
              <tr>
                <td><strong style="color:#059669;">IPv6</strong></td>
                <td><span class="pill mono">128비트</span><br/><small>(16비트 × 8블록)</small></td>
                <td>
                  16진수(<code>0~9, a~f</code>) 4자리씩 8블록을 콜론(<code>:</code>)으로 구분<br/>
                  • 전체 표기: <code class="mono-hl">2001:0db8:85a3:0000:0000:8a2e:0370:7334</code><br/>
                  • 축약 표기: <code>2001:db8:85a3::8a2e:370:7334</code> (연속 0 생략)
                </td>
                <td>
                  • 16진수 1자리 = 2⁴(16가지) = <strong>4비트</strong> (예: <code>d</code>=13=<code>1101</code>₂)<br/>
                  • 1블록(4자리) = 4비트 × 4 = <strong>16비트</strong><br/>
                  &nbsp;&nbsp;예) <code>2001</code>₁₆ = <code>0010 0000 0000 0001</code>₂<br/>
                  • 8블록 전체 = 16비트 × 8 = <strong>128비트</strong><br/>
                  • 전체 주소 수: <strong>2¹²⁸ ≈ 3.4 × 10³⁸개</strong> (거의 무한대!)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="visual-card">
        <div class="visual-card-head">
          <strong>📤 파일과 사진 공유하기 — 블루투스 · 카카오톡 · 클라우드 (교과서 18~21쪽)</strong>
          <a class="btn sm primary" href="info/index.html#b1s">2시간 수업 열기</a>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>방법</th><th>전송 가능 거리</th><th>학교 와이파이에서</th><th>이럴 때 알맞다</th><th>주의할 점</th></tr></thead>
            <tbody>
              <tr><td><strong>블루투스</strong></td><td>약 10m 안</td><td>와이파이와 상관없이 됨</td><td>옆자리 친구에게 사진 몇 장</td><td>느린 편. 아이폰은 에어드롭 사용</td></tr>
              <tr><td><strong>퀵쉐어·에어드롭</strong></td><td>약 10m 안</td><td>인터넷 없이도 됨. 와이파이와 블루투스는 켜기</td><td>가까운 친구에게 큰 사진과 영상</td><td>공개 대상을 쓰고 나서 되돌리기</td></tr>
              <tr><td><strong>카카오톡</strong></td><td>거리 제한 없음</td><td>인터넷이 되고 학교에서 막지 않으면 됨</td><td>멀리 있는 친구에게 빠르게</td><td>일반 화질은 용량과 화질이 줄어듦</td></tr>
              <tr><td><strong>클라우드</strong></td><td>거리 제한 없음</td><td>인터넷이 되고 학교에서 막지 않으면 됨</td><td>여러 명이 많은 파일을 함께 쓸 때</td><td>대상과 역할(뷰어·댓글·편집자)을 확인하기</td></tr>
              <tr><td><strong>공유 폴더(PC)</strong></td><td>같은 공유기 안</td><td>같은 네트워크이고 기기끼리 통신이 될 때만</td><td>컴퓨터실에서 수업 파일 나누기</td><td>학교에서 기기끼리 통신을 막아 두면 안 됨</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `,
    deepNotes: [
      { title: '유선 vs 무선 네트워크 비교', items: ['유선(LAN·광케이블): 전기·빛 신호 전송, 속도와 보안·안정성이 높으나 이동성 제한', '무선(Wi-Fi·5G·블루투스): 전파 신호 전송, 이동성과 확장성이 뛰어나나 간섭·보안 관리 필수'] },
      { title: '네트워크 환경 설정 핵심 5용어 (교과서 p.16 표 Ⅰ-1)', items: ['IP 주소 (예: 192.168.1.130): 네트워크에서 기기를 구분하는 고유 주소', '서브넷 마스크 (예: 255.255.255.0): IP 주소 중 네트워크 영역과 호스트 영역을 구분하는 기준', '게이트웨이 (예: 192.168.1.1): 외부 네트워크로 나가는 출입구 주소(보통 라우터 주소)', 'DNS 서버: 도메인 이름(ebs.co.kr)을 IP 주소(110.165.22.169)로 자동 변환', 'DHCP: 네트워크 접속 시 IP 주소와 DNS 서버 주소를 자동으로 할당해 주는 프로토콜'] }
    ],
    codeExample: {
      title: '명령 프롬프트(cmd) & 파이썬 — 내 PC IP·게이트웨이·연결 상태 확인 (교과서 p.17)',
      lang: 'python',
      code: `# [윈도 명령 프롬프트(cmd) 실습]\n# 1) 내 PC의 IPv4 주소·서브넷 마스크·기본 게이트웨이 확인:\n#    ipconfig\n# 2) 외부 서버(DNS/통신) 연결 테스트:\n#    ping ebs.co.kr\n# ※ IP 주소는 접속한 때와 네트워크에 따라 교과서와 다르게 나올 수 있습니다.\n#    학교에서 ping을 막아 두면 응답이 없을 수도 있습니다.\n\n# [파이썬으로 도메인 → IPv4 주소 변환(DNS 조회) 확인]\nimport socket\n\ndomain = "www.ebs.co.kr"\nprint(domain, "→ IP 주소:", socket.gethostbyname(domain))`
    },
    quiz: [
      { q: '같은 교실(LAN) 내부의 여러 컴퓨터를 연결해 데이터를 분배하는 장치와, 서로 다른 네트워크를 연결해 최적 경로를 안내하는 장치를 순서대로 짝지은 것은?', options: ['라우터 - 스위치', '스위치 - 라우터', 'DNS - DHCP', '허브 - 프로토콜'], ans: 1, exp: '스위치는 같은 네트워크(교실·서브넷) 내부 기기들을 연결하고, 라우터(게이트웨이)는 서로 다른 네트워크를 연결하며 패킷의 최적 경로를 안내합니다.' },
      { q: 'IPv4 주소의 각 영역(1옥텟)은 8비트로 구성된다. 10진수 192를 8비트 2진수로 바르게 표현한 것은?', options: ['10101000', '11000000', '11100000', '10000010'], ans: 1, exp: '8비트 자릿값(128, 64, 32, 16, 8, 4, 2, 1)에서 192 = 128 + 64이므로 상위 2비트만 1인 11000000₂가 됩니다.' },
      { q: 'IPv6 주소는 16진수 4자리로 이루어진 8개 블록으로 구성된다. IPv6의 전체 주소 길이(비트)는?', options: ['32비트', '64비트', '128비트', '256비트'], ans: 2, exp: '16진수 1자리는 4비트이므로 1블록은 4×4 = 16비트이며, 8블록 전체는 16×8 = 128비트(2¹²⁸개 주소)입니다.' },
      { q: '모둠 발표 자료를 클라우드에 올려 함께 고치려고 한다. 가장 알맞은 공유 설정은?', options: ['링크가 있는 모든 사람에게 편집 권한을 준다', '반 전체에게 편집 권한을 주고 링크를 누리소통망에 올린다', '모둠원만 지정해 편집 권한을 주고, 선생님께는 댓글 권한을 준다', '내 계정의 비밀번호를 모둠원에게 알려 준다'], ans: 2, exp: '필요한 사람에게 필요한 만큼만 권한을 주어야 원하지 않는 수정이나 개인 정보 유출을 줄일 수 있습니다. 비밀번호는 함께 쓰지 않습니다.' }
    ]
  },
  'info-1-2': {
    labId: 'info-iot',
    flow: [
      { phase: '도입 (5분)', text: '빈 교실의 켜진 전등·냉난방기 낭비 사례를 제시하며 사물 인터넷(IoT) 필요성 동기 유발' },
      { phase: '전개 (35분)', text: 'IoT 4요소(센서·제어·출력·통신) 분석 → 인터랙티브 IoT 시뮬레이터 & 라즈베리 파이 파이썬(LED/PIR) 실습 → 스마트 교실 설계' },
      { phase: '정리 (10분)', text: 'IoT 도입의 편의성과 프라이버시·보안 이슈 토의 및 수행계획서(pp.42~43) 안내' }
    ],
    deepNotes: [
      { title: '사물 인터넷(IoT) 4단계 동작 구조', items: ['입력(센서): 온도·조도·인체감지(PIR)·초음파 등 물리적 환경 신호 감지', '처리(제어 보드): 라즈베리 파이가 조건 로직 판단', '출력(액추에이터): LED·모터·부저·릴레이 등으로 물리적 동작 수행', '통신(네트워크): Wi-Fi/블루투스로 스마트폰·클라우드와 실시간 데이터 연동'] }
    ],
    piMode: {
      title: '라즈베리 파이 전용 모드',
      intro: '교과서 36~38쪽의 코드는 ESP32용이라 라즈베리 파이에서 실행되지 않습니다. 아래 코드를 번호 순서대로 쓰세요.',
      ready: ['전원을 끄고 전선을 꽂은 뒤 다시 켭니다.', '라즈베리 파이에서 Thonny를 열고 코드를 붙여 넣어 저장합니다.', '초록색 실행 단추를 누릅니다. 끝낼 때는 정지 단추를 누릅니다.', 'gpiozero가 없다는 오류가 나오면 터미널에서 sudo apt install python3-gpiozero 를 실행합니다.'],
      steps: [
        {
          tab: `1. LED 켜고 끄기`,
          title: `LED 켜고 끄기 (교과서 p.36을 라즈베리 파이용으로)`,
          about: `출력 장치 하나만 연결해 배선이 맞는지 먼저 확인합니다. LED의 긴 다리는 저항 220Ω을 거쳐 GPIO 18에, 짧은 다리는 GND에 연결합니다.`,
          code: `# LED를 1초마다 켜고 끄기\nfrom gpiozero import LED\nfrom time import sleep\n\nled = LED(18)          # LED는 GPIO 18에 연결\n\nwhile True:\n    led.on()           # 켜기\n    print("LED 켜짐")\n    sleep(1)\n    led.off()          # 끄기\n    print("LED 꺼짐")\n    sleep(1)`,
          explain: [
            [`from gpiozero import LED`, `라즈베리 파이의 핀을 다루는 gpiozero에서 LED 기능을 가져옵니다. 교과서의 machine은 ESP32용이라 쓰지 않습니다.`],
            [`led = LED(18)`, `GPIO 18에 연결한 LED를 led라고 부르기로 합니다. 18은 GPIO 번호이고, 보드에서 세는 자리는 12번입니다.`],
            [`while True:`, `아래에 들여 쓴 줄을 멈출 때까지 되풀이합니다.`],
            [`led.on(), led.off()`, `신호를 내보내 LED를 켜고, 신호를 멈춰 LED를 끕니다.`],
            [`sleep(1)`, `1초 동안 기다립니다. 이 줄이 없으면 너무 빨리 깜빡여 계속 켜진 것처럼 보입니다.`]
          ],
          fix: `불이 켜지지 않으면 LED의 다리 방향, 저항, GND, GPIO 번호 순서로 확인하세요.`
        },
        {
          tab: `2. 자동 전등`,
          title: `인체 감지 센서로 자동 전등 만들기 (교과서 p.37을 라즈베리 파이용으로)`,
          about: `1번 회로에 센서를 더합니다. 센서의 VCC는 5V, GND는 GND, OUT은 GPIO 17에 연결합니다. 센서는 전원을 켠 뒤 1분쯤 지나야 값이 안정됩니다.`,
          code: `# 사람이 움직이면 전등 켜기\nfrom gpiozero import LED, MotionSensor\nfrom time import sleep\n\npir = MotionSensor(17)     # 인체 감지 센서 입력\nled = LED(18)              # LED(전등) 출력\n\nwhile True:\n    if pir.value == 1:     # 움직임을 감지하면\n        led.on()\n        print("움직임 감지: 전등 켜짐")\n    else:\n        led.off()\n        print("움직임 없음: 전등 꺼짐")\n    sleep(0.5)`,
          explain: [
            [`from gpiozero import LED, MotionSensor`, `출력에 쓸 LED와 입력에 쓸 인체 감지 센서 기능을 함께 가져옵니다.`],
            [`pir = MotionSensor(17)`, `GPIO 17로 들어오는 센서의 신호를 읽습니다. 센서는 입력 장치이므로 LED(17)이라고 쓰면 안 됩니다.`],
            [`if pir.value == 1:`, `센서값이 1이면 움직임을 감지한 것이고, 0이면 감지하지 못한 것입니다.`],
            [`else:`, `움직임이 없을 때 할 일을 정합니다. 여기에서는 전등을 끕니다.`],
            [`sleep(0.5)`, `0.5초마다 센서를 다시 확인합니다.`]
          ],
          fix: `움직임이 없는데도 계속 켜져 있으면 1분쯤 기다려 보고, 센서의 가변저항을 돌려 감지 유지 시간을 줄여 보세요.`
        },
        {
          tab: `3. 앱으로 원격 제어`,
          title: `스마트폰 앱으로 전등 제어하기 (교과서 p.38을 라즈베리 파이용으로)`,
          about: `회로는 1번과 같습니다. 와이파이는 라즈베리 파이의 화면에서 미리 연결합니다. Blynk에서 0과 1을 보내는 가상 핀 V2를 만들고 앱의 버튼과 이어 두세요.`,
          code: `# 스마트폰 앱(Blynk)의 버튼으로 전등 켜고 끄기\nfrom urllib.request import urlopen\nfrom time import sleep\nfrom gpiozero import LED\n\nled = LED(18)\ntoken = input("Blynk 인증키를 붙여 넣으세요: ").strip()\nurl = "https://blynk.cloud/external/api/get?token=" + token + "&v2"\n\nwhile True:\n    try:\n        value = urlopen(url, timeout=5).read().decode()\n        if float(value) == 1:      # 앱 버튼이 켜짐이면\n            led.on()\n            print("앱 버튼 켜짐: 전등 켜짐")\n        else:\n            led.off()\n            print("앱 버튼 꺼짐: 전등 꺼짐")\n    except (OSError, ValueError):\n        print("값을 받지 못함: 와이파이, 인증키, V2 설정 확인")\n    sleep(2)`,
          explain: [
            [`from urllib.request import urlopen`, `인터넷 주소에 접속해 값을 받아 오는 기능입니다. 파이썬에 들어 있어 따로 설치하지 않습니다.`],
            [`token = input(...)`, `인증키를 실행할 때 입력합니다. 코드에 적어 두지 않으므로 파일을 나누어도 인증키가 새어 나가지 않습니다.`],
            [`url = "https://blynk.cloud/..."`, `Blynk에 저장된 V2의 값을 묻는 주소입니다. 주소 안에 인증키가 있으니 화면에 출력하거나 공유하지 않습니다.`],
            [`value = urlopen(url, timeout=5).read().decode()`, `V2의 값을 글자로 받아 옵니다. 5초 동안 답이 없으면 기다리지 않습니다.`],
            [`if float(value) == 1:`, `받은 글자를 수로 바꾸어 1인지 확인합니다.`],
            [`except (OSError, ValueError):`, `인터넷이 끊기거나 값이 이상해도 프로그램이 멈추지 않고 안내한 뒤 다시 시도합니다.`],
            [`sleep(2)`, `2초마다 값을 확인합니다. 그래서 앱을 누른 뒤 전등이 바뀌기까지 조금 걸립니다.`]
          ],
          fix: `앱의 버튼 → Blynk의 V2 값 → 와이파이 → 인증키 → LED 배선처럼 신호가 지나는 순서로 확인하세요. 학교망에서 막히면 시뮬레이터로 대신합니다.`
        }
      ]
    },
    quiz: [
      { q: '사물 인터넷 시스템에서 주변의 빛·온도·움직임을 감지해 전기 신호로 바꾸는 입력 장치는?', options: ['센서(Sensor)', '액추에이터(Actuator)', '라우터(Router)', '모니터(Monitor)'], ans: 0, exp: '센서는 외부 물리량을 감지하는 입력 장치이고, 액추에이터는 LED·모터처럼 결과를 물리적으로 실행하는 출력 장치입니다.' },
      { q: '스마트 화분이 흙이 마르면 물을 준다. 동작 순서를 바르게 나열한 것은?', options: ['펌프 작동 → 수분 측정 → 물이 필요한지 판단', '수분 측정 → 물이 필요한지 판단 → 펌프 작동', '물이 필요한지 판단 → 펌프 작동 → 수분 측정', '수분 측정 → 펌프 작동 → 물이 필요한지 판단'], ans: 1, exp: '센서로 입력을 받고(수분 측정), 제어 보드가 처리하고(판단), 액추에이터가 출력합니다(펌프 작동). 통신을 더하면 스마트폰으로 상태를 볼 수 있습니다.' },
      { q: '교실에 사람이 있는지 확인해 전등을 끄는 시스템을 만들려고 한다. 사생활 침해 걱정을 가장 줄이는 방법은?', options: ['카메라로 교실을 계속 녹화한다', '학생의 스마트폰 위치를 수집한다', '마이크로 대화를 녹음해 판단한다', '누구인지 알 수 없는 인체 감지 센서를 쓴다'], ans: 3, exp: '목적에 꼭 필요한 데이터만 모으는 것이 원칙입니다. 전등을 끄는 데는 사람이 있는지만 알면 되고, 누구인지는 필요하지 않습니다.' },
      { q: '어두운 복도에 사람이 지나갈 때만 불을 켜려고 한다. 가장 알맞은 장치의 조합은?', options: ['조도 센서 + 인체 감지 센서 + LED', '온도 센서 + 부저', '수분 센서 + 펌프', '초음파 센서 + 스피커'], ans: 0, exp: '어두운지는 조도 센서로, 사람이 있는지는 인체 감지 센서로 확인하고 LED로 불을 켭니다. 조건이 두 가지이므로 센서도 두 가지가 필요합니다.' }
    ]
  },
  'info-2-1': {
    labId: 'info-crypto',
    flow: [
      { phase: '도입 (5분)', text: '같은 사진의 BMP(1,800KB) vs JPG(192KB) 용량 차이를 보여주며 데이터 압축의 가치 도입' },
      { phase: '전개 (35분)', text: '무손실(RLE·허프만) vs 손실 압축 원리 → 치환형·대칭키·비대칭키·단방향 암호화 비교 → 브라우저 RLE/시저 암호 체험기 실습' },
      { phase: '정리 (10분)', text: '데이터 효율성(탄소 중립·전송 속도)과 보안성(암호화) 균형 정리' }
    ],
    deepNotes: [
      { title: '무손실 압축 vs 손실 압축', items: ['무손실(PNG, ZIP, RLE, 허프만): 원본을 100% 그대로 복원 가능 — 문서·실행파일·의료영상에 필수', '손실(JPG, MP3, MP4): 사람이 인지하기 어려운 정보를 제거해 높은 압축률 달성 — 멀티미디어 스트리밍에 활용'] },
      { title: '암호화 방식 핵심 비교', items: ['대칭키 암호화: 암호화와 복호화에 같은 키 사용 (속도 빠름, 키 전달 안전성 과제)', '비대칭키(공개키) 암호화: 공개키로 암호화하고 개인키로 복호화 (키 교환 안전, HTTPS·전자서명 활용)', '단방향(해시) 암호화: 복호화 불가능 — 비밀번호 저장·무결성 검증에 활용'] }
    ],
    codeExample: {
      title: '파이썬 — 런렝스(RLE) 문자열 압축 & 시저 암호 구현',
      lang: 'python',
      code: `def rle_encode(text):\n    if not text: return ""\n    res, cnt = [], 1\n    for i in range(1, len(text)):\n        if text[i] == text[i-1]:\n            cnt += 1\n        else:\n            res.append(f"{text[i-1]}{cnt}")\n            cnt = 1\n    res.append(f"{text[-1]}{cnt}")\n    return "".join(res)\n\nprint(rle_encode("AAAABBBCCDAA"))  # A4B3C2D1A2`
    },
    quiz: [
      { q: '원본 문자열 "AAADDBOOOO"를 런렝스(RLE) 기법으로 압축한 결과는?', options: ['A3D2B1O4', 'A2D3B1O4', '3A2D1B4O', 'ADBO10'], ans: 0, exp: '연속된 문자와 반복 횟수를 차례로 기록하면 A가 3번, D가 2번, B가 1번, O가 4번이므로 A3D2B1O4가 됩니다.' },
      { q: '암호화할 때 공개키를, 복호화할 때 개인키를 사용하는 암호화 방식은?', options: ['치환형 암호화', '대칭키 암호화', '비대칭키 암호화', '런렝스 압축'], ans: 2, exp: '비대칭키(공개키) 암호화는 서로 다른 한 쌍의 키(공개키·개인키)를 사용하여 안전한 통신을 보장합니다.' }
    ]
  },
  'info-2-2': {
    flow: [
      { phase: '도입 (5분)', text: '네이버 데이터랩 검색 트렌드(‘더위’ vs ‘전기세’) 그래프로 빅데이터 시각화의 직관적 힘 체험' },
      { phase: '전개 (35분)', text: '빅데이터 수집·전처리(결측치/이상치) 절차 → Orange3/공공데이터포털 실습 → 시각화 해석과 데이터 윤리 토의' },
      { phase: '정리 (10분)', text: '창의·융합 프로젝트 「안전 문제, 빅데이터로 해결해 볼까?」(pp.84~85) 계획 수립' }
    ],
    deepNotes: [
      { title: '빅데이터 분석 4단계 & 전처리 핵심', items: ['결측치(빈 값): 분석 왜곡을 막기 위해 삭제하거나 평균·중앙값·최빈값 등으로 대체', '이상치(극단값): 입력 오류인지 실제 특이 사건인지 판단 후 처리 결정', '시각화 선택: 시계열 추세(선 그래프), 범주 비교(막대), 관계 파악(산점도), 텍스트 빈도(워드클라우드)'] }
    ],
    codeExample: {
      title: '파이썬(pandas) — CSV 결측치 확인 및 기초 시각화 뼈대',
      lang: 'python',
      code: `import pandas as pd\n\n# 공공데이터포털에서 내려받은 실제 CSV 파일 경로 입력\ndf = pd.read_csv("data.csv", encoding="cp949")\nprint("결측치 개수:\\n", df.isnull().sum())\ndf_clean = df.dropna()   # 결측치 행 제거\nprint(df_clean.describe())`
    },
    quiz: [
      { q: '수집한 데이터에서 값이 비어 있어 분석 오류를 유발할 수 있는 항목을 무엇이라 하는가?', options: ['결측치', '상관계수', '정규화', '인스턴스'], ans: 0, exp: '결측치(Missing Value)는 누락된 데이터 값으로, 삭제·대체 등의 전처리가 필요합니다.' }
    ]
  },
  'info-3-1': {
    labId: 'info-sort',
    flow: [
      { phase: '도입 (5분)', text: '도서실 1,000권 중 원하는 책을 찾는 두 가지 방법(처음부터 찾기 vs 가나다순 정렬 후 절반씩 나누기) 비교' },
      { phase: '전개 (35분)', text: '문제 분해·모델링 → 정렬(버블·삽입·퀵) & 탐색(순차·이진) 알고리즘 시각화 시뮬레이터로 비교·교환 횟수 실험' },
      { phase: '정리 (10분)', text: '데이터 크기 증가에 따른 알고리즘 효율성(시간 복잡도 직관) 정리' }
    ],
    deepNotes: [
      { title: '정렬 알고리즘 핵심 비교', items: ['버블 정렬: 인접한 두 원소를 비교·교환하며 큰 값을 뒤로 보냄 (구현 단순, 비교 횟수 많음)', '삽입 정렬: 정렬된 앞부분의 알맞은 위치에 새 원소를 삽입 (거의 정렬된 데이터에 매우 빠름)', '퀵 정렬: 기준값(피벗)을 중심으로 작은 값·큰 값 분할 정복 (평균 속도가 매우 빠름)'] },
      { title: '탐색 알고리즘 핵심 비교', items: ['순차 탐색: 정렬 여부와 무관하게 처음부터 끝까지 확인 (최악 n번 비교)', '이진 탐색: 반드시 정렬된 데이터에서 중간값과 비교해 탐색 범위를 매번 절반으로 축소 (1,024개도 최대 10번 이내!)'] }
    ],
    codeExample: {
      title: '파이썬 — 버블 정렬 & 이진 탐색 핵심 구현',
      lang: 'python',
      code: `def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n\nnums = [12, 25, 37, 48, 59, 71, 84]\nprint("위치:", binary_search(nums, 59))  # 4`
    },
    quiz: [
      { q: '이진 탐색(Binary Search)을 적용하기 위해 데이터에 반드시 충족되어야 하는 전제 조건은?', options: ['데이터 개수가 짝수여야 한다', '데이터가 오름차순 또는 내림차순으로 정렬되어 있어야 한다', '모든 값이 양수여야 한다', '중복된 값이 반드시 있어야 한다'], ans: 1, exp: '이진 탐색은 중간값과 비교해 절반을 버리는 원리이므로 데이터가 미리 정렬되어 있어야 합니다.' }
    ]
  },
  'info-3-2': {
    flow: [
      { phase: '도입 (5분)', text: '키오스크·영화관 좌석 예매 프로그램에서 파일 저장, 2차원 표, 반복/선택, 객체가 어떻게 쓰이는지 연결' },
      { phase: '전개 (35분)', text: '파일 입출력(with open) → 2차원 리스트 순회 → 중첩 제어 구조·함수 → 클래스와 객체(인스턴스) 실습' },
      { phase: '정리 (10분)', text: '창의·융합 프로젝트 「화성 여행, 얼마나 걸릴까?」(pp.154~155) 추상화·알고리즘 설계 점검' }
    ],
    deepNotes: [
      { title: '파이썬 핵심 4대 문법 축', items: ['파일 입출력: with open("memo.txt", "r", encoding="utf-8") as f: 로 안전하게 읽기/쓰기', '2차원 리스트: seats[행][열] 형태로 표·지도·좌석·이미지 격자 표현', '중첩 제어 구조 & 함수: 반복문 안의 조건문·반복문으로 복잡한 규칙 구현, 함수로 재사용성 확보', '객체지향(Class & Instance): 속성(변수)과 행동(메소드)을 하나로 묶어 현실 대상을 모델링'] }
    ],
    codeExample: {
      title: '파이썬 — 2차원 리스트 & 클래스(객체) 실전 템플릿',
      lang: 'python',
      code: `class Planet:\n    def __init__(self, name, dist_km):\n        self.name = name\n        self.dist_km = dist_km\n\n    def travel_days(self, speed_kmh):\n        return self.dist_km / speed_kmh / 24\n\nmars = Planet("화성", 225_000_000)\nprint(f"{mars.name}까지 시속 40,000km로 약 {mars.travel_days(40000):.1f}일")`
    },
    quiz: [
      { q: '파이썬에서 객체를 생성하기 위한 설계도를 무엇이라 하며, 그 설계도로 만들어진 실체를 무엇이라 하는가?', options: ['함수 / 변수', '클래스 / 인스턴스', '리스트 / 튜플', '모듈 / 패키지'], ans: 1, exp: '클래스(Class)는 속성과 메소드를 정의한 설계도이며, 이를 바탕으로 메모리에 생성된 실체를 인스턴스(객체)라고 합니다.' }
    ]
  },
  'info-4-1': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>작은 단원별 2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="info/index.html#g1">지능 에이전트의 개념과 특성</a> <a class="btn sm primary" href="info/index.html#g2">인간과 인공지능의 역할</a></div></div>',
    flow: [
      { phase: '도입 (5분)', text: '일반 자판기 vs 개인 취향을 학습해 추천하는 쇼핑·자율주행 시스템 비교' },
      { phase: '전개 (35분)', text: '지능 에이전트의 4단계(인식·학습·추론·행동) 분석 → 인간과 인공지능의 상호보완적 협력 역할 토의' },
      { phase: '정리 (10분)', text: '일상 속 지능 에이전트 4요소 분석표(p.174) 작성 및 공유' }
    ],
    deepNotes: [
      { title: '단순 자동화 vs 지능 에이전트', items: ['단순 에이전트: 정해진 규칙대로만 반복 수행 (예: 타이머 선풍기, 일반 자판기)', '지능 에이전트: 환경을 인식하고 데이터를 학습·추론해 상황에 맞는 최적 행동을 스스로 결정 (예: 자율주행차, 추천 시스템)'] }
    ],
    quiz: [
      { q: '지능 에이전트의 4가지 핵심 작동 단계로 옳게 짝지어진 것은?', options: ['입력-압축-암호화-출력', '인식-학습-추론-행동', '정렬-탐색-분해-저장', '수집-삭제-복사-전송'], ans: 1, exp: '지능 에이전트는 센서/데이터로 환경을 인식하고, 학습과 추론을 거쳐 목표 달성을 위한 행동을 수행합니다.' }
    ]
  },
  'info-4-2': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>작은 단원별 2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="info/index.html#g3">기계학습의 개념과 유형</a> <a class="btn sm primary" href="info/index.html#g4">지도학습: 분류와 회귀</a> <a class="btn sm primary" href="info/index.html#g5">비지도학습: 군집</a> <a class="btn sm primary" href="info/index.html#g6">기계학습 활용</a></div></div>',
    flow: [
      { phase: '도입 (5분)', text: '스마트폰 꽃 이름 인식(분류) vs 내일 초미세먼지 수치 예측(회귀)의 출력 형태 차이 질문' },
      { phase: '전개 (35분)', text: '지도학습(분류·회귀)과 비지도학습(k-평균 군집) 비교 → Orange3 실습(은하 분류·기계학습 모델 비교)' },
      { phase: '정리 (10분)', text: 'SDGs 13번 기후변화 대응 연계 「초미세 먼지 농도는 얼마일까?」(pp.200~203) 프로젝트 설계' }
    ],
    deepNotes: [
      { title: '분류 vs 회귀 vs 군집 한눈에 구분하기', items: ['지도학습-분류(Classification): 정답 레이블이 범주형(예: 스팸/정상, 꽃 품종) — k-NN, 의사결정트리, 로지스틱 회귀', '지도학습-회귀(Regression): 정답 레이블이 연속 수치형(예: 초미세먼지 농도, 기온) — 선형 회귀', '비지도학습-군집(Clustering): 정답 없이 데이터 유사성으로 그룹화 — k-평균(k-means)'] }
    ],
    quiz: [
      { q: '“운동 시간·여가 활동·수면 시간으로 스트레스 지수(0~100 연속 수치)를 예측”하는 문제는 어떤 기계학습 유형인가?', options: ['지도학습 - 분류', '지도학습 - 회귀', '비지도학습 - 군집', '규칙 기반 탐색'], ans: 1, exp: '정답 데이터가 존재하며 예측 대상이 연속적인 수치이므로 지도학습의 회귀(Regression) 문제입니다.' }
    ]
  },
  'info-5-1': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>작은 단원별 2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="info/index.html#k1">디지털 기술의 영향</a> <a class="btn sm primary" href="info/index.html#k2">디지털 기술의 발전과 진로 설계</a></div></div>',
    flow: [
      { phase: '도입 (5분)', text: '축사 온·습도 센서와 AI로 가축 건강을 관리하는 스마트 축산 사례(p.210) 탐색' },
      { phase: '전개 (35분)', text: '디지털 전환에 따른 산업·직업 변화 분석 → 나의 희망 진로 + 디지털 기술(IoT·빅데이터·AI) 융합 설계' },
      { phase: '정리 (10분)', text: '진로 설계 시나리오 공유 및 세특 연계 성찰 기록' }
    ],
    deepNotes: [
      { title: '디지털 융합 진로 설계 프레임', items: ['1단계: 희망 분야(의료·법·경영·예술·공학 등)의 반복·난제 업무 파악', '2단계: IoT·클라우드·빅데이터·AI 중 해결에 기여할 기술 매칭', '3단계: 기술과 협업하기 위해 고교·대학에서 기를 핵심 역량 도출'] }
    ],
    quiz: [
      { q: '디지털 기술 발전에 따른 미래 직업 변화에 대한 태도로 가장 적절한 것은?', options: ['모든 직업이 완전히 사라지므로 준비할 필요가 없다', '자신의 관심 분야와 디지털 기술을 융합해 새로운 가치를 창출할 역량을 기른다', '단순 암기 능력만 집중적으로 키운다', '특정 프로그램 하나만 평생 사용한다'], ans: 1, exp: '디지털 기술은 기존 직무를 재편하므로 전공 역량과 디지털·AI 활용 역량의 융합이 핵심입니다.' }
    ]
  },
  'info-5-2': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>작은 단원별 2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="info/index.html#k3">정보 보호와 정보 공유</a> <a class="btn sm primary" href="info/index.html#k4">정보 보안</a></div></div>',
    flow: [
      { phase: '도입 (5분)', text: '스마트폰 이상 징후(미설치 앱·배터리 급감) 사례로 정보 보안 위협 체감' },
      { phase: '전개 (35분)', text: '보호할 정보 vs 공유할 정보 구분 → 개인정보 자기 결정권·보안 수칙 탐구 → 청소년 개인정보 보호 카드뉴스 기획' },
      { phase: '정리 (10분)', text: '우리 반 디지털 윤리·보안 실천 선언문 도출' }
    ],
    deepNotes: [
      { title: '정보 보호와 정보 보안의 핵심 실천', items: ['개인정보 자기 결정권: 내 정보가 언제·누구에게·어느 범위까지 이용될지 스스로 결정할 권리', '실천 수칙: 강력한 비밀번호·2단계 인증, 출처 불명 링크(스미싱) 차단, 소프트웨어·백신 최신 업데이트, 저작권·초상권 존중'] }
    ],
    quiz: [
      { q: '자신에 관한 정보가 언제 누구에게 어느 범위까지 알려지고 이용될지 스스로 결정할 수 있는 권리는?', options: ['저작인격권', '개인정보 자기 결정권', '지식재산권', '네트워크 중립성'], ans: 1, exp: '개인정보 자기 결정권은 디지털 사회에서 개인의 프라이버시를 주체적으로 지키기 위한 핵심 권리입니다.' }
    ]
  },

  // ==================== 2학년 1학기: 인공지능 수학 ====================
  'am-1-1': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="aimath/index.html#a1">학습 방식과 퍼셉트론</a> <a class="btn sm primary" href="aimath/index.html#a2">논리 연산과 XOR</a> <a class="btn sm primary" href="aimath/index.html#a3">전문가 시스템과 빅데이터</a> <a class="btn sm" href="info/index.html#m1">심화: 퍼셉트론</a></div></div>',
    labId: 'am-perceptron',
    flow: [
      { phase: '도입 (5분)', text: '영화 속 AI와 현실 AI 비교 — 컴퓨터의 인지·추론·판단 뒤에 벡터·행렬·확률·미분이 숨어 있음을 안내' },
      { phase: '전개 (35분)', text: '지도·비지도·강화학습 구분 → 논리 연산(¬,∨,∧,⊕) 진리표 → 퍼셉트론 인터랙티브 결정경계 시뮬레이터로 AND/OR 성공 및 XOR 한계 체험' },
      { phase: '정리 (10분)', text: '다층 퍼셉트론(은닉층 도입)이 XOR 문제를 해결하는 원리 정리 및 형성 퀴즈' }
    ],
    deepNotes: [
      { title: '퍼셉트론의 수학적 계산', items: ['가중합: z = w₁x₁ + w₂x₂ + … + wₙxₙ', '활성화함수(계단함수): z ≥ θ(임계값)이면 출력 1, z < θ이면 출력 0', '단층 퍼셉트론은 2차원 평면에서 직선 하나(w₁x₁ + w₂x₂ = θ)로 0과 1을 분리함 → OR, AND는 가능하지만 XOR은 직선 하나로 분리 불가능(다층 퍼셉트론 필요!)'] },
      { title: '포함 관계 & 학습 유형', items: ['포함 관계: 인공지능(AI) ⊃ 기계학습(ML) ⊃ 딥러닝(DL)', '지도학습(정답 O), 비지도학습(정답 X, 스스로 패턴 탐색), 강화학습(행동-보상 최적화)'] }
    ],
    quiz: [
      { q: '입력 x₁=1, x₂=1, 가중치 w₁=0.5, w₂=0.5이고 활성화함수가 z ≥ 0.8일 때 1, 아니면 0을 출력한다면 출력 y는?', options: ['0', '0.5', '0.8', '1'], ans: 3, exp: '가중합 z = 1×0.5 + 1×0.5 = 1.0 이고, 1.0 ≥ 0.8이므로 출력 y = 1입니다.' },
      { q: '단층 퍼셉트론 1개(직선 1개)만으로는 구현할 수 없는 논리 연산은?', options: ['AND (논리곱)', 'OR (논리합)', 'NOT (부정)', 'XOR (배타적 논리합)'], ans: 3, exp: 'XOR은 (0,0),(1,1)이 0이고 (0,1),(1,0)이 1이어서 직선 하나로 선형 분리가 불가능하므로 다층 퍼셉트론이 필요합니다.' }
    ]
  },
  'am-1-2': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="aimath/index.html#a3b">빅데이터와 편향</a> <a class="btn sm primary" href="aimath/index.html#r1">Ⅰ단원 마무리</a></div></div>',
    flow: [
      { phase: '도입 (5분)', text: '맞춤형 복지 정책 예측 사례로 빅데이터가 사회 문제를 해결하는 방식 소개' },
      { phase: '전개 (35분)', text: '정형·비정형 데이터와 빅데이터 5V(규모·속도·다양성·정확성·가치) 정리 → 불균형·사회적 차별 데이터 편향성 사례 분석' },
      { phase: '정리 (10분)', text: 'Ⅰ단원 대단원 마무리(p.42) 및 수행 활동1(pp.10~31) 피드백' }
    ],
    deepNotes: [
      { title: '빅데이터 5V & 편향성', items: ['5V: Volume(규모), Velocity(속도), Variety(다양성), Veracity(정확성), Value(가치)', '데이터 편향성: 특정 집단이 과소·과대 대표되거나 기존 사회적 편견이 담긴 데이터를 학습할 때 인공지능 판단이 왜곡되는 현상'] }
    ],
    quiz: [
      { q: '빅데이터의 5V 특성에 해당하지 않는 것은?', options: ['규모(Volume)', '속도(Velocity)', '다양성(Variety)', '완전무결성(Zero-Error)'], ans: 3, exp: '빅데이터 5V는 규모·속도·다양성·정확성(Veracity)·가치(Value)이며, 빅데이터에도 노이즈와 편향성이 존재할 수 있습니다.' }
    ]
  },
  'am-2-1': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="aimath/index.html#a4">문장을 집합과 벡터로</a> <a class="btn sm primary" href="aimath/index.html#a5">TF-IDF로 핵심어 찾기</a> <a class="btn sm" href="info/index.html#m2">심화: 텍스트 분석</a></div></div>',
    labId: 'am-text',
    flow: [
      { phase: '도입 (5분)', text: '컴퓨터는 한글 문장을 그대로 이해하지 못하므로 “단어를 숫자(집합·벡터)로 바꾸는 규칙”이 필요함을 동기 유발' },
      { phase: '전개 (35분)', text: '불용어 제거 → 단어집합·원-핫/빈도수 벡터 → TF, DF/n, IDF, TF-IDF 계산 → 브라우저 텍스트 벡터·유사도 계산기 체험' },
      { phase: '정리 (10분)', text: '단순 빈도수(TF)의 함정과 TF-IDF의 장점 비교 정리' }
    ],
    deepNotes: [
      { title: 'TF-IDF 4단계 계산 공식 (교과서 요점정리 기준)', items: ['1단계(TF): 특정 문서에 단어 t가 등장한 횟수', '2단계(DF/n): 전체 문서 n개 중 단어 t가 등장한 문서 비율(상대도수 DF/n)', '3단계(IDF): 상대도수의 역수 n/DF (모든 문서에 흔한 단어일수록 IDF 값이 작아짐)', '4단계(TF-IDF): TF × IDF → 해당 문서에서만 유독 자주 등장하는 핵심어일수록 값이 커짐'] }
    ],
    quiz: [
      { q: '전체 10개 문서 중 특정 단어가 2개 문서에 등장했고, 현재 문서에서 3번 등장했다면 (교과서 단순 역수 정의 기준) TF-IDF 값은?', options: ['0.6', '5', '15', '20'], ans: 2, exp: 'TF = 3, 상대도수 DF/n = 2/10 = 1/5, 역문서 빈도수 IDF = 10/2 = 5 이므로 TF-IDF = 3 × 5 = 15입니다.' }
    ]
  },
  'am-2-2': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="aimath/index.html#a6">감성 점수와 자카드 유사도</a> <a class="btn sm primary" href="aimath/index.html#a7">유클리드와 코사인 유사도</a> <a class="btn sm" href="info/index.html#m2">심화: 텍스트 분석</a></div></div>',
    labId: 'am-text',
    flow: [
      { phase: '도입 (5분)', text: '영화 리뷰의 긍정/부정 자동 분류와 추천 시스템의 문서 유사도 원리 소개' },
      { phase: '전개 (35분)', text: '감성 점수(-2~+2) 계산 → 자카드·유클리드·코사인 유사도 공식 비교 → 브라우저 계산기로 실제 문장 비교 실험' },
      { phase: '정리 (10분)', text: '세 가지 유사도의 해석 방향(0에 가까움 vs 1에 가까움) 완벽 정리 및 대단원 마무리(p.82)' }
    ],
    deepNotes: [
      { title: '3대 텍스트 유사도 핵심 비교표', items: ['자카드 유사도 J(A,B) = n(A∩B)/n(A∪B): 범위 0~1, 1에 가까울수록 유사 (단어 출현 빈도는 미반영)', '유클리드 유사도 d(a,b) = √Σ(bᵢ-aᵢ)²: 두 벡터 끝점 사이의 거리, 0에 가까울수록 유사 (문서 길이 차이에 민감)', '코사인 유사도 C(a,b) = (a·b)/(|a||b|): 두 벡터가 이루는 각의 코사인, 0~1(양수 벡터), 1에 가까울수록 유사 (문서 길이보다 방향·비율 반영)'] }
    ],
    quiz: [
      { q: '두 텍스트 벡터 a=(2, 4), b=(4, 2)의 코사인 유사도는?', options: ['1/5', '3/5', '4/5', '1'], ans: 2, exp: '내적 a·b = 2×4 + 4×2 = 16, |a| = |b| = √(4+16) = √20 이므로 C(a,b) = 16 / (√20 × √20) = 16/20 = 4/5입니다.' },
      { q: '값이 0에 가까울수록 두 텍스트 데이터가 더 유사하다고 판단하는 지표는?', options: ['자카드 유사도', '코사인 유사도', '유클리드 유사도(거리)', 'TF-IDF'], ans: 2, exp: '유클리드 유사도는 두 벡터 사이의 거리이므로 값이 0에 가까울수록 두 문서가 유사합니다.' }
    ]
  },
  'am-3-1': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="aimath/index.html#a8">이미지를 행렬로</a> <a class="btn sm primary" href="aimath/index.html#a9">밝기와 흑백 변환</a> <a class="btn sm primary" href="aimath/index.html#a10">합성과 대칭</a> <a class="btn sm" href="info/index.html#m3">심화: 이미지 처리</a></div></div>',
    labId: 'am-matrix',
    flow: [
      { phase: '도입 (5분)', text: '디지털 사진을 확대하면 보이는 작은 네모(픽셀)가 곧 행렬의 성분(0~255 정수)임을 시각화' },
      { phase: '전개 (35분)', text: '흑백/RGB 행렬 표현 → 밝기 변환(R+tJ), 아다마르 곱(∘), 오버랩(αX+(1-α)Y), 전치행렬(Aᵀ) → 브라우저 이미지 행렬 실험실 실습' },
      { phase: '정리 (10분)', text: '행렬 연산과 이미지 편집 효과 1:1 매칭 정리 및 수행 활동5 「행렬로 보는 세상」 안내' }
    ],
    deepNotes: [
      { title: '이미지 처리 핵심 행렬 연산', items: ['전체 밝기 변환: R₁ = R + tJ (t > 0이면 밝아짐, t < 0이면 어두워짐)', '부분 밝기 변환(아다마르 곱 ∘): 대응 성분끼리 곱셈 (R₁ = R ∘ T)', '두 장면 오버랩: αX + (1-α)Y (0 < α < 1, α가 1에 가까울수록 X가 선명)', '대각선 대칭 변환: 전치행렬 R₁ = Rᵀ (행과 열을 뒤바꿈)'] }
    ],
    quiz: [
      { q: '흑백 이미지 행렬 X의 모든 픽셀에 실수 t를 더해 Y = X + tJ 를 만들었을 때, t > 0이면 이미지는 어떻게 변하는가?', options: ['원본보다 어두워진다', '원본보다 밝아진다', '대각선으로 뒤집힌다', '크기가 2배 커진다'], ans: 1, exp: '픽셀 값이 0(검정)에서 255(흰색) 쪽으로 커지므로 t > 0이면 원본보다 밝아집니다.' }
    ]
  },
  'am-3-2': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="aimath/index.html#a11">해밍 거리와 행렬의 곱셈</a> <a class="btn sm primary" href="aimath/index.html#a12">합성곱과 필터</a> <a class="btn sm" href="info/index.html#m1">심화: 퍼셉트론</a> <a class="btn sm" href="info/index.html#m3">심화: 이미지 처리</a></div></div>',
    labId: 'am-matrix',
    flow: [
      { phase: '도입 (5분)', text: '손글씨 숫자 이미지를 인공지능이 자동으로 분류할 때 “행렬 간 차이”와 “특징 필터”를 쓰는 원리 소개' },
      { phase: '전개 (35분)', text: '해밍 거리 H(A,B) 계산 → 다층 퍼셉트론의 행렬 곱 표현 → 합성곱(A⊛B) 필터 연산을 브라우저 실험실에서 직접 실행' },
      { phase: '정리 (10분)', text: 'Ⅲ단원 대단원 마무리(p.126) 및 CNN 특징 추출 원리 연결 정리' }
    ],
    deepNotes: [
      { title: '해밍 거리 & 합성곱(Convolution)', items: ['해밍 거리 H(A,B): 같은 꼴 두 행렬에서 같은 위치의 서로 다른 성분 개수 — 작을수록 유사!', '합성곱(A ⊛ B): 필터(커널) 행렬 B를 원본 행렬 A 위에서 이동하며 대응 성분끼리 곱해 모두 더한 값으로 특징 행렬을 생성'] }
    ],
    quiz: [
      { q: '두 이진 행렬 A=[[0,1],[1,0]], B=[[0,0],[1,1]]의 해밍 거리 H(A,B)는?', options: ['0', '1', '2', '4'], ans: 2, exp: '(1,2) 성분(1 vs 0)과 (2,2) 성분(0 vs 1) 두 곳이 서로 다르므로 해밍 거리는 2입니다.' }
    ]
  },
  'am-4-1': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="aimath/index.html#a13">확률로 예측하기</a> <a class="btn sm primary" href="aimath/index.html#a14">추세선으로 예측하기</a></div></div>',
    flow: [
      { phase: '도입 (5분)', text: '감염병 진단 검사(양성/음성)와 폐합성수지류 발생량 연도별 데이터로 “확률”과 “추세선” 예측의 필요성 제기' },
      { phase: '전개 (35분)', text: '상대도수·조건부 확률 계산 → 산점도와 직선 추세선 f(x)=ax+b → 오차(실제값-예측값) 해석 및 공학 도구 탐구' },
      { phase: '정리 (10분)', text: '단순 오차의 합이 0이 될 수 있는 문제를 짚으며 다음 차시 “손실함수(제곱오차)”로 연결' }
    ],
    deepNotes: [
      { title: '확률 예측 & 추세선 오차', items: ['통계적 확률: 사건 A가 일어난 횟수 / 전체 반복 횟수', '추세선 f(x)=ax+b: 두 변량 사이의 선형 경향성을 나타내며 미래값 예측에 활용', '오차 = (실제 측정값 y) - (예측값 f(x)) — 오차의 절댓값이 전체적으로 작을수록 경향성을 잘 반영'] }
    ],
    quiz: [
      { q: '실제 측정값이 y = 172이고 추세선으로 예측한 값이 f(x) = 170일 때, 오차(y - f(x))는?', options: ['-2', '0', '2', '4'], ans: 2, exp: '오차 = (실제 측정값) - (예측값) = 172 - 170 = 2입니다.' }
    ]
  },
  'am-4-2': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="aimath/index.html#a15">손실함수와 최적 추세선</a> <a class="btn sm primary" href="aimath/index.html#a16">접선의 기울기와 미분계수</a> <a class="btn sm primary" href="aimath/index.html#a17">경사하강법과 학습률</a> <a class="btn sm primary" href="aimath/index.html#r4">Ⅳ단원 마무리</a> <a class="btn sm" href="info/index.html#m4">심화: 경사하강법과 활성화 함수</a></div></div>',
    labId: 'am-gd',
    flow: [
      { phase: '도입 (5분)', text: '수많은 후보 추세선 중 “가장 오차가 작은 단 하나의 최적 추세선”을 수학적으로 찾는 방법 질문' },
      { phase: '전개 (35분)', text: '손실함수 L(a)=1/n·Σ(yᵢ-axᵢ)² (a에 대한 이차함수) → 미분계수 L\'(a) → 브라우저 경사하강법 시뮬레이터로 학습률 k 실험' },
      { phase: '정리 (10분)', text: '학습률 k가 너무 작을 때(느림) vs 너무 클 때(발산) 비교 정리 및 Ⅳ단원 마무리(p.176)' }
    ],
    deepNotes: [
      { title: '손실함수 & 경사하강법 핵심 공식', items: ['손실함수(MSE): L(a) = [(y₁-ax₁)² + … + (yₙ-axₙ)²] / n → 기울기 a에 대한 아래로 볼록한 이차함수', '이차함수 미분계수: f(t) = pt² + qt + r 일 때 f\'(t) = 2pt + q', '경사하강법 학습식: aₙ₊₁ = aₙ - k · L\'(aₙ) (k > 0: 학습률)', '학습률 k 주의점: k가 너무 작으면 수렴이 지나치게 느리고, k가 너무 크면 최솟값을 건너뛰어 손실함수가 오히려 커짐(발산)!'] }
    ],
    quiz: [
      { q: '손실함수 L(a) = a² - 4a + 5 에서 초깃값 a₀ = 0, 학습률 k = 0.2일 때 1회 갱신한 a₁의 값은?', options: ['0.4', '0.8', '-0.8', '1.2'], ans: 1, exp: 'L\'(a) = 2a - 4 이므로 L\'(0) = -4. 따라서 a₁ = a₀ - k·L\'(a₀) = 0 - 0.2×(-4) = 0.8입니다.' },
      { q: '경사하강법에서 학습률 k의 값이 지나치게 클 때 발생할 수 있는 현상은?', options: ['항상 1회 만에 정확한 최솟값에 도달한다', '갱신된 a에 대한 손실함수 값이 오히려 커지며 발산할 수 있다', '미분계수가 항상 0이 된다', '초깃값과 상관없이 변화가 없다'], ans: 1, exp: '학습률 k가 지나치게 크면 최솟값 지점을 지나쳐 반대편으로 튀어 오르며 손실값이 커질 수 있습니다.' }
    ]
  },
  'am-5-1': {
    visualHtml: '<div class="visual-card"><div class="visual-card-head"><strong>2시간 수업 열기 (실험실, 활동지 포함)</strong></div><div style="display:flex;flex-wrap:wrap;gap:8px"><a class="btn sm primary" href="aimath/index.html#a18">합리적 의사 결정과 인공지능 윤리</a> <a class="btn sm primary" href="aimath/index.html#a19">인공지능 수학 탐구 5단계</a> <a class="btn sm primary" href="aimath/index.html#a20">모둠 탐구와 발표</a> <a class="btn sm" href="info/index.html#m5">심화: 모델 만들고 평가하기</a></div></div>',
    flow: [
      { phase: '도입 (5분)', text: '실시간 교통 도로 상황 예측, 단어 임베딩(한국-서울+도쿄=일본) 등 수학이 합리적 의사 결정에 쓰이는 사례 탐색' },
      { phase: '전개 (35분)', text: 'AI 윤리의 수학적 탐색 토의 → 5단계 인공지능 수학 탐구 프로젝트(주제선정-자료수집-수학원리 적용-탐구수행-발표) 실행' },
      { phase: '정리 (10분)', text: '팀별 포트폴리오 발표, 동료 피드백 및 세특 성찰 기록' }
    ],
    deepNotes: [
      { title: '인공지능 수학 탐구 5단계 가이드', items: ['1. 탐구 주제 및 관련 수학 원리(벡터·행렬·확률·최적화) 선정', '2. 실생활 공공/신뢰 자료 수집 및 분석', '3. 수학적 모델링 및 공학 도구 탐구 수행', '4. 결과 해석 및 수학적·윤리적 한계 성찰', '5. 보고서·포트폴리오 발표 및 상호 토론'] }
    ],
    quiz: [
      { q: '인공지능 수학 탐구 프로젝트에서 단어 임베딩(Word2Vec)의 ‘한국 - 서울 + 도쿄 ≈ 일본’ 관계에 활용되는 핵심 수학 개념은?', options: ['벡터의 덧셈과 뺄셈 연산', '런렝스 압축', '해밍 거리', '순차 탐색'], ans: 0, exp: '단어를 다차원 벡터 공간에 배치하면 의미적 관계가 벡터의 덧셈·뺄셈 및 방향(코사인 유사도)으로 표현됩니다.' }
    ]
  }
};
