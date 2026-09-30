/* ===== 阅读位置记忆 =====
 * 记录文章页的滚动位置,下次访问时提供「继续阅读」悬浮按钮。
 * 通过 window.READING_POSITION_CONFIG 注入配置:
 *   { enable: bool, pageId: string, autoScroll: bool }
 */
(function () {
    'use strict';

    var config = window.READING_POSITION_CONFIG || {};
    if (!config.enable) return;

    var pageId = config.pageId || (window.location.pathname + window.location.search);
    var STORAGE_KEY = 'materialis-reading-pos:' + pageId;
    var MIN_SAVE = 400;      // 小于此偏移不记录(避免误记顶部)
    var SHOW_AFTER = 400;    // 距保存位置多远时显示按钮
    var autoScroll = config.autoScroll === true;

    var btn = null;
    var savedY = 0;
    var ticking = false;
    var done = false;        // 用户已回到位置后不再打扰

    function readSaved() {
        try {
            return Number(localStorage.getItem(STORAGE_KEY)) || 0;
        } catch (error) {
            return 0;
        }
    }

    function writeSaved(value) {
        try {
            localStorage.setItem(STORAGE_KEY, String(value));
        } catch (error) {}
    }

    function createButton() {
        var el = document.createElement('button');
        el.type = 'button';
        el.className = 'reading-resume-btn';
        el.setAttribute('aria-label', config.label || '继续阅读');
        el.innerHTML =
            '<material-icon name="restore"></material-icon>' +
            '<span class="reading-resume-btn__text">' + (config.label || '继续阅读') + '</span>';
        el.addEventListener('click', function () {
            done = true;
            hideButton();
            window.scrollTo({ top: savedY, behavior: 'smooth' });
        });
        document.body.appendChild(el);
        return el;
    }

    function showButton() {
        if (!btn) btn = createButton();
        requestAnimationFrame(function () { btn.classList.add('is-visible'); });
    }

    function hideButton() {
        if (btn) btn.classList.remove('is-visible');
    }

    function onScroll() {
        if (ticking) return;
        ticking = true;

        window.requestAnimationFrame(function () {
            var y = window.pageYOffset || document.documentElement.scrollTop;

            if (!done) {
                // 已接近或超过保存位置时收起按钮
                if (savedY > 0 && (y >= savedY - 80 || y < SHOW_AFTER)) {
                    hideButton();
                } else if (savedY > 0) {
                    showButton();
                }
            }

            // 节流保存当前位置
            var docHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (y > MIN_SAVE && y < docHeight - 200) {
                writeSaved(Math.round(y));
            } else if (y <= MIN_SAVE) {
                // 回到顶部则清除记录
                try { localStorage.removeItem(STORAGE_KEY); } catch (error) {}
            }

            ticking = false;
        });
    }

    function init() {
        savedY = readSaved();
        if (savedY <= MIN_SAVE) return;

        if (autoScroll) {
            // 自动回到上次位置
            setTimeout(function () {
                window.scrollTo({ top: savedY, behavior: 'smooth' });
                done = true;
            }, 300);
            window.addEventListener('scroll', onScroll, { passive: true });
            return;
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        // 首次判断:当前不在保存位置附近则显示按钮
        var y = window.pageYOffset || document.documentElement.scrollTop;
        if (y < savedY - 80) showButton();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
