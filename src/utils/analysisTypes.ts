export type ScoreLevel = 'excellent' | 'good' | 'fair' | 'poor' | 'critical'
export type AnalysisMethod = 'holographic' | 'wangFenglin' | 'comparison'
export type MeasureMode = 'self' | 'remote'

export interface ScoreModifier {
  factor: string
  delta: number
  reason: string
}

export interface DimensionScore {
  dimension: string
  rawScore: number
  weight: number
  weightedScore: number
  details: string
  modifiers: ScoreModifier[]
}

export interface OverallScore {
  total: number
  level: ScoreLevel
  dimensions: DimensionScore[]
  confidence: number
}

export interface PatternDoorInteraction {
  patternName: string
  patternLevel: string
  patternBaseScore: number
  doorName: string
  doorJiXiong: '吉' | '平' | '凶'
  interactionType: string
  doorModifier: number
  wangShuaiModifier: number
  finalScore: number
  description: string
}

export interface PalaceScoreResult {
  palaceName: string
  holographic: OverallScore
  wangFenglin: OverallScore
  tianGanDiGanPattern: PatternDoorInteraction
}

export interface YongShenDef {
  primary: string[]
  secondary: string[]
  dayGanRole: string
  keyRelations: string
}

export interface ScenarioConfig {
  id: string
  label: string
  icon: string
  category: string
  defaultMode: MeasureMode
  yongShenMap: {
    self: YongShenDef
    remote: YongShenDef
  }
  scoringWeights: {
    holographic: number[]
    wangFenglin: number[]
  }
}

export interface HolographicResult {
  method: '全息四象分析法'
  overallScore: OverallScore
  palaceScores: Record<string, OverallScore>
  fourXiang: {
    xiang1: string
    xiang2: string
    xiang3: string
    xiang4: string
  }
  dismantleRepair: string
  objects: string
  adjustment: string
  spaceTime: string
  decision15s: string
  text: string
}

export interface WangFenglinResult {
  method: '王凤麟用神三纲纵横法'
  overallScore: OverallScore
  palaceScores: Record<string, OverallScore>
  siHaiEnergy: Record<string, number>
  threeGang: {
    tianShi: DimensionScore
    diLi: DimensionScore
    renHe: DimensionScore
  }
  verticalChain: {
    zhiFu: string
    zhiShi: string
    shiGan: string
    chainScore: DimensionScore
  }
  horizontalNet: {
    yongShenPalace: string
    ventilationScore: DimensionScore
  }
  hostGuest: {
    position: '客' | '主'
    reason: string
    score: DimensionScore
  }
  quickThreeStep: string
  yiXingHuanDou: string
  yingQi: string
}

export interface AnalysisComparison {
  overallDiff: number
  keyDisagreements: string[]
  consensus: string[]
  riskAlerts: string[]
  recommendation: string
}

export interface DualAnalysisResult {
  scenario: ScenarioConfig
  measureMode: MeasureMode
  holographic: HolographicResult
  wangFenglin: WangFenglinResult
  comparison: AnalysisComparison
  palaceScores: Record<string, PalaceScoreResult>
}

export interface ScoringRuleItem {
  condition: string
  score: number
  explanation: string
}

export interface ScoringRule {
  dimension: string
  weight: number
  method: 'holographic' | 'wangFenglin' | 'both'
  rules: ScoringRuleItem[]
}

// ============================================================
// 六家合断类型定义
// ============================================================

/** 六家流派标识 */
export type FamilyId =
  | 'zhangZhichun'   // 张志春·格局门宫生克法
  | 'yaoXueSheng'    // 幺学声·应期四法
  | 'wangFenglin'    // 王凤麟·用神三纲纵横法
  | 'liuren'         // 大六壬七层推断
  | 'tongKunYuan'    // 童坤元·多层改善法
  | 'qimen'          // 基础奇门·全息四象

/** 六家中文学名 */
export const FAMILY_CN: Record<FamilyId, string> = {
  zhangZhichun: '张志春',
  yaoXueSheng: '幺学声',
  wangFenglin: '王凤麟',
  liuren: '大六壬',
  tongKunYuan: '童坤元',
  qimen: '基础奇门',
}

/** 星级评级 (1-5) */
export type StarLevel = 1 | 2 | 3 | 4 | 5

/** 每家独立判断结果 */
export interface FamilyVerdict {
  familyId: FamilyId
  familyName: string
  /** 该家族给出的星级 */
  stars: StarLevel
  /** 评分 (0-100) */
  score: number
  /** 一句话结论 */
  oneLine: string
  /** 详细判断依据 */
  details: string
  /** 关键信号（利好/利空点） */
  signals: { positive: string[]; negative: string[] }
  /** 置信度 */
  confidence: number
}

/** 模板类型 */
export type TemplateType = 'single' | 'comparison' | 'weekly'

/** 六家合断聚合结果 */
export interface SixFamilyResult {
  /** 目标标识（股票代码 / 场景名） */
  target: string
  /** 模板类型 */
  templateType: TemplateType
  /** 各家族独立判断 */
  verdicts: FamilyVerdict[]
  /** 星级排序（从高到低） */
  ranked: FamilyVerdict[]
  /** 综合星级 */
  overallStars: StarLevel
  /** 综合评分 */
  overallScore: number
  /** 共识点 */
  consensus: string[]
  /** 分歧点 */
  disagreements: string[]
  /** 风险警告 */
  riskAlerts: string[]
  /** 综合推荐 */
  recommendation: string
  /** 格式化报告文本（由聚合器填充） */
  text?: string
}

/** 六家合断输入（简化，各引擎自行提取需要的字段） */
export interface SixFamilyInput {
  palaces: Array<{
    name: string
    element: string
    shen: string
    tianGan: string[]
    xing: string
    diGan: string[]
    men: string
    anGan: string
    specialStatus: string[]
    jixingStatus: string[]
    rumuStatus: string[]
    xingjiamuStatus: string[]
  }>
  fourPillars: { year: string; month: string; day: string; hour: string }
  ju: string
  valueStar: string
  starLocation: number | string
  valueDoor: string
  doorLocation: number | string
  voidSpace: { stem: string; branches: string }
  horseStar: string
  moonElement: string
  /** 场景标识列表（可选，多选场景如 ['wealth','stock'] 同时分析） */
  scenarioIds?: string[]
  /** 测量模式 */
  measureMode?: MeasureMode
}
