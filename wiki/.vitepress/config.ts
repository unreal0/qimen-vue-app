import { defineConfig } from 'vitepress'
import { markdown } from './markdown'

export default defineConfig({
  title: '奇门遁甲 Wiki',
  description: '阴盘奇门遁甲正一派排盘系统知识库',
  lang: 'zh-CN',
  markdown,
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '架构', link: '/guide/architecture' },
      { text: '算法', link: '/guide/algorithm' },
      { text: '符号体系', link: '/guide/qimen-symbols' },
      { text: '格局', link: '/guide/patterns' },
      { text: '用神', link: '/guide/yongshen' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '项目概述',
          items: [
            { text: '架构总览', link: '/guide/architecture' },
          ],
        },
        {
          text: '核心算法',
          items: [
            { text: '阴盘排盘算法', link: '/guide/algorithm' },
            { text: '宫位旺衰分析', link: '/guide/palace-state' },
            { text: '大运流年', link: '/guide/dayun' },
          ],
        },
        {
          text: '符号与格局',
          items: [
            { text: '奇门符号体系', link: '/guide/qimen-symbols' },
            { text: '奇仪格局详解', link: '/guide/patterns' },
            { text: '用神象意体系', link: '/guide/yongshen' },
            { text: '大六壬推断', link: '/guide/liuren' },
          ],
        },
        {
          text: '功能模块',
          items: [
            { text: 'AI 分析引擎', link: '/guide/ai-analysis' },
            { text: 'AI 模型配置', link: '/guide/model-config' },
            { text: '全息分析思想逻辑', link: '/guide/holographic-analysis' },
          ],
        },
      ],
    },
    search: {
      provider: 'local',
    },
  },
  head: [
    ['link', { rel: 'stylesheet', href: '/glossary-tooltip.css' }],
  ],
})
