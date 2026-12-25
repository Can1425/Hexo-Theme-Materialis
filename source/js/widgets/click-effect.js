/* ===== 鼠标点击特效 =====
 * 两种模式:
 * - ripple: MD3 风格水波纹扩散
 * - particle: 粒子迸发
 * 通过 window.CLICK_EFFECT_CONFIG 注入:{ enable, mode, color, size }
 */
(function () {
    'use strict';

    var config = window.CLICK_EFFECT_CONFIG || {};
    if (!config.enable) return;

    // 尊重系统的「减少动态效果」设置
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var mode = config.mode === 'particle' ? 'particle' : 'ripple';
    var SIZE = Number(config.size) || 120;
    var COLOR = config.color || '';

    // 忽略这些区域内的点击(交互密集处不干扰)
    var IGNORE_SELECTOR = 'input, textarea, select, .music-panel, .OwO, .wl-emoji-popup, [data-no-click-effect]';

    function prefersTouch() {
        return window.matchMedia && window.matchMedia('(hover: none)').matches;
    }

    /* ===== 水波纹 ===== */
    function spawnRipple(x, y) {
        var el = document.createElement('span');
        el.className = 'click-ripple';
        el.setAttribute('aria-hidden', 'true');
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.style.width = SIZE + 'px';
        el.style.height = SIZE + 'px';
        if (COLOR) el.style.background = COLOR;

        document.body.appendChild(el);
        el.addEventListener('animationend', function () { el.remove(); }, { once: true });
        // 兜底清理
        setTimeout(function () { if (el.parentNode) el.remove(); }, 900);
    }

    /* ===== 粒子迸发 ===== */
    var PARTICLE_COUNT = 8;

    function spawnParticles(x, y) {
        for (var i = 0; i < PARTICLE_COUNT; i++) {
            var el = document.createElement('span');
            el.className = 'click-particle';
            el.setAttribute('aria-hidden', 'true');
            var angle = (Math.PI * 2 * i) / PARTICLE_COUNT + Math.random() * 0.4;
            var distance = 26 + Math.random() * 30;
            el.style.left = x + 'px';
            el.style.top = y + 'px';
            el.style.setProperty('--dx', (Math.cos(angle) * distance).toFixed(1) + 'px');
            el.style.setProperty('--dy', (Math.sin(angle) * distance).toFixed(1) + 'px');
            el.style.animationDelay = (i * 12) + 'ms';
            if (COLOR) el.style.background = COLOR;

            document.body.appendChild(el);
            (function (node) {
                node.addEventListener('animationend', function () { node.remove(); }, { once: true });
                setTimeout(function () { if (node.parentNode) node.remove(); }, 900);
            })(el);
        }
    }

    document.addEventListener('pointerdown', function (event) {
        // 春节烟花生效时由 spring-festival.js 接管,避免两种特效叠加
        if (window.__SPRING_FESTIVAL_FIREWORKS__) return;

        // 仅响应鼠标左键(触摸屏默认不触发,避免影响滚动)
        if (event.pointerType === 'touch' && !prefersTouch()) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;

        var target = event.target;
        if (target && target.closest && target.closest(IGNORE_SELECTOR)) return;

        var x = event.clientX;
        var y = event.clientY;

        if (mode === 'particle') spawnParticles(x, y);
        else spawnRipple(x, y);
    }, { passive: true });
})();
