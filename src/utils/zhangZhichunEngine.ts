/**
 * 张志春·格局门宫生克法 分析引擎
 *
 * 核心原则：
 * - 格局与门的交互：丙+戊为吉，但逢凶门则吉打折；乙+己为凶，但逢吉门则凶被激化
 * - 宫生星、宫生门为顺，星克宫、门迫为逆
 * - 最终判断基于「格局基调 × 门宫状态 × 旺衰修正」
 */

import { lookupPattern } from './qimenPatterns'
import {
  patternLevelToScore, getPatternCategory,
  DOOR_JIXIONG, DOOR_INTERACTION_MODIFIER,
  wangShuaiToScore, scoreToLevelCN,
  getFiveElementRelation, tianGanToElement,
  calculateSiHaiScoreHolographic,
} from './scoringSystem'
import type { FamilyVerdict, FamilyId } from './analysisTypes'

/** 单个宫位的张志春分析 */
export interface ZhangPalaceScore {
  palaceName: string
  pattern: string
  patternLevel: string
  doorName: string
  doorJiXiong: '吉' | '平' | '凶'
  interactionType: string
  interactionModifier: number
  baseScore: number
  finalScore: number
  detail: string
}

const PALACE_ELEMENT: Record<string, string> = {
  '坎宫': '水', '坤宫': '土', '震宫': '木', '巽宫': '木',
  '乾宫': '金', '兑宫': '金', '艮宫': '土', '离宫': '火', '中宫': '土',
}

const STAR_ELEMENT: Record<string, string> = {
  '天蓬': '水', '天芮': '土', '天冲': '木', '天辅': '木',
  '天禽': '土', '天心': '金', '天柱': '金', '天任': '土', '天英': '火',
}

function getMenPo(men: string, palaceName: string): boolean {
  const menWx: Record<string, string> = { '休': '水', '生': '土', '伤': '木', '杜': '木', '景': '火', '死': '土', '惊': '金', '开': '金' }
  const nativeMen: Record<string, string> = { '坎宫': '休', '坤宫': '死', '震宫': '伤', '巽宫': '杜', '乾宫': '开', '兑宫': '惊', '艮宫': '生', '离宫': '景' }
  const nativeDoor = nativeMen[palaceName]
  if (!nativeDoor || men === nativeDoor) return false
  const pe = PALACE_ELEMENT[palaceName]
  const me = menWx[men]
  if (!pe || !me) return false
  return (pe === '木' && (me === '土' || me === '金')) ||
    (pe === '火' && me === '金') ||
    (pe === '土' && me === '水') ||
    (pe === '金' && me === '木') ||
    (pe === '水' && me === '火')
}

function hasKongWang(p: { specialStatus: string[] }): boolean {
  return p.specialStatus.includes('空亡') || p.specialStatus.includes('空')
}

/** 分析单个宫位的张志春法评分 */
export function analyzeZhangPalace(
  palace: {
    name: string; element: string; shen: string
    tianGan: string[]; xing: string; diGan: string[]
    men: string; anGan: string
    specialStatus: string[]; jixingStatus: string[]
    rumuStatus: string[]; xingjiamuStatus: string[]
  },
  moonElement: string,
): ZhangPalaceScore {
  const tianGan = palace.tianGan[0] || ''
  const diGan = palace.diGan[0] || ''
  const pattern = lookupPattern(tianGan, diGan)
  const patternLevel = pattern?.level || '平'
  const patternName = pattern?.name || `${tianGan}+${diGan}`
  const baseScore = patternLevelToScore(patternLevel)

  const doorJx = DOOR_JIXIONG[palace.men] || '平'
  const cat = getPatternCategory(patternLevel)
  const interactionKey = cat === '中格' ? '中格+任何门' : `${cat}+${doorJx}门`
  const doorModifier = DOOR_INTERACTION_MODIFIER[interactionKey] || 1.0

  // 门迫惩罚
  const menPo = getMenPo(palace.men, palace.name)
  const menPoPenalty = menPo ? 0.7 : 1.0

  // 旺衰修正
  const tianGanEl = tianGanToElement(tianGan)
  const gongEl = PALACE_ELEMENT[palace.name] || ''
  let palaceRelationMod = 1.0
  if (tianGanEl && gongEl) {
    const rel = getFiveElementRelation(tianGanEl, gongEl)
    if (rel === '宫生天干' || rel.endsWith(`生${tianGanEl}`)) palaceRelationMod = 1.2
    else if (rel === '比和') palaceRelationMod = 1.1
    else if (rel === `天干克宫` || rel.startsWith(`${tianGanEl}克`)) palaceRelationMod = 0.9
    else if (rel === '宫克天干' || rel.endsWith(`克${tianGanEl}`)) palaceRelationMod = 0.7
  }

  // 星-宫关系
  const starEl = STAR_ELEMENT[palace.xing] || ''
  let starGongMod = 1.0
  if (starEl && gongEl) {
    const rel = getFiveElementRelation(starEl, gongEl)
    if (rel === '星生宫' || rel.startsWith(`${starEl}生`)) starGongMod = 1.15
    else if (rel === '比和') starGongMod = 1.0
    else starGongMod = 0.85 // 星克宫
  }

  const finalScore = Math.round(baseScore * doorModifier * menPoPenalty * palaceRelationMod * starGongMod)
  const clampedScore = Math.max(0, Math.min(100, finalScore))

  const siHai = calculateSiHaiScoreHolographic(
    palace.specialStatus, palace.jixingStatus,
    palace.rumuStatus, hasKongWang(palace), menPo,
  )

  // 详细描述
  let detail = `${patternName}(${patternLevel}) + ${palace.men}(${doorJx})`
  if (doorModifier !== 1.0) detail += ` ×门交互${doorModifier}`
  if (menPo) detail += ' +门迫×0.7'
  if (siHai.score < 100) detail += ` +四害(${siHai.score})`
  detail += ` → ${clampedScore}分`

  return {
    palaceName: palace.name,
    pattern: patternName,
    patternLevel,
    doorName: palace.men,
    doorJiXiong: doorJx,
    interactionType: interactionKey,
    interactionModifier: doorModifier,
    baseScore,
    finalScore: clampedScore,
    detail,
  }
}

