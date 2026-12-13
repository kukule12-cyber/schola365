/* schola365 — 학급운영 ③: 학급회의록 · 체크리스트 · 알림장 · 상장 만들기
   버전: 1.4.2 · 제작자: 김동규 (kukule12@gmail.com) · © 2026 김동규. All rights reserved. */
(() => {
  const { icon, esc } = App;
  const K = RoomKit;
  const tile = (title, ic, cls = '') => { const t = document.createElement('section'); t.className = 'tile ' + cls; t.innerHTML = `<div class="th"><h2 class="h2 grow"><span class="h2-ic">${icon(ic)}</span>${title}</h2></div>`; return t; };
  const split2 = (a, b, left = 'minmax(14rem,20rem)') => { const w = document.createElement('div'); w.className = 'stage'; w.append(a, b); const mq = matchMedia('(max-width:1100px)'), fix = () => w.style.gridTemplateColumns = mq.matches ? 'minmax(0,1fr)' : `${left} minmax(0,1fr)`; fix(); mq.addEventListener('change', fix); w._off = () => mq.removeEventListener('change', fix); return w; };
  const copy = async (t, c) => { try { await navigator.clipboard.writeText(t); c.toast('복사했어요'); } catch (e) { c.toast('복사하지 못했어요'); } };

  /* ── 7. 학급회의록 ── */
  App.add({ id: 'meeting', group: 'room', name: '학급회의록', sub: '안건·의견·결정 기록', icon: 'note', render(el, c) {
    const list = () => Store.list('meetings', (a, b) => (b.date || '').localeCompare(a.date || '') || b.updatedAt - a.updatedAt);
    let cur = c.S.get('mt_cur', '');
    const L = tile('회의 목록', 'note', 'opt'), R = tile('', 'edit');
    L.insertAdjacentHTML('beforeend', `<button class="btn sm acc" data-new>${icon('plus')}새 회의</button><div class="tpl-list" data-l></div>`);
    function paintList() {
      const a = list(); if (!a.find(m => m.id === cur)) cur = a[0] ? a[0].id : '';
      L.querySelector('[data-l]').innerHTML = a.length ? a.map(m => `<button class="tpl${m.id === cur ? ' on' : ''}" data-id="${m.id}">${icon('note')}<b>${esc(m.topic || '주제 없음')}</b><small class="muted sm">${K.fmtD(m.date)}</small></button>`).join('') : '<div class="empty">없음</div>';
      L.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => { cur = b.dataset.id; c.S.set('mt_cur', cur); paintList(); paint(); }));
    }
    function paint() {
      const m = Store.get('meetings', cur);
      if (!m) { R.innerHTML = '<div class="empty">—</div>'; return; }
      const sOpt = v => `<option value="">—</option>` + K.students().map(s => `<option value="${s.id}"${s.id === v ? ' selected' : ''}>${esc(s.name)}</option>`).join('');
      R.innerHTML = `<div class="th"><h2 class="h2 grow"><span class="h2-ic">${icon('note')}</span>학급회의록</h2><button class="btn sm" data-cp>${icon('copy')}글 복사</button><button class="btn sm" data-pr>${icon('doc')}인쇄</button><button class="btn sm ghost danger" data-del aria-label="지우기">${icon('trash')}</button></div>
        <div class="col" style="grid-template-columns:repeat(auto-fit,minmax(9rem,1fr))">
          <label class="fld"><span>날짜</span><input class="inp" type="date" data-k="date" value="${esc(m.date || '')}"></label>
          <label class="fld"><span>회차</span><input class="inp" data-k="no" value="${esc(m.no || '')}" placeholder="12회"></label>
          <label class="fld"><span>사회자</span>${K.students().length ? `<select class="inp" data-k="chair">${sOpt(m.chair)}</select>` : `<input class="inp" data-k="chairTx" value="${esc(m.chairTx || '')}">`}</label>
          <label class="fld"><span>기록자</span>${K.students().length ? `<select class="inp" data-k="writer">${sOpt(m.writer)}</select>` : `<input class="inp" data-k="writerTx" value="${esc(m.writerTx || '')}">`}</label>
          <label class="fld"><span>참석</span><input class="inp" data-k="att" value="${esc(m.att || '')}" placeholder="${K.students().length}명 중 ○명"></label>
        </div>
        <label class="fld"><span>주제(안건)</span><input class="inp" data-k="topic" value="${esc(m.topic || '')}"></label>
        <label class="fld"><span>나온 의견</span><textarea class="inp" rows="6" data-k="ideas" placeholder="- 의견 하나에 한 줄">${esc(m.ideas || '')}</textarea></label>
        <label class="fld"><span>결정한 것</span><textarea class="inp" rows="3" data-k="decide">${esc(m.decide || '')}</textarea></label>
        <label class="fld"><span>실천할 일 · 선생님 말씀</span><textarea class="inp" rows="3" data-k="act">${esc(m.act || '')}</textarea></label>
        <p class="desc">적는 대로 저장돼요.</p>`;
      // 칸을 옮겨 가며 빨리 적어도 모두 저장되게: 잠깐 멈추면 모든 칸을 한꺼번에 저장
      let t; const saveAll = () => { const x = Store.get('meetings', cur); if (!x) return; R.querySelectorAll('[data-k]').forEach(i => x[i.dataset.k] = i.value); Store.put('meetings', x); paintList(); };
      R.querySelectorAll('[data-k]').forEach(i => { i.addEventListener('input', () => { clearTimeout(t); t = setTimeout(saveAll, 350); }); i.addEventListener('change', () => { clearTimeout(t); saveAll(); }); });
      R.querySelector('[data-del]').addEventListener('click', () => c.dialog('회의록 지우기', '<p>이 회의록을 지울까요?</p>', [['취소'], ['지우기', () => { Store.del('meetings', cur); cur = ''; paintList(); paint(); }, 'acc']]));
      const txt = () => { const x = Store.get('meetings', cur), nm = (id, tx) => id ? K.sName(id) : (tx || ''); return `[학급회의록] ${K.fmtDY(x.date)}${x.no ? ' ' + x.no : ''}\n사회: ${nm(x.chair, x.chairTx)} / 기록: ${nm(x.writer, x.writerTx)}${x.att ? ' / 참석: ' + x.att : ''}\n주제: ${x.topic || ''}\n\n나온 의견\n${x.ideas || ''}\n\n결정한 것\n${x.decide || ''}\n\n실천할 일\n${x.act || ''}`; };
      R.querySelector('[data-cp]').addEventListener('click', () => copy(txt(), c));
      R.querySelector('[data-pr]').addEventListener('click', () => { const x = Store.get('meetings', cur), nm = (id, tx) => esc(id ? K.sName(id) : (tx || '')); K.printHTML('학급회의록', `<h1>학급회의록</h1><table><tr><th style="width:28mm">날짜</th><td>${K.fmtDY(x.date)} ${esc(x.no || '')}</td><th style="width:22mm">참석</th><td>${esc(x.att || '')}</td></tr><tr><th>사회자</th><td>${nm(x.chair, x.chairTx)}</td><th>기록자</th><td>${nm(x.writer, x.writerTx)}</td></tr><tr><th>주제</th><td colspan="3"><b>${esc(x.topic || '')}</b></td></tr><tr><th>나온 의견</th><td colspan="3" style="height:60mm">${esc(x.ideas || '').replace(/\n/g, '<br>')}</td></tr><tr><th>결정한 것</th><td colspan="3" style="height:25mm">${esc(x.decide || '').replace(/\n/g, '<br>')}</td></tr><tr><th>실천할 일</th><td colspan="3" style="height:25mm">${esc(x.act || '').replace(/\n/g, '<br>')}</td></tr></table>`); });
    }
    L.querySelector('[data-new]').addEventListener('click', () => { const n = list().length + 1; const m = Store.put('meetings', { date: K.today(), no: n + '회', topic: '' }); cur = m.id; c.S.set('mt_cur', cur); paintList(); paint(); });
    const w = split2(L, R); el.append(w); paintList(); paint();
    return w._off;
  } });

  /* ── 8. 체크리스트 ── */
  App.add({ id: 'check', group: 'room', name: '체크리스트', sub: '낸 사람·안 낸 사람', icon: 'list', render(el, c) {
    if (K.needStudents(el, c, '체크리스트')) return;
    const list = () => Store.list('checks', (a, b) => (b.date || '').localeCompare(a.date || '') || b.updatedAt - a.updatedAt);
    let cur = c.S.get('ck_cur', ''), showDone = c.S.get('ck_done', false);
    const L = tile('목록', 'list', 'opt'), R = tile('', 'check');
    L.insertAdjacentHTML('beforeend', `<button class="btn sm acc" data-new>${icon('plus')}새 체크리스트</button><div class="tpl-list" data-l></div><label class="row sm"><input type="checkbox" data-sd> 다 끝난 것도 보기</label>`);
    L.querySelector('[data-sd]').checked = showDone;
    const st = K.students();
    const prog = k => { const d = Object.keys(k.done || {}).filter(id => k.done[id] && Store.get('students', id)).length; return [d, st.length]; };
    function paintList() {
      const a = list().filter(k => showDone || prog(k)[0] < st.length || k.id === cur);
      if (!list().find(k => k.id === cur)) cur = a[0] ? a[0].id : '';
      L.querySelector('[data-l]').innerHTML = a.length ? a.map(k => { const [d, n] = prog(k); return `<button class="tpl${k.id === cur ? ' on' : ''}" data-id="${k.id}">${icon(d >= n ? 'check' : 'list')}<b>${esc(k.title)}</b><span class="chip${d >= n ? ' ok' : ''}">${d}/${n}</span></button>`; }).join('') : '<div class="empty">없음</div>';
      L.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => { cur = b.dataset.id; c.S.set('ck_cur', cur); paintList(); paint(); }));
    }
    function paint() {
      const k = Store.get('checks', cur);
      if (!k) { R.innerHTML = '<div class="empty">—</div>'; return; }
      const [d, n] = prog(k), miss = st.filter(s => !(k.done || {})[s.id]);
      R.innerHTML = `<div class="th"><h2 class="h2 grow"><span class="h2-ic">${icon('check')}</span>${esc(k.title)}</h2><span class="chip${d >= n ? ' ok' : ' acc'}" style="font-size:.9rem">${d}/${n}</span><button class="btn sm" data-ed aria-label="고치기">${icon('edit')}</button><button class="btn sm ghost danger" data-del aria-label="지우기">${icon('trash')}</button></div>
        <div class="prog"><i style="width:${n ? d / n * 100 : 0}%"></i></div>
        <div class="ck-grid">${st.map(s => `<button class="ck${(k.done || {})[s.id] ? ' on' : ''}" data-sid="${s.id}">${K.avatar(s, 'sm')}<span>${s.no ? s.no + '. ' : ''}${esc(s.name)}</span>${(k.done || {})[s.id] ? icon('check') : ''}</button>`).join('')}</div>
        <div class="row"><b class="sm">아직 안 한 학생 ${miss.length}명</b><span class="muted sm grow">${miss.map(s => esc(s.name)).join(', ')}</span><button class="btn sm" data-cp ${miss.length ? '' : 'disabled'}>${icon('copy')}명단 복사</button></div>
        <div class="row"><button class="btn sm ghost" data-all>${icon('check')}모두 체크</button><button class="btn sm ghost" data-none>${icon('x')}모두 풀기</button>${k.date ? `<span class="muted sm grow" style="text-align:right">${K.fmtD(k.date)}${k.due ? ' · 마감 ' + K.fmtD(k.due) : ''}</span>` : ''}</div>`;
      R.querySelectorAll('[data-sid]').forEach(b => b.addEventListener('click', () => { const x = Store.get('checks', cur); x.done = x.done || {}; x.done[b.dataset.sid] = !x.done[b.dataset.sid]; Store.put('checks', x); paint(); paintList(); }));
      R.querySelector('[data-all]').addEventListener('click', () => { const x = Store.get('checks', cur); x.done = {}; st.forEach(s => x.done[s.id] = true); Store.put('checks', x); paint(); paintList(); });
      R.querySelector('[data-none]').addEventListener('click', () => { const x = Store.get('checks', cur); x.done = {}; Store.put('checks', x); paint(); paintList(); });
      R.querySelector('[data-cp]').addEventListener('click', () => copy(`[${k.title}] 아직 안 한 학생: ${miss.map(s => s.name).join(', ')}`, c));
      R.querySelector('[data-del]').addEventListener('click', () => c.dialog('체크리스트 지우기', `<p>‘${esc(k.title)}’을(를) 지울까요?</p>`, [['취소'], ['지우기', () => { Store.del('checks', cur); cur = ''; paintList(); paint(); }, 'acc']]));
      R.querySelector('[data-ed]').addEventListener('click', () => form(k));
      K.hydrate(R);
    }
    function form(k) {
      const x = k || { title: '', date: K.today(), due: '', done: {} };
      c.dialog(k ? '체크리스트 고치기' : '새 체크리스트', `<label class="fld"><span>무엇을 챙길까요?</span><input class="inp" id="ckT" value="${esc(x.title)}" placeholder="현장체험학습 동의서 회신"></label><div class="row"><label class="fld" style="flex:1"><span>시작</span><input class="inp" type="date" id="ckD" value="${esc(x.date || '')}"></label><label class="fld" style="flex:1"><span>마감(선택)</span><input class="inp" type="date" id="ckE" value="${esc(x.due || '')}"></label></div>`,
        [['취소'], ['저장', () => { const t = document.getElementById('ckT').value.trim(); if (!t) { c.toast('제목을 적어 주세요'); return false; } x.title = t; x.date = document.getElementById('ckD').value; x.due = document.getElementById('ckE').value; const r = Store.put('checks', x); cur = r.id; c.S.set('ck_cur', cur); paintList(); paint(); }, 'acc']]);
    }
    L.querySelector('[data-new]').addEventListener('click', () => form());
    L.querySelector('[data-sd]').addEventListener('change', e => { showDone = e.target.checked; c.S.set('ck_done', showDone); paintList(); });
    const w = split2(L, R); el.append(w); paintList(); paint();
    return w._off;
  } });

  /* ── 9. 알림장 ── */
  App.add({ id: 'notice', group: 'room', name: '알림장', sub: '오늘 알림장 쓰고 띄우기', icon: 'doc', render(el, c) {
    const list = () => Store.list('notices', (a, b) => (b.date || '').localeCompare(a.date || ''));
    let cur = '';
    const fixed = () => Store.doc('noticeFixed', ['독서 30분 하기', '내일 시간표 확인하기']);
    const byDate = d => list().find(n => n.date === d);
    const todays = byDate(K.today()); cur = (todays || list()[0] || {}).id || '';
    const L = tile('지난 알림장', 'doc', 'opt'), R = tile('', 'edit');
    L.insertAdjacentHTML('beforeend', `<button class="btn sm acc" data-new>${icon('plus')}오늘 알림장</button><div class="tpl-list" data-l></div>
      <div class="col" style="gap:.4rem;margin-top:.4rem"><b class="sm">매일 넣는 항목</b><textarea class="inp" rows="4" data-fx>${esc(fixed().join('\n'))}</textarea><button class="btn sm" data-fxs>${icon('check')}저장</button></div>`);
    function paintList() {
      const a = list();
      L.querySelector('[data-l]').innerHTML = a.length ? a.slice(0, 30).map(n => `<button class="tpl${n.id === cur ? ' on' : ''}" data-id="${n.id}">${icon('doc')}<b>${K.fmtD(n.date)}</b><small class="muted sm">${(n.items || []).length}개</small></button>`).join('') : '<div class="empty">없음</div>';
      L.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => { cur = b.dataset.id; paintList(); paint(); }));
    }
    const asText = n => `[${K.fmtD(n.date)} 알림장]\n` + (n.items || []).map((t, i) => `${i + 1}. ${t}`).join('\n') + (n.bring ? `\n준비물: ${n.bring}` : '');
    function paint() {
      const n = Store.get('notices', cur);
      if (!n) { R.innerHTML = '<div class="empty">—</div>'; return; }
      R.innerHTML = `<div class="th"><h2 class="h2 grow"><span class="h2-ic">${icon('doc')}</span>${K.fmtD(n.date)} 알림장</h2><button class="btn sm acc" data-big>${icon('full')}크게 띄우기</button><button class="btn sm" data-cp>${icon('copy')}복사</button><button class="btn sm ghost danger" data-del aria-label="지우기">${icon('trash')}</button></div>
        <label class="fld"><span>날짜</span><input class="inp" type="date" data-dt value="${esc(n.date)}" style="max-width:12rem"></label>
        <label class="fld"><span>알릴 내용 (한 줄에 하나)</span><textarea class="inp" rows="8" data-it>${esc((n.items || []).join('\n'))}</textarea></label>
        <label class="fld"><span>준비물</span><input class="inp" data-br value="${esc(n.bring || '')}"></label>
        <div class="notice-pv" data-pv></div>`;
      const pv = () => { const x = Store.get('notices', cur); R.querySelector('[data-pv]').innerHTML = `<ol>${(x.items || []).map(t => `<li>${esc(t)}</li>`).join('')}</ol>${x.bring ? `<p><b>준비물</b> ${esc(x.bring)}</p>` : ''}`; };
      let t; const upd = () => { clearTimeout(t); t = setTimeout(() => { const x = Store.get('notices', cur); x.items = R.querySelector('[data-it]').value.split('\n').map(s => s.trim()).filter(Boolean); x.bring = R.querySelector('[data-br]').value.trim(); x.date = R.querySelector('[data-dt]').value || x.date; Store.put('notices', x); pv(); paintList(); }, 300); };
      R.querySelectorAll('[data-it],[data-br],[data-dt]').forEach(i => i.addEventListener('input', upd));
      R.querySelector('[data-cp]').addEventListener('click', () => copy(asText(Store.get('notices', cur)), c));
      R.querySelector('[data-del]').addEventListener('click', () => c.dialog('알림장 지우기', '<p>이 알림장을 지울까요?</p>', [['취소'], ['지우기', () => { Store.del('notices', cur); cur = (list()[0] || {}).id || ''; paintList(); paint(); }, 'acc']]));
      R.querySelector('[data-big]').addEventListener('click', () => big(Store.get('notices', cur)));
      pv();
    }
    function big(n) {
      const ov = document.createElement('div'); ov.className = 'notice-big';
      ov.innerHTML = `<button class="btn icon" data-x aria-label="닫기">${icon('x')}</button><h2>${K.fmtD(n.date)} 알림장</h2><ol>${(n.items || []).map(t => `<li>${esc(t)}</li>`).join('')}</ol>${n.bring ? `<p class="br"><b>준비물</b> ${esc(n.bring)}</p>` : ''}`;
      const close = () => { ov.remove(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); document.removeEventListener('keydown', k); };
      const k = e => { if (e.key === 'Escape') close(); };
      ov.querySelector('[data-x]').addEventListener('click', close); document.addEventListener('keydown', k);
      document.body.append(ov); if (ov.requestFullscreen) ov.requestFullscreen().catch(() => {});
    }
    L.querySelector('[data-new]').addEventListener('click', () => {
      const ex = byDate(K.today()); if (ex) { cur = ex.id; paintList(); paint(); return c.toast('오늘 알림장이 이미 있어요'); }
      const n = Store.put('notices', { date: K.today(), items: fixed().slice(), bring: '' }); cur = n.id; paintList(); paint();
    });
    L.querySelector('[data-fxs]').addEventListener('click', () => { Store.setDoc('noticeFixed', L.querySelector('[data-fx]').value.split('\n').map(s => s.trim()).filter(Boolean)); c.toast('저장했어요. 새 알림장에 자동으로 들어가요'); });
    const w = split2(L, R); el.append(w); paintList(); paint();
    return w._off;
  } });

  /* ── 10. 상장 만들기 ── */
  App.add({ id: 'award', group: 'room', name: '상장 만들기', sub: '상장 꾸며서 인쇄', icon: 'award', render(el, c) {
    const s = Store.settings();
    let A = Object.assign({ title: '바른생활상', body: '위 어린이는 평소 생활 태도가 바르고 친구들과 사이좋게 지내며 학급의 모범이 되었으므로 이 상장을 주어 칭찬합니다.', who: [], extra: '', no: '', date: K.today(), style: 'classic' }, Store.doc('awardDraft', {}));
    const save = () => Store.setDoc('awardDraft', A);
    const F = tile('상장 내용', 'award', 'opt'), P = tile('미리보기', 'doc');
    const st = K.students();
    F.insertAdjacentHTML('beforeend', `<label class="fld"><span>상 이름</span><input class="inp" data-k="title" value="${esc(A.title)}"></label>
      <label class="fld"><span>내용</span><textarea class="inp" rows="5" data-k="body">${esc(A.body)}</textarea></label>
      <div class="fld"><span>받는 학생 ${st.length ? '(여러 명 고르면 한 장씩 만들어져요)' : ''}</span>${st.length ? `<div class="names" data-w>${st.map(x => `<button class="chip${A.who.includes(x.id) ? ' acc' : ''}" data-sid="${x.id}">${esc(x.name)}</button>`).join('')}</div><div class="row"><button class="btn sm ghost" data-wa>모두</button><button class="btn sm ghost" data-wn>모두 빼기</button></div>` : ''}
        <input class="inp" data-k="extra" value="${esc(A.extra)}" placeholder="${st.length ? '명단에 없는 이름(쉼표로)' : '받는 사람 이름(쉼표로 여러 명)'}"></div>
      <div class="row"><label class="fld" style="flex:1"><span>날짜</span><input class="inp" type="date" data-k="date" value="${esc(A.date)}"></label><label class="fld" style="flex:1"><span>시작 번호 (선택)</span><input class="inp" data-k="no" value="${esc(A.no)}" placeholder="2026-1"></label></div>
      <div class="fld"><span>꾸미기</span><div class="seg" data-sty><button data-v="classic">전통 테두리</button><button data-v="simple">단정하게</button><button data-v="warm">주황 포인트</button></div></div>
      <p class="note">${icon('gear')}${esc(s.school || '학교 이름 없음')} · 학교장 ${esc(s.principal || '-')} <button class="terms-link" data-st>바꾸기</button></p>
      <button class="btn acc big" data-pr>${icon('doc')}인쇄하기</button>`);
    P.insertAdjacentHTML('beforeend', `<div class="aw-wrap"><div class="aw-scale" data-pv></div></div><p class="note" data-cnt></p>`);
    const names = () => { const a = A.who.filter(id => Store.get('students', id)).map(id => { const x = Store.get('students', id); return { name: x.name }; }); A.extra.split(',').map(t => t.trim()).filter(Boolean).forEach(n => a.push({ name: n })); return a; };
    const numOf = (i) => { if (!A.no) return ''; const m = A.no.match(/^(.*?)(\d+)$/); return m ? m[1] + (+m[2] + i) : A.no; };
    function page(p, i) {
      const S = Store.settings(), cls = S.cls || '';
      return `<div class="aw aw-${A.style}"><div class="aw-in">${A.no ? `<div class="aw-no">제 ${esc(numOf(i))} 호</div>` : '<div class="aw-no"></div>'}<div class="aw-t">${esc(A.title)}</div>
        <div class="aw-who">${cls ? `<span>${esc(cls)}</span>` : ''}<span>이름 <b>${esc(p.name)}</b></span></div>
        <div class="aw-b">${esc(A.body).replace(/\n/g, '<br>')}</div><div class="aw-d">${K.fmtDY(A.date)}</div>
        <div class="aw-s">${esc(S.school || '○○초등학교')}장 <b>${esc(S.principal || '')}</b></div></div></div>`;
    }
    function paint() {
      const L = names(), pv = P.querySelector('[data-pv]');
      pv.innerHTML = page(L[0] || { name: '○○○' }, 0);
      P.querySelector('[data-cnt]').textContent = L.length ? `${L.length}장을 인쇄해요 (A4 세로).` : '받는 학생을 골라 주세요.';
      F.querySelectorAll('[data-sty] button').forEach(b => b.classList.toggle('on', b.dataset.v === A.style));
      fit();
    }
    function fit() { const w = P.querySelector('.aw-wrap'); if (!w) return; const k = Math.min(1, (w.clientWidth) / 794); P.querySelector('[data-pv]').style.transform = `scale(${k})`; w.style.height = (1123 * k) + 'px'; }
    let t; F.querySelectorAll('[data-k]').forEach(i => i.addEventListener('input', () => { A[i.dataset.k] = i.value; clearTimeout(t); t = setTimeout(save, 300); paint(); }));
    F.querySelectorAll('[data-sid]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.sid, i = A.who.indexOf(id); if (i >= 0) A.who.splice(i, 1); else A.who.push(id); b.classList.toggle('acc', i < 0); save(); paint(); }));
    const wa = F.querySelector('[data-wa]'); if (wa) { wa.addEventListener('click', () => { A.who = st.map(x => x.id); F.querySelectorAll('[data-sid]').forEach(b => b.classList.add('acc')); save(); paint(); }); F.querySelector('[data-wn]').addEventListener('click', () => { A.who = []; F.querySelectorAll('[data-sid]').forEach(b => b.classList.remove('acc')); save(); paint(); }); }
    F.querySelectorAll('[data-sty] button').forEach(b => b.addEventListener('click', () => { A.style = b.dataset.v; save(); paint(); }));
    F.querySelector('[data-st]').addEventListener('click', () => c.settingsDlg());
    F.querySelector('[data-pr]').addEventListener('click', () => {
      const L = names(); if (!L.length) return c.toast('받는 학생을 골라 주세요');
      const css = [...document.styleSheets].map(ss => { try { return [...ss.cssRules].map(r => r.cssText).filter(x => /\.aw/.test(x)).join('\n'); } catch (e) { return ''; } }).join('\n');
      K.printHTML(A.title, `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@500;700;900&display=swap"><style>body{margin:0}${css}.aw{page-break-after:always;margin:0;box-shadow:none}</style>${L.map(page).join('')}`);
    });
    const w = split2(F, P, 'minmax(18rem,24rem)'); el.append(w); paint();
    const ro = new ResizeObserver(fit); ro.observe(P);
    return () => { ro.disconnect(); w._off(); };
  } });
})();
