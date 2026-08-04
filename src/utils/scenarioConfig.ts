import type { ScenarioConfig, MeasureMode } from './analysisTypes'

export type { ScenarioConfig, MeasureMode }

export const SCENARIOS: ScenarioConfig[] = [
  {
    id: 'wealth',
    label: '财运',
    icon: '💰',
    category: '求财',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['生门', '戊', '日干'], secondary: ['丙', '丁'], dayGanRole: '求财者本人', keyRelations: '生门与戊同宫、日干与生门生克' },
      remote: { primary: ['生门', '戊', '时干'], secondary: ['丙', '丁'], dayGanRole: '求财者', keyRelations: '生门与戊同宫、时干与生门生克' },
    },
    scoringWeights: {
      holographic: [0.25, 0.20, 0.15, 0.15, 0.10, 0.10, 0.05],
      wangFenglin: [0.30, 0.25, 0.15, 0.15, 0.10, 0.05],
    },
  },
  {
    id: 'stock',
    label: '股票',
    icon: '📈',
    category: '求财',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['生门', '戊', '丙', '丁', '日干'], secondary: ['九天'], dayGanRole: '操盘手', keyRelations: '生门+戊定财运，丙丁为机会信号' },
      remote: { primary: ['生门', '戊', '时干', '九天'], secondary: ['丙', '丁'], dayGanRole: '操盘手', keyRelations: '时干为事态，九天看趋势' },
    },
    scoringWeights: {
      holographic: [0.25, 0.20, 0.15, 0.15, 0.10, 0.10, 0.05],
      wangFenglin: [0.30, 0.25, 0.15, 0.15, 0.10, 0.05],
    },
  },
  {
    id: 'business',
    label: '生意',
    icon: '🏪',
    category: '求财',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['生门', '戊', '开门', '六合', '日干'], secondary: ['天芮'], dayGanRole: '老板', keyRelations: '生门+戊定财，开门看行业，六合看合伙' },
      remote: { primary: ['生门', '戊', '开门', '时干'], secondary: ['六合'], dayGanRole: '生意方', keyRelations: '时干为事态，开门看行业' },
    },
    scoringWeights: {
      holographic: [0.25, 0.20, 0.15, 0.15, 0.10, 0.10, 0.05],
      wangFenglin: [0.30, 0.25, 0.15, 0.15, 0.10, 0.05],
    },
  },
  {
    id: 'debt',
    label: '讨债',
    icon: '💵',
    category: '求财',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['伤门', '庚', '戊', '日干'], secondary: ['惊门'], dayGanRole: '债权人', keyRelations: '庚为对方，戊为本金，伤门为追讨' },
      remote: { primary: ['伤门', '庚', '戊', '时干'], secondary: ['惊门'], dayGanRole: '债权人', keyRelations: '时干为事态，庚看对方' },
    },
    scoringWeights: {
      holographic: [0.20, 0.15, 0.15, 0.20, 0.15, 0.10, 0.05],
      wangFenglin: [0.30, 0.25, 0.15, 0.15, 0.10, 0.05],
    },
  },
  {
    id: 'investment',
    label: '投资',
    icon: '🏦',
    category: '求财',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['生门', '戊', '丙', '丁', '开门', '日干'], secondary: ['九天'], dayGanRole: '投资者', keyRelations: '生门+戊+丙丁三条件定投否' },
      remote: { primary: ['生门', '戊', '时干', '九天'], secondary: ['丙', '丁'], dayGanRole: '投资者', keyRelations: '时干为投资事态' },
    },
    scoringWeights: {
      holographic: [0.25, 0.20, 0.15, 0.15, 0.10, 0.10, 0.05],
      wangFenglin: [0.30, 0.25, 0.15, 0.15, 0.10, 0.05],
    },
  },
  {
    id: 'romance',
    label: '感情',
    icon: '💕',
    category: '感情',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['乙', '庚', '六合', '日干'], secondary: ['丁', '壬', '休门'], dayGanRole: '当事人', keyRelations: '乙(女)/庚(男)+六合看关系' },
      remote: { primary: ['乙', '庚', '六合', '时干'], secondary: ['丁', '壬'], dayGanRole: '当事人', keyRelations: '时干为感情事态' },
    },
    scoringWeights: {
      holographic: [0.15, 0.15, 0.15, 0.20, 0.20, 0.05, 0.10],
      wangFenglin: [0.25, 0.25, 0.15, 0.20, 0.10, 0.05],
    },
  },
  {
    id: 'marriage',
    label: '婚姻',
    icon: '💍',
    category: '感情',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['乙', '庚', '六合', '休门', '日干'], secondary: ['丁', '壬'], dayGanRole: '求测者', keyRelations: '乙庚合+六合定婚姻，休门看安宁' },
      remote: { primary: ['乙', '庚', '六合', '时干'], secondary: ['丁', '壬'], dayGanRole: '求测者', keyRelations: '乙庚合看基础，时干看结果' },
    },
    scoringWeights: {
      holographic: [0.15, 0.15, 0.15, 0.20, 0.20, 0.05, 0.10],
      wangFenglin: [0.25, 0.25, 0.15, 0.20, 0.10, 0.05],
    },
  },
  {
    id: 'career',
    label: '事业',
    icon: '💼',
    category: '事业',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['开门', '值符', '天心', '日干'], secondary: ['戊'], dayGanRole: '职场人', keyRelations: '开门+值符+天心定事业格局' },
      remote: { primary: ['开门', '值符', '天心', '时干'], secondary: ['戊'], dayGanRole: '职场人', keyRelations: '时干为事态，开门看岗位' },
    },
    scoringWeights: {
      holographic: [0.20, 0.20, 0.15, 0.15, 0.15, 0.05, 0.10],
      wangFenglin: [0.25, 0.25, 0.15, 0.15, 0.15, 0.05],
    },
  },
  {
    id: 'jobhunt',
    label: '求职',
    icon: '📋',
    category: '事业',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['开门', '天心', '日干'], secondary: ['景门', '丁'], dayGanRole: '求职者', keyRelations: '开门为岗位，天心为贵人，日干为自己' },
      remote: { primary: ['开门', '天心', '时干'], secondary: ['景门'], dayGanRole: '求职者', keyRelations: '时干为求职事态' },
    },
    scoringWeights: {
      holographic: [0.20, 0.20, 0.15, 0.15, 0.15, 0.05, 0.10],
      wangFenglin: [0.25, 0.25, 0.15, 0.15, 0.15, 0.05],
    },
  },
  {
    id: 'travel',
    label: '出行',
    icon: '✈️',
    category: '出行',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['开门', '九天', '马星', '日干'], secondary: ['休门'], dayGanRole: '出行者', keyRelations: '开门出发，九天远行，马星动否' },
      remote: { primary: ['开门', '九天', '时干'], secondary: ['休门', '马星'], dayGanRole: '出行者', keyRelations: '时干为出行事态' },
    },
    scoringWeights: {
      holographic: [0.15, 0.20, 0.20, 0.15, 0.15, 0.10, 0.05],
      wangFenglin: [0.25, 0.25, 0.15, 0.15, 0.15, 0.05],
    },
  },
  {
    id: 'businesstrip',
    label: '出差',
    icon: '🚄',
    category: '出行',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['开门', '九天', '马星', '休门', '日干'], secondary: ['生门'], dayGanRole: '出差者', keyRelations: '开门出发，休门停留，九天远行' },
      remote: { primary: ['开门', '九天', '时干'], secondary: ['休门', '马星'], dayGanRole: '出差者', keyRelations: '时干为出差事态' },
    },
    scoringWeights: {
      holographic: [0.15, 0.20, 0.20, 0.15, 0.15, 0.10, 0.05],
      wangFenglin: [0.25, 0.25, 0.15, 0.15, 0.15, 0.05],
    },
  },
  {
    id: 'lost',
    label: '失物',
    icon: '🔍',
    category: '失物',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['时干', '玄武', '日干'], secondary: ['伤门', '庚'], dayGanRole: '失主', keyRelations: '时干=失物，玄武=被盗，日干=失主' },
      remote: { primary: ['时干', '玄武', '伤门'], secondary: ['庚'], dayGanRole: '失主', keyRelations: '时干=失物状态，玄武看去向' },
    },
    scoringWeights: {
      holographic: [0.10, 0.15, 0.20, 0.15, 0.10, 0.25, 0.05],
      wangFenglin: [0.25, 0.25, 0.15, 0.15, 0.15, 0.05],
    },
  },
  {
    id: 'health',
    label: '健康',
    icon: '🏥',
    category: '健康',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['天芮', '天心', '生门', '死门', '日干'], secondary: ['乙', '丙', '丁'], dayGanRole: '患者', keyRelations: '天芮=病，天心=医，生死二门=状态' },
      remote: { primary: ['天芮', '天心', '时干'], secondary: ['生门', '死门'], dayGanRole: '患者', keyRelations: '天芮看病位，时干看病态' },
    },
    scoringWeights: {
      holographic: [0.10, 0.15, 0.25, 0.15, 0.15, 0.05, 0.15],
      wangFenglin: [0.30, 0.25, 0.15, 0.10, 0.15, 0.05],
    },
  },
  {
    id: 'lawsuit',
    label: '官非',
    icon: '⚖️',
    category: '官非',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['惊门', '白虎', '庚', '日干'], secondary: ['值符', '辛'], dayGanRole: '当事人', keyRelations: '惊门+白虎+庚=官非，日干为自己' },
      remote: { primary: ['惊门', '白虎', '庚', '时干'], secondary: ['值符'], dayGanRole: '当事人', keyRelations: '时干为官非事态' },
    },
    scoringWeights: {
      holographic: [0.15, 0.15, 0.20, 0.20, 0.15, 0.05, 0.10],
      wangFenglin: [0.30, 0.25, 0.15, 0.15, 0.10, 0.05],
    },
  },
  {
    id: 'exam',
    label: '考试',
    icon: '📝',
    category: '学业',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['天辅', '丁', '景门', '日干'], secondary: ['丙'], dayGanRole: '考生', keyRelations: '天辅=文星，丁奇=智慧，景门=文书' },
      remote: { primary: ['天辅', '丁', '景门', '时干'], secondary: ['丙'], dayGanRole: '考生', keyRelations: '时干为考试事态' },
    },
    scoringWeights: {
      holographic: [0.15, 0.20, 0.15, 0.15, 0.20, 0.05, 0.10],
      wangFenglin: [0.25, 0.25, 0.15, 0.15, 0.15, 0.05],
    },
  },
  {
    id: 'cooperation',
    label: '合作',
    icon: '🤝',
    category: '合作',
    defaultMode: 'self',
    yongShenMap: {
      self: { primary: ['六合', '乙', '庚', '开门', '日干'], secondary: ['丁', '壬'], dayGanRole: '合作方', keyRelations: '六合=合作，乙庚=双方，开门=开始' },
      remote: { primary: ['六合', '乙', '庚', '时干'], secondary: ['开门'], dayGanRole: '合作方', keyRelations: '时干为合作事态' },
    },
    scoringWeights: {
      holographic: [0.15, 0.15, 0.15, 0.20, 0.15, 0.10, 0.10],
      wangFenglin: [0.25, 0.25, 0.15, 0.20, 0.10, 0.05],
    },
  },
]

export const SCENARIO_CATEGORIES = ['求财', '感情', '事业', '出行', '失物', '健康', '官非', '学业', '合作'] as const

export function getScenarioById(id: string): ScenarioConfig | undefined {
  return SCENARIOS.find(s => s.id === id)
}

export function getYongShenDef(scenario: ScenarioConfig, mode: MeasureMode) {
  return scenario.yongShenMap[mode]
}

export function getScoringWeights(scenario: ScenarioConfig, method: 'holographic' | 'wangFenglin') {
  return scenario.scoringWeights[method]
}

export function getWeightAdjustmentForMode(mode: MeasureMode): { dayGanBoost: number; shiGanBoost: number } {
  if (mode === 'self') return { dayGanBoost: 1.5, shiGanBoost: 0.7 }
  return { dayGanBoost: 0.7, shiGanBoost: 1.5 }
}
