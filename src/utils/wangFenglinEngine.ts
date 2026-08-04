import type { DimensionScore, WangFenglinResult, ScoreModifier } from './analysisTypes'
import type { ScenarioConfig, MeasureMode } from './scenarioConfig'
import { getScenarioById, getYongShenDef, getScoringWeights } from './scenarioConfig'
import {
  patternLevelToScore, getPatternCategory,
  DOOR_JIXIONG, DOOR_INTERACTION_MODIFIER,
  wangShuaiToScore, scoreToLevel, scoreToLevelCN,
  getFiveElementRelation,
  calculateSiHaiEnergyWang,
  buildDimensionScore, buildOverallScore,
} from './scoringSystem'
import { lookupPattern } from './qimenPatterns'

const PALACE_ELEMENT: Record<string, string> = {
  '坎宫': '水', '坤宫': '土', '震宫': '木', '巽宫': '木',
  '乾宫': '金', '兑宫': '金', '艮宫': '土', '离宫': '火', '中宫': '土',
}

const GAN_ELEMENT: Record<string, string> = {
  '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土',
  '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水',
}

const NATIVE_MEN: Record<string, string> = {
  '坎宫': '休', '坤宫': '死', '震宫': '伤', '巽宫': '杜',
  '乾宫': '开', '兑宫': '惊', '艮宫': '生', '离宫': '景',
}

const MEN_ELEMENT: Record<string, string> = {
  '休': '水', '生': '土', '伤': '木', '杜': '木',
  '景': '火', '死': '土', '惊': '金', '开': '金',
}

function getWangShuaiCoeff(element: string, moonElement: string): { state: string; coeff: number } {
  if (element === moonElement) return { state: '旺', coeff: 2.0 }
  const sheng = (a: string, b: string) =>
    (a === '木' && b === '火') || (a === '火' && b === '土') ||
    (a === '土' && b === '金') || (a === '金' && b === '水') || (a === '水' && b === '木')
  if (sheng(moonElement, element)) return { state: '相', coeff: 1.5 }
  if (sheng(element, moonElement)) return { state: '休', coeff: 0.8 }
  const ke = (a: string, b: string) =>
    (a === '木' && b === '土') || (a === '土' && b === '水') ||
    (a === '水' && b === '火') || (a === '火' && b === '金') || (a === '金' && b === '木')
  if (ke(element, moonElement)) return { state: '囚', coeff: 0.7 }
  if (ke(moonElement, element)) return { state: '死', coeff: 0.5 }
  return { state: '平', coeff: 1.0 }
}

interface PalaceData {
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
}

function parseGongDetail(g: {
  name: string; basicInfo: string; anganInfo: string;
  specialStatus: string[]; jixingStatus: string[]; rumuStatus: string[]; xingjiamuStatus: string[]
}): PalaceData | null {
  const parts = g.basicInfo.split(' ')
  if (parts.length < 5) return null
  const anganMatch = g.basicInfo.match(/暗干[：:]\s*(\S+)/)
  const angan = anganMatch ? (anganMatch[1] || '') : (g.anganInfo || '').split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c)).join('')
  return {
    name: g.name,
    element: PALACE_ELEMENT[g.name] || '',
    shen: parts[0] || '',
    tianGan: (parts[1] || '').split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c)),
    xing: parts[2] || '',
    diGan: (parts[3] || '').split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c)),
    men: parts[4] || '',
    anGan: angan,
    specialStatus: g.specialStatus || [],
    jixingStatus: g.jixingStatus || [],
    rumuStatus: g.rumuStatus || [],
    xingjiamuStatus: g.xingjiamuStatus || [],
  }
}

function isKongWang(p: PalaceData): boolean {
  return p.specialStatus.includes('空亡') || p.specialStatus.includes('空')
}

function isMenPo(men: string, palaceName: string): boolean {
  const nativeDoor = NATIVE_MEN[palaceName]
  if (!nativeDoor || men === nativeDoor) return false
  const pe = PALACE_ELEMENT[palaceName]
  const me = MEN_ELEMENT[men]
  if (!pe || !me) return false
  const nativeEl = MEN_ELEMENT[nativeDoor]
  return pe === nativeEl && pe !== me
}

function calculateSiHaiEnergy(p: PalaceData): { energy: number; details: Record<string, number> } {
  return calculateSiHaiEnergyWang(p.jixingStatus, p.rumuStatus, isKongWang(p), isMenPo(p.men, p.name))
}

