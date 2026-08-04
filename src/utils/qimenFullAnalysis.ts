import { baMenData, tianGanData, jiuXingData, baShenData } from './yongShenDictData'
import { lookupPattern } from './qimenPatterns'
import type { YongShenDictItem } from './yongShenDictData'
import type { DualAnalysisResult, HolographicResult, AnalysisComparison } from './analysisTypes'
import type { MeasureMode } from './scenarioConfig'
import { getScenarioById, getScoringWeights, getWeightAdjustmentForMode } from './scenarioConfig'
import { wangFenglinAnalysis } from './wangFenglinEngine'
import {
  patternLevelToScore, getPatternCategory,
  DOOR_JIXIONG, DOOR_INTERACTION_MODIFIER,
  wangShuaiToScore, scoreToLevel,
  getFiveElementRelation,
  calculateSiHaiEnergyWang,
  buildDimensionScore, buildOverallScore,
} from './scoringSystem'

// ============================
// 外部接口类型
// ============================

export interface GongDetailInput {
  name: string
  basicInfo: string
  anganInfo: string
  specialStatus: string[]
  jixingStatus: string[]
  rumuStatus: string[]
  xingjiamuStatus: string[]
}

export interface FullAnalysisInput {
  fourPillars: { year: string; month: string; day: string; hour: string }
  ju: string
  valueStar: string
  starLocation: number | string
  valueDoor: string
  doorLocation: number | string
  voidSpace: { stem: string; branches: string }
  horseStar: string
  moonElement: string
  gongDetails: GongDetailInput[]
}

// ============================
// 内部类型
// ============================

interface ParsedPalace {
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
  basicInfo: string
}

const PALACE_ELEMENT: Record<string, string> = {
  '坎宫': '水', '坤宫': '土', '震宫': '木', '巽宫': '木',
  '乾宫': '金', '兑宫': '金', '艮宫': '土', '离宫': '火', '中宫': '土',
}

const GAN_ELEMENT: Record<string, string> = {
  '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土',
  '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水',
}

const XING_NUM: Record<string, number> = {
  '天蓬': 1, '天芮': 2, '天冲': 3, '天辅': 4, '天禽': 5, '天心': 6, '天柱': 7, '天任': 8, '天英': 9,
}

const GONG_FANG_WEI: Record<string, string> = {
  '坎宫': '正北', '坤宫': '西南', '震宫': '正东', '巽宫': '东南',
  '乾宫': '西北', '兑宫': '正西', '艮宫': '东北', '离宫': '正南', '中宫': '中央',
}

// ============================
// 知识库查找辅助
// ============================

function findGan(name: string): YongShenDictItem | undefined {
  return tianGanData.find(a => a.name.startsWith(name))
}

function findXing(name: string): YongShenDictItem | undefined {
  return jiuXingData.find(a => a.name.replace('天', '') === name)
}

function findMen(name: string): YongShenDictItem | undefined {
  return baMenData.find(a => a.name.replace('门', '') === name)
}

function findShen(name: string): YongShenDictItem | undefined {
  return baShenData.find(a => a.name === name)
}

// ============================
// 五行关系
// ============================

function getElementRelation(el1: string, el2: string): string {
  if (!el1 || !el2) return ''
  if (el1 === el2) return '比和'
  const sheng = (a: string, b: string) =>
    (a === '木' && b === '火') || (a === '火' && b === '土') ||
    (a === '土' && b === '金') || (a === '金' && b === '水') || (a === '水' && b === '木')
  const ke = (a: string, b: string) =>
    (a === '木' && b === '土') || (a === '土' && b === '水') ||
    (a === '水' && b === '火') || (a === '火' && b === '金') || (a === '金' && b === '木')
  if (sheng(el1, el2)) return `${el1}生${el2}`
  if (sheng(el2, el1)) return `${el2}生${el1}`
  if (ke(el1, el2)) return `${el1}克${el2}`
  if (ke(el2, el1)) return `${el2}克${el1}`
  return ''
}

function getWangShuai(element: string, moonElement: string): { state: string; coeff: number } {
  if (element === moonElement) return { state: '旺', coeff: 2.0 }
  const sheng = (a: string, b: string) =>
    (a === '木' && b === '火') || (a === '火' && b === '土') ||
    (a === '土' && b === '金') || (a === '金' && b === '水') || (a === '水' && b === '木')
  const ke = (a: string, b: string) =>
    (a === '木' && b === '土') || (a === '土' && b === '水') ||
    (a === '水' && b === '火') || (a === '火' && b === '金') || (a === '金' && b === '木')
  if (sheng(moonElement, element)) return { state: '相', coeff: 1.5 }
  if (sheng(element, moonElement)) return { state: '休', coeff: 0.8 }
  if (ke(element, moonElement)) return { state: '囚', coeff: 0.7 }
  if (ke(moonElement, element)) return { state: '死', coeff: 0.5 }
  return { state: '平', coeff: 1.0 }
}

// ============================
// parsing 辅助
// ============================

function parseBasicInfo(
  basicInfo: string, anganInfo: string,
  specialStatus: string[], jixing: string[], rumu: string[], xingjiamu: string[],
  gongName: string
): ParsedPalace | null {
  const parts = basicInfo.split(' ')
  if (parts.length < 5) return null
  const anganMatch = basicInfo.match(/暗干[：:]\s*(\S+)/)
  const angan = anganMatch ? (anganMatch[1] || '') : (anganInfo || '').split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c)).join('')
  return {
    name: gongName,
    element: PALACE_ELEMENT[gongName] || '',
    shen: parts[0] || '',
    tianGan: (parts[1] || '').split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c)),
    xing: parts[2] || '',
    diGan: (parts[3] || '').split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c)),
    men: parts[4] || '',
    anGan: angan,
    specialStatus: specialStatus || [],
    jixingStatus: jixing || [],
    rumuStatus: rumu || [],
    xingjiamuStatus: xingjiamu || [],
    basicInfo,
  }
}

function parseAllPalaces(input: FullAnalysisInput): ParsedPalace[] {
  return input.gongDetails.map(g => parseBasicInfo(
    g.basicInfo, g.anganInfo, g.specialStatus,
    g.jixingStatus, g.rumuStatus, g.xingjiamuStatus,
    g.name,
  )).filter((p): p is ParsedPalace => p !== null)
}

function findPalace(palaces: ParsedPalace[], name: string): ParsedPalace | undefined {
  return palaces.find(p => p.name === name)
}

function findStemInPalaces(palaces: ParsedPalace[], stem: string): { palace: ParsedPalace; position: string } | null {
  for (const p of palaces) {
    if (p.tianGan.includes(stem)) return { palace: p, position: '天盘' }
  }
  for (const p of palaces) {
    if (p.diGan.includes(stem)) return { palace: p, position: '地盘' }
  }
  return null
}

function findValuePalace(palaces: ParsedPalace[], location: number | string): ParsedPalace | undefined {
  const locMap: Record<number, string> = { 1: '坎宫', 2: '坤宫', 3: '震宫', 4: '巽宫', 5: '中宫', 6: '乾宫', 7: '兑宫', 8: '艮宫', 9: '离宫' }
  const locNum = typeof location === 'number' ? location : parseInt(location as string, 10)
  if (!isNaN(locNum) && locMap[locNum]) {
    return findPalace(palaces, locMap[locNum])
  }
  return undefined
}

function getMenPo(men: string, palaceName: string): boolean {
  const menWx: Record<string, string> = { '休': '水', '生': '土', '伤': '木', '杜': '木', '景': '火', '死': '土', '惊': '金', '开': '金' }
  const menNative: Record<string, string> = { '坎宫': '休', '坤宫': '死', '震宫': '伤', '巽宫': '杜', '乾宫': '开', '兑宫': '惊', '艮宫': '生', '离宫': '景' }
  if (!menNative[palaceName]) return false
  const pe = PALACE_ELEMENT[palaceName]
  const me = menWx[men]
  if (!pe || !me) return false
  // 门破（门迫）= 门克宫（door element controls palace element）
  return getElementRelation(me, pe) === `${me}克${pe}`
}

function formatMenPoDetail(men: string, palaceName: string): string {
  return getMenPo(men, palaceName) ? '门破（宫克门，通道受阻）' : '门位正常'
}

function hasKongWang(p: ParsedPalace): boolean {
  return p.specialStatus.includes('空亡') || p.specialStatus.includes('空')
}

function hasMaXing(p: ParsedPalace, horseStar: string): boolean {
  if (!horseStar) return false
  const hs = horseStar.slice(0, 2)
  const pzhis: string[] = []
  if (p.anGan) {
    pzhis.push(p.anGan.slice(0, 2))
  }
  const zhiGong: Record<string, string> = { '子': '坎宫', '丑': '艮宫', '寅': '艮宫', '卯': '震宫', '辰': '巽宫', '巳': '巽宫', '午': '离宫', '未': '坤宫', '申': '坤宫', '酉': '兑宫', '戌': '乾宫', '亥': '乾宫' }
  for (const [z, g] of Object.entries(zhiGong)) {
    if (g === p.name) pzhis.push(z)
  }
  return pzhis.some(z => z === hs)
}

// ============================
// ===== 阶段一：四象分析 =====
// ============================

function buildPhase1(palaces: ParsedPalace[], input: FullAnalysisInput): string {
  let sb = ''

  // ——— 象一：逐宫直读 ———
  sb += buildXiangYi(palaces, input)

  // ——— 象二：关系网络 ———
  sb += buildXiangEr(palaces, input)

  // ——— 象三：层级结构 ———
  sb += buildXiangSan(palaces, input)

  // ——— 象四：全息浓缩 ———
  sb += buildXiangSi(palaces, input)

  return sb
}

// === 象一：有意 逐宫直读 ===

