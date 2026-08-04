/**
 * 幺学声·应期四法 分析引擎
 *
 * 核心原则 — 四条应期判定法则:
 * ① 旬空填实 — 空亡之地支被值日地支填实，事件发生
 * ② 冲墓开库 — 冲开墓库之支，事物由隐转显
 * ③ 马星动应 — 马星所临之支被冲或值日，事物加速
 * ④ 生克数定 — 宫含数被年/月/日/时引动
 *
 * 输出：当前时间点的应期能量评估 + 未来脉冲窗口
 */

import { lookupPattern } from './qimenPatterns'
import {
  patternLevelToScore, getPatternCategory,
  DOOR_JIXIONG, DOOR_INTERACTION_MODIFIER,
  tianGanToElement, getFiveElementRelation,
} from './scoringSystem'
import type { FamilyVerdict, FamilyId } from './analysisTypes'

/** 四法各自评分 */
export interface YingQiMethodScore {
  method: string          // 旬空填实 / 冲墓开库 / 马星动应 / 生克数定
  weight: number          // 在最终评分中的权重
  score: number           // 0-100
  detail: string
}

/** 脉冲窗口 */
export interface PulseWindow {
  day: string
  reason: string
  strength: number        // 0-10
}

const BRANCH_CYCLE = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

/** 地支六冲 */
const SIX_CHONG: Record<string, string> = {
  '子': '午', '午': '子', '丑': '未', '未': '丑',
  '寅': '申', '申': '寅', '卯': '酉', '酉': '卯',
  '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳',
}

/** 地支六合 */
const SIX_HE: Record<string, string> = {
  '子': '丑', '丑': '子', '寅': '亥', '亥': '寅',
  '卯': '戌', '戌': '卯', '辰': '酉', '酉': '辰',
  '巳': '申', '申': '巳', '午': '未', '未': '午',
}

/** 地支五行 */
const ZHI_ELEMENT: Record<string, string> = {
  '子': '水', '丑': '土', '寅': '木', '卯': '木',
  '辰': '土', '巳': '火', '午': '火', '未': '土',
  '申': '金', '酉': '金', '戌': '土', '亥': '水',
}

/** 各宫所含数（洛书数） */
const GONG_NUMBERS: Record<string, number[]> = {
  '坎宫': [1, 6], '坤宫': [2, 5, 8, 10], '震宫': [3, 4, 8],
  '巽宫': [4, 5, 3, 8], '乾宫': [6, 1, 4, 9], '兑宫': [7, 2, 4, 9],
  '艮宫': [8, 5, 7, 10], '离宫': [9, 3, 2, 7], '中宫': [5, 10],
}

/**
 * 幺学声法完整分析
 *
 * @param palaces 宫位数据
 * @param voidBranches 空亡地支 (如 "申酉")
 * @param horseStar 马星地支 (如 "寅")
 * @param fourPillars 四柱
 * @param target 分析目标
 */
