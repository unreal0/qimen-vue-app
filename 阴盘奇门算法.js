<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN"
"http://www.w3.org/TR/html4/loose.dtd">
<html>
<head>
<meta http-equiv="Content-Type" content="text/html; charset=gb2312">
<title>奇门六壬排盘程序v2.0</title>
<style type="text/css">
<!--
.style2 {color: #FF0000}
.style3 {font-size: small}
body,td,th {
	font-size: 14px;
}
-->
</style>
</head>
<script type="text/javascript">  
function intval(v) {      v = parseInt(v);     return isNaN(v) ? 0 : v; }  
// 获取元素信息 
function getPos(e) {     var l = 0;     var t   = 0;     var w = intval(e.style.width);     var h = intval(e.style.height);     var wb = e.offsetWidth;     var hb = e.offsetHeight;     while (e.offsetParent){          l += e.offsetLeft + (e.currentStyle?intval(e.currentStyle.borderLeftWidth):0);          t += e.offsetTop   + (e.currentStyle?intval(e.currentStyle.borderTopWidth):0);          e = e.offsetParent;     }      l += e.offsetLeft + (e.currentStyle?intval(e.currentStyle.borderLeftWidth):0);      t   += e.offsetTop   + (e.currentStyle?intval(e.currentStyle.borderTopWidth):0);     return {x:l, y:t, w:w, h:h, wb:wb, hb:hb}; }  
// 获取滚动条信息 
function getScroll()  {     var t, l, w, h;          if (document.documentElement && document.documentElement.scrollTop) {          t = document.documentElement.scrollTop;          l = document.documentElement.scrollLeft;          w = document.documentElement.scrollWidth;          h = document.documentElement.scrollHeight;     } else if (document.body) {          t = document.body.scrollTop;          l = document.body.scrollLeft;          w = document.body.scrollWidth;          h = document.body.scrollHeight;     }     return { t: t, l: l, w: w, h: h }; }  
// 锚点(Anchor)间平滑跳转 
function scroller(el, duration) {     if(typeof el != 'object') { el = document.getElementById(el); }      if(!el) return;      var z = this;      z.el = el;      z.p = getPos(el);      z.s = getScroll();      z.clear = function(){window.clearInterval(z.timer);z.timer=null};      z.t=(new Date).getTime();       z.step = function(){         var t = (new Date).getTime();         var p = (t - z.t) / duration;         if (t >= duration + z.t) {              z.clear();              window.setTimeout(function(){z.scroll(z.p.y, z.p.x)},13);         } else {              st = ((-Math.cos(p*Math.PI)/2) + 0.5) * (z.p.y-z.s.t) + z.s.t;              sl = ((-Math.cos(p*Math.PI)/2) + 0.5) * (z.p.x-z.s.l) + z.s.l;              z.scroll(st, sl);         }     };      z.scroll = function (t, l){window.scrollTo(l, t)};      z.timer = window.setInterval(function(){z.step();},13); }  


/*****************************************************************************
                                   日期资料
*****************************************************************************/

var lunarInfo=new Array(
0x04bd8,0x04ae0,0x0a570,0x054d5,0x0d260,0x0d950,0x16554,0x056a0,0x09ad0,0x055d2,
0x04ae0,0x0a5b6,0x0a4d0,0x0d250,0x1d255,0x0b540,0x0d6a0,0x0ada2,0x095b0,0x14977,
0x04970,0x0a4b0,0x0b4b5,0x06a50,0x06d40,0x1ab54,0x02b60,0x09570,0x052f2,0x04970,
0x06566,0x0d4a0,0x0ea50,0x06e95,0x05ad0,0x02b60,0x186e3,0x092e0,0x1c8d7,0x0c950,
0x0d4a0,0x1d8a6,0x0b550,0x056a0,0x1a5b4,0x025d0,0x092d0,0x0d2b2,0x0a950,0x0b557,
0x06ca0,0x0b550,0x15355,0x04da0,0x0a5d0,0x14573,0x052d0,0x0a9a8,0x0e950,0x06aa0,
0x0aea6,0x0ab50,0x04b60,0x0aae4,0x0a570,0x05260,0x0f263,0x0d950,0x05b57,0x056a0,
0x096d0,0x04dd5,0x04ad0,0x0a4d0,0x0d4d4,0x0d250,0x0d558,0x0b540,0x0b5a0,0x195a6,
0x095b0,0x049b0,0x0a974,0x0a4b0,0x0b27a,0x06a50,0x06d40,0x0af46,0x0ab60,0x09570,
0x04af5,0x04970,0x064b0,0x074a3,0x0ea50,0x06b58,0x055c0,0x0ab60,0x096d5,0x092e0,
0x0c960,0x0d954,0x0d4a0,0x0da50,0x07552,0x056a0,0x0abb7,0x025d0,0x092d0,0x0cab5,
0x0a950,0x0b4a0,0x0baa4,0x0ad50,0x055d9,0x04ba0,0x0a5b0,0x15176,0x052b0,0x0a930,
0x07954,0x06aa0,0x0ad50,0x05b52,0x04b60,0x0a6e6,0x0a4e0,0x0d260,0x0ea65,0x0d530,
0x05aa0,0x076a3,0x096d0,0x04bd7,0x04ad0,0x0a4d0,0x1d0b6,0x0d250,0x0d520,0x0dd45,
0x0b5a0,0x056d0,0x055b2,0x049b0,0x0a577,0x0a4b0,0x0aa50,0x1b255,0x06d20,0x0ada0)

var solarMonth=new Array(31,28,31,30,31,30,31,31,30,31,30,31);
var Gan=new Array("甲","乙","丙","丁","戊","己","庚","辛","壬","癸");
var Zhi=new Array("子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥");
var tianmenshen=new Array("登明","河魁","从魁","传送","小吉","胜光","太乙","天罡","太冲","功曹","大吉","神后");
var Animals=new Array("鼠","牛","虎","兔","龙","蛇","马","羊","猴","鸡","狗","猪");
var solarTerm = new Array("小寒","大寒","立春","雨水","惊蛰","春分","清明","谷雨","立夏","小满","芒种","夏至","小暑","大暑","立秋","处暑","白露","秋分","寒露","霜降","立冬","小雪","大雪","冬至")
var jubiao= new Array(2,8,5,3,9,6,8,5,2,9,6,3,1,4,7,3,9,6,4,1,7,5,2,8,4,1,7,5,2,8,6,3,9,9,3,6,8,2,5,7,1,4,2,5,8,1,4,7,9,3,6,7,1,4,6,9,3,5,8,2,6,9,3,5,8,2,4,7,1,1,7,4);
var sTermInfo = new Array(0,21208,42467,63836,85337,107014,128867,150921,173149,195551,218072,240693,263343,285989,308563,331033,353350,375494,397447,419210,440795,462224,483532,504758)
var nStr1 = new Array('日','一','二','三','四','五','六','七','八','九','十')
var nStr2 = new Array('初','十','廿','卅','　')
var monthName = new Array("腊月","正月","二月","三月","四月","五月","六月","七月","八月","九月","十月","寒月","腊月");						   
var lY,lM,lD,lL,cY,cM,cD,cH;
var men=new Array(" ","休","生","伤","杜","景","死","惊","开");
var xing=new Array(" ","蓬","任","冲","辅","英","芮","柱","心");
var shen=new Array(" ","符","天","地","玄","白","六","阴","蛇");
var shen2=new Array(" ","符","蛇","阴","六","白","玄","地","天");
var zhuan=new Array(0,1,8,3,4,9,2,7,6);
var fzhuan=new Array(0,1,6,3,4,6,8,7,2,5);
var YiMa=new Array(2,11,8,5);
var zhi2gong=new Array(1,8,8,3,4,4,9,2,2,7,6,6);
var ZXJu=new Array("阴9","阴8","阴7","阴6","阴5","阴4","阴3","阴2","阴1","阳1","阳2","阳3","阳4","阳5","阳6","阳7","阳8","阳9");
var yuejiang=new Array(10,11,11,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10);
var jiang;

	var tiangan = new Array(10);
	var digan = new Array(10);
	var angan = new Array(10);
	var menpan = new Array(10);
	var xinpan=new Array(10);
	var shenpan = new Array(10);
	var heluo=new Array(10);
	var kong =new Array(10);
	var maw=new Array(12);
	var liuyi=new Array(0,4,5,6,7,8,9,3,2,1);
	var ZhiShi,ZhiFu,s,yy;
	
	var stiangan = new Array(10);
	var sdigan = new Array(10);
	var sangan = new Array(10);
	var smenpan = new Array(10);
	var sxinpan=new Array(10);
	var sshenpan = new Array(10);
	var cycling=false;
	var panType=0;
    var tianmen=new Array(12);
    var dihu=new Array(12);
	
	
	var XiangZhi=new Array(1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,0,0);
	var ShanJu=new Array(-7,-2,-1,-9,-7,-6,-5,-6,-5,4,1,2,3,8,9,1,3,4,5,4,5,-6,-9,-8);
	var ShanXiang="丁未坤申庚酉辛戌乾亥壬子癸丑艮寅甲卯乙辰巽巳丙午";

	var outhead='';
	var outend='<p align="right"><span class="style3"><a href="#paipanpoint">返回排盘界面</a></span></p></td>';
	
	
	
/*****************************************************************************
                                      日期计算
*****************************************************************************/

//====================================== 传回农历 y年的总天数
function lYearDays(y) {
   var i, sum = 348

   for(i=0x8000; i>0x8; i>>=1) sum += (lunarInfo[y-1900] & i)? 1: 0
   return(sum+leapDays(y))
}

//====================================== 传回农历 y年闰月的天数
function leapDays(y) {
   if(leapMonth(y))  return((lunarInfo[y-1900] & 0x10000)? 30: 29)
   else return(0)
}

//====================================== 传回农历 y年闰哪个月 1-12 , 没闰传回 0
function leapMonth(y) {
   return(lunarInfo[y-1900] & 0xf)
}

//====================================== 传回农历 y年m月的总天数
function monthDays(y,m) {
   return( (lunarInfo[y-1900] & (0x10000>>m))? 30: 29 )
}

//====================================== 算出农历, 传入日期物件, 传回农历日期物件
//                                       该物件属性有 .year .month .day .isLeap .yearCyl .dayCyl .monCyl
function Lunar(objDate) {

   var i, leap=0, temp=0
   var baseDate = new Date(1900,0,31)
   var offset   = (objDate - baseDate)/86400000

   this.dayCyl = offset + 40
   this.monCyl = 14

   for(i=1900; i<2050 && offset>0; i++) {
      temp = lYearDays(i)
      offset -= temp
      this.monCyl += 12
   }

   if(offset<0) {
      offset += temp;
      i--;
      this.monCyl -= 12
   }

   this.year = i;
   
   this.yearCyl = i-1864;

  
   leap = leapMonth(i) //闰哪个月
   this.isLeap = false

   for(i=1; i<13 && offset>0; i++) {
      //闰月
      if(leap>0 && i==(leap+1) && this.isLeap==false)
         { --i; this.isLeap = true; temp = leapDays(this.year); }
      else
         { temp = monthDays(this.year, i); }

      //解除闰月
      if(this.isLeap==true && i==(leap+1)) this.isLeap = false

      offset -= temp
      if(this.isLeap == false) this.monCyl ++
   }

   if(offset==0 && leap>0 && i==leap+1)
      if(this.isLeap)
         { this.isLeap = false; }
      else
         { this.isLeap = true; --i; --this.monCyl;}

   if(offset<0){ offset += temp; --i; --this.monCyl; }

   this.month = i
   this.day = offset + 1;
   
	var y = objDate.getFullYear();
	var m = objDate.getMonth();   
	var d = objDate.getDate();
    var firstNode = sTerm(y,m*2) //传回当月「节」为几日开始
  
    if(objDate>=firstNode) this.monCyl = (y-1900)*12+m+13;
    else  this.monCyl = (y-1900)*12+m+12;
       
       
       
     this.yearCyl = objDate.getFullYear()-1864;
     var om=objDate.getMonth();
     var olm=this.monCyl%12;
     if (om<4 && olm<2) {
         this.yearCyl--;     

     }
   
}

//==============================传回国历 y年某m+1月的天数
function solarDays(y,m) {
   if(m==1)
      return(((y%4 == 0) && (y%100 != 0) || (y%400 == 0))? 29: 28)
   else
      return(solarMonth[m])
}
//============================== 传入 offset 传回干支, 0=甲子
function cyclical(num) {
   return(Gan[num%10]+Zhi[num%12])
}


//===== 某年的第n个节气为几日(从0小寒起算)
function sTerm(y,n) {
   
   var v1,v2;
   v1=Date.UTC(1900,0,6,2,5);
   v2= 31556925974.7*(y-1900) + sTermInfo[n]*60000;
   var v3=v1+v2;
   var offDate = new Date(v3);
   
   var y=offDate.getFullYear();
   var m=offDate.getMonth();
   var d=offDate.getDate();
   var tret=new Date(y,m,d,0,0,0);
   //return(offDate.getUTCDate());
   //var tret=offDate;./
   return tret;
}

//===== 某一天所处的节气 (中宫)
function GetTerm(objDate) {
	var year=objDate.getFullYear();
	var d;
	var i;
	
	for (i=0;i<24;i++) {
		d=sTerm(year,i);
		if (objDate<d) break;
	}
	return i;
}

//====================== 中文日期
function cDay(d){
   var s;

   switch (d) {
      case 10:
         s = '初十'; break;
      case 20:
         s = '二十'; break;
         break;
      case 30:
         s = '三十'; break;
         break;
      default :
         s = nStr2[Math.floor(d/10)];
         s += nStr1[d%10];
   }
   return(s);
}
//======================= 返回日期
function strDate(objDate)
{
	var tY = objDate.getFullYear();
	var tM = objDate.getMonth()+1;
	var tD = objDate.getDate();
	var tH = objDate.getHours();
	var s;
	
	s=+tY+"年"+tM+"月"+tD+"日"+tH+"时";
	return s;

}
//======================== 地址<->数字
function numofZhi(v)
{
	for (i=0;i<12;i++)
		if (v==Zhi[i]) return i;
	return -1;
}
//======================== 全在12内
function intw(v)
{
	return ((v+12)%12);
}

function paipan()
{

	var tY = document.all.item("years").value;
	var tM = document.all.item("months").value;
	var tD = document.all.item("days").value;
	var tH = document.all.item("hours").value;

	
	
	var Today=new Date(tY,tM-1,tD,tH,0,0);
		
	s="公历 :"+strDate(Today)+"<br> ";
	
	if (tH==23) { 
		Today.setHours(24);
		tH=0;
	}

    var lDObj = new Lunar(Today);				//农历
        lY    = lDObj.year;						//农历年
        lM    = lDObj.month;					//农历月
        lD    = Math.floor(lDObj.day);          //农历日
        lL    = lDObj.isLeap;					//农历是否闰月
        cY	  = lDObj.yearCyl;					//干支年
        cM	  =	lDObj.monCyl;					//干支月
        cD    = Math.floor(lDObj.dayCyl);					//干支日
	


	
	s+="农历 :"+lY+"年";
	if (lL) s+="闰";
	s+=monthName[lM%12]+cDay(lD)+"日 <br>";
	
	tZhi=Math.round(tH/2);
	hGan=cD%10;
	if (hGan>4) hGan-=5;
	hCyl=hGan*12+tZhi;

	
	tmp1=GetTerm(Today);
	if (tmp1>23) tmp1=0;
    solarTerms1 = solarTerm[tmp1];
    if (tmp1==0) tmp2=23;
    else tmp2=tmp1-1; 
    solarTerms2 = solarTerm[tmp2];    
    jiang=yuejiang[tmp2];

   	s+="四柱: <font color=#000000><b>"+cyclical(cY)+"　"+cyclical(cM)+"　"+cyclical(cD)+"　"+cyclical(hCyl)+"</b></font><br>"; 
	s+="节气: "+solarTerms2+"～"+solarTerms1+"　　";
	s+="月将: "+Zhi[11-jiang]+"　";

	// == 求 局数 ==============================
	

	v=lM;
	if (v==0) v=12;
	ju=((lY-1864)%12+1)+v+lD+(hCyl%12+1);
	ju=ju%9;
	if (ju==0) ju=9;
    if (tmp2>=11 && tmp2<23) yy="阴";
	else yy="阳";
	
	var tJu = document.all.item("zxj").value*1;
	if (tJu!=-1) {
		s+="<font color=#FF00FF>自选 </font>";
		if (tJu<9) { yy="阴";ju=9-tJu; }
		else { yy="阳"; ju=tJu-8; }
	
	}
	paipanrest(0,true);
	
}

function paipanrest(action,t3d4)
{

	//== 查旬首 马星 旬空=============================	
	var  pp;
	xunshou=hCyl%60;
	xunshou=Math.floor(xunshou/10)*10;
	xunkong1=(xunshou+10)%12;
	xunkong2=(xunshou+11)%12;
	xunma=(xunshou+3)%12;
	maxing=YiMa[hCyl%4];
	for (i=0;i<12;i++) maw[i]="　";
	maw[YiMa[hCyl%4]]="<font color=#ff0000>马</font>";
	for (i=0;i<10;i++) kong[i]="　";
	kong[zhi2gong[xunkong1]]="<font color=#000080>◎</font>";
	kong[zhi2gong[xunkong2]]="<font color=#000080>◎</font>";
	dg=Math.floor(xunshou/10)+4;
    
    var dihustr=new Array("建","除","满","平","定","执","破","危","成","收","开","闭");
    for (i=0;i<12;i++) {
        k=(jiang+12-i)%12;
		tianmen[(hCyl+i)%12]=tianmenshen[k];
		if (k==2 || k==8 || k==4) {
			tianmen[(hCyl+i)%12]="<font color=#800080>"+tianmenshen[k]+"</font>";
		}
		
	}
    for (i=0;i<12;i++) {
        if ((i%3)==1) {
            dihu[(hCyl+i)%12]="<font color=#800080>"+dihustr[i]+"</font>";
        }
        else
            dihu[(hCyl+i)%12]="<font color=#808080>"+dihustr[i]+"</font>";
    }
	
	
	//== 排地盘 =====================================

	var sgg=0;
	for (i=0;i<9;i++) {
		if (yy=="阴") g=ju-i;
		else g=ju+i;
		if (g>9) g-=9;
		if (g<1) g+=9;
		
		digan[g]=Gan[liuyi[i+1]]+"　";
		if (liuyi[i+1]==dg) dgg=g;  // 找到旬首落宫
		if (liuyi[i+1]==(hCyl%10))  sgg=g; // 地盘时干落宫
		
	}
	if (sgg==0) sgg=dgg; // 时干落宫如果是甲的，就跟旬首一致
	
	digan[2]=digan[2].slice(0,1)+digan[5].slice(0,1);
		
	ZhiFu=xing[fzhuan[dgg]];
	if (dgg==5) ZhiFu="禽";
	ZhiShi=men[fzhuan[dgg]];
	
	if (yy =="阳")
		mgg=hCyl%10+dgg;
	else 
		mgg=dgg-(hCyl%10);
	
	if (mgg<1) mgg+=9;
	if (mgg>9) mgg-=9;
	
	s+=yy+"遁"+ju+"局  <br> 值符天"+ZhiFu+"星落"+sgg+"宫 值使:"+ZhiShi+"门落"+mgg+"宫<br>";
	s+="时空亡:"+cyclical(xunshou)+"旬 <font color=#000080>"+Zhi[xunkong1]+Zhi[xunkong2]+"</font> 空  马星 <font color=#000080>"+Zhi[maxing]+"</font><br>";		
	
	//== 排星门 =====================================
	
	v=fzhuan[sgg]-fzhuan[dgg];
	for (i=1;i<9;i++) {
		j=i-v;
		if (j<1) j+=8;
		if (j>8) j-=8;
		xinpan[zhuan[i]]=xing[j];
		tiangan[zhuan[i]]=digan[zhuan[j]];
	}
	
	// ==门=========================================
	
	v=fzhuan[mgg]-fzhuan[dgg];
	for (i=1;i<9;i++) {
		j=i-v;
		if (j<1) j+=8;
		if (j>8) j-=8;
		menpan[zhuan[i]]=men[j];
	}
	// ==神==========================================
	v=fzhuan[sgg]-1;
	for (i=1;i<9;i++) {
		j=i-v;
		if (j<1) j+=8;
		if (j>8) j-=8;
		if (yy=="阳") 
			shenpan[zhuan[i]]=shen2[j];
		else
			shenpan[zhuan[i]]=shen[j];
	}
	
	// ==暗干========================================
	v=fzhuan[sgg]-fzhuan[mgg];
	for (i=1;i<9;i++) {
		j=i+v;
		if (j<1) j+=8;
		if (j>8) j-=8;
		angan[zhuan[i]]=digan[zhuan[j]];
	}
	angan[5]="　";
	
	if (angan[1]==tiangan[1] && angan[1]==digan[1] ){ // 全伏吟的时候排
		if ((hCyl%10)==0) v=liuyi[Math.floor(hCyl/10)+1];
		else v=hCyl%10;
		for (j=1;j<10;j++) if (v==liuyi[j]) break;
		
		if (yy=="阳") v=j-4;
		else v=j+4;
		for (i=1;i<10;i++) {
			if (yy=="阳") g=v+i-1;
			else g=v-i+1;
			if (g<1) g+=9;
			if (g>9) g-=9;
			angan[i]=Gan[liuyi[g]]+"　";
		}
		
		if (angan[1]==tiangan[1]) { // 还是伏吟
			var gan=angan[2].slice(0,1); // 将2宫的干，放在中宫来排盘。
			for (j=1;j<10;j++) if (gan==Gan[liuyi[j]]) break;
		
	    	if (yy=="阳") v=j-4;
			else v=j+4;
			for (i=1;i<10;i++) {
				if (yy=="阳") g=v+i-1;
				else g=v-i+1;
				if (g<1) g+=9;
				if (g>9) g-=9;
				angan[i]=Gan[liuyi[g]]+"　";
			}
		}
		
		angan[2]=angan[2].slice(0,1)+angan[5].slice(0,1);
		angan[5]="　";
		
		
	}
	
	SaveAll();
	pp=DrawPaipan(t3d4);
	
	if (panType==0) {
		for (i=1 ;i<6;i++) 	pp+="<p>&nbsp</p>";
		for (t=1;t<8;t++) {
			pp+="<p>【顺转"+t+"宫】</p>";
			RestoreAll();
			Zhuan();	
			SaveAll();
			s="";
			cycling=true;
			pp+=DrawPaipan(false);
		}
	}
	
	if (action!=1){
		
		output.innerHTML=pp;
		scroller(pan,10);
	}
	return pp;
	
	
}
function SaveAll()
{

 for (i=1;i<10;i++) {
		stiangan[i] = tiangan[i];
		sdigan[i]= digan[i];
		sangan[i]= angan[i];
		smenpan[i]= menpan[i];
		sxinpan[i]=xinpan[i];
		sshenpan[i]= shenpan[i];
		

	}

}

function RestoreAll()
{ 

	for (i=1;i<10;i++) {
		
			tiangan[i] = stiangan[i];
			digan[i]= sdigan[i];
			angan[i]= sangan[i];
			menpan[i]= smenpan[i];
			xinpan[i]=sxinpan[i];
			shenpan[i]= sshenpan[i];
		}
 

}

function Zhuan()
{

	var ttg=tiangan[6];
	var tdg=digan[6];
	var tag=angan[6];
	var tmp=menpan[6];
	var txp=xinpan[6];
	var tsp=shenpan[6];
	
	for (i=8;i>1;i--) {
		j=zhuan[i];
		k=zhuan[i-1];
		
		tiangan[j]=tiangan[k];
		digan[j]=digan[k];
		menpan[j]=menpan[k];
		xinpan[j]=xinpan[k];
		shenpan[j]=shenpan[k];
		angan[j]=angan[k];
		
		
	
	}
	tiangan[1]=ttg;
	digan[1]=tdg;
	menpan[1]=tmp;
	xinpan[1]=txp;
	shenpan[1]=tsp;
	angan[1]=tag;
	
}

function DrawPaipan(t3d4)
{

	// 检测入墓击刑===================================
	// 天盘
	
	var tg1=new Array(10);
	var tg2=new Array(10);
	var mtg1=new Array(10);
	var mtg2=new Array(10);
	tiangan[5]="";
	
	for (i=1;i<10;i++) {
		tg1[i]=tiangan[i].slice(0,1);
		tg2[i]=tiangan[i].slice(1,2);
		mtg1[i]=tg1[i];
		mtg2[i]=tg2[i];
	}
	if (tg1[3]=="戊") tg1[3]="<i>"+tg1[3]+"</i>";
	if (tg1[2]=="己") tg1[2]="<i>"+tg1[2]+"</i>";
	if (tg1[8]=="庚") tg1[8]="<i>"+tg1[8]+"</i>";
	if (tg1[9]=="辛") tg1[9]="<i>"+tg1[9]+"</i>";
	if (tg1[4]=="壬") tg1[4]="<i>"+tg1[4]+"</i>";
	if (tg1[4]=="癸") tg1[4]="<i>"+tg1[4]+"</i>";
	if (tg2[3]=="戊") tg2[3]="<i>"+tg2[3]+"</i>";
	if (tg2[2]=="己") tg2[2]="<i>"+tg2[2]+"</i>";
	if (tg2[8]=="庚") tg2[8]="<i>"+tg2[8]+"</i>";
	if (tg2[9]=="辛") tg2[9]="<i>"+tg2[9]+"</i>";
	if (tg2[4]=="壬") tg2[4]="<i>"+tg2[4]+"</i>";
	if (tg2[4]=="癸") tg2[4]="<i>"+tg2[4]+"</i>";
	
	if (mtg1[2]=="癸")   tg1[2]="<FONT color=#FF0000>"+tg1[2]+"</FONT>";
	if (mtg1[6]=="戊" ||mtg1[6]=="丙" ||mtg1[6]=="乙"  )
		tg1[6]="<FONT color=#FF0000>"+tg1[6]+"</FONT>";

	if (mtg1[8]=="庚" ||mtg1[8]=="丁" ||mtg1[8]=="己" )
		tg1[8]="<FONT color=#FF0000>"+tg1[8]+"</FONT>";

	if (mtg1[4]=="辛" ||mtg1[4]=="壬"  ) 
		 tg1[4]="<FONT color=#FF0000>"+tg1[4]+"</FONT>";

	if (mtg2[2]=="癸")  tg2[2]="<FONT color=#FF0000>"+tg2[2]+"</FONT>";
	if (mtg2[6]=="戊" ||mtg2[6]=="丙" ||mtg2[6]=="乙"  )
		tg2[6]="<FONT color=#FF0000>"+tg2[6]+"</FONT>";

	if (mtg2[8]=="庚" ||mtg2[8]=="丁" ||mtg2[8]=="己" )
		tg2[8]="<FONT color=#FF0000>"+tg2[8]+"</FONT>";

	if (mtg2[4]=="辛" ||mtg2[4]=="壬"  ) 
		 tg2[4]="<FONT color=#FF0000>"+tg2[4]+"</FONT>";

    if (mtg1[2]==(Gan[dg]) ) 
            tg1[2]="<FONT color=#FF0000>"+tg1[2]+"</FONT>";
        if (mtg2[2]==(Gan[dg]))
           tg2[2]="<FONT color=#FF0000>"+tg2[2]+"</FONT>";   

		 
	for (i=1;i<10;i++) {
		tiangan[i]=tg1[i]+tg2[i];
	}
	
	// 地盘
	digan[5]="";
	
	for (i=1;i<10;i++) {
		tg1[i]=digan[i].slice(0,1);
		tg2[i]=digan[i].slice(1,2);
		mtg1[i]=tg1[i];
		mtg2[i]=tg2[i];
	}
	if (tg1[3]=="戊") tg1[3]="<i>"+tg1[3]+"</i>";
	if (tg1[2]=="己") tg1[2]="<i>"+tg1[2]+"</i>";
	if (tg1[8]=="庚") tg1[8]="<i>"+tg1[8]+"</i>";
	if (tg1[9]=="辛") tg1[9]="<i>"+tg1[9]+"</i>";
	if (tg1[4]=="壬") tg1[4]="<i>"+tg1[4]+"</i>";
	if (tg1[4]=="癸") tg1[4]="<i>"+tg1[4]+"</i>";
	if (tg2[3]=="戊") tg2[3]="<i>"+tg2[3]+"</i>";
	if (tg2[2]=="己") tg2[2]="<i>"+tg2[2]+"</i>";
	if (tg2[8]=="庚") tg2[8]="<i>"+tg2[8]+"</i>";
	if (tg2[9]=="辛") tg2[9]="<i>"+tg2[9]+"</i>";
	if (tg2[4]=="壬") tg2[4]="<i>"+tg2[4]+"</i>";
	if (tg2[4]=="癸") tg2[4]="<i>"+tg2[4]+"</i>";
	
	if (mtg1[2]=="癸")   tg1[2]="<FONT color=#FF0000>"+tg1[2]+"</FONT>";
	if (mtg1[6]=="戊" ||mtg1[6]=="丙" ||mtg1[6]=="乙"  )
		tg1[6]="<FONT color=#FF0000>"+tg1[6]+"</FONT>";

	if (mtg1[8]=="庚" ||mtg1[8]=="丁" ||mtg1[8]=="己" )
		tg1[8]="<FONT color=#FF0000>"+tg1[8]+"</FONT>";

	if (mtg1[4]=="辛" ||mtg1[4]=="壬"  ) 
		 tg1[4]="<FONT color=#FF0000>"+tg1[4]+"</FONT>";

	if (mtg2[2]=="癸")  tg2[2]="<FONT color=#FF0000>"+tg2[2]+"</FONT>";
	if (mtg2[6]=="戊" ||mtg2[6]=="丙" ||mtg2[6]=="乙"  )
		tg2[6]="<FONT color=#FF0000>"+tg2[6]+"</FONT>";

	if (mtg2[8]=="庚" ||mtg2[8]=="丁" ||mtg2[8]=="己" )
		tg2[8]="<FONT color=#FF0000>"+tg2[8]+"</FONT>";

	if (mtg2[4]=="辛" ||mtg2[4]=="壬"  ) 
		 tg2[4]="<FONT color=#FF0000>"+tg2[4]+"</FONT>";

    if (mtg1[2]==(Gan[dg]) ) 
            tg1[2]="<FONT color=#FF0000>"+tg1[2]+"</FONT>";
        if (mtg2[2]==(Gan[dg]))
           tg2[2]="<FONT color=#FF0000>"+tg2[2]+"</FONT>";   

		 
	for (i=1;i<10;i++) {
		digan[i]=tg1[i]+tg2[i];
	}
	
	// 门迫
	
       if (menpan[1]=="生"|| menpan[1]=="死") menpan[1]="<i><FONT color=#FF0000>"+menpan[1]+"</FONT></i>";
        if (menpan[2]=="伤" || menpan[2]=="杜")  menpan[2]="<i><FONT color=#FF0000>"+menpan[2]+"</FONT></i>";
        if (menpan[3]=="开" || menpan[3]=="惊")  menpan[3]="<i><FONT color=#FF0000>"+menpan[3]+"</FONT></i>";
        if (menpan[4]=="开" || menpan[4]=="惊")  menpan[4]="<i><FONT color=#FF0000>"+menpan[4]+"</FONT></i>";
        if (menpan[6]=="景")  menpan[6]="<i><FONT color=#FF0000>"+menpan[6]+"</FONT></i>";
        if (menpan[7]=="景")  menpan[7]="<i><FONT color=#FF0000>"+menpan[7]+"</FONT></i>";
        if (menpan[8]=="伤" || menpan[8]=="杜" )  menpan[8]="<i><FONT color=#FF0000>"+menpan[8]+"</FONT></i>";
        if (menpan[9]=="休" ) menpan[9]="<i><FONT color=#FF0000>"+menpan[9]+"</FONT></i>";
   
	
	
	//== 显示排盘	

	
	var qm;
	qm="<br>";
	for(i=0;i<10;i++) heluo[i]="　";
	/*
	heluo[1]="<FONT color=#606000>兑</FONT>";
	heluo[2]="<FONT color=#606000>坎</FONT>";
	heluo[3]="<FONT color=#606000>艮</FONT>";
	heluo[4]="<FONT color=#606000>坤</FONT>";
	heluo[6]="<FONT color=#606000>离</FONT>";
	heluo[7]="<FONT color=#606000>巽</FONT>";
	heluo[8]="<FONT color=#606000>乾</FONT>";
	heluo[9]="<FONT color=#606000>震</FONT>";
	*/
	if (angan[2].slice(1,2)=="　") angan[2]="　"+angan[2].slice(0,1);
	if (angan[7].slice(1,7)=="　") angan[7]="　"+angan[7].slice(0,1);
	if (angan[6].slice(1,6)=="　") angan[6]="　"+angan[6].slice(0,1);	
	
	var bt3d4 = form1("tianmendihu").checked;
	t3d4=bt3d4&t3d4;
	
	if (!t3d4) {	
	    qm="<br><br>";
	    qm+="　"+maw[5] +"　　　　　　　"+angan[9]+"　　　　　　　"+maw[8]+"<br>";
	    qm+="　　┌────┬────┬────┐<br>";
	    qm+="　　│"+shenpan[4]+"　"+kong[4]+heluo[4]+"│"+shenpan[9]+"　"+kong[9]+heluo[9]+"│"+shenpan[2]+"　"+kong[2]+heluo[2]+"│<br>";
	    qm+=angan[4]+"│"+tiangan[4]+"　"+xinpan[4]+"│"+tiangan[9]+"　"+xinpan[9]+"│"+tiangan[2]+"　"+xinpan[2]+"│"+angan[2]+"<br>";
	    qm+="　　│"+digan[4]+"　"+menpan[4]+"│"+digan[9]+"　"+menpan[9]+"│"+digan[2]+"　"+menpan[2]+"│<br>";
	    qm+="　　├────┼────┼────┤<br>";
	    qm+="　　│"+shenpan[3]+"　"+kong[3]+heluo[3]+"│　　　　│"+shenpan[7]+"　"+kong[7]+heluo[7]+"│<br>";
	    qm+=angan[3]+"│"+tiangan[3]+"　"+xinpan[3]+"│　　　　│"+tiangan[7]+"　"+xinpan[7]+"│"+angan[7]+"<br>";
	    qm+="　　│"+digan[3]+"　"+menpan[3]+"│　　　"+angan[5].slice(0,1)+"│"+digan[7]+"　"+menpan[7]+"│<br>";
	    qm+="　　├────┼────┼────┤<br>";
	    qm+="　　│"+shenpan[8]+"　"+kong[8]+heluo[8]+"│"+shenpan[1]+"　"+kong[1]+heluo[1]+"│"+shenpan[6]+"　"+kong[6]+heluo[6]+"│<br>";
	    qm+=angan[8]+"│"+tiangan[8]+"　"+xinpan[8]+"│"+tiangan[1]+"　"+xinpan[1]+"│"+tiangan[6]+"　"+xinpan[6]+"│"+angan[6]+"<br>";
	    qm+="　　│"+digan[8]+"　"+menpan[8]+"│"+digan[1]+"　"+menpan[1]+"│"+digan[6]+"　"+menpan[6]+"│<br>";
	    qm+="　　└────┴────┴────┘<br>";
	    qm+="　"+maw[2] +"　　　　　　　"+angan[1]+"　　　　　　　"+maw[11]+"<br>" ;
    }
    else {
 	    qm="<br><br>";
		qm+="　　　　"+tianmen[5]+dihu[5]+"　　"+tianmen[6]+dihu[6]+"　　"+tianmen[7]+dihu[7]+"<br>";
	    qm+="　　"+maw[5]+"　　　　　　　"+angan[9]+"　　　"+"　　　　　"+maw[8]+"<br>";
	    qm+="　　　┌────┬────┬────┐<br>";
	    qm+=tianmen[4]+dihu[4]+"│"+shenpan[4]+"　"+kong[4]+heluo[4]+"│"+shenpan[9]+"　"+kong[9]+heluo[9]+"│"+shenpan[2]+"　"+kong[2]+heluo[2]+"│"+tianmen[8]+dihu[8]+"<br>";
	    qm+="　"+angan[4]+"│"+tiangan[4]+"　"+xinpan[4]+"│"+tiangan[9]+"　"+xinpan[9]+"│"+tiangan[2]+"　"+xinpan[2]+"│"+angan[2]+"<br>";
	    qm+="　　　│"+digan[4]+"　"+menpan[4]+"│"+digan[9]+"　"+menpan[9]+"│"+digan[2]+"　"+menpan[2]+"│<br>";
	    qm+="　　　├────┼────┼────┤<br>";
	    qm+=tianmen[3]+dihu[3]+"│"+shenpan[3]+"　"+kong[3]+heluo[3]+"│　　　　│"+shenpan[7]+"　"+kong[7]+heluo[7]+"│"+tianmen[9]+dihu[9]+"<br>";
	    qm+="　"+angan[3]+"│"+tiangan[3]+"　"+xinpan[3]+"│　　　　│"+tiangan[7]+"　"+xinpan[7]+"│"+angan[7]+"<br>";
	    qm+="　　　│"+digan[3]+"　"+menpan[3]+"│　　　"+angan[5].slice(0,1)+"│"+digan[7]+"　"+menpan[7]+"│<br>";
	    qm+="　　　├────┼────┼────┤<br>";
	    qm+=tianmen[2]+dihu[2]+"│"+shenpan[8]+"　"+kong[8]+heluo[8]+"│"+shenpan[1]+"　"+kong[1]+heluo[1]+"│"+shenpan[6]+"　"+kong[6]+heluo[6]+"│"+tianmen[10]+dihu[10]+"<br>";
	    qm+="　"+angan[8]+"│"+tiangan[8]+"　"+xinpan[8]+"│"+tiangan[1]+"　"+xinpan[1]+"│"+tiangan[6]+"　"+xinpan[6]+"│"+angan[6]+"<br>";
	    qm+="　　　│"+digan[8]+"　"+menpan[8]+"│"+digan[1]+"　"+menpan[1]+"│"+digan[6]+"　"+menpan[6]+"│<br>";
	    qm+="　　　└────┴────┴────┘<br>";
	     qm+="　　"+maw[2]+"　　　　　　　"+angan[1]+"　　　"+"　　　　　"+maw[11]+"<br>";
		qm+="　　　　"+tianmen[1]+dihu[1]+"　　"+tianmen[0]+dihu[0]+"　　"+tianmen[11]+dihu[11]+"<br>";
   
    
    
    }
	if (!cycling)
	qm+="<br><br> 道家正一派奇门遁甲排盘 <br>  老白作品 2008年 2月。";

	s+=qm;
	//document.write(outhead+s+outend);
	return (s);
}

function liuren()
{

	var tY = document.all.item("years").value;
	var tM = document.all.item("months").value;
	var tD = document.all.item("days").value;
	var tH = document.all.item("hours").value;
	var tMing= (document.all.item("lrming").value-1864)%60;
	var tlrys = form1("lryongshen").checked;
	var tys=Math.floor(document.all.item("lrys").value);
	
	var tyongshen=0;
	
	var Today=new Date(tY,tM-1,tD,tH,0,0);
		
	s="公历 :"+strDate(Today)+"<br> ";
	
	if (tH==23) { 
		Today.setHours(24);
		tH=0;
	}

    var lDObj = new Lunar(Today);				//农历
        lY    = lDObj.year;						//农历年
        lM    = lDObj.month;					//农历月
        lD    = Math.floor(lDObj.day);          //农历日
        lL    = lDObj.isLeap;					//农历是否闰月
        cY	  = lDObj.yearCyl;					//干支年
        cM	  =	lDObj.monCyl;					//干支月
        cD    = Math.floor(lDObj.dayCyl);					//干支日
	


	
	s+="农历 :"+lY+"年";
	if (lL) s+="闰";
	s+=monthName[lM%12]+cDay(lD)+"日 <br>";
	
	tZhi=Math.round(tH/2);
	hGan=cD%10;
	if (hGan>4) hGan-=5;
	hCyl=hGan*12+tZhi;

	
	tmp1=GetTerm(Today);
	if (tmp1>23) tmp1=0;
    solarTerms1 = solarTerm[tmp1];
    if (tmp1==0) tmp2=23;
    else tmp2=tmp1-1; 
    solarTerms2 = solarTerm[tmp2];    
    jiang=11-yuejiang[tmp2];

   	s+="四柱: <font color=#000000><b>"+cyclical(cY)+"　"+cyclical(cM)+"　"+cyclical(cD)+"　"+cyclical(hCyl)+"</b></font><br>"; 
	s+="节气:"+solarTerms2+"～"+solarTerms1+"　";
	s+="月将:"+Zhi[jiang]+" 命:<font color=#0000FF>"+Zhi[tMing%12]+"</font>";

	// == 用神 ==============================
	if (tlrys) tyongshen=tys;
	else tyongshen=cD;
	tyongshen=tyongshen%60;
	
	//== 查旬首 马星 旬空=============================	
	var  pp;
	xunshou=tyongshen%60;
	xunshou=Math.floor(xunshou/10)*10;
	xunkong1=(xunshou+10)%12;
	xunkong2=(xunshou+11)%12;
	xunma=(xunshou+3)%12;
	maxing=YiMa[tyongshen%4];
	for (i=0;i<12;i++) maw[i]="　";
	maw[YiMa[tyongshen%4]]="<font color=#ff0000>马</font>";
	dg=Math.floor(xunshou/10)+4;
    
	var tianpan = new Array(12);
    for (i=0;i<12;i++) {
        k=(jiang+i)%12;
		tianmen[(hCyl+i)%12]=Zhi[k];
		if (k==xunkong1 || k==xunkong2) {
			tianmen[(hCyl+i)%12]="<font color=#FF00FF>"+Zhi[k]+"</font>";
		}
		tianpan[(hCyl+i)%12]=k;
	}
	
	s+="</br>空亡:"+cyclical(xunshou)+"旬 <font color=#000080>"+Zhi[xunkong1]+Zhi[xunkong2]+"</font> 空  马星 <font color=#000080>"+Zhi[maxing]+"</font><br>";		
	
	//== 12天官 =====================================
	var tianguan = new Array(12);
	var tianguantable=new Array("贵","滕","朱","六","勾","青","空","白","常","玄","阴","后");
	var guirentable= new Array( 1,0,11,11,1,0,1,6,5,5, // 昼
								 7,8,9,9,7,8,7,2,3,3); // 夜
	
	var zhouye=1; 
	if (hCyl%12>=3 && hCyl%12<=8) zhouye=0;

	var guiren=guirentable[zhouye*10+tyongshen%10];
	var u;
	for ( u=0;u<12;u++) 
		if (tianpan[u]==guiren) break;
	
	var shunni=1;
	if (u>4 && u<11)  shunni=11;
	var vv=0,v;
	for ( v=0;v<12;v++) {
		tianguan[(u+v)%12]=vv;
		vv=(vv+shunni)%12;
	}	
	
	// == 排干==========
	var nagan = new Array(12);
	v=-tianpan[0];
	var rigan=tyongshen%10;
	var nazhi=tyongshen%12;
	for (i=0;i<12;i++) 
		if (nazhi==tianpan[i]) break;
	nazhi=i;
	var jiazhi=(12+nazhi-rigan)%12;
	for (i=0;i<12;i++) {
		nagan[(i+jiazhi)%12]=i%10;
	}
	
	//==四课 ===========================================
	var sk = new Array(8);
	var fuyinzhi= new Array(3,7,5,0,10,8,0,10,2,3,1,5);
	var  jigong=new Array(2,4,5,7,5,7,8,10,11,1);
	var fuyinzhi= new Array (0,0,3,0,1,1,10,7,2,2,5,8,3,3,0,3,4,4,10,7,5,5,8,2,
		6,6,0,3,7,7,1,10,8,8,5,2, 9,9,3,0,10,10,7,1,11,11,5,8);
	// ????
	sk[0]=rigan;
	sk[4]=tyongshen%12;
	if (v==0) { 
		sk[1]=fuyinzhi[jigong[rigan%10]*4+1];
		sk[2]=fuyinzhi[jigong[rigan%10]*4+2];
		sk[3]=fuyinzhi[jigong[rigan%10]*4+3];

		sk[5]=fuyinzhi[sk[4]*4+1];
		sk[6]=fuyinzhi[sk[4]*4+2];
		sk[7]=fuyinzhi[sk[4]*4+3];
	}
	else {
		sk[1]=tianpan[jigong[rigan%10]];
		sk[2]=tianpan[sk[1]];
		sk[3]=tianpan[sk[2]];

		sk[5]=tianpan[sk[4]];
		sk[6]=tianpan[sk[5]];
		sk[7]=tianpan[sk[6]];
	}

	//==三传 =============
	var sc = new Array(3);
	xunshou=Math.floor((hCyl%60)/10)*10;
	var xunshouzhi=xunshou%12;
	sc[0]=(hCyl%12-xunshouzhi+12)%12+xunshou;
	sc[1]=(tianpan[(jiang+v+12)%12]-xunshouzhi+12)%12+xunshou;
	sc[2]=(tMing-xunshouzhi+12)%12+xunshou;

	//== 显示排盘
	var dipan = new Array(12);
	for (i=0;i<12;i++) 
		if (i==xunkong1 || i==xunkong2) dipan[i]="<font color=#FFA0FF>"+Zhi[i]+"</font>";
		else dipan[i]="<font color=#A0A0A0>"+Zhi[i]+"</font>";
	var d_nagan = new Array(12);
	for (i=0;i<12;i++) d_nagan[i]="<font color=#00A0A0>"+Gan[nagan[i]]+"</font>";
	var d_tianguan = new Array(12);
	for (i=0;i<12;i++) d_tianguan[i]="<font color=#E0E040>"+tianguantable[tianguan[i]]+"</font>";
	
	var qm;
	qm="<br>";
	qm+="　　　　　"+d_nagan[5]+d_nagan[6]+d_nagan[7]+d_nagan[8]+"　　　　　　　<br>";
	qm+="　　　　　"+d_tianguan[5]+d_tianguan[6]+d_tianguan[7]+d_tianguan[8]+"　　　　　　　<br>";
	qm+="　　　　　"+tianmen[5]+tianmen[6]+tianmen[7]+tianmen[8]+"　　　　　　　<br>";
	qm+="　　　　　"+dipan[5]+dipan[6]+dipan[7]+dipan[8]+"　　　　　　　<br>";
	qm+="　　"+d_nagan[4]+d_tianguan[4]+tianmen[4]+dipan[4]+"　　"+dipan[9]+tianmen[9]+d_tianguan[9]+d_nagan[9]+"　　　　<br>";
	qm+="　　"+d_nagan[3]+d_tianguan[3]+tianmen[3]+dipan[3]+"　　"+dipan[10]+tianmen[10]+d_tianguan[10]+d_nagan[10]+"　　　　<br>";
	qm+="　　　　　"+dipan[2]+dipan[1]+dipan[0]+dipan[11]+"　　　　　　　<br>";
	qm+="　　　　　"+tianmen[2]+tianmen[1]+tianmen[0]+tianmen[11]+"　　　　　　　<br>";
	qm+="　　　　　"+d_tianguan[2]+d_tianguan[1]+d_tianguan[0]+d_tianguan[11]+"　　　　　　　<br>";
	qm+="　　　　　"+d_nagan[2]+d_nagan[1]+d_nagan[0]+d_nagan[11]+"　　　　　　　<br>";

	qm+="<br>";
	//四课
	var d_sk = new Array(8);
	d_sk[0]="<font color=FF0000>"+Gan[sk[0]]+"</font>";
	d_sk[4]="<font color=FF0000>"+Zhi[sk[4]]+"</font>";
	for (i=1;i<8;i++)
		if (i!=4) 
			d_sk[i]=Zhi[sk[i]];
			
	qm+="　　　　　　"+d_sk[3]+d_sk[7]+"　　　　　　　　<br>";
	qm+="　　　　　　"+d_sk[2]+d_sk[6]+"　　　　　　　　<br>";
	qm+="　　　　　　"+d_sk[1]+d_sk[5]+"　　　　　　　　<br>";
	qm+="　　　　　　"+d_sk[0]+d_sk[4]+"　　　　　　　　<br>";
	qm+="<br>";

	//三传
	var d_sc = new Array(3);
	var it;
	for (it=0;it<3;it++) {
		d_sc[it]=Zhi[sc[it]%12];
		d_sc[it]+=Gan[sc[it]%10];
		if ((sc[it]%12)==xunkong1 || (sc[it]%12)==xunkong2) d_sc[it]+="<font color=0x0000FF>○</font>";
		else if((sc[it]%12)==tianpan[xunkong1%12] || (sc[it]%12)==tianpan[xunkong2%12])
		d_sc[it]+="<font color=0x0000FF>◎</font>";
		else d_sc[it]+="　";
		d_sc[it]+="<font color=#E0E040>"+tianguantable[tianguan[(v+sc[it]%12+12)%12]]+"</font>";


	}
	
	qm+="　　　　　"+d_sc[0]+"　　　　　　　<br>";
	qm+="　　　　　"+d_sc[1]+"　　　　　　　<br>";
	qm+="　　　　　"+d_sc[2]+"　　　　　　　<br>";
	qm+="<br>";

	output.innerHTML=s+qm;
	scroller(pan,10);
	
}
-->
</SCRIPT>
<body> 

<span class="style2"><a name="paipanpoint"></a></span>
<table width="100%" height="80%"  border="0">
  <tr>
    <td colspan="3" align="center" valign="middle"><p align="center" class="style2">&nbsp;</p>
        <p align="center" class="style2">正一教道家排盘程序 V2.0</p>
        <form name="form1" method="post" action="">
          <table width="100%" border="0">
            <tr>
              <td height="23" colspan="2" align="center">年：
                  <SELECT style="WIDTH: 55px" name=years ID=select>
                    <SCRIPT language=JScript> var j, k;j = new Date();k = j.getFullYear();for (i=1920;i<2039;i++){document.write("<option value=" + i + (i == k ? " selected>" : ">") + i + "</option>");}</SCRIPT>
                  </SELECT>
              月：
              <SELECT style="WIDTH: 40px" name=months ID=select2>
                <SCRIPT language=JScript>var j, k;j = new Date();k = j.getMonth()+1;for (i=1;i<=12;i++){document.write("<option value=" + i + (i == k ? " selected>" : ">") + i + "</option>")}</SCRIPT>
              </SELECT>
              日：
              <SELECT style="WIDTH: 40px" name=days ID=select3>
                <SCRIPT language=JScript>var j, k;j = new Date();k = j.getDate();for (i=1;i<=31;i++){document.write("<option value=" + i + (i == k ? " selected>" : ">") + i + "</option>")}</SCRIPT>
              </SELECT>
              时：
              <SELECT style="WIDTH: 40px" name=hours ID=select4>
                <SCRIPT language=JScript.Encode>var j, k;j = new Date();k = j.getHours();for (i=0;i<=23;i++){document.write("<option value=" + i + (i == k ? " selected>" : ">") + i + "</option>")}</SCRIPT>
              </SELECT>
              分：
              <SELECT style="WIDTH: 40px" name=mins ID=select5>
                <SCRIPT language=JScript> var j, k;j = new Date();k=j.getMinutes();for (i=0;i<60;i++){ document.write("<option value=" + i + (i == k ? " selected>" : ">") + i + "</option>");}</SCRIPT>
            </SELECT></td>
            </tr>
            <tr>
              <td colspan="2" align="center"><p><br>
                自选局
                  <SELECT name=zxj size="1" ID=select7 style="WIDTH: 40px">
                    <option value="-1">无</option>
                    <option value="0">阴9</option>
                    <option value="1">阴8</option>
                    <option value="2">阴7</option>
                    <option value="3">阴6</option>
                    <option value="4">阴5</option>
                    <option value="5">阴4</option>
                    <option value="6">阴3</option>
                    <option value="7">阴2</option>
                    <option value="8">阴1</option>
                    <option value="9">阳1</option>
                    <option value="10">阳2</option>
                    <option value="11">阳3</option>
                    <option value="12">阳4</option>
                    <option value="13">阳5</option>
                    <option value="14">阳6</option>
                    <option value="15">阳7</option>
                    <option value="16">阳8</option>
                    <option value="17">阳9</option>
                    <SCRIPT language=JScript> </SCRIPT>
                                                      </SELECT>
</p>
                  <p>
                    <input name="tianmendihu" type="checkbox" id="tianmendihu" value="NO">
显示天门地户</p>
                  <p>&nbsp;</p></td>
            </tr>
            <tr>
              <td colspan="2" align="center"><p>
                  <input id=testButton  onClick=paipan() type=button value=王凤麟道家正一派排盘 name=testButton></p>
                <p>年命:
                  <select style="WIDTH: 55px" name=lrming id=select10>
                    <script language=JScript> var j, k;j = new Date();k = j.getFullYear();for (i=1920;i<2019;i++){document.write("<option value=" + i + (i == k ? " selected>" : ">") + i + "</option>");}</script>
                  </select>
                  &nbsp;&nbsp;
                  <label>
                  <input name="lryongshen" type="checkbox" id="lryongshen" value="NONO">
                  </label>
                  用神:
                  <select name=lrys id=select11 style="WIDTH: 55px">
                    <script language=JScript> var i;for (i=0;i<60;i++){document.write("<option value=" + i+ ">"+ Gan[i%10]+Zhi[i%12]+ "</option>");}</script>
                  </select>&nbsp;&nbsp;
                  <input type="button" name="liurenpaipan"  onClick="liuren();" value="六壬排盘">
                  <br>
                  <br>
                  <br>
                </p>
              </td>
            </tr>
            <tr>
              <td colspan="2" align="center"><p>
                <label></label>
                <input name="reset" type="reset" id=reset2 value="重置为当前时间">
                <br>
                
              </td>
            </tr>
            <tr>
              <td colspan="2" align="center">&nbsp;</td>
            </tr>
          </table>
        </form>
        <p align="center">无极生太极，太极生两仪，两仪生四象，四象生八卦，八卦定乾坤。 </p></td>
  </tr>
  <tr>
    <td colspan="3" align="center" valign="middle"><p>&nbsp;</p>
    <p>&nbsp;</p>
    <p>&nbsp;</p>
    <p>&nbsp;</p>
    <p>&nbsp;</p>
    <p>&nbsp;</p>
    <p align="right"><a name="pan"></a><span class="style3"><a href="#paipanpoint">返回排盘界面</a></span></p></td>
  </tr>
  <tr>
    <td width="22%" align="center" valign="middle">&nbsp;</td>
    <td width="53%" align="left" valign="middle"><span id=output>&nbsp;</span></td>
    <td width="25%" align="center" valign="middle">&nbsp;</td>
  </tr>
</table>

</body>
</html>