function buildXiangYi(palaces: ParsedPalace[], input: FullAnalysisInput): string {
  let sb = '\n\n一、逐宫直读（象一·有意）\n'
  sb += '原则：盘无闲神，见什么读什么。\n'

  for (const p of palaces) {
    if (p.name === '中宫') continue
    sb += `\n【${p.name}（${p.element}）】`

    const shenInfo = findShen(p.shen)
    const xingInfo = findXing(p.xing)
    const menInfo = findMen(p.men)

    if (p.shen) sb += `\n  八神：${p.shen} → ${shenInfo ? '场域气质：' + shenInfo.xiangYi + '。' + (shenInfo.extra?.核心 || '') : p.shen}`
    if (p.xing) sb += `\n  九星：${p.xing} → ${xingInfo ? '行为模式：' + xingInfo.xiangYi + '。' + (xingInfo.extra?.核心 || '') : p.xing}`
    if (p.men) sb += `\n  八门：${p.men} → ${menInfo ? '通道状态：' + menInfo.xiangYi + '。' + (menInfo.extra?.调理 || '') : p.men}（${formatMenPoDetail(p.men, p.name)}）`

    if (p.tianGan.length > 0) {
      const tgDetails = p.tianGan.map(g => {
        const info = findGan(g)
        const pattern = lookupPattern(g, p.diGan[0] || '')
        const patStr = pattern ? `【${pattern.name}】` : ''
        return info ? `${g}（${info.wuXing}）：${info.xiangYi}${patStr}` : g
      }).join('；')
      sb += `\n  天盘干：${p.tianGan.join('、')} → 显性事件：${tgDetails}`
    }

    if (p.diGan.length > 0) {
      const dgDetails = p.diGan.map(g => {
        const info = findGan(g)
        return info ? `${g}（${info.wuXing}）：${info.xiangYi}` : g
      }).join('；')
      sb += `\n  地盘干：${p.diGan.join('、')} → 隐性根基：${dgDetails}`
    }

    if (p.anGan) {
      const anInfo = findGan(p.anGan)
      sb += `\n  暗干：${p.anGan} → ${anInfo ? '潜意识/暗流：' + anInfo.xiangYi : p.anGan}`
    }

    // 特殊状态
    const states: string[] = []
    if (p.specialStatus.length > 0) states.push(...p.specialStatus)
    if (p.jixingStatus.length > 0) states.push(...p.jixingStatus.map(j => `击刑【${j}】`))
    if (p.rumuStatus.length > 0) states.push(...p.rumuStatus.map(r => `入墓【${r}】`))
    if (p.xingjiamuStatus.length > 0) states.push(...p.xingjiamuStatus.map(x => `星挟墓【${x}】`))
    if (hasMaXing(p, input.horseStar)) states.push('马星冲动')
    if (getMenPo(p.men, p.name)) states.push('门破')
    sb += `\n  特殊状态：${states.length > 0 ? states.join('、') : '无四害，能量正常'}`

    // 组合象绘制
    const combos: string[] = []
    if (p.shen && p.xing) combos.push(`${p.shen}的${shenInfo?.xiangYi || ''} + ${p.xing}的${xingInfo?.xiangYi || ''}`)
    if (p.men && p.tianGan.length > 0) combos.push(`${p.men}的${menInfo?.xiangYi || ''} + ${p.tianGan.join('')}的${p.tianGan.map(g => GAN_ELEMENT[g] || '').join('')}能量`)
    if (combos.length > 0) {
      sb += `\n  组合象：${combos[0]} → 画面融合：${p.shen}气场笼罩下的${p.xing}行为模式，经由${p.men}通道释放${p.tianGan.join('')}能量`
    }
  }

  // 特殊状态汇总
  sb += '\n\n  【全盘特殊状态汇总】\n'
  const allJixing = palaces.filter(p => p.jixingStatus.length > 0)
  const allRumu = palaces.filter(p => p.rumuStatus.length > 0)
  const allKong = palaces.filter(p => hasKongWang(p))
  const allMenPo = palaces.filter(p => getMenPo(p.men, p.name))
  const allMa = palaces.filter(p => hasMaXing(p, input.horseStar))
  if (allJixing.length > 0) sb += `  击刑宫位：${allJixing.map(p => `${p.name}（${p.jixingStatus.join('、')}）`).join('、')}\n`
  else sb += '  击刑：无\n'
  if (allRumu.length > 0) sb += `  入墓宫位：${allRumu.map(p => `${p.name}（${p.rumuStatus.join('、')}）`).join('、')}\n`
  else sb += '  入墓：无\n'
  if (allKong.length > 0) sb += `  空亡宫位：${allKong.map(p => p.name).join('、')}\n`
  else sb += '  空亡：无\n'
  if (allMenPo.length > 0) sb += `  门破宫位：${allMenPo.map(p => p.name).join('、')}\n`
  else sb += '  门破：无\n'
  if (allMa.length > 0) sb += `  马星宫位：${allMa.map(p => p.name).join('、')}\n`
  else sb += '  马星：无\n'

  // ——— 值符值使极端风险检测 ———
  sb += '\n  【值符值使 · 极端风险检测】\n'
  const zhiFuPalace = findValuePalace(palaces, input.starLocation)
  const zhiShiPalace = findValuePalace(palaces, input.doorLocation)

  // 值符状态
  if (zhiFuPalace) {
    const zfRisks: string[] = []
    if (hasKongWang(zhiFuPalace)) zfRisks.push('⛔ 空亡——天时虚悬，主力意图不明')
    if (zhiFuPalace.rumuStatus.length > 0) zfRisks.push('⚠ 入墓——天时被锁，能量无法释放')
    if (zhiFuPalace.jixingStatus.length > 0) zfRisks.push('⚠ 击刑——天时扭曲，主力操作异常')
    if (zfRisks.length > 0) {
      sb += `  🔴 值符（${input.valueStar}）落【${zhiFuPalace.name}】极端风险：${zfRisks.join('；')}\n`
    } else {
      const zfWs = getWangShuai(zhiFuPalace.element, input.moonElement)
      sb += `  ✅ 值符（${input.valueStar}）落【${zhiFuPalace.name}】状态${zfWs.state}，无极端风险\n`
    }
  } else {
    sb += `  ⚪ 值符（${input.valueStar}）位置未知\n`
  }

  // 值使状态
  if (zhiShiPalace) {
    const zsRisks: string[] = []
    if (hasKongWang(zhiShiPalace)) zsRisks.push('⛔ 空亡——执行通道虚化，计划落空')
    if (getMenPo(zhiShiPalace.men, zhiShiPalace.name)) zsRisks.push('⚠ 门迫——执行受阻，行动被压制')
    if (zhiShiPalace.jixingStatus.length > 0) zsRisks.push('⚠ 击刑——执行扭曲，过程多波折')
    if (zhiShiPalace.rumuStatus.length > 0) zsRisks.push('⚠ 入墓——执行力被锁，拖延')
    if (zsRisks.length > 0) {
      sb += `  🔴 值使（${input.valueDoor}）落【${zhiShiPalace.name}】极端风险：${zsRisks.join('；')}\n`
    } else {
      const zsMenJx = (() => {
        const m: Record<string, string> = { '休': '吉', '生': '吉', '开': '吉', '杜': '平', '景': '平', '伤': '凶', '死': '凶', '惊': '凶' }
        return m[zhiShiPalace.men] || '平'
      })()
      sb += `  ✅ 值使（${input.valueDoor}）落【${zhiShiPalace.name}】门为${zsMenJx}，无极端风险\n`
    }
  } else {
    sb += `  ⚪ 值使（${input.valueDoor}）位置未知\n`
  }

  // 值符值使关系
  if (zhiFuPalace && zhiShiPalace) {
    const zfEl = PALACE_ELEMENT[zhiFuPalace.name] || ''
    const zsEl = PALACE_ELEMENT[zhiShiPalace.name] || ''
    if (zfEl && zsEl) {
      const rel = getElementRelation(zfEl, zsEl)
      sb += `  值符${zhiFuPalace.name}(${zfEl}) vs 值使${zhiShiPalace.name}(${zsEl})：${rel}——`
      if (rel === '比和') {
        sb += `✅ 主客协调，意图与执行一致\n`
      } else if (rel.includes('生')) {
        sb += `◐ 一方生另一方，需看谁生谁\n`
      } else {
        sb += `⚠ 相克关系，意图与执行之间可能产生冲突\n`
      }
    }
    // 极端风险评级
    const zfRiskCount = [hasKongWang(zhiFuPalace), zhiFuPalace.rumuStatus.length > 0, zhiFuPalace.jixingStatus.length > 0].filter(Boolean).length
    const zsRiskCount = [hasKongWang(zhiShiPalace), getMenPo(zhiShiPalace.men, zhiShiPalace.name), zhiShiPalace.jixingStatus.length > 0, zhiShiPalace.rumuStatus.length > 0].filter(Boolean).length
    const totalRisk = zfRiskCount + zsRiskCount
    if (totalRisk >= 3) {
      sb += `  🚨 极端风险评级：${'⚠'.repeat(Math.min(totalRisk, 5))}（值符${zfRiskCount}项风险 + 值使${zsRiskCount}项风险），建议暂停决策，等待能量修复\n`
    } else if (totalRisk >= 1) {
      sb += `  ⚠ 极端风险评级：低关注（值符${zfRiskCount}项 + 值使${zsRiskCount}项），注意跟踪\n`
    } else {
      sb += `  ✅ 极端风险评级：无异常，值符值使通道畅通\n`
    }
  }

  // ——— 马星状态检测 ———
  sb += '\n  【马星状态】\n'
  const maPalaces = palaces.filter(p => hasMaXing(p, input.horseStar))
  if (maPalaces.length > 0) {
    for (const mp of maPalaces) {
      const maRisks: string[] = []
      if (hasKongWang(mp)) maRisks.push('空亡——马星落空，动而无果')
      if (mp.rumuStatus.length > 0) maRisks.push('入墓——马星被锁，想动动不了')
      if (mp.jixingStatus.length > 0) maRisks.push('击刑——马星扭曲，盲目乱动')
      if (getMenPo(mp.men, mp.name)) maRisks.push('门迫——马星受阻，行动被压制')
      const maTag = input.horseStar ? `马星(${input.horseStar})` : '马星'
      if (maRisks.length > 0) {
        sb += `  🔴 ${maTag}落【${mp.name}】风险：${maRisks.join('；')}\n`
      } else {
        sb += `  ✅ ${maTag}落【${mp.name}】，状态正常，有动势\n`
      }
    }
  } else if (input.horseStar) {
    sb += `  ⚪ 马星(${input.horseStar})未临具体宫位或位置未知\n`
  } else {
    sb += '  ⚪ 无马星\n'
  }

  // ——— 凶星+凶门+凶神+庚组合检测 ———
  sb += '\n  【凶格组合检测（凶星·凶门·凶神·庚）】\n'
  const XIONG_XING = ['天蓬', '天芮', '天英']
  const XIONG_MEN = ['伤', '死', '惊']
  const XIONG_SHEN = ['白虎', '玄武', '腾蛇']
  let foundXiongCombo = false
  for (const p of palaces) {
    if (p.name === '中宫') continue
    const xiongItems: string[] = []
    if (XIONG_XING.includes(p.xing)) xiongItems.push(`凶星${p.xing}`)
    if (XIONG_MEN.includes(p.men)) xiongItems.push(`凶门${p.men}门`)
    if (XIONG_SHEN.includes(p.shen)) xiongItems.push(`凶神${p.shen}`)
    const hasGeng = p.tianGan.includes('庚') || p.diGan.includes('庚')
    if (hasGeng) xiongItems.push('庚')

    if (xiongItems.length >= 3) {
      foundXiongCombo = true
      const severity = xiongItems.length >= 4 ? '🚨' : '🔴'
      const detail = xiongItems.join(' + ')
      let extraNote = ''
      if (xiongItems.filter(i => i.startsWith('凶')).length >= 2 && hasGeng) {
        extraNote = ' —— 凶星凶门凶神中任意两项与庚同宫，极端凶格'
      }
      sb += `  ${severity} ${p.name}：${detail}${extraNote}\n`
      // 宫位内四害叠加
      const sihaiItems: string[] = []
      if (p.jixingStatus.length > 0) sihaiItems.push(`击刑(${p.jixingStatus.join('、')})`)
      if (getMenPo(p.men, p.name)) sihaiItems.push('门迫')
      if (p.rumuStatus.length > 0) sihaiItems.push(`入墓(${p.rumuStatus.join('、')})`)
      if (hasKongWang(p)) sihaiItems.push('空亡')
      if (sihaiItems.length > 0) {
        sb += `    四害叠加：${sihaiItems.join('、')}\n`
      }
    }
  }
  if (!foundXiongCombo) {
    sb += '  ✅ 无凶星+凶门+凶神+庚的极端组合\n'
  }

  // ——— 四害叠加检测（全盘） ———
  sb += '\n  【四害叠加宫位（≥2项四害）】\n'
  let foundSihaiStack = false
  for (const p of palaces) {
    if (p.name === '中宫') continue
    const sihaiItems: string[] = []
    if (p.jixingStatus.length > 0) sihaiItems.push(`击刑`)
    if (getMenPo(p.men, p.name)) sihaiItems.push('门迫')
    if (p.rumuStatus.length > 0) sihaiItems.push(`入墓`)
    if (hasKongWang(p)) sihaiItems.push('空亡')
    if (sihaiItems.length >= 2) {
      foundSihaiStack = true
      const sev = sihaiItems.length >= 3 ? '🚨' : '⚠'
      sb += `  ${sev} ${p.name}：${sihaiItems.join('、')}（${sihaiItems.length}项叠加）`
      // 如果该宫同时有庚，加注
      if (p.tianGan.includes('庚') || p.diGan.includes('庚')) {
        sb += ' + 庚同宫'
      }
      sb += '\n'
    }
  }
  if (!foundSihaiStack) {
    sb += '  ✅ 无四害叠加宫位\n'
  }

  return sb
}

