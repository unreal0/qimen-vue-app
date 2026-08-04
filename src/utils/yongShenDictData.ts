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
  {
    name: '乾', wuXing: '金', xiangYi: '天行健，君子以自强不息',
    yongShen: ['父、领导、权威者', '头、骨、肺', '事业、权力'],
    jiXiong: '',
    extra: {
      方位: '西北', 九宫数: '六', 节气: '立冬',
      核心特质: '刚健、正大、主导、尊贵、圆满，为万物统摄之象',
      人事身份: '顶层管理者、单位一把手、长辈老者、权威人士、公职人员、行业名人。家庭中代表父亲、家中男主、长辈尊亲',
      方位场所: '西北方位、城市核心地段、高地开阔处、繁华主城区、高端庄重的场所',
      时序数字: '秋季肃杀之时，农历九、十月；立冬至大雪节气区间；对应数字1、4、6、9',
      物象形态: '金玉珠宝、圆润规整之物、坚硬器物、冠饰明镜、高端贵重藏品',
      动物人体: '骏马、大象、雄狮、天鹅等端庄大气的生灵；对应人体头部、骨骼、肺部、右腿部位',
      色彩五味: '白、玄黑、大红正色；五味属辛辣'
    }
  },
  {
    name: '坤', wuXing: '土', xiangYi: '地势坤，君子以厚德载物',
    yongShen: ['母、大众、老妇', '腹、脾、肉', '生育、承载'],
    jiXiong: '',
    extra: {
      方位: '西南', 九宫数: '二', 节气: '立秋',
      核心特质: '包容、柔顺、滋养、承载、隐忍，为万物孕育之象',
      人事身份: '基层工作人员、大众群体、温顺内敛之人、务实勤恳者。家庭中代表母亲、祖母、年长女性、家中女主人',
      方位场所: '西南方位、平原田野、乡村平地、广袤大地、底层开阔场地',
      时序数字: '夏秋交接之时，农历六、七月；立秋至白露节气区间；对应数字2、5、8、10',
      物象形态: '五谷杂粮、布帛丝绵、砖瓦土石、方正柔物、日常饮食器具、农耕相关器物',
      动物人体: '耕牛、温顺家畜、各类寻常走兽；对应人体腹部、脾胃、肌肉、右肩部位',
      色彩五味: '土黄、玄黑；五味属甘甜'
    }
  },
  {
    name: '震', wuXing: '木', xiangYi: '洊雷震，君子以恐惧修省',
    yongShen: ['长男、武将、司机', '足、肝、声带', '发展、行动'],
    jiXiong: '',
    extra: {
      方位: '东', 九宫数: '三', 节气: '春分',
      核心特质: '变动、奋起、新生、活力、突破，为万物始发之象',
      人事身份: '中坚骨干、二把手、活力青年、从业者、外勤人员、运动从业者、创意从业者。家庭中代表家中长男、青年晚辈',
      方位场所: '正东方位、草木繁盛之地、山林闹市、车站机场、广场球场、动态人流场所',
      时序数字: '初春生发之时，农历二月；春分至谷雨节气区间；对应数字3、4、8',
      物象形态: '竹木花草、生鲜果蔬、乐器电器、交通设备、声光器物、动态运转物品',
      动物人体: '龙、蛇、鸣鸟、骏马、各类灵动虫鱼；对应人体肝胆、足部、左胁部位',
      色彩五味: '青绿、碧色；五味属酸涩'
    }
  },
  {
    name: '巽', wuXing: '木', xiangYi: '随风巽，君子以申命行事',
    yongShen: ['长女、商人、僧道', '股、胆、气', '交易、传播'],
    jiXiong: '',
    extra: {
      方位: '东南', 九宫数: '四', 节气: '立夏',
      核心特质: '舒展、渗透、变通、灵动、传播，为万物舒展之象',
      人事身份: '文职教师、技术从业者、商贸人员、手艺人、自由职业者、心思细腻、处事灵活之人。家庭中代表家中长女、聪慧女子',
      方位场所: '东南方位、长廊过道、管道线路、草原竹林、寺观静地、通风流转场所',
      时序数字: '春夏交接之时，农历三、四月；立夏至芒种节气区间；对应数字3、4、5、8',
      物象形态: '木材织物、丝线麻料、花草草药、通风设备、飞行器物、轻质柔韧物品',
      动物人体: '鸡鸭鹅、蝶蜓蛇蚓、水族软灵生物；对应人体肝胆、气管神经、左肩、四肢部位',
      色彩五味: '青绿、浅蓝；五味属酸涩'
    }
  },
  {
    name: '坎', wuXing: '水', xiangYi: '水洊至，君子以常德行',
    yongShen: ['中男、盗贼、水手', '肾、耳、血', '陷阱、漂泊'],
    jiXiong: '',
    extra: {
      方位: '北', 九宫数: '一', 节气: '冬至',
      核心特质: '流动、智谋、潜藏、波折、蓄力，为万物归藏之象',
      人事身份: '中年男士、外勤奔走者、思辨从业者、服务行业、灵活变通、游走多方之人。家庭中代表家中中男、壮年晚辈',
      方位场所: '正北方位、江河湖海、沟渠井泉、低洼湿地、暗室底层、饮品休闲场所',
      时序数字: '深冬蛰伏之时，农历十一月；冬至至大寒节气区间；对应数字1、6',
      物象形态: '酒水饮品、油类药液、冷藏设备、轮转器物、带核果实、水中流通之物',
      动物人体: '猪鼠狐、水鸟鱼类、各类水生生灵、脊椎动物；对应人体肾脏、耳部、血液、排泄代谢系统',
      色彩五味: '玄黑、素白；五味属咸凉'
    }
  },
  {
    name: '离', wuXing: '火', xiangYi: '明两作离，大人以继明照于四方',
    yongShen: ['中女、文人', '目、心、小肠', '文书、美丽'],
    jiXiong: '',
    extra: {
      方位: '南', 九宫数: '九', 节气: '夏至',
      核心特质: '光明、绽放、文采、热烈、显现，为万物繁盛之象',
      人事身份: '中层管理者、文艺从业者、创作者、演艺宣教、审美设计、监察传播人员。家庭中代表家中中女、温婉中年女性',
      方位场所: '正南方位、向阳高地、文创场馆、影院展馆、传媒机构、明亮繁华场所',
      时序数字: '盛夏繁茂之时，农历五月；夏至至大暑节气区间；对应数字2、3、7、9',
      物象形态: '文书字画、书刊契约、影像设备、照明器物、彩妆饰品、热力光电物品',
      动物人体: '孔雀仙鹤、野鸡萤虫、虾蟹螺贝、变色生灵；对应人体心脏、眼部、头部、小肠部位',
      色彩五味: '赤红、艳紫、花色；五味属苦甘'
    }
  },
  {
    name: '艮', wuXing: '土', xiangYi: '山上有山，君子以思不出其位',
    yongShen: ['少男、僧道、隐士', '手、鼻、背', '阻隔、停止'],
    jiXiong: '',
    extra: {
      方位: '东北', 九宫数: '八', 节气: '立春',
      核心特质: '静止、稳固、收纳、终结、新生，为万物成始成终之象',
      人事身份: '少年晚辈、值守安保、土建从业者、仓储管理人员、沉稳内敛、固守踏实之人。家庭中代表家中少男、年少子弟',
      方位场所: '东北方位、山地丘陵、高台堤坝、仓库库房、门禁关口、静谧值守场所',
      时序数字: '冬春交接之时，农历腊月、正月；立春至惊蛰节气区间；对应数字5、7、8、10',
      物象形态: '山石土堆、台阶门槛、门窗柜体、仓储器物、硬质静物、稳固摆件',
      动物人体: '虎狼犬熊、带角长牙兽类、爬虫昆虫；对应人体脾胃、鼻背、关节、手指脚趾部位',
      色彩五味: '土黄、棕褐、素白；五味属甘甜'
    }
  },
  {
    name: '兑', wuXing: '金', xiangYi: '丽泽兑，君子以朋友讲习',
    yongShen: ['少女、教师', '口、舌、肺', '喜悦、言说'],
    jiXiong: '',
    extra: {
      方位: '西', 九宫数: '七', 节气: '秋分',
      核心特质: '喜悦、沟通、传播、润泽、收获，为万物舒展喜乐之象',
      人事身份: '少女晚辈、宣讲从业者、演艺娱乐、口才沟通、翻译媒播、服务接待人员。家庭中代表家中少女、年幼女孩',
      方位场所: '正西方位、沼泽湖泊、低洼水润之地、会场茶室、娱乐场馆、山口洞穴',
      时序数字: '深秋收获之时，农历八月；秋分到霜降节气区间；对应数字2、4、7、9',
      物象形态: '瓜果零食、饮食器具、带口器物、精致刀具、娱乐玩具、破损细碎之物',
      动物人体: '羊兔猿豹、水鸟泽兽、鸡鸭家禽；对应人体口舌、牙齿、咽喉、肺部、右胁部位',
      色彩五味: '素白、浅红；五味属辛辣'
    }
  },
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

