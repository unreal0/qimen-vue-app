/* 用神象意速查数据 */

export interface YongShenDictItem {
  name: string
  wuXing: string
  xiangYi: string
  yongShen: string[]
  jiXiong?: string
  extra?: Record<string, string>
}

export interface YongShenScenario {
  domain: string
  palace: string
  symbols: string
  judgment: string
  tiaoLi: string
}

export const baMenData: YongShenDictItem[] = [
  { name: '休门', wuXing: '水', xiangYi: '休养、休息、静止、婚姻', yongShen: ['婚姻感情', '休养调理', '退休养老'], jiXiong: '吉', extra: { 得位宫: '坎宫', 门破宫: '坤宫、艮宫', 调理: '坎宫得位最佳，门破补水或移宫' } },
  { name: '生门', wuXing: '土', xiangYi: '生机、生长、财源、生育', yongShen: ['财运投资', '创业生育', '生机复苏'], jiXiong: '大吉', extra: { 得位宫: '坤宫、艮宫', 门破宫: '震宫、巽宫', 调理: '坤艮得位最佳，门破补土或移宫' } },
  { name: '伤门', wuXing: '木', xiangYi: '伤害、竞争、车船、争斗', yongShen: ['伤病灾', '竞争诉讼受害方', '车船事故'], jiXiong: '凶', extra: { 得位宫: '震宫、巽宫', 门破宫: '乾宫、兑宫', 调理: '金克木时用水的通关' } },
  { name: '杜门', wuXing: '木', xiangYi: '阻塞、保密、技术、不通', yongShen: ['技术研发', '保密事务', '不通之事'], jiXiong: '平偏凶', extra: { 得位宫: '震宫、巽宫', 门破宫: '乾宫、兑宫', 调理: '木得位为技术壁垒，金克为不通' } },
  { name: '景门', wuXing: '火', xiangYi: '前景、文书、美貌、文化、广告、表现', yongShen: ['学业考试', '宣传广告', '文书合同', '美容名气'], jiXiong: '平偏吉', extra: { 得位宫: '离宫', 门破宫: '坎宫', 调理: '离宫得位最佳，水克火时补木' } },
  { name: '死门', wuXing: '土', xiangYi: '终结、固定、不动产、丧葬', yongShen: ['不动产', '丧葬白事', '慢性终局之事'], jiXiong: '大凶', extra: { 得位宫: '坤宫、艮宫', 门破宫: '震宫、巽宫', 调理: '问不动产为吉，问新事大凶需化解' } },
  { name: '惊门', wuXing: '金', xiangYi: '惊恐、官非、口舌、诉讼', yongShen: ['官司诉讼', '口舌是非', '律师教师行业'], jiXiong: '凶', extra: { 得位宫: '乾宫、兑宫', 门破宫: '离宫', 调理: '火克金时需补水的' } },
  { name: '开门', wuXing: '金', xiangYi: '开创、事业、公开、手术', yongShen: ['事业工作', '开创之事', '手术开刀'], jiXiong: '大吉', extra: { 得位宫: '乾宫、兑宫', 门破宫: '离宫', 调理: '乾宫得位最佳，火克金补水' } },
]

