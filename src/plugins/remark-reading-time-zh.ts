/**
 * 中文阅读时长。
 *
 * 主题自带的 remarkReadingTime 里 `text: `${displayed} min`` 是硬编码英文，
 * 这里复用同一套字数统计口径（CJK 按字、拉丁按词，200 字/分钟），
 * 只把展示文案换成中文。数值逻辑与主题保持一致。
 */
import { toString } from 'mdast-util-to-string'
import type { Root } from 'mdast'
import type { Plugin } from 'unified'
import { visit } from 'unist-util-visit'

// CJK 字符区间，与主题 reading-time 一致
const CJK_RANGES: Array<[number, number]> = [
  [0x4e00, 0x9fff],
  [0x3400, 0x4dbf],
  [0x20000, 0x2a6df],
  [0x2a700, 0x2b73f],
  [0x2b740, 0x2b81f],
  [0x2b820, 0x2ceaf],
  [0xf900, 0xfaff],
  [0x2f800, 0x2fa1f]
]
const CJK_PUNCTUATION = /[\u3000-\u303F\uff00-\uffef]/

function isCJK(char: string): boolean {
  const code = char.charCodeAt(0)
  return CJK_RANGES.some(([start, end]) => code >= start && code <= end)
}

function countWords(text: string): number {
  let words = 0
  let inWord = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (isCJK(char)) {
      words++
      while (i + 1 < text.length && CJK_PUNCTUATION.test(text[i + 1])) i++
      inWord = false
    } else if (/\S/.test(char)) {
      if (!inWord) {
        words++
        inWord = true
      }
    } else {
      inWord = false
    }
  }
  return words
}

export const remarkReadingTimeZh: Plugin<[], Root> =
  () =>
  (tree, { data }) => {
    const text = toString(tree)
    const words = countWords(text)
    const minutes = words / 200
    const displayed = Math.ceil(minutes)
    if (data.astro?.frontmatter) {
      data.astro.frontmatter.minutesRead = `${displayed} 分钟`
      data.astro.frontmatter.words = words
      // 标记是否含公式，决定要不要加载 KaTeX 样式（全站 0 篇有公式）
      let hasMath = false
      visit(tree, (node) => {
        if (node.type === 'math' || node.type === 'inlineMath') hasMath = true
      })
      data.astro.frontmatter.hasMath = hasMath
    }
  }

export default remarkReadingTimeZh