// === 分类用神速查（基于 doc14） ===

// 九宫人体对应（疾病预测）
export interface BodyMapping {
  gong: string
  bodySurface: string
  bodyInternal: string
}

export const bodyMappingData: BodyMapping[] = [
  { gong: '离九宫', bodySurface: '头部、眼部、面部', bodyInternal: '心脏、心血管、脑血管' },
  { gong: '巽四宫', bodySurface: '左耳、左臂、头发', bodyInternal: '肝胆、血管、经络、气血' },
  { gong: '坤二宫', bodySurface: '右耳、右臂、右手、肌肤', bodyInternal: '脾胃、食道、胰脏等消化系统' },
  { gong: '震三宫', bodySurface: '左肋、左腰、足部', bodyInternal: '肝胆、左肺' },
  { gong: '兑七宫', bodySurface: '右肋、右腰、口舌、牙齿', bodyInternal: '肺部、气管、右肺' },
  { gong: '艮八宫', bodySurface: '左腿、左脚、鼻子', bodyInternal: '肠胃消化系统' },
  { gong: '乾六宫', bodySurface: '右腿、右脚、头部', bodyInternal: '脊髓、筋骨、大肠' },
  { gong: '坎一宫', bodySurface: '男女外阴部', bodyInternal: '肾脏、膀胱、内分泌系统' },
  { gong: '中五宫', bodySurface: '整体协调', bodyInternal: '全身气血平衡' },
]