export const tianGanData: YongShenDictItem[] = [
  { name: '乙（日奇）', wuXing: '木', xiangYi: '曲折、柔韧、女子、中医、妻星', yongShen: ['男命妻星', '文书合同', '中医调理', '以柔克刚'], jiXiong: '吉', extra: { 遁甲: '—', 核心: '乙是绕指柔，不刚不猛，以柔韧取胜' } },
  { name: '丙（月奇）', wuXing: '火', xiangYi: '光明、权威、热烈、高温、曝光、炎症', yongShen: ['权力地位', '名气曝光', '诉讼审判', '炎症发热高温', '男命第三者'], jiXiong: '吉（过旺转凶）', extra: { 遁甲: '—', 核心: '丙是太阳之火，照到哪里哪里亮，过旺则灼人伤己' } },
  { name: '丁（星奇）', wuXing: '火', xiangYi: '文书、智慧、眼睛、星火、精细', yongShen: ['考试学业', '文书合同', '智谋策划', '女命第三者'], jiXiong: '吉', extra: { 遁甲: '—', 核心: '丁是星星之火，虽小但亮，代表智慧和细节' } },
  { name: '戊（甲子）', wuXing: '土', xiangYi: '钱财、资本、厚重、本金、房产', yongShen: ['财运第一用神', '房产资本', '本金投资'], jiXiong: '吉（入墓则财困）', extra: { 遁甲: '甲子遁于戊', 核心: '戊是硬通货，看财运必看戊' } },
  { name: '己（甲戌）', wuXing: '土', xiangYi: '策划、欲望、私念、陷阱、内务', yongShen: ['策划谋略', '私欲陷阱', '脾胃疾病'], jiXiong: '中性偏暗', extra: { 遁甲: '甲戌遁于己', 核心: '己是九曲回肠，得位善于筹划，失位设套' } },
  { name: '庚（甲申）', wuXing: '金', xiangYi: '阻碍、丈夫、法院、执法、筋骨、对手、变革、军人、警察', yongShen: ['女命夫星', '阻碍对手', '法院执法机构', '官司对方', '筋骨伤病', '军警行业'], jiXiong: '凶（也是变革之力）', extra: { 遁甲: '甲申遁于庚', 核心: '庚是拦路虎，也是打破旧局的力量。庚在命局中代表法院、执法部门、军人警察、官司对立面' } },
  { name: '辛（甲午）', wuXing: '金', xiangYi: '错误、罪过、金属、精致、刑狱', yongShen: ['错误刑狱', '金银珠宝', '肺部疾病', '精细工艺'], jiXiong: '凶（也可为精致之美）', extra: { 遁甲: '甲午遁于辛', 核心: '辛是绣花针，能绣花也能伤人' } },
  { name: '壬（甲辰）', wuXing: '水', xiangYi: '流动、变化、智慧、江河、迁徙', yongShen: ['出行迁徙', '肾泌尿系统', '智慧谋略', '流动性行业'], jiXiong: '中性', extra: { 遁甲: '甲辰遁于壬', 核心: '壬是江河之水，永远在流动' } },
  { name: '癸（甲寅）', wuXing: '水', xiangYi: '暗昧、暧昧、困局、雨露、性', yongShen: ['暧昧关系', '性相关事务', '困局陷阱', '暗中谋划'], jiXiong: '凶（也是生发之源）', extra: { 遁甲: '甲寅遁于癸', 核心: '癸是雨露之水，润物无声无处不在' } },
]

export const jiuXingData: YongShenDictItem[] = [
  { name: '天蓬', wuXing: '水', xiangYi: '贪婪、冒险、胆大、投机、好色', yongShen: ['投机风险', '桃花煞', '水产业'], jiXiong: '凶', extra: { 行业: '水产、航海、投机', 核心: '有智慧的冒险是开拓，无节制的贪婪是灾祸' } },
  { name: '天芮', wuXing: '土', xiangYi: '疾病、学生、仓库、积累、收藏', yongShen: ['健康第一用神（病星）', '学业学生', '财库'], jiXiong: '凶（病星）', extra: { 行业: '教育、仓储、医疗', 核心: '病星双重身份——问健康=病，问学业=生，问财运=库' } },
  { name: '天冲', wuXing: '木', xiangYi: '冲动、迅速、武将、急先锋、急躁', yongShen: ['急事速断', '军警体育', '冲劲行动力'], jiXiong: '中', extra: { 行业: '军警、体育、快消、物流', 核心: '成也速度，败也急躁' } },
  { name: '天辅', wuXing: '木', xiangYi: '文化、辅助、文昌、文雅、教育', yongShen: ['学业第一用神（文昌）', '教育文化', '贵人辅助'], jiXiong: '吉', extra: { 行业: '教育、文化传播、出版', 核心: '不是主角而是最强辅助' } },
  { name: '天禽', wuXing: '土', xiangYi: '中正、稳定、中庸、领导、仲裁', yongShen: ['领导力（中宫）', '仲裁判断', '稳定发展'], jiXiong: '吉', extra: { 行业: '管理、仲裁、中央机关', 核心: '力量在于「中」——持久而正' } },
  { name: '天心', wuXing: '金', xiangYi: '医药、心计、核心、谋划、西医', yongShen: ['医疗第一用神（医星）', '核心策划', '西医手术'], jiXiong: '吉', extra: { 行业: '医疗、策划、管理', 核心: '代表解决问题的能力——能医病也能医事' } },
  { name: '天柱', wuXing: '金', xiangYi: '破坏、口才、支柱、演说、尖锐', yongShen: ['口舌是非', '律师演说行业', '破坏性事件'], jiXiong: '凶', extra: { 行业: '法律、演说、拆迁', 核心: '双刃剑——用好了是雄辩之才' } },
  { name: '天任', wuXing: '土', xiangYi: '稳健、担当、耐力、踏实、实干', yongShen: ['实干型行业', '耐力持久之事', '农耕土地'], jiXiong: '吉', extra: { 行业: '农业、土木工程、制造', 核心: '马拉松选手——慢而稳，久而成' } },
  { name: '天英', wuXing: '火', xiangYi: '名声、美丽、火爆、名气、绚烂', yongShen: ['名气名声', '美容行业', '火灾炎症预警'], jiXiong: '中', extra: { 行业: '娱乐、美容、传媒、消防', 核心: '美和名是火给的——来得快去得也快' } },
]

