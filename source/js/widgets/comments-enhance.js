/* ===== 评论增强 =====
 * 支持 Twikoo / Waline:
 * - Ctrl/Cmd + Enter 快捷提交
 * - 输入框自动增高
 * - Esc 取消回复
 */
(function () {
    'use strict';

    var SERVICE = window.COMMENTS_ENHANCE_CONFIG ? window.COMMENTS_ENHANCE_CONFIG.service : '';

    // 各评论系统的选择器
    var SELECTORS = {
        twikoo: {
            root: '#tcomment',
            textarea: '#tcomment .tk-input textarea, #tcomment textarea.el-textarea__inner',
            submit: '.tk-send'
        },
        waline: {
            root: '#waline',
            textarea: '#waline .wl-textarea',
            submit: '.wl-btn.primary'
        }
    };

    var sel = SELECTORS[SERVICE];
    if (!sel) return;

    /* ===== 输入框自动增高 ===== */
    var MAX_HEIGHT = 320;

    function autoGrow(el) {
        if (!el || el.tagName !== 'TEXTAREA') return;
        el.style.height = 'auto';
        el.style.height = Math.min(el.scrollHeight, MAX_HEIGHT) + 'px';
    }

    function bindAutoGrow() {
        var areas = document.querySelectorAll(sel.textarea);
        areas.forEach(function (el) {
            if (el.__materialisGrow) return;
            el.__materialisGrow = true;
            el.addEventListener('input', function () { autoGrow(el); });
            autoGrow(el);
        });
    }

    /* ===== Ctrl / Cmd + Enter 提交 ===== */
    function isSubmitKey(event) {
        return (event.ctrlKey || event.metaKey) && (event.key === 'Enter' || event.keyCode === 13);
    }

    document.addEventListener('keydown', function (event) {
        if (!isSubmitKey(event)) return;

        var target = event.target;
        if (!target || target.tagName !== 'TEXTAREA') return;

        var root = target.closest(sel.root);
        if (!root) return;

        event.preventDefault();

        // 在同一个评论容器内查找提交按钮
        var btn = root.querySelector(sel.submit);
        if (btn && !btn.disabled) btn.click();
    });

    /* ===== Esc 取消回复输入 ===== */
    document.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;
        var target = event.target;
        if (!target || target.tagName !== 'TEXTAREA') return;
        if (!target.closest(sel.root)) return;
        target.blur();
    });

    /* ===== 评论加载后重新绑定(评论系统动态渲染) ===== */
    function refresh() {
        bindAutoGrow();
    }

    document.addEventListener('materialis:commentsloaded', refresh);

    // 动态内容监听,覆盖异步渲染
    if (typeof MutationObserver !== 'undefined') {
        var root = document.getElementById('tcomment') || document.getElementById('waline');
        if (root) {
            var observer = new MutationObserver(function () {
                bindAutoGrow();
            });
            observer.observe(root, { childList: true, subtree: true });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', refresh, { once: true });
    } else {
        refresh();
    }
    window.addEventListener('load', refresh);
})();
