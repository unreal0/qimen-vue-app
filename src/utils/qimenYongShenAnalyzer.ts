/* 奇门用神象意研判引擎 */
/* 基于 门→仪→奇→星→神 五层次第 + 用神三纲（象/数/理）纵横法则 */

export interface YongShenAnalysis {
  palaceName: string
  palaceElement: string
  palaceBagua: string
  symbols: ParsedSymbols
  siHai: SiHaiInfo
  yongShen: YongShenInfo[]
  fiveLayerJudgment: LayerJudgment[]
  scenarios: ScenarioJudgment[]
  tiaoLiAdvice: TiaoLiAdvice
  reasoningProcess: string
}

export interface ParsedSymbols {
  shen: string
  tianGan: string[]
  xing: string
  diGan: string[]
  men: string
  anGan: string
}

export interface SiHaiInfo {
  kongWang: boolean
  menPo: boolean
  jiXing: string[]
  ruMu: string[]
  xingJiaMu: string[]
}

export interface YongShenInfo {
  domain: string
  yongShen: string
  analysis: string
  score: number // 1-10
}

export interface LayerJudgment {
  layer: string
  layerCN: string
  symbol: string
  judgment: string
  detail: string
}

export interface ScenarioJudgment {
  scenario: string
  judgment: string
  keyPoints: string[]
}

export interface TiaoLiAdvice {
  level: string
  advice: string[]
  priority: number
}

// === 符号知识库 ===

const BA_GUA: Record<string, { wuXing: string; fangWei: string; renWu: string; shenTi: string; renShi: string }> = {
  '乾宫': { wuXing: '金', fangWei: '西北', renWu: '父、领导、老人', shenTi: '头、骨、肺', renShi: '权威、事业、刚健' },
  '坎宫': { wuXing: '水', fangWei: '北', renWu: '中男、盗贼', shenTi: '肾、耳、血', renShi: '险陷、隐藏、漂泊' },
  '艮宫': { wuXing: '土', fangWei: '东北', renWu: '少男、僧道', shenTi: '手、鼻、背', renShi: '阻隔、停止' },
  '震宫': { wuXing: '木', fangWei: '东', renWu: '长男、武将', shenTi: '足、肝、声', renShi: '震动、发展' },
  '巽宫': { wuXing: '木', fangWei: '东南', renWu: '长女、商人', shenTi: '股、胆、气', renShi: '入、传播、交易' },
  '离宫': { wuXing: '火', fangWei: '南', renWu: '中女、文人', shenTi: '目、心、血', renShi: '文明、文书、美丽' },
  '坤宫': { wuXing: '土', fangWei: '西南', renWu: '母、大众', shenTi: '腹、脾、肉', renShi: '顺承、包容、生育' },
  '兑宫': { wuXing: '金', fangWei: '西', renWu: '少女、教师', shenTi: '口、舌、肺', renShi: '喜悦、言说、缺损' },
  '中宫': { wuXing: '土', fangWei: '中', renWu: '中央、领导', shenTi: '脾、肉', renShi: '中正、稳定' },
}

const BA_MEN: Record<string, { wuXing: string; xiangYi: string; yongShen: string[]; jiXiong: string; deWeiGong: string[]; poGong: string[]; tiaoLi: string }> = {
  '休门': { wuXing: '水', xiangYi: '休养、休息、静止、婚姻', yongShen: ['婚姻感情', '休养调理', '退休养老'], jiXiong: '吉', deWeiGong: ['坎宫'], poGong: ['坤宫', '艮宫'], tiaoLi: '坎宫得位最佳，门破时补水或移宫' },
  '生门': { wuXing: '土', xiangYi: '生机、生长、财源', yongShen: ['财运投资', '创业生育', '生机复苏'], jiXiong: '大吉', deWeiGong: ['坤宫', '艮宫'], poGong: ['震宫', '巽宫'], tiaoLi: '坤艮得位最佳，门破时补土或移宫' },
  '伤门': { wuXing: '木', xiangYi: '伤害、竞争、车船', yongShen: ['伤病灾', '竞争诉讼', '车船事故'], jiXiong: '凶', deWeiGong: ['震宫', '巽宫'], poGong: ['乾宫', '兑宫'], tiaoLi: '金克木时需化解，可用水通关' },
  '杜门': { wuXing: '木', xiangYi: '阻塞、保密、技术', yongShen: ['技术研发', '保密事务', '不通之事'], jiXiong: '平偏凶', deWeiGong: ['震宫', '巽宫'], poGong: ['乾宫', '兑宫'], tiaoLi: '木得位为技术壁垒，金克为不通' },
  '景门': { wuXing: '火', xiangYi: '前景、文书、美貌', yongShen: ['学业考试', '宣传美容', '文书合同'], jiXiong: '平偏吉', deWeiGong: ['离宫'], poGong: ['坎宫'], tiaoLi: '离宫得位最佳，水克火时补木' },
  '死门': { wuXing: '土', xiangYi: '终结、固定、不动产', yongShen: ['不动产', '丧葬白事', '慢性终局'], jiXiong: '大凶', deWeiGong: ['坤宫', '艮宫'], poGong: ['震宫', '巽宫'], tiaoLi: '问不动产为吉用，问新事大凶需化解' },
  '惊门': { wuXing: '金', xiangYi: '惊恐、官非、口舌', yongShen: ['官司诉讼', '口舌是非', '律师教师'], jiXiong: '凶', deWeiGong: ['乾宫', '兑宫'], poGong: ['离宫'], tiaoLi: '火克金时需补水化解' },
  '开门': { wuXing: '金', xiangYi: '开创、事业、公开', yongShen: ['事业工作', '开创之事', '手术开刀'], jiXiong: '大吉', deWeiGong: ['乾宫', '兑宫'], poGong: ['离宫'], tiaoLi: '乾宫得位最佳，火克金时补水' },
}