export const baShenData: YongShenDictItem[] = [
  { name: '值符', wuXing: '土', xiangYi: '首领、权威、贵人、核心、庇护', yongShen: ['贵人靠山', '核心权力', '头把交椅'], jiXiong: '大吉', extra: { 力量: '统摄、庇护', 核心: '八神中的皇帝，临宫则该宫力量被成倍放大' } },
  { name: '腾蛇', wuXing: '火', xiangYi: '虚诈、缠绕、噩梦、纠缠、惊恐', yongShen: ['被骗虚诈', '噩梦精神问题', '纠缠不休'], jiXiong: '凶', extra: { 力量: '缠绕、虚妄', 核心: '可怕在甩不掉——反复纠缠' } },
  { name: '太阴', wuXing: '金', xiangYi: '密谋、阴私、细腻、暗中运作', yongShen: ['暗中谋划', '女性贵人', '精细私密之事'], jiXiong: '中偏吉', extra: { 力量: '暗中策划、细腻', 核心: '暗中可帮可害，需结合其他符号判断' } },
  { name: '六合', wuXing: '木', xiangYi: '合作、婚姻、中介、撮合、连接', yongShen: ['婚姻第一用神', '合作谈判', '中介撮合'], jiXiong: '吉', extra: { 力量: '撮合、连接', 核心: '所有关系的象征——婚姻、合作、中介' } },
  { name: '白虎', wuXing: '金', xiangYi: '凶险、血光、威猛、杀伐、手术、警察', yongShen: ['血光之灾', '军警警察行业', '手术开刀'], jiXiong: '大凶', extra: { 力量: '威猛、血光、杀伐', 核心: '用在正处是威慑力——军警职业反为吉，用在不当处是血光' } },
  { name: '玄武', wuXing: '水', xiangYi: '暗昧、偷盗、暧昧、暗箱、下流', yongShen: ['被骗被盗', '暧昧之情', '暗箱操作'], jiXiong: '凶', extra: { 力量: '暗箱、暧昧、盗窃', 核心: '看不到的东西——偷盗、暗恋、私下交易' } },
  { name: '九地', wuXing: '土', xiangYi: '迟缓、稳固、低处、慢性、地基', yongShen: ['慢性发展', '根基稳固', '低位地基'], jiXiong: '中', extra: { 力量: '缓慢、稳固', 核心: '慢性子——不适合求快，适合求稳' } },
  { name: '九天', wuXing: '金', xiangYi: '高远、快速、显达、飞升、出国', yongShen: ['快速发展', '出国远行', '名扬天下'], jiXiong: '吉', extra: { 力量: '快速、高远', 核心: '加速器——好事加速好，坏事加速坏' } },
]

