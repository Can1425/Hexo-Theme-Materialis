/* 文章点赞
 * 数据存储: 每次点赞向 Twikoo 隐藏路径 <path_prefix><文章路径> 提交一条评论,
 *           点赞数 = 该路径的评论数(GET_COMMENTS_COUNT 按 URL 统计)。
 * 接口说明: Twikoo 未公开 SUBMIT 契约,此处按 1.6.x 服务端源码实现:
 *           GET_CONFIG 取 accessToken,COMMENT_SUBMIT 提交,GET_COMMENTS_COUNT 读取。
 */
(function () {
    'use strict';

    var CFG = window.POST_LIKE_CONFIG || {};
    if (!CFG.enable || !CFG.envId || !CFG.likePath) return;

    var btn = document.getElementById('post-like-btn');
    var countEl = document.getElementById('post-like-count');
    var noteEl = document.getElementById('post-like-note');
    if (!btn || !countEl) return;

    var ENDPOINT = String(CFG.envId).replace(/\/+$/, '');
    var LIKED_KEY = 'materialis-liked:' + CFG.likePath;
    var busy = false;
    var accessToken = '';

    function api(payload) {
        return fetch(ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
        });
    }

    function format(n) {
        n = Number(n) || 0;
        if (n >= 10000) return (n / 10000).toFixed(1) + 'w';
        return String(n);
    }

    function note(text) {
        if (noteEl) noteEl.textContent = text || '';
    }

    function hasLiked() {
        try { return localStorage.getItem(LIKED_KEY) === '1'; } catch (e) { return false; }
    }

    function markLiked() {
        try { localStorage.setItem(LIKED_KEY, '1'); } catch (e) {}
    }

    function paintLiked() {
        btn.classList.add('is-liked');
        btn.setAttribute('aria-pressed', 'true');
    }

    /* 复用访客上次评论身份;Twikoo 的本地存储键未公开,取不到就用兜底昵称 */
    function identity() {
        var nick = '';
        var mail = '';
        try {
            nick = localStorage.getItem('twikoo-nick')
                || localStorage.getItem('twikoo-name')
                || localStorage.getItem('twikoo-nick-name')
                || '';
            mail = localStorage.getItem('twikoo-mail') || '';
        } catch (e) {}
        return {
            nick: nick || CFG.fallbackNick || '路人',
            mail: mail || CFG.fallbackMail || 'like@noreply.local'
        };
    }

    function loadCount() {
        api({ event: 'GET_COMMENTS_COUNT', urls: [CFG.likePath], includeReply: false })
            .then(function (res) {
                var list = (res && res.data) || [];
                var value = 0;
                for (var i = 0; i < list.length; i++) {
                    if (list[i] && list[i].url === CFG.likePath) {
                        value = Number(list[i].count) || 0;
                    }
                }
                countEl.textContent = format(value);
            })
            .catch(function () {
                countEl.textContent = '0';
            });
    }

    function loadToken() {
        return api({ event: 'GET_CONFIG' })
            .then(function (res) {
                if (res && res.accessToken) accessToken = res.accessToken;
            })
            .catch(function () {});
    }

    if (hasLiked()) paintLiked();

    loadCount();

    btn.addEventListener('click', function () {
        if (busy) return;
        if (hasLiked()) {
            note('你已经点过赞了');
            return;
        }
        busy = true;
        btn.classList.add('is-loading');
        note('');

        var id = identity();

        loadToken().then(function () {
            var payload = {
                event: 'COMMENT_SUBMIT',
                url: CFG.likePath,
                ua: navigator.userAgent,
                nick: id.nick,
                mail: id.mail,
                link: '',
                comment: '<p>点赞</p>',
                pid: '',
                rid: '',
                isNotified: false
            };
            if (accessToken) payload.accessToken = accessToken;
            return api(payload);
        }).then(function (res) {
            if (res && res.id) {
                markLiked();
                paintLiked();
                var current = parseInt(countEl.textContent, 10) || 0;
                countEl.textContent = format(current + 1);
                note('感谢点赞');
            } else {
                note('点赞未成功,请稍后再试');
            }
        }).catch(function () {
            note('点赞失败,请检查网络后重试');
        }).then(function () {
            busy = false;
            btn.classList.remove('is-loading');
        });
    });
})();
