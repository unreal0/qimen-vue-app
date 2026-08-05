# 奇门遁甲排盘系统（qimen-vue-app）

> 阴盘奇门遁甲正一派排盘与分析系统 — 基于 Vue 3 + TypeScript 的全功能排盘应用，面向 AI 分析场景设计，欢迎道友完善。

## 项目简介

本项目是一个完整的奇门遁甲排盘与分析工具，支持**时盘 / 刻盘**排盘、九宫格局展示、多派奇门引擎交叉验证、大六壬推断、大运流年排盘，并集成大语言模型（LLM）实现自然语言交互式 AI 分析。

核心特色：

- **完整排盘**：基于阴遁/阳遁的时盘与刻盘排盘引擎，九宫格内完整呈现八门、九星、八神、三奇六仪、暗干
- **符号体系**：奇仪格局（81 种天盘干+地盘干组合）、四害（门迫/击刑/入墓/空亡）、马星、旺衰状态全覆盖
- **多派合断**：内置张志春、么学声、王凤麟、童坤元四派奇门引擎 + 六家聚合分析，交叉验证更可靠
- **AI 分析**：集成 DeepSeek 等大语言模型，多轮对话式解读盘局，支持快捷问题（财运/事业/婚姻/健康/学业/运势）
- **大六壬**：七层推断引擎（天地盘、四课三传、十二天将等）
- **大运流年**：大运/流年排盘与十神分析
- **真太阳时**：支持真太阳时校准与手动时差调整
- **场景选择**：内置婚姻、事业、财运、健康、学业、运势等分析场景与评分面板
- **跨端支持**：Capacitor 8 打包 Android 应用

## 界面预览

![时盘排盘界面](qimen1.PNG)

![AI 分析界面](qimen2.PNG)

## 技术栈

| 领域 | 技术 |
|------|------|
| 前端框架 | Vue 3（Composition API + `<script setup>`） |
| 语言 | TypeScript（严格模式，禁止 `any`） |
| 构建工具 | Vite 7 |
| 状态管理 | Pinia |
| 路由 | Vue Router 4 |
| 农历算法 | lunar-typescript |
| 测试 | Vitest（单元）、Playwright（E2E） |
| 代码质量 | ESLint 9 + Prettier + vue-tsc |
| 移动端 | Capacitor 8（Android） |

## 环境要求

- **Node.js**：`^20.19.0` 或 `>=22.12.0`
- **包管理器**：npm（推荐）或 pnpm / yarn

## 安装

```bash
# 克隆仓库（GitCode）
git clone https://gitcode.com/zifeiyu888/qimen-vue-app.git

# 或从 GitHub 克隆
git clone https://github.com/unreal0/qimen-vue-app.git

cd qimen-vue-app

# 安装依赖
npm install
```

## 运行

```bash
# 启动开发服务器（默认 http://localhost:5173）
npm run dev
```

## 构建与预览

```bash
# 类型检查 + 生产构建（产物输出到 dist/）
npm run build

# 仅生产构建（跳过类型检查）
npm run build-only

# 本地预览构建产物
npm run preview
```

## 代码质量检查

```bash
# 类型检查（vue-tsc）
npm run type-check

# Lint 检查并自动修复
npm run lint

# Prettier 格式化 src/
npm run format
```

## 测试

```bash
# 单元测试（Vitest）
npm run test:unit

# E2E 测试（Playwright）
npm run test:e2e
```

## Android 打包（Capacitor）

```bash
# 构建 Web 产物并同步到 Android 工程
npm run android:build

# 用 Android Studio 打开工程
npm run android:open

# 直接在设备/模拟器运行
npm run android:run
```

## 项目结构

```
├── src/
│   ├── components/          # 页面与组件
│   │   ├── QimenPaiPan.vue      # 排盘主页面（时盘/刻盘九宫格）
│   │   ├── AiAnalysisPage.vue   # AI 分析页
│   │   ├── SettingsPage.vue     # 设置页（含 AI 配置）
│   │   ├── DualMethodToggle.vue # 时盘/刻盘双法切换
│   │   ├── ScenarioSelector.vue # 场景选择
│   │   ├── ScorePanel.vue       # 评分面板
│   │   └── ScoringHelpPanel.vue # 评分说明
│   ├── router/               # 路由配置
│   ├── stores/               # Pinia 状态
│   └── utils/                # 核心算法
│       ├── qimenAlgorithm.ts       # 排盘算法
│       ├── qimenKePanAlgorithm.ts  # 刻盘算法
│       ├── qimenPatterns.ts        # 奇仪格局（81 格局）
│       ├── qimenYongShenAnalyzer.ts# 用神分析
│       ├── zhangZhichunEngine.ts   # 张志春派引擎
│       ├── yaoXueShengEngine.ts    # 么学声派引擎
│       ├── wangFenglinEngine.ts    # 王凤麟派引擎
│       ├── tongKunYuanEngine.ts    # 童坤元派引擎
│       ├── sixFamilyAggregator.ts  # 六家聚合分析
│       ├── liurenAnalyzer.ts       # 大六壬分析
│       ├── dayunAlgorithm.ts       # 大运算法
│       ├── scoringSystem.ts        # 评分系统
│       └── knowledge/              # 内置知识库
├── wiki/                    # VitePress 知识库文档
├── docs/                    # 分析文档与案例
└── android/                 # Capacitor Android 工程
```

## 文档

- **Wiki 知识库**（VitePress）：`wiki/` 目录，涵盖架构、排盘算法、符号体系、用神、大六壬、大运等专题
- **功能变更记录**：`FEATURE_LOG.md`
- **实现与验证报告**：`IMPLEMENTATION_SUMMARY.md`

## 路由

| 路径 | 页面 | 说明 |
|------|------|------|
| `/` | QimenPaiPan | 排盘主页面 |
| `/ai-analysis` | AiAnalysisPage | AI 分析 |
| `/settings` | SettingsPage | 设置 |

## 赞助支持

如果喜欢这个项目，欢迎赞助作者，也欢迎提出建议！

<div align="center">

| 微信收款码 | 微信收款码 | 个人微信 |
| :--------: | :--------: | :------: |
| ![微信收款码1](微信图片_20260805162802_294_145.png) | ![微信收款码2](微信图片_20260805162803_295_145.jpg) | ![个人微信](微信图片_20260805165344_296_145.png) |

</div>

## 许可证

本项目采用 [GNU General Public License v3.0](LICENSE)（GPL-3.0）开源许可，允许自由使用、修改与分发，但衍生作品必须同样以 GPL-3.0 协议开源。详细条款见 [LICENSE](LICENSE) 文件。