export const baGuaData: YongShenDictItem[] = [
  { name: '乾', wuXing: '金', xiangYi: '天行健，君子以自强不息', yongShen: ['父、领导、权威者', '头、骨、肺', '事业、权力'], jiXiong: '', extra: { 方位: '西北', 九宫数: '六', 节气: '立冬' } },
  { name: '坎', wuXing: '水', xiangYi: '水洊至，君子以常德行', yongShen: ['中男、盗贼、水手', '肾、耳、血', '陷阱、漂泊'], jiXiong: '', extra: { 方位: '北', 九宫数: '一', 节气: '冬至' } },
  { name: '艮', wuXing: '土', xiangYi: '山上有山，君子以思不出其位', yongShen: ['少男、僧道、隐士', '手、鼻、背', '阻隔、停止'], jiXiong: '', extra: { 方位: '东北', 九宫数: '八', 节气: '立春' } },
  { name: '震', wuXing: '木', xiangYi: '洊雷震，君子以恐惧修省', yongShen: ['长男、武将、司机', '足、肝、声带', '发展、行动'], jiXiong: '', extra: { 方位: '东', 九宫数: '三', 节气: '春分' } },
  { name: '巽', wuXing: '木', xiangYi: '随风巽，君子以申命行事', yongShen: ['长女、商人、僧道', '股、胆、气', '交易、传播'], jiXiong: '', extra: { 方位: '东南', 九宫数: '四', 节气: '立夏' } },
  { name: '离', wuXing: '火', xiangYi: '明两作离，大人以继明照于四方', yongShen: ['中女、文人', '目、心、小肠', '文书、美丽'], jiXiong: '', extra: { 方位: '南', 九宫数: '九', 节气: '夏至' } },
  { name: '坤', wuXing: '土', xiangYi: '地势坤，君子以厚德载物', yongShen: ['母、大众、老妇', '腹、脾、肉', '生育、承载'], jiXiong: '', extra: { 方位: '西南', 九宫数: '二', 节气: '立秋' } },
  { name: '兑', wuXing: '金', xiangYi: '丽泽兑，君子以朋友讲习', yongShen: ['少女、教师', '口、舌、肺', '喜悦、言说'], jiXiong: '', extra: { 方位: '西', 九宫数: '七', 节气: '秋分' } },
]

export const yongShenScenarios: YongShenScenario[] = [
  { domain: '婚姻', palace: '六合宫', symbols: '六合+休门+乙庚合', judgment: '乙庚合落宫无四害=婚姻美满；乙庚被冲=夫妻不和', tiaoLi: '六合宫布局催旺，乙庚合位放鸳鸯饰品' },
  { domain: '婚姻', palace: '乙宫', symbols: '乙（妻星）+休门', judgment: '乙奇得位+休门=妻子贤惠；乙奇入墓=妻体弱', tiaoLi: '乙木得水生，东方布局绿植' },
  { domain: '婚姻', palace: '庚宫', symbols: '庚（夫星）+开门', judgment: '庚得位+开门=丈夫事业有成；庚被克=夫运受阻', tiaoLi: '庚金得土生，西北方放金属摆件' },
  { domain: '事业', palace: '开门宫', symbols: '开门+值符+天心星', judgment: '开门得位+值符临=领导型人才；开门门破=事业受阻', tiaoLi: '开宫布局催旺，办公室西北方放水晶' },
  { domain: '事业', palace: '值符宫', symbols: '值符+天心+开门', judgment: '值符临命宫=天生领导；值符+天心=决策力强', tiaoLi: '值符宫保持整洁明亮' },
  { domain: '财运', palace: '生门宫', symbols: '生门+戊+天芮', judgment: '生门戊同宫无四害=财运亨通；戊入墓=财困', tiaoLi: '生门宫放聚宝盆，戊位放貔貅' },
  { domain: '财运', palace: '戊宫', symbols: '戊+生门', judgment: '戊得位+生门=财源滚滚；戊被克=破财', tiaoLi: '戊宫布局财位，忌杂乱' },
  { domain: '健康', palace: '天芮宫', symbols: '天芮+天心+伤门/死门', judgment: '天芮受制+天心得位=病可愈；天芮+白虎=重症', tiaoLi: '天芮宫放安神物品，天心宫增强医星' },
  { domain: '健康', palace: '天心宫', symbols: '天心+乙奇', judgment: '天心得位=医药有效；天心被克=求医困难', tiaoLi: '天心宫放药师符或白色物品' },
  { domain: '学业', palace: '天辅宫', symbols: '天辅+景门+丁奇', judgment: '天辅+丁奇=文星高照；天辅被克=学业受阻', tiaoLi: '天辅宫放文昌塔，丁奇位放台灯' },
  { domain: '学业', palace: '景门宫', symbols: '景门+丁奇+天英', judgment: '景门得位+丁奇=考试大利；景门门破=文书不利', tiaoLi: '景门宫放四支毛笔或文昌笔' },
  { domain: '官非', palace: '惊门宫', symbols: '惊门+白虎+庚', judgment: '惊门白虎同宫=官司凶险；惊门+天柱=口舌升级', tiaoLi: '惊门宫放化讼符，勿放红色物品' },
  { domain: '官非', palace: '庚宫', symbols: '庚+辛+白虎', judgment: '庚辛同宫+白虎=法律纠纷；庚被合=官司可调解', tiaoLi: '庚位放和解符或玉石' },
  { domain: '出行', palace: '时干宫', symbols: '开门+九天+马星', judgment: '九天+开门=远行顺利；九天+马星=行程动', tiaoLi: '出行方向选吉方' },
  { domain: '投资', palace: '生门宫', symbols: '生门+戊+无四害', judgment: '三条件全满足=可投；缺一则需谨慎', tiaoLi: '生门宫催旺财气再投' },
  { domain: '桃花劫', palace: '天蓬宫', symbols: '天蓬+玄武+伤门', judgment: '天蓬玄武伤门同宫=桃花劫，被骗财骗色；天蓬+太阴=暗中有诈', tiaoLi: '天蓬宫放化煞符，玄武位安光明灯' },
  { domain: '丧事', palace: '死门宫', symbols: '死门+天芮+白虎+辛', judgment: '死门天芮白虎辛四重叠加=重大丧葬/健康风险；死门+白虎=突发凶事', tiaoLi: '死门宫放安神符，化解后方可动土' },
]