// === 象二：相关 关系网络 ===

function buildXiangEr(palaces: ParsedPalace[], input: FullAnalysisInput): string {
  let sb = '\n\n二、关系网络（象二·相关）\n'
  sb += '原则：没有孤立的事件，只有关系中的事件。\n'

  // — 五行生克网 —
  sb += '\n  【五行生克网】\n'
  for (const p of palaces) {
    if (p.name === '中宫') continue
    const shengShui: string[] = []
    const keShui: string[] = []
    for (const q of palaces) {
      if (q.name === '中宫' || q.name === p.name) continue
      const rel = getElementRelation(p.element, q.element)
      if (rel === `${p.element}生${q.element}`) shengShui.push(`${q.name}（我生之）`)
      if (rel === `${q.element}生${p.element}`) shengShui.push(`${q.name}（生我者）`)
      if (rel === `${p.element}克${q.element}`) keShui.push(`${q.name}（我克之）`)
      if (rel === `${q.element}克${p.element}`) keShui.push(`${q.name}（克我者）`)
    }
    if (shengShui.length > 0 || keShui.length > 0) {
      sb += `  · ${p.name}（${p.element}）：`
      if (shengShui.length > 0) sb += `生克关系：${shengShui.join('、')}；`
      if (keShui.length > 0) sb += `制约关系：${keShui.join('、')}`
      sb += '\n'
    }
  }

  // 能量漩涡
  const keCount: Record<string, number> = {}
  const shengCount: Record<string, number> = {}
  for (const p of palaces) {
    if (p.name === '中宫') continue
    keCount[p.name] = 0
    shengCount[p.name] = 0
    for (const q of palaces) {
      if (q.name === '中宫' || q.name === p.name) continue
      const rel = getElementRelation(p.element, q.element)
      if (rel === `${q.element}克${p.element}`) { keCount[p.name] = (keCount[p.name] ?? 0) + 1 }
      if (rel === `${q.element}生${p.element}`) { shengCount[p.name] = (shengCount[p.name] ?? 0) + 1 }
    }
  }
  const maxKe = Object.entries(keCount).sort((a, b) => b[1] - a[1])[0]
  const maxSheng = Object.entries(shengCount).sort((a, b) => b[1] - a[1])[0]
  if (maxKe && maxKe[1] > 0) sb += `  ★ 能量漩涡：${maxKe[0]}被克最集中（${maxKe[1]}处受克），压力最大；`
  if (maxSheng && maxSheng[1] > 0) sb += `${maxSheng[0]}被生最多（${maxSheng[1]}处受生），能量汇聚\n`
  else sb += '\n'

  // — 核心用神关系链 —
  sb += '\n  【核心用神关系链】\n'
  const riG = input.fourPillars.day ? input.fourPillars.day.charAt(0) : ''
  const shiG = input.fourPillars.hour ? input.fourPillars.hour.charAt(0) : ''
  const nianG = input.fourPillars.year ? input.fourPillars.year.charAt(0) : ''
  const yueG = input.fourPillars.month ? input.fourPillars.month.charAt(0) : ''

  for (const [label, gan] of [['年干（尊长/外部）', nianG], ['月干（同辈/环境）', yueG], ['日干（自身主体）', riG], ['时干（晚辈/事体）', shiG]] as [string, string][]) {
    if (!gan) continue
    const ganPalace = findStemInPalaces(palaces, gan)
    if (ganPalace) {
      const ws = getWangShuai(GAN_ELEMENT[gan] || '', input.moonElement)
      sb += `  · ${label}【${gan}】落${ganPalace.palace.name}（${ganPalace.position}），${GAN_ELEMENT[gan] || ''}${ws.state}于月令`
      const rel = getElementRelation(GAN_ELEMENT[gan] || '', ganPalace.palace.element)
      sb += `，与宫位关系：${rel}`
      if (hasKongWang(ganPalace.palace)) sb += ' ⚠ 落空亡'
      if (ganPalace.palace.rumuStatus.length > 0) sb += ' ⚠ 入墓'
      sb += '\n'
    } else {
      sb += `  · ${label}【${gan}】不现于任何宫天盘或地盘，能量不显\n`
    }
  }

  // — 暗干推导链（★核心创新） —
  sb += '\n  ★【暗干推导链（隐藏因果链）】\n'
  const darkChains = buildDarkStemChains(palaces)
  if (darkChains.length > 0) {
    for (const chain of darkChains) {
      sb += `  ${chain.name}：\n    ${chain.path}\n`
      if (chain.meaning) sb += `    → 翻译：${chain.meaning}\n`
    }
  } else {
    sb += '  全盘无暗干，无明显隐藏因果链\n'
  }

  // — 跨宫符号共鸣 —
  sb += '\n  【跨宫符号共鸣】\n'
  const symbolCount: Record<string, { count: number; palaces: string[] }> = {}
  for (const p of palaces) {
    if (p.name === '中宫') continue
    const allGans = [...p.tianGan, ...p.diGan]
    if (p.anGan) allGans.push(p.anGan)
    for (const g of allGans) {
      if (!symbolCount[g]) symbolCount[g] = { count: 0, palaces: [] }
      symbolCount[g].count++
      if (!symbolCount[g].palaces.includes(p.name)) symbolCount[g].palaces.push(p.name)
    }
  }
  const frequent = Object.entries(symbolCount).filter(([, v]) => v.count >= 2).sort((a, b) => b[1].count - a[1].count)
  if (frequent.length > 0) {
    for (const [sym, info] of frequent) {
      const ganInfo = findGan( sym)
      sb += `  · ${sym}出现${info.count}次（${info.palaces.join('、')}）→ ${ganInfo ? ganInfo.xiangYi : sym}。全盘反复出现的符号说明该主题贯穿始终\n`
    }
  } else {
    sb += '  无跨宫重复符号\n'
  }

  // — 矛盾点必究 —
  sb += '\n  【矛盾点必究】\n'
  const conflicts: string[] = []
  for (const p of palaces) {
    if (p.name === '中宫') continue
    if (hasKongWang(p) && (p.men === '生门' || p.men === '开门')) {
      conflicts.push(`${p.name}有${p.men}主吉但落空亡 → 机会存在但根基不稳，吉事减等`)
    }
    if (p.rumuStatus.length > 0 && (p.men === '生门' || p.men === '休门')) {
      conflicts.push(`${p.name}有${p.men}但入墓 → 能量被锁，需破墓方能发挥`)
    }
    if (p.jixingStatus.length > 0 && p.men === '景门') {
      conflicts.push(`${p.name}击刑+景门 → 文书/名声之事易生扭曲`)
    }
  }
  if (conflicts.length > 0) {
    for (const c of conflicts) {
      sb += `  ⚠ ${c}\n`
    }
  } else {
    sb += '  暂无明显矛盾点\n'
  }

  return sb
}

