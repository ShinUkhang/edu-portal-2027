(() => {
  const D = window.INFO, L = D.lessons;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // py가 있는 묶음은 파이썬 목차에 넣는다.
  const BLOCKS = Object.keys(D.blocks).filter(k => !D.blocks[k].py && !D.blocks[k].deep), DEEP = Object.keys(D.blocks).filter(k => D.blocks[k].deep);
  const PYTHON = [...Object.keys(L).filter(k => L[k].track === '파이썬'), ...Object.keys(D.blocks).filter(k => D.blocks[k].py)];
  const isBlock = id => !!D.blocks[id];

  // ---------- 파이썬 실행기 (Pyodide) ----------
  const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  // input()은 브라우저 입력 창으로 바꾸고, 반복문마다 시간을 확인해 3초가 넘으면 멈춘다(입력을 기다린 시간은 뺀다).
  const HELPER = `
import ast, builtins, sys, time, js

class 반복멈춤(Exception):
    pass

_limit = {"end": 0}

def _ask(message=""):
    sys.stdout.flush()
    start = time.time()
    value = js.infoAsk(str(message))
    _limit["end"] += time.time() - start
    if value is None:
        raise KeyboardInterrupt("입력을 취소했습니다")
    print(f"{message}{value}")
    return str(value)

builtins.input = _ask

def _tick():
    if time.time() > _limit["end"]:
        raise 반복멈춤("3초가 지나도 반복이 끝나지 않았습니다. 언제 끝나는지 확인하세요.")

class _Guard(ast.NodeTransformer):
    def _loop(self, node):
        self.generic_visit(node)
        call = ast.Expr(ast.Call(ast.Name("_tick", ast.Load()), [], []))
        node.body.insert(0, ast.copy_location(call, node))
        return node
    visit_For = visit_While = _loop

def _run(code):
    tree = ast.fix_missing_locations(_Guard().visit(ast.parse(code, "<exec>")))
    program = compile(tree, "<exec>", "exec")
    _limit["end"] = time.time() + 3
    exec(program, {"__name__": "__main__", "_tick": _tick})
`;
  let pyReady;
  function loadPython() {
    pyReady = pyReady || new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = PYODIDE + 'pyodide.js';
      s.onload = () => window.loadPyodide({ indexURL: PYODIDE }).then(py => { py.runPython(HELPER, { filename: 'helper.py' }); ok(py); }).catch(fail);
      s.onerror = () => fail(new Error('network'));
      document.head.append(s);
    }).catch(e => { pyReady = null; throw e; });
    return pyReady;
  }
  const shorten = (lines, count) => count > 200 ? [...lines.slice(0, 100), `… (${(count - 100).toLocaleString()}줄 줄임)`] : lines;
  async function runCode(box) {
    const btn = box.querySelector('[data-run]'), out = box.querySelector('pre');
    btn.disabled = true; out.className = '';
    out.textContent = window.loadPyodide ? '실행 중입니다.' : '파이썬을 준비하고 있습니다. 처음에는 시간이 조금 걸립니다.';
    let py;
    try { py = await loadPython(); }
    catch (e) { out.className = 'err'; out.textContent = '파이썬을 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.'; btn.disabled = false; return; }
    const lines = []; let seen = 0, count = 0;
    py.setStdout({ batched: t => { count++; if (lines.length < 5000) lines.push(t); } });
    // 실행이 끝나야 결과가 화면에 나오므로, 지난 입력 뒤에 나온 출력을 입력 창에 함께 보여 준다.
    window.infoAsk = message => { const v = prompt([...lines.slice(seen).slice(-10), message].join('\n')); seen = lines.length + 1; return v; };
    const run = py.globals.get('_run');
    try { run(box.querySelector('textarea').value); out.textContent = shorten(lines, count).join('\n') || '(출력이 없습니다. print()를 썼는지 확인하세요.)'; }
    catch (e) {
      const msg = String(e.message).trim().split('\n'), line = msg.filter(x => /File "<exec>", line \d+/.test(x)).pop();
      out.className = 'err';
      out.textContent = [...shorten(lines, count), (line ? line.match(/line (\d+)/)[1] + '번째 줄에서 멈췄습니다.' : '오류가 났습니다.'), msg[msg.length - 1]].join('\n');
    } finally { run.destroy(); btn.disabled = false; }
  }
  // ---------- 조각 ----------
  const claimHtml = c => `<div class="claim"><strong>검증 카드: 이 설명, 믿어도 될까?</strong><p>${esc(c.text)}</p>${c.code ? runner(['검증하기', '실행 전에 맞는지 판단하고, 고쳐서 다시 실행해 보세요.', c.code]) : ''}${c.show ? `<pre class="show">${esc(c.show)}</pre>` : ''}<details><summary>판단하고 나서 확인하기</summary><div class="answer">${esc(c.answer)}</div></details></div>`;
  const quizHtml = (q, key) => `<div class="quiz" data-quiz="${key}"><b>${esc(q.q)}</b><div class="opts">${q.o.map((o, i) => `<button class="btn small" data-o="${i}">${esc(o)}</button>`).join('')}</div><div aria-live="polite"></div></div>`;
  const moreHtml = m => `<h4>일찍 끝났을 때</h4><ol class="more">${m.map(([q, a]) => `<li>${esc(q)}<details><summary>답과 안내</summary><div class="answer">${esc(a)}</div></details></li>`).join('')}</ol>`;
  function runner([step, ask, code, answer]) {
    return `<div class="runner"><header><b>${esc(step)}</b><p>${esc(ask)}</p></header><textarea spellcheck="false" autocapitalize="off" aria-label="파이썬 코드" rows="${code.split('\n').length + 1}">${esc(code)}</textarea><div class="bar"><button class="btn primary small" data-run>실행하기</button><button class="btn small" data-reset="${esc(code)}">처음 코드로</button></div><pre aria-live="polite">실행 결과가 여기에 나옵니다.</pre>${answer ? `<details><summary>예측하고 나서 확인하기</summary><div class="answer">${esc(answer)}</div></details>` : ''}</div>`;
  }
  const practiceHtml = p => `<h4${p.code && !p.title.startsWith('골라 하기') ? ' data-spot="code"' : ''}>${esc(p.title)}</h4><ol class="more">${p.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${p.code ? `<pre class="show">${esc(p.code)}</pre>` : ''}<details><summary>해 보고 나서 확인하기</summary><div class="answer">${esc(p.answer)}</div></details>`;
  const wiring = `<h4>회로 연결 (라즈베리 파이 4)</h4><div class="table-wrap"><table><tr><th>장치</th><th>연결할 곳</th><th>보드의 핀 위치</th><th>코드에 쓰는 번호</th></tr><tr><td rowspan="3">인체 감지 센서</td><td>VCC (전원) → 5V</td><td>4번</td><td>없음</td></tr><tr><td>GND (접지) → GND</td><td>20번</td><td>없음</td></tr><tr><td>OUT (신호) → GPIO 17</td><td>11번</td><td><b>17</b></td></tr><tr><td rowspan="2">LED</td><td>긴 다리(+) → 저항 220Ω → GPIO 18</td><td>12번</td><td><b>18</b></td></tr><tr><td>짧은 다리(-) → GND</td><td>14번</td><td>없음</td></tr></table></div><p>보드의 핀 위치는 1~40번으로 세는 자리이고, 코드에는 GPIO 번호를 씁니다. 전선은 전원을 끄고 꽂습니다.</p><h4>교과서 코드와 견주기</h4><div class="table-wrap"><table><tr><th>하는 일</th><th>교과서 (ESP32)</th><th>우리 수업 (라즈베리 파이)</th></tr><tr><td>준비</td><td><code>from machine import Pin</code></td><td><code>from gpiozero import LED, MotionSensor</code></td></tr><tr><td>LED는 출력</td><td><code>LED = Pin(2, Pin.OUT)</code></td><td><code>led = LED(18)</code></td></tr><tr><td>센서는 입력</td><td><code>PIR = Pin(13, Pin.IN)</code></td><td><code>pir = MotionSensor(17)</code></td></tr><tr><td>센서값 읽기</td><td><code>PIR.value()</code></td><td><code>pir.value</code></td></tr><tr><td>켜기, 끄기</td><td><code>LED.value(1)</code>, <code>LED.value(0)</code></td><td><code>led.on()</code>, <code>led.off()</code></td></tr></table></div>`;

  // 센서와 보드를 쓰는 차시(l.hardware)에서 함께 여는 실습 사이트. 전원과 신호를 나누어 보는 설명을 우리 회로에 맞게 옮겼다.
  const LAB_SITE = 'https://shinukhang.github.io/hardware-convergence-lab/';
  const LAB_LINKS = [['index.html#signal-flow', '전기와 신호의 흐름'], ['index.html#wiring', '배선과 핀 연결표'], ['index.html#code-secrets', '거리와 화면 좌표 시뮬레이터'], ['index.html#troubleshooting', '오류 해결']];
  const hardware = (text, links = LAB_LINKS) => `<h4>하드웨어 실습 자료</h4><p>${esc(text)}</p><div class="row">${links.map(([h, t], i) => `<a class="btn${i ? '' : ' primary'} small" href="${LAB_SITE}${h}" target="_blank" rel="noopener">${t}</a>`).join('')}</div>`;
  const paths = `<h4>전기의 길과 신호의 길 나누어 보기</h4><div class="table-wrap"><table><tr><th>장치</th><th>전기의 길 (나갔다가 돌아온다)</th><th>신호의 방향</th></tr><tr><td>인체 감지 센서</td><td>5V → 센서 → GND</td><td>센서 → 라즈베리 파이 (GPIO 17, 입력)</td></tr><tr><td>LED</td><td>GPIO 18 → 저항 → LED → GND</td><td>라즈베리 파이 → LED (GPIO 18, 출력)</td></tr></table></div>`;

  function body(id) {
    const l = L[id];
    return `<p class="question">${esc(l.question)}</p>
      <ul class="goals">${l.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
      <h4 data-spot="concept">${esc(l.conceptTitle || '핵심 정리')}</h4><div class="concepts">${l.concepts.map(([t, p]) => `<div><strong>${esc(t)}</strong><p>${esc(p)}</p></div>`).join('')}</div>
      ${(l.tables || []).map(([t, h, r]) => `<h4>${esc(t)}</h4><div class="table-wrap"><table><tr>${h.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${r.map(x => `<tr>${x.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`).join('')}
      ${l.cases ? `<h4>사례로 따져 보기</h4><div class="table-wrap"><table><tr><th>사례</th><th>얻는 것</th><th>내주는 것</th><th>대처 방안</th></tr>${l.cases.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>` : ''}
      ${l.wiring ? wiring + paths : ''}${l.hardware ? hardware(l.hardware, l.hardwareLinks) : ''}
      ${l.guides ? `<h4>따라 하기</h4><div class="guides">${l.guides.map(([t, s, n]) => `<div><strong>${esc(t)}</strong><ol>${s.map(x => `<li>${esc(x)}</li>`).join('')}</ol><p>${esc(n)}</p></div>`).join('')}</div>` : ''}
      ${(l.labs || []).map(k => `<div data-lab="${k}" data-spot="labs"></div>`).join('')}
      ${l.practice ? practiceHtml(l.practice) : ''}
      ${l.code ? `<h4 data-spot="code">코드 실습</h4>${l.code.map(runner).join('')}` : ''}
      ${l.colab ? `<h4>${esc(l.colab[0])}</h4><p>${esc(l.colab[1])}</p><div class="row"><a class="btn primary small" href="https://colab.research.google.com/github/ShinUkhang/edu-portal-2027/blob/main/aimath/${l.colab[2]}" target="_blank" rel="noopener">코랩에서 열기</a><a class="btn small" href="${l.colab[2]}" download>노트북 내려받기</a></div>` : ''}
      <h4 data-spot="check">검증과 확인</h4>${claimHtml(l.claim)}${l.quiz.map((q, i) => quizHtml(q, id + ':' + i)).join('')}
      <div class="tip"><b>교사용 메모</b><br>${esc(l.tip)}</div>`;
  }

  function render(id) {
    const block = D.blocks[id], x = block || L[id];
    const ids = PYTHON.includes(id) ? PYTHON : DEEP.includes(id) ? DEEP : BLOCKS, at = ids.indexOf(id);
    const move = (k, text) => k ? `<button class="btn small" data-go="${k}">${text}</button>` : '';
    document.querySelectorAll('[data-lesson-nav]').forEach(n => n.innerHTML = move(ids[at - 1], '이전 차시') + '<button class="btn small" data-go="">목차</button>' + move(ids[at + 1], '다음 차시'));
    const std = block ? [...new Set(block.parts.flatMap(p => L[p].std))] : x.std;
    $('#panel').innerHTML = `<div class="panel-top"><div><div class="kicker">${block ? `${x.py ? `파이썬 ${x.py}` : x.deep ? `인공지능 심화 ${x.deep}` : x.project ? esc(x.project) : `챕터 ${x.chapter}`} · ${x.task ? '수행평가 ' : ''}${x.hours.length === 1 ? '1시간(50분)' : '2시간(100분)'}` : `파이썬 ${x.no}차시 · 50분`} · ${x.deep ? '' : '교과서 '}${esc(x.pages)}</div><h3>${esc(x.title)}</h3>${std.length ? `<p class="part-meta">성취기준 ${std.join(', ')}</p>` : ''}</div></div><nav class="spots no-print" aria-label="이 수업에서 바로 가기"></nav>` +
      (block
        ? `<div class="hours${x.hours.length === 1 ? ' one' : ''}">${x.hours.map(([t, s]) => `<div class="hour"><h5>${esc(t)}</h5><ol>${s.map(([m, d]) => `<li><b>${m}</b><span>${esc(d)}</span></li>`).join('')}</ol></div>`).join('')}</div>${x.parts.map(p => `<section class="part" id="part-${p}"><h3>${esc(L[p].title)}</h3><p class="part-meta">${esc(L[p].pages)} · 생각하는 원리: ${esc(L[p].thinking)}</p>${body(p)}</section>`).join('')}<section class="part">${moreHtml(x.more)}${x.link ? `<h4>더 깊이 배우기 (인공지능 심화)</h4><div class="row">${x.link.map(k => `<button class="btn small" data-go="${k}">${esc(D.blocks[k].title)}</button>`).join('')}</div>` : ''}</section>`
        : `<div class="hours one"><div class="hour wide"><h5>50분 수업 흐름</h5><ol>${x.timeline.map(([m, d]) => `<li><b>${m}</b><span>${esc(d)}</span></li>`).join('')}</ol></div></div>${body(id)}${moreHtml(x.more)}`);
    if (window.PUBLIC_DATA) $('#panel').insertAdjacentHTML('beforeend', window.PUBLIC_DATA.html(id, 'tip'));
    document.querySelectorAll('[data-lab]').forEach(el => window.INFO_LABS[el.dataset.lab](el));
    // 화면에 붙어 다니는 바로 가기. 같은 것이 여러 개면 누를 때마다 다음 것으로 간다.
    const count = k => document.querySelectorAll(`#panel [data-spot=${k}]`).length;
    $('.spots').innerHTML = `<button class="btn small" data-jump="top">수업 흐름</button>` + SPOTS.filter(([k]) => count(k)).map(([k, name]) => `<button class="btn small" data-jump="${k}">${name}${count(k) > 1 ? ` <small>${count(k)}</small>` : ''}</button>`).join('') + `<a class="btn primary small" href="worksheet.html?id=${id}">활동지</a>`;
  }
  const SPOTS = [['concept', '핵심 정리'], ['labs', '실험실'], ['code', '코드'], ['check', '확인 문제'], ['public', '공공데이터']];
  function jump(kind, first) {
    if (kind === 'top') return window.scrollTo({ top: 0, behavior: 'instant' });
    const line = $('.spots').getBoundingClientRect().height + ($('.navbar').getBoundingClientRect().bottom > 0 ? $('.navbar').offsetHeight : 0) + 12;
    const all = [...document.querySelectorAll(`#panel [data-spot=${kind}]`)], y = el => el.getBoundingClientRect().top - line;
    const el = first ? all[0] : all.find(e => y(e) > 8) || all[0];
    if (el) window.scrollTo({ top: window.scrollY + y(el), behavior: 'instant' });
  }
  // 주소의 # 뒤를 보고 목차, 차시, 운영표, 원리 가운데 하나만 보여 준다.
  function route() {
    // #b2/code처럼 쓰면 그 수업의 코드로 바로 간다.
    const [h, spot] = location.hash.slice(1).split('/'), owner = Object.keys(D.blocks).find(k => D.blocks[k].parts.includes(h));
    const id = isBlock(h) || PYTHON.includes(h) ? h : owner;
    const view = id ? 'lesson' : h === 'plan' || h === 'thinking' ? h : 'toc';
    document.querySelectorAll('[data-view]').forEach(s => s.hidden = s.dataset.view !== view);
    if (id) render(id);
    const part = owner && document.getElementById('part-' + h);
    if (part) part.scrollIntoView({ behavior: 'instant' }); else window.scrollTo({ top: 0, behavior: 'instant' });
    if (id && spot) jump(spot, !part);
  }
  // ---------- 고정 영역 ----------
  const cell = (id, text) => id ? `<button class="linkish" data-go="${id}">${esc(text)}</button>` : esc(text);
  const links = id => {
    const parts = (isBlock(id) ? D.blocks[id].parts : [id]).map(p => L[p]);
    return `<div class="go"><a class="btn primary small" href="#${id}">수업 열기</a>${parts.some(l => (l.labs || []).length) ? `<a class="btn small" href="#${id}/labs">실험실</a>` : ''}${parts.some(l => l.code || (l.practice && l.practice.code)) ? `<a class="btn small" href="#${id}/code">코드</a>` : ''}<a class="btn small" href="worksheet.html?id=${id}">활동지</a></div>`;
  };
  const item = (id, no, title, meta) => `<li><button data-go="${id}"><b>${no}</b><span>${esc(title)}<small>${esc(meta)}</small></span></button>${links(id)}</li>`;
  // D.course가 있는 과목(인공지능 수학)은 계획표에서 목차와 운영표를 만든다. 아직 자료가 없는 묶음은 누를 수 없게 둔다.
  function courseTables({ plan, weeks, projects = [] }) {
    const wait = (no, title, meta) => `<li><button disabled><b>${no}</b><span>${esc(title)}<small>${esc(meta)} · 준비 중</small></span></button></li>`;
    const find = k => plan.find(p => p.id === k);
    $('#weeks').innerHTML = '<tr><th>주</th><th>수업 (3시간)</th></tr>' + weeks.map((w, i) => `<tr><td>${i + 1}주</td><td>${w.map(([k, h]) => { const p = find(k); return p ? `<b>${p.no}</b> ${cell(D.blocks[k] && k, p.title)} <small>${h} · ${p.pages}</small>` : `<b>${esc(k)}</b> <small>${h}</small>`; }).join('<br>')}</td></tr>`).join('');
    const unit = u => `<h3>${u}단원</h3><ol>${plan.filter(p => p.no[0] === u).map(p => (D.blocks[p.id] ? item(p.id, p.no, p.title, `${p.time || '2시간'} · ${p.pages}`) : wait(p.no, p.title, `${p.time || '2시간'} · ${p.pages}`))).join('')}${testItem('am' + ('ⅠⅡⅢⅣⅤ'.indexOf(u) + 1))}</ol>`;
    $('#toc').innerHTML = `<div>${['Ⅰ', 'Ⅱ', 'Ⅲ'].map(unit).join('')}</div><div>${['Ⅳ', 'Ⅴ'].map(unit).join('')}${projects.map(p => `<h3>${esc(p.title)}</h3><ol>${p.items.map(([k, no]) => item(k, no, D.blocks[k].title, `2시간 · 교과서 ${D.blocks[k].pages}`)).join('')}</ol>`).join('')}</div>`;
  }
  // 단원 마무리 시험(data-test*.js)이 있는 단원은 목차 끝에 붙인다. id는 u1(정보), am1(인공지능 수학)처럼 쓴다.
  const testItem = id => { const t = (window.UNIT_TESTS || {})[id]; return t ? `<li class="t-item"><b>마무리</b><span>${esc(t.title)}<small>${t.q.length}문항 · 약 ${t.minutes}분 · ${esc(t.book)}</small></span><div class="go"><a class="btn primary small" href="../info/test.html?id=${id}">시험 보기</a></div></li>` : ''; };
  function infoTables() {
  $('#weeks').innerHTML = `<tr><th>주</th><th>진도 (2시간)</th><th>파이썬 (1시간)</th></tr>` + D.progressWeeks.map((w, i) => { const [pt, pp, pid] = D.pythonHours[i]; return `<tr><td>${i + 1}주</td><td>${Array.isArray(w) ? w.map(([k, h]) => `<b>${D.blocks[k].chapter}</b> ${cell(k, D.blocks[k].title)} <small>${h} · ${D.blocks[k].pages}</small>`).join('<br>') : `<b>평가</b> ${esc(w)}`}</td><td>${cell(pid, pt)} <small>${pp}</small></td></tr>`; }).join('') +
    `<tr><th colspan="3">수행평가 · 시행 날짜와 시간은 학교 평가 계획에 맞춰 따로 정합니다</th></tr>` + BLOCKS.filter(k => D.blocks[k].task).map(k => `<tr><td>수행</td><td><b>${D.blocks[k].chapter}</b> ${cell(k, D.blocks[k].title)} <small>2시간 · ${D.blocks[k].pages}</small></td><td>권장 시기: ${D.blocks[k].task}</td></tr>`).join('');
  const units = [...new Set(BLOCKS.map(k => D.blocks[k].chapter[0]))];
  $('#toc').innerHTML = `<div><h3>진도 · 주 2시간</h3>${units.map(u => `<h4>${u}단원</h4><ol>${BLOCKS.filter(k => D.blocks[k].chapter[0] === u).map(k => item(k, D.blocks[k].chapter, D.blocks[k].title, `${D.blocks[k].task ? '수행평가 ' : ''}2시간 · ${D.blocks[k].pages}`)).join('')}${testItem('u' + u)}</ol>`).join('')}</div>
    <div><h3>파이썬 · 주 1시간</h3><h4>3단원</h4><ol>${PYTHON.map(k => D.blocks[k] ? item(k, D.blocks[k].py, D.blocks[k].title, `2시간 · ${D.blocks[k].pages}`) : item(k, `${L[k].no}차시`, L[k].title, `1시간 · ${L[k].pages}`)).join('')}</ol><h3>인공지능 심화 · 골라 쓰기</h3><ol>${DEEP.map(k => item(k, `심화 ${D.blocks[k].deep}`, D.blocks[k].title, '2시간 · ' + D.blocks[k].pages)).join('')}</ol></div>`;
  }
  if (D.course) courseTables(D.course); else infoTables();
  $('#principles').innerHTML = D.principles.map(([t, p, w]) => `<div><h3>${esc(t)}</h3><p>${esc(p)}</p><small>${esc(w)}</small></div>`).join('');

  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if ('jump' in t.dataset && t.closest('.spots')) jump(t.dataset.jump);
    else if ('go' in t.dataset && !t.closest('.lab')) location.hash = t.dataset.go;
    else if ('run' in t.dataset) runCode(t.closest('.runner'));
    else if ('reset' in t.dataset && t.closest('.runner')) t.closest('.runner').querySelector('textarea').value = t.dataset.reset;
    else if (t.closest('[data-quiz]')) {
      const box = t.closest('[data-quiz]'), [id, i] = box.dataset.quiz.split(':'), q = L[id].quiz[i], ok = +t.dataset.o === q.a;
      box.querySelectorAll('button').forEach(b => b.classList.remove('ok', 'no'));
      t.classList.add(ok ? 'ok' : 'no');
      box.lastElementChild.innerHTML = `<div class="answer">${ok ? '맞았습니다. ' + esc(q.e) : '다시 생각해 보세요.'}</div>`;
    } else if (t.id === 'teacher') { const on = document.body.classList.toggle('teacher'); t.setAttribute('aria-pressed', on); t.textContent = on ? '교사용 메모 숨기기' : '교사용 메모 보기'; }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || e.shiftKey || !e.target.matches('.runner textarea')) return;
    e.preventDefault(); e.target.setRangeText('    ', e.target.selectionStart, e.target.selectionEnd, 'end');
  });
  window.addEventListener('hashchange', route);
  route();
})();
