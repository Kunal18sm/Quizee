// Quizee PWA Offline Service Worker
const CACHE_NAME = 'quizee-offline-v39';

// Fast core app shell (installs in <300ms so beforeinstallprompt fires immediately)
const CORE_SHELL_ASSETS = [
    './',
    './index.html',
    './mock-tests.html',
    './fatman-gk.html',
    './neetumam-english.html',
    './byjus-gk.html',
    './tables.html',
    './tasks.html',
    './assets/quizee-theme.css?v=15',
    './assets/quizee-audio.js?v=2',
    './assets/quizee-pwa.js?v=2',
    './assets/quizee-bottom-bar.css?v=3',
    './assets/quizee-bottom-bar.js?v=5',
    './assets/topic-icons.js?v=1',
    './assets/web_tests.css?v=4.10',
    './assets/web_tests.js?v=4.9',
    './assets/byjus_gk.css?v=8',
    './assets/byjus_gk.js?v=9',
    './assets/fatman_gk.css?v=2',
    './assets/fatman_gk.js?v=2',
    './assets/neetumam_english.css?v=1',
    './assets/neetumam_english.js?v=1',
    './assets/tables.css?v=6',
    './assets/tables.js?v=9',
    './assets/icon.png',
    './assets/icon-192.png',
    './assets/favicon.png',
    './manifest.json'
];

// Large curriculum & audio files warmed in background after activation
const BACKGROUND_WARM_ASSETS = [
    './data/all_questions.js?v=4.6',
    './data/byjus_gk_data.js?v=2',
    './data/fatman_gk_data.js?v=2',
    './data/neetumam_english_data.js?v=1',
    './data/study_tables_data.js',
    './assets/quzeaudio.mp3',
    './assets/Vocalise2.mp3'
];

// Install: Pre-cache fast core app shell
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(CORE_SHELL_ASSETS.map(url => new Request(url, { cache: 'reload' })))
                .catch(() => Promise.allSettled(CORE_SHELL_ASSETS.map(url => cache.add(url))));
        }).then(() => self.skipWaiting())
    );
});

// Activate: Clean old caches, claim clients immediately, then warm large assets in background
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((name) => {
                    if (name !== CACHE_NAME) {
                        return caches.delete(name);
                    }
                })
            );
        }).then(() => self.clients.claim()).then(() => {
            caches.open(CACHE_NAME).then((cache) => {
                BACKGROUND_WARM_ASSETS.forEach((url) => {
                    cache.match(url).then((existing) => {
                        if (!existing) cache.add(url).catch(() => {});
                    });
                });
            });
        })
    );
});

// Fetch: Network-First for HTML & App Shell, Cache-First for data & audio
self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET') return;
    if (!request.url.startsWith('http')) return;

    const url = new URL(request.url);

    // Special handler for Audio files (HTTP 206 Range support)
    if (url.pathname.endsWith('.mp3') || url.pathname.endsWith('.mpeg') || request.destination === 'audio') {
        event.respondWith(
            (async () => {
                const cache = await caches.open(CACHE_NAME);
                let cachedResponse = await cache.match(request);
                if (!cachedResponse) {
                    const filename = url.pathname.split('/').pop();
                    cachedResponse = await cache.match(url.pathname) ||
                                     await cache.match('.' + url.pathname) ||
                                     await cache.match('./assets/' + filename) ||
                                     await cache.match('./assets/quzeaudio.mp3') ||
                                     await cache.match('./assets/Vocalise2.mp3');
                }

                const rangeHeader = request.headers.get('range');
                if (rangeHeader && cachedResponse) {
                    try {
                        const arrayBuffer = await cachedResponse.arrayBuffer();
                        const bytesMatch = rangeHeader.match(/bytes=(\d+)-(\d+)?/);
                        if (bytesMatch) {
                            const start = parseInt(bytesMatch[1], 10);
                            const end = bytesMatch[2] ? parseInt(bytesMatch[2], 10) : arrayBuffer.byteLength - 1;
                            const sliced = arrayBuffer.slice(start, end + 1);
                            return new Response(sliced, {
                                status: 206,
                                statusText: 'Partial Content',
                                headers: [
                                    ['Content-Type', cachedResponse.headers.get('Content-Type') || 'audio/mpeg'],
                                    ['Content-Range', `bytes ${start}-${end}/${arrayBuffer.byteLength}`],
                                    ['Content-Length', `${sliced.byteLength}`],
                                    ['Accept-Ranges', 'bytes']
                                ]
                            });
                        }
                    } catch (e) {}
                }

                if (cachedResponse) return cachedResponse;

                try {
                    const netResponse = await fetch(request);
                    if (netResponse && (netResponse.status === 200 || netResponse.status === 206)) {
                        cache.put(request, netResponse.clone());
                    }
                    return netResponse;
                } catch (netErr) {
                    return cachedResponse || new Response('', { status: 404, statusText: 'Audio Not Found' });
                }
            })()
        );
        return;
    }

    const isHtmlOrShell = request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('.css') || url.pathname.endsWith('.js');

    if (isHtmlOrShell) {
        event.respondWith(
            fetch(request)
                .then((networkResponse) => {
                    if (networkResponse && networkResponse.status === 200) {
                        const clone = networkResponse.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
                    }
                    return networkResponse;
                })
                .catch(() => {
                    return caches.match(request).then((cached) => {
                        if (cached) return cached;
                        if (request.mode === 'navigate') {
                            if (request.url.includes('tasks')) return caches.match('./tasks.html');
                            if (request.url.includes('tables')) return caches.match('./tables.html');
                            if (request.url.includes('byjus-gk')) return caches.match('./byjus-gk.html');
                            if (request.url.includes('fatman-gk')) return caches.match('./fatman-gk.html');
                            if (request.url.includes('mock-tests')) return caches.match('./mock-tests.html');
                            return caches.match('./index.html') || caches.match('./');
                        }
                        return new Response('', { status: 504, statusText: 'Offline' });
                    });
                })
        );
        return;
    }

    event.respondWith(
        caches.match(request).then((cachedResponse) => {
            const fetchPromise = fetch(request)
                .then((networkResponse) => {
                    if (networkResponse && networkResponse.status === 200) {
                        const responseToCache = networkResponse.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, responseToCache));
                    }
                    return networkResponse;
                })
                .catch(() => cachedResponse || new Response('', { status: 504, statusText: 'Offline' }));

            return cachedResponse || fetchPromise;
        })
    );
});
