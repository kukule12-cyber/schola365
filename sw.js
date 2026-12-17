/* schola365 — 홈 화면 앱 서비스 워커
   버전: 1.8.0 · 제작자: 김동규 (kukule12@gmail.com) · © 2026 김동규. All rights reserved.
   앱 화면과 도구 프로그램을 저장해 두어 인터넷이 없어도 수업 도구는 열려요. */
const CACHE = 'schola365-1.8.0';
const SHELL = ['./', './index.html', './app.css?v=180', './store.js?v=180', './app.js?v=180', './class-tools.js?v=180', './class-new.js?v=180', './work-tools.js?v=180', './room-a.js?v=180', './room-b.js?v=180', './room-c.js?v=180', './manifest.webmanifest',
  './icon-v2.svg?v=180', './icon-192-v2.png?v=180', './icon-512-v2.png?v=180', './icon-maskable-v2.png?v=180', './apple-touch-icon-v2.png?v=180', './favicon-32-v2.png?v=180', './wordmark.woff2',
  './lib/qrcode.js', './lib/pdf-lib.min.js', './lib/pdf.min.js', './lib/pdf.worker.min.js', './lib/jszip.min.js'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('schola365-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // 글꼴·배경 제거 프로그램은 브라우저가 알아서
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })));
});
