/* schola365 — 학교 업무 도구 · 공통 틀(로그인·메뉴·검색·날씨·화면 이동·오프닝)
   버전: 1.8.0 · 제작자: 김동규 (kukule12@gmail.com) · © 2026 김동규. All rights reserved. */
const APP_VERSION = '1.8.0';

const App = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ── 선 아이콘(24×24, 2px) ── */
  const P = {
    home: '<path d="M3.5 10.5 12 4l8.5 6.5"/><path d="M5.5 9v10.5h13V9"/><path d="M10 19.5v-5h4v5"/>',
    order: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 5.5 5.5 4.5V9M4 9h3M4 14.5c.3-.6.9-1 1.6-1 .9 0 1.4.6 1.4 1.3 0 1.3-3 2.2-3 4.2h3"/>',
    wheel: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="1.6"/><path d="M12 3.5v6.9M12 13.6v6.9M3.5 12h6.9M13.6 12h6.9M6 6l4.8 4.8M13.2 13.2 18 18M18 6l-4.8 4.8M10.8 13.2 6 18"/>',
    ladder: '<path d="M7 3.5v17M17 3.5v17M7 8h10M7 13.5h10M7 18h5"/>',
    timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V10M9.5 2.8h5M12 2.8v3.7M18.5 6.5l1.3-1.3"/>',
    stopwatch: '<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5l3-2.5M10 2.8h4M12 2.8v3.7"/><path d="M5.5 6.5 4.2 5.2"/>',
    vote: '<path d="M4 20h16"/><rect x="5.5" y="11" width="3.2" height="7" rx="1"/><rect x="10.4" y="6" width="3.2" height="12" rx="1"/><rect x="15.3" y="13.5" width="3.2" height="4.5" rx="1"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v1.5A3 3 0 0 0 8 10.5M16 6h3v1.5a3 3 0 0 1-3 3M12 13v4M8.5 20h7M9.5 17h5"/>',
    hex: '<path d="M12 3.2 19.6 7.6v8.8L12 20.8 4.4 16.4V7.6z"/><path d="M12 8.6 15 10.3v3.4L12 15.4 9 13.7v-3.4z"/>',
    users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9.5" r="2.5"/><path d="M15.6 14.7a4.6 4.6 0 0 1 4.9 4.8"/>',
    qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM14 19h1.5M19 14h1"/>',
    pdf: '<path d="M6 3.5h8.5l4 4v13H6z"/><path d="M14 3.5V8h4.5"/><path d="M9 12.5h6M9 16h4"/>',
    cut: '<circle cx="6.5" cy="17" r="2.5"/><circle cx="17.5" cy="17" r="2.5"/><path d="M8.5 15.5 17 4M15.5 15.5 7 4"/>',
    image: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 4.5-4.5 3.5 3.5 2.5-2.5L20 18"/>',
    shrink: '<path d="M4 14h6v6M20 10h-6V4M10 14l-6 6M14 10l6-6"/>',
    doc: '<path d="M6 3.5h12v17H6z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l2.8-2.8a4 4 0 0 0-5.7-5.7L11.5 6.8"/><path d="M14 10a4 4 0 0 0-5.7 0l-2.8 2.8a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
    lock: '<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
    back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
    down: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
    reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    edit: '<path d="M4.5 19.5h4l10-10-4-4-10 10z"/><path d="M13 7l4 4"/>',
    shuffle: '<path d="M4 7h3.5c4.5 0 5 10 9.5 10H20M4 17h3.5c1.6 0 2.6-1.3 3.4-3M13.1 10c.8-1.7 1.8-3 3.4-3H20"/><path d="m17.5 4.5 2.5 2.5-2.5 2.5M17.5 14.5l2.5 2.5-2.5 2.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    upload: '<path d="M12 16V5M7 9.5l5-5 5 5M5 20h14"/>',
    up: '<path d="M12 19V5M6.5 10.5 12 5l5.5 5.5"/>',
    dn: '<path d="M12 5v14M6.5 13.5 12 19l5.5-5.5"/>',
    book: '<path d="M4.5 5.5c2.8-1 5.3-.8 7.5.8 2.2-1.6 4.7-1.8 7.5-.8v13c-2.8-1-5.3-.8-7.5.8-2.2-1.6-4.7-1.8-7.5-.8z"/><path d="M12 6.3v13"/>',
    chat: '<path d="M5 5.5h14v10H10l-4 3.5v-3.5H5z"/>',
    id: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16.2a3.5 3.5 0 0 1 6.4 0M14.5 10h3.5M14.5 13.5h3.5"/>',
    heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.7A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5c0 5.3-7.5 9.7-7.5 9.7z"/>',
    seat: '<path d="M7 11V5.5h10V11"/><path d="M5.5 11h13v3.5h-13zM7 14.5V20M17 14.5V20"/>',
    group: '<circle cx="7" cy="8" r="2.4"/><circle cx="17" cy="8" r="2.4"/><circle cx="12" cy="15.5" r="2.4"/><path d="M3 13.5a4 4 0 0 1 7.5-1M21 13.5a4 4 0 0 0-7.5-1"/>',
    role: '<path d="M8 4.5h8M8.5 4.5v2.5a3.5 3.5 0 0 0 7 0V4.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    list: '<path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10"/><path d="m4 6.5 1.2 1.2L7.5 5.3M4 12l1.2 1.2L7.5 10.8M4 17.5l1.2 1.2 2.3-2.4"/>',
    note: '<path d="M6 3.5h8.5l4 4v13H6z"/><path d="M14 3.5V8h4.5M9 12h6.5M9 16h4.5"/>',
    award: '<circle cx="12" cy="9.5" r="5.5"/><path d="m8.8 14 -1.6 6.5L12 18l4.8 2.5-1.6-6.5"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.8"/>',
    work: '<rect x="3.5" y="7" width="17" height="12.5" rx="2.5"/><path d="M9 7V5.2h6V7M3.5 12.5h17"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    logout: '<path d="M14 4.5h4.5v15H14"/><path d="M10 8l-4 4 4 4M6 12h9.5"/>',
    key: '<circle cx="8" cy="15" r="3.8"/><path d="m10.7 12.3 8-8M16 7l2.5 2.5M14 9l2 2"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    drop: '<path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    undo: '<path d="M9 14 4.5 9.5 9 5"/><path d="M4.5 9.5H15a5 5 0 0 1 0 10h-3"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6"/>',
    crown: '<path d="M4 8l4 4 4-6 4 6 4-4-1.5 10h-13z"/><path d="M5.5 21h13"/>',
    noise: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10.5v3"/>',
    signal: '<rect x="7.5" y="2.5" width="9" height="19" rx="4.5"/><circle cx="12" cy="7" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="17" r="1.6"/>',
    steps: '<circle cx="12" cy="13" r="7"/><path d="M12 13V9M9.5 2.8h5"/><path d="M5 20.5h3M10.5 20.5h3M16 20.5h3"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="8.5" cy="8.5" r="1.1" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.1" fill="currentColor"/><circle cx="12" cy="12" r="1.1" fill="currentColor"/>',
    say: '<path d="M4 5.5h16v10H11l-4.5 3.5v-3.5H4z"/><path d="M8 9h8M8 12h5"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>'
  };
  const icon = (n, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
  let logoN = 0;
  const LOGO = () => `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="lgL${++logoN}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EE9474"/><stop offset="1" stop-color="#C4552F"/></linearGradient></defs><rect width="100" height="100" rx="23" fill="url(#lgL${logoN})"/><g transform="translate(19 19) scale(.62)" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"><path d="M81.51 44.44A32 32 0 0 1 34.98 78.25"/><path d="M21.75 65.02A32 32 0 0 1 55.56 18.49"/></g><circle cx="64.03" cy="35.97" r="4.71" fill="#FFE08A"/></svg>`;

  /* ── 이 기기에 저장 ── */
  // 아래 이름의 값은 서버에도 저장 → 다른 기기에서도 같음 (나머지는 이 기기 화면 설정)
  const SYNC = new Set(['roster', 'sites', 'tpl', 'tpl_vals', 'score', 'wx_place', 'hex_cur', 'order_names', 'wheel_items', 'ladder_names', 'ladder_res', 'vote', 'steps', 'signal_lbl', 'say_list']);
  const S = {
    get(k, d) {
      if (SYNC.has(k) && window.Store) { const v = Store.doc('s.' + k, undefined); if (v !== undefined) return v; }
      try { const v = localStorage.getItem('sc365_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set(k, v) {
      if (SYNC.has(k) && window.Store) Store.setDoc('s.' + k, v);
      try { localStorage.setItem('sc365_' + k, JSON.stringify(v)); } catch (e) { if (!SYNC.has(k)) toast('저장 공간이 가득 찼어요'); }
    }
  };

  /* ── 메뉴 구성 ── */
  const GROUPS = [
    { id: 'class', name: '수업', icon: 'book', desc: '수업 시간에 전자칠판·TV에 바로 띄워 쓰는 도구예요.' },
    { id: 'room', name: '학급운영', icon: 'users', desc: '' },
    { id: 'work', name: '업무', icon: 'work', desc: '파일은 이 기기 안에서만 처리돼요. 어디에도 올라가지 않아요.' },
    { id: 'sites', name: '사이트', icon: 'link', desc: '자주 가는 사이트를 모아 두세요.' }
  ];
  const tools = {};   // id → {id, group, name, sub, icon, render, lock}
  const order = [];
  function add(t) { tools[t.id] = t; order.push(t.id); }
  /* ── 화면 이동 ── */
  let cur = 'home', cleanup = null, rerT = 0;
  const page = () => $('#page');
  function go(id, push = true) {
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    if (!id || (!tools[id] && !GROUPS.some(g => 'g-' + g.id === id) && id !== 'home' && id !== 'sites')) id = 'home';
    if (tools[id] && tools[id].lock) id = 'g-room';
    // 크게 보기 중에 수업 도구끼리 옮겨 가면 크게 보기를 그대로 둠
    const keepFocus = document.body.classList.contains('focus') && tools[id] && tools[id].group === 'class';
    if (!keepFocus) { document.body.classList.remove('focus'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
    document.body.classList.remove('opt-open');
    document.body.classList.toggle('pg-home', id === 'home');
    cur = id;
    if (push && location.hash !== '#/' + id) history.pushState(null, '', '#/' + id);
    const acts = $('#acts'); acts.innerHTML = '';
    const el = page(); el.innerHTML = ''; el.className = 'page';
    if (id === 'home') { setTitle('처음'); renderHome(el); }
    else if (id.startsWith('g-')) { const g = GROUPS.find(x => 'g-' + x.id === id); setTitle(g.name); renderGroup(el, g); }
    else if (id === 'sites') { setTitle('사이트'); tools.sites.render(el, ctx(id)); }
    else {
      const t = tools[id]; setTitle(t.name, true);
      const r = t.render(el, ctx(id)); if (typeof r === 'function') cleanup = r;
      if (t.group === 'class') {
        const sb = addAct('', '', () => { S.set('snd', !S.get('snd', true)); paintSnd(sb); }, 'snd-b'); paintSnd(sb);
        addAct(icon('sliders'), '설정 열기', toggleOpt, 'opt-b');
        addAct(icon('full'), '크게 보기', toggleFocus, 'hide-f');
        addAct(icon('shrink'), '크게 보기 끝내기', toggleFocus, 'show-f');
      }
      const rec = S.get('recent', []).filter(x => x !== id); rec.unshift(id); S.set('recent', rec.slice(0, 6));
    }
    markNav(); paintStrip();
    window.dispatchEvent(new CustomEvent('sc:page', { detail: id }));
    window.scrollTo({ top: 0, behavior: push ? 'smooth' : 'auto' });
  }
  function ctx(id) { return { id, S, icon, esc, toast, dialog, roster: getRoster, editRoster, addAct, $, $$, store: window.Store, go, settingsDlg, openSearch }; }
  function setTitle(t, isTool) {
    const h = $('#pgT');
    h.innerHTML = (isTool ? `<button class="btn icon sm ghost back-b" aria-label="뒤로" data-act="back">${icon('back')}</button>` : '') + `<span>${esc(t)}</span>`;
    document.title = (t === '처음' ? '' : t + ' · ') + 'schola365';
  }
  function addAct(ic, label, fn, cls = '') {
    const b = document.createElement('button');
    b.className = 'btn icon ' + cls; b.innerHTML = ic; b.title = label; b.setAttribute('aria-label', label);
    b.addEventListener('click', fn); $('#acts').appendChild(b); return b;
  }
  function paintSnd(b) { const on = S.get('snd', true); b.innerHTML = icon(on ? 'sound' : 'mute'); b.title = on ? '효과음 끄기' : '효과음 켜기'; b.setAttribute('aria-label', b.title); b.classList.toggle('off', !on); }
  function toggleFocus() {
    const on = document.body.classList.toggle('focus');
    if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) document.body.classList.remove('focus', 'opt-open'); });
  // 설정 칸 열고 닫기 (휴대폰과 크게 보기에서)
  function toggleOpt() {
    const on = document.body.classList.toggle('opt-open');
    const b = $('#acts .opt-b'); if (b) { b.classList.toggle('on', on); b.title = on ? '설정 닫기' : '설정 열기'; b.setAttribute('aria-label', b.title); }
    if (on) { const o = $('.stage.ct>.opt'); if (o && !document.body.classList.contains('focus')) o.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  }
  // 크게 보기 아래쪽 수업 도구 줄
  function paintStrip() {
    let s = $('#fstrip');
    if (!s) {
      s = document.createElement('nav'); s.id = 'fstrip'; s.className = 'fstrip'; s.setAttribute('aria-label', '수업 도구');
      s.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); });
      document.body.appendChild(s);
    }
    s.innerHTML = order.filter(id => tools[id].group === 'class' && !tools[id].lock).map(id => `<button class="${id === cur ? 'on' : ''}" data-go="${id}" title="${esc(tools[id].name)}" aria-label="${esc(tools[id].name)}">${icon(tools[id].icon)}<span>${esc(tools[id].name)}</span></button>`).join('');
  }
  // 칠판 키보드·프레젠터: 스페이스·→·PageDown은 시작·다음, F는 크게 보기
  function classKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const t = tools[cur]; if (!t || t.group !== 'class' || cur === 'hex') return;
    const a = document.activeElement;
    if ($('.ov') || (a && (/INPUT|TEXTAREA|SELECT/.test(a.tagName) || a.isContentEditable))) return;
    if (e.key === ' ' || e.key === 'PageDown' || e.key === 'ArrowRight') {
      if (e.key === ' ' && a && a.tagName === 'BUTTON' && !a.hasAttribute('data-main')) return;   // 고른 버튼은 원래대로 눌림
      const b = $('.big-stage .rv [data-main]') || $('.big-stage [data-main]'); if (!b) return;
      e.preventDefault(); if (a && a !== b && a.tagName === 'BUTTON') a.blur(); b.click();
    } else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFocus(); }
    else if (e.key === 'r' || e.key === 'R') { const b = $('.big-stage [data-reset]'); if (b) { e.preventDefault(); b.click(); } }
    else if (e.key === 'Escape') { const b = $('.big-stage .rv [data-close]'); if (b) { e.preventDefault(); b.click(); } }
    else if (/^[1-9]$/.test(e.key)) { const b = $(`.big-stage [data-key="${e.key}"]`); if (b) { e.preventDefault(); b.click(); } }
  }

  function groupOf(id) { if (id === 'home') return 'home'; if (id === 'sites') return 'sites'; if (id.startsWith('g-')) return id.slice(2); return tools[id] ? tools[id].group : ''; }
  function buildNav() {
    let h = `<button class="nv" data-go="home">${icon('home')}처음</button>`;
    GROUPS.forEach(g => {
      if (g.id === 'sites') { h += `<div class="side-sec">바로가기</div><button class="nv" data-go="sites">${icon('link')}사이트</button>`; return; }
      h += `<div class="side-sec">${g.name}</div>`;
      order.filter(id => tools[id].group === g.id).forEach(id => {
        const t = tools[id];
        h += `<button class="nv" data-go="${id}"${t.lock ? ' data-lock' : ''}>${icon(t.icon)}${esc(t.name)}${t.lock ? icon('lock', 'ic lk') : ''}</button>`;
      });
    });
    $('#sideNav').innerHTML = h;
    $('#tabbar').innerHTML = [['home', 'home', '처음'], ['g-class', 'book', '수업'], ['g-room', 'users', '학급운영'], ['g-work', 'work', '업무'], ['sites', 'link', '사이트']]
      .map(([go, ic, n]) => `<button class="tab" data-go="${go}" aria-label="${n}" title="${n}">${icon(ic)}<span class="sr">${n}</span></button>`).join('');
  }
  function markNav() {
    $$('#sideNav .nv').forEach(b => b.classList.toggle('on', b.dataset.go === cur));
    const g = groupOf(cur);
    $$('#tabbar .tab').forEach(b => b.classList.toggle('on', (b.dataset.go === 'home' && g === 'home') || (b.dataset.go === 'sites' && g === 'sites') || b.dataset.go === 'g-' + g));
  }

  /* ── 처음 화면 ── */
  let clockT = 0;
  function renderHome(el) {
    const d = new Date(), h = d.getHours();
    const hi = h < 11 ? '좋은 아침이에요' : h < 17 ? '좋은 오후예요' : '오늘도 수고 많으셨어요';
    el.innerHTML = `
      <section class="hero">
        <div class="hero-l"><div class="clock" id="hClock"></div><div class="dt" id="hDate"></div><div class="hi">${hi}${Store.me() ? `, ${esc(Store.me().name)} 선생님` : ''}</div></div>
        <div id="hWx"></div>
      </section>
      <div id="recent"></div>
      ${GROUPS.filter(g => g.id !== 'sites').map(g => `<section class="sec"><div class="sec-t">${icon(g.icon)}${g.name}</div><div class="tools">${toolCards(g.id)}</div></section>`).join('')}
      <section class="sec"><div class="sec-t">${icon('link')}바로가기</div>
      <div class="tools"><button class="tool" data-go="sites"><span class="t-ic">${icon('link')}</span><span><b>사이트</b></span></button></div></section>`;
    const rec = S.get('recent', []).filter(id => tools[id] && !tools[id].lock).slice(0, 4);
    if (rec.length) $('#recent', el).outerHTML = `<section class="sec"><div class="sec-t">${icon('reset')}최근</div><div class="tools">${rec.map(card).join('')}</div></section>`;
    else $('#recent', el).remove();
    const tick = () => {
      const n = new Date(), c = $('#hClock'); if (!c) return;
      c.textContent = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
      $('#hDate').textContent = n.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
    };
    tick(); clearInterval(clockT); clockT = setInterval(() => { tick(); loadWx(); }, 10000);
    paintWx(); loadWx();
    cleanup = () => clearInterval(clockT);
  }
  const card = id => { const t = tools[id]; return `<button class="tool${t.lock ? ' lock' : ''}" data-go="${id}"><span class="t-ic">${icon(t.lock ? 'lock' : t.icon)}</span><span><b>${esc(t.name)}</b><small>${esc(t.sub || '')}</small></span></button>`; };
  const toolCards = gid => order.filter(id => tools[id].group === gid).map(card).join('');
  function renderGroup(el, g) {
    el.innerHTML = `<div class="tools">${toolCards(g.id)}</div>`;
  }

  /* ── 내 계정 · 저장 상태 ── */
  const ago = t => { if (!t) return ''; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? '방금' : m < 60 ? m + '분 전' : m < 1440 ? Math.round(m / 60) + '시간 전' : new Date(t).toLocaleDateString('ko-KR'); };
  function syncText() {
    const st = Store.status();
    if (st.state === 'syncing') return '저장하는 중…';
    if (st.state === 'offline') return '인터넷 연결 없음 · 이 기기에 저장';
    if (st.state === 'error') return '저장 못 함 · 다시 시도할게요';
    if (Store.pending()) return '저장 대기 중';
    return st.lastSync ? '저장됨 · ' + ago(st.lastSync) : '저장됨';
  }
  const initial = n => esc(String(n || '?').trim().slice(-2));
  function refreshAcct() {
    const me = Store.me(); if (!me) return;
    const st = Store.status().state;
    $('#sideAcct').innerHTML = `<button class="acct" data-act="settings" title="내 계정 · 설정"><span class="av-me">${initial(me.name)}</span><span class="grow" style="min-width:0"><b>${esc(me.name)} 선생님</b><small class="${st === 'error' ? 'bad' : ''}">${esc(syncText())}</small></span></button>`;
    const hb = $('#hdrMe'); if (hb) { hb.innerHTML = `<span class="av-me">${initial(me.name)}</span>`; hb.title = me.name + ' 선생님 · 설정'; }
  }

  /* ── 설정(학급 · 날씨 · 내 계정 · 관리자 · 백업) ── */
  function settingsDlg() {
    const s = Store.settings(), y = new Date().getFullYear(), me = Store.me() || {}, wp = S.get('wx_place', WX_DEF);
    const d = dialog('설정', `
      <div class="set-me"><span class="av-me big">${initial(me.name)}</span><span class="grow" style="min-width:0"><b>${esc(me.name)} 선생님</b><small class="muted">${esc(me.loginId || '')}${me.admin ? ' · 관리자' : ''} · ${esc(syncText())}</small></span>
        <button class="btn sm keep" id="stName">${icon('edit')}이름 바꾸기</button><button class="btn sm keep" id="stPw">${icon('key')}비밀번호 바꾸기</button><button class="btn sm keep" id="stOut">${icon('logout')}로그아웃</button></div>
      <div class="set-sec">${icon('users')}학급</div>
      <div class="col" style="grid-template-columns:repeat(auto-fit,minmax(12rem,1fr))">
        <label class="fld"><span>학교 이름</span><input class="inp" id="stSchool" value="${esc(s.school || '')}" placeholder="○○초등학교"></label>
        <label class="fld"><span>학년도</span><input class="inp" id="stYear" type="number" value="${esc(s.year || y)}"></label>
        <label class="fld"><span>학급</span><input class="inp" id="stClass" value="${esc(s.cls || '')}" placeholder="6학년 4반"></label>
        <label class="fld"><span>담임 이름</span><input class="inp" id="stTeacher" value="${esc(s.teacher || me.name || '')}"></label>
        <label class="fld"><span>학교장 이름 (상장)</span><input class="inp" id="stPrin" value="${esc(s.principal || '')}"></label>
      </div>
      <div class="set-sec">${icon('cloud')}날씨 지역</div>
      <div class="row"><input class="inp" id="stWx" value="${esc(wp.name)}" placeholder="예: 고흥, 순천, 서울 강남구" style="flex:1;min-width:10rem"><button class="btn" id="stWxB">${icon('search')}찾기</button></div>
      <div class="row" id="stWxL"></div>
      ${me.admin ? `<div class="set-sec">${icon('lock')}관리자</div><div class="row"><button class="btn sm keep" id="stUsers">${icon('users')}회원 관리</button><button class="btn sm keep" id="stJoin">${icon('key')}가입 코드 바꾸기</button></div><p class="note">${icon('lock')}가입 코드를 아는 선생님만 가입할 수 있어요</p>` : ''}
      <div class="set-sec">${icon('down')}백업</div>
      <div class="row"><button class="btn sm keep" id="stExp">${icon('down')}백업 받기</button><label class="btn sm keep">${icon('upload')}백업 불러오기<input type="file" accept=".zip" hidden id="stImp"></label></div>`,
      [['취소'], ['저장', () => { Store.setDoc('settings', { school: $('#stSchool').value.trim(), year: +$('#stYear').value || y, cls: $('#stClass').value.trim(), teacher: $('#stTeacher').value.trim(), principal: $('#stPrin').value.trim() }); toast('저장했어요'); }, 'acc']], 'wide');
    $('#stExp').addEventListener('click', async () => { const b = await Store.exportBackup(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `schola365_백업_${new Date().toISOString().slice(0, 10)}.zip`; a.click(); });
    $('#stImp').addEventListener('change', async e => { try { await Store.importBackup(e.target.files[0]); toast('백업을 불러왔어요'); d.close(); go(cur, false); } catch (err) { toast(err.message || '불러오지 못했어요'); } });
    $('#stOut').addEventListener('click', () => dialog('로그아웃', `<p>로그아웃하면 이 기기에 남은 자료를 지워요. 자료는 서버에 그대로 있어서 다시 로그인하면 돌아와요.</p>`, [['취소'], ['로그아웃', async () => { d.close(); await Store.logout(true); toast('로그아웃했어요'); }, 'acc']]));
    $('#stName').addEventListener('click', () => {
      const x = dialog('이름 바꾸기', `<label class="fld"><span>이름</span><input class="inp" id="nmV" value="${esc(me.name || '')}"></label>`, [['취소'], ['저장', () => { const v = $('#nmV').value.trim(); if (!v) { toast('이름을 적어 주세요'); return false; } Store.updateMe(v).then(() => { toast('바꿨어요'); d.close(); refreshAcct(); }).catch(e => toast(e.message)); }, 'acc']]);
    });
    $('#stPw').addEventListener('click', () => {
      dialog('비밀번호 바꾸기', `<label class="fld"><span>지금 비밀번호</span><input class="inp" type="password" id="pw0" autocomplete="current-password"></label><label class="fld"><span>새 비밀번호 (4자 이상)</span><input class="inp" type="password" id="pw1" autocomplete="new-password"></label><label class="fld"><span>한 번 더</span><input class="inp" type="password" id="pw2" autocomplete="new-password"></label>`,
        [['취소'], ['바꾸기', () => { const a = $('#pw0').value, b = $('#pw1').value; if (b !== $('#pw2').value) { toast('새 비밀번호가 서로 달라요'); return false; } Store.changePassword(a, b).then(() => toast('비밀번호를 바꿨어요')).catch(e => toast(e.message)); }, 'acc']]);
    });
    const wl = $('#stWxL');
    const find = async () => {
      const q = $('#stWx').value.trim(); if (!q) return;
      wl.innerHTML = '<span class="muted sm">찾는 중…</span>';
      try {
        const j = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.split(/\s+/)[0])}&count=8&language=ko&countryCode=KR`)).json();
        const r = j.results || [];
        wl.innerHTML = r.length ? r.map((x, i) => `<button class="chip acc" data-wi="${i}">${icon('pin')}${esc(x.name)}${x.admin1 ? ' · ' + esc(x.admin1) : ''}</button>`).join('') : '<span class="muted sm">못 찾았어요</span>';
        wl.querySelectorAll('[data-wi]').forEach(b => b.addEventListener('click', () => { const x = r[+b.dataset.wi]; S.set('wx_place', { name: x.name, lat: +x.latitude.toFixed(4), lon: +x.longitude.toFixed(4) }); $('#stWx').value = x.name; wl.innerHTML = `<span class="note">${icon('check')}${esc(x.name)}(으)로 바꿨어요</span>`; wx = null; loadWx(true); }));
      } catch (e) { wl.innerHTML = '<span class="muted sm">지금은 찾을 수 없어요</span>'; }
    };
    $('#stWxB').addEventListener('click', find);
    $('#stWx').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); find(); } });
    if (me.admin) { $('#stUsers').addEventListener('click', usersDlg); $('#stJoin').addEventListener('click', joinDlg); }
  }
  function joinDlg() {
    dialog('가입 코드 바꾸기', `<p class="muted">새로 가입하는 선생님이 넣는 학교 공통 코드예요. 이미 가입한 선생님은 그대로 들어올 수 있어요.</p><label class="fld"><span>새 가입 코드 (4자 이상)</span><input class="inp" type="password" id="jc1"></label><label class="fld"><span>한 번 더</span><input class="inp" type="password" id="jc2"></label>`,
      [['취소'], ['바꾸기', () => { const a = $('#jc1').value.trim(); if (a !== $('#jc2').value.trim()) { toast('두 코드가 서로 달라요'); return false; } Store.call('changeJoinCode', { next: a }).then(() => toast('가입 코드를 바꿨어요')).catch(e => toast(e.message)); }, 'acc']]);
  }
  async function usersDlg() {
    const d = dialog('회원 관리', '<div class="ulist" id="uL"><div class="empty">불러오는 중…</div></div>');
    const paint = async () => {
      let L; try { L = await Store.call('users'); } catch (e) { $('#uL').innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
      const meId = Store.me().id;
      $('#uL').innerHTML = `<p class="note">${icon('users')}${L.length}명</p>` + L.map(u => `<div class="urow"><span class="av-me">${initial(u.name)}</span><span class="grow" style="min-width:0"><b>${esc(u.name)}${u.admin ? ' <span class="chip acc">관리자</span>' : ''}</b><small class="muted">${esc(u.loginId)} · 마지막 접속 ${esc(ago(Date.parse(u.lastLogin)) || '-')}</small></span>
        <button class="btn sm keep" data-op="reset" data-id="${u.id}">${icon('key')}비밀번호 초기화</button>${u.id === meId ? '' : `<button class="btn sm keep" data-op="admin" data-id="${u.id}">${icon('lock')}${u.admin ? '관리자 빼기' : '관리자로'}</button><button class="btn sm keep danger" data-op="remove" data-id="${u.id}">${icon('trash')}내보내기</button>`}</div>`).join('');
      $$('#uL [data-op]').forEach(b => b.addEventListener('click', () => {
        const u = L.find(x => x.id === b.dataset.id), op = b.dataset.op;
        const msg = { reset: `${u.name} 선생님 비밀번호를 새 임시 비밀번호로 바꿀까요?`, admin: u.admin ? `${u.name} 선생님을 관리자에서 뺄까요?` : `${u.name} 선생님을 관리자로 할까요?`, remove: `${u.name} 선생님을 내보낼까요? 이 선생님의 자료(학생 정보·사진 포함)도 함께 지워져요.` }[op];
        dialog('회원 관리', `<p>${esc(msg)}</p>`, [['취소'], [op === 'remove' ? '내보내기' : '확인', async () => {
          try { const r = await Store.call('userAdmin', { id: u.id, op }); if (r && r.temp) dialog('임시 비밀번호', `<p>${esc(u.name)} 선생님의 임시 비밀번호예요. 알려 드리고, 들어와서 꼭 바꾸시라고 해 주세요.</p><p class="temp-pw">${esc(r.temp)}</p>`); else toast('바꿨어요'); paint(); }
          catch (e) { toast(e.message); }
        }, 'acc']]);
      }));
    };
    paint();
  }

  /* ── 로그인 · 가입 ── */
  function showLogin(msg) {
    document.body.classList.add('out');
    $('#login').hidden = false;
    $('#lgHint').hidden = !Store.test;
    setLoginTab('in'); $('#lgMsg').textContent = msg || '';
  }
  function setLoginTab(t) {
    $$('[data-lt]').forEach(b => b.classList.toggle('on', b.dataset.lt === t));
    $('#lgIn').hidden = t !== 'in'; $('#lgUp').hidden = t !== 'up'; $('#lgMsg').textContent = '';
    if (matchMedia('(pointer:fine)').matches) setTimeout(() => { const f = t === 'in' ? ($('#lgId').value ? $('#lgPw') : $('#lgId')) : $('#suName'); if (document.activeElement && document.activeElement.tagName === 'INPUT') return; try { f.focus({ preventScroll: true }); } catch (e) {} }, 30);
  }
  function enterApp() {
    document.body.classList.remove('out'); $('#login').hidden = true;
    refreshAcct(); go(location.hash.replace(/^#\/?/, '') || 'home', false);
  }
  function bindLogin() {
    $$('[data-lt]').forEach(b => b.addEventListener('click', () => setLoginTab(b.dataset.lt)));
    try { $('#lgId').value = localStorage.getItem('sc365_lid') || ''; } catch (e) {}
    const busy = (b, on, t) => { b.disabled = on; if (on) { b.dataset.t = b.textContent; b.textContent = t; } else if (b.dataset.t) b.textContent = b.dataset.t; };
    $('#lgIn').addEventListener('submit', async e => {
      e.preventDefault();
      const id = $('#lgId').value.trim(), pw = $('#lgPw').value, b = $('#lgBtn');
      if (!id) return void ($('#lgMsg').textContent = '아이디를 넣어 주세요.');
      if (!pw) return void ($('#lgMsg').textContent = '비밀번호를 넣어 주세요.');
      busy(b, true, '들어가는 중…'); $('#lgMsg').textContent = '';
      try {
        const r = await Store.login(id, pw, $('#lgKeep').checked);
        try { localStorage.setItem('sc365_lid', id); } catch (e) {}
        $('#lgPw').value = ''; enterApp();
        toast(r.joinDefault ? '가입 코드가 처음 값(1234)이에요. 설정에서 꼭 바꿔 주세요.' : `반가워요, ${r.me.name} 선생님!`);
      } catch (err) { $('#lgMsg').textContent = err.message; }
      busy(b, false);
    });
    $('#lgUp').addEventListener('submit', async e => {
      e.preventDefault();
      const v = { name: $('#suName').value.trim(), loginId: $('#suId').value.trim(), password: $('#suPw').value, joinCode: $('#suCode').value.trim() }, msg = t => { $('#lgMsg').textContent = t; };
      if (!v.name) return msg('이름을 넣어 주세요.');
      if (!v.loginId) return msg('아이디를 정해 주세요.');
      if (v.password.length < 4) return msg('비밀번호는 4자 이상으로 해 주세요.');
      if (v.password !== $('#suPw2').value) return msg('비밀번호가 서로 달라요.');
      if (!v.joinCode) return msg('가입 코드를 넣어 주세요.');
      const b = $('#suBtn'); busy(b, true, '가입하는 중…'); msg('');
      try {
        const r = await Store.signup(v, true);
        try { localStorage.setItem('sc365_lid', v.loginId); } catch (e) {}
        ['suPw', 'suPw2', 'suCode'].forEach(i => $('#' + i).value = '');
        enterApp();
        toast(r.first ? '가장 먼저 가입해서 관리자가 됐어요. 설정에서 가입 코드를 꼭 바꿔 주세요.' : `가입했어요. 반가워요, ${v.name} 선생님!`);
      } catch (err) { msg(err.message); }
      busy(b, false);
    });
  }

  /* ── 날씨(Open-Meteo, 25분마다) ── */
  const WX_DEF = { name: '고흥', lat: 34.6113, lon: 127.2852 };
  const WXI = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    csun: '<path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.95 12.65a4 4 0 0 0-5.93-4.13"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>',
    cmoon: '<path d="M13 16a3 3 0 1 1 0 6H7a5 5 0 1 1 4.9-6Z"/><path d="M10.1 9A6 6 0 0 1 16 4a4.24 4.24 0 0 0 6 6 6 6 0 0 1-3 5.2"/>',
    rain: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M16 14v6M8 14v6M12 16v6"/>',
    drizzle: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M8 19v1M8 14v1M16 19v1M16 14v1M12 21v1M12 16v1"/>',
    snow: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01"/>',
    storm: '<path d="M6 16.33A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.97"/><path d="m13 12-3 5h4l-3 5"/>',
    fog: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M16 17H7M17 21H9"/>'
  };
  function wxOf(c, day) {
    c = +c;
    const r = c === 0 ? ['sun', '맑음'] : c === 1 ? ['sun', '대체로 맑음'] : c === 2 ? ['csun', '구름 조금'] : c === 3 ? ['cloud', '흐림']
      : (c === 45 || c === 48) ? ['fog', '안개'] : (c >= 51 && c <= 57) ? ['drizzle', '이슬비'] : (c >= 61 && c <= 67) ? ['rain', '비']
      : (c >= 71 && c <= 77) || c === 85 || c === 86 ? ['snow', '눈'] : (c >= 80 && c <= 82) ? ['rain', '소나기'] : c >= 95 ? ['storm', '뇌우'] : ['cloud', '흐림'];
    if (!day) { if (r[0] === 'sun') r[0] = 'moon'; else if (r[0] === 'csun') r[0] = 'cmoon'; }
    return r;
  }
  let wx = S.get('wx', null), wxAt = 0;
  function paintWx() {
    const box = $('#hWx'); if (!box) return;
    const p = S.get('wx_place', WX_DEF);
    if (!wx || wx.temp == null || wx.key !== p.lat + ',' + p.lon) { box.innerHTML = ''; return; }
    const k = wxOf(wx.code, wx.day), deg = v => v == null ? '–' : v + '°';
    box.innerHTML = `<div class="wx" title="${esc(p.name + ' ' + k[1])}"><div class="wx-top"><svg class="wx-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${WXI[k[0]]}</svg><b class="wx-t">${wx.temp}°</b></div>
      <div class="wx-d">${esc(p.name)} · ${k[1]}</div><div class="wx-r"><span>${icon('up')}${deg(wx.hi)}</span><span>${icon('dn')}${deg(wx.lo)}</span>${wx.pop != null ? `<span>${icon('drop')}${wx.pop}%</span>` : ''}</div></div>`;
  }
  async function loadWx(force) {
    const p = S.get('wx_place', WX_DEF), key = p.lat + ',' + p.lon;
    if (!force && wx && wx.key === key && Date.now() - (wx.t || 0) < 25 * 60000) return;
    if (!force && Date.now() - wxAt < 60000) return;
    wxAt = Date.now();
    try {
      const j = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FSeoul&forecast_days=1`)).json();
      const c = j.current || {}, d = j.daily || {}, n = a => a && a[0] != null ? Math.round(a[0]) : null;
      wx = { key, t: Date.now(), temp: c.temperature_2m != null ? Math.round(c.temperature_2m) : null, code: c.weather_code, day: c.is_day !== 0, hi: n(d.temperature_2m_max), lo: n(d.temperature_2m_min), pop: n(d.precipitation_probability_max) };
      S.set('wx', wx); paintWx();
    } catch (e) {}
  }

  /* ── 통합 검색 (도구 · 학생 · 상담 · 회의록 · 체크리스트 · 알림장 · 양식 · 사이트) ── */
  const KW = { order: '순서 발표 차례 뽑기 무작위', wheel: '돌림판 룰렛 추첨 뽑기', ladder: '사다리 역할 당번', timer: '타이머 시간 카운트다운 알람', stopwatch: '스톱워치 시간 재기 기록', vote: '투표 거수 손들기 설문', score: '점수 모둠 팀 게임', hex: '씽킹보드 육각 하브루타 생각 연결 브레인스토밍 키워드 6각', steps: '수업 단계 타이머 도입 활동 정리 순서 시간표', signal: '신호등 활동 소리 크기 조용 짝 모둠', noise: '소음 측정기 소리 시끄러움 조용 데시벨 마이크', dice: '주사위 동전 던지기 앞면 뒷면 확률', say: '문구 크게 띄우기 안내 글자 전광판 화면',
    students: '학생 명단 사진 연락처 번호', counsel: '상담 학부모 기록', friends: '교우 관계 친구 사회도', seats: '자리 짝 배치 좌석', groups: '모둠 조 팀', roles: '1인1역 역할 당번', meeting: '학급회의 회의록 안건', check: '체크 제출 숙제 통신문 회신', notice: '알림장 준비물 안내', award: '상장 상 인쇄',
    qr: 'qr 큐알 코드 주소', pdf: 'pdf 합치기 나누기 쪽 용량 미리보기', bg: '배경 제거 누끼 투명', photo: '사진 용량 이미지 줄이기 압축', tpl: '양식 공문 품의 기안 가정통신문 매크로', sites: '사이트 즐겨찾기 링크 바로가기' };
  const norm = t => String(t || '').toLowerCase().replace(/\s+/g, '');
  function searchIndex() {
    const out = [];
    order.forEach(id => { const t = tools[id]; out.push({ g: '도구', ic: t.icon, t: t.name, s: (GROUPS.find(g => g.id === t.group) || {}).name || '', k: t.name + ' ' + (t.sub || '') + ' ' + (KW[id] || ''), go: () => go(id) }); });
    const st = window.Store ? Store.list('students') : [], sName = id => (st.find(x => x.id === id) || {}).name || '';
    st.forEach(x => out.push({ g: '학생', ic: 'id', t: (x.no ? x.no + '번 ' : '') + x.name, s: '학생 정보', k: (x.no || '') + ' ' + x.name, go: () => go('students') }));
    if (window.Store) {
      Store.list('counsel').forEach(x => out.push({ g: '상담일지', ic: 'chat', t: (x.sid ? sName(x.sid) : '학급 전체') + ' · ' + (x.topic || '상담'), s: x.date || '', k: [sName(x.sid), x.topic, x.body, x.next, x.date].join(' '), go: () => { S.set('counsel_f', x.sid || ''); go('counsel'); } }));
      Store.list('meetings').forEach(x => out.push({ g: '학급회의록', ic: 'note', t: x.topic || '주제 없음', s: (x.date || '') + (x.no ? ' · ' + x.no : ''), k: [x.topic, x.ideas, x.decide, x.act, x.date, x.no].join(' '), go: () => { S.set('mt_cur', x.id); go('meeting'); } }));
      Store.list('checks').forEach(x => out.push({ g: '체크리스트', ic: 'list', t: x.title || '체크리스트', s: x.date || '', k: [x.title, x.date].join(' '), go: () => { S.set('ck_cur', x.id); go('check'); } }));
      Store.list('notices').forEach(x => out.push({ g: '알림장', ic: 'doc', t: (x.items || [])[0] || '알림장', s: x.date || '', k: [(x.items || []).join(' '), x.bring, x.date].join(' '), go: () => go('notice') }));
      Store.list('boards').forEach(x => out.push({ g: '씽킹보드', ic: 'hex', t: x.name || '보드', s: (x.tiles || []).length + '칸', k: [x.name, (x.tiles || []).map(t => t.text).join(' ')].join(' '), go: () => { S.set('hex_cur', x.id); go('hex'); } }));
    }
    (S.get('tpl', []) || []).forEach(x => out.push({ g: '양식', ic: 'doc', t: x.name, s: '양식', k: x.name + ' ' + (x.body || ''), go: () => { S.set('tpl_cur', x.id); go('tpl'); } }));
    (S.get('sites', []) || []).forEach(x => out.push({ g: '사이트', ic: 'link', t: x.n, s: String(x.u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), k: x.n + ' ' + x.u, go: () => window.open(x.u, '_blank', 'noopener') }));
    return out;
  }
  function openSearch() {
    if ($('.ov.srch-ov')) return;
    const d = dialog('검색', `<div class="sr-top"><label class="sr-box">${icon('search')}<input type="text" enterkeyhint="search" placeholder="도구 · 학생 · 회의록 · 양식 · 사이트" aria-label="검색어" autocomplete="off" id="srQ"><button type="button" id="srX" aria-label="지우기" hidden>${icon('x')}</button></label><button type="button" class="sr-cancel" data-x>닫기</button></div><div id="srOut" class="sr-out"></div>
      <div class="sr-key"><span><kbd>↑</kbd><kbd>↓</kbd> 고르기</span><span><kbd>Enter</kbd> 열기</span><span><kbd>Esc</kbd> 닫기</span></div>`, [], 'srch');
    d.el.classList.add('srch-ov');
    const IDX = searchIndex(), q = $('#srQ'), outEl = $('#srOut'); let hits = [], curI = 0;
    const paint = () => {
      const v = norm(q.value); $('#srX').hidden = !v;
      const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean).map(norm);
      hits = v ? IDX.filter(x => { const k = norm(x.t + ' ' + x.s + ' ' + x.k); return words.every(w => k.includes(w)); }) : IDX.filter(x => x.g === '도구' && S.get('recent', []).includes(order.find(id => tools[id].name === x.t)));
      if (!v && !hits.length) hits = IDX.filter(x => x.g === '도구').slice(0, 8);
      hits = hits.slice(0, 60); curI = 0;
      const groups = [...new Set(hits.map(h => h.g))];
      let n = 0;
      outEl.innerHTML = hits.length ? groups.map(g => `<div class="sr-g"><div class="sr-gh">${v ? esc(g) : '최근 · 도구'}</div>${hits.filter(h => h.g === g).map(h => `<button class="sr-i" data-i="${hits.indexOf(h)}"><span class="sr-ic">${icon(h.ic)}</span><span class="grow" style="min-width:0"><b>${esc(h.t)}</b>${h.s ? `<small>${esc(h.s)}</small>` : ''}</span></button>`).join('')}</div>`).join('') : `<div class="empty">찾는 것이 없어요</div>`;
      mark();
    };
    const mark = () => $$('.sr-i', outEl).forEach(b => b.classList.toggle('cur', +b.dataset.i === curI));
    const open = i => { const h = hits[i]; if (!h) return; d.close(); h.go(); };
    q.addEventListener('input', paint);
    q.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); curI = Math.min(hits.length - 1, curI + 1); mark(); $(`.sr-i[data-i="${curI}"]`, outEl)?.scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'ArrowUp') { e.preventDefault(); curI = Math.max(0, curI - 1); mark(); $(`.sr-i[data-i="${curI}"]`, outEl)?.scrollIntoView({ block: 'nearest' }); }
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); open(curI); }
    });
    $('#srX').addEventListener('click', () => { q.value = ''; paint(); q.focus(); });
    outEl.addEventListener('click', e => { const b = e.target.closest('.sr-i'); if (b) open(+b.dataset.i); });
    paint(); setTimeout(() => q.focus(), 30);
  }

  /* ── 우리 반 명단(이름만, 이 기기에 저장) ── */
  function getRoster() { const st = window.Store ? Store.list('students', (a, b) => (a.no || 99) - (b.no || 99)) : []; return st.length ? st.map(x => x.name) : S.get('roster', []); }
  function editRoster(after) {
    if (window.Store && Store.list('students').length) { toast('학생 정보에 적은 명단을 쓰고 있어요'); go('students'); return; }
    const cur = getRoster();
    const d = dialog('우리 반 명단', `
      
      <textarea class="inp" id="rTxt" rows="12" placeholder="김하늘&#10;이바다&#10;박나무">${esc(cur.join('\n'))}</textarea>
      <div class="row"><input class="inp sm" id="rN" type="number" min="1" max="60" placeholder="학생 수" style="width:7rem"><button class="btn sm" id="rNum">번호로 채우기</button><span class="muted sm grow" id="rCnt"></span></div>`,
      [['취소'], ['저장', () => { const list = $('#rTxt').value.split('\n').map(s => s.trim()).filter(Boolean); S.set('roster', list); toast(list.length + '명 저장했어요'); after && after(list); }, 'acc']]);
    const cnt = () => { $('#rCnt').textContent = $('#rTxt').value.split('\n').filter(s => s.trim()).length + '명'; };
    $('#rTxt').addEventListener('input', cnt); cnt();
    $('#rNum').addEventListener('click', () => { const n = Math.min(60, +$('#rN').value || 0); if (!n) return toast('학생 수를 적어 주세요'); $('#rTxt').value = Array.from({ length: n }, (_, i) => (i + 1) + '번').join('\n'); cnt(); });
    return d;
  }

  /* ── 대화 상자 · 알림 ── */
  function dialog(title, body, buttons = [['닫기']], cls = '') {
    const ov = document.createElement('div'); ov.className = 'ov';
    ov.innerHTML = `<div class="dlg ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="dlg-h"><h3>${esc(title)}</h3><button class="btn icon sm" data-x aria-label="닫기">${icon('x')}</button></div><div class="dlg-b">${body}</div>${buttons.length ? '<div class="dlg-f"></div>' : ''}</div>`;
    const close = () => { ov.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    buttons.forEach(([label, fn, c]) => {
      const b = document.createElement('button'); b.className = 'btn ' + (c || ''); b.textContent = label;
      b.addEventListener('click', () => { if (fn && fn() === false) return; close(); });
      $('.dlg-f', ov).appendChild(b);
    });
    ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-x]')) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(ov);
    return { el: ov, close };
  }
  let toastT = 0;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); }

  function terms() {
    dialog('이용약관', `<div class="terms"><p class="muted">schola365 · 시행일 2026년 12월 11일</p>
      <h4>제1조 (목적)</h4><p>이 웹앱은 김동규가 학교 교육 활동과 업무를 돕기 위해 만든 도구입니다. 이 약관은 웹앱을 쓰는 데 필요한 기본 규칙을 정합니다.</p>
      <h4>제2조 (이용 대상)</h4><p>제작자가 주소(링크)를 알려 준 교직원이 교육 목적으로 쓸 수 있습니다.</p>
      <h4>제3조 (저작권)</h4><p>① 화면 디자인, 코드, 내용에 대한 권리는 제작자에게 있습니다. ② 제작자의 허락 없이 복제, 수정, 배포하거나 상업적으로 이용할 수 없습니다. ③ 허락을 받아 쓰는 경우 출처(제작자: 김동규)를 밝혀야 합니다.</p>
      <h4>제4조 (개인정보)</h4><p>① 기능에 꼭 필요한 최소한의 정보(이름, 아이디, 비밀번호)만 받습니다. 비밀번호는 암호화해서 저장합니다. ② 이용자가 입력한 자료(학생 정보·사진·상담일지·회의록 등)는 제작자의 구글 계정(구글 드라이브)에 이용자별로 나누어 저장되며, 다른 이용자는 볼 수 없고 이 웹앱의 목적 외에는 쓰지 않습니다. ③ PDF·사진 등 업무 도구의 파일은 이 기기 안에서만 처리되고 서버로 보내지 않습니다. ④ 주민등록번호, 건강 정보 같은 민감한 정보는 입력하지 마세요. ⑤ 저장된 자료는 목적을 다 이루면(학년도가 끝나면) 지우며, 관리자가 회원을 내보내면 그 회원의 자료도 함께 지웁니다. ⑥ 학생 개인정보를 입력하기 전에 학교의 개인정보 처리 기준을 확인해 주세요.</p>
      <h4>제5조 (이용자가 지킬 일)</h4><p>① 다른 사람의 정보를 허락 없이 입력하지 않습니다. ② 다른 사람을 비방하거나 불쾌하게 하는 내용을 쓰지 않습니다. ③ 웹앱이 정상적으로 작동하지 못하게 방해하지 않습니다.</p>
      <h4>제6조 (책임의 한계)</h4><p>이 웹앱은 무료로, 있는 그대로 제공됩니다. 프로그램 오류나 이용자의 잘못된 사용으로 생긴 문제에 대해 제작자의 책임은 제한될 수 있습니다. 중요한 자료는 따로 저장해 두세요.</p>
      <h4>제7조 (변경과 중단)</h4><p>제작자는 필요할 때 웹앱이나 이 약관을 바꾸거나 운영을 멈출 수 있으며, 가능하면 미리 알립니다.</p>
      <h4>제8조 (문의)</h4><p>궁금한 점은 kukule12@gmail.com 으로 보내 주세요.</p></div>`);
  }

  /* ── 오프닝(약 4.6초, 고리 두 조각 시안 그대로 한 번만):
     주황 점 톡 → 점이 한 바퀴 돌고 선이 점 바로 뒤를 따라 고리 두 조각 → 주황 판이 퍼져 아이콘 → 고리 흰색·점 노랑(빛 퍼짐)
     → schola365 · 학교 업무 도구 → 화면이 사라짐. 시간표(%)는 시안의 5초 애니메이션과 같음 ── */
  function opening() {
    const cover = $('#cover');
    const freeze = /[?&]op=(\d+)/.exec(location.search);   // 확인용: ?op=3800 이면 그 순간(밀리초)에 멈춰 보여 줌
    let seen = false; try { seen = sessionStorage.getItem('sc365_op') === '1'; sessionStorage.setItem('sc365_op', '1'); } catch (e) {}
    if (seen && !freeze) { cover.remove(); return; }
    const plate = $('#oplate'), segs = $$('#oring path'), dot = $('#odot'), glow = $('#oglow'), wm = $('#owm'), sub = $('#osub');
    const D = 5000, END = 92;                              // 시안 한 바퀴 5초, 92%에서 화면이 사라지기 시작
    const DRAW = [[[13.19, 0], [27.41, 1]], [[31.19, 0], [45.41, 1]]];   // 조각별로 그리는 구간(%) — 점 바로 뒤를 따라감
    const OR = [217, 119, 87], WH = [255, 255, 255], YE = [255, 224, 138];
    const bez = (x1, y1, x2, y2) => {
      const X = t => ((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t * t + 3 * x1 * t;
      const Y = t => ((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t * t + 3 * y1 * t;
      return k => { if (k <= 0) return 0; if (k >= 1) return 1; let lo = 0, hi = 1, t = k; for (let i = 0; i < 26; i++) { t = (lo + hi) / 2; if (X(t) < k) lo = t; else hi = t; } return Y(t); };
    };
    const lin = k => k, eOut = bez(0, 0, .58, 1), pop = bez(.2, .9, .3, 1.15);
    const kf = (p, st, ez) => {
      if (p <= st[0][0]) return st[0][1];
      for (let i = 0; i < st.length - 1; i++) {
        const [a, va] = st[i], [b, vb] = st[i + 1];
        if (p <= b) { const k = b === a ? 1 : ez((p - a) / (b - a)); return Array.isArray(va) ? va.map((v, j) => v + (vb[j] - v) * k) : va + (vb - va) * k; }
      }
      return st[st.length - 1][1];
    };
    const rgb = c => `rgb(${c.map(Math.round).join(',')})`;
    function frame(p) {
      const th = kf(p, [[8, 0], [48, 360]], lin) * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th);
      const x = 50 + 14.03 * c + 14.03 * sn, y = 50 + 14.03 * sn - 14.03 * c;   // (64.03, 35.97)를 가운데 기준으로 돌림
      const ds = kf(p, [[0, 0], [5, 1.6], [8, 1], [54, 1], [58, 1.5], [63, 1]], eOut);
      dot.setAttribute('cx', x.toFixed(3)); dot.setAttribute('cy', y.toFixed(3)); dot.setAttribute('r', (4.71 * ds).toFixed(3));
      dot.setAttribute('fill', rgb(kf(p, [[54, OR], [58, YE]], eOut)));
      glow.setAttribute('cx', x.toFixed(3)); glow.setAttribute('cy', y.toFixed(3));
      glow.setAttribute('r', (4.71 * kf(p, [[56, 1], [59, 1.4], [72, 3.4]], eOut)).toFixed(3));
      glow.setAttribute('opacity', kf(p, [[56, 0], [59, .8], [72, 0]], eOut).toFixed(3));
      const ps = kf(p, [[48, .2], [57, 1]], pop), po = Math.min(1, Math.max(0, kf(p, [[48, 0], [57, 1]], pop)));
      plate.setAttribute('transform', `translate(50 50) scale(${ps.toFixed(4)}) translate(-50 -50)`); plate.setAttribute('opacity', po.toFixed(3));
      const sc = rgb(kf(p, [[50, OR], [55, WH]], lin));
      segs.forEach((el, i) => { const f = kf(p, DRAW[i], lin); el.style.strokeDashoffset = (100 - f * 100).toFixed(2); el.setAttribute('opacity', f < .004 ? 0 : 1); el.style.stroke = sc; });
      const kw = kf(p, [[62, 0], [70, 1]], eOut); wm.style.opacity = kw; wm.style.transform = `translateY(${((1 - kw) * 14).toFixed(2)}px)`;
      const ks = kf(p, [[66, 0], [74, 1]], eOut); sub.style.opacity = ks; sub.style.transform = `translateY(${((1 - ks) * 14).toFixed(2)}px)`;
    }
    if (freeze) { frame(Math.min(END, +freeze[1] / D * 100)); return; }
    frame(0);
    let last = 0, vt = 0, done = false;
    const finish = () => { if (done) return; done = true; cover.classList.add('hide'); setTimeout(() => cover.remove(), 650); };
    cover.addEventListener('click', finish);
    const step = now => { if (done) return; const dt = last ? Math.min(64, now - last) : 0; last = now; vt += dt; frame(Math.min(END, vt / D * 100)); if (vt >= D * END / 100) finish(); else requestAnimationFrame(step); };
    requestAnimationFrame(step);
    window.__seekOpening = ms => frame(ms / D * 100);   // 확인용 (밀리초)
  }

  /* ── 글자 버튼 → 아이콘 버튼 ──
     강조 버튼(.acc)·큰 버튼(.big)·.keep 을 뺀 '아이콘 + 글자' 버튼은 아이콘만 보이게 하고, 글자는 마우스를 올리면 보이는 설명으로 */
  let izT = 0;
  function iconize() {
    izT = 0;
    $$('button.btn, label.btn').forEach(b => {
      if (b.classList.contains('acc') || b.classList.contains('big') || b.classList.contains('keep') || b.classList.contains('icon')) return;
      if (!b.querySelector(':scope > svg')) return;
      const t = b.textContent.replace(/\s+/g, ' ').trim(); if (!t) return;
      b.classList.add('iz'); if (b.title !== t) { b.title = t; b.setAttribute('aria-label', t); }
    });
  }
  new MutationObserver(() => { if (!izT) izT = requestAnimationFrame(iconize); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });

  /* ── 시작 ── */
  async function start() {
    await Store.ready();
    Store.on(kind => {
      if (kind === 'auth') { if (!Store.signedIn()) { $$('.ov').forEach(o => o.remove()); showLogin('다시 로그인해 주세요.'); } return; }
      refreshAcct();
      // 다른 기기에서 고친 자료가 들어오면, 입력 중이 아닐 때 지금 화면을 다시 그림
      if (kind === 'remote' && cur !== 'home' && !document.querySelector('.ov') && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { clearTimeout(rerT); rerT = setTimeout(() => go(cur, false), 60); }
    });
    setInterval(refreshAcct, 30000);
    $$('[data-logo]').forEach(e => e.outerHTML = LOGO());   // 그라데이션 id가 겹치면 숨은 쪽 때문에 안 보일 수 있어 따로 붙임
    $$('[data-i]').forEach(e => e.outerHTML = icon(e.dataset.i));
    $('#footVer').textContent = 'v' + APP_VERSION;
    buildNav();
    document.addEventListener('click', e => {
      const g = e.target.closest('[data-go]');
      if (g) {
        if (g.hasAttribute('data-lock') || (tools[g.dataset.go] && tools[g.dataset.go].lock)) { toast('학급운영은 2단계에서 열려요'); if (g.closest('.tools')) return; }
        go(g.dataset.go); return;
      }
      const a = e.target.closest('[data-act]'); if (!a) return;
      if (a.dataset.act === 'terms') terms();
      if (a.dataset.act === 'search') openSearch();
      if (a.dataset.act === 'settings') settingsDlg();
      if (a.dataset.act === 'roster') editRoster(() => { if (tools[cur] && !tools[cur].lock && cur !== 'sites') go(cur, false); });
      if (a.dataset.act === 'back') { const gp = groupOf(cur); go(gp && gp !== 'home' ? (gp === 'sites' ? 'sites' : 'g-' + gp) : 'home'); }
    });
    window.addEventListener('popstate', () => go(location.hash.replace(/^#\/?/, '') || 'home', false));
    window.addEventListener('scroll', () => $('#hdr').classList.toggle('scrolled', scrollY > 4), { passive: true });
    document.addEventListener('keydown', e => {
      if (document.body.classList.contains('out')) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
      else if (e.key === '/' && !$('.ov') && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { e.preventDefault(); openSearch(); }
      else classKey(e);
    });
    bindLogin();
    if (Store.signedIn()) { enterApp(); Store.sync().catch(() => {}); Store.refreshMe().then(refreshAcct); }
    else showLogin();
    opening();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  return { add, start, icon, esc, S, toast, dialog, go, $, $$, getRoster, settingsDlg, openSearch };
})();
