// scripts/pwa.js — 生成 PWA manifest.json 与 Service Worker
(function () {
    'use strict';

    const theme = () => hexo.theme.config || {};

    function pwaConfig() {
        const t = theme();
        return t.pwa || {};
    }

    function siteRoot() {
        let root = hexo.config.root || '/';
        if (root.charAt(root.length - 1) !== '/') root += '/';
        return root;
    }

    // ===== manifest.json =====
    hexo.extend.generator.register('pwa-manifest', function () {
        const pwa = pwaConfig();
        if (!pwa.enable) return;

        const root = siteRoot();
        const icons = (Array.isArray(pwa.icons) ? pwa.icons : []).map(function (icon) {
            if (typeof icon === 'string') {
                return { src: icon, sizes: '512x512', type: 'image/png', purpose: 'any' };
            }
            return {
                src: icon.src || '',
                sizes: icon.sizes || '512x512',
                type: icon.type || 'image/png',
                purpose: icon.purpose || 'any'
            };
        }).filter(function (icon) { return icon.src; });

        const manifest = {
            name: pwa.name || hexo.config.title || 'Hexo Blog',
            short_name: pwa.short_name || hexo.config.title || 'Blog',
            description: pwa.description || hexo.config.description || '',
            start_url: root,
            scope: root,
            display: pwa.display || 'standalone',
            orientation: pwa.orientation || 'portrait',
            background_color: pwa.background_color || '#ffffff',
            theme_color: pwa.theme_color || '#8f4c38',
            lang: (hexo.config.language || 'zh-CN').replace('_', '-')
        };
        if (icons.length > 0) manifest.icons = icons;

        return {
            path: 'manifest.json',
            data: JSON.stringify(manifest, null, 2)
        };
    });

    // ===== sw.js =====
    hexo.extend.generator.register('pwa-sw', function () {
        const pwa = pwaConfig();
        if (!pwa.enable) return;

        const root = siteRoot();
        const version = pwa.version || 'v1';

        // 预缓存:核心静态资源(相对 root)
        const precache = [
            root,
            root + 'css/style.css',
            root + 'css/color.css',
            root + 'css/sober-adapter.css',
            root + 'js/sober-adapter.js',
            root + 'js/page-transition.js',
            root + 'js/widgets/appbar.js'
        ];
        (Array.isArray(pwa.precache) ? pwa.precache : []).forEach(function (item) {
            if (item) precache.push(item.indexOf('http') === 0 ? item : root.replace(/\/$/, '') + '/' + String(item).replace(/^\//, ''));
        });

        const sw = `/* Materialis PWA Service Worker (${version}) */
var CACHE_NAME = 'materialis-${version}';
var PRECACHE_URLS = ${JSON.stringify(precache, null, 2)};

self.addEventListener('install', function (event) {
    event.waitUntil(
        caches.open(CACHE_NAME).then(function (cache) {
            // 逐个添加,单个失败不影响整体安装
            return Promise.all(PRECACHE_URLS.map(function (url) {
                return cache.add(new Request(url, { cache: 'reload' })).catch(function () {});
            }));
        }).then(function () { return self.skipWaiting(); })
    );
});

self.addEventListener('activate', function (event) {
    event.waitUntil(
        caches.keys().then(function (keys) {
            return Promise.all(keys.map(function (key) {
                if (key !== CACHE_NAME) return caches.delete(key);
            }));
        }).then(function () { return self.clients.claim(); })
    );
});

self.addEventListener('fetch', function (event) {
    var request = event.request;
    if (request.method !== 'GET') return;

    var url = new URL(request.url);
    // 只处理同源请求
    if (url.origin !== self.location.origin) return;

    // 导航请求:网络优先,失败回退缓存
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).then(function (response) {
                var copy = response.clone();
                caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
                return response;
            }).catch(function () {
                return caches.match(request).then(function (cached) {
                    return cached || caches.match('${root}');
                });
            })
        );
        return;
    }

    // 静态资源:缓存优先
    event.respondWith(
        caches.match(request).then(function (cached) {
            if (cached) return cached;
            return fetch(request).then(function (response) {
                if (!response || response.status !== 200 || response.type === 'opaque') return response;
                var copy = response.clone();
                caches.open(CACHE_NAME).then(function (cache) { cache.put(request, copy); });
                return response;
            });
        })
    );
});
`;

        return {
            path: 'sw.js',
            data: sw
        };
    });
})();
