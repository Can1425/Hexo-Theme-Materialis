/* ===== 文章解密(与 scripts/encrypt.js 配套) =====
 * 使用 WebCrypto 进行 PBKDF2 派生 + AES-256-GCM 解密。
 * 需要 HTTPS 或 localhost 环境(WebCrypto 仅在安全上下文可用)。
 */
(function () {
    'use strict';

    var root = document.getElementById('post-encrypted');
    if (!root) return;

    var payloadEl = document.getElementById('post-encrypt-payload');
    var form = document.getElementById('post-encrypt-form');
    var input = document.getElementById('post-encrypt-password');
    var errorEl = document.getElementById('post-encrypt-error');
    var submitBtn = document.getElementById('post-encrypt-submit');
    var toggleBtn = document.getElementById('post-encrypt-toggle');
    var contentEl = document.getElementById('post-encrypted-content');
    var lockEl = document.getElementById('post-encrypt-lock');

    var PAGE_KEY = 'materialis-post-pwd:' + location.pathname;
    var payload = null;

    try {
        payload = JSON.parse(payloadEl.textContent || '{}');
    } catch (error) {
        showError('密文数据损坏');
        return;
    }

    /* ===== 工具函数 ===== */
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
        if (submitBtn) {
            submitBtn.disabled = busy;
            submitBtn.classList.toggle('is-busy', busy);
        }
        if (input) input.disabled = busy;
    }

    /* ===== 解密核心 ===== */
    function decrypt(password) {
        var subtle = window.crypto && window.crypto.subtle;
        if (!subtle) {
            return Promise.reject(new Error('当前环境不支持解密(需要 HTTPS 或 localhost)'));
        }

        var enc = new TextEncoder();
        var salt = base64ToBytes(payload.salt);
        var iv = base64ToBytes(payload.iv);
        var tag = base64ToBytes(payload.tag);
        var data = base64ToBytes(payload.data);

        // WebCrypto 的 AES-GCM 要求 tag 拼接在密文之后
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

    /* ===== 解密成功后渲染 ===== */
    function reveal(html) {
        if (contentEl) {
            contentEl.innerHTML = html;
            contentEl.classList.add('is-revealed');
        }
        if (lockEl) {
            lockEl.remove();
        }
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
            })
            .catch(function (error) {
                var msg = /不支持解密/.test(error.message || '')
                    ? error.message
                    : '密码错误或内容已损坏,请重试';
                showError(msg);
            })
            .then(function () {
                setBusy(false);
            });
    }

    /* ===== 事件绑定 ===== */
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

    // 显示/隐藏密码
    if (toggleBtn && input) {
        toggleBtn.addEventListener('click', function () {
            var isPwd = input.getAttribute('type') === 'password';
            input.setAttribute('type', isPwd ? 'text' : 'password');
            var icon = toggleBtn.querySelector('material-icon');
            if (icon) icon.name = isPwd ? 'visibility_off' : 'visibility';
        });
    }

    // 会话内免重复输入
    var cached = null;
    try { cached = sessionStorage.getItem(PAGE_KEY); } catch (error) {}
    if (cached) {
        if (input) input.value = cached;
        attempt(cached, false);
    } else if (input) {
        input.focus();
    }
})();