const JIU_XING: Record<string, { wuXing: string; xiangYi: string; yongShen: string[]; jiXiong: string; hangYe: string }> = {
  '天蓬': { wuXing: '水', xiangYi: '贪婪、冒险、胆大、投机', yongShen: ['投机风险', '桃花煞', '水产业'], jiXiong: '凶', hangYe: '水产、航海、投机' },
  '天芮': { wuXing: '土', xiangYi: '疾病、学生、仓库、积累', yongShen: ['健康疾病', '学业学生', '财库'], jiXiong: '凶', hangYe: '教育、仓储、医疗' },
  '天冲': { wuXing: '木', xiangYi: '冲动、迅速、武将、急先锋', yongShen: ['急事速断', '军警体育', '行动力'], jiXiong: '中', hangYe: '军警、体育、物流' },
  '天辅': { wuXing: '木', xiangYi: '文化、辅助、文昌、文雅', yongShen: ['学业考试', '教育文化', '贵人辅助'], jiXiong: '吉', hangYe: '教育、文化、出版' },
  '天禽': { wuXing: '土', xiangYi: '中正、稳定、中庸、领导', yongShen: ['领导力', '仲裁判断', '稳定发展'], jiXiong: '吉', hangYe: '管理、仲裁、中央机关' },
  '天心': { wuXing: '金', xiangYi: '医药、心计、核心、谋划', yongShen: ['医疗健康', '核心策划', '西医手术'], jiXiong: '吉', hangYe: '医疗、策划、管理' },
  '天柱': { wuXing: '金', xiangYi: '破坏、口才、支柱、演说', yongShen: ['口舌是非', '律师演说', '破坏性事件'], jiXiong: '凶', hangYe: '法律、演说、拆迁' },
  '天任': { wuXing: '土', xiangYi: '稳健、担当、耐力、踏实', yongShen: ['实干型行业', '耐力持久之事', '农耕土地'], jiXiong: '吉', hangYe: '农业、土木、制造' },
  '天英': { wuXing: '火', xiangYi: '名声、美丽、火爆、名气', yongShen: ['名气名声', '美容行业', '火灾预警'], jiXiong: '中', hangYe: '娱乐、美容、传媒' },
}

const BA_SHEN: Record<string, { wuXing: string; xiangYi: string; yongShen: string[]; jiXiong: string }> = {
  '值符': { wuXing: '土', xiangYi: '首领、权威、贵人、核心', yongShen: ['贵人靠山', '核心权力', '头把交椅'], jiXiong: '大吉' },
  '腾蛇': { wuXing: '火', xiangYi: '虚诈、缠绕、噩梦、纠缠', yongShen: ['被骗虚诈', '噩梦精神问题', '纠缠不休'], jiXiong: '凶' },
  '太阴': { wuXing: '金', xiangYi: '密谋、阴私、细腻、暗中', yongShen: ['暗中谋划', '女性贵人', '精细私密之事'], jiXiong: '中偏吉' },
  '六合': { wuXing: '木', xiangYi: '合作、婚姻、中介、撮合', yongShen: ['婚姻感情', '合作谈判', '中介撮合'], jiXiong: '吉' },
  '白虎': { wuXing: '金', xiangYi: '凶险、血光、威猛、杀伐', yongShen: ['血光之灾', '军警行业', '手术开刀'], jiXiong: '大凶' },
  '玄武': { wuXing: '水', xiangYi: '暗昧、偷盗、暧昧、暗箱', yongShen: ['被骗被盗', '暧昧之情', '暗箱操作'], jiXiong: '凶' },
  '九地': { wuXing: '土', xiangYi: '迟缓、稳固、低处、慢性', yongShen: ['慢性发展', '根基稳固', '低位地基'], jiXiong: '中' },
  '九天': { wuXing: '金', xiangYi: '高远、快速、显达、飞升', yongShen: ['快速发展', '出国远行', '名扬天下'], jiXiong: '吉' },
}