function scoreTianShiGang(
  zhiFuPalace: PalaceData | null,
  moonElement: string,
  // 幺学声·应期四法参数 ↓
  voidBranches?: string,
  horseStar?: string,
  fourPillars?: { year: string; month: string; day: string; hour: string },
  palaces?: PalaceData[],
): DimensionScore {
  const modifiers: ScoreModifier[] = []
  let rawScore = 50

  // ——— 原有：值符旺衰 ———
  if (zhiFuPalace) {
    const ws = getWangShuaiCoeff(PALACE_ELEMENT[zhiFuPalace.name] || '', moonElement)
    rawScore = wangShuaiToScore(ws.coeff)
    if (isKongWang(zhiFuPalace)) {
      rawScore = Math.min(rawScore, 20)
      modifiers.push({ factor: '值符空亡', delta: -30, reason: '天时虚悬' })
    }
    if (zhiFuPalace.rumuStatus.length > 0) {
      rawScore = Math.min(rawScore, 25)
      modifiers.push({ factor: '值符入墓', delta: -25, reason: '天时被锁' })
    }
    if (zhiFuPalace.jixingStatus.length > 0) {
      rawScore = Math.min(rawScore, 30)
      modifiers.push({ factor: '值符击刑', delta: -20, reason: '天时扭曲' })
    }
  }

  // ——— 嵌入幺学声·旬空填实 ———
  if (voidBranches && fourPillars) {
    const dayZhi = fourPillars.day ? fourPillars.day.charAt(1) : ''
    const hourZhi = fourPillars.hour ? fourPillars.hour.charAt(1) : ''
    const voidZhiList = voidBranches.split('').filter(z => '子丑寅卯辰巳午未申酉戌亥'.includes(z))
    if (voidZhiList.length > 0) {
      const filledBy = [dayZhi, hourZhi].filter(z => voidZhiList.includes(z))
      if (filledBy.length > 0) {
        rawScore = Math.min(100, rawScore + 20)
        modifiers.push({ factor: '旬空填实', delta: +20, reason: `空亡${voidZhiList.join('')}被${filledBy.join('')}填实，应期启动` })
      } else {
        rawScore = Math.max(20, rawScore - 5)
        modifiers.push({ factor: '旬空未填', delta: -5, reason: `空亡${voidZhiList.join('')}尚未被填实` })
      }
    }
  }

  // ——— 嵌入幺学声·冲墓开库 ———
  if (palaces && fourPillars) {
    const dayZhi = fourPillars.day ? fourPillars.day.charAt(1) : ''
    const SIX_CHONG: Record<string, string> = { '子': '午', '午': '子', '丑': '未', '未': '丑', '寅': '申', '申': '寅', '卯': '酉', '酉': '卯', '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳' }
    const KU_ZHI: Record<string, string> = { '水': '辰', '火': '戌', '金': '丑', '木': '未', '土': '辰' }
    const voidPalaces = palaces.filter(p => isKongWang(p) || p.rumuStatus.length > 0)
    for (const vp of voidPalaces) {
      const pe = PALACE_ELEMENT[vp.name] || ''
      const kuZhi = KU_ZHI[pe] || ''
      if (kuZhi && SIX_CHONG[dayZhi] === kuZhi) {
        rawScore = Math.min(100, rawScore + 15)
        modifiers.push({ factor: '冲墓开库', delta: +15, reason: `${vp.name}逢冲日${dayZhi}冲开${kuZhi}库，能量释放` })
      }
    }
  }

  // ——— 嵌入幺学声·马星动应 ———
  if (horseStar && palaces && fourPillars) {
    const hs = horseStar.slice(0, 2)
    const dayZhi = fourPillars.day ? fourPillars.day.charAt(1) : ''
    const SIX_CHONG: Record<string, string> = { '子': '午', '午': '子', '丑': '未', '未': '丑', '寅': '申', '申': '寅', '卯': '酉', '酉': '卯', '辰': '戌', '戌': '辰', '巳': '亥', '亥': '巳' }
    if (dayZhi === hs) {
      rawScore = Math.min(100, rawScore + 20)
      modifiers.push({ factor: '马星值日', delta: +20, reason: `马星${hs}值日，动应最强` })
    } else if (SIX_CHONG[dayZhi] === hs) {
      rawScore = Math.min(100, rawScore + 10)
      modifiers.push({ factor: '马星被冲', delta: +10, reason: `马星${hs}被${dayZhi}冲，加速变动` })
    }
  }

  return buildDimensionScore('天时纲（值符+应期）', Math.round(rawScore), 1.0,
    zhiFuPalace
      ? `值符在${zhiFuPalace.name}（${isKongWang(zhiFuPalace) ? '空亡' : getWangShuaiCoeff(PALACE_ELEMENT[zhiFuPalace.name] || '', moonElement).state}于月令）` +
        (modifiers.length > 0 ? ` | 应期修正: ${modifiers.map(m => `${m.factor}${m.delta > 0 ? '+' : ''}${m.delta}`).join(', ')}` : '')
      : '值符位置未知',
    modifiers)
}

