export interface QiYiPattern {
  name: string
  level: string
  meaning: string
}

export const QI_YI_PATTERNS: Record<string, QiYiPattern> = {
  // 乙奇组合
  '乙+乙': { name: '日奇伏吟', level: '平', meaning: '不宜谒贵求名，只宜安分守己' },
  '乙+丙': { name: '奇仪顺遂', level: '吉', meaning: '吉星升官进职；凶星夫妻离别' },
  '乙+丁': { name: '奇仪相佐', level: '吉', meaning: '文书吉，百事可为' },
  '乙+戊': { name: '阴害阳门', level: '中', meaning: '利阴人阴事，门吉尚可谋为' },
  '乙+己': { name: '日奇入墓', level: '凶', meaning: '被土所昧，门凶者必凶' },
  '乙+庚': { name: '日奇被刑', level: '凶', meaning: '争讼财产，夫妻怀私' },
  '乙+辛': { name: '青龙逃走', level: '大凶', meaning: '奴仆拐带，六畜伤亡，女逃男' },
  '乙+壬': { name: '日奇入地', level: '凶', meaning: '长幼悖乱，官讼是非' },
  '乙+癸': { name: '华盖逢星', level: '中', meaning: '遁迹修道，躲灾避难为吉' },

  // 丙奇组合
  '丙+乙': { name: '日月并行', level: '吉', meaning: '公私百事吉' },
  '丙+丙': { name: '月奇悖师', level: '凶', meaning: '文书诉讼，逼迫破耗遗失' },
  '丙+丁': { name: '星奇朱雀', level: '吉', meaning: '贵人得文书吉利；常人平静' },
  '丙+戊': { name: '飞鸟跌穴', level: '大吉', meaning: '百事吉，事业可为，可谋大事' },
  '丙+己': { name: '火悖入刑', level: '凶', meaning: '囚人刑杖，吉门则吉，凶门转凶' },
  '丙+庚': { name: '荧入太白', level: '大凶', meaning: '门户破坏，盗贼耗损' },
  '丙+辛': { name: '日月相会', level: '吉', meaning: '谋事成就，病人不凶' },
  '丙+壬': { name: '火入天罗', level: '凶', meaning: '为客不利，是非颇多' },
  '丙+癸': { name: '华盖悖师', level: '凶', meaning: '阴人陷害，灾祸颇生' },

  // 丁奇组合
  '丁+乙': { name: '人遁吉格', level: '吉', meaning: '贵人加官晋爵，常人婚姻财帛有喜' },
  '丁+丙': { name: '星随月转', level: '吉', meaning: '贵人越级高升，常人乐里生悲' },
  '丁+丁': { name: '星奇入太阴', level: '平', meaning: '文书证件即至，喜事从心' },
  '丁+戊': { name: '青龙转光', level: '吉', meaning: '官人升迁，常人威昌' },
  '丁+己': { name: '火入勾陈', level: '凶', meaning: '奸私仇怨，事因女人' },
  '丁+庚': { name: '文书阻隔', level: '凶', meaning: '行人必归，文书阻隔' },
  '丁+辛': { name: '朱雀入狱', level: '凶', meaning: '罪人释囚，官人失位' },
  '丁+壬': { name: '五神互合', level: '吉', meaning: '丁壬相合，吉' },
  '丁+癸': { name: '朱雀投江', level: '大凶', meaning: '文书口舌是非，音信沉溺不到' },

  // 戊仪组合
  '戊+乙': { name: '青龙和会', level: '中', meaning: '门吉事吉，门凶事凶' },
  '戊+丙': { name: '青龙返首', level: '大吉', meaning: '为事所谋大吉利，若逢迫墓击刑则吉事成凶' },
  '戊+丁': { name: '青龙耀明', level: '吉', meaning: '宜见官贵，求功名，为事吉利' },
  '戊+戊': { name: '伏吟', level: '凶', meaning: '凡事不利，道路闭塞，以守为好' },
  '戊+己': { name: '贵人入狱', level: '凶', meaning: '公私皆凶' },
  '戊+庚': { name: '天乙飞宫', level: '大凶', meaning: '甲木元帅最怕庚金来克，求财无，测病凶' },
  '戊+辛': { name: '青龙折足', level: '凶', meaning: '吉门有生助尚能谋事，门凶主招灾失财' },
  '戊+壬': { name: '青龙入天牢', level: '大凶', meaning: '凡阴阳事皆不吉利' },
  '戊+癸': { name: '青龙华盖', level: '中吉', meaning: '门为吉可招福临门，凶门事多为凶' },

  // 己仪组合
  '己+乙': { name: '墓神不明', level: '凶', meaning: '逢乙木克之，凶' },
  '己+丙': { name: '火悖地户', level: '凶', meaning: '男人冤冤相害，女人必致淫污' },
  '己+丁': { name: '朱雀入墓', level: '凶', meaning: '文书词讼，先曲后直' },
  '己+戊': { name: '犬遇青龙', level: '中', meaning: '门吉谋望遂意，上人见喜；门凶枉费心机' },
  '己+己': { name: '地户逢鬼', level: '大凶', meaning: '病者发凶必死，百事不遂' },
  '己+庚': { name: '利名反格', level: '凶', meaning: '刑格反名，利主不利客' },
  '己+辛': { name: '游魂入墓', level: '大凶', meaning: '易遭阴邪鬼魅作祟' },
  '己+壬': { name: '地网高张', level: '大凶', meaning: '狡童佚女，奸情伤杀' },
  '己+癸': { name: '地刑玄武', level: '凶', meaning: '男女疾病垂危，有囚狱词讼之灾' },

  // 庚仪组合
  '庚+乙': { name: '太白逢星', level: '凶', meaning: '退吉进凶，谋为不利' },
  '庚+丙': { name: '太白入荧', level: '大凶', meaning: '金入火乡，月奇遭刑' },
  '庚+丁': { name: '破格', level: '凶', meaning: '金入火乡，星奇遭刑' },
  '庚+戊': { name: '天乙伏宫', level: '大凶', meaning: '庚金克甲木元帅，百事不可谋' },
  '庚+己': { name: '刑格', level: '凶', meaning: '己土生庚金，助庚金之力，大凶' },
  '庚+庚': { name: '太白同宫', level: '大凶', meaning: '又称战格，庚力倍增，大凶' },
  '庚+辛': { name: '白虎干格', level: '大凶', meaning: '二金互助，白虎之力大增，不宜远行' },
  '庚+壬': { name: '小格', level: '大凶', meaning: '庚遇地罗，凶气更增，行人难归' },
  '庚+癸': { name: '大格', level: '大凶', meaning: '寅申相冲，大凶' },

  // 辛仪组合
  '辛+乙': { name: '白虎猖狂', level: '大凶', meaning: '辛金克乙木，家败人亡，远行多殃' },
  '辛+丙': { name: '干合悖师', level: '中', meaning: '丙辛相合本属吉，但丙奇落于辛金之下' },
  '辛+丁': { name: '狱神得奇', level: '吉', meaning: '丁火克辛金，经商求财获利倍增' },
  '辛+戊': { name: '困龙被伤', level: '凶', meaning: '子午相冲，主官司破败' },
  '辛+己': { name: '入墓自刑', level: '凶', meaning: '自己入墓受刑' },
  '辛+庚': { name: '白虎出力', level: '大凶', meaning: '二金相助，凶' },
  '辛+辛': { name: '伏吟天庭', level: '凶', meaning: '午午自刑，公废私就，讼狱自罪名' },
  '辛+壬': { name: '凶蛇入狱', level: '大凶', meaning: '上临天狱，凶' },
  '辛+癸': { name: '天牢华盖', level: '大凶', meaning: '日月失明，误人天网' },

  // 壬仪组合
  '壬+乙': { name: '小蛇得势', level: '吉', meaning: '女人柔顺，男人通达，测孕育生子' },
  '壬+丙': { name: '小蛇入火', level: '凶', meaning: '壬丙冲克，官灾刑禁' },
  '壬+丁': { name: '干合蛇刑', level: '凶', meaning: '丁壬相合，合而化火被水刑克' },
  '壬+戊': { name: '小蛇化龙', level: '吉', meaning: '男人发达，女人产婴' },
  '壬+己': { name: '反吟蛇刑', level: '凶', meaning: '辰戌冲，主官讼败诉' },
  '壬+庚': { name: '太白擒蛇', level: '吉', meaning: '解疑持正，刑狱公平' },
  '壬+辛': { name: '腾蛇相缠', level: '凶', meaning: '纵得吉门亦不能安宁' },
  '壬+壬': { name: '蛇入地罗', level: '凶', meaning: '外入缠绕，内事索索' },
  '壬+癸': { name: '幼女奸淫', level: '凶', meaning: '家有丑声，门吉星凶反祸' },

  // 癸仪组合
  '癸+乙': { name: '华盖逢星', level: '吉', meaning: '贵人禄位，常人平安' },
  '癸+丙': { name: '华盖悖师', level: '中', meaning: '华盖遇丙火，贵人见喜' },
  '癸+丁': { name: '腾蛇夭矫', level: '大凶', meaning: '文书官司，火焚莫逃' },
  '癸+戊': { name: '天乙会合', level: '中', meaning: '戊癸相合，看九宫八门吉凶而定' },
  '癸+己': { name: '华盖地户', level: '凶', meaning: '男女音信皆阻，躲灾避难为吉' },
  '癸+庚': { name: '太白入网', level: '凶', meaning: '争讼力平，自甘堕落' },
  '癸+辛': { name: '网盖天牢', level: '大凶', meaning: '占讼占病，死亡难逃' },
  '癸+壬': { name: '复见腾蛇', level: '凶', meaning: '嫁娶重婚，后嫁无子' },
  '癸+癸': { name: '天网四张', level: '大凶', meaning: '行人失伴，病讼皆伤' },
}

export function lookupPattern(tianGan: string, diGan: string): QiYiPattern | null {
  const key = `${tianGan}+${diGan}`
  return QI_YI_PATTERNS[key] || null
}
