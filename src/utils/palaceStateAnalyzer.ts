export interface SymbolState {
  name: string
  element: string
  wangShuai: string
  coefficient: number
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
  specialStates: string[]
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
  const s = element
  const me = moonElement
  if (s === me) return { state: '旺', coefficient: 2.0 }
  if (
    (s === '木' && me === '水') ||
    (s === '火' && me === '木') ||
    (s === '土' && me === '火') ||
    (s === '金' && me === '土') ||
    (s === '水' && me === '金')
  ) return { state: '相', coefficient: 1.5 }
  if (
    (s === '木' && me === '火') ||
    (s === '火' && me === '土') ||
    (s === '土' && me === '金') ||
    (s === '金' && me === '水') ||
    (s === '水' && me === '木')
  ) return { state: '休', coefficient: 0.8 }
  if (
    (s === '木' && me === '金') ||
    (s === '火' && me === '水') ||
    (s === '土' && me === '木') ||
    (s === '金' && me === '火') ||
    (s === '水' && me === '土')
  ) return { state: '囚', coefficient: 0.7 }
  return { state: '死', coefficient: 0.5 }
}

function getElementRelation(el1: string, el2: string): string {
  if (el1 === el2) return '比和'
  if (
    (el1 === '木' && el2 === '火') ||
    (el1 === '火' && el2 === '土') ||
    (el1 === '土' && el2 === '金') ||
    (el1 === '金' && el2 === '水') ||
    (el1 === '水' && el2 === '木')
  ) return `${el1}生${el2}`
  if (
    (el1 === '木' && el2 === '土') ||
    (el1 === '土' && el2 === '水') ||
    (el1 === '水' && el2 === '火') ||
    (el1 === '火' && el2 === '金') ||
    (el1 === '金' && el2 === '木')
  ) return `${el1}克${el2}`
  // reverse
  if (
    (el2 === '木' && el1 === '火') ||
    (el2 === '火' && el1 === '土') ||
    (el2 === '土' && el1 === '金') ||
    (el2 === '金' && el1 === '水') ||
    (el2 === '水' && el1 === '木')
  ) return `${el2}生${el1}`
  if (
    (el2 === '木' && el1 === '土') ||
    (el2 === '土' && el1 === '水') ||
    (el2 === '水' && el1 === '火') ||
    (el2 === '火' && el1 === '金') ||
    (el2 === '金' && el1 === '木')
  ) return `${el2}克${el1}`
  return ''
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

  const relationships: { type: string; description: string; result: string }[] = []
  const palaceEl = palaceElement

  // 星-宫
  if (starStr) {
    const starEl = starElementMap[starStr] || ''
    if (starEl) {
      const rel = getElementRelation(starEl, palaceEl)
      if (rel === '比和') {
        relationships.push({ type: '星-宫', description: `天${starStr}星(${starEl}) 与 ${palaceName}(${palaceEl})`, result: '比和·吉' })
      } else if (rel.includes('生')) {
        const [a, , b] = rel.split(/(生|克)/)
        if (a === starEl) {
          relationships.push({ type: '星-宫', description: `天${starStr}星(${starEl}) → ${palaceName}(${palaceEl})`, result: '星生宫·吉' })
        } else {
          relationships.push({ type: '星-宫', description: `${palaceName}(${palaceEl}) → 天${starStr}星(${starEl})`, result: '宫生星·辅顺' })
        }
      } else if (rel.includes('克')) {
        const [a, , b] = rel.split(/(生|克)/)
        if (a === starEl) {
          relationships.push({ type: '星-宫', description: `天${starStr}星(${starEl}) → ${palaceName}(${palaceEl})`, result: '星克宫·凶' })
        } else {
          relationships.push({ type: '星-宫', description: `${palaceName}(${palaceEl}) → 天${starStr}星(${starEl})`, result: '宫克星·压制' })
        }
      }
    }
  }

  // 门-宫
  if (doorStr) {
    const doorEl = doorElementMap[doorStr] || ''
    if (doorEl) {
      const rel = getElementRelation(doorEl, palaceEl)
      if (rel === '比和') {
        relationships.push({ type: '门-宫', description: `${doorStr}门(${doorEl}) 与 ${palaceName}(${palaceEl})`, result: '比和·吉' })
      } else if (rel.includes('生')) {
        const [a, , b] = rel.split(/(生|克)/)
        if (a === doorEl) {
          relationships.push({ type: '门-宫', description: `${doorStr}门(${doorEl}) → ${palaceName}(${palaceEl})`, result: '交和·门生宫·吉' })
        } else {
          relationships.push({ type: '门-宫', description: `${palaceName}(${palaceEl}) → ${doorStr}门(${doorEl})`, result: '结义·宫生门·吉' })
        }
      } else if (rel.includes('克')) {
        const [a, , b] = rel.split(/(生|克)/)
        if (a === doorEl) {
          relationships.push({ type: '门-宫', description: `${doorStr}门(${doorEl}) → ${palaceName}(${palaceEl})`, result: '门迫·凶' })
        } else {
          relationships.push({ type: '门-宫', description: `${palaceName}(${palaceEl}) → ${doorStr}门(${doorEl})`, result: '宫制·凶' })
        }
      }
    }
  }

  // 天盘干-门
  for (const tg of tianGans) {
    const tgEl = elementMap[tg] || ''
    if (tgEl && doorStr) {
      const doorEl = doorElementMap[doorStr] || ''
      if (doorEl) {
        const rel = getElementRelation(tgEl, doorEl)
        relationships.push({ type: '天干-门', description: `天盘${tg}(${tgEl}) - ${doorStr}门(${doorEl})`, result: rel })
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
        relationships.push({ type: '天-地盘干', description: `天盘${tg}(${tgEl}) - 地盘${dg}(${dgEl})`, result: rel })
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
        relationships.push({ type: '暗干-地盘干', description: `暗干${ag}(${agEl}) - 地盘${dg}(${dgEl})`, result: `暗格局·${rel}` })
      }
    }
  }

  return {
    palaceName,
    palaceElement: palaceEl,
    moonOrder: monthZhi,
    moonElement,
    symbols,
    relationships,
    specialStates: []
  }
}