function scoreDiLiGang(
  yongShenPalace: PalaceData | null,
): DimensionScore {
  const modifiers: ScoreModifier[] = []
  let rawScore = 50

  if (yongShenPalace) {
    const palaceEl = PALACE_ELEMENT[yongShenPalace.name] || ''
    const tianGan = yongShenPalace.tianGan[0] || ''
    const diGan = yongShenPalace.diGan[0] || ''
    const tianGanEl = GAN_ELEMENT[tianGan] || ''

    // ——— 原有：天干与宫生克 ———
    if (tianGanEl && palaceEl) {
      const rel = getFiveElementRelation(tianGanEl, palaceEl)
      if (rel === `${palaceEl}生${tianGanEl}`) rawScore = 90
      else if (rel === `${tianGanEl}生${palaceEl}`) rawScore = 70
      else if (rel === '比和') rawScore = 75
      else if (rel === `${tianGanEl}克${palaceEl}`) rawScore = 55
      else if (rel === `${palaceEl}克${tianGanEl}`) rawScore = 35
    }

    // ——— 嵌入张志春·格局门宫交互 ———
    const pattern = lookupPattern(tianGan, diGan)
    if (pattern) {
      const base = patternLevelToScore(pattern.level)
      const cat = getPatternCategory(pattern.level)
      const doorJx = DOOR_JIXIONG[yongShenPalace.men] || '平'
      const interactionKey = cat === '中格' ? '中格+任何门' : `${cat}+${doorJx}门`
      const modifier = DOOR_INTERACTION_MODIFIER[interactionKey] || 1.0
      const adjusted = Math.round(base * modifier)

      // 用格局×门交互修正地利分
      if (adjusted > rawScore + 10) {
        modifiers.push({ factor: '格局吉门', delta: adjusted - rawScore, reason: `${pattern.name}(${pattern.level})+${yongShenPalace.men}(${doorJx})，${interactionKey}×${modifier}` })
        rawScore = Math.min(95, adjusted)
      } else if (adjusted < rawScore - 10) {
        modifiers.push({ factor: '格局凶门', delta: adjusted - rawScore, reason: `${pattern.name}(${pattern.level})+${yongShenPalace.men}(${doorJx})，${interactionKey}×${modifier}` })
        rawScore = Math.max(15, adjusted)
      } else {
        modifiers.push({ factor: '格局中性', delta: 0, reason: `${pattern.name}(${pattern.level})+${yongShenPalace.men}` })
      }
    }

    // ——— 原有：空亡 / 门迫 ———
    if (isKongWang(yongShenPalace)) {
      rawScore = Math.min(rawScore, 20)
      modifiers.push({ factor: '用神空亡', delta: -30, reason: '地利虚陷' })
    }
    if (isMenPo(yongShenPalace.men, yongShenPalace.name)) {
      rawScore = Math.min(rawScore, 35)
      modifiers.push({ factor: '门迫', delta: -25, reason: '地利受阻' })
    }
  }

  return buildDimensionScore('地利纲（用神宫+格局门宫）', Math.round(rawScore), 1.0,
    yongShenPalace
      ? `用神在${yongShenPalace.name}，${isKongWang(yongShenPalace) ? '空亡' : '实位'}` +
        (yongShenPalace.tianGan[0] ? ` | 格局${yongShenPalace.tianGan[0]}+${yongShenPalace.diGan[0]}` : '')
      : '用神位置待定',
    modifiers)
}

