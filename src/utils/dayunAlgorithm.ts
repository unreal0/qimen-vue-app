import { cyclical, sTerm } from './qimenAlgorithm'

export interface DaYunInfo {
  index: number
  ganzhi: string
  startYear: number
  endYear: number
  startAge: number
  endAge: number
  shiShenCode: string
}

export interface LiuNianInfo {
  year: number
  age: number
  ganzhi: string
  shiShenCode: string
}

const Gan: readonly string[] = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const Zhi: readonly string[] = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']
const yangGan: readonly string[] = ['甲', '丙', '戊', '庚', '壬']

const ganWuxing: Record<string, string> = {
  '甲': '木', '乙': '木',
  '丙': '火', '丁': '火',
  '戊': '土', '己': '土',
  '庚': '金', '辛': '金',
  '壬': '水', '癸': '水'
}

const zhiCangGan: Record<string, string> = {
  '子': '癸', '丑': '己', '寅': '甲', '卯': '乙',
  '辰': '戊', '巳': '丙', '午': '丁', '未': '己',
  '申': '庚', '酉': '辛', '戌': '戊', '亥': '壬'
}

const wuxingCycle: readonly string[] = ['木', '火', '土', '金', '水']

export function ganZhiToIndex(ganZhi: string): number {
  if (!ganZhi || ganZhi.length < 2) return 0
  const gan = ganZhi[0] as string
  const zhi = ganZhi[1] as string
  const ganIndex = Gan.indexOf(gan)
  const zhiIndex = Zhi.indexOf(zhi)
  if (ganIndex === -1 || zhiIndex === -1) return 0
  for (let i = 0; i < 60; i++) {
    if (i % 10 === ganIndex && i % 12 === zhiIndex) return i
  }
  return 0
}

export function getYearGan(ganZhi: string): string {
  return ganZhi ? (ganZhi[0] as string) : '甲'
}

export function getRiGan(ganZhi: string): string {
  return ganZhi ? (ganZhi[0] as string) : '甲'
}

function isYang(gan: string): boolean {
  return yangGan.includes(gan)
}

function wuxingRelation(gan1: string, gan2: string): number {
  const wx1 = ganWuxing[gan1]
  const wx2 = ganWuxing[gan2]
  if (!wx1 || !wx2) return 0
  if (wx1 === wx2) return 0
  const i1 = wuxingCycle.indexOf(wx1)
  const i2 = wuxingCycle.indexOf(wx2)
  if ((i1 + 1) % 5 === i2) return 1
  if ((i1 + 2) % 5 === i2) return -2
  if ((i1 + 3) % 5 === i2) return 2
  return -1
}

function calcShiShenForGan(riGan: string, targetGan: string): string {
  const sameYinYang = isYang(riGan) === isYang(targetGan)
  const rel = wuxingRelation(riGan, targetGan)
  switch (rel) {
    case 0: return sameYinYang ? '比' : '劫'
    case 1: return sameYinYang ? '食' : '伤'
    case -1: return sameYinYang ? '枭' : '印'
    case -2: return sameYinYang ? '才' : '财'
    case 2: return sameYinYang ? '杀' : '官'
  }
  return ''
}

export function getShiShenCode(riGan: string, ganzhi: string): string {
  if (!ganzhi || ganzhi.length < 2) return ''
  const g = ganzhi[0] as string
  const z = ganzhi[1] as string
  const zhiGan = zhiCangGan[z] || ''
  const ganShiShen = calcShiShenForGan(riGan, g)
  const zhiShiShen = zhiGan ? calcShiShenForGan(riGan, zhiGan) : ''
  return ganShiShen + zhiShiShen
}

export function getDirection(yearGan: string, gender: string): '顺' | '逆' {
  const yang = isYang(yearGan)
  if (gender === 'male') {
    return yang ? '顺' : '逆'
  } else {
    return yang ? '逆' : '顺'
  }
}

const jieIndices: readonly number[] = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22]

function findNextJie(date: Date): Date {
  const y = date.getFullYear()
  for (const ji of jieIndices) {
    const d = sTerm(y, ji)
    if (d > date) return d
  }
  for (const ji of jieIndices) {
    const d = sTerm(y + 1, ji)
    if (d > date) return d
  }
  return sTerm(y + 1, 0)
}

function findPrevJie(date: Date): Date {
  const y = date.getFullYear()
  for (let i = jieIndices.length - 1; i >= 0; i--) {
    const ji = jieIndices[i] as number
    const d = sTerm(y, ji)
    if (d < date) return d
  }
  for (let i = jieIndices.length - 1; i >= 0; i--) {
    const ji = jieIndices[i] as number
    const d = sTerm(y - 1, ji)
    if (d < date) return d
  }
  return sTerm(y - 1, jieIndices[jieIndices.length - 1] as number)
}

export function calculateQiYunAge(birthDate: Date, direction: '顺' | '逆'): number {
  const jieDate = direction === '顺' ? findNextJie(birthDate) : findPrevJie(birthDate)
  const diffDays = Math.abs(jieDate.getTime() - birthDate.getTime()) / 86400000
  return diffDays / 3
}

export function calculateDaYun(cM: number, yearGan: string, gender: string, qiYunAge: number, birthYear: number, riGan: string): DaYunInfo[] {
  const direction = getDirection(yearGan, gender)
  const result: DaYunInfo[] = []

  for (let i = 0; i < 8; i++) {
    let offset: number
    if (direction === '顺') {
      offset = i + 1
    } else {
      offset = -(i + 1)
    }
    const index = ((cM + offset) % 60 + 60) % 60
    const ganzhi = cyclical(index)
    const startAge = qiYunAge + i * 10
    const endAge = startAge + 9
    const startYear = birthYear + startAge
    const endYear = birthYear + endAge
    const shiShenCode = getShiShenCode(riGan, ganzhi)
    result.push({ index: i + 1, ganzhi, startYear, endYear, startAge, endAge, shiShenCode })
  }

  return result
}

export function getLiuNian(dayun: DaYunInfo, birthYear: number, riGan: string): LiuNianInfo[] {
  const result: LiuNianInfo[] = []
  for (let age = dayun.startAge; age <= dayun.endAge; age++) {
    const year = birthYear + age
    const offset = ((year - 4) % 60 + 60) % 60
    const ganzhi = cyclical(offset)
    const shiShenCode = getShiShenCode(riGan, ganzhi)
    result.push({ year, age, ganzhi, shiShenCode })
  }
  return result
}
