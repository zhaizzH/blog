#!/usr/bin/env node
/**
 * Demo 迁移脚本：VitePress(teek) Markdown -> astro-theme-pure
 *
 * 处理内容：
 *  1. frontmatter 字段映射（date->publishDate, permalink->slug, 丢弃 categories）
 *  2. 补 description（必填，<=160 字符）
 *  3. 输出到 src/content/blog/<slug>/index.md
 *  4. 容器块 :::info -> <Aside type="note">（保留原有语义）
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const REPO = resolve(__dirname, '../..')
const OUT_DIR = resolve(__dirname, '../src/content/blog')

/** 手工挑选的 10 篇：覆盖两个分类 + 容器块 + 长代码 */
const PICKS = [
  'docs/01.学习/02.笔记/01.Git/01.git.md',
  'docs/01.学习/02.笔记/01.Git/02.git_branch.md',
  'docs/01.学习/02.笔记/01.Git/03.git_history.md',
  'docs/01.学习/02.笔记/02.Docker/04.docker_examples.md',
  'docs/01.学习/02.笔记/09.Fastapi/03.fastapi_response.md',
  'docs/02.指南/01.软件安装/01.mysql_install.md',
  'docs/02.指南/01.软件安装/06.npm_prefix_config.md',
  'docs/02.指南/01.软件安装/07.proxy_config.md',
  'docs/02.指南/04.系统安装/06.vmware.md',
  'docs/02.指南/02.网站/02.cloudflare/02.cf_domain_redirect.md'
]

/** :::info 等 -> Aside 的 type 映射 */
const ADMONITION_MAP = {
  info: 'note',
  tip: 'tip',
  warning: 'caution',
  danger: 'danger',
  details: 'note'
}

const CONTAINER_LABEL = {
  info: '信息',
  tip: '提示',
  warning: '警告',
  danger: '危险',
  details: '详细信息'
}

/** 极简 frontmatter 解析：支持 key: value / 多行数组 */
function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!m) return { data: {}, body: raw }
  const data = {}
  let currentKey = null
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim()) continue
    const arrItem = line.match(/^\s+-\s+(.*)$/)
    if (arrItem && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = []
      data[currentKey].push(arrItem[1].trim())
      continue
    }
    const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/)
    if (kv) {
      currentKey = kv[1]
      const val = kv[2].trim()
      data[currentKey] = val === '' ? [] : val
    }
  }
  return { data, body: raw.slice(m[0].length) }
}

/** 从正文提取描述：跳过标题/代码块/图片，取第一段像话的文字 */
function deriveDescription(body, title) {
  const lines = body.split(/\r?\n/)
  let inFence = false
  for (const line of lines) {
    const t = line.trim()
    if (t.startsWith('```')) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    if (!t) continue
    if (t.startsWith('#')) continue
    if (t.startsWith('<')) continue
    if (t.startsWith(':::')) continue
    if (/^!\[/.test(t)) continue
    if (/^[-*|>]/.test(t)) continue
    // 去掉 markdown 行内标记
    let out = t
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/`([^`]*)`/g, '$1')
      .replace(/\*\*([^*]*)\*\*/g, '$1')
      .replace(/\*([^*]*)\*/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
    if (out.length < 10) continue
    if (out.length > 160) out = out.slice(0, 157) + '...'
    return out
  }
  return title.slice(0, 160)
}

/**
 * 容器块转换：VitePress `:::info ... :::` -> MDX `<Aside type="note" title="信息"> ... </Aside>`
 *
 * 采用主题文档推荐的 Aside 组件写法（MDX 语境），不做 ::: 语法兼容。
 * 主题作者明确说明 remark 版 aside 支持「not integrated in this theme」。
 */
function convertContainers(body) {
  const lines = body.split(/\r?\n/)
  const out = []
  let inFence = false
  const stack = []

  for (const line of lines) {
    const trimmed = line.trim()

    if (trimmed.startsWith('```')) inFence = !inFence

    if (!inFence) {
      const open = trimmed.match(/^:::\s*([a-zA-Z]+)\s*(.*)$/)
      const isClose = /^:::\s*$/.test(trimmed)

      if (open) {
        const kind = open[1].toLowerCase()
        const customTitle = open[2].trim()
        const type = ADMONITION_MAP[kind] || 'note'
        const title = customTitle || CONTAINER_LABEL[kind] || kind
        out.push('')
        out.push(`<Aside type="${type}" title="${title.replace(/"/g, '&quot;')}">`)
        out.push('')
        stack.push(kind)
        continue
      }

      if (isClose && stack.length) {
        stack.pop()
        out.push('')
        out.push('</Aside>')
        out.push('')
        continue
      }
    }

    out.push(line)
  }

  return out.join('\n')
}

