/* schola365 — 학급운영 ②: 자리 뽑기 · 모둠 정하기 · 1인 1역
   버전: 1.4.2 · 제작자: 김동규 (kukule12@gmail.com) · © 2026 김동규. All rights reserved. */
(() => {
  const { icon, esc } = App;
  const K = RoomKit;
  const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const tile = (title, ic, cls = '') => { const t = document.createElement('section'); t.className = 'tile ' + cls; t.innerHTML = `<div class="th"><h2 class="h2 grow"><span class="h2-ic">${icon(ic)}</span>${title}</h2></div>`; return t; };
  const tick = () => { try { const a = window.__ac || (window.__ac = new (window.AudioContext || window.webkitAudioContext)()); const o = a.createOscillator(), g = a.createGain(), t = a.currentTime; o.frequency.value = 1400; o.connect(g); g.connect(a.destination); g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0001, t + .04); o.start(t); o.stop(t + .05); } catch (e) {} };
  const key2 = (a, b) => a < b ? a + '|' + b : b + '|' + a;

  /* 떨어뜨릴 짝(자리·모둠에서 함께 씀) */
  function apartEditor(c, after) {
    const ap = Store.doc('apart', []), st = K.students();
    const d = c.dialog('떨어뜨릴 친구', `<p class="desc">함께 앉거나 같은 모둠이 되지 않게 할 두 친구를 고르세요.</p>
      <div class="row"><select class="inp sm" id="apA" style="flex:1">${K.studentOpts('', '첫째 학생')}</select><select class="inp sm" id="apB" style="flex:1">${K.studentOpts('', '둘째 학생')}</select><button class="btn sm acc" id="apAdd">${icon('plus')}더하기</button></div>
      <div class="names" id="apL"></div>`, [['닫기', () => after && after()]]);
    const paint = () => { const list = Store.doc('apart', []); document.getElementById('apL').innerHTML = list.length ? list.map((p, i) => `<button class="chip acc" data-i="${i}">${esc(K.sName(p[0]))} ↮ ${esc(K.sName(p[1]))} ${icon('x')}</button>`).join('') : '<span class="muted sm">아직 없어요</span>'; document.querySelectorAll('#apL [data-i]').forEach(b => b.addEventListener('click', () => { const l = Store.doc('apart', []); l.splice(+b.dataset.i, 1); Store.setDoc('apart', l); paint(); })); };
    document.getElementById('apAdd').addEventListener('click', () => { const a = document.getElementById('apA').value, b = document.getElementById('apB').value; if (!a || !b || a === b) return c.toast('서로 다른 두 학생을 골라 주세요'); const l = Store.doc('apart', []); if (!l.some(p => key2(p[0], p[1]) === key2(a, b))) l.push([a, b]); Store.setDoc('apart', l); paint(); });
    paint(); return d;
  }

  /* ── 4. 자리 뽑기 ── */
  App.add({ id: 'seats', group: 'room', name: '자리 뽑기', sub: '조건 맞춰 자리 배치', icon: 'seat', render(el, c) {
    if (K.needStudents(el, c, '자리 뽑기')) return;
    const def = { rows: 4, cols: 6, pair: true, mix: false, off: [], fixed: {}, seats: {}, prevPairs: [], teacherView: false, date: '' };
    let S = Object.assign({}, def, Store.doc('seats', {}));
    const st = K.students();
    if (!Store.doc('seats')) { const n = st.length; S.cols = n > 24 ? 6 : n > 16 ? 6 : 4; S.rows = Math.ceil(n / S.cols); }
    const save = () => Store.setDoc('seats', S);
    const B = tile('자리', 'seat'), O = tile('조건', 'gear', 'opt');
    B.querySelector('.th').insertAdjacentHTML('beforeend', `<span class="chip" data-dt></span><button class="btn sm ghost" data-flip>${icon('reset')}<span>교사 시점</span></button><button class="btn sm" data-pr>${icon('doc')}인쇄</button>`);
    B.insertAdjacentHTML('beforeend', `<div class="board-t" data-bt>칠판</div><div class="seat-grid" data-g></div><div class="row" style="justify-content:center"><button class="btn acc big" data-go-s>${icon('shuffle')}자리 뽑기</button></div>`);
    O.insertAdjacentHTML('beforeend', `<div class="row"><label class="fld" style="flex:1"><span>줄(앞뒤)</span><input class="inp" type="number" min="1" max="10" data-r></label><label class="fld" style="flex:1"><span>칸(옆으로)</span><input class="inp" type="number" min="1" max="12" data-c></label></div>
      <label class="row sm"><input type="checkbox" data-pair> 두 칸씩 짝으로 붙이기</label>
      <label class="row sm"><input type="checkbox" data-mix> 짝은 남녀가 함께 앉게</label>
      <label class="row sm"><input type="checkbox" data-prev> 지난번 짝과 다시 짝이 되지 않게</label>
      <div class="seg" data-mode><button data-v="off">빈자리 정하기</button><button data-v="fix">자리 고정하기</button><button data-v="">끄기</button></div>
      <p class="note" data-mh></p>
      <button class="btn sm" data-ap>${icon('users')}떨어뜨릴 친구 <b data-apn></b></button>
      <p class="note" data-info></p>`);
    let mode = '', fixPick = null, anim = 0;
    const idxs = () => Array.from({ length: S.rows * S.cols }, (_, i) => i);
    const isOff = i => S.off.includes(i);
    function neighbors(i) { const r = Math.floor(i / S.cols), k = i % S.cols, out = []; if (S.pair) { const mate = k % 2 ? i - 1 : i + 1; if (mate >= 0 && Math.floor(mate / S.cols) === r && mate % S.cols < S.cols) out.push(mate); } else { if (k > 0) out.push(i - 1); if (k < S.cols - 1) out.push(i + 1); } return out.filter(j => !isOff(j)); }
    function paint() {
      const g = B.querySelector('[data-g]'), order = idxs();
      g.style.gridTemplateColumns = Array.from({ length: S.cols }, (_, k) => 'minmax(0,1fr)' + (S.pair && k % 2 === 1 && k < S.cols - 1 ? ' .6rem' : '')).join(' ');
      const view = S.teacherView ? order.slice().reverse() : order;
      g.innerHTML = view.map(i => {
        const sid = S.seats[i], s = sid && Store.get('students', sid), fixed = S.fixed[i];
        return isOff(i) ? `<button class="seat off" data-i="${i}" aria-label="빈자리"></button>` + gap(i)
          : `<button class="seat${s ? ' on' : ''}${fixed ? ' fx' : ''}" data-i="${i}">${s ? K.avatar(s, 'md') + `<b>${esc(s.name)}</b>` : `<span class="muted sm">${i + 1}</span>`}${fixed ? `<i class="pin">${icon('lock')}</i>` : ''}</button>` + gap(i);
      }).join('');
      function gap(i) { const k = S.teacherView ? (S.cols - 1 - i % S.cols) : i % S.cols; return S.pair && k % 2 === 1 && k < S.cols - 1 ? '<span></span>' : ''; }
      B.querySelector('[data-bt]').style.order = S.teacherView ? 3 : 0;
      B.querySelector('[data-bt]').textContent = S.teacherView ? '칠판 (교사 시점: 뒤에서 본 모습)' : '칠판';
      B.querySelector('[data-dt]').textContent = S.date ? K.fmtD(S.date) + ' 자리' : '아직 뽑지 않았어요';
      B.querySelector('[data-flip] span').textContent = S.teacherView ? '학생 시점' : '교사 시점';
      g.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => cell(+b.dataset.i)));
      O.querySelector('[data-r]').value = S.rows; O.querySelector('[data-c]').value = S.cols;
      O.querySelector('[data-pair]').checked = S.pair; O.querySelector('[data-mix]').checked = S.mix; O.querySelector('[data-prev]').checked = !!S.avoidPrev;
      O.querySelectorAll('[data-mode] button').forEach(b => b.classList.toggle('on', b.dataset.v === mode));
      O.querySelector('[data-mh]').textContent = mode === 'off' ? '자리를 누르면 빈자리(책상 없음)가 되거나 다시 생겨요.' : mode === 'fix' ? (fixPick ? '이제 고정할 자리를 누르세요.' : '학생을 먼저 고르세요 ↓') : '';
      O.querySelector('[data-apn]').textContent = Store.doc('apart', []).length || '';
      const cap = S.rows * S.cols - S.off.length;
      O.querySelector('[data-info]').innerHTML = `자리 ${cap}개 · 학생 ${st.length}명${cap < st.length ? ' <b style="color:var(--red)">— 자리가 모자라요</b>' : ''}`;
      if (mode === 'fix') { let box = O.querySelector('[data-fp]'); if (!box) { box = document.createElement('div'); box.className = 'names'; box.dataset.fp = ''; O.querySelector('[data-mh]').after(box); } box.innerHTML = st.map(s => `<button class="chip${fixPick === s.id ? ' acc' : ''}" data-sid="${s.id}">${esc(s.name)}</button>`).join(''); box.querySelectorAll('[data-sid]').forEach(b => b.addEventListener('click', () => { fixPick = b.dataset.sid; paint(); })); }
      else { const box = O.querySelector('[data-fp]'); if (box) box.remove(); }
      K.hydrate(g);
    }
    function cell(i) {
      if (mode === 'off') { S.off = isOff(i) ? S.off.filter(x => x !== i) : S.off.concat(i); delete S.fixed[i]; delete S.seats[i]; save(); paint(); return; }
      if (mode === 'fix') {
        if (S.fixed[i] && !fixPick) { delete S.fixed[i]; save(); paint(); return; }
        if (!fixPick) return c.toast('학생을 먼저 고르세요');
        if (isOff(i)) return c.toast('빈자리에는 고정할 수 없어요');
        Object.keys(S.fixed).forEach(k => { if (S.fixed[k] === fixPick) delete S.fixed[k]; });
        S.fixed[i] = fixPick; S.seats[i] = fixPick; fixPick = null; save(); paint(); return;
      }
    }
    function arrange() {
      const free = idxs().filter(i => !isOff(i) && !S.fixed[i]), fixedIds = new Set(Object.values(S.fixed));
      const pool = st.filter(s => !fixedIds.has(s.id)).map(s => s.id);
      if (free.length < pool.length) { c.toast('자리가 모자라요. 줄·칸을 늘려 주세요'); return null; }
      const apart = new Set(Store.doc('apart', []).map(p => key2(p[0], p[1]))), prev = new Set(S.avoidPrev ? (S.prevPairs || []) : []);
      const gender = id => (Store.get('students', id) || {}).gender;
      for (let t = 0; t < 3000; t++) {
        const seats = {}; Object.entries(S.fixed).forEach(([i, s]) => seats[i] = s);
        const spots = shuffle(free).slice(0, pool.length), ids = shuffle(pool); spots.forEach((p, k) => seats[p] = ids[k]);
        let ok = true;
        for (const i of Object.keys(seats).map(Number)) {
          for (const j of neighbors(i)) { const a = seats[i], b = seats[j]; if (!a || !b || j < i) continue; const k2 = key2(a, b);
            if (apart.has(k2) || prev.has(k2)) { ok = false; break; }
            if (S.mix && S.pair && gender(a) && gender(b) && gender(a) === gender(b)) { ok = false; break; } }
          if (!ok) break;
        }
        if (ok || t === 2999) { if (!ok) c.toast('조건을 다 맞추지 못했어요. 조건을 조금 줄여 보세요'); return seats; }
      }
    }
    function pairsOf(seats) { const out = []; Object.keys(seats).map(Number).forEach(i => neighbors(i).forEach(j => { if (j > i && seats[i] && seats[j]) out.push(key2(seats[i], seats[j])); })); return out; }
    B.querySelector('[data-go-s]').addEventListener('click', () => {
      const res = arrange(); if (!res) return;
      const old = S.seats; S.prevPairs = pairsOf(old);
      let k = 0; cancelAnimationFrame(anim); clearInterval(anim);
      anim = setInterval(() => {
        const ids = shuffle(st.map(s => s.id)), free = idxs().filter(i => !isOff(i)); S.seats = {}; free.forEach((p, n) => { if (ids[n]) S.seats[p] = ids[n]; }); paint(); tick();
        if (++k > 10) { clearInterval(anim); S.seats = res; S.date = K.today(); save(); paint(); B.querySelectorAll('.seat.on').forEach((e, n) => { e.style.animation = `pop .35s ${n * 18}ms both`; }); }
      }, 90);
    });
    B.querySelector('[data-flip]').addEventListener('click', () => { S.teacherView = !S.teacherView; save(); paint(); });
    O.querySelector('[data-r]').addEventListener('change', e => { S.rows = Math.max(1, Math.min(10, +e.target.value || 1)); S.off = S.off.filter(i => i < S.rows * S.cols); save(); paint(); });
    O.querySelector('[data-c]').addEventListener('change', e => { S.cols = Math.max(1, Math.min(12, +e.target.value || 1)); S.off = []; S.fixed = {}; S.seats = {}; save(); paint(); });
    O.querySelector('[data-pair]').addEventListener('change', e => { S.pair = e.target.checked; save(); paint(); });
    O.querySelector('[data-mix]').addEventListener('change', e => { S.mix = e.target.checked; save(); });
    O.querySelector('[data-prev]').addEventListener('change', e => { S.avoidPrev = e.target.checked; save(); });
    O.querySelectorAll('[data-mode] button').forEach(b => b.addEventListener('click', () => { mode = b.dataset.v; fixPick = null; paint(); }));
    O.querySelector('[data-ap]').addEventListener('click', () => apartEditor(c, paint));
    B.querySelector('[data-pr]').addEventListener('click', () => {
      const s = Store.settings(), cols = Array.from({ length: S.cols }, (_, k) => k), rows = Array.from({ length: S.rows }, (_, r) => r);
      const order = S.teacherView ? rows.slice().reverse() : rows, corder = S.teacherView ? cols.slice().reverse() : cols;
      K.printHTML('자리표', `<h1>${esc(s.cls || '우리 반')} 자리표</h1><p class="muted">${K.fmtDY(S.date)}</p>${S.teacherView ? '' : '<p style="text-align:center;border:1px solid #999;padding:2mm">칠판</p>'}<table style="table-layout:fixed">${order.map(r => `<tr>${corder.map(k => { const i = r * S.cols + k, sid = S.seats[i]; return `<td style="height:16mm;text-align:center;font-size:13pt;font-weight:700;${isOff(i) ? 'background:#eee' : ''}">${sid ? esc(K.sName(sid)) : ''}</td>`; }).join('')}</tr>`).join('')}</table>${S.teacherView ? '<p style="text-align:center;border:1px solid #999;padding:2mm;margin-top:3mm">칠판</p>' : ''}`);
    });
    const w = document.createElement('div'); w.className = 'stage'; w.append(B, O); el.append(w); paint();
    return () => clearInterval(anim);
  } });

  /* ── 5. 모둠 정하기 ── */
  App.add({ id: 'groups', group: 'room', name: '모둠 정하기', sub: '고르게 모둠 나누기', icon: 'group', render(el, c) {
    if (K.needStudents(el, c, '모둠 정하기')) return;
    let G = Object.assign({ by: 'count', n: 4, mix: true, groups: [], names: [], date: '' }, Store.doc('groups', {}));
    const save = () => Store.setDoc('groups', G), st = K.students();
    const B = tile('모둠', 'group'), O = tile('나누는 방법', 'gear', 'opt');
    B.querySelector('.th').insertAdjacentHTML('beforeend', `<span class="chip" data-dt></span><button class="btn sm" data-pr>${icon('doc')}인쇄</button>`);
    B.insertAdjacentHTML('beforeend', `<div class="grp-grid" data-g></div><p class="desc" data-hint>학생을 누른 뒤 다른 모둠을 누르면 옮길 수 있어요. 모둠 이름도 바로 고칠 수 있어요.</p><div class="row" style="justify-content:center"><button class="btn acc big" data-go-g>${icon('shuffle')}모둠 나누기</button></div>`);
    O.insertAdjacentHTML('beforeend', `<div class="seg" data-by><button data-v="count">모둠 수로</button><button data-v="size">모둠 인원으로</button></div>
      <div class="row"><span class="muted sm grow" data-bl></span><button class="btn icon sm" data-d="-1" aria-label="줄이기">${icon('minus')}</button><b data-n style="min-width:2rem;text-align:center"></b><button class="btn icon sm" data-d="1" aria-label="늘리기">${icon('plus')}</button></div>
      <label class="row sm"><input type="checkbox" data-mix> 남녀를 고르게 섞기</label>
      <button class="btn sm" data-ap>${icon('users')}떨어뜨릴 친구 <b data-apn></b></button><p class="note" data-info></p>`);
    let pick = null;
    const count = () => G.by === 'count' ? Math.max(1, Math.min(st.length, G.n)) : Math.max(1, Math.ceil(st.length / Math.max(1, G.n)));
    function paint() {
      O.querySelectorAll('[data-by] button').forEach(b => b.classList.toggle('on', b.dataset.v === G.by));
      O.querySelector('[data-bl]').textContent = G.by === 'count' ? '모둠 수' : '한 모둠 인원';
      O.querySelector('[data-n]').textContent = G.n; O.querySelector('[data-mix]').checked = G.mix;
      O.querySelector('[data-apn]').textContent = Store.doc('apart', []).length || '';
      const k = count(); O.querySelector('[data-info]').textContent = `${st.length}명 → ${k}모둠 (모둠마다 ${Math.floor(st.length / k)}~${Math.ceil(st.length / k)}명)`;
      B.querySelector('[data-dt]').textContent = G.date ? K.fmtD(G.date) : '아직 나누지 않았어요';
      const g = B.querySelector('[data-g]');
      g.innerHTML = G.groups.length ? G.groups.map((m, i) => `<div class="grp" data-gi="${i}"><input value="${esc(G.names[i] || (i + 1) + '모둠')}" data-nm="${i}" aria-label="모둠 이름"><div class="grp-m">${m.filter(id => Store.get('students', id)).map(id => { const s = Store.get('students', id); return `<button class="gm${pick === id ? ' on' : ''}" data-sid="${id}">${K.avatar(s, 'sm')}<span>${esc(s.name)}</span></button>`; }).join('')}</div></div>`).join('') : '<div class="empty" style="grid-column:1/-1">—</div>';
      g.querySelectorAll('[data-sid]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); pick = pick === b.dataset.sid ? null : b.dataset.sid; paint(); }));
      g.querySelectorAll('[data-gi]').forEach(d => d.addEventListener('click', e => { if (!pick || e.target.closest('input')) return; G.groups.forEach(m => { const i = m.indexOf(pick); if (i >= 0) m.splice(i, 1); }); G.groups[+d.dataset.gi].push(pick); pick = null; save(); paint(); }));
      g.querySelectorAll('[data-nm]').forEach(i => i.addEventListener('input', () => { G.names[+i.dataset.nm] = i.value; save(); }));
      K.hydrate(g);
    }
    function split() {
      const k = count(), apart = new Set(Store.doc('apart', []).map(p => key2(p[0], p[1])));
      for (let t = 0; t < 2000; t++) {
        const groups = Array.from({ length: k }, () => []);
        let order;
        if (G.mix) { const m = shuffle(st.filter(s => s.gender === '남')), f = shuffle(st.filter(s => s.gender === '여')), o = shuffle(st.filter(s => s.gender !== '남' && s.gender !== '여')); order = [...m, ...f, ...o]; }
        else order = shuffle(st);
        const start = rnd(k); order.forEach((s, i) => groups[(start + i) % k].push(s.id));
        const bad = groups.some(m => m.some((a, i) => m.slice(i + 1).some(b => apart.has(key2(a, b)))));
        if (!bad || t === 1999) { if (bad) c.toast('떨어뜨릴 친구를 모두 지키지 못했어요'); return groups.map(shuffle); }
      }
    }
    B.querySelector('[data-go-g]').addEventListener('click', () => {
      const res = split(); let n = 0; clearInterval(B._t);
      B._t = setInterval(() => { G.groups = split(); paint(); tick(); if (++n > 7) { clearInterval(B._t); G.groups = res; G.date = K.today(); if (G.names.length !== res.length) G.names = res.map((_, i) => G.names[i] || (i + 1) + '모둠'); save(); paint(); } }, 100);
    });
    O.querySelectorAll('[data-by] button').forEach(b => b.addEventListener('click', () => { G.by = b.dataset.v; G.n = G.by === 'count' ? 4 : 4; save(); paint(); }));
    O.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { G.n = Math.max(1, Math.min(st.length, G.n + +b.dataset.d)); save(); paint(); }));
    O.querySelector('[data-mix]').addEventListener('change', e => { G.mix = e.target.checked; save(); });
    O.querySelector('[data-ap]').addEventListener('click', () => apartEditor(c, paint));
    B.querySelector('[data-pr]').addEventListener('click', () => K.printHTML('모둠', `<h1>${esc(Store.settings().cls || '우리 반')} 모둠</h1><p class="muted">${K.fmtDY(G.date)}</p><table><tr><th style="width:25mm">모둠</th><th>학생</th></tr>${G.groups.map((m, i) => `<tr><td><b>${esc(G.names[i] || (i + 1) + '모둠')}</b></td><td style="font-size:13pt">${m.map(id => esc(K.sName(id))).join(', ')}</td></tr>`).join('')}</table>`));
    const w = document.createElement('div'); w.className = 'stage'; w.append(B, O); el.append(w); paint();
    return () => clearInterval(B._t);
  } });

  /* ── 6. 1인 1역 ── */
  const ROLES = ['칠판 지우기', '우유 가져오기', '분리수거', '창문 열고 닫기', '화분 물 주기', '컴퓨터·TV 끄기', '학습지 나눠 주기', '급식 도우미', '신발장 정리', '사물함 점검', '책꽂이 정리', '전등 끄기', '쓰레기통 비우기', '청소 도구 정리', '학급문고 관리', '알림장 확인 도우미', '체육 도구 챙기기', '교실 바닥 점검', '칠판 지우개 털기', '선생님 도우미'];
  App.add({ id: 'roles', group: 'room', name: '1인 1역', sub: '역할 나누기·돌리기', icon: 'role', render(el, c) {
    if (K.needStudents(el, c, '1인 1역')) return;
    let D = Object.assign({ roles: ROLES.slice(0, Math.max(8, K.students().length)), assign: {}, period: '', history: [] }, Store.doc('roles', {}));
    const save = () => Store.setDoc('roles', D), st = K.students();
    const B = tile('역할표', 'role'), O = tile('역할 목록', 'list', 'opt');
    B.querySelector('.th').insertAdjacentHTML('beforeend', `<input class="inp sm" data-per placeholder="예: 12월" style="width:8rem"><button class="btn sm" data-pr>${icon('doc')}인쇄</button>`);
    B.insertAdjacentHTML('beforeend', `<div class="role-grid" data-g></div><div class="row" style="justify-content:center"><button class="btn acc" data-rand>${icon('shuffle')}무작위로 나누기</button><button class="btn" data-rot>${icon('reset')}한 칸씩 돌리기</button><button class="btn ghost" data-clr>${icon('x')}비우기</button></div>`);
    O.insertAdjacentHTML('beforeend', `<textarea class="inp" rows="14" data-t></textarea><p class="desc">한 줄에 역할 하나씩. 학생 수(${st.length}명)보다 역할이 적으면 남는 학생은 역할 없이 남아요.</p><button class="btn sm" data-ok>${icon('check')}목록 저장</button>`);
    O.querySelector('[data-t]').value = D.roles.join('\n');
    B.querySelector('[data-per]').value = D.period || '';
    function paint() {
      const g = B.querySelector('[data-g]');
      g.innerHTML = D.roles.map((r, i) => { const sid = D.assign[i], s = sid && Store.get('students', sid); return `<div class="role"><b>${esc(r)}</b><select class="inp sm" data-i="${i}"><option value="">—</option>${st.map(x => `<option value="${x.id}"${x.id === sid ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>${s ? K.avatar(s, 'sm') : '<span class="av sm"></span>'}</div>`; }).join('');
      g.querySelectorAll('[data-i]').forEach(sel => sel.addEventListener('change', () => { const i = +sel.dataset.i, v = sel.value; Object.keys(D.assign).forEach(k => { if (D.assign[k] === v && +k !== i) delete D.assign[k]; }); if (v) D.assign[i] = v; else delete D.assign[i]; save(); paint(); }));
      K.hydrate(g);
      const used = new Set(Object.values(D.assign)), none = st.filter(s => !used.has(s.id));
      let n = B.querySelector('[data-none]'); if (!n) { n = document.createElement('p'); n.className = 'desc'; n.dataset.none = ''; g.after(n); }
      n.textContent = none.length ? `역할이 없는 학생: ${none.map(s => s.name).join(', ')}` : '모든 학생이 역할을 맡았어요.';
    }
    const snapshot = () => { if (Object.keys(D.assign).length) { D.history = [{ period: D.period, assign: Object.assign({}, D.assign), roles: D.roles.slice() }].concat(D.history || []).slice(0, 12); } };
    B.querySelector('[data-rand]').addEventListener('click', () => {
      snapshot(); const ids = shuffle(st.map(s => s.id)), prev = D.history[0] ? D.history[0].assign : {};
      let best = null; for (let t = 0; t < 200; t++) { const p = shuffle(ids), a = {}; D.roles.forEach((_, i) => { if (p[i]) a[i] = p[i]; }); const same = Object.keys(a).filter(i => prev[i] === a[i]).length; if (!best || same < best.same) best = { a, same }; if (!same) break; }
      D.assign = best.a; save(); paint(); c.toast('지난번과 같은 역할이 되지 않게 나눴어요');
    });
    B.querySelector('[data-rot]').addEventListener('click', () => {
      snapshot(); const n = D.roles.length, a = {}; Object.entries(D.assign).forEach(([i, s]) => { a[(+i + 1) % n] = s; }); D.assign = a; save(); paint();
    });
    B.querySelector('[data-clr]').addEventListener('click', () => { snapshot(); D.assign = {}; save(); paint(); });
    B.querySelector('[data-per]').addEventListener('input', e => { D.period = e.target.value; save(); });
    O.querySelector('[data-ok]').addEventListener('click', () => { const old = D.roles; D.roles = O.querySelector('[data-t]').value.split('\n').map(s => s.trim()).filter(Boolean); const a = {}; Object.entries(D.assign).forEach(([i, s]) => { const j = D.roles.indexOf(old[+i]); if (j >= 0) a[j] = s; }); D.assign = a; save(); paint(); c.toast('역할 목록을 저장했어요'); });
    B.querySelector('[data-pr]').addEventListener('click', () => K.printHTML('1인 1역', `<h1>${esc(Store.settings().cls || '우리 반')} 1인 1역${D.period ? ' (' + esc(D.period) + ')' : ''}</h1><table><tr><th>역할</th><th style="width:40mm">맡은 사람</th></tr>${D.roles.map((r, i) => `<tr><td style="font-size:12pt">${esc(r)}</td><td style="font-size:13pt;font-weight:700">${D.assign[i] ? esc(K.sName(D.assign[i])) : ''}</td></tr>`).join('')}</table>`));
    const w = document.createElement('div'); w.className = 'stage'; w.append(B, O); el.append(w); paint();
  } });
})();
