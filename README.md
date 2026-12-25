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

2026 年 12 月从 VitePress + Teek 迁到 Astro + [astro-theme-pure](https://astro-pure.js.org)。

旧链接全部保留跳转。细节见 [MIGRATION.md](./MIGRATION.md)。

## 跑起来

需要 Node 24。

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # 输出到 dist/
npm run preview    # 预览构建结果
```

`npm run build` 会先跑 `astro check`，类型错误会挡住构建。

## 项目结构

```
.
├── .github/
│   ├── assets/preview.jpg     # README 首页预览图
│   └── workflows/deploy.yml   # GitHub Pages 部署
├── src/
│   ├── content/blog/          # 文章，一篇一个目录，index.mdx
│   ├── pages/                 # 路由
│   │   ├── index.astro        # 首页
│   │   ├── blog/              # 文章列表 + 详情
│   │   ├── archives/          # 归档
│   │   ├── tags/              # 标签
│   │   ├── bangumi/           # 追番
│   │   ├── about/             # 关于
│   │   ├── projects/          # 项目
│   │   ├── search/            # Pagefind 搜索
│   │   └── rss.xml.ts         # RSS
│   ├── components/            # BaseHead、首页区块、Waline（当前关闭）
│   ├── layouts/               # 页面骨架
│   ├── plugins/               # Shiki 代码块增强、标题锚点
│   ├── site.config.ts         # 站点配置，改标题/菜单/评论都在这
│   └── content.config.ts      # 内容集合的 Zod schema
├── public/                    # 静态资源，原样拷贝
│   ├── bangumi.json           # 追番数据（156 条）
│   └── social-card.jpg        # 默认社交卡片图（1200×630）
├── scripts/                   # 迁移与校验脚本，见下文
├── astro.config.ts            # 构建配置、旧链接跳转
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

三个坑，踩过：

**别在 slug 里用点号。** `3.5mm` 会被 Astro 规范成 `35mm`。想要点号就接受路由变形。

**正文别裸写花括号和尖括号。** MDX 会当成 JS 表达式和 JSX 标签。泛型写 `` `List<User>` ``，JSON 示例写 `` `{"k":1}` ``。代码块里安全。

**正文开头不要再来一个 `# 标题`。** 布局已经用 frontmatter 的 `title` 渲染了 h1，重复会出现两个。

提示框用主题组件，不用 VitePress 的 `:::` 语法：

```mdx
import { Aside } from 'astro-pure/user'

<Aside type="tip" title="提示">
  内容。
</Aside>
```

`type` 可选 `note` / `tip` / `caution` / `danger`。

## 迁移脚本

三个脚本，都是迁移时写的，留着备用。

| 脚本 | 用途 |
| - | - |
| `scripts/migrate-all.py` | VitePress Markdown 转 MDX，处理容器块、花括号、泛型、自动链接 |
| `scripts/gen-redirects.py` | 从旧站 sitemap 生成旧 URL 到新 URL 的映射 |
| `scripts/check-coverage.py` | 核对 docs/ 下的文章是否全部迁移 |

```bash
python scripts/check-coverage.py   # 检查有无遗漏
```

跑之前先确认 `docs/` 还在。这个目录已经删了，脚本只在回滚场景下有用。

另外有 `npm run bangumi` 拉取追番数据，重新生成 `public/bangumi.json`。

## 旧链接跳转

89 条跳转，写在 `astro.config.ts` 的 `redirects` 里。79 条文章，10 条功能页。

旧站的真实地址是文件路径，不是 permalink。`cleanUrls: true` 让 VitePress 忽略了 permalink，所以 `/study/git` 一直是 404，真实地址是 `/01.学习/02.笔记/01.Git/01.git`。跳转按真实地址生成。

跳转是 Astro 原生 `redirects` 生成的静态 HTML（`meta refresh`），不是 HTTP 301。要真 301 得在 Cloudflare 侧配 Rules。

## 功能取舍

迁移时做了几个决定，都记在 [MIGRATION.md](./MIGRATION.md) 里。

**没有分类。** 主题只有标签。原来的「学习 / 指南」两个分类已并入 tags。

**评论关闭。** 主题内置 Waline，但默认指向作者的服务器。要用得自己部署一套，然后在 `src/site.config.ts` 里把 `integ.waline.enable` 改成 `true`。

**社交卡片图。** 默认用 `public/social-card.jpg`（首页首屏截图，1200×630）；带 `heroImage` 的文章仍用文章配图。

**追番页是重写的。** 读 `public/bangumi.json`，按 Bangumi 的收藏状态分组，纯静态，没有客户端 JS。

## 部署

推 `main` 分支，GitHub Actions 自动构建并发布到 GitHub Pages。

工作流：[.github/workflows/deploy.yml](./.github/workflows/deploy.yml)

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
| Node.js | 24 |

搜索、代码高亮、RSS、sitemap 都由主题或 Astro 集成提供，没有额外接。

## 回滚

迁移前的完整状态在 git tag `pre-astro-migration`。

```bash
git checkout pre-astro-migration
```

VitePress 那套配置、Teek 主题、Vue 组件都在里面。
