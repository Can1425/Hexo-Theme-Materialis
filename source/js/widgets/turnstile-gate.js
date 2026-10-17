/* 评论区 Cloudflare Turnstile 门禁
 * 目的:在访客通过人机验证前拦截评论提交动作。
 * 已知局限:这是纯前端拦截,直接 POST Twikoo 接口仍可绕过,只能阻挡简单刷评论。
 */
(function () {
    'use strict';

    var CFG = window.__TS_GATE_CONFIG || {};
    if (!CFG.enabled) return;

    var gate = null;
    var note = null;

    function $(id) { return document.getElementById(id); }

    function verified() {
        return window.__tsGateVerified === true;
    }

    function withinComments(node) {
        var box = $('tcomment');
        return !!(box && node && box.contains(node));
    }

    function isSubmitTarget(node) {
        if (!node || !node.closest) return false;
        if (node.closest('.tk-submit, .tk-send, button[type="submit"], input[type="submit"]')) {
            return true;
        }
        var btn = node.closest('button, [role="button"]');
        if (btn) {
            var text = (btn.textContent || '').trim();
            if (/^(发送|提交|发布|发表|send|submit|reply)$/i.test(text)) return true;
        }
        return false;
    }

    function setState(state, message) {
        gate = gate || $('turnstile-gate');
        note = note || $('turnstile-gate-note');
        if (gate) gate.setAttribute('data-state', state);
        if (note && message) note.textContent = message;
    }

    function warn() {
        setState('blocked', '请先在上方完成人机验证，再发表评论');
        gate = gate || $('turnstile-gate');
        if (gate && gate.scrollIntoView) {
            gate.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    /* 拦截提交点击(捕获阶段,不依赖 Twikoo 内部结构渲染时机) */
    document.addEventListener('click', function (e) {
        if (verified()) return;
        if (!withinComments(e.target)) return;
        if (!isSubmitTarget(e.target)) return;
        e.preventDefault();
        e.stopPropagation();
        warn();
    }, true);

    /* 拦截 Ctrl/Cmd + Enter 快捷提交 */
    document.addEventListener('keydown', function (e) {
        if (verified()) return;
        if (!withinComments(e.target)) return;
        if ((e.ctrlKey || e.metaKey) && (e.key === 'Enter' || e.keyCode === 13)) {
            e.preventDefault();
            e.stopPropagation();
            warn();
        }
    }, true);

    /* 表单提交兜底 */
    document.addEventListener('submit', function (e) {
        if (verified()) return;
        if (!withinComments(e.target)) return;
        e.preventDefault();
        e.stopPropagation();
        warn();
    }, true);

    /* 仅在 CF 脚本加载失败(challenges.cloudflare.com 不可达)时放行,
     * 避免访客因 CDN 不通而彻底无法评论。脚本加载成功则不自动放行。 */
    var timeoutMs = Number(CFG.timeoutMs) > 0 ? Number(CFG.timeoutMs) : 15000;
    setTimeout(function () {
        if (verified()) return;
        if (typeof window.turnstile === 'undefined') {
            if (CFG.failOpen !== false && typeof window.__tsGateError === 'function') {
                window.__tsGateError();
            } else {
                setState('unavailable', '验证组件加载失败，若无法评论请稍后重试');
            }
        }
    }, timeoutMs);

    document.addEventListener('materialis:turnstile-passed', function () {
        setState('passed', '验证通过，可以发表评论了');
    });
})();
