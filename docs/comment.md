# 💬 评论系统

Materialis 内置 4 种评论系统支持：**Twikoo**、**Waline**、**Giscus**、**Disqus**，切换只需修改一行配置。

## 选择评论系统

```yaml
comment:
  service: twikoo   # 可选: twikoo, waline, giscus, disqus
```

> ⚠️ `service` 只支持一个值，同时只启用一种评论系统。
> 下方四个配置节只需填写与 `service` 对应的那一个，其余可保留默认值。

---

## 🎨 MD3E 风格与评论增强

主题为 **Twikoo** 与 **Waline** 提供了 Material Design 3 Expressive 风格的样式覆盖，让评论区与整站视觉统一：

- **自动配色**：评论卡片、按钮、输入框全部使用主题语义色变量，**亮暗模式自动适配**
- **圆角与层次**：卡片 24px / 输入框 18px / 按钮胶囊形，嵌套回复用竖向引导线区分层级
- **MD3 交互**：按钮 hover 浮起、头像缩放、操作图标胶囊高亮
- **表情面板**：OwO（Twikoo）与 Waline 表情弹层统一为毛玻璃圆角卡片

用 `style: false` 可关闭样式覆盖，恢复评论系统原生外观：

```yaml
twikoo:
  style: true    # 是否启用 MD3E 风格样式覆盖
waline:
  style: true
```

**所有评论系统通用的增强功能：**

| 功能 | 说明 |
|---|---|
| `Ctrl` / `Cmd` + `Enter` | 快捷提交评论（无需点击发送按钮） |
| 输入框自动增高 | 随内容自动扩展高度，最高 320px |
| `Esc` | 退出回复输入框 |

> 💡 **Giscus** 额外支持**主题亮暗自动同步**：切换显示模式时，评论区会通过 `postMessage` 实时跟随，无需刷新页面。将 `giscus.theme` 留空即可启用（填 `light` / `dark` 可固定主题）。

---

---

## 📊 文章卡片评论数

在首页卡片、归档页与热门页的文章条目上显示评论数（气泡图标 + 数量）。

```yaml
comment_count:
  enable: true      # 是否在文章卡片上显示评论数
  cache_minutes: 30 # 本地缓存时长(分钟),避免频繁请求
```

**说明：**

- 仅 **Twikoo** 与 **Waline** 支持（二者提供批量计数接口），且需已填写真实的 `envId` / `serverURL`
- **批量请求**：一页内所有文章只发一次请求（Waline 批量接口失败时自动降级为逐个请求）
- **本地缓存**：结果按路径缓存 `cache_minutes` 分钟，避免重复请求；同时记录在 localStorage 中
- 未正确配置评论系统时，徽章**不渲染**，不会出现空图标
- 计数失败的路径会记为 0 并缓存，避免反复重试

> 💡 想清空缓存立即刷新：浏览器控制台执行 `localStorage.removeItem('materialis-comment-count')`

---

## Twikoo（推荐 · 免费 · 无需服务器）

