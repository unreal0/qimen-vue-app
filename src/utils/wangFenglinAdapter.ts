/**
 * 王凤麟引擎 → 六家合断适配器
 *
 * 将 wangFenglinEngine 的完整分析结果转换为 FamilyVerdict 格式，
 * 供 sixFamilyAggregator 调用。
 */

import { wangFenglinAnalysis } from './wangFenglinEngine'
import type { FamilyVerdict, SixFamilyInput } from './analysisTypes'
import type { MeasureMode } from './scenarioConfig'

export function wangFenglinSixFamilyAdapter(
  input: SixFamilyInput,
  target: string,
): FamilyVerdict {
  const gongDetails = input.palaces.map(p => ({
    name: p.name,
    basicInfo: `${p.shen} ${p.tianGan.join('')} ${p.xing} ${p.diGan.join('')} ${p.men}`,
    anganInfo: p.anGan,
    specialStatus: p.specialStatus,
    jixingStatus: p.jixingStatus,
    rumuStatus: p.rumuStatus,
    xingjiamuStatus: p.xingjiamuStatus,
  }))

  const scenarioId = (input.scenarioIds?.[0]) || 'stock'
  const measureMode: MeasureMode = (input.measureMode || 'self') as MeasureMode

  try {
    const result = wangFenglinAnalysis(
      gongDetails,
      input.fourPillars,
      input.starLocation,
      input.doorLocation,
      input.moonElement,
      input.voidSpace.branches,
      input.horseStar,
      scenarioId,
      measureMode,
    )

    const score = result.overallScore.total
    const stars = score >= 80 ? 5 : score >= 65 ? 4 : score >= 50 ? 3 : score >= 35 ? 2 : 1
    const starLevel = stars as 1 | 2 | 3 | 4 | 5

    const positive: string[] = []
    const negative: string[] = []

    if (result.threeGang.tianShi.rawScore >= 70) positive.push(`天时纲有力(${result.threeGang.tianShi.rawScore}分)`)
    if (result.threeGang.diLi.rawScore >= 70) positive.push(`地利纲有利(${result.threeGang.diLi.rawScore}分)`)
    if (result.threeGang.renHe.rawScore >= 70) positive.push(`人和纲顺遂(${result.threeGang.renHe.rawScore}分)`)
    if (result.verticalChain.chainScore.rawScore >= 70) positive.push(`纵向链能量贯通(${result.verticalChain.chainScore.rawScore}分)`)
    if (result.horizontalNet.ventilationScore.rawScore >= 70) positive.push(`横向网通风(${result.horizontalNet.ventilationScore.rawScore}分)`)
    if (result.threeGang.tianShi.rawScore < 40) negative.push(`天时纲偏弱(${result.threeGang.tianShi.rawScore}分)`)
    if (result.hostGuest.score.rawScore < 60) negative.push(`主客定位不利(${result.hostGuest.score.rawScore}分)`)

    Object.entries(result.siHaiEnergy)
      .filter(([, v]) => v < 40)
      .forEach(([k, v]) => negative.push(`${k}四害能量仅${v}%`))

    let oneLine = ''
    if (score >= 75) oneLine = `✅ 用神三纲纵横法看多，天时地利人和协调 (${score}分)`
    else if (score >= 60) oneLine = `◐ 三纲有助有制，需看用神宫具体能量 (${score}分)`
    else if (score >= 45) oneLine = `⚠ 三纲多受制，四害叠加 (${score}分)`
    else oneLine = `❌ 用神宫能量枯竭，王凤麟法看空 (${score}分)`

    return {
      familyId: 'wangFenglin',
      familyName: '王凤麟',
      stars: starLevel,
      score,
      oneLine,
      details: `王凤麟法完整分析: 总分${score} | 天时${result.threeGang.tianShi.rawScore} 地利${result.threeGang.diLi.rawScore} 人和${result.threeGang.renHe.rawScore} | 纵向${result.verticalChain.chainScore.rawScore} 横向${result.horizontalNet.ventilationScore.rawScore} | 主客${result.hostGuest.score.rawScore}`,
      signals: { positive, negative },
      confidence: result.overallScore.confidence || 0.85,
    }
  } catch (e) {
    return {
      familyId: 'wangFenglin',
      familyName: '王凤麟',
      stars: 1,
      score: 0,
      oneLine: `分析异常: ${(e as Error).message}`,
      details: '',
      signals: { positive: [], negative: ['王凤麟引擎异常'] },
      confidence: 0,
    }
  }
}