const TIAN_GAN: Record<string, { wuXing: string; xiangYi: string; yongShen: string[]; isQi: boolean }> = {
  '乙': { wuXing: '木', xiangYi: '曲折、柔韧、女子、中医、妻星', yongShen: ['男命妻星', '文书合同', '中医调理', '以柔克刚'], isQi: true },
  '丙': { wuXing: '火', xiangYi: '光明、权威、热烈、曝光', yongShen: ['权力地位', '名气曝光', '诉讼审判', '炎症'], isQi: true },
  '丁': { wuXing: '火', xiangYi: '文书、智慧、眼睛、星火', yongShen: ['考试学业', '文书合同', '智谋策划', '女命第三者'], isQi: true },
  '戊': { wuXing: '土', xiangYi: '钱财、资本、厚重、本金', yongShen: ['财运第一用神', '房产资本', '本金'], isQi: false },
  '己': { wuXing: '土', xiangYi: '策划、欲望、私念、陷阱', yongShen: ['策划谋略', '私欲陷阱', '脾胃疾病'], isQi: false },
  '庚': { wuXing: '金', xiangYi: '阻碍、丈夫、筋骨、对手', yongShen: ['女命夫星', '阻碍对手', '官司对方', '筋骨伤病'], isQi: false },
  '辛': { wuXing: '金', xiangYi: '错误、罪过、金属、精致', yongShen: ['错误刑狱', '金银珠宝', '肺部疾病', '精细工艺'], isQi: false },
  '壬': { wuXing: '水', xiangYi: '流动、变化、智慧、江河', yongShen: ['出行迁徙', '肾泌尿', '智慧谋略', '流动性行业'], isQi: false },
  '癸': { wuXing: '水', xiangYi: '暗昧、暧昧、困局、雨露', yongShen: ['暧昧关系', '性相关', '困局陷阱', '暗中谋划'], isQi: false },
  '甲': { wuXing: '木', xiangYi: '至尊之首、隐而不显、幕后之手', yongShen: ['六甲隐遁', '幕后力量', '暗中支配'], isQi: false },
}

const YONG_SHEN_SCENARIOS: Record<string, { palace: string; symbols: string; judgment: string; tiaoLi: string }[]> = {
  '婚姻': [
    { palace: '六合宫', symbols: '六合+休门+乙庚合', judgment: '乙庚合落宫无四害=婚姻美满；乙庚被冲=夫妻不和', tiaoLi: '六合宫布局催旺，乙庚合位放鸳鸯饰品' },
    { palace: '乙宫', symbols: '乙（妻星）+ 休门', judgment: '乙奇得位+休门=妻子贤惠；乙奇入墓=妻体弱', tiaoLi: '乙木得水生，东方布局绿植' },
    { palace: '庚宫', symbols: '庚（夫星）+ 开门', judgment: '庚得位+开门=丈夫事业有成；庚被克=夫运受阻', tiaoLi: '庚金得土生，西北方放金属摆件' },
  ],
  '事业': [
    { palace: '开门宫', symbols: '开门+值符+天心星', judgment: '开门得位+值符临=领导型人才；开门门破=事业受阻', tiaoLi: '开宫布局催旺，办公室西北方放水晶' },
    { palace: '值符宫', symbols: '值符+天心+开门', judgment: '值符临命宫=天生领导；值符+天心=决策力强', tiaoLi: '值符宫保持整洁明亮' },
  ],
  '财运': [
    { palace: '生门宫', symbols: '生门+戊+天芮', judgment: '生门戊同宫无四害=财运亨通；戊入墓=财困', tiaoLi: '生门宫放聚宝盆，戊位放貔貅' },
    { palace: '戊宫', symbols: '戊+生门', judgment: '戊得位+生门=财源滚滚；戊被克=破财', tiaoLi: '戊宫布局财位，忌杂乱' },
  ],
  '健康': [
    { palace: '天芮宫', symbols: '天芮+天心+伤门/死门', judgment: '天芮受制+天心得位=病可愈；天芮+白虎=重症', tiaoLi: '天芮宫放安神物品，天心宫增强医星' },
    { palace: '天心宫', symbols: '天心+乙奇', judgment: '天心得位=医药有效；天心被克=求医困难', tiaoLi: '天心宫放药师符或白色物品' },
  ],
  '学业': [
    { palace: '天辅宫', symbols: '天辅+景门+丁奇', judgment: '天辅+丁奇=文星高照；天辅被克=学业受阻', tiaoLi: '天辅宫放文昌塔，丁奇位放台灯' },
    { palace: '景门宫', symbols: '景门+丁奇+天英', judgment: '景门得位+丁奇=考试大利；景门门破=文书不利', tiaoLi: '景门宫放四支毛笔或文昌笔' },
  ],
  '官非': [
    { palace: '惊门宫', symbols: '惊门+白虎+庚', judgment: '惊门白虎同宫=官司凶险；惊门+天柱=口舌升级', tiaoLi: '惊门宫放化讼符，勿放红色物品' },
    { palace: '庚宫', symbols: '庚+辛+白虎', judgment: '庚辛同宫+白虎=法律纠纷；庚被合=官司可调解', tiaoLi: '庚位放和解符或玉石' },
  ],
}

