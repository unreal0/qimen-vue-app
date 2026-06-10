// 刻盘算法实现
// 参考阴盘排盘逻辑，实现刻盘计算功能

import { Lunar } from 'lunar-typescript';

// 节气相关数组
const solarTermInfo: readonly number[] = [
  0, 21208, 42467, 63836, 85337, 107014,
  128867, 150921, 173149, 195551, 218072,
  240693, 263343, 285989, 308563, 331033,
  353350, 375494, 397447, 419210, 440795,
  462224, 483532, 504758
];

const solarTerm: readonly string[] = [
  '小寒', '大寒', '立春', '雨水', '惊蛰', '春分',
  '清明', '谷雨', '立夏', '小满', '芒种', '夏至',
  '小暑', '大暑', '立秋', '处暑', '白露', '秋分',
  '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'
];

function sTerm(y: number, n: number): Date {
  const offDate = new Date(31556925974.7 * (y - 1900) + (solarTermInfo[n] as number) * 60000 + Date.UTC(1900, 0, 6, 2, 5));
  return new Date(offDate.getTime());
}

const yuejiang: readonly number[] = [10, 11, 11, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10] as const;

// 节气相关函数
function GetTerm(objDate: Date): number {
  const year = objDate.getFullYear();
  let d: Date;
  let i: number;

  for (i = 0; i < 24; i++) {
    d = sTerm(year, i);
    if (objDate < d) {
      break;
    }
  }
  return i;
}

// 静态数据定义
const Gan: readonly string[] = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const;
const Zhi: readonly string[] = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;
const men: readonly string[] = [" ", "休", "生", "伤", "杜", "景", "死", "惊", "开"] as const;
const xing: readonly string[] = [" ", "蓬", "任", "冲", "辅", "英", "芮", "柱", "心"] as const;
const shen: readonly string[] = [" ", "值符", "九天", "九地", "玄武", "白虎", "六合", "太阴", "螣蛇"] as const;
const shen2: readonly string[] = [" ", "值符", "螣蛇", "太阴", "六合", "白虎", "玄武", "九地", "九天"] as const;
const zhuan: readonly number[] = [0, 1, 8, 3, 4, 9, 2, 7, 6] as const;
const fzhuan: readonly number[] = [0, 1, 6, 3, 4, 6, 8, 7, 2, 5] as const;
const YiMa: readonly number[] = [2, 11, 8, 5] as const;
const zhi2gong: readonly number[] = [1, 8, 8, 3, 4, 4, 9, 2, 2, 7, 6, 6] as const;
const liuyi: readonly number[] = [0, 4, 5, 6, 7, 8, 9, 3, 2, 1] as const;

const palaceDizhi: Record<number, string> = { 1: '子', 2: '未 申', 3: '卯', 4: '辰 巳', 6: '亥 戌', 7: '酉', 8: '寅 丑', 9: '午' };

const baShenFullNameMap: { [key: string]: string } = {
  '符': '值符',
  '天': '九天',
  '地': '九地',
  '玄': '玄武',
  '白': '白虎',
  '六': '六合',
  '阴': '太阴',
  '蛇': '螣蛇'
};

// 长生算法相关函数
function getTianganChangshengPosition(tiangan: string): string {
  // 核心口诀："甲亥乙午丙戊寅，丁己在酉庚巳位，辛子壬申癸卯藏。"
  const changshengMap: { [key: string]: string } = {
    '甲': '亥',
    '乙': '午',
    '丙': '寅',
    '戊': '寅', // 戊土同丙火
    '庚': '巳',
    '壬': '申',
    '丁': '酉',
    '己': '酉', // 己土同丁火
    '辛': '子',
    '癸': '卯'
  };
  return changshengMap[tiangan] || '';
}

function isYangTiangan(tiangan: string): boolean {
  // 阳干：甲、丙、戊、庚、壬
  return ['甲', '丙', '戊', '庚', '壬'].includes(tiangan);
}

function get宫位地支(gongIndex: number): string {
  // 宫位对应的地支：坎宫(1)对应子，坤宫(2)对应未，震宫(3)对应卯，巽宫(4)对应巳，中宫(5)对应辰戌，乾宫(6)对应戌，兑宫(7)对应酉，艮宫(8)对应丑，离宫(9)对应午
  const gongDiMap: { [key: number]: string } = {
    1: '子',
    2: '未',
    3: '卯',
    4: '巳',
    5: '辰', // 中宫特殊处理
    6: '戌',
    7: '酉',
    8: '丑',
    9: '午'
  };
  return gongDiMap[gongIndex] || '';
}

function calculateChangshengStatus(tiangan: string, gongIndex: number, isYangDun: boolean): string {
  // 十二长生状态顺序
  const changshengOrder = ['生', '沐', '冠', '临', '旺', '衰', '病', '死', '墓', '绝', '胎', '养'];
  
  // 地支顺序（顺时针）
  const diOrder = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  
  // 1. 确定天干的长生位
  const changshengPosition = getTianganChangshengPosition(tiangan);
  if (!changshengPosition) return '';
  
  // 2. 确定排列方向
  const isYang = isYangTiangan(tiangan);
  
  // 3. 确定宫位对应的地支
  const gongDi = get宫位地支(gongIndex);
  if (!gongDi) return '';
  
  // 4. 计算长生状态
  const changshengIndex = diOrder.indexOf(changshengPosition);
  const gongDiIndex = diOrder.indexOf(gongDi);
  
  if (changshengIndex === -1 || gongDiIndex === -1) return '';
  
  // 阳干顺时针排列，阴干逆时针排列
  let statusIndex: number;
  if (isYang) {
    // 阳干顺时针
    statusIndex = (gongDiIndex - changshengIndex + 12) % 12;
  } else {
    // 阴干逆时针
    statusIndex = (changshengIndex - gongDiIndex + 12) % 12;
  }
  
  return changshengOrder[statusIndex] || '';
}

export interface KePanInfo {
  keShu: number;
  keShi: string;
  keGanZhi: string;
  keSiZhu: {
    month: string;
    day: string;
    hour: string;
    ke: string;
  };
  keJu: number;
  kongWang: string;
  maXing: string;
  kePanSpecialInfo: {
    keShi: string;
    keZhiXuShu: number;
  };
  ninePalaceLayout?: string;
  gongDetails?: any[];
  details?: {
    date?: {
      solar?: string;
      lunar?: string;
    };
    jieQi?: string;
    juShu?: number;
    yueJiang?: string;
    maXing?: string;
    zhiFu?: string;
    zhiShi?: string;
    xunshou?: string;
    kongWang?: string;
    siZhu?: {
      year?: string;
      month?: string;
      day?: string;
      hour?: string;
    };
  };
  allKePanInHour?: {
    keShu: number;
    keShi: string;
    keGanZhi: string;
    isCurrent: boolean;
    hour: number;
    startMinute: number;
    endMinute: number;
  }[];
}

// 辅助接口
export interface PaipanState {
  tiangan: (string | undefined)[];
  digan: (string | undefined)[];
  angan: (string | undefined)[];
  menpan: (string | undefined)[];
  xinpan: (string | undefined)[];
  shenpan: (string | undefined)[];
  kong: (string | undefined)[];
  maw: (string | undefined)[];
  zhiFu: string;
  zhiShi: string;
}

export interface ShiPanResult {
  details?: {
    fourPillars?: {
      year?: string;
      month?: string;
      day?: string;
      hour?: string;
    };
  };
}

export class QiMenEngineKePan {
  // 计算刻盘信息
  static calculateKePanInfo(dateTime: Date, shiPanResult: ShiPanResult, interval: number = 6, currentDateTime?: Date, selectedKeShu?: number): KePanInfo {
    const currentHour = dateTime.getHours();
    const minute = dateTime.getMinutes();
    
    // 计算当前时辰的起始小时（一个时辰2小时，正确的时辰划分）
    let shiChenStartHour: number;
    if (currentHour === 0) {
      // 00点属于子时（23:00-00:59）
      shiChenStartHour = 23;
    } else if (currentHour % 2 === 1) {
      // 奇数小时作为时辰起始
      shiChenStartHour = currentHour;
    } else {
      // 偶数小时属于前一个时辰
      shiChenStartHour = currentHour - 1;
    }
    
    // 计算刻数（考虑时辰的起始小时）
    const hourOffset = currentHour - shiChenStartHour;
    const totalMinutesInShiChen = hourOffset * 60 + minute;
    const calculatedKeShu = Math.floor(totalMinutesInShiChen / interval) + 1;
    const keShu = selectedKeShu !== undefined ? selectedKeShu : calculatedKeShu;
    
    // 确保刻数至少为1
    const normalizedKeShu = Math.max(keShu, 1);
    
    // 计算刻数和刻干支
    const keInfo = this.calculateKeInfo(dateTime, normalizedKeShu, shiPanResult, true, interval);

    // 计算刻盘特化四柱
    const keSiZhu = this.calculateKeSiZhu(shiPanResult, keInfo.keGanZhi);

    // 计算刻盘局数
    const keJu = this.calculateKeJu(dateTime, shiPanResult, keInfo.keGanZhi);
    
    // 计算空亡和马星
    const kongWangMaXing = this.calculateKongWangMaXing(keInfo.keGanZhi);

    // 计算月将
    const yueJiang = this.calculateYueJiang(dateTime);

    // 计算节气
    const jieQi = this.calculateJieQi(dateTime);

    // 计算农历日期
    const lunarDate = this.calculateLunarDate(dateTime);

    // 计算当前时辰的所有刻盘
    const allKePanInHour = this.calculateAllKePanInHour(dateTime, shiPanResult, interval, currentDateTime);

    // 计算阴阳遁和值符值使（需要先计算九宫格排盘状态）
    const tmp1 = GetTerm(dateTime);
    const tmp2 = tmp1 === 0 ? 23 : tmp1 - 1;

    let yy: string;
    if (tmp2 >= 11 && tmp2 < 23) {
      yy = "阴";
    } else {
      yy = "阳";
    }

    const paipanStateResult = this.generateKePanState(
      yy,
      keJu,
      this.calculateHCyl(keInfo.keGanZhi),
      this.calculateJiang(dateTime)
    );

    // 构建详细信息
    const details = {
      date: {
        solar: `${dateTime.getFullYear()}年${dateTime.getMonth() + 1}月${dateTime.getDate()}日${dateTime.getHours()}时${minute}分`,
        lunar: lunarDate
      },
      jieQi: jieQi,
      juShu: keJu,
      yueJiang: yueJiang,
      maXing: kongWangMaXing.maXing,
      zhiFu: paipanStateResult.zhiFu,
      zhiShi: paipanStateResult.zhiShi,
      xunshou: kongWangMaXing.xunshou,
      kongWang: kongWangMaXing.kongWang,
      siZhu: {
        month: keSiZhu.month,
        day: keSiZhu.day,
        hour: keSiZhu.hour,
        ke: keSiZhu.ke
      }
    };
    
    return {
      keShu: keInfo.keShu,
      keShi: keInfo.keShi,
      keGanZhi: keInfo.keGanZhi,
      keSiZhu: keSiZhu,
      keJu: keJu,
      kongWang: kongWangMaXing.kongWang,
      maXing: kongWangMaXing.maXing,
      kePanSpecialInfo: {
        keShi: keInfo.keShi,
        keZhiXuShu: keInfo.keZhiXuShu,
      },
      details: details,
      allKePanInHour: allKePanInHour
    };
  }
  