function buildDarkStemChains(palaces: ParsedPalace[]): { name: string; path: string; meaning: string }[] {
  const chains: { name: string; path: string; meaning: string }[] = []
  const visited = new Set<string>()

  for (const start of palaces) {
    if (!start.anGan || start.name === '中宫') continue
    if (visited.has(start.name)) continue

    const path: string[] = []
    const chainPalaces: string[] = []
    let currentStem = start.anGan
    let currentPalace = start
    let steps = 0
    const seen = new Map<string, number>()

    while (steps < 6) {
      const key = `${currentPalace.name}:${currentStem}`
      if (seen.has(key)) {
        path.push(`[循环闭合至${currentPalace.name}]`)
        break
      }
      seen.set(key, steps)
      chainPalaces.push(currentPalace.name)

      const stepStr = steps === 0
        ? `${currentPalace.name}暗干${currentStem}`
        : `→ ${currentPalace.name}${'暗干'}${currentStem}`
      path.push(stepStr)

      // Find where this stem appears next
      const next = findStemInPalaces(palaces, currentStem)
      if (!next) {
        path.push(`→ [${currentStem}不现于天盘或地盘，链条断裂]`)
        break
      }

      if (hasKongWang(next.palace)) {
        path.push(`→ ${next.palace.name}${next.position}${currentStem}[空亡终止]`)
        chainPalaces.push(next.palace.name)
        visited.add(next.palace.name)
        break
      }

      if (next.palace.rumuStatus.length > 0) {
        path.push(`→ ${next.palace.name}${next.position}${currentStem}[入墓终止]`)
        chainPalaces.push(next.palace.name)
        visited.add(next.palace.name)
        break
      }

      currentPalace = next.palace
      currentStem = next.palace.anGan

      if (!currentStem) {
        path.push(`→ ${currentPalace.name}无暗干[终止]`)
        break
      }

      steps++
    }

    for (const cp of chainPalaces) visited.add(cp)

    if (path.length > 1) {
      const ganNames = path
        .filter(s => s.includes('暗干'))
        .map(s => s.match(/暗干(\S)/)?.[1] || '')
        .filter(Boolean)

      const meaning = ganNames.length > 0
        ? ganNames.map(g => {
          const info = findGan( g)
          return info ? `${g}=${info.xiangYi.split('、')[0]}` : g
        }).join('→')
        : ''

      const chainName = ganNames.map(g => {
        const info = findGan( g)
        return info ? info.xiangYi.split('、')[0] : g
      }).filter(Boolean).join('→')

      chains.push({
        name: `链: ${chainPalaces.join('→')}（${chainName || '能量传导'}）`,
        path: path.join(''),
        meaning: `因为「${ganNames.join('」导致「')}」${meaning ? '→ ' + meaning : ''}`,
      })
    }
  }

  return chains
}

// === 象三：系统 层级结构 ===

function buildXiangSan(palaces: ParsedPalace[], input: FullAnalysisInput): string {
  let sb = '\n\n三、层级结构（象三·系统）\n'
  sb += '原则：盘是一个帝国，有君臣佐使。\n'

  // 值符定位
  const zhiFuPalace = findValuePalace(palaces, input.starLocation)
  const zhiShiPalace = findValuePalace(palaces, input.doorLocation)

  sb += '\n  【值符定位·君】最高意志、核心趋向\n'
  if (zhiFuPalace) {
    sb += `  · 值符（${input.valueStar}）在${zhiFuPalace.name}`
    const states: string[] = []
    if (hasKongWang(zhiFuPalace)) states.push('⚠ 空亡：核心意志虚悬，缺乏方向感')
    if (zhiFuPalace.rumuStatus.length > 0) states.push('⚠ 入墓：核心能量被锁，发挥不出')
    if (zhiFuPalace.jixingStatus.length > 0) states.push('⚠ 击刑：核心力量扭曲，决策易出偏差')
    if (states.length > 0) sb += `，${states.join('；')}`
    else sb += '，无四害，核心意志有力，方向清晰'
    sb += '\n'
  } else {
    sb += `  · 值符（${input.valueStar}）位置无法定位\n`
  }

  // 值使定位
  sb += '\n  【值使定位·臣】执行通道、操作手\n'
  if (zhiShiPalace) {
    sb += `  · 值使（${input.valueDoor}）在${zhiShiPalace.name}`
    const states: string[] = []
    if (hasKongWang(zhiShiPalace)) states.push('⚠ 空亡：执行通道虚化，有令不行')
    if (getMenPo(zhiShiPalace.men, zhiShiPalace.name)) states.push('⚠ 门破：执行受阻')
    if (states.length > 0) sb += `，${states.join('；')}`
    else sb += '，执行通道顺畅'
    sb += '\n'

    // 值符-值使关系
    if (zhiFuPalace) {
      const rel = getElementRelation(zhiFuPalace.element, zhiShiPalace.element)
      sb += `  · 君臣关系：值符${zhiFuPalace.element} → 值使${zhiShiPalace.element}，${rel}`
      if (zhiFuPalace.name === zhiShiPalace.name) sb += '（同宫，战略与战术完全统一）'
      else if (rel.startsWith(zhiFuPalace.element + '生')) sb += '（君生臣，战略庇护执行，理想状态）'
      else if (rel.startsWith(zhiFuPalace.element + '克')) sb += '（君克臣，战略压迫执行，令行禁止但易损耗）'
      else if (rel.includes('生' + zhiFuPalace.element)) sb += '（臣生君，执行反哺战略）'
      else if (rel.includes('克' + zhiFuPalace.element)) sb += '（臣克君，执行反抗战略，系统有内耗）'
      sb += '\n'
    }
  } else {
    sb += `  · 值使（${input.valueDoor}）位置无法定位\n`
  }

  // 系统崩溃级联
  sb += '\n  【系统崩溃级联分析】\n'
  if (zhiFuPalace && zhiShiPalace) {
    const fuProblem = hasKongWang(zhiFuPalace) || zhiFuPalace.rumuStatus.length > 0 || zhiFuPalace.jixingStatus.length > 0
    const shiProblem = hasKongWang(zhiShiPalace) || getMenPo(zhiShiPalace.men, zhiShiPalace.name)

    if (fuProblem || shiProblem) {
      sb += '  ⚠ 级联路径：'
      const path: string[] = []
      if (fuProblem) {
        path.push(`值符（${zhiFuPalace.name}）有恙`)
        const fuRel = getElementRelation(zhiFuPalace.element, zhiShiPalace.element)
        path.push(`${fuRel}传导至值使（${zhiShiPalace.name}）`)
      }
      if (shiProblem) path.push(`值使（${zhiShiPalace.name}）本身有恙`)
      sb += path.join('→') + '\n'
      // 找最终堆积宫
      const pressurePalaces = palaces.filter(p => {
        if (p.name === '中宫') return false
        let pCount = 0
        for (const q of palaces) {
          if (q.name === '中宫' || q.name === p.name) continue
          const rel = getElementRelation(p.element, q.element)
          if (rel === `${q.element}克${p.element}` || rel === `${q.element}生${p.element}`) pCount++
        }
        return pCount >= 2
      })
      if (pressurePalaces.length > 0) {
        sb += `  → 最终压力堆积宫位：${pressurePalaces.map(p => p.name).join('、')}\n`
      }
    } else {
      sb += '  值符值使均无四害，系统运行正常，无级联风险\n'
    }
  }

  // 八门系统健康度
  sb += '\n  【八门系统健康度】\n'
  const menStats: { men: string; palace: string; status: string }[] = []
  for (const p of palaces) {
    if (p.name === '中宫') continue
    if (p.men) {
      const issues: string[] = []
      if (getMenPo(p.men, p.name)) issues.push('门破')
      if (hasKongWang(p)) issues.push('空亡')
      if (p.rumuStatus.length > 0) issues.push('入墓')
      menStats.push({
        men: p.men,
        palace: p.name,
        status: issues.length > 0 ? issues.join('+') : '正常',
      })
    }
  }
  const healthy = menStats.filter(m => m.status === '正常').length
  const sick = menStats.filter(m => m.status !== '正常').length
  sb += `  · 八门健康：${healthy}门正常，${sick}门有恙\n`
  for (const ms of menStats) {
    if (ms.status !== '正常') {
      sb += `  · ⚠ ${ms.men}（${ms.palace}）：${ms.status}\n`
    }
  }
  if (sick > 3) sb += '  ⚠ 超过3门有恙，系统整体运行不良，需优先调理\n'
  else sb += '  系统整体运行良好\n'

  return sb
}

// === 象四：全息 镜像浓缩 ===

function buildXiangSi(palaces: ParsedPalace[], input: FullAnalysisInput): string {
  let sb = '\n\n四、全息浓缩（象四·全息）\n'
  sb += '原则：一宫即是一乾坤，微尘见大千。\n'

  // 单宫全息提取 - 找到最核心的宫位
  const corePalace = findCorePalace(palaces, input)
  if (corePalace) {
    sb += '\n  【单宫全息·核心宫】\n'
    sb += `  · 核心宫位：${corePalace.name}（${corePalace.element}）\n`
    sb += `  · 状态提问：当前能量状态为「${hasKongWang(corePalace) ? '虚' : corePalace.rumuStatus.length > 0 ? '锁' : '充'}」\n`
    sb += `  · 场域气质：${corePalace.shen}（${findShen(corePalace.shen)?.xiangYi || ''}）\n`
    sb += `  · 行为模式：${corePalace.xing}（${findXing(corePalace.xing)?.xiangYi || ''}）\n`
    sb += `  · 通道状态：${corePalace.men}（${findMen(corePalace.men)?.xiangYi || ''}）\n`
    sb += `  · 显性事件：${corePalace.tianGan.join('')}\n`
    sb += `  · 隐性根基：${corePalace.diGan.join('')}\n`
    if (corePalace.anGan) sb += `  · 暗流涌动：暗干${corePalace.anGan}\n`
  }

  // 马星全息
  sb += '\n  【马星全息·时间编码】\n'
  if (input.horseStar) {
    const maPalace = palaces.find(p => hasMaXing(p, input.horseStar))
    sb += `  · 马星在${input.horseStar}`
    if (maPalace) {
      sb += `（${maPalace.name}）`
      sb += `，代表此刻正在发生变化的节点`
      if (maPalace.men === '开门' || maPalace.men === '生门') sb += '，吉门被冲动，变化为吉'
      else if (maPalace.men === '死门' || maPalace.men === '惊门') sb += '，凶门被冲动，变化带来压力'
      sb += '\n'
    } else {
      sb += '，代表事件正在加速变化中\n'
    }
  } else {
    sb += '  无马星，近期无剧烈变动\n'
  }

  // 空亡全息
  sb += '\n  【空亡全息·故事留白】\n'
  const voidPalaces = palaces.filter(p => hasKongWang(p))
  if (voidPalaces.length > 0) {
    for (const vp of voidPalaces) {
      sb += `  · ${vp.name}空亡 → 此宫是故事的「留白处」，待填充`
      if (vp.shen === '值符' || vp.men === '值符' || vp.men === '开门' || vp.men === '生门') {
        sb += '（核心宫空亡，吉事减等，坏事出空，待填实）'
      }
      sb += '\n'
    }
  } else {
    sb += '  全盘无空亡，故事饱满无留白\n'
  }

  // 能量总结压缩（灵魂三问）
  sb += '\n  ★【能量总结压缩】（灵魂三问）\n'

  // 一句词形容
  const oneWord = summarizeOneWord(palaces, input)
  sb += `  · 此盘只用一个词形容：${oneWord}\n`

  // 核心宫
  if (corePalace) {
    sb += `  · 此盘最核心的宫位：${corePalace.name}（因${[
      corePalace.name === findValuePalace(palaces, input.starLocation)?.name ? '值符在此' : '',
      corePalace.name === findValuePalace(palaces, input.doorLocation)?.name ? '值使在此' : '',
      corePalace.men === '生门' ? '财门在此' : corePalace.men === '开门' ? '事业门在此' : '',
      corePalace.shen === '值符' ? '神首在此' : '',
    ].filter(Boolean).join('、')}）\n`
  }

  // 一句忠告
  sb += `  · 此盘一句忠告：${summarizeAdvice(palaces, input)}\n`

  return sb
}

