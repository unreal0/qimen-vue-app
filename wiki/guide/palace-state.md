# 宫位旺衰分析

## 概述

宫位旺衰（<GlossaryTooltip term="旺衰" />）分析是判断符号力量强弱的核心机制。每个符号在不同时令、不同宫位下的力量差异巨大，直接影响判断结果。

数据来源：`src/utils/palaceStateAnalyzer.ts`

## <GlossaryTooltip term="旺衰" /> 五态

<GlossaryTooltip term="五行" /> 在月令影响下的五种状态：

| 状态 | 系数 | 判定规则 | 含义 |
|------|------|----------|------|
| 旺 | 2.0 | 五行当令（与月令同） | 如春季木旺 |
| 相 | 1.5 | 月令生之 | 如春季水相（水生木） |
| 休 | 0.8 | 五行生月令 | 如春季火休（木生火） |
| 囚 | 0.7 | 月令克之 | 如春季金囚（金克木→木当令反克金） |
| 死 | 0.5 | 五行克月令被反制 | 如春季土死（木克土） |

### 判定逻辑

```typescript
function getWangShuai(element: string, moonElement: string) {
  if (element === moonElement) return { state: '旺', coefficient: 2.0 }
  if (月令生之) return { state: '相', coefficient: 1.5 }
  if (五行生月令) return { state: '休', coefficient: 0.8 }
  if (月令克之) return { state: '囚', coefficient: 0.7 }
  return { state: '死', coefficient: 0.5 }
}
```

### 月令五行

| 月份 | 地支 | 月令五行 |
|------|------|----------|
| 正月 | 寅 | 木 |
| 二月 | 卯 | 木 |
| 三月 | 辰 | 土 |
| 四月 | 巳 | 火 |
| 五月 | 午 | 火 |
| 六月 | 未 | 土 |
| 七月 | 申 | 金 |
| 八月 | 酉 | 金 |
| 九月 | 戌 | 土 |
| 十月 | 亥 | 水 |
| 十一月 | 子 | 水 |
| 十二月 | 丑 | 土 |

## <GlossaryTooltip term="五行" /> 关系

### <GlossaryTooltip term="相生" />

```
木 → 火 → 土 → 金 → 水 → 木
```

生者减弱，被生者增强。

### <GlossaryTooltip term="相克" />

```
木 → 土 → 水 → 火 → 金 → 木
```

克者制约，被克者受损。

### <GlossaryTooltip term="比和" />

双方五行相同，主势均力敌、互相帮助。

## 符号五行映射

### <GlossaryTooltip term="天干" /> 五行

| 天干 | <GlossaryTooltip term="五行" /> |
|------|------|
| 甲、乙 | 木 |
| 丙、丁 | 火 |
| 戊、己 | 土 |
| 庚、辛 | 金 |
| 壬、癸 | 水 |

### <GlossaryTooltip term="九星" /> 五行

| 星 | <GlossaryTooltip term="五行" /> |
|----|------|
| 蓬 | 水 |
| 芮 | 土 |
| 冲 | 木 |
| 辅 | 木 |
| 禽 | 土 |
| 心 | 金 |
| 柱 | 金 |
| 任 | 土 |
| 英 | 火 |

### <GlossaryTooltip term="八门" /> 五行

| 门 | <GlossaryTooltip term="五行" /> |
|----|------|
| 休 | 水 |
| 生 | 土 |
| 伤 | 木 |
| 杜 | 木 |
| 景 | 火 |
| 死 | 土 |
| 惊 | 金 |
| 开 | 金 |

### 宫位五行

| 宫 | <GlossaryTooltip term="五行" /> |
|----|------|
| 坎宫 | 水 |
| 坤宫 | 土 |
| 震宫 | 木 |
| 巽宫 | 木 |
| 中宫 | 土 |
| 乾宫 | 金 |
| 兑宫 | 金 |
| 艮宫 | 土 |
| 离宫 | 火 |

## 特殊状态检测

### <GlossaryTooltip term="门破" />

当八门五行被落宫五行所克时：

```
休门(水) 落 坤宫(土) → 土克水 → 门破
开门(金) 落 离宫(火) → 火克金 → 门破
```

门破时该门力量大减，吉门变凶。

### <GlossaryTooltip term="击刑" />

符号落入与自身地支相刑的宫位：

```
子刑卯、卯刑子（无礼之刑）
寅刑巳、巳刑申、申刑寅（无恩之刑）
丑刑戌、戌刑未、未刑丑（恃势之刑）
辰刑辰、午刑午、酉刑酉、亥刑亥（自刑）
```

### <GlossaryTooltip term="入墓" />

天干落入其墓库之宫：

| 天干 | 墓库 |
|------|------|
| 甲/乙 | 未 |
| 丙/丁 | 戌 |
| 戊/己 | 戌 |
| 庚/辛 | 丑 |
| 壬/癸 | 辰 |

### <GlossaryTooltip term="空亡" />

时柱所在旬中没有天干配对的两个地支，空亡之宫力量减半。

## 分析输出

`PalaceAnalysis` 结构包含：

```typescript
interface PalaceAnalysis {
  palaceName: string          // 宫名
  palaceElement: string       // 宫位五行
  moonOrder: string           // 月令
  moonElement: string         // 月令五行
  symbols: SymbolState[]      // 各符号旺衰状态
  relationships: {            // 五行关系
    type: string
    description: string
    result: string
  }[]
  riGanRelations: RiShiRelation[]   // 日干关系
  shiGanRelations: RiShiRelation[]  // 时干关系
  specialStates: string[]           // 特殊状态
  jixingStates: string[]            // 击刑状态
  rumuStates: string[]              // 入墓状态
  xingjiamuStates: string[]         // 星加墓状态
  changshengStates: {               // 长生状态
    type: string
    gan: string
    state: string
  }[]
}
```
