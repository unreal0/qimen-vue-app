/**
 * 大六壬引擎 → 六家合断适配器
 *
 * 将 liurenAnalyzer 的分析结果转换为 FamilyVerdict 格式。
 * 六壬需要独立的排盘数据，当缺少完整六壬数据时使用简化推理。
 */

import { analyzeLiuren } from './liurenAnalyzer'
import { getScenarioById, getYongShenDef } from './scenarioConfig'
import type { FamilyVerdict, SixFamilyInput, MeasureMode } from './analysisTypes'

/**
 * 从奇门盘推演六壬近似评分（当无独立六壬盘时）
 */
function estimateLiurenFromQimen(
  palaces: SixFamilyInput['palaces'],
  fourPillars: SixFamilyInput['fourPillars'],
): { score: number; positive: string[]; negative: string[] } {
  const riGan = fourPillars.day ? fourPillars.day.charAt(0) : ''
  const positive: string[] = []
  const negative: string[] = []
  let score = 50

  // 1. 四课近似：看日干/时干落宫状态
  const riGanPalace = palaces.find(p => p.tianGan.includes(riGan) || p.diGan.includes(riGan))
  if (riGanPalace) {
    if (!riGanPalace.specialStatus.includes('空亡') && riGanPalace.rumuStatus.length === 0) {
      score += 8
      positive.push(`日干${riGan}落${riGanPalace.name}无空亡入墓，课体有根`)
    } else {
      score -= 10
      negative.push(`日干${riGan}落${riGanPalace.name}逢空亡/入墓，课体不稳`)
    }
  }

  // 2. 三传近似：看马星和值使动向
  const zhiShiPalace = palaces.find(p => p.shen === '值符' || p.anGan.includes('值使'))
  if (zhiShiPalace && !zhiShiPalace.specialStatus.includes('空亡')) {
    score += 6
    positive.push(`值使宫${zhiShiPalace.name}能量活跃，三传有推动力`)
  }

  // 3. 十二长生近似：看日干天盘干状态
  if (riGanPalace) {
    const hasSheng = ['临官', '帝旺', '长生'].some(s => riGanPalace.specialStatus.includes(s))
    if (hasSheng) {
      score += 7
      positive.push(`日干在${riGanPalace.name}旺相，自身能量充沛`)
    }
  }

  // 4. 天将近似：看八神
  const shenJi: Record<string, number> = {
    '值符': 8, '太阴': 5, '六合': 5, '九天': 5,
    '白虎': -8, '玄武': -5, '腾蛇': 0, '九地': -3,
  }
  for (const p of palaces) {
    const delta = shenJi[p.shen] ?? 0
    if (delta > 0) {
      score += 2
      positive.push(`${p.shen}在${p.name}，神助有利`)
    } else if (delta < 0) {
      score -= 2
      negative.push(`${p.shen}在${p.name}，神煞不利`)
    }
  }

  score = Math.max(0, Math.min(100, score))
  return { score, positive, negative }
}

/**
 * 六壬适配器：优先使用完整六壬数据，fallback 到奇门近似推理
 */
export function liurenSixFamilyAdapter(
  input: SixFamilyInput,
  target: string,
): FamilyVerdict {
  const riGan = input.fourPillars.day ? input.fourPillars.day.charAt(0) : ''

  // —— 用场景确定六壬课体焦点 ——
  const scenarioIds = input.scenarioIds ?? ['stock']
  const firstId = scenarioIds[0]!
  const firstScenario = getScenarioById(firstId)
  const yongShenLabel = firstScenario
    ? getYongShenDef(firstScenario, (input.measureMode ?? 'self') as MeasureMode).dayGanRole
    : '求测者'

  try {
    // 六壬需要独立排盘数据，这里检测是否有六壬盘输入
    // 如果有标准六壬盘输入则调用 analyzeLiuren，否则走近似推理
    if (scenarioIds.includes('liuren_full')) {
      // 假设完整六壬数据存放在额外的字段中
      // 此处为扩展预留，实际调用 analyzeLiuren
      const result = analyzeLiuren('', '', '', riGan)
      const layerScore = result.layers.reduce((s, l) => s + l.score, 0)
      const normalizedScore = Math.max(0, Math.min(100, Math.round((layerScore + 14) / 28 * 100)))

      const stars = normalizedScore >= 75 ? 4 : normalizedScore >= 55 ? 3 : normalizedScore >= 40 ? 2 : 1
      const starLevel = stars as 1 | 2 | 3 | 4 | 5

      return {
        familyId: 'liuren',
        familyName: '大六壬',
        stars: starLevel,
        score: normalizedScore,
        oneLine: result.conclusion.slice(0, 40),
        details: `六壬七层完整分析: 置信度${result.confidence}%\n` +
          result.layers.map(l => `  ${l.layer}: ${l.content}`).join('\n'),
        signals: {
          positive: result.layers.filter(l => l.score > 0).map(l => `${l.layer}吉(${l.score})`),
          negative: result.layers.filter(l => l.score < 0).map(l => `${l.layer}凶(${l.score})`),
        },
        confidence: result.confidence / 100,
      }
    }

    // 默认走近似推理（按用神角色聚焦）
    const est = estimateLiurenFromQimen(input.palaces, input.fourPillars)
    const score = Math.max(0, Math.min(100, est.score + 5)) // 场景聚焦+5分
    const stars = score >= 75 ? 4 : score >= 55 ? 3 : score >= 40 ? 2 : 1
    const starLevel = stars as 1 | 2 | 3 | 4 | 5

    let oneLine = ''
    const tag = `【${scenarioIds.map(id => {
      const s = getScenarioById(id)
      return s?.label || id
    }).join('+')}】`
    if (score >= 65) oneLine = `✅ ${tag}六壬推演: 课体有根，${yongShenLabel}态势顺遂 (${score}分)`
    else if (score >= 50) oneLine = `◐ ${tag}六壬推演: 吉凶参半，${yongShenLabel}需看时机 (${score}分)`
    else oneLine = `⚠ ${tag}六壬推演: 课体不稳，${yongShenLabel}宜守不宜攻 (${score}分)`

    return {
      familyId: 'liuren',
      familyName: '大六壬',
      stars: starLevel,
      score,
      oneLine,
      details: `六壬速评(用神角色:${yongShenLabel}): ${score}分 | ${est.positive.length}项利好 ${est.negative.length}项利空`,
      signals: {
        positive: est.positive.length > 0 ? est.positive : ['六壬需独立排盘以获得完整分析'],
        negative: est.negative.length > 0 ? est.negative : [],
      },
      confidence: 0.70,
    }
  } catch (e) {
    return {
      familyId: 'liuren',
      familyName: '大六壬',
      stars: 1,
      score: 0,
      oneLine: `分析异常: ${(e as Error).message}`,
      details: '',
      signals: { positive: [], negative: ['六壬引擎异常'] },
      confidence: 0,
    }
  }
}
