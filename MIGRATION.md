# Astro 迁移（astro-theme-pure）

把 `docs/` 的 VitePress 博客迁移到 [astro-theme-pure](https://astro-pure.js.org) 的完整实现。
原 VitePress 站点仍在 `../docs`，作为回滚依据保留。

## 跑起来

```bash
cd astro
npm install
npm run dev      # http://localhost:4321
npm run build    # 输出到 astro/dist
npm run preview
```

## 已验证的内容

**全量 77 篇文章**（49 学习 + 28 指南），含 66 处容器块、长代码块、216 张外链图床图片。

| 检查项 | 结果 |
|---|---|
| 静态构建 | ✅ 183 页，约 7 秒 |
| `astro check` 类型检查 | ✅ 0 errors |
| 文章 / 列表 / 归档 / 标签 / 追番 / 搜索 | ✅ 全部 200 |
| `:::info` → `<Aside>` | ✅ 红/蓝/黄三种样式正常 |
| 216 处外链图床图片 | ✅ 正常显示，无需下载 |
| 代码高亮 / 目录 / 上下篇 / 分享 | ✅ 正常 |
| Pagefind 中文搜索索引 | ✅ 已生成 |
| RSS | ✅ 77 条 |
| sitemap | ✅ 182 条 |
| 旧 URL 跳转 | ✅ 79 条文章 + 10 条功能页 |
| 站内死链 | ✅ 0 个 |
| 浏览器 console 错误 | ✅ 0 个 |

## 关键决策

| 项 | 决定 |
|---|---|
| 分类功能 | **不做**。主题只有标签，`categories` 字段已丢弃 |
| 容器块 | 用 Astro 推荐的 `<Aside type>` 组件，**不兼容** `:::` 语法 |
| 评论 | **关闭**。主题默认指向作者服务器，必须自行部署 Waline/Giscus 再开 |
| 追番页 | **静态重写**，读 `public/bangumi.json`，无额外依赖 |
| 旧链接跳转 | **仅用 Astro 原生 `redirects`**，不引入任何第三方方案 |
| 上传/清单/风险链接页 | 丢弃（归档、标签主题自带） |

## 技术要点

### 1. 静态输出（GitHub Pages 前提）

`astro.config.ts` 从模板默认的 `output: 'server'` + Vercel adapter
改为 `output: 'static'`，并移除 adapter 导入。

> Pagefind 搜索依赖预渲染，`site.config.ts` 里 `prerender: true` 必须保持。

### 2. frontmatter 映射

| VitePress | astro-theme-pure | 说明 |
|---|---|---|
| `title` | `title` | ≤60 字符（现有标题都符合） |
| `date` | `publishDate` | `z.coerce.date()` 能吃 `2026-5-31` 非补零格式 |
| — | `description` | **必填，≤160 字符**，原仓库 80 篇都缺，已自动生成 |
| `permalink` | 丢弃 | 改用文件目录名作 slug |
| `categories` | 丢弃 | 按决定不要分类 |
| `tags` | `tags` | 原样保留，自动小写去重 |

### 3. 文章为 `.mdx`

`<Aside>` 组件需要 MDX 才能渲染，文章输出为 `src/content/blog/<slug>/index.mdx`。

**实测发现的 MDX 语法冲突（已全部处理）：**

| 冲突 | 数量 | 处理 |
|---|---|---|
| 图片 alt 里的 `{GUID}` | 27 处 | 去掉花括号 |
| 正文裸花括号 `{key:value}` | 3 处 | 反斜杠转义 |
| 自动链接 `<http://x>` | 2 处 | 转标准 Markdown 链接 |
| 裸泛型 `<T>`、`（<）` | 8 个文件 | 转行内代码 / `&lt;` |

> 代码块内的尖括号和花括号是安全的，不受影响。全量转换后构建通过即证明。

### 4. 标题去重

布局已用 frontmatter 的 `title` 渲染 h1，正文开头的 `# 标题` 必须删掉，
否则出现两个 h1（迁移脚本已处理）。

### 5. 旧 URL 跳转（Astro 原生 redirects）

**关键事实**：旧站因为 `cleanUrls: true` **忽略了 permalink**，文章真实地址是源文件路径，
`/study/git` 这类 permalink 地址在线上一直 404。旧站导航指向的 `/archives`、`/tags`
等地址同样 404，真实地址是 `/@pages/xxxPage`。

因此跳转映射按**真实旧地址**生成：

| 旧地址（真实） | 新地址 |
|---|---|
| `/01.学习/02.笔记/01.Git/01.git` | `/blog/git` |
| `/@pages/archivesPage` | `/archives` |
| `/@pages/tagsPage` | `/tags` |
| `/@pages/bangumiPage` | `/bangumi` |
| `/@pages/categoriesPage` | `/tags` |
| `/@pages/articleOverviewPage` | `/archives` |
| `/@pages/riskLinkPage` | `/` |
| `/01.学习/目录`、`/02.指南/目录` | `/blog` |
| `/study`、`/guide`、`/categories`、`/articleOverview` | 见配置 |

实现方式：`astro.config.ts` 的 `redirects` 字段（Astro 原生），构建时生成
带 `meta refresh` 的静态跳转页。**没有引入任何第三方重定向方案。**

映射由 `scripts/gen-redirects.py` 从旧站 sitemap 自动生成，共 79 条文章 + 10 条功能页。

> ⚠️ Astro 的 `redirects` 在静态模式下生成的是 HTML 跳转页（`meta refresh`），
> 不是 HTTP 301。搜索引擎能识别 `rel=canonical`，但不如 301 干净。
> 需要真正的 301 得在 Cloudflare 侧配 Rules —— 这是平台能力，不属于 Astro 原生支持。

> ⚠️ **slug 里的点号会被吞掉**：原名 `3.5mm_audio_jack` 构建后路由变成
> `/blog/35mm_audio_jack`（点号被规范化掉）。已把目录名改为 `35mm_audio_jack`
> 保持一致。以后新增文章 slug 不要带点号。

### 6. RSS 与 sitemap（保留且可用）

两者都是主题/集成自带的原生能力，迁移后均验证可用：

| 文件 | 产物 | 条目 |
|---|---|---|
| `/rss.xml` | `dist/rss.xml` | 77 条（全部文章） |
| `/sitemap-index.xml` | `dist/sitemap-index.xml` | 索引 |
| `/sitemap-0.xml` | `dist/sitemap-0.xml` | 182 条 |

- RSS 由 `src/pages/rss.xml.ts` 用 `@astrojs/rss` 生成，域名取自 `site`
- sitemap 由主题集成的 `@astrojs/sitemap` 自动生成
- `robots.txt` 已指向 `sitemap-index.xml`
- **跳转页不会进入 sitemap**（验证：sitemap 中 `@pages` 计数为 0）

### 7. 追番页

`src/pages/bangumi/index.astro`，Astro 原生实现，无额外依赖：

- 构建时读 `public/bangumi.json`（沿用原站的 138 条数据，334KB）
- 按 Bangumi 收藏类型分组：在看 / 想看 / 看过 / 搁置 / 抛弃
- 封面用 Bangumi 图床外链，`loading="lazy"`
- 静态生成，不消耗客户端 JS

## 迁移脚本

| 脚本 | 用途 |
|---|---|
| `scripts/migrate-all.py` | 全量 Markdown → MDX 转换（含上表所有语法修复） |
| `scripts/gen-redirects.py` | 从旧站 sitemap 生成旧 URL → 新 URL 映射 |

重新生成：

```bash
cd ..                              # 仓库根
python astro/scripts/migrate-all.py      # 输出到临时目录，再同步到 src/content/blog
python astro/scripts/gen-redirects.py    # 生成映射 JSON
```

> `gen-redirects.py` 依赖一份旧站 sitemap 快照。切换线上前需重新抓一次：
> `curl -sL https://blog.zhaizz.top/sitemap.xml -o %TEMP%/old-sitemap.xml`

## 已完成的清理

模板自带的示例内容会污染真实站点。当前已处理：

| 项 | 处理 |
|---|---|
| `src/content/docs/`、`src/pages/docs/` | 删除（主题自己的介绍文档） |
| 首页 Lorem ipsum 区块 | 重写为真实首页（头像 + 简介 + 最近文章） |
| 关于页 Lorem ipsum | 重写为真实内容 |
| 项目页假数据 | 重写（保留 `/projects#sponsorship`，文章底部按钮依赖它） |
| `.github/`、`Dockerfile`、`compose.yml`、eslint/prettier 配置 | 删除（用不到） |
| 伪友链 `public/links.json` | **未动**，正式上线前需替换 |

> 文章底部的 "Buy me a cup of coffee" 按钮链接写死在
> `node_modules/astro-pure/components/pages/Copyright.astro`，指向 `/projects#sponsorship`。
> 所以 `/projects` 页面不能删，否则每篇文章都会产生死链。

## 部署

`astro/.github/workflows/deploy.yml` 已按 GitHub Pages 静态部署写好：

- 触发分支：`astro-pure-migration`
- `working-directory: astro`，产物 `astro/dist`
- Node 24 + `npm ci`
- `upload-pages-artifact` + `deploy-pages`

> ⚠️ GitHub Actions 只读**仓库根目录**的 `.github/workflows/`。
> 正式启用时要把它移到 `../.github/workflows/`，并替换现有 VitePress 的 `deploy.yml`
> ——两份 workflow 会抢同一个 Pages 环境。

## 待办（切换线上前）

- [ ] 替换 `public/links.json` 的伪友链数据
- [ ] 替换 `public/` 下的模板头像、社交卡片图为自己的
- [ ] 把 `deploy.yml` 移到仓库根 `.github/workflows/`
- [ ] 决定是否要在 Cloudflare 侧配真正的 301（Astro 静态跳转只有 meta refresh）
- [ ] 部署后验证 `blog.zhaizz.top` 自定义域名仍指向 Pages
