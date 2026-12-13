/* schola365 — 학급운영 ①: 학생 정보 · 상담일지 · 교우관계 (+ 학급운영 공통 도구)
   버전: 1.4.2 · 제작자: 김동규 (kukule12@gmail.com) · © 2026 김동규. All rights reserved. */
const RoomKit = (() => {
  const { icon, esc } = App;
  const byNo = (a, b) => (+a.no || 999) - (+b.no || 999) || String(a.name).localeCompare(String(b.name), 'ko');
  const students = () => Store.list('students', byNo);
  const sName = id => { const s = Store.get('students', id); return s ? s.name : '(지운 학생)'; };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const fmtD = s => { if (!s) return ''; const d = new Date(s + 'T00:00'); return isNaN(d) ? s : `${d.getMonth() + 1}월 ${d.getDate()}일 (${'일월화수목금토'[d.getDay()]})`; };
  const fmtDY = s => { if (!s) return ''; const d = new Date(s + 'T00:00'); return isNaN(d) ? s : `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`; };
  const initial = n => { n = String(n || '?').trim(); return n.length >= 3 ? n.slice(-2) : n; };   // 성을 빼고 이름 두 글자
  function avatar(s, size = 'md') {
    return `<span class="av ${size}" ${s && s.photoId ? `data-photo="${s.photoId}"` : ''}>${s && s.photoId ? '' : esc(s ? initial(s.name) : '?')}</span>`;
  }
  async function hydrate(root) {
    for (const el of root.querySelectorAll('[data-photo]')) { const u = await Store.photo(el.dataset.photo); if (u) { el.style.backgroundImage = `url("${u}")`; el.classList.add('ph'); } }
  }
  function needStudents(el, c, what = '이 도구') {
    if (students().length) return false;
    el.innerHTML = `<section class="tile"><div class="empty col" style="justify-items:center;gap:.8rem"><span class="h2-ic" style="width:3.4rem;height:3.4rem;border-radius:16px">${icon('id')}</span><b style="color:var(--text);font-size:1.05rem">학생 정보가 필요해요</b><button class="btn acc" data-go="students">${icon('id')}학생 정보로 가기</button></div></section>`;
    return true;
  }
  const studentOpts = (sel, withAll) => (withAll ? `<option value="">${withAll}</option>` : '') + students().map(s => `<option value="${s.id}"${s.id === sel ? ' selected' : ''}>${esc((s.no ? s.no + '. ' : '') + s.name)}</option>`).join('');
  function printHTML(title, body) {
    const html = `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>${esc(title)}</title><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><style>
      body{font-family:"Pretendard Variable",Pretendard,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#111;margin:18mm 16mm;word-break:keep-all;line-height:1.6}
      h1{font-size:20pt;margin:0 0 4mm}h2{font-size:13pt;margin:6mm 0 2mm}table{border-collapse:collapse;width:100%;font-size:10.5pt}th,td{border:1px solid #999;padding:2mm 2.5mm;text-align:left;vertical-align:top}th{background:#f2f2f2}
      .muted{color:#666}.rec{border:1px solid #bbb;border-radius:3mm;padding:3mm 4mm;margin:0 0 3mm;break-inside:avoid}@page{size:A4;margin:0}</style></head><body>${body}<script>window.onload=()=>setTimeout(()=>window.print(),500)<\/script></body></html>`;
    // 인쇄용 페이지를 따로 열어 인쇄 창을 띄움(팝업이 막히면 그 자리에서 내려받기)
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const w = window.open(url, '_blank'); if (!w) { App.toast('팝업이 막혀 있어 인쇄용 파일로 내려받아요'); download(new Blob([html], { type: 'text/html;charset=utf-8' }), title + '.html'); }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  const download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
  return { students, sName, today, fmtD, fmtDY, avatar, hydrate, needStudents, studentOpts, printHTML, byNo, download };
})();

(() => {
  const { icon, esc } = App;
  const K = RoomKit;
  const tile = (title, ic, cls = '') => { const t = document.createElement('section'); t.className = 'tile ' + cls; t.innerHTML = `<div class="th"><h2 class="h2 grow"><span class="h2-ic">${icon(ic)}</span>${title}</h2></div>`; return t; };

  /* ── 1. 학생 정보 ── */
  App.add({ id: 'students', group: 'room', name: '학생 정보', sub: '명단·사진·연락처', icon: 'id', render(el, c) {
    const T = tile('우리 반 학생', 'id');
    T.querySelector('.th').insertAdjacentHTML('beforeend', `<button class="btn sm acc" data-add>${icon('plus')}학생 추가</button><button class="btn sm" data-bulk>${icon('list')}여러 명 한 번에</button><label class="btn sm">${icon('image')}사진 여러 장<input type="file" accept="image/*" multiple hidden data-ph></label>`);
    T.insertAdjacentHTML('beforeend', `<div class="row"><input class="inp sm" data-q placeholder="이름 찾기" style="max-width:16rem"><span class="muted sm grow" data-cnt></span></div><div class="st-grid" data-l></div>
      <p class="note">${icon('lock')}주민번호·건강 정보는 적지 마세요</p>`);
    let q = '';
    function paint() {
      const all = K.students(), list = all.filter(s => !q || s.name.includes(q));
      T.querySelector('[data-cnt]').textContent = all.length ? `${all.length}명 (남 ${all.filter(s => s.gender === '남').length} · 여 ${all.filter(s => s.gender === '여').length})` : '';
      T.querySelector('[data-l]').innerHTML = list.length ? list.map(s => `<button class="st-card" data-id="${s.id}">${K.avatar(s, 'lg')}<b>${esc(s.name)}</b><small>${s.no ? s.no + '번' : ''}${s.gender ? ' · ' + s.gender : ''}</small></button>`).join('')
        : `<div class="empty" style="grid-column:1/-1">${all.length ? '찾는 학생이 없어요' : '학생을 넣어 주세요'}</div>`;
      T.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => edit(b.dataset.id)));
      K.hydrate(T);
    }
    function edit(id) {
      const s = id ? Store.get('students', id) : { no: (K.students().reduce((m, x) => Math.max(m, +x.no || 0), 0) + 1), name: '', gender: '' };
      let photoId = s.photoId || '', newPhoto = null;
      const d = c.dialog(id ? s.name : '학생 추가', `
        <div class="row" style="gap:1rem;align-items:center"><span data-av>${K.avatar(s, 'xl')}</span><div class="col" style="gap:.4rem"><label class="btn sm">${icon('image')}사진 고르기<input type="file" accept="image/*" hidden id="sPh"></label>${photoId ? `<button class="btn sm ghost danger" id="sPhX">${icon('x')}사진 빼기</button>` : ''}</div></div>
        <div class="col" style="grid-template-columns:repeat(auto-fit,minmax(9rem,1fr))">
          <label class="fld"><span>번호</span><input class="inp" id="sNo" type="number" min="1" value="${esc(s.no || '')}"></label>
          <label class="fld"><span>이름</span><input class="inp" id="sNm" value="${esc(s.name || '')}"></label>
          <label class="fld"><span>성별</span><select class="inp" id="sG"><option value="">-</option><option${s.gender === '남' ? ' selected' : ''}>남</option><option${s.gender === '여' ? ' selected' : ''}>여</option></select></label>
          <label class="fld"><span>생일</span><input class="inp" id="sB" type="date" value="${esc(s.birth || '')}"></label>
          <label class="fld"><span>보호자</span><input class="inp" id="sP" value="${esc(s.parent || '')}" placeholder="어머니 김○○"></label>
          <label class="fld"><span>보호자 연락처</span><input class="inp" id="sT" type="tel" value="${esc(s.tel || '')}" placeholder="010-0000-0000"></label>
        </div>
        <label class="fld"><span>메모 (성격·특기·지도할 점)</span><textarea class="inp" id="sM" rows="4">${esc(s.memo || '')}</textarea></label>
        ${id ? `<div class="row"><button class="btn sm ghost" id="sCo">${icon('chat')}상담일지 보기</button><span class="grow"></span><button class="btn sm ghost danger" id="sDel">${icon('trash')}학생 지우기</button></div>` : ''}`,
        [['취소'], ['저장', () => {
          const name = document.getElementById('sNm').value.trim(); if (!name) { c.toast('이름을 적어 주세요'); return false; }
          Object.assign(s, { no: +document.getElementById('sNo').value || '', name, gender: document.getElementById('sG').value, birth: document.getElementById('sB').value, parent: document.getElementById('sP').value.trim(), tel: document.getElementById('sT').value.trim(), memo: document.getElementById('sM').value, photoId });
          Store.put('students', s); paint(); c.toast('저장했어요');
        }, 'acc']]);
      K.hydrate(d.el);
      document.getElementById('sPh').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; photoId = await Store.addPhoto(f); newPhoto = photoId; const av = d.el.querySelector('[data-av]'); av.innerHTML = K.avatar({ photoId, name: s.name }, 'xl'); K.hydrate(av); });
      const px = document.getElementById('sPhX'); if (px) px.addEventListener('click', () => { photoId = ''; d.el.querySelector('[data-av]').innerHTML = K.avatar({ name: s.name }, 'xl'); px.remove(); });
      if (id) {
        document.getElementById('sDel').addEventListener('click', () => c.dialog('학생 지우기', `<p>${esc(s.name)} 학생을 지울까요? 이 학생의 사진도 함께 지워져요. 상담일지는 남아요.</p>`, [['취소'], ['지우기', () => { Store.del('students', id); d.close(); paint(); }, 'acc']]));
        document.getElementById('sCo').addEventListener('click', () => { d.close(); c.S.set('counsel_f', id); c.go('counsel'); });
      }
    }
    T.querySelector('[data-add]').addEventListener('click', () => edit());
    T.querySelector('[data-q]').addEventListener('input', e => { q = e.target.value.trim(); paint(); });
    T.querySelector('[data-bulk]').addEventListener('click', () => {
      c.dialog('여러 명 한 번에 넣기', `<p class="desc">한 줄에 한 명씩 ‘번호 이름 성별’ 순서로 적거나, 엑셀에서 세 칸을 복사해 붙여 넣으세요. 번호와 성별은 없어도 돼요. 같은 번호가 있으면 이름·성별을 고쳐요.</p>
        <textarea class="inp" id="bk" rows="12" placeholder="1 김하늘 남&#10;2 이바다 여&#10;3 박나무"></textarea>`, [['취소'], ['넣기', () => {
          const rows = document.getElementById('bk').value.split('\n').map(l => l.trim()).filter(Boolean); let n = 0;
          const cur = K.students();
          rows.forEach((l, i) => {
            const p = l.split(/[\t,]+|\s+/).filter(Boolean); let no = '', name = '', g = '';
            p.forEach(x => { if (/^\d+$/.test(x) && !no) no = +x; else if (/^(남|여|남자|여자|M|F)$/i.test(x)) g = /^(여|여자|F)$/i.test(x) ? '여' : '남'; else if (!name) name = x.replace(/번$/, ''); });
            if (!name) return;
            const ex = no && cur.find(s => +s.no === no);
            Store.put('students', Object.assign(ex || {}, { no: no || (cur.length + i + 1), name, gender: g || (ex && ex.gender) || '' })); n++;
          });
          c.toast(n + '명을 넣었어요'); paint();
        }, 'acc']]);
    });
    T.querySelector('[data-ph]').addEventListener('change', async e => {
      const files = [...e.target.files]; let ok = 0, miss = [];
      for (const f of files) {
        const base = f.name.replace(/\.[^.]+$/, '').trim(), all = K.students();
        const num = (base.match(/^\d+/) || [])[0];
        const s = all.find(x => x.name && base.includes(x.name)) || (num && all.find(x => +x.no === +num));
        if (!s) { miss.push(f.name); continue; }
        s.photoId = await Store.addPhoto(f); Store.put('students', s); ok++;
      }
      paint(); c.toast(`${ok}장을 넣었어요${miss.length ? ` · ${miss.length}장은 학생을 못 찾았어요(파일 이름을 번호나 이름으로)` : ''}`); e.target.value = '';
    });
    T.insertAdjacentHTML('beforeend', `<p class="desc">‘사진 여러 장’은 파일 이름이 번호(예: 03.jpg)나 이름(예: 김하늘.jpg)이면 알아서 맞춰 넣어요. 사진은 작게 줄여서 저장해요.</p>`);
    el.append(T); paint();
  } });

  /* ── 2. 상담일지 ── */
  App.add({ id: 'counsel', group: 'room', name: '상담일지', sub: '학생·학부모 상담 기록', icon: 'chat', render(el, c) {
    if (K.needStudents(el, c, '상담일지')) return;
    let f = c.S.get('counsel_f', ''), q = '';
    const T = tile('상담 기록', 'chat');
    T.querySelector('.th').insertAdjacentHTML('beforeend', `<button class="btn sm acc" data-new>${icon('plus')}새 상담</button><button class="btn sm" data-pr>${icon('doc')}인쇄</button><button class="btn sm ghost" data-tx>${icon('down')}글 파일</button>`);
    T.insertAdjacentHTML('beforeend', `<div class="row"><select class="inp sm" data-f style="max-width:14rem">${K.studentOpts(f, '모든 학생')}</select><input class="inp sm" data-q placeholder="내용 찾기" style="max-width:14rem"><span class="muted sm grow" data-cnt></span></div><div class="recs" data-l></div>`);
    const list = () => Store.list('counsel', (a, b) => (b.date || '').localeCompare(a.date || '') || b.updatedAt - a.updatedAt).filter(r => (!f || r.sid === f) && (!q || [r.topic, r.body, r.next].join(' ').includes(q)));
    function paint() {
      const L = list(); T.querySelector('[data-cnt]').textContent = L.length + '건';
      T.querySelector('[data-l]').innerHTML = L.length ? L.map(r => { const s = Store.get('students', r.sid); return `<button class="rec" data-id="${r.id}">${K.avatar(s, 'sm')}<span class="grow" style="min-width:0"><span class="row" style="gap:.35rem"><b>${esc(r.sid ? K.sName(r.sid) : '학급 전체')}</b><span class="chip acc">${esc(r.who || '학생')}</span><span class="chip">${esc(r.how || '대면')}</span><span class="muted sm">${K.fmtD(r.date)}</span></span><span class="rec-t">${esc(r.topic || '')}</span><span class="rec-b">${esc(r.body || '')}</span></span></button>`; }).join('')
        : '<div class="empty">기록 없음</div>';
      T.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => edit(b.dataset.id)));
      K.hydrate(T);
    }
    function edit(id) {
      const r = id ? Store.get('counsel', id) : { date: K.today(), sid: f, who: '학생', how: '대면' };
      const sel = (name, opts, v) => `<select class="inp" id="${name}">${opts.map(o => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('')}</select>`;
      const d = c.dialog(id ? '상담 기록' : '새 상담', `
        <div class="col" style="grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr))">
          <label class="fld"><span>날짜</span><input class="inp" id="cD" type="date" value="${esc(r.date || '')}"></label>
          <label class="fld"><span>학생</span><select class="inp" id="cS">${K.studentOpts(r.sid, '학급 전체')}</select></label>
          <label class="fld"><span>상담한 사람</span>${sel('cW', ['학생', '학부모', '학생·학부모', '기타'], r.who)}</label>
          <label class="fld"><span>방법</span>${sel('cH', ['대면', '전화', '문자·메신저', '가정 방문'], r.how)}</label>
        </div>
        <label class="fld"><span>주제</span><input class="inp" id="cT" value="${esc(r.topic || '')}" placeholder="교우 관계, 학습 습관 등"></label>
        <label class="fld"><span>상담 내용</span><textarea class="inp" id="cB" rows="7">${esc(r.body || '')}</textarea></label>
        <label class="fld"><span>후속 조치 · 다음 약속</span><textarea class="inp" id="cN" rows="3">${esc(r.next || '')}</textarea></label>
        ${id ? `<div class="row"><span class="grow"></span><button class="btn sm ghost danger" id="cX">${icon('trash')}이 기록 지우기</button></div>` : ''}`,
        [['취소'], ['저장', () => {
          Object.assign(r, { date: document.getElementById('cD').value, sid: document.getElementById('cS').value, who: document.getElementById('cW').value, how: document.getElementById('cH').value, topic: document.getElementById('cT').value.trim(), body: document.getElementById('cB').value, next: document.getElementById('cN').value });
          if (!r.body.trim() && !r.topic) { c.toast('내용을 적어 주세요'); return false; }
          Store.put('counsel', r); paint(); c.toast('저장했어요');
        }, 'acc']]);
      if (id) document.getElementById('cX').addEventListener('click', () => c.dialog('기록 지우기', '<p>이 상담 기록을 지울까요?</p>', [['취소'], ['지우기', () => { Store.del('counsel', id); d.close(); paint(); }, 'acc']]));
    }
    const asText = () => list().slice().reverse().map(r => `[${K.fmtDY(r.date)}] ${r.sid ? K.sName(r.sid) : '학급 전체'} · ${r.who}/${r.how}${r.topic ? ' · ' + r.topic : ''}\n${r.body || ''}${r.next ? '\n후속: ' + r.next : ''}`).join('\n\n');
    T.querySelector('[data-new]').addEventListener('click', () => edit());
    T.querySelector('[data-f]').addEventListener('change', e => { f = e.target.value; c.S.set('counsel_f', f); paint(); });
    T.querySelector('[data-q]').addEventListener('input', e => { q = e.target.value.trim(); paint(); });
    T.querySelector('[data-tx]').addEventListener('click', () => K.download(new Blob([asText()], { type: 'text/plain;charset=utf-8' }), `상담일지${f ? '_' + K.sName(f) : ''}.txt`));
    T.querySelector('[data-pr]').addEventListener('click', () => { const s = Store.settings(); K.printHTML('상담일지', `<h1>상담일지${f ? ' — ' + esc(K.sName(f)) : ''}</h1><p class="muted">${esc([s.school, s.cls, s.teacher && '담임 ' + s.teacher].filter(Boolean).join(' · '))}</p>${list().slice().reverse().map(r => `<div class="rec"><b>${K.fmtDY(r.date)} · ${esc(r.sid ? K.sName(r.sid) : '학급 전체')}</b> <span class="muted">(${esc(r.who)}·${esc(r.how)})</span>${r.topic ? `<br><b>주제</b> ${esc(r.topic)}` : ''}<br>${esc(r.body || '').replace(/\n/g, '<br>')}${r.next ? `<br><b>후속</b> ${esc(r.next).replace(/\n/g, '<br>')}` : ''}</div>`).join('')}`); });
    el.append(T); paint();
  } });

  /* ── 3. 교우관계 ── */
  App.add({ id: 'friends', group: 'room', name: '교우관계', sub: '친구 선택 조사·관계도', icon: 'heart', render(el, c) {
    if (K.needStudents(el, c, '교우관계')) return;
    const rounds = () => Store.list('friendRounds', (a, b) => (b.date || '').localeCompare(a.date || ''));
    let rid = c.S.get('fr_round', ''), sel = '';
    if (!rounds().length) { const r = Store.put('friendRounds', { date: K.today(), title: '1차 조사', max: 3, choices: {} }); rid = r.id; }
    if (!Store.get('friendRounds', rid)) rid = rounds()[0].id;
    const T = tile('친구 선택 조사', 'heart'), V = tile('관계도', 'group');
    T.querySelector('.th').insertAdjacentHTML('beforeend', `<select class="inp sm" data-r style="max-width:13rem"></select><button class="btn sm" data-nr>${icon('plus')}새 조사</button>`);
    T.insertAdjacentHTML('beforeend', `<p class="desc">학생이 종이에 적은 ‘같이 지내고 싶은 친구’를 옮겨 적어요. 왼쪽에서 학생을 고르고, 그 학생이 고른 친구를 누르세요.</p><div class="fr-wrap"><div class="fr-who" data-w></div><div class="fr-pick" data-p></div></div>`);
    V.querySelector('.th').insertAdjacentHTML('beforeend', `<button class="btn sm" data-pr>${icon('doc')}인쇄</button>`);
    V.insertAdjacentHTML('beforeend', `<div class="socio" data-s></div><div class="legend" style="justify-content:flex-start"><span><i style="background:var(--accent)"></i>서로 고름</span><span><i style="background:#c7c7cc"></i>한쪽만 고름</span><span><i style="background:#fff;box-shadow:inset 0 0 0 2px #d70015"></i>아무도 고르지 않음</span></div><div data-sum class="col"></div>`);
    function round() { return Store.get('friendRounds', rid); }
    function paintRounds() { T.querySelector('[data-r]').innerHTML = rounds().map(r => `<option value="${r.id}"${r.id === rid ? ' selected' : ''}>${esc(r.title)} (${K.fmtD(r.date)})</option>`).join(''); }
    function paint() {
      const R = round(), ch = R.choices || {}, st = K.students();
      if (!sel || !st.find(s => s.id === sel)) sel = st[0].id;
      T.querySelector('[data-w]').innerHTML = st.map(s => `<button class="fr-s${s.id === sel ? ' on' : ''}" data-s="${s.id}">${K.avatar(s, 'sm')}<span>${esc(s.name)}</span><em>${(ch[s.id] || []).length}/${R.max}</em></button>`).join('');
      const mine = ch[sel] || [];
      T.querySelector('[data-p]').innerHTML = `<b class="sm muted">${esc(K.sName(sel))} 학생이 고른 친구 (최대 ${R.max}명)</b><div class="names">${st.filter(s => s.id !== sel).map(s => `<button class="chip${mine.includes(s.id) ? ' acc' : ''}" data-f="${s.id}">${mine.includes(s.id) ? icon('check') : ''}${esc(s.name)}</button>`).join('')}</div>`;
      T.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => { sel = b.dataset.s; paint(); }));
      T.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => {
        const R2 = round(), arr = (R2.choices[sel] = R2.choices[sel] || []), id = b.dataset.f, i = arr.indexOf(id);
        if (i >= 0) arr.splice(i, 1); else { if (arr.length >= R2.max) return c.toast(`최대 ${R2.max}명까지 고를 수 있어요`); arr.push(id); }
        Store.put('friendRounds', R2); paint();
      }));
      K.hydrate(T); socio();
    }
    function socio() {
      const R = round(), ch = R.choices || {}, st = K.students(), n = st.length, W = 640, C = 320, RR = n > 24 ? 255 : 235;
      const pos = {}; st.forEach((s, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; pos[s.id] = [C + RR * Math.cos(a), C + RR * Math.sin(a)]; });
      const recv = {}; st.forEach(s => recv[s.id] = 0); Object.entries(ch).forEach(([a, arr]) => arr.forEach(b => { if (recv[b] != null && pos[a]) recv[b]++; }));
      const lines = [], mutual = [];
      Object.entries(ch).forEach(([a, arr]) => arr.forEach(b => {
        if (!pos[a] || !pos[b]) return; const m = (ch[b] || []).includes(a);
        if (m) { if (a < b) mutual.push([a, b]); return; }
        const [x1, y1] = pos[a], [x2, y2] = pos[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), r = 30;
        lines.push(`<line x1="${(x1 + dx / L * r).toFixed(1)}" y1="${(y1 + dy / L * r).toFixed(1)}" x2="${(x2 - dx / L * (r + 6)).toFixed(1)}" y2="${(y2 - dy / L * (r + 6)).toFixed(1)}" stroke="#c7c7cc" stroke-width="2" marker-end="url(#ar)"/>`);
      }));
      mutual.forEach(([a, b]) => { const [x1, y1] = pos[a], [x2, y2] = pos[b]; lines.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#D97757" stroke-width="4" stroke-linecap="round"/>`); });
      const nodes = st.map(s => { const [x, y] = pos[s.id], k = recv[s.id], r = (n > 24 ? 20 : 25) + Math.min(k, 8) * 1.8; return `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${k ? '#FBE3D8' : '#fff'}" stroke="${k ? '#D97757' : '#d70015'}" stroke-width="${k ? 2 : 2.5}"/><text x="${x}" y="${y + 1}" text-anchor="middle" dominant-baseline="middle" font-size="${n > 24 ? 13 : 15}" font-weight="700" fill="#1d1d1f">${esc(s.name.length > 3 ? s.name.slice(-2) : s.name)}</text><text x="${x}" y="${y + r + 14}" text-anchor="middle" font-size="13" fill="#86868b">${k}</text></g>`; }).join('');
      V.querySelector('[data-s]').innerHTML = `<svg viewBox="0 0 ${W} ${W}" role="img" aria-label="교우관계도"><defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="#c7c7cc"/></marker></defs>${lines.join('')}${nodes}</svg>`;
      const rank = st.slice().sort((a, b) => recv[b.id] - recv[a.id]), none = st.filter(s => !recv[s.id]), notDone = st.filter(s => !(ch[s.id] || []).length);
      V.querySelector('[data-sum]').innerHTML = `<div class="row"><b>서로 고른 짝</b><span class="muted sm">${mutual.length}쌍</span></div><div class="names">${mutual.map(([a, b]) => `<span class="chip acc">${esc(K.sName(a))} ↔ ${esc(K.sName(b))}</span>`).join('') || '<span class="muted sm">없어요</span>'}</div>
        <div class="row"><b>아무도 고르지 않은 학생</b><span class="muted sm">${none.length}명 — 더 살펴봐 주세요</span></div><div class="names">${none.map(s => `<span class="chip" style="background:var(--red-bg);color:var(--red)">${esc(s.name)}</span>`).join('') || '<span class="muted sm">없어요</span>'}</div>
        <div class="row"><b>많이 선택받은 학생</b></div><div class="names">${rank.slice(0, 5).filter(s => recv[s.id]).map(s => `<span class="chip">${esc(s.name)} ${recv[s.id]}</span>`).join('')}</div>
        ${notDone.length ? `<p class="note">미입력: ${notDone.map(s => esc(s.name)).join(', ')}</p>` : ''}`;
    }
    T.querySelector('[data-r]').addEventListener('change', e => { rid = e.target.value; c.S.set('fr_round', rid); paint(); });
    T.querySelector('[data-nr]').addEventListener('click', () => c.dialog('새 조사', `<label class="fld"><span>이름</span><input class="inp" id="nrT" value="${rounds().length + 1}차 조사"></label><div class="row"><label class="fld" style="flex:1"><span>날짜</span><input class="inp" id="nrD" type="date" value="${K.today()}"></label><label class="fld" style="flex:1"><span>고를 친구 수</span><input class="inp" id="nrM" type="number" min="1" max="5" value="3"></label></div>`,
      [['취소'], ['만들기', () => { const r = Store.put('friendRounds', { title: document.getElementById('nrT').value.trim() || '조사', date: document.getElementById('nrD').value, max: Math.max(1, Math.min(5, +document.getElementById('nrM').value || 3)), choices: {} }); rid = r.id; c.S.set('fr_round', rid); paintRounds(); paint(); }, 'acc']]));
    V.querySelector('[data-pr]').addEventListener('click', () => { const R = round(); K.printHTML('교우관계', `<h1>교우관계 — ${esc(R.title)}</h1><p class="muted">${K.fmtDY(R.date)}</p>${V.querySelector('[data-s]').innerHTML}${V.querySelector('[data-sum]').innerHTML}`); });
    const w = document.createElement('div'); w.className = 'stage'; w.style.gridTemplateColumns = 'minmax(0,1fr) minmax(0,1.1fr)'; w.append(T, V); el.append(w);
    const mq = matchMedia('(max-width:1100px)'), fix = () => w.style.gridTemplateColumns = mq.matches ? 'minmax(0,1fr)' : 'minmax(0,1fr) minmax(0,1.1fr)'; fix(); mq.addEventListener('change', fix);
    paintRounds(); paint();
    return () => mq.removeEventListener('change', fix);
  } });
})();
