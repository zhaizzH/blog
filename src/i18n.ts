/**
 * 站点文案集中管理。
 *
 * 站点默认语言是 zh-CN。这里把散落在页面里的硬编码文案收拢到一处，
 * 同时给出英文版本，方便统一修改与将来切换。
 *
 * 用法：
 *   import { t } from '@/i18n'
 *   <h1>{t.blog.title}</h1>
 */

export const messages = {
  zh: {
    author: {
      // 中文名与英文名分开，作者字段在两处会用到
      name: '宅宅宅',
      nameEn: 'zhaizz'
    },
    nav: {
      blog: '博客',
      archives: '归档',
      tags: '标签',
      bangumi: '追番',
      about: '关于'
    },
    blog: {
      title: '博客',
      description: '全部文章列表',
      noPosts: '还没有文章。',
      pageInfo: (current: number, shown: number, total: number) =>
        `第 ${current} 页 · 共 ${total} 篇，本页 ${shown} 篇`,
      viewAllByYear: '按年份查看全部 →',
      postsListLabel: '文章列表',
      prevPage: '← 上一页',
      nextPage: '下一页 →'
    },
    archives: {
      title: '归档',
      description: '按年份归档的全部文章',
      noPosts: '还没有文章。',
      postCount: (n: number) => `${n} 篇`
    },
    tags: {
      title: '标签',
      description: '按标签浏览文章',
      noTags: '还没有标签。',
      viewAll: '查看全部 →',
      postCount: (n: number) => `${n} 篇`
    },
    search: {
      title: '搜索',
      description: '搜索站内文章',
      placeholder: '搜索文章…'
    },
    bangumi: {
      title: '追番',
      description: (n: number) => `Bangumi 追番记录，共 ${n} 部`,
      total: (n: number) => `共 ${n} 部`,
      from: '数据来自',
      noCover: '无封面',
      unknownDate: '未知',
      status: {
        wish: '想看',
        done: '看过',
        doing: '在看',
        onHold: '搁置',
        dropped: '抛弃'
      },
      statusHint: {
        wish: '计划中',
        done: '已看完',
        doing: '追更中',
        onHold: '暂放',
        dropped: '弃了'
      }
    },
    about: {
      title: '关于'
    },
    projects: {
      title: '项目',
      activities: 'GitHub Activities：',
      activitiesAlt: 'GitHub 贡献图',
      intro: '这里之后会放一些自己做的小工具和开源项目。目前还在整理中。',
      sponsorship: '赞助',
      sponsorshipNote: '如果本站的内容对你有帮助，欢迎随意打赏，金额不限。你的支持是持续更新的动力。'
    },
    terms: {
      title: '站点政策'
    },
    notFound: {
      title: '页面不存在',
      description: '你访问的页面找不到了。',
      backHome: '返回首页'
    },
    common: {
      back: '返回',
      backToBlog: '返回博客',
      backToHome: '返回首页',
      postUnit: '篇',
      minuteUnit: '分钟'
    },
    ui: {
      search: '搜索',
      darkTheme: '深色主题',
      toggleLanguage: '切换语言',
      toc: '本页目录',
      author: '作者',
      publishedAt: '发布于',
      copyright: '版权',
      redirectingTo: '正在跳转至',
      redirectingFrom: '跳转自'
    }
  },

  en: {
    author: {
      name: 'zhaizz',
      nameEn: 'zhaizz'
    },
    nav: {
      blog: 'Blog',
      archives: 'Archives',
      tags: 'Tags',
      bangumi: 'Bangumi',
      about: 'About'
    },
    blog: {
      title: 'Blog',
      description: 'All posts',
      noPosts: 'No posts yet.',
      pageInfo: (current: number, shown: number, total: number) =>
        `Page ${current} · ${shown} of ${total} posts`,
      viewAllByYear: 'View all posts by years →',
      postsListLabel: 'Blog posts list',
      prevPage: '← Previous',
      nextPage: 'Next →'
    },
    archives: {
      title: 'Archives',
      description: 'All posts grouped by year',
      noPosts: 'No posts yet.',
      postCount: (n: number) => `${n} post${n > 1 ? 's' : ''}`
    },
    tags: {
      title: 'Tags',
      description: 'Browse posts by tag',
      noTags: 'No tags yet.',
      viewAll: 'View all →',
      postCount: (n: number) => `${n} post${n > 1 ? 's' : ''}`
    },
    search: {
      title: 'Search',
      description: 'Search posts',
      placeholder: 'Search posts…'
    },
    bangumi: {
      title: 'Bangumi',
      description: (n: number) => `Bangumi watchlist, ${n} titles`,
      total: (n: number) => `${n} titles`,
      from: 'Data from',
      noCover: 'No cover',
      unknownDate: 'Unknown',
      status: {
        wish: 'Wish',
        done: 'Watched',
        doing: 'Watching',
        onHold: 'On hold',
        dropped: 'Dropped'
      },
      statusHint: {
        wish: 'Planned',
        done: 'Finished',
        doing: 'In progress',
        onHold: 'Paused',
        dropped: 'Abandoned'
      }
    },
    about: {
      title: 'About'
    },
    projects: {
      title: 'Projects',
      activities: 'GitHub Activities:',
      activitiesAlt: 'GitHub contribution graph',
      intro: 'Small tools and open-source projects will live here. Still tidying up.',
      sponsorship: 'Sponsorship',
      sponsorshipNote:
        'If anything here helped you, a tip of any amount is welcome. It keeps the writing going.'
    },
    terms: {
      title: 'Site Policy'
    },
    notFound: {
      title: 'Page not found',
      description: 'The page you are looking for does not exist.',
      backHome: 'Back to home'
    },
    common: {
      back: 'Back',
      backToBlog: 'Back to blog',
      backToHome: 'Back to home',
      postUnit: 'posts',
      minuteUnit: 'min'
    },
    ui: {
      search: 'Search',
      darkTheme: 'Dark Theme',
      toggleLanguage: 'Toggle language',
      toc: 'Table of contents',
      author: 'Author',
      publishedAt: 'Published at',
      copyright: 'Copyright',
      redirectingTo: 'Redirecting to',
      redirectingFrom: 'Redirecting from'
    }
  }
} as const

export type Locale = keyof typeof messages

export const defaultLocale: Locale = 'zh'

export const t = messages[defaultLocale]