// 九宫核心象意
export interface GongXiangYi {
  gong: string
  fangWei: string
  coreYi: string
}

export const gongXiangYiData: GongXiangYi[] = [
  { gong: '乾宫', fangWei: '西北', coreYi: '权威决策、领导力、上层建筑' },
  { gong: '坎宫', fangWei: '正北', coreYi: '危机转化、险中求胜、智慧沉淀' },
  { gong: '艮宫', fangWei: '东北', coreYi: '资源储备、积累沉淀、稳固根基' },
  { gong: '震宫', fangWei: '正东', coreYi: '行动突破、快速推进、开拓创新' },
  { gong: '巽宫', fangWei: '东南', coreYi: '信息传播、教育文化、沟通交流' },
  { gong: '离宫', fangWei: '正南', coreYi: '形象塑造、名声传播、文明礼仪' },
  { gong: '坤宫', fangWei: '西南', coreYi: '基础建设、包容承载、厚德载物' },
  { gong: '兑宫', fangWei: '正西', coreYi: '契约沟通、言说表达、交流合作' },
]

// 人体疾病预测用神
export interface DiseaseYongShen {
  symbol: string
  role: string
  detail: string
}

export const diseaseYongShenData: DiseaseYongShen[] = [
  { symbol: '天芮星', role: '疾病主要符号', detail: '病神所在宫=疾病主要部位；天芮旺相=病重，休囚=病轻；天芮+白虎=重症，天芮+腾蛇=病情反复' },
  { symbol: '天心星', role: '医生（西医）', detail: '天心得位=医药有效、遇到良医；天心被克=求医困难' },
  { symbol: '乙奇', role: '医生/医药（中医）', detail: '乙奇代表中医、中药；乙奇与天心同宫=中西医结合治疗有效' },
  { symbol: '伤门', role: '外伤/手术', detail: '伤门所在=受伤部位；伤门+白虎=血光外伤；伤门+天心=手术' },
  { symbol: '死门', role: '重症/绝症', detail: '死门+天芮=重症；死门+白虎+辛=重大健康危机' },
  { symbol: '杜门', role: '堵塞/血栓', detail: '杜门+天芮=血栓、经络不通；杜门+腾蛇=久病不愈' },
  { symbol: '景门', role: '炎症/发热', detail: '景门+天英=炎症；景门+白虎=血热；景门+丙=高烧' },
  { symbol: '白虎', role: '血光/重伤', detail: '白虎+伤门=血光手术；白虎+死门=命危；白虎+惊门=意外伤' },
  { symbol: '腾蛇', role: '反复/疑难', detail: '腾蛇+天芮=久治不愈；腾蛇+杜门=隐藏病灶' },
  { symbol: '九宫格', role: '身体部位定位', detail: '离九→头面心脏，巽四→左臂肝胆，坤二→右臂脾胃，震三→左肋腰，兑七→右肋肺，艮八→左腿鼻，乾六→右腿头，坎一→肾泌尿' },
]

