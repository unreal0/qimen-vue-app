/* 大六壬七层推断引擎 — 基于详细需求说明书15 */

export interface LiurenJudgment {
  layers: LayerJudgmentItem[]
  conclusion: string
  confidence: number // 0-100
}

export interface LayerJudgmentItem {
  layer: string
  weight: string
  content: string
  score: number // -10 ~ 10
}

// 十二长生力量
const CHANG_SHENG_POWER: Record<string, { star: number; desc: string }> = {
  '临官': { star: 5, desc: '最强，执政状态' },
  '帝旺': { star: 4, desc: '鼎盛，但即将转衰' },
  '冠带': { star: 3, desc: '走向成熟' },
  '长生': { star: 2, desc: '初生，有潜力' },
  '衰':   { star: 2, desc: '开始下滑' },
  '沐浴': { star: 1, desc: '桃花期，不稳定' },
  '病':   { star: 1, desc: '带病运行' },
  '养':   { star: 2, desc: '暗中滋养' },
  '胎':   { star: 1, desc: '酝酿中' },
  '绝':   { star: 0, desc: '气绝' },
  '墓':   { star: 0, desc: '入墓受困' },
  '死':   { star: 0, desc: '终结' },
}

const SAN_CHUAN_COMBO: Record<string, { meaning: string; score: number }> = {
  '吉吉吉': { meaning: '全程顺利，一帆风顺', score: 10 },
  '吉凶吉': { meaning: '先好后差再补救，有波折但能过', score: 5 },
  '凶吉凶': { meaning: '先难后顺再糟，中途有好转但结局差', score: -3 },
  '凶凶凶': { meaning: '全程困难，三思是否行动', score: -10 },
  '吉吉凶': { meaning: '先好后差，开头漂亮收场难看', score: -2 },
  '凶凶吉': { meaning: '先难后好，苦尽甘来', score: 6 },
}

// 天将最终裁定
const TIAN_JIANG_FINAL: Record<string, { verdict: string; score: number }> = {
  '贵': { verdict: '官方/长辈保护，最终有靠', score: 8 },
  '青': { verdict: '钱财/桃花/升迁确定信号', score: 8 },
  '六': { verdict: '合作/婚姻和合确认', score: 7 },
  '常': { verdict: '喜庆/宴乐/好事确认', score: 7 },
  '后': { verdict: '女性贵人最终庇护', score: 6 },
  '白': { verdict: '血光/丧事/手术确认', score: -7 },
  '玄': { verdict: '盗窃/暧昧确认', score: -6 },
  '空': { verdict: '最终一场空', score: -8 },
  '勾': { verdict: '最终被纠缠拖延', score: -5 },
  '滕': { verdict: '虚惊一场或幻灭', score: -4 },
  '朱': { verdict: '结果一般，需进一步确认', score: 1 },
  '阴': { verdict: '结果一般，需进一步确认', score: 1 },
}

// 四课矛盾判断
function analyzeFourLessons(siKeStr: string): { content: string; score: number } {
  const lines = siKeStr.split('\n').filter(l => l.includes('课'))
  const hasKe = lines.some(l => l.includes('克') || l.includes('冲'))
  const keCount = lines.filter(l => l.includes('克') || l.includes('冲')).length

  if (keCount === 0) return { content: '四课无克，表面平静暗流或无事', score: 2 }
  if (keCount === 1) return { content: '一课有克，矛盾单一事态清晰', score: -3 }
  if (keCount >= 3) return { content: `${keCount}课有克，矛盾复杂多方牵扯`, score: -6 }
  return { content: '两课有克，存在双重矛盾', score: -4 }
}