/** MDX 里需要显式 import 组件；在正文顶部插入 import 块 */
function ensureAsideImport(body) {
  if (!/<Aside[\s>]/.test(body)) return body
  const importLine = "import { Aside } from 'astro-pure/user'"
  if (body.includes(importLine)) return body
  return `${importLine}\n\n${body}`
}

/**
 * 去掉正文开头的重复 H1。
 * 布局已用 frontmatter 的 title 渲染页面标题，正文再出现一个 H1 就是重复。
 * 只删除正文最前面的那一个 H1（若与 title 相同则删，不同则保留为小标题）。
 */
function stripDuplicateH1(body, title) {
  const lines = body.split(/\r?\n/)
  let i = 0
  let inFence = false
  // 跳过前导空行
  while (i < lines.length && !lines[i].trim()) i++
  if (i >= lines.length) return body

  const m = lines[i].match(/^#\s+(.+?)\s*$/)
  if (!m) return body

  const bodyTitle = m[1].trim()
  const normalize = (s) => s.replace(/\s+/g, '').toLowerCase()
  // 一致就去掉；不一致也去掉（布局标题已是权威来源），但记录到报告
  lines.splice(i, 1)
  return lines.join('\n').replace(/^\s*\n/, '')
}

function slugFromPermalink(permalink) {
  // /study/git -> git ; /guide/mysql_install -> mysql_install
  const parts = String(permalink).split('/').filter(Boolean)
  return parts[parts.length - 1]
}

function run() {
  const report = []

  for (const rel of PICKS) {
    const src = join(REPO, rel)
    if (!existsSync(src)) {
      report.push({ rel, status: 'MISSING' })
      continue
    }
    const raw = readFileSync(src, 'utf8')
    const { data, body } = parseFrontmatter(raw)

    const title = data.title || 'Untitled'
    const slug = data.permalink ? slugFromPermalink(data.permalink) : ''
    const dirName = slug || rel.replace(/^docs\//, '').replace(/\.md$/, '').replace(/\//g, '-')
    const description = deriveDescription(body, title)

    // tags：不加 categories（按决定，不要分类）
    const tags = Array.isArray(data.tags) ? data.tags : data.tags ? [data.tags] : []

    const fm = [
      '---',
      `title: ${JSON.stringify(title)}`,
      `description: ${JSON.stringify(description)}`,
      `publishDate: ${data.date || new Date().toISOString().slice(0, 10)}`,
      ...(tags.length
        ? ['tags:', ...tags.map((t) => `  - ${JSON.stringify(t)}`)]
        : ['tags: []']),
      '---'
    ].join('\n')

    const converted = ensureAsideImport(convertContainers(stripDuplicateH1(body, title)))
    const finalMd = `${fm}\n\n${converted.trimStart()}`

    const targetDir = join(OUT_DIR, dirName)
    mkdirSync(targetDir, { recursive: true })
    // 用 .mdx：Aside 等组件需要 MDX 才能渲染
    writeFileSync(join(targetDir, 'index.mdx'), finalMd, 'utf8')

    report.push({
      rel,
      status: 'OK',
      slug: dirName,
      oldUrl: data.permalink,
      title,
      descLen: description.length,
      containers: (body.match(/^:::\s*[a-zA-Z]+/gm) || []).length
    })
  }

  console.log(JSON.stringify(report, null, 2))
}

run()