// 恋爱婚姻预测用神
export interface MarriageYongShen {
  symbol: string
  role: string
  rule: string
}

export const marriageYongShenData: MarriageYongShen[] = [
  { symbol: '乙奇', role: '女方（妻星）', rule: '天盘乙奇代表女方；乙奇落宫旺相=女方条件好；乙奇入墓=女方体弱' },
  { symbol: '庚', role: '男方（夫星）', rule: '天盘庚代表男方；庚落宫旺相=男方事业有成；庚被克=夫运受阻' },
  { symbol: '六合', role: '媒人/婚姻', rule: '六合落宫状态=媒人力度；六合生日干=婚姻可成；六合被克=媒人无力' },
  { symbol: '丁奇', role: '第三者（女）', rule: '丁奇代表女性第三者（情人）；丁奇与乙庚同宫=有介入' },
  { symbol: '丙奇', role: '第三者（男）', rule: '丙奇代表男性第三者；丙与庚同宫=男方有外遇' },
  { symbol: '休门', role: '婚姻状态', rule: '休门+六合+乙庚合=婚姻美满；休门门破=婚姻不顺' },
  { symbol: '判婚原则', role: '合婚', rule: '乙庚两宫相生比和+吉门吉格=美满；两宫相冲相克=难成或关系不好' },
]

// 求学考试预测用神
export interface ExamYongShen {
  symbol: string
  role: string
  rule: string
}

export const examYongShenData: ExamYongShen[] = [
  { symbol: '日干', role: '考生本人', rule: '日干落宫旺相+三奇吉门=成绩好；日干休囚+凶格=发挥失常' },
  { symbol: '时干', role: '父母求测', rule: '父母代测以时干为考生；时干落宫状态=考试结果' },
  { symbol: '天辅星', role: '考试院/学校', rule: '天辅为文昌星；天辅生日干=能考取；天辅克日干=落榜' },
  { symbol: '值符', role: '主考官', rule: '值符生日干=考官赏识；值符克日干=考官严苛' },
  { symbol: '丁奇', role: '文章/答卷', rule: '丁奇旺相=答題出色；丁奇+景门=文采斐然' },
  { symbol: '景门', role: '试卷/分数', rule: '景门得位+丁奇=考试大利；景门门破=文书不利' },
  { symbol: '年干', role: '录取学校', rule: '年干生日干=能被录取；年干克日干=录取困难' },
]

// 工作就业预测用神
export interface CareerYongShen {
  symbol: string
  role: string
  rule: string
}

export const careerYongShenData: CareerYongShen[] = [
  { symbol: '开门', role: '文职/单位', rule: '开门为事业第一用神；开门得位+生日干=求职顺利；开门门破=事业受阻' },
  { symbol: '杜门', role: '武职/军警', rule: '武职以杜门为用神；杜门+白虎=军警武职；杜门+天冲=军旅' },
  { symbol: '年干', role: '上级领导', rule: '年干生日干=得领导器重；年干克日干=上司压制' },
  { symbol: '值符', role: '顶头上司', rule: '值符生日干=直接上司赏识；值符克日干=关系紧张' },
  { symbol: '月干', role: '同事', rule: '月干与日干相生=同事和谐；月干克日干=竞争排挤' },
  { symbol: '日干', role: '求测者', rule: '日干旺相+吉门吉格=自身条件好；日干休囚=竞争力弱' },
  { symbol: '时干', role: '下属/职工', rule: '时干生日干=下属配合；时干克日干=下属不服' },
]