// === 核心分析函数 ===

function parseBasicInfo(basicInfo: string, palaceName: string): ParsedSymbols {
  const parts = basicInfo.split(' ')
  const anganMatch = basicInfo.match(/暗干[：:]\s*(\S+)/)
  return {
    shen: parts[0] || '',
    tianGan: (parts[1] || '').split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c)),
    xing: parts[2] || '',
    diGan: (parts[3] || '').split('').filter(c => '甲乙丙丁戊己庚辛壬癸'.includes(c)),
    men: parts[4] || '',
    anGan: anganMatch ? anganMatch[1] || '' : '',
  }
}

function checkSiHai(gongDetail: any): SiHaiInfo {
  const basicInfo = gongDetail.basicInfo || ''
  const parts = basicInfo.split(' ')
  const curDoor = parts[4] || ''
  const nativeMap: Record<string, string> = { '坎宫': '休', '坤宫': '死', '震宫': '伤', '巽宫': '杜', '乾宫': '开', '兑宫': '惊', '艮宫': '生', '离宫': '景' }
  const gongName = gongDetail.name || ''
  const nameMap: Record<string, string> = { '休': '水', '生': '土', '伤': '木', '杜': '木', '景': '火', '死': '土', '惊': '金', '开': '金' }
  const gongWuXing: Record<string, string> = { '坎宫': '水', '坤宫': '土', '震宫': '木', '巽宫': '木', '乾宫': '金', '兑宫': '金', '艮宫': '土', '离宫': '火', '中宫': '土' }
  const nativeDoor = nativeMap[gongName] || ''
  const menPo = curDoor && nativeDoor && curDoor !== nativeDoor
    ? gongWuXing[gongName] === nameMap[nativeDoor] && gongWuXing[gongName] !== nameMap[curDoor]
      ? true
      : nameMap[nativeDoor] && nameMap[curDoor] && gongWuXing[gongName] === nameMap[nativeDoor]
        ? gongWuXing[gongName] === '木' && '金' === nameMap[curDoor] || gongWuXing[gongName] === '火' && '水' === nameMap[curDoor] || gongWuXing[gongName] === '土' && '木' === nameMap[curDoor] || gongWuXing[gongName] === '金' && '火' === nameMap[curDoor] || gongWuXing[gongName] === '水' && '土' === nameMap[curDoor]
          ? true : false
        : false
    : false

  return {
    kongWang: (gongDetail.specialStatus || []).includes('空亡'),
    menPo,
    jiXing: gongDetail.jixingStatus || [],
    ruMu: gongDetail.rumuStatus || [],
    xingJiaMu: gongDetail.xingjiamuStatus || [],
  }
}

function getGongElement(palaceName: string): string {
  const map: Record<string, string> = { '坎宫': '水', '坤宫': '土', '震宫': '木', '巽宫': '木', '乾宫': '金', '兑宫': '金', '艮宫': '土', '离宫': '火', '中宫': '土' }
  return map[palaceName] || ''
}

function judgeWangShuai(element: string, moonElement: string): string {
  const shengKe: Record<string, Record<string, number>> = {
    '木': { '木': 1, '火': 0.8, '土': 0.4, '金': 0.3, '水': 1.2 },
    '火': { '火': 1, '土': 0.8, '金': 0.3, '水': 0.2, '木': 1.2 },
    '土': { '土': 1, '金': 0.8, '水': 0.3, '木': 0.2, '火': 1.2 },
    '金': { '金': 1, '水': 0.8, '木': 0.3, '火': 0.2, '土': 1.2 },
    '水': { '水': 1, '木': 0.8, '火': 0.4, '土': 0.2, '金': 1.2 },
  }
  const wheel = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水']
  if (element === moonElement) return '旺'
  const base = shengKe[element]?.[moonElement] || 0.5
  if (base >= 1) return '相'
  if (base >= 0.6) return '休'
  if (base >= 0.3) return '囚'
  return '死'
}

function getBaGuaElement(palaceName: string): string {
  const map: Record<string, string> = { '乾宫': '金', '坎宫': '水', '艮宫': '土', '震宫': '木', '巽宫': '木', '离宫': '火', '坤宫': '土', '兑宫': '金', '中宫': '土' }
  return map[palaceName] || ''
}

