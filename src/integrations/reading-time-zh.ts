/**
 * 在 astro-pure 之后追加中文阅读时长插件。
 *
 * 主题内部用 updateConfig({ markdown: { remarkPlugins } }) 整体替换插件数组，
 * 直接写在 astro.config.ts 的 markdown.remarkPlugins 里会被它覆盖掉。
 * 这里注册成排在主题后面的 integration，在它替换之后再追加，
 * 保证中文版跑在主题英文版之后，从而覆盖 frontmatter 里的 minutesRead。
 */
import type { AstroIntegration } from 'astro'

import { remarkReadingTimeZh } from '../plugins/remark-reading-time-zh'

export default function readingTimeZh(): AstroIntegration {
  return {
    name: 'reading-time-zh',
    hooks: {
      'astro:config:setup': ({ config, updateConfig }) => {
        const existing = config.markdown?.remarkPlugins ?? []
        // 去掉可能重复的自身，再追加到末尾
        const filtered = existing.filter((p) => {
          const fn = Array.isArray(p) ? p[0] : p
          return fn !== remarkReadingTimeZh
        })
        updateConfig({
          markdown: {
            remarkPlugins: [...filtered, remarkReadingTimeZh]
          }
        })
      }
    }
  }
}