function scoreRenHeGang(
  yongShenPalace: PalaceData | null,
  // 童坤元·多层改善参数 ↓
  palaces?: PalaceData[],
): DimensionScore {
  const modifiers: ScoreModifier[] = []
  let rawScore = 50

  if (yongShenPalace && yongShenPalace.men) {
    // ——— 基础：门吉凶 ———
    const menJx = DOOR_JIXIONG[yongShenPalace.men]
    if (menJx === '吉') rawScore = 85
    else if (menJx === '平') rawScore = 60
    else if (menJx === '凶') rawScore = 35

    // ——— 嵌入童坤元第一层：门宫关系  ———
    if (isMenPo(yongShenPalace.men, yongShenPalace.name)) {
      rawScore = Math.min(rawScore, 30)
      modifiers.push({ factor: '门迫', delta: -25, reason: '人和受阻，门迫宫' })
    } else {
      const nativeDoor = NATIVE_MEN[yongShenPalace.name]
      if (nativeDoor === yongShenPalace.men) {
        rawScore = Math.min(95, rawScore + 5)
        modifiers.push({ factor: '门得本位', delta: +5, reason: '本宫门得位，人和顺遂' })
      }
    }

    // ——— 嵌入童坤元第二层：暗干格局 ———
    const anGan = yongShenPalace.anGan.split('').filter((c: string) => '甲乙丙丁戊己庚辛壬癸'.includes(c))[0] || ''
    const diGan = yongShenPalace.diGan[0] || ''
    if (anGan && diGan) {
      const agPattern = lookupPattern(anGan, diGan)
      if (agPattern) {
        if (agPattern.level === '大吉' || agPattern.level === '吉') {
          rawScore = Math.min(95, rawScore + 10)
          modifiers.push({ factor: '暗干改善', delta: +10, reason: `暗干${anGan}+地盘${diGan}=${agPattern.name}(${agPattern.level})，暗中有助` })
        } else if (agPattern.level === '凶' || agPattern.level === '大凶') {
          rawScore = Math.max(20, rawScore - 15)
          modifiers.push({ factor: '暗干恶化', delta: -15, reason: `暗干${anGan}+地盘${diGan}=${agPattern.name}(${agPattern.level})，暗中有阻` })
        }
      }
    }

    // ——— 嵌入童坤元第三层：神助八神 ———
    const SHEN_BONUS: Record<string, number> = {
      '值符': 8, '太阴': 5, '六合': 5, '九天': 6,
      '白虎': -8, '玄武': -5,
    }
    const shenDelta = SHEN_BONUS[yongShenPalace.shen] ?? 0
    if (shenDelta > 0) {
      rawScore = Math.min(95, rawScore + shenDelta)
      modifiers.push({ factor: `神助(${yongShenPalace.shen})`, delta: shenDelta, reason: `${yongShenPalace.shen}临宫，人和有助` })
    } else if (shenDelta < 0) {
      rawScore = Math.max(20, rawScore + shenDelta)
      modifiers.push({ factor: `神煞(${yongShenPalace.shen})`, delta: shenDelta, reason: `${yongShenPalace.shen}临宫，人和受阻` })
    }

    // ——— 嵌入童坤元第四层：空亡 ———
    if (isKongWang(yongShenPalace)) {
      rawScore = Math.min(rawScore, 25)
      modifiers.push({ factor: '空亡', delta: -30, reason: '人和虚化' })
    }

    // ——— 嵌入童坤元第五层：四害叠加数 ———
    let siHaiCount = 0
    if (yongShenPalace.jixingStatus.length > 0) siHaiCount++
    if (isMenPo(yongShenPalace.men, yongShenPalace.name)) siHaiCount++
    if (yongShenPalace.rumuStatus.length > 0) siHaiCount++
    if (isKongWang(yongShenPalace)) siHaiCount++
    if (siHaiCount >= 2) {
      rawScore = Math.max(15, rawScore - 10)
      modifiers.push({ factor: '四害叠加', delta: -10, reason: `${siHaiCount}处四害同时出现，多层抑制` })
    } else if (siHaiCount === 0 && !modifiers.some(m => m.delta > 0 && m.factor.includes('神助'))) {
      rawScore = Math.min(90, rawScore + 5)
      modifiers.push({ factor: '无四害', delta: +5, reason: '能量完整无破，人和畅通' })
    }
  }

  return buildDimensionScore('人和纲（门+多层改善）', Math.round(rawScore), 1.0,
    yongShenPalace
      ? `${yongShenPalace.men}${DOOR_JIXIONG[yongShenPalace.men] || '平'}，${isMenPo(yongShenPalace.men, yongShenPalace.name) ? '门迫' : '门位正常'}` +
        (modifiers.length > 0 ? ` | ${modifiers.map(m => `${m.factor}${m.delta > 0 ? '+' : ''}${m.delta}`).join(', ')}` : '')
      : '门待定',
    modifiers)
}