// 经营求财预测用神
export interface BusinessYongShen {
  symbol: string
  role: string
  rule: string
}

export const businessYongShenData: BusinessYongShen[] = [
  { symbol: '日干', role: '求测之人', rule: '日干旺相=自身经营能力强；日干休囚=经营不利' },
  { symbol: '时干', role: '财/货物', rule: '时干旺相=货物畅销；时干休囚=货物滞销' },
  { symbol: '甲子戊', role: '资本/本金', rule: '戊旺相=资本充足；戊入墓=资金套牢；戊+生门=财源广进' },
  { symbol: '生门', role: '利息/利润', rule: '生门旺相=利润丰厚；生门休囚=利润微薄；生门门破=亏损' },
  { symbol: '值符', role: '货主/银行', rule: '值符生值使=银行贷款顺利；值符克值使=银行不贷款' },
  { symbol: '值使', role: '购货人/借贷人', rule: '值使生日干=顾客满意；值使克日干=顾客挑剔' },
  { symbol: '六合', role: '经纪人/中介', rule: '六合生日干时干=中介负责；六合被克=中介不力' },
  { symbol: '月干', role: '同行竞争者', rule: '月干克日干=竞争激烈；月干生日干=同行相助' },
  { symbol: '开门', role: '店铺/门面', rule: '开门得位=店铺兴旺；开门门破=经营困难' },
  { symbol: '死门', role: '地皮', rule: '死门+戊=地产投资；死门+生门=地产有收益' },
]

// 天气预测用神
export interface WeatherYongShen {
  symbol: string
  role: string
  rule: string
}

export const weatherYongShenData: WeatherYongShen[] = [
  { symbol: '天柱星', role: '雨师', rule: '天柱+壬癸水=有雨；天柱旺相=大雨；天柱休囚=小雨' },
  { symbol: '天蓬星', role: '水神', rule: '天蓬+壬癸=大雨/洪水；天蓬+癸=阴雨连绵' },
  { symbol: '壬、癸', role: '水神', rule: '壬癸水神旺相=降水量大；壬癸休囚=少雨或无雨' },
  { symbol: '天辅星', role: '风伯', rule: '天辅克日干宫=有风；天辅+开门=大风；天辅+杜门=台风' },
  { symbol: '开门', role: '风', rule: '开门+天辅=强风；开门+天英=热风' },
]

// 重大案件预测用神
export interface CrimeYongShen {
  symbol: string
  role: string
  rule: string
}

export const crimeYongShenData: CrimeYongShen[] = [
  { symbol: '天蓬星', role: '重大罪犯', rule: '天蓬代表杀人/放火/抢劫/诈骗/贪污等重大案件罪犯；天蓬落宫=罪犯方位特征' },
  { symbol: '六合', role: '逃犯', rule: '六合落宫=逃犯方向；六合+伤门=逃犯暴力拒捕；六合+杜门=逃犯藏匿' },
  { symbol: '辛', role: '罪人', rule: '辛+白虎=铁案如山；辛+腾蛇=案情反复；辛+玄武=证据造假' },
  { symbol: '杜门', role: '躲藏方向', rule: '杜门落宫=罪犯藏匿之地；杜门+九地=藏得深；杜门+九天=已远逃' },
  { symbol: '白虎', role: '刑警/公安', rule: '白虎克天蓬=能破案；天蓬克白虎=罪犯难抓' },
]

// 取用神核心原则
export interface YongShenPrinciple {
  category: string
  mainYongShen: string
  rule: string
}

export const yongShenPrincipleData: YongShenPrinciple[] = [
  { category: '测天时', mainYongShen: '以九星为主', rule: '天柱雨师、天辅风伯、天蓬水神、天英晴神' },
  { category: '测人事', mainYongShen: '以八门为主', rule: '财看生门、官看开门、婚看休门、病看死门、讼看惊门' },
  { category: '测地理/方位', mainYongShen: '以九宫为主', rule: '九宫八卦定方位五行，配合天干地支断吉凶' },
  { category: '测六亲', mainYongShen: '以年月日时为主', rule: '年干为尊长、月干为同辈、日干为自身、时干为晚辈' },
  { category: '通用纲领', mainYongShen: '日干+时干', rule: '日干为求测之人，时干为所测之事。任何预测必看日时两宫' },
  { category: '年命法', mainYongShen: '出生年干', rule: '兼看年命落宫可提高准确度。年命乘吉星奇门生旺=大吉' },
  { category: '问事取用', mainYongShen: '一事一用神', rule: '求财看生门，疾病观天芮，官司寻惊门，学业看天辅' },
  { category: '多象定一', mainYongShen: '交叉验证', rule: '多个用神同时出现时以能量最强的符号为主导' },
  { category: '法无定法', mainYongShen: '直觉优先', rule: '当潜意识自然浮现某个符号时，该符号往往是最贴切的用神' },
]