function generateFiveLayerJudgment(symbols: ParsedSymbols, palaceName: string, siHai: SiHaiInfo, moonElement: string): LayerJudgment[] {
  const layers: LayerJudgment[] = []
  const gongEl = getGongElement(palaceName)

  // 第一层：以门为表
  if (symbols.men && BA_MEN[symbols.men]) {
    const men = BA_MEN[symbols.men]!
    const wangShuai = judgeWangShuai(men.wuXing, moonElement)
    const deWei = men.deWeiGong.includes(palaceName)
    const po = men.poGong.includes(palaceName)
    let judgment = ''
    if (deWei && !siHai.menPo) judgment = `得位，力量发挥充分`
    else if (siHai.menPo) judgment = `门破（宫克门），力量受阻`
    else if (po) judgment = `落宫不当，发挥受限`
    else judgment = `中平`
    layers.push({
      layer: 'men', layerCN: '以门为表',
      symbol: symbols.men,
      judgment: `【${symbols.men}】${men.jiXiong}，五行${men.wuXing}，${wangShuai}于月令。${judgment}`,
      detail: `象意：${men.xiangYi}。用神：${men.yongShen.join('、')}。${siHai.menPo ? '⚠ 门破需化解：' + men.tiaoLi : ''}`
    })
  }

  // 第二层：以仪为态
  const allGans = [...symbols.tianGan, ...symbols.diGan]
  const yiGans = allGans.filter(g => !BA_MEN[g] && g !== '乙' && g !== '丙' && g !== '丁')
  const qiGans = allGans.filter(g => g === '乙' || g === '丙' || g === '丁')
  if (yiGans.length > 0) {
    const ganDetails = yiGans.map(g => {
      const info = TIAN_GAN[g]
      return info ? `${g}（${info.wuXing}）：${info.xiangYi}` : g
    }).join('；')
    layers.push({
      layer: 'yi', layerCN: '以仪为态',
      symbol: yiGans.join(''),
      judgment: `六仪组合：${yiGans.join('、')}。查看行事格调与过程推进。`,
      detail: ganDetails
    })
  }

  // 第三层：以奇为粹
  if (qiGans.length > 0) {
    const qiDetails = qiGans.map(g => {
      const info = TIAN_GAN[g]
      return info ? `✨ ${g}（${info.wuXing}）：${info.xiangYi}。用神：${info.yongShen.join('、')}` : g
    }).join('；')
    layers.push({
      layer: 'qi', layerCN: '以奇为粹',
      symbol: qiGans.join(''),
      judgment: `三奇在此宫！${qiGans.join('、')}为突破口与核心亮点。`,
      detail: qiDetails
    })
  }

  // 第四层：以星为照
  if (symbols.xing && JIU_XING[symbols.xing]) {
    const xing = JIU_XING[symbols.xing]!
    const wangShuai = judgeWangShuai(xing.wuXing, moonElement)
    layers.push({
      layer: 'xing', layerCN: '以星为照',
      symbol: symbols.xing,
      judgment: `【${symbols.xing}】${xing.jiXiong}，五行${xing.wuXing}，${wangShuai}于月令。${xing.jiXiong === '凶' ? '⚠ 凶星，需留意' : '吉星，气场加持'}`,
      detail: `象意：${xing.xiangYi}。适合行业：${xing.hangYe}。用神：${xing.yongShen.join('、')}`
    })
  }

  // 第五层：以神为断
  if (symbols.shen && BA_SHEN[symbols.shen]) {
    const shen = BA_SHEN[symbols.shen]!
    layers.push({
      layer: 'shen', layerCN: '以神为断',
      symbol: symbols.shen,
      judgment: `【${symbols.shen}】${shen.jiXiong}。${shen.jiXiong === '大凶' || shen.jiXiong === '凶' ? '⚠ 凶神，需提防' : '吉神，暗中有助'}`,
      detail: `象意：${shen.xiangYi}。用神：${shen.yongShen.join('、')}`
    })
  }

  return layers
}