function findCorePalace(palaces: ParsedPalace[], input: FullAnalysisInput): ParsedPalace | undefined {
  const zhiFuP = findValuePalace(palaces, input.starLocation)
  const scores: { palace: ParsedPalace; score: number }[] = []

  for (const p of palaces) {
    if (p.name === '中宫') continue
    let score = 0
    if (p.shen === '值符') score += 5
    if (p === zhiFuP) score += 8
    if (p.men === '生门' || p.men === '开门') score += 4
    if (p.tianGan.some(g => g === input.fourPillars.day?.charAt(0))) score += 6
    if (p.tianGan.some(g => g === input.fourPillars.hour?.charAt(0))) score += 3
    if (!hasKongWang(p) && p.rumuStatus.length === 0) score += 2
    scores.push({ palace: p, score })
  }

  scores.sort((a, b) => b.score - a.score)
  return scores[0]?.palace
}

function summarizeOneWord(palaces: ParsedPalace[], input: FullAnalysisInput): string {
  const keywords: string[] = []
  const zhiFuP = findValuePalace(palaces, input.starLocation)

  if (zhiFuP) {
    if (hasKongWang(zhiFuP)) keywords.push('虚悬')
    else if (zhiFuP.rumuStatus.length > 0) keywords.push('困锁')
    else keywords.push('有主')
  }

  const menSet = new Set(palaces.filter(p => p.name !== '中宫').map(p => p.men))
  if (menSet.has('生门') && menSet.has('开门')) keywords.push('通达')
  else if (menSet.has('死门') && menSet.has('惊门')) keywords.push('压力')

  const ma = palaces.find(p => hasMaXing(p, input.horseStar))
  if (ma) keywords.push('待动')

  const voidP = palaces.filter(p => hasKongWang(p))
  if (voidP.length > 2) keywords.push('虚位')
  if (voidP.length === 0) keywords.push('饱满')

  const jixingP = palaces.filter(p => p.jixingStatus.length > 0)
  if (jixingP.length > 1) keywords.push('扭曲')

  return keywords.length > 0 ? keywords.join('·') : '中正平和'
}

function summarizeAdvice(palaces: ParsedPalace[], input: FullAnalysisInput): string {
  const zhiFuP = findValuePalace(palaces, input.starLocation)
  const zhiShiP = findValuePalace(palaces, input.doorLocation)
  const advices: string[] = []

  if (zhiFuP && hasKongWang(zhiFuP)) {
    advices.push('核心方向未定，先明确大方向再行动')
  }

  const menPoP = palaces.filter(p => getMenPo(p.men, p.name))
  if (menPoP.length > 1) {
    advices.push('多处门破，执行层面阻力大，先疏通再推进')
  }

  const maP = palaces.find(p => hasMaXing(p, input.horseStar))
  if (maP) {
    if (maP.men === '生门' || maP.men === '开门') advices.push('马星冲动吉门，宜在冲动之时顺势而为')
    else advices.push('马星冲动凶门，忌在变动之时盲目决策')
  }

  if (zhiFuP && zhiShiP && getElementRelation(zhiFuP.element, zhiShiP.element).includes('克')) {
    advices.push('君臣相克，注意上下级沟通，避免内耗')
  }

  const shengP = palaces.find(p => p.men === '生门')
  if (shengP) {
    if (hasKongWang(shengP)) advices.push('财运机会在虚处，待填实后方可投入')
    else if (shengP.rumuStatus.length === 0) advices.push('生门得位无四害，把握财运窗口期')
  }

  return advices.length > 0
    ? advices.join('；')
    : '此盘能量总体平衡，顺势而为即可'
}

// ============================
// ===== 阶段二：拆补调理 =====
// ============================

function buildPhase2(palaces: ParsedPalace[]): string {
  let sb = '\n\n────────── 第二阶段 · 破局与修复 ──────────\n'

  sb += '\n一、拆解错误能量流\n'
  sb += buildChai(palaces)

  sb += '\n二、修复能量通路\n'
  sb += buildBu(palaces)

  sb += '\n三、调理事物的选择法则\n'
  sb += buildWuJian(palaces)

  sb += '\n四、调理层次的递进\n'
  sb += buildTiaoLi(palaces)

  return sb
}

function buildChai(palaces: ParsedPalace[]): string {
  let sb = ''

  // 找被克最集中和被生最集中的宫位
  const keCount: Record<string, string[]> = {}
  const shengCount: Record<string, string[]> = {}
  for (const p of palaces) {
    if (p.name === '中宫') continue
    keCount[p.name] = []
    shengCount[p.name] = []
    for (const q of palaces) {
      if (q.name === '中宫' || q.name === p.name) continue
      const rel = getElementRelation(p.element, q.element)
      if (rel === `${q.element}克${p.element}`) keCount[p.name]!.push(`${q.element}克${p.element}（来自${q.name}）`)
      if (rel === `${q.element}生${p.element}`) shengCount[p.name]!.push(`${q.element}生${p.element}（来自${q.name}）`)
    }
  }

  const maxKe = Object.entries(keCount).sort((a, b) => b[1].length - a[1].length)[0]
  if (maxKe && maxKe[1].length > 0) {
    sb += `  · 被克最集中的宫：${maxKe[0]}（${maxKe[1].join('、')}）\n`
    sb += `    → 拆解方向：用「通关」法——在${maxKe[0]}引入中间五行能量化解相克关系\n`
  }

  // 找暗干链终极症结
  sb += '  · 暗干链症结检查：\n'
  for (const p of palaces) {
    if (p.rumuStatus.length > 0) {
      sb += `    → ${p.name}入墓（${p.rumuStatus.join('、')}），能量被封存，需「破墓」\n`
    }
    if (p.jixingStatus.length > 0) {
      sb += `    → ${p.name}击刑（${p.jixingStatus.join('、')}），能量扭曲，需「冲刑」\n`
    }
  }

  return sb
}

function buildBu(palaces: ParsedPalace[]): string {
  let sb = ''

  // 补生路
  for (const p of palaces) {
    if (p.name === '中宫') continue
    if (p.rumuStatus.length > 0 || hasKongWang(p)) {
      const shengThis = palaces.filter(q => {
        if (q.name === '中宫' || q.name === p.name) return false
        const rel = getElementRelation(q.element, p.element)
        return rel === `${q.element}生${p.element}`
      })
      if (shengThis.length > 0) {
        sb += `  · 补生路：${p.name}应受${shengThis.map(s => s.name).join('、')}之生，但`
        if (p.rumuStatus.length > 0) sb += `因入墓无法接收`
        else sb += `因空亡无法承接`
        sb += `，需先破墓/填实再引生\n`
      }
    }
  }

  // 填空亡
  const voidPalaces = palaces.filter(p => hasKongWang(p))
  if (voidPalaces.length > 0) {
    sb += `  · 填实空亡：\n`
    for (const vp of voidPalaces) {
      const fw = GONG_FANG_WEI[vp.name] || ''
      if (vp.men === '生门' || vp.men === '开门' || vp.shen === '值符') {
        sb += `    → ${vp.name}（${fw}）空亡，内有${vp.men}等重要符号：吉事需填实后才显效，可在对应空亡地支日时行事\n`
      } else {
        sb += `    → ${vp.name}（${fw}）空亡：若问凶事则出空即无，不填自消\n`
      }
    }
  }

  // 破墓库
  const tombPalaces = palaces.filter(p => p.rumuStatus.length > 0)
  if (tombPalaces.length > 0) {
    sb += `  · 破开墓库：\n`
    for (const tp of tombPalaces) {
      const fw = GONG_FANG_WEI[tp.name] || ''
      sb += `    → ${tp.name}（${fw}）入墓：①冲墓法：在对宫放相冲的物件 ②拆象法：清理${fw}方向对应的坏象（垃圾、死物、不亮的灯） ③灯光法：用灯光照亮此方位 ④行为法：多去热闹人多阳光处走动\n`
    }
  }

  return sb
}

function buildWuJian(palaces: ParsedPalace[]): string {
  let sb = ''

  for (const p of palaces) {
    if (p.name === '中宫') continue
    if (hasKongWang(p) || p.rumuStatus.length > 0 || p.jixingStatus.length > 0) {
      const fw = GONG_FANG_WEI[p.name] || ''
      const xingNum = XING_NUM[p.xing] || 3
      sb += `  · ${p.name}（${fw}）调理物件：`
      const items: string[] = []
      if (p.element === '水') items.push(`材质：黑/蓝色物品或水，数量：${xingNum}或1/6（河图数），造型：圆形/波浪形`)
      if (p.element === '火') items.push(`材质：红/紫色物品或灯，数量：${xingNum}或2/7（河图数），造型：三角形/尖形`)
      if (p.element === '木') items.push(`材质：绿/青色或植物，数量：${xingNum}或3/8（河图数），造型：长条形`)
      if (p.element === '金') items.push(`材质：白/金色或金属，数量：${xingNum}或4/9（河图数），造型：圆形`)
      if (p.element === '土') items.push(`材质：黄/棕色或陶石，数量：${xingNum}或5/10（河图数），造型：方形`)
      sb += items.join('；') + '\n'
    }
  }

  return sb
}

function buildTiaoLi(palaces: ParsedPalace[]): string {
  let sb = ''

  for (const p of palaces) {
    if (p.name === '中宫') continue
    if (hasKongWang(p) || p.rumuStatus.length > 0 || getMenPo(p.men, p.name)) {
      const fw = GONG_FANG_WEI[p.name] || ''
      sb += `  · ${p.name}（${fw}）：\n`
      sb += `    形填（初阶）：放一个实在的重物或对应五行物件在此方位\n`
      sb += `    气填（中阶）：引入其他宫的能量，让气流通过此宫\n`
      sb += `    神填（高阶）：激活该宫的星门神（如定时震动、风铃声响、香火）\n`
    }
  }

  return sb
}

// ============================
// ===== 阶段三：时空触发 =====
// ============================