function scoreVerticalChain(
  zhiFuPalace: PalaceData | null,
  zhiShiPalace: PalaceData | null,
  shiGanPalace: PalaceData | null,
): DimensionScore {
  const modifiers: ScoreModifier[] = []
  let rawScore = 60

  if (zhiFuPalace && zhiShiPalace) {
    if (zhiFuPalace.name === zhiShiPalace.name) {
      rawScore = 80
      modifiers.push({ factor: '符使同宫', delta: 20, reason: '战略与执行统一' })
    }
    const rel = getFiveElementRelation(PALACE_ELEMENT[zhiFuPalace.name] || '', PALACE_ELEMENT[zhiShiPalace.name] || '')
    if (rel.includes('生')) {
      rawScore += 10
      modifiers.push({ factor: '符使相生', delta: 10, reason: '纵向链条顺畅' })
    } else if (rel.includes('克')) {
      rawScore -= 15
      modifiers.push({ factor: '符使相克', delta: -15, reason: '纵向链条内耗' })
    }
    if (zhiFuPalace.rumuStatus.length > 0) {
      rawScore -= 15
      modifiers.push({ factor: '值符入墓', delta: -15, reason: '起点能量被封' })
    }
    if (zhiShiPalace.rumuStatus.length > 0) {
      rawScore -= 10
      modifiers.push({ factor: '值使入墓', delta: -10, reason: '执行被锁' })
    }
  }

  return buildDimensionScore('纵向时间链', Math.max(0, Math.min(100, rawScore)), 1.0,
    `值符→值使${shiGanPalace ? '→时干' : ''}时间链`,
    modifiers)
}

function scoreHorizontalNet(
  yongShenPalace: PalaceData | null,
  allPalaces: PalaceData[],
): DimensionScore {
  const modifiers: ScoreModifier[] = []
  let rawScore = 50

  if (yongShenPalace) {
    const yongEl = PALACE_ELEMENT[yongShenPalace.name] || ''
    let shengCount = 0
    let keCount = 0
    for (const p of allPalaces) {
      if (p.name === '中宫' || p.name === yongShenPalace.name) continue
      const pEl = PALACE_ELEMENT[p.name] || ''
      const rel = getFiveElementRelation(pEl, yongEl)
      if (rel.includes('生') && rel.includes(yongEl)) shengCount++
      if (rel.includes('克') && rel.includes(yongEl) && !rel.startsWith(yongEl)) keCount++
    }
    rawScore = 50 + shengCount * 10 - keCount * 10
    if (shengCount > 0) modifiers.push({ factor: '被生支持', delta: shengCount * 10, reason: `${shengCount}宫生用神` })
    if (keCount > 0) modifiers.push({ factor: '被克压制', delta: -keCount * 10, reason: `${keCount}宫克用神` })
  }

  return buildDimensionScore('横向空间网', Math.max(0, Math.min(100, rawScore)), 1.0,
    yongShenPalace ? `用神宫${yongShenPalace.name}在空间网中的通气度` : '待定',
    modifiers)
}

function determineHostGuest(
  scenario: ScenarioConfig,
  mode: MeasureMode,
  riGan: string,
  riGanPalace: PalaceData | null,
  shiGanPalace: PalaceData | null,
): { position: '客' | '主'; reason: string; score: DimensionScore } {
  let position: '客' | '主' = '客'
  let reason = ''
  const modifiers: ScoreModifier[] = []
  let rawScore = 50

  if (mode === 'self') {
    if (riGanPalace) {
      const ws = getWangShuaiCoeff(GAN_ELEMENT[riGan] || '', '')
      if (ws.coeff >= 1.5) {
        position = '客'
        reason = '日干旺相，宜主动出击（为客）'
        rawScore = 80
      } else {
        position = '主'
        reason = '日干休囚，宜防守等待（为主）'
        rawScore = 60
      }
    }
  } else {
    if (shiGanPalace) {
      const tianGan = shiGanPalace.tianGan[0] || ''
      const tianEl = GAN_ELEMENT[tianGan] || ''
      const palEl = PALACE_ELEMENT[shiGanPalace.name] || ''
      if (tianEl && palEl && getFiveElementRelation(tianEl, palEl).includes('生')) {
        position = '客'
        reason = '时干得宫生，事态有利可主动'
        rawScore = 75
      } else {
        position = '主'
        reason = '时干受制，宜守不宜攻'
        rawScore = 55
      }
    }
  }

  return {
    position,
    reason,
    score: buildDimensionScore('主客定位', rawScore, 1.0, reason, modifiers),
  }
}

