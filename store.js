
/* 시험 모드용 가짜 서버(이 브라우저의 localStorage에 저장) — 실제 주소가 있으면 쓰지 않음 */
const Fake = (() => {
  const K = 'sc365_fake', get = () => { try { return JSON.parse(localStorage.getItem(K) || 'null') || { users: [], join: '1234', data: {}, rev: {}, photos: {} }; } catch (e) { return { users: [], join: '1234', data: {}, rev: {}, photos: {} }; } };
  const put = d => { try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} };
  const pub = u => ({ id: u.id, loginId: u.loginId, name: u.name, admin: !!u.admin, createdAt: u.createdAt, lastLogin: u.lastLogin });
  const tok = u => u.id + '.' + btoa(unescape(encodeURIComponent(u.pw))).replace(/=/g, '');
  function api(q) {
    const D = get(), ok = data => ({ ok: true, data }), no = e => ({ ok: false, error: e });
    const a = q.action;
    if (a === 'login') { const u = D.users.find(x => x.loginId === String(q.loginId || '').trim().toLowerCase()); if (!u || u.pw !== q.password) return no('아이디나 비밀번호가 맞지 않아요.'); u.lastLogin = new Date().toISOString(); put(D); return ok({ token: tok(u), me: pub(u), joinDefault: u.admin && D.join === '1234' }); }
    if (a === 'signup') {
      if (String(q.joinCode || '').trim() !== D.join) return no('가입 코드가 맞지 않아요. 관리자 선생님께 가입 코드를 물어봐 주세요.');
      const id = String(q.loginId || '').trim().toLowerCase();
      if (!/^[^\s]{2,20}$/.test(id)) return no('아이디는 띄어쓰기 없이 2~20자로 정해 주세요.');
      if (!String(q.name || '').trim()) return no('이름을 넣어 주세요.');
      if (String(q.password || '').length < 4) return no('비밀번호는 4자 이상으로 해 주세요.');
      if (D.users.some(u => u.loginId === id)) return no('이미 쓰고 있는 아이디예요. 다른 아이디를 정해 주세요.');
      const u = { id: Math.random().toString(36).slice(2, 12), loginId: id, name: String(q.name).trim(), pw: q.password, admin: !D.users.length, createdAt: new Date().toISOString(), lastLogin: new Date().toISOString() };
      D.users.push(u); put(D); return ok({ token: tok(u), me: pub(u), first: u.admin });
    }
    const me = D.users.find(u => tok(u) === q.token); if (!me) return { ok: false, auth: true, error: '다시 로그인해 주세요.' };
    switch (a) {
      case 'me': return ok({ me: pub(me) });
      case 'pull': return ok({ rev: D.rev[me.id] || '0', data: D.data[me.id] || '' });
      case 'push': if (String(q.base || '0') !== (D.rev[me.id] || '0')) return ok({ conflict: true }); D.data[me.id] = q.data; D.rev[me.id] = String(Date.now()); put(D); return ok({ rev: D.rev[me.id] });
      case 'photoList': return ok(Object.keys(D.photos[me.id] || {}));
      case 'photoGet': { const P = D.photos[me.id] || {}, o = {}; (q.ids || []).forEach(i => { if (P[i]) o[i] = P[i]; }); return ok(o); }
      case 'photoPut': (D.photos[me.id] = D.photos[me.id] || {})[q.id] = q.data; put(D); return ok({ saved: true });
      case 'photoDel': (q.ids || []).forEach(i => { if (D.photos[me.id]) delete D.photos[me.id][i]; }); put(D); return ok({});
      case 'updateMe': me.name = String(q.name || '').trim() || me.name; put(D); return ok(pub(me));
      case 'changePassword': if (me.pw !== q.current) return no('지금 비밀번호가 맞지 않아요.'); if (String(q.next || '').length < 4) return no('새 비밀번호는 4자 이상으로 해 주세요.'); me.pw = q.next; put(D); return ok({ token: tok(me) });
      case 'users': if (!me.admin) return no('관리자만 할 수 있어요.'); return ok(D.users.map(pub));
      case 'userAdmin': { if (!me.admin) return no('관리자만 할 수 있어요.'); const u = D.users.find(x => x.id === q.id); if (!u) return no('회원을 찾지 못했어요.');
        if (q.op === 'reset') { u.pw = String(Math.floor(100000 + Math.random() * 900000)); put(D); return ok({ temp: u.pw }); }
        if (u.id === me.id) return no('내 계정은 여기서 바꿀 수 없어요.');
        if (q.op === 'admin') { u.admin = !u.admin; put(D); return ok(pub(u)); }
        if (q.op === 'remove') { D.users = D.users.filter(x => x.id !== u.id); delete D.data[u.id]; delete D.rev[u.id]; put(D); return ok({ removed: true }); } return no('?'); }
      case 'changeJoinCode': if (!me.admin) return no('관리자만 할 수 있어요.'); if (String(q.next || '').length < 4) return no('가입 코드는 4자 이상으로 해 주세요.'); D.join = q.next; put(D); return ok({ changed: true });
    }
    return no('알 수 없는 요청이에요: ' + a);
  }
  return { api };
})();
/* schola365 — 회원·자료 저장소
   버전: 1.4.2 · 제작자: 김동규 (kukule12@gmail.com) · © 2026 김동규. All rights reserved.
   1) 먼저 이 기기(IndexedDB)에 저장 → 인터넷이 없어도 바로 씀
   2) 로그인하면 schola365 서버(구글 앱스스크립트)와 맞춤 → 어느 기기에서 들어와도 같은 자료
   SCHOLA_CONFIG.api 가 비어 있으면 '시험 모드': 이 브라우저 안에 가짜 서버를 만들어 씀 */
