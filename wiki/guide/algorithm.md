# 阴盘排盘算法

## 概述

`qimenAlgorithm.ts` 是整个系统的核心，实现了阴盘奇门遁甲正一派的完整排盘逻辑。约 3374 行代码，涵盖从公历日期到完整九宫盘面的全部计算过程。

## 算法流程

```
公历日期时间
    ↓ ① 农历转换
农历年月日 + <GlossaryTooltip term="节气" />
    ↓ ② 确定阴阳遁与局数
阴遁/阳遁 + 第几局
    ↓ ③ 确定三元（上中下元）
    ↓ ④ 布三奇六仪
<GlossaryTooltip term="九宫" /> 天盘/地盘天干
    ↓ ⑤ 定值符值使
<GlossaryTooltip term="值符" />（当值星）+ <GlossaryTooltip term="值使" />（当值门）
    ↓ ⑥ 布九星
天盘九星随值符落宫
    ↓ ⑦ 布八门
天盘八门随值使落宫
    ↓ ⑧ 布八神
<GlossaryTooltip term="八神" /> 随值符阴遁顺布/阳遁逆布
    ↓ ⑨ 计算附加信息
<GlossaryTooltip term="驿马" />、<GlossaryTooltip term="空亡" />、<GlossaryTooltip term="长生" />状态、暗干
    ↓
完整九宫盘面
```

## 关键步骤详解

### ① 农历转换

使用 `lunar-typescript` 库将公历日期转换为农历日期，同时获取：

- 农历年月日
- <GlossaryTooltip term="天干" /> <GlossaryTooltip term="地支" />（年柱、月柱、日柱、时柱）
- <GlossaryTooltip term="节气" /> 信息

```typescript
import { Lunar } from 'lunar-typescript'
const lunar = Lunar.fromDate(date)
const yearGanZhi = lunar.getYearInGanZhi()
const monthGanZhi = lunar.getMonthInGanZhi()
const dayGanZhi = lunar.getDayInGanZhi()
const hourGanZhi = lunar.getTimeInGanZhi()
```

### ② 确定阴阳遁与局数

核心规则：
- **<GlossaryTooltip term="阳遁" />**：冬至后到夏至前，三奇六仪顺布
- **<GlossaryTooltip term="阴遁" />**：夏至后到冬至前，三奇六仪逆布

局数由 <GlossaryTooltip term="节气" /> 和三元（上元、中元、下元）共同决定。每节气对应3局，一年共18局（阳9局+阴9局）。

`jubiao` 数组存储了 72 个局数索引值，根据节气序号和日干支确定具体局数：

```typescript
const jubiao: readonly number[] = [2, 8, 5, 3, 9, 6, 8, ...]
// 索引 = 节气序号 * 3 + 元序号
// 值 → 对应 ZXJu 数组中的局名
const ZXJu: readonly string[] = ["阴9", "阴8", "阴7", "阴6", "阴5", "阴4", "阴3", "阴2", "阴1", "阳1", "阳2", "阳3", "阳4", "阳5", "阳6", "阳7", "阳8", "阳9"]
```

### ③ 布三奇六仪

根据局数，在 <GlossaryTooltip term="九宫" /> 中排布 <GlossaryTooltip term="三奇" />（乙丙丁）和 <GlossaryTooltip term="六仪" />（戊己庚辛壬癸）。

**阳遁**：从对应宫位起戊，顺布六仪、逆布三奇
**阴遁**：从对应宫位起戊，逆布六仪、顺布三奇

关键转换数组：

| 数组 | 作用 |
|------|------|
| `zhuan` | 转盘序：[0,1,8,3,4,9,2,7,6]，实现九宫顺时针旋转 |
| `fzhuan` | 飞盘序：[0,1,6,3,4,6,8,7,2,5]，实现九宫飞跳 |
| `liuyi` | 六仪序：[0,4,5,6,7,8,9,3,2,1]，戊→己→庚→辛→壬→癸 |

### ④ 定值符值使

**值符** = <GlossaryTooltip term="九星" /> 中与本时旬首对应的星
**值使** = <GlossaryTooltip term="八门" /> 中与本时旬首对应的门

旬首由时干确定（六甲旬首：甲子戊、甲戌己、甲申庚、甲午辛、甲辰壬、甲寅癸）。

### ⑤ 布九星

九星随 <GlossaryTooltip term="值符" /> 落宫，按 `zhuan` 数组顺时针旋转分布：

| 序号 | 星名 | <GlossaryTooltip term="五行" /> |
|------|------|------|
| 1 | 天蓬 | 水 |
| 2 | 天芮 | 土 |
| 3 | 天冲 | 木 |
| 4 | 天辅 | 木 |
| 5 | 天禽 | 土 |
| 6 | 天心 | 金 |
| 7 | 天柱 | 金 |
| 8 | 天任 | 土 |
| 9 | 天英 | 火 |

### ⑥ 布八门

八门随 <GlossaryTooltip term="值使" /> 落宫，按 `zhuan` 数组旋转分布：

| 序号 | 门名 | 五行 | 吉凶 |
|------|------|------|------|
| 1 | 休门 | 水 | 吉 |
| 2 | 生门 | 土 | 大吉 |
| 3 | 伤门 | 木 | 凶 |
| 4 | 杜门 | 木 | 平偏凶 |
| 5 | 景门 | 火 | 平偏吉 |
| 6 | 死门 | 土 | 大凶 |
| 7 | 惊门 | 金 | 凶 |
| 8 | 开门 | 金 | 大吉 |

### ⑦ 布八神

八神排列分两种方式：
- **阳遁**：值符→腾蛇→太阴→六合→白虎→玄武→九地→九天（逆布）
- **阴遁**：值符→九天→九地→玄武→白虎→六合→太阴→腾蛇（顺布）

### ⑧ 附加信息计算

#### 驿马

```
申子辰 → 驿马在寅
寅午戌 → 驿马在申
巳酉丑 → 驿马在亥
亥卯未 → 驿马在巳
```

#### 空亡

根据时柱天干确定本旬空亡的两个地支。

#### 长生十二神

口诀：**甲亥乙午丙戊寅，丁己在酉庚巳位，辛子壬申癸卯藏。**

阳干顺行、阴干逆行十二长生：

```
长生 → 沐浴 → 冠带 → 临官 → 帝旺 → 衰 → 病 → 死 → 墓 → 绝 → 胎 → 养
```

## 刻盘算法

`qimenKePanAlgorithm.ts` 实现了 <GlossaryTooltip term="刻盘" /> 功能，核心逻辑与主排盘算法相同，区别在于：

1. 支持按分钟级间隔（5/6/10/12/15分钟）生成多张盘
2. 可观察一个时辰内的盘面微变化
3. 独立的计算逻辑，避免与主盘互相影响

## 导出接口

主排盘函数返回完整的盘面数据结构：

```typescript
interface PaiPanResult {
  fourPillars: { year: string; month: string; day: string; hour: string }
  ju: string                    // 如 "阳3"
  isYangDun: boolean
  valueStar: string             // 值符星名
  valueDoor: string             // 值使门名
  starLocation: number          // 值符落宫
  doorLocation: number          // 值使落宫
  voidSpace: { stem: string; branches: string }  // 空亡
  horseStar: string             // 驿马
  moonElement: string           // 月令五行
  palaces: PalaceData[]         // 九宫数据
}
```