export function yaoXueShengAnalysis(
  palaces: Array<{
    name: string; element: string; shen: string
    tianGan: string[]; xing: string; diGan: string[]
    men: string; anGan: string
    specialStatus: string[]; jixingStatus: string[]
    rumuStatus: string[]; xingjiamuStatus: string[]
  }>,
  voidBranches: string,
  horseStar: string,
  fourPillars: { year: string; month: string; day: string; hour: string },
  target: string,
): FamilyVerdict {
  const dayZhi = fourPillars.day ? fourPillars.day.charAt(1) : ''
  const hourZhi = fourPillars.hour ? fourPillars.hour.charAt(1) : ''
  const monthZhi = fourPillars.month ? fourPillars.month.charAt(1) : ''
  const yearZhi = fourPillars.year ? fourPillars.year.charAt(1) : ''

  // ——— 1. 旬空填实 ———
  let kongWangScore = 50
  const kongWangDetails: string[] = []
  const voidZhiList = voidBranches.split('').filter(z => BRANCH_CYCLE.includes(z))

  if (voidZhiList.length > 0) {
    const filledBy = [dayZhi, hourZhi, monthZhi, yearZhi].filter(z =>
      voidZhiList.includes(z),
    )
    if (filledBy.length > 0) {
      kongWangScore = 80 + filledBy.length * 5
      kongWangDetails.push(`空亡${voidZhiList.join('')}被${filledBy.join('')}填实，应期已启动`)
    } else {
      // 看何时填实
      const dayIdx = BRANCH_CYCLE.indexOf(dayZhi)
      const voidIdx = voidZhiList.map(v => BRANCH_CYCLE.indexOf(v))
      const daysToFill = voidIdx.map(vi => {
        const diff = (vi - dayIdx + 12) % 12
        return diff === 0 ? 12 : diff
      })
      const nearest = Math.min(...daysToFill)
      kongWangScore = Math.max(30, 60 - nearest * 3)
      kongWangDetails.push(`空亡${voidZhiList.join('')}尚未填实，距最近填实还有约${nearest}日`)
    }
  } else {
    kongWangDetails.push('无空亡，无需填实')
  }

  // ——— 2. 冲墓开库 ———
  let chongMuScore = 50
  const chongMuDetails: string[] = []
  // 四库地支 辰(水库) 戌(火库) 丑(金库) 未(木库) 加 墓库
  const KU_ZHI = ['辰', '戌', '丑', '未']
  const currentZhi = [yearZhi, monthZhi, dayZhi, hourZhi].filter(Boolean)

  // 找出空亡对应的宫，看是否在墓
  const voidPalaces = palaces.filter(p =>
    p.specialStatus.includes('空亡') || p.specialStatus.includes('空'),
  )
  if (voidPalaces.length > 0) {
    const kuHit = voidPalaces.filter(p => KU_ZHI.includes(p.element === '水' ? '辰' : p.element === '火' ? '戌' : p.element === '金' ? '丑' : '未'))
    if (kuHit.length > 0) {
      // 检查是否有冲库的日支
      for (const kp of kuHit) {
        const kuZhi = kp.element === '水' ? '辰' : kp.element === '火' ? '戌' : kp.element === '金' ? '丑' : '未'
        const chongZhi = SIX_CHONG[kuZhi]
        if (chongZhi && currentZhi.includes(chongZhi)) {
          chongMuScore += 20
          chongMuDetails.push(`${kp.name}逢冲日${chongZhi}冲${kuZhi}，墓库被冲开，能量释放`)
        } else {
          chongMuDetails.push(`${kp.name}入${kuZhi}库，需${SIX_CHONG[kuZhi]}日来冲开`)
        }
      }
    } else {
      chongMuDetails.push('无入墓之宫，冲墓条件不显')
    }
  } else {
    chongMuDetails.push('无空亡宫，冲墓不适用')
  }
  chongMuScore = Math.max(0, Math.min(100, chongMuScore))

  // ——— 3. 马星动应 ———
  let maXingScore = 50
  const maXingDetails: string[] = []
  if (horseStar) {
    const hs = horseStar.slice(0, 2)
    const maPalace = palaces.find(p => {
      const zhiGong: Record<string, string> = { '子': '坎宫', '寅': '艮宫', '卯': '震宫', '巳': '巽宫', '午': '离宫', '申': '坤宫', '酉': '兑宫', '亥': '乾宫' }
      return Object.entries(zhiGong).some(([z, g]) => g === p.name && z === hs)
    })
    if (maPalace) {
      // 马星被冲或值日
      const chongMa = SIX_CHONG[hs]
      const heMa = SIX_HE[hs]
      if (currentZhi.includes(hs)) {
        maXingScore = 90
        maXingDetails.push(`马星${hs}值日，动应最强，该宫${maPalace.name}能量爆发`)
      } else if (chongMa && currentZhi.includes(chongMa)) {
        maXingScore = 80
        maXingDetails.push(`马星${hs}被${chongMa}冲，该宫${maPalace.name}加速变动`)
      } else if (heMa && currentZhi.includes(heMa)) {
        maXingScore = 70
        maXingDetails.push(`马星${hs}与${heMa}合，该宫${maPalace.name}有暗动`)
      } else {
        maXingScore = 50
        maXingDetails.push(`马星在${maPalace.name}(${hs})，尚未被引动`)
      }
    } else {
      maXingDetails.push(`马星${hs}未临具体宫位`)
    }
  } else {
    maXingDetails.push('无马星')
  }

  // ——— 4. 生克数定 ———
  let shuScore = 50
  const shuDetails: string[] = []
  // 提取关键宫的数字
  const keyPalaces = palaces.filter(p => p.name !== '中宫')
  for (const p of keyPalaces) {
    const nums = GONG_NUMBERS[p.name] || []
    // 日/时天数是否匹配
    const dayNum = BRANCH_CYCLE.indexOf(dayZhi) + 1
    const hourNum = BRANCH_CYCLE.indexOf(hourZhi) + 1
    const matchNums = nums.filter(n => n === dayNum || n === hourNum)
    if (matchNums.length > 0) {
      shuScore += 10
      shuDetails.push(`${p.name}含数${matchNums.join(',')}被日/时${dayNum}/${hourNum}引动`)
    }
    // 格局生克数
    const tg = p.tianGan[0] || ''
    const dg = p.diGan[0] || ''
    const pattern = lookupPattern(tg, dg)
    if (pattern && (pattern.level === '大吉' || pattern.level === '大凶')) {
      const pScore = patternLevelToScore(pattern.level)
      if (pScore >= 80) shuScore += 5
      else if (pScore <= 20) shuScore -= 5
    }
  }
  shuScore = Math.max(0, Math.min(100, shuScore))

  // ——— 综合 ———
  const methods: YingQiMethodScore[] = [
    { method: '旬空填实', weight: 0.30, score: kongWangScore, detail: kongWangDetails.join('；') },
    { method: '冲墓开库', weight: 0.25, score: chongMuScore, detail: chongMuDetails.join('；') },
    { method: '马星动应', weight: 0.20, score: maXingScore, detail: maXingDetails.join('；') },
    { method: '生克数定', weight: 0.25, score: shuScore, detail: shuDetails.join('；') },
  ]

  const totalScore = Math.round(methods.reduce((s, m) => s + m.score * m.weight, 0))

  // 收集脉冲窗口
  const windows: PulseWindow[] = []
  if (voidZhiList.length > 0) {
    for (const vz of voidZhiList) {
      const daysTo = (BRANCH_CYCLE.indexOf(vz) - BRANCH_CYCLE.indexOf(dayZhi) + 12) % 12
      if (daysTo > 0 && daysTo <= 7) {
        const dayName = ['明', '后', '大后'][daysTo - 1] || `${daysTo}日`
        windows.push({ day: `${dayName}(${vz}日)`, reason: `旬空填实`, strength: Math.max(6, 10 - daysTo) })
      }
    }
  }
  if (horseStar) {
    const hs = horseStar.slice(0, 2)
    const chongMa = SIX_CHONG[hs]
    const daysToChong = chongMa ? (BRANCH_CYCLE.indexOf(chongMa) - BRANCH_CYCLE.indexOf(dayZhi) + 12) % 12 : -1
    if (daysToChong > 0 && daysToChong <= 7) {
      windows.push({ day: `${daysToChong === 1 ? '明' : daysToChong === 2 ? '后' : `${daysToChong}日`}(${chongMa}日)`, reason: `马星冲动`, strength: 8 })
    }
  }

  const positive: string[] = []
  const negative: string[] = []
  methods.forEach(m => {
    if (m.score >= 70) positive.push(`${m.method}能量充足(${m.score}分): ${m.detail}`)
    else if (m.score < 40) negative.push(`${m.method}能量不足(${m.score}分): ${m.detail}`)
  })
  if (windows.length > 0) {
    positive.push(`未来脉冲窗口: ${windows.map(w => `${w.day}(${w.reason},强度${w.strength}/10)`).join('、')}`)
  }

  const stars = totalScore >= 75 ? 4 : totalScore >= 60 ? 3 : totalScore >= 45 ? 2 : 1
  const starLevel = stars as 1 | 2 | 3 | 4 | 5

  let oneLine = ''
  if (totalScore >= 75) oneLine = `✅ 应期能量充沛，多条法则同时指向近期脉冲 (${totalScore}分)`
  else if (totalScore >= 60) oneLine = `◐ 应期信号存在，等待关键时间窗口 (${totalScore}分)`
  else if (totalScore >= 45) oneLine = `⚠ 应期信号偏弱，短期无明确脉冲 (${totalScore}分)`
  else oneLine = `❌ 应期法全面示弱，不宜行动 (${totalScore}分)`

  const details = [
    `【总分】${totalScore}/100`,
    `【四法明细】`,
    ...methods.map(m => `  ${m.method}(${Math.round(m.weight * 100)}%权重) → ${m.score}分 — ${m.detail}`),
    ...(windows.length > 0 ? [`【脉冲窗口】`, ...windows.map(w => `  ${w.day} 强度${w.strength}/10 — ${w.reason}`)] : []),
  ].join('\n')

  return {
    familyId: 'yaoXueSheng' as FamilyId,
    familyName: '幺学声',
    stars: starLevel,
    score: totalScore,
    oneLine,
    details,
    signals: { positive, negative },
    confidence: 0.78,
  }
}