const Store = (() => {
  const API = (window.SCHOLA_CONFIG && window.SCHOLA_CONFIG.api) || '';
  const TEST = !API;

  /* ── IndexedDB ── */
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((ok, no) => {
    const r = indexedDB.open('schola365', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('photos'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }));
  const tx = async (store, mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction(store, mode), s = t.objectStore(store); const r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); };
  const idbGet = (s, k) => tx(s, 'readonly', st => st.get(k));
  const idbPut = (s, k, v) => tx(s, 'readwrite', st => st.put(v, k));
  const idbDel = (s, k) => tx(s, 'readwrite', st => st.delete(k));
  const idbKeys = s => tx(s, 'readonly', st => st.getAllKeys());
  const idbClear = s => tx(s, 'readwrite', st => st.clear());

  /* ── 자료 모양 ──
     items: { 모음이름: { id: {..., id, updatedAt, deleted?} } }  · docs: { 이름: {value, updatedAt} } */
  const blank = () => ({ v: 1, owner: '', items: {}, docs: {}, updatedAt: 0 });
  let data = blank(), ready = null, listeners = [];
  const now = () => Date.now();
  const uid = () => now().toString(36) + Math.random().toString(36).slice(2, 7);
  function load() { return ready || (ready = idbGet('kv', 'data').then(d => { if (d) data = Object.assign(blank(), d); }).catch(() => {})); }
  let saveT = 0;
  function changed() {
    data.updatedAt = now(); dirty(true);
    clearTimeout(saveT); saveT = setTimeout(() => idbPut('kv', 'data', data).catch(() => {}), 120);
    listeners.forEach(f => { try { f('data'); } catch (e) {} });
    scheduleSync();
  }
  const col = c => data.items[c] || (data.items[c] = {});
  const api = {
    uid,
    ready: load,
    list(c, sort) { const a = Object.values(col(c)).filter(x => !x.deleted); return sort ? a.sort(sort) : a; },
    get(c, id) { const x = col(c)[id]; return x && !x.deleted ? x : null; },
    put(c, item) { if (!item.id) item.id = uid(); item.updatedAt = now(); delete item.deleted; col(c)[item.id] = item; changed(); return item; },
    del(c, id) { const x = col(c)[id]; if (x) { col(c)[id] = { id, deleted: true, updatedAt: now() }; changed(); } },
    doc(k, def) { const d = data.docs[k]; return d ? d.value : def; },
    setDoc(k, v) { data.docs[k] = { value: v, updatedAt: now() }; changed(); },
    settings() { return api.doc('settings', {}); },
    on(f) { listeners.push(f); return () => { listeners = listeners.filter(x => x !== f); }; }
  };

  /* ── 사진(작게 줄여서 저장) ── */
  const photoURL = {};
  api.addPhoto = async (file, max = 480) => {
    let bmp; try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { const im = new Image(); im.src = URL.createObjectURL(file); await im.decode(); bmp = im; }
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas');
    cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
    const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(bmp, 0, 0, cv.width, cv.height);
    const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .82));
    const id = 'p' + uid(); await idbPut('photos', id, blob); photoURL[id] = URL.createObjectURL(blob);
    dirty(true); scheduleSync(); return id;
  };
  api.photo = async id => { if (!id) return ''; if (photoURL[id]) return photoURL[id]; const b = await idbGet('photos', id).catch(() => null); return b ? (photoURL[id] = URL.createObjectURL(b)) : ''; };

  /* ── 서버 ── */
  const LS = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }, del(k) { try { localStorage.removeItem(k); } catch (e) {} } };
  const SS = { get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }, del(k) { try { sessionStorage.removeItem(k); } catch (e) {} } };
  let token = LS.get('sc365_tok') || SS.get('sc365_tok') || '', me = null, state = 'off', lastSync = +LS.get('sc365_lastSync') || 0, lastErr = '', rev = LS.get('sc365_rev') || '0';
  try { me = JSON.parse(LS.get('sc365_me') || 'null'); } catch (e) {}
  const dirty = v => { if (v === undefined) return LS.get('sc365_dirty') === '1'; v ? LS.set('sc365_dirty', '1') : LS.del('sc365_dirty'); };
  const emit = () => listeners.forEach(f => { try { f('status'); } catch (e) {} });

  async function call(action, payload = {}) {
    const req = Object.assign({ action, token }, payload);
    let r;
    if (TEST) r = Fake.api(req);
    else {
      let res;
      try { res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow' }); }
      catch (e) { const err = new Error(navigator.onLine === false ? '인터넷 연결을 확인해 주세요' : '서버에 연결하지 못했어요. 잠시 뒤 다시 해 주세요.'); err.offline = true; throw err; }
      if (!res.ok) throw new Error('서버 오류 ' + res.status);
      try { r = await res.json(); } catch (e) { throw new Error('서버 응답을 읽지 못했어요. 관리자에게 알려 주세요.'); }
    }
    if (!r.ok) { const err = new Error(r.error || '요청이 실패했어요'); err.auth = !!r.auth; if (err.auth) await authLost(); throw err; }
    return r.data;
  }
  async function authLost() { token = ''; LS.del('sc365_tok'); SS.del('sc365_tok'); state = 'off'; emit(); listeners.forEach(f => { try { f('auth'); } catch (e) {} }); }
  function keep(t, remember) { token = t; LS.del('sc365_tok'); SS.del('sc365_tok'); (remember ? LS : SS).set('sc365_tok', t); }
  async function enter(r, remember) {
    keep(r.token, remember); me = r.me; LS.set('sc365_me', JSON.stringify(me));
    await load();
    if (data.owner && data.owner !== me.id) { await wipeLocal(); }      // 이 기기에 다른 선생님 자료가 있으면 섞이지 않게 지움
    else if (!data.owner && (Object.keys(data.items).length || Object.keys(data.docs).length)) dirty(true);   // 로그인 전에 쓴 자료는 올림
    data.owner = me.id; await idbPut('kv', 'data', data);
    try { await api.sync(); } catch (e) {}
    return r;
  }
  api.test = TEST;
  api.signedIn = () => !!token;
  api.me = () => me;
  api.call = call;
  api.login = async (loginId, password, remember = true) => enter(await call('login', { loginId, password }), remember);
  api.signup = async (v, remember = true) => enter(await call('signup', v), remember);
  api.changePassword = async (current, next) => { const r = await call('changePassword', { current, next }); keep(r.token, !!LS.get('sc365_tok')); return r; };
  api.updateMe = async name => { me = await call('updateMe', { name }); LS.set('sc365_me', JSON.stringify(me)); emit(); return me; };
  api.refreshMe = async () => { if (!token) return null; try { const r = await call('me'); me = r.me; LS.set('sc365_me', JSON.stringify(me)); emit(); } catch (e) {} return me; };
  api.status = () => ({ state: !token ? 'off' : state, user: me, lastSync, err: lastErr, test: TEST });

  /* 합치기: 항목마다 더 나중에 고친 쪽을 씀(지운 것도 기록으로 남겨 되살아나지 않게) */
  function merge(a, b) {
    const out = blank(); out.owner = a.owner || b.owner;
    new Set([...Object.keys(a.items), ...Object.keys(b.items)]).forEach(c => {
      const A = a.items[c] || {}, B = b.items[c] || {}, o = out.items[c] = {};
      new Set([...Object.keys(A), ...Object.keys(B)]).forEach(id => { const x = A[id], y = B[id]; o[id] = !x ? y : !y ? x : (y.updatedAt > x.updatedAt ? y : x); });
    });
    new Set([...Object.keys(a.docs), ...Object.keys(b.docs)]).forEach(k => { const x = a.docs[k], y = b.docs[k]; out.docs[k] = !x ? y : !y ? x : (y.updatedAt > x.updatedAt ? y : x); });
    out.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0);
    return out;
  }
  const usedPhotos = () => { const s = new Set(); Object.values(data.items).forEach(c => Object.values(c).forEach(x => { if (!x.deleted && x.photoId) s.add(x.photoId); })); return s; };
  const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
  const unb64 = s => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: 'image/jpeg' }); };

  let syncing = null, again = false, syncT = 0, photoSig = LS.get('sc365_psig') || '';
  function scheduleSync() { if (!token) { emit(); return; } clearTimeout(syncT); syncT = setTimeout(() => api.sync().catch(() => {}), 1500); }
  api.sync = async () => {
    if (!token) return;
    if (syncing) { again = true; return syncing; }
    state = 'syncing'; emit();
    syncing = (async () => {
      await load();
      let pulled = false;
      for (let tries = 0; tries < 3; tries++) {
        const r = await call('pull');
        if (r.data) {
          const remote = Object.assign(blank(), JSON.parse(r.data));
          pulled = pulled || (r.rev !== rev && (remote.updatedAt || 0) > 0);
          data = merge(data, remote);
        }
        data.owner = me ? me.id : data.owner;
        await idbPut('kv', 'data', data);
        rev = r.rev; LS.set('sc365_rev', rev);
        if (!dirty() && r.data) break;
        const p = await call('push', { base: r.rev, data: JSON.stringify(data) });
        if (p.conflict) continue;          // 그사이 다른 기기에서 저장함 → 다시 받아서 합치기
        rev = p.rev; LS.set('sc365_rev', rev); dirty(false); break;
      }
      // 사진: 쓰는 사진만 올리고 받기, 아무도 안 쓰는 사진은 지움
      const need = usedPhotos(), local = new Set(await idbKeys('photos'));
      const sig = [...need].sort().join(',') + '|' + [...local].sort().join(',');
      if (sig !== photoSig) {
        const onServer = new Set(await call('photoList'));
        for (const pid of need) if (local.has(pid) && !onServer.has(pid)) { const b = await idbGet('photos', pid); if (b) await call('photoPut', { id: pid, data: await b64(b) }); }
        const want = [...need].filter(pid => !local.has(pid) && onServer.has(pid));
        for (let i = 0; i < want.length; i += 8) { const got = await call('photoGet', { ids: want.slice(i, i + 8) }); for (const k of Object.keys(got)) { await idbPut('photos', k, unb64(got[k])); pulled = true; } }
        const gone = [...onServer].filter(pid => !need.has(pid)); if (gone.length) await call('photoDel', { ids: gone });
        for (const pid of local) if (!need.has(pid)) await idbDel('photos', pid).catch(() => {});
        photoSig = [...need].sort().join(',') + '|' + [...new Set(await idbKeys('photos'))].sort().join(','); LS.set('sc365_psig', photoSig);
      }
      lastSync = now(); LS.set('sc365_lastSync', lastSync); state = 'ok'; lastErr = '';
      if (pulled) listeners.forEach(f => { try { f('remote'); } catch (e) {} });   // 다른 기기에서 고친 자료가 들어왔을 때만 화면을 다시 그림
    })().catch(e => { state = e.auth ? 'off' : e.offline ? 'offline' : 'error'; lastErr = e.message; throw e; })
      .finally(() => { syncing = null; emit(); if (again) { again = false; scheduleSync(); } });
    return syncing;
  };
  // 다시 화면을 볼 때 · 3분마다 다른 기기 자료 받아 오기
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && token && now() - lastSync > 30000) api.sync().catch(() => {}); });
  setInterval(() => { if (document.visibilityState === 'visible' && token) api.sync().catch(() => {}); }, 180000);

  /* ── 기기에서 지우기 · 백업 ── */
  async function wipeLocal() { data = blank(); dirty(false); rev = '0'; photoSig = ''; ['sc365_rev', 'sc365_psig', 'sc365_lastSync'].forEach(k => LS.del(k)); await idbClear('kv').catch(() => {}); await idbClear('photos').catch(() => {}); Object.keys(photoURL).forEach(k => delete photoURL[k]); }
  // 로그아웃: 서버에 다 올린 뒤 이 기기의 자료를 지움(다음 선생님이 볼 수 없게)
  api.logout = async (wipe = true) => {
    if (token && dirty()) { try { await api.sync(); } catch (e) {} }
    token = ''; me = null; LS.del('sc365_tok'); SS.del('sc365_tok'); LS.del('sc365_me');
    if (wipe) await wipeLocal();
    state = 'off'; emit(); listeners.forEach(f => { try { f('auth'); } catch (e) {} });
  };
  api.pending = () => dirty();
  api.wipe = async () => { await wipeLocal(); listeners.forEach(f => { try { f('remote'); } catch (e) {} }); };
  api.exportBackup = async () => {
    await loadScriptOnce('lib/jszip.min.js');
    const zip = new JSZip(); zip.file('schola365.json', JSON.stringify(data));
    for (const pid of usedPhotos()) { const b = await idbGet('photos', pid).catch(() => null); if (b) zip.file('photos/' + pid + '.jpg', b); }
    return zip.generateAsync({ type: 'blob' });
  };
  api.importBackup = async file => {
    await loadScriptOnce('lib/jszip.min.js');
    const zip = await JSZip.loadAsync(file), j = zip.file('schola365.json'); if (!j) throw new Error('백업 파일이 아니에요');
    const incoming = Object.assign(blank(), JSON.parse(await j.async('string')));
    for (const name of Object.keys(zip.files)) { const m = name.match(/^photos\/(p[a-z0-9]+)\.jpg$/); if (m) await idbPut('photos', m[1], await zip.file(name).async('blob')); }
    const owner = data.owner; data = merge(data, incoming); data.owner = owner; changed();
  };
  const scripts = {};
  const loadScriptOnce = src => scripts[src] || (scripts[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }));

  return api;
})();

window.Store = Store;   // 다른 파일에서 window.Store로도 찾을 수 있게
