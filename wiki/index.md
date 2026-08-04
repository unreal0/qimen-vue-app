---
layout: home

hero:
  name: 奇门遁甲 Wiki
  text: 阴盘奇门遁甲正一派排盘系统
  tagline: 基于Vue 3 + TypeScript的奇门遁甲排盘与分析引擎
  actions:
    - theme: brand
      text: 架构总览
      link: /guide/architecture
    - theme: alt
      text: 排盘算法
      link: /guide/algorithm
    - theme: alt
      text: 符号体系
      link: /guide/qimen-symbols
---

## 什么是奇门遁甲？

奇门遁甲是中国古代最高层次的预测学之一，与太乙神数、六壬并称"三式"。本项目实现的是**阴盘奇门遁甲**正一派排盘系统，核心特色包括：

- **阴盘排盘**：基于 <GlossaryTooltip term="阴遁" /> / <GlossaryTooltip term="阳遁" /> 的完整排盘引擎
- **九宫布局**：<GlossaryTooltip term="九宫" /> 格内 <GlossaryTooltip term="八门" />、<GlossaryTooltip term="九星" />、<GlossaryTooltip term="八神" />、<GlossaryTooltip term="三奇" />、<GlossaryTooltip term="六仪" /> 完整呈现
- **用神象意**：<GlossaryTooltip term="用神" /> 研判引擎，覆盖婚姻、事业、财运、健康等场景
- **AI 分析**：集成 DeepSeek 等大语言模型，实现自然语言交互式分析
- **大六壬**：<GlossaryTooltip term="大六壬" /> 七层推断引擎
- **大运流年**：<GlossaryTooltip term="大运" /> / <GlossaryTooltip term="流年" /> 排盘与 <GlossaryTooltip term="十神" /> 分析

## 技术栈

| 技术 | 说明 |
|------|------|
| <GlossaryTooltip term="Vue" /> 3 | 前端框架，<GlossaryTooltip term="composition" /> API + <GlossaryTooltip term="SFC" /> |
| <GlossaryTooltip term="TypeScript" /> | 静态类型系统 |
| <GlossaryTooltip term="Vite" /> | 构建工具，<GlossaryTooltip term="ESM" /> + <GlossaryTooltip term="HMR" /> |
| <GlossaryTooltip term="Pinia" /> | 状态管理 |
| <GlossaryTooltip term="Lunar" /> | 农历/节气/干支计算库 |
| <GlossaryTooltip term="Capacitor" /> | 跨平台移动端打包 |

## 快速开始

```bash
# 开发
npm run dev

# 构建
npm run build

# 类型检查
npm run type-check

# 代码检查
npm run lint
```
