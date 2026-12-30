// 활동지 화면. 정보(info)와 인공지능 수학(aimath)의 worksheet.html이 함께 쓴다.
(() => {
  const D = window.INFO, asked = new URLSearchParams(location.search).get('id');
  const id = D.blocks[asked] || (D.lessons[asked] && D.lessons[asked].track === '파이썬') ? asked : Object.keys(D.blocks)[0];
  const block = D.blocks[id], x = block || D.lessons[id], parts = block ? block.parts : [id];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lines = n => '<div class="line"></div>'.repeat(n);
  const el = document.getElementById('sheet'), key = document.getElementById('key');
  document.getElementById('back').href = 'index.html#' + id;
  const head = block ? `${block.deep ? `인공지능 심화 ${block.deep}` : `${D.course ? D.course.name : '정보'} ${block.chapter}`} · ${block.title}` : `파이썬 ${x.no}차시 · ${x.title}`;
  document.title = head + ' 활동지';
  const draw = () => {
    const k = key.checked; let n = 0;
    // 활동지 문항: [질문, 답, 줄 수, 상자 글자, [[그림 파일, 이름, 그림 설명], …]]
    const q = (text, ans, rows, code, pics) => `<div class="q"><b>${++n}.</b> ${esc(text)}${pics ? `<div class="pics">${pics.map(([src, name, alt]) => `<figure><img src="${esc(src)}" alt="${esc(alt)}"><figcaption>${esc(name)}</figcaption></figure>`).join('')}</div>` : ''}${code ? `<pre>${esc(code)}</pre>` : ''}${k ? `<p class="key">${esc(ans)}</p>` : lines(rows)}</div>`;
    el.innerHTML = `<h1>${esc(head)}</h1><p>${x.deep ? '' : '교과서 '}${esc(x.pages)}</p><div class="who"><span>2학년 ____반 ____번</span><span>이름 ______________</span></div>` +
      parts.map(p => { const l = D.lessons[p];
        return `<h2>${block ? esc(l.title) + ' · ' : ''}${esc(l.question)}</h2>` +
          (l.code ? l.code.slice(0, 2).map(c => q(c[0] + ': ' + c[1], c[3], 2, c[2])).join('') : '') +
          l.sheet.map(s => q(...s)).join('') +
          q('다음 설명이 맞는지 판단하고 근거를 써 보자. "' + l.claim.text + '"', l.claim.answer, 3, l.claim.code || l.claim.show);
      }).join('') + `<h2>오늘 배운 생각하는 원리를 한 문장으로 써 보자.</h2>${lines(2)}`;
  };
  key.addEventListener('change', draw);
  document.getElementById('print').addEventListener('click', () => window.print());
  draw();
})();
