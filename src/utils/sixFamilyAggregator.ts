/**
 * 六家合断聚合调度器 + 模板输出（整合版）
 *
 * 架构：
 * 王凤麟增强版（内嵌幺学声·应期四法 → 天时纲）
 *                          （内嵌张志春·格局门宫 → 地利纲）
 *                          （内嵌童坤元·多层改善 → 人和纲）
 * + 大六壬（独立通道，通过 liurenAdapter）
 * + 基础奇门（全息四象轻度版）
 *
 * 输出三种模板：
 *    模板A (single) — 单标的六家合断
 *    模板B (comparison) — 多标的对比排名
 *    模板C (weekly) — 周推演总表
 */

import { wangFenglinSixFamilyAdapter } from './wangFenglinAdapter'
import { liurenSixFamilyAdapter } from './liurenAdapter'
import { getScenarioById, getYongShenDef } from './scenarioConfig'
import type {
  FamilyVerdict, SixFamilyResult, SixFamilyInput,
  TemplateType, StarLevel, FamilyId, MeasureMode,
} from './analysisTypes'

// ============================================================
// 辅助：分数 → 星级
// ============================================================

function scoreToStars(score: number): StarLevel {
  if (score >= 80) return 5
  if (score >= 65) return 4
  if (score >= 50) return 3
  if (score >= 35) return 2
  return 1
}

function starsToStr(stars: StarLevel): string {
  return '⭐'.repeat(stars)
}

// ============================================================
// 1. 聚合 — 共识/分歧/风险
// ============================================================

function aggregateVerdicts(verdicts: FamilyVerdict[]): {
  consensus: string[]
  disagreements: string[]
  riskAlerts: string[]
  overallStars: StarLevel
  overallScore: number
} {
  const consensus: string[] = []
  const disagreements: string[] = []
  const riskAlerts: string[] = []

  // 1. 找高共识区（≥4家同方向）
  const positiveCount = verdicts.filter(v => v.stars >= 4).length
  const negativeCount = verdicts.filter(v => v.stars <= 2).length
  const neutralCount = verdicts.filter(v => v.stars === 3).length

  if (positiveCount >= 4) {
    consensus.push(`${positiveCount}/${verdicts.length}家看多(≥4⭐)，方向高度一致`)
  } else if (negativeCount >= 4) {
    consensus.push(`${negativeCount}/${verdicts.length}家看空(≤2⭐)，风险共识明确`)
  } else if (positiveCount >= 3 && negativeCount <= 1) {
    consensus.push(`${positiveCount}/${verdicts.length}家偏多，主流看法积极`)
  } else if (negativeCount >= 3 && positiveCount <= 1) {
    consensus.push(`${negativeCount}/${verdicts.length}家偏空，需谨慎对待`)
  }

  // 2. 找分歧（分差大的家族对）
  const sorted = [...verdicts].sort((a, b) => b.score - a.score)
  const top = sorted[0]
  const bottom = sorted[sorted.length - 1]
  if (top && bottom && (top.score - bottom.score) >= 40) {
    disagreements.push(
      `最大分歧: ${top.familyName}(${top.score}分) vs ${bottom.familyName}(${bottom.score}分)，差值${top.score - bottom.score}分`,
    )
  }

  // 3. 找共识：都提到同一个宫或同一个信号
  const allPosSignals = verdicts.flatMap(v => v.signals.positive)
  const allNegSignals = verdicts.flatMap(v => v.signals.negative)

  // 统计信号高频词
  const signalFreq: Record<string, number> = {}
  for (const s of [...allPosSignals, ...allNegSignals]) {
    for (const word of ['空亡', '门破', '入墓', '击刑', '大凶', '大吉', '相生', '相克', '吉格', '凶格']) {
      if (s.includes(word)) {
        signalFreq[word] = (signalFreq[word] || 0) + 1
      }
    }
  }
  for (const [word, count] of Object.entries(signalFreq)) {
    if (count >= 3) {
      consensus.push(`${count}/${verdicts.length}家共同提及"${word}"，此为重点信号`)
    }
  }

  // 4. 风险
  if (negativeCount >= 2) {
    riskAlerts.push(`${negativeCount}家看空，综合风险偏高`)
  }
  const lowConf = verdicts.filter(v => v.confidence < 0.7)
  if (lowConf.length > 0) {
    riskAlerts.push(`${lowConf.map(v => v.familyName).join('、')}置信度偏低(<0.7)，需交叉验证`)
  }

  // 5. 综合评分
  const overallScore = Math.round(verdicts.reduce((s, v) => s + v.score, 0) / verdicts.length)
  const overallStars = scoreToStars(overallScore)

  return { consensus, disagreements, riskAlerts, overallStars, overallScore }
}

