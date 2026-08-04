import type { ScoreLevel, DimensionScore, ScoreModifier, ScoringRule } from './analysisTypes'

export const PATTERN_LEVEL_SCORE: Record<string, number> = {
  '大吉': 95, '吉': 80, '中吉': 70, '中': 50,
  '平': 40, '凶': 25, '大凶': 10,
}

export const DOOR_JIXIONG: Record<string, '吉' | '平' | '凶'> = {
  '开门': '吉', '休门': '吉', '生门': '吉',
  '杜门': '平', '景门': '平',
  '伤门': '凶', '死门': '凶', '惊门': '凶',
}

export const DOOR_INTERACTION_MODIFIER: Record<string, number> = {
  '吉格+吉门': 1.3,
  '吉格+平门': 1.0,
  '吉格+凶门': 0.7,
  '凶格+凶门': 1.3,
  '凶格+平门': 1.0,
  '凶格+吉门': 0.7,
  '中格+任何门': 1.0,
}

export function patternLevelToScore(level: string): number {
  return PATTERN_LEVEL_SCORE[level] ?? 50
}

export function getPatternCategory(level: string): '吉格' | '凶格' | '中格' {
  if (level === '大吉' || level === '吉' || level === '中吉') return '吉格'
  if (level === '凶' || level === '大凶') return '凶格'
  return '中格'
}

export function getDoorInteractionKey(patternCategory: '吉格' | '凶格' | '中格', doorJiXiong: '吉' | '平' | '凶'): string {
  if (patternCategory === '中格') return '中格+任何门'
  return `${patternCategory}+${doorJiXiong}门`
}

export function calculatePatternDoorScore(
  patternLevel: string,
  doorName: string,
  tianGanCoefficient: number,
  diGanCoefficient: number,
): {
  baseScore: number
  doorModifier: number
  wangShuaiModifier: number
  finalScore: number
  interactionType: string
  interactionKey: string
} {
  const baseScore = patternLevelToScore(patternLevel)
  const patternCategory = getPatternCategory(patternLevel)
  const doorJiXiong = DOOR_JIXIONG[doorName] ?? '平'
  const interactionKey = getDoorInteractionKey(patternCategory, doorJiXiong)
  const doorModifier = DOOR_INTERACTION_MODIFIER[interactionKey] ?? 1.0
  const wangShuaiModifier = (tianGanCoefficient * 0.6 + diGanCoefficient * 0.4) / 2.0
  const finalScore = Math.min(100, Math.max(0, Math.round(baseScore * doorModifier * wangShuaiModifier)))

  const interactionDescriptions: Record<string, string> = {
    '吉格+吉门': '吉上加吉',
    '吉格+平门': '吉而不显',
    '吉格+凶门': '吉被压制',
    '凶格+凶门': '凶上加凶',
    '凶格+平门': '凶而待变',
    '凶格+吉门': '凶被缓解',
    '中格+任何门': '中性不变',
  }

  return {
    baseScore,
    doorModifier,
    wangShuaiModifier,
    finalScore,
    interactionType: interactionDescriptions[interactionKey] ?? '中性',
    interactionKey,
  }
}

export function wangShuaiToScore(coefficient: number): number {
  return Math.round(coefficient * 50)
}

export function scoreToLevel(score: number): ScoreLevel {
  if (score >= 90) return 'excellent'
  if (score >= 75) return 'good'
  if (score >= 60) return 'fair'
  if (score >= 40) return 'poor'
  return 'critical'
}

export function scoreToLevelCN(score: number): string {
  if (score >= 90) return '大吉'
  if (score >= 75) return '吉'
  if (score >= 60) return '中'
  if (score >= 40) return '凶'
  return '大凶'
}

export const SI_HAI_PENALTY: Record<string, number> = {
  '击刑': -25, '门破': -25, '入墓': -40, '空亡': -40,
}

export const SI_HAI_ENERGY_WANG: Record<string, number> = {
  '击刑': 50, '门迫': 50, '入墓': 20, '空亡': 20,
}

export const TIAN_GAN_PALACE_RELATION_SCORE: Record<string, number> = {
  '宫生天干': 90, '天干生宫': 80, '比和': 75,
  '天干克宫': 60, '宫克天干': 35,
}

export const RI_SHI_GAN_RELATION_SCORE: Record<string, number> = {
  '天干生日干': 90, '日干生天干': 80, '比和': 75,
  '日干克天干': 55, '天干克日干': 30,
  '天干入墓': 20, '天干空亡': 15,
  '天干生日干_遥测': 85, '时干生天干': 85,
  '时干克天干': 35, '天干克时干': 30,
}

