// تحقّق من الحديث — عامل الخدمة (Service Worker)
// يجعل الموقع قابلاً للتثبيت كتطبيق، ويفتح الصفحة حتى مع إنترنت ضعيف.
// الصفحة تُجلب من الإنترنت أولاً (فتصل التحديثات فوراً)، والنسخة المحفوظة احتياط فقط.
const CACHE = "hadith-v1";
const SHELL = ["./MMWTashihelhadith.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request;
  const url = new URL(req.url);
  // لا نتدخل إلا في ملفات الموقع نفسه؛ البحث والخادم والدرر تمرّ كما هي
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
