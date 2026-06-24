// ====== 文心笔记 Service Worker ======
const CACHE_NAME = "wenxin-v2";
const OFFLINE_URL = "/offline.html";

// 预缓存静态资源
const PRECACHE = [
  "/",
  OFFLINE_URL,
  "/manifest.json",
];

// 安装：预缓存核心资源
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE))
  );
  self.skipWaiting();
});

// 激活：清理旧缓存
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// 请求拦截：缓存优先 + 网络回退
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // 跳过 API / NextAuth / Chrome 扩展
  if (
    request.url.includes("/api/") ||
    request.url.includes("/_next/") ||
    request.url.includes("chrome-extension")
  ) {
    // API: 网络优先，失败返回 JSON 错误
    if (request.url.includes("/api/")) {
      event.respondWith(
        fetch(request).catch(() =>
          new Response(JSON.stringify({ error: "离线模式，操作已暂存" }), {
            status: 503,
            headers: { "Content-Type": "application/json" },
          })
        )
      );
    }
    return;
  }

  // 页面 + 静态资源：缓存优先
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached || caches.match(OFFLINE_URL));

      return cached || fetchPromise;
    })
  );
});