export function getFiveElementRelation(el1: string, el2: string): string {
  if (el1 === el2) return '比和'
  const sheng = (a: string, b: string): boolean =>
    (a === '木' && b === '火') || (a === '火' && b === '土') ||
    (a === '土' && b === '金') || (a === '金' && b === '水') || (a === '水' && b === '木')
  const ke = (a: string, b: string): boolean =>
    (a === '木' && b === '土') || (a === '土' && b === '水') ||
    (a === '水' && b === '火') || (a === '火' && b === '金') || (a === '金' && b === '木')

  if (sheng(el1, el2)) return `${el1}生${el2}`
  if (ke(el1, el2)) return `${el1}克${el2}`
  if (sheng(el2, el1)) return `${el2}生${el1}`
  if (ke(el2, el1)) return `${el2}克${el1}`
  return ''
}

export function tianGanToElement(gan: string): string {
  const map: Record<string, string> = {
    '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土',
    '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水',
  }
  return map[gan] ?? ''
}

export function calculateSiHaiScoreHolographic(specialStatus: string[], jixingStatus: string[], rumuStatus: string[], kongWang: boolean, menPo: boolean): { score: number; modifiers: ScoreModifier[] } {
  let score = 100
  const modifiers: ScoreModifier[] = []

  for (const jx of jixingStatus) {
    score += -25
    modifiers.push({ factor: '击刑', delta: -25, reason: `击刑(${jx})，能量剩50%` })
  }
  if (menPo) {
    score += -25
    modifiers.push({ factor: '门破', delta: -25, reason: '门迫宫，能量剩50%' })
  }
  for (const rm of rumuStatus) {
    score += -40
    modifiers.push({ factor: '入墓', delta: -40, reason: `入墓(${rm})，能量剩20%` })
  }
  if (kongWang) {
    score += -40
    modifiers.push({ factor: '空亡', delta: -40, reason: '空亡，信息转移/延迟，能量剩20%' })
  }
  if (specialStatus.includes('马星') || specialStatus.includes('马')) {
    score += 10
    modifiers.push({ factor: '马星冲动', delta: 10, reason: '马星冲动，增加动势' })
  }

  return { score: Math.max(0, Math.min(100, score)), modifiers }
}

export function calculateSiHaiEnergyWang(jixingStatus: string[], rumuStatus: string[], kongWang: boolean, menPo: boolean): { energy: number; details: Record<string, number> } {
  const details: Record<string, number> = {}
  let minEnergy = 100

  if (jixingStatus.length > 0) {
    details['击刑'] = 50
    minEnergy = Math.min(minEnergy, 50)
  }
  if (menPo) {
    details['门迫'] = 50
    minEnergy = Math.min(minEnergy, 50)
  }
  if (rumuStatus.length > 0) {
    details['入墓'] = 20
    minEnergy = Math.min(minEnergy, 20)
  }
  if (kongWang) {
    details['空亡'] = 20
    minEnergy = Math.min(minEnergy, 20)
  }

  return { energy: minEnergy, details }
}

export function buildDimensionScore(dimension: string, rawScore: number, weight: number, details: string, modifiers: ScoreModifier[]): DimensionScore {
  return {
    dimension,
    rawScore: Math.max(0, Math.min(100, rawScore)),
    weight,
    weightedScore: Math.max(0, Math.min(100, rawScore * weight)),
    details,
    modifiers,
  }
}

export function buildOverallScore(dimensions: DimensionScore[], confidence: number = 0.8): { total: number; level: ScoreLevel; dimensions: DimensionScore[]; confidence: number } {
  const total = Math.round(dimensions.reduce((sum, d) => sum + d.weightedScore, 0) / dimensions.reduce((sum, d) => sum + d.weight, 0))
  return {
    total: Math.max(0, Math.min(100, total)),
    level: scoreToLevel(total),
    dimensions,
    confidence,
  }
}

export const HOLOGRAPHIC_DIMENSION_NAMES = [
  '天干地干格局',
  '天干地干旺衰',
  '宫内特殊状态',
  '天干与宫生克',
  '日干与天干关系',
  '时干与天干关系',
  '值符值使状态',
] as const

export const WANG_FENGLIN_DIMENSION_NAMES = [
  '四害能量',
  '用神三纲',
  '纵向时间链',
  '横向空间网',
  '格局定式',
  '主客定位',
] as const