// 三传吉凶分析
function analyzeSanChuan(sanChuanStr: string): { content: string; score: number } {
  const lines = sanChuanStr.split('\n').filter(l => l.includes('传'))
  if (lines.length < 3) return { content: '三传数据不足', score: 0 }

  const getScore = (s: string): '吉' | '凶' | '平' => {
    const good = ['青', '贵', '六', '常', '后', '合', '生', '旺']
    const bad = ['白', '玄', '空', '勾', '滕', '克', '冲', '墓', '绝', '死']
    const matchGood = good.some(g => s.includes(g))
    const matchBad = bad.some(b => s.includes(b))
    if (matchGood && !matchBad) return '吉'
    if (matchBad && !matchGood) return '凶'
    return '平'
  }

  const seq = lines.map(l => getScore(l.split(':')[1] || '')).join('')
  const combo = SAN_CHUAN_COMBO[seq]
  if (combo) return { content: combo.meaning, score: combo.score }

  const goodCount = seq.split('').filter(c => c === '吉').length
  const badCount = seq.split('').filter(c => c === '凶').length
  if (goodCount > badCount) return { content: '三传吉多凶少，最终向好', score: 5 }
  if (badCount > goodCount) return { content: '三传凶多吉少，需谨慎', score: -5 }
  return { content: '三传吉凶参半，结果待定', score: 0 }
}

// 末传天将裁定
function analyzeFinalTianJiang(sanChuanStr: string): { content: string; score: number } {
  const lines = sanChuanStr.split('\n').filter(l => l.includes('末传'))
  if (lines.length === 0) return { content: '无法获取末传信息', score: 0 }
  const moChuan = lines[0] || ''
  for (const [key, val] of Object.entries(TIAN_JIANG_FINAL)) {
    if (moChuan.includes(key)) return { content: val.verdict, score: val.score }
  }
  return { content: '末传天将不明，裁定待定', score: 0 }
}

// 神煞分析
function analyzeShenSha(): { content: string; score: number } {
  // 基于 doc15 的核心神煞组合
  return {
    content: '（完整神煞分析需结合具体干支，当前输出基于核心组合框架）',
    score: 0
  }
}

export function analyzeLiuren(
  structured: string,
  siKe: string,
  sanChuan: string,
  riGan: string
): LiurenJudgment {
  const layers: LayerJudgmentItem[] = []

  // 第1层：天地盘
  layers.push({
    layer: '天地盘',
    weight: '10%',
    content: '天盘为外在形势，地盘为内在根基。天盘动、地盘静，上神变化=事态走向。需结合具体干支判断大局吉凶。',
    score: 0
  })

  // 第2层：四课
  const skResult = analyzeFourLessons(siKe)
  layers.push({
    layer: '四课',
    weight: '20%',
    content: skResult.content,
    score: skResult.score
  })

  // 第3层：三传
  const scResult = analyzeSanChuan(sanChuan)
  layers.push({
    layer: '三传',
    weight: '30%',
    content: scResult.content,
    score: scResult.score
  })

  // 第4层：十二长生
  layers.push({
    layer: '十二长生',
    weight: '15%',
    content: '需结合日干和用神的十二长生位判断力量强弱。临官/帝旺=力量充沛，绝/墓/死=力量几乎为零。',
    score: 0
  })

  // 第5层：神煞
  const ssResult = analyzeShenSha()
  layers.push({
    layer: '神煞',
    weight: '15%',
    content: ssResult.content,
    score: ssResult.score
  })

  // 第6层：天将（末传裁定）
  const tjResult = analyzeFinalTianJiang(sanChuan)
  layers.push({
    layer: '天将',
    weight: '10%',
    content: tjResult.content,
    score: tjResult.score
  })

  // 第7层：综合结论
  const totalScore = layers.reduce((s, l) => s + l.score, 0)
  const maxPossible = 10 + 8 + 8 + 8 // max possible positive
  const minPossible = -10 - 7 - 8 - 6 // max possible negative
  let conclusion = ''
  let confidence = 50

  if (totalScore > 5) {
    conclusion = '整体趋势向好，事情有望顺利发展。' + (scResult.score > 0 ? '三传走势良好，过程推进顺利。' : '') + (tjResult.score > 0 ? '末传天将吉利，最终结果不错。' : '')
  } else if (totalScore < -3) {
    conclusion = '整体趋势偏凶，需谨慎行事。' + (scResult.score < 0 ? '三传走势不利，过程困难。' : '') + (tjResult.score < 0 ? '末传天将凶险，最终结果不佳。' : '')
  } else {
    conclusion = '吉凶参半，结果取决于具体操作和时机选择。'
  }

  // 确定度
  const absScore = Math.abs(totalScore)
  if (absScore > 12) confidence = 80
  else if (absScore > 8) confidence = 65
  else confidence = 45

  return {
    layers,
    conclusion,
    confidence
  }
}
