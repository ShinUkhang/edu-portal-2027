// 공공데이터 탐구(교사가 만든 6차시 자료)와 네 교과의 단원을 잇는 표. 통합 포털과 수업 페이지가 함께 쓴다.
// 연결을 더하거나 바꿀 때는 아래 LESSONS만 고친다. 정답 노트북은 연결하지 않는다.
(() => {
  const SITE = 'https://shinukhang.github.io/hs-data-science-5days/';
  const FILES = 'https://github.com/ShinUkhang/hs-data-science-5days/blob/main/';
  const COLAB = 'https://colab.research.google.com/github/ShinUkhang/hs-data-science-5days/blob/main/';
  // [제목, 자료, 학생용 노트북, 교안]
  const SESSIONS = {
    1: ['데이터에게 질문하기', '서울 기온 10년', '01_기온데이터_알고리즘탐색', 'lesson-01-temperature-thinking'],
    2: ['숫자를 그림으로 번역하기', '서울 기온 10년', '02_내생일기온_시각화스토리', 'lesson-02-visualization-story'],
    3: ['공정하게 비교하는 법', '전국 동네 인구', '03_우리동네_인구구조분석', 'lesson-03-population-structure'],
    4: ['지하철에서 패턴 찾기', '서울 지하철 12년', '04_지하철데이터_패턴찾기', 'lesson-04-subway-patterns'],
    5: ['나만의 PPDAC 프로젝트', '종로구 반려동물', '05_미니프로젝트_PPDAC완주', 'lesson-05-mini-project-and-beyond'],
    6: ['자료를 엮어 바라보기', '기온, 인구, 지하철, 반려동물', '06_자료를_엮어_바라보기', 'lesson-06-connecting-data']
  };

  // 여러 단원에서 함께 쓰는 활동: [차시, 해 볼 활동, 이 단원과 이어지는 점]
  const clean = [1, '2단계 결측치와 최고기온 찾기', '실제 기상청 자료에도 빈칸이 있습니다. 빈칸을 그대로 계산하면 어떻게 되는지, 전처리가 왜 필요한지 확인합니다.'];
  const chart = [2, '3·4단계 히스토그램과 상자그림, y축 착시', '같은 기온도 그래프와 축의 범위에 따라 다르게 보입니다. 질문에 맞는 그래프를 고르고 그림을 의심해 봅니다.'];
  const ratio = [3, '3단계 절대값과 비율 비교', '크기가 다른 두 동네를 사람 수로 비교할 때와 비율로 비교할 때 결론이 바뀌는지 봅니다. 정규화가 필요한 까닭입니다.'];
  const doubt = [6, '5단계 추우면 지하철을 덜 탈까?', '두 수가 함께 움직이면 하나가 원인이라고 말할 수 있을까요? 같은 달끼리 다시 비교하며 숨은 이유를 찾습니다.'];
  const dict = [4, 'Part 1 환승역 합치기', '역 이름을 키로 삼아 하차 인원을 더합니다. 딕셔너리를 쓰는 까닭과 덮어쓰기 오류를 함께 배웁니다.'];
  const maxi = [1, '2단계 최고기온 1위 찾기', '처음부터 끝까지 하나씩 보며 가장 큰 값을 바꾸어 갑니다. 정렬하지 않은 자료를 차례로 훑는 알고리즘입니다.'];
  const csv = [1, '1단계 CSV 열고 문자열과 숫자 비교', '파일에서 읽은 값은 숫자처럼 보여도 문자열입니다. 실제 기온 파일을 열어 형 변환이 필요한 까닭을 확인합니다.'];
  const project = [5, '1~5단계 PPDAC 완주', '질문을 세우고 자료를 고르고 분석한 뒤 한계까지 밝힙니다. 탐구 계획과 보고서의 본보기로 씁니다.'];
  const card = [6, '6단계 인사이트 카드', '근거가 된 수, 다르게 설명할 이유, 더 필요한 자료를 한 장에 적습니다. 발표하고 짝에게 반박을 하나 받습니다.'];
  const big = [4, 'Part 2 12년치 지하철 자료', '8만 행이 넘는 실제 자료에서 도시의 변화를 읽습니다. 자료에 빠진 노선이 있을 때 생기는 치우침도 생각해 봅니다.'];
  const twin = [3, '닮은꼴 찾기: 나이 구조', '정답을 알려 주지 않고 자료끼리의 차이만으로 닮은 동네를 찾습니다. 군집에서 거리를 재는 생각과 같습니다.'];
  const vector = [3, '닮은꼴 찾기: 나이 구조', '동네의 나이 구조를 수의 묶음으로 보고 차이의 평균을 구합니다. 유클리드 거리, 코사인 유사도와 무엇이 다른지 견줍니다.'];
  const chance = [1, '4단계 폭염일수 비교', '전체 날수에 대한 폭염일의 비율을 구해 확률로 해석합니다. 두 기간의 날수가 다르면 어떻게 비교할지도 생각합니다.'];
  const trend = [2, '1단계 광복절 기온의 변화', '실제 기온 열 개에 추세선을 그려 봅니다. 점이 적을 때 예측을 얼마나 믿을 수 있는지 따집니다.'];

  // 소단원(통합 포털)이나 묶음(수업 페이지)마다 연결할 활동
  const LESSONS = {
    // 데이터 과학
    'ds-1-1': [csv, big],
    'ds-1-2': [[6, '1단계 무엇으로 이을 수 있을까?', '서로 다른 표를 이으려면 같은 때나 같은 곳처럼 공통된 열쇠가 필요합니다. 데이터베이스의 키와 같은 생각입니다.'], dict],
    'ds-2-1': [clean, ratio, [4, 'Part 2 역 이름 통합', '도중에 표기가 바뀐 역 이름을 하나로 맞춥니다. 이름이 달라서 끊긴 자료를 잇는 정제 작업입니다.']],
    'ds-2-2': [chart, ratio, doubt],
    'ds-3-1': [doubt, [2, '제미나이 코드 검증 카드 3', '해마다 한 점씩, 열 개뿐인 자료로 "꾸준히 올랐다"고 말해도 될까요? 추세를 모델로 만들기 전에 자료의 범위를 따집니다.']],
    'ds-3-2': [twin, [4, '닮은꼴 찾기: 하루 리듬', '시간대별 승하차 모양이 닮은 역을 찾습니다. 정규화할 때와 하지 않을 때 결과를 비교합니다.']],
    'ds-4-1': [project, [5, '변수 실험실: 1등 동네를 뽑는 기준', '기준을 바꾸면 결론도 바뀌는지 시험합니다. 분석하기 전에 기준을 정하고 밝혀야 하는 까닭입니다.']],
    'ds-4-2': [project, card],
    // 정보
    'info-2-2': [clean, chart, ratio],
    'info-3-1': [maxi],
    'info-3-2': [csv, dict],
    'info-4-2': [twin],
    b7: [clean, ratio], b8: [chart, doubt], b9: [project], n3: [maxi], p3: [dict], p15: [csv], g5: [twin],
    // 인공지능 수학
    'am-1-2': [big],
    'am-2-2': [vector],
    'am-4-1': [chance, trend],
    'am-5-1': [project, doubt],
    a3: [big], a7: [vector], a13: [chance], a14: [trend], a19: [project, doubt], a20: [card],
    // 인공지능 기초
    'ab-2-1': [clean, ratio, [6, '제미나이 코드 검증 카드 10', '두 자료를 합친 뒤 행이 줄었는지 세어 봅니다. 학습에 쓸 자료를 모을 때 빠진 것을 확인하는 습관입니다.']],
    'ab-3-2': [[5, '3단계 소표본 착시 걸러내기', '자료가 아주 적은 동네가 1등으로 뽑히면 믿을 수 있을까요? 치우친 자료로 내린 판단이 왜 위험한지 살펴봅니다.'], doubt],
    'ab-4-1': [project],
    'ab-4-2': [[5, '1~3단계 정형 데이터 분석', '모델을 만들기 전에 표로 된 자료를 확인하고 거르는 과정입니다. 정형 데이터 프로젝트의 앞부분으로 씁니다.'], card]
  };

  const PPDAC = [['Problem', '문제', '무엇이 궁금한가? 자료로 답할 수 있는 질문으로 바꾼다.'], ['Plan', '계획', '어떤 자료를, 어떤 기준으로 볼지 먼저 정한다.'], ['Data', '자료', '출처와 단위를 확인하고 빈칸과 잘못된 값을 찾는다.'], ['Analysis', '분석', '계산하고 그림으로 그려 규칙을 찾는다.'], ['Conclusion', '결론', '질문에 답하고, 말할 수 없는 것도 밝힌다.']];
  const PRIMM = [['Predict', '예측', '실행하기 전에 결과를 적는다.'], ['Run', '실행', '실행해서 예측과 견준다.'], ['Investigate', '탐색', '중요한 줄이 하는 일을 설명한다.'], ['Modify', '수정', '조건이나 값을 하나만 바꾼다.'], ['Make', '만들기', '같은 원리로 내 질문을 푼다.']];
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const link = (url, text, name, primary) => `<a class="btn small sm${primary ? ' primary' : ''}" href="${url}" target="_blank" rel="noopener" aria-label="${name}">${text}</a>`;
  const steps = (title, rows) => `<div><strong>${title}</strong><ol>${rows.map(([en, ko, d]) => `<li><b>${ko}</b> <small>${en}</small><br>${d}</li>`).join('')}</ol></div>`;
  const row = ([n, act, why]) => {
    const [title, data, nb] = SESSIONS[n];
    return `<li><div><b>${n}차시 ${esc(title)}</b> <small>자료: ${esc(data)}</small><p><strong>${esc(act)}</strong><br>${esc(why)}</p></div>
      <div class="public-go">${link(COLAB + encodeURI(`notebooks/student/${nb}_학생용.ipynb`), '코랩 열기', `${n}차시 코랩 열기`, true)}${link(FILES + encodeURI(`worksheets/print/0${n}_생각기록검증_${n}차시.pdf`), '활동지', `${n}차시 활동지`)}</div></li>`;
  };

  // teacher: 교사에게만 보이는 줄에 붙일 클래스 이름(통합 포털은 teacher-only, 수업 페이지는 tip)
  function html(id, teacher) {
    const rows = LESSONS[id];
    if (!rows) return '';
    const nums = [...new Set(rows.map(r => r[0]))];
    return `<section class="public-data no-print" data-spot="public" aria-label="실제 공공데이터로 탐구하기">
      <h4>실제 공공데이터로 탐구하기 <small>골라 하기</small></h4>
      <ul>${rows.map(row).join('')}</ul>
      <details><summary>탐구하는 순서(PPDAC)와 코드를 익히는 순서(PRIMM)</summary><div class="public-steps">${steps('탐구 전체의 순서: PPDAC', PPDAC)}${steps('코드를 익히는 순서: PRIMM', PRIMM)}</div></details>
      <div class="${teacher}"><b>교사용</b> 한 차시는 100분 분량이므로 적어 둔 활동만 골라 쓰세요. 교안에는 답이 있습니다. ${nums.map(n => `<a href="${FILES}lessons/${SESSIONS[n][3]}.md" target="_blank" rel="noopener">${n}차시 교안</a>`).join(' · ')} · <a href="${SITE}#framework" target="_blank" rel="noopener">수업 설계 근거</a></div>
    </section>`;
  }
  window.PUBLIC_DATA = { SITE, html };
})();