function generateQuickThreeStep(
  zhiFuPalace: PalaceData | null,
  yongShenPalace: PalaceData | null,
  hostGuest: { position: '客' | '主'; reason: string },
  scenarioLabel?: string,
): string {
  let sb = '【王凤麟三步断局】\n'
  if (scenarioLabel) sb += `测项场景：${scenarioLabel}\n`

  sb += `第一步·看四害：`
  if (yongShenPalace) {
    const siHai = calculateSiHaiEnergy(yongShenPalace)
    if (siHai.energy >= 80) sb += `用神宫无四害（能量${siHai.energy}%），可正常断局\n`
    else sb += `用神宫有四害（能量${siHai.energy}%），${Object.entries(siHai.details).map(([k, v]) => `${k}剩${v}%`).join('、')}。先解四害再断\n`
  } else {
    sb += '用神宫待定\n'
  }

  sb += `第二步·看用神三纲：`
  if (zhiFuPalace) sb += `天时纲→值符在${zhiFuPalace.name}；`
  if (yongShenPalace) sb += `地利纲→用神在${yongShenPalace.name}；人和纲→${yongShenPalace.men}门\n`
  else sb += '待定\n'

  sb += `第三步·定主客：${hostGuest.position === '客' ? '宜为客（主动出击）' : '宜为主（防守等待）'}——${hostGuest.reason}\n`

  return sb
}

function generateYiXingHuanDou(
  yongShenPalace: PalaceData | null,
  allPalaces: PalaceData[],
  scenarioLabel?: string,
): string {
  if (!yongShenPalace) return ''
  let sb = ''
  if (scenarioLabel) sb += `测项场景：${scenarioLabel}\n`
  sb += '【移星换斗建议】\n'
  const fangWei: Record<string, string> = {
    '坎宫': '正北', '坤宫': '西南', '震宫': '正东', '巽宫': '东南',
    '乾宫': '西北', '兑宫': '正西', '艮宫': '东北', '离宫': '正南', '中宫': '中央',
  }
  const fw = fangWei[yongShenPalace.name] || ''

  if (isKongWang(yongShenPalace)) {
    sb += `· 空亡化解：在${fw}方位待空亡填实日时行动（好事填实，坏事出空）\n`
  }
  if (isMenPo(yongShenPalace.men, yongShenPalace.name)) {
    sb += `· 门迫化解：${yongShenPalace.men}门迫宫，用通关五行物品布局${fw}方位\n`
  }
  if (yongShenPalace.jixingStatus.length > 0) {
    sb += `· 击刑化解：${yongShenPalace.jixingStatus.join('、')}，用六合对应字贴于${fw}方位\n`
  }
  if (yongShenPalace.rumuStatus.length > 0) {
    sb += `· 入墓化解：${yongShenPalace.rumuStatus.join('、')}，对宫冲墓或拆象清理${fw}方位\n`
  }

  const goodP = allPalaces.filter(p =>
    p.name !== '中宫' && !isKongWang(p) && !isMenPo(p.men, p.name) &&
    p.rumuStatus.length === 0 && p.jixingStatus.length === 0 &&
    (DOOR_JIXIONG[p.men] === '吉')
  )
  if (goodP.length > 0) {
    sb += `· 吉宫映射：可借${goodP.slice(0, 2).map(p => `${p.name}（${p.men}）`).join('、')}的吉气\n`
  }

  return sb
}

function generateYingQi(
  yongShenPalace: PalaceData | null,
  voidBranches: string,
  horseStar: string,
  scenarioLabel?: string,
): string {
  let sb = ''
  if (scenarioLabel) sb += `测项场景：${scenarioLabel}\n`
  sb += '【应期推断】\n'
  const chong: Record<string, string> = {
    '子': '午', '丑': '未', '寅': '申', '卯': '酉', '辰': '戌', '巳': '亥',
    '午': '子', '未': '丑', '申': '寅', '酉': '卯', '戌': '辰', '亥': '巳',
  }

  if (yongShenPalace) {
    if (isKongWang(yongShenPalace)) {
      const voidChars = voidBranches.split('').filter(c => '子丑寅卯辰巳午未申酉戌亥'.includes(c))
      if (voidChars.length > 0) {
        sb += `· 空亡应期：填实日${voidChars.join('、')}日，冲实日${voidChars.map(c => chong[c] || '').join('、')}日\n`
      }
    }
    if (yongShenPalace.rumuStatus.length > 0) {
      for (const rm of yongShenPalace.rumuStatus) {
        const rmChar = rm.replace('入墓', '').trim()
        if (chong[rmChar]) sb += `· 入墓应期：冲墓日${chong[rmChar]}日\n`
      }
    }
  }

  if (horseStar) {
    sb += `· 马星应期：${horseStar}日${horseStar}时\n`
  }

  return sb
}