function buildPhase3(palaces: ParsedPalace[], input: FullAnalysisInput): string {
  let sb = '\n\n────────── 第三阶段 · 时空触发 ──────────\n'
  sb += '将固定的「镇物」与流动的「时辰」结合。\n'

  // 命局固定布局
  sb += '\n一、命局固定布局\n'
  const needFix = palaces.filter(p => p.name !== '中宫' && (hasKongWang(p) || p.rumuStatus.length > 0 || getMenPo(p.men, p.name)))
  if (needFix.length > 0) {
    for (const p of needFix) {
      const fw = GONG_FANG_WEI[p.name] || ''
      const xingNum = XING_NUM[p.xing] || 3
      const colors: Record<string, string> = { '水': '黑/蓝', '火': '红/紫', '木': '绿/青', '金': '白/金', '土': '黄/棕' }
      sb += `  · ${p.name}（${fw}）：放${colors[p.element] || ''}对应五行物品${xingNum}个，长期不动\n`
    }
  } else {
    sb += '  全盘无需要固定的四害，能量自然流通\n'
  }

  // 时局动态触发
  sb += '\n二、时局动态触发\n'
  sb += '  · 每日吉时方位激活（基于马星和值符值使）：\n'
  if (input.horseStar) {
    sb += `  · 马星在${input.horseStar}，动变之机在${input.horseStar}日${input.horseStar}时\n`
  }
  const zhiFuP = findValuePalace(palaces, input.starLocation)
  if (zhiFuP) {
    const fw = GONG_FANG_WEI[zhiFuP.name] || ''
    sb += `  · 值符在${zhiFuP.name}（${fw}），每日${fw}方位静坐或活动可增强核心意志\n`
  }
  const shengP = palaces.find(p => p.men === '生门' && !hasKongWang(p))
  if (shengP) {
    const fw = GONG_FANG_WEI[shengP.name] || ''
    sb += `  · 生门在${shengP.name}（${fw}），在对应时辰面朝${fw}做天医水法可催财\n`
  }

  // 应期
  sb += '\n三、应期推断\n'
  for (const p of palaces) {
    if (p.rumuStatus.length > 0) {
      const chongZhi: Record<string, string> = { '戌': '辰', '辰': '戌', '丑': '未', '未': '丑', '寅': '申', '申': '寅', '卯': '酉', '酉': '卯', '子': '午', '午': '子', '巳': '亥', '亥': '巳' }
      sb += `  · ${p.name}入墓应期：入墓逢冲，遇${p.rumuStatus.map(r => {
        const rChar = r.replace('入墓', '').trim()
        return chongZhi[rChar] ? `${chongZhi[rChar]}日` : ''
      }).filter(Boolean).join('、')}为应\n`
    }
    if (hasKongWang(p)) {
      const kongDesc: Record<string, { chong: string; tian: string }> = { '子丑': { chong: '午未', tian: '' }, '寅卯': { chong: '申酉', tian: '' }, '辰巳': { chong: '戌亥', tian: '' }, '午未': { chong: '子丑', tian: '' }, '申酉': { chong: '寅卯', tian: '' }, '戌亥': { chong: '辰巳', tian: '' } }
      const ks = input.voidSpace.branches
      const kd = kongDesc[ks] || { chong: '', tian: '' }
      sb += `  · ${p.name}空亡应期：${p.men === '生门' || p.men === '开门' ? '吉事需填实' : '凶事出空'}，遇${kd.chong || '填空'}之日为应\n`
    }
  }

  // 移星换斗
  sb += '\n四、移星换斗（吉宫映射）\n'
  const goodPalaces = palaces.filter(p => p.name !== '中宫' && !hasKongWang(p) && !getMenPo(p.men, p.name) && p.rumuStatus.length === 0 && p.jixingStatus.length === 0)
  if (goodPalaces.length > 0) {
    for (const gp of goodPalaces.slice(0, 3)) {
      const fw = GONG_FANG_WEI[gp.name] || ''
      sb += `  · ${gp.name}（${fw}）吉气：将${gp.men || gp.shen}的正面能量映射到实际${fw}方位，在该方位放置对应五行物品\n`
    }
  } else {
    sb += '  全盘无明显的吉宫可引，建议优先调理四害后操作\n'
  }

  return sb
}

// ============================
// ===== 主入口函数 =====
// ============================

export function fullQimenAnalysis(input: FullAnalysisInput, scenarioId?: string): string {
  const palaces = parseAllPalaces(input)
  if (palaces.length === 0) {
    return '排盘数据解析失败，请检查输入'
  }

  const riG = input.fourPillars.day ? input.fourPillars.day.charAt(0) : '—'
  const shiG = input.fourPillars.hour ? input.fourPillars.hour.charAt(0) : '—'
  const nianG = input.fourPillars.year ? input.fourPillars.year.charAt(0) : '—'
  const yueG = input.fourPillars.month ? input.fourPillars.month.charAt(0) : '—'

  const scenario = scenarioId ? getScenarioById(scenarioId) : undefined

  let report = ''

  // 报告头
  report += '==================== 奇门遁甲全息分析报告 ===================='
  report += `\n\n【基础信息】`
  report += `\n  排盘四柱：${input.fourPillars.year}年 ${input.fourPillars.month}月 ${input.fourPillars.day}日 ${input.fourPillars.hour}时`
  report += `\n  局数：${input.ju}`
  report += `\n  月令五行：${input.moonElement}`
  report += `\n  值符：${input.valueStar}（宫位${input.starLocation}）`
  report += `\n  值使：${input.valueDoor}（宫位${input.doorLocation}）`
  report += `\n  空亡：${input.voidSpace.stem} ${input.voidSpace.branches}`
  report += `\n  马星：${input.horseStar}`
  report += `\n  四干：年干${nianG} 月干${yueG} 日干${riG} 时干${shiG}`
  if (scenario) {
    report += `\n  测项场景：${scenario.icon}${scenario.label}`
    report += `\n  用神核心：${scenario.yongShenMap['self'].primary.join('、')}`
  }
  report += '\n\n────────────────────────────────────────────────'

  // 阶段一
  report += '\n\n────────── 第一阶段 · 能量全息解码 ──────────'
  report += buildPhase1(palaces, input)

  // 阶段二
  report += buildPhase2(palaces)

  // 阶段三
  report += buildPhase3(palaces, input)

  // 15秒决策流放在报告最前面
  const decision = quick15Decision(input, scenarioId)
  report = decision + '\n\n' + report

  report += '\n\n==================== 报告结束 ===================='

  return report
}

// ============================
// 15秒决策流引擎
// ============================

