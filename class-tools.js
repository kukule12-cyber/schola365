/* schola365 — 수업 도구
   버전: 1.8.0 · 제작자: 김동규 (kukule12@gmail.com) · © 2026 김동규. All rights reserved.
   1.8.0: 무대 먼저(설정은 서랍), 도구 화면 안의 팀 색 8가지, 결과 카드, 효과음(켜고 끄기), 단축키(Space·R·숫자·Esc) */
(() => {
  const { icon, esc } = App;
  const rnd = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* 팀 색 8가지 — 도구 화면(무대) 안에서만 씀. 노랑은 글자를 진하게 */
  const TC = ['#D97757', '#2F8F83', '#3D6FD1', '#E2A03F', '#7A5BC4', '#4E9A57', '#C8507E', '#5C6672'];
  const TC_ON = i => (i % 8 === 3 ? '#2b1d05' : '#ffffff');      // 색 바탕 위 글자
  const TC_TX = i => (i % 8 === 3 ? '#A87318' : TC[i % 8]);      // 흰 바탕 위 큰 글자
  const TEAM = TC;

  /* 이름 입력 칸(우리 반 명단 불러오기) */
  function namesBox(c, key, ph = '한 줄에 하나씩', def = []) {
    const saved = c.S.get(key);
    const init = saved && saved.length ? saved : (c.roster().length ? c.roster() : def);
    const wrap = document.createElement('div'); wrap.className = 'col';
    wrap.innerHTML = `<label class="fld"><span>이름(또는 항목)</span><textarea class="inp" rows="8" placeholder="${ph}">${esc(init.join('\n'))}</textarea></label>
      <div class="row"><button class="btn sm" data-r>${icon('users')}우리 반 명단</button><button class="btn sm ghost" data-e>${icon('edit')}명단 고치기</button><span class="muted sm grow" data-n style="text-align:right"></span></div>`;
    const ta = wrap.querySelector('textarea'), n = wrap.querySelector('[data-n]');
    const get = () => ta.value.split('\n').map(s => s.trim()).filter(Boolean);
    const upd = () => { n.textContent = get().length + '개'; c.S.set(key, get()); wrap.dispatchEvent(new Event('change')); };
    ta.addEventListener('input', upd);
    wrap.querySelector('[data-r]').addEventListener('click', () => { const r = c.roster(); if (!r.length) { c.toast('먼저 우리 반 명단을 적어 주세요'); c.editRoster(l => { ta.value = l.join('\n'); upd(); }); return; } ta.value = r.join('\n'); upd(); });
    wrap.querySelector('[data-e]').addEventListener('click', () => c.editRoster(l => { ta.value = l.join('\n'); upd(); }));
    n.textContent = get().length + '개';
    return { el: wrap, get, set: list => { ta.value = list.join('\n'); upd(); } };
  }
  // 설정 칸: 아이콘 칩 없이 제목만
  const opt = (title) => { const o = document.createElement('section'); o.className = 'tile opt'; o.innerHTML = `<div class="th"><h2 class="h2">${title}</h2></div>`; return o; };
  const stageTile = (cls = '') => { const s = document.createElement('section'); s.className = 'tile big-stage ' + cls; return s; };
  function layout(el, st, op) { const w = document.createElement('div'); w.className = 'stage ct'; w.append(st); if (op) w.append(op); el.append(w); }

  /* ── 효과음: 짧고 또렷한 소리. 머리말의 스피커 버튼으로 끄고 켬 ── */
  let audio = null;
  const AC = () => { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume(); return audio; };
  const sndOn = () => App.S.get('snd', true);
  function tone(f, at, dur, { type = 'sine', vol = .2, to = 0, att = .008 } = {}) {
    const a = AC(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .02);
  }
  const SND = {
    tick() { if (!sndOn()) return; try { tone(2200, 0, .035, { type: 'triangle', vol: .09, att: .002 }); } catch (e) {} },
    flip() { if (!sndOn()) return; try { tone(520, 0, .07, { type: 'triangle', vol: .1, to: 900, att: .003 }); } catch (e) {} },
    whoosh() { if (!sndOn()) return; try { tone(180, 0, .45, { type: 'sine', vol: .12, to: 620, att: .05 }); } catch (e) {} },
    ding() { if (!sndOn()) return; try { tone(1318.5, 0, 1.1, { vol: .22 }); tone(2637, 0, .7, { vol: .06 }); } catch (e) {} },
    win() { if (!sndOn()) return; try { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * .11, i === 3 ? .9 : .22, { type: 'triangle', vol: .2 })); } catch (e) {} },
    pop() { if (!sndOn()) return; try { tone(660, 0, .12, { type: 'sine', vol: .18, to: 1320, att: .004 }); } catch (e) {} },
    down() { if (!sndOn()) return; try { tone(520, 0, .16, { type: 'sine', vol: .14, to: 300, att: .004 }); } catch (e) {} },
    alarm() { if (!sndOn()) return; try { for (let k = 0; k < 3; k++) [0, .16].forEach(d => tone(988, k * .7 + d, .13, { type: 'square', vol: .08, att: .004 })); tone(1318.5, 2.2, 1, { vol: .2 }); } catch (e) {} }
  };
  // 예전 이름 그대로 쓰는 곳을 위해
  const beep = (n = 3, f = 880) => { if (n >= 3) SND.alarm(); else if (n === 0) SND.pop(); else SND.ding(); };
  const tick = () => SND.tick();

  /* ── 결과 카드: 무대 위에 크게 띄움 ── */
  function reveal(st, { label = '', name = '', color = '', sub = '', alarm = false, burst = true, actions = [], onClose = null }) {
    st.querySelectorAll(':scope > .rv').forEach(x => x.remove());
    const rv = document.createElement('div'); rv.className = 'rv' + (alarm ? ' alarm' : ''); if (color) rv.style.setProperty('--rc', color);
    const parts = burst && !alarm ? Array.from({ length: 22 }, (_, i) => { const ang = Math.random() * Math.PI * 2, d = 120 + Math.random() * 260; return `<i style="--c:${TC[i % 8]};--x:${Math.cos(ang) * d}px;--y:${Math.sin(ang) * d - 60}px;--r:${rnd(540) - 270}deg;animation-delay:${rnd(120)}ms"></i>`; }).join('') : '';
    rv.innerHTML = `${parts ? `<div class="rv-burst">${parts}</div>` : ''}${label ? `<div class="rv-l">${esc(label)}</div>` : ''}<div class="rv-n">${esc(name)}</div>${sub ? `<div class="rv-s">${esc(sub)}</div>` : ''}
      <div class="row">${actions.map(([t, ic, , main], i) => `<button class="btn ${main ? 'acc big' : 'big keep'}" data-a="${i}"${main ? ' data-main' : ''}>${ic ? icon(ic) : ''}${esc(t)}</button>`).join('')}<button class="btn big keep" data-close>${icon('x')}닫기</button></div>`;
    let closed = false;
    const close = () => { if (closed) return; closed = true; rv.remove(); if (onClose) onClose(); };
    rv.querySelector('[data-close]').addEventListener('click', close);
    rv.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => { close(); actions[+b.dataset.a][2](); }));
    st.append(rv);
    return close;
  }
  const histHTML = (list, max = 12) => list.slice(-max).map((h, i, a) => `<span class="${i === a.length - 1 ? 'new' : ''}"><i style="--c:${h.c || 'var(--accent)'}"></i>${esc(h.n)}</span>`).join('');
  const idleNames = (names, max = 40) => `<div class="idle-names">${names.slice(0, max).map(n => `<span>${esc(n)}</span>`).join('')}${names.length > max ? `<span>+${names.length - max}</span>` : ''}</div>`;

  window.ClassFX = { TC, TC_ON, TC_TX, SND, reveal, opt, stageTile, layout, rnd, shuffle, histHTML };

  /* 1. 순서 정하기 — 전체 순서는 카드가 차례로 뒤집히고, 한 명씩은 슬롯이 돌다가 멈춤 */
  App.add({ id: 'order', group: 'class', name: '순서 정하기', sub: '무작위 순서·한 명씩 뽑기', icon: 'order', render(el, c) {
    const st = stageTile(), op = opt('설정');
    const nb = namesBox(c, 'order_names');
    const mode = c.S.get('order_mode', 'all');
    op.insertAdjacentHTML('beforeend', `<div class="seg" data-m><button data-v="all">전체 순서</button><button data-v="one">한 명씩 뽑기</button></div>
      <label class="row sm" data-rm><input type="checkbox" checked> 뽑힌 사람은 다음에 빼기</label>`);
    op.append(nb.el);
    let m = mode, picked = [], timers = [], raf = 0;
    const clear = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); };
    const segBtns = op.querySelectorAll('[data-m] button');
    const setM = v => { m = v; c.S.set('order_mode', v); segBtns.forEach(b => b.classList.toggle('on', b.dataset.v === v)); op.querySelector('[data-rm]').hidden = v !== 'one'; picked = []; idle(); };
    segBtns.forEach(b => b.addEventListener('click', () => setM(b.dataset.v)));
    function idle() {
      clear();
      const names = nb.get();
      st.innerHTML = `<div class="col" style="justify-items:center;gap:1.3rem;width:100%"><div class="st-q">${m === 'all' ? '누가 먼저일까요?' : '누구 차례일까요?'}</div>
        ${names.length ? idleNames(names) : '<p class="st-sub">설정에서 이름을 적어 주세요</p>'}
        <button class="btn acc big" data-go-b data-main>${icon('shuffle')}${m === 'all' ? '순서 정하기' : '한 명 뽑기'}</button>
        <p class="st-sub sm">${names.length}명 · 설정에서 이름과 방식을 바꿀 수 있어요</p></div>`;
      st.querySelector('[data-go-b]').addEventListener('click', run);
    }
    function run() {
      let names = nb.get();
      if (m === 'one' && op.querySelector('[data-rm] input').checked) names = names.filter(n => !picked.includes(n));
      if (!names.length) { c.toast(m === 'one' && picked.length ? '모두 뽑았어요' : '이름을 적어 주세요'); return; }
      clear();
      if (m === 'all') {
        const list = shuffle(names);
        st.innerHTML = `<div class="col" style="width:100%;gap:1.1rem;justify-items:center"><div class="o-deck" data-g>${list.map((n, i) => `<div class="o-card"><div class="o-back"></div><div class="o-front${i === 0 ? ' first' : ''}"><b>${i + 1}</b><span>${esc(n)}</span></div></div>`).join('')}</div>
          <div class="row" style="justify-content:center"><button class="btn acc big" data-again data-main>${icon('shuffle')}다시 섞기</button><button class="btn big keep" data-reset>${icon('reset')}처음으로</button></div></div>`;
        SND.whoosh();
        const cards = st.querySelectorAll('.o-card'), gap = Math.max(45, Math.min(180, 2600 / cards.length));
        cards.forEach((cd, i) => timers.push(setTimeout(() => { cd.classList.add('up'); SND.flip(); if (i === cards.length - 1) timers.push(setTimeout(SND.ding, 350)); }, 350 + i * gap)));
        st.querySelector('[data-again]').addEventListener('click', run);
        st.querySelector('[data-reset]').addEventListener('click', idle);
      } else {
        const final = names[rnd(names.length)], N = 34;
        const reel = Array.from({ length: N }, (_, i) => i === N - 1 ? final : names[rnd(names.length)]);
        st.innerHTML = `<div class="col" style="justify-items:center;gap:1.3rem;width:100%"><div class="st-sub" data-left></div><div class="slot"><div class="slot-reel">${reel.map(n => `<div>${esc(n)}</div>`).join('')}</div></div>
          <div class="row" style="justify-content:center"><button class="btn acc big" data-next data-main>${icon('shuffle')}다음 사람</button><button class="btn big keep" data-reset>${icon('reset')}처음부터</button></div><div class="hist" data-h></div></div>`;
        const rl = st.querySelector('.slot-reel'), H = st.querySelector('.slot').clientHeight;
        const hist = () => {
          st.querySelector('[data-h]').innerHTML = histHTML(picked.map((n, i) => ({ n: (i + 1) + '. ' + n })), 40);
          const all = nb.get(), rm = op.querySelector('[data-rm] input').checked;
          st.querySelector('[data-left]').textContent = rm ? `남은 사람 ${all.filter(n => !picked.includes(n)).length}명 / 모두 ${all.length}명` : `모두 ${all.length}명 · ${picked.length}번 뽑음`;
        };
        hist();
        const dur = 2600, t0 = performance.now(), end = (N - 1) * H, ease = k => 1 - Math.pow(1 - k, 4);
        let last = -1;
        const step = now => {
          const k = Math.min(1, (now - t0) / dur), y = end * ease(k), idx = Math.floor(y / H + .5);
          rl.style.transform = `translateY(${-y}px)`;
          if (idx !== last) { last = idx; SND.tick(); }
          if (k < 1) raf = requestAnimationFrame(step);
          else {
            picked.push(final); hist(); SND.win();
            timers.push(setTimeout(() => reveal(st, { label: picked.length + '번째', name: final, color: 'var(--accent-text)', actions: [['다음 사람', 'shuffle', run, true]] }), 250));
          }
        };
        raf = requestAnimationFrame(step);
        st.querySelector('[data-next]').addEventListener('click', run);
        st.querySelector('[data-reset]').addEventListener('click', () => { picked = []; idle(); });
      }
    }
    nb.el.addEventListener('change', () => { if (st.querySelector('[data-go-b]')) idle(); });
    layout(el, st, op); setM(m);
    return clear;
  } });

  /* 2. 돌림판 — 팀 색 칸, 테두리와 못, 못에 걸려 튕기는 바늘, 크게 뜨는 결과 */
  App.add({ id: 'wheel', group: 'class', name: '돌림판', sub: '돌려서 하나 고르기', icon: 'wheel', render(el, c) {
    const st = stageTile(), op = opt('항목');
    const nb = namesBox(c, 'wheel_items', '1모둠\n2모둠\n3모둠', ['1모둠', '2모둠', '3모둠', '4모둠', '5모둠', '6모둠']);
    op.append(nb.el);
    op.insertAdjacentHTML('beforeend', `<label class="row sm"><input type="checkbox" data-rm> 나온 항목은 돌림판에서 빼기</label>`);
    st.innerHTML = `<div class="col" style="justify-items:center;width:100%;gap:1.1rem"><div class="whl"><canvas width="1000" height="1000"></canvas>
      <svg class="whl-ptr" viewBox="0 0 60 80" aria-hidden="true"><path d="M30 78 6 24a26 26 0 1 1 48 0z" fill="#2E2A27"/><circle cx="30" cy="24" r="10" fill="#fff"/><circle cx="30" cy="24" r="5" fill="#D97757"/></svg>
      <button class="whl-hub" data-spin data-main>돌리기</button></div><div class="hist" data-h></div></div>`;
    const cv = st.querySelector('canvas'), x = cv.getContext('2d'), ptr = st.querySelector('.whl-ptr'), hub = st.querySelector('[data-spin]');
    let rot = 0, spinning = false, raf = 0, hist = [];
    const colOf = (i, n) => { let k = i % 8; if (n > 1 && i === n - 1 && k === 0) k = n % 8 === 1 ? 4 : k; return k; };   // 마지막 칸이 첫 칸과 같은 색이 되지 않게
    function draw() {
      const items = nb.get(), n = items.length, C = 500, RO = 488, R = 452;
      x.clearRect(0, 0, 1000, 1000);
      // 바깥 테두리
      x.beginPath(); x.arc(C, C, RO, 0, Math.PI * 2); x.fillStyle = '#2E2A27'; x.fill();
      if (!n) { x.beginPath(); x.arc(C, C, R, 0, Math.PI * 2); x.fillStyle = '#efebe7'; x.fill(); x.fillStyle = '#8e8e93'; x.font = '700 44px Pretendard Variable, sans-serif'; x.textAlign = 'center'; x.fillText('항목을 적어 주세요', C, C - 120); return; }
      const a = Math.PI * 2 / n;
      for (let i = 0; i < n; i++) {
        const s = rot + i * a - Math.PI / 2, k = colOf(i, n);
        x.beginPath(); x.moveTo(C, C); x.arc(C, C, R, s, s + a); x.closePath();
        x.fillStyle = TC[k]; x.fill();
        // 칸 안쪽 살짝 밝게(입체감)
        const g = x.createRadialGradient(C, C, R * .2, C, C, R); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(.75, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.10)');
        x.fillStyle = g; x.fill();
        x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = n > 24 ? 2 : 4; x.stroke();
        const mid = s + a / 2, flip = Math.cos(mid) < 0;
        x.save(); x.translate(C, C); x.rotate(flip ? mid + Math.PI : mid);
        x.fillStyle = TC_ON(k);
        const fs = Math.max(20, Math.min(60, 560 / Math.max(4, n) + 16));
        x.font = `800 ${fs}px Pretendard Variable, Apple SD Gothic Neo, sans-serif`; x.textAlign = flip ? 'left' : 'right'; x.textBaseline = 'middle';
        let t = items[i]; while (x.measureText(t).width > R - 150 && t.length > 1) t = t.slice(0, -1);
        x.fillText(t === items[i] ? t : t + '…', flip ? -(R - 30) : R - 30, 0); x.restore();
      }
      // 못: 칸 경계마다
      for (let i = 0; i < n; i++) { const ang = rot + i * a - Math.PI / 2, px = C + Math.cos(ang) * (R + 18), py = C + Math.sin(ang) * (R + 18); x.beginPath(); x.arc(px, py, n > 24 ? 6 : 9, 0, Math.PI * 2); x.fillStyle = '#F4EFEA'; x.fill(); }
    }
    let kick = 0;
    function nudge() { ptr.style.setProperty('--pr', '-22deg'); clearTimeout(kick); kick = setTimeout(() => ptr.style.setProperty('--pr', '0deg'), 70); }
    function spin() {
      const items = nb.get(); if (items.length < 2) { c.toast('항목을 두 개 이상 적어 주세요'); return; }
      if (spinning) return; spinning = true; hub.disabled = true; st.querySelectorAll(':scope > .rv').forEach(r => r.remove());
      const n = items.length, a = Math.PI * 2 / n, win = rnd(n);
      const jitter = (Math.random() - .5) * a * .7, target = -(win * a + a / 2 + jitter), base = rot % (Math.PI * 2);
      const total = (target - base) - Math.PI * 2 * (6 + rnd(3));
      const from = rot, dur = 5200, t0 = performance.now(); let lastSeg = -1;
      const ease = k => 1 - Math.pow(1 - k, 5);
      SND.whoosh();
      const step = now => {
        const k = Math.min(1, (now - t0) / dur); rot = from + total * ease(k); draw();
        const seg = Math.floor((((-rot) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / a); if (seg !== lastSeg) { if (lastSeg >= 0) { SND.tick(); nudge(); } lastSeg = seg; }
        if (k < 1) raf = requestAnimationFrame(step);
        else {
          spinning = false; hub.disabled = false; const k2 = colOf(win, n), name = items[win];
          hist.push({ n: name, c: TC[k2] }); st.querySelector('[data-h]').innerHTML = histHTML(hist);
          SND.win();
          const rm = op.querySelector('[data-rm]').checked;
          const drop = () => { const l = nb.get(); const j = l.indexOf(name); if (j >= 0) { l.splice(j, 1); nb.set(l); rot = 0; draw(); } };
          setTimeout(() => reveal(st, { name, color: TC_TX(k2), onClose: rm ? drop : null, actions: rm ? [['다시 돌리기', 'play', spin, true]] : [['다시 돌리기', 'play', spin, true], ['이 항목 빼기', 'minus', drop]] }), 300);
        }
      };
      raf = requestAnimationFrame(step);
    }
    nb.el.addEventListener('change', () => { if (!spinning) draw(); });
    hub.addEventListener('click', spin);
    cv.addEventListener('click', spin);
    layout(el, st, op); draw();
    document.fonts && document.fonts.ready.then(draw);
    return () => { cancelAnimationFrame(raf); clearTimeout(kick); };
  } });

  /* 3. 사다리타기 */
  App.add({ id: 'ladder', group: 'class', name: '사다리타기', sub: '누가 무엇을 맡을까', icon: 'ladder', render(el, c) {
    const st = stageTile(), op = opt('참가자');
    const nb = namesBox(c, 'ladder_names', '김하늘\n이바다\n박나무\n최구름', ['1번', '2번', '3번', '4번', '5번']);
    op.append(nb.el);
    op.insertAdjacentHTML('beforeend', `<p class="desc">아래 결과 칸은 사다리 밑에서 직접 고칠 수 있어요.</p>`);
    st.style.placeItems = 'stretch';
    let names = [], results = c.S.get('ladder_res', []), rungs = [], done = new Set(), anim = 0, ROWS = 12;
    const MAX = 30;   // 한 반 인원까지
    function build() {
      const all = nb.get(); names = all.slice(0, MAX); const n = names.length;
      if (n < 2) { st.innerHTML = `<div class="empty">참가자를 두 명 이상 적어 주세요 (최대 ${MAX}명).</div>`; return; }
      if (all.length > MAX) c.toast(`사다리는 ${MAX}명까지예요. 앞의 ${MAX}명만 넣었어요`);
      ROWS = n > 12 ? 16 : 12;
      results = Array.from({ length: n }, (_, i) => results[i] || (i === 0 ? '당첨' : '통과'));
      rungs = Array.from({ length: ROWS }, () => Array(n - 1).fill(false));
      for (let r = 0; r < ROWS; r++) for (let k = 0; k < n - 1; k++) if (Math.random() < .45 && !(k > 0 && rungs[r][k - 1])) rungs[r][k] = true;
      for (let k = 0; k < n - 1; k++) if (!rungs.some(r => r[k])) { const r = rnd(ROWS); rungs[r][k] = true; if (k > 0) rungs[r][k - 1] = false; if (k < n - 2) rungs[r][k + 1] = false; }
      done = new Set(); paint();
    }
    function paint() {
      const n = names.length, many = n > 12, W = Math.max(n * (many ? 56 : 90), 360), H = many ? 480 : 420, gx = W / n, X = i => gx * (i + .5), Y = r => 20 + (H - 40) * (r + 1) / (ROWS + 1);
      const cols = `grid-template-columns:repeat(${n},minmax(0,1fr));width:${W}px;max-width:100%;margin:auto`;
      st.innerHTML = `<div class="col" style="width:100%;gap:.6rem"><div class="ladder-wrap${many ? ' many' : ''}"><div class="lad-top" style="${cols}">${names.map((nm, i) => `<button data-i="${i}" class="${done.has(i) ? 'done' : ''}">${esc(nm)}</button>`).join('')}</div>
        <svg viewBox="0 0 ${W} ${H}" width="${W}" style="width:${W}px;height:auto" data-svg>${names.map((_, i) => `<line x1="${X(i)}" y1="0" x2="${X(i)}" y2="${H}" stroke="#d9d3cd" stroke-width="6" stroke-linecap="round"/>`).join('')}
        ${rungs.map((row, r) => row.map((on, k) => on ? `<line x1="${X(k)}" y1="${Y(r)}" x2="${X(k + 1)}" y2="${Y(r)}" stroke="#d9d3cd" stroke-width="6" stroke-linecap="round"/>` : '').join('')).join('')}<g data-paths></g></svg>
        <div class="lad-bot" style="${cols}">${results.map((v, i) => `<input data-j="${i}" value="${esc(v)}" aria-label="${i + 1}번 결과">`).join('')}</div></div>
        <div class="row" style="justify-content:center"><button class="btn acc big" data-one data-main>${icon('play')}한 명씩</button><button class="btn big keep" data-all>${icon('list')}모두 보기</button><button class="btn big keep" data-new data-reset>${icon('shuffle')}새 사다리</button></div></div>`;
      st.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', async () => { const i = +b.dataset.i; if (done.has(i)) return; const r = await trace(i); show(i, r); }));
      const show = (i, j) => reveal(st, { label: names[i], name: results[j] || (j + 1) + '번', color: TC_TX(i), burst: /당첨/.test(results[j] || ''), actions: [['다음 사람', 'play', () => st.querySelector('[data-one]').click(), true]] });
      st.querySelectorAll('[data-j]').forEach(inp => inp.addEventListener('input', () => { results[+inp.dataset.j] = inp.value; c.S.set('ladder_res', results); }));
      let busy = false;
      st.querySelector('[data-all]').addEventListener('click', async () => { if (busy) return; busy = true; for (let i = 0; i < names.length; i++) if (!done.has(i)) await trace(i, 700); busy = false; });
      st.querySelector('[data-one]').addEventListener('click', async () => { if (busy) return; const i = names.findIndex((_, k) => !done.has(k)); if (i < 0) { c.toast('모두 확인했어요'); return; } busy = true; const j = await trace(i); busy = false; show(i, j); });
      st.querySelector('[data-new]').addEventListener('click', build);
      st._geo = { W, H, X, Y };
    }
    function trace(i, dur = 1400) {
      return new Promise(res => {
        const { X, Y, H } = st._geo, n = names.length; let col = i; const pts = [[X(col), 0]];
        for (let r = 0; r < ROWS; r++) {
          if (col < n - 1 && rungs[r][col]) { pts.push([X(col), Y(r)]); col++; pts.push([X(col), Y(r)]); }
          else if (col > 0 && rungs[r][col - 1]) { pts.push([X(col), Y(r)]); col--; pts.push([X(col), Y(r)]); }
        }
        pts.push([X(col), H]);
        const g = st.querySelector('[data-paths]');
        const pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        pl.setAttribute('points', pts.map(p => p.join(',')).join(' ')); pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', TEAM[i % TEAM.length]);
        pl.setAttribute('stroke-width', '8'); pl.setAttribute('stroke-linecap', 'round'); pl.setAttribute('stroke-linejoin', 'round');
        g.appendChild(pl);
        const len = pl.getTotalLength(); pl.style.strokeDasharray = len; pl.style.strokeDashoffset = len;
        const t0 = performance.now();
        const step = now => { const k = Math.min(1, (now - t0) / dur); pl.style.strokeDashoffset = len * (1 - k); if (k < 1) anim = requestAnimationFrame(step); else {
          done.add(i); st.querySelector(`[data-i="${i}"]`).classList.add('done'); const out = st.querySelector(`[data-j="${col}"]`); out.classList.add('hit');
          SND.ding(); res(col); } };
        anim = requestAnimationFrame(step);
      });
    }
    nb.el.addEventListener('change', () => { clearTimeout(st._t); st._t = setTimeout(build, 400); });
    layout(el, st, op); build();
    return () => cancelAnimationFrame(anim);
  } });

  /* 4. 타이머 — 다른 화면으로 가도 계속 돌고, 머리말에 남은 시간이 작게 남아요 */
  const TM = { total: App.S.get('timer_sec', 300), left: 0, run: false, endAt: 0, iv: 0, endedAt: 0, page: '', subs: new Set() };
  TM.left = TM.total;
  const tmFmt = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(x).padStart(2, '0'); };
  const tmLeft = () => TM.run ? Math.max(0, (TM.endAt - Date.now()) / 1000) : TM.left;
  function tmEmit() { TM.subs.forEach(f => f()); miniPaint(); }
  function tmTick() {
    if (!TM.run) return;
    if (TM.endAt - Date.now() <= 0) {
      TM.run = false; TM.left = 0; clearInterval(TM.iv); TM.endedAt = Date.now();
      SND.alarm();
      if (TM.page !== 'timer') App.toast('타이머가 끝났어요');
      setTimeout(miniPaint, 8200);
    }
    tmEmit();
  }
  function tmStart() { if (TM.left <= 0) TM.left = TM.total; TM.run = true; TM.endedAt = 0; TM.endAt = Date.now() + TM.left * 1000; clearInterval(TM.iv); TM.iv = setInterval(tmTick, 250); SND.pop(); tmEmit(); }
  function tmPause() { TM.left = tmLeft(); TM.run = false; clearInterval(TM.iv); tmEmit(); }
  function tmSet(s) { s = Math.max(1, Math.min(10800, Math.round(s))); TM.total = TM.left = s; TM.run = false; TM.endedAt = 0; clearInterval(TM.iv); App.S.set('timer_sec', s); tmEmit(); }
  function tmAdd(a) {
    if (TM.run) { TM.endAt += a * 1000; TM.total = Math.max(TM.total + a, 1); tmTick(); }
    else { TM.left = Math.max(1, TM.left + a); TM.total = Math.max(TM.total + a, TM.left); TM.endedAt = 0; }
    tmEmit();
  }
  // 머리말의 작은 타이머
  function miniPaint() {
    let b = document.getElementById('miniT');
    if (!b) {
      const acts = document.getElementById('acts'); if (!acts) return;
      b = document.createElement('button'); b.id = 'miniT'; b.className = 'mini-t'; b.title = '타이머 열기'; b.hidden = true;
      b.addEventListener('click', () => App.go('timer'));
      acts.before(b);
    }
    const left = tmLeft(), ended = !TM.run && TM.endedAt && Date.now() - TM.endedAt < 8000;
    const show = TM.page !== 'timer' && (TM.run || ended || (left > 0 && left < TM.total));
    b.hidden = !show; if (!show) return;
    b.classList.toggle('end', !!ended); b.classList.toggle('paused', !TM.run && !ended);
    b.innerHTML = icon('timer') + `<span>${ended ? '끝' : tmFmt(left)}</span>`;
    b.setAttribute('aria-label', ended ? '타이머 끝남, 타이머 열기' : `남은 시간 ${tmFmt(left)}, 타이머 열기`);
  }
  window.addEventListener('sc:page', e => { TM.page = e.detail; miniPaint(); });

  // 시간 원판: 남은 시간만큼 색 부채꼴. 25% 이하는 노랑, 마지막 10초는 빨강
  const discCol = (left, total) => left <= 10 && left > 0 ? '#D64541' : (total && left / total <= .25 ? '#E2A03F' : '#D97757');
  function wedge(frac) {
    if (frac <= 0) return '';
    if (frac >= .9999) return '<circle cx="100" cy="100" r="78"/>';
    const a = frac * Math.PI * 2, x = 100 + 78 * Math.sin(a), y = 100 - 78 * Math.cos(a);
    // 시계 방향으로 줄어들도록: 12시에서 시작해 남은 만큼 시계 반대쪽으로
    return `<path d="M100 100 L100 22 A78 78 0 ${a > Math.PI ? 1 : 0} 0 ${(200 - x).toFixed(2)} ${y.toFixed(2)} Z"/>`;
  }
  const TICKS = Array.from({ length: 60 }, (_, i) => { const a = i / 60 * Math.PI * 2, big = i % 5 === 0, r1 = big ? 84 : 87, r2 = 92; return `<line x1="${(100 + r1 * Math.sin(a)).toFixed(2)}" y1="${(100 - r1 * Math.cos(a)).toFixed(2)}" x2="${(100 + r2 * Math.sin(a)).toFixed(2)}" y2="${(100 - r2 * Math.cos(a)).toFixed(2)}" stroke="${big ? '#2E2A27' : '#c9c2bb'}" stroke-width="${big ? 1.8 : 1}" stroke-linecap="round"/>`; }).join('');

  App.add({ id: 'timer', group: 'class', name: '타이머', sub: '남은 시간 크게 보기', icon: 'timer', render(el, c) {
    const st = stageTile(), op = opt('시간 정하기');
    let raf = 0;
    const PRE = [60, 180, 300, 600];
    op.insertAdjacentHTML('beforeend', `<div class="row" data-pre>${[30, 60, 120, 180, 300, 420, 600, 900, 1200].map(s => `<button class="btn sm" data-s="${s}">${s < 60 ? s + '초' : s / 60 + '분'}</button>`).join('')}</div>
      <div class="row"><label class="fld" style="flex:1"><span>분</span><input class="inp" type="number" min="0" max="180" data-mm></label><label class="fld" style="flex:1"><span>초</span><input class="inp" type="number" min="0" max="59" data-ss></label></div>
      <p class="desc">시작한 뒤 다른 도구로 가도 계속 돌아요. 남은 시간은 위쪽에 작게 보여요. 키보드: Space 시작·멈춤, R 처음부터, 1~4 빠른 시간.</p>`);
    st.innerHTML = `<div class="tmr"><input class="tmr-name" data-nm maxlength="30" placeholder="활동 이름 (예: 모둠 토의)" aria-label="활동 이름">
      <div class="tmr-disc"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#fff"/><circle cx="100" cy="100" r="96" fill="none" stroke="#2E2A27" stroke-width="4"/>${TICKS}<g data-w fill="#D97757"></g><circle cx="100" cy="100" r="44" fill="#fff"/><circle cx="100" cy="100" r="44" fill="none" stroke="rgba(0,0,0,.06)" stroke-width="1"/></svg><div class="tmr-num" data-d></div></div>
      <div class="tmr-pre">${PRE.map((s, i) => `<button data-p="${s}" data-key="${i + 1}">${s / 60}분</button>`).join('')}<button data-op>직접</button></div>
      <div class="row" style="justify-content:center"><button class="btn acc big" data-run data-main></button><button class="btn big keep" data-reset>${icon('reset')}처음부터</button><button class="btn big keep" data-add="60">${icon('plus')}1분</button></div></div>`;
    const tt = st.querySelector('.tmr'), d = st.querySelector('[data-d]'), w = st.querySelector('[data-w]'), rb = st.querySelector('[data-run]'), nm = st.querySelector('[data-nm]');
    const mm = op.querySelector('[data-mm]'), ss = op.querySelector('[data-ss]');
    nm.value = c.S.get('timer_name', '');
    nm.addEventListener('input', () => c.S.set('timer_name', nm.value));
    nm.addEventListener('keydown', e => { if (e.key === 'Enter') nm.blur(); });
    let shownEnd = TM.endedAt;
    function show() {
      const left = tmLeft(), frac = TM.total ? left / TM.total : 0, col = discCol(left, TM.total);
      d.textContent = tmFmt(left);
      w.setAttribute('fill', col); w.innerHTML = wedge(frac);
      tt.classList.toggle('last', TM.run && left <= 10 && left > 0);
      rb.innerHTML = TM.run ? icon('pause') + '멈춤' : icon('play') + (left < TM.total && left > 0 ? '이어서' : '시작');
      st.querySelectorAll('[data-p]').forEach(b => b.classList.toggle('on', +b.dataset.p === TM.total));
      if (document.activeElement !== mm && document.activeElement !== ss) { mm.value = Math.floor(TM.total / 60); ss.value = TM.total % 60; }
      if (TM.endedAt && TM.endedAt !== shownEnd && Date.now() - TM.endedAt < 60000) {
        shownEnd = TM.endedAt;
        reveal(st, { alarm: true, label: nm.value.trim() || '타이머', name: '시간 끝!', actions: [['1분 더', 'plus', () => { tmSet(60); tmStart(); }, true], ['처음부터', 'reset', () => tmSet(TM.total || 60)]] });
      }
    }
    const loop = () => { show(); if (TM.run) raf = requestAnimationFrame(loop); };
    const sub = () => { cancelAnimationFrame(raf); loop(); };
    TM.subs.add(sub);
    rb.addEventListener('click', () => TM.run ? tmPause() : tmStart());
    st.querySelector('[data-reset]').addEventListener('click', () => tmSet(TM.total));
    st.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => tmAdd(+b.dataset.add)));
    st.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => tmSet(+b.dataset.p)));
    st.querySelector('[data-op]').addEventListener('click', () => { if (!document.body.classList.contains('opt-open')) document.querySelector('#acts .opt-b')?.click(); setTimeout(() => mm.focus(), 60); });
    op.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => tmSet(+b.dataset.s)));
    const custom = () => tmSet((+mm.value || 0) * 60 + (+ss.value || 0));
    mm.addEventListener('change', custom); ss.addEventListener('change', custom);
    layout(el, st, op); loop();
    return () => { cancelAnimationFrame(raf); TM.subs.delete(sub); };   // 화면을 떠나도 타이머는 계속
  } });

  /* 5. 스톱워치 */
  App.add({ id: 'stopwatch', group: 'class', name: '스톱워치', sub: '걸린 시간 재기·구간 기록', icon: 'stopwatch', render(el, c) {
    const st = stageTile(), op = opt('구간 기록');
    let acc = 0, t0 = 0, run = false, raf = 0, laps = [];
    st.innerHTML = `<div class="col" style="justify-items:center;gap:1.6rem"><div class="timer-d" data-d>00:00.00</div>
      <div class="row" style="justify-content:center"><button class="btn acc big" data-run data-main></button><button class="btn big keep" data-lap data-key="1">${icon('check')}구간</button><button class="btn big keep" data-rst data-reset>${icon('reset')}다시</button></div><div class="laps3" data-l3></div></div>`;
    op.insertAdjacentHTML('beforeend', `<div class="laps" data-l><div class="empty" style="background:none">아직 없어요</div></div>`);
    const d = st.querySelector('[data-d]'), rb = st.querySelector('[data-run]');
    const now = () => acc + (run ? performance.now() - t0 : 0);
    const fmt = ms => { const cs = Math.floor(ms / 10), m = Math.floor(cs / 6000), s = Math.floor(cs / 100) % 60, x = cs % 100; return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + '.' + String(x).padStart(2, '0'); };
    const show = () => { d.textContent = fmt(now()); rb.innerHTML = run ? icon('pause') + '멈춤' : icon('play') + (acc ? '이어서' : '시작'); };
    const loop = () => { show(); if (run) raf = requestAnimationFrame(loop); };
    const paintLaps = () => {
      st.querySelector('[data-l3]').innerHTML = laps.slice(0, 3).map((l, i) => `<div><span>${laps.length - i}구간</span><b>${fmt(l.split)}</b></div>`).join('');
      op.querySelector('[data-l]').innerHTML = laps.length ? laps.map((l, i) => `<div><span>${laps.length - i}구간</span><span>${fmt(l.split)}</span><span class="muted">${fmt(l.total)}</span></div>`).join('') : `<div class="empty" style="background:none">아직 없어요</div>`; };
    rb.addEventListener('click', () => { if (run) { acc += performance.now() - t0; run = false; show(); } else { t0 = performance.now(); run = true; loop(); } });
    st.querySelector('[data-lap]').addEventListener('click', () => { const t = now(); if (!t) return; const prev = laps[0] ? laps[0].total : 0; laps.unshift({ total: t, split: t - prev }); paintLaps(); });
    st.querySelector('[data-rst]').addEventListener('click', () => { run = false; acc = 0; laps = []; cancelAnimationFrame(raf); show(); paintLaps(); });
    layout(el, st, op); show();
    return () => cancelAnimationFrame(raf);
  } });

  /* 6. 즉석투표 */
  App.add({ id: 'vote', group: 'class', name: '즉석투표', sub: '손 들기 세기·비밀 투표', icon: 'vote', render(el, c) {
    const st = stageTile(), op = opt('투표 만들기');
    const sv = c.S.get('vote', { q: '오늘 체육 시간에 무엇을 할까요?', opts: ['피구', '축구', '줄넘기'], mode: 'hand' });
    op.insertAdjacentHTML('beforeend', `<label class="fld"><span>질문</span><input class="inp" data-q value="${esc(sv.q)}"></label>
      <label class="fld"><span>선택지 (한 줄에 하나, 최대 8개)</span><textarea class="inp" rows="5" data-o>${esc(sv.opts.join('\n'))}</textarea></label>
      <div class="seg" data-m><button data-v="hand">손 들기 세기</button><button data-v="secret">한 명씩 비밀 투표</button></div>
`);
    let counts = [], opts = [], mode = sv.mode, total = 0;
    const segB = op.querySelectorAll('[data-m] button');
    const setMode = v => { mode = v; segB.forEach(b => b.classList.toggle('on', b.dataset.v === v)); };
    segB.forEach(b => b.addEventListener('click', () => setMode(b.dataset.v)));
    function save() { c.S.set('vote', { q: op.querySelector('[data-q]').value, opts: op.querySelector('[data-o]').value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 8), mode }); }
    function begin() {
      save(); const v = c.S.get('vote'); opts = v.opts; if (opts.length < 2) { c.toast('선택지를 두 개 이상 적어 주세요'); return; }
      counts = opts.map(() => 0); total = 0; mode === 'hand' ? hand() : secret();
    }
    const qH = () => `<div class="pick" style="font-size:clamp(1.6rem,4.5vw,2.8rem)">${esc(op.querySelector('[data-q]').value || '투표')}</div>`;
    function hand() {
      st.innerHTML = `<div class="col" style="width:100%;gap:1.2rem;justify-items:center">${qH()}<div class="sb vt">${opts.map((o, i) => `<div class="sb-t" style="--tc:${TC[i % 8]};--on:${TC_ON(i)};--tn:${TC_TX(i)}"><div class="sb-h"><span class="sb-o">${esc(o)}</span></div>
          <button class="sb-n" data-p="${i}" data-key="${i + 1}" aria-label="${esc(o)} 한 명 더하기"><span data-c="${i}">0</span><small>누르면 +1</small></button>
          <div class="sb-f"><button class="btn icon sm" data-d="${i}" aria-label="한 명 빼기">${icon('minus')}</button></div></div>`).join('')}</div>
        <button class="btn big keep" data-res>${icon('vote')}결과 보기</button></div>`;
      const upd = i => st.querySelector(`[data-c="${i}"]`).textContent = counts[i];
      st.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { counts[+b.dataset.p]++; upd(+b.dataset.p); SND.pop(); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }));
      st.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.d; counts[i] = Math.max(0, counts[i] - 1); upd(i); }));
      st.querySelector('[data-res]').addEventListener('click', result);
    }
    function secret() {
      st.innerHTML = `<div class="col" style="width:100%;gap:1.2rem;justify-items:center">${qH()}<p class="desc">한 사람씩 나와서 하나를 누르세요. 누른 내용은 화면에 남지 않아요.</p>
        <div class="vote-opts">${opts.map((o, i) => `<button data-v="${i}">${esc(o)}</button>`).join('')}</div>
        <div class="row" style="justify-content:center"><span class="chip acc" data-n style="font-size:1rem;padding:.3rem .9rem">0명 투표</span><button class="btn" data-res>${icon('vote')}투표 마치고 결과 보기</button></div></div>`;
      const wall = document.createElement('div'); wall.className = 'col'; wall.style.cssText = 'position:absolute;inset:0;background:#fff;border-radius:inherit;place-items:center;align-content:center;gap:1rem;z-index:2';
      wall.innerHTML = `<div class="h2-ic lg">${icon('check')}</div><div class="pick" style="font-size:2.2rem">투표했어요</div><p class="note">다음 사람</p>`; wall.hidden = true; st.append(wall);
      st.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { counts[+b.dataset.v]++; total++; st.querySelector('[data-n]').textContent = total + '명 투표'; wall.hidden = false; SND.pop(); setTimeout(() => wall.hidden = true, 1300); }));
      st.querySelector('[data-res]').addEventListener('click', result);
    }
    function result() {
      const sum = counts.reduce((a, b) => a + b, 0), mx = Math.max(...counts);
      SND.win();
      st.innerHTML = `<div class="col" style="width:100%;gap:1.4rem;justify-items:center">${qH()}<div class="bars">${opts.map((o, i) => `<div class="bar${counts[i] === mx && mx > 0 ? ' win' : ''}" style="--c:${TC_TX(i)}"><span>${esc(o)}</span><i><span style="width:0" data-w="${sum ? counts[i] / sum * 100 : 0}"></span></i><b>${counts[i]}</b></div>`).join('')}</div>
        <p class="muted">모두 ${sum}표</p><div class="row" style="justify-content:center"><button class="btn acc" data-again>${icon('reset')}다시 투표</button><button class="btn" data-png>${icon('down')}그림으로 저장</button></div></div>`;
      requestAnimationFrame(() => requestAnimationFrame(() => st.querySelectorAll('[data-w]').forEach(s => s.style.width = s.dataset.w + '%')));
      st.querySelector('[data-again]').addEventListener('click', begin);
      st.querySelector('[data-png]').addEventListener('click', () => savePng(sum, mx));
    }
    // 투표 결과를 그림(PNG)으로 저장
    function savePng(sum, mx) {
      const q = op.querySelector('[data-q]').value || '투표', n = opts.length, Wd = 1200, Hd = 230 + n * 96 + 70;
      const cv = document.createElement('canvas'); cv.width = Wd; cv.height = Hd; const x = cv.getContext('2d');
      const F = 'Pretendard Variable, Apple SD Gothic Neo, Malgun Gothic, sans-serif';
      const rr = (X, Y, w, h) => { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, w, h, 14); else x.rect(X, Y, w, h); x.fill(); };
      x.fillStyle = '#fff'; x.fillRect(0, 0, Wd, Hd);
      x.fillStyle = '#1d1d1f'; x.font = `800 54px ${F}`; x.textBaseline = 'middle';
      let t = q; while (x.measureText(t).width > Wd - 140 && t.length > 1) t = t.slice(0, -1); x.fillText(t === q ? t : t + '…', 70, 110);
      x.fillStyle = '#8e8e93'; x.font = `600 28px ${F}`; x.fillText(`모두 ${sum}표 · ${new Date().toLocaleDateString('ko-KR')}`, 70, 172);
      opts.forEach((o, i) => {
        const y = 240 + i * 96, bw = Wd - 140 - 300 - 110, w = sum ? bw * counts[i] / sum : 0;
        x.fillStyle = '#1d1d1f'; x.font = `700 34px ${F}`; let l = o; while (x.measureText(l).width > 270 && l.length > 1) l = l.slice(0, -1); x.fillText(l === o ? l : l + '…', 70, y + 32);
        x.fillStyle = '#ececf0'; rr(370, y + 6, bw, 52);
        if (w > 0) { x.fillStyle = TC[i % 8]; rr(370, y + 6, Math.max(w, 28), 52); }
        x.fillStyle = '#1d1d1f'; x.font = `800 36px ${F}`; x.textAlign = 'right'; x.fillText(String(counts[i]), Wd - 70, y + 32); x.textAlign = 'left';
      });
      x.fillStyle = '#c7c7cc'; x.font = `600 22px ${F}`; x.fillText('schola365 즉석투표', 70, Hd - 40);
      cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = '투표 결과.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
    }
    st.addEventListener('click', e => { if (e.target.closest('[data-start2]')) begin(); });
    // 시작 전: 질문과 선택지를 미리 보여 줌 (옆 칸에서 고치면 바로 바뀜)
    let idle = true;
    function idleView() {
      if (!idle) return;
      const q = op.querySelector('[data-q]').value.trim() || '투표', o = op.querySelector('[data-o]').value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 8);
      st.innerHTML = `<div class="vote-idle"><div class="pick">${esc(q)}</div><div class="vote-chips">${o.map(x => `<span>${esc(x)}</span>`).join('')}</div><button class="btn acc big" data-start2 data-main>${icon('play')}투표 시작</button></div>`;
    }
    op.querySelectorAll('[data-q],[data-o]').forEach(i => i.addEventListener('input', idleView));
    const begin0 = begin; begin = function () { idle = false; begin0(); };
    idleView();
    layout(el, st, op); setMode(mode);
  } });

  /* 7. 점수판 — 팀마다 색 카드, 큰 숫자를 누르면 +1, 1등 팀엔 왕관 */
  App.add({ id: 'score', group: 'class', name: '점수판', sub: '모둠·팀 점수 올리기', icon: 'trophy', render(el, c) {
    const st = stageTile(), op = opt('팀');
    st.style.placeItems = 'stretch';
    let d = c.S.get('score', { teams: [{ n: '1모둠', s: 0 }, { n: '2모둠', s: 0 }, { n: '3모둠', s: 0 }, { n: '4모둠', s: 0 }] });
    op.insertAdjacentHTML('beforeend', `<div class="row"><span class="muted sm grow">팀 수</span><button class="btn icon sm" data-tn="-1" aria-label="팀 빼기">${icon('minus')}</button><b data-tc style="min-width:2rem;text-align:center"></b><button class="btn icon sm" data-tn="1" aria-label="팀 더하기">${icon('plus')}</button></div>
      <button class="btn" data-zero>${icon('reset')}점수 모두 0으로</button><p class="desc">큰 숫자를 누르면 1점이 올라가요. 팀 이름은 색 띠를 눌러 바로 고쳐요. 키보드 1~8을 누르면 그 팀에 1점.</p>`);
    const save = () => c.S.set('score', d);
    const undo = [];
    const snap = () => { undo.push(JSON.stringify(d.teams)); if (undo.length > 50) undo.shift(); };
    function paint() {
      op.querySelector('[data-tc]').textContent = d.teams.length;
      const mx = Math.max(...d.teams.map(t => t.s)), lead = mx > 0 && d.teams.filter(t => t.s === mx).length === 1;
      const sum = d.teams.reduce((a, t) => a + t.s, 0);
      st.innerHTML = `<div class="sb-w"><div class="sb-bar"><span class="st-sub sm">모두 ${sum}점</span><span class="row"><button class="btn sm keep" data-undo ${undo.length ? '' : 'disabled'}>${icon('undo')}되돌리기</button><button class="btn sm keep" data-reset>${icon('reset')}0점으로</button></span></div>
        <div class="sb">${d.teams.map((t, i) => `<div class="sb-t${lead && t.s === mx ? ' lead' : ''}" style="--tc:${TC[i % 8]};--on:${TC_ON(i)};--tn:${TC_TX(i)}" data-t="${i}">
          <div class="sb-h">${lead && t.s === mx ? icon('crown') : ''}<input value="${esc(t.n)}" data-n="${i}" aria-label="${i + 1}번 팀 이름"></div>
          <button class="sb-n" data-a="${i}|1" data-key="${i + 1}" aria-label="${esc(t.n)} 1점 더하기">${t.s}<small>누르면 +1</small></button>
          <div class="sb-f"><button class="btn icon sm" data-a="${i}|-1" aria-label="1점 빼기">${icon('minus')}</button><button class="btn sm keep" data-a="${i}|2">+2</button><button class="btn sm keep" data-a="${i}|5">+5</button></div></div>`).join('')}</div></div>`;
      st.querySelectorAll('[data-a]').forEach(b => b.addEventListener('click', () => {
        const [i, v] = b.dataset.a.split('|').map(Number); if (v < 0 && !d.teams[i].s) return;
        snap(); const before = d.teams[i].s; d.teams[i].s = Math.max(0, before + v); save();
        const prevLead = Math.max(...d.teams.map((t, k) => k === i ? before : t.s));
        if (v > 0) (d.teams[i].s > prevLead && before <= prevLead && d.teams[i].s === Math.max(...d.teams.map(t => t.s)) ? SND.win : SND.pop)(); else SND.down();
        paint();
        const card = st.querySelector(`[data-t="${i}"]`), num = card.querySelector('.sb-n');
        num.classList.add('bump');
        const pl = document.createElement('span'); pl.className = 'sb-pl'; pl.textContent = (v > 0 ? '+' : '−') + Math.abs(v); card.append(pl); setTimeout(() => pl.remove(), 820);
      }));
      st.querySelector('[data-undo]').addEventListener('click', () => { const u = undo.pop(); if (!u) return; d.teams = JSON.parse(u); save(); paint(); c.toast('한 번 되돌렸어요'); });
      st.querySelector('[data-reset]').addEventListener('click', zero);
      st.querySelectorAll('[data-n]').forEach(inp => { inp.addEventListener('input', () => { d.teams[+inp.dataset.n].n = inp.value; save(); }); inp.addEventListener('keydown', e => { if (e.key === 'Enter') inp.blur(); }); });
    }
    function zero() {
      if (!d.teams.some(t => t.s)) { c.toast('이미 모두 0점이에요'); return; }
      c.dialog('점수를 모두 0으로 할까요?', '<p class="muted">바로 뒤에 점수판의 되돌리기를 누르면 다시 살릴 수 있어요.</p>', [['그만두기'], ['0으로', () => { snap(); d.teams.forEach(t => t.s = 0); save(); paint(); }, 'acc']]);
    }
    op.querySelectorAll('[data-tn]').forEach(b => b.addEventListener('click', () => { const v = +b.dataset.tn; if (v > 0 && d.teams.length < 8) { snap(); d.teams.push({ n: (d.teams.length + 1) + '모둠', s: 0 }); } if (v < 0 && d.teams.length > 2) { snap(); d.teams.pop(); } save(); paint(); }));
    op.querySelector('[data-zero]').addEventListener('click', zero);
    layout(el, st, op); paint();
  } });

  /* 8. 씽킹보드 — 육각 카드에 낱말·생각을 적고, 서로 이어지는 것끼리 붙여 놓은 뒤 '왜 이어지는지' 적는 생각 정리판 */
  App.add({ id: 'hex', group: 'class', name: '씽킹보드', sub: '육각 카드로 생각 잇기', icon: 'hex', render(el, c) {
    const Store = window.Store, SZ = 64, R3 = Math.sqrt(3);
    const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
    const COLORS = [['흰색', 'w'], ['연한 주황', 's'], ['주황', 'a'], ['회색', 'g']];
    const key = (q, r) => q + ',' + r;
    const toXY = (q, r) => [SZ * 1.5 * q, SZ * R3 * (r + q / 2)];
    function toQR(x, y) {
      let q = (2 / 3 * x) / SZ, r = (-1 / 3 * x + R3 / 3 * y) / SZ, s = -q - r;
      let rq = Math.round(q), rr = Math.round(r), rs = Math.round(s);
      const dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
      if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs;
      return [rq, rr];
    }
    const HEX = (() => { const s = SZ - 2.5, pts = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; pts.push((SZ + s * Math.cos(a)).toFixed(2) + ',' + (SZ * R3 / 2 + s * Math.sin(a)).toFixed(2)); } return pts.join(' '); })();

    /* 보드 불러오기 */
    const boards = () => Store.list('boards', (a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    function newBoard(name) { return Store.put('boards', { name: name || '씽킹보드 ' + (boards().length + 1), createdAt: Date.now(), tiles: [{ id: Store.uid(), q: 0, r: 0, text: '주제', c: 'a' }], links: {} }); }
    let B = Store.get('boards', c.S.get('hex_cur', '')) || boards()[0] || newBoard('씽킹보드');
    c.S.set('hex_cur', B.id);
    let sel = null, undo = [], saveT = 0, pending = false;
    const save = () => { pending = true; clearTimeout(saveT); saveT = setTimeout(() => { pending = false; Store.put('boards', B); paintList(); }, 350); };
    const snap = () => { undo.push(JSON.stringify({ tiles: B.tiles, links: B.links })); if (undo.length > 40) undo.shift(); };
    const at = (q, r) => B.tiles.find(t => t.q === q && t.r === r);
    function freeNear(q, r, skip) {
      if (!B.tiles.some(t => t !== skip && t.q === q && t.r === r)) return [q, r];
      for (let k = 1; k < 30; k++) {        // 둘레를 한 바퀴씩 넓혀 가며 빈칸 찾기
        let cq = q + DIRS[4][0] * k, cr = r + DIRS[4][1] * k;
        for (let side = 0; side < 6; side++) for (let i = 0; i < k; i++) {
          if (!B.tiles.some(t => t !== skip && t.q === cq && t.r === cr)) return [cq, cr];
          cq += DIRS[side][0]; cr += DIRS[side][1];
        }
      }
      return [q, r];
    }

    /* 화면 */
    const st = stageTile('tb-stage'), op = opt('보드');
    st.innerHTML = `<div class="tb-bar">
        <button class="btn acc keep" data-add>${icon('plus')}카드</button>
        <button class="btn" data-bulk>${icon('list')}여러 개 넣기</button>
        <button class="btn" data-mix>${icon('shuffle')}흩어 놓기</button>
        <span class="tb-sel" data-sel hidden>
          <button class="btn" data-edit>${icon('edit')}글 고치기</button>
          <span class="tb-sw">${COLORS.map(([n, v]) => `<button class="sw sw-${v}" data-c="${v}" title="${n}" aria-label="${n}"></button>`).join('')}</span>
          <button class="btn danger" data-del>${icon('trash')}지우기</button>
        </span>
        <span class="grow"></span>
        <button class="btn" data-undo>${icon('reset')}되돌리기</button>
        <button class="btn" data-zo>${icon('minus')}작게</button>
        <button class="btn" data-zi>${icon('plus')}크게</button>
        <button class="btn" data-fit>${icon('full')}한눈에 보기</button>
      </div>
      <div class="tb" data-tb><div class="tb-w" data-w></div></div>`;
    op.insertAdjacentHTML('beforeend', `<div class="tb-list" data-bl></div>
      <div class="row"><button class="btn sm" data-nb>${icon('plus')}새 보드</button><button class="btn sm" data-rn>${icon('edit')}이름 바꾸기</button><button class="btn sm" data-png>${icon('down')}그림으로 저장</button><button class="btn sm danger" data-rm>${icon('trash')}보드 지우기</button></div>
      <div class="set-sec">${icon('link')}이은 까닭</div><div class="tb-links" data-ln></div>`);
    layout(el, st, op);
    const tb = st.querySelector('[data-tb]'), W = st.querySelector('[data-w]');
    let view = { x: 0, y: 0, z: 1 };
    const applyView = () => { W.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.z})`; tb.style.setProperty('--z', view.z); };

    function paint() {
      const occ = new Set(B.tiles.map(t => key(t.q, t.r)));
      let h = '';
      // 빈 이웃 칸(놓을 수 있는 자리) 흐리게
      const ghost = new Set();
      B.tiles.forEach(t => DIRS.forEach(([dq, dr]) => { const k = key(t.q + dq, t.r + dr); if (!occ.has(k)) ghost.add(k); }));
      ghost.forEach(k => { const [q, r] = k.split(',').map(Number), [x, y] = toXY(q, r); h += `<div class="tgh" data-gq="${q}" data-gr="${r}" style="left:${x - SZ}px;top:${y - SZ * R3 / 2}px"><svg viewBox="0 0 ${SZ * 2} ${SZ * R3}"><polygon points="${HEX}"/></svg>${icon('plus')}</div>`; });
      B.tiles.forEach(t => {
        const [x, y] = toXY(t.q, t.r);
        h += `<div class="tt c-${t.c || 'w'}${sel === t.id ? ' on' : ''}" data-id="${t.id}" style="left:${x - SZ}px;top:${y - SZ * R3 / 2}px"><svg viewBox="0 0 ${SZ * 2} ${SZ * R3}"><polygon points="${HEX}"/></svg><span class="tt-t">${esc(t.text || '')}</span></div>`;
      });
      // 붙어 있는 두 카드 사이 — 눌러서 '이은 까닭' 적기
      const seen = new Set();
      B.tiles.forEach(t => DIRS.forEach(([dq, dr]) => {
        const o = at(t.q + dq, t.r + dr); if (!o) return;
        const lk = [t.id, o.id].sort().join('|'); if (seen.has(lk)) return; seen.add(lk);
        const [x1, y1] = toXY(t.q, t.r), [x2, y2] = toXY(o.q, o.r), has = B.links && B.links[lk];
        h += `<button class="tl${has ? ' on' : ''}" data-lk="${lk}" style="left:${(x1 + x2) / 2}px;top:${(y1 + y2) / 2}px" title="${has ? esc(has) : '이은 까닭 적기'}">${icon(has ? 'check' : 'link')}</button>`;
      }));
      W.innerHTML = h;
      st.querySelector('[data-sel]').hidden = !sel;
      st.querySelector('[data-undo]').disabled = !undo.length;
      const cur = B.tiles.find(t => t.id === sel);
      st.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', !!cur && (cur.c || 'w') === b.dataset.c));
      paintLinks();
    }
    function paintList() {
      op.querySelector('[data-bl]').innerHTML = boards().map(b => `<button class="tpl${b.id === B.id ? ' on' : ''}" data-b="${b.id}">${icon('hex')}<b>${esc(b.name)}</b><small class="muted sm">${(b.tiles || []).length}</small></button>`).join('');
      op.querySelectorAll('[data-b]').forEach(x => x.addEventListener('click', () => { const nb = Store.get('boards', x.dataset.b); if (!nb) return; B = nb; c.S.set('hex_cur', B.id); sel = null; undo = []; paint(); paintList(); fit(); }));
    }
    function paintLinks() {
      const L = Object.entries(B.links || {}).filter(([k, v]) => { const [a, b] = k.split('|'); return v && B.tiles.some(t => t.id === a) && B.tiles.some(t => t.id === b); });
      op.querySelector('[data-ln]').innerHTML = L.length ? L.map(([k, v]) => { const [a, b] = k.split('|').map(id => B.tiles.find(t => t.id === id)); return `<div class="tb-why"><b>${esc(a.text || '?')} ${icon('link')} ${esc(b.text || '?')}</b><span>${esc(v)}</span></div>`; }).join('') : `<p class="note">${icon('link')}카드 사이 동그라미를 눌러 적어요</p>`;
    }
    function fit() {
      const w = tb.clientWidth, h = tb.clientHeight; if (!w || !h) return;
      if (!B.tiles.length) { view = { x: w / 2, y: h / 2, z: 1 }; applyView(); return; }
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      B.tiles.forEach(t => { const [x, y] = toXY(t.q, t.r); x0 = Math.min(x0, x - SZ); x1 = Math.max(x1, x + SZ); y0 = Math.min(y0, y - SZ); y1 = Math.max(y1, y + SZ); });
      const pad = 40, z = Math.max(.35, Math.min(1.25, (w - pad * 2) / (x1 - x0), (h - pad * 2) / (y1 - y0)));
      view = { z, x: w / 2 - (x0 + x1) / 2 * z, y: h / 2 - (y0 + y1) / 2 * z }; applyView();
    }
    const zoom = (f, cx = tb.clientWidth / 2, cy = tb.clientHeight / 2) => { const z = Math.max(.3, Math.min(3, view.z * f)); view.x = cx - (cx - view.x) * z / view.z; view.y = cy - (cy - view.y) * z / view.z; view.z = z; applyView(); };
    const world = e => { const r = tb.getBoundingClientRect(); return [(e.clientX - r.left - view.x) / view.z, (e.clientY - r.top - view.y) / view.z]; };

    function addTile(q, r, text = '', c0 = 'w') {
      snap(); [q, r] = freeNear(q, r);
      const t = { id: Store.uid(), q, r, text, c: c0 }; B.tiles.push(t); sel = t.id; save(); paint(); return t;
    }
    function edit(t) {
      const n = W.querySelector(`.tt[data-id="${t.id}"]`); if (!n) return;
      const ta = document.createElement('textarea'); ta.className = 'tt-ed'; ta.value = t.text || ''; ta.maxLength = 40; ta.setAttribute('aria-label', '카드 글');
      n.querySelector('.tt-t').replaceWith(ta); ta.focus(); ta.select();
      let done = false;
      const fin = ok => { if (done) return; done = true; if (ok && ta.value.trim() !== (t.text || '')) { snap(); t.text = ta.value.trim(); save(); } paint(); };
      ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); fin(true); } if (e.key === 'Escape') fin(false); e.stopPropagation(); });
      ta.addEventListener('blur', () => fin(true));
      ta.addEventListener('pointerdown', e => e.stopPropagation());
    }
    function linkDlg(lk) {
      const [a, b] = lk.split('|').map(id => B.tiles.find(t => t.id === id));
      const d = c.dialog('이은 까닭', `<div class="tb-pair"><span>${esc(a.text || '?')}</span>${icon('link')}<span>${esc(b.text || '?')}</span></div>
        <label class="fld"><span>두 카드는 왜 이어질까요?</span><textarea class="inp" id="lkT" rows="4" maxlength="200" placeholder="예: 둘 다 ○○ 때문에 생겨요">${esc((B.links || {})[lk] || '')}</textarea></label>`,
        [['지우기', () => { snap(); delete B.links[lk]; save(); paint(); }], ['저장', () => { snap(); B.links = B.links || {}; const v = document.getElementById('lkT').value.trim(); if (v) B.links[lk] = v; else delete B.links[lk]; save(); paint(); }, 'acc']]);
      setTimeout(() => document.getElementById('lkT').focus(), 30);
    }

    /* 끌어서 옮기기 · 눌러서 고르기 · 두 번 눌러 글 쓰기 · 빈 곳 끌어서 화면 옮기기 */
    let drag = null, lastTap = { id: '', t: 0 };
    // 두 손가락으로 벌리고 오므리면 확대·축소 (전자칠판·태블릿)
    const pts = new Map(); let pinch = null;
    const two = () => { const [a, b] = [...pts.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; };
    tb.addEventListener('pointerdown', e => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size >= 2) {
        if (drag && drag.kind === 'tile' && drag.moved) paint();   // 끌던 카드는 제자리로
        drag = null; if (pts.size === 2) { pinch = two(); try { tb.setPointerCapture(e.pointerId); } catch (er) {} } return;
      }
      if (e.target.closest('.tl') || e.target.closest('.tt-ed')) return;
      const n = e.target.closest('.tt'), g = e.target.closest('.tgh');
      tb.setPointerCapture(e.pointerId);
      if (n) { const t = B.tiles.find(x => x.id === n.dataset.id); const [wx, wy] = world(e), [x, y] = toXY(t.q, t.r); drag = { kind: 'tile', t, n, dx: wx - x, dy: wy - y, sx: e.clientX, sy: e.clientY, moved: false }; }
      else drag = { kind: 'pan', g, sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y, moved: false };
    });
    tb.addEventListener('pointermove', e => {
      if (pts.has(e.pointerId)) pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size >= 2) {
        const p = two(), r = tb.getBoundingClientRect();
        view.x += p.mx - pinch.mx; view.y += p.my - pinch.my; applyView();
        zoom(p.d / pinch.d, p.mx - r.left, p.my - r.top); pinch = p; return;
      }
      if (!drag) return;
      const mv = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6; if (mv) drag.moved = true;
      if (drag.kind === 'pan') { if (drag.moved) { view.x = drag.vx + e.clientX - drag.sx; view.y = drag.vy + e.clientY - drag.sy; applyView(); } return; }
      if (!drag.moved) return;
      const [wx, wy] = world(e); drag.n.classList.add('drag');
      drag.n.style.left = (wx - drag.dx - SZ) + 'px'; drag.n.style.top = (wy - drag.dy - SZ * R3 / 2) + 'px';
      const [q, r] = toQR(wx - drag.dx, wy - drag.dy);
      W.querySelectorAll('.tgh.hot').forEach(x => x.classList.remove('hot'));
      const gh = W.querySelector(`.tgh[data-gq="${q}"][data-gr="${r}"]`); if (gh) gh.classList.add('hot');
    });
    const up = e => {
      pts.delete(e.pointerId);
      if (pinch) { if (pts.size < 2) pinch = null; drag = null; return; }
      if (!drag) return; const d = drag; drag = null;
      if (d.kind === 'pan') {
        if (!d.moved) { if (d.g) addTile(+d.g.dataset.gq, +d.g.dataset.gr) && setTimeout(() => { const t = B.tiles.find(x => x.id === sel); t && edit(t); }, 20); else if (sel) { sel = null; paint(); } }
        return;
      }
      if (d.moved) {
        const [wx, wy] = world(e); let [q, r] = toQR(wx - d.dx, wy - d.dy);
        if (q !== d.t.q || r !== d.t.r) { snap(); [q, r] = freeNear(q, r, d.t); d.t.q = q; d.t.r = r; save(); }
        sel = d.t.id; paint(); return;
      }
      const now = Date.now();
      if (lastTap.id === d.t.id && now - lastTap.t < 380) { lastTap = { id: '', t: 0 }; sel = d.t.id; paint(); edit(d.t); return; }
      lastTap = { id: d.t.id, t: now }; sel = d.t.id; paint();
    };
    tb.addEventListener('pointerup', up); tb.addEventListener('pointercancel', e => { pts.delete(e.pointerId); pinch = null; drag = null; paint(); });
    tb.addEventListener('click', e => { const l = e.target.closest('.tl'); if (l) linkDlg(l.dataset.lk); });
    tb.addEventListener('wheel', e => { e.preventDefault(); const r = tb.getBoundingClientRect(); if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > Math.abs(e.deltaX)) zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    const onKey = e => {
      if (document.querySelector('.ov') || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) return;
      const t = B.tiles.find(x => x.id === sel);
      if ((e.key === 'Delete' || e.key === 'Backspace') && t) { e.preventDefault(); del(); }
      else if (e.key === 'Enter' && t) { e.preventDefault(); edit(t); }
      else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); doUndo(); }
    };
    document.addEventListener('keydown', onKey);

    function del() { const t = B.tiles.find(x => x.id === sel); if (!t) return; snap(); B.tiles = B.tiles.filter(x => x !== t); Object.keys(B.links || {}).forEach(k => { if (k.split('|').includes(t.id)) delete B.links[k]; }); sel = null; save(); paint(); }
    function doUndo() { const u = undo.pop(); if (!u) return; const o = JSON.parse(u); B.tiles = o.tiles; B.links = o.links || {}; sel = null; save(); paint(); }
    const Q = s => st.querySelector(s);
    Q('[data-add]').addEventListener('click', () => { const t0 = B.tiles.find(x => x.id === sel) || B.tiles[0]; const t = addTile(t0 ? t0.q : 0, t0 ? t0.r : 0); setTimeout(() => edit(t), 20); });
    Q('[data-edit]').addEventListener('click', () => { const t = B.tiles.find(x => x.id === sel); t && edit(t); });
    Q('[data-del]').addEventListener('click', del);
    Q('[data-undo]').addEventListener('click', doUndo);
    st.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { const t = B.tiles.find(x => x.id === sel); if (!t) return; snap(); t.c = b.dataset.c; save(); paint(); }));
    Q('[data-zi]').addEventListener('click', () => zoom(1.2));
    Q('[data-zo]').addEventListener('click', () => zoom(1 / 1.2));
    Q('[data-fit]').addEventListener('click', fit);
    Q('[data-bulk]').addEventListener('click', () => {
      c.dialog('여러 개 넣기', `<label class="fld"><span>한 줄에 카드 하나</span><textarea class="inp" id="tbBulk" rows="10" placeholder="물&#10;햇빛&#10;광합성&#10;산소"></textarea></label>`,
        [['취소'], ['넣기', () => {
          const L = document.getElementById('tbBulk').value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 80); if (!L.length) return;
          snap(); L.forEach(text => { const [q, r] = freeNear(0, 0); B.tiles.push({ id: Store.uid(), q, r, text, c: 'w' }); });
          save(); paint(); fit(); c.toast(L.length + '장 넣었어요');
        }, 'acc']]);
    });
    // 흩어 놓기: 카드를 서로 떨어진 칸에 무작위로 — 학생들이 이어지는 것끼리 다시 모아요
    Q('[data-mix]').addEventListener('click', () => {
      if (B.tiles.length < 2) return; snap();
      const n = B.tiles.length, R = 2 * Math.ceil(Math.sqrt(n)) + 2, cells = [];
      // q, r 가 모두 짝수인 칸끼리는 서로 붙지 않음
      for (let q = -R; q <= R; q += 2) for (let r = -R; r <= R; r += 2) if (Math.abs(q + r) <= R) cells.push([q, r]);
      const dist = ([q, r]) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2 + Math.random() * .5;
      const pick = shuffle(cells.sort((a, b) => dist(a) - dist(b)).slice(0, n));
      B.tiles = shuffle(B.tiles); B.tiles.forEach((t, i) => { t.q = pick[i][0]; t.r = pick[i][1]; });
      sel = null; save(); paint(); fit();
    });
    op.querySelector('[data-nb]').addEventListener('click', () => { B = newBoard(); c.S.set('hex_cur', B.id); sel = null; undo = []; paint(); paintList(); fit(); });
    op.querySelector('[data-rn]').addEventListener('click', () => {
      c.dialog('보드 이름', `<label class="fld"><span>이름</span><input class="inp" id="tbNm" value="${esc(B.name)}" maxlength="30"></label>`, [['취소'], ['저장', () => { const v = document.getElementById('tbNm').value.trim(); if (v) { B.name = v; save(); paintList(); } }, 'acc']]);
    });
    op.querySelector('[data-rm]').addEventListener('click', () => {
      c.dialog('보드 지우기', `<p>‘${esc(B.name)}’ 보드를 지울까요?</p>`, [['취소'], ['지우기', () => { Store.del('boards', B.id); B = boards()[0] || newBoard('씽킹보드'); c.S.set('hex_cur', B.id); sel = null; undo = []; paint(); paintList(); fit(); }, 'acc']]);
    });
    op.querySelector('[data-png]').addEventListener('click', () => {
      // 캔버스에 다시 그려 PNG로 저장
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      B.tiles.forEach(t => { const [x, y] = toXY(t.q, t.r); x0 = Math.min(x0, x - SZ); x1 = Math.max(x1, x + SZ); y0 = Math.min(y0, y - SZ); y1 = Math.max(y1, y + SZ); });
      const k = 2, pad = 30, cv = document.createElement('canvas'); cv.width = (x1 - x0 + pad * 2) * k; cv.height = (y1 - y0 + pad * 2 + 40) * k;
      const g = cv.getContext('2d'); g.scale(k, k); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
      g.fillStyle = '#1d1d1f'; g.font = '700 18px Pretendard, sans-serif'; g.fillText(B.name, pad, pad + 6);
      const FILL = { w: ['#ffffff', '#1d1d1f'], s: ['#FBE3D8', '#1d1d1f'], a: ['#D97757', '#ffffff'], g: ['#E5E5EA', '#1d1d1f'] };
      B.tiles.forEach(t => {
        const [cx, cy] = toXY(t.q, t.r), X = cx - x0 + pad, Y = cy - y0 + pad + 40, s = SZ - 2.5;
        g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i; g[i ? 'lineTo' : 'moveTo'](X + s * Math.cos(a), Y + s * Math.sin(a)); } g.closePath();
        const [f, tc] = FILL[t.c || 'w']; g.fillStyle = f; g.fill(); g.lineWidth = 2; g.strokeStyle = t.c === 'a' ? '#C4552F' : '#D1D1D6'; g.stroke();
        g.fillStyle = tc; g.font = '700 15px Pretendard, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        const words = String(t.text || '').split(''), lines = []; let line = '';
        words.forEach(ch => { if (g.measureText(line + ch).width > SZ * 1.35) { lines.push(line); line = ch; } else line += ch; }); if (line) lines.push(line);
        lines.slice(0, 3).forEach((l, i) => g.fillText(l, X, Y + (i - (Math.min(3, lines.length) - 1) / 2) * 19));
      });
      g.textAlign = 'left';
      cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = B.name + '.png'; a.click(); }, 'image/png');
    });

    paint(); paintList(); applyView();
    const ro = new ResizeObserver(() => { if (!ro.done) { ro.done = true; fit(); } });
    ro.observe(tb); requestAnimationFrame(fit);
    return () => { ro.disconnect(); document.removeEventListener('keydown', onKey); clearTimeout(saveT); if (pending) Store.put('boards', B); };
  } });
})();
