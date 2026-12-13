/* schola365 — 업무 도구 · 사이트 모음 (파일은 모두 이 기기 안에서만 처리)
   버전: 1.4.2 · 제작자: 김동규 (kukule12@gmail.com) · © 2026 김동규. All rights reserved. */
(() => {
  const { icon, esc } = App;
  const loaded = {};
  const loadScript = src => loaded[src] || (loaded[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; no(new Error('불러오기 실패: ' + src)); }; document.head.appendChild(s); }));
  const fmtSize = b => b < 1024 ? b + 'B' : b < 1048576 ? (b / 1024).toFixed(0) + 'KB' : (b / 1048576).toFixed(b < 10485760 ? 1 : 0) + 'MB';
  const baseName = n => n.replace(/\.[^.]+$/, '');
  function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  const tile = (title, ic, cls = '') => { const t = document.createElement('section'); t.className = 'tile ' + cls; t.innerHTML = `<div class="th"><h2 class="h2"><span class="h2-ic">${icon(ic)}</span>${title}</h2></div>`; return t; };
  /* 파일 놓는 칸 */
  function dropZone(accept, multiple, label, onFiles) {
    const d = document.createElement('label'); d.className = 'drop';
    d.innerHTML = `${icon('upload')}<b>${label}</b><span class="sm">여기로 끌어다 놓거나 눌러서 고르세요</span><input type="file" accept="${accept}" ${multiple ? 'multiple' : ''} hidden>`;
    const inp = d.querySelector('input');
    inp.addEventListener('change', () => { if (inp.files.length) onFiles([...inp.files]); inp.value = ''; });
    d.addEventListener('dragover', e => { e.preventDefault(); d.classList.add('over'); });
    d.addEventListener('dragleave', () => d.classList.remove('over'));
    d.addEventListener('drop', e => { e.preventDefault(); d.classList.remove('over'); const f = [...e.dataTransfer.files]; if (f.length) onFiles(multiple ? f : f.slice(0, 1)); });
    return d;
  }
  const grid2 = (...kids) => { const w = document.createElement('div'); w.className = 'stage'; kids.forEach(k => w.append(k)); return w; };
  const busy = (btn, on, txt) => { if (on) { btn._h = btn.innerHTML; btn.disabled = true; btn.textContent = txt || '처리 중…'; } else { btn.disabled = false; if (btn._h) btn.innerHTML = btn._h; } };

  /* 1. QR 만들기 */
  App.add({ id: 'qr', group: 'work', name: 'QR 만들기', sub: '주소·글을 QR 그림으로', icon: 'qr', render(el, c) {
    const L = tile('내용', 'qr'), R = tile('QR', 'qr');
    L.insertAdjacentHTML('beforeend', `<label class="fld"><span>주소나 글</span><textarea class="inp" rows="4" data-t placeholder="https://">${esc(c.S.get('qr_text', ''))}</textarea></label>
      <div class="fld"><span>크기</span><div class="seg" data-z><button data-v="6">작게</button><button data-v="10">보통</button><button data-v="18">크게(인쇄용)</button></div></div>
      <label class="fld"><span>QR 아래 글(선택)</span><input class="inp" data-cap placeholder="예: 6학년 4반 설문"></label>`);
    R.insertAdjacentHTML('beforeend', `<div class="qr-box" data-b><span class="muted">내용을 적으면 바로 만들어져요</span></div>
      <div class="row"><button class="btn acc" data-dl>${icon('down')}그림 저장</button><button class="btn" data-cp>${icon('copy')}그림 복사</button></div>`);
    let scale = c.S.get('qr_scale', 10), cv = null;
    const segB = L.querySelectorAll('[data-z] button');
    async function make() {
      const t = L.querySelector('[data-t]').value.trim(), cap = L.querySelector('[data-cap]').value.trim(); c.S.set('qr_text', t);
      segB.forEach(b => b.classList.toggle('on', +b.dataset.v === scale));
      const box = R.querySelector('[data-b]');
      if (!t) { box.innerHTML = '<span class="muted">내용을 적으면 바로 만들어져요</span>'; cv = null; return; }
      await loadScript('lib/qrcode.js');
      qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];
      let q; try { q = qrcode(0, 'M'); q.addData(t, 'Byte'); q.make(); } catch (e) { box.innerHTML = '<span class="muted">글이 너무 길어요. 줄여 주세요.</span>'; cv = null; return; }
      const n = q.getModuleCount(), m = 4, capH = cap ? Math.max(28, scale * 3.2) : 0;
      cv = document.createElement('canvas'); cv.width = (n + m * 2) * scale; cv.height = (n + m * 2) * scale + capH;
      const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#111';
      for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect((k + m) * scale, (r + m) * scale, scale, scale);
      if (cap) { x.font = `700 ${Math.round(capH * .55)}px Pretendard Variable, Apple SD Gothic Neo, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(cap, cv.width / 2, (n + m * 2) * scale + capH / 2 - scale); }
      cv.style.width = Math.min(cv.width, 320) + 'px'; box.innerHTML = ''; box.append(cv);
    }
    let t0; L.addEventListener('input', () => { clearTimeout(t0); t0 = setTimeout(make, 200); });
    segB.forEach(b => b.addEventListener('click', () => { scale = +b.dataset.v; c.S.set('qr_scale', scale); make(); }));
    R.querySelector('[data-dl]').addEventListener('click', () => cv ? cv.toBlob(b => download(b, 'QR.png')) : c.toast('먼저 내용을 적어 주세요'));
    R.querySelector('[data-cp]').addEventListener('click', () => {
      if (!cv) return c.toast('먼저 내용을 적어 주세요');
      cv.toBlob(async b => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]); c.toast('그림을 복사했어요'); } catch (e) { c.toast('이 브라우저는 그림 복사를 지원하지 않아요. ‘그림 저장’을 써 주세요'); } });
    });
    el.append(grid2(L, R)); make();
  } });

  /* 2. PDF 도구 — 합치기 · 쪽 고르기(나누기) · 용량 줄이기, 쪽 미리보기 */
  App.add({ id: 'pdf', group: 'work', name: 'PDF 도구', sub: '합치기·나누기·용량 줄이기', icon: 'pdf', render(el, c) {
    const T = tile('PDF', 'pdf');
    T.insertAdjacentHTML('beforeend', `<div class="seg" data-tab><button data-v="merge">합치기</button><button data-v="split">쪽 고르기·나누기</button><button data-v="shrink">용량 줄이기</button></div><div data-body class="col"></div>`);
    const body = T.querySelector('[data-body]');
    const lib = () => loadScript('lib/pdf-lib.min.js');
    const pdfjs = async () => { await loadScript('lib/pdf.min.js'); pdfjsLib.GlobalWorkerOptions.workerSrc = 'lib/pdf.worker.min.js'; return pdfjsLib; };
    const readBuf = f => f.arrayBuffer();
    let tab = c.S.get('pdf_tab', 'merge'), alive = true;
    /* 쪽 그림 그리기: 보이는 것부터 하나씩 */
    const docs = new Map();
    async function openDoc(f) { if (!docs.has(f)) docs.set(f, (async () => (await pdfjs()).getDocument({ data: await readBuf(f) }).promise)()); return docs.get(f); }
    const queue = []; let busyQ = false;
    async function pump() { if (busyQ) return; busyQ = true; while (queue.length && alive) { const job = queue.shift(); try { await job(); } catch (e) {} } busyQ = false; }
    async function drawPage(doc, n, canvas, width) {
      const p = await doc.getPage(n), vp1 = p.getViewport({ scale: 1 }), k = (width * (window.devicePixelRatio > 1 ? 2 : 1)) / vp1.width, vp = p.getViewport({ scale: k });
      canvas.width = Math.round(vp.width); canvas.height = Math.round(vp.height);
      const x = canvas.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, canvas.width, canvas.height);
      await p.render({ canvasContext: x, viewport: vp }).promise;
    }
    const io = new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting && en.target._draw) { const d = en.target._draw; en.target._draw = null; io.unobserve(en.target); queue.push(d); pump(); } }), { rootMargin: '300px' });
    function thumb(doc, n, opts = {}) {
      const b = document.createElement('button'); b.className = 'pg' + (opts.on ? ' on' : ''); b.type = 'button';
      b.innerHTML = `<canvas></canvas><span class="pg-n">${opts.label || n}</span>${opts.select ? `<i class="pg-c">${icon('check')}</i>` : ''}`;
      const cv = b.querySelector('canvas'); b._draw = () => drawPage(doc, n, cv, 150); io.observe(b);
      return b;
    }
    async function bigView(f, start, total) {
      const doc = await openDoc(f); let n = start;
      const d = c.dialog(f.name, `<div class="pv-big"><canvas></canvas></div><div class="row" style="justify-content:center"><button class="btn icon" data-p aria-label="앞쪽">${icon('back')}</button><b data-n style="min-width:5rem;text-align:center"></b><button class="btn icon" data-x2 aria-label="뒤쪽" style="transform:scaleX(-1)">${icon('back')}</button></div>`, [], 'wide');
      const cv = d.el.querySelector('canvas');
      const show = async () => { d.el.querySelector('[data-n]').textContent = `${n} / ${total}`; await drawPage(doc, n, cv, Math.min(900, d.el.querySelector('.pv-big').clientWidth || 600)); };
      d.el.querySelector('[data-p]').addEventListener('click', () => { if (n > 1) { n--; show(); } });
      d.el.querySelector('[data-x2]').addEventListener('click', () => { if (n < total) { n++; show(); } });
      show();
    }
    function setTab(v) { tab = v; c.S.set('pdf_tab', v); T.querySelectorAll('[data-tab] button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); body.innerHTML = ''; queue.length = 0; ({ merge, split, shrink })[v](); }
    T.querySelectorAll('[data-tab] button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.v)));

    /* 합치기 */
    function merge() {
      let files = [];
      body.append(dropZone('application/pdf', true, 'PDF 여러 개', fs => { files.push(...fs.filter(f => /pdf$/i.test(f.type) || /\.pdf$/i.test(f.name))); paint(); }));
      const list = document.createElement('div'); list.className = 'files'; body.append(list);
      const prevT = document.createElement('div'); prevT.className = 'pg-grid'; body.append(prevT);
      body.insertAdjacentHTML('beforeend', `<div class="row"><button class="btn acc" data-go-m>${icon('pdf')}하나로 합치기</button><span class="muted sm" data-tot></span></div>`);
      async function paint() {
        list.innerHTML = files.map((f, i) => `<div class="file"><span class="fn">${i + 1}. ${esc(f.name)}</span><span class="fs" data-pc="${i}">${fmtSize(f.size)}</span>
          <button class="btn icon sm ghost" data-u="${i}" aria-label="위로">${icon('up')}</button><button class="btn icon sm ghost" data-d="${i}" aria-label="아래로">${icon('dn')}</button><button class="btn icon sm ghost danger" data-x="${i}" aria-label="빼기">${icon('x')}</button></div>`).join('');
        list.querySelectorAll('[data-u]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.u; if (i > 0) { [files[i - 1], files[i]] = [files[i], files[i - 1]]; paint(); } }));
        list.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.d; if (i < files.length - 1) { [files[i + 1], files[i]] = [files[i], files[i + 1]]; paint(); } }));
        list.querySelectorAll('[data-x]').forEach(b => b.addEventListener('click', () => { files.splice(+b.dataset.x, 1); paint(); }));
        prevT.innerHTML = ''; queue.length = 0; let total = 0;
        for (let i = 0; i < files.length; i++) {
          const f = files[i]; let doc; try { doc = await openDoc(f); } catch (e) { continue; }
          const pc = list.querySelector(`[data-pc="${i}"]`); if (pc) pc.textContent = `${doc.numPages}쪽 · ${fmtSize(f.size)}`;
          for (let n = 1; n <= doc.numPages; n++) { total++; const b = thumb(doc, n, { label: `${i + 1}-${n}` }); b.addEventListener('click', () => bigView(f, n, doc.numPages)); prevT.append(b); }
        }
        body.querySelector('[data-tot]').textContent = files.length ? `모두 ${total}쪽` : '';
      }
      const btn = body.querySelector('[data-go-m]');
      btn.addEventListener('click', async () => {
        if (files.length < 2) return c.toast('PDF를 두 개 이상 골라 주세요');
        busy(btn, true, '합치는 중…');
        try {
          await lib(); const out = await PDFLib.PDFDocument.create();
          for (const f of files) { const src = await PDFLib.PDFDocument.load(await readBuf(f), { ignoreEncryption: true }); (await out.copyPages(src, src.getPageIndices())).forEach(p => out.addPage(p)); }
          download(new Blob([await out.save()], { type: 'application/pdf' }), baseName(files[0].name) + '_합본.pdf'); c.toast('저장했어요');
        } catch (e) { console.error(e); c.toast('합치지 못했어요. 암호가 걸린 PDF는 풀고 해 주세요'); }
        busy(btn, false);
      });
    }

    /* 쪽 고르기·나누기 */
    function split() {
      let file = null, doc = null, sel = new Set();
      body.append(dropZone('application/pdf', false, 'PDF 하나', async fs => {
        file = fs[0]; sel = new Set();
        try { doc = await openDoc(file); } catch (e) { file = null; return c.toast('PDF를 열지 못했어요'); }
        paint();
      }));
      body.insertAdjacentHTML('beforeend', `<div class="row" data-tools hidden><span class="chip acc" data-cnt></span><input class="inp sm" data-rg placeholder="1-3, 5" style="max-width:10rem"><button class="btn sm ghost" data-all>${icon('check')}모두</button><button class="btn sm ghost" data-none>${icon('x')}모두 풀기</button><span class="grow"></span><button class="btn acc" data-save>${icon('down')}고른 쪽 저장</button><button class="btn" data-zip>${icon('cut')}한 쪽씩 나누기</button></div><div class="pg-grid" data-g></div>`);
      const g = body.querySelector('[data-g]'), rg = body.querySelector('[data-rg]');
      const toRange = () => { const a = [...sel].sort((x, y) => x - y), out = []; for (let i = 0; i < a.length; i++) { let j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1) j++; out.push(i === j ? a[i] : a[i] + '-' + a[j]); i = j; } return out.join(', '); };
      const parse = (s, max) => { const out = new Set(); s.split(',').map(x => x.trim()).filter(Boolean).forEach(p => { const m = p.match(/^(\d+)\s*[-~]\s*(\d+)$/); if (m) { let a = +m[1], b = +m[2]; if (a > b) [a, b] = [b, a]; for (let i = a; i <= b; i++) if (i >= 1 && i <= max) out.add(i); } else if (/^\d+$/.test(p) && +p >= 1 && +p <= max) out.add(+p); }); return out; };
      function marks() { g.querySelectorAll('.pg').forEach((b, i) => b.classList.toggle('on', sel.has(i + 1))); body.querySelector('[data-cnt]').textContent = `${sel.size} / ${doc.numPages}쪽`; }
      function paint() {
        body.querySelector('[data-tools]').hidden = false; g.innerHTML = ''; queue.length = 0;
        for (let n = 1; n <= doc.numPages; n++) {
          const b = thumb(doc, n, { select: true });
          b.addEventListener('click', () => { sel.has(n) ? sel.delete(n) : sel.add(n); rg.value = toRange(); marks(); });
          b.addEventListener('dblclick', () => bigView(file, n, doc.numPages));
          const z = document.createElement('span'); z.className = 'pg-z'; z.innerHTML = icon('full'); z.title = '크게 보기'; z.addEventListener('click', e => { e.stopPropagation(); bigView(file, n, doc.numPages); }); b.append(z);
          g.append(b);
        }
        rg.value = ''; marks();
      }
      rg.addEventListener('input', () => { if (!doc) return; sel = parse(rg.value, doc.numPages); marks(); });
      body.querySelector('[data-all]').addEventListener('click', () => { for (let n = 1; n <= doc.numPages; n++) sel.add(n); rg.value = toRange(); marks(); });
      body.querySelector('[data-none]').addEventListener('click', () => { sel.clear(); rg.value = ''; marks(); });
      const save = body.querySelector('[data-save]'), zipB = body.querySelector('[data-zip]');
      save.addEventListener('click', async () => {
        if (!sel.size) return c.toast('저장할 쪽을 눌러 고르세요');
        busy(save, true, '저장 중…');
        try { await lib(); const src = await PDFLib.PDFDocument.load(await readBuf(file), { ignoreEncryption: true }), out = await PDFLib.PDFDocument.create(); (await out.copyPages(src, [...sel].sort((a, b) => a - b).map(n => n - 1))).forEach(p => out.addPage(p)); download(new Blob([await out.save()], { type: 'application/pdf' }), `${baseName(file.name)}_${toRange().replace(/\s/g, '')}쪽.pdf`); c.toast('저장했어요'); }
        catch (e) { console.error(e); c.toast('저장하지 못했어요'); }
        busy(save, false);
      });
      zipB.addEventListener('click', async () => {
        busy(zipB, true, '나누는 중…');
        try { await lib(); await loadScript('lib/jszip.min.js'); const src = await PDFLib.PDFDocument.load(await readBuf(file), { ignoreEncryption: true }), zip = new JSZip(), N = src.getPageCount();
          const pages = sel.size ? [...sel].sort((a, b) => a - b) : Array.from({ length: N }, (_, i) => i + 1);
          for (const n of pages) { const out = await PDFLib.PDFDocument.create(); const [p] = await out.copyPages(src, [n - 1]); out.addPage(p); zip.file(`${baseName(file.name)}_${String(n).padStart(String(N).length, '0')}.pdf`, await out.save()); }
          download(await zip.generateAsync({ type: 'blob' }), baseName(file.name) + '_낱장.zip'); c.toast('저장했어요'); }
        catch (e) { console.error(e); c.toast('나누지 못했어요'); }
        busy(zipB, false);
      });
    }

    /* 용량 줄이기 */
    function shrink() {
      let file = null, doc = null;
      const info = document.createElement('div'); info.className = 'files';
      body.append(dropZone('application/pdf', false, 'PDF 하나', async fs => { file = fs[0]; info.innerHTML = `<div class="file"><span class="fn">${esc(file.name)}</span><span class="fs">${fmtSize(file.size)}</span></div>`; try { doc = await openDoc(file); g.innerHTML = ''; for (let n = 1; n <= doc.numPages; n++) { const b = thumb(doc, n); b.addEventListener('click', () => bigView(file, n, doc.numPages)); g.append(b); } } catch (e) { c.toast('PDF를 열지 못했어요'); } }), info);
      body.insertAdjacentHTML('beforeend', `<div class="row"><div class="seg" data-q><button data-v="1">조금</button><button data-v="2">보통</button><button data-v="3">많이</button></div><span class="grow"></span><button class="btn acc" data-go-z>${icon('shrink')}줄이기</button></div>
        <p class="note">${icon('image')}줄인 PDF는 글자 선택이 안 돼요</p><div class="prog" hidden data-pg><i></i></div><p class="note" data-res></p><div class="pg-grid" data-g></div>`);
      const g = body.querySelector('[data-g]');
      let lv = 2; const qb = body.querySelectorAll('[data-q] button');
      const setLv = v => { lv = v; qb.forEach(b => b.classList.toggle('on', +b.dataset.v === v)); }; qb.forEach(b => b.addEventListener('click', () => setLv(+b.dataset.v))); setLv(2);
      const btn = body.querySelector('[data-go-z]'), pg = body.querySelector('[data-pg]');
      btn.addEventListener('click', async () => {
        if (!file) return c.toast('먼저 PDF를 골라 주세요');
        busy(btn, true, '줄이는 중…'); pg.hidden = false;
        try {
          const [dpi, q] = { 1: [150, .8], 2: [120, .65], 3: [90, .5] }[lv];
          await lib(); const d = doc || await openDoc(file), out = await PDFLib.PDFDocument.create();
          for (let i = 1; i <= d.numPages; i++) {
            const p = await d.getPage(i), vp1 = p.getViewport({ scale: 1 }), vp = p.getViewport({ scale: dpi / 72 });
            const cv = document.createElement('canvas'); cv.width = Math.round(vp.width); cv.height = Math.round(vp.height);
            const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height);
            await p.render({ canvasContext: x, viewport: vp }).promise;
            const jpg = await new Promise(r => cv.toBlob(r, 'image/jpeg', q));
            const img = await out.embedJpg(await jpg.arrayBuffer()), page = out.addPage([vp1.width, vp1.height]);
            page.drawImage(img, { x: 0, y: 0, width: vp1.width, height: vp1.height });
            pg.firstElementChild.style.width = (i / d.numPages * 100) + '%';
          }
          const blob = new Blob([await out.save()], { type: 'application/pdf' });
          body.querySelector('[data-res]').innerHTML = `${icon('shrink')}${fmtSize(file.size)} → <b>${fmtSize(blob.size)}</b>`;
          if (blob.size >= file.size) c.toast('더 작아지지 않아요. 원본을 그대로 쓰세요');
          else { download(blob, baseName(file.name) + '_줄임.pdf'); c.toast('저장했어요'); }
        } catch (e) { console.error(e); c.toast('줄이지 못했어요'); }
        busy(btn, false); setTimeout(() => { pg.hidden = true; pg.firstElementChild.style.width = 0; }, 800);
      });
    }
    el.append(T); setTab(tab);
    return () => { alive = false; io.disconnect(); docs.forEach(p => p.then(d => d.destroy()).catch(() => {})); };
  } });

  /* 3. 배경 제거 — RMBG-1.4(비상업 용도) · transformers.js, 사진은 기기 밖으로 나가지 않음
     휴대폰 사진의 회전 정보(EXIF)를 먼저 반영하고, 큰 사진은 긴 쪽 2048px로 줄여서 처리(휴대폰 메모리 보호) */
  let bgTf = null, bgModel = null, bgProc = null;
  App.add({ id: 'bg', group: 'work', name: '배경 제거', sub: '사진 배경을 투명하게', icon: 'cut', render(el, c) {
    const T = tile('배경 제거', 'cut');
    T.insertAdjacentHTML('beforeend', `<p class="note">${icon('down')}처음 한 번 약 45MB를 내려받아요 · 사진은 이 기기 안에서만 처리</p>`);
    let file = null, outCanvas = null, maskData = null, bgMode = c.S.get('bg_mode', 'none');
    T.append(dropZone('image/*', false, '사진 고르기', fs => { file = fs[0]; run(); }));
    T.insertAdjacentHTML('beforeend', `<div class="prog" hidden data-pg><i></i></div><p class="note" data-st></p>
      <div class="ba" data-ba hidden><figure><img data-a alt="원본"><figcaption>원본</figcaption></figure><figure><img data-b alt="배경 제거"><figcaption>결과</figcaption></figure></div>
      <div class="row"><div class="seg" data-bm><button data-v="none">투명</button><button data-v="white">흰 배경</button><button data-v="sky">하늘색</button></div><span class="grow"></span><button class="btn acc" data-dl disabled>${icon('down')}저장</button><button class="btn" data-again disabled>${icon('reset')}다시</button></div>`);
    const st = T.querySelector('[data-st]'), pg = T.querySelector('[data-pg]'), bar = pg.firstElementChild;
    const BG = { none: '', white: '#ffffff', sky: '#dbe9f7' };
    const setSt = t => { st.innerHTML = t ? `${icon('reset')}${esc(t)}` : ''; };
    function compose() {
      if (!outCanvas || !maskData) return;
      const { base, w, h } = outCanvas, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const x = cv.getContext('2d');
      if (BG[bgMode]) { x.fillStyle = BG[bgMode]; x.fillRect(0, 0, w, h); }
      const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h; const tx = tmp.getContext('2d');
      tx.drawImage(base, 0, 0); const px = tx.getImageData(0, 0, w, h); for (let i = 0; i < maskData.length; i++) px.data[4 * i + 3] = maskData[i]; tx.putImageData(px, 0, 0);
      x.drawImage(tmp, 0, 0);
      outCanvas.result = cv;
      cv.toBlob(b => { T.querySelector('[data-b]').src = URL.createObjectURL(b); }, 'image/png');
      T.querySelectorAll('[data-bm] button').forEach(b => b.classList.toggle('on', b.dataset.v === bgMode));
    }
    async function prepare(f) {
      let bmp;
      try { bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }); }
      catch (e) { const im = new Image(); im.src = URL.createObjectURL(f); await im.decode(); bmp = im; }
      const k = Math.min(1, 2048 / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
      const base = document.createElement('canvas'); base.width = w; base.height = h; base.getContext('2d').drawImage(bmp, 0, 0, w, h);
      return { base, w, h };
    }
    async function run() {
      if (!file) return;
      T.querySelector('[data-again]').disabled = true; T.querySelector('[data-dl]').disabled = true; pg.hidden = false; bar.style.width = '4%';
      maskData = null; outCanvas = null;
      try {
        setSt('사진 준비 중…');
        const prep = await prepare(file);
        T.querySelector('[data-ba]').hidden = false; T.querySelector('[data-a]').src = prep.base.toDataURL('image/jpeg', .85); T.querySelector('[data-b]').removeAttribute('src');
        setSt('처리 프로그램 준비 중…');
        bgTf = bgTf || await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js');
        const files = {};
        const prog = p => { if (p.status === 'progress' && p.total) { files[p.file] = [p.loaded, p.total]; const v = Object.values(files), L = v.reduce((a, x) => a + x[0], 0), Tt = v.reduce((a, x) => a + x[1], 0); bar.style.width = Math.max(4, Math.min(90, L / Tt * 90)).toFixed(0) + '%'; setSt(`내려받는 중 ${fmtSize(L)} / ${fmtSize(Tt)}`); } };
        bgModel = bgModel || await bgTf.AutoModel.from_pretrained('briaai/RMBG-1.4', { config: { model_type: 'custom' }, dtype: 'q8', progress_callback: prog });
        bgProc = bgProc || await bgTf.AutoProcessor.from_pretrained('briaai/RMBG-1.4', { config: { do_normalize: true, do_pad: false, do_rescale: true, do_resize: true, image_mean: [0.5, 0.5, 0.5], feature_extractor_type: 'ImageFeatureExtractor', image_std: [1, 1, 1], resample: 2, rescale_factor: 0.00392156862745098, size: { width: 1024, height: 1024 } } });
        setSt('배경 지우는 중…'); bar.style.width = '94%';
        await new Promise(r => setTimeout(r, 30));
        const image = bgTf.RawImage.fromCanvas(prep.base);
        const { pixel_values } = await bgProc(image), { output } = await bgModel({ input: pixel_values });
        const mask = await bgTf.RawImage.fromTensor(output[0].mul(255).to('uint8')).resize(prep.w, prep.h);
        maskData = mask.data; outCanvas = prep; compose();
        T.querySelector('[data-dl]').disabled = false; setSt('');
      } catch (e) { console.error(e); setSt('지우지 못했어요 (' + String(e && e.message || e).slice(0, 60) + ') · 다시 눌러 보세요'); }
      pg.hidden = true; T.querySelector('[data-again]').disabled = false;
    }
    T.querySelectorAll('[data-bm] button').forEach(b => b.addEventListener('click', () => { bgMode = b.dataset.v; c.S.set('bg_mode', bgMode); compose(); T.querySelectorAll('[data-bm] button').forEach(x => x.classList.toggle('on', x.dataset.v === bgMode)); }));
    T.querySelectorAll('[data-bm] button').forEach(x => x.classList.toggle('on', x.dataset.v === bgMode));
    T.querySelector('[data-dl]').addEventListener('click', () => { if (!outCanvas || !outCanvas.result) return; const jpg = bgMode !== 'none'; outCanvas.result.toBlob(b => download(b, baseName(file.name) + (jpg ? '_배경.jpg' : '_배경제거.png')), jpg ? 'image/jpeg' : 'image/png', .92); });
    T.querySelector('[data-again]').addEventListener('click', run);
    el.append(T);
  } });

  /* 4. 사진 용량 줄이기 */
  App.add({ id: 'photo', group: 'work', name: '사진 용량 줄이기', sub: '여러 장 한 번에 줄이기', icon: 'image', render(el, c) {
    const L = tile('사진', 'image'), R = tile('설정', 'shrink', 'opt');
    let files = [], outs = [];
    const set = c.S.get('photo', { max: 1920, q: 75, fmt: 'jpeg' });
    L.append(dropZone('image/*', true, '사진 여러 장 고르기', fs => { files.push(...fs.filter(f => f.type.startsWith('image/'))); outs = []; paint(); }));
    const list = document.createElement('div'); list.className = 'files'; L.append(list);
    R.insertAdjacentHTML('beforeend', `<div class="fld"><span>긴 쪽(px)</span><div class="seg" data-m>${[[0, '원본'], [1920, '1920'], [1280, '1280'], [1024, '1024']].map(([v, n]) => `<button data-v="${v}">${n}</button>`).join('')}</div></div>
      <label class="fld"><span>화질 <b data-qv></b></span><input type="range" min="40" max="95" step="5" data-q></label>
      <div class="fld"><span>형식</span><div class="seg" data-f><button data-v="jpeg">JPG</button><button data-v="webp">WebP</button></div></div>
      <div class="prog" hidden data-pg><i></i></div>
      <div class="row"><button class="btn acc" data-run>${icon('shrink')}줄이기</button><button class="btn" data-all disabled>${icon('down')}모두 저장</button></div>
      `);
    const qIn = R.querySelector('[data-q]'); qIn.value = set.q;
    const sync = () => { R.querySelectorAll('[data-m] button').forEach(b => b.classList.toggle('on', +b.dataset.v === set.max)); R.querySelectorAll('[data-f] button').forEach(b => b.classList.toggle('on', b.dataset.v === set.fmt)); R.querySelector('[data-qv]').textContent = set.q + '%'; c.S.set('photo', set); };
    R.querySelectorAll('[data-m] button').forEach(b => b.addEventListener('click', () => { set.max = +b.dataset.v; sync(); }));
    R.querySelectorAll('[data-f] button').forEach(b => b.addEventListener('click', () => { set.fmt = b.dataset.v; sync(); }));
    qIn.addEventListener('input', () => { set.q = +qIn.value; sync(); });
    function paint() {
      list.innerHTML = files.length ? files.map((f, i) => { const o = outs[i]; return `<div class="file"><span class="fn">${esc(f.name)}</span><span class="fs">${fmtSize(f.size)}${o ? ` → <b style="color:var(--accent-text)">${fmtSize(o.blob.size)}</b>` : ''}</span>
        ${o ? `<button class="btn icon sm ghost" data-s="${i}" aria-label="저장">${icon('down')}</button>` : ''}<button class="btn icon sm ghost danger" data-x="${i}" aria-label="빼기">${icon('x')}</button></div>`; }).join('') : '';
      list.querySelectorAll('[data-x]').forEach(b => b.addEventListener('click', () => { files.splice(+b.dataset.x, 1); outs.splice(+b.dataset.x, 1); paint(); }));
      list.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => { const o = outs[+b.dataset.s]; download(o.blob, o.name); }));
      R.querySelector('[data-all]').disabled = !outs.filter(Boolean).length;
    }
    async function shrinkOne(f) {
      let bmp; try { bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) { const im = new Image(); im.src = URL.createObjectURL(f); await im.decode(); bmp = im; }
      const w = bmp.width, h = bmp.height, k = set.max && Math.max(w, h) > set.max ? set.max / Math.max(w, h) : 1;
      const cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
      const x = cv.getContext('2d'); if (set.fmt === 'jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); }
      x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, cv.width, cv.height);
      const blob = await new Promise(r => cv.toBlob(r, 'image/' + set.fmt, set.q / 100));
      return { blob, name: baseName(f.name) + '_줄임.' + (set.fmt === 'jpeg' ? 'jpg' : 'webp') };
    }
    const go = R.querySelector('[data-run]'), pg = R.querySelector('[data-pg]');
    go.addEventListener('click', async () => {
      if (!files.length) return c.toast('먼저 사진을 골라 주세요');
      busy(go, true, '줄이는 중…'); pg.hidden = false; outs = [];
      let fail = 0;
      for (let i = 0; i < files.length; i++) { try { outs[i] = await shrinkOne(files[i]); } catch (e) { fail++; outs[i] = null; } pg.firstElementChild.style.width = ((i + 1) / files.length * 100) + '%'; }
      paint(); busy(go, false); setTimeout(() => { pg.hidden = true; pg.firstElementChild.style.width = 0; }, 600);
      const a = files.reduce((s, f) => s + f.size, 0), b = outs.filter(Boolean).reduce((s, o) => s + o.blob.size, 0);
      c.toast(`${fmtSize(a)} → ${fmtSize(b)}${fail ? ` · ${fail}장은 열지 못했어요` : ''}`);
    });
    R.querySelector('[data-all]').addEventListener('click', async () => {
      const ok = outs.filter(Boolean); if (!ok.length) return;
      if (ok.length === 1) return download(ok[0].blob, ok[0].name);
      await loadScript('lib/jszip.min.js'); const zip = new JSZip(); const used = {};
      ok.forEach(o => { let n = o.name; if (used[n]) n = baseName(n) + '_' + (++used[n]) + n.slice(n.lastIndexOf('.')); else used[n] = 1; zip.file(n, o.blob); });
      download(await zip.generateAsync({ type: 'blob' }), '사진_줄임.zip');
    });
    el.append(grid2(L, R)); sync();
  } });

  /* 5. 양식(매크로) */
  const SAMPLE = [
    { id: 't1', name: '기안문(공문)', body: '1. 관련: {{관련 문서}}\n2. {{학년}} {{행사명}}을(를) 다음과 같이 실시하고자 합니다.\n\n  가. 일시: {{일시}}\n  나. 장소: {{장소}}\n  다. 대상: {{대상}}\n  라. 내용: {{내용}}\n\n붙임  {{붙임 문서}} 1부.  끝.' },
    { id: 't2', name: '품의(물품 구입)', body: '1. {{학년}} {{교육활동}}에 필요한 물품을 다음과 같이 구입하고자 합니다.\n\n  가. 품명: {{품명}}\n  나. 수량: {{수량}}\n  다. 금액: {{금액}}원\n  라. 예산 과목: {{예산 과목}}\n  마. 구입 시기: {{오늘}}\n\n붙임  견적서 1부.  끝.' },
    { id: 't3', name: '가정통신문 인사말', body: '학부모님, 안녕하십니까?\n{{계절 인사}}\n\n{{오늘}} {{학교명}} {{학년}}에서 {{안내 내용}}을(를) 안내해 드립니다.\n자세한 내용은 아래를 참고해 주시기 바랍니다.\n\n{{학교명}}장' }
  ];
  App.add({ id: 'tpl', group: 'work', name: '양식', sub: '공문·품의 틀 불러와 쓰기', icon: 'doc', render(el, c) {
    let list = c.S.get('tpl', null); if (!list) { list = SAMPLE; c.S.set('tpl', list); }
    let curId = c.S.get('tpl_cur', list[0] && list[0].id), mode = 'use', vals = c.S.get('tpl_vals', {});
    const L = tile('내 양식', 'doc', 'opt'), R = tile('', 'edit');
    L.insertAdjacentHTML('beforeend', `<div class="tpl-list" data-l></div><div class="row"><button class="btn sm" data-new>${icon('plus')}새 양식</button><label class="btn sm ghost">${icon('upload')}글 파일 불러오기<input type="file" accept=".txt,text/plain" hidden data-imp></label></div>
      <p class="note">${icon('edit')}{{칸 이름}} · {{오늘}}</p>`);
    const save = () => c.S.set('tpl', list);
    const today = () => { const d = new Date(); return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`; };
    const fields = body => [...new Set([...body.matchAll(/\{\{\s*([^{}]+?)\s*\}\}/g)].map(m => m[1]))].filter(f => f !== '오늘');
    const fill = (body, hl) => body.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (_, k) => { const v = k === '오늘' ? today() : (vals[k] || ''); return hl ? (v ? `<mark>${esc(v)}</mark>` : `<mark>{{${esc(k)}}}</mark>`) : (v || `{{${k}}}`); });
    function paintList() {
      L.querySelector('[data-l]').innerHTML = list.length ? list.map(t => `<button class="tpl${t.id === curId ? ' on' : ''}" data-id="${t.id}">${icon('doc')}<b>${esc(t.name)}</b></button>`).join('') : '<div class="empty">양식이 없어요</div>';
      L.querySelectorAll('[data-id]').forEach(b => b.addEventListener('click', () => { curId = b.dataset.id; c.S.set('tpl_cur', curId); mode = 'use'; paintList(); paint(); }));
    }
    function paint() {
      const t = list.find(x => x.id === curId);
      if (!t) { R.innerHTML = '<div class="empty">—</div>'; return; }
      R.innerHTML = `<div class="th"><h2 class="h2 grow"><span class="h2-ic">${icon(mode === 'use' ? 'doc' : 'edit')}</span>${esc(t.name)}</h2><div class="seg" data-md><button data-v="use">쓰기</button><button data-v="edit">고치기</button></div></div><div data-b class="col"></div>`;
      R.querySelectorAll('[data-md] button').forEach(b => { b.classList.toggle('on', b.dataset.v === mode); b.addEventListener('click', () => { mode = b.dataset.v; paint(); }); });
      const B = R.querySelector('[data-b]');
      if (mode === 'use') {
        const fs = fields(t.body);
        B.innerHTML = `${fs.length ? `<div class="col" style="grid-template-columns:repeat(auto-fit,minmax(12rem,1fr))">${fs.map(f => `<label class="fld"><span>${esc(f)}</span><input class="inp" data-f="${esc(f)}" value="${esc(vals[f] || '')}"></label>`).join('')}</div>` : '<p class="desc">이 양식에는 바꿀 칸이 없어요.</p>'}
          <div class="preview" data-pv></div>
          <div class="row"><button class="btn acc" data-cp>${icon('copy')}복사하기</button><button class="btn" data-sv>${icon('down')}글 파일로 저장</button><button class="btn ghost" data-clr>${icon('reset')}칸 비우기</button></div>`;
        const pv = () => { B.querySelector('[data-pv]').innerHTML = fill(t.body, true); };
        B.querySelectorAll('[data-f]').forEach(i => i.addEventListener('input', () => { vals[i.dataset.f] = i.value; c.S.set('tpl_vals', vals); pv(); }));
        B.querySelector('[data-cp]').addEventListener('click', async () => { try { await navigator.clipboard.writeText(fill(t.body)); c.toast('복사했어요. 공문서에 붙여 넣으세요'); } catch (e) { c.toast('복사하지 못했어요'); } });
        B.querySelector('[data-sv]').addEventListener('click', () => download(new Blob([fill(t.body)], { type: 'text/plain;charset=utf-8' }), t.name + '.txt'));
        B.querySelector('[data-clr]').addEventListener('click', () => { fs.forEach(f => delete vals[f]); c.S.set('tpl_vals', vals); paint(); });
        pv();
      } else {
        B.innerHTML = `<label class="fld"><span>양식 이름</span><input class="inp" data-n value="${esc(t.name)}"></label>
          <label class="fld"><span>내용</span><textarea class="inp" rows="14" data-t>${esc(t.body)}</textarea></label>
          <div class="row"><button class="btn acc" data-ok>${icon('check')}저장</button><button class="btn" data-dup>${icon('copy')}복제</button><button class="btn ghost danger" data-del>${icon('trash')}지우기</button></div>`;
        B.querySelector('[data-ok]').addEventListener('click', () => { t.name = B.querySelector('[data-n]').value.trim() || '이름 없는 양식'; t.body = B.querySelector('[data-t]').value; save(); mode = 'use'; paintList(); paint(); c.toast('저장했어요'); });
        B.querySelector('[data-dup]').addEventListener('click', () => { const n = { id: 't' + Date.now(), name: t.name + ' 복사본', body: B.querySelector('[data-t]').value }; list.push(n); curId = n.id; save(); paintList(); paint(); });
        B.querySelector('[data-del]').addEventListener('click', () => c.dialog('양식 지우기', `<p>‘${esc(t.name)}’ 양식을 지울까요? 되돌릴 수 없어요.</p>`, [['취소'], ['지우기', () => { list = list.filter(x => x.id !== t.id); curId = list[0] && list[0].id; save(); mode = 'use'; paintList(); paint(); }, 'acc']]));
      }
    }
    L.querySelector('[data-new]').addEventListener('click', () => { const n = { id: 't' + Date.now(), name: '새 양식', body: '{{받는 분}}께\n\n{{내용}}\n\n{{오늘}}' }; list.push(n); curId = n.id; mode = 'edit'; save(); paintList(); paint(); });
    L.querySelector('[data-imp]').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; const n = { id: 't' + Date.now(), name: baseName(f.name), body: await f.text() }; list.push(n); curId = n.id; save(); paintList(); paint(); e.target.value = ''; });
    const w = document.createElement('div'); w.className = 'stage'; w.style.gridTemplateColumns = 'minmax(14rem,20rem) minmax(0,1fr)'; w.append(L, R); el.append(w);
    const mq = matchMedia('(max-width:1100px)'); const fix = () => { w.style.gridTemplateColumns = mq.matches ? 'minmax(0,1fr)' : 'minmax(14rem,20rem) minmax(0,1fr)'; }; fix(); mq.addEventListener('change', fix);
    paintList(); paint();
    return () => mq.removeEventListener('change', fix);
  } });

  /* 6. 사이트 모음 */
  const SITES = [
    { n: '에듀넷·티-클리어', u: 'https://www.edunet.net' },
    { n: '학교알리미', u: 'https://www.schoolinfo.go.kr' },
    { n: '국가법령정보센터', u: 'https://www.law.go.kr' }
  ];
  App.add({ id: 'sites', group: 'sites', name: '사이트', sub: '자주 가는 사이트', icon: 'link', render(el, c) {
    let list = c.S.get('sites', null); if (!list) { list = SITES; c.S.set('sites', list); }
    const T = tile('사이트', 'link');
    T.insertAdjacentHTML('beforeend', `<div class="row"><button class="btn acc sm" data-add>${icon('plus')}사이트 더하기</button><button class="btn sm ghost" data-edit>${icon('edit')}순서·고치기</button><span class="grow"></span><button class="btn sm ghost" data-exp>${icon('down')}내보내기</button><label class="btn sm ghost">${icon('upload')}가져오기<input type="file" accept=".json,application/json" hidden data-imp></label></div><div class="sites" data-l></div>`);
    let editing = false;
    const save = () => c.S.set('sites', list);
    const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };
    function paint() {
      T.querySelector('[data-l]').innerHTML = list.length ? list.map((s, i) => `<div class="site"><span class="fav">${esc((s.n || '?').trim().charAt(0))}</span><a href="${esc(s.u)}" target="_blank" rel="noopener"><b>${esc(s.n)}</b><small>${esc(host(s.u))}</small></a>
        ${editing ? `<button class="btn icon sm ghost" data-u="${i}" aria-label="앞으로">${icon('up')}</button><button class="btn icon sm ghost" data-e="${i}" aria-label="고치기">${icon('edit')}</button><button class="btn icon sm ghost danger" data-x="${i}" aria-label="지우기">${icon('trash')}</button>` : ''}</div>`).join('') : '<div class="empty">없음</div>';
      const L = T.querySelector('[data-l]');
      L.querySelectorAll('[data-u]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.u; if (i > 0) { [list[i - 1], list[i]] = [list[i], list[i - 1]]; save(); paint(); } }));
      L.querySelectorAll('[data-e]').forEach(b => b.addEventListener('click', () => form(+b.dataset.e)));
      L.querySelectorAll('[data-x]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.x; c.dialog('사이트 지우기', `<p>‘${esc(list[i].n)}’을(를) 지울까요?</p>`, [['취소'], ['지우기', () => { list.splice(i, 1); save(); paint(); }, 'acc']]); }));
      T.querySelector('[data-edit]').innerHTML = editing ? icon('check') + '다 했어요' : icon('edit') + '순서·고치기';
    }
    function form(i) {
      const s = i == null ? { n: '', u: '' } : list[i];
      c.dialog(i == null ? '사이트 더하기' : '사이트 고치기', `<label class="fld"><span>이름</span><input class="inp" id="sN" value="${esc(s.n)}" placeholder="나이스"></label><label class="fld"><span>주소</span><input class="inp" id="sU" value="${esc(s.u)}" placeholder="https://" inputmode="url"></label>`,
        [['취소'], ['저장', () => {
          const n = document.getElementById('sN').value.trim(); let u = document.getElementById('sU').value.trim();
          if (!n || !u) { c.toast('이름과 주소를 모두 적어 주세요'); return false; }
          if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
          if (i == null) list.push({ n, u }); else list[i] = { n, u }; save(); paint();
        }, 'acc']]);
      setTimeout(() => document.getElementById('sN').focus(), 50);
    }
    T.querySelector('[data-add]').addEventListener('click', () => form());
    T.querySelector('[data-edit]').addEventListener('click', () => { editing = !editing; paint(); });
    T.querySelector('[data-exp]').addEventListener('click', () => download(new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' }), 'schola365_사이트.json'));
    T.querySelector('[data-imp]').addEventListener('change', async e => {
      try { const a = JSON.parse(await e.target.files[0].text()); if (!Array.isArray(a)) throw 0; const add = a.filter(s => s && s.n && /^https?:\/\//.test(s.u)).map(s => ({ n: String(s.n), u: String(s.u) })); list.push(...add); save(); paint(); c.toast(add.length + '개를 가져왔어요'); }
      catch (err) { c.toast('사이트 파일을 읽지 못했어요'); } e.target.value = '';
    });
    el.append(T); paint();
  } });
})();
