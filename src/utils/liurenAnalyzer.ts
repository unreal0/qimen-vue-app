/* 大六壬七层推断引擎 — 基于详细需求说明书15 */
/* 基于具体符号、旺衰、生克的精准分析 */

export interface LiurenJudgment {
  layers: LayerJudgmentItem[]
  conclusion: string
  confidence: number
}

export interface LayerJudgmentItem {
  layer: string
  weight: string
  content: string
  score: number
}

// === 五行生克 ===
const WU_XING: Record<string, string> = {
  '子': '水', '丑': '土', '寅': '木', '卯': '木', '辰': '土', '巳': '火',
  '午': '火', '未': '土', '申': '金', '酉': '金', '戌': '土', '亥': '水',
  '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土', '己': '土',
  '庚': '金', '辛': '金', '壬': '水', '癸': '水',
}

function getWx(s: string): string { return WU_XING[s] || '' }

function getShengKe(a: string, b: string): string {
  if (a === b) return '比和'
  if ((a === '木' && b === '火') || (a === '火' && b === '土') || (a === '土' && b === '金') || (a === '金' && b === '水') || (a === '水' && b === '木')) return `${a}生${b}`
  if ((a === '木' && b === '土') || (a === '火' && b === '金') || (a === '土' && b === '水') || (a === '金' && b === '木') || (a === '水' && b === '火')) return `${a}克${b}`
  if ((b === '木' && a === '火') || (b === '火' && a === '土') || (b === '土' && a === '金') || (b === '金' && a === '水') || (b === '水' && a === '木')) return `${b}生${a}`
  if ((b === '木' && a === '土') || (b === '火' && a === '金') || (b === '土' && a === '水') || (b === '金' && a === '木') || (b === '水' && a === '火')) return `${b}克${a}`
  return ''
}

// === 十二长生（日干对应地支） ===
const CHANG_SHENG: Record<string, string[]> = {
  '甲': ['亥', '子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌'],
  '乙': ['午', '巳', '辰', '卯', '寅', '丑', '子', '亥', '戌', '酉', '申', '未'],
  '丙': ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'],
  '丁': ['酉', '申', '未', '午', '巳', '辰', '卯', '寅', '丑', '子', '亥', '戌'],
  '戊': ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'],
  '己': ['寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑'],
  '庚': ['巳', '午', '未', '申', '酉', '戌', '亥', '子', '丑', '寅', '卯', '辰'],
  '辛': ['子', '亥', '戌', '酉', '申', '未', '午', '巳', '辰', '卯', '寅', '丑'],
  '壬': ['申', '酉', '戌', '亥', '子', '丑', '寅', '卯', '辰', '巳', '午', '未'],
  '癸': ['卯', '寅', '丑', '子', '亥', '戌', '酉', '申', '未', '午', '巳', '辰'],
}

const CS_NAMES = ['长生', '沐浴', '冠带', '临官', '帝旺', '衰', '病', '死', '墓', '绝', '胎', '养']

const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

const TIAN_JIANG_NAMES: Record<string, string> = {
  '贵': '贵人', '滕': '腾蛇', '朱': '朱雀', '六': '六合', '勾': '勾陈',
  '青': '青龙', '空': '天空', '白': '白虎', '常': '太常', '玄': '玄武', '阴': '太阴', '后': '天后'
}

const CS_DESC: Record<string, string> = {
  '长生': '初生有潜力', '沐浴': '桃花期不稳', '冠带': '走向成熟', '临官': '最强执政',
  '帝旺': '鼎盛将衰', '衰': '开始下滑', '病': '带病运行', '死': '终结',
  '墓': '入墓受困', '绝': '气绝无力', '胎': '酝酿中', '养': '暗中滋养'
}

// 解析六壬盘表
function parsePanTable(structured: string): { pos: string; tianGan: string; tianJiang: string; tianPan: string; diPan: string }[] {
  const rows: any[] = []
  const match = structured.match(/【六壬盘】[\s\S]*?(?=\n\n|$)/)
  if (!match) return rows
  const lines = match[0].split('\n').filter(l => ZHI.includes(l.trim().charAt(0)))
  for (const line of lines) {
    const parts = line.split('|').map(s => s.trim())
    if (parts.length >= 5 && parts[0] && parts[1] != null && parts[2] != null && parts[3] != null && parts[4] != null) {
      rows.push({ pos: parts[0], tianGan: parts[1].replace(/\s+/g, ''), tianJiang: parts[2].replace(/\s+/g, ''), tianPan: parts[3].replace(/\s+/g, ''), diPan: parts[4].replace(/\s+/g, '') })
    }
  }
  return rows
}

// 解析四课
function parseSiKe(structured: string): string[] {
  const match = structured.match(/【四课】[\s\S]*?(?=\n\n|$)/)
  if (!match) return []
  return match[0].split('\n').filter(l => l.includes('课'))
}

// 解析三传
function parseSanChuan(structured: string): string[] {
  const match = structured.match(/【三传】[\s\S]*?(?=\n\n|$)/)
  if (!match) return []
  return match[0].split('\n').filter(l => l.includes('传'))
}

// === 第1层：天地盘 ===
function analyzeTianDiPan(panRows: any[], riGanZhi: string): { content: string; score: number } {
  const details: string[] = []
  let keCount = 0
  for (const row of panRows) {
    const tp = row.tianPan || row.pos
    const dp = row.diPan || row.pos
    const tpWx = getWx(tp)
    const dpWx = getWx(dp)
    if (tpWx && dpWx) {
      const sk = getShengKe(tpWx, dpWx)
      if (sk.includes('克')) {
        keCount++
        details.push(`${row.pos}宫：天盘${tp}(${tpWx}) ${sk} 地盘${dp}(${dpWx})`)
      }
    }
  }
  const riGanDiZhi = riGanZhi
  const rd = panRows.find(r => r.pos === riGanDiZhi)
  let riInfo = ''
  if (rd) {
    const sk = getShengKe(getWx(rd.tianPan), getWx(rd.diPan))
    riInfo = `日干地支【${riGanDiZhi}】天盘${rd.tianPan} ${sk.includes('克') ? '克' : sk.includes('生') ? '生' : '比和'}地盘${rd.diPan}`
  }
  let score = 0
  let summary = `天地盘共${panRows.length}宫，${keCount}宫存在天克地。${riInfo}`
  if (details.length > 0) summary += `\n具体克象：${details.slice(0, 4).join('；')}`
  if (keCount > 3) { score = -3; summary += '。多处相克，大局压力大' }
  else if (keCount === 0) { score = 2; summary += '。无克，大局平稳' }
  return { content: summary, score }
}

// === 第2层：四课 ===
function analyzeSiKeDetail(siKeLines: string[]): { content: string; score: number } {
  const details: string[] = []
  for (const line of siKeLines) {
    const parts = line.split(':')
    if (parts.length < 2) continue
    const label = parts[0] ?? ''
    const data = parts.slice(1).join(':').trim()
    const gans = data.split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c))
    const zhis = data.split('').filter(c => '子丑寅卯辰巳午未申酉戌亥'.includes(c))
    const rels: string[] = []
    for (const g of gans) {
      for (const z of zhis) {
        const sk = getShengKe(getWx(g), getWx(z))
        if (sk.includes('克')) rels.push(`${g}(${getWx(g)})克${z}(${getWx(z)})`)
      }
    }
    for (let i = 0; i < gans.length - 1; i++) {
      const sk = getShengKe(getWx(gans[i] || ''), getWx(gans[i + 1] || ''))
      if (sk.includes('克')) rels.push(`${gans[i]}克${gans[i + 1]}`)
    }
    if (rels.length > 0) details.push(`${label}：${rels.join('、')}`)
  }
  if (details.length === 0) return { content: '四课中未见明显相克，表面平静或暗流涌动', score: 2 }
  const score = details.length > 2 ? -5 : -3
  return { content: `四课中存在${details.length}处矛盾：\n${details.join('\n')}`, score }
}

// === 第3层：三传 ===
function analyzeSanChuanDetail(scLines: string[], riGan: string): { content: string; score: number } {
  if (scLines.length < 3) return { content: '三传数据不足', score: 0 }
  const details: string[] = []
  const chuanItems: { label: string; data: string; wx: string; cs: string }[] = []
  for (const line of scLines) {
    const parts = line.split(':')
    if (parts.length < 2) continue
    const label = parts[0] ?? ''
    const data = parts.slice(1).join(':').trim()
    const chars = data.split('').filter(c => !'○◎　 '.includes(c))
    const wxs = chars.map(c => getWx(c)).filter(Boolean)
    const wxStr = wxs.length > 0 ? wxs.join('') : '?'
    let csState = ''
    const lastChar = chars[chars.length - 1] || ''
    if ('甲乙丙丁戊己庚辛壬癸'.includes(riGan)) {
      const table = CHANG_SHENG[riGan]
      if (table && ZHI.includes(lastChar)) {
        const idx = table.indexOf(lastChar)
        if (idx >= 0 && idx < CS_NAMES.length) csState = CS_NAMES[idx] as string
      }
    }
    chuanItems.push({ label, data, wx: wxStr, cs: csState })
  }
  for (const item of chuanItems) {
    let s = `${item.label}：${item.data}（五行${item.wx}）`
    if (item.cs) s += `【${item.cs}—${CS_DESC[item.cs] || ''}】`
    details.push(s)
    // 与日干生克
    const lastC = item.data.split('').filter(c => !'○◎　 '.includes(c)).pop() || ''
    const sk1 = getShengKe(getWx(lastC), getWx(riGan))
    if (sk1.includes('生')) details.push(`  → ${lastC}${sk1}${riGan}，对我有利`)
    else if (sk1.includes('克')) details.push(`  → ${lastC}${sk1}${riGan}，对我不利`)
  }
  let score = 0
  const csStates = chuanItems.map(c => c.cs)
  const goodCs = csStates.filter(c => ['临官', '帝旺', '冠带', '长生'].includes(c)).length
  const badCs = csStates.filter(c => ['墓', '绝', '死', '病'].includes(c)).length
  if (goodCs > badCs) { score = 4; details.push('三传旺衰整体向好') }
  else if (badCs > goodCs) { score = -4; details.push('三传旺衰整体偏弱') }
  return { content: details.join('\n'), score }
}

// === 第4层：十二长生 ===
function analyzeChangSheng(riGan: string, panRows: any[]): { content: string; score: number } {
  const table = CHANG_SHENG[riGan]
  if (!table) return { content: '无法判定日干十二长生', score: 0 }
  const details: string[] = [`日干【${riGan}】十二长生：`]
  for (const row of panRows.slice(0, 6)) {
    const dz = row.diPan || row.pos
    const idx = table.indexOf(dz)
    if (idx >= 0) {
      const state = CS_NAMES[idx] || '?'
      const power = ['临官', '帝旺'].includes(state) ? '★强' : ['墓', '绝', '死'].includes(state) ? '☆弱' : '★中'
      details.push(`  ${row.pos}宫地盘${dz}→${state}${power} ${CS_DESC[state] || ''}`)
    }
  }
  // 找出日干在地盘上的长生位
  const riZhi = ZHI.find((_, i) => panRows[i]?.tianGan === riGan) || ''
  const riIdx = table.indexOf(riZhi)
  const riState = riIdx >= 0 ? CS_NAMES[riIdx] || '' : ''
  let score = 0
  if (['临官', '帝旺'].includes(riState)) { score = 5; details.push(`\n日干在${riZhi}宫为${riState}，力量充沛`) }
  else if (['墓', '绝', '死'].includes(riState)) { score = -5; details.push(`\n日干在${riZhi}宫为${riState}，力量虚弱`) }
  return { content: details.join('\n'), score }
}

// === 第5层：天将 ===
function analyzeTianJiangDetail(panRows: any[], scLines: string[]): { content: string; score: number } {
  const details: string[] = ['各宫天将分布：']
  for (const row of panRows.slice(0, 8)) {
    const tj = row.tianJiang
    const name = TIAN_JIANG_NAMES[tj] || tj
    details.push(`  ${row.pos}宫→${name}`)
  }
  // 末传天将
  const moChuan = scLines.find(l => l.includes('末传')) || ''
  const moData = moChuan.split(':').slice(1).join(':').trim()
  let moTj = '', moScore = 0
  for (const [key, name] of Object.entries(TIAN_JIANG_NAMES)) {
    if (moData.includes(key) || moData.includes(name)) { moTj = name; break }
  }
  const goodTj = ['贵人', '青龙', '六合', '太常', '天后']
  const badTj = ['白虎', '玄武', '天空', '勾陈', '腾蛇']
  if (goodTj.includes(moTj)) { moScore = 7; details.push(`\n末传临【${moTj}】，吉神收尾，结局利好`) }
  else if (badTj.includes(moTj)) { moScore = -6; details.push(`\n末传临【${moTj}】，凶神收尾，结局不利`) }
  else details.push(`\n末传天将待定`)
  return { content: details.join('\n'), score: moScore }
}

// === 第6层：神煞简析 ===
function analyzeShenShaSimple(panRows: any[], structured: string): { content: string; score: number } {
  const info = structured.match(/【基本信息】[\s\S]*?(?=\n\n)/)?.[0] || ''
  const kongWang = info.match(/空亡: (.+)/)?.[1] || ''
  const maXing = info.match(/马星: (.+)/)?.[1] || ''
  const ming = info.match(/命: (.+)/)?.[1] || ''
  const details: string[] = []
  if (kongWang) details.push(`空亡：${kongWang}（此二支落宫能量虚陷）`)
  if (maXing) details.push(`马星：${maXing}（主变动、出行）`)
  if (ming) details.push(`命宫：${ming}（求测者根基）`)
  // 三传入空亡
  const scRaw = structured.match(/【三传】[\s\S]*?(?=\n\n|$)/)?.[0] || ''
  if (kongWang) {
    const kwChars = kongWang.split('')
    for (const ch of kwChars) {
      if (scRaw.includes(ch)) details.push(`⚠三传有地支${ch}入空亡，对应环节易虎头蛇尾`)
    }
  }
  return { content: details.join('\n') || '未见明显神煞冲突', score: details.length > 0 ? -1 : 0 }
}

// === 主函数 ===
export function analyzeLiuren(
  structured: string,
  siKe: string,
  sanChuan: string,
  riGan: string
): LiurenJudgment {
  const panRows = parsePanTable(structured)
  const siKeLines = siKe.split('\n').filter(l => l.includes('课'))
  const scLines = sanChuan.split('\n').filter(l => l.includes('传'))

  const riZhi = structured.match(/四柱:.+\s(\S)$/m)?.[1] || '子'

  const layers: LayerJudgmentItem[] = []

  // 第1层：天地盘
  const tdResult = analyzeTianDiPan(panRows, riZhi)
  layers.push({ layer: '天地盘', weight: '10%', content: tdResult.content, score: tdResult.score })

  // 第2层：四课
  const skResult = analyzeSiKeDetail(siKeLines)
  layers.push({ layer: '四课', weight: '20%', content: skResult.content, score: skResult.score })

  // 第3层：三传
  const scResult = analyzeSanChuanDetail(scLines, riGan)
  layers.push({ layer: '三传', weight: '30%', content: scResult.content, score: scResult.score })

  // 第4层：十二长生
  const csResult = analyzeChangSheng(riGan, panRows)
  layers.push({ layer: '十二长生', weight: '15%', content: csResult.content, score: csResult.score })

  // 第5层：天将
  const tjResult = analyzeTianJiangDetail(panRows, scLines)
  layers.push({ layer: '天将', weight: '10%', content: tjResult.content, score: tjResult.score })

  // 第6层：神煞
  const ssResult = analyzeShenShaSimple(panRows, structured)
  layers.push({ layer: '神煞', weight: '15%', content: ssResult.content, score: ssResult.score })

  // 第7层：综合结论
  const totalScore = layers.reduce((s, l) => s + l.score, 0)
  let conclusion = ''
  let confidence = 50

  if (totalScore > 6) {
    conclusion = '✅ 整体趋势向好。'
    if (scResult.score > 0) conclusion += '三传走势良好，过程推进顺利。'
    if (tjResult.score > 0) conclusion += '末传天将吉利，最终结果利好。'
    if (csResult.score > 0) conclusion += '日干旺相，自身力量充沛。'
  } else if (totalScore < -4) {
    conclusion = '⚠ 整体趋势偏凶，需谨慎。'
    if (scResult.score < 0) conclusion += '三传走势不利，过程多有阻碍。'
    if (tjResult.score < 0) conclusion += '末传天将凶险，结局不乐观。'
    if (csResult.score < 0) conclusion += '日干休囚，自身力量不足。'
  } else {
    conclusion = '◐ 吉凶参半，结果取决于操作及时机。'
  }

  const absScore = Math.abs(totalScore)
  if (absScore > 14) confidence = 80
  else if (absScore > 8) confidence = 65
  else confidence = 45

  return { layers, conclusion, confidence }
}