// === 奇门布局技术（基于 doc16） ===

// 八门暗含地支
export interface MenHiddenZhi {
  men: string
  hiddenZhi: string
}

export const menHiddenZhiData: MenHiddenZhi[] = [
  { men: '休门', hiddenZhi: '子' },
  { men: '生门', hiddenZhi: '寅' },
  { men: '伤门', hiddenZhi: '卯' },
  { men: '杜门', hiddenZhi: '辰、巳' },
  { men: '景门', hiddenZhi: '午' },
  { men: '死门', hiddenZhi: '未、申' },
  { men: '惊门', hiddenZhi: '酉' },
  { men: '开门', hiddenZhi: '戌、亥' },
]

// 六仪所含地支（击刑）
export interface YiHiddenZhi {
  yi: string
  hiddenZhi: string
  jiXingGong: string
}

export const yiHiddenZhiData: YiHiddenZhi[] = [
  { yi: '甲子戊', hiddenZhi: '子', jiXingGong: '震（子卯刑）' },
  { yi: '甲戌己', hiddenZhi: '戌', jiXingGong: '坤（戌未刑）' },
  { yi: '甲申庚', hiddenZhi: '申', jiXingGong: '艮（申寅刑）' },
  { yi: '甲午辛', hiddenZhi: '午', jiXingGong: '离（自刑）' },
  { yi: '甲辰壬', hiddenZhi: '辰', jiXingGong: '巽（自刑）' },
  { yi: '甲寅癸', hiddenZhi: '寅', jiXingGong: '巽（寅巳刑）' },
]

// 九星原始宫位数字
export interface XingGongNumber {
  xing: string
  originalGong: string
  number: number
}

export const xingGongNumberData: XingGongNumber[] = [
  { xing: '天蓬', originalGong: '坎1', number: 1 },
  { xing: '天芮', originalGong: '坤2', number: 2 },
  { xing: '天冲', originalGong: '震3', number: 3 },
  { xing: '天辅', originalGong: '巽4', number: 4 },
  { xing: '天禽', originalGong: '中5', number: 5 },
  { xing: '天心', originalGong: '乾6', number: 6 },
  { xing: '天柱', originalGong: '兑7', number: 7 },
  { xing: '天任', originalGong: '艮8', number: 8 },
  { xing: '天英', originalGong: '离9', number: 9 },
]

// 地支六合表
export interface ZhiLiuHe {
  zhi: string
  he: string
}

export const zhiLiuHeData: ZhiLiuHe[] = [
  { zhi: '子', he: '丑' }, { zhi: '丑', he: '子' },
  { zhi: '寅', he: '亥' }, { zhi: '亥', he: '寅' },
  { zhi: '卯', he: '戌' }, { zhi: '戌', he: '卯' },
  { zhi: '辰', he: '酉' }, { zhi: '酉', he: '辰' },
  { zhi: '巳', he: '申' }, { zhi: '申', he: '巳' },
  { zhi: '午', he: '未' }, { zhi: '未', he: '午' },
]

// 四害化解方法
export interface SiHaiMethod {
  type: string
  principle: string
  method: string
  example: string
  note: string
}