// ============================================================
// 2. 模板生成
// ============================================================

/** 模板A — 单标的六家合断表 */
function formatTemplateA(result: SixFamilyResult): string {
  const sorted = [...result.verdicts].sort((a, b) => b.stars - a.stars)
  const header = '='.repeat(60) +
    '\n' + '  六家合断分析报告 — ' + result.target +
    '\n' + '='.repeat(60)

  const summary = `\n\n【综合评级】${starsToStr(result.overallStars)} ${result.overallScore}/100`

  const tableHeader = `\n\n┌──────────┬──────┬──────┬────────────────────────────────────┐`
  const tableCol = `│ 流派     │ 星级 │ 评分 │ 一句话结论                         │`
  const tableSep  = `├──────────┼──────┼──────┼────────────────────────────────────┤`
  const tableFoot = `└──────────┴──────┴──────┴────────────────────────────────────┘`

  const rows = sorted.map(v =>
    `│ ${v.familyName.padEnd(6)} │ ${starsToStr(v.stars).padEnd(4)} │ ${String(v.score).padStart(3)} │ ${v.oneLine.padEnd(36)} │`,
  ).join(`\n${tableSep}\n`)

  const signalsSection = result.verdicts.length > 0
    ? '\n\n【共识】\n' + (result.consensus.length > 0
      ? result.consensus.map(s => `  ✅ ${s}`).join('\n')
      : '  各家判断分散，无明显共识')
    + '\n\n【分歧】\n' + (result.disagreements.length > 0
      ? result.disagreements.map(s => `  ⚠ ${s}`).join('\n')
      : '  无明显分歧')
    + '\n\n【风险】\n' + (result.riskAlerts.length > 0
      ? result.riskAlerts.map(s => `  🔴 ${s}`).join('\n')
      : '  无显著风险信号')
    : ''

  const detailSection = '\n\n【各家详细判断】\n' +
    result.verdicts.map(v =>
      `\n── ${v.familyName} (${starsToStr(v.stars)} ${v.score}分) ──` +
      `\n   ${v.oneLine}` +
      `\n   利好: ${v.signals.positive.join('; ') || '无'}` +
      `\n   利空: ${v.signals.negative.join('; ') || '无'}` +
      `\n   置信度: ${Math.round(v.confidence * 100)}%`,
    ).join('')

  const recSection = '\n\n【综合推荐】\n  ' + result.recommendation

  return header + summary + tableHeader + '\n' + tableCol + '\n' + tableSep + '\n' + rows + '\n' + tableFoot + signalsSection + detailSection + recSection
}