  // 计算刻数和刻干支
  private static calculateKeInfo(dateTime: Date, value: number, shiPanResult: any, isDirectKeShu: boolean = false, interval: number = 6) {
    // 根据时间间隔计算刻数
    let keShu: number;
    if (isDirectKeShu) {
      // 如果是直接传入的刻数
      keShu = isNaN(value) ? 1 : value;
    } else {
      // 否则视为分钟数，计算刻数
      keShu = Math.floor(value / interval) + 1;
    }
    
    // 确保刻数至少为1
    keShu = Math.max(keShu, 1);
    
    // 使用getKeZhi方法来获取刻支，然后再添加"刻"字来形成刻时
    const keZhi = this.getKeZhi(keShu);
    const keShi = keZhi + '刻';
    
    // 获取日柱（从时盘结果中获取）
    const riZhu = shiPanResult.details?.fourPillars?.day || '';
    
    // 计算刻盘的时干支（根据dateTime和日柱计算）
    const shiGanZhi = this.getShiGanZhi(dateTime, riZhu);
    const shiGan = shiGanZhi.substring(0, 1);
    
    // 计算刻干支 (使用五鼠遁)
    const keGanZhi = this.calculateKeGanZhi(shiGan, keShu, shiGanZhi, dateTime);
    
    // 刻支序数
    const keZhiXuShu = this.getKeZhiXuShu(keShi);
    
    return {
      keShu: keShu,
      keShi: keShi,
      keGanZhi: keGanZhi,
      keZhiXuShu: keZhiXuShu,
    };
  }
  
  // 获取刻时
  private static getKeShi(keShu: number): string {
    // 刻时按照连续循环的方式排列
    const keShiList = ['子刻', '丑刻', '寅刻', '卯刻', '辰刻', '巳刻', '午刻', '未刻', '申刻', '酉刻', '戌刻', '亥刻'];
    return keShiList[(keShu - 1) % 12] || '子刻';
  }
  
  // 计算当前时辰的所有刻盘
  private static calculateAllKePanInHour(dateTime: Date, shiPanResult: ShiPanResult, interval: number = 6, currentDateTime?: Date): { keShu: number; keShi: string; keGanZhi: string; isCurrent: boolean; hour: number; startMinute: number; endMinute: number }[] {
    const allKePan = [];
    const currentHour = dateTime.getHours();
    const currentMinute = dateTime.getMinutes();
    
    // 使用传入的当前时间来判断是否为当前刻盘，如果没有传入则使用dateTime
    const actualCurrentDateTime = currentDateTime || dateTime;
    const actualCurrentHour = actualCurrentDateTime.getHours();
    const actualCurrentMinute = actualCurrentDateTime.getMinutes();
    const actualCurrentTotalMinutes = actualCurrentHour * 60 + actualCurrentMinute;
    
    // 计算当前时辰的起始小时（一个时辰2小时，正确的时辰划分）
    let shiChenStartHour: number;
    if (currentHour === 0) {
      // 00点属于子时（23:00-00:59）
      shiChenStartHour = 23;
    } else if (currentHour % 2 === 1) {
      // 奇数小时作为时辰起始
      shiChenStartHour = currentHour;
    } else {
      // 偶数小时属于前一个时辰
      shiChenStartHour = currentHour - 1;
    }
    
    // 一个时辰2小时 = 120分钟
    const shiChenMinutes = 120;
    // 根据时间间隔计算刻盘数量
    const totalKeInShiChen = Math.floor(shiChenMinutes / interval);
    const keDuration = interval; // 每刻的分钟数
    
    // 计算当前时辰的所有刻盘
    for (let keShu = 1; keShu <= totalKeInShiChen; keShu++) {
      // 计算当前刻的起始分钟和结束分钟
      const totalMinutesInShiChen = (keShu - 1) * keDuration;
      const hourOffset = Math.floor(totalMinutesInShiChen / 60);
      const startMinute = totalMinutesInShiChen % 60;
      const endMinute = startMinute + keDuration - 1;
      
      // 计算当前刻的小时
      let currentShiChenHour = shiChenStartHour + hourOffset;
      if (currentShiChenHour >= 24) {
        currentShiChenHour -= 24;
      }
      
      // 为当前刻创建一个新的dateTime对象，使用当前刻的时间
      const keDateTime = new Date(dateTime);
      keDateTime.setHours(currentShiChenHour);
      keDateTime.setMinutes(startMinute);
      keDateTime.setSeconds(0);
      
      // 计算刻信息，传入当前刻的dateTime对象
      const keInfo = this.calculateKeInfo(keDateTime, keShu, shiPanResult, true);
      
      // 计算该刻盘的总分钟数，用于判断是否为当前刻盘
      const keTotalMinutes = currentShiChenHour * 60 + startMinute;
      const isCurrent = actualCurrentTotalMinutes >= keTotalMinutes && actualCurrentTotalMinutes <= currentShiChenHour * 60 + endMinute;
      
      allKePan.push({
        keShu: keShu,
        keShi: keInfo.keShi,
        keGanZhi: keInfo.keGanZhi,
        isCurrent: isCurrent,
        hour: currentShiChenHour,
        startMinute: startMinute,
        endMinute: endMinute
      });
    }
    
    return allKePan;
  }
  
  // 获取时干支
  private static getShiGanZhi(dateTime: Date, riZhu: string): string {
    // 参考时盘算法计算时干支
    // 时支计算：按照刻盘的地支排列规律
    const hour = dateTime.getHours();
    
    // 计算时辰索引 (0-11)
    let shiChenIndex;
    if (hour === 23 || hour === 0) {
      shiChenIndex = 0; // 子时: 23-0时
    } else if (hour === 1 || hour === 2) {
      shiChenIndex = 1; // 丑时: 1-2时
    } else if (hour === 3 || hour === 4) {
      shiChenIndex = 2; // 寅时: 3-4时
    } else if (hour === 5 || hour === 6) {
      shiChenIndex = 3; // 卯时: 5-6时
    } else if (hour === 7 || hour === 8) {
      shiChenIndex = 4; // 辰时: 7-8时
    } else if (hour === 9 || hour === 10) {
      shiChenIndex = 5; // 巳时: 9-10时
    } else if (hour === 11 || hour === 12) {
      shiChenIndex = 6; // 午时: 11-12时
    } else if (hour === 13 || hour === 14) {
      shiChenIndex = 7; // 未时: 13-14时
    } else if (hour === 15 || hour === 16) {
      shiChenIndex = 8; // 申时: 15-16时
    } else if (hour === 17 || hour === 18) {
      shiChenIndex = 9; // 酉时: 17-18时
    } else if (hour === 19 || hour === 20) {
      shiChenIndex = 10; // 戌时: 19-20时
    } else if (hour === 21 || hour === 22) {
      shiChenIndex = 11; // 亥时: 21-22时
    } else {
      shiChenIndex = 0; // 默认子时
    }
    
    // 定义每个时辰的地支
    const shiZhiList = [
      '子',  // 子时: 23-0时
      '丑',  // 丑时: 1-2时
      '寅',  // 寅时: 3-4时
      '卯',  // 卯时: 5-6时
      '辰',  // 辰时: 7-8时
      '巳',  // 巳时: 9-10时
      '午',  // 午时: 11-12时
      '未',  // 未时: 13-14时
      '申',  // 申时: 15-16时
      '酉',  // 酉时: 17-18时
      '戌',  // 戌时: 19-20时
      '亥'   // 亥时: 21-22时
    ];
    
    const shiZhi = shiZhiList[shiChenIndex % 12] || '子';
    
    // 时干计算：基于日柱天干（五鼠遁）
    const riGan = riZhu.substring(0, 1);
    const hGan = this.getShiGanFromRiGan(riGan, shiChenIndex);
    
    // 转换为天干地支
    const tianGanList = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    
    return (tianGanList[hGan] ?? '') + shiZhi;
  }
  
  // 根据日柱天干和时支计算时干（五鼠遁）
  private static getShiGanFromRiGan(riGan: string, tZhi: number): number {
    // 五鼠遁口诀: 甲己还加甲，乙庚丙作初，丙辛从戊起，丁壬庚子居，戊癸壬子途
    let baseGanIndex = 0;
    
    switch (riGan) {
      case '甲':
      case '己':
        baseGanIndex = 0; // 甲
        break;
      case '乙':
      case '庚':
        baseGanIndex = 2; // 丙
        break;
      case '丙':
      case '辛':
        baseGanIndex = 4; // 戊
        break;
      case '丁':
      case '壬':
        baseGanIndex = 6; // 庚
        break;
      case '戊':
      case '癸':
        baseGanIndex = 8; // 壬
        break;
      default:
        baseGanIndex = 0;
    }
    
    // 时干 = (基础天干索引 + 时支) % 10
    return (baseGanIndex + tZhi) % 10;
  }
  
  // 计算刻干支 (五鼠遁算法)
  private static calculateKeGanZhi(shiGan: string, keShu: number, shiGanZhi: string, dateTime: Date): string {
    // 刻柱天干按照时柱五鼠遁算法规则确定
    // 原理：基于时柱天干和刻支来计算刻干，类似于时柱基于日柱天干的计算方式
    
    const tianGanList = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
    const diZhiList = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    
    // 1. 计算刻支（刻柱地支）
    // 刻支按照时间顺序连续排列，整个时辰两小时内刻柱地支连续排列
    // 每个时辰8刻，刻支从子时开始，按照地支顺序连续排列
    
    // 刻支计算：使用特殊的刻支顺序，确保与15分钟间隔的刻支顺序一致
    const keZhi = this.getKeZhi(keShu);
    
    // 2. 计算刻干（刻柱天干）- 使用五鼠遁算法
    // 基于时柱天干和刻支来计算刻干
    let baseGanIndex = 0;
    
    // 五鼠遁口诀：甲己还加甲，乙庚丙作初，丙辛从戊起，丁壬庚子居，戊癸壬子途
    // 这里将时柱天干作为基础，类似于日柱天干在时柱计算中的作用
    switch (shiGan) {
      case '甲':
      case '己':
        baseGanIndex = 0; // 甲
        break;
      case '乙':
      case '庚':
        baseGanIndex = 2; // 丙
        break;
      case '丙':
      case '辛':
        baseGanIndex = 4; // 戊
        break;
      case '丁':
      case '壬':
        baseGanIndex = 6; // 庚
        break;
      case '戊':
      case '癸':
        baseGanIndex = 8; // 壬
        break;
      default:
        baseGanIndex = 0;
    }
    
    // 刻干 = (基础天干索引 + 刻支索引) % 10
    const keZhiIndex = diZhiList.indexOf(keZhi);
    const keGanIndex = (baseGanIndex + keZhiIndex) % 10;
    const keGan = tianGanList[keGanIndex] || '甲';
    
    return keGan + keZhi;
  }
  
