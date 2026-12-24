# Astro 迁移 Demo（astro-theme-pure）

这是把 `docs/` 的 VitePress 博客迁移到 [astro-theme-pure](https://astro-pure.js.org) 的可运行验证版本。
**当前为 demo 分支，不影响 `main`。** 原 VitePress 站点仍在 `../docs`，未做任何改动。

## 跑起来

```bash
cd astro
npm install
npm run dev      # http://localhost:4321
npm run build    # 输出到 astro/dist
npm run preview
```

## 已验证的内容

10 篇真实文章（5 学习 + 5 指南），含 8 处容器块、长代码块、外链图床图片。

| 检查项 | 结果 |
|---|---|
| 静态构建 | ✅ 42 页，约 5 秒 |
| `astro check` 类型检查 | ✅ 0 errors |
| 文章页 / 列表 / 归档 / 标签 / 搜索 / RSS | ✅ 全部 200 |
| `:::info` → `<Aside>` | ✅ 红/蓝/黄三种样式正常 |
| 216 处外链图床图片 | ✅ 正常显示，无需下载 |
| 代码高亮 / 目录 / 上下篇 / 分享 | ✅ 正常 |
| Pagefind 中文搜索索引 | ✅ 已生成 |
| 站内死链 | ✅ 0 个 |
| 浏览器 console 错误 | ✅ 0 个 |

首页、关于、项目页已改写为真实内容，模板的 Lorem ipsum 假数据已清除。

## 关键决策

| 项 | 决定 |
|---|---|
| 分类功能 | **不做**。主题只有标签，`categories` 字段已丢弃 |
| 容器块 | 用 ASTRO 推荐的 `<Aside type>` 组件，**不兼容** `:::` 语法 |
| 评论 | **关闭**。主题默认指向作者服务器，必须自行部署 Waline/Giscus 再开 |
| 归档/清单/风险链接页 | 丢弃 |
| 追番页 | 迁移完成后重写 |

## 技术要点

### 1. 静态输出（GitHub Pages 前提）

`astro.config.ts` 已从模板默认的 `output: 'server'` + Vercel adapter
改为 `output: 'static'`，并移除 adapter 导入。

> Pagefind 搜索依赖预渲染，`site.config.ts` 里 `prerender: true` 必须保持。

### 2. frontmatter 映射

| VitePress | astro-theme-pure | 说明 |
|---|---|---|
| `title` | `title` | ≤60 字符（现有标题都符合） |
| `date` | `publishDate` | `z.coerce.date()` 能吃 `2026-5-31` 这种非补零格式 |
| — | `description` | **必填，≤160 字符**，原仓库 80 篇都缺，需自动生成 |
| `permalink` | 丢弃 | 改用文件目录名作 slug |
| `categories` | 丢弃 | 按决定不要分类 |
| `tags` | `tags` | 原样保留，自动小写去重 |

### 3. 文章改用 `.mdx`

`<Aside>` 这类组件需要 MDX 才能渲染，所以文章输出为 `src/content/blog/<slug>/index.mdx`。

**已实测确认的风险**：内容里的泛型写法会被 MDX 当 JSX 解析并直接构建失败。

```
file: src/content/blog/__mdxtest/index.mdx:8:1   →  Build failed
```

仓库里这类文本共 **90+ 处**，集中在 SpringMVC / SpringBoot 笔记：

| 文本 | 出现次数 |
|---|---|
| `<User>` | 47 |
| `<Book>` | 12 |
| `<T>` | 8 |
| `<String>` | 7 |
| `<Long>` | 7 |
| `<BangumiCollection />` | 4 |

**处理方式三选一：**

1. 这些行本来就在代码块里 → 不受影响（大多数情况）。
   实测报错的是「正文段落里裸写泛型」的情况，需逐处判断。
2. 正文里的用反引号包起来：`` `List<User>` ``
3. 不想折腾 MDX → 改回 `.md`，把 `<Aside>` 换成 VitePress 无法渲染的普通引用块，
   或自己写 remark 插件（主题作者说 remark 版 aside「not integrated」）。

> 第 1 条为主：现有 10 篇 demo 全部通过，说明代码块内的尖括号是安全的。
> 全量迁移时先跑一遍构建，报错的文件会精确指出行号。

### 4. 标题去重

布局已用 frontmatter 的 `title` 渲染 h1，正文开头的 `# 标题` 必须删掉，
否则出现两个 h1（迁移脚本已处理）。

## URL 变化（重要）

| 旧 | 新 |
|---|---|
| `/study/git` | `/blog/git` |
| `/guide/mysql_install` | `/blog/mysql_install` |

**所有线上链接都会变。** 若要保住旧 URL，需改 `src/pages/blog/[...id].astro` 读自定义 slug 字段，
或在 GitHub Pages 侧配 301。这是正式迁移必须决定的一件事。

## 迁移脚本

`scripts/migrate-demo.mjs` —— 目前只处理 `PICKS` 里手工挑的 10 篇。

正式迁移时改成遍历全部 86 篇即可，需要额外处理：

1. `<` 文本转义（MDX 解析冲突）
2. `/bangumi` permalink 重复（两个文件冲突）
3. 追番页重写
4. `@pages/` 下的 6 个功能页：archives/tags 主题自带，其余需重做

## 已完成的清理

模板自带的示例内容会污染真实站点。当前已处理：

| 项 | 处理 |
|---|---|
| `src/content/docs/`、`src/pages/docs/` | 删除（主题自己的介绍文档） |
| 首页 Lorem ipsum 区块 | 重写为真实首页（头像 + 简介 + 最近文章） |
| 关于页 Lorem ipsum | 重写为真实内容 |
| 项目页假数据 | 重写（保留 `/projects#sponsorship`，文章底部按钮依赖它） |
| `.github/`、`Dockerfile`、`compose.yml`、`eslint`/`prettier` 配置 | 删除（demo 用不到） |
| 伪友链 `links.json` | 未动，正式迁移时替换 |

> 注意：文章底部的 "Buy me a cup of coffee" 按钮链接写死在
> `node_modules/astro-pure/components/pages/Copyright.astro`，指向 `/projects#sponsorship`。
> 所以 `/projects` 页面不能删，否则每篇文章都会产生死链。

## 部署 workflow

`astro/.github/workflows/deploy.yml` 已按 GitHub Pages 静态部署写好：

- 触发分支：`astro-pure-migration`
- `working-directory: astro`，构建产物 `astro/dist`
- Node 24 + `npm ci`
- 使用 `upload-pages-artifact` + `deploy-pages`

> ⚠️ GitHub Actions 只会读取**仓库根目录**的 `.github/workflows/`。
> 这个文件现在放在 `astro/` 里，正式启用时需要把它移到 `../.github/workflows/`，
> 并注意与现有 VitePress 的 `deploy.yml` 避免冲突（两份 workflow 会抢同一个 Pages 环境）。

## 待办（正式迁移）

- [ ] 全量 86 篇转换
- [ ] `<` 字符转义扫描
- [ ] 决定 URL 策略（保留旧路径 or 接受变更 + 301）
- [ ] 部署 Waline 或换 Giscus，打开评论
- [ ] 追番页重写（读 `../docs/public/bangumi.json`，334KB）
- [ ] 改 GitHub Actions workflow 指向 `astro/dist`
- [ ] 清理模板自带的 examples：`about` 页 Lorem ipsum、`projects`、`links` 的假数据
- [ ] 验证 `blog.zhaizz.top` 自定义域名 + base 路径
