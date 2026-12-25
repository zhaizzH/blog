<div align="center">

# 宅 | zhai

个人技术博客与知识库，Astro 静态生成，部署在 GitHub Pages。

[![博客](https://img.shields.io/badge/blog.zhaizz.top-%E2%86%97-2CA5E0?style=flat&color=black)](https://blog.zhaizz.top)
[![RSS](https://img.shields.io/badge/RSS-%E2%86%97-FFA500?style=flat&color=black&logo=rss&logoColor=FFA500)](https://blog.zhaizz.top/rss.xml)
[![GitHub](https://img.shields.io/badge/zhaizzH-%E2%86%97-181717?style=flat&color=black&logo=github)](https://github.com/zhaizzH)

[![Deploy](https://github.com/zhaizzH/blog/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/zhaizzH/blog/actions/workflows/deploy.yml)
[![Astro](https://img.shields.io/badge/Astro-6.4.8-BC52EE?style=flat&logo=astro&logoColor=white)](https://astro.build/)
[![Node.js](https://img.shields.io/badge/Node.js-24-5FA04E?style=flat&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![astro-theme-pure](https://img.shields.io/badge/astro--theme--pure-1.4.9-black?style=flat)](https://astro-pure.js.org/)

</div>

## 跑起来

需要 Node 24。

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # 调用 astro check 后构建，输出到 dist/
npm run preview    # 预览构建结果
```

`npm run build` 会先跑 `astro check`，类型错误会挡住构建。

## 常用命令

| 命令 | 作用 |
| - | - |
| `npm run dev` | 启动开发服务器 |
| `npm run dev:check` | 类型检查监听 + 开发服务器 |
| `npm run build` | `astro check` + 构建静态站点 |
| `npm run preview` | 预览 `dist/` |
| `npm run check` | 仅跑 `astro check` |
| `npm run bangumi` | 重新抓取追番数据，写入 `public/bangumi.json` |
| `npm run sync` | `astro sync`，生成内容集合类型 |
| `npm run clean` | 删除 `.astro`、`.vercel`、`dist` |

## 项目结构

```
.
├── .github/
│   ├── assets/preview.jpg     # README 首页预览图
│   └── workflows/deploy.yml   # GitHub Pages 部署
├── scripts/
│   └── fetch-bangumi.mjs      # 拉取 Bangumi 收藏，生成 public/bangumi.json
├── src/
│   ├── assets/styles/         # app.css（主题样式扩展）、global.css（全局细节）
│   ├── components/            # BaseHead、首页区块、Waline 组件
│   ├── content/blog/          # 文章，一篇一个目录，index.mdx（77 篇）
│   ├── data/profile-readme.html  # 关于页的 GitHub 主页 README 本地快照
│   ├── integrations/          # reading-time-zh 集成
│   ├── layouts/               # 页面骨架
│   ├── pages/                 # 路由
│   │   ├── index.astro        # 首页
│   │   ├── blog/              # 文章列表 + 详情
│   │   ├── archives/          # 归档
│   │   ├── tags/              # 标签
│   │   ├── bangumi/           # 追番
│   │   ├── projects/          # 项目（GitHub 贡献图）
│   │   ├── about/             # 关于（展示 GitHub 主页 README）
│   │   ├── search/            # Pagefind 搜索
│   │   ├── terms/             # 条款页
│   │   ├── 404.astro
│   │   ├── robots.txt.ts
│   │   └── rss.xml.ts         # RSS
│   ├── plugins/               # Shiki 代码块增强、标题锚点、中文阅读时长
│   ├── site.config.ts         # 站点配置，改标题/菜单/评论都在这
│   └── content.config.ts      # 内容集合的 Zod schema
├── public/                    # 静态资源，原样拷贝
│   ├── bangumi.json           # 追番数据（156 条）
│   ├── social-card.jpg        # 默认社交卡片图（1200×630）
│   ├── favicon/               # 站点图标与 manifest
│   ├── katex/                 # 数学公式样式与字体
│   ├── waline/                # 评论样式
│   ├── icons/                 # Shiki 与评论用到的图标
│   └── scripts/pretty-feed-v3.xsl  # RSS 样式表
├── astro.config.ts            # 构建配置、旧地址跳转
├── uno.config.ts              # UnoCSS 配置
├── tsconfig.json
└── package.json
```

首页头像走图床链接，写在 `src/site.config.ts` 的 `theme.logo.src`，不落地成本地文件。

## 写文章

新建 `src/content/blog/<slug>/index.mdx`：

```mdx
---
title: "标题，60 字以内"
description: "摘要，160 字以内，必填"
publishDate: 2026-12-24
tags:
  - git
  - docker
---

正文。
```

`title`、`description`、`publishDate` 三个字段必填，缺一个构建就报错。这是 schema 定的，不是约定。

几个坑：

**别在 slug 里用点号。** `3.5mm` 会被 Astro 规范成 `35mm`。想要点号就接受路由变形。

**正文别裸写花括号和尖括号。** MDX 会当成 JS 表达式和 JSX 标签。泛型写 `` `List<User>` ``，JSON 示例写 `` `{"k":1}` ``。代码块里安全。

**正文开头不要再来一个 `# 标题`。** 布局已经用 frontmatter 的 `title` 渲染了 h1，重复会出现两个。

提示框用主题组件，不用 `:::` 语法：

```mdx
import { Aside } from 'astro-pure/user'

<Aside type="tip" title="提示">
  内容。
</Aside>
```

`type` 可选 `note` / `tip` / `caution` / `danger`。数学公式用 `$...$` / `$$...$$`，`katex` 样式只在上标有公式的页面加载。

## 站点配置

主要配置都在 `src/site.config.ts`：

| 配置项 | 说明 |
| - | - |
| `theme.title` / `theme.description` / `theme.author` | 站点标题、描述、作者 |
| `theme.logo.src` | 首页头像，直接用图床链接 |
| `theme.socialCard` | 默认社交卡片图，`/social-card.jpg`；文章有 `heroImage` 时优先用文章配图 |
| `theme.header.menu` | 顶部导航：博客 / 项目 / 追番 / 关于 |
| `theme.favicon` | `/favicon.ico` |
| `theme.prerender` | 保持 `true`，Pagefind 搜索依赖预渲染 |
| `integ.waline.enable` | 评论开关，当前为 `false`。主题内置的 Waline 默认指向作者服务器，要用需自建服务后改 `server` 并开启 |
| `theme.npmCDN` | 前端依赖的 CDN 前缀 |

`astro.config.ts` 里还有几处需要知道：

- `site: 'https://blog.zhaizz.top'`，`output: 'static'`，`trailingSlash: 'never'`。
- 手动注册了 `@astrojs/mdx`（`gfm: true`），否则 `.mdx` 里的表格会被当成普通段落；它必须排在 `astro-pure` 之前，`readingTimeZh()` 必须排在 `astro-pure` 之后。
- KaTeX 通过 `remark-math` + `rehype-katex` 接入。
- Shiki 定制了标题、语言标签、复制按钮、折叠、diff 与高亮标记。

## 页面说明

**关于页**在构建期请求 GitHub API 读主页仓库的 README（`Accept: application/vnd.github.html`），并把图片的 camo 地址换回原始外链。设置环境变量 `GITHUB_TOKEN` 可提高 API 限额；请求失败时回退到 `src/data/profile-readme.html` 快照，不会让构建失败。

**项目页**的 GitHub 贡献图由 `ghchart.rshah.org` 生成，构建时经 `astro:assets` 抓取并落地为静态 SVG，运行时零请求。

**追番页**读 `public/bangumi.json`，按 Bangumi 收藏状态分组，纯静态无客户端脚本。更新数据：

```bash
npm run bangumi
```

脚本默认用户 `zhaizz`，可用环境变量覆盖：`BANGUMI_USER`、`BANGUMI_API_BASE`（镜像地址）、`BANGUMI_LIMIT`、`BANGUMI_OUT`、`BANGUMI_UA`。本机直连不通时：`NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:7897 npm run bangumi`。

**归档与标签**不占导航位：归档从博客页「按年份查看全部」进入，标签从博客页侧栏「查看全部」进入。

**搜索**由 Pagefind 在构建后生成索引，RSS 与 sitemap 也都在构建期生成。

## 旧地址跳转

`astro.config.ts` 的 `redirects` 里有 89 条映射：77 篇旧文章、2 个旧目录（归到 `/blog`）、10 个旧功能页与导航地址（`/@pages/...`、`/categories`、`/study`、`/guide` 等）。

跳转是 Astro 原生 `redirects` 生成的静态 HTML（`meta refresh`），不是 HTTP 301。要真 301 得在 Cloudflare 侧配 Rules。

## 部署

推 `main` 分支，GitHub Actions 自动构建并发布到 GitHub Pages；另外每天 00:00 UTC 定时重建一次，用于刷新关于页的 GitHub README。

工作流：[.github/workflows/deploy.yml](./.github/workflows/deploy.yml)

流程：`npm ci` → `npm run bangumi`（失败不阻塞，用仓库里的 `bangumi.json`）→ `npm run build`（注入 `GITHUB_TOKEN`）→ 发布 `dist/`。

本地验证构建：

```bash
npm run build && npm run preview
```

## 技术栈

| 工具 | 版本 |
| - | - |
| [Astro](https://astro.build/) | 6.4.8 |
| [astro-theme-pure](https://astro-pure.js.org/) | 1.4.9 |
| [UnoCSS](https://unocss.dev/) | 随主题 |
| [Pagefind](https://pagefind.app/) | 随主题 |
| [Shiki](https://shiki.style/) | 随主题 |
| KaTeX | 0.16 |
| Node.js | 24 |

搜索、代码高亮、RSS、sitemap 都由主题或 Astro 集成提供，没有额外接。