function generateScenarioJudgments(symbols: ParsedSymbols, palaceName: string, siHai: SiHaiInfo): ScenarioJudgment[] {
  const scenarios: ScenarioJudgment[] = []
  const men = symbols.men
  const xing = symbols.xing
  const shen = symbols.shen
  const gans = [...symbols.tianGan, ...symbols.diGan]

  for (const [domain, items] of Object.entries(YONG_SHEN_SCENARIOS)) {
    for (const item of items) {
      if (item.palace === palaceName + '宫') {
        scenarios.push({
          scenario: domain,
          judgment: item.judgment,
          keyPoints: [`${domain}用神：${item.symbols}`, `调理：${item.tiaoLi}`]
        })
        break
      }
    }
  }

  // 根据门自动生成场景
  if (men === '生门') {
    scenarios.push({
      scenario: '财运',
      judgment: `生门在${palaceName}，主财运。${siHai.kongWang ? '⚠ 落空亡，财来财去' : siHai.menPo ? '⚠ 门破，财运受阻' : '财运亨通之象'}`,
      keyPoints: ['生门+戊=财星组合', siHai.kongWang ? '需填实空亡' : '宜积极进取']
    })
  }
  if (men === '开门') {
    scenarios.push({
      scenario: '事业',
      judgment: `开门在${palaceName}，主事业。${xing === '天心' || xing === '天禽' ? '事业格局大' : '事业发展期'}`,
      keyPoints: ['开门+值符=领导格局', siHai.menPo ? '门破需化解' : '开创时机好']
    })
  }
  if (men === '休门' || shen === '六合') {
    scenarios.push({
      scenario: '婚姻',
      judgment: `${men === '休门' ? '休门' : '六合'}在${palaceName}，与婚姻相关。${gans.includes('乙') && gans.includes('庚') ? '乙庚同宫=婚姻要素齐备' : ''}`,
      keyPoints: ['休门+六合=婚恋吉象', gans.includes('乙') ? '有乙（妻星）' : '', gans.includes('庚') ? '有庚（夫星）' : '']
    })
  }
  if (xing === '天芮') {
    scenarios.push({
      scenario: '健康',
      judgment: `天芮星在${palaceName}，病星所在。` + (symbols.shen === '白虎' || symbols.shen === '腾蛇' ? '⚠ 凶神叠加，需重视健康' : '需关注对应身体部位'),
      keyPoints: [`天芮+${shen || '无神'}`, BA_GUA[palaceName] ? `对应身体：${BA_GUA[palaceName].shenTi}` : '']
    })
  }
  if (men === '惊门' || xing === '天柱') {
    scenarios.push({
      scenario: '官非口舌',
      judgment: `${men === '惊门' ? '惊门' : '天柱'}在${palaceName}，主口舌是非。${shen === '白虎' ? '⚠ 白虎+惊门=官司凶险' : '需防小人'}`,
      keyPoints: ['惊门+白虎=官司预警', '宜静不宜动']
    })
  }
  if (xing === '天辅' || (gans.includes('丁') && men === '景门')) {
    scenarios.push({
      scenario: '学业',
      judgment: `文昌星${xing === '天辅' ? '天辅' : '丁奇'}在${palaceName}，利学业考试。`,
      keyPoints: ['天辅+丁奇=文星高照', '景门得位=考试大利']
    })
  }

  return scenarios
}

// 九星原始宫位数字（doc16）
const XING_NUMBERS: Record<string, number> = {
  '天蓬': 1, '天芮': 2, '天冲': 3, '天辅': 4, '天禽': 5, '天心': 6, '天柱': 7, '天任': 8, '天英': 9
}

// 八门含地支（doc16）
const MEN_ZHI: Record<string, string[]> = {
  '休门': ['子'], '生门': ['寅'], '伤门': ['卯'], '杜门': ['辰', '巳'],
  '景门': ['午'], '死门': ['未', '申'], '惊门': ['酉'], '开门': ['戌', '亥']
}

// 地支六合（doc16）
const ZHI_HE: Record<string, string> = {
  '子': '丑', '丑': '子', '寅': '亥', '亥': '寅', '卯': '戌', '戌': '卯',
  '辰': '酉', '酉': '辰', '巳': '申', '申': '巳', '午': '未', '未': '午'
}

// 六仪含地支（doc16）
const YI_ZHI: Record<string, { zhi: string; gong: string }> = {
  '戊': { zhi: '子', gong: '震' }, '己': { zhi: '戌', gong: '坤' }, '庚': { zhi: '申', gong: '艮' },
  '辛': { zhi: '午', gong: '离' }, '壬': { zhi: '辰', gong: '巽' }, '癸': { zhi: '寅', gong: '巽' }
}

// 九宫方位（用于布局）
const GONG_FANG_WEI: Record<string, string> = {
  '坎宫': '正北', '坤宫': '西南', '震宫': '正东', '巽宫': '东南',
  '乾宫': '西北', '兑宫': '正西', '艮宫': '东北', '离宫': '正南', '中宫': '中央'
}