export const tianGanHeData: { he: string; hua: string; name: string; meaning: string }[] = [
  { he: '甲己合', hua: '土', name: '中正之合', meaning: '主稳重安分、遵守规则' },
  { he: '乙庚合', hua: '金', name: '仁义之合', meaning: '夫妻正合——刚柔并济，婚姻最核心标志' },
  { he: '丙辛合', hua: '水', name: '威制之合', meaning: '主威严专制——权威与精细的结合' },
  { he: '丁壬合', hua: '木', name: '淫慝之合', meaning: '主暧昧多情——智慧与流动的缠绵' },
  { he: '戊癸合', hua: '火', name: '无情之合', meaning: '主老少配/无真情——资本与暗昧的交易' },
]

export const changShengData: { state: string; strength: string; meaning: string; application: string }[] = [
  { state: '长生、沐浴、冠带', strength: '渐强', meaning: '上升期', application: '事情在成长中，宜顺势推进' },
  { state: '临官、帝旺', strength: '最强', meaning: '鼎盛期', application: '力量顶峰，但帝旺后必衰——警惕盛极而变' },
  { state: '衰、病、死', strength: '渐弱', meaning: '衰退期', application: '力量衰退中，宜收缩防守' },
  { state: '墓、绝', strength: '最弱', meaning: '最低点', application: '墓=入库待出，绝=彻底无力' },
  { state: '胎、养', strength: '萌芽', meaning: '新生期', application: '新力量在孕育中，需要时间和呵护' },
]

// 六亲十神
export interface LiuQinData {
  relation: string
  definition: string
  liuQin: string
  shiShen: string
  person: string
  positive: string
  negative: string
  yongShen: string
}

