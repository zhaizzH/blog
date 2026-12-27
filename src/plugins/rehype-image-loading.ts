import type { Root } from 'hast'
import { visit } from 'unist-util-visit'

/**
 * 文章图片默认懒加载。
 *
 * 图床响应慢时，正文里所有图片会同时发起请求并把 load 事件拖到十几秒。
 * 首图保持立即加载（通常在首屏），其余加 loading="lazy" 与 decoding="async"。
 */
export default function rehypeImageLoading() {
  return (tree: Root) => {
    let first = true
    visit(tree, 'element', (node) => {
      if (node.tagName !== 'img') return
      const props = (node.properties ??= {})
      if (props.loading) return
      if (first) {
        first = false
        props.loading = 'eager'
        props.fetchpriority = 'high'
      } else {
        props.loading = 'lazy'
        props.decoding = 'async'
      }
    })
  }
}
