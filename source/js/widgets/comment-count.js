/* ===== 文章评论数 =====
 * 为文章卡片批量获取评论数,支持 Twikoo / Waline。
 * 通过 window.COMMENT_COUNT_CONFIG 注入配置:
 *   {
 *     enable: bool,
 *     service: 'twikoo' | 'waline',
 *     twikoo: { envId, region },
 *     waline: { serverURL },
 *     cacheMinutes: number
 *   }
 *
 * 页面元素契约:<span data-comment-count data-comment-path="/post/"></span>
 */
(function () {
    'use strict';

    var config = window.COMMENT_COUNT_CONFIG || {};
    if (!config.enable) return;

    var els = Array.prototype.slice.call(document.querySelectorAll('[data-comment-count]'));
    if (els.length === 0) return;

    var CACHE_KEY = 'materialis-comment-count';
    var TTL = (Number(config.cacheMinutes) || 30) * 60 * 1000;

    // 收集需要查询的路径(去重)
    var paths = [];
    els.forEach(function (el) {
        var p = el.getAttribute('data-comment-path');
        if (p && paths.indexOf(p) === -1) paths.push(p);
    });
    if (paths.length === 0) return;

    /* ===== 缓存读写 ===== */
    function readCache() {
        try {
            return JSON.parse(localStorage.getItem(CACHE_KEY)) || {};
        } catch (error) {
            return {};
        }
    }

    function writeCache(cache) {
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
        } catch (error) {}
    }

    /* ===== 渲染 ===== */
    function formatCount(n) {
        n = Number(n) || 0;
        if (n >= 10000) return (n / 10000).toFixed(1) + 'w';
        return String(n);
    }

    function render(path, count) {
        els.forEach(function (el) {
            if (el.getAttribute('data-comment-path') !== path) return;
            el.textContent = formatCount(count);
            el.classList.add('is-loaded');
            var chip = el.closest('.post-card__comments, .hot-comments, .archives-post-comments');
            if (chip) chip.classList.add('is-loaded');
        });
    }

    // 先读缓存
    var cache = readCache();
    var now = Date.now();
    var missing = [];
    paths.forEach(function (p) {
        var hit = cache[p];
        if (hit && typeof hit.v === 'number' && (now - hit.t) < TTL) {
            render(p, hit.v);
        } else {
            missing.push(p);
        }
    });

    if (missing.length === 0) return;

    function commit(results) {
        var next = readCache();
        Object.keys(results).forEach(function (p) {
            next[p] = { v: results[p], t: Date.now() };
            render(p, results[p]);
        });
        writeCache(next);
    }

    /* ===== Twikoo ===== */
    function fetchTwikoo(list) {
        var cfg = config.twikoo || {};
        if (!cfg.envId) return;

        function call() {
            if (!window.twikoo || typeof window.twikoo.getCommentsCount !== 'function') return;
            window.twikoo.getCommentsCount({
                envId: cfg.envId,
                region: cfg.region || undefined,
                urls: list,
                includeReply: false
            }).then(function (res) {
                var out = {};
                (res || []).forEach(function (item) {
                    if (item && item.url !== undefined) out[item.url] = Number(item.count) || 0;
                });
                // 未返回的路径记为 0,避免反复请求
                list.forEach(function (p) { if (out[p] === undefined) out[p] = 0; });
                commit(out);
            }).catch(function (error) {
                console.warn('Twikoo 评论数获取失败:', error);
            });
        }

        if (window.twikoo) {
            call();
            return;
        }

        // 动态加载 twikoo 脚本(仅用于获取计数)
        var script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/twikoo@1.6.44/dist/twikoo.min.js';
        script.async = true;
        script.onload = call;
        script.onerror = function () { console.warn('Twikoo 脚本加载失败,跳过评论数'); };
        document.head.appendChild(script);
    }

    /* ===== Waline ===== */
    function fetchWaline(list) {
        var cfg = config.waline || {};
        if (!cfg.serverURL) return;
        var server = String(cfg.serverURL).replace(/\/+$/, '');

        function applyCounts(values) {
            var out = {};
            list.forEach(function (p, i) {
                out[p] = Number(values[i]) || 0;
            });
            commit(out);
        }

        // 批量接口:?path=p1,p2&jsonpath=0,1
        var pathParam = list.map(function (p) { return encodeURIComponent(p); }).join(',');
        var jsonpath = list.map(function (_, i) { return i; }).join(',');

        fetch(server + '/comment?path=' + pathParam + '&jsonpath=' + jsonpath)
            .then(function (r) {
                if (!r.ok) throw new Error('HTTP ' + r.status);
                return r.json();
            })
            .then(function (data) {
                if (Array.isArray(data) && data.length === list.length) {
                    applyCounts(data);
                    return;
                }
                if (typeof data === 'number' && list.length === 1) {
                    applyCounts([data]);
                    return;
                }
                throw new Error('批量返回格式不符');
            })
            .catch(function () {
                // 降级:逐个请求
                var out = {};
                var pending = list.length;
                if (pending === 0) return;
                list.forEach(function (p) {
                    fetch(server + '/comment?path=' + encodeURIComponent(p) + '&jsonpath=count')
                        .then(function (r) { return r.ok ? r.json() : 0; })
                        .then(function (v) { out[p] = Number(v) || 0; })
                        .catch(function () { out[p] = 0; })
                        .then(function () {
                            pending--;
                            if (pending === 0) commit(out);
                        });
                });
            });
    }

    if (config.service === 'twikoo') fetchTwikoo(missing);
    else if (config.service === 'waline') fetchWaline(missing);
})();
