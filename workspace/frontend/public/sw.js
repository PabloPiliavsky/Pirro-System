// Pirro-System — Service Worker de Producción (REQ-PRD-003)
const CACHE_NAME = 'pirro-static-v1'
const PRECACHE_URLS = ['/', '/manifest.webmanifest', '/icon-pirro.svg']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  // Solo cachear recursos del mismo origen (nunca interceptar Supabase ni APIs externas)
  if (url.origin !== self.location.origin) return

  // Assets inmutables de Vite (/assets/*): Cache-First con event.waitUntil
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached
        return fetch(request).then((response) => {
          if (response.ok) {
            const clone = response.clone()
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)))
          }
          return response
        })
      })
    )
    return
  }

  // Navegación SPA: Network-First actualizando '/' en caché, con fallback offline a '/'
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone()
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put('/', clone)))
          }
          return response
        })
        .catch(() => caches.match('/'))
    )
  }
})
