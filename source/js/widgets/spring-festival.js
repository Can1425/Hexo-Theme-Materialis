/* ===== 春节主题彩蛋 =====
 * 生效期间自动挂载:红灯笼装饰、点击烟花、新春祝福提示。
 * window.SPRING_FESTIVAL_CONFIG = {
 *   enable, mode: 'auto'|'manual', start, end, lanterns, fireworks, greeting, accent
 * }
 */
(function () {
    'use strict';

    var cfg = window.SPRING_FESTIVAL_CONFIG || {};
    if (!cfg.enable) return;

    /* ===== 春节日期表(公历, 2025 ~ 2035) =====
     * 生效窗口: 除夕(春节前一天) ~ 正月十五(春节后 14 天) */
    var SPRING_DATES = [
        '2025-01-29', '2026-02-17', '2027-02-06', '2028-01-26', '2029-02-13',
        '2030-02-03', '2031-01-23', '2032-02-11', '2033-01-31', '2034-02-19',
        '2035-02-08'
    ];

    function parseDate(str) {
        var m = String(str || '').match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
        if (!m) return null;
        return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    }

    function dayStart(d) {
        return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    }

    function inFestival() {
        var today = dayStart(new Date());

        if (cfg.mode === 'manual') {
            var s = parseDate(cfg.start);
            var e = parseDate(cfg.end);
            if (!s || !e) return false;
            return today >= dayStart(s) && today <= dayStart(e);
        }

        for (var i = 0; i < SPRING_DATES.length; i++) {
            var sd = parseDate(SPRING_DATES[i]);
            if (!sd) continue;
            var from = new Date(sd.getFullYear(), sd.getMonth(), sd.getDate() - 1);
            var to = new Date(sd.getFullYear(), sd.getMonth(), sd.getDate() + 14);
            if (today >= from && today <= to) return true;
        }
        return false;
    }

    if (!inFestival()) return;

    document.documentElement.classList.add('spring-festival');
    document.body.classList.add('spring-festival');

    var ACCENT = cfg.accent || '#e53935';
    var GOLD = '#ffd54f';

    /* ===== 红灯笼装饰 ===== */
    var LANTERN_SVG =
        '<svg viewBox="0 0 64 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
        '<defs>' +
        '<linearGradient id="sfRed" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#ff6b5b"/>' +
        '<stop offset="55%" stop-color="' + ACCENT + '"/>' +
        '<stop offset="100%" stop-color="#b71c1c"/>' +
        '</linearGradient>' +
        '<linearGradient id="sfGold" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#ffe082"/>' +
        '<stop offset="100%" stop-color="#f9a825"/>' +
        '</linearGradient>' +
        '</defs>' +
        '<line x1="32" y1="0" x2="32" y2="12" stroke="#f9a825" stroke-width="2.5"/>' +
        '<rect x="21" y="10" width="22" height="9" rx="4" fill="url(#sfGold)"/>' +
        '<ellipse cx="32" cy="34" rx="23" ry="17" fill="url(#sfRed)"/>' +
        '<ellipse cx="32" cy="34" rx="23" ry="17" fill="none" stroke="#ffd54f" stroke-width="1.2" opacity="0.6"/>' +
        '<path d="M18 26 Q32 34 18 42" fill="none" stroke="#ffd54f" stroke-width="1" opacity="0.5"/>' +
        '<path d="M46 26 Q32 34 46 42" fill="none" stroke="#ffd54f" stroke-width="1" opacity="0.5"/>' +
        '<text x="32" y="40" text-anchor="middle" font-size="17" font-weight="700" fill="#ffe082" font-family="serif">福</text>' +
        '<rect x="21" y="49" width="22" height="8" rx="4" fill="url(#sfGold)"/>' +
        '<line x1="32" y1="57" x2="32" y2="74" stroke="#f9a825" stroke-width="2"/>' +
        '<circle cx="32" cy="78" r="4" fill="#ffd54f"/>' +
        '<line x1="32" y1="82" x2="32" y2="96" stroke="#f9a825" stroke-width="1.5"/>' +
        '<line x1="27" y1="84" x2="27" y2="93" stroke="#f9a825" stroke-width="1.2"/>' +
        '<line x1="37" y1="84" x2="37" y2="93" stroke="#f9a825" stroke-width="1.2"/>' +
        '</svg>';

    if (cfg.lanterns !== false) {
        var wrap = document.createElement('div');
        wrap.className = 'sf-lanterns';
        wrap.setAttribute('aria-hidden', 'true');
        wrap.innerHTML =
            '<span class="sf-lantern sf-lantern--left">' + LANTERN_SVG + '</span>' +
            '<span class="sf-lantern sf-lantern--right">' + LANTERN_SVG + '</span>';
        document.body.appendChild(wrap);
    }

    /* ===== 点击烟花 ===== */
    var IGNORE_SELECTOR = 'input, textarea, select, .music-panel, .OwO, .wl-emoji-popup, [data-no-click-effect]';
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (cfg.fireworks !== false && !reduceMotion) {
        // 通知 click-effect.js:春节烟花接管点击特效
        window.__SPRING_FESTIVAL_FIREWORKS__ = true;

        var COLORS = [ACCENT, '#ff7043', '#ffb300', GOLD];

        var spawn = function (x, y) {
            var count = 14;
            for (var i = 0; i < count; i++) {
                var p = document.createElement('span');
                p.className = 'sf-spark';
                var angle = (Math.PI * 2 * i) / count + Math.random() * 0.35;
                var dist = 42 + Math.random() * 58;
                p.style.left = x + 'px';
                p.style.top = y + 'px';
                p.style.setProperty('--tx', (Math.cos(angle) * dist).toFixed(1) + 'px');
                p.style.setProperty('--ty', (Math.sin(angle) * dist + 22).toFixed(1) + 'px');
                p.style.background = COLORS[i % COLORS.length];
                p.style.animationDelay = (Math.random() * 60).toFixed(0) + 'ms';
                document.body.appendChild(p);
                (function (el) {
                    el.addEventListener('animationend', function () { el.remove(); }, { once: true });
                    setTimeout(function () { if (el.parentNode) el.remove(); }, 1100);
                })(p);
            }
        };

        document.addEventListener('pointerdown', function (event) {
            if (event.pointerType === 'mouse' && event.button !== 0) return;
            var target = event.target;
            if (target && target.closest && target.closest(IGNORE_SELECTOR)) return;
            spawn(event.clientX, event.clientY);
        }, { passive: true });
    }

    /* ===== 新春祝福提示(每会话一次) ===== */
    if (cfg.greeting) {
        var key = 'materialis-sf-greeting';
        var shown = false;
        try { shown = sessionStorage.getItem(key) === '1'; } catch (error) {}

        if (!shown) {
            setTimeout(function () {
                if (window.MaterialisUI && typeof window.MaterialisUI.notify === 'function') {
                    window.MaterialisUI.notify({
                        message: '🧧 ' + cfg.greeting,
                        icon: 'celebration',
                        duration: 4000
                    });
                }
                try { sessionStorage.setItem(key, '1'); } catch (error) {}
            }, 1500);
        }
    }
})();