  // 获取刻支
  private static getKeZhi(keShu: number): string {
    // 刻支按照连续循环的方式排列，整个时辰两小时内刻柱地支连续排列
    // 每个时辰8刻，刻支从子时开始，按照地支顺序连续排列
    const diZhiList = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    return diZhiList[(keShu - 1) % 12] || '子';
  }
  
  // 获取刻支序数
  private static getKeZhiXuShu(keShi: string): number {
    const keShiList = ['子刻', '丑刻', '寅刻', '卯刻', '辰刻', '巳刻', '午刻', '未刻', '申刻', '酉刻', '戌刻', '亥刻'];
    let index = keShiList.indexOf(keShi);
    if (index === -1) {
      // 如果不在列表中，尝试去掉"刻"字再查找
      const zhi = keShi.replace('刻', '');
      const zhiList = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
      index = zhiList.indexOf(zhi);
    }
    return index === -1 ? 1 : index + 1;
  }
  
  // 计算刻盘四柱（月日时刻）
  private static calculateKeSiZhu(shiPanResult: ShiPanResult, keGanZhi: string) {
    // 从时盘结果中获取月、日、时
    // 刻盘使用月、日、时、刻四个柱
    return {
      month: shiPanResult.details?.fourPillars?.month || '',
      day: shiPanResult.details?.fourPillars?.day || '',
      hour: shiPanResult.details?.fourPillars?.hour || '',
      ke: keGanZhi // 刻柱使用刻干支
    };
  }
  
  // 计算刻盘局数
  private static calculateKeJu(dateTime: Date, shiPanResult: ShiPanResult, keGanZhi: string): number {
    // 刻盘特化四柱：月干当年干，日干当月干，时干当日干，刻干当时干
    // 年支序数使用干支年的年支序数（这是标准做法）

    // 获取农历信息
    const lDObj = Lunar.fromDate(dateTime);
    const lY = lDObj.getYear(); // 农历年
    const lM = lDObj.getMonth(); // 农历月
    const lD = lDObj.getDay(); // 农历日

    // 获取年柱干支（使用基于立春的干支年的年支）
    // 在奇门遁甲中，年柱应该按照立春来划分，而不是农历年
    const yearGanZhi = this.getYearGanZhiByLiChun(dateTime);
    const yearZhi = yearGanZhi.substring(1, 2);
    const yearZhiIndex = Zhi.indexOf(yearZhi as any);
    const yearZhiXuShu = yearZhiIndex >= 0 ? yearZhiIndex + 1 : 1;

    // 获取农历月数
    let v = lM;
    if (v === 0) v = 12;

    // 获取时支序数（从时柱获取）
    const hourZhi = shiPanResult.details?.fourPillars?.hour?.substring(1, 2) || '子';
    const hourZhiXuShu = this.getZhiXuShu(hourZhi);

    // 获取刻支序数（从刻干支获取）
    const keZhi = keGanZhi.substring(1, 2);
    const keZhiXuShu = this.getZhiXuShu(keZhi);

    // 计算局数：(年支序数 + 月数 + 日数 + 时支序数 + 刻支序数) % 9
    let ju = yearZhiXuShu + v + lD + hourZhiXuShu + keZhiXuShu;
    ju = ju % 9;
    if (ju === 0) ju = 9;

    console.log('=== 刻盘局数计算 ===');
    console.log('年支序数:', yearZhiXuShu, `(${yearZhi})`);
    console.log('农历月数:', v);
    console.log('农历日数:', lD);
    console.log('时支序数:', hourZhiXuShu, `(${hourZhi})`);
    console.log('刻支序数:', keZhiXuShu, `(${keZhi})`);
    console.log('局数:', ju);
    console.log('=== 刻盘局数计算结束 ===');

    return ju;
  }
  
  // 获取地支序数
  private static getZhiXuShu(zhi: string): number {
    const diZhiList = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
    const index = diZhiList.indexOf(zhi);
    return index >= 0 ? index + 1 : 1;
  }
  
  // 计算空亡和马星
  private static calculateKongWangMaXing(keGanZhi: string): { kongWang: string; maXing: string; xunshou: string } {
    // 计算旬首和空亡
    const kongWangXunshou = this.calculateKongWang(keGanZhi);
    
    // 计算马星
    const maXing = this.calculateMaXing(keGanZhi);
    
    return {
      kongWang: kongWangXunshou.kongWang,
      maXing: maXing,
      xunshou: kongWangXunshou.xunshou
    };
  }
  
  // 计算空亡
  private static calculateKongWang(keGanZhi: string): { kongWang: string; xunshou: string } {
    // 根据刻干支查找旬首和旬空(使用与时盘相同的方法)
    const hCyl = this.calculateHCyl(keGanZhi);

    console.log('=== 旬首和旬空计算 ===');
    console.log('刻干支:', keGanZhi);
    console.log('循环值(0-59):', hCyl);

    // 计算旬首:使用1-60的序号
    let xunshou = hCyl % 60;
    console.log('hCyl % 60:', xunshou);
    xunshou = Math.floor(xunshou / 10) * 10;
    console.log('Math.floor(xunshou / 10) * 10:', xunshou);

    console.log('旬首索引(0-50):', xunshou);
    console.log('旬首名称(数字):', xunshou);
    
    // 计算旬空
    const xunkong1 = (xunshou + 10) % 12;
    const xunkong2 = (xunshou + 11) % 12;
    
    console.log('旬空1索引:', xunkong1, '旬空2索引:', xunkong2);
    
    const kongWangZhi1 = Zhi[xunkong1] || '';
    const kongWangZhi2 = Zhi[xunkong2] || '';
    
    console.log('旬空:', kongWangZhi1 + kongWangZhi2);
    console.log('=== 旬首和旬空计算结束 ===');
    
    // 根据旬首确定旬首名称
    let xunshouNameFull = '';
    switch (xunshou) {
      case 0:
        xunshouNameFull = '甲子';
        break;
      case 10:
        xunshouNameFull = '甲戌';
        break;
      case 20:
        xunshouNameFull = '甲申';
        break;
      case 30:
        xunshouNameFull = '甲午';
        break;
      case 40:
        xunshouNameFull = '甲辰';
        break;
      case 50:
        xunshouNameFull = '甲寅';
        break;
      default:
        xunshouNameFull = '甲子';
    }
    
    return {
      kongWang: kongWangZhi1 + kongWangZhi2,
      xunshou: xunshouNameFull
    };
  }

  // 计算马星
  private static calculateMaXing(keGanZhi: string): string {
    const zhi = keGanZhi.substring(1, 2);
    
    switch (zhi) {
      case '申':
      case '子':
      case '辰':
        return '寅';
      case '巳':
      case '酉':
      case '丑':
        return '亥';
      case '寅':
      case '午':
      case '戌':
        return '申';
      case '亥':
      case '卯':
      case '未':
        return '巳';
      default:
        return '申';
    }
  }

  // 计算刻盘九宫格排盘
  static calculateKePanNinePalace(kePanResult: KePanInfo, dateTime: Date, showChangshengStatus: boolean = false, interval: number = 6): KePanInfo {
    // 获取刻盘的关键信息
    const keSiZhu = kePanResult.keSiZhu;
    const keGanZhi = kePanResult.keGanZhi;
    const keJu = kePanResult.keJu;
    
    // 计算阴阳遁 - 根据节气判断,与时盘算法保持一致
    // 冬至后至夏至前为阳遁，夏至后至冬至前为阴遁
    // 22(冬至) -> 11(夏至) 为阳遁范围
    // 11(夏至) -> 22(冬至) 为阴遁范围
    
    const tmp1 = GetTerm(dateTime);
    const tmp2 = tmp1 === 0 ? 23 : tmp1 - 1;
    const jiang = yuejiang[tmp2 % yuejiang.length] || 0;
    
    let yy: string;
    if (tmp2 >= 11 && tmp2 < 23) {
      // 阴遁：夏至(11)到大雪(22)之间，包含夏至不包含冬至(22->23)
      yy = "阴";
    } else {
      // 阳遁：其他时间
      yy = "阳";
    }
    // 计算刻盘的时柱循环值
    const hCyl = this.calculateHCyl(keGanZhi);

    // 生成刻盘排盘状态
    const paipanState = this.generateKePanState(yy, keJu, hCyl, jiang);
    
    // 生成九宫格HTML布局
    const ninePalaceLayout = this.generateNinePalaceLayout(paipanState, hCyl, keSiZhu, showChangshengStatus);
    
    // 构建宫位详细信息
    const gongDetails = this.generateGongDetails(paipanState, showChangshengStatus);
    
    // 更新刻盘信息
    return {
      ...kePanResult,
      ninePalaceLayout,
      gongDetails
    };
  }
  
  // 判断是否为阳遁
  private static isYangDun(keGan: string): boolean {
    // 简化处理：甲丙戊庚壬为阳干
    const yangGans = ['甲', '丙', '戊', '庚', '壬'];
    return yangGans.includes(keGan);
  }
  
  // 计算时柱循环值
  private static calculateHCyl(keGanZhi: string): number {
    // 根据六十甲子表计算循环值(0-59)
    // 六十甲子表: 甲子(0), 乙丑(1), 丙寅(2), ..., 乙未(31), ..., 癸亥(59)
    
    const ganIndex = Gan.indexOf(keGanZhi.substring(0, 1) as any);
    const zhiIndex = Zhi.indexOf(keGanZhi.substring(1, 2) as any);
    
    // 遍历六十甲子表,找到匹配的循环值
    for (let i = 0; i < 60; i++) {
      const currentGanIndex = i % 10;
      const currentZhiIndex = i % 12;
      if (currentGanIndex === ganIndex && currentZhiIndex === zhiIndex) {
        return i;
      }
    }
    
    // 如果没找到,返回默认值0
    return 0;
  }
  