export const siHaiMethodData: SiHaiMethod[] = [
  { type: '门迫', principle: '八门五行克宫五行', method: '门含地支→六合→写字（字数=九星原始宫数字）→在化解支日时贴或烧', example: '坎宫生门迫→写7个「亥」字', note: '年命宫/日干宫/用神宫门迫才化解' },
  { type: '击刑', principle: '天干含地支相刑，阴阳÷看地盘干', method: '含支→六合→写字；四维宫看地盘干阴阳选支；庚在艮禁用巳→改用葫芦装水', example: '离宫辛击刑→写1个「未」字+羊摆件', note: '庚在艮宫：禁用巳（巳申寅互刑加重），替代：乙合庚+葫芦装水（乙=葫芦，水泄金）' },
  { type: '入墓', principle: '天干落墓库→力度受限', method: '冲墓（旺宫放物冲墓库）/拆象（找实物对应修好/打扫/移除）/动象（动不了的动它）/灯光照亮/行为法（多去热闹处）', example: '艮宫丁入墓→修灯+打扫+穿黄衣', note: '先查该宫实际环境有无对应坏象，能拆就不写' },
  { type: '空亡（好事）', principle: '能量虚陷', method: '填实（空亡支日时去做）/冲实（对宫日时去做）', example: '震宫空亡→卯日卯时填实或酉日酉时冲实', note: '空亡之宫不布局（虚宫不纳气）' },
  { type: '空亡（坏事）', principle: '坏事逢空反为吉', method: '出空（等出旬），千万不要填实冲实', example: '凶事临空亡→等出空后再动', note: '逢凶事空亡是好事，切勿填实' },
  { type: '白虎', principle: '白虎含地支→六合写字', method: '同门迫法；四维宫先看地盘干阴阳选支→再六合；刑合冲突时拆象', example: '震宫白虎→写8个「戌」字；坤宫白虎→金属花瓶拆掉', note: '白虎与用神/年命有关联才化解' },
]

// 运筹布局方法
export interface YunChouMethod {
  category: string
  method: string
  detail: string
  example: string
}

export const yunChouMethodData: YunChouMethod[] = [
  { category: '天医水', method: '水放吉宫方位半小时以上→面朝方位喝水', detail: '用量=吉宫九星数字（杯数或口数）；可贴标签做心愿水/关系水/催客水', example: '6宫8宫吉→不同心愿水，各喝对应的量' },
  { category: '催客源', method: '时干=客户，开门=店铺', detail: '杜门堵客→金属盒装水打开盖子；时干戊空亡→花盆松土埋6硬币浇水；壬临腾蛇→红桶装水放门口', example: '杜门堵客→当天来客；戊空亡→当天上午见效' },
  { category: '改善关系', method: '吉宫放全家福/吉宫放水两人同方位同喝', detail: '婆媳/夫妻/亲子关系均可；找出吉宫后布置', example: '乾6宫丁壬合吉→放水喝三天→和好' },
  { category: '提升运势', method: '1处理日干宫四害→2调理克日干宫→3借吉宫增旺→4着装行为→5择吉布施', detail: '每天先去吉方300米活动30分钟；按日干五行选穿衣颜色', example: '丙穿红衣、戊穿黄衣、壬癸多喝水' },
  { category: '提升财运', method: '三宫诊断：日干宫+戊宫+生门宫', detail: '三宫全不好→只拆不调；戊宫差→看破财原因；生门宫差→看财运不好的原因', example: '每日去开门(旺事业)/休门(旺贵人)/生门(旺财)方位活动' },
  { category: '按日干选色', method: '日干五行决定穿衣主色调', detail: '甲/乙木→绿色/青色；丙/丁火→红色/紫色；戊/己土→黄色/棕色；庚/辛金→白色/金色；壬/癸水→黑色/蓝色', example: '日干甲→穿绿色衣服增强能量' },
]

// 布局核心心法
export interface BuJuXinFa {
  principle: string
  detail: string
}

export const buJuXinFaData: BuJuXinFa[] = [
  { principle: '地支配对游戏', detail: '不管门迫/击刑/白虎，本质都是找到「错配的地支」→用六合「纠正配对」' },
  { principle: '九星数字定数量', detail: '化解的规模看九星原始宫位数字，1-9对应从少到多' },
  { principle: '能拆就不写', detail: '有实物对应的优先拆象，没实物对应的才写字' },
  { principle: '只化相关的四害', detail: '用神/年命/日干宫的四害才处理，不是见四害就化' },
  { principle: '吉宫才是武器', detail: '入墓的冲墓、天医水的制备、借宫增运——全部依赖找到无四害的吉宫' },
  { principle: '天医水是万能工具', detail: '能催财、调和关系、提运势、养生——本质是借吉宫能量场注入水中' },
]