[Twikoo](https://twikoo.js.org/) 是一个简洁、免费、无需数据库的评论系统，支持 Vercel / 腾讯云托管。

```yaml
twikoo:
  envId: your_server_url   # 腾讯云环境ID，vercel 填写域名
  region:                  # 腾讯云环境需填写（如 ap-guangzhou），Vercel 留空
  lang: zh-CN              # 语言，支持 'zh-CN', 'en'
  style: true              # 是否启用 MD3E 风格样式覆盖
  placeholder: 说点什么吧…  # 评论框占位文字
  pageSize: 10             # 每页评论数
  meta: [nick, mail, link] # 显示的表单字段
  requiredMeta: [nick]     # 必填字段
  enableEmoji: true        # 是否启用 OwO 表情面板
  enableLightbox: true     # 是否启用图片灯箱
  enableQQAvatar: true     # 是否使用 QQ 头像（需邮箱为 QQ 邮箱）
  visitorCount: true       # 是否显示访问量
  commentCount: true       # 是否显示评论数
  hideAdmin: false         # 是否隐藏管理按钮
```

**部署步骤：**

1. 前往 [Twikoo 官方文档](https://twikoo.js.org/quick-start.html) 选择一种方式部署服务端
2. 将服务端地址填入 `envId`
3. 重启 Hexo 即可在文章底部看到评论区

---

## Waline（免费 · 支持数据库）

[Waline](https://waline.js.org/) 是轻量、免费的评论系统，基于 Valine 演进而来，支持多种数据库。

```yaml
waline:
  serverURL: your_server_url  # 填写你的 Waline 服务器地址
  lang: zh-CN                 # 语言，支持 'zh-CN', 'en'
  style: true                 # 是否启用 MD3E 风格样式覆盖
  login: enable               # 登录模式: enable / disable / force
  pageSize: 10                # 每页评论数
  meta: [nick, mail, link]    # 显示的表单字段
  requiredMeta: [nick]        # 必填字段
  imageUploader: false        # 是否启用图片上传
  search: false               # 是否启用评论搜索
  reaction: false             # 是否启用文章反应
  commentSorting: latest      # 排序方式: latest / oldest / hottest
```

**部署步骤：**

1. 前往 [Waline 官方文档](https://waline.js.org/guide/get-started.html) 部署服务端（推荐 Vercel + LeanCloud）
2. 将服务端地址填入 `serverURL`
3. 重启 Hexo 即可

---

## Giscus（GitHub Discussions · 需科学上网）

[Giscus](https://giscus.app/) 基于 GitHub Discussions 实现，评论内容直接存储在仓库中。

```yaml
giscus:
  repo: your_repo             # 你的 GitHub 仓库，格式为 username/repo
  repoId: your_repo_id        # 你的 GitHub 仓库ID
  category: your_category     # 你的 GitHub Discussions 分类
  categoryId: your_category_id  # 你的 GitHub Discussions 分类ID
  mapping: pathname           # 映射方式: url, title, og:title, specific
  reactionsEnabled: true      # 是否启用表情反应
  emitMetadata: false         # 是否发送元数据
  inputPosition: bottom       # 输入框位置: top, bottom
  lang: zh-CN                 # 语言，支持 'zh-CN', 'en'
  theme:                      # 留空自动跟随主题亮暗;也可固定为 light / dark
```

**配置步骤：**

1. 访问 [giscus.app](https://giscus.app/)，按引导选择仓库并配置
2. 页面会生成一段 `<script>` 标签，其中包含 `data-repo`、`data-repo-id`、`data-category`、`data-category-id` 等参数
3. 将对应参数填入上方配置
4. 重启 Hexo 即可

> 💡 `theme` 留空时，评论区会跟随站点的显示模式（亮色 / 暗色 / 跟随系统）实时切换。

---

## Disqus（全球最大评论平台）

[Disqus](https://disqus.com/) 是全球使用最广泛的评论平台，但国内访问需要代理。

```yaml
disqus:
  shortname: your_shortname   # 你的 Disqus shortname
  url:                        # 可选，自定义页面 URL，默认使用 page.permalink
  identifier:                 # 可选，自定义页面标识符，默认使用 page.path
```

**配置步骤：**

1. 在 [Disqus 官网](https://disqus.com/) 注册账号并创建站点
2. 将站点的 `shortname`（短名称）填入配置
3. 重启 Hexo 即可

---

## 常见问题

**Q：切换评论系统后没有生效？**
A：执行 `hexo clean && hexo generate` 清除缓存后重新生成。

**Q：可以同时使用多个评论系统吗？**
A：不支持，`service` 每次只能选择一个。如需多评论聚合，可考虑通过 [自定义代码](features.md#自定义代码) 手动引入第三方聚合评论组件。

**Q：MD3E 样式没有生效？**
A：检查对应评论系统的 `style` 是否为 `true`，并确认已 `hexo clean`。样式文件位于 `source/css/widgets/comments/`，通过 `#tcomment` / `#waline` 容器选择器覆盖，优先级高于评论系统默认样式。

**Q：想要修改评论区细节样式？**
A：通过 [自定义代码](features.md#自定义代码) 的 `custom.css` 追加规则即可，例如：

```css
/* 评论卡片圆角更大 */
#tcomment .tk-comment { border-radius: 32px; }
```
