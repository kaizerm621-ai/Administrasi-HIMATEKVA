const CACHE_NAME = 'himatekva-v1';
const OFFLINE_URL = '/offline.html';
const PRECACHE_ASSETS = [
    OFFLINE_URL,
    '/manifest.webmanifest',
    '/favicon.ico',
    '/icons/icon-192x192.png',
    '/icons/icon-512x512.png',
];

const STATIC_PREFIXES = ['/build/', '/images/', '/icons/'];
const STATIC_EXACT = new Set([
    '/favicon.ico',
    '/manifest.webmanifest',
    '/offline.html',
]);

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(CACHE_NAME)
            .then((cache) => cache.addAll(PRECACHE_ASSETS))
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key !== CACHE_NAME)
                        .map((key) => caches.delete(key)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

function isSafeStaticRequest(url) {
    if (STATIC_EXACT.has(url.pathname)) {
        return true;
    }
    return STATIC_PREFIXES.some((prefix) => url.pathname.startsWith(prefix));
}

self.addEventListener('fetch', (event) => {
    const { request } = event;

    // Abaikan non-GET, request lintas origin, dan request Inertia/AJAX
    if (request.method !== 'GET') {
        return;
    }

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) {
        return;
    }

    if (request.headers.get('X-Inertia')) {
        return;
    }

    // Navigasi halaman: selalu network-first, fallback ke /offline.html jika offline
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).catch(async () => {
                const cachedOffline = await caches.match(OFFLINE_URL);
                return cachedOffline || Response.error();
            }),
        );
        return;
    }

    // Aset statis aman: cache-first dengan versi cache
    if (isSafeStaticRequest(url)) {
        event.respondWith(
            caches.match(request).then((cached) => {
                if (cached) {
                    return cached;
                }
                return fetch(request).then((response) => {
                    if (
                        response &&
                        response.ok &&
                        response.type === 'basic'
                    ) {
                        const copy = response.clone();
                        caches
                            .open(CACHE_NAME)
                            .then((cache) => cache.put(request, copy));
                    }
                    return response;
                });
            }),
        );
    }
});
