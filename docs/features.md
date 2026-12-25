# 🎯 特色功能配置

本文档介绍主题的各类特色功能，所有配置均在 themes/materialis/_config.yml 中。

---

## 文章浏览统计

文章页顶部 banner 显示阅读次数。

```yaml
post_views:
  enable: true        # 是否启用
  service: local      # local（自研 localStorage 计数）或 busuanzi（不蒜子）
```

**两种模式：**

| 模式 | 说明 |
|---|---|
| `local` | 自研计数，存入浏览器 localStorage，按文章路径 + 30 分钟窗口去重计数，无需任何后端 |
| `busuanzi` | 接入 [不蒜子](https://busuanzi.ibruce.info)，显示全站/页面 PV，需联网 |

---

## 首页打字机效果

首页 intro 卡片的副标题以打字机方式逐字输出，循环切换多条短语。

在 `banner.cards` 的 intro 卡片中配置：

```yaml
banner:
  cards:
    - type: intro
      subtitle: "A Material Design 3 Expressive theme for Hexo."
      typing: true            # 开启打字机效果
      typing_phrases:         # 打字机短语列表（留空则使用 subtitle）
        - "A Material Design 3 Expressive theme for Hexo."
        - "简洁、清晰、专注内容。"
```

> 💡 `typing: false` 或省略时，副标题静态显示 `subtitle` 内容。

---

## 站点运行时长

侧边栏用户卡片下方显示站点已运行时长（X 年 X 个月 X 天，实时计算）。

```yaml
site_runtime:
  enable: true           # 是否启用
  start_date: "2023-08-26"  # 建站日期 YYYY-MM-DD
```

---

## 相关文章推荐

文章页内容下方展示与当前文章同分类 / 同标签的相关文章卡片；无匹配时自动回退为最新文章。

```yaml
related_posts:
  enable: true   # 是否启用
  max_count: 3   # 最多显示篇数
```

**匹配规则：**

- 同分类：每个匹配分类 +2 分
- 同标签：每个匹配标签 +1 分
- 按分数降序取前 `max_count` 篇
- 全站无任何匹配时，回退显示最新的 `max_count` 篇文章

---

---

## 文章表情点赞

文章底部展示一排表情按钮,读者可点击表达态度,选择与计数保存在浏览器本地。

```yaml
post_reactions:
  enable: true   # 是否启用
  emojis:        # 表情列表,支持字符串或 {emoji, label} 对象
    - "👍"
    - "❤️"
    - "🎉"
    - "😄"
    - "🤔"
```

> 💡 每个读者只能选择一个表情,再次点击可取消;计数基于 localStorage,仅本人可见。

---

## 赞赏

文章底部提供赞赏按钮,点击弹出收款码弹窗。

```yaml
reward:
  enable: false                      # 是否启用
  button_text: "请我喝杯咖啡"         # 按钮文字
  tip: "如果这篇文章对你有帮助,欢迎打赏支持一下~"   # 弹窗说明
  items:                             # 收款码列表
    - name: "微信"
      image: "/images/reward-wechat.png"    # 图片放在 source/images/ 下
      desc: "扫码请我喝咖啡"
    - name: "支付宝"
      image: "/images/reward-alipay.png"
      desc: "感谢支持"
```

---

## 沉浸式阅读模式

文章页顶栏提供「沉浸阅读」按钮,隐藏侧边栏、顶栏、目录、页脚等元素,让正文居中专注显示。

- 入口:文章页顶栏工具栏(与「文章导航」「复制链接」并列)
- 退出:再次点击按钮、点击右上角悬浮退出按钮,或按 `Esc`
- 状态会记忆,下次打开文章页保持上次选择

> 💡 沉浸模式下隐藏了顶栏,因此右上角会出现一个悬浮的退出按钮。

---

## 阅读位置记忆

自动记录每篇文章的滚动位置,下次访问时可一键回到上次读到的地方。

```yaml
reading_position:
  enable: true       # 是否启用
  auto_scroll: false # true 自动跳回上次位置 / false 显示「继续阅读」按钮
```

| 模式 | 说明 |
|---|---|
| `auto_scroll: false` | 右下角显示「继续阅读」悬浮按钮,由读者决定是否跳转(推荐) |
| `auto_scroll: true` | 进入文章后自动滚动到上次位置 |

> 💡 数据保存在浏览器本地,不同设备/浏览器互不影响;回到文章顶部会自动清除记录。

---

## 站点公告栏

在页面顶部显示一条可关闭的公告横幅,适合发布站点通知。

```yaml
announcement:
  enable: false        # 是否启用
  content: "欢迎访问本站,这里有最新的文章与技术分享。"
  link: ""             # 可选,链接地址
  link_text: "了解更多" # 链接文字
  icon: campaign       # Material 图标名
  type: info           # info / warning / success(三种配色)
  id: "notice-1"       # 公告标识
  expire: ""           # 过期日期 YYYY-MM-DD,留空永久有效
```

**要点：**

- 读者点击关闭后通过 localStorage 记住,**修改 `id` 可让公告重新弹出**(适合发布新公告时)
- `expire` 到指定日期后自动隐藏(由生成时判断)
- `content` 支持 HTML

---

## 热门文章页

自动生成 `/hot/` 页面,按阅读量排序展示文章,支持「最热 / 最新」切换。

```yaml
hot_page:
  enable: true          # 是否生成热门文章页
  title: "热门文章"      # 页面标题
```

> ⚠️ 阅读量统计基于读者浏览器的 localStorage(见 [文章浏览统计](#文章浏览统计)),因此「最热」排序反映的是**当前读者自己的浏览记录**;浏览量相同时按发布时间倒序。若需要全站真实热度,需接入后端统计服务。

**添加到导航**:在 `nav` 中增加一项即可:

```yaml
nav:
  - name: "热门"
    icon: "local_fire_department"
    url: "/hot/"
```

---

## PWA 离线支持

让站点可安装到桌面 / 手机主屏幕,并支持离线访问已缓存的页面。

```yaml
pwa:
  enable: false            # 是否启用
  name: "Materialis Blog"  # 应用名称
  short_name: "Materialis" # 短名称(桌面图标文字)
  description: "基于 Hexo 与 Material Design 3 的博客"
  theme_color: "#8f4c38"   # 主题色(影响状态栏 / 启动画面)
  background_color: "#ffffff"
  display: standalone      # standalone / fullscreen / minimal-ui / browser
  version: "v1"            # 缓存版本号,更新站点后修改可强制刷新缓存
  icons:                   # 应用图标(建议提供 192 与 512)
    - src: "/images/icon-192.png"
      sizes: "192x192"
      type: "image/png"
    - src: "/images/icon-512.png"
      sizes: "512x512"
      type: "image/png"
  precache: []             # 额外预缓存资源(相对站点根路径)
```

**工作原理：**

- 生成 `manifest.json`(应用信息)与 `sw.js`(Service Worker)
- 安装时预缓存核心 CSS / JS
- 导航请求**网络优先**(离线时回退缓存),静态资源**缓存优先**
- 更新站点内容后,修改 `version` 会让客户端拉取新缓存

> ⚠️ Service Worker 仅在 **HTTPS** 或 `localhost` 下生效,`file://` 与普通 HTTP 域名下不会注册。

---

---

## 分享菜单

文章底部提供分享按钮（与点赞、赞赏并列），点击弹出 MD3 分享面板。

```yaml
share:
  enable: true
  items: [wechat, weibo, x, telegram, copy, native]
  # 可选: wechat / weibo / x / telegram / facebook / copy / native
```

| 选项 | 说明 |
|---|---|
| `wechat` | 复制链接并提示在微信中粘贴（微信不支持网页直接分享） |
| `weibo` | 分享到微博 |
| `x` | 分享到 X（Twitter） |
| `telegram` | 分享到 Telegram |
| `facebook` | 分享到 Facebook |
| `copy` | 复制当前链接 |
| `native` | 调用系统分享（移动端支持，不支持时自动回退为复制） |

> 💡 面板底部同时展示当前文章链接，点击可全选复制。

---

## 鼠标点击特效

点击页面时产生 MD3 风格动效。

```yaml
click_effect:
  enable: true
  mode: ripple    # ripple（水波纹）/ particle（粒子迸发）
  size: 120       # 水波纹直径（px）
  color: ""       # 自定义颜色，留空使用主题主色
```

**特点：**

- 自动跟随主题动态配色，亮暗模式下都协调
- 输入框、音乐播放器、表情面板等交互密集区域**自动忽略**，不干扰操作
- 尊重系统「减少动态效果」设置（`prefers-reduced-motion`）

---

## 文章加密

在文章 front-matter 中写一行 `password`，正文会在构建时用 AES-256-GCM 加密，只有输入正确密码才能在浏览器解密查看。

```yaml
encrypt:
  enable: true                # 是否启用加密能力
  hint: "请输入密码查看内容"   # 默认提示文案
```

```markdown
---
title: 我的私密文章
password: your-secret-password        # 设置后该文章自动加密
password_hint: 提示：与本站域名有关     # 可选，覆盖默认提示
---
```

- 生成的 HTML 中**不含正文明文**，只有密文载荷
- 文章卡片显示 🔒 标记，摘要不再泄漏
- 密码在当前会话内记忆，刷新无需重复输入
- ⚠️ 浏览器解密依赖 WebCrypto，**需要 HTTPS 或 localhost** 环境

> 📖 完整说明（安全细节、文案自定义、常见问题）见 [文章加密](encrypt.md)。

---

---

## 春节主题彩蛋

春节期间(除夕 ~ 正月十五)自动开启的新春装饰,平时不显示。

```yaml
spring_festival:
  enable: true            # 是否启用
  mode: auto              # auto(自动识别春节日期) / manual(手动日期范围)
  start: ""               # manual 模式: 开始日期 YYYY-MM-DD
  end: ""                 # manual 模式: 结束日期 YYYY-MM-DD
  lanterns: true          # 红灯笼装饰
  fireworks: true         # 点击放烟花(生效时接管普通点击特效)
  greeting: ""            # 新春祝福语,留空使用多语言默认文案
  accent: "#e53935"       # 春节主题色
```

**效果：**

- 🏮 顶部两角挂起两盏红灯笼(带摆动动画,移动端自动隐藏避免遮挡顶栏)
- 🎆 点击页面绽放红金烟花粒子(生效时自动接管普通点击特效)
- 🧧 首次进入弹出新春祝福提示(每个会话一次)

**说明：**

- 自动模式内置 2025~2035 年春节日期表,生效窗口为**除夕 ~ 正月十五**
- 想提前预览或延长活动,用 `mode: manual` + `start` / `end` 指定日期范围
- 尊重系统「减少动态效果」设置:开启后自动关闭动画与烟花

---

## 音乐球
右下角的悬浮音乐球，基于网易云音乐。

```yaml
music:
  enable: true
  # 网易云音乐 API 地址（可选）
  # 留空：使用网易云官方外链播放音频（免后端），歌曲信息从下方 playlist 读取
  # 填写自建 NeteaseCloudMusicApi 地址（如 https://your-api.com）：自动拉取 playlist_id 歌单
  api: ""
  # 歌单 ID（仅在填写了 api 时生效，自动获取歌单内歌曲与封面）
  playlist_id: ""
  # 播放列表（api 为空时使用）。id 为网易云歌曲 ID，cover 留空则显示音符图标
  playlist:
    - id: 1824020871
      name: "起风了"
      artist: "买辣椒也用券"
      cover: ""
    - id: 28815250
      name: "Victory"
      artist: "Two Steps From Hell"
      cover: ""
```

**两种使用方式：**

| 方式 | 配置 | 说明 |
|---|---|---|
| 免后端 | `api` 留空 | 使用网易云官方外链播放，手动维护 `playlist` 歌曲列表 |
| 自建 API | 填写 `api` + `playlist_id` | 自动拉取歌单，支持封面与完整歌曲信息 |

> 💡 自建 API 推荐 [NeteaseCloudMusicApi](https://gitlab.com/Binaryify/neteasecloudmusicapi)，部署后填写对应地址即可。

---

## AI 摘要

文章页顶部自动生成 AI 摘要卡片，兼容 OpenAI 格式的任意 API。

```yaml
ai_summary:
  enable: true
  # API 服务器地址（兼容 OpenAI 格式，如 https://api.openai.com/v1 或自建代理）
  server: "https://api.deepseek.com"
  # API Key（建议前端使用时注意安全性；也可通过自建服务反代）
  api_key: ""
  # 使用的模型名称（如 gpt-4o-mini, gpt-4o, deepseek-chat, qwen-plus 等）
  model: "deepseek-v4-flash"
  # 摘要长度（中文：约对应字数）
  max_tokens: 100
  # 温度参数：0~1，越大越有创造性
  temperature: 0.3
  # 自动生成：进入文章页自动调用，false 则显示"生成摘要"按钮让用户手动触发
  auto_generate: true
  # 允许的最大文章字数（超出则取前后段避免超限）
  max_article_length: 8000
```

**功能特点：**

- ✅ 兼容任何 OpenAI 格式 API（OpenAI / DeepSeek / 通义千问 / 自建代理）
- ✅ 支持刷新重新生成、一键复制摘要
- ✅ `auto_generate: false` 时改为按钮触发，节省 API 调用
- ⚠️ 摘要由前端调用 API 生成，API Key 会暴露在页面源码中，**生产环境建议通过服务端反代转发**，或使用带权限校验的自建代理

---

## 隐私协议弹窗

用户可选择是否开启的隐私协议弹窗（Cookie 提示）。

```yaml
privacy_consent:
  enable: true                    # 是否启用隐私协议弹窗
  title: "隐私协议"                # 弹窗标题
  content: "本站使用 Cookie 和本地存储来优化您的浏览体验。继续使用本网站即表示您同意我们的隐私政策。"  # 内容，支持 HTML
  accept_text: "同意"              # 同意按钮文字
  privacy_link: "/privacy/"       # 隐私政策页面链接，留空则不显示
  privacy_link_text: "了解更多"    # 隐私政策链接文字
  expire_days: 365                # 同意后记住天数
  position: bottom                # bottom（底部横幅）或 center（居中弹窗）
```

**功能特点：**

- ✅ 两种展示模式：底部横幅（`bottom`，轻量无遮挡）或居中弹窗（`center`，带毛玻璃遮罩）
- ✅ 用户点击同意后通过 localStorage 记忆，`expire_days` 天内不再弹出
- ✅ 到期后自动重新征求同意
- ✅ 语言随站点切换（7 种语言已内置文案）

---

## 纪念日

纪念日当天全站自动切换为黑白效果。

```yaml
memorial_days:
  enable: true
  dates:             # 纪念日日期列表（月.日 格式）
    - "7.7"          # 建议加引号，避免 YAML 将日期解析为数字导致匹配失败
    - "9.18"
    - "12.13"
```

> ⚠️ 默认示例为 7.7 / 9.18 / 12.13，请根据你的实际情况修改或删除。
>
> 📌 日期请务必使用引号包裹（如 `"7.7"`）：不加引号时 YAML 会把 `7.7` 解析为数字，与前端生成的字符串日期无法严格匹配，变灰将不会生效。

---

## 链接拦截器

对站外链接进行拦截提示，减少用户误触外链。

```yaml
interceptor:
  enable: true   # 是否启用链接拦截器（true 开启 / false 关闭）
```

- 只拦截 `http(s)://` 等站外链接，**本站域名内**的绝对链接不会被拦截
- 图片链接（`.jpg` / `.png` / `.gif` 等）自动跳过

---

## 字体设置

```yaml
font:
  primary: lxwk   # 只能选择一个: lxwk  dingtalk  pingfang  或者 false
```

| 值 | 字体 |
|---|---|
| `lxwk` | 霞鹜文楷（开源楷体） |
| `dingtalk` | 钉钉进步体 |
| `pingfang` | 苹方 |
| `false` | 使用系统默认字体 |

---

## 自定义代码

向主题注入自定义 CSS / JS / head / footer 代码。

```yaml
custom:
  # 自定义 CSS 文件
  # css:
  #   - /css/custom.css
  #   - /css/user-style.css
  #   - https://cdn.example.com/external.css

  # 自定义 JavaScript 文件
  # js:
  #   - /js/custom.js
  #   - /js/user-script.js
  #   - https://cdn.example.com/external.js

  # 自定义头部代码
  # head: |
  #   <!-- 自定义 meta 标签或其他 head 内容 -->
  #   <meta name="custom-meta" content="value">

  # 自定义底部代码
  # footer: |
  #   <!-- 自定义统计代码等 -->
  #   <script>
  #     console.log('自定义脚本');
  #   </script>
```

> 📝 本地文件放在 `themes/materialis/source/` 下（如 `source/css/custom.css`），生成后会自动复制到站点 `public/` 目录。建议放入你的 Hexo 根目录 `source/` 下，方便升级主题时保留。

---

## Footer 页脚

```yaml
footer:
  # 版权信息
  copyright: "保留所有权利"

  # 备案信息（中国用户）
  beian:
    icp: "京ICP备12345678号"
    ps: "京公网安备 12345678901234号"

  # 主题名称
  theme_name: "Materialis"

  # 自定义徽章
  badges:
    - text: "开源"
      variant: "small"
      icon: "code"
      href: "https://github.com/yourname/your-theme"

    - text: "v1.0.0"
      variant: "small"
      icon: "tag"

    - text: "在线"
      variant: "small"
      icon: "wifi"
```

**字段说明：**

| 字段 | 说明 |
|---|---|
| `copyright` | 页脚版权文案 |
| `beian.icp` | ICP 备案号，留空不显示 |
| `beian.ps` | 公网安备号，留空不显示 |
| `theme_name` | 显示的主题名称 |
| `badges` | 自定义徽章列表，支持 `text` / `icon` / `href`，非必填 |

---

## 友链与说说

友链（`links`）和说说（`shuoshuo`）支持两种数据源：Qexo 后台或主题内置数据文件，详见 [Qexo 集成](qexo.md) 与 [独立页面](page.md)。

```yaml
links:
  use: 2            # 0 关闭友链  1 使用 qexo 友链  2 使用主题友链
  qexo:
    url: https://qexo.blog.yizhixiaozhu.top   # qexo 地址

shuoshuo:
  use: 2            # 0 关闭说说  1 使用 qexo 说说  2 使用主题说说
  qexo:
    url: https://qexo.blog.yizhixiaozhu.top   # qexo 地址
```

---

## RSS 订阅

顶栏右上角的 RSS 订阅按钮（桌面端与移动端均显示）。

```yaml
# RSS 订阅地址（留空则不显示顶栏 RSS 按钮）
# 若使用 hexo-generator-feed 插件，默认生成 /atom.xml，可填写 /atom.xml 或 /rss.xml
rss: /atom.xml
```

**启用步骤：**

1. 安装 feed 生成插件:

   ```bash
   npm install hexo-generator-feed --save
   ```

2. 在 Hexo 根目录 `_config.yml` 中配置插件（可选，不配置使用默认值）:

   ```yaml
   feed:
     type: atom        # 订阅类型: atom / rss2 / json1
     path: atom.xml    # 输出路径，与主题 `rss` 配置保持一致
     limit: 20         # 订阅中显示的文章数量，默认 20
   ```

3. 主题 `_config.yml` 中填写订阅地址:

   ```yaml
   rss: /atom.xml
   ```

> 💡 主题 `rss` 支持填完整 URL（如 `https://example.com/atom.xml` 或外站订阅源），也支持相对路径 `/atom.xml`。
>
> ⚠️ 未安装 feed 插件时，点击按钮会 404。`rss` 留空可隐藏按钮。

---

## 首页分页

```yaml
index_generator:
  path: ''        # 首页生成路径
  per_page: 10    # 每页文章数
  order_by: -date # 排序方式
```

`order_by` 支持以下取值：

| 值 | 说明 |
|---|---|
| `-date` | 按发布日期降序（最常用） |
| `date` | 按发布日期升序 |
| `-updated` / `updated` | 按更新日期排序 |
| `-title` / `title` | 按标题排序 |
| `random` | 随机排列 |