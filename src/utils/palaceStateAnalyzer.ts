export interface SymbolState {
  name: string
  element: string
  wangShuai: string
  coefficient: number
}

export interface RiShiRelation {
  title: string
  gan: string
  ganElement: string
  ganWangShuai: string
  ganCoefficient: number
  target: string
  targetElement: string
  relation: string
}

export interface PalaceAnalysis {
  palaceName: string
  palaceElement: string
  moonOrder: string
  moonElement: string
  symbols: SymbolState[]
  relationships: {
    type: string
    description: string
    result: string
  }[]
  riGanRelations: RiShiRelation[]
  shiGanRelations: RiShiRelation[]
  specialStates: string[]
  jixingStates: string[]
  rumuStates: string[]
  xingjiamuStates: string[]
  changshengStates: { type: string; gan: string; state: string }[]
}

export const elementColorMap: Record<string, string> = {
  '木': '#009900',
  '火': '#cc0000',
  '土': '#b8956a',
  '金': '#5b2c6f',
  '水': '#000000'
}

const elementMap: Record<string, string> = {
  '甲': '木', '乙': '木', '丙': '火', '丁': '火',
  '戊': '土', '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水'
}

const starElementMap: Record<string, string> = {
  '蓬': '水', '芮': '土', '冲': '木', '辅': '木', '禽': '土',
  '心': '金', '柱': '金', '任': '土', '英': '火'
}

const doorElementMap: Record<string, string> = {
  '休': '水', '生': '土', '伤': '木', '杜': '木',
  '景': '火', '死': '土', '惊': '金', '开': '金'
}

const palaceElementMap: Record<string, string> = {
  '坎宫': '水', '坤宫': '土', '震宫': '木', '巽宫': '木',
  '中宫': '土', '乾宫': '金', '兑宫': '金', '艮宫': '土', '离宫': '火'
}

const monthElementMap: Record<string, string> = {
  '寅': '木', '卯': '木', '辰': '土',
  '巳': '火', '午': '火', '未': '土',
  '申': '金', '酉': '金', '戌': '土',
  '亥': '水', '子': '水', '丑': '土'
}

function getWangShuai(element: string, moonElement: string): { state: string; coefficient: number } {
  if (element === moonElement) return { state: '旺', coefficient: 2.0 }
  if (
    (element === '木' && moonElement === '水') || (element === '火' && moonElement === '木') ||
    (element === '土' && moonElement === '火') || (element === '金' && moonElement === '土') ||
    (element === '水' && moonElement === '金')
  ) return { state: '相', coefficient: 1.5 }
  if (
    (element === '木' && moonElement === '火') || (element === '火' && moonElement === '土') ||
    (element === '土' && moonElement === '金') || (element === '金' && moonElement === '水') ||
    (element === '水' && moonElement === '木')
  ) return { state: '休', coefficient: 0.8 }
  if (
    (element === '木' && moonElement === '金') || (element === '火' && moonElement === '水') ||
    (element === '土' && moonElement === '木') || (element === '金' && moonElement === '火') ||
    (element === '水' && moonElement === '土')
  ) return { state: '囚', coefficient: 0.7 }
  return { state: '死', coefficient: 0.5 }
}

function getElementRelation(el1: string, el2: string): string {
  if (el1 === el2) return '比和'
  const sheng = (a: string, b: string) =>
    (a === '木' && b === '火') || (a === '火' && b === '土') ||
    (a === '土' && b === '金') || (a === '金' && b === '水') || (a === '水' && b === '木')
  const ke = (a: string, b: string) =>
    (a === '木' && b === '土') || (a === '土' && b === '水') ||
    (a === '水' && b === '火') || (a === '火' && b === '金') || (a === '金' && b === '木')
  if (sheng(el1, el2)) return `${el1}生${el2}`
  if (ke(el1, el2)) return `${el1}克${el2}`
  if (sheng(el2, el1)) return `${el2}生${el1}`
  if (ke(el2, el1)) return `${el2}克${el1}`
  return ''
}

/** 生成带箭头的描述文本。
 *  箭头始终指向被作用方：
 *  生→指向受生方  木 → 火（木生火）
 *  克→指向被克方  金 → 木（金克木）
 *  比和: 无箭头 */
function arrowDesc(name1: string, el1: string, name2: string, el2: string): string {
  if (el1 === el2) return `${name1}(${el1}) — ${name2}(${el2})`
  const sheng = (a: string, b: string) =>
    (a === '木' && b === '火') || (a === '火' && b === '土') ||
    (a === '土' && b === '金') || (a === '金' && b === '水') || (a === '水' && b === '木')
  const ke = (a: string, b: string) =>
    (a === '木' && b === '土') || (a === '土' && b === '水') ||
    (a === '水' && b === '火') || (a === '火' && b === '金') || (a === '金' && b === '木')
  if (sheng(el1, el2)) return `${name1}(${el1}) → ${name2}(${el2})`
  if (ke(el1, el2)) return `${name1}(${el1}) → ${name2}(${el2})`
  if (sheng(el2, el1)) return `${name1}(${el1}) ← ${name2}(${el2})`
  if (ke(el2, el1)) return `${name1}(${el1}) ← ${name2}(${el2})`
  return `${name1}(${el1}) — ${name2}(${el2})`
}

function calcRiShiRelations(
  gan: string, label: string, ganWangShuai: string, ganCoefficient: number,
  starStr: string, tianGans: string[], diGans: string[],
  cleanAngan: string[], doorStr: string, palaceEl: string, palaceName: string
): RiShiRelation[] {
  const ganEl = elementMap[gan] || ''
  if (!ganEl) return []

  const result: RiShiRelation[] = []

  // 日干/时干 vs 宫
  const r1 = getElementRelation(ganEl, palaceEl)
  result.push({ title: `${label}-宫`, gan, ganElement: ganEl, ganWangShuai, ganCoefficient, target: palaceName, targetElement: palaceEl, relation: r1 })

  if (starStr) {
    const starEl = starElementMap[starStr] || ''
    if (starEl) {
      const r = getElementRelation(ganEl, starEl)
      result.push({ title: `${label}-星`, gan, ganElement: ganEl, ganWangShuai, ganCoefficient, target: `天${starStr}星`, targetElement: starEl, relation: r })
    }
  }
  if (doorStr) {
    const doorEl = doorElementMap[doorStr] || ''
    if (doorEl) {
      const r = getElementRelation(ganEl, doorEl)
      result.push({ title: `${label}-门`, gan, ganElement: ganEl, ganWangShuai, ganCoefficient, target: `${doorStr}门`, targetElement: doorEl, relation: r })
    }
  }
  for (const tg of tianGans) {
    const tgEl = elementMap[tg] || ''
    if (tgEl) {
      const r = getElementRelation(ganEl, tgEl)
      result.push({ title: `${label}-天盘干`, gan, ganElement: ganEl, ganWangShuai, ganCoefficient, target: `天盘${tg}`, targetElement: tgEl, relation: r })
    }
  }
  for (const dg of diGans) {
    const dgEl = elementMap[dg] || ''
    if (dgEl) {
      const r = getElementRelation(ganEl, dgEl)
      result.push({ title: `${label}-地盘干`, gan, ganElement: ganEl, ganWangShuai, ganCoefficient, target: `地盘${dg}`, targetElement: dgEl, relation: r })
    }
  }
  for (const ag of cleanAngan) {
    const agEl = elementMap[ag] || ''
    if (agEl) {
      const r = getElementRelation(ganEl, agEl)
      result.push({ title: `${label}-暗干`, gan, ganElement: ganEl, ganWangShuai, ganCoefficient, target: `暗干${ag}`, targetElement: agEl, relation: r })
    }
  }

  return result
}

export function analyzePalace(
  palaceName: string,
  basicInfo: string,
  anganInfo: string,
  fourPillars: { year: string; month: string; day: string; hour: string }
): PalaceAnalysis {
  const parts = basicInfo.split(' ')
  const shenStr = parts[0] || ''
  const tianGanStr = (parts[1] || '').replace(/[\s\u3000]/g, '')
  const starStr = parts[2] || ''
  const diGanStr = (parts[3] || '').replace(/[\s\u3000]/g, '')
  const doorStr = parts[4] || ''

  const monthGanZhi = fourPillars.month
  const monthZhi = monthGanZhi.length >= 2 ? monthGanZhi.substring(1) : '子'
  const moonElement = monthElementMap[monthZhi] || '木'
  const palaceElement = palaceElementMap[palaceName] || '土'

  const symbols: SymbolState[] = []

  if (starStr) {
    const elem = starElementMap[starStr] || ''
    if (elem) {
      const ws = getWangShuai(elem, moonElement)
      symbols.push({ name: `天${starStr}星`, element: elem, wangShuai: ws.state, coefficient: ws.coefficient })
    }
  }

  if (doorStr) {
    const elem = doorElementMap[doorStr] || ''
    if (elem) {
      const ws = getWangShuai(elem, moonElement)
      symbols.push({ name: `${doorStr}门`, element: elem, wangShuai: ws.state, coefficient: ws.coefficient })
    }
  }

  const tianGans = tianGanStr.split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c))
  for (const g of tianGans) {
    const elem = elementMap[g] || ''
    if (elem) {
      const ws = getWangShuai(elem, moonElement)
      symbols.push({ name: `天盘${g}`, element: elem, wangShuai: ws.state, coefficient: ws.coefficient })
    }
  }

  const diGans = diGanStr.split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c))
  for (const g of diGans) {
    const elem = elementMap[g] || ''
    if (elem) {
      const ws = getWangShuai(elem, moonElement)
      symbols.push({ name: `地盘${g}`, element: elem, wangShuai: ws.state, coefficient: ws.coefficient })
    }
  }

  const cleanAngan = (anganInfo || '').replace(/[\s\u3000]/g, '').split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c))
  for (const g of cleanAngan) {
    const elem = elementMap[g] || ''
    if (elem) {
      const ws = getWangShuai(elem, moonElement)
      symbols.push({ name: `暗干${g}`, element: elem, wangShuai: ws.state, coefficient: ws.coefficient })
    }
  }

  // 日干、时干（计算旺衰，后续用于叠加判断）
  const riGan = fourPillars.day ? fourPillars.day.substring(0, 1) : ''
  const shiGan = fourPillars.hour ? fourPillars.hour.substring(0, 1) : ''
  const riGanEl = riGan ? (elementMap[riGan] || '') : ''
  const shiGanEl = shiGan ? (elementMap[shiGan] || '') : ''
  const riGanWs = riGanEl ? getWangShuai(riGanEl, moonElement) : { state: '', coefficient: 0 }
  const shiGanWs = shiGanEl ? getWangShuai(shiGanEl, moonElement) : { state: '', coefficient: 0 }
  if (riGan && riGanEl) {
    symbols.push({ name: `日干${riGan}`, element: riGanEl, wangShuai: riGanWs.state, coefficient: riGanWs.coefficient })
  }
  if (shiGan && shiGanEl) {
    symbols.push({ name: `时干${shiGan}`, element: shiGanEl, wangShuai: shiGanWs.state, coefficient: shiGanWs.coefficient })
  }

  const relationships: { type: string; description: string; result: string }[] = []
  const palaceEl = palaceElement

  // 星-宫
  if (starStr) {
    const starEl = starElementMap[starStr] || ''
    if (starEl) {
      const rel = getElementRelation(starEl, palaceEl)
      const desc = arrowDesc(`天${starStr}星`, starEl, palaceName, palaceEl)
      const result = rel === '比和' ? '比和·吉' :
        rel.includes('生') ? (rel.startsWith(starEl) ? '星生宫·吉' : '宫生星·辅顺') :
        rel.startsWith(starEl) ? '星克宫·凶' : '宫克星·压制'
      relationships.push({ type: '星-宫', description: desc, result })
    }
  }

  // 门-宫
  if (doorStr) {
    const doorEl = doorElementMap[doorStr] || ''
    if (doorEl) {
      const rel = getElementRelation(doorEl, palaceEl)
      const desc = arrowDesc(`${doorStr}门`, doorEl, palaceName, palaceEl)
      const result = rel === '比和' ? '比和·吉' :
        rel.includes('生') ? (rel.startsWith(doorEl) ? '交和·门生宫·吉' : '结义·宫生门·吉') :
        rel.startsWith(doorEl) ? '门迫·凶' : '宫制·凶'
      relationships.push({ type: '门-宫', description: desc, result })
    }
  }

  // 天盘干-门
  for (const tg of tianGans) {
    const tgEl = elementMap[tg] || ''
    if (tgEl && doorStr) {
      const doorEl = doorElementMap[doorStr] || ''
      if (doorEl) {
        const rel = getElementRelation(tgEl, doorEl)
        relationships.push({ type: '天盘干-门', description: arrowDesc(`天盘${tg}`, tgEl, `${doorStr}门`, doorEl), result: rel })
      }
    }
  }

  // 天盘干-地盘干
  for (const tg of tianGans) {
    for (const dg of diGans) {
      const tgEl = elementMap[tg] || ''
      const dgEl = elementMap[dg] || ''
      if (tgEl && dgEl) {
        const rel = getElementRelation(tgEl, dgEl)
        relationships.push({ type: '天-地盘干', description: arrowDesc(`天盘${tg}`, tgEl, `地盘${dg}`, dgEl), result: rel })
      }
    }
  }

  // 暗干-地盘干
  for (const ag of cleanAngan) {
    for (const dg of diGans) {
      const agEl = elementMap[ag] || ''
      const dgEl = elementMap[dg] || ''
      if (agEl && dgEl) {
        const rel = getElementRelation(agEl, dgEl)
        relationships.push({ type: '暗干-地盘干', description: arrowDesc(`暗干${ag}`, agEl, `地盘${dg}`, dgEl), result: `暗格局·${rel}` })
      }
    }
  }

  // 暗干-天盘干
  for (const ag of cleanAngan) {
    for (const tg of tianGans) {
      const agEl = elementMap[ag] || ''
      const tgEl = elementMap[tg] || ''
      if (agEl && tgEl) {
        const rel = getElementRelation(agEl, tgEl)
        relationships.push({ type: '暗干-天盘干', description: arrowDesc(`暗干${ag}`, agEl, `天盘${tg}`, tgEl), result: `·${rel}` })
      }
    }
  }

  // 日干/时干 与宫内符号关系（传入旺衰，体现月令叠加效应）
  const riGanRelations = riGan ? calcRiShiRelations(riGan, '日干', riGanWs.state, riGanWs.coefficient, starStr, tianGans, diGans, cleanAngan, doorStr, palaceEl, palaceName) : []
  const shiGanRelations = shiGan ? calcRiShiRelations(shiGan, '时干', shiGanWs.state, shiGanWs.coefficient, starStr, tianGans, diGans, cleanAngan, doorStr, palaceEl, palaceName) : []

  return {
    palaceName,
    palaceElement: palaceEl,
    moonOrder: monthZhi,
    moonElement,
    symbols,
    relationships,
    riGanRelations,
    shiGanRelations,
    specialStates: [],
    jixingStates: [],
    rumuStates: [],
    xingjiamuStates: [],
    changshengStates: []
  }
}
