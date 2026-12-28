// 파이썬 15~17차시 실험실 — labs.js 다음에 불러온다.
(() => {
  const { box, say } = window.INFO_LABS.helpers;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const quote = s => `'${s.replace(/\n/g, '\\n')}'`;

  // ---------- 파일 열어 보기 ----------
  // 파일의 상태: text 저장된 내용, at 읽을 위치, mode 열린 모드(닫혀 있으면 null)
  function fileStep(s, act, arg) {
    const f = { ...s };
    if (act === 'open') {
      if (f.mode) return [s, '이미 열려 있습니다. 먼저 닫으세요.', 'bad'];
      f.mode = arg; f.at = 0;
      if (arg === 'w') { const had = f.text; f.text = ''; return [f, had ? '쓰기로 열었습니다. 들어 있던 내용이 여는 순간 모두 지워졌습니다.' : '쓰기로 열었습니다.', had ? 'bad' : '']; }
      if (arg === 'a') return [f, '추가로 열었습니다. 있던 내용은 그대로 있고, 쓰면 맨 뒤에 붙습니다.', ''];
      return [f, '읽기로 열었습니다. 읽을 위치는 맨 앞입니다.', ''];
    }
    if (act === 'close') { if (!f.mode) return [s, '이미 닫혀 있습니다.', 'bad']; f.mode = null; return [f, '닫았습니다. 쓴 내용이 안전하게 저장되었습니다.', 'good']; }
    if (!f.mode) return [s, '닫힌 파일입니다. 먼저 open()으로 여세요.', 'bad'];
    if (act === 'write') {
      if (f.mode === 'r') return [s, '오류: 읽기로 연 파일에는 쓸 수 없습니다.', 'bad'];
      f.text += arg; return [f, `${quote(arg)}을(를) 썼습니다.` + (arg.endsWith('\n') ? '' : ' 줄 바꿈이 없어서 다음 내용이 바로 옆에 붙습니다.'), ''];
    }
    if (f.mode !== 'r') return [s, '오류: 쓰기나 추가로 연 파일은 읽을 수 없습니다.', 'bad'];
    const rest = f.text.slice(f.at);
    if (act === 'read') { f.at = f.text.length; return [f, `돌려준 값: ${quote(rest)}` + (rest ? '' : '\n끝까지 읽은 뒤라 남은 것이 없습니다.'), '']; }
    if (act === 'readline') { const n = rest.indexOf('\n'), line = n < 0 ? rest : rest.slice(0, n + 1); f.at += line.length; return [f, `돌려준 값: ${quote(line)}` + (line ? '\n읽을 위치가 다음 줄로 옮겨 갔습니다.' : '\n끝까지 읽은 뒤라 남은 것이 없습니다.'), '']; }
    f.at = f.text.length; return [f, `돌려준 값: [${(rest.match(/[^\n]*\n|[^\n]+$/g) || []).map(quote).join(', ')}]`, ''];
  }
  function filebox(el) {
    const FIRST = { text: '사과\n우유\n', at: 0, mode: null };
    const $ = box(el, '파일 열고 읽고 쓰기', '장보기.txt에 두 줄이 저장되어 있습니다. 내용을 지우지 않고 "빵"을 더한 뒤, 다시 열어 한 줄씩 읽어 보세요.',
      `<div class="row"><b>열기</b><button class="btn small" data-open="r">open(…, 'r') 읽기</button><button class="btn small" data-open="w">open(…, 'w') 쓰기</button><button class="btn small" data-open="a">open(…, 'a') 추가</button><button class="btn small" data-act="close">close() 닫기</button></div>
       <div class="row"><b>읽기</b><button class="btn small" data-act="read">read()</button><button class="btn small" data-act="readline">readline()</button><button class="btn small" data-act="readlines">readlines()</button></div>
       <div class="row"><b>쓰기</b><label>내용 <input data-t value="빵" maxlength="12" size="8"></label><label><input type="checkbox" data-nl checked> 끝에 \\n 넣기</label><button class="btn small" data-act="write">write()</button><button class="btn small" data-again>처음으로</button></div>
       <p data-state></p><div class="v-cells" data-file aria-label="파일에 저장된 글자"></div><div class="out" data-o aria-live="polite"></div>`);
    let s;
    const draw = () => {
      $('[data-state]').innerHTML = `장보기.txt: <b>${s.mode ? { r: '읽기로 열림', w: '쓰기로 열림', a: '추가로 열림' }[s.mode] : '닫힘'}</b>`;
      $('[data-file]').innerHTML = [...s.text].map((c, i) => `<span class="${s.mode === 'r' && i < s.at ? 'gone' : s.mode === 'r' && i === s.at ? 'open' : ''}"><small>${s.mode === 'r' && i === s.at ? '여기부터' : ''}</small>${c === '\n' ? '\\n' : esc(c)}</span>`).join('') || '(빈 파일)';
    };
    const start = () => { s = { ...FIRST }; draw(); say($('[data-o]'), '파일을 어떤 모드로 열어야 할까요?'); };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if ('again' in b.dataset) return start();
      const act = b.dataset.open ? 'open' : b.dataset.act;
      const [next, msg, kind] = fileStep(s, act, b.dataset.open || $('[data-t]').value + ($('[data-nl]').checked ? '\n' : ''));
      s = next; draw(); say($('[data-o]'), msg, kind);
    });
    start();
  }

  // ---------- 설계도 하나로 여러 개 만들기 ----------
  function objects(el) {
    const NAMES = ['가온', '나래', '다솜', '라온'], VARS = 'abcd';
    const $ = box(el, '설계도 하나, 물병 여러 개', '클래스는 설계도이고, 단추를 누를 때마다 새 객체가 생깁니다. 한 객체의 메소드를 불러도 다른 객체는 그대로인지 살펴보세요.',
      `<pre class="show">class Bottle:
    def __init__(self, owner, amount):
        self.owner = owner
        self.amount = amount

    def drink(self, ml):
        self.amount = self.amount - ml

    def fill(self):
        self.amount = 500</pre>
       <div class="row"><label>물의 양 <select data-m><option>500</option><option>400</option><option>300</option></select> mL</label><button class="btn primary small" data-new>새 물병 만들기</button><button class="btn small" data-again>모두 지우기</button></div><div class="u-cards" data-c></div><div class="out" data-o aria-live="polite"></div>`);
    let list;
    const draw = (hot = -1) => { $('[data-c]').innerHTML = list.map((o, i) => `<div style="${i === hot ? 'border-color:#2563eb;background:#eff6ff' : ''}"><b style="min-height:0">${VARS[i]}</b><span>owner: ${o.owner}<br>amount: ${o.amount}</span><meter min="0" max="500" value="${o.amount}" aria-label="${VARS[i]}의 물 ${o.amount}mL" style="width:100%"></meter><button class="btn small" data-drink="${i}">${VARS[i]}.drink(100)</button><button class="btn small" data-fill="${i}">${VARS[i]}.fill()</button></div>`).join(''); };
    const start = () => { list = []; draw(); say($('[data-o]'), '아직 설계도만 있고 물병은 하나도 없습니다.'); };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if ('again' in b.dataset) return start();
      if ('new' in b.dataset) {
        const i = list.length; if (i === NAMES.length) return say($('[data-o]'), '실험실에서는 네 개까지 만듭니다. 설계도만 있으면 몇 개든 만들 수 있습니다.', 'bad');
        list.push({ owner: NAMES[i], amount: +$('[data-m]').value }); draw(i);
        return say($('[data-o]'), `${VARS[i]} = Bottle('${NAMES[i]}', ${list[i].amount})\n__init__이 저절로 불리고, 이때 self는 새로 만든 ${VARS[i]}입니다.`, 'good');
      }
      const drink = 'drink' in b.dataset, i = +(drink ? b.dataset.drink : b.dataset.fill), o = list[i];
      if (drink && o.amount < 100) return say($('[data-o]'), `남은 물이 ${o.amount}mL입니다. 위의 설계도대로라면 0보다 작아집니다. drink()에 어떤 조건을 넣어야 할까요?`, 'bad');
      o.amount = drink ? o.amount - 100 : 500; draw(i);
      say($('[data-o]'), `${VARS[i]}.${drink ? 'drink(100)' : 'fill()'}\n이번에 self는 ${VARS[i]}입니다. ${VARS[i]}.amount만 ${o.amount}(으)로 바뀌었습니다.`);
    });
    start();
  }

  // ---------- 숫자 야구 ----------
  const judge = (secret, guess) => { let s = 0, b = 0; for (let i = 0; i < 3; i++) if (guess[i] === secret[i]) s++; else if (secret.includes(guess[i])) b++; return [s, b]; };
  const pick = () => { const d = [...'0123456789'], out = []; while (out.length < 3) out.push(d.splice(Math.floor(Math.random() * d.length), 1)[0]); return out.join(''); };
  const ALL = []; for (let i = 0; i < 1000; i++) { const t = String(i).padStart(3, '0'); if (new Set(t).size === 3) ALL.push(t); }
  function baseball(el) {
    const $ = box(el, '숫자 야구', '0부터 9까지 가운데 서로 다른 숫자 3개가 숨어 있습니다. 자리까지 맞으면 스트라이크, 숫자만 맞으면 볼입니다. 먼저 판정 연습을 세 번 하고 게임을 시작하세요.',
      `<h5>① 판정 연습</h5><p>정답 <b data-ps></b> · 추측 <b data-pg></b></p><div class="row"><label>스트라이크 <select data-s>${[0, 1, 2, 3].map(n => `<option>${n}</option>`).join('')}</select></label><label>볼 <select data-b>${[0, 1, 2, 3].map(n => `<option>${n}</option>`).join('')}</select></label><button class="btn small" data-check>판정하기</button><button class="btn small" data-next>다른 문제</button></div><div class="out" data-po aria-live="polite"></div>
       <h5>② 게임</h5><form class="row" data-form><label>추측 <input data-t inputmode="numeric" maxlength="3" size="5" autocomplete="off" placeholder="예: 357"></label><button class="btn primary small">던지기</button><button type="button" class="btn small" data-new>새 게임</button><label><input type="checkbox" data-hint> 남은 후보 수 보기</label></form>
       <div class="table-wrap"><table data-h></table></div><div class="out" data-o aria-live="polite"></div>`);
    let ps, pg, secret, log, left, over;
    // 연습 문제는 맞는 숫자가 하나 이상 있게 고른다.
    const practice = () => { do { ps = pick(); pg = pick(); } while (!judge(ps, pg).some(Boolean) || ps === pg); $('[data-ps]').textContent = [...ps].join(' '); $('[data-pg]').textContent = [...pg].join(' '); $('[data-s]').value = $('[data-b]').value = '0'; say($('[data-po]'), '자리가 같은 숫자부터 찾아보세요.'); };
    const draw = () => { $('[data-h]').innerHTML = `<tr><th>번째</th><th>추측</th><th>결과</th>${$('[data-hint]').checked ? '<th>남은 후보</th>' : ''}</tr>` + log.map(([g, s, b, n], i) => `<tr><td>${i + 1}</td><td>${g}</td><td>${s} 스트라이크 ${b} 볼</td>${$('[data-hint]').checked ? `<td>${n}개</td>` : ''}</tr>`).join(''); };
    const start = () => { secret = pick(); log = []; left = ALL; over = false; draw(); say($('[data-o]'), `가능한 정답은 모두 ${ALL.length}개입니다. 첫 숫자를 던지세요.`); };
    $('[data-check]').addEventListener('click', () => {
      const [s, b] = judge(ps, pg), ok = +$('[data-s]').value === s && +$('[data-b]').value === b;
      say($('[data-po]'), ok ? `맞았습니다. ${s} 스트라이크 ${b} 볼입니다.` : +$('[data-s]').value !== s ? '스트라이크 수가 다릅니다. 같은 자리끼리 하나씩 견주어 보세요.' : '볼 수가 다릅니다. 스트라이크로 센 숫자는 볼로 다시 세지 않습니다.', ok ? 'good' : 'bad');
    });
    $('[data-next]').addEventListener('click', practice);
    $('[data-new]').addEventListener('click', start);
    $('[data-hint]').addEventListener('change', draw);
    $('[data-form]').addEventListener('submit', e => {
      e.preventDefault(); const g = $('[data-t]').value.trim();
      if (over) return say($('[data-o]'), '끝난 게임입니다. 새 게임을 누르세요.', 'bad');
      if (!/^\d{3}$/.test(g) || new Set(g).size < 3) return say($('[data-o]'), '서로 다른 숫자 3개를 붙여서 쓰세요. 이 추측은 횟수에 넣지 않습니다.', 'bad');
      const [s, b] = judge(secret, g); left = left.filter(c => { const r = judge(c, g); return r[0] === s && r[1] === b; });
      log.push([g, s, b, left.length]); $('[data-t]').value = ''; $('[data-t]').focus(); draw();
      if (s === 3) { over = true; return say($('[data-o]'), `${log.length}번 만에 맞혔습니다! 어떤 추측이 후보를 가장 많이 줄였나요?`, 'good'); }
      say($('[data-o]'), s + b === 0 ? '하나도 없습니다. 숫자 3개를 한꺼번에 버릴 수 있으니 좋은 단서입니다.' : `${s} 스트라이크 ${b} 볼. 지금까지의 결과와 모두 맞는 숫자를 골라 보세요.`);
    });
    practice(); start();
  }

  Object.assign(window.INFO_LABS, { filebox, objects, baseball, testPy4: { fileStep, judge, ALL } });
})();
