#!/usr/bin/env node
// 并行跑 astro check 与 astro build：两者互不依赖，串行只会白等类型检查的几秒。
// 任一子进程失败，整体以非零退出码结束，保持原先 `astro check && astro build` 的语义。
import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const astroBin = path.join(root, 'node_modules', 'astro', 'bin', 'astro.mjs')

function run(args) {
  const t0 = performance.now()
  const child = spawn(process.execPath, [astroBin, ...args], { cwd: root, stdio: 'inherit' })
  return new Promise((resolve) => {
    child.on('exit', (code, signal) =>
      resolve({ args, code: code ?? (signal ? 1 : 0), ms: performance.now() - t0 })
    )
    child.on('error', (err) => {
      console.error(err)
      resolve({ args, code: 1, ms: performance.now() - t0 })
    })
  })
}

const started = performance.now()
const results = await Promise.all([run(['check']), run(['build'])])
for (const r of results) {
  if (r.code !== 0) {
    process.exitCode = 1
    console.error(`[build] astro ${r.args.join(' ')} 失败，退出码 ${r.code}`)
  }
}
const fmt = (ms) => `${(ms / 1000).toFixed(1)}s`
console.log(
  `[build] check ${fmt(results[0].ms)} · build ${fmt(results[1].ms)} · 并行总耗时 ${fmt(performance.now() - started)}`
)
