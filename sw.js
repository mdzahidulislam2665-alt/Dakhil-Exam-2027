
const CACHE_NAME = "dakhil-exam-2027-v3";

const APP_FILES = [
    "./",
    "./index.html",
    "./manifest.json"
];

// Install new version
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
        .then(cache => cache.addAll(APP_FILES))
        .then(() => self.skipWaiting())
    );
});

// Remove old cache
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                .filter(key => key.startsWith("dakhil-exam-2027-") && key !== CACHE_NAME)
                .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

// Load updated HTML
self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

    if (event.request.mode === "navigate") {
        event.respondWith(
            fetch(event.request)
            .then(response => {
                const copy = response.clone();
                caches.open(CACHE_NAME).then(cache =>
                    cache.put("./index.html", copy)
                );
                return response;
            })
            .catch(() => caches.match("./index.html"))
        );
    }
});
