# 架构总览

## 项目结构

```
qimen-vue-app/
├── src/
│   ├── App.vue                    # 根组件
│   ├── main.ts                    # 入口：挂载 <GlossaryTooltip term="Vue" /> 应用
│   ├── router/index.ts            # 路由配置
│   ├── stores/counter.ts          # <GlossaryTooltip term="Pinia" /> 状态
│   ├── components/
│   │   ├── QimenPaiPan.vue        # 主排盘页面（核心UI）
│   │   ├── SettingsPage.vue       # 设置页面
│   │   └── AiAnalysisPage.vue     # AI分析页面
│   └── utils/
│       ├── qimenAlgorithm.ts      # 阴盘排盘核心算法
│       ├── qimenKePanAlgorithm.ts # 刻盘算法
│       ├── qimenPatterns.ts       # 奇仪格局数据
│       ├── qimenFullAnalysis.ts   # 全盘综合分析
│       ├── qimenYongShenAnalyzer.ts # 用神象意研判引擎
│       ├── yongShenDictData.ts    # 用神象意字典数据
│       ├── palaceStateAnalyzer.ts # 宫位旺衰分析
│       ├── liurenAnalyzer.ts      # 大六壬推断引擎
│       └── dayunAlgorithm.ts      # 大运流年算法
├── capacitor.config.ts            # <GlossaryTooltip term="Capacitor" /> 配置
├── vite.config.ts                 # <GlossaryTooltip term="Vite" /> 构建配置
└── package.json
```

## 三大页面

### 1. QimenPaiPan.vue — 排盘主页

核心组件，约 7892 行，承载了完整的奇门遁甲排盘功能：

- **日期输入**：年、月、日、时、分选择，支持公历自动转农历
- **真太阳时**：基于经度修正的 <GlossaryTooltip term="真太阳时" /> 计算
- **自选局**：阴9~阴1、阳1~阳9 共18局手动选择
- **九宫格渲染**：<GlossaryTooltip term="九宫" /> 内 <GlossaryTooltip term="八门" />、<GlossaryTooltip term="九星" />、<GlossaryTooltip term="八神" />、天干、地干、<GlossaryTooltip term="长生" /> 状态完整显示
- **刻盘模式**：<GlossaryTooltip term="刻盘" /> 按时间间隔连续排盘
- **天门地户**：<GlossaryTooltip term="天门地户" /> 特殊显示
- **暗干显示**：隐藏的天干信息
- **时间流**：展示时辰内的变化趋势
- **一屏模式**：紧凑布局适配移动端

### 2. SettingsPage.vue — 设置页

三个 Tab 页签：

| Tab | 功能 |
|-----|------|
| 排盘设置 | <GlossaryTooltip term="真太阳时" />、<GlossaryTooltip term="天门地户" />、<GlossaryTooltip term="刻盘" />、<GlossaryTooltip term="长生" /> 状态、一屏显示、时间流 |
| AI 配置 | 模型选择（DeepSeek / 自定义）、<GlossaryTooltip term="API" /> 地址、密钥 |
| 提示词 | 系统提示词编辑、预设模板管理 |

### 3. AiAnalysisPage.vue — AI 分析页

与 DeepSeek 等 LLM 的交互式分析界面：

- 快捷提问（财运、事业、婚姻、健康等）
- 推理过程折叠展示
- 分析结果保存到本地历史
- 标签分类和搜索

## 数据流

```
用户输入（日期时间）
    ↓
qimenAlgorithm.ts（核心排盘）
    ↓
四柱 + 局数 + 值符值使
    ↓
┌─────────────┬──────────────┬───────────────┐
│             │              │               │
palaceState   qimenFull     qimenYongShen
Analyzer.ts   Analysis.ts   Analyzer.ts
(旺衰分析)    (综合分析)     (用神研判)
│             │              │
└─────────────┴──────────────┴───────────────┘
    ↓
QimenPaiPan.vue 渲染九宫格
    ↓
AiAnalysisPage.vue 发送至 LLM 进行自然语言分析
```

## 算法模块关系

| 模块 | 行数 | 核心职责 |
|------|------|----------|
| qimenAlgorithm.ts | ~3374 | 阴盘排盘核心：农历计算、<GlossaryTooltip term="节气" />定局、三奇六仪布盘、<GlossaryTooltip term="值符" /><GlossaryTooltip term="值使" />确定 |
| qimenKePanAlgorithm.ts | ~2038 | 刻盘算法：与核心算法类似的排盘逻辑，支持时间切片 |
| qimenPatterns.ts | ~111 | <GlossaryTooltip term="格局" />数据：81种 <GlossaryTooltip term="三奇" />+<GlossaryTooltip term="六仪" /> 组合的吉凶定义 |
| qimenFullAnalysis.ts | ~1342 | 全盘分析：宫位关系、<GlossaryTooltip term="五行" />生克、<GlossaryTooltip term="用神" />匹配、场景推断 |
| qimenYongShenAnalyzer.ts | ~580 | 用神研判：五层次第（门→仪→奇→星→神）+ 三纲法则 |
| yongShenDictData.ts | ~467 | 用神字典：<GlossaryTooltip term="八门" />、天干、<GlossaryTooltip term="九星" />、<GlossaryTooltip term="八神" />、八卦象意数据 |
| palaceStateAnalyzer.ts | ~352 | 宫位旺衰：<GlossaryTooltip term="旺衰" />计算、<GlossaryTooltip term="五行" />关系、<GlossaryTooltip term="门破" />/<GlossaryTooltip term="击刑" />/<GlossaryTooltip term="入墓" />检测 |
| liurenAnalyzer.ts | ~329 | 大六壬：天地盘→四课→三传→天将七层推断 |
| dayunAlgorithm.ts | ~180 | 大运流年：<GlossaryTooltip term="大运" />排法、<GlossaryTooltip term="十神" />计算 |