  // 计算月将
  private static calculateJiang(dateTime: Date): number {
    // 简化处理：根据月份计算月将
    const month = dateTime.getMonth() + 1;
    const jiangValues = [11, 11, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
    const jiang = jiangValues[month - 1];
    return jiang !== undefined ? jiang : 0;
  }
  
  // 生成刻盘排盘状态
  private static generateKePanState(yy: string, keJu: number, hCyl: number, jiang: number): PaipanState {
    // 初始化数组
    const tiangan = Array(10).fill("");
    const digan = Array(10).fill("");
    const angan = Array(10).fill("");
    const menpan = Array(10).fill("");
    const xinpan = Array(10).fill("");
    const shenpan = Array(10).fill("");
    const kong = Array(10).fill("");
    const maw = Array(12).fill("");
    
    // 查旬首：根据刻干支的循环值查找旬首
    // 六十甲子表：
    // 甲子旬(1-10): 甲子, 乙丑, 丙寅, 丁卯, 戊辰, 己巳, 庚午, 辛未, 壬申, 癸酉
    // 甲戌旬(11-20): 甲戌, 乙亥, 丙子, 丁丑, 戊寅, 己卯, 庚辰, 辛巳, 壬午, 癸未
    // 甲申旬(21-30): 甲申, 乙酉, 丙戌, 丁亥, 戊子, 己丑, 庚寅, 辛卯, 壬辰, 癸巳
    // 甲午旬(31-40): 甲午, 乙未, 丙申, 丁酉, 戊戌, 己亥, 庚子, 辛丑, 壬寅, 癸卯
    // 甲辰旬(41-50): 甲辰, 乙巳, 丙午, 丁未, 戊申, 己酉, 庚戌, 辛亥, 壬子, 癸丑
    // 甲寅旬(51-60): 甲寅, 乙卯, 丙辰, 丁巳, 戊午, 己未, 庚申, 辛酉, 壬戌, 癸亥

    // 将刻干支的循环值(0-59)转换为1-60的序号
    let keCylIndex = hCyl % 60;
    if (keCylIndex < 0) keCylIndex += 60;
    keCylIndex += 1; // 转换为1-60

    console.log('=== 旬首查找 ===');
    console.log('刻干支循环值:', hCyl);
    console.log('六十甲子序号(1-60):', keCylIndex);

    // 根据序号确定旬首
    let xunshouIndex = 0; // 旬首的循环值
    let xunshouName = '';
    let xunshouNameFull = '';

    if (keCylIndex >= 1 && keCylIndex <= 10) {
      // 甲子旬 (1-10)
      xunshouIndex = 0;
      xunshouName = '戊子';
      xunshouNameFull = '甲子';
    } else if (keCylIndex >= 11 && keCylIndex <= 20) {
      // 甲戌旬 (11-20)
      xunshouIndex = 10;
      xunshouName = '己戌';
      xunshouNameFull = '甲戌';
    } else if (keCylIndex >= 21 && keCylIndex <= 30) {
      // 甲申旬 (21-30)
      xunshouIndex = 20;
      xunshouName = '庚申';
      xunshouNameFull = '甲申';
    } else if (keCylIndex >= 31 && keCylIndex <= 40) {
      // 甲午旬 (31-40)
      xunshouIndex = 30;
      xunshouName = '辛午';
      xunshouNameFull = '甲午';
    } else if (keCylIndex >= 41 && keCylIndex <= 50) {
      // 甲辰旬 (41-50)
      xunshouIndex = 40;
      xunshouName = '壬辰';
      xunshouNameFull = '甲辰';
    } else {
      // 甲寅旬 (51-60)
      xunshouIndex = 50;
      xunshouName = '癸寅';
      xunshouNameFull = '甲寅';
    }

    console.log('旬首名称:', xunshouNameFull, '(', xunshouName, ')');
    console.log('=== 旬首查找结束 ===');

    const xunkong1 = (xunshouIndex + 10) % 12;
    const xunkong2 = (xunshouIndex + 11) % 12;
    const maxingIndex = hCyl % 4;
    const maxingValue = YiMa[maxingIndex >= 0 ? maxingIndex : 0];
    const maxing = maxingValue !== undefined ? maxingValue : 0;

    // 设置马星
    if (maxing >= 0 && maxing < 12) {
      maw[maxing] = "马";
    }

    // 设置空亡
    const zhi2gong1 = zhi2gong[xunkong1] || 0;
    const zhi2gong2 = zhi2gong[xunkong2] || 0;
    if (zhi2gong1 >= 0 && zhi2gong1 < 10) {
      kong[zhi2gong1] = "◎";
    }
    if (zhi2gong2 >= 0 && zhi2gong2 < 10) {
      kong[zhi2gong2] = "◎";
    }

    const dg = Math.floor(xunshouIndex / 10) + 4;
    
    // 排地盘
    let dgg = 0; // 旬首落宫
    let sgg = 0; // 时干落宫
    
    for (let i = 0; i < 9; i++) {
      let g;
      if (yy === "阴") {
        g = keJu - i;
      } else {
        g = keJu + i;
      }
      if (g > 9) g -= 9;
      if (g < 1) g += 9;
      
      const liuyiValue = liuyi[i + 1] || 0;
      digan[g] = Gan[liuyiValue] + "　";
      
      if (liuyi[i + 1] === dg) dgg = g;  // 找到旬首落宫
      if (liuyi[i + 1] === (hCyl % 10))  sgg = g; // 地盘时干落宫
    }
    
    if (sgg === 0) sgg = dgg; // 时干落宫如果是甲的，就跟旬首一致
    
    digan[2] = digan[2].slice(0, 1) + digan[5].slice(0, 1);

    // 转换旬首落宫
    const fzhuanDggVal = fzhuan[dgg] || 0;

    // 计算值符和值使
    // 值符：旬首在地盘上所落宫位的九星
    // 值使：旬首在地盘上所落宫位的八门
    let zhiFu = xing[fzhuanDggVal] || "";
    if (dgg === 5) zhiFu = "禽";

    const zhiShi = men[fzhuanDggVal] || "";

    // 排星门
    const fzhuanSggVal = fzhuan[sgg] || 0;
    
    const v1 = fzhuanSggVal - fzhuanDggVal;
    for (let i = 1; i < 9; i++) {
      let j = i - v1;
      if (j < 1) j += 8;
      if (j > 8) j -= 8;
      const zhuanI = zhuan[i] || 0;
      const zhuanJ = zhuan[j] || 0;
      xinpan[zhuanI] = xing[j];
      tiangan[zhuanI] = digan[zhuanJ];
    }
    
    // 排门
    const mgg = this.calculateMgg(yy, dgg, hCyl);
    const fzhuanMggVal = fzhuan[mgg] || 0;
    const mv = fzhuanMggVal - fzhuanDggVal;
    for (let i = 1; i < 9; i++) {
      let j = i - mv;
      if (j < 1) j += 8;
      if (j > 8) j -= 8;
      const zhuanI2 = zhuan[i] || 0;
      menpan[zhuanI2] = men[j];
    }
    
    // 排神
    const fzhuanSggVal2 = fzhuan[sgg] || 0;
    const sv = fzhuanSggVal2 - 1;

    console.log('=== 八神排布 ===');
    console.log('阴阳遁:', yy);
    console.log('时干落宫索引(sgg):', sgg);
    console.log('时干落宫转换后(fzhuanSggVal2):', fzhuanSggVal2);
    console.log('八神起始偏移(sv):', sv);

    for (let i = 1; i < 9; i++) {
      let j = i - sv;
      if (j < 1) j += 8;
      if (j > 8) j -= 8;
      const zhuanI3 = zhuan[i] || 0;
      if (yy === "阳") {
        shenpan[zhuanI3] = shen2[j]; // 阳遁用shen2(顺时针顺序)
        console.log(`i=${i}, zhuanI3=${zhuanI3}, j=${j}, shen="${shen2[j]}"`);
      } else {
        const zhuanI4 = zhuan[i] || 0;
        shenpan[zhuanI4] = shen[j]; // 阴遁用shen(逆时针顺序)
        console.log(`i=${i}, zhuanI4=${zhuanI4}, j=${j}, shen="${shen[j]}"`);
      }
    }

    console.log('=== 八神排布结束 ===');
    
    // 排暗干
    const fzhuanSggVal3 = fzhuan[sgg] || 0;
    const fzhuanMggVal2 = fzhuan[mgg] || 0;
    const av = fzhuanSggVal3 - fzhuanMggVal2;
    for (let i = 1; i < 9; i++) {
      let j = i + av;
      if (j < 1) j += 8;
      if (j > 8) j -= 8;
      const zhuanI5 = zhuan[i] || 0;
      const zhuanJ2 = zhuan[j] || 0;
      angan[zhuanI5] = digan[zhuanJ2];
    }
    angan[5] = "　";
    
    // 如果全伏吟的时候排
    if (angan[1] === tiangan[1] && angan[1] === digan[1]) {
      let v_calc;
      if ((hCyl % 10) === 0) {
        v_calc = liuyi[Math.floor(hCyl / 10) + 1];
      } else {
        v_calc = hCyl % 10;
      }
      
      let j;
      for (j = 1; j < 10; j++) {
        if (v_calc === liuyi[j]) break;
      }

      if (yy === "阳") {
        v_calc = j - 4;
      } else {
        v_calc = j + 4;
      }
      
      for (let i = 1; i < 10; i++) {
        let g;
        if (yy === "阳") {
          g = v_calc + i - 1;
        } else {
          g = v_calc - i + 1;
        }
        if (g < 1) g += 9;
        if (g > 9) g -= 9;
        const liuyiG = liuyi[g] || 0;
        angan[i] = Gan[liuyiG] + "　";
      }

      if (angan[1] === tiangan[1]) { // 还是伏吟
        const gan = (angan[2] || '').substring(0, 1); // 将2宫的干，放在中宫来排盘。
        for (j = 1; j < 10; j++) {
          const liuyiJ = liuyi[j] || 0;
          if (gan === Gan[liuyiJ]) break;
        }

        if (yy === "阳") v_calc = j - 4;
        else v_calc = j + 4;
        
        for (let i = 1; i < 10; i++) {
          let g;
          if (yy === "阳") {
            g = v_calc + i - 1;
          } else {
            g = v_calc - i + 1;
          }
          if (g < 1) g += 9;
          if (g > 9) g -= 9;
          const liuyiG = liuyi[g] || 0;
          angan[i] = Gan[liuyiG] + "　";
        }
      }

      angan[2] = angan[2].substring(0, 1) + angan[5].substring(0, 1);
      angan[5] = "　";
    }
    
    // 天盘处理 - 击刑和入墓
    const tg1 = Array(10).fill("");
    const tg2 = Array(10).fill("");
    const mtg1 = Array(10).fill("");
    const mtg2 = Array(10).fill("");

    tiangan[5] = "";

    for (let i = 1; i < 10; i++) {
      tg1[i] = tiangan[i].substring(0, 1);
      tg2[i] = tiangan[i].substring(1, 2);
      mtg1[i] = tg1[i];
      mtg2[i] = tg2[i];
    }

    // 为了正确处理击刑和入墓，我们采用正确的优先级顺序：
    // 1. 刑加墓（蓝色，优先级最高）
    // 2. 入墓（橙色）
    // 3. 击刑（紫色）
    const tempTg1 = [...tg1];
    const tempTg2 = [...tg2];

    // 第一步：处理击刑且入墓情况（深蓝色，优先级最高）
    if (mtg1[2] === "癸" && (tg1[2] === "戊" || tg1[2] === "己")) {
      tempTg1[2] = "<span style='color:#5885E6'>" + tg1[2] + "</span>";
    }
    if ((mtg1[6] === "戊" || mtg1[6] === "丙" || mtg1[6] === "乙") && (tg1[6] === "庚" || tg1[6] === "辛")) {
      tempTg1[6] = "<span style='color:#5885E6'>" + tg1[6] + "</span>";
    }
    if ((mtg1[8] === "庚" || mtg1[8] === "丁" || mtg1[8] === "己") && (tg1[8] === "壬" || tg1[8] === "癸")) {
      tempTg1[8] = "<span style='color:#5885E6'>" + tg1[8] + "</span>";
    }
    if ((mtg1[4] === "辛" || mtg1[4] === "壬") && (tg1[4] === "壬" || tg1[4] === "癸")) {
      tempTg1[4] = "<span style='color:#5885E6'>" + tg1[4] + "</span>";
    }
    if (mtg2[2] === "癸" && (tg2[2] === "戊" || tg2[2] === "己")) {
      tempTg2[2] = "<span style='color:#5885E6'>" + tg2[2] + "</span>";
    }
    if ((mtg2[6] === "戊" || mtg2[6] === "丙" || mtg2[6] === "乙") && (tg2[6] === "庚" || tg2[6] === "辛")) {
      tempTg2[6] = "<span style='color:#5885E6'>" + tg2[6] + "</span>";
    }
    if ((mtg2[8] === "庚" || mtg2[8] === "丁" || mtg2[8] === "己") && (tg2[8] === "壬" || tg2[8] === "癸")) {
      tempTg2[8] = "<span style='color:#5885E6'>" + tg2[8] + "</span>";
    }
    if ((mtg2[4] === "辛" || mtg2[4] === "壬") && (tg2[4] === "壬" || tg2[4] === "癸")) {
      tempTg2[4] = "<span style='color:#5885E6'>" + tg2[4] + "</span>";
    }

    // 第二步：处理入墓情况（橙色，与色盘一致）
    // 只处理未标记为刑加墓的情况
    if (mtg1[2] === "癸" && !tempTg1[2].includes('color:#5885E6')) tempTg1[2] = "<span style='color:#F39B17'>" + tg1[2] + "</span>";
    if ((mtg1[6] === "戊" || mtg1[6] === "丙" || mtg1[6] === "乙") && !tempTg1[6].includes('color:#5885E6'))
      tempTg1[6] = "<span style='color:#F39B17'>" + tg1[6] + "</span>";
    if ((mtg1[8] === "庚" || mtg1[8] === "丁" || mtg1[8] === "己") && !tempTg1[8].includes('color:#5885E6'))
      tempTg1[8] = "<span style='color:#F39B17'>" + tg1[8] + "</span>";
    if ((mtg1[4] === "辛" || mtg1[4] === "壬") && !tempTg1[4].includes('color:#5885E6'))
      tempTg1[4] = "<span style='color:#F39B17'>" + tg1[4] + "</span>";
    if (mtg2[2] === "癸" && !tempTg2[2].includes('color:#5885E6')) tempTg2[2] = "<span style='color:#F39B17'>" + tg2[2] + "</span>";
    if ((mtg2[6] === "戊" || mtg2[6] === "丙" || mtg2[6] === "乙") && !tempTg2[6].includes('color:#5885E6'))
      tempTg2[6] = "<span style='color:#F39B17'>" + tg2[6] + "</span>";
    if ((mtg2[8] === "庚" || mtg2[8] === "丁" || mtg2[8] === "己") && !tempTg2[8].includes('color:#5885E6'))
      tempTg2[8] = "<span style='color:#F39B17'>" + tg2[8] + "</span>";
    if ((mtg2[4] === "辛" || mtg2[4] === "壬") && !tempTg2[4].includes('color:#5885E6'))
      tempTg2[4] = "<span style='color:#F39B17'>" + tg2[4] + "</span>";

    // 第三步：处理击刑情况（紫色）
    // 只处理未标记为刑加墓或入墓的情况
    // 击刑规则：戊在3宫，己在2宫，庚在8宫，辛在9宫，壬在4宫，癸在4宫
    if (tg1[3] === "戊" && !tempTg1[3].includes('color:')) tempTg1[3] = "<span style='color:#CF0FCF'>" + tg1[3] + "</span>";
    if (tg1[2] === "己" && !tempTg1[2].includes('color:')) tempTg1[2] = "<span style='color:#CF0FCF'>" + tg1[2] + "</span>";
    if (tg1[8] === "庚" && !tempTg1[8].includes('color:')) tempTg1[8] = "<span style='color:#CF0FCF'>" + tg1[8] + "</span>";
    if (tg1[9] === "辛" && !tempTg1[9].includes('color:')) tempTg1[9] = "<span style='color:#CF0FCF'>" + tg1[9] + "</span>";
    if (tg1[4] === "壬" && !tempTg1[4].includes('color:')) tempTg1[4] = "<span style='color:#CF0FCF'>" + tg1[4] + "</span>";
    if (tg1[4] === "癸" && !tempTg1[4].includes('color:')) tempTg1[4] = "<span style='color:#CF0FCF'>" + tg1[4] + "</span>";
    if (tg2[3] === "戊" && !tempTg2[3].includes('color:')) tempTg2[3] = "<span style='color:#CF0FCF'>" + tg2[3] + "</span>";
    if (tg2[2] === "己" && !tempTg2[2].includes('color:')) tempTg2[2] = "<span style='color:#CF0FCF'>" + tg2[2] + "</span>";
    if (tg2[8] === "庚" && !tempTg2[8].includes('color:')) tempTg2[8] = "<span style='color:#CF0FCF'>" + tg2[8] + "</span>";
    if (tg2[9] === "辛" && !tempTg2[9].includes('color:')) tempTg2[9] = "<span style='color:#CF0FCF'>" + tg2[9] + "</span>";
    if (tg2[4] === "壬" && !tempTg2[4].includes('color:')) tempTg2[4] = "<span style='color:#CF0FCF'>" + tg2[4] + "</span>";
    if (tg2[4] === "癸" && !tempTg2[4].includes('color:')) tempTg2[4] = "<span style='color:#CF0FCF'>" + tg2[4] + "</span>";

    // 旬首入墓处理 - 天盘（优先级高于击刑，低于刑加墓）
    // 旬首入墓规则：甲2,乙6,丙6,丁8,戊6,己8,庚8,辛4,壬4,癸2
    const ruMuRules: Record<string, number> = {
      '甲': 2, '乙': 6, '丙': 6, '丁': 8, '戊': 6,
      '己': 8, '庚': 8, '辛': 4, '壬': 4, '癸': 2
    };
    const xunshouGan = Gan[dg];
    if (xunshouGan && ruMuRules[xunshouGan]) {
      const ruMuGong = ruMuRules[xunshouGan];
      if (mtg1[ruMuGong] === xunshouGan && !tempTg1[ruMuGong].includes('color:#5885E6') && !tempTg1[ruMuGong].includes('color:#F39B17')) {
        tempTg1[ruMuGong] = "<span style='color:#F39B17'>" + tg1[ruMuGong] + "</span>";
      }
      if (mtg2[ruMuGong] === xunshouGan && !tempTg2[ruMuGong].includes('color:#5885E6') && !tempTg2[ruMuGong].includes('color:#F39B17')) {
        tempTg2[ruMuGong] = "<span style='color:#F39B17'>" + tg2[ruMuGong] + "</span>";
      }
    }

    // 更新最终值
    tg1[1] = tempTg1[1]; tg1[2] = tempTg1[2]; tg1[3] = tempTg1[3]; tg1[4] = tempTg1[4]; tg1[5] = tempTg1[5]; tg1[6] = tempTg1[6]; tg1[7] = tempTg1[7]; tg1[8] = tempTg1[8]; tg1[9] = tempTg1[9];
    tg2[1] = tempTg2[1]; tg2[2] = tempTg2[2]; tg2[3] = tempTg2[3]; tg2[4] = tempTg2[4]; tg2[5] = tempTg2[5]; tg2[6] = tempTg2[6]; tg2[7] = tempTg2[7]; tg2[8] = tempTg2[8]; tg2[9] = tempTg2[9];

    for (let i = 1; i < 10; i++) {
      tiangan[i] = tg1[i] + tg2[i];
    }

    // 地盘处理
    digan[5] = "";

    for (let i = 1; i < 10; i++) {
      tg1[i] = digan[i].substring(0, 1);
      tg2[i] = digan[i].substring(1, 2);
      mtg1[i] = tg1[i];
      mtg2[i] = tg2[i];
    }

    // 地盘击刑、入墓和刑加墓处理
    // 优先级：刑加墓 > 入墓 > 击刑
    // 注意：地盘的击刑和入墓实际上是标记天盘干的第一个字
    const tempTg1_diban = [...tg1];
    const tempTg2_diban = [...tg2];

    // 击刑规则映射表
    const jiXingRules: Record<string, number[]> = {
      '戊': [3], '己': [2], '庚': [8], '辛': [9], '壬': [4], '癸': [4]
    };

    // 入墓规则映射表
    const ruMuRulesDiban: Record<string, number[]> = {
      '甲': [2], '乙': [6], '丙': [6], '丁': [8], '戊': [6],
      '己': [8], '庚': [8], '辛': [4], '壬': [4], '癸': [2]
    };

    // 处理地盘第一字（天盘干第一个字）
    console.log('=== 地盘击刑和入墓处理 ===');
    console.log('地盘干第一字 tg1:', tg1);
    console.log('地盘干第二字 tg2:', tg2);
    console.log('击刑规则:', jiXingRules);
    console.log('入墓规则:', ruMuRulesDiban);
    for (let i = 1; i <= 9; i++) {
      const gan = tg1[i];
      if (!gan || gan.length === 0) continue;

      const isJiXing = jiXingRules[gan]?.includes(i) || false;
      const isRuMu = ruMuRulesDiban[gan]?.includes(i) || false;
      
      if (i === 2) {
        console.log(`坤宫检查: gan="${gan}", i=${i}, isJiXing=${isJiXing}, isRuMu=${isRuMu}`);
      }

      // 优先检测刑加墓
      if (isJiXing && isRuMu) {
        tempTg1_diban[i] = `<span style='color:#5885E6'>${gan}</span>`;
        console.log(`坤宫标记: 刑加墓 (${gan})`);
      } else if (isRuMu) {
        tempTg1_diban[i] = `<span style='color:#F39B17'>${gan}</span>`;
        if (i === 2) console.log(`坤宫标记: 入墓 (${gan})`);
      } else if (isJiXing) {
        tempTg1_diban[i] = `<span style='color:#CF0FCF'>${gan}</span>`;
        if (i === 2) console.log(`坤宫标记: 击刑 (${gan})`);
      }
    }
    console.log('=== 地盘击刑和入墓处理结束 ===');

    // 处理地盘第二字（天盘干第二个字）
    for (let i = 1; i <= 9; i++) {
      const gan = tg2[i];
      if (!gan || gan.length === 0) continue;

      const isJiXing = jiXingRules[gan]?.includes(i) || false;
      const isRuMu = ruMuRulesDiban[gan]?.includes(i) || false;

      // 优先检测刑加墓
      if (isJiXing && isRuMu) {
        tempTg2_diban[i] = `<span style='color:#5885E6'>${gan}</span>`;
      } else if (isRuMu) {
        tempTg2_diban[i] = `<span style='color:#F39B17'>${gan}</span>`;
      } else if (isJiXing) {
        tempTg2_diban[i] = `<span style='color:#CF0FCF'>${gan}</span>`;
      }
    }

    // 更新最终值
    tg1[1] = tempTg1_diban[1]; tg1[2] = tempTg1_diban[2]; tg1[3] = tempTg1_diban[3]; tg1[4] = tempTg1_diban[4]; tg1[5] = tempTg1_diban[5]; tg1[6] = tempTg1_diban[6]; tg1[7] = tempTg1_diban[7]; tg1[8] = tempTg1_diban[8]; tg1[9] = tempTg1_diban[9];
    tg2[1] = tempTg2_diban[1]; tg2[2] = tempTg2_diban[2]; tg2[3] = tempTg2_diban[3]; tg2[4] = tempTg2_diban[4]; tg2[5] = tempTg2_diban[5]; tg2[6] = tempTg2_diban[6]; tg2[7] = tempTg2_diban[7]; tg2[8] = tempTg2_diban[8]; tg2[9] = tempTg2_diban[9];

    for (let i = 1; i < 10; i++) {
      digan[i] = tg1[i] + tg2[i];
    }

    // 门迫处理 - 使用标准HTML标签
    if (menpan[1] === "生" || menpan[1] === "死") menpan[1] = "<span style='color:#FF0000'>" + menpan[1] + "</span>";
    if (menpan[2] === "伤" || menpan[2] === "杜") menpan[2] = "<span style='color:#FF0000'>" + menpan[2] + "</span>";
    if (menpan[3] === "开" || menpan[3] === "惊") menpan[3] = "<span style='color:#FF0000'>" + menpan[3] + "</span>";
    if (menpan[4] === "开" || menpan[4] === "惊") menpan[4] = "<span style='color:#FF0000'>" + menpan[4] + "</span>";
    if (menpan[6] === "景") menpan[6] = "<span style='color:#FF0000'>" + menpan[6] + "</span>";
    if (menpan[7] === "景") menpan[7] = "<span style='color:#FF0000'>" + menpan[7] + "</span>";
    if (menpan[8] === "伤" || menpan[8] === "杜") menpan[8] = "<span style='color:#FF0000'>" + menpan[8] + "</span>";
    if (menpan[9] === "休") menpan[9] = "<span style='color:#FF0000'>" + menpan[9] + "</span>";
    
    return {
      tiangan,
      digan,
      angan,
      menpan,
      xinpan,
      shenpan,
      kong,
      maw,
      zhiFu: `${zhiFu} 落${dgg}宫`,
      zhiShi: `${zhiShi} 落${dgg}宫`
    };
  }
  
  // 计算门的落宫
  private static calculateMgg(yy: string, dgg: number, hCyl: number): number {
    let mgg;
    if (yy === "阳") {
      mgg = hCyl % 10 + dgg;
    } else {
      mgg = dgg - (hCyl % 10);
    }
    
    if (mgg < 1) mgg += 9;
    if (mgg > 9) mgg -= 9;
    
    return mgg;
  }
  
  // 生成九宫格HTML布局
  private static generateNinePalaceLayout(paipanState: PaipanState, hCyl: number, keSiZhu: { month: string; day: string; hour: string; ke: string }, showChangshengStatus: boolean = false): string {
    const { tiangan, digan, angan, menpan, xinpan, shenpan, kong } = paipanState;
    
    // 计算马星位置
    const maxingIndex = hCyl % 4;
    const maxing = YiMa[maxingIndex] !== undefined ? YiMa[maxingIndex] : 0;
    
    // 辅助函数：提取暗干信息
    const getAnGanInfo = (index: number): string => {
      if (angan[index] && angan[index] !== 'undefined' && angan[index] !== undefined) {
        const cleanAnGan = angan[index].replace(/[\u3000\s]/g, '').replace(/<[^>]*>/g, '');
        const matches = cleanAnGan.match(/([甲乙丙丁戊己庚辛壬癸])/g);
        if (matches && matches.length > 0) {
          return matches.join('');
        }
      }
      return '';
    };
    
    let qm = '<div style="font-family: Arial, sans-serif; font-size: 14px;">';
    qm += '<table class="qimen-table" style="border-collapse: collapse; text-align: center; width: auto; margin: 0 auto; font-family: monospace; font-size: 10px; line-height: 1.1;">';
    
    // 顶部 - 离宫暗干
    const anganInfo9 = getAnGanInfo(9);
    qm += '<tr><td colspan="5" style="border: none; padding: 0; text-align: center;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo9 + '</div></td></tr>';
    
    // 第一行：巽宫暗干 | 巽宫 | 离宫 | 坤宫 | 坤宫暗干
    qm += '<tr>';
    // 巽宫左边暗干
    const anganInfo4 = getAnGanInfo(4);
    qm += '<td style="border: none; padding: 0; width: 20px; vertical-align: middle;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo4 + '</div></td>';
    
    // 巽宫(4)
    qm += this.generatePalaceCell(4, tiangan, digan, angan, menpan, xinpan, shenpan, kong, maxing, showChangshengStatus);
    
    // 离宫(9)
    qm += this.generatePalaceCell(9, tiangan, digan, angan, menpan, xinpan, shenpan, kong, maxing, showChangshengStatus);
    
    // 坤宫(2)
    qm += this.generatePalaceCell(2, tiangan, digan, angan, menpan, xinpan, shenpan, kong, maxing, showChangshengStatus);
    
    // 坤宫右边暗干
    const anganInfo2 = getAnGanInfo(2);
    qm += '<td style="border: none; padding: 0; width: 20px; vertical-align: middle;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo2 + '</div></td>';
    qm += '</tr>';
    
    // 第二行：震宫暗干 | 震宫 | 中宫 | 兑宫 | 兑宫暗干
    qm += '<tr>';
    // 震宫左边暗干
    const anganInfo3 = getAnGanInfo(3);
    qm += '<td style="border: none; padding: 0; width: 20px; vertical-align: middle;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo3 + '</div></td>';
    
    // 震宫(3)
    qm += this.generatePalaceCell(3, tiangan, digan, angan, menpan, xinpan, shenpan, kong, maxing, showChangshengStatus);
    
    // 中宫
    qm += this.generateCenterCell(tiangan, digan, angan, menpan, xinpan, shenpan, kong, maxing, showChangshengStatus);
    
    // 兑宫(7)
    qm += this.generatePalaceCell(7, tiangan, digan, angan, menpan, xinpan, shenpan, kong, maxing, showChangshengStatus);
    
    // 兑宫右边暗干
    const anganInfo7 = getAnGanInfo(7);
    qm += '<td style="border: none; padding: 0; width: 20px; vertical-align: middle;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo7 + '</div></td>';
    qm += '</tr>';
    
    // 第三行：艮宫暗干 | 艮宫 | 坎宫 | 乾宫 | 乾宫暗干
    qm += '<tr>';
    // 艮宫左边暗干
    const anganInfo8 = getAnGanInfo(8);
    qm += '<td style="border: none; padding: 0; width: 20px; vertical-align: middle;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo8 + '</div></td>';
    
    // 艮宫(8)
    qm += this.generatePalaceCell(8, tiangan, digan, angan, menpan, xinpan, shenpan, kong, maxing, showChangshengStatus);
    
    // 坎宫(1)
    qm += this.generatePalaceCell(1, tiangan, digan, angan, menpan, xinpan, shenpan, kong, maxing, showChangshengStatus);
    
    // 乾宫(6)
    qm += this.generatePalaceCell(6, tiangan, digan, angan, menpan, xinpan, shenpan, kong, maxing, showChangshengStatus);
    
    // 乾宫右边暗干
    const anganInfo6 = getAnGanInfo(6);
    qm += '<td style="border: none; padding: 0; width: 20px; vertical-align: middle;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo6 + '</div></td>';
    qm += '</tr>';
    
    // 底部 - 坎宫暗干
    const anganInfo1 = getAnGanInfo(1);
    qm += '<tr><td colspan="5" style="border: none; padding: 0; text-align: center;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo1 + '</div></td></tr>';
    
    qm += '</table>';
    qm += '</div>';
    
    return qm;
  }
  
  // 生成宫位单元格
  private static gongNameByIndex: Record<number, string> = { 1: '坎宫', 2: '坤宫', 3: '震宫', 4: '巽宫', 5: '中宫', 6: '乾宫', 7: '兑宫', 8: '艮宫', 9: '离宫' };

  private static generatePalaceCell(index: number, tiangan: (string | undefined)[], digan: (string | undefined)[], angan: (string | undefined)[], menpan: (string | undefined)[], xinpan: (string | undefined)[], shenpan: (string | undefined)[], kong: (string | undefined)[], maxing: number, showChangshengStatus: boolean = false): string {
    const isMaXing = zhi2gong[maxing] === index;
    
    // 辅助函数：提取天干和颜色信息
    const extractGanWithColor = (text: string | undefined): Array<{gan: string, color: string | null}> => {
      if (!text) return [];
      
      const result: Array<{gan: string, color: string | null}> = [];
      
      // 匹配带颜色的天干：<span style='color:#FF0000'>庚</span>
      const colorRegex = /<span style='color:([^']+)'>([^<]+)<\/span>/g;
      let match: RegExpExecArray | null;
      
      while ((match = colorRegex.exec(text)) !== null) {
        const color = match[1] || null;
        const gan = (match[2] || '').replace(/[\s\u3000]/g, '');
        if (gan) {
          for (const g of gan) {
            result.push({ gan: g, color });
          }
        }
      }
      
      // 提取纯文本天干（包括没有颜色的部分）
      const cleanText = text.replace(/<[^>]*>/g, '').replace(/[\s\u3000]/g, '');
      
      // 如果结果数量与清理后的文本长度不一致，说明有部分文本没有颜色
      if (result.length !== cleanText.length) {
        // 重新构建结果，确保所有字符都被包含
        const newResult: Array<{gan: string, color: string | null}> = [];
        for (const gan of cleanText) {
          if (gan) {
            // 查找是否已有该天干的颜色信息
            const existing = result.find(r => r.gan === gan);
            newResult.push({ gan, color: existing ? existing.color : null });
          }
        }
        return newResult;
      }
      
      // 如果没有匹配到颜色，返回纯文本结果
      if (result.length === 0) {
        for (const gan of cleanText) {
          if (gan) {
            result.push({ gan, color: null });
          }
        }
      }
      
      return result;
    };
    