export function quick15Decision(input: FullAnalysisInput, scenarioId?: string): string {
  const palaces = parseAllPalaces(input)
  if (palaces.length === 0) return '排盘数据解析失败'

  const riG = input.fourPillars.day ? input.fourPillars.day.charAt(0) : ''
  const shiG = input.fourPillars.hour ? input.fourPillars.hour.charAt(0) : ''
  const zhiFuP = findValuePalace(palaces, input.starLocation)
  const zhiShiP = findValuePalace(palaces, input.doorLocation)
  const shengMenP = palaces.find(p => p.men === '生')
  const riGanP = findStemInPalaces(palaces, riG)
  const shiGanP = findStemInPalaces(palaces, shiG)
  const wuP = findStemInPalaces(palaces, '戊')
  const voidBranches = input.voidSpace.branches

  const scenario = scenarioId ? getScenarioById(scenarioId) : undefined

  let decision = '========== 15秒决策流 ==========\n'
  if (scenario) {
    decision += `测项场景：${scenario.icon}${scenario.label}\n`
    decision += `用神核心：${scenario.yongShenMap['self'].primary.join('、')}\n`
  }

  // === 第一层：极端风险检测（1-3秒）===
  decision += '\n【第一层·极端风险检测】\n'
  let abort = false
  const disableModes: string[] = []

  // 规则1.1 空亡检测
  const riskPalaces: { label: string; p: typeof riGanP }[] = [
    { label: '日干宫', p: riGanP },
    { label: '时干宫', p: shiGanP },
    { label: '生门宫', p: shengMenP ? { palace: shengMenP, position: '天盘' } : null },
    { label: '戊宫', p: wuP },
  ]
  for (const rp of riskPalaces) {
    if (!rp.p) continue
    const pp = rp.p.palace
    const voided = hasKongWang(pp)
    const horse = hasMaXing(pp, input.horseStar)
    const tomb = pp.rumuStatus.length > 0
    if (voided) {
      decision += `  ⚠ ${rp.label}（${pp.name}）空亡`
      if (horse) {
        decision += '，被马星冲动——超短线可做，不持仓过夜\n'
      } else {
        decision += '，无马星——停止操作，等待填实\n'
        abort = true
      }
    } else {
      decision += `  ✓ ${rp.label}（${pp.name}）无空亡\n`
    }
    if (tomb) {
      decision += `    ⚠ ${rp.label}入墓，能量封存，该宫关联模式禁用\n`
      disableModes.push(rp.label)
    }
  }

  if (abort) {
    decision += '\n【结论】极端风险触发，终止分析。等待空亡填实日再行动\n'
    decision += '================================='
    return decision
  }

  // 规则1.3 八门健康度
  const menPoCount = palaces.filter(p => p.name !== '中宫' && getMenPo(p.men, p.name)).length
  decision += `  · 八门健康度：${menPoCount}门门破`
  if (menPoCount >= 7) {
    decision += '（系统崩溃级），建议空仓等待\n'
    abort = true
  } else if (menPoCount >= 6) {
    decision += '（严重阻塞），仅可做短线，不开新仓\n'
  } else {
    decision += '（正常范围）\n'
  }

  if (abort) {
    decision += '\n【结论】系统风险过高，建议等待\n'
    decision += '================================='
    return decision
  }

  // === 第二层：核心意志检测（3-5秒）===
  decision += '\n【第二层·核心意志检测】\n'
  if (zhiFuP) {
    const zfVoid = hasKongWang(zhiFuP)
    const zfMenPo = getMenPo(zhiFuP.men, zhiFuP.name)
    if (zfVoid) decision += `  ⚠ 值符宫（${zhiFuP.name}）空亡，市场无主线，忌追热点忌重仓\n`
    else decision += `  ✓ 值符宫（${zhiFuP.name}）无空亡，核心意志清晰\n`
    if (zfMenPo) decision += `  ⚠ 值符宫（${zhiFuP.name}）门破，主力执行受阻\n`
  }
  if (zhiShiP) {
    const zsVoid = hasKongWang(zhiShiP)
    const zsMenPo = getMenPo(zhiShiP.men, zhiShiP.name)
    if (zsVoid && zhiFuP && zhiFuP.name === zhiShiP.name) {
      decision += `  ⚠ 值符值使同宫空亡，策略与执行同步虚悬，等待填实\n`
    }
    if (zsMenPo) decision += `  ⚠ 值使宫（${zhiShiP.name}）门破，执行通道受阻\n`
  }

  // === 第三层：财路与自身匹配检测（5-10秒）===
  decision += '\n【第三层·财路与自身匹配】\n'

  // 规则3.1 自身状态（日干）
  if (riGanP) {
    const riWx = GAN_ELEMENT[riG] || ''
    const riP = riGanP.palace
    const rel = getElementRelation(riWx, riP.element)
    const tianXianShiGe = input.fourPillars.day && input.fourPillars.hour
      && (input.fourPillars.day.charAt(0) === '甲' || input.fourPillars.day.charAt(0) === '己')
      && input.fourPillars.day.charAt(0) === input.fourPillars.hour.charAt(0)
    if (tianXianShiGe) {
      decision += `  ✓ 天显时格，自身能量充沛，可主动求财\n`
    } else if (rel === `${riP.element}克${riWx}` || rel.startsWith(riP.element + '克') && rel.includes(riWx)) {
      decision += `  ⚠ 日干被宫克，自身被环境压制，降仓位至1/3以下\n`
    } else if (rel.startsWith(riWx + '生') && rel.includes(riP.element)) {
      decision += `  ⚠ 日干生宫，消耗心力养局，每次出手必须预设止损\n`
    } else {
      decision += `  ✓ 日干与宫${rel}，状态正常\n`
    }
  }

  // 规则3.2 财路状态（生门）
  if (shengMenP) {
    const smVoid = hasKongWang(shengMenP)
    const smPo = getMenPo(shengMenP.men, shengMenP.name)
    const smHorse = hasMaXing(shengMenP, input.horseStar)
    if (smPo) decision += `  ⚠ 生门宫（${shengMenP.name}）门破，财路堵塞，中线埋伏禁用\n`
    else if (smVoid) decision += `  ⚠ 生门宫（${shengMenP.name}）空亡，利润暂不兑现，见利即锁\n`
    else if (smHorse) decision += `  ★ 生门马星在${shengMenP.name}，突发财机信号\n`
    else decision += `  ✓ 生门宫（${shengMenP.name}）状态正常\n`
  }

  // 规则3.3 资本状态（戊）
  if (wuP) {
    const wuPalace = wuP.palace
    const tGans = wuPalace.tianGan
    if (riGanP && wuPalace.name === riGanP.palace.name) {
      decision += `  ✓ 戊与日干同宫，钱在人手里，控制力强\n`
    }
    if (tGans.includes('丁')) {
      decision += `  ★ 戊+丁（青龙耀明），资本待消息触发\n`
    }
    if (tGans.includes('壬')) {
      decision += `  ⚠ 戊+壬（青龙入天牢），资本被困，忌补仓\n`
    }
    if (hasKongWang(wuPalace)) {
      decision += `  ⚠ 戊宫空亡，资本虚位，不宜重仓\n`
    }
  }

  // === 第四层：战法匹配（10-13秒）===
  decision += '\n【第四层·战法匹配】\n'
  const strategies: string[] = []

  // 4.1 震宫闪电战
  const zhenP = findPalace(palaces, '震宫')
  if (zhenP) {
    const zhenOk = !hasKongWang(zhenP) && zhenP.rumuStatus.length === 0 && !getMenPo(zhenP.men, zhenP.name)
    const zhenGan = zhenP.tianGan[0] || ''
    const zhenMetal = zhenGan === '庚' || zhenGan === '辛'
    const zhenHasFire = zhenP.anGan === '丙' || zhenP.anGan === '丁' || zhenP.tianGan.includes('丙') || zhenP.tianGan.includes('丁')
    if (zhenOk && zhenMetal && zhenHasFire) {
      strategies.push('震宫闪电战（快进快出T+0，止损-1.5%，止盈+2%）')
      decision += '  ✅ 震宫闪电战可用\n'
    } else {
      decision += `  ❌ 震宫闪电战不可用（${zhenOk ? '' : '有四害'}${zhenMetal ? '' : '缺金干'}${zhenHasFire ? '' : '缺火信号'}）\n`
    }
  }

  // 4.2 巽宫消息战
  const xunP = findPalace(palaces, '巽宫')
  if (xunP) {
    const xunHorse = hasMaXing(xunP, input.horseStar)
    const xunYinGan = (xunP.tianGan[0] || '') === '乙' || (xunP.tianGan[0] || '') === '丁' || (xunP.tianGan[0] || '') === '己' || (xunP.tianGan[0] || '') === '辛' || (xunP.tianGan[0] || '') === '癸'
    const xunFire = xunP.anGan === '丙' || xunP.anGan === '丁' || xunP.tianGan.includes('丙') || xunP.tianGan.includes('丁')
    const xunXuAnWu = xunP.shen === '玄武'
    if (xunHorse && xunYinGan && xunFire) {
      strategies.push('巽宫消息战（突发消息驱动，追入须确认后3分钟内，止损-1%，止盈+1.5%）')
      decision += `  ✅ 巽宫消息战可用${xunXuAnWu ? '（⚠ 玄武临宫，警惕假消息）' : ''}\n`
    } else {
      decision += `  ❌ 巽宫消息战不可用（${xunHorse ? '' : '无马星'}${xunYinGan ? '' : '缺阴干'}${xunFire ? '' : '缺火信号'}）\n`
    }
  }

  // 4.3 生门马星追袭
  if (shengMenP) {
    const smHorse = hasMaXing(shengMenP, input.horseStar)
    const smNoPo = !getMenPo(shengMenP.men, shengMenP.name)
    if (smHorse && smNoPo) {
      strategies.push('生门马星追袭（冷门异动，仓位≤1/5，止损-1%，持股≤1小时）')
      decision += '  ✅ 生门马星追袭可用\n'
    }
  }

  // 4.4 空仓等待
  if (strategies.length === 0) {
    decision += '  ⚠ 当前无可用盈利模式，建议空仓等待\n'
  }

  // === 第五层：应期计算（13-15秒）===
  decision += '\n【第五层·应期窗口】\n'
  const dates: string[] = []

  // 5.1 马星应期
  if (input.horseStar) {
    dates.push(`马星${input.horseStar}日${input.horseStar}时`)
    decision += `  · 马星在${input.horseStar} → ${input.horseStar}日${input.horseStar}时\n`
  }

  // 5.2 空亡填实
  if (voidBranches) {
    const voidChars = voidBranches.split('').filter(c => '子丑寅卯辰巳午未申酉戌亥'.includes(c))
    if (voidChars.length === 2) {
      const chong: Record<string, string> = { '子': '午', '丑': '未', '寅': '申', '卯': '酉', '辰': '戌', '巳': '亥', '午': '子', '未': '丑', '申': '寅', '酉': '卯', '戌': '辰', '亥': '巳' }
      dates.push(`空亡填实日：${voidChars.join('、')}日；冲动日：${voidChars.map(c => chong[c] || '').join('、')}日`)
      decision += `  · 空亡${voidBranches} → 填实日：${voidChars.join('、')}日；冲动日：${voidChars.map(c => chong[c] || '').join('、')}日\n`
    }
  }

  // 5.3 入墓破墓
  const tombPalaces = palaces.filter(p => p.rumuStatus.length > 0 && p.name !== '中宫')
  if (tombPalaces.length > 0) {
    const chong: Record<string, string> = { '辰': '戌', '戌': '辰', '丑': '未', '未': '丑', '寅': '申', '申': '寅', '卯': '酉', '酉': '卯', '子': '午', '午': '子', '巳': '亥', '亥': '巳' }
    for (const tp of tombPalaces) {
      const tChars = tp.rumuStatus.join('')
      const tZhi = tChars.replace('入墓', '').trim()
      if (chong[tZhi]) {
        dates.push(`破墓日：${chong[tZhi]}日`)
        decision += `  · ${tp.name}入墓（${tZhi}）→ 对冲日：${chong[tZhi]}日\n`
      }
    }
  }

  // === 最终决策 ===
  decision += '\n========== 最终决策 ==========\n'
  if (abort) {
    decision += '策略：空仓等待\n'
    decision += '仓位：0\n'
    decision += '说明：极端风险触发，不可操作\n'
  } else if (strategies.length > 0) {
    decision += `策略：${strategies.join(' | ')}\n`
    if (menPoCount >= 6) decision += '仓位：≤1/3\n'
    else if (zhiFuP && hasKongWang(zhiFuP)) decision += '仓位：≤1/3\n'
    else decision += '仓位：正常\n'
    if (dates.length > 0) decision += `应期：${dates.join('；')}\n`
  } else {
    decision += '策略：空仓等待\n'
    decision += '仓位：0\n'
    decision += '说明：当前无可用模式，等待时空能量填实\n'
    if (dates.length > 0) decision += `下一个检测时间：${dates[0]}\n`
  }
  decision += '\n================================='

  return decision
}

// ============================
// ===== 双体系分析入口 =====
// ============================