function generateTiaoLi(symbols: ParsedSymbols, palaceName: string, siHai: SiHaiInfo, scenic: ScenarioJudgment[]): TiaoLiAdvice {
  const advices: string[] = []
  let level = '佳'
  let priority = 3
  const fangWei = GONG_FANG_WEI[palaceName] || ''

  // 四害化解（按 doc16 知识树）
  if (siHai.kongWang) {
    level = '凶'
    priority = 1
  }
  if (siHai.menPo) {
    const menZhi = MEN_ZHI[symbols.men] || []
    const xingNum = XING_NUMBERS[symbols.xing] || 3
    const heChars = menZhi.map(z => ZHI_HE[z] || '').filter(Boolean)
    if (heChars.length > 0) {
      advices.push(`⚠ 门破化解：${symbols.men}含地支【${menZhi.join('、')}】，六合得【${heChars.join('、')}】。在${fangWei}方位写${xingNum}个「${heChars[0]}」字，于${heChars[0]}日${heChars[0]}时贴或烧`)
    }
    level = level === '佳' ? '中' : level
    priority = Math.min(priority, 2)
  }
  if (siHai.jiXing.length > 0) {
    for (const jx of siHai.jiXing) {
      const jxChar = jx.replace('击刑', '').trim()
      const yiInfo = YI_ZHI[jxChar]
      if (yiInfo) {
        const heZhi = ZHI_HE[yiInfo.zhi] || ''
        const xingNum = XING_NUMBERS[symbols.xing] || 3
        if (jxChar === '庚' && palaceName === '艮宫') {
          advices.push(`⚠ 庚在艮宫击刑（申寅刑），禁用巳字（加重互刑）。替代：用葫芦装水放在${fangWei}方位，乙=葫芦、水泄金，可解庚金之刑`)
        } else {
          advices.push(`⚠ 击刑化解：${jx}，含地支【${yiInfo.zhi}】，六合得【${heZhi}】。在${fangWei}方位写${xingNum}个「${heZhi}」字，于${heZhi}日${heZhi}时贴或烧`)
        }
      }
    }
    level = level === '佳' ? '中' : level
    priority = Math.min(priority, 2)
  }
  if (siHai.ruMu.length > 0) {
    for (const rm of siHai.ruMu) {
      advices.push(`⚠ 入墓化解【${rm}】：①冲墓：找到所在宫的对宫方位放对应物品冲墓库 ②拆象：检查${fangWei}方位有无对应坏象（灯不亮/有垃圾/死物），修好或清理 ③灯光：用灯光照亮${fangWei}方位 ④行为法：多去热闹人多阳光处走动`)
    }
    priority = Math.min(priority, 2)
  }

  // 四害空亡处理（最后加，因级别最高）
  if (siHai.kongWang) {
    advices.push(`⚠ 空亡：${palaceName}（${fangWei}）能量虚陷。好事→填实（在空亡地支日时去做）或冲实（对宫日时）；坏事→出空，切勿填实。空亡之宫不布局`)
  }

  // 吉宫布局建议（doc16）
  if (symbols.men === '生门' && !siHai.menPo && !siHai.kongWang) {
    const xingNum = XING_NUMBERS[symbols.xing] || 8
    advices.push(`💰 生门得位无四害：财运亨通。天医水法：在${fangWei}（${palaceName}）放一杯水30分钟以上，面朝${fangWei}喝${xingNum}口，可催财运。亦可放聚宝盆强化`)
  }
  if (symbols.men === '开门' && !siHai.menPo) {
    advices.push(`💼 开门得位：事业通达。每日可在${fangWei}方位活动30分钟，催旺事业运。适合摆放水晶或文昌塔`)
  }
  if (symbols.men === '休门' && !siHai.menPo) {
    advices.push(`💑 休门得位：贵人/婚姻佳。用天医水法在${fangWei}方位做「心愿水」，贴上婚姻/贵人标签，面朝方位喝水`)
  }
  if (symbols.shen === '值符') {
    advices.push(`👑 值符临宫：大贵人信号。在${fangWei}方位保持整洁明亮，可放水晶球增强贵人运。遇事可向${fangWei}方向寻求帮助`)
  }
  if (symbols.xing === '天芮' && !siHai.kongWang) {
    advices.push(`🏥 天芮病星在${palaceName}：注意${BA_GUA[palaceName]?.shenTi || '对应部位'}。天心星方位为医治方向。可在天心星落宫方位放「天医水」促进康复`)
  }
  if (symbols.xing === '天辅') {
    advices.push(`📚 天辅文昌星在${palaceName}：利学业文化。在${fangWei}方位放文昌塔或四支毛笔，增强学业运`)
  }

  // 八神布局
  if (symbols.shen === '白虎') {
    const menZhi = MEN_ZHI[symbols.men] || []
    const heChars = menZhi.map(z => ZHI_HE[z] || '').filter(Boolean)
    const xingNum = XING_NUMBERS[symbols.xing] || 7
    if (heChars.length > 0) {
      advices.push(`🐅 白虎凶神化解：白虎含地支→六合。在${fangWei}方位写${xingNum}个「${heChars[0]}」字。如有实物对应（如金属尖锐物），优先拆象移除`)
    } else {
      advices.push('🐅 白虎凶神临宫：①注意血光之灾 ②军警行业反为吉 ③忌此宫位动土 ④查有无金属尖锐物品，优先移除')
    }
  }
  if (symbols.shen === '玄武') {
    advices.push(`🌑 玄武暗昧临宫：①防小人偷盗 ②感情防暧昧 ③合同防陷阱。在${fangWei}方位放一盏灯24小时点亮，以光明破暗昧`)
  }
  if (symbols.shen === '腾蛇') {
    advices.push(`🌀 腾蛇缠绕临宫：易有精神内耗、多梦、疑心。在${fangWei}方位放水晶或玉器，以稳定气场。保持此方位通风明亮`)
  }
  if (symbols.shen === '九天') {
    advices.push(`🚀 九天高远临宫：宜进取、出国、远行。在${fangWei}方位放马或鹰的摆件，增强上升动能`)
  }
  if (symbols.shen === '九地') {
    advices.push(`🏔 九地稳固临宫：宜积累、不宜投机。此宫位适合放重物/石头摆件增强根基`)
  }

  // 天医水（通用万能工具）
  if (!siHai.kongWang && priority <= 2) {
    const xingNum = XING_NUMBERS[symbols.xing] || 3
    advices.push(`💧 天医水（通用）：在${fangWei}方位放一杯纯净水30分钟以上，面朝该方位喝${xingNum}口，可借吉宫能量场注入水中。能催财、调和关系、提运势`)
  }

  // 按日干选色建议（来自doc16）
  const allGans = [...symbols.tianGan, ...symbols.diGan]
  for (const g of allGans) {
    const wxMap: Record<string, string> = { '甲': '绿/青', '乙': '绿/青', '丙': '红/紫', '丁': '红/紫', '戊': '黄/棕', '己': '黄/棕', '庚': '白/金', '辛': '白/金', '壬': '黑/蓝', '癸': '黑/蓝' }
    if (wxMap[g] && !advices.some(a => a.includes('穿衣'))) {
      advices.push(`👕 日干${g}：宜穿${wxMap[g]}色衣服增强能量。此宫天干${g}在此方位对应颜色可助运`)
      break
    }
  }

  // 场景调理
  scenic.slice(0, 2).forEach(s => {
    s.keyPoints.forEach(k => {
      if (k.startsWith('调理') && !advices.some(a => a.includes(s.scenario))) {
        advices.push(`【${s.scenario}】${k.replace('调理：', '')}`)
      }
    })
  })

  return { level, advice: advices.length > 0 ? advices : ['此宫无特殊四害，能量正常流通，无需特别调理'], priority }
}

