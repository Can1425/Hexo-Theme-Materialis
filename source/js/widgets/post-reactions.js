/* ===== 文章表情点赞 =====
 * 读者可对文章选择一个表情,localStorage 记忆并累计计数。
 * window.POST_REACTIONS_CONFIG = { enable, pageId, reactions: [{key, emoji, label}] }
 */
(function () {
    'use strict';

    var config = window.POST_REACTIONS_CONFIG || {};
    if (!config.enable) return;

    var root = document.querySelector('[data-reactions]');
    if (!root) return;

    var pageId = config.pageId || (window.location.pathname + window.location.search);
    var COUNT_KEY = 'materialis-reactions:' + pageId;
    var MINE_KEY = 'materialis-reaction-mine:' + pageId;
    var reactions = Array.isArray(config.reactions) ? config.reactions : [];

    function readJSON(key, fallback) {
        try {
            var raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (error) {
            return fallback;
        }
    }

    function writeJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {}
    }

    var counts = readJSON(COUNT_KEY, {});
    var mine = null;
    try { mine = localStorage.getItem(MINE_KEY); } catch (error) {}

    function render() {
        root.querySelectorAll('[data-reaction-key]').forEach(function (btn) {
            var key = btn.getAttribute('data-reaction-key');
            var countEl = btn.querySelector('[data-reaction-count]');
            var active = mine === key;

            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
            if (countEl) countEl.textContent = String(counts[key] || 0);
        });
    }

    function toggle(key) {
        if (mine === key) {
            // 取消
            counts[key] = Math.max(0, (counts[key] || 1) - 1);
            mine = null;
            try { localStorage.removeItem(MINE_KEY); } catch (error) {}
        } else {
            // 切换:先撤销旧的选择
            if (mine && counts[mine]) counts[mine] = Math.max(0, counts[mine] - 1);
            counts[key] = (counts[key] || 0) + 1;
            mine = key;
            try { localStorage.setItem(MINE_KEY, key); } catch (error) {}
        }

        writeJSON(COUNT_KEY, counts);
        render();
    }

    root.querySelectorAll('[data-reaction-key]').forEach(function (btn) {
        btn.addEventListener('click', function () {
            toggle(btn.getAttribute('data-reaction-key'));
        });
    });

    render();
})();
