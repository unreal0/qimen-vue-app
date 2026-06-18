/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
// 阴盘奇门算法的TypeScript实现

import { Lunar } from 'lunar-typescript';

// 静态数据定义
const lunarInfo: readonly number[] = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
  0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5d0, 0x14573, 0x052d0, 0x0a9a8, 0x0e950, 0x06aa0,
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b550, 0x0b5a0, 0x195a6,
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x055c0, 0x0ab60, 0x096d5, 0x092e0,
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
  0x05aa0, 0x076a3, 0x096d0, 0x04bd7, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0
] as const;

const solarMonth: readonly number[] = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;
const Gan: readonly string[] = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const;
const Zhi: readonly string[] = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;
const tianmenshen: readonly string[] = ["登明", "河魁", "从魁", "传送", "小吉", "胜光", "太乙", "天罡", "太冲", "功曹", "大吉", "神后"] as const;
const Animals: readonly string[] = ["鼠", "牛", "虎", "兔", "龙", "蛇", "马", "羊", "猴", "鸡", "狗", "猪"] as const;
const solarTerm: readonly string[] = ["小寒", "大寒", "立春", "雨水", "惊蛰", "春分", "清明", "谷雨", "立夏", "小满", "芒种", "夏至", "小暑", "大暑", "立秋", "处暑", "白露", "秋分", "寒露", "霜降", "立冬", "小雪", "大雪", "冬至"] as const;
const jubiao: readonly number[] = [2, 8, 5, 3, 9, 6, 8, 5, 2, 9, 6, 3, 1, 4, 7, 3, 9, 6, 4, 1, 7, 5, 2, 8, 4, 1, 7, 5, 2, 8, 6, 3, 9, 9, 3, 6, 8, 2, 5, 7, 1, 4, 2, 5, 8, 1, 4, 7, 9, 3, 6, 7, 1, 4, 6, 9, 3, 5, 8, 2, 6, 9, 3, 5, 8, 2, 4, 7, 1, 1, 7, 4] as const;
const sTermInfo: readonly number[] = [0, 21208, 42467, 63836, 85337, 107014, 128867, 150921, 173149, 195551, 218072, 240693, 263343, 285989, 308563, 331033, 353350, 375494, 397447, 419210, 440795, 462224, 483532, 504758] as const;
const nStr1: readonly string[] = ['日', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'] as const;
const nStr2: readonly string[] = ['初', '十', '廿', '卅', '　'] as const;
const monthName: readonly string[] = ["腊月", "正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "寒月", "腊月"] as const;

const men: readonly string[] = [" ", "休", "生", "伤", "杜", "景", "死", "惊", "开"] as const;
const xing: readonly string[] = [" ", "蓬", "任", "冲", "辅", "英", "芮", "柱", "心"] as const;
const shen: readonly string[] = [" ", "值符", "九天", "九地", "玄武", "白虎", "六合", "太阴", "腾蛇"] as const;
const shen2: readonly string[] = [" ", "值符", "腾蛇", "太阴", "六合", "白虎", "玄武", "九地", "九天"] as const;
const zhuan: readonly number[] = [0, 1, 8, 3, 4, 9, 2, 7, 6] as const;
const fzhuan: readonly number[] = [0, 1, 6, 3, 4, 6, 8, 7, 2, 5] as const;
const YiMa: readonly number[] = [2, 11, 8, 5] as const;
const zhi2gong: readonly number[] = [1, 8, 8, 3, 4, 4, 9, 2, 2, 7, 6, 6] as const;
const ZXJu: readonly string[] = ["阴9", "阴8", "阴7", "阴6", "阴5", "阴4", "阴3", "阴2", "阴1", "阳1", "阳2", "阳3", "阳4", "阳5", "阳6", "阳7", "阳8", "阳9"] as const;
const yuejiang: readonly number[] = [10, 11, 11, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10] as const;
const palaceDizhi: Record<number, string> = { 1: '子', 2: '未 申', 3: '卯', 4: '辰 巳', 6: '亥 戌', 7: '酉', 8: '寅 丑', 9: '午' };

// 变量声明
let lY: number, lM: number, lD: number, lL: number, cY: number, cM: number, cD: number, cH: number;

const tiangan: (string | number | undefined)[] = new Array(10);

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
    5: '辰戌', // 中宫对应辰戌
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
const digan: (string | number | undefined)[] = new Array(10);
const angan: (string | number | undefined)[] = new Array(10);
const menpan: (string | number | undefined)[] = new Array(10);
const xinpan: (string | number | undefined)[] = new Array(10);
const shenpan: (string | number | undefined)[] = new Array(10);
const heluo: (string | number | undefined)[] = new Array(10);
const kong: (string | number | undefined)[] = new Array(10);
const maw: (string | number | undefined)[] = new Array(12);
const liuyi: readonly number[] = [0, 4, 5, 6, 7, 8, 9, 3, 2, 1] as const;

let ZhiShi: number | undefined, ZhiFu: number | undefined, s: string | undefined, yy: string | undefined;

const stiangan: (string | number | undefined)[] = new Array(10);
const sdigan: (string | number | undefined)[] = new Array(10);
const sangan: (string | number | undefined)[] = new Array(10);
const smenpan: (string | number | undefined)[] = new Array(10);
const sxinpan: (string | number | undefined)[] = new Array(10);
const sshenpan: (string | number | undefined)[] = new Array(10);
const cycling: boolean = false;
const panType: number = 0;
const tianmen: (string | number | undefined)[] = new Array(12);
const dihu: (string | number | undefined)[] = new Array(12);

const XiangZhi = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 0, 0];
const ShanJu = [-7, -2, -1, -9, -7, -6, -5, -6, -5, 4, 1, 2, 3, 8, 9, 1, 3, 4, 5, 4, 5, -6, -9, -8];
const ShanXiang = "丁未坤申庚酉辛戌乾亥壬子癸丑艮寅甲卯乙辰巽巳丙午".split('');

// 农历日期函数
function getLunarDate(y: number, m: number, d: number): string {
  // 简化的农历显示，这里只显示月份和日期
  // 实际项目中应该使用完整的农历计算
  const lunarMonths = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
  const lunarDays = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
                    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
                    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];

  // 简化计算，这里假设m月d日对应农历m月d日
  // 实际项目中应该使用完整的农历算法
  const lunarMonth = lunarMonths[(m - 1) % 12];
  const lunarDay = lunarDays[(d - 1) % 30];

  return lunarMonth + '月' + lunarDay;
}

// 工具函数
export function intval(v: any): number {
  v = parseInt(v);
  return isNaN(v) ? 0 : v;
}

// 从带有HTML标记的双字天干中提取具体有颜色标记的天干
function extractGanWithColor(htmlContent: string, colorCode: string): string | null {
  if (!htmlContent || !htmlContent.includes(colorCode)) {
    return null;
  }

  // 使用正则表达式提取带有指定颜色的天干
  const regex = new RegExp(`<span[^>]*style=["'][^"']*${colorCode}[^"']*["'][^>]*>([^<]+)<\/span>`, 'g');
  const matches: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(htmlContent)) !== null) {
    if (match[1]) {
      matches.push(match[1] as string);
    }
  }

  // 如果没有找到具体标记的天干，返回null
  if (matches.length === 0) {
    return null;
  }

  // 返回找到的第一个有颜色标记的天干
  return matches[0] as string;
}



// 传回国历 y年某m+1月的天数
export function solarDays(y: number, m: number): number {
  if (m === 1) {
    return ((y % 4 === 0) && (y % 100 !== 0) || (y % 400 === 0)) ? 29 : 28;
  } else {
    if (m >= 0 && m < solarMonth.length) {
      return solarMonth[m] as number;
    } else {
      return 30; // 默认值
    }
  }
}

// 传入 offset 传回干支, 0=甲子
export function cyclical(num: number): string {
  const ganIndex = num % 10;
  const zhiIndex = num % 12;
  const adjustedGanIndex = ((ganIndex % 10) + 10) % 10; // 确保非负
  const adjustedZhiIndex = ((zhiIndex % 12) + 12) % 12; // 确保非负
  const gan = Gan[adjustedGanIndex] as string;
  const zhi = Zhi[adjustedZhiIndex] as string;
  return gan + zhi;
}

// 将天干地支转换为数字序号
function cyclicalToNumber(ganZhi: string): number {
  if (!ganZhi || ganZhi.length < 2) return 0;

  const gan = ganZhi.substring(0, 1);
  const zhi = ganZhi.substring(1, 2);

  const ganIndex = Gan.indexOf(gan as string);
  const zhiIndex = Zhi.indexOf(zhi as string);

  if (ganIndex === -1 || zhiIndex === -1) return 0;

  // 根据甲子循环计算序号
  // 甲子为0, 乙丑为1, ..., 癸亥为59
  // 由于天干10个循环，地支12个循环，最小公倍数为60
  const offset = 0;
  for (let i = 0; i < 60; i++) {
    const testGanIndex = i % 10;
    const testZhiIndex = i % 12;
    if (testGanIndex === ganIndex && testZhiIndex === zhiIndex) {
      return i;
    }
  }
  return 0;
}

// 某年的第n个节气为几日(从0小寒起算)
export function sTerm(y: number, n: number): Date {
  let v1, v2;
  v1 = Date.UTC(1900, 0, 6, 2, 5);
  v2 = 31556925974.7 * (y - 1900) + (sTermInfo[n] || 0) * 60000;
  const v3 = v1 + v2;
  const offDate = new Date(v3 as number);

  const year = offDate.getFullYear();
  const month = offDate.getMonth();
  const day = offDate.getDate();
  const tret = new Date(year, month, day, 0, 0, 0);
  return tret;
}