export const SCORING_HELP_RULES: ScoringRule[] = [
  {
    dimension: '天干地干格局',
    weight: 0.25,
    method: 'both',
    rules: [
      { condition: '大吉格局(飞鸟跌穴/青龙返首等)', score: 95, explanation: '天干地干组合极佳' },
      { condition: '吉格局', score: 80, explanation: '天干地干组合有利' },
      { condition: '中格局', score: 50, explanation: '天干地干组合中性' },
      { condition: '凶格局', score: 25, explanation: '天干地干组合不利' },
      { condition: '大凶格局(白虎猖狂/朱雀投江等)', score: 10, explanation: '天干地干组合极不利' },
      { condition: '吉格+吉门 ×1.3', score: 0, explanation: '吉上加吉，格局被吉门放大' },
      { condition: '凶格+凶门 ×1.3', score: 0, explanation: '凶上加凶，格局被凶门放大' },
      { condition: '吉格+凶门 ×0.7', score: 0, explanation: '吉被压制，格局被凶门抑制' },
      { condition: '凶格+吉门 ×0.7', score: 0, explanation: '凶被缓解，格局被吉门缓解' },
    ],
  },
  {
    dimension: '天干地干旺衰',
    weight: 0.20,
    method: 'holographic',
    rules: [
      { condition: '天干旺(当令)', score: 100, explanation: '天干能量最强，天干权重60%' },
      { condition: '天干相(得生)', score: 75, explanation: '天干能量次强' },
      { condition: '天干休', score: 40, explanation: '天干能量平平' },
      { condition: '天干囚', score: 35, explanation: '天干能量较弱' },
      { condition: '天干死(失令)', score: 25, explanation: '天干能量最弱' },
    ],
  },
  {
    dimension: '宫内特殊状态',
    weight: 0.15,
    method: 'both',
    rules: [
      { condition: '无四害', score: 100, explanation: '基准满分' },
      { condition: '击刑 -25分', score: 75, explanation: '能量剩50%，做事别扭' },
      { condition: '门破 -25分', score: 75, explanation: '能量剩50%，内耗受阻' },
      { condition: '入墓 -40分', score: 60, explanation: '能量剩20%，有力使不出' },
      { condition: '空亡 -40分', score: 60, explanation: '能量剩20%，信息转移延迟' },
      { condition: '马星冲动 +10分', score: 110, explanation: '增加动势' },
    ],
  },
  {
    dimension: '天干与宫生克',
    weight: 0.15,
    method: 'holographic',
    rules: [
      { condition: '宫生天干', score: 90, explanation: '环境滋养天干，最佳' },
      { condition: '天干生宫', score: 80, explanation: '天干泄气扶环境' },
      { condition: '比和', score: 75, explanation: '势均力敌' },
      { condition: '天干克宫', score: 60, explanation: '天干压制环境，耗力' },
      { condition: '宫克天干', score: 35, explanation: '环境压制天干，不利' },
    ],
  },
  {
    dimension: '日干与天干关系',
    weight: 0.15,
    method: 'both',
    rules: [
      { condition: '天干生日干(测自己)', score: 90, explanation: '事态滋养本人' },
      { condition: '日干生天干', score: 80, explanation: '本人投入事态' },
      { condition: '比和', score: 75, explanation: '本人与事态势均' },
      { condition: '日干克天干', score: 55, explanation: '本人可控制事态' },
      { condition: '天干克日干', score: 30, explanation: '事态压制本人' },
    ],
  },
  {
    dimension: '四害能量(王凤麟法)',
    weight: 0.30,
    method: 'wangFenglin',
    rules: [
      { condition: '无四害', score: 100, explanation: '能量完整' },
      { condition: '击刑', score: 50, explanation: '能量剩50%——做事别扭、有人找茬' },
      { condition: '门迫', score: 50, explanation: '能量剩50%——内耗、能力与环境不匹配' },
      { condition: '入墓', score: 20, explanation: '能量剩20%——有力使不出、才能被埋没' },
      { condition: '空亡', score: 20, explanation: '能量剩20%——信息不全、悬而未决' },
      { condition: '多害取最低', score: 0, explanation: '多个四害同时出现时，取最低能量' },
    ],
  },
  {
    dimension: '用神三纲(王凤麟法)',
    weight: 0.25,
    method: 'wangFenglin',
    rules: [
      { condition: '天时纲(值符)旺相', score: 90, explanation: '天时有利，大势所趋' },
      { condition: '地利纲(宫位生天干)', score: 85, explanation: '地利有利，环境支持' },
      { condition: '人和纲(门得位)', score: 85, explanation: '人和有利，执行力强' },
      { condition: '三纲全吉', score: 95, explanation: '天时地利人和兼备' },
    ],
  },
]