function buildReasoningProcess(layers: LayerJudgment[], siHai: SiHaiInfo, palaceName: string): string {
  let sb = `【研判流程】\n`
  sb += `第1步·查四害：` + (siHai.kongWang || siHai.menPo || siHai.jiXing.length > 0 || siHai.ruMu.length > 0
    ? `此宫${[siHai.kongWang ? '空亡' : '', siHai.menPo ? '门破' : '', ...siHai.jiXing, ...siHai.ruMu].filter(Boolean).join('、')}，先解四害后看符号。`
    : `无四害，可以正常解读符号。`)

  sb += `\n第2步·宫位底色：${palaceName}属${getBaGuaElement(palaceName)}，` + (BA_GUA[palaceName]?.renShi || '') + `。`

  sb += `\n第3步·五盘研判：`
  for (const l of layers) {
    sb += `\n  ${l.layerCN} → ${l.judgment}`
  }

  sb += `\n\n【用神三纲】`
  sb += `\n以象为纲：观察${palaceName}各符号的具象呈现`
  sb += `\n以数为纲：判断各符号旺衰与阶段`
  sb += `\n以理为纲：分析五行生克底层逻辑`
  sb += `\n\n【纵横取用神】`
  sb += `\n横向（外部）：年干→尊长上级，月干→同辈朋友，日干→自身主体，时干→晚辈下属`
  sb += `\n纵向（内部）：年命为根→先天底色，日干为梢→当下状态`

  return sb
}

export function analyzePalaceYongShen(
  palaceName: string,
  basicInfo: string,
  gongDetail: any,
  moonElement: string
): YongShenAnalysis {
  const symbols = parseBasicInfo(basicInfo, palaceName)
  const siHai = checkSiHai(gongDetail)
  const palaceElement = getGongElement(palaceName)

  const fiveLayerJudgment = generateFiveLayerJudgment(symbols, palaceName, siHai, moonElement)
  const scenarios = generateScenarioJudgments(symbols, palaceName, siHai)
  const tiaoLi = generateTiaoLi(symbols, palaceName, siHai, scenarios)
  const reasoning = buildReasoningProcess(fiveLayerJudgment, siHai, palaceName)

  // 用神汇总
  const yongShen: YongShenInfo[] = []
  for (const l of fiveLayerJudgment) {
    if (l.layer === 'men') yongShen.push({ domain: '门象', yongShen: symbols.men, analysis: l.judgment, score: siHai.menPo ? 4 : 8 })
    if (l.layer === 'xing') yongShen.push({ domain: '星象', yongShen: symbols.xing, analysis: l.judgment, score: 7 })
    if (l.layer === 'shen') yongShen.push({ domain: '神象', yongShen: symbols.shen, analysis: l.judgment, score: 6 })
  }
  if (symbols.tianGan.length > 0) {
    yongShen.push({ domain: '天盘干', yongShen: symbols.tianGan.join(''), analysis: `天盘干为用神表象，代表外显状态`, score: 7 })
  }

  return {
    palaceName,
    palaceElement,
    palaceBagua: BA_GUA[palaceName]?.renShi || '',
    symbols,
    siHai,
    yongShen,
    fiveLayerJudgment,
    scenarios,
    tiaoLiAdvice: tiaoLi,
    reasoningProcess: reasoning,
  }
}
