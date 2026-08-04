# 大运流年算法

## 概述

大运流年（<GlossaryTooltip term="大运" /> / <GlossaryTooltip term="流年" />）是命理学的核心内容，用于分析人生不同阶段的运势变化。

数据来源：`src/utils/dayunAlgorithm.ts`

## <GlossaryTooltip term="大运" /> 排法

### 起运规则

1. **确定顺逆**：
   - 阳年男命、阴年女命 → 顺排
   - 阴年男命、阳年女命 → 逆排
   - （阳年：年干为甲丙戊庚壬；阴年：年干为乙丁己辛癸）

2. **起运年龄**：从生日到下一个/上一个 <GlossaryTooltip term="节气" /> 的天数 ÷ 3 = 起运年龄

3. **大运排列**：从月柱开始顺/逆排，每步大运管十年

### 数据结构

```typescript
interface DaYunInfo {
  index: number        // 第几步大运
  ganzhi: string       // 干支（如"甲子"）
  startYear: number    // 起始年份
  endYear: number      // 结束年份
  startAge: number     // 起始年龄
  endAge: number       // 结束年龄
  shiShenCode: string  // <GlossaryTooltip term="十神" />代码
}
```

## <GlossaryTooltip term="流年" /> 排法

每一年对应一个天干地支，从当前大运的起始年开始逐年排列：

```typescript
interface LiuNianInfo {
  year: number        // 年份
  age: number         // 年龄
  ganzhi: string      // 干支
  shiShenCode: string // <GlossaryTooltip term="十神" />代码
}
```

## <GlossaryTooltip term="十神" /> 体系

十神是以日干为中心，分析其他天干与日干的 <GlossaryTooltip term="五行" /> 阴阳关系：

| 十神 | 关系 | 阴阳 | 含义 |
|------|------|------|------|
| 比 | 同我同阴阳 | 同 | 兄弟朋友、竞争 |
| 劫 | 同我异阴阳 | 异 | 争夺、竞争 |
| 食 | 我生同阴阳 | 同 | 才华、子女 |
| 伤 | 我生异阴阳 | 异 | 才华外露、伤害 |
| 才 | 我克同阴阳 | 同 | 偏财、意外之财 |
| 财 | 我克异阴阳 | 异 | 正财、稳定收入 |
| 杀 | 克我同阴阳 | 同 | 偏官、压力、权利 |
| 官 | 克我异阴阳 | 异 | 正官、职位、规范 |
| 枭 | 生我同阴阳 | 同 | 偏印、非正统学识 |
| 印 | 生我异阴阳 | 异 | 正印、学历、庇护 |

### 计算逻辑

```typescript
// 以日干"甲"为例
甲(木) → 丙(火)：我生 + 同阴阳 = 食神
甲(木) → 庚(金)：克我 + 同阴阳 = 七杀
甲(木) → 己(土)：我克 + 异阴阳 = 正财
```

地支也参与十神计算，取地支藏干的本气：

```typescript
const zhiCangGan: Record<string, string> = {
  '子': '癸', '丑': '己', '寅': '甲', '卯': '乙',
  '辰': '戊', '巳': '丙', '午': '丁', '未': '己',
  '申': '庚', '酉': '辛', '戌': '戊', '亥': '壬'
}
```

## 五行关系判定

```typescript
// 五行循环：木→火→土→金→水→木
const wuxingCycle = ['木', '火', '土', '金', '水']

// 返回值含义：
//  0: 同行（比劫）
//  1: 我生（食伤）
// -1: 生我（印枭）
// -2: 我克（才财）
//  2: 克我（杀官）
```

## 大运流年与本系统

在大运流年排盘中，系统会：

1. 根据出生日期和性别计算起运时间
2. 逐步排列每步大运的干支和 <GlossaryTooltip term="十神" />
3. 在每步大运内逐年排列 <GlossaryTooltip term="流年" />
4. 将十神信息与奇门遁甲盘面结合分析
