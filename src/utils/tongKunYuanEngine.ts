/**
 * 童坤元·多层改善法 分析引擎
 *
 * 核心原则：
 * - 看每一层是否在「改善」：奇仪格局改善、门宫改善、星宫改善、暗干改善
 * - 每层改善 +1 分，每层恶化 -1 分
 * - 多层叠加得出最终判断，>=3层改善才看多
 *
 * 与案例对应：
 * 「坤宫：壬+丁 丁壬相合→六合在→表面改善了，但下面壬被丙刑
 *  → 只有第一层改善，下面全是坏的 → 需警惕」
 */

import { lookupPattern } from './qimenPatterns'
import {
  patternLevelToScore, getPatternCategory,
  DOOR_JIXIONG, DOOR_INTERACTION_MODIFIER,
  tianGanToElement, getFiveElementRelation,
} from './scoringSystem'
import type { FamilyVerdict, FamilyId } from './analysisTypes'

/** 每层改善判断 */
export interface LayerImprovement {
  layer: string     // 层名
  delta: number     // +1改善, -1恶化, 0中性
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

/**
 * 分析单个宫位的多层次改善
 */
export function analyzeTongLayers(
  palace: {
    name: string; element: string; shen: string
    tianGan: string[]; xing: string; diGan: string[]
    men: string; anGan: string
    specialStatus: string[]; jixingStatus: string[]
    rumuStatus: string[]; xingjiamuStatus: string[]
  },
  moonElement: string,
): { layers: LayerImprovement[]; totalDelta: number; score: number } {
  const layers: LayerImprovement[] = []
  const tg = palace.tianGan[0] || ''
  const dg = palace.diGan[0] || ''
  const ag = palace.anGan.split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c))[0] || ''
  const tgEl = tianGanToElement(tg)
  const dgEl = tianGanToElement(dg)
  const agEl = tianGanToElement(ag)
  const gongEl = PALACE_ELEMENT[palace.name] || ''
  const starEl = STAR_ELEMENT[palace.xing] || ''
  const menJx = DOOR_JIXIONG[palace.men] || '平'

  // ——— 第一层：奇仪格局 ———
  const pattern = lookupPattern(tg, dg)
  if (pattern) {
    if (pattern.level === '大吉' || pattern.level === '吉') {
      layers.push({ layer: '奇仪格局', delta: +1, detail: `${pattern.name}(${pattern.level}) 吉格改善` })
    } else if (pattern.level === '凶' || pattern.level === '大凶') {
      layers.push({ layer: '奇仪格局', delta: -1, detail: `${pattern.name}(${pattern.level}) 凶格恶化` })
    } else {
      layers.push({ layer: '奇仪格局', delta: 0, detail: `${pattern.name}(${pattern.level}) 中性` })
    }
  } else {
    layers.push({ layer: '奇仪格局', delta: 0, detail: `${tg}+${dg} 无格局记录，中性` })
  }

  // ——— 第二层：门宫关系 ———
  const menPo = getMenPo(palace.men, palace.name)
  const nativeMen: Record<string, string> = { '坎宫': '休', '坤宫': '死', '震宫': '伤', '巽宫': '杜', '乾宫': '开', '兑宫': '惊', '艮宫': '生', '离宫': '景' }
  const isNativeDoor = palace.men === nativeMen[palace.name]

  if (menJx === '吉' && isNativeDoor) {
    layers.push({ layer: '门宫关系', delta: +1, detail: `本宫门${palace.men}得位且为吉门，层次改善` })
  } else if (menJx === '吉' && !menPo) {
    layers.push({ layer: '门宫关系', delta: +1, detail: `吉门${palace.men}不迫，层次改善` })
  } else if (menPo) {
    layers.push({ layer: '门宫关系', delta: -1, detail: `门迫(${palace.men}→${palace.name})层次恶化` })
  } else if (menJx === '凶' && !isNativeDoor) {
    layers.push({ layer: '门宫关系', delta: -1, detail: `凶门${palace.men}失位，层次恶化` })
  } else {
    layers.push({ layer: '门宫关系', delta: 0, detail: '门宫中性' })
  }

  // ——— 第三层：星宫关系 ———
  if (starEl && gongEl) {
    const rel = getFiveElementRelation(starEl, gongEl)
    if (rel === '星生宫' || rel.startsWith(`${starEl}生`)) {
      layers.push({ layer: '星宫关系', delta: +1, detail: `${palace.xing}(${starEl})生${palace.name}(${gongEl})，星生宫为改善` })
    } else if (rel === '比和') {
      layers.push({ layer: '星宫关系', delta: 0, detail: `${palace.xing}与${palace.name}比和，中性` })
    } else {
      layers.push({ layer: '星宫关系', delta: -1, detail: `${palace.xing}(${starEl})克${palace.name}(${gongEl})，星克宫为恶化` })
    }
  } else {
    layers.push({ layer: '星宫关系', delta: 0, detail: '无星或宫元素，中性' })
  }

  // ——— 第四层：暗干改善 ———
  if (ag && dg) {
    const agPattern = lookupPattern(ag, dg)
    if (agPattern) {
      if (agPattern.level === '大吉' || agPattern.level === '吉') {
        layers.push({ layer: '暗干格局', delta: +1, detail: `暗干${ag}+地盘${dg}=${agPattern.name}(${agPattern.level}) 暗藏改善` })
      } else if (agPattern.level === '凶' || agPattern.level === '大凶') {
        layers.push({ layer: '暗干格局', delta: -1, detail: `暗干${ag}+地盘${dg}=${agPattern.name}(${agPattern.level}) 暗藏恶化` })
      } else {
        layers.push({ layer: '暗干格局', delta: 0, detail: `暗干${ag}+地盘${dg}=${agPattern.name}(${agPattern.level}) 中性` })
      }
    } else if (ag && dgEl && gongEl) {
      const agGongRel = getFiveElementRelation(tianGanToElement(ag), gongEl)
      if (agGongRel === '宫生天干' || agGongRel.endsWith(`生${tianGanToElement(ag)}`)) {
        layers.push({ layer: '暗干格局', delta: +1, detail: `暗干${ag}得宫生，暗藏改善` })
      } else if (agGongRel === '宫克天干' || agGongRel.endsWith(`克${tianGanToElement(ag)}`)) {
        layers.push({ layer: '暗干格局', delta: -1, detail: `暗干${ag}被宫克，暗藏恶化` })
      } else {
        layers.push({ layer: '暗干格局', delta: 0, detail: '暗干中性' })
      }
    } else {
      layers.push({ layer: '暗干格局', delta: 0, detail: '无暗干，中性' })
    }
  } else {
    layers.push({ layer: '暗干格局', delta: 0, detail: '无暗干，中性' })
  }

  // ——— 第五层：四害状态 ———
  const kongWang = hasKongWang(palace)
  const siHaiCount = (palace.jixingStatus.length > 0 ? 1 : 0) +
    (menPo ? 1 : 0) +
    (palace.rumuStatus.length > 0 ? 1 : 0) +
    (kongWang ? 1 : 0)
  if (siHaiCount === 0) {
    layers.push({ layer: '四害状态', delta: +1, detail: '无四害，能量完整，层次改善' })
  } else if (siHaiCount === 1) {
    layers.push({ layer: '四害状态', delta: 0, detail: `${siHaiCount}处四害，中性` })
  } else {
    layers.push({ layer: '四害状态', delta: -1, detail: `${siHaiCount}处四害叠加，多层恶化` })
  }

  // ——— 第六层：神助（八神） ———
  const SHEN_JI: Record<string, number> = {
    '值符': +1, '太阴': +1, '六合': +1, '九天': +1,
    '白虎': -1, '玄武': -1, '腾蛇': 0, '九地': 0,
  }
  const shenDelta = SHEN_JI[palace.shen] ?? 0
  if (shenDelta > 0) {
    layers.push({ layer: '神助层次', delta: +1, detail: `${palace.shen}临宫，神助改善` })
  } else if (shenDelta < 0) {
    layers.push({ layer: '神助层次', delta: -1, detail: `${palace.shen}临宫，神助恶化` })
  } else {
    layers.push({ layer: '神助层次', delta: 0, detail: `${palace.shen}临宫，中性` })
  }

  // ——— 综合 ———
  const totalDelta = layers.reduce((s, l) => s + l.delta, 0)
  const score = Math.round(Math.max(0, Math.min(100, 50 + totalDelta * 10)))

  return { layers, totalDelta, score }
}