/** 模板B — 多标的对比排名 */
function formatTemplateB(results: SixFamilyResult[]): string {
  const header = '='.repeat(60) +
    '\n' + '  六家合断 · 多标对比排名' +
    '\n' + '='.repeat(60)

  const sorted = [...results].sort((a, b) => b.overallScore - a.overallScore)

  // 排名表
  const tableHeader = `\n\n┌──────┬──────────┬──────┬──────┬────────────────────────────────────┐`
  const tableCol  = `│ 排名 │ 目标     │ 综合 │ 评分 │ 核心特征                           │`
  const tableSep  = `├──────┼──────────┼──────┼──────┼────────────────────────────────────┤`
  const tableFoot = `└──────┴──────────┴──────┴──────┴────────────────────────────────────┘`

  const rows = sorted.map((r, i) => {
    const rankBadge = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}`
    const topConsensus = r.consensus.slice(0, 2).join('; ')
    return `│ ${rankBadge.padEnd(4)} │ ${r.target.padEnd(8)} │ ${starsToStr(r.overallStars).padEnd(4)} │ ${String(r.overallScore).padStart(3)} │ ${topConsensus.padEnd(36)} │`
  }).join(`\n${tableSep}\n`)

  // 各标的六家明细
  const detailSection = '\n\n【各标六家评分明细】\n' +
    sorted.map(r => {
      const familyScores = r.verdicts.map(v => `${v.familyName}${v.score}`).join(' / ')
      return `  ${r.target}: ${starsToStr(r.overallStars)} ${r.overallScore}分 → ${familyScores}`
    }).join('\n')

  return header + tableHeader + '\n' + tableCol + '\n' + tableSep + '\n' + rows + '\n' + tableFoot + detailSection
}

/** 模板C — 周推演总表 */
function formatTemplateC(weeklyResult: SixFamilyResult): string {
  const header = '='.repeat(60) +
    '\n' + '  六家合断 · 周推演总览' +
    '\n' + '='.repeat(60)

  const summary = `\n\n【本周基调】${starsToStr(weeklyResult.overallStars)} ${weeklyResult.overallScore}/100`

  const tableHeader = `\n\n┌──────────┬──────┬──────┬────────────────────────────────────┐`
  const tableCol  = `│ 流派     │ 评级 │ 评分 │ 推演要点                           │`
  const tableSep  = `├──────────┼──────┼──────┼────────────────────────────────────┤`
  const tableFoot = `└──────────┴──────┴──────┴────────────────────────────────────┤`

  const rows = weeklyResult.verdicts.sort((a, b) => b.score - a.score).map(v =>
    `│ ${v.familyName.padEnd(6)} │ ${starsToStr(v.stars).padEnd(4)} │ ${String(v.score).padStart(3)} │ ${v.oneLine.slice(0, 36).padEnd(36)} │`,
  ).join(`\n${tableSep}\n`)

  const consensusStr = weeklyResult.consensus.length > 0
    ? weeklyResult.consensus.map(s => `  ✅ ${s}`).join('\n')
    : '  各家无明显共识，本周方向不明确'

  const signalsStr = '\n\n【各家核心信号】\n' +
    weeklyResult.verdicts.map(v =>
      `  ${v.familyName}: ${v.signals.positive.length > 0 ? '✅' : ''}${v.signals.positive.join(' ')} ${v.signals.negative.length > 0 ? '⚠' : ''}${v.signals.negative.join(' ')}`,
    ).join('\n')

  return header + summary + tableHeader + '\n' + tableCol + '\n' + tableSep + '\n' + rows + '\n' + tableFoot +
    '\n\n【共识】\n' + consensusStr +
    '\n\n【风险】\n' + (weeklyResult.riskAlerts.length > 0
      ? weeklyResult.riskAlerts.map(s => `  🔴 ${s}`).join('\n')
      : '  无显著风险信号') +
    signalsStr +
    '\n\n【综合建议】\n  ' + weeklyResult.recommendation
}

// ============================================================
// 3. 主入口 — 六家合断完整分析
// ============================================================

/**
 * 运行六家合断分析
 *
 * @param input     六家合断输入（含宫位数据）
 * @param target    目标标识（如股票代码 "300600" 或场景名）
 * @param template  模板类型: 'single' | 'comparison' | 'weekly'
 * @returns         SixFamilyResult 含聚合结果 + 格式化的字符串报告
 */
export function sixFamilyJointAnalysis(
  input: SixFamilyInput,
  target: string,
  template: TemplateType = 'single',
): SixFamilyResult {
  const verdicts: FamilyVerdict[] = []
  const { palaces, fourPillars, moonElement } = input
  const scenarioIds = input.scenarioIds ?? ['stock']

  // ——— 对每个选中的场景分别运行王凤麟增强版 ———
  const usedScenarios = scenarioIds.length > 0 ? scenarioIds : ['stock']
  for (const sid of usedScenarios) {
    const singleInput: SixFamilyInput = { ...input, scenarioIds: [sid] }
    try {
      const v = wangFenglinSixFamilyAdapter(singleInput, target)
      // 用场景名标记区分
      const sc = getScenarioById(sid)
      const tag = sc ? `${sc.icon}${sc.label}` : sid
      verdicts.push({
        ...v,
        familyName: `王凤麟·${tag}`,
        oneLine: `【${tag}】${v.oneLine}`,
      })
    } catch (e) {
      const sc = getScenarioById(sid)
      const tag = sc ? `${sc.icon}${sc.label}` : sid
      verdicts.push({
        familyId: 'wangFenglin' as FamilyId,
        familyName: `王凤麟·${tag}`,
        stars: 1,
        score: 0,
        oneLine: `【${tag}】分析异常: ${(e as Error).message}`,
        details: '',
        signals: { positive: [], negative: ['王凤麟引擎异常'] },
        confidence: 0,
      })
    }
  }

  // ——— 2. 大六壬（一次，接收全量场景列表） ———
  try {
    const v = liurenSixFamilyAdapter(input, target)
    verdicts.push(v)
  } catch (e) {
    verdicts.push({
      familyId: 'liuren' as FamilyId,
      familyName: '大六壬',
      stars: 1,
      score: 0,
      oneLine: `分析异常: ${(e as Error).message}`,
      details: '',
      signals: { positive: [], negative: ['六壬引擎异常'] },
      confidence: 0,
    })
  }

  // ——— 3. 基础奇门（每个场景按用神宫聚焦评分一次） ———
  for (const sid of usedScenarios) {
    try {
      const singleInput: SixFamilyInput = { ...input, scenarioIds: [sid] }
      const focusPalace = findFocusPalace([sid], input.measureMode, palaces, fourPillars)
      const qmScore = simpleQimenScore(palaces, moonElement, fourPillars, focusPalace)
      const sc = getScenarioById(sid)
      const tag = sc ? `${sc.icon}${sc.label}` : sid
      verdicts.push({
        familyId: 'qimen' as FamilyId,
        familyName: `奇门·${tag}`,
        stars: scoreToStars(qmScore.score),
        score: qmScore.score,
        oneLine: `【${tag}】${qmScore.oneLine}`,
        details: qmScore.details,
        signals: qmScore.signals,
        confidence: 0.80,
      })
    } catch (e) {
      const sc = getScenarioById(sid)
      const tag = sc ? `${sc.icon}${sc.label}` : sid
      verdicts.push({
        familyId: 'qimen' as FamilyId,
        familyName: `奇门·${tag}`,
        stars: 1,
        score: 0,
        oneLine: `【${tag}】分析异常: ${(e as Error).message}`,
        details: '',
        signals: { positive: [], negative: ['基础奇门异常'] },
        confidence: 0,
      })
    }
  }

  // ——— 聚合 ———
  const ranked = [...verdicts].sort((a, b) => b.stars - a.stars)
  const { consensus, disagreements, riskAlerts, overallStars, overallScore } = aggregateVerdicts(verdicts)

  // 综合推荐
  let recommendation = ''
  if (overallStars >= 4) {
    recommendation = `六家合断综合${starsToStr(overallStars)}(${overallScore}分)，多数流派看多，可在控制仓位的前提下积极参与。`
    if (consensus.length > 0) recommendation += ` 共识: ${consensus[0]}`
  } else if (overallStars === 3) {
    recommendation = `六家合断综合${starsToStr(overallStars)}(${overallScore}分)，方向不明确，建议等待更清晰信号再行动。`
    if (disagreements.length > 0) recommendation += ` 注意: ${disagreements[0]}`
  } else {
    recommendation = `六家合断综合${starsToStr(overallStars)}(${overallScore}分)，多数流派偏空，多看少动，不宜进场。`
    if (riskAlerts.length > 0) recommendation += ` 风险: ${riskAlerts[0]}`
  }

  const result: SixFamilyResult = {
    target,
    templateType: template,
    verdicts,
    ranked,
    overallStars,
    overallScore,
    consensus,
    disagreements,
    riskAlerts,
    recommendation,
  }

  result.text = formatResult(result, template)
  return result
}

// ============================================================
// 辅助：根据场景列表查找用神宫
// ============================================================

const GAN_SET = '甲乙丙丁戊己庚辛壬癸'

/** 基于第一个场景的用神定义，找到对应的聚焦宫名 */
function findFocusPalace(
  scenarioIds: string[] | undefined,
  measureMode: MeasureMode | undefined,
  palaces: SixFamilyInput['palaces'],
  fourPillars: SixFamilyInput['fourPillars'],
): string | null {
  const sid = scenarioIds?.[0] || 'stock'
  const mode = measureMode || 'self'
  const scenario = getScenarioById(sid)
  if (!scenario) return null
  const yongShenDef = getYongShenDef(scenario, mode as MeasureMode)
  const riG = fourPillars.day ? fourPillars.day.charAt(0) : ''
  const shiG = fourPillars.hour ? fourPillars.hour.charAt(0) : ''

  for (const ys of yongShenDef.primary) {
    if (ys === '日干' && riG) {
      for (const p of palaces) {
        if (p.tianGan.includes(riG) || p.diGan.includes(riG)) return p.name
      }
    } else if (ys === '时干' && shiG) {
      for (const p of palaces) {
        if (p.tianGan.includes(shiG) || p.diGan.includes(shiG)) return p.name
      }
    } else if (ys.endsWith('门')) {
      const menName = ys.replace('门', '')
      for (const p of palaces) {
        if (p.men === menName) return p.name
      }
    } else if (GAN_SET.includes(ys)) {
      for (const p of palaces) {
        if (p.tianGan.includes(ys) || p.diGan.includes(ys)) return p.name
      }
    }
  }
  return null
}

/** 获取场景中文标签列表 */
function getScenarioLabels(scenarioIds: string[] | undefined): string {
  if (!scenarioIds || scenarioIds.length === 0) return '通用分析'
  const labels = scenarioIds.map(id => {
    const s = getScenarioById(id)
    return s ? s.label : id
  }).filter(Boolean)
  return labels.join('+')
}

// ============================================================
// 简化引擎（基础奇门轻度版）—— 按用神宫聚焦评分
// ============================================================

function simpleQimenScore(
  palaces: SixFamilyInput['palaces'],
  moonElement: string,
   
  fourPillars: SixFamilyInput['fourPillars'],
  focusPalaceName?: string | null,
): { score: number; oneLine: string; details: string; signals: { positive: string[]; negative: string[] } } {
  const active = palaces.filter(p => p.name !== '中宫')
  const posSignals: string[] = []
  const negSignals: string[] = []

  // 用神宫聚焦评分
  const targetPalaces = focusPalaceName
    ? active.filter(p => {
        if (p.name === focusPalaceName) return true
        // 对宫也纳入考量
        const DUI_GONG: Record<string, string> = { '坎宫': '离宫', '离宫': '坎宫', '震宫': '兑宫', '兑宫': '震宫', '巽宫': '乾宫', '乾宫': '巽宫', '坤宫': '艮宫', '艮宫': '坤宫' }
        return p.name === DUI_GONG[focusPalaceName]
      })
    : active

  let totalScore = 0
  for (const p of targetPalaces) {
    const gongEl: Record<string, string> = { '坎宫': '水', '坤宫': '土', '震宫': '木', '巽宫': '木', '乾宫': '金', '兑宫': '金', '艮宫': '土', '离宫': '火' }
    const tgEl: Record<string, string> = { '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土', '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水' }
    const pe = gongEl[p.name] || ''
    const te = tgEl[p.tianGan[0] || ''] || ''

    let gongScore = 60 // 基础分高于全盘平均
    if (focusPalaceName && p.name === focusPalaceName) gongScore = 65 // 用神宫再+5

    if (te && pe) {
      const sheng = (a: string, b: string) =>
        (a === '木' && b === '火') || (a === '火' && b === '土') ||
        (a === '土' && b === '金') || (a === '金' && b === '水') || (a === '水' && b === '木')
      if (sheng(pe, te)) { gongScore += 25; if (p.name === focusPalaceName) posSignals.push(`${p.name}宫生天干，用神得地`) }
      else if (sheng(te, pe)) { gongScore += 10 }
      else if (te === pe) { gongScore += 5 }
      else { gongScore -= 10; if (p.name === focusPalaceName) negSignals.push(`${p.name}天干被宫克，用神受制`) }
    }
    if (p.specialStatus.includes('空亡')) { gongScore -= 25; if (p.name === focusPalaceName) negSignals.push(`用神宫${p.name}空亡，能量虚悬`) }
    if (p.rumuStatus.length > 0) { gongScore -= 20 }
    totalScore += gongScore
  }

  const avgScore = Math.round(totalScore / targetPalaces.length)
  const clampedScore = Math.max(0, Math.min(100, avgScore))

  const oneLine = focusPalaceName
    ? (clampedScore >= 65
      ? `用神宫${focusPalaceName}能量尚可 (${clampedScore}分)`
      : `用神宫${focusPalaceName}受制 (${clampedScore}分)`)
    : (clampedScore >= 60 ? `奇门全盘能量中等偏上 (${clampedScore}分)` : `奇门全盘能量偏弱 (${clampedScore}分)`)

  return {
    score: clampedScore,
    oneLine,
    details: focusPalaceName
      ? `基础奇门·用神聚焦: 用神宫${focusPalaceName}评分${clampedScore} | ${posSignals.length}利好 ${negSignals.length}利空`
      : `基础奇门速评: ${active.length}宫平均得分${clampedScore}`,
    signals: { positive: posSignals, negative: negSignals },
  }
}

// ============================================================
// 4. 最终输出
// ============================================================

/** 在 SixFamilyResult 上附加格式化文本 */
export type SixFamilyResultWithText = SixFamilyResult & { text: string }

function formatResult(result: SixFamilyResult, template: TemplateType): string {
  switch (template) {
    case 'single':
      return formatTemplateA(result)
    case 'comparison':
      return formatTemplateB([result])
    case 'weekly':
      return formatTemplateC(result)
    default:
      return formatTemplateA(result)
  }
}

/**
 * 便捷入口：直接输入一个标的分析，返回格式化报告文本
 */
export function analyzeSingle(
  input: SixFamilyInput,
  target: string,
): SixFamilyResultWithText {
  return sixFamilyJointAnalysis(input, target, 'single') as SixFamilyResultWithText
}

/**
 * 便捷入口：多标对比分析，返回格式化报告文本
 */
export function analyzeComparison(
  inputs: Array<{ input: SixFamilyInput; target: string }>,
): SixFamilyResultWithText[] {
  return inputs.map(({ input, target }) =>
    sixFamilyJointAnalysis(input, target, 'comparison') as SixFamilyResultWithText,
  )
}

export {
  formatTemplateA,
  formatTemplateB,
  formatTemplateC,
}