export function dualAnalysis(
  input: FullAnalysisInput,
  scenarioId: string,
  measureMode: MeasureMode,
): DualAnalysisResult {
  const scenario = getScenarioById(scenarioId)
  if (!scenario) {
    throw new Error(`Unknown scenario: ${scenarioId}`)
  }

  const palaces = parseAllPalaces(input)
  if (palaces.length === 0) {
    throw new Error('排盘数据解析失败')
  }

  const riG = input.fourPillars.day ? input.fourPillars.day.charAt(0) : ''
  const shiG = input.fourPillars.hour ? input.fourPillars.hour.charAt(0) : ''

  const modeBoost = getWeightAdjustmentForMode(measureMode)

  const palaceScores: Record<string, import('./analysisTypes').PalaceScoreResult> = {}
  const holoPalaceScores: Record<string, import('./analysisTypes').OverallScore> = {}
  const wangPalaceScores: Record<string, import('./analysisTypes').OverallScore> = {}

  for (const p of palaces) {
    if (p.name === '中宫') continue

    const tianGan = p.tianGan[0] || ''
    const diGan = p.diGan[0] || ''
    const tianGanEl = GAN_ELEMENT[tianGan] || ''
    const palaceEl = PALACE_ELEMENT[p.name] || ''
    const moonEl = input.moonElement

    const hw = getScoringWeights(scenario, 'holographic')
    const h0 = hw[0] ?? 0.25, h1 = hw[1] ?? 0.20, h2 = hw[2] ?? 0.15
    const h3 = hw[3] ?? 0.15, h4 = hw[4] ?? 0.15, h5 = hw[5] ?? 0.05, h6 = hw[6] ?? 0.05

    const d1 = (() => {
      const pattern = lookupPattern(tianGan, diGan)
      if (!pattern) return buildDimensionScore('天干地干格局', 50, h0, `${tianGan}+${diGan}无格局`, [])
      const base = patternLevelToScore(pattern.level)
      const cat = getPatternCategory(pattern.level)
      const doorJx = DOOR_JIXIONG[p.men] || '平'
      const key = cat === '中格' ? '中格+任何门' : `${cat}+${doorJx}门`
      const mod = DOOR_INTERACTION_MODIFIER[key] || 1.0
      const score = Math.round(base * mod)
      return buildDimensionScore('天干地干格局', score, h0,
        `${pattern.name}(${pattern.level})+${p.men}门×${mod}`, [])
    })()

    const tgWs = getWangShuai(tianGanEl, moonEl)
    const dgWs = getWangShuai(GAN_ELEMENT[diGan] || '', moonEl)
    const d2 = buildDimensionScore('天干地干旺衰',
      wangShuaiToScore(tgWs.coeff * 0.6 + dgWs.coeff * 0.4), h1,
      `天干${tgWs.state}(${tgWs.coeff.toFixed(1)}) 地干${dgWs.state}(${dgWs.coeff.toFixed(1)})`, [])

    let specialScore = 100
    const specialMods: import('./analysisTypes').ScoreModifier[] = []
    if (p.jixingStatus.length > 0) { specialScore -= 25; specialMods.push({ factor: '击刑', delta: -25, reason: p.jixingStatus.join('、') }) }
    if (getMenPo(p.men, p.name)) { specialScore -= 25; specialMods.push({ factor: '门破', delta: -25, reason: '门迫宫' }) }
    if (p.rumuStatus.length > 0) { specialScore -= 40; specialMods.push({ factor: '入墓', delta: -40, reason: p.rumuStatus.join('、') }) }
    if (hasKongWang(p)) { specialScore -= 40; specialMods.push({ factor: '空亡', delta: -40, reason: '空亡' }) }
    const d3 = buildDimensionScore('宫内特殊状态', Math.max(0, specialScore), h2,
      specialMods.length > 0 ? specialMods.map(m => `${m.factor}${m.delta}`).join(', ') : '无四害', specialMods)

    let palaceRelScore = 50
    if (tianGanEl && palaceEl) {
      const rel = getFiveElementRelation(tianGanEl, palaceEl)
      if (rel === `${palaceEl}生${tianGanEl}`) palaceRelScore = 90
      else if (rel === `${tianGanEl}生${palaceEl}`) palaceRelScore = 80
      else if (rel === '比和') palaceRelScore = 75
      else if (rel === `${tianGanEl}克${palaceEl}`) palaceRelScore = 60
      else if (rel === `${palaceEl}克${tianGanEl}`) palaceRelScore = 35
    }
    const d4 = buildDimensionScore('天干与宫生克', palaceRelScore, h3,
      tianGanEl && palaceEl ? getFiveElementRelation(tianGanEl, palaceEl) : '待定', [])

    let riScore = 50
    const riGanEl = GAN_ELEMENT[riG] || ''
    if (tianGanEl && riGanEl) {
      const rel = getFiveElementRelation(tianGanEl, riGanEl)
      if (rel === `${tianGanEl}生${riGanEl}`) riScore = 90
      else if (rel === `${riGanEl}生${tianGanEl}`) riScore = 80
      else if (rel === '比和') riScore = 75
      else if (rel === `${riGanEl}克${tianGanEl}`) riScore = 55
      else if (rel === `${tianGanEl}克${riGanEl}`) riScore = 30
    }
    const riWeight = h4 * modeBoost.dayGanBoost
    const d5 = buildDimensionScore('日干与天干关系', riScore, riWeight,
      tianGanEl && riGanEl ? getFiveElementRelation(tianGanEl, riGanEl) : '待定', [])

    let shiScore = 50
    const shiGanEl = GAN_ELEMENT[shiG] || ''
    if (tianGanEl && shiGanEl) {
      const rel = getFiveElementRelation(tianGanEl, shiGanEl)
      if (rel === `${tianGanEl}生${shiGanEl}`) shiScore = 90
      else if (rel === `${shiGanEl}生${tianGanEl}`) shiScore = 80
      else if (rel === '比和') shiScore = 75
      else if (rel === `${shiGanEl}克${tianGanEl}`) shiScore = 55
      else if (rel === `${tianGanEl}克${shiGanEl}`) shiScore = 30
    }
    const shiWeight = h5 * modeBoost.shiGanBoost
    const d6 = buildDimensionScore('时干与天干关系', shiScore, shiWeight,
      tianGanEl && shiGanEl ? getFiveElementRelation(tianGanEl, shiGanEl) : '待定', [])

    const d7 = buildDimensionScore('值符值使状态', 60, h6,
      p.shen === '值符' ? '值符临宫' : '', [])

    const holoOverall = buildOverallScore([d1, d2, d3, d4, d5, d6, d7], 0.8)
    holoPalaceScores[p.name] = holoOverall

    const siHaiE = calculateSiHaiEnergyWang(p.jixingStatus, p.rumuStatus, hasKongWang(p), getMenPo(p.men, p.name))
    const wangWRaw = getScoringWeights(scenario, 'wangFenglin')
    const w0 = wangWRaw[0] ?? 0.3
    const w1 = wangWRaw[1] ?? 0.25
    const w2 = wangWRaw[2] ?? 0.15
    const w3 = wangWRaw[3] ?? 0.15
    const w4 = wangWRaw[4] ?? 0.1
    const w5 = wangWRaw[5] ?? 0.05
    const wd1 = buildDimensionScore('四害能量', siHaiE.energy, w0, `${p.name}四害能量${siHaiE.energy}%`, [])
    const wd2 = buildDimensionScore('用神三纲', Math.round((palaceRelScore + 60) / 2), w1, '天时地利人和', [])
    const wd3 = buildDimensionScore('纵向链', 55, w2, '待全局计算', [])
    const wd4 = buildDimensionScore('横向网', 50, w3, '待全局计算', [])
    const wd5 = buildDimensionScore('格局定式', d1.rawScore, w4, d1.details, [])
    const wd6 = buildDimensionScore('主客定位', 55, w5, '待场景确定', [])
    const wangOverall = buildOverallScore([wd1, wd2, wd3, wd4, wd5, wd6], 0.8)
    wangPalaceScores[p.name] = wangOverall

    palaceScores[p.name] = {
      palaceName: p.name,
      holographic: holoOverall,
      wangFenglin: wangOverall,
      tianGanDiGanPattern: {
        patternName: lookupPattern(tianGan, diGan)?.name || '',
        patternLevel: lookupPattern(tianGan, diGan)?.level || '',
        patternBaseScore: d1.rawScore,
        doorName: p.men,
        doorJiXiong: DOOR_JIXIONG[p.men] || '平',
        interactionType: d1.details,
        doorModifier: 1.0,
        wangShuaiModifier: tgWs.coeff,
        finalScore: d1.rawScore,
        description: d1.details,
      },
    }
  }

  const holoTotal = Object.values(holoPalaceScores).reduce((s, v) => s + v.total, 0) / Math.max(1, Object.keys(holoPalaceScores).length)
  const scenarioLabel = scenario ? `${scenario.icon}${scenario.label}` : ''
  const holographic: HolographicResult = {
    method: '全息四象分析法',
    overallScore: {
      total: Math.round(holoTotal),
      level: scoreToLevel(Math.round(holoTotal)),
      dimensions: [],
      confidence: 0.8,
    },
    palaceScores: holoPalaceScores,
    fourXiang: {
      xiang1: scenario ? `${scenarioLabel}·逐宫直读` : '有意·逐宫直读',
      xiang2: `${scenario ? scenarioLabel + '·' : ''}相关·关系网络`,
      xiang3: `${scenario ? scenarioLabel + '·' : ''}系统·层级结构`,
      xiang4: '全息·镜像浓缩',
    },
    dismantleRepair: '',
    objects: '',
    adjustment: '',
    spaceTime: '',
    decision15s: quick15Decision(input, scenarioId),
    text: fullQimenAnalysis(input, scenarioId),
  }

  const wangResult = wangFenglinAnalysis(
    input.gongDetails, input.fourPillars,
    input.starLocation, input.doorLocation,
    input.moonElement, input.voidSpace.branches,
    input.horseStar, scenarioId, measureMode,
  )

  const comparison: AnalysisComparison = {
    overallDiff: holographic.overallScore.total - wangResult.overallScore.total,
    keyDisagreements: [],
    consensus: [],
    riskAlerts: [],
    recommendation: '',
  }

  const holoLevel = holographic.overallScore.total >= 75 ? '吉' : holographic.overallScore.total >= 50 ? '中' : '凶'
  const wangLevel = wangResult.overallScore.total >= 75 ? '吉' : wangResult.overallScore.total >= 50 ? '中' : '凶'

  if (Math.abs(comparison.overallDiff) > 20) {
    comparison.keyDisagreements.push(`全息法${holoLevel}(${holographic.overallScore.total})vs王派法${wangLevel}(${wangResult.overallScore.total})，差异显著`)
  }
  if (holoLevel === wangLevel) {
    comparison.consensus.push(`两法均判${holoLevel}，方向一致`)
  }
  for (const p of palaces) {
    if (p.name === '中宫') continue
    const h = holoPalaceScores[p.name]
    const w = wangPalaceScores[p.name]
    if (h && w && Math.abs(h.total - w.total) > 30) {
      comparison.keyDisagreements.push(`${p.name}评分差异大：全息${h.total}vs王派${w.total}`)
    }
  }

  const voidP = palaces.filter(p => hasKongWang(p) && (p.men === '生门' || p.men === '开门' || p.shen === '值符'))
  if (voidP.length > 0) {
    comparison.riskAlerts.push(`核心宫${voidP.map(p => p.name).join('、')}空亡，两法均需注意`)
  }
  const menPoP = palaces.filter(p => getMenPo(p.men, p.name))
  if (menPoP.length > 3) {
    const doorNames = menPoP.map(p => p.men + '门').join('、')
    comparison.riskAlerts.push(`${menPoP.length}门门破（${doorNames}），系统执行阻力大`)
  }

  if (comparison.consensus.length > 0) {
    comparison.recommendation = `两法方向一致(${comparison.consensus[0]})，可据此决策`
  } else {
    const avgScore = (holographic.overallScore.total + wangResult.overallScore.total) / 2
    comparison.recommendation = avgScore >= 60 ? '综合两法，整体偏吉，可审慎推进' : '综合两法，整体偏凶，建议等待或调理'
  }

  return {
    scenario,
    measureMode,
    holographic,
    wangFenglin: wangResult,
    comparison,
    palaceScores,
  }
}