export function findYongShenPalace(
  scenario: ScenarioConfig,
  mode: MeasureMode,
  palaces: PalaceData[],
  fourPillars: { year: string; month: string; day: string; hour: string },
): PalaceData | null {
  const yongShenDef = getYongShenDef(scenario, mode)
  const riG = fourPillars.day ? fourPillars.day[0] : ''
  const shiG = fourPillars.hour ? fourPillars.hour[0] : ''

  for (const ys of yongShenDef.primary) {
    if (ys === '日干' && riG) {
      for (const p of palaces) {
        if (p.tianGan.includes(riG)) return p
      }
    } else if (ys === '时干' && shiG) {
      for (const p of palaces) {
        if (p.tianGan.includes(shiG)) return p
      }
    } else if (ys.endsWith('门')) {
      const menName = ys.replace('门', '')
      for (const p of palaces) {
        if (p.men === menName) return p
      }
    } else if ('甲乙丙丁戊己庚辛壬癸'.includes(ys)) {
      for (const p of palaces) {
        if (p.tianGan.includes(ys) || p.diGan.includes(ys)) return p
      }
    } else if (ys.startsWith('天') && ys.length <= 3) {
      const xingName = ys.replace('天', '')
      for (const p of palaces) {
        if (p.xing === xingName) return p
      }
    }
  }

  return null
}

function findStemPalace(palaces: PalaceData[], stem: string): PalaceData | null {
  for (const p of palaces) {
    if (p.tianGan.includes(stem)) return p
  }
  for (const p of palaces) {
    if (p.diGan.includes(stem)) return p
  }
  return null
}

