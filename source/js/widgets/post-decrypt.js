/* ===== 文章解密(MD3E 弹窗版) =====
 * 配套 scripts/encrypt.js:PBKDF2 派生 + AES-256-GCM 解密。
 * 流程:进入加密文章 → 自动弹出密码弹窗 → 解密成功关闭弹窗并显示正文。
 * 需要 HTTPS 或 localhost 环境(WebCrypto 仅在安全上下文可用)。
 */
(function () {
    'use strict';

    var root = document.getElementById('post-encrypted');
    if (!root) return;

    var payloadEl = document.getElementById('post-encrypt-payload');
    var dialog = document.getElementById('encrypt-dialog');
    var placeholder = document.getElementById('post-encrypt-placeholder');
    var contentEl = document.getElementById('post-encrypted-content');

    var form = document.getElementById('post-encrypt-form');
    var input = document.getElementById('post-encrypt-password');
    var errorEl = document.getElementById('post-encrypt-error');
    var submitBtn = document.getElementById('post-encrypt-submit');
    var cancelBtn = document.getElementById('post-encrypt-cancel');
    var openBtn = document.getElementById('post-encrypt-open');
    var toggleBtn = document.getElementById('post-encrypt-toggle');

    var PAGE_KEY = 'materialis-post-pwd:' + location.pathname;
    var payload = null;

    try {
        payload = JSON.parse(payloadEl.textContent || '{}');
    } catch (error) {
        showError('密文数据损坏');
        return;
    }

    /* ===== 工具 ===== */
    function base64ToBytes(b64) {
        var binary = atob(b64);
        var bytes = new Uint8Array(binary.length);
        for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return bytes;
    }

    function showError(message) {
        if (!errorEl) return;
        errorEl.textContent = message;
        errorEl.classList.add('is-visible');
    }

    function clearError() {
        if (!errorEl) return;
        errorEl.textContent = '';
        errorEl.classList.remove('is-visible');
    }

    function setBusy(busy) {
        if (submitBtn) submitBtn.disabled = busy;
        if (input) input.disabled = busy;
        if (dialog) dialog.setAttribute('aria-busy', busy ? 'true' : 'false');
    }

    function openDialog() {
        if (!dialog) return;
        clearError();
        dialog.opened = true;
        // 弹窗动画结束后聚焦输入框
        setTimeout(function () { if (input) input.focus(); }, 220);
    }

    function closeDialog() {
        if (dialog) dialog.opened = false;
    }

    /* ===== 解密核心 ===== */
    function decrypt(password) {
        var subtle = window.crypto && window.crypto.subtle;
        if (!subtle) {
            return Promise.reject(new Error('CRYPTO_UNAVAILABLE'));
        }

        var enc = new TextEncoder();
        var salt = base64ToBytes(payload.salt);
        var iv = base64ToBytes(payload.iv);
        var tag = base64ToBytes(payload.tag);
        var data = base64ToBytes(payload.data);

        // WebCrypto 的 AES-GCM 要求认证标签拼接在密文之后
        var combined = new Uint8Array(data.length + tag.length);
        combined.set(data, 0);
        combined.set(tag, data.length);

        return subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'])
            .then(function (baseKey) {
                return subtle.deriveKey(
                    {
                        name: 'PBKDF2',
                        salt: salt,
                        iterations: payload.iter || 100000,
                        hash: 'SHA-256'
                    },
                    baseKey,
                    { name: 'AES-GCM', length: 256 },
                    false,
                    ['decrypt']
                );
            })
            .then(function (key) {
                return subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, combined);
            })
            .then(function (plainBuf) {
                return new TextDecoder().decode(plainBuf);
            });
    }

    /* ===== 解密成功 ===== */
    function reveal(html) {
        closeDialog();

        if (contentEl) {
            contentEl.innerHTML = html;
            contentEl.classList.add('is-revealed');
        }
        if (placeholder) placeholder.remove();
        root.classList.add('is-unlocked');

        // 让目录、代码块、灯箱等基于新内容重新初始化
        try {
            if (window.hexoTOC && typeof window.hexoTOC.generate === 'function') {
                window.hexoTOC.generate();
            }
        } catch (error) {}
        document.dispatchEvent(new CustomEvent('materialis:contentdecrypted', {
            detail: { container: contentEl }
        }));
    }

    function attempt(password, remember) {
        clearError();
        setBusy(true);

        return decrypt(password)
            .then(function (html) {
                if (remember) {
                    try { sessionStorage.setItem(PAGE_KEY, password); } catch (error) {}
                }
                reveal(html);
                return true;
            })
            .catch(function (error) {
                if (error && error.message === 'CRYPTO_UNAVAILABLE') {
                    showError('当前环境不支持解密,请通过 HTTPS 或 localhost 访问');
                } else {
                    showError('密码错误,请重试');
                    if (input) {
                        input.select();
                    }
                }
                return false;
            })
            .then(function (ok) {
                setBusy(false);
                return ok;
            });
    }

    /* ===== 事件绑定 ===== */
    // 表单提交(输入框回车)
    if (form) {
        form.addEventListener('submit', function (event) {
            event.preventDefault();
            var pwd = input ? input.value : '';
            if (!pwd) {
                showError('请输入密码');
                return;
            }
            attempt(pwd, true);
        });
    }

    // 弹窗「解锁」按钮(在 form 之外,需单独绑定)
    if (submitBtn) {
        submitBtn.addEventListener('click', function () {
            var pwd = input ? input.value : '';
            if (!pwd) {
                showError('请输入密码');
                if (input) input.focus();
                return;
            }
            attempt(pwd, true);
        });
    }

    // 关闭弹窗(保留锁定占位,可再次打开)
    if (cancelBtn) {
        cancelBtn.addEventListener('click', function () {
            clearError();
            closeDialog();
        });
    }

    // 占位卡片上的「输入密码」按钮
    if (openBtn) {
        openBtn.addEventListener('click', openDialog);
    }

    // 显示/隐藏密码
    if (toggleBtn && input) {
        toggleBtn.addEventListener('click', function () {
            var isPwd = input.getAttribute('type') === 'password';
            input.setAttribute('type', isPwd ? 'text' : 'password');
            var icon = toggleBtn.querySelector('material-icon');
            if (icon) icon.name = isPwd ? 'visibility_off' : 'visibility';
        });
    }

    /* ===== 启动 ===== */
    var cached = null;
    try { cached = sessionStorage.getItem(PAGE_KEY); } catch (error) {}

    if (cached) {
        // 本会话已解锁过:静默尝试,不弹窗
        if (input) input.value = cached;
        attempt(cached, false).then(function (ok) {
            if (!ok) openDialog();
        });
    } else {
        // 首次访问:自动弹出密码弹窗
        openDialog();
    }
})();