/**
 * 童坤元法完整分析
 */
export function tongKunYuanAnalysis(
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
  const results = palaces
    .filter(p => p.name !== '中宫')
    .map(p => ({ name: p.name, ...analyzeTongLayers(p, moonElement) }))

  // 全局平均 delta
  const avgDelta = results.reduce((s, r) => s + r.totalDelta, 0) / results.length
  const avgScore = Math.round(results.reduce((s, r) => s + r.score, 0) / results.length)

  // 统计
  const improveCount = results.filter(r => r.totalDelta >= 2).length
  const worsenCount = results.filter(r => r.totalDelta <= -2).length
  const bestImprove = results.reduce((a, b) => a.totalDelta > b.totalDelta ? a : b)
  const worstWorsen = results.reduce((a, b) => a.totalDelta < b.totalDelta ? a : b)

  const positive: string[] = []
  const negative: string[] = []

  if (improveCount > 0) {
    positive.push(`${improveCount}宫多层改善明显(≥2层改善): ${results.filter(r => r.totalDelta >= 2).map(r => r.name).join('、')}`)
  }
  if (avgDelta > 0.5) {
    positive.push(`全盘平均改善层数${avgDelta.toFixed(1)}，总体趋势向好`)
  }
  if (worsenCount > 0) {
    negative.push(`${worsenCount}宫多层恶化(≤-2): ${results.filter(r => r.totalDelta <= -2).map(r => r.name).join('、')}`)
  }
  if (avgDelta < -0.5) {
    negative.push(`全盘平均恶化${avgDelta.toFixed(1)}，多层面受压制`)
  }

  // 童坤元特色：「多层改善才看多」
  const strongImprove = results.filter(r => r.totalDelta >= 3)
  const stars = strongImprove.length >= 2 ? 4
    : improveCount >= 3 ? 3
    : avgDelta > 0 ? 3
    : avgDelta > -0.5 ? 2
    : 1
  const starLevel = stars as 1 | 2 | 3 | 4 | 5

  let oneLine = ''
  if (starLevel >= 4) oneLine = `✅ 多宫3层以上改善，童坤元法看多 (avgDelta=${avgDelta.toFixed(1)})`
  else if (starLevel === 3) oneLine = `◐ 部分层次改善中，整体中性偏正 (avgDelta=${avgDelta.toFixed(1)})`
  else if (starLevel === 2) oneLine = `⚠ 多层缺乏改善，整体偏弱 (avgDelta=${avgDelta.toFixed(1)})`
  else oneLine = `❌ 全面恶化无改善，童坤元法看空 (avgDelta=${avgDelta.toFixed(1)})`

  const details = [
    `【总分】${avgScore}/100 | 平均改善层 ${avgDelta.toFixed(2)}`,
    `【改善数】≥2层改善: ${improveCount}宫 | ≤-2层恶化: ${worsenCount}宫`,
    `【最佳】${bestImprove.name} net=${bestImprove.totalDelta}`,
    `【最差】${worstWorsen.name} net=${worstWorsen.totalDelta}`,
    `【各宫明细】`,
    ...results.map(r => {
      const layerStrs = r.layers.map(l => `${l.layer}${l.delta > 0 ? '+' : ''}${l.delta}`).join(' | ')
      return `  ${r.name} net=${r.totalDelta}分=${r.score} → ${layerStrs}`
    }),
  ].join('\n')

  return {
    familyId: 'tongKunYuan' as FamilyId,
    familyName: '童坤元',
    stars: starLevel,
    score: avgScore,
    oneLine,
    details,
    signals: { positive, negative },
    confidence: 0.80,
  }
}