    // 九宫 处理天干显示（带长生状态和颜色）
    const getTianGanWithChangsheng = (text: string | undefined): string => {
      if (!text) return '';
      
      const ganWithColor = extractGanWithColor(text);
      if (!showChangshengStatus || ganWithColor.length === 0) {
        return text;
      }
      
      let result = '';
      for (const { gan, color } of ganWithColor) {
        if (!gan || gan === ' ' || gan === '　') continue;
        
        const changshengStatus = calculateChangshengStatus(gan, index, true);
        
        if (color) {
          // 保留颜色信息
          if (changshengStatus) {
            result += `<span style='color:${color}'>${gan}[${changshengStatus}]</span>`;
          } else {
            result += `<span style='color:${color}'>${gan}</span>`;
          }
        } else {
          // 无颜色信息
          if (changshengStatus) {
            result += `${gan}[${changshengStatus}]`;
          } else {
            result += gan + '';
          }
        }
      }
      return result.trim();
    };
    
    const tianGanText = getTianGanWithChangsheng(tiangan[index]);
    const diGanText = getTianGanWithChangsheng(digan[index]);
    
    const dizhiText = palaceDizhi[index] || '';

    return `<td data-gong="${QiMenEngineKePan.gongNameByIndex[index] || ''}" style="border: 1px solid black; padding: 1px 2px; width: 180px; height: 130px; position: relative;">
      <div style="position: absolute; top: 2px; right: 0; font-size: 10px; color: red;">${isMaXing ? '马' : ''}</div>
      <div style="position: absolute; top: 2px; left: 2px; font-size: 10px;">${shenpan[index] || ''}</div>
      <div style="position: absolute; top: 30px; left: 5px; font-size: 10px;">${kong[index] || ''}</div>
      <div style="position: absolute; top: 50px; left: 2px; font-size: 10px;">${tianGanText} ${xinpan[index] || ''}</div>
      <div style="position: absolute; top: 70px; left: 2px; font-size: 10px;">${diGanText} ${menpan[index] || ''}</div>
      ${dizhiText ? `<div style="position: absolute; bottom: 0; left: 0; right: 0; text-align: center; font-size: 11px; color: #bbbbbb;">${dizhiText}</div>` : ''}
    </td>`;
  }
  
  // 生成中宫单元格
  private static generateCenterCell(tiangan: (string | undefined)[], digan: (string | undefined)[], angan: (string | undefined)[], menpan: (string | undefined)[], xinpan: (string | undefined)[], shenpan: (string | undefined)[], kong: (string | undefined)[], maxing: number, showChangshengStatus: boolean = false): string {
    const isMaXing = zhi2gong[maxing] === 5;
    
    // 辅助函数：提取天干和颜色信息
    const extractGanWithColor = (text: string | undefined): Array<{gan: string, color: string | null}> => {
      if (!text) return [];
      
      const result: Array<{gan: string, color: string | null}> = [];
      
      // 匹配带颜色的天干：<span style='color:#FF0000'>庚</span>
      const colorRegex = /<span style='color:([^']+)'>([^<]+)<\/span>/g;
      let match: RegExpExecArray | null;
      
      while ((match = colorRegex.exec(text)) !== null) {
        const color = match[1] || null;
        const gan = (match[2] || '').replace(/[\s\u3000]/g, '');
        if (gan) {
          for (const g of gan) {
            result.push({ gan: g, color });
          }
        }
      }
      
      // 提取纯文本天干（包括没有颜色的部分）
      const cleanText = text.replace(/<[^>]*>/g, '').replace(/[\s\u3000]/g, '');
      
      // 如果结果数量与清理后的文本长度不一致，说明有部分文本没有颜色
      if (result.length !== cleanText.length) {
        // 重新构建结果，确保所有字符都被包含
        const newResult: Array<{gan: string, color: string | null}> = [];
        for (const gan of cleanText) {
          if (gan) {
            // 查找是否已有该天干的颜色信息
            const existing = result.find(r => r.gan === gan);
            newResult.push({ gan, color: existing ? existing.color : null });
          }
        }
        return newResult;
      }
      
      // 如果没有匹配到颜色，返回纯文本结果
      if (result.length === 0) {
        for (const gan of cleanText) {
          if (gan) {
            result.push({ gan, color: null });
          }
        }
      }
      
      return result;
    };
    
    // 九宫处理天干显示（带长生状态和颜色）
    const getTianGanWithChangsheng = (text: string | undefined): string => {
      if (!text) return '';
      
      const ganWithColor = extractGanWithColor(text);
      if (!showChangshengStatus || ganWithColor.length === 0) {
        return text;
      }
      
      let result = '';
      for (const { gan, color } of ganWithColor) {
        if (!gan || gan === ' ' || gan === '　') continue;
        
        const changshengStatus = calculateChangshengStatus(gan, 5, true);
        
        if (color) {
          // 保留颜色信息
          if (changshengStatus) {
            result += `<span style='color:${color}'>${gan}[${changshengStatus}]</span>`;
          } else {
            result += `<span style='color:${color}'>${gan}</span>`;
          }
        } else {
          // 无颜色信息
          if (changshengStatus) {
            result += `${gan}[${changshengStatus}]`;
          } else {
            result += gan + ' ';
          }
        }
      }
      return result.trim();
    };
    
    const tianGanText = getTianGanWithChangsheng(tiangan[5]);
    const diGanText = getTianGanWithChangsheng(digan[5]);
    
    return `<td data-gong="${QiMenEngineKePan.gongNameByIndex[5] || ''}" style="border: 1px solid black; padding: 1px 2px; width: 80px; height: 35px; position: relative;">
      <div style="position: absolute; top: 2px; right: 0; font-size: 8px; color: red;">${isMaXing ? '马' : ''}</div>
      <div style="position: absolute; margin-top: -0.3em; margin-left: -0.1em;">${shenpan[5] || ''}</div>
      <div style="position: absolute; margin-top: 0.1em; margin-left: -0.1em;">${kong[5] || ''}</div>
      <div style="position: absolute; margin-top: 0.5em; margin-left: -0.1em; font-size: 10px;">${tianGanText} ${xinpan[5] || ''}</div>
      <div style="position: absolute; margin-top: 0.9em; margin-left: -0.1em; font-size: 10px;">${diGanText} ${menpan[5] || ''}</div>
    </td>`;
  }
  
  // 生成宫位详细信息
  private static generateGongDetails(paipanState: PaipanState, showChangshengStatus: boolean = false): any[] {
    const { tiangan, digan, angan, menpan, xinpan, shenpan, kong, maw } = paipanState;
    
    const gongDetails = [];
    const gongNames = ["巽宫", "离宫", "坤宫", "震宫", "中宫", "兑宫", "艮宫", "坎宫", "乾宫"];
    const gongIndexMapping = [4, 9, 2, 3, 5, 7, 8, 1, 6];
    
    // 提取空亡信息
    const kongwangInfo = [];
    for (let i = 1; i < 10; i++) {
      if (kong[i]) {
        kongwangInfo.push(i);
      }
    }
    
    // 提取马星信息
    const maxingInfo = [];
    for (let i = 0; i < 12; i++) {
      if (maw[i]) {
        const gongIndex = zhi2gong[i] || 0;
        if (gongIndex > 0) {
          maxingInfo.push(gongIndex);
        }
      }
    }
    
    for (let i = 0; i < 9; i++) {
      const actualIndex = gongIndexMapping[i];
      const gongName = gongNames[i];
      const palaceIndex = actualIndex !== undefined ? actualIndex : 0;
      
      let gongInfo = "";
      
      // 移除HTML标签的辅助函数
      const removeHtmlTags = (text: string | undefined): string => {
        if (!text) return '';
        return text.replace(/<[^>]*>/g, '').replace(/[\u3000]/g, '').trim();
      };
      
      // 击刑规则：戊3,己2,庚8,辛9,壬4,癸4
      const jiXingRules: Record<string, number[]> = {
        '戊': [3], '己': [2], '庚': [8], '辛': [9], '壬': [4], '癸': [4]
      };
      
      // 入墓规则：甲2,乙6,丙6,丁8,戊6,己8,庚8,辛4,壬4,癸2
      const ruMuRules: Record<string, number[]> = {
        '甲': [2], '乙': [6], '丙': [6], '丁': [8], '戊': [6], '己': [8], '庚': [8], '辛': [4], '壬': [4], '癸': [2]
      };
      
      // 检查天干特殊状态的辅助函数 - 根据宫位和天干直接计算
      const checkGanSpecialStatus = (text: string | undefined): string[] => {
        const status: string[] = [];
        if (!text) return status;
        
        const actualText = text.replace(/<span[^>]*>/g, '').replace(/<\/span>/g, '').trim();
        
        // 检查每个天干是否符合击刑/入墓规则
        for (let charIndex = 0; charIndex < actualText.length; charIndex++) {
          const gan = actualText[charIndex];
          if (!gan) continue;
          
          const isJiXing = jiXingRules[gan]?.includes(palaceIndex) || false;
          const isRuMu = ruMuRules[gan]?.includes(palaceIndex) || false;
          
          if (isJiXing && isRuMu) {
            status.push(`刑加墓(${gan})`);
          } else if (isRuMu) {
            status.push(`入墓(${gan})`);
          } else if (isJiXing) {
            status.push(`击刑(${gan})`);
          }
        }
        
        return status;
      };
      
      // 检查门特殊状态的辅助函数
      const checkMenSpecialStatus = (text: string | undefined): string[] => {
        const status: string[] = [];
        if (!text) return status;

        // 提取文本中的实际内容（去除HTML标签）
        const actualText = text.replace(/<span[^>]*>/g, '').replace(/<\/span>/g, '').trim();

        // 检查门破
        if (text.includes('color:#FF0000') && (text.includes('休') || text.includes('生') || text.includes('伤') || text.includes('杜') || text.includes('景') || text.includes('死') || text.includes('惊') || text.includes('开'))) {
          status.push(`门破(${actualText})`);
        }

        return status;
      };
      
      // 添加神盘信息
      if (actualIndex !== undefined && shenpan[actualIndex]) {
        const shenText = removeHtmlTags(shenpan[actualIndex]);
        const shenChar = shenText.trim();
        const shenFullName = baShenFullNameMap[shenChar] || shenChar;
        gongInfo += shenFullName + ' ';
      }
      
      // 辅助函数：提取天干和颜色信息
      const extractGanWithColor = (text: string | undefined): Array<{gan: string, color: string | null}> => {
        if (!text) return [];
        
        const result: Array<{gan: string, color: string | null}> = [];
        
        // 匹配带颜色的天干：<span style='color:#FF0000'>庚</span>
        const colorRegex = /<span style='color:([^']+)'>([^<]+)<\/span>/g;
        let match: RegExpExecArray | null;
        
        while ((match = colorRegex.exec(text)) !== null) {
          const color = match[1] || null;
          const gan = (match[2] || '').replace(/[\s\u3000]/g, '');
          if (gan) {
            for (const g of gan) {
              result.push({ gan: g, color });
            }
          }
        }
        
        // 提取纯文本天干（包括没有颜色的部分）
        const cleanText = text.replace(/<[^>]*>/g, '').replace(/[\s\u3000]/g, '');
        
        // 如果结果数量与清理后的文本长度不一致，说明有部分文本没有颜色
        if (result.length !== cleanText.length) {
          // 重新构建结果，确保所有字符都被包含
          const newResult: Array<{gan: string, color: string | null}> = [];
          for (const gan of cleanText) {
            if (gan) {
              // 查找是否已有该天干的颜色信息
              const existing = result.find(r => r.gan === gan);
              newResult.push({ gan, color: existing ? existing.color : null });
            }
          }
          return newResult;
        }
        
        // 如果没有匹配到颜色，返回纯文本结果
        if (result.length === 0) {
          for (const gan of cleanText) {
            if (gan) {
              result.push({ gan, color: null });
            }
          }
        }
        
        return result;
      };
      
      // 刻盘各宫详细信息 添加天盘信息（带长生状态，不显示颜色）
      if (actualIndex !== undefined && tiangan[actualIndex]) {
        const tianGanWithColor = extractGanWithColor(tiangan[actualIndex]);
        if (showChangshengStatus && tianGanWithColor.length > 0) {
          // 对每个天干计算长生状态（不显示颜色）
          let fullInfo = '';
          for (const { gan } of tianGanWithColor) {
            if (!gan || gan === ' ' || gan === '　') continue;
            
            // 计算长生状态（假设刻盘也用阳遁逻辑）
            const changshengStatus = calculateChangshengStatus(gan, actualIndex, true);
            if (changshengStatus) {
              fullInfo += `${gan}[${changshengStatus}]`;
            } else {
              fullInfo += gan;
            }
          }
          fullInfo += ' ';
          gongInfo += fullInfo;
        } else {
          // 不显示长生状态时，使用纯文本（不显示颜色）
          gongInfo += removeHtmlTags(tiangan[actualIndex]) + ' ';
        }
      }
      
      // 添加星盘信息（不显示颜色）
      if (actualIndex !== undefined && xinpan[actualIndex]) {
        gongInfo += removeHtmlTags(xinpan[actualIndex]) + ' ';
      }
      
      // 刻盘显示的各宫详细信息添加地盘信息（带长生状态，不显示颜色）
      if (actualIndex !== undefined && digan[actualIndex]) {
        const diGanWithColor = extractGanWithColor(digan[actualIndex]);
        if (showChangshengStatus && diGanWithColor.length > 0) {
          // 对每个天干计算长生状态（不显示颜色）
          let fullInfo = '';
          for (const { gan } of diGanWithColor) {
            if (!gan || gan === ' ' || gan === '　') continue;
            
            // 计算长生状态（假设刻盘也用阳遁逻辑）
            const changshengStatus = calculateChangshengStatus(gan, actualIndex, true);
            if (changshengStatus) {
              fullInfo += `${gan}[${changshengStatus}]`;
            } else {
              fullInfo += gan;
            }
          }
          fullInfo += ' ';
          gongInfo += fullInfo;
        } else {
          // 不显示长生状态时，使用纯文本（不显示颜色）
          gongInfo += removeHtmlTags(digan[actualIndex]) + ' ';
        }
      }
      
      // 添加门盘信息（不显示颜色）
      if (actualIndex !== undefined && menpan[actualIndex]) {
        gongInfo += removeHtmlTags(menpan[actualIndex]) + ' ';
      }
      
      // 添加特殊状态
      const specialStatus = [];
      if (actualIndex !== undefined && kongwangInfo.includes(actualIndex)) {
        specialStatus.push('空亡');
      }
      if (actualIndex !== undefined && maxingInfo.includes(actualIndex)) {
        specialStatus.push('马星');
      }
      
      // 检查天盘特殊状态
      if (actualIndex !== undefined && tiangan[actualIndex]) {
        const tianpanStatus = checkGanSpecialStatus(tiangan[actualIndex]);
        specialStatus.push(...tianpanStatus);
      }
      
      // 检查地盘特殊状态
      if (actualIndex !== undefined && digan[actualIndex]) {
        console.log(`检查宫位${actualIndex}的地盘特殊状态: digan="${digan[actualIndex]}"`);
        const dipanStatus = checkGanSpecialStatus(digan[actualIndex]);
        console.log(`宫位${actualIndex}的地盘特殊状态:`, dipanStatus);
        specialStatus.push(...dipanStatus);
      }
      
      // 检查门盘特殊状态
      if (actualIndex !== undefined && menpan[actualIndex]) {
        const menpanStatus = checkMenSpecialStatus(menpan[actualIndex]);
        specialStatus.push(...menpanStatus);
      }
      
      // 去重
      const uniqueStatus = [...new Set(specialStatus)];
      
      // 添加暗干信息
      let anganInfo = '';
      if (actualIndex !== undefined && angan[actualIndex] && angan[actualIndex].trim() !== '') {
        anganInfo = '暗干' + removeHtmlTags(angan[actualIndex]).replace(/\s/g, '');
      }
      
      // 按照用户指定的格式生成完整信息
      let fullInfo = `${gongName}：`;
      
      // 添加基本信息（神盘 + 天盘 + 星盘 + 地盘 + 门盘）
      if (gongInfo.trim()) {
        fullInfo += gongInfo.trim() + ' ';
      }
      
      // 添加特殊状态
      if (uniqueStatus.length > 0) {
        // 对于击刑，使用特殊格式：天干+击刑
        for (let j = 0; j < uniqueStatus.length; j++) {
          const statusItem = uniqueStatus[j];
          if (statusItem) {
            if (statusItem.includes('击刑')) {
              const gan = statusItem.match(/击刑\((.*?)\)/)?.[1];
              if (gan) {
                fullInfo += `${gan}击刑 `;
              }
            } else if (statusItem.includes('入墓')) {
              const gan = statusItem.match(/入墓\((.*?)\)/)?.[1];
              if (gan) {
                fullInfo += `${gan}入墓 `;
              }
            } else if (statusItem.includes('刑加墓')) {
              const gan = statusItem.match(/刑加墓\((.*?)\)/)?.[1];
              if (gan) {
                fullInfo += `${gan}刑加墓 `;
              }
            } else if (statusItem.includes('门破')) {
              const men = statusItem.match(/门破\((.*?)\)/)?.[1];
              if (men) {
                fullInfo += `${men}门破 `;
              }
            } else if (statusItem.includes('马星') || statusItem.includes('空亡')) {
              // 对于马星和空亡，直接添加
              fullInfo += statusItem + ' ';
            }
          }
        }
      }
      
      // 添加暗干信息
      if (anganInfo) {
        fullInfo += anganInfo + ' ';
      }
      
      // 去除末尾空格
      fullInfo = fullInfo.trim();
      
      // 分类特殊状态
      const jixingStatus: string[] = []
      const rumuStatus: string[] = []
      const xingjiamuStatus: string[] = []
      for (const st of uniqueStatus) {
        if (st.includes('刑加墓')) xingjiamuStatus.push(st)
        else if (st.includes('入墓')) rumuStatus.push(st)
        else if (st.includes('击刑')) jixingStatus.push(st)
      }

      gongDetails.push({
        name: gongName,
        basicInfo: gongInfo.trim(),
        specialStatus: uniqueStatus,
        jixingStatus: jixingStatus,
        rumuStatus: rumuStatus,
        xingjiamuStatus: xingjiamuStatus,
        anganInfo: anganInfo,
        fullInfo: fullInfo
      });
    }
    
    return gongDetails;
  }

  // 计算月将
  private static calculateYueJiang(dateTime: Date): string {
    // 这里简化处理，实际应该根据日期计算月将
    return "子";
  }
  
  // 计算节气
  private static calculateJieQi(dateTime: Date): string {
    // 这里简化处理，实际应该根据日期计算节气
    return "大寒 ~ 立春";
  }
  
  // 计算农历日期
  private static calculateLunarDate(dateTime: Date): string {
    const lunar = Lunar.fromDate(dateTime);
    const lY = lunar.getYear();
    const lM = lunar.getMonth();
    const lD = lunar.getDay();
    const isLeap = typeof (lunar as any).isLeapMonth === 'function' ? (lunar as any).isLeapMonth() : false;
    
    const monthName = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
    const dayName = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
                     '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
                     '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];
    
    let result = `${lY}年`;
    if (isLeap) result += '闰';
    result += `${monthName[(lM - 1) % 12]}月${dayName[(lD - 1) % 30]}`;
    return result;
  }

  // 计算基于立春的干支年（八字和奇门遁甲使用的年柱）
  private static getYearGanZhiByLiChun(date: Date): string {
    const Gan = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
    const Zhi = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];

    // 立春在节气索引中是2（小寒=0, 大寒=1, 立春=2）
    const lichun = sTerm(date.getFullYear(), 2);

    // 判断当前日期是否在立春之后
    if (date < lichun) {
      // 在立春之前，使用上一年的干支
      const lastYear = date.getFullYear() - 1;
      // 1984年是甲子年（干支循环起点）
      const offset = (lastYear - 1984) % 60;
      const normalizedOffset = offset >= 0 ? offset : offset + 60;
      const ganIndex = normalizedOffset % 10;
      const zhiIndex = normalizedOffset % 12;
      return (Gan[ganIndex] as string) + (Zhi[zhiIndex] as string);
    } else {
      // 在立春之后（或等于立春），使用当年的干支
      const currentYear = date.getFullYear();
      // 1984年是甲子年（干支循环起点）
      const offset = (currentYear - 1984) % 60;
      const normalizedOffset = offset >= 0 ? offset : offset + 60;
      const ganIndex = normalizedOffset % 10;
      const zhiIndex = normalizedOffset % 12;
      return (Gan[ganIndex] as string) + (Zhi[zhiIndex] as string);
    }
  }
}
