/* schola365 — 새 수업 도구 5개: 수업 단계 타이머 · 활동 신호등 · 소음 측정기 · 주사위·동전 · 문구 크게 띄우기
   버전: 1.8.0 · 제작자: 김동규 (kukule12@gmail.com) · © 2026 김동규. All rights reserved. */
(() => {
  const { icon, esc } = App;
  const { TC, TC_ON, TC_TX, SND, reveal, opt, stageTile, layout, rnd, histHTML } = window.ClassFX;
  const fmt = s => { s = Math.max(0, Math.ceil(s)); const m = Math.floor(s / 60), x = s % 60; return String(m).padStart(2, '0') + ':' + String(x).padStart(2, '0'); };

  /* 9. 수업 단계 타이머 — 도입·활동·정리처럼 단계를 적어 두면 차례로 넘어가요 */
  const SP = { i: 0, run: false, endAt: 0, left: -1, done: false };
  const parseSteps = txt => txt.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^(.*?)[\s,·:]*(\d+(?:\.\d+)?)\s*분?$/); return m && m[1].trim() ? { n: m[1].trim(), m: Math.max(.5, Math.min(180, +m[2])) } : { n: l, m: 5 }; }).slice(0, 8);
  App.add({ id: 'steps', group: 'class', name: '수업 단계 타이머', sub: '도입·활동·정리 차례로', icon: 'steps', render(el, c) {
    const st = stageTile(), op = opt('단계');
    const def = '도입 5\n활동 1 15\n활동 2 15\n정리 5';
    op.insertAdjacentHTML('beforeend', `<label class="fld"><span>한 줄에 한 단계 (이름 뒤에 분)</span><textarea class="inp" rows="7" data-tx placeholder="${def}">${esc(c.S.get('steps', def))}</textarea></label>
      <p class="desc">최대 8단계. 한 단계가 끝나면 '딩' 소리와 함께 다음 단계로 넘어가요. 키보드: Space 시작·멈춤, → 다음 단계, R 처음부터.</p>`);
    const ta = op.querySelector('[data-tx]');
    let L = parseSteps(ta.value), iv = 0;
    const dur = i => L[i] ? L[i].m * 60 : 0;
    const leftNow = () => SP.run ? Math.max(0, (SP.endAt - Date.now()) / 1000) : (SP.left < 0 ? dur(SP.i) : SP.left);
    function sync() {          // 다른 화면에 있다 와도 시간에 맞게 단계를 넘김
      let moved = false;
      while (SP.run && Date.now() >= SP.endAt) {
        if (SP.i >= L.length - 1) { SP.run = false; SP.left = 0; SP.done = true; SND.alarm(); finish(); break; }
        SP.i++; SP.endAt += dur(SP.i) * 1000; moved = true;
      }
      if (moved && SP.run) SND.ding();
    }
    function finish() { reveal(st, { alarm: true, label: '수업 단계 타이머', name: '모두 끝!', actions: [['처음부터', 'reset', reset, true]] }); }
    function reset() { SP.i = 0; SP.run = false; SP.left = -1; SP.done = false; paint(); }
    function start() { if (SP.done) reset(); SP.run = true; SP.endAt = Date.now() + leftNow() * 1000; SND.pop(); paint(); }
    function pause() { SP.left = leftNow(); SP.run = false; paint(); }
    function next() { if (SP.i >= L.length - 1) { SP.run = false; SP.left = 0; SP.done = true; finish(); paint(); return; } SP.i++; SP.left = -1; if (SP.run) SP.endAt = Date.now() + dur(SP.i) * 1000; SND.ding(); paint(); }
    function paint() {
      sync();
      if (!L.length) { st.innerHTML = '<p class="st-sub">설정에서 단계를 적어 주세요</p>'; return; }
      if (SP.i >= L.length) SP.i = L.length - 1;
      const left = leftNow(), cur = L[SP.i], nx = L[SP.i + 1], tot = L.reduce((a, s) => a + s.m, 0);
      if (!st.querySelector('.sp')) {
        st.innerHTML = `<div class="sp"><div class="sp-strip" data-strip></div><div class="sp-now"><div class="st-sub" data-k></div><div class="sp-name" data-nm></div><div class="sp-time" data-t></div><div class="sp-bar"><i data-b></i></div><div class="st-sub" data-nx></div></div>
          <div class="row" style="justify-content:center"><button class="btn acc big" data-run data-main></button><button class="btn big keep" data-next>${icon('dn')}다음 단계</button><button class="btn big keep" data-reset>${icon('reset')}처음부터</button></div></div>`;
        st.querySelector('[data-run]').addEventListener('click', () => SP.run ? pause() : start());
        st.querySelector('[data-next]').addEventListener('click', next);
        st.querySelector('[data-reset]').addEventListener('click', reset);
      }
      const k = SP.i % 8;
      st.querySelector('[data-strip]').innerHTML = L.map((s, i) => { const f = i < SP.i || (SP.done && i === SP.i) ? 1 : i === SP.i ? 1 - left / dur(i) : 0; return `<div style="flex:${s.m};--c:${TC[i % 8]}" class="${i === SP.i && !SP.done ? 'on' : ''}"><span><i style="width:${(f * 100).toFixed(1)}%"></i></span><b>${esc(s.n)}</b><small>${s.m}분</small></div>`; }).join('');
      st.querySelector('[data-k]').textContent = `${SP.i + 1}단계 / ${L.length} · 모두 ${tot}분`;
      const nm = st.querySelector('[data-nm]'); nm.textContent = cur.n; nm.style.color = TC_TX(k);
      const t = st.querySelector('[data-t]'); t.textContent = fmt(left); t.classList.toggle('last', SP.run && left <= 10);
      const b = st.querySelector('[data-b]'); b.style.width = ((1 - left / dur(SP.i)) * 100).toFixed(2) + '%'; b.style.background = TC[k];
      st.querySelector('[data-nx]').textContent = SP.done ? '모든 단계가 끝났어요' : nx ? `다음: ${nx.n} (${nx.m}분)` : '마지막 단계예요';
      st.querySelector('[data-run]').innerHTML = SP.run ? icon('pause') + '멈춤' : icon('play') + (SP.left > 0 && SP.left < dur(SP.i) ? '이어서' : '시작');
    }
    ta.addEventListener('input', () => { c.S.set('steps', ta.value); L = parseSteps(ta.value); if (!SP.run) { SP.left = -1; if (SP.i >= L.length) SP.i = 0; } paint(); });
    const onKey = e => { if (e.key === 'ArrowRight' && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) { e.preventDefault(); e.stopPropagation(); next(); } };
    document.addEventListener('keydown', onKey, true);
    layout(el, st, op); paint();
    iv = setInterval(() => { if (SP.run) paint(); }, 200);
    return () => { clearInterval(iv); document.removeEventListener('keydown', onKey, true); };
  } });

  /* 10. 활동 신호등 — 지금 어떤 목소리로 활동하는지 색으로 보여 줘요 */
  const SIG = ['#D64541', '#E2A03F', '#4E9A57'];
  App.add({ id: 'signal', group: 'class', name: '활동 신호등', sub: '지금 활동 소리 크기', icon: 'signal', render(el, c) {
    const st = stageTile(), op = opt('신호 이름');
    const def = ['조용히 혼자 해요', '짝과 속삭여요', '모둠끼리 이야기해요'];
    let lbl = c.S.get('signal_lbl', def), cur = c.S.get('signal_cur', 0);
    op.insertAdjacentHTML('beforeend', ['빨강', '노랑', '초록'].map((n, i) => `<label class="fld"><span>${n}</span><input class="inp" data-l="${i}" value="${esc(lbl[i] || '')}" maxlength="24"></label>`).join('') + `<p class="desc">불을 누르거나 키보드 1·2·3을 눌러 바꿔요. Space를 누르면 차례로 바뀌어요.</p>`);
    st.innerHTML = `<div class="sg"><div class="sg-box">${SIG.map((col, i) => `<button class="sg-lamp" style="--c:${col}" data-i="${i}" data-key="${i + 1}" aria-label="${['빨강', '노랑', '초록'][i]}"></button>`).join('')}</div>
      <div class="sg-txt"><div class="sg-k" data-k></div><div class="sg-l" data-l></div></div><button data-main hidden></button></div>`;
    function paint(sound) {
      st.querySelectorAll('.sg-lamp').forEach((b, i) => b.classList.toggle('on', i === cur));
      st.querySelector('[data-k]').textContent = ['빨간불', '노란불', '초록불'][cur];
      const l = st.querySelector('[data-l]'); l.textContent = lbl[cur] || ''; l.style.color = cur === 1 ? '#A87318' : SIG[cur];
      l.classList.remove('in'); void l.offsetWidth; l.classList.add('in');
      if (sound) SND.pop();
    }
    const set = i => { cur = i; c.S.set('signal_cur', cur); paint(true); };
    st.querySelectorAll('.sg-lamp').forEach(b => b.addEventListener('click', () => set(+b.dataset.i)));
    st.querySelector('[data-main]').addEventListener('click', () => set((cur + 1) % 3));
    op.querySelectorAll('[data-l]').forEach(inp => inp.addEventListener('input', () => { lbl[+inp.dataset.l] = inp.value; c.S.set('signal_lbl', lbl); paint(); }));
    layout(el, st, op); paint();
  } });

  /* 11. 소음 측정기 — 마이크로 교실 소리 크기를 재요. 소리는 어디에도 저장하거나 보내지 않아요 */
  App.add({ id: 'noise', group: 'class', name: '소음 측정기', sub: '교실 소리 크기 보기', icon: 'noise', render(el, c) {
    const st = stageTile(), op = opt('기준');
    let lim = c.S.get('noise_lim', 60);
    op.insertAdjacentHTML('beforeend', `<label class="fld"><span>허용 크기 <b data-lv>${lim}</b></span><input type="range" min="20" max="95" value="${lim}" data-lim></label>
      <label class="row sm"><input type="checkbox" data-al ${c.S.get('noise_al', false) ? 'checked' : ''}> 너무 시끄러우면 알림 소리</label>
      <p class="desc">마이크 소리는 이 기기 안에서 크기만 재고, 녹음하거나 어디에 보내지 않아요. 교실이 조용할 때 막대가 너무 높으면 허용 크기를 올려 주세요.</p>`);
    const R = 80, CIRC = Math.PI * 2 * R * .75;
    st.innerHTML = `<div class="nz"><div class="nz-g"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="${R}" fill="none" stroke="#efebe7" stroke-width="18" stroke-linecap="round" stroke-dasharray="${CIRC} 999" transform="rotate(135 100 100)"/>
      <circle data-arc cx="100" cy="100" r="${R}" fill="none" stroke="#4E9A57" stroke-width="18" stroke-linecap="round" stroke-dasharray="0 999" transform="rotate(135 100 100)"/><line data-mk x1="100" y1="8" x2="100" y2="34" stroke="#2E2A27" stroke-width="3.5" stroke-linecap="round"/></svg>
      <div class="nz-c"><b data-st>준비</b><small data-pc></small></div></div>
      <div class="nz-q"><span>조용히 지킨 시간</span><b data-q>00:00</b><small data-best></small></div>
      <div class="row" style="justify-content:center"><button class="btn acc big" data-run data-main>${icon('play')}측정 시작</button></div></div>`;
    const arc = st.querySelector('[data-arc]'), mk = st.querySelector('[data-mk]'), sEl = st.querySelector('[data-st]'), pc = st.querySelector('[data-pc]'), rb = st.querySelector('[data-run]');
    const qEl = st.querySelector('[data-q]'), bestEl = st.querySelector('[data-best]');
    let stream = null, ac = null, an = null, buf = null, raf = 0, lvl = 0, over = 0, quietFrom = 0, best = 0, lastAl = 0;
    const placeMk = () => { const a = (135 + 270 * lim / 100) * Math.PI / 180; mk.setAttribute('x1', (100 + 70 * Math.cos(a)).toFixed(1)); mk.setAttribute('y1', (100 + 70 * Math.sin(a)).toFixed(1)); mk.setAttribute('x2', (100 + 92 * Math.cos(a)).toFixed(1)); mk.setAttribute('y2', (100 + 92 * Math.sin(a)).toFixed(1)); };
    placeMk();
    op.querySelector('[data-lim]').addEventListener('input', e => { lim = +e.target.value; op.querySelector('[data-lv]').textContent = lim; c.S.set('noise_lim', lim); placeMk(); });
    op.querySelector('[data-al]').addEventListener('change', e => c.S.set('noise_al', e.target.checked));
    function loop(now) {
      an.getFloatTimeDomainData(buf);
      let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
      const db = 20 * Math.log10(Math.sqrt(s / buf.length) + 1e-8), v = Math.max(0, Math.min(100, (db + 62) / 52 * 100));
      lvl += (v - lvl) * (v > lvl ? .35 : .08);
      const state = lvl >= lim ? 2 : lvl >= lim * .8 ? 1 : 0;
      over = state === 2 ? over + 1 : Math.max(0, over - 2);
      const loud = over > 25;
      const col = loud ? '#D64541' : state ? '#E2A03F' : '#4E9A57';
      arc.setAttribute('stroke', col); arc.setAttribute('stroke-dasharray', `${(CIRC * lvl / 100).toFixed(1)} 999`);
      sEl.textContent = loud ? '너무 시끄러워요' : state ? '조금 커요' : '좋아요'; sEl.style.color = loud ? col : state ? '#A87318' : col;
      pc.textContent = '소리 ' + Math.round(lvl) + ' · 기준 ' + lim;
      if (loud) { quietFrom = performance.now(); if (c.S.get('noise_al', false) && now - lastAl > 4000) { lastAl = now; SND.alarm(); } }
      const q = (performance.now() - quietFrom) / 1000; if (q > best) best = q;
      qEl.textContent = fmt(q); bestEl.textContent = best > 5 ? '가장 오래 ' + fmt(best) : '';
      raf = requestAnimationFrame(loop);
    }
    async function startM() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      } catch (e) { sEl.textContent = '마이크를 쓸 수 없어요'; sEl.style.color = 'var(--muted)'; pc.textContent = '주소창 옆에서 마이크를 허용해 주세요'; return; }
      ac = new (window.AudioContext || window.webkitAudioContext)(); an = ac.createAnalyser(); an.fftSize = 2048; buf = new Float32Array(an.fftSize);
      ac.createMediaStreamSource(stream).connect(an);
      quietFrom = performance.now(); best = 0; over = 0;
      rb.innerHTML = icon('pause') + '측정 멈춤'; raf = requestAnimationFrame(loop);
    }
    function stopM() { cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach(t => t.stop()); if (ac) ac.close().catch(() => {}); stream = ac = null; rb.innerHTML = icon('play') + '측정 시작'; sEl.textContent = '멈춤'; sEl.style.color = 'var(--muted)'; }
    rb.addEventListener('click', () => stream ? stopM() : startM());
    layout(el, st, op);
    return stopM;
  } });

  /* 12. 주사위·동전 */
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const face = v => `<div class="dc-f">${Array.from({ length: 9 }, (_, i) => `<i${PIPS[v].includes(i) ? ' class="p"' : ''}></i>`).join('')}</div>`;
  App.add({ id: 'dice', group: 'class', name: '주사위·동전', sub: '굴리고 던지기', icon: 'dice', render(el, c) {
    const st = stageTile(), op = opt('설정');
    let mode = c.S.get('dice_mode', 'dice'), n = c.S.get('dice_n', 2), hist = [], cnt = [0, 0], busy = false, timers = [];
    const coinL = c.S.get('coin_lbl', ['앞', '뒤']);
    op.insertAdjacentHTML('beforeend', `<div class="row"><label class="fld" style="flex:1"><span>동전 앞면 이름</span><input class="inp" data-c0 value="${esc(coinL[0])}" maxlength="8"></label><label class="fld" style="flex:1"><span>뒷면 이름</span><input class="inp" data-c1 value="${esc(coinL[1])}" maxlength="8"></label></div>`);
    op.querySelectorAll('[data-c0],[data-c1]').forEach((inp, i) => inp.addEventListener('input', () => { coinL[i] = inp.value || ['앞', '뒤'][i]; c.S.set('coin_lbl', coinL); if (mode === 'coin') paint(); }));
    function paint() {
      timers.forEach(clearTimeout); timers = []; busy = false;
      const top = `<div class="dc-top"><div class="seg" data-m>${[['dice', '주사위'], ['coin', '동전']].map(([v, n]) => `<button data-v="${v}" class="${v === mode ? 'on' : ''}">${n}</button>`).join('')}</div>`;
      if (mode === 'dice') {
        st.innerHTML = `<div class="dc">${top}<div class="seg dc-n">${[1, 2, 3, 4].map(k => `<button data-n="${k}" class="${k === n ? 'on' : ''}" data-key="${k}">${k}개</button>`).join('')}</div></div>
          <div class="dc-row" data-row>${Array.from({ length: n }, () => `<div class="dc-d">${face(1 + rnd(6))}</div>`).join('')}</div><div class="dc-sum" data-sum>&nbsp;</div>
          <button class="btn acc big" data-roll data-main>${icon('dice')}굴리기</button><div class="hist" data-h></div></div>`;
        st.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => { n = +b.dataset.n; c.S.set('dice_n', n); hist = []; paint(); }));
        st.querySelector('[data-roll]').addEventListener('click', roll);
      } else {
        st.innerHTML = `<div class="dc">${top}</div><div class="cn-w"><div class="cn" data-cn><div class="cn-a">${esc(coinL[0])}</div><div class="cn-b">${esc(coinL[1])}</div></div></div><div class="dc-sum" data-sum>&nbsp;</div>
          <button class="btn acc big" data-roll data-main>${icon('reset')}던지기</button><div class="cn-cnt" data-cnt></div><div class="hist" data-h></div></div>`;
        st.querySelector('[data-roll]').addEventListener('click', toss);
        count();
      }
      st.querySelectorAll('[data-m] button').forEach(b => b.addEventListener('click', () => { if (b.dataset.v === mode) return; mode = b.dataset.v; c.S.set('dice_mode', mode); hist = []; cnt = [0, 0]; paint(); }));
    }
    function roll() {
      if (busy) return; busy = true;
      const ds = [...st.querySelectorAll('.dc-d')], vals = ds.map(() => 1 + rnd(6));
      ds.forEach(d => d.classList.add('rl')); st.querySelector('[data-sum]').innerHTML = '&nbsp;';
      let k = 0; const swap = () => { ds.forEach(d => d.innerHTML = face(1 + rnd(6))); SND.tick(); if (++k < 9) timers.push(setTimeout(swap, 40 + k * 12)); else { ds.forEach((d, i) => { d.innerHTML = face(vals[i]); d.classList.remove('rl'); }); done(); } };
      SND.whoosh(); swap();
      function done() {
        busy = false; const sum = vals.reduce((a, b) => a + b, 0);
        st.querySelector('[data-sum]').innerHTML = n > 1 ? `합 <b>${sum}</b>` : `<b>${sum}</b>`;
        hist.push({ n: n > 1 ? vals.join('+') + '=' + sum : String(sum) }); st.querySelector('[data-h]').innerHTML = histHTML(hist, 10); SND.ding();
      }
    }
    let ang = 0;
    function toss() {
      if (busy) return; busy = true;
      const v = rnd(2), cn = st.querySelector('[data-cn]');
      ang += 1800 + (v === (Math.round(ang / 180) % 2) ? 0 : 180);
      cn.style.transform = `rotateY(${ang}deg)`; st.querySelector('[data-sum]').innerHTML = '&nbsp;'; SND.whoosh();
      timers.push(setTimeout(() => { busy = false; cnt[v]++; st.querySelector('[data-sum]').innerHTML = `<b>${esc(coinL[v])}</b>`; hist.push({ n: coinL[v], c: v ? '#8E8780' : '#E2A03F' }); st.querySelector('[data-h]').innerHTML = histHTML(hist, 14); count(); SND.ding(); }, 1600));
    }
    function count() { const e = st.querySelector('[data-cnt]'); if (e) e.innerHTML = cnt[0] + cnt[1] ? `${esc(coinL[0])} <b>${cnt[0]}</b> · ${esc(coinL[1])} <b>${cnt[1]}</b>` : ''; }
    layout(el, st, op); paint();
    return () => timers.forEach(clearTimeout);
  } });

  /* 13. 문구 크게 띄우기 — 글을 무대에 꽉 차게. 글자를 눌러 바로 고쳐요 */
  const THEMES = [['흰 바탕', '#ffffff', '#1d1d1f'], ['주황 바탕', '#D97757', '#ffffff'], ['검정 바탕', '#2E2A27', '#ffffff']];
  App.add({ id: 'say', group: 'class', name: '문구 크게 띄우기', sub: '안내 문구를 화면 가득', icon: 'say', render(el, c) {
    const st = stageTile('say-stage'), op = opt('자주 쓰는 문구');
    const def = ['조용히 해 주세요', '자리에 앉아 주세요', '교과서를 펴 주세요', '모둠끼리 의논해요', '정리할 시간이에요'];
    let list = c.S.get('say_list', def), th = c.S.get('say_th', 0);
    op.insertAdjacentHTML('beforeend', `<label class="fld"><span>한 줄에 하나 (앞의 9개는 키보드 1~9)</span><textarea class="inp" rows="8" data-tx>${esc(list.join('\n'))}</textarea></label><p class="desc">무대의 글자를 눌러 바로 고칠 수 있어요. 줄을 바꾸려면 Enter.</p>`);
    st.innerHTML = `<div class="say"><div class="say-t" contenteditable="true" spellcheck="false" data-t></div></div>
      <div class="say-bar"><div class="say-q" data-q></div><div class="say-th">${THEMES.map(([n, bg, fg], i) => `<button data-th="${i}" style="--bg:${bg};--fg:${fg}" title="${n}" aria-label="${n}">가</button>`).join('')}</div></div>`;
    const t = st.querySelector('[data-t]'), box = st.querySelector('.say');
    t.innerText = c.S.get('say_cur', def[0]);
    function fit() {
      const W = box.clientWidth - 16, H = box.clientHeight - 16; if (W <= 0 || H <= 0) return;
      let lo = 16, hi = 600;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; t.style.fontSize = m + 'px'; if (t.scrollWidth <= W && t.scrollHeight <= H) lo = m; else hi = m; }
      t.style.fontSize = Math.floor(lo * .92) + 'px';
    }
    function paintTheme() { const [, bg, fg] = THEMES[th]; st.style.setProperty('--sbg', bg); st.style.setProperty('--sfg', fg); st.querySelectorAll('[data-th]').forEach(b => b.classList.toggle('on', +b.dataset.th === th)); }
    function paintQ() { st.querySelector('[data-q]').innerHTML = list.slice(0, 9).map((s, i) => `<button data-s="${i}" data-key="${i + 1}">${esc(s)}</button>`).join(''); st.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => { t.innerText = list[+b.dataset.s]; c.S.set('say_cur', t.innerText); fit(); SND.pop(); })); }
    t.addEventListener('input', () => { c.S.set('say_cur', t.innerText); fit(); });
    st.querySelectorAll('[data-th]').forEach(b => b.addEventListener('click', () => { th = +b.dataset.th; c.S.set('say_th', th); paintTheme(); }));
    op.querySelector('[data-tx]').addEventListener('input', e => { list = e.target.value.split('\n').map(s => s.trim()).filter(Boolean); c.S.set('say_list', list); paintQ(); });
    const ro = new ResizeObserver(() => fit()); ro.observe(box);
    layout(el, st, op); paintTheme(); paintQ(); fit();
    document.fonts && document.fonts.ready.then(fit);
    return () => ro.disconnect();
  } });
})();