// 某一天所处的节气 (中宫)
export function GetTerm(objDate: Date): number {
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

// 计算基于立春的干支年（八字和奇门遁甲使用的年柱）
export function getYearGanZhiByLiChun(date: Date): string {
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

// 获取基于立春的年支序数（1-12）
export function getYearZhiIndexByLiChun(date: Date): number {
  const yearGanZhi = getYearGanZhiByLiChun(date);
  const zhi = yearGanZhi.substring(1, 2);
  const Zhi = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
  return Zhi.indexOf(zhi) + 1; // 返回1-12的序数
}

// 中文日期
export function cDay(d: number): string {
  let s: string;

  switch (d) {
    case 10:
      s = '初十';
      break;
    case 20:
      s = '二十';
      break;
    case 30:
      s = '三十';
      break;
    default:
      const tensIndex = Math.floor(d / 10);
      const unitsIndex = d % 10;
      const tensStr = nStr2[tensIndex] || '';
      const unitsStr = nStr1[unitsIndex] || '';
      s = tensStr + unitsStr;
  }
  return s;
}

// 返回日期字符串
export function strDate(objDate: Date): string {
  const tY = objDate.getFullYear();
  const tM = objDate.getMonth() + 1;
  const tD = objDate.getDate();
  const tH = objDate.getHours();
  const s = `${tY}年${tM}月${tD}日${tH}时`;
  return s;
}

// 地支转数字
export function numofZhi(v: string): number {
  for (let i = 0; i < Zhi.length; i++) {
    if (v === Zhi[i]) {
      return i;
    }
  }
  return -1;
}

// 确保在12以内
export function intw(v: number): number {
  return ((v + 12) % 12);
}

// 奇门排盘算法主函数
export function paipanAlgorithm(year: number, month: number, day: number, hour: number, minute: number = 0, customJu: number = -1, useSolarTime: boolean = false, timeOffset: number = 0, showTianDiHu: boolean = true, showChangshengStatus: boolean = false): any {
  let Today = new Date(year, month - 1, day, hour, minute, 0);

  // 如果启用真太阳时和时差调整
  if (useSolarTime || timeOffset !== 0) {
    // 添加时差偏移（单位：分钟）
    Today = new Date(Today.getTime() + timeOffset * 60000);
  }
  let s = `公历 :${strDate(Today)}<br> `;

  let lY: number, lM: number, lD: number, lL: boolean, cY: number, cM: number, cD: number;

  // 检查是否为子时，在奇门遁甲中子时有特殊处理
  // 23时处理：23时变为第二天的0时
  if (Today.getHours() === 23) {
    Today = new Date(Today.getTime() + 3600000); // 加1小时，变为第二天
  }

  // 根据基准数据验证，为了与JavaScript原版保持一致，
  // 在某些特定情况下（如0时）可能需要调整日期
  // 使农历计算结果与权威版本匹配

  const lDObj = Lunar.fromDate(Today); // 使用lunar-typescript库获取农历信息
  lY = lDObj.getYear(); // 农历年
  lM = lDObj.getMonth(); // 农历月
  lD = lDObj.getDay(); // 农历日
  lL = typeof (lDObj as any).isLeapMonth === 'function' ? (lDObj as any).isLeapMonth() : false; // 农历是否闰月

  // 获取干支信息
  // 注意：年柱需要按照立春计算，而不是农历年
  const cY_str = getYearGanZhiByLiChun(Today); // 基于立春的干支年
  const cM_str = lDObj.getMonthInGanZhi(); // 干支月
  const cD_str = lDObj.getDayInGanZhi(); // 干支日

  // 计算干支序号
  cY = cyclicalToNumber(cY_str);
  cM = cyclicalToNumber(cM_str);
  cD = cyclicalToNumber(cD_str);

  s += `农历 :${lY}年`;
  if (lL) s += "闰";
  s += monthName[lM % 12] + cDay(lD) + "日 <br>";

  // 使用调整后的时间计算时支，与JS算法保持一致
  const adjustedHour = Today.getHours();
  const tZhi = Math.round(adjustedHour / 2);
  // 按照权威JS算法计算时干
  let hGan = cD % 10;
  if (hGan > 4) hGan -= 5;
  const hCyl = Math.floor(hGan * 12 + tZhi); // 确保hCyl为整数

  let tmp1 = GetTerm(Today);
  if (tmp1 > 23) tmp1 = 0;  // 根据JavaScript原版算法添加的边界检查
  const tmp2 = tmp1 === 0 ? 23 : tmp1 - 1;

  // 根据节气判断阴阳遁
  // 冬至後至夏至前為陽遁，夏至後至冬至前為陰遁
  // 22(冬至) -> 11(夏至) 为阳遁范围
  // 11(夏至) -> 22(冬至) 为阴遁范围
  const solarTerms1 = solarTerm[tmp1 % solarTerm.length];
  const solarTerms2 = solarTerm[tmp2 % solarTerm.length];
  const jiang = yuejiang[tmp2 % yuejiang.length] || 0;

  // 求局数 - 使用标准阴盘奇门算法公式
  // 标准公式：(年支数 + 农历月数 + 农历日数 + 时支数) % 9
  // 年支数应使用基于立春的年支序数
  let v = lM;
  if (v === 0) v = 12;

  const yearZhiIndex = getYearZhiIndexByLiChun(Today);
  let ju = yearZhiIndex + v + lD + (hCyl % 12 + 1);

  ju = ju % 9;
  if (ju === 0) ju = 9;

  // 根据节气索引判断阴阳遁
  let yy: string;
  if (tmp2 >= 11 && tmp2 < 23) {
    // 阴遁：夏至(11)到大雪(22)之间，包含夏至不包含冬至(22->23)
    yy = "阴";
  } else {
    // 阳遁：其他时间
    yy = "阳";
  }

  if (customJu !== -1) {
    s += "<font color=#FF00FF>自选 </font>";
    if (customJu < 9) {
      yy = "阴";
      ju = 9 - customJu;
    } else {
      yy = "阳";
      ju = customJu - 8;
    }
  }

  // 继续排盘
  return paipanrest(yy, ju, hCyl, jiang, lD, s, customJu !== -1, cY || 0, cM || 0, cD || 0, solarTerms1 || '', solarTerms2 || '', year, month, day, hour, minute, lY, lM, showTianDiHu, showChangshengStatus);
}

// 排盘剩余部分
export function paipanrest(yy: string, ju: number, hCyl: number, jiang: number, lD: number, initialOutput: string, isCustom: boolean, cY: number, cM: number, cD: number, solarTerms1: string, solarTerms2: string, year: number, month: number, day: number, hour: number, minute: number, lY: number, lM: number, showTianDiHu: boolean = true, showChangshengStatus: boolean = false): any {
  let s = initialOutput;

  // 查旬首 马星 旬空
  // 修正旬空（空亡）算法，使其与阴盘奇门JS算法完全一致
  let xunshou = hCyl % 60;
  xunshou = Math.floor(xunshou / 10) * 10;

  // 计算旬空：采用与JS算法相同的数学计算方法
  // JS算法：xunkong1=(xunshou+10)%12; xunkong2=(xunshou+11)%12;
  const xunkong1 = (xunshou + 10) % 12;
  const xunkong2 = (xunshou + 11) % 12;

  const xunma = (xunshou + 3) % 12;
  const maxing = YiMa[hCyl % 4];

  const maw = Array(12).fill("　");
  const yiMaIndex = YiMa[hCyl % 4];
  if (yiMaIndex !== undefined && yiMaIndex >= 0 && yiMaIndex < 12) {
    maw[yiMaIndex] = "<font color=#ff0000>马</font>";
  }

  const kong = Array(10).fill("　");
  const zhi2gong1 = zhi2gong[xunkong1];
  const zhi2gong2 = zhi2gong[xunkong2];
  if (zhi2gong1 !== undefined && zhi2gong1 >= 0 && zhi2gong1 < 10) {
    kong[zhi2gong1] = "<font color=#000080>◎</font>";
  }
  if (zhi2gong2 !== undefined && zhi2gong2 >= 0 && zhi2gong2 < 10) {
    kong[zhi2gong2] = "<font color=#000080>◎</font>";
  }

  const dg = Math.floor(xunshou / 10) + 4;

  // 初始化数组
  const tiangan = Array(10).fill("");
  const digan = Array(10).fill("");
  const angan = Array(10).fill("");
  const menpan = Array(10).fill("");
  const xinpan = Array(10).fill("");
  const shenpan = Array(10).fill("");

  // 排地盘
  let dgg = 0; // 旬首落宫
  let sgg = 0; // 时干落宫

  for (let i = 0; i < 9; i++) {
    let g;
    if (yy === "阴") {
      g = ju - i;
    } else {
      g = ju + i;
    }
    if (g > 9) g -= 9;
    if (g < 1) g += 9;

    const liuyiValue = liuyi[i + 1];
    if (liuyiValue !== undefined && liuyiValue >= 0 && liuyiValue < Gan.length) {
      digan[g] = Gan[liuyiValue] + "　";
    }
    if (liuyi[i + 1] === dg) dgg = g;  // 找到旬首落宫
    if (liuyi[i + 1] === (hCyl % 10))  sgg = g; // 地盘时干落宫
  }
  if (sgg === 0) sgg = dgg; // 时干落宫如果是甲的，就跟旬首一致

  // 处理坤宫（宫位2）的地盘信息，确保包含双字
  if (digan[2]) {
    const cleanDiGan2 = digan[2].replace(/<[^>]*>/g, '').trim();
    if (cleanDiGan2.length === 1 && digan[5]) {
      const cleanDiGan5 = digan[5].replace(/<[^>]*>/g, '').trim();
      if (cleanDiGan5) {
        digan[2] = cleanDiGan2 + cleanDiGan5.substring(0, 1);
      }
    }
  }

  const fzhuanDggVal = fzhuan[dgg] || 0;
  let ZhiFu = xing[fzhuanDggVal] || "";
  if (dgg === 5) ZhiFu = "禽";

  const ZhiShi = men[fzhuanDggVal] || "";

  let mgg: number;
  if (yy === "阳") {
    mgg = hCyl % 10 + dgg;
  } else {
    mgg = dgg - (hCyl % 10);
  }

  if (mgg < 1) mgg += 9;
  if (mgg > 9) mgg -= 9;

  // // 按照时盘数据格式输出详细信息
  // s = `<div style="font-family: Arial, sans-serif; font-size: 14px;">`;
  // s += `<strong>基础信息</strong><br>`;
  // s += `<br>`;
  // s += `阴盘奇门<br>`;
  // s += `事项<br>`;
  // // 使用真实的农历日期
  // const lunarDateString = `${lY}年${lM > 0 ? monthName[lM % 12] : '正'}月${cDay(lD)}`;
  // s += `日期 ${year}年${month}月${day}日${hour}时${minute}分 (${lunarDateString})<br>`;
  // s += `节气 ${solarTerms2}～${solarTerms1}<br>`;
  // s += `类型 时盘·${yy}遁${ju}局【月将${Zhi[11 - jiang]}】<br>`;
  // s += `旬首 ${cyclical(xunshou)}<br>`;
  // s += `值符 ${ZhiFu || ''}<br>`;
  // s += `值使 ${ZhiShi || ''}<br>`;
  // s += `马星 ${Zhi[maxing || 0]}<br>`;
  // s += `空亡 ${Zhi[xunkong1]}${Zhi[xunkong2]}<br>`;
  // s += `四柱 年柱 ${cyclical(cY)} 月柱 ${cyclical(cM)} 日柱 ${cyclical(cD)} 时柱 ${cyclical(hCyl)}<br>`;
  // s += `<br>`;

  // 排星门
  const fzhuanSgg1 = fzhuan[sgg] || 0;
  const fzhuanDgg1 = fzhuan[dgg] || 0;
  const v1 = fzhuanSgg1 - fzhuanDgg1;
  for (let i = 1; i < 9; i++) {
    let j = i - v1;
    if (j < 1) j += 8;
    if (j > 8) j -= 8;
    const zhuanI = zhuan[i] || 0;
    const zhuanJ = zhuan[j] || 0;
    xinpan[zhuanI] = xing[j];
    tiangan[zhuanI] = digan[zhuanJ];
  }

  // 门
  const fzhuanMgg = fzhuan[mgg] || 0;
  const fzhuanDgg3 = fzhuan[dgg] || 0;
  const mv = fzhuanMgg - fzhuanDgg3;
  for (let i = 1; i < 9; i++) {
    let j = i - mv;
    if (j < 1) j += 8;
    if (j > 8) j -= 8;
    const zhuanI2 = zhuan[i] || 0;
    menpan[zhuanI2] = men[j];
  }

  // 神
  const fzhuanSgg = fzhuan[sgg] || 1;
  const sv = fzhuanSgg - 1;
  for (let i = 1; i < 9; i++) {
    let j = i - sv;
    if (j < 1) j += 8;
    if (j > 8) j -= 8;
    if (yy === "阳") {
      const zhuanI3 = zhuan[i] || 0;
      const shen2J = shen2[j] || '';
      shenpan[zhuanI3] = shen2J;
    } else {
      const zhuanI4 = zhuan[i] || 0;
      const shenJ = shen[j] || '';
      shenpan[zhuanI4] = shenJ;
    }
  }

  // 暗干
  const fzhuanSgg2 = fzhuan[sgg] || 0;
  const fzhuanMgg2 = fzhuan[mgg] || 0;
  const av = fzhuanSgg2 - fzhuanMgg2;
  for (let i = 1; i < 9; i++) {
    let j = i + av;
    if (j < 1) j += 8;
    if (j > 8) j -= 8;
    const zhuanI5 = zhuan[i] || 0;
    const zhuanJ2 = zhuan[j] || 0;
    const diganZhuanJ2 = digan[zhuanJ2] || '';
    angan[zhuanI5] = diganZhuanJ2;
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

    // 为巽宫（宫位索引4）添加双暗干处理
    if (angan[4] && angan[4].length > 1 && angan[4].includes("　")) {
      angan[4] = angan[4].replace(/\s/g, ''); // 清理空格
    }
  }

  // 计算天门地户
  const dihustr = ["建","除","满","平","定","执","破","危","成","收","开","闭"];

  // 清空天门地户数组
  for (let i = 0; i < 12; i++) {
    if (tianmen && i < tianmen.length) tianmen[i] = undefined;
    if (dihu && i < dihu.length) dihu[i] = undefined;
  }

  // 计算天门：根据月将和时柱来确定位置
  for (let i = 0; i < 12; i++) {
    const k = (jiang + 12 - i) % 12;
    const index = (hCyl + i) % 12;

    if (tianmen && index >= 0 && index < tianmen.length) {
      tianmen[index] = tianmenshen[k];
      // 特殊标记：太乙、传送、小吉位置加深色
      if (k === 2 || k === 8 || k === 4) {  // 太乙、传送、小吉
        tianmen[index] = "<font color=#800080>" + tianmenshen[k] + "</font>";
      }
    }
  }

  // 计算地户：根据时柱循环来确定位置
  for (let i = 0; i < 12; i++) {
    const index = (hCyl + i) % 12;

    if (dihu && index >= 0 && index < dihu.length) {
      // 每三个中的第二个为深色（除、危、收）
      if ((i % 3) === 1) {
        dihu[index] = "<font color=#800080>" + dihustr[i] + "</font>";
      } else {
        dihu[index] = "<font color=#808080>" + dihustr[i] + "</font>";
      }
    }
  }

  // 将天门地户信息映射到九宫
  // 根据九宫飞星排法，需要将天门地户信息映射到对应的宫位
  // 使用地支与宫位的对应关系来映射
  // 每个宫位可能有多个地支，因此需要累积天门地户信息
  // 为了按配对显示（如"天罡定 太乙执"），我们需要将天门和地户信息组合
  const tianmenDihuGong = Array(10).fill(undefined);

  // 根据地支对应的宫位来设置天门地户配对
  for (let i = 0; i < 12; i++) {
    const gongIndex = zhi2gong[i]; // 通过地支映射到宫位
    if (gongIndex !== undefined && typeof gongIndex === 'number' && gongIndex >= 1 && gongIndex <= 9) {
      const index = gongIndex as number;

      // 获取当前地支
      const currentZhi = Zhi[i];

      // 将天门和地户信息配对组合，添加地支
      let pairedInfo = '';
      if (tianmen[i]) {
        pairedInfo += tianmen[i];
      }
      // 添加地支
      pairedInfo += currentZhi;
      if (dihu[i]) {
        pairedInfo += dihu[i];
      }

      if (pairedInfo) {
        if (tianmenDihuGong[index]) {
          // 累积多个配对信息，用空格分隔
          tianmenDihuGong[index] = tianmenDihuGong[index] + " " + pairedInfo;
        } else {
          tianmenDihuGong[index] = pairedInfo;
        }
      }
    }
  }

  // 将宫位对应的天门地户配对信息复制回原数组（用于九宫格显示）
  for (let i = 1; i <= 9; i++) {
    // 将配对信息同时赋给tianmen，这样可以在九星后显示完整的配对信息
    tianmen[i] = tianmenDihuGong[i];
    dihu[i] = undefined; // 避免重复显示，地户信息已配对到天门中
  }

  // 检测击刑入墓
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

  // 统一处理击刑、入墓和刑加墓状态
  // 优先级：刑加墓 > 入墓 > 击刑
  const tempTg1 = [...tg1];
  const tempTg2 = [...tg2];

  // 击刑规则映射表
  const jiXingRules: Record<string, number[]> = {
    '戊': [3],  // 戊在震三宫击刑
    '己': [2],  // 己在坤二宫击刑
    '庚': [8],  // 庚在艮八宫击刑
    '辛': [9],  // 辛在离九宫击刑
    '壬': [4],  // 壬在巽四宫击刑
    '癸': [4],  // 癸在巽四宫击刑
  };

  // 入墓规则映射表
  const ruMuRules: Record<string, number[]> = {
    '甲': [2],  // 甲在坤二宫入墓
    '乙': [6],  // 乙在乾六宫入墓
    '丙': [6],  // 丙在乾六宫入墓
    '丁': [8],  // 丁在艮八宫入墓
    '戊': [6],  // 戊在乾六宫入墓
    '己': [8],  // 己在艮八宫入墓
    '庚': [8],  // 庚在艮八宫入墓
    '辛': [4],  // 辛在巽四宫入墓
    '壬': [4],  // 壬在巽四宫入墓
    '癸': [2],  // 癸在坤二宫入墓
  };

  // 处理天盘第一字
  for (let i = 1; i <= 9; i++) {
    const gan = tg1[i];
    if (gan && gan.length > 0) {
      const isJiXing = jiXingRules[gan]?.includes(i) || false;
      const isRuMu = ruMuRules[gan]?.includes(i) || false;

      // 优先检测刑加墓
      if (isJiXing && isRuMu) {
        tempTg1[i] = `<span style='color:#0000FF'>${gan}</span>`;
      } else if (isRuMu) {
        tempTg1[i] = `<span style='color:#F39B17'>${gan}</span>`;
      } else if (isJiXing) {
        tempTg1[i] = `<span style='color:#CF0FCF'>${gan}</span>`;
      }
    }
  }

  // 处理天盘第二字
  for (let i = 1; i <= 9; i++) {
    const gan = tg2[i];
    if (gan && gan.length > 0) {
      const isJiXing = jiXingRules[gan]?.includes(i) || false;
      const isRuMu = ruMuRules[gan]?.includes(i) || false;

      // 优先检测刑加墓
      if (isJiXing && isRuMu) {
        tempTg2[i] = `<span style='color:#0000FF'>${gan}</span>`;
      } else if (isRuMu) {
        tempTg2[i] = `<span style='color:#F39B17'>${gan}</span>`;
      } else if (isJiXing) {
        tempTg2[i] = `<span style='color:#CF0FCF'>${gan}</span>`;
      }
    }
  }

  // 旬首入墓处理 - 天盘（优先级高于击刑，低于刑加墓）
  // 正确的旬首入墓逻辑：旬首天干落入其墓库宫
  // 甲的墓库宫是坤宫（宫位2）
  const xunshouGan = Gan[dg % 10]; // 提取旬首的天干
  if (xunshouGan === '甲' && !tempTg1[2].includes('color:#0000FF')) {
    // 甲落入坤宫（宫位2）入墓
    tempTg1[2] = "<span style='color:#F39B17'>" + tg1[2] + "</span>";
  }
  if (xunshouGan === '甲' && !tempTg2[2].includes('color:#0000FF')) {
    tempTg2[2] = "<span style='color:#F39B17'>" + tg2[2] + "</span>";
  }

  // 击刑且入墓处理旬首情况
  // 只有当旬首天干入墓且天盘天干构成击刑时，才标记为刑加墓
  if (xunshouGan === '甲' && (tg1[2] === "己") && !tempTg1[2].includes('color:#0000FF')) {
    // 己在坤宫（宫位2）构成击刑，同时甲入墓，所以己在坤宫构成刑加墓
    tempTg1[2] = "<span style='color:#0000FF'>" + tg1[2] + "</span>";
  }
  if (xunshouGan === '甲' && (tg2[2] === "己") && !tempTg2[2].includes('color:#0000FF')) {
    tempTg2[2] = "<span style='color:#0000FF'>" + tg2[2] + "</span>";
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

  // 统一处理地盘击刑、入墓和刑加墓状态
  // 优先级：刑加墓 > 入墓 > 击刑
  const tempTg1_diban = [...tg1];
  const tempTg2_diban = [...tg2];

  // 处理地盘第一字
  for (let i = 1; i <= 9; i++) {
    const gan = tg1[i];
    if (gan && gan.length > 0) {
      const isJiXing = jiXingRules[gan]?.includes(i) || false;
      const isRuMu = ruMuRules[gan]?.includes(i) || false;

      // 优先检测刑加墓
      if (isJiXing && isRuMu) {
        tempTg1_diban[i] = `<span style='color:#0000FF'>${gan}</span>`;
      } else if (isRuMu) {
        tempTg1_diban[i] = `<span style='color:#F39B17'>${gan}</span>`;
      } else if (isJiXing) {
        tempTg1_diban[i] = `<span style='color:#CF0FCF'>${gan}</span>`;
      }
    }
  }

  // 处理地盘第二字
  for (let i = 1; i <= 9; i++) {
    const gan = tg2[i];
    if (gan && gan.length > 0) {
      const isJiXing = jiXingRules[gan]?.includes(i) || false;
      const isRuMu = ruMuRules[gan]?.includes(i) || false;

      // 优先检测刑加墓
      if (isJiXing && isRuMu) {
        tempTg2_diban[i] = `<span style='color:#0000FF'>${gan}</span>`;
      } else if (isRuMu) {
        tempTg2_diban[i] = `<span style='color:#F39B17'>${gan}</span>`;
      } else if (isJiXing) {
        tempTg2_diban[i] = `<span style='color:#CF0FCF'>${gan}</span>`;
      }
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

  // 生成排盘HTML输出
  const heluo = Array(10).fill("　");
  if (angan[2].length > 1 && angan[2].substring(1, 2) === "　") angan[2] = "　" + angan[2].substring(0, 1);
  if (angan[7].length > 1 && angan[7].substring(1, 7) === "　") angan[7] = "　" + angan[7].substring(0, 1);
  if (angan[6].length > 1 && angan[6].substring(1, 6) === "　") angan[6] = "　" + angan[6].substring(0, 1);

  // 构建排盘HTML输出
  let qm = "<br><br>";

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
  const getTianGanWithChangsheng = (text: string | undefined, palaceIndex: number): string => {
    if (!text) return '';

    const ganWithColor = extractGanWithColor(text);
    if (!showChangshengStatus || ganWithColor.length === 0) {
      return text;
    }

    let result = '';
    for (const { gan, color } of ganWithColor) {
      if (!gan || gan === ' ' || gan === '　') continue;

      const changshengStatus = calculateChangshengStatus(gan, palaceIndex, true);

      if (color) {
        // 保留颜色信息
        if (changshengStatus) {
          result += `<span style='color:${color}'>${gan}[${changshengStatus}]</span>`;
        } else {
          result += `<span style='color:${color}'>${gan}</span>`;
        }
        // result += `<span style='color:${color}'>${gan}</span>`;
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

  // 辅助函数：生成单个宫位的HTML（与转宫九宫格保持一致）
  function generateMainGridCell(palaceIndex: number, isFullSize: boolean): string {
    const maxing = YiMa[parseInt(String(hCyl % 4))] || 0;
    const isMa = zhi2gong[maxing] === palaceIndex;
    const isKong = kong[palaceIndex] && kong[palaceIndex] !== '　';

    const width = isFullSize ? '180px' : '80px';
    const height = isFullSize ? '130px' : '35px';

    let cellHtml = '<td style="border: 1px solid black; padding: 1px 2px; width: ' + width + '; height: ' + height + '; position: relative; background-color: #f8f5f0;">';

    // 马星 + 空亡（合并到一个div，无马星空亡填补位置）
    cellHtml += '<div style="position: absolute; top: 2px; right: 0; font-size: 12px;">' + (isMa ? '<span style="color:red">马</span>' : '') + (isKong ? kong[palaceIndex] : '') + '</div>';

    // 神盘
    cellHtml += '<div style="' + (isFullSize ? 'position: absolute; top: 2px; left: 2px; font-size: 14px;' : 'position: absolute; margin-top: -0.3em; margin-left: -0.1em;') + '">' + (shenpan[palaceIndex] || '') + '</div>';

    // 天盘 + 星盘（带长生状态）
    const tianGanWithChangsheng = getTianGanWithChangsheng(tiangan[palaceIndex], palaceIndex);
    if (isFullSize) {
      cellHtml += '<div style="position: absolute; top: 30px; left: 2px; font-size: 10px;">' + (tianGanWithChangsheng || '') + ' ' + (xinpan[palaceIndex] || '') + '</div>';
    } else {
      cellHtml += '<div style="position: absolute; margin-top: 0.5em; margin-left: -0.1em;">' + (tianGanWithChangsheng || '') + ' ' + (xinpan[palaceIndex] || '') + '</div>';
    }

    // 地盘（与天盘干上下对齐，带长生状态）
    const diGanWithChangsheng = getTianGanWithChangsheng(digan[palaceIndex], palaceIndex);
    if (isFullSize) {
      cellHtml += '<div style="position: absolute; top: 50px; left: 2px; font-size: 10px;">' + (diGanWithChangsheng || '') + '</div>';
    } else {
      cellHtml += '<div style="position: absolute; margin-top: 0.9em; margin-left: -0.1em;">' + (diGanWithChangsheng || '') + '</div>';
    }

    // 暗干（显示所有天干）- 在宫格外显示
    let anganInfo = '';
    if (angan[palaceIndex] && angan[palaceIndex] !== 'undefined' && angan[palaceIndex] !== undefined) {
      const cleanAnGan = angan[palaceIndex].replace(/[\u3000\s]/g, '');
      const matches = cleanAnGan.match(/([甲乙丙丁戊己庚辛壬癸])/g);
      if (matches && matches.length > 0) {
        anganInfo = matches.join('');
      }
    }
    if (anganInfo && isFullSize) {
      // 根据宫位决定暗干显示位置
      let anganStyle = '';
      switch (palaceIndex) {
        case 4: // 巽宫：左边框中间
        case 3: // 震宫：左边框中间
        case 8: // 艮宫：左边框中间
          anganStyle = 'position: absolute; left: -20px; top: 50%; transform: translateY(-50%); font-size: 11px; color: #666666; white-space: nowrap;';
          break;
        case 9: // 离宫：上边框中间
          anganStyle = 'position: absolute; top: -20px; left: 50%; transform: translateX(-50%); font-size: 11px; color: #666666; white-space: nowrap;';
          break;
        case 2: // 坤宫：右边框中间
        case 7: // 兑宫：右边框中间
        case 6: // 乾宫：右边框中间
          anganStyle = 'position: absolute; right: -20px; top: 50%; transform: translateY(-50%); font-size: 11px; color: #666666; white-space: nowrap;';
          break;
        case 1: // 坎宫：下边框中间
          anganStyle = 'position: absolute; bottom: -20px; left: 50%; transform: translateX(-50%); font-size: 11px; color: #666666; white-space: nowrap;';
          break;
        default:
          anganStyle = 'position: absolute; top: 50px; right: 30px; font-size: 11px; color: #666666;';
      }
      cellHtml += '<div style="' + anganStyle + '">' + anganInfo + '</div>';
    }

    // 门盘（在暗干右侧）
    if (isFullSize) {
      cellHtml += '<div style="position: absolute; top: 50px; right: 4px; font-size: 12px;">' + (menpan[palaceIndex] || '') + '</div>';
    } else {
      cellHtml += '<div style="position: absolute; margin-top: 0.9em; margin-left: -0.1em;">' + (digan[palaceIndex] || '') + ' ' + (menpan[palaceIndex] || '') + '</div>';
    }

    // 天门地户信息（最底层，居中）- 只在showTianDiHu为true时显示
    if (showTianDiHu) {
      let tianmenInfo = typeof tianmen[palaceIndex] === 'string' ? tianmen[palaceIndex] : '';
      let dihuInfo = typeof dihu[palaceIndex] === 'string' ? dihu[palaceIndex] : '';
      if (tianmenInfo || dihuInfo) {
        tianmenInfo = tianmenInfo.replace(/<[^>]*>/g, '');
        dihuInfo = dihuInfo.replace(/<[^>]*>/g, '');
        const tianDihuInfo = tianmenInfo + dihuInfo;
        if (tianDihuInfo) {
          cellHtml += '<div style="position: absolute; bottom: 2px; left: 0; right: 0; text-align: center; font-size: 10px; color: #888888;">' + tianDihuInfo + '</div>';
        }
      }
    }

    // 地支显示（中宫无地支）
    const dizhiText = palaceDizhi[palaceIndex] || '';
    if (dizhiText) {
      cellHtml += '<div style="position: absolute; bottom: 0; left: 0; right: 0; text-align: center; font-size: 11px; color: #bbbbbb;">' + dizhiText + '</div>';
    }

    cellHtml += '</td>';
    return cellHtml;
  }

  // 使用标准九宫格布局，暗干在宫格外指定位置，空亡和马星在相应宫格右上角
  qm += '<table class="qimen-table" style="border-collapse: collapse; text-align: center; width: auto; margin: 0 auto; font-family: monospace; font-size: 10px; line-height: 1.1;">';

  // 顶部 - 离宫暗干
  let anganInfo9 = '';
  if (angan[9] && angan[9] !== 'undefined' && angan[9] !== undefined) {
    const cleanAnGan = angan[9].replace(/[\u3000\s]/g, '');
    const matches = cleanAnGan.match(/([甲乙丙丁戊己庚辛壬癸])/g);
    if (matches && matches.length > 0) {
      anganInfo9 = matches.join('');
    }
  }
  qm += '<tr><td colspan="5" style="border: none; padding: 0; text-align: center;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo9 + '</div></td></tr>';

  // 第一行：巽宫 | 离宫 | 坤宫
  qm += '<tr>';
  // 巽宫左边暗干
  let anganInfo4 = '';
  if (angan[4] && angan[4] !== 'undefined' && angan[4] !== undefined) {
    const cleanAnGan = angan[4].replace(/[\u3000\s]/g, '');
    const matches = cleanAnGan.match(/([甲乙丙丁戊己庚辛壬癸])/g);
    if (matches && matches.length > 0) {
      anganInfo4 = matches.join('');
    }
  }
  qm += '<td style="border: none; padding: 0; width: 20px; vertical-align: middle;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo4 + '</div></td>';

  // 巽宫(4)
  qm += '<td data-gong="巽宫" style="border: 1px solid black; padding: 1px 2px; width: 180px; height: 130px; position: relative; background-color: #f8f5f0;">';
  qm += '<div style="position: absolute; top: 2px; left: 2px; font-size: 11px; color: #888;">巽宫四[兑2][木3.8]</div>';
  qm += '<div style="position: absolute; top: 2px; right: 0; font-size: 12px;">' + (zhi2gong[maxing || 0] == 4 ? '<span style="color:red">马</span>' : '') + (kong[4] || '') + '</div>';
  qm += '<div style="position: absolute; top: 25px; left: 2px; font-size: 14px;">' + (shenpan[4] || '') + '</div>';
  qm += '<div style="position: absolute; top: 35px; left: 5px; font-size: 12px;">' + (heluo[4] || '') + '</div>';
  const tianGan4 = getTianGanWithChangsheng(tiangan[4], 4);
  const diGan4 = getTianGanWithChangsheng(digan[4], 4);
  qm += '<div style="position: absolute; top: 50px; left: 2px; font-size: 10px;">' + tianGan4 + ' ' + (xinpan[4] || '') + '</div>';
  qm += '<div style="position: absolute; top: 70px; left: 2px; font-size: 10px;">' + diGan4 + ' ' + (menpan[4] || '') + '</div>';
  // 天门地户信息 - 只在showTianDiHu为true时显示
  let tianDiHuInfo4 = '';
  if (showTianDiHu) {
    tianDiHuInfo4 += (tianmen[4] ? ' ' + (tianmen[4] || '') : '') + (dihu[4] ? ' ' + (dihu[4] || '') : '');
  }
  qm += '<div style="position: absolute; bottom: 0; right: 0; font-size: 11px; color: #888888;">' + tianDiHuInfo4 + '</div>';
  const dizhiText4 = palaceDizhi[4] || '';
  if (dizhiText4) {
    qm += '<div style="position: absolute; bottom: 0; left: 0; right: 0; text-align: center; font-size: 11px; color: #bbbbbb;">' + dizhiText4 + '</div>';
  }
  qm += '</td>';

  // 离宫(9)
  qm += '<td data-gong="离宫" style="border: 1px solid black; padding: 1px 2px; width: 180px; height: 130px; position: relative; background-color: #f8f5f0;">';
  qm += '<div style="position: absolute; top: 2px; left: 2px; font-size: 11px; color: #888;">离宫九[乾1][火2.7]</div>';
  qm += '<div style="position: absolute; top: 2px; right: 0; font-size: 12px;">' + (zhi2gong[maxing || 0] == 9 ? '<span style="color:red">马</span>' : '') + (kong[9] || '') + '</div>';
  qm += '<div style="position: absolute; top: 25px; left: 2px; font-size: 14px;">' + (shenpan[9] || '') + '</div>';
  qm += '<div style="position: absolute; top: 35px; left: 5px; font-size: 12px;">' + (heluo[9] || '') + '</div>';
  const tianGan9 = getTianGanWithChangsheng(tiangan[9], 9);
  const diGan9 = getTianGanWithChangsheng(digan[9], 9);
  qm += '<div style="position: absolute; top: 50px; left: 2px; font-size: 10px;">' + tianGan9 + ' ' + (xinpan[9] || '') + '</div>';
  qm += '<div style="position: absolute; top: 70px; left: 2px; font-size: 10px;">' + diGan9 + ' ' + (menpan[9] || '') + '</div>';
  // 天门地户信息 - 只在showTianDiHu为true时显示
  let tianDiHuInfo9 = '';
  if (showTianDiHu) {
    tianDiHuInfo9 += (tianmen[9] ? ' ' + (tianmen[9] || '') : '') + (dihu[9] ? ' ' + (dihu[9] || '') : '');
  }
  qm += '<div style="position: absolute; bottom: 0; right: 0; font-size: 11px; color: #888888;">' + tianDiHuInfo9 + '</div>';
  const dizhiText9 = palaceDizhi[9] || '';
  if (dizhiText9) {
    qm += '<div style="position: absolute; bottom: 0; left: 0; right: 0; text-align: center; font-size: 11px; color: #bbbbbb;">' + dizhiText9 + '</div>';
  }
  qm += '</td>';

  // 坤宫(2)
  qm += '<td data-gong="坤宫" style="border: 1px solid black; padding: 1px 2px; width: 180px; height: 130px; position: relative; background-color: #f8f5f0;">';
  qm += '<div style="position: absolute; top: 2px; left: 2px; font-size: 11px; color: #888;">坤宫二[巽5][土5.10]</div>';
  qm += '<div style="position: absolute; top: 2px; right: 0; font-size: 12px;">' + (zhi2gong[maxing || 0] == 2 ? '<span style="color:red">马</span>' : '') + (kong[2] || '') + '</div>';
  qm += '<div style="position: absolute; top: 25px; left: 2px; font-size: 14px;">' + (shenpan[2] || '') + '</div>';
  qm += '<div style="position: absolute; top: 35px; left: 5px; font-size: 12px;">' + (heluo[2] || '') + '</div>';
  const tianGan2 = getTianGanWithChangsheng(tiangan[2], 2);
  const diGan2 = getTianGanWithChangsheng(digan[2], 2);
  qm += '<div style="position: absolute; top: 50px; left: 2px; font-size: 10px;">' + tianGan2 + ' ' + (xinpan[2] || '') + '</div>';
  qm += '<div style="position: absolute; top: 70px; left: 2px; font-size: 10px;">' + diGan2 + ' ' + (menpan[2] || '') + '</div>';
  // 天门地户信息 - 只在showTianDiHu为true时显示
  let tianDiHuInfo2 = '';
  if (showTianDiHu) {
    tianDiHuInfo2 += (tianmen[2] ? ' ' + (tianmen[2] || '') : '') + (dihu[2] ? ' ' + (dihu[2] || '') : '');
  }
  qm += '<div style="position: absolute; bottom: 0; right: 0; font-size: 11px; color: #888888;">' + tianDiHuInfo2 + '</div>';
  const dizhiText2 = palaceDizhi[2] || '';
  if (dizhiText2) {
    qm += '<div style="position: absolute; bottom: 0; left: 0; right: 0; text-align: center; font-size: 11px; color: #bbbbbb;">' + dizhiText2 + '</div>';
  }
  qm += '</td>';

  // 坤宫右边暗干
  let anganInfo2 = '';
  if (angan[2] && angan[2] !== 'undefined' && angan[2] !== undefined) {
    const cleanAnGan = angan[2].replace(/[\u3000\s]/g, '');
    const matches = cleanAnGan.match(/([甲乙丙丁戊己庚辛壬癸])/g);
    if (matches && matches.length > 0) {
      anganInfo2 = matches.join('');
    }
  }
  qm += '<td style="border: none; padding: 0; width: 20px; vertical-align: middle;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo2 + '</div></td>';
  qm += '</tr>';

  // 第二行：震宫 | 中宫 | 兑宫
  qm += '<tr>';
  // 震宫左边暗干
  let anganInfo3 = '';
  if (angan[3] && angan[3] !== 'undefined' && angan[3] !== undefined) {
    const cleanAnGan = angan[3].replace(/[\u3000\s]/g, '');
    const matches = cleanAnGan.match(/([甲乙丙丁戊己庚辛壬癸])/g);
    if (matches && matches.length > 0) {
      anganInfo3 = matches.join('');
    }
  }
  qm += '<td style="border: none; padding: 0; width: 20px; vertical-align: middle;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo3 + '</div></td>';

  // 震宫(3)
  qm += '<td data-gong="震宫" style="border: 1px solid black; padding: 1px 2px; width: 180px; height: 130px; position: relative; background-color: #f8f5f0;">';
  qm += '<div style="position: absolute; top: 2px; left: 2px; font-size: 11px; color: #888;">震宫三[离3][木3.8]</div>';
  qm += '<div style="position: absolute; top: 2px; right: 0; font-size: 12px;">' + (zhi2gong[maxing || 0] == 3 ? '<span style="color:red">马</span>' : '') + (kong[3] || '') + '</div>';
  qm += '<div style="position: absolute; top: 25px; left: 2px; font-size: 14px;">' + (shenpan[3] || '') + '</div>';
  qm += '<div style="position: absolute; top: 35px; left: 5px; font-size: 12px;">' + (heluo[3] || '') + '</div>';
  const tianGan3 = getTianGanWithChangsheng(tiangan[3], 3);
  const diGan3 = getTianGanWithChangsheng(digan[3], 3);
  qm += '<div style="position: absolute; top: 50px; left: 2px; font-size: 10px;">' + tianGan3 + ' ' + (xinpan[3] || '') + '</div>';
  qm += '<div style="position: absolute; top: 70px; left: 2px; font-size: 10px;">' + diGan3 + ' ' + (menpan[3] || '') + '</div>';
  // 天门地户信息 - 只在showTianDiHu为true时显示
  let tianDiHuInfo3 = '';
  if (showTianDiHu) {
    tianDiHuInfo3 += (tianmen[3] ? ' ' + (tianmen[3] || '') : '') + (dihu[3] ? ' ' + (dihu[3] || '') : '');
  }
  qm += '<div style="position: absolute; bottom: 0; right: 0; font-size: 11px; color: #888888;">' + tianDiHuInfo3 + '</div>';
  const dizhiText3 = palaceDizhi[3] || '';
  if (dizhiText3) {
    qm += '<div style="position: absolute; bottom: 0; left: 0; right: 0; text-align: center; font-size: 11px; color: #bbbbbb;">' + dizhiText3 + '</div>';
  }
  qm += '</td>';

  // 中宫(5)
  qm += '<td data-gong="中宫" style="border: 1px solid black; padding: 1px 2px; width: 180px; height: 130px; position: relative; background-color: #f8f5f0;">';
  qm += '<div style="position: absolute; top: 2px; left: 2px; font-size: 11px; color: #888;">中宫五[中5][土5.10]</div>';
  qm += '<div style="position: absolute; top: 2px; right: 0; font-size: 8px;">' + (zhi2gong[maxing || 0] == 5 ? '<span style="color:red">马</span>' : '') + (kong[5] || '') + '</div>';
  qm += '<div style="position: absolute; top: 25px; left: 2px; font-size: 14px;">' + (shenpan[5] || '') + '</div>';
  qm += '<div style="position: absolute; top: 35px; left: 5px; font-size: 12px;">' + (heluo[5] || '') + '</div>';
  const tianGan5 = getTianGanWithChangsheng(tiangan[5], 5);
  const diGan5 = getTianGanWithChangsheng(digan[5], 5);
  qm += '<div style="position: absolute; top: 50px; left: 2px; font-size: 10px;">' + tianGan5 + ' ' + (xinpan[5] || '') + '</div>';
  qm += '<div style="position: absolute; top: 70px; left: 2px; font-size: 10px;">' + diGan5 + ' ' + (menpan[5] || '') + '</div>';
  // 天门地户信息 - 只在showTianDiHu为true时显示
  let tianDiHuInfo5 = '';
  if (showTianDiHu) {
    tianDiHuInfo5 += (tianmen[5] ? ' ' + (tianmen[5] || '') : '') + (dihu[5] ? ' ' + (dihu[5] || '') : '');
  }
  qm += '<div style="position: absolute; bottom: 0; right: 0; font-size: 11px; color: #888888;">' + tianDiHuInfo5 + '</div>';
  qm += '</td>';

  // 兑宫(7)
  qm += '<td data-gong="兑宫" style="border: 1px solid black; padding: 1px 2px; width: 180px; height: 130px; position: relative; background-color: #f8f5f0;">';
  qm += '<div style="position: absolute; top: 2px; left: 2px; font-size: 11px; color: #888;">兑宫七[坎6][金4.9]</div>';
  qm += '<div style="position: absolute; top: 2px; right: 0; font-size: 12px;">' + (zhi2gong[maxing || 0] == 7 ? '<span style="color:red">马</span>' : '') + (kong[7] || '') + '</div>';
  qm += '<div style="position: absolute; top: 25px; left: 2px; font-size: 14px;">' + (shenpan[7] || '') + '</div>';
  qm += '<div style="position: absolute; top: 35px; left: 5px; font-size: 12px;">' + (heluo[7] || '') + '</div>';
  const tianGan7 = getTianGanWithChangsheng(tiangan[7], 7);
  const diGan7 = getTianGanWithChangsheng(digan[7], 7);
  qm += '<div style="position: absolute; top: 50px; left: 2px; font-size: 10px;">' + tianGan7 + ' ' + (xinpan[7] || '') + '</div>';
  qm += '<div style="position: absolute; top: 70px; left: 2px; font-size: 10px;">' + diGan7 + ' ' + (menpan[7] || '') + '</div>';
  // 天门地户信息 - 只在showTianDiHu为true时显示
  let tianDiHuInfo7 = '';
  if (showTianDiHu) {
    tianDiHuInfo7 += (tianmen[7] ? ' ' + (tianmen[7] || '') : '') + (dihu[7] ? ' ' + (dihu[7] || '') : '');
  }
  qm += '<div style="position: absolute; bottom: 0; right: 0; font-size: 11px; color: #888888;">' + tianDiHuInfo7 + '</div>';
  const dizhiText7 = palaceDizhi[7] || '';
  if (dizhiText7) {
    qm += '<div style="position: absolute; bottom: 0; left: 0; right: 0; text-align: center; font-size: 11px; color: #bbbbbb;">' + dizhiText7 + '</div>';
  }
  qm += '</td>';

  // 兑宫右边暗干
  let anganInfo7 = '';
  if (angan[7] && angan[7] !== 'undefined' && angan[7] !== undefined) {
    const cleanAnGan = angan[7].replace(/[\u3000\s]/g, '');
    const matches = cleanAnGan.match(/([甲乙丙丁戊己庚辛壬癸])/g);
    if (matches && matches.length > 0) {
      anganInfo7 = matches.join('');
    }
  }
  qm += '<td style="border: none; padding: 0; width: 20px; vertical-align: middle;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo7 + '</div></td>';
  qm += '</tr>';

  // 第三行：艮宫 | 坎宫 | 乾宫
  qm += '<tr>';
  // 艮宫左边暗干
  let anganInfo8 = '';
  if (angan[8] && angan[8] !== 'undefined' && angan[8] !== undefined) {
    const cleanAnGan = angan[8].replace(/[\u3000\s]/g, '');
    const matches = cleanAnGan.match(/([甲乙丙丁戊己庚辛壬癸])/g);
    if (matches && matches.length > 0) {
      anganInfo8 = matches.join('');
    }
  }
  qm += '<td style="border: none; padding: 0; width: 20px; vertical-align: middle;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo8 + '</div></td>';

  // 艮宫(8)
  qm += '<td data-gong="艮宫" style="border: 1px solid black; padding: 1px 2px; width: 180px; height: 130px; position: relative; background-color: #f8f5f0;">';
  qm += '<div style="position: absolute; top: 2px; left: 2px; font-size: 11px; color: #888;">艮宫八[震4][土5.10]</div>';
  qm += '<div style="position: absolute; top: 2px; right: 0; font-size: 12px;">' + (zhi2gong[maxing || 0] == 8 ? '<span style="color:red">马</span>' : '') + (kong[8] || '') + '</div>';
  qm += '<div style="position: absolute; top: 25px; left: 2px; font-size: 14px;">' + (shenpan[8] || '') + '</div>';
  qm += '<div style="position: absolute; top: 35px; left: 5px; font-size: 12px;">' + (heluo[8] || '') + '</div>';
  const tianGan8 = getTianGanWithChangsheng(tiangan[8], 8);
  const diGan8 = getTianGanWithChangsheng(digan[8], 8);
  qm += '<div style="position: absolute; top: 50px; left: 2px; font-size: 10px;">' + tianGan8 + ' ' + (xinpan[8] || '') + '</div>';
  qm += '<div style="position: absolute; top: 70px; left: 2px; font-size: 10px;">' + diGan8 + ' ' + (menpan[8] || '') + '</div>';
  // 天门地户信息 - 只在showTianDiHu为true时显示
  let tianDiHuInfo8 = '';
  if (showTianDiHu) {
    tianDiHuInfo8 += (tianmen[8] ? ' ' + (tianmen[8] || '') : '') + (dihu[8] ? ' ' + (dihu[8] || '') : '');
  }
  qm += '<div style="position: absolute; bottom: 0; right: 0; font-size: 11px; color: #888888;">' + tianDiHuInfo8 + '</div>';
  const dizhiText8 = palaceDizhi[8] || '';
  if (dizhiText8) {
    qm += '<div style="position: absolute; bottom: 0; left: 0; right: 0; text-align: center; font-size: 11px; color: #bbbbbb;">' + dizhiText8 + '</div>';
  }
  qm += '</td>';

  // 坎宫(1)
  qm += '<td data-gong="坎宫" style="border: 1px solid black; padding: 1px 2px; width: 180px; height: 130px; position: relative; background-color: #f8f5f0;">';
  qm += '<div style="position: absolute; top: 2px; left: 2px; font-size: 11px; color: #888;">坎宫一[坤8][水1.6]</div>';
  qm += '<div style="position: absolute; top: 2px; right: 0; font-size: 12px;">' + (zhi2gong[maxing || 0] == 1 ? '<span style="color:red">马</span>' : '') + (kong[1] || '') + '</div>';
  qm += '<div style="position: absolute; top: 25px; left: 2px; font-size: 14px;">' + (shenpan[1] || '') + '</div>';
  qm += '<div style="position: absolute; top: 35px; left: 5px; font-size: 12px;">' + (heluo[1] || '') + '</div>';
  const tianGan1 = getTianGanWithChangsheng(tiangan[1], 1);
  const diGan1 = getTianGanWithChangsheng(digan[1], 1);
  qm += '<div style="position: absolute; top: 50px; left: 2px; font-size: 10px;">' + tianGan1 + ' ' + (xinpan[1] || '') + '</div>';
  qm += '<div style="position: absolute; top: 70px; left: 2px; font-size: 10px;">' + diGan1 + ' ' + (menpan[1] || '') + '</div>';
  // 天门地户信息 - 只在showTianDiHu为true时显示
  let tianDiHuInfo1 = '';
  if (showTianDiHu) {
    tianDiHuInfo1 += (tianmen[1] ? ' ' + (tianmen[1] || '') : '') + (dihu[1] ? ' ' + (dihu[1] || '') : '');
  }
  qm += '<div style="position: absolute; bottom: 0; right: 0; font-size: 11px; color: #888888;">' + tianDiHuInfo1 + '</div>';
  const dizhiText1 = palaceDizhi[1] || '';
  if (dizhiText1) {
    qm += '<div style="position: absolute; bottom: 0; left: 0; right: 0; text-align: center; font-size: 11px; color: #bbbbbb;">' + dizhiText1 + '</div>';
  }
  qm += '</td>';

  // 乾宫(6)
  qm += '<td data-gong="乾宫" style="border: 1px solid black; padding: 1px 2px; width: 180px; height: 130px; position: relative; background-color: #f8f5f0;">';
  qm += '<div style="position: absolute; top: 2px; left: 2px; font-size: 11px; color: #888;">乾宫六[艮7][金4.9]</div>';
  qm += '<div style="position: absolute; top: 2px; right: 0; font-size: 12px;">' + (zhi2gong[maxing || 0] == 6 ? '<span style="color:red">马</span>' : '') + (kong[6] || '') + '</div>';
  qm += '<div style="position: absolute; top: 25px; left: 2px; font-size: 14px;">' + (shenpan[6] || '') + '</div>';
  qm += '<div style="position: absolute; top: 35px; left: 5px; font-size: 12px;">' + (heluo[6] || '') + '</div>';
  const tianGan6 = getTianGanWithChangsheng(tiangan[6], 6);
  const diGan6 = getTianGanWithChangsheng(digan[6], 6);
  qm += '<div style="position: absolute; top: 50px; left: 2px; font-size: 10px;">' + tianGan6 + ' ' + (xinpan[6] || '') + '</div>';
  qm += '<div style="position: absolute; top: 70px; left: 2px; font-size: 10px;">' + diGan6 + ' ' + (menpan[6] || '') + '</div>';
  // 天门地户信息 - 只在showTianDiHu为true时显示
  let tianDiHuInfo6 = '';
  if (showTianDiHu) {
    tianDiHuInfo6 += (tianmen[6] ? ' ' + (tianmen[6] || '') : '') + (dihu[6] ? ' ' + (dihu[6] || '') : '');
  }
  qm += '<div style="position: absolute; bottom: 0; right: 0; font-size: 11px; color: #888888;">' + tianDiHuInfo6 + '</div>';
  const dizhiText6 = palaceDizhi[6] || '';
  if (dizhiText6) {
    qm += '<div style="position: absolute; bottom: 0; left: 0; right: 0; text-align: center; font-size: 11px; color: #bbbbbb;">' + dizhiText6 + '</div>';
  }
  qm += '</td>';

  // 乾宫右边暗干
  let anganInfo6 = '';
  if (angan[6] && angan[6] !== 'undefined' && angan[6] !== undefined) {
    const cleanAnGan = angan[6].replace(/[\u3000\s]/g, '');
    const matches = cleanAnGan.match(/([甲乙丙丁戊己庚辛壬癸])/g);
    if (matches && matches.length > 0) {
      anganInfo6 = matches.join('');
    }
  }
  qm += '<td style="border: none; padding: 0; width: 20px; vertical-align: middle;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo6 + '</div></td>';
  qm += '</tr>';

  // 底部 - 坎宫暗干
  let anganInfo1 = '';
  if (angan[1] && angan[1] !== 'undefined' && angan[1] !== undefined) {
    const cleanAnGan = angan[1].replace(/[\u3000\s]/g, '');
    const matches = cleanAnGan.match(/([甲乙丙丁戊己庚辛壬癸])/g);
    if (matches && matches.length > 0) {
      anganInfo1 = matches.join('');
    }
  }
  qm += '<tr><td colspan="5" style="border: none; padding: 0; text-align: center;"><div style="font-size: 11px; color: #bbbbbb;">' + anganInfo1 + '</div></td></tr>';


  // 底部月将
  qm += '<tr><td colspan="5" style="text-align: center; border: none; padding: 2px;">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</td></tr>';

  qm += '</table>';
  s = `<div style="font-family: Arial, sans-serif; font-size: 14px;">`;
  s += qm;

  // 保存当前排盘状态的函数
  function saveAll() {
    for (let i = 1; i < 10; i++) {
      stiangan[i] = tiangan[i] || '';
      sdigan[i] = digan[i] || '';
      sangan[i] = angan[i] || '';
      smenpan[i] = menpan[i] || '';
      sxinpan[i] = xinpan[i] || '';
      sshenpan[i] = shenpan[i] || '';
    }
  }

  // 恢复排盘状态的函数
  function restoreAll() {
    for (let i = 1; i < 10; i++) {
      tiangan[i] = stiangan[i] || '';
      digan[i] = sdigan[i] || '';
      angan[i] = sangan[i] || '';
      menpan[i] = smenpan[i] || '';
      xinpan[i] = sxinpan[i] || '';
      shenpan[i] = sshenpan[i] || '';
    }
  }

  // 计算击刑、入墓和刑加墓状态的辅助函数
  function calculateSpecialStates(gan: string, palaceIndex: number): { isJiXing: boolean; isRuMu: boolean; isXingJiaMu: boolean } {
    // 击刑规则映射表
    const jiXingRules: Record<string, number[]> = {
      '戊': [3],  // 戊在震三宫击刑
      '己': [2],  // 己在坤二宫击刑
      '庚': [8],  // 庚在艮八宫击刑
      '辛': [9],  // 辛在离九宫击刑
      '壬': [4],  // 壬在巽四宫击刑
      '癸': [4],  // 癸在巽四宫击刑
    };

    // 入墓规则映射表
    const ruMuRules: Record<string, number[]> = {
      '甲': [2],  // 甲在坤二宫入墓
      '乙': [6],  // 乙在乾六宫入墓
      '丙': [6],  // 丙在乾六宫入墓
      '丁': [8],  // 丁在艮八宫入墓
      '戊': [6],  // 戊在乾六宫入墓
      '己': [8],  // 己在艮八宫入墓
      '庚': [8],  // 庚在艮八宫入墓
      '辛': [4],  // 辛在巽四宫入墓
      '壬': [4],  // 壬在巽四宫入墓
      '癸': [2],  // 癸在坤二宫入墓
    };

    const isJiXing = jiXingRules[gan]?.includes(palaceIndex) || false;
    const isRuMu = ruMuRules[gan]?.includes(palaceIndex) || false;
    const isXingJiaMu = isJiXing && isRuMu;

    return { isJiXing, isRuMu, isXingJiaMu };
  }

  // 门破判断函数
  function isMenPo(men: string, palaceIndex: number): boolean {
    const menPoRules: Record<number, string[]> = {
      1: ['生', '死'],  // 坎宫
      2: ['伤', '杜'],  // 坤宫
      3: ['开', '惊'],  // 震宫
      4: ['开', '惊'],  // 巽宫
      6: ['景'],        // 乾宫
      7: ['景'],        // 兑宫
      8: ['伤', '杜'],  // 艮宫
      9: ['休'],        // 离宫
    };

    return menPoRules[palaceIndex]?.includes(men) || false;
  }

  // 应用门破标记到menpan数组
  function applyMenPoMarkers() {
    for (let i = 1; i < 10; i++) {
      const men = menpan[i] || '';
      const cleanMen = men.replace(/<[^>]*>/g, '').trim();

      if (cleanMen && isMenPo(cleanMen, i)) {
        menpan[i] = `<span style='color:#FF0000'>${cleanMen}</span>`;
      } else if (cleanMen) {
        menpan[i] = cleanMen;
      }
    }
  }

  // 转宫函数 - 严格按照参考文件算法实现
  function zhuanGong() {
    const ttg = tiangan[6] || '';
    const tdg = digan[6] || '';
    const tag = angan[6] || '';
    const tmp = menpan[6] || '';
    const txp = xinpan[6] || '';
    const tsp = shenpan[6] || '';
    const ttm = tianmen[6] || '';
    const tdh = dihu[6] || '';

    for (let i = 8; i > 1; i--) {
      const j = zhuan[i] || 0;
      const k = zhuan[i - 1] || 0;

      if (j >= 1 && j <= 9 && k >= 1 && k <= 9) {
        tiangan[j] = tiangan[k] || '';
        digan[j] = digan[k] || '';
        menpan[j] = menpan[k] || '';
        xinpan[j] = xinpan[k] || '';
        shenpan[j] = shenpan[k] || '';
        angan[j] = angan[k] || '';
        tianmen[j] = tianmen[k] || '';
        dihu[j] = dihu[k] || '';
      }
    }

    tiangan[1] = ttg;
    digan[1] = tdg;
    menpan[1] = tmp;
    xinpan[1] = txp;
    shenpan[1] = tsp;
    angan[1] = tag;
    tianmen[1] = ttm;
    dihu[1] = tdh;
  }

  // 批量转宫高级函数 - 返回每次转宫后的完整九宫格HTML
  function batchZhuanGongAdvanced(n: number) {
    const results = [];

    // 保存hCyl和YiMa，用于转宫后的九宫格生成
    const hCylForGrid = hCyl;
    const YiMaForGrid = YiMa;
    const zhi2gongForGrid = zhi2gong;

    // 保存原始状态 - 移除HTML标签，只保留纯文本
    const originalTiangan: string[] = [];
    const originalDigan: string[] = [];
    const originalAngan: string[] = [];
    const originalMenpan: string[] = [];
    const originalXinpan: string[] = [];
    const originalShenpan: string[] = [];
    const originalTianmen: string[] = [];
    const originalDihu: string[] = [];

    for (let j = 1; j < 10; j++) {
      originalTiangan[j] = String(tiangan[j] || '').replace(/<[^>]*>/g, '').trim();
      originalDigan[j] = String(digan[j] || '').replace(/<[^>]*>/g, '').trim();
      originalAngan[j] = String(angan[j] || '').replace(/<[^>]*>/g, '').trim();
      originalMenpan[j] = String(menpan[j] || '').replace(/<[^>]*>/g, '').trim();
      originalXinpan[j] = String(xinpan[j] || '').replace(/<[^>]*>/g, '').trim();
      originalShenpan[j] = String(shenpan[j] || '').replace(/<[^>]*>/g, '').trim();
      originalTianmen[j] = String(tianmen[j] || '').replace(/<[^>]*>/g, '').trim();
      originalDihu[j] = String(dihu[j] || '').replace(/<[^>]*>/g, '').trim();
    }

    for (let i = 1; i <= n; i++) {
      // 恢复到转宫前的状态再进行转宫
      if (i > 1) {
        for (let j = 1; j < 10; j++) {
          tiangan[j] = originalTiangan[j] || '';
          digan[j] = originalDigan[j] || '';
          angan[j] = originalAngan[j] || '';
          menpan[j] = originalMenpan[j] || '';
          xinpan[j] = originalXinpan[j] || '';
          shenpan[j] = originalShenpan[j] || '';
          tianmen[j] = originalTianmen[j] || '';
          dihu[j] = originalDihu[j] || '';
        }

        // 执行i次转宫
        for (let k = 0; k < i; k++) {
          zhuanGong();
        }
      } else {
        // 第一次直接转宫
        zhuanGong();
      }

      // 转宫后重新应用门破标记
      applyMenPoMarkers();

      // 生成完整的九宫格HTML（使用转宫后的数据）
      const htmlGrid = generateZhuanGongGridHtml(i);

      // 计算转宫后的各宫信息
      const gongDetailsAfterZhuan: Array<any> = [];
      const gongNames = ["巽宫", "离宫", "坤宫", "震宫", "中宫", "兑宫", "艮宫", "坎宫", "乾宫"];

      // 宫位索引映射：巽宫(4)、离宫(9)、坤宫(2)、震宫(3)、中宫(5)、兑宫(7)、艮宫(8)、坎宫(1)、乾宫(6)
      const gongIndexMapping = [4, 9, 2, 3, 5, 7, 8, 1, 6];

      // 从kong数组中提取空亡信息
      const kongwangInfo = [];
      for (let j = 1; j < 10; j++) {
        if (kong[j] && kong[j] !== '　') {
          kongwangInfo.push(j);
        }
      }

      // 从maw数组中提取马星信息
      const maxingInfo = [];
      for (let j = 0; j < 12; j++) {
        if (maw[j] && maw[j] !== '　') {
          const gongIndex = zhi2gongForGrid[j] || 0;
          if (gongIndex > 0) {
            maxingInfo.push(gongIndex);
          }
        }
      }

      for (let j = 0; j < 9; j++) {
        const actualIndex = gongIndexMapping[j] as number;
        const gongName = gongNames[j] as string;

        // 构建完整的宫位信息 - 严格按照你提供的格式：神盘 天盘 星盘 地盘 门盘 状态信息 暗干
        let gongInfo = "";

        // 分别获取各盘信息
        const shenInfo = (shenpan[actualIndex] && shenpan[actualIndex] !== 'undefined' && shenpan[actualIndex] !== undefined) ? shenpan[actualIndex] : '';
        const tianInfo = (tiangan[actualIndex] && tiangan[actualIndex] !== 'undefined' && tiangan[actualIndex] !== undefined) ? tiangan[actualIndex] : '';
        const xingInfo = (xinpan[actualIndex] && xinpan[actualIndex] !== 'undefined' && xinpan[actualIndex] !== undefined) ? xinpan[actualIndex] : '';
        const diInfo = (digan[actualIndex] && digan[actualIndex] !== 'undefined' && digan[actualIndex] !== undefined) ? digan[actualIndex] : '';
        const menInfo = (menpan[actualIndex] && menpan[actualIndex] !== 'undefined' && menpan[actualIndex] !== undefined) ? menpan[actualIndex] : '';

        // 移除HTML标签，只保留文本内容
        const cleanShenInfo = shenInfo.replace(/<[^>]*>/g, '').trim();
        const cleanTianInfo = tianInfo.replace(/<[^>]*>/g, '').trim();
        const cleanXingInfo = xingInfo.replace(/<[^>]*>/g, '').trim();
        const cleanDiInfo = diInfo.replace(/<[^>]*>/g, '').trim();
        const cleanMenInfo = menInfo.replace(/<[^>]*>/g, '').trim();

        // 构建基础宫位信息
        gongInfo = `${cleanShenInfo} ${cleanTianInfo} ${cleanXingInfo} ${cleanDiInfo} ${cleanMenInfo}`;

        // 特殊状态标记
        const specialStatus = [];

        // 空亡标记
        if (kongwangInfo.includes(actualIndex)) {
          specialStatus.push('空亡');
        }

        // 马星标记
        if (maxingInfo.includes(actualIndex)) {
          specialStatus.push('马星');
        }

        // 门破标记 - 使用isMenPo函数判断
        if (cleanMenInfo && isMenPo(cleanMenInfo, actualIndex)) {
          specialStatus.push('门破');
        }

        // 击刑和入墓标记 - 根据计算结果判断
        const zhuanGongJixingStatus: string[] = [];
        const zhuanGongRumuStatus: string[] = [];
        const zhuanGongXingjiamuStatus: string[] = [];

        // 计算天盘天干的特殊状态
        if (cleanTianInfo) {
          const tianGans = cleanTianInfo.split('');
          for (const gan of tianGans) {
            if (gan.match(/[甲乙丙丁戊己庚辛壬癸]/)) {
              const states = calculateSpecialStates(gan, actualIndex);
              if (states.isXingJiaMu) {
                // 如果是刑加墓，只添加刑加墓，不添加单独的击刑或入墓
                zhuanGongXingjiamuStatus.push(`${gan}刑加墓`);
              } else {
                // 如果不是刑加墓，再检查击刑和入墓
                if (states.isJiXing) {
                  zhuanGongJixingStatus.push(`${gan}击刑`);
                }
                if (states.isRuMu) {
                  zhuanGongRumuStatus.push(`${gan}入墓`);
                }
              }
            }
          }
        }

        // 计算地盘天干的特殊状态
        if (cleanDiInfo) {
          const diGans = cleanDiInfo.split('');
          for (const gan of diGans) {
            if (gan.match(/[甲乙丙丁戊己庚辛壬癸]/)) {
              const states = calculateSpecialStates(gan, actualIndex);
              if (states.isXingJiaMu && !zhuanGongXingjiamuStatus.some(item => item.includes(gan))) {
                // 如果是刑加墓，只添加刑加墓，不添加单独的击刑或入墓
                zhuanGongXingjiamuStatus.push(`${gan}刑加墓`);
              } else {
                // 如果不是刑加墓，再检查击刑和入墓
                if (states.isJiXing && !zhuanGongJixingStatus.some(item => item.includes(gan))) {
                  zhuanGongJixingStatus.push(`${gan}击刑`);
                }
                if (states.isRuMu && !zhuanGongRumuStatus.some(item => item.includes(gan))) {
                  zhuanGongRumuStatus.push(`${gan}入墓`);
                }
              }
            }
          }
        }

        // 添加暗干信息
        let anganInfo = '';
        if (angan[actualIndex] && angan[actualIndex] !== 'undefined' && angan[actualIndex] !== undefined && angan[actualIndex].trim() !== '') {
          const cleanAnGan = angan[actualIndex].replace(/[\u3000\s]/g, '').replace(/<[^>]*>/g, '');
          if (cleanAnGan && cleanAnGan !== 'undefined' && cleanAnGan !== '') {
            anganInfo = '暗干' + cleanAnGan;
          }
        }

        // 构建完整的宫位信息字符串，按照用户要求的格式
        const fullInfo = `${gongName}：${cleanShenInfo} ${cleanTianInfo} ${cleanXingInfo} ${cleanDiInfo} ${cleanMenInfo} ${specialStatus.join(' ')} ${zhuanGongJixingStatus.join(' ')} ${zhuanGongRumuStatus.join(' ')} ${zhuanGongXingjiamuStatus.join(' ')} ${anganInfo}`.trim();

        gongDetailsAfterZhuan.push({
          name: gongName,
          basicInfo: gongInfo.trim(),
          specialStatus: specialStatus,
          jixingStatus: zhuanGongJixingStatus,
          rumuStatus: zhuanGongRumuStatus,
          xingjiamuStatus: zhuanGongXingjiamuStatus,
          anganInfo: anganInfo,
          fullInfo: fullInfo
        });
      }

      // 生成转宫后的基础信息
      const zhuanGongBasicInfo = {
        title: '阴盘奇门',
        zhuanGongTitle: `顺转${i}宫`,
        date: `日期 ${year}年${month}月${day}日${hour}时${minute}分 (${lY}年${lM > 0 ? monthName[lM % 12] : '正'}月${cDay(lD)})`,
        solarTerms: `节气 ${solarTerms2}～${solarTerms1}`,
        type: `类型 时盘·${yy}遁${ju}局【月将${Zhi[11 - jiang]}】`,
        xunshou: `旬首 ${cyclical(xunshou)}`,
        zhifu: `值符 ${ZhiFu || ''}`,
        zhishi: `值使 ${ZhiShi || ''}`,
        maxing: `马星 ${Zhi[maxing || 0]}`,
        kongwang: `空亡 ${Zhi[xunkong1]}${Zhi[xunkong2]}`,
        siZhu: `四柱 ${cyclical(cY)} ${cyclical(cM)} ${cyclical(cD)} ${cyclical(hCyl)}`,
        zhuanGong: `顺转${i}宫`
      };

      results.push({
        turnNumber: i,
        htmlGrid: htmlGrid, // 新增：完整的九宫格HTML
        basicInfo: zhuanGongBasicInfo,
        gongDetails: gongDetailsAfterZhuan
      });
    }

    // 恢复到原始状态
    for (let j = 1; j < 10; j++) {
      tiangan[j] = originalTiangan[j] || '';
      digan[j] = originalDigan[j] || '';
      angan[j] = originalAngan[j] || '';
      menpan[j] = originalMenpan[j] || '';
      xinpan[j] = originalXinpan[j] || '';
      shenpan[j] = originalShenpan[j] || '';
      tianmen[j] = originalTianmen[j] || '';
      dihu[j] = originalDihu[j] || '';
    }

    return results;
  }

  // 生成九宫格HTML的辅助函数
  function generateQimenGridHtml(hCylValue: any, YiMaValue: any, zhi2gongValue: any): string {
    let qm = '<table class="qimen-table" style="border-collapse: collapse; text-align: center; width: 300px; height: 200px; margin: 0 auto; font-size: 11px; line-height: 1.0;">';

    // 第一行宫位
    qm += '<tr>';
    qm += generateGridCell(4, true, hCylValue, YiMaValue, zhi2gongValue);
    qm += generateGridCell(9, true, hCylValue, YiMaValue, zhi2gongValue);
    qm += generateGridCell(2, true, hCylValue, YiMaValue, zhi2gongValue);
    qm += '</tr>';

    // 中间行
    qm += '<tr>';
    qm += generateGridCell(3, true, hCylValue, YiMaValue, zhi2gongValue);
    qm += generateGridCell(5, false, hCylValue, YiMaValue, zhi2gongValue);
    qm += generateGridCell(7, true, hCylValue, YiMaValue, zhi2gongValue);
    qm += '</tr>';

    // 第三行宫位
    qm += '<tr>';
    qm += generateGridCell(8, true, hCylValue, YiMaValue, zhi2gongValue);
    qm += generateGridCell(1, true, hCylValue, YiMaValue, zhi2gongValue);
    qm += generateGridCell(6, true, hCylValue, YiMaValue, zhi2gongValue);
    qm += '</tr>';

    qm += '</table>';

    return qm;
  }

  // 生成转宫后的九宫格HTML
  function generateZhuanGongGridHtml(turnNumber: number): string {
    let qm = '<table class="qimen-table" style="border-collapse: collapse; text-align: center; width: 300px; height: 200px; margin: 0 auto; font-size: 10px; line-height: 1.0;">';

    // 第一行宫位
    qm += '<tr>';
    qm += generateZhuanGongGridCell(4, true, turnNumber);
    qm += generateZhuanGongGridCell(9, true, turnNumber);
    qm += generateZhuanGongGridCell(2, true, turnNumber);
    qm += '</tr>';

    // 中间行
    qm += '<tr>';
    qm += generateZhuanGongGridCell(3, true, turnNumber);
    qm += generateZhuanGongGridCell(5, false, turnNumber);
    qm += generateZhuanGongGridCell(7, true, turnNumber);
    qm += '</tr>';

    // 第三行宫位
    qm += '<tr>';
    qm += generateZhuanGongGridCell(8, true, turnNumber);
    qm += generateZhuanGongGridCell(1, true, turnNumber);
    qm += generateZhuanGongGridCell(6, true, turnNumber);
    qm += '</tr>';

    qm += '</table>';

    return qm;
  }

  // 生成转宫后的单个宫位HTML
  function generateZhuanGongGridCell(palaceIndex: number, isFullSize: boolean, turnNumber: number): string {
    const maxing = YiMa[parseInt(String(hCyl % 4))] || 0;
    const isMa = zhi2gong[maxing] === palaceIndex;
    const isKong = kong[palaceIndex] && kong[palaceIndex] !== '　';

    const width = isFullSize ? '100px' : '80px';
    const height = isFullSize ? '67px' : '35px';

    // 处理天盘
    let tianganHtml = tiangan[palaceIndex] || '';
    if (tianganHtml) {
      // 移除HTML标签，只保留文本内容
      const cleanTiangan = tianganHtml.replace(/<[^>]*>/g, '').trim();
      const tg1 = cleanTiangan.substring(0, 1);
      const tg2 = cleanTiangan.substring(1, 2);
      const mtg1 = tg1;
      const mtg2 = tg2;

      // 击刑规则映射表
      const jiXingRules: Record<string, number[]> = {
        '戊': [3],  // 戊在震三宫击刑
        '己': [2],  // 己在坤二宫击刑
        '庚': [8],  // 庚在艮八宫击刑
        '辛': [9],  // 辛在离九宫击刑
        '壬': [4],  // 壬在巽四宫击刑
        '癸': [4],  // 癸在巽四宫击刑
      };

      // 入墓规则映射表
      const ruMuRules: Record<string, number[]> = {
        '甲': [2],  // 甲在坤二宫入墓
        '乙': [6],  // 乙在乾六宫入墓
        '丙': [6],  // 丙在乾六宫入墓
        '丁': [8],  // 丁在艮八宫入墓
        '戊': [6],  // 戊在乾六宫入墓
        '己': [8],  // 己在艮八宫入墓
        '庚': [8],  // 庚在艮八宫入墓
        '辛': [4],  // 辛在巽四宫入墓
        '壬': [4],  // 壬在巽四宫入墓
        '癸': [2],  // 癸在坤二宫入墓
      };

      // 计算天盘第一字的特殊状态
      let tg1Html = tg1;
      if (tg1) {
        const isJiXing = jiXingRules[tg1]?.includes(palaceIndex) || false;
        const isRuMu = ruMuRules[tg1]?.includes(palaceIndex) || false;

        // 检查是否需要斜体
        let needItalic = false;
        if (tg1 === '戊' && palaceIndex === 3) needItalic = true;
        else if (tg1 === '己' && palaceIndex === 2) needItalic = true;
        else if (tg1 === '庚' && palaceIndex === 8) needItalic = true;
        else if (tg1 === '辛' && palaceIndex === 9) needItalic = true;
        else if ((tg1 === '壬' || tg1 === '癸') && palaceIndex === 4) needItalic = true;

        // 添加颜色标记
        if (isJiXing && isRuMu) {
          tg1Html = `<span style='color:#0000FF'>${tg1}</span>`;
        } else if (isRuMu) {
          tg1Html = `<span style='color:#F39B17'>${tg1}</span>`;
        } else if (isJiXing) {
          tg1Html = `<span style='color:#CF0FCF'>${tg1}</span>`;
        } else {
          tg1Html = tg1;
        }

        // 添加斜体（包裹在颜色标记外层）
        if (needItalic) {
          tg1Html = `<i>${tg1Html}</i>`;
        }
      }

      // 计算天盘第二字的特殊状态
      let tg2Html = tg2;
      if (tg2) {
        const isJiXing = jiXingRules[tg2]?.includes(palaceIndex) || false;
        const isRuMu = ruMuRules[tg2]?.includes(palaceIndex) || false;

        // 检查是否需要斜体
        let needItalic = false;
        if (tg2 === '戊' && palaceIndex === 3) needItalic = true;
        else if (tg2 === '己' && palaceIndex === 2) needItalic = true;
        else if (tg2 === '庚' && palaceIndex === 8) needItalic = true;
        else if (tg2 === '辛' && palaceIndex === 9) needItalic = true;
        else if ((tg2 === '壬' || tg2 === '癸') && palaceIndex === 4) needItalic = true;

        // 添加颜色标记
        if (isJiXing && isRuMu) {
          tg2Html = `<span style='color:#0000FF'>${tg2}</span>`;
        } else if (isRuMu) {
          tg2Html = `<span style='color:#F39B17'>${tg2}</span>`;
        } else if (isJiXing) {
          tg2Html = `<span style='color:#CF0FCF'>${tg2}</span>`;
        } else {
          tg2Html = tg2;
        }

        // 添加斜体（包裹在颜色标记外层）
        if (needItalic) {
          tg2Html = `<i>${tg2Html}</i>`;
        }
      }

      // 重新构建天盘HTML，确保不包含嵌套的HTML标签
      const newTianganHtml = tg1Html + tg2Html;

      // 添加长生状态
      if (showChangshengStatus) {
        let tianganWithChangsheng = '';
        for (const gan of cleanTiangan) {
          if (gan && gan !== ' ' && gan !== '　') {
            const changshengStatus = calculateChangshengStatus(gan, palaceIndex, true);
            // 查找该天干在HTML中的颜色标记
            let ganHtml = gan;
            if (tg1 === gan) {
              ganHtml = tg1Html;
            } else if (tg2 === gan) {
              ganHtml = tg2Html;
            }

            if (changshengStatus) {
              tianganWithChangsheng += `${ganHtml}[${changshengStatus}] `;
            } else {
              tianganWithChangsheng += ganHtml + ' ';
            }
          }
        }
        tianganHtml = tianganWithChangsheng.trim();
      } else {
        tianganHtml = newTianganHtml;
      }
    }

    // 处理地盘
    let diganHtml = digan[palaceIndex] || '';
    if (diganHtml) {
      // 移除HTML标签，只保留文本内容
      const cleanDigan = diganHtml.replace(/<[^>]*>/g, '').trim();
      const tg1 = cleanDigan.substring(0, 1);
      const tg2 = cleanDigan.substring(1, 2);

      // 击刑规则映射表
      const jiXingRules: Record<string, number[]> = {
        '戊': [3],  // 戊在震三宫击刑
        '己': [2],  // 己在坤二宫击刑
        '庚': [8],  // 庚在艮八宫击刑
        '辛': [9],  // 辛在离九宫击刑
        '壬': [4],  // 壬在巽四宫击刑
        '癸': [4],  // 癸在巽四宫击刑
      };

      // 入墓规则映射表
      const ruMuRules: Record<string, number[]> = {
        '甲': [2],  // 甲在坤二宫入墓
        '乙': [6],  // 乙在乾六宫入墓
        '丙': [6],  // 丙在乾六宫入墓
        '丁': [8],  // 丁在艮八宫入墓
        '戊': [6],  // 戊在乾六宫入墓
        '己': [8],  // 己在艮八宫入墓
        '庚': [8],  // 庚在艮八宫入墓
        '辛': [4],  // 辛在巽四宫入墓
        '壬': [4],  // 壬在巽四宫入墓
        '癸': [2],  // 癸在坤二宫入墓
      };

      // 计算地盘第一字的特殊状态
      let tg1Html = tg1;
      if (tg1) {
        const isJiXing = jiXingRules[tg1]?.includes(palaceIndex) || false;
        const isRuMu = ruMuRules[tg1]?.includes(palaceIndex) || false;

        // 检查是否需要斜体
        let needItalic = false;
        if (tg1 === '戊' && palaceIndex === 3) needItalic = true;
        else if (tg1 === '己' && palaceIndex === 2) needItalic = true;
        else if (tg1 === '庚' && palaceIndex === 8) needItalic = true;
        else if (tg1 === '辛' && palaceIndex === 9) needItalic = true;
        else if ((tg1 === '壬' || tg1 === '癸') && palaceIndex === 4) needItalic = true;

        // 添加颜色标记
        if (isJiXing && isRuMu) {
          tg1Html = `<span style='color:#0000FF'>${tg1}</span>`;
        } else if (isRuMu) {
          tg1Html = `<span style='color:#F39B17'>${tg1}</span>`;
        } else if (isJiXing) {
          tg1Html = `<span style='color:#CF0FCF'>${tg1}</span>`;
        } else {
          tg1Html = tg1;
        }

        // 添加斜体（包裹在颜色标记外层）
        if (needItalic) {
          tg1Html = `<i>${tg1Html}</i>`;
        }
      }

      // 计算地盘第二字的特殊状态
      let tg2Html = tg2;
      if (tg2) {
        const isJiXing = jiXingRules[tg2]?.includes(palaceIndex) || false;
        const isRuMu = ruMuRules[tg2]?.includes(palaceIndex) || false;

        // 检查是否需要斜体
        let needItalic = false;
        if (tg2 === '戊' && palaceIndex === 3) needItalic = true;
        else if (tg2 === '己' && palaceIndex === 2) needItalic = true;
        else if (tg2 === '庚' && palaceIndex === 8) needItalic = true;
        else if (tg2 === '辛' && palaceIndex === 9) needItalic = true;
        else if ((tg2 === '壬' || tg2 === '癸') && palaceIndex === 4) needItalic = true;

        // 添加颜色标记
        if (isJiXing && isRuMu) {
          tg2Html = `<span style='color:#0000FF'>${tg2}</span>`;
        } else if (isRuMu) {
          tg2Html = `<span style='color:#F39B17'>${tg2}</span>`;
        } else if (isJiXing) {
          tg2Html = `<span style='color:#CF0FCF'>${tg2}</span>`;
        } else {
          tg2Html = tg2;
        }

        // 添加斜体（包裹在颜色标记外层）
        if (needItalic) {
          tg2Html = `<i>${tg2Html}</i>`;
        }
      }

      // 重新构建地盘HTML，确保不包含嵌套的HTML标签
      const newDiganHtml = tg1Html + tg2Html;

      // 添加长生状态
      if (showChangshengStatus) {
        let diganWithChangsheng = '';
        for (const gan of cleanDigan) {
          if (gan && gan !== ' ' && gan !== '　') {
            const changshengStatus = calculateChangshengStatus(gan, palaceIndex, true);
            // 查找该天干在HTML中的颜色标记
            let ganHtml = gan;
            if (tg1 === gan) {
              ganHtml = tg1Html;
            } else if (tg2 === gan) {
              ganHtml = tg2Html;
            }

            if (changshengStatus) {
              diganWithChangsheng += `${ganHtml}[${changshengStatus}] `;
            } else {
              diganWithChangsheng += ganHtml + ' ';
            }
          }
        }
        diganHtml = diganWithChangsheng.trim();
      } else {
        diganHtml = newDiganHtml;
      }
    }

    // 移星换斗 处理门盘
    const menpanHtml = menpan[palaceIndex] || '';
    // 门破标记已经在applyMenPoMarkers()中处理，直接使用menpan数组中的值
    // 不需要在这里重复处理

    let cellHtml = '<td style="border: 1px solid black; padding: 1px 2px; width: ' + width + '; height: ' + height + '; position: relative; background-color: #f8f5f0;">';

    // 马星 + 空亡（合并到一个div，无马星空亡填补位置）
    cellHtml += '<div style="position: absolute; top: 2px; right: 0; font-size: 12px;">' + (isMa ? '<span style="color:red">马</span>' : '') + (isKong ? kong[palaceIndex] : '') + '</div>';

    // 神盘
    cellHtml += '<div style="position: absolute; top: 2px; left: 2px; font-size: 12px;">' + (shenpan[palaceIndex] || '') + '</div>';

    // 天盘 + 星盘
    cellHtml += '<div style="position: absolute; top: 25px; left: 2px; font-size: 10px;">' + (tianganHtml || '') + ' ' + (xinpan[palaceIndex] || '') + '</div>';

    // 地盘 + 门盘
    cellHtml += '<div style="position: absolute; top: 42px; left: 2px; font-size: 10px;">' + (diganHtml || '') + ' ' + (menpanHtml || '') + '</div>';

    // 暗干（显示在底部右侧）
    let anganInfo = '';
    const cleanAnGan = angan[palaceIndex]?.replace(/[\u3000\s]/g, '') || '';
    if (cleanAnGan && cleanAnGan !== 'undefined' && cleanAnGan !== '') {
      const matches = cleanAnGan.match(/([甲乙丙丁戊己庚辛壬癸])/g);
      if (matches && matches.length > 0) {
        anganInfo = matches.join('');
      }
    }
    if (anganInfo) {
      cellHtml += '<div style="position: absolute; bottom: 0; right: 0; font-size: 12px; color: #888888;">' + anganInfo + '</div>';
    }

    // 地支显示（中宫无地支）
    const dizhiTextZ = palaceDizhi[palaceIndex] || '';
    if (dizhiTextZ) {
      cellHtml += '<div style="position: absolute; bottom: 0; left: 0; right: 0; text-align: center; font-size: 11px; color: #bbbbbb;">' + dizhiTextZ + '</div>';
    }

    cellHtml += '</td>';
    return cellHtml;
  }

  // 生成单个宫位的HTML
  function generateGridCell(palaceIndex: number, isFullSize: boolean, hCylValue: any, YiMaValue: any, zhi2gongValue: any): string {
    const maxing = YiMaValue[parseInt(String(hCylValue % 4))] || 0;
    const isMa = zhi2gongValue[maxing] === palaceIndex;
    const isKong = kong[palaceIndex] && kong[palaceIndex] !== '　';

    const width = isFullSize ? '100px' : '80px';
    const height = isFullSize ? '67px' : '35px';
    const fontSize = isFullSize ? '12px' : '10px';
    const positionStyle = isFullSize ?
      `position: absolute; top: ${isFullSize ? '10px' : '5px'}; left: 4px; font-size: ${fontSize};` :
      `position: absolute; margin-top: -0.3em; margin-left: -0.1em;`;

    let cellHtml = '<td style="border: 1px solid black; padding: 1px 2px; width: ' + width + '; height: ' + height + '; position: relative; background-color: #f8f5f0;">';

    // 马星 + 空亡（合并到一个div，无马星空亡填补位置）
    cellHtml += '<div style="position: absolute; top: 2px; right: 0; font-size: 12px;">' + (isMa ? '<span style="color:red">马</span>' : '') + (isKong ? kong[palaceIndex] : '') + '</div>';

    // 神盘
    cellHtml += '<div style="position: absolute; top: 2px; left: 2px; font-size: 14px;">' + (shenpan[palaceIndex] || '') + '</div>';

    // 天盘 + 星盘（带长生状态）
    const tianGanWithChangsheng = getTianGanWithChangsheng(tiangan[palaceIndex], palaceIndex);
    cellHtml += '<div style="position: absolute; top: 25px; left: 2px; font-size: 11px;">' + (tianGanWithChangsheng || '') + ' ' + (xinpan[palaceIndex] || '') + '</div>';

    // 地盘 + 门盘（合并在一行，带长生状态）
    const diGanWithChangsheng = getTianGanWithChangsheng(digan[palaceIndex], palaceIndex);
    cellHtml += '<div style="position: absolute; top: 42px; left: 2px; font-size: 11px;">' + (diGanWithChangsheng || '') + ' ' + (menpan[palaceIndex] || '') + '</div>';

    // 暗干（显示在底部右侧）
    let anganInfo = '';
    const cleanAnGan = angan[palaceIndex]?.replace(/[\u3000\s]/g, '') || '';
    if (cleanAnGan && cleanAnGan !== 'undefined' && cleanAnGan !== '') {
      // 提取所有天干字符，支持多个天干
      const matches = cleanAnGan.match(/([甲乙丙丁戊己庚辛壬癸])/g);
      if (matches && matches.length > 0) {
        anganInfo = matches.join(''); // 显示所有天干，不显示"暗干:"前缀
      }
    }
    if (anganInfo) {
      cellHtml += '<div style="position: absolute; bottom: 0; right: 0; font-size: 12px; color: #888888;">' + anganInfo + '</div>';
    }

    cellHtml += '</td>';

    return cellHtml;
  }



  // 构建各宫详细信息数组 - 严格按照你提供的格式
  const gongDetails: Array<any> = [];
  // 宫位顺序：巽宫、离宫、坤宫、震宫、中宫、兑宫、艮宫、坎宫、乾宫
  const gongNames = ["巽宫", "离宫", "坤宫", "震宫", "中宫", "兑宫", "艮宫", "坎宫", "乾宫"];

  // 宫位索引映射：巽宫(4)、离宫(9)、坤宫(2)、震宫(3)、中宫(5)、兑宫(7)、艮宫(8)、坎宫(1)、乾宫(6)
  const gongIndexMapping = [4, 9, 2, 3, 5, 7, 8, 1, 6];

  // 从kong数组中提取空亡信息
  const kongwangInfo = [];
  for (let i = 1; i < 10; i++) {
    if (kong[i] && kong[i] !== '　') {
      kongwangInfo.push(i);
    }
  }

  // 从maw数组中提取马星信息
  const maxingInfo = [];
  for (let i = 0; i < 12; i++) {
    if (maw[i] && maw[i] !== '　') {
      const gongIndex = zhi2gong[i] || 0;
      if (gongIndex > 0) {
        maxingInfo.push(gongIndex);
      }
    }
  }

  for (let i = 0; i < 9; i++) {
    const actualIndex = gongIndexMapping[i] as number;
    const gongName = gongNames[i] as string;

    // 构建完整的宫位信息 - 严格按照你提供的格式：神盘 天盘 星盘 地盘 门盘 状态信息 暗干
    let gongInfo = "";

    // 分别获取各盘信息（保留颜色标记）
    const shenInfo = (shenpan[actualIndex] && shenpan[actualIndex] !== 'undefined' && shenpan[actualIndex] !== undefined) ? shenpan[actualIndex] : '';
    const tianInfo = (tiangan[actualIndex] && tiangan[actualIndex] !== 'undefined' && tiangan[actualIndex] !== undefined) ? tiangan[actualIndex] : '';
    const xingInfo = (xinpan[actualIndex] && xinpan[actualIndex] !== 'undefined' && xinpan[actualIndex] !== undefined) ? xinpan[actualIndex] : '';
    const diInfo = (digan[actualIndex] && digan[actualIndex] !== 'undefined' && digan[actualIndex] !== undefined) ? digan[actualIndex] : '';
    const menInfo = (menpan[actualIndex] && menpan[actualIndex] !== 'undefined' && menpan[actualIndex] !== undefined) ? menpan[actualIndex] : '';

    // 构建包含各盘信息的结构化字符串，用空格分隔
    // 移除所有HTML标签，只保留纯文本
    const cleanedShenInfo = shenInfo.replace(/<[^>]*>/g, '').trim();
    const cleanedTianInfo = tianInfo.replace(/<[^>]*>/g, '').trim();
    const cleanedXingInfo = xingInfo.replace(/<[^>]*>/g, '').trim();
    const cleanedDiInfo = diInfo.replace(/<[^>]*>/g, '').trim();
    const cleanedMenInfo = menInfo.replace(/<[^>]*>/g, '').trim();

    gongInfo = `${cleanedShenInfo} ${cleanedTianInfo} ${cleanedXingInfo} ${cleanedDiInfo} ${cleanedMenInfo}`.trim();

    // 特殊状态标记 - 从九宫格显示中提取，而不是重新计算
    const specialStatus = [];

    // 空亡标记（从九宫格右上角显示的○符号判断）
    if (kongwangInfo.includes(actualIndex)) {
      specialStatus.push('空亡');
    }

    // 马星标记（从九宫格右上角显示的马字判断）
    if (maxingInfo.includes(actualIndex)) {
      specialStatus.push('马星');
    }

    // 门破标记 - 使用isMenPo函数判断
    const cleanMenInfo = menInfo.replace(/<[^>]*>/g, '').trim();
    if (cleanMenInfo && isMenPo(cleanMenInfo, actualIndex)) {
      specialStatus.push('门破');
    }

    // 击刑和入墓标记 - 基于算法计算，支持多个天干
    const originalJixingStatus: string[] = [];
    const originalRumuStatus: string[] = [];
    const originalXingjiamuStatus: string[] = [];

    // 处理天盘天干的特殊状态
    if (cleanedTianInfo) {
      // 分割多个天干（如"丙己"）
      const tianGans = cleanedTianInfo.split('');
      for (const gan of tianGans) {
        if (gan.match(/[甲乙丙丁戊己庚辛壬癸]/)) {
          // 计算每个天干的特殊状态
          const states = calculateSpecialStates(gan, actualIndex);
          if (states.isXingJiaMu) {
            if (!originalXingjiamuStatus.some(item => item.includes(gan))) {
              originalXingjiamuStatus.push(`${gan}刑加墓`);
            }
          } else if (states.isRuMu) {
            if (!originalRumuStatus.some(item => item.includes(gan))) {
              originalRumuStatus.push(`${gan}入墓`);
            }
          } else if (states.isJiXing) {
            if (!originalJixingStatus.some(item => item.includes(gan))) {
              originalJixingStatus.push(`${gan}击刑`);
            }
          }
        }
      }
    }

    // 处理地盘天干的特殊状态
    if (cleanedDiInfo) {
      // 提取所有天干（排除地支）
      const diGans = cleanedDiInfo.match(/[甲乙丙丁戊己庚辛壬癸]/g) || [];
      for (const gan of diGans) {
        if (gan.match(/[甲乙丙丁戊己庚辛壬癸]/)) {
          // 计算每个天干的特殊状态
          const states = calculateSpecialStates(gan, actualIndex);
          if (states.isXingJiaMu) {
            if (!originalXingjiamuStatus.some(item => item.includes(gan))) {
              originalXingjiamuStatus.push(`${gan}刑加墓`);
            }
          } else if (states.isRuMu) {
            if (!originalRumuStatus.some(item => item.includes(gan))) {
              originalRumuStatus.push(`${gan}入墓`);
            }
          } else if (states.isJiXing) {
            if (!originalJixingStatus.some(item => item.includes(gan))) {
              originalJixingStatus.push(`${gan}击刑`);
            }
          }
        }
      }
    }

    // 添加暗干信息（从九宫格右下角提取）
    let anganInfo = '';
    if (angan[actualIndex] && angan[actualIndex] !== 'undefined' && angan[actualIndex] !== undefined && angan[actualIndex].trim() !== '') {
      const cleanAnGan = angan[actualIndex].replace(/[\u3000\s]/g, '').replace(/<[^>]*>/g, '');
      if (cleanAnGan && cleanAnGan !== 'undefined' && cleanAnGan !== '') {
        anganInfo = '暗干' + cleanAnGan;
      }
    }

    // 定义天门地户信息变量
    let tianMenInfo: string = String(tianmen[actualIndex] ?? '');
    let diHuInfo: string = String(dihu[actualIndex] ?? '');

    // 如果开启了天门地户显示，添加天门地户信息到暗干后面
    if (showTianDiHu) {
      if (tianMenInfo || diHuInfo) {
        // 清理HTML标签后再添加
        tianMenInfo = stripAllHtmlTags(tianMenInfo);
        diHuInfo = stripAllHtmlTags(diHuInfo);

        // 将天门地户信息附加到暗干后面
        if (anganInfo) {
          anganInfo += ' ' + tianMenInfo + diHuInfo;
        } else {
          anganInfo = '暗干 ' + tianMenInfo + diHuInfo;
        }
      }
    }

      // 构建完整的宫位信息字符串
    let fullInfo = `${gongName}：`;

    // 添加神信息
    if (cleanedShenInfo) {
      fullInfo += `${cleanedShenInfo} `;
    }

    // 处理天盘天干，添加长生状态
    if (cleanedTianInfo) {
      // 提取天盘天干（所有天干字符）
      const tianGanMatches = cleanedTianInfo.match(/[甲乙丙丁戊己庚辛壬癸]+/g);

      // 显示的各宫详细信息 显示天盘天干（带长生状态）
      if (tianGanMatches && tianGanMatches.length > 0) {
        const tianGans = tianGanMatches[0];
        if (showChangshengStatus) {
          // 对每个天干计算长生状态
          for (const gan of tianGans) {
            const changshengStatus = calculateChangshengStatus(gan, actualIndex, yy === "阳");
            if (changshengStatus) {
              fullInfo += `${gan}[${changshengStatus}]`;
            } else {
              fullInfo += `${gan}`;
            }
          }
          fullInfo += ` `;
        } else {
          // 直接显示所有天干
          fullInfo += `${tianGans} `;
        }
      }
    }

    // 添加其他信息
    fullInfo += `${cleanedXingInfo} `;

    // 处理地盘天干，添加长生状态
    if (cleanedDiInfo) {
      // 提取地盘天干（所有天干字符）和地支
      const diGanMatches = cleanedDiInfo.match(/[甲乙丙丁戊己庚辛壬癸]+/g);
      const diZhiMatch = cleanedDiInfo.match(/[子丑寅卯辰巳午未申酉戌亥]/);

      // 显示地盘天干（带长生状态）
      if (diGanMatches && diGanMatches.length > 0) {
        const diGans = diGanMatches[0];
        if (showChangshengStatus) {
          // 对每个天干计算长生状态
          for (const gan of diGans) {
            const changshengStatus = calculateChangshengStatus(gan, actualIndex, yy === "阳");
            if (changshengStatus) {
              fullInfo += `${gan}[${changshengStatus}]`;
            } else {
              fullInfo += `${gan}`;
            }
          }
          fullInfo += ` `;
        } else {
          // 直接显示所有天干
          fullInfo += `${diGans} `;
        }
      }

      // 显示地盘地支
      if (diZhiMatch) {
        fullInfo += `${diZhiMatch[0]} `;
      }
    }

    // 合并状态时，确保刑加墓优先级最高，避免重复显示
    const finalStatus: string[] = [];
    const processedGans = new Set<string>();

    // 1. 先添加刑加墓状态
    for (const status of originalXingjiamuStatus) {
      finalStatus.push(status);
      // 提取天干（例如从"己刑加墓"中提取"己"）
      const match = status.match(/[甲乙丙丁戊己庚辛壬癸]/);
      if (match) {
        const gan = match[0];
        processedGans.add(gan);
      }
    }

    // 2. 再添加击刑状态（排除已经处理过的天干）
    for (const status of originalJixingStatus) {
      const match = status.match(/[甲乙丙丁戊己庚辛壬癸]/);
      if (match) {
        const gan = match[0];
        if (!processedGans.has(gan)) {
          finalStatus.push(status);
          processedGans.add(gan);
        }
      }
    }

    // 3. 再添加入墓状态（排除已经处理过的天干）
    for (const status of originalRumuStatus) {
      const match = status.match(/[甲乙丙丁戊己庚辛壬癸]/);
      if (match) {
        const gan = match[0];
        if (!processedGans.has(gan)) {
          finalStatus.push(status);
          processedGans.add(gan);
        }
      }
    }

    // 4. 最后添加其他特殊状态
    for (const status of specialStatus) {
      finalStatus.push(status);
    }

    fullInfo += `${cleanedMenInfo} ${finalStatus.join(' ')} ${anganInfo}`.trim();

    gongDetails.push({
      name: gongName,
      basicInfo: gongInfo.trim(),
      specialStatus: specialStatus,
      jixingStatus: originalJixingStatus,
      rumuStatus: originalRumuStatus,
      xingjiamuStatus: originalXingjiamuStatus,
      anganInfo: anganInfo,
      tianMenInfo: tianMenInfo,
      diHuInfo: diHuInfo,
      fullInfo: fullInfo
    });
  }

  // 按照时盘数据格式输出详细信息
  s += `<br>`;
  // s = `<div style="font-family: Arial, sans-serif; font-size: 14px;">`;

  // s += `<strong>基础信息</strong><br>`;
  // s += `<br>`;
  // s += `阴盘奇门<br>`;
  // s += `事项<br>`;
  // 使用真实的农历日期
  // const lunarDateString = `${lY}年${lM > 0 ? monthName[lM % 12] : '正'}月${cDay(lD)}`;
  // s += `日期 ${year}年${month}月${day}日${hour}时${minute}分 (${lunarDateString})<br>`;
  // s += `节气 ${solarTerms2}～${solarTerms1}<br>`;
  // s += `类型 时盘·${yy}遁${ju}局【月将${Zhi[11 - jiang]}】<br>`;
  // s += `旬首 ${cyclical(xunshou)}<br>`;
  // s += `值符 ${ZhiFu || ''}<br>`;
  // s += `值使 ${ZhiShi || ''}<br>`;
  // s += `马星 ${Zhi[maxing || 0]}<br>`;
  // s += `空亡 ${Zhi[xunkong1]}${Zhi[xunkong2]}<br>`;
  // s += `四柱 ${cyclical(cY)} ${cyclical(cM)} ${cyclical(cD)} ${cyclical(hCyl)}<br>`;
  // s += `<br>`;

  // 使用gongDetails数组生成HTML显示 - 严格按照你提供的格式
  // s += '<strong>各宫信息</strong><br><br>';
  // s += '<strong>宫名:  八神 天盘干[状态] 九星 地盘干[状态] 八门 特殊状态 暗干</strong><br>';
  // for (let i = 0; i < gongDetails.length; i++) {
  //   const gongDetail = gongDetails[i];
  //   if (!gongDetail) continue;

  //   if (gongDetail.name === '中宫') {
  //     s += '中宫：<br>';
  //     continue;
  //   }

  //   s += gongDetail.fullInfo + '<br>';
  // }



  // 绘制排盘函数 - 对应js版的DrawPaipan函数
  // function drawPaipan(showTianDiHuParam: boolean = true) {
  //   // 检测入墓击刑
  //   const tg1: (string | undefined)[] = new Array(10).fill("");
  //   const tg2: (string | undefined)[] = new Array(10).fill("");
  //   const mtg1: (string | undefined)[] = new Array(10).fill("");
  //   const mtg2: (string | undefined)[] = new Array(10).fill("");

  //   tiangan[5] = "";

  //   for (let i = 1; i < 10; i++) {
  //     const tian = tiangan[i] || "";
  //     tg1[i] = tian.substring(0, 1);
  //     tg2[i] = tian.substring(1, 2);
  //     mtg1[i] = tg1[i];
  //     mtg2[i] = tg2[i];
  //   }

  //   // 天盘干特殊标记
  //   if (tg1[3] === "戊") tg1[3] = "<i>" + tg1[3] + "</i>";
  //   if (tg1[2] === "己") tg1[2] = "<i>" + tg1[2] + "</i>";
  //   if (tg1[8] === "庚") tg1[8] = "<i>" + tg1[8] + "</i>";
  //   if (tg1[9] === "辛") tg1[9] = "<i>" + tg1[9] + "</i>";
  //   if (tg1[4] === "壬") tg1[4] = "<i>" + tg1[4] + "</i>";
  //   if (tg1[4] === "癸") tg1[4] = "<i>" + tg1[4] + "</i>";
  //   if (tg2[3] === "戊") tg2[3] = "<i>" + tg2[3] + "</i>";
  //   if (tg2[2] === "己") tg2[2] = "<i>" + tg2[2] + "</i>";
  //   if (tg2[8] === "庚") tg2[8] = "<i>" + tg2[8] + "</i>";
  //   if (tg2[9] === "辛") tg2[9] = "<i>" + tg2[9] + "</i>";
  //   if (tg2[4] === "壬") tg2[4] = "<i>" + tg2[4] + "</i>";
  //   if (tg2[4] === "癸") tg2[4] = "<i>" + tg2[4] + "</i>";

  //   // 天盘干入墓标记
  //   if (mtg1[2] === "癸")   tg1[2] = "<span style='color:#FF0000'>" + (tg1[2] || "") + "</span>";
  //   if (mtg1[6] === "戊" || mtg1[6] === "丙" || mtg1[6] === "乙")
  //     tg1[6] = "<span style='color:#FF0000'>" + (tg1[6] || "") + "</span>";
  //   if (mtg1[8] === "庚" || mtg1[8] === "丁" || mtg1[8] === "己")
  //     tg1[8] = "<span style='color:#FF0000'>" + (tg1[8] || "") + "</span>";
  //   if (mtg1[4] === "辛" || mtg1[4] === "壬")
  //     tg1[4] = "<span style='color:#FF0000'>" + (tg1[4] || "") + "</span>";
  //   if (mtg2[2] === "癸")  tg2[2] = "<span style='color:#FF0000'>" + (tg2[2] || "") + "</span>";
  //   if (mtg2[6] === "戊" || mtg2[6] === "丙" || mtg2[6] === "乙")
  //     tg2[6] = "<span style='color:#FF0000'>" + (tg2[6] || "") + "</span>";
  //   if (mtg2[8] === "庚" || mtg2[8] === "丁" || mtg2[8] === "己")
  //     tg2[8] = "<span style='color:#FF0000'>" + (tg2[8] || "") + "</span>";
  //   if (mtg2[4] === "辛" || mtg2[4] === "壬")
  //     tg2[4] = "<span style='color:#FF0000'>" + (tg2[4] || "") + "</span>";

  //   // 旬首击刑标记
  //   if (mtg1[2] === Gan[dg])
  //     tg1[2] = "<span style='color:#FF0000'>" + (tg1[2] || "") + "</span>";
  //   if (mtg2[2] === Gan[dg])
  //     tg2[2] = "<span style='color:#FF0000'>" + (tg2[2] || "") + "</span>";

  //   for (let i = 1; i < 10; i++) {
  //     tiangan[i] = (tg1[i] || "") + (tg2[i] || "");
  //   }

  //   // 地盘干特殊标记
  //   digan[5] = "";

  //   for (let i = 1; i < 10; i++) {
  //     const di = digan[i] || "";
  //     tg1[i] = di.substring(0, 1);
  //     tg2[i] = di.substring(1, 2);
  //     mtg1[i] = tg1[i];
  //     mtg2[i] = tg2[i];
  //   }

  //   // 地盘干特殊标记
  //   if (tg1[3] === "戊") tg1[3] = "<i>" + tg1[3] + "</i>";
  //   if (tg1[2] === "己") tg1[2] = "<i>" + tg1[2] + "</i>";
  //   if (tg1[8] === "庚") tg1[8] = "<i>" + tg1[8] + "</i>";
  //   if (tg1[9] === "辛") tg1[9] = "<i>" + tg1[9] + "</i>";
  //   if (tg1[4] === "壬") tg1[4] = "<i>" + tg1[4] + "</i>";
  //   if (tg1[4] === "癸") tg1[4] = "<i>" + tg1[4] + "</i>";
  //   if (tg2[3] === "戊") tg2[3] = "<i>" + tg2[3] + "</i>";
  //   if (tg2[2] === "己") tg2[2] = "<i>" + tg2[2] + "</i>";
  //   if (tg2[8] === "庚") tg2[8] = "<i>" + tg2[8] + "</i>";
  //   if (tg2[9] === "辛") tg2[9] = "<i>" + tg2[9] + "</i>";
  //   if (tg2[4] === "壬") tg2[4] = "<i>" + tg2[4] + "</i>";
  //   if (tg2[4] === "癸") tg2[4] = "<i>" + tg2[4] + "</i>";

  //   // 地盘干入墓标记
  //   if (mtg1[2] === "癸")   tg1[2] = "<span style='color:#FF0000'>" + (tg1[2] || "") + "</span>";
  //   if (mtg1[6] === "戊" || mtg1[6] === "丙" || mtg1[6] === "乙")
  //     tg1[6] = "<span style='color:#FF0000'>" + (tg1[6] || "") + "</span>";
  //   if (mtg1[8] === "庚" || mtg1[8] === "丁" || mtg1[8] === "己")
  //     tg1[8] = "<span style='color:#FF0000'>" + (tg1[8] || "") + "</span>";
  //   if (mtg1[4] === "辛" || mtg1[4] === "壬")
  //     tg1[4] = "<span style='color:#FF0000'>" + (tg1[4] || "") + "</span>";
  //   if (mtg2[2] === "癸")  tg2[2] = "<span style='color:#FF0000'>" + (tg2[2] || "") + "</span>";
  //   if (mtg2[6] === "戊" || mtg2[6] === "丙" || mtg2[6] === "乙")
  //     tg2[6] = "<span style='color:#FF0000'>" + (tg2[6] || "") + "</span>";
  //   if (mtg2[8] === "庚" || mtg2[8] === "丁" || mtg2[8] === "己")
  //     tg2[8] = "<span style='color:#FF0000'>" + (tg2[8] || "") + "</span>";
  //   if (mtg2[4] === "辛" || mtg2[4] === "壬")
  //     tg2[4] = "<span style='color:#FF0000'>" + (tg2[4] || "") + "</span>";

  //   // 地盘旬首击刑标记
  //   if (mtg1[2] === Gan[dg])
  //     tg1[2] = "<span style='color:#FF0000'>" + (tg1[2] || "") + "</span>";
  //   if (mtg2[2] === Gan[dg])
  //     tg2[2] = "<span style='color:#FF0000'>" + (tg2[2] || "") + "</span>";

  //   for (let i = 1; i < 10; i++) {
  //     digan[i] = (tg1[i] || "") + (tg2[i] || "");
  //   }

  //   // 门迫标记
  //   if (menpan[1] === "生" || menpan[1] === "死") menpan[1] = "<i><span style='color:#FF0000'>" + (menpan[1] || "") + "</span></i>";
  //   if (menpan[2] === "伤" || menpan[2] === "杜")  menpan[2] = "<i><span style='color:#FF0000'>" + (menpan[2] || "") + "</span></i>";
  //   if (menpan[3] === "开" || menpan[3] === "惊")  menpan[3] = "<i><span style='color:#FF0000'>" + (menpan[3] || "") + "</span></i>";
  //   if (menpan[4] === "开" || menpan[4] === "惊")  menpan[4] = "<i><span style='color:#FF0000'>" + (menpan[4] || "") + "</span></i>";
  //   if (menpan[6] === "景")  menpan[6] = "<i><span style='color:#FF0000'>" + (menpan[6] || "") + "</span></i>";
  //   if (menpan[7] === "景")  menpan[7] = "<i><span style='color:#FF0000'>" + (menpan[7] || "") + "</span></i>";
  //   if (menpan[8] === "伤" || menpan[8] === "杜")  menpan[8] = "<i><span style='color:#FF0000'>" + (menpan[8] || "") + "</span></i>";
  //   if (menpan[9] === "休")  menpan[9] = "<i><span style='color:#FF0000'>" + (menpan[9] || "") + "</span></i>";

  //   // 构建排盘输出
  //   let qm = "<br><br>";

  //   // 初始化洛书数组
  //   const heluoLocal: string[] = new Array(10).fill("　");

  //   // 处理暗干格式
  //   if (angan[2] && (angan[2] as string).substring(1, 2) === "　") angan[2] = "　" + (angan[2] as string).substring(0, 1);
  //   if (angan[7] && (angan[7] as string).substring(1, 7) === "　") angan[7] = "　" + (angan[7] as string).substring(0, 1);
  //   if (angan[6] && (angan[6] as string).substring(1, 6) === "　") angan[6] = "　" + (angan[6] as string).substring(0, 1);

  //   // 根据是否显示天门地户来构建排盘
  //   if (!showTianDiHuParam) {
  //     // 不显示天门地户的传统排盘
  //     qm += "<br><br>";
  //     qm += "　" + String(maw[5] || "") + "　　　　　　　" + String(angan[9] || "") + "　　　　　　　" + String(maw[8] || "") + "<br>";
  //     qm += "　　┌────┬────┬────┐<br>";
  //     qm += "　　│" + String(shenpan[4] || "") + "　" + String(kong[4] || "") + String(heluoLocal[4] || "") + "│" + String(shenpan[9] || "") + "　" + String(kong[9] || "") + String(heluoLocal[9] || "") + "│" + String(shenpan[2] || "") + "　" + String(kong[2] || "") + String(heluoLocal[2] || "") + "│<br>";
  //     qm += String(angan[4] || "") + "│" + String(tiangan[4] || "") + "　" + String(xinpan[4] || "") + "│" + String(tiangan[9] || "") + "　" + String(xinpan[9] || "") + "│" + String(tiangan[2] || "") + "　" + String(xinpan[2] || "") + "│" + String(angan[2] || "") + "<br>";
  //     qm += "　　│" + String(digan[4] || "") + "　" + String(menpan[4] || "") + "│" + String(digan[9] || "") + "　" + String(menpan[9] || "") + "│" + String(digan[2] || "") + "　" + String(menpan[2] || "") + "│<br>";
  //     qm += "　　├────┼────┼────┤<br>";
  //     qm += "　　│" + String(shenpan[3] || "") + "　" + String(kong[3] || "") + String(heluoLocal[3] || "") + "│　　　　│" + String(shenpan[7] || "") + "　" + String(kong[7] || "") + String(heluoLocal[7] || "") + "│<br>";
  //     qm += String(angan[3] || "") + "│" + String(tiangan[3] || "") + "　" + String(xinpan[3] || "") + "│　　　　│" + String(tiangan[7] || "") + "　" + String(xinpan[7] || "") + "│" + String(angan[7] || "") + "<br>";
  //     qm += "　　│" + String(digan[3] || "") + "　" + String(menpan[3] || "") + "│　　　" + String(String(angan[5] || "").substring(0, 1) || "") + "│" + String(digan[7] || "") + "　" + String(menpan[7] || "") + "│<br>";
  //     qm += "　　├────┼────┼────┤<br>";
  //     qm += "　　│" + String(shenpan[8] || "") + "　" + String(kong[8] || "") + String(heluoLocal[8] || "") + "│" + String(shenpan[1] || "") + "　" + String(kong[1] || "") + String(heluoLocal[1] || "") + "│" + String(shenpan[6] || "") + "　" + String(kong[6] || "") + String(heluoLocal[6] || "") + "│<br>";
  //     qm += String(angan[8] || "") + "│" + String(tiangan[8] || "") + "　" + String(xinpan[8] || "") + "│" + String(tiangan[1] || "") + "　" + String(xinpan[1] || "") + "│" + String(tiangan[6] || "") + "　" + String(xinpan[6] || "") + "│" + String(angan[6] || "") + "<br>";
  //     qm += "　　│" + String(digan[8] || "") + "　" + String(menpan[8] || "") + "│" + String(digan[1] || "") + "　" + String(menpan[1] || "") + "│" + String(digan[6] || "") + "　" + String(menpan[6] || "") + "│<br>";
  //     qm += "　　└────┴────┴────┘<br>";
  //     qm += "　" + String(maw[2] || "") + "　　　　　　　" + String(angan[1] || "") + "　　　　　　　" + String(maw[11] || "") + "<br>";
  //   } else {
  //     // 显示天门地户的排盘
  //     qm += "<br><br>";
  //     qm += "　" + String(maw[5] || "") + "　　　　　　　" + String(angan[9] || "") + (tianmen[9] ? " " + String(tianmen[9]) : "") + (dihu[9] ? " " + String(dihu[9]) : "") + "　　　　　" + String(maw[8] || "") + "<br>";
  //     qm += "　　┌────┬────┬────┐<br>";
  //     qm += "　　│" + String(shenpan[4] || "") + "　" + String(kong[4] || "") + String(heluoLocal[4] || "") + "│" + String(shenpan[9] || "") + "　" + String(kong[9] || "") + String(heluoLocal[9] || "") + "│" + String(shenpan[2] || "") + "　" + String(kong[2] || "") + String(heluoLocal[2] || "") + "│<br>";
  //     qm += String(angan[4] || "") + (tianmen[4] ? " " + String(tianmen[4]) : "") + (dihu[4] ? " " + String(dihu[4]) : "") + "│" + String(tiangan[4] || "") + "　" + String(xinpan[4] || "") + "│" + String(tiangan[9] || "") + "　" + String(xinpan[9] || "") + "│" + String(tiangan[2] || "") + "　" + String(xinpan[2] || "") + "│" + String(angan[2] || "") + (tianmen[2] ? " " + String(tianmen[2]) : "") + (dihu[2] ? " " + String(dihu[2]) : "") + "<br>";
  //     qm += "　　│" + String(digan[4] || "") + "　" + String(menpan[4] || "") + "│" + String(digan[9] || "") + "　" + String(menpan[9] || "") + "│" + String(digan[2] || "") + "　" + String(menpan[2] || "") + "│<br>";
  //     qm += "　　├────┼────┼────┤<br>";
  //     qm += "　　│" + String(shenpan[3] || "") + "　" + String(kong[3] || "") + String(heluoLocal[3] || "") + "│　　　　　　│" + String(shenpan[7] || "") + "　" + String(kong[7] || "") + String(heluoLocal[7] || "") + "│<br>";
  //     qm += String(angan[3] || "") + (tianmen[3] ? " " + String(tianmen[3]) : "") + (dihu[3] ? " " + String(dihu[3]) : "") + "│" + String(tiangan[3] || "") + "　" + String(xinpan[3] || "") + "│　　　　　　│" + String(tiangan[7] || "") + "　" + String(xinpan[7] || "") + "│" + String(angan[7] || "") + (tianmen[7] ? " " + String(tianmen[7]) : "") + (dihu[7] ? " " + String(dihu[7]) : "") + "<br>";
  //     qm += "　　│" + String(digan[3] || "") + "　" + String(menpan[3] || "") + "│　　　" + String(String(angan[5] || "").substring(0, 1) || "") + (tianmen[5] ? " " + String(tianmen[5]) : "") + (dihu[5] ? " " + String(dihu[5]) : "") + "│" + String(digan[7] || "") + "　" + String(menpan[7] || "") + "│<br>";
  //     qm += "　　├────┼────┼────┤<br>";
  //     qm += "　　│" + String(shenpan[8] || "") + "　" + String(kong[8] || "") + String(heluoLocal[8] || "") + "│" + String(shenpan[1] || "") + "　" + String(kong[1] || "") + String(heluoLocal[1] || "") + "│" + String(shenpan[6] || "") + "　" + String(kong[6] || "") + String(heluoLocal[6] || "") + "│<br>";
  //     qm += String(angan[8] || "") + (tianmen[8] ? " " + String(tianmen[8]) : "") + (dihu[8] ? " " + String(dihu[8]) : "") + "│" + String(tiangan[8] || "") + "　" + String(xinpan[8] || "") + "│" + String(tiangan[1] || "") + "　" + String(xinpan[1] || "") + "│" + String(tiangan[6] || "") + "　" + String(xinpan[6] || "") + "│" + String(angan[6] || "") + (tianmen[6] ? " " + String(tianmen[6]) : "") + (dihu[6] ? " " + String(dihu[6]) : "") + "<br>";
  //     qm += "　　│" + String(digan[8] || "") + "　" + String(menpan[8] || "") + "│" + String(digan[1] || "") + "　" + String(menpan[1] || "") + "│" + String(digan[6] || "") + "　" + String(menpan[6] || "") + "│<br>";
  //     qm += "　　└────┴────┴────┘<br>";
  //     qm += "　" + String(maw[2] || "") + "　　　　　　　" + String(angan[1] || "") + (tianmen[1] ? " " + String(tianmen[1]) : "") + (dihu[1] ? " " + String(dihu[1]) : "") + "　　　　　　　" + String(maw[11] || "") + "<br>";
  //   }

  //   if (!cycling)
  //     qm += "<br><br> 道家正一派奇门遁甲排盘 <br>  老白作品 2008年 2月。";

  //   return qm;
  // }

  // 调用绘制排盘函数
  // const drawResult = drawPaipan(showTianDiHu);
  // s += drawResult;

  s += "<div class='no-print' style='font-size: 9px; opacity: 0.35; color: #a0a0a0; margin-top: -10px;'>道家正一派奇门遁甲排盘</div><div class='no-print' style='font-size: 9px; opacity: 0.35; color: #a0a0a0;'>子非鱼作品 2026年 2月</div></div>";

  // 六壬排盘功能 - 对应js版的liuren函数
  function liuren(year: number, month: number, day: number, hour: number, ming: number, lryongshen: boolean, lrys: number) {
    // 输入参数处理
    const tY = year;
    const tM = month;
    const tD = day;
    let tH = hour;
    const tMing = (ming % 60 + 60) % 60;
    const tlrys = lryongshen;
    const tys = Math.floor(lrys);

    let tyongshen = 0;

    // 创建日期对象
    const Today = new Date(tY, tM - 1, tD, tH, 0, 0);

    // 格式化日期显示
    const yearStr = Today.getFullYear().toString();
    const monthStr = (Today.getMonth() + 1).toString();
    const dayStr = Today.getDate().toString();
    const hourStr = Today.getHours().toString();

    let s_lr = `公历 :${yearStr}年${monthStr}月${dayStr}日${hourStr}时<br>`;

    if (tH === 23) {
      Today.setHours(24);
      tH = 0;
    }

    // 计算农历信息
    const lDObj = Lunar.fromDate(Today);
    const lY_lr = lDObj.getYear();  // 农历年
    const lM_lr = lDObj.getMonth(); // 农历月
    const lD_lr = lDObj.getDay(); // 农历日
    const lL_lr = typeof (lDObj as any).isLeapMonth === 'function' ? (lDObj as any).isLeapMonth() : false; // 农历是否闰月

    // 获取干支信息
    // 年柱需要按照立春计算，而不是农历年
    const cY_lr_str = getYearGanZhiByLiChun(Today); // 基于立春的干支年
    const cM_lr_str = lDObj.getMonthInGanZhi(); // 干支月
    const cD_lr_str = lDObj.getDayInGanZhi(); // 干支日

    // 计算干支序号
    const cY_lr = cyclicalToNumber(cY_lr_str);
    const cM_lr = cyclicalToNumber(cM_lr_str);
    const cD_lr = cyclicalToNumber(cD_lr_str);

    // 计算时柱
    const tZhi = Math.round(tH / 2);
    let hGan = cD_lr % 10;
    if (hGan > 4) hGan -= 5;
    const hCyl_lr = hGan * 12 + tZhi;

    // 计算节气相关信息
    let tmp1 = GetTerm(Today);
    if (tmp1 > 23) tmp1 = 0;
    const solarTerms1_lr = solarTerm[tmp1] || "";
    const tmp2 = (tmp1 === 0) ? 23 : tmp1 - 1;
    const solarTerms2_lr = solarTerm[tmp2] || "";
    const jiang_lr = 11 - (yuejiang[tmp2] || 0);

    // 输出农历信息
    s_lr += `农历 :${lY_lr}年`;
    if (lL_lr) s_lr += "闰";
    s_lr += monthName[lM_lr % 12] + cDay(lD_lr) + "日 <br>";

    // 输出四柱
    s_lr += `四柱: ${cyclical(cY_lr)}　${cyclical(cM_lr)}　${cyclical(cD_lr)}　${cyclical(hCyl_lr)}<br>`;
    // 使用正确的命宫计算方式，tMing是宫位编号(1-9)，需要映射到地支
    // 根据六壬排盘规则，命宫通常对应人的生肖属相
    // 这里简单地将宫位编号映射到地支，宫1对应子，宫2对应丑，以此类推
    s_lr += `节气:${solarTerms2_lr}～${solarTerms1_lr}　月将:${Zhi[jiang_lr]} 命:<font color=#0000FF>${Zhi[tMing % 12]}</font>`;

    // 用神计算
    if (tlrys) tyongshen = tys;
    else tyongshen = cD_lr;
    tyongshen = tyongshen % 60;

    // 查旬首 马星 旬空
    let xunshou_lr = tyongshen % 60;
    xunshou_lr = Math.floor(xunshou_lr / 10) * 10;
    const xunkong1_lr = (xunshou_lr + 10) % 12;
    const xunkong2_lr = (xunshou_lr + 11) % 12;
    const xunma = (xunshou_lr + 3) % 12;
    const maxing_lr = YiMa[tyongshen % 4] || 0;

    s_lr += `<br>空亡:${cyclical(xunshou_lr)}旬 <font color=#000080>${Zhi[xunkong1_lr]}${Zhi[xunkong2_lr]}</font> 空  马星 <font color=#000080>${Zhi[maxing_lr]}</font><br>`;

    // 天盘计算
    const tianpan: number[] = new Array(12).fill(0);
    const tianmen_lr: (string | number)[] = new Array(12).fill(0);

    for (let i = 0; i < 12; i++) {
      const k = (jiang_lr + i) % 12;
      const hCylIndex = (hCyl_lr + i) % 12;
      if (k === xunkong1_lr || k === xunkong2_lr) {
        tianmen_lr[hCylIndex] = `<font color=#FF00FF>${Zhi[k]}</font>`;
      } else {
        tianmen_lr[hCylIndex] = Zhi[k] || "";
      }
      tianpan[hCylIndex] = k;
    }

    // 12天官
    const tianguan: number[] = new Array(12).fill(0);
    const tianguantable = ["贵", "滕", "朱", "六", "勾", "青", "空", "白", "常", "玄", "阴", "后"];
    const guirentable = [ // 昼夜贵人起位表
      1, 0, 11, 11, 1, 0, 1, 6, 5, 5, // 昼
      7, 8, 9, 9, 7, 8, 7, 2, 3, 3  // 夜
    ];

    let zhouye = 1; // 1为夜，0为昼
    if (hCyl_lr % 12 >= 3 && hCyl_lr % 12 <= 8) zhouye = 0; // 寅卯辰巳午未为昼

    const guiren = guirentable[zhouye * 10 + tyongshen % 10];
    let u;
    for (u = 0; u < 12; u++) {
      if (tianpan[u] === guiren) break;
    }

    let shunni = 1;
    if (u > 4 && u < 11) shunni = 11;
    let vv = 0;
    for (let tv = 0; tv < 12; tv++) {
      tianguan[(u + tv) % 12] = vv;
      vv = (vv + shunni) % 12;
    }

    // 排干
    const nagan: number[] = new Array(12).fill(0);
    const tv2 = -(tianpan[0] || 0);
    const rigan = tyongshen % 10;
    let nazhi = tyongshen % 12;
    let foundIndex = 0;
    for (let i = 0; i < 12; i++) {
      if (nazhi === (tianpan[i] || 0)) {
        foundIndex = i;
        break;
      }
    }
    nazhi = foundIndex;
    const jiazhi = (12 + nazhi - rigan) % 12;
    for (let i = 0; i < 12; i++) {
      nagan[(i + jiazhi) % 12] = i % 10;
    }

    // 四课
    const sk: number[] = new Array(8).fill(0);
    const fuyinzhi = [
      2, 4, 5, 7, 5, 7, 8, 10, 11, 1,  // 1-10
      3, 7, 5, 0, 10, 8, 0, 10, 2, 3, 1, 5  // 补充数据
    ];
    const jigong = [2, 4, 5, 7, 5, 7, 8, 10, 11, 1];

    // 正确的fuyinzhi数组（48个元素，每4个一组代表一个地支的天地人鬼神）
    const fuyinzhi_full = [
      3, 0, 10, 3,   // 子
      4, 1, 10, 7,   // 丑
      5, 2, 2, 5,    // 寅
      7, 2, 5, 8,    // 卯
      5, 7, 8, 3,    // 辰
      7, 8, 10, 5,   // 巳
      8, 3, 0, 3,    // 午
      10, 3, 3, 0,   // 未
      2, 5, 5, 8,    // 申
      3, 7, 8, 2,    // 酉
      1, 10, 7, 1,   // 戌
      5, 8, 2, 5     // 亥
    ];

    sk[0] = rigan;
    sk[4] = tyongshen % 12;
    if (tv2 === 0) {
      const jigongIndex = jigong[rigan % 10] || 0;
      sk[1] = fuyinzhi_full[jigongIndex * 4 + 1] || 0;
      sk[2] = fuyinzhi_full[jigongIndex * 4 + 2] || 0;
      sk[3] = fuyinzhi_full[jigongIndex * 4 + 3] || 0;

      const sk4Index = sk[4] || 0;
      sk[5] = fuyinzhi_full[sk4Index * 4 + 1] || 0;
      sk[6] = fuyinzhi_full[sk4Index * 4 + 2] || 0;
      sk[7] = fuyinzhi_full[sk4Index * 4 + 3] || 0;
    } else {
      const jigongIndex2 = jigong[rigan % 10] || 0;
      sk[1] = tianpan[jigongIndex2] || 0;
      const sk1Index = sk[1] || 0;
      sk[2] = tianpan[sk1Index] || 0;
      const sk2Index = sk[2] || 0;
      sk[3] = tianpan[sk2Index] || 0;

      const sk4Index2 = sk[4] || 0;
      sk[5] = tianpan[sk4Index2] || 0;
      const sk5Index = sk[5] || 0;
      sk[6] = tianpan[sk5Index] || 0;
      const sk6Index = sk[6] || 0;
      sk[7] = tianpan[sk6Index] || 0;
    }

    // 三传
    const sc: number[] = new Array(3).fill(0);
    xunshou_lr = Math.floor((hCyl_lr % 60) / 10) * 10;
    const xunshouzhi = xunshou_lr % 12;
    sc[0] = (hCyl_lr % 12 - xunshouzhi + 12) % 12 + xunshou_lr;
    const tianpanIndex = (jiang_lr + tv2 + 12) % 12;
    sc[1] = ((tianpan[tianpanIndex] || 0) - xunshouzhi + 12) % 12 + xunshou_lr;
    sc[2] = (tMing - xunshouzhi + 12) % 12 + xunshou_lr;

    // 显示排盘
    const dipan: string[] = new Array(12).fill("");
    for (let i = 0; i < 12; i++) {
      if (i === xunkong1_lr || i === xunkong2_lr) {
        dipan[i] = `<font color=#FFA0FF>${Zhi[i]}</font>`;
      } else {
        dipan[i] = `<font color=#A0A0A0>${Zhi[i]}</font>`;
      }
    }

    const d_nagan: string[] = new Array(12).fill("");
    for (let i = 0; i < 12; i++) {
      const naganIndex = nagan[i] || 0;
      d_nagan[i] = `<font color=#00A0A0>${Gan[naganIndex]}</font>`;
    }

    const d_tianguan: string[] = new Array(12).fill("");
    for (let i = 0; i < 12; i++) {
      const tianguanIndex = tianguan[i] || 0;
      d_tianguan[i] = `<font color=#E0E040>${tianguantable[tianguanIndex]}</font>`;
    }

    // 使用原始JS文本格式显示六壬盘
    let qm = `<pre style='font-size:14px; line-height:1.5; font-family: "Noto Sans SC", "Microsoft YaHei", sans-serif; text-align:center; margin:10px auto;'>`;

    qm += `　　　　　${d_nagan[5]}${d_nagan[6]}${d_nagan[7]}${d_nagan[8]}　　　　　　　\n`;
    qm += `　　　　　${d_tianguan[5]}${d_tianguan[6]}${d_tianguan[7]}${d_tianguan[8]}　　　　　　　\n`;
    qm += `　　　　　${tianmen_lr[5]}${tianmen_lr[6]}${tianmen_lr[7]}${tianmen_lr[8]}　　　　　　　\n`;
    qm += `　　　　　${dipan[5]}${dipan[6]}${dipan[7]}${dipan[8]}　　　　　　　\n`;
    qm += `　　${d_nagan[4]}${d_tianguan[4]}${tianmen_lr[4]}${dipan[4]}　　${dipan[9]}${tianmen_lr[9]}${d_tianguan[9]}${d_nagan[9]}　　　　\n`;
    qm += `　　${d_nagan[3]}${d_tianguan[3]}${tianmen_lr[3]}${dipan[3]}　　${dipan[10]}${tianmen_lr[10]}${d_tianguan[10]}${d_nagan[10]}　　　　\n`;
    qm += `　　　　　${dipan[2]}${dipan[1]}${dipan[0]}${dipan[11]}　　　　　　　\n`;
    qm += `　　　　　${tianmen_lr[2]}${tianmen_lr[1]}${tianmen_lr[0]}${tianmen_lr[11]}　　　　　　　\n`;
    qm += `　　　　　${d_tianguan[2]}${d_tianguan[1]}${d_tianguan[0]}${d_tianguan[11]}　　　　　　　\n`;
    qm += `　　　　　${d_nagan[2]}${d_nagan[1]}${d_nagan[0]}${d_nagan[11]}　　　　　　　\n`;

    qm += `\n`;

    // 四课显示
    const d_sk: string[] = new Array(8).fill("");
    d_sk[0] = `<font color=FF0000>${Gan[sk[0]]}</font>`;
    d_sk[4] = `<font color=FF0000>${Zhi[sk[4]]}</font>`;
    for (let i = 1; i < 8; i++) {
      if (i !== 4) {
        const skIndex = sk[i] || 0;
        d_sk[i] = Zhi[skIndex] || "";
      }
    }

    qm += `　　　　　　${d_sk[3]}${d_sk[7]}　　　　　　　　\n`;
    qm += `　　　　　　${d_sk[2]}${d_sk[6]}　　　　　　　　\n`;
    qm += `　　　　　　${d_sk[1]}${d_sk[5]}　　　　　　　　\n`;
    qm += `　　　　　　${d_sk[0]}${d_sk[4]}　　　　　　　　\n`;

    qm += `\n`;

    // 三传显示
    const d_sc: string[] = new Array(3).fill("");
    for (let it = 0; it < 3; it++) {
      const scValue = sc[it] || 0;
      const scStem = Gan[scValue % 10] || "";
      const scBranch = Zhi[scValue % 12] || "";

      // 检查是否为空亡
      let voidSymbol = "　";
      if (scValue % 12 === xunkong1_lr || scValue % 12 === xunkong2_lr) {
        voidSymbol = `<font color=0000FF>○</font>`;
      } else {
        const tianpanIndex1 = xunkong1_lr;
        const tianpanIndex2 = xunkong2_lr;
        if ((tianpan[tianpanIndex1] === scValue % 12) || (tianpan[tianpanIndex2] === scValue % 12)) {
          voidSymbol = `<font color=0000FF>◎</font>`;
        }
      }

      const tianguanIndex = tianguan[(tv2 + (scValue % 12) + 12) % 12] || 0;
      const tianguanChar = tianguantable[tianguanIndex] || "";

      d_sc[it] = scBranch + scStem + voidSymbol + `<font color=#E0E040>${tianguanChar}</font>`;
    }

    qm += `　　　　　${d_sc[0]}　　　　　　　\n`;
    qm += `　　　　　${d_sc[1]}　　　　　　　\n`;
    qm += `　　　　　${d_sc[2]}　　　　　　　\n`;

    qm += `</pre>`;

    // 生成结构化文本
    const stripF = (s: string) => s.replace(/<font[^>]*>/g, '').replace(/<\/font>/g, '')
    const lunarStr = `${lY_lr}年${lL_lr ? '闰' : ''}${monthName[lM_lr % 12]}月${cDay(lD_lr)}日`
    const zhiNames = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥']
    let struct = `=== 六壬排盘结构化数据 ===\n\n`
    struct += `【基本信息】\n`
    struct += `公历: ${yearStr}年${monthStr}月${dayStr}日${hourStr}时\n`
    struct += `农历: ${lunarStr}\n`
    struct += `四柱: ${cyclical(cY_lr)} ${cyclical(cM_lr)} ${cyclical(cD_lr)} ${cyclical(hCyl_lr)}\n`
    struct += `节气: ${solarTerms2_lr}～${solarTerms1_lr}\n`
    struct += `月将: ${Zhi[jiang_lr]}\n`
    struct += `空亡: ${Zhi[xunkong1_lr]}${Zhi[xunkong2_lr]}\n`
    struct += `马星: ${Zhi[maxing_lr]}\n`
    struct += `命: ${Zhi[tMing % 12]}\n\n`

    struct += `【六壬盘】\n`
    struct += `位置  | 天干 | 天将 | 天盘 | 地盘\n`
    struct += `------|------|------|------|------\n`
    for (let i = 0; i < 12; i++) {
      const zi = zhiNames[i]
      const tg = stripF(d_nagan[i] || '')
      const tj = stripF(d_tianguan[i] || '')
      const tp = stripF(String(tianmen_lr[i] || ''))
      const dp = stripF(dipan[i] || '')
      struct += `${zi}    | ${tg}   | ${tj}   | ${tp}   | ${dp}\n`
    }

    const skLabels = ['', '二课', '三课', '四课']
    struct += `\n【四课】\n`
    for (let i = 3; i >= 0; i--) {
      const label = i === 0 ? '一课(日干+日支)' : skLabels[i]
      struct += `${label}: ${stripF(d_sk[i] || '')}${stripF(d_sk[i + 4] || '')}\n`
    }

    const scLabels = ['初传', '中传', '末传']
    struct += `\n【三传】\n`
    for (let i = 0; i < 3; i++) {
      struct += `${scLabels[i]}: ${stripF(d_sc[i] || '')}\n`
    }

    return {
      html: s_lr + qm,
      structured: struct,
      judgment: {
        riGan: Gan[hCyl_lr % 10] || '',
        riZhi: Zhi[hCyl_lr % 12] || '',
        siKe: struct.match(/【四课】[\s\S]*?(?=\n\n|$)/)?.[0] || '',
        sanChuan: struct.match(/【三传】[\s\S]*?(?=\n\n|$)/)?.[0] || '',
      }
    };
  }

  // 六壬起盘函数
  function liurenPan(year: number, month: number, day: number, hour: number, ming: number, useYongshen: boolean = false, yongshenValue: number = 0) {
    // 默认命宫为年干支
    const defaultMing = ((year - 1864) % 60 + 12) % 60;
    return liuren(year, month, day, hour, ming || defaultMing, useYongshen, yongshenValue);
  }

  // 六壬起盘主函数，提供完整的起盘选项
  function startLiurenPan(options: {
    year: number,
    month: number,
    day: number,
    hour: number,
    ming?: number,
    useYongshen?: boolean,
    yongshenValue?: number
  }) {
    const {
      year,
      month,
      day,
      hour,
      ming = 0,
      useYongshen = false,
      yongshenValue = 0
    } = options;

    return liurenPan(year, month, day, hour, ming, useYongshen, yongshenValue);
  }

  // 清理HTML标签的辅助函数
  function stripHtml(html: string): string {
    if (!html) return '';
    // 使用正则表达式去除所有HTML标签
    return html.replace(/<[^>]*>/g, '');
  }

  // 更全面地清理HTML标签，包括font标签的特殊处理
  function stripAllHtmlTags(text: string): string {
    if (!text) return '';
    // 先处理font标签的特殊情况，提取其中的文字内容
    text = text.replace(/<font[^>]*>(.*?)<\/font>/gi, '$1');
    // 再去除所有其他HTML标签
    return text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }

  // 生成基础信息
  function generateBasicInfo() {
    const lunarDateString = `${lY}年${lM > 0 ? monthName[lM % 12] : '正'}月${cDay(lD)}`;
    const basicInfo = {
      title: '阴盘奇门',
      item: '事项',
      date: `日期 ${year}年${month}月${day}日${hour}时${minute}分 (${lunarDateString})`,
      solarTerms: `节气 ${solarTerms2}～${solarTerms1}`,
      type: `类型 时盘·${yy}遁${ju}局【月将${Zhi[11 - jiang]}】`,
      xunshou: `旬首 ${cyclical(xunshou)}`,
      zhifu: `值符 ${ZhiFu || ''}`,
      zhishi: `值使 ${ZhiShi || ''}`,
      maxing: `马星 ${Zhi[maxing || 0]}`,
      kongwang: `空亡 ${Zhi[xunkong1]}${Zhi[xunkong2]}`,
      siZhu: `四柱 ${cyclical(cY)} ${cyclical(cM)} ${cyclical(cD)} ${cyclical(hCyl)}`
    };
    return basicInfo;
  }

  // 生成各宫信息
  function generateGongDetails() {
    const details = [];
    const gongNames = ["巽宫", "离宫", "坤宫", "震宫", "中宫", "兑宫", "艮宫", "坎宫", "乾宫"];
    const gongIndexMapping = [4, 9, 2, 3, 5, 7, 8, 1, 6];

    for (let j = 0; j < 9; j++) {
      const actualIndex = gongIndexMapping[j] as number;
      const gongName = gongNames[j] as string;

      // 分别获取各盘信息
      const shenInfo = (shenpan[actualIndex] && shenpan[actualIndex] !== 'undefined' && shenpan[actualIndex] !== undefined) ? shenpan[actualIndex] : '';
      let tianInfo = (tiangan[actualIndex] && tiangan[actualIndex] !== 'undefined' && tiangan[actualIndex] !== undefined) ? tiangan[actualIndex] : '';
      const xingInfo = (xinpan[actualIndex] && xinpan[actualIndex] !== 'undefined' && xinpan[actualIndex] !== undefined) ? xinpan[actualIndex] : '';
      const diInfo = (digan[actualIndex] && digan[actualIndex] !== 'undefined' && digan[actualIndex] !== undefined) ? digan[actualIndex] : '';
      const menInfo = (menpan[actualIndex] && menpan[actualIndex] !== 'undefined' && menpan[actualIndex] !== undefined) ? menpan[actualIndex] : '';

      // 计算长生状态并添加到天盘天干后面
      if (tianInfo) {
        // 提取纯天干文本
        const cleanTianInfo = tianInfo.replace(/<[^>]*>/g, '').trim();
        if (cleanTianInfo) {
          // 计算长生状态
          const changshengStatus = calculateChangshengStatus(cleanTianInfo, actualIndex, yy === '阳');
          if (changshengStatus) {
            // 在天干后面添加长生状态，格式：丁[旺衰]
            tianInfo = tianInfo.replace(cleanTianInfo, `${cleanTianInfo}[${changshengStatus}]`);
          }
        }
      }

      // 构建宫位信息
      const gongInfo = `${shenInfo} ${tianInfo} ${xingInfo} ${diInfo} ${menInfo}`.trim();

      // 特殊状态标记
      const specialStatus = [];

      // 空亡标记
      if (kong[actualIndex] && kong[actualIndex] !== '　') {
        specialStatus.push('空亡');
      }

      // 马星标记
      const maxingIndex = YiMa[parseInt(String(hCyl % 4))] || 0;
      if (zhi2gong[maxingIndex] === actualIndex) {
        specialStatus.push('马星');
      }

      // 门破标记 - 使用isMenPo函数判断
      const cleanMenInfo = menInfo.replace(/<[^>]*>/g, '').trim();
      if (cleanMenInfo && isMenPo(cleanMenInfo, actualIndex)) {
        specialStatus.push('门破');
      }

      // 击刑和入墓标记
      // 提取天盘天干
      const cleanTianInfo = tianInfo.replace(/<[^>]*>/g, '').trim();
      if (cleanTianInfo) {
        const states = calculateSpecialStates(cleanTianInfo, actualIndex);
        if (states.isXingJiaMu) {
          specialStatus.push(`${cleanTianInfo}刑加墓`);
        } else if (states.isRuMu) {
          specialStatus.push(`${cleanTianInfo}入墓`);
        } else if (states.isJiXing) {
          specialStatus.push(`${cleanTianInfo}击刑`);
        }
      }

      // 提取地盘天干
      const cleanDiInfo = diInfo.replace(/<[^>]*>/g, '').trim();
      if (cleanDiInfo) {
        const states = calculateSpecialStates(cleanDiInfo, actualIndex);
        if (states.isXingJiaMu && !specialStatus.some(item => item.includes(cleanDiInfo) && item.includes('刑加墓'))) {
          specialStatus.push(`${cleanDiInfo}刑加墓`);
        } else if (states.isRuMu && !specialStatus.some(item => item.includes(cleanDiInfo) && item.includes('入墓'))) {
          specialStatus.push(`${cleanDiInfo}入墓`);
        } else if (states.isJiXing && !specialStatus.some(item => item.includes(cleanDiInfo) && item.includes('击刑'))) {
          specialStatus.push(`${cleanDiInfo}击刑`);
        }
      }

      // 暗干信息
      let anganInfo = '';
      if (angan[actualIndex] && angan[actualIndex] !== 'undefined' && angan[actualIndex] !== undefined && angan[actualIndex].trim() !== '') {
        const cleanAnGan = angan[actualIndex].replace(/[\u3000\s]/g, '').replace(/<[^>]*>/g, '');
        if (cleanAnGan && cleanAnGan !== 'undefined' && cleanAnGan !== '') {
          anganInfo = '暗干' + cleanAnGan;
        }
      }

      // 构建完整的宫位信息字符串
      const fullInfo = `${gongName}：${gongInfo.trim()} ${specialStatus.join(' ')} ${anganInfo}`.trim();

      details.push({
        name: gongName,
        basicInfo: gongInfo.trim(),
        specialStatus: specialStatus,
        anganInfo: anganInfo,
        fullInfo: fullInfo
      });
    }
    return details;
  }

  // 生成纯文本格式的排盘信息
  function generatePlainTextOutput(): string {
    let plainText = '';

    // 添加基础信息
    plainText += `日期：${year}年${month}月${day}日${hour}时${minute}分\n`;
    plainText += `四柱：${cyclical(cY)} ${cyclical(cM)} ${cyclical(cD)} ${cyclical(hCyl)}\n`;
    plainText += `节气：${solarTerms2} ～ ${solarTerms1}\n`;
    plainText += `月将：${Zhi[11 - jiang]}\n`;
    plainText += `局数：${yy}遁${ju}局\n`;
    plainText += `值符天心星落${dgg || 0}宫\n`;
    plainText += `值使开门落${mgg}宫\n`;
    plainText += `时空亡：${cyclical(xunshou)}旬 ${Zhi[xunkong1] || ''}${Zhi[xunkong2] || ''}空\n`;
    plainText += `马星：${Zhi[maxing || 0]}\n\n`;
    plainText += `宫名: 八神 天盘干[状态] 九星 地盘干[状态] 八门 特殊状态 暗干\n\n`;
    // 添加各宫详细信息

    // 按照宫位顺序添加信息
    for (let i = 0; i < gongDetails.length; i++) {
      const gongDetail: any = gongDetails[i];
      if (!gongDetail) continue;

      if (gongDetail.name === '中宫') {
        plainText += '中宫：\n';
        continue;
      }

      // 清理HTML标签并添加宫位信息
      const cleanedInfo = stripAllHtmlTags(gongDetail.fullInfo);
      plainText += cleanedInfo + '\n';
    }

    // 最终清理：移除任何可能包含时间戳或版权信息的行
    const lines = plainText.split('\n');
    const filteredLines = lines.filter(line => {
      // 过滤掉可能包含时间戳或版权信息的行
      const lowerLine = line.toLowerCase();
      return !line.includes('道家正一派奇门遁甲排盘') &&
             !line.includes('子非鱼作品');
    });

    return filteredLines.join('\n');
  }

  // 生成基础信息
  const basicInfo = generateBasicInfo();

  // 生成7次转宫结果
  const zhuanGongResults = batchZhuanGongAdvanced(7);

  // 将六壬函数暴露到全局窗口对象，以便在组件中调用
  (window as any).liuren = liuren;

  return {
    result: s,
    plainTextResult: generatePlainTextOutput(),
    basicInfo: basicInfo,
    details: {
      fourPillars: {
        year: cyclical(cY || 0),
        month: cyclical(cM || 0),
        day: cyclical(cD || 0),
        hour: cyclical(hCyl || 0)
      },
      solarTerms: {
        prev: solarTerms2 || '',
        current: solarTerms1 || ''
      },
      moonGeneral: Zhi[11 - jiang] || '',
      ju: `${yy}遁${ju}局`,
      valueStar: ZhiFu || '',
      starLocation: sgg || 0,
      valueDoor: ZhiShi || '',
      doorLocation: mgg || 0,
      voidSpace: {
        stem: cyclical(xunshou),
        branches: `${xunkong1 !== undefined && xunkong1 >= 0 && xunkong1 < Zhi.length ? Zhi[xunkong1] : ''}${xunkong2 !== undefined && xunkong2 >= 0 && xunkong2 < Zhi.length ? Zhi[xunkong2] : ''}`
      },
      horseStar: maxing !== undefined && maxing >= 0 && maxing < Zhi.length ? Zhi[maxing] : '',
      gongDetails: gongDetails,
      // 添加起盘时间信息
      startTime: {
        year: year,
        month: month,
        day: day,
        hour: hour,
        minute: minute,
        // 农历日期
        lunar: {
          year: lY,
          month: lM,
          day: lD,
          // 格式化后的农历日期字符串
          formatted: `${lY}年${lM > 0 ? monthName[lM % 12] : '正'}月${cDay(lD)}`
        }
      }
    },
    // 添加六壬排盘功能
    liuren: liuren,
    liurenPan: liurenPan,
    startLiurenPan: startLiurenPan,
    // 添加转宫功能
    zhuanGong: zhuanGong,
    saveAll: saveAll,
    restoreAll: restoreAll,
    batchZhuanGongAdvanced: batchZhuanGongAdvanced,
    // 添加转宫结果
    zhuanGongResults: zhuanGongResults
  };
}