export const liuQinData: LiuQinData[] = [
  { relation: '生我者', definition: '五行生我', liuQin: '父母', shiShen: '正印（阴阳异）', person: '母亲、老师、贵人', positive: '仁慈、学问、庇护', negative: '保守、依赖', yongShen: '学业、长辈助力、贵人' },
  { relation: '生我者', definition: '五行生我', liuQin: '父母', shiShen: '偏印/枭神（阴阳同）', person: '继母、偏门老师', positive: '特殊才能、偏门学问', negative: '孤僻、冷漠', yongShen: '特殊技能、非常规学业' },
  { relation: '我生者', definition: '我生五行', liuQin: '子孙', shiShen: '食神（阴阳同）', person: '子女、学生', positive: '才华、温和、创造力', negative: '懒散、安逸', yongShen: '艺术创作、子女缘' },
  { relation: '我生者', definition: '我生五行', liuQin: '子孙', shiShen: '伤官（阴阳异）', person: '孙辈、叛逆者', positive: '聪慧、表达力、创新', negative: '叛逆、伤人', yongShen: '突破创新、口才表达' },
  { relation: '克我者', definition: '五行克我', liuQin: '官鬼', shiShen: '正官（阴阳异）', person: '上司、丈夫、法官', positive: '正直、纪律、官位', negative: '约束、保守', yongShen: '事业官职、女命夫星' },
  { relation: '克我者', definition: '五行克我', liuQin: '官鬼', shiShen: '七杀（阴阳同）', person: '仇人、警察、武将', positive: '权威、决断、勇猛', negative: '压迫、暴力、官非', yongShen: '重大压力、武力行业' },
  { relation: '我克者', definition: '我克五行', liuQin: '妻财', shiShen: '正财（阴阳异）', person: '妻子、固定收入', positive: '稳定、节俭、正业', negative: '吝啬、保守', yongShen: '稳定收入、男命正妻' },
  { relation: '我克者', definition: '我克五行', liuQin: '妻财', shiShen: '偏财（阴阳同）', person: '父亲、意外之财', positive: '慷慨、投机、横财', negative: '挥霍、不稳定', yongShen: '投资偏财、男命情人' },
  { relation: '同我者', definition: '五行同我', liuQin: '兄弟', shiShen: '比肩（阴阳同）', person: '兄弟、同性朋友', positive: '独立、自尊、合作', negative: '固执、竞争', yongShen: '合作合伙、自我认同' },
  { relation: '同我者', definition: '五行同我', liuQin: '兄弟', shiShen: '劫财（阴阳异）', person: '姐妹、异性朋友', positive: '热情、社交', negative: '争夺、破财', yongShen: '竞争关系、被人分财' },
]

// 四宫法
export interface SiGongData {
  gong: string
  position: string
  question: string
  meaning: string
}

export const siGongData: SiGongData[] = [
  { gong: '命宫', position: '日干所在宫', question: '"我是谁"', meaning: '先天命质、与生俱来的底层特质' },
  { gong: '平台宫', position: '月干所在宫', question: '"我能用什么"', meaning: '环境资源、社会平台、可借助的力量' },
  { gong: '大运宫', position: '当前大运对应宫', question: '"我在哪个十年"', meaning: '阶段主题、当前十年的人生重心' },
  { gong: '流年宫', position: '当前流年对应宫', question: '"今年怎样"', meaning: '年度运势、当年应事焦点' },
]

// 符号化合组合
export interface FuHuaCombination {
  combination: string
  meaning: string
  overlay: string
}

export const fuHuaData: FuHuaCombination[] = [
  { combination: '休门 + 天蓬星', meaning: '有策略的冒险', overlay: '水 + 水' },
  { combination: '开门 + 天心星 + 值符', meaning: '事业巅峰信号', overlay: '金 + 金 + 权' },
  { combination: '死门 + 天芮 + 白虎', meaning: '重症/丧事预警', overlay: '土 + 土 + 金' },
  { combination: '景门 + 天英 + 丁奇', meaning: '文名远扬', overlay: '火 + 火 + 火' },
  { combination: '生门 + 天芮 + 戊', meaning: '财库丰盈', overlay: '土 + 土 + 土' },
  { combination: '惊门 + 天柱 + 白虎', meaning: '口舌官司升级', overlay: '金 + 金 + 金' },
  { combination: '六合 + 休门 + 乙庚同宫', meaning: '婚姻美满', overlay: '木 + 水 + 金' },
  { combination: '天蓬 + 玄武 + 伤门', meaning: '桃花劫/被骗', overlay: '水 + 水 + 木' },
]
