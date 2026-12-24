import { rehypeHeadingIds } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import AstroPureIntegration from 'astro-pure'
import { defineConfig, fontProviders, svgoOptimizer } from 'astro/config'
import rehypeKatex from 'rehype-katex'
import remarkMath from 'remark-math'

import readingTimeZh from './src/integrations/reading-time-zh'

// Local integrations
import rehypeAutolinkHeadings from './src/plugins/rehype-auto-link-headings.ts'
// Shiki
import {
  addCollapse,
  addCopyButton,
  addLanguage,
  addTitle,
  updateStyle
} from './src/plugins/shiki-custom-transformers.ts'
import {
  transformerNotationDiff,
  transformerNotationHighlight,
  transformerRemoveNotationEscape
} from './src/plugins/shiki-official/transformers.ts'
import config from './src/site.config.ts'

// https://astro.build/config
export default defineConfig({
  // [Basic]
  site: 'https://blog.zhaizz.top',
  // Deploy to a sub path
  // https://astro-pure.js.org/docs/setup/deployment#platform-with-base-path
  // base: '/astro-pure/',
  trailingSlash: 'never',
  // 旧站功能页跳转。旧站因 cleanUrls 忽略了 permalink，
  // 导航链接（/archives 等）本就 404，真实地址是 @pages 下的文件路径。
  // 这里用 Astro 原生 redirects 生成静态跳转页，同时兼容旧导航链接。
  redirects: {
    // === 旧文章 URL 跳转（旧站 cleanUrls 忽略了 permalink，真实地址是源文件路径）===
    '/01.学习/02.笔记/01.Git/01.git': '/blog/git',
    '/01.学习/02.笔记/01.Git/02.git_branch': '/blog/git_branch',
    '/01.学习/02.笔记/01.Git/03.git_history': '/blog/git_history',
    '/01.学习/02.笔记/01.Git/04.git_advanced': '/blog/git_advanced',
    '/01.学习/02.笔记/01.Git/05.git_tips': '/blog/git_tips',
    '/01.学习/02.笔记/02.Docker/01.docker': '/blog/docker',
    '/01.学习/02.笔记/02.Docker/02.docker_image': '/blog/docker_image',
    '/01.学习/02.笔记/02.Docker/03.docker_compose': '/blog/docker_compose',
    '/01.学习/02.笔记/02.Docker/04.docker_examples': '/blog/docker_examples',
    '/01.学习/02.笔记/03.Maven/01.maven': '/blog/maven',
    '/01.学习/02.笔记/03.Maven/02.maven_dependency': '/blog/maven_dependency',
    '/01.学习/02.笔记/03.Maven/03.maven_module': '/blog/maven_module',
    '/01.学习/02.笔记/03.Maven/04.maven_advanced': '/blog/maven_advanced',
    '/01.学习/02.笔记/04.Spring/01.spring_base': '/blog/spring',
    '/01.学习/02.笔记/04.Spring/02.spring_bean': '/blog/spring_bean',
    '/01.学习/02.笔记/04.Spring/03.spring_annotation': '/blog/spring_annotation',
    '/01.学习/02.笔记/04.Spring/04.spring_aop': '/blog/spring_aop',
    '/01.学习/02.笔记/04.Spring/05.spring_transaction': '/blog/spring_transaction',
    '/01.学习/02.笔记/05.SpringMVC/01.springmvc_base': '/blog/springmvc_base',
    '/01.学习/02.笔记/05.SpringMVC/02.springmvc_request': '/blog/springmvc_request',
    '/01.学习/02.笔记/05.SpringMVC/03.springmvc_rest': '/blog/springmvc_rest',
    '/01.学习/02.笔记/05.SpringMVC/04.springmvc_ssm': '/blog/springmvc_ssm',
    '/01.学习/02.笔记/05.SpringMVC/05.springmvc_result': '/blog/springmvc_result',
    '/01.学习/02.笔记/05.SpringMVC/06.springmvc_interceptor': '/blog/springmvc_interceptor',
    '/01.学习/02.笔记/05.SpringMVC/07.springmvc_front_back': '/blog/springmvc_front_back',
    '/01.学习/02.笔记/06.SpringBoot/01.springboot_base': '/blog/springboot_base',
    '/01.学习/02.笔记/06.SpringBoot/02.springboot_config': '/blog/springboot_config',
    '/01.学习/02.笔记/06.SpringBoot/03.springboot_test': '/blog/springboot_test',
    '/01.学习/02.笔记/06.SpringBoot/04.springboot_mybatis': '/blog/springboot_mybatis',
    '/01.学习/02.笔记/06.SpringBoot/05.springboot_ssm': '/blog/springboot_ssm',
    '/01.学习/02.笔记/07.SpringSecurity/01.springsecurity_base': '/blog/springsecurity_base',
    '/01.学习/02.笔记/07.SpringSecurity/02.springsecurity_authentication': '/blog/springsecurity_authentication',
    '/01.学习/02.笔记/07.SpringSecurity/03.springsecurity_jwt_token': '/blog/springsecurity_jwt',
    '/01.学习/02.笔记/07.SpringSecurity/04.springsecurity_authorization': '/blog/springsecurity_authorization',
    '/01.学习/02.笔记/07.SpringSecurity/05.springsecurity_entity_persistence': '/blog/springsecurity_entity',
    '/01.学习/02.笔记/08.MyBatisPlus/01.mybatisplus_base': '/blog/mybatisplus_base',
    '/01.学习/02.笔记/08.MyBatisPlus/02.mybatisplus_crud': '/blog/mybatisplus_crud',
    '/01.学习/02.笔记/08.MyBatisPlus/03.mybatisplus_dql': '/blog/mybatisplus_dql',
    '/01.学习/02.笔记/08.MyBatisPlus/04.mybatisplus_dml': '/blog/mybatisplus_dml',
    '/01.学习/02.笔记/08.MyBatisPlus/05.mybatisplus_generator': '/blog/mybatisplus_generator',
    '/01.学习/02.笔记/09.Fastapi/01.fastapi_base': '/blog/fastapi_base',
    '/01.学习/02.笔记/09.Fastapi/02.fastapi_params_validation': '/blog/fastapi_params_validation',
    '/01.学习/02.笔记/09.Fastapi/03.fastapi_response': '/blog/fastapi_response',
    '/01.学习/02.笔记/09.Fastapi/04.fastapi_file_form': '/blog/fastapi_file_form',
    '/01.学习/02.笔记/09.Fastapi/05.fastapi_dependencies': '/blog/fastapi_dependencies',
    '/01.学习/02.笔记/09.Fastapi/06.fastapi_security': '/blog/fastapi_security',
    '/01.学习/02.笔记/09.Fastapi/07.fastapi_advanced': '/blog/fastapi_advanced',
    '/01.学习/03.总结/01.sky_takeout': '/blog/sky_takeout',
    '/01.学习/03.总结/02.dataloom': '/blog/dataloom',
    '/01.学习/目录': '/blog',
    '/02.指南/01.软件安装/01.mysql_install': '/blog/mysql_install',
    '/02.指南/01.软件安装/02.jetbrains_activate': '/blog/jetbrains_activate',
    '/02.指南/01.软件安装/03.vscode_claude_code_ccswitch': '/blog/vscode_claude_code_ccswitch',
    '/02.指南/01.软件安装/04.powershell_upgrade': '/blog/powershell_upgrade',
    '/02.指南/01.软件安装/05.vscode_console_encoding': '/blog/vscode_console_encoding',
    '/02.指南/01.软件安装/06.npm_prefix_config': '/blog/npm_prefix_config',
    '/02.指南/01.软件安装/07.proxy_config': '/blog/proxy_config',
    '/02.指南/01.软件安装/08.frp_minecraft': '/blog/frp_minecraft',
    '/02.指南/02.网站/01.vitepress/01.github_page_custom_domain': '/blog/github_page_custom_domain',
    '/02.指南/02.网站/01.vitepress/02.vitepress_rss_config': '/blog/vitepress_rss_config',
    '/02.指南/02.网站/01.vitepress/03.vitepress_plugin_bangumi': '/blog/vitepress_plugin_bangumi',
    '/02.指南/02.网站/02.cloudflare/01.cf_ip_opt': '/blog/cf_ip_opt',
    '/02.指南/02.网站/02.cloudflare/02.cf_domain_redirect': '/blog/cf_domain_redirect',
    '/02.指南/02.网站/02.cloudflare/03.cf_ip_query': '/blog/cf_ip_query',
    '/02.指南/03.ai/01.karpathy_claude_code_guide': '/blog/karpathy_claude_code_guide',
    '/02.指南/03.ai/02.hermes_deploy': '/blog/hermes_deploy',
    '/02.指南/03.ai/03.magpie_gateway': '/blog/magpie_gateway',
    '/02.指南/04.系统安装/01.wintogo': '/blog/wintogo',
    '/02.指南/04.系统安装/02.linuxtogo': '/blog/linuxtogo',
    '/02.指南/04.系统安装/03.win_linux_togo': '/blog/win_linux_togo',
    '/02.指南/04.系统安装/04.debian_server_setup': '/blog/debian_server_setup',
    '/02.指南/04.系统安装/05.debian_intel_gpu_driver': '/blog/debian_intel_gpu_driver',
    '/02.指南/04.系统安装/06.vmware': '/blog/vmware',
    '/02.指南/05.刷机/01.portable_wifi_flash': '/blog/portable_wifi_flash',
    '/02.指南/05.刷机/02.mix2s': '/blog/mix2s-flash',
    '/02.指南/05.刷机/03.s10_5g': '/blog/s10_5g_flash',
    '/02.指南/05.刷机/04.oneplus7pro': '/blog/oneplus7pro_flash',
    '/02.指南/06.硬件/01.3.5mm_audio_jack': '/blog/35mm_audio_jack',
    '/02.指南/目录': '/blog',
    // === 旧功能页 / 导航地址 ===
    '/@pages/archivesPage': '/archives',
    '/@pages/tagsPage': '/tags',
    '/@pages/articleOverviewPage': '/archives',
    '/@pages/bangumiPage': '/bangumi',
    '/@pages/categoriesPage': '/tags',
    '/@pages/riskLinkPage': '/',
    '/categories': '/tags',
    '/articleOverview': '/archives',
    '/study': '/blog',
    '/guide': '/blog',
  },
  // root: './my-project-directory',
  server: { host: true },
  // https://docs.astro.build/en/guides/prefetch/
  prefetch: {
    // prefetchAll: true,
    defaultStrategy: 'viewport'
  },

  // [Adapter]
  // https://docs.astro.build/en/guides/deploy/
  // Static output for GitHub Pages — pagefind search requires prerendering.
  output: 'static',
  // adapter: vercel({ imageService: true }),
  // output: 'server',
  // Local (standalone)
  // adapter: node({ mode: 'standalone' }),
  // output: 'server',

  // [Assets]
  image: {
    responsiveStyles: true,
    service: { entrypoint: 'astro/assets/services/sharp' },
    // domains: ['ghchart.rshah.org'],
    remotePatterns: [{ protocol: 'https' }]
  },
  // Enable font preloading and optimization
  // https://docs.astro.build/en/guides/fonts/
  fonts: [
    {
      provider: fontProviders.fontshare(),
      name: 'Satoshi',
      cssVariable: '--font-satoshi',
      // Default included:
      // weights: [400],
      // styles: ["normal", "italics"],
      // subsets: ["cyrillic-ext", "cyrillic", "greek-ext", "greek", "vietnamese", "latin-ext", "latin"],
      // fallbacks: ["sans-serif"],
      styles: ['normal', 'italic'],
      weights: [400, 500],
      subsets: ['latin']
    }
  ],

  // [Markdown]
  markdown: {
    // 注意：主题会整体替换 remarkPlugins，中文阅读时长插件改由
    // readingTimeZh() 集成在主题之后追加，见下方 integrations。
    remarkPlugins: [remarkMath],
    rehypePlugins: [
      [rehypeKatex, {}],
      rehypeHeadingIds,
      [
        rehypeAutolinkHeadings,
        {
          behavior: 'append',
          properties: { className: ['anchor'] },
          content: { type: 'text', value: '#' }
        }
      ]
    ],
    // https://docs.astro.build/en/guides/syntax-highlighting/
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark'
      },
      transformers: [
        // Two copies of @shikijs/types (one under node_modules
        // and another nested under @astrojs/markdown-remark → shiki).
        // Official transformers
        // @ts-ignore this happens due to multiple versions of shiki types
        transformerNotationDiff(),
        // @ts-ignore this happens due to multiple versions of shiki types
        transformerNotationHighlight(),
        // @ts-ignore this happens due to multiple versions of shiki types
        transformerRemoveNotationEscape(),
        // Custom transformers
        // @ts-ignore this happens due to multiple versions of shiki types
        updateStyle(),
        // @ts-ignore this happens due to multiple versions of shiki types
        addTitle(),
        // @ts-ignore this happens due to multiple versions of shiki types
        addLanguage(),
        // @ts-ignore this happens due to multiple versions of shiki types
        addCopyButton(2000), // timeout in ms
        // @ts-ignore this happens due to multiple versions of shiki types
        addCollapse(15) // max lines that needs to collapse
      ]
    }
  },

  // [Integrations]
  integrations: [
    // astro-pure will automatically add sitemap, mdx & unocss
    // sitemap(),
    // 必须显式注册：astro 6 把 markdown.gfm 标为废弃后不再写进 markdownConfig，
    // mdx 集成的 defaults.gfm 因此变成 undefined，.mdx 里的表格会被当成普通段落。
    // 主题检测到已有 @astrojs/mdx 就不再注册自己的那份，optimize 要自己带上。
    mdx({ optimize: true, gfm: true }),
    AstroPureIntegration(config),
    // 必须排在 astro-pure 之后：主题会整体替换 remarkPlugins，
    // 这个集成在它之后再追加中文阅读时长
    readingTimeZh()
  ],

  // [Experimental]
  experimental: {
    // Allow compatible editors to support intellisense features for content collection entries
    // https://docs.astro.build/en/reference/experimental-flags/content-intellisense/
    contentIntellisense: true,
    // Enable SVGO optimization for SVG assets
    // https://docs.astro.build/en/reference/experimental-flags/svg-optimization/
    svgOptimizer: svgoOptimizer(),
    // Enables pre-rendering your prefetched pages on the client in supported browsers.
    // https://docs.astro.build/en/reference/experimental-flags/client-prerender/
    clientPrerender: true,
    // https://docs.astro.build/en/reference/experimental-flags/queued-rendering/
    queuedRendering: {
      enabled: true
    }
  }
})
