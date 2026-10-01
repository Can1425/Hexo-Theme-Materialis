// scripts/encrypt.js — 文章加密(front-matter 设置 password 即生效)
// 构建时使用 PBKDF2 + AES-256-GCM 加密正文,客户端用 WebCrypto 解密。
(function () {
    'use strict';

    const crypto = require('crypto');

    const ITERATIONS = 100000;
    const KEY_LEN = 32;   // AES-256
    const SALT_LEN = 16;
    const IV_LEN = 12;    // GCM 推荐 96bit

    function encryptContent(plain, password) {
        const salt = crypto.randomBytes(SALT_LEN);
        const iv = crypto.randomBytes(IV_LEN);
        const key = crypto.pbkdf2Sync(String(password), salt, ITERATIONS, KEY_LEN, 'sha256');

        const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
        let ciphertext = cipher.update(plain, 'utf8', 'base64');
        ciphertext += cipher.final('base64');
        const tag = cipher.getAuthTag();

        return JSON.stringify({
            v: 1,
            alg: 'AES-256-GCM',
            kdf: 'PBKDF2-SHA256',
            iter: ITERATIONS,
            salt: salt.toString('base64'),
            iv: iv.toString('base64'),
            tag: tag.toString('base64'),
            data: ciphertext
        });
    }

    hexo.extend.filter.register('after_post_render', function (data) {
        const themeCfg = (hexo.theme && hexo.theme.config) || {};
        const cfg = themeCfg.encrypt || {};
        if (cfg.enable === false) return data;

        // 未设置密码则跳过
        if (!data.password) return data;

        try {
            const payload = encryptContent(data.content || '', data.password);

            // 用占位内容替换正文,原文不再出现在生成的 HTML 中
            data.encrypt_payload = payload;
            data.encrypted = true;
            data.password_hint = data.password_hint || cfg.hint || '请输入密码查看内容';
            data.content = '';
            data.excerpt = '';
            data.more = '';
        } catch (error) {
            hexo.log.error('文章加密失败: %s', error.message);
        }

        // 移除明文密码,避免进入模板上下文
        delete data.password;
        return data;
    });
})();