export function wangFenglinAnalysis(
  gongDetails: {
    name: string; basicInfo: string; anganInfo: string;
    specialStatus: string[]; jixingStatus: string[]; rumuStatus: string[]; xingjiamuStatus: string[]
  }[],
  fourPillars: { year: string; month: string; day: string; hour: string },
  starLocation: number | string,
  doorLocation: number | string,
  moonElement: string,
  voidBranches: string,
  horseStar: string,
  scenarioId: string,
  measureMode: MeasureMode,
): WangFenglinResult {
  const scenario: ScenarioConfig = getScenarioById(scenarioId) as ScenarioConfig
  if (!scenario) {
    throw new Error(`Unknown scenario: ${scenarioId}`)
  }

  const palaces = gongDetails.map(parseGongDetail).filter((p): p is PalaceData => p !== null)
  const riG = fourPillars.day ? fourPillars.day.charAt(0) : ''
  const shiG = fourPillars.hour ? fourPillars.hour.charAt(0) : ''

  const locMap: Record<number, string> = { 1: '坎宫', 2: '坤宫', 3: '震宫', 4: '巽宫', 5: '中宫', 6: '乾宫', 7: '兑宫', 8: '艮宫', 9: '离宫' }
  const starLocNum = typeof starLocation === 'number' ? starLocation : parseInt(starLocation as string, 10)
  const doorLocNum = typeof doorLocation === 'number' ? doorLocation : parseInt(doorLocation as string, 10)
  const zhiFuPalace = !isNaN(starLocNum) && locMap[starLocNum]
    ? palaces.find(p => p.name === locMap[starLocNum]) || null
    : null
  const zhiShiPalace = !isNaN(doorLocNum) && locMap[doorLocNum]
    ? palaces.find(p => p.name === locMap[doorLocNum]) || null
    : null

  const yongShenPalace = findYongShenPalace(scenario, measureMode, palaces, fourPillars)
  const riGanPalace = findStemPalace(palaces, riG)
  const shiGanPalace = findStemPalace(palaces, shiG)

  const siHaiEnergy: Record<string, number> = {}
  for (const p of palaces) {
    if (p.name === '中宫') continue
    siHaiEnergy[p.name] = calculateSiHaiEnergy(p).energy
  }

  const tianShiGang = scoreTianShiGang(zhiFuPalace, moonElement, voidBranches, horseStar, fourPillars, palaces)
  const diLiGang = scoreDiLiGang(yongShenPalace)
  const renHeGang = scoreRenHeGang(yongShenPalace, palaces)

  const threeGangScore = (tianShiGang.rawScore + diLiGang.rawScore + renHeGang.rawScore) / 3
  const threeGangDim: DimensionScore = buildDimensionScore(
    '用神三纲',
    Math.round(threeGangScore),
    1.0,
    `天时${tianShiGang.rawScore}+地利${diLiGang.rawScore}+人和${renHeGang.rawScore}`,
    [],
  )

  const verticalChain = scoreVerticalChain(zhiFuPalace, zhiShiPalace, shiGanPalace)
  const horizontalNet = scoreHorizontalNet(yongShenPalace, palaces)

  const hostGuest = determineHostGuest(scenario, measureMode, riG, riGanPalace, shiGanPalace)

  let geJuScore = 50
  if (yongShenPalace) {
    const tianGan = yongShenPalace.tianGan[0] || ''
    const diGan = yongShenPalace.diGan[0] || ''
    const pattern = lookupPattern(tianGan, diGan)
    if (pattern) {
      geJuScore = patternLevelToScore(pattern.level)
      const cat = getPatternCategory(pattern.level)
      const doorJx = DOOR_JIXIONG[yongShenPalace.men] || '平'
      const interactionKey = cat === '中格' ? '中格+任何门' : `${cat}+${doorJx}门`
      const modifier = DOOR_INTERACTION_MODIFIER[interactionKey] || 1.0
      geJuScore = Math.round(geJuScore * modifier)
    }
  }
  const geJuDim = buildDimensionScore('格局定式', geJuScore, 1.0,
    yongShenPalace ? `${yongShenPalace.tianGan[0] || ''}+${yongShenPalace.diGan[0] || ''}格局` : '待定', [])

  const weights = getScoringWeights(scenario, 'wangFenglin')
  const siHaiDim = buildDimensionScore('四害能量',
    yongShenPalace ? calculateSiHaiEnergy(yongShenPalace).energy : 100,
    1.0,
    yongShenPalace ? `用神宫${yongShenPalace.name}四害能量` : '无四害',
    [])

  const allDims = [siHaiDim, threeGangDim, verticalChain, horizontalNet, geJuDim, hostGuest.score]
  const weightedDims = allDims.map((d, i) => ({
    ...d,
    weight: weights[i] || 0.1,
    weightedScore: d.rawScore * (weights[i] || 0.1),
  }))
  const overall = buildOverallScore(weightedDims, 0.85)

  const palaceScores: Record<string, { total: number; level: string; dimensions: DimensionScore[]; confidence: number }> = {}
  for (const p of palaces) {
    if (p.name === '中宫') continue
    const pSiHai = calculateSiHaiEnergy(p)
    const pPattern = lookupPattern(p.tianGan[0] || '', p.diGan[0] || '')
    const pPatternScore = pPattern ? patternLevelToScore(pPattern.level) : 50
    const pDim1 = buildDimensionScore('四害', pSiHai.energy, 0.3, '', [])
    const pDim2 = buildDimensionScore('格局', pPatternScore, 0.25, '', [])
    const pDim3 = buildDimensionScore('门位', DOOR_JIXIONG[p.men] === '吉' ? 80 : DOOR_JIXIONG[p.men] === '平' ? 55 : 30, 0.2, '', [])
    const pDim4 = buildDimensionScore('旺衰', wangShuaiToScore(getWangShuaiCoeff(GAN_ELEMENT[p.tianGan[0] || ''] || '', moonElement).coeff), 0.15, '', [])
    const pDim5 = buildDimensionScore('特殊状态', isKongWang(p) ? 20 : p.rumuStatus.length > 0 ? 30 : p.jixingStatus.length > 0 ? 40 : 80, 0.1, '', [])
    const pOverall = buildOverallScore([pDim1, pDim2, pDim3, pDim4, pDim5], 0.8)
    palaceScores[p.name] = { total: pOverall.total, level: scoreToLevelCN(pOverall.total), dimensions: pOverall.dimensions, confidence: pOverall.confidence }
  }

  const scenarioLabel = scenario.icon + scenario.label
  const quickThreeStep = generateQuickThreeStep(zhiFuPalace, yongShenPalace, hostGuest, scenarioLabel)
  const yiXingHuanDou = generateYiXingHuanDou(yongShenPalace, palaces, scenarioLabel)
  const yingQi = generateYingQi(yongShenPalace, voidBranches, horseStar, scenarioLabel)

  const overallScoreResult = {
    total: overall.total,
    level: overall.level,
    dimensions: weightedDims,
    confidence: overall.confidence,
  }

  return {
    method: '王凤麟用神三纲纵横法',
    overallScore: overallScoreResult,
    palaceScores: Object.fromEntries(
      Object.entries(palaceScores).map(([k, v]) => [k, { total: v.total, level: scoreToLevel(v.total), dimensions: v.dimensions, confidence: v.confidence }])
    ),
    siHaiEnergy,
    threeGang: {
      tianShi: tianShiGang,
      diLi: diLiGang,
      renHe: renHeGang,
    },
    verticalChain: {
      zhiFu: zhiFuPalace?.name || '',
      zhiShi: zhiShiPalace?.name || '',
      shiGan: shiG || '',
      chainScore: verticalChain,
    },
    horizontalNet: {
      yongShenPalace: yongShenPalace?.name || '',
      ventilationScore: horizontalNet,
    },
    hostGuest,
    quickThreeStep,
    yiXingHuanDou,
    yingQi,
  }
}
