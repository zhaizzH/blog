#!/usr/bin/env node
// 替代 VitePress 时期的 vitepress-plugin-bangumi：
// 调用 Bangumi API v0 拉取全部收藏，写出与插件产物完全同构的 public/bangumi.json。
//
// 用法：
//   npm run bangumi
//   BANGUMI_USER=zhaizz npm run bangumi
// 本机直连 api.bgm.tv 不通时（Node 24+ 内置代理支持）：
//   NODE_USE_ENV_PROXY=1 HTTPS_PROXY=http://127.0.0.1:7897 npm run bangumi
// 或指定镜像：
//   BANGUMI_API_BASE="https://pr.8000150.xyz/https%3A%2F%2Fapi.bgm.tv%2Fv0" npm run bangumi

import { writeFile, rename, mkdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const userId = process.env.BANGUMI_USER || 'zhaizz'
const apiBase = (process.env.BANGUMI_API_BASE || 'https://api.bgm.tv/v0').replace(/\/$/, '')
const outFile = resolve(process.cwd(), process.env.BANGUMI_OUT || 'public/bangumi.json')
const limit = Math.min(Number(process.env.BANGUMI_LIMIT || 50), 100)
const userAgent =
  process.env.BANGUMI_UA ||
  'zhaizz-blog-bangumi/1.0 (https://github.com/zhaizzH/blog)'

const listEnv = (name) =>
  (process.env[name] || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)

const subjectTypes = listEnv('BANGUMI_SUBJECT_TYPE')
const collectionTypes = listEnv('BANGUMI_COLLECTION_TYPE')
const stList = subjectTypes.length ? subjectTypes : [undefined]
const ctList = collectionTypes.length ? collectionTypes : [undefined]

async function fetchPage(subjectType, collectionType, offset) {
  const url = new URL(`${apiBase}/users/${encodeURIComponent(userId)}/collections`)
  if (subjectType !== undefined) url.searchParams.set('subject_type', String(subjectType))
  if (collectionType !== undefined) url.searchParams.set('type', String(collectionType))
  url.searchParams.set('limit', String(limit))
  url.searchParams.set('offset', String(offset))

  const res = await fetch(url, {
    headers: { 'User-Agent': userAgent, Accept: 'application/json' }
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`API ${res.status} ${res.statusText} ${body.slice(0, 200)}`)
  }
  return res.json()
}

async function main() {
  const all = []
  for (const st of stList) {
    for (const ct of ctList) {
      let total = 0
      let offset = 0
      const first = await fetchPage(st, ct, 0)
      total = first.total ?? 0
      all.push(...(first.data ?? []))
      while (offset + limit < total) {
        offset += limit
        const page = await fetchPage(st, ct, offset)
        all.push(...(page.data ?? []))
      }
      console.log(`[bangumi] subject_type=${st ?? 'all'} type=${ct ?? 'all'}: ${total} 条`)
    }
  }

  if (!Array.isArray(all) || all.length === 0) {
    throw new Error('API 返回 0 条收藏，保留原有数据文件')
  }

  await mkdir(dirname(outFile), { recursive: true })
  const tmp = `${outFile}.tmp`
  await writeFile(tmp, JSON.stringify(all, null, 2) + '\n', 'utf8')
  await rename(tmp, outFile)
  console.log(`[bangumi] 已写入 ${outFile}（${all.length} 条）`)
}

main().catch((err) => {
  console.error(`[bangumi] 拉取失败: ${err.message}`)
  process.exit(1)
})