/**
 * 张志春法完整分析 — 遍历所有宫位,综合输出 verdict
 *
 * @param palaces 宫位数据
 * @param moonElement 月令五行
 * @param target 分析目标
 * @returns FamilyVerdict
 */
export function zhangZhichunAnalysis(
  palaces: Array<{
    name: string; element: string; shen: string
    tianGan: string[]; xing: string; diGan: string[]
    men: string; anGan: string
    specialStatus: string[]; jixingStatus: string[]
    rumuStatus: string[]; xingjiamuStatus: string[]
  }>,
  moonElement: string,
  target: string,
): FamilyVerdict {
  const scores = palaces
    .filter(p => p.name !== '中宫')
    .map(p => analyzeZhangPalace(p, moonElement))

  // 全盘平均分
  const avgScore = Math.round(scores.reduce((s, x) => s + x.finalScore, 0) / scores.length)

  // 找吉宫最吉、凶宫最凶
  const best = scores.reduce((a, b) => a.finalScore > b.finalScore ? a : b)
  const worst = scores.reduce((a, b) => a.finalScore < b.finalScore ? a : b)

  // 正面信号
  const positive: string[] = []
  const negative: string[] = []
  const jiGong = scores.filter(s => s.finalScore >= 70)
  const xiongGong = scores.filter(s => s.finalScore < 40)

  if (jiGong.length > 0) {
    positive.push(`${jiGong.length}宫格局有力(≥70分): ${jiGong.map(s => `${s.palaceName}(${s.pattern})`).join('、')}`)
  }
  if (xiongGong.length === 0) {
    positive.push('无大凶之宫，整体风险可控')
  }
  if (xiongGong.length > 0) {
    negative.push(`${xiongGong.length}宫能量弱(<40分): ${xiongGong.map(s => `${s.palaceName}(${s.pattern})`).join('、')}`)
  }
  if (scores.some(s => s.interactionModifier < 0.9)) {
    negative.push('存在凶格+凶门或门迫，吉被压制')
  }

  // 综合定级
  const stars = avgScore >= 75 ? 4 : avgScore >= 60 ? 3 : avgScore >= 45 ? 2 : 1
  const starLevel = stars as 1 | 2 | 3 | 4 | 5
  let oneLine = ''
  if (avgScore >= 75) oneLine = `✅ 多宫格局有力，门宫关系顺遂 (${avgScore}分)`
  else if (avgScore >= 60) oneLine = `◐ 吉凶参半，关键看用神宫去向 (${avgScore}分)`
  else if (avgScore >= 45) oneLine = `⚠ 多宫受制，格局偏弱 (${avgScore}分)`
  else oneLine = `❌ 凶格遍野，门宫悖逆，整体不吉 (${avgScore}分)`

  const details = [
    `【总分】${avgScore}/100`,
    `【最佳】${best.palaceName} ${best.pattern}(${best.patternLevel}) + ${best.doorName} → ${best.finalScore}分`,
    `【最差】${worst.palaceName} ${worst.pattern}(${worst.patternLevel}) + ${worst.doorName} → ${worst.finalScore}分`,
    `【吉宫数】${jiGong.length}/${scores.length}`,
    `【凶宫数】${xiongGong.length}/${scores.length}`,
    `【详表】`,
    ...scores.map(s => `  ${s.palaceName} → ${s.detail}`),
  ].join('\n')

  return {
    familyId: 'zhangZhichun' as FamilyId,
    familyName: '张志春',
    stars: starLevel,
    score: avgScore,
    oneLine,
    details,
    signals: { positive, negative },
    confidence: 0.82,
  }
}
