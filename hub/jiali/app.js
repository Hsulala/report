(function(){
"use strict";
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var fmt=function(n){return n.toLocaleString("en-US")};
var ic=function(n){return '<svg class="ic" aria-hidden="true"><use href="#i-'+n+'"/></svg>'};

/* 路徑 */
$("#path").innerHTML=[
 ["search","買家搜尋","團體服、制服訂做、公司制服、客製帽",0],
 ["mega","看見結果","廣告、自然結果、AI 摘要",1],
 ["doc","進入頁面","價格、起訂量、交期的文章與分類頁",1],
 ["chat","詢問","詢價車、LINE、電話",1]
].map(function(n,i){return '<div class="node'+(n[3]?' me':'')+'" style="--k:'+i+'"><span class="ib">'+ic(n[0])+'</span><b>'+n[1]+'</b><span>'+n[2]+'</span>'+(n[3]?'<em>我們改善</em>':'')+'</div>'}).join("");

/* 關鍵字：[詞,量,低,高] Google Ads 台灣 2026/12/11，已排除他牌與品牌字 */
var KW={
 "團體與制服":{rows:[["團體服",3600,27.80,70.24],["制服訂做",1000,25.05,80.35],["公司制服",590,25.15,61.57],["團體服製作",480,33.68,111.18],["團體制服",480,32.99,78.73],["團體服訂製",210,32.58,94.09],["少量團體服製作",210,23.36,75.84],["工作服訂做",210,22.22,59.02],["公司制服設計",140,24.05,51.43],["公司團體服",140,30.13,76.58],["團服訂做",110,31.03,88.65],["團體服設計",110,23.78,54.59]],
  note:"「團體服」月搜尋量 3,600，是這組最大的字，廣告競爭中等（指數 45）。其他字多數是高競爭，頁首出價落在 NT$22 至 111 之間。"},
 "品項":{rows:[["帆布袋客製",720,20.56,81.85],["客製化t恤",320,23.50,67.66],["客製化帆布袋",320,26.78,87.66],["客製化帽子",210,14.04,50.07],["polo衫訂製",170,40.58,110.73],["客製t恤",170,23.38,56.10],["帽子訂製",110,14.96,40.85],["帽子客製化",110,16.86,50.15],["圍裙訂製",110,8.27,42.19],["客製帽子",90,11.38,42.16],["客製圍裙",50,8.04,40.30],["客製化漁夫帽",40,18.89,55.55]],
  note:"帆布袋客製的月搜尋量 720 是品項裡最大的，帽子與 T 恤各約 100 至 300。品項字適合放在分類頁與文章裡一起經營。"},
 "買家情境":{rows:[["少量團體服製作",210,23.36,75.84],["公司制服設計",140,24.05,51.43],["團體服設計",110,23.78,54.59],["公司制服推薦",90,24.93,59.45],["制服訂做價格",70,16.44,48.84],["polo衫訂製少量",70,21.37,57.37],["制服訂做推薦",50,24.21,72.06],["客製化衣服廠商",50,23.69,90.79]],
  note:"買家會問少量、設計、推薦與價格。這些是文章最容易接上的題目，佳利的 50 件起訂與免費設計正好回答。"}
};
var kwTabs=Object.keys(KW),kwCur=kwTabs[0];
function renderKw(){
 $("#kwtabs").innerHTML=kwTabs.map(function(t){return '<button type="button" role="tab" class="chip" aria-selected="'+(t===kwCur)+'" data-t="'+t+'">'+t+'</button>'}).join("");
 var d=KW[kwCur];
 $("#kwgrid").innerHTML=d.rows.map(function(r,i){return '<div class="kw" style="--k:'+(i%6)+'"><b>'+r[0]+'</b><span><i>'+fmt(r[1])+'</i>NT$'+r[2].toFixed(2)+' ～ '+r[3].toFixed(2)+'</span></div>'}).join("");
 $("#kwgrid").classList.add("in");
 $("#kwnote").textContent=d.note;
 $$("#kwtabs .chip").forEach(function(b){b.onclick=function(){kwCur=b.getAttribute("data-t");renderKw()};b.onkeydown=function(e){var i=kwTabs.indexOf(kwCur);if(e.key==="ArrowRight"){kwCur=kwTabs[(i+1)%kwTabs.length]}else if(e.key==="ArrowLeft"){kwCur=kwTabs[(i+kwTabs.length-1)%kwTabs.length]}else return;renderKw();var n=$$("#kwtabs .chip")[kwTabs.indexOf(kwCur)];n&&n.focus();e.preventDefault()}});
}
renderKw();

/* 文章示範 */
var ST=[
 ["開頭：直接回答","團體服訂製沒有固定價格，通常依件數、款式、布料與工藝（印刷、刺繡）決定；佳利 50 件起訂，確認樣品後再量產。","對應「團體服訂製的價格是多少」。前兩句回答完，買家才會往下讀，也方便 Google 與 AI 摘要擷取。"],
 ["影響價格的因素","用表格列出：件數、款式（POLO、T 恤、外套）、布料、印刷或刺繡方式、LOGO 位置與數量。","不寫死金額，買家知道要準備哪些資訊來詢價；對應「制服訂做價格」這類搜尋。"],
 ["要多久：交期怎麼算","說明從洽詢、確認圖檔、簽約付訂金、約 30 個工作天生產到出貨的流程，以及急單的處理方式。","對應「訂做制服要多久」。佳利官網已有流程，改寫成買家看得懂的時程。"],
 ["少量怎麼做","說明 50 件起訂的款式範圍、免費設計與調整、沒有設計團隊怎麼開始。","對應「少量團體服製作」月搜尋量 210，也是佳利和需要 100 件以上的同業的差異。"],
 ["合作案例","挑一個可公開的案例，寫需求、款式、工藝、完工照片與使用場合。","案例是佳利最有說服力的素材，也讓文章和一般的報價頁拉開差距。"],
 ["接到詢問","加入詢價車、LINE 或電話，附上「提供 LOGO 檔與預計件數」的準備清單。","讀完的人最需要一個馬上能行動的入口，電話與 LINE 放在文章中段與結尾。"]
];
$("#steps").innerHTML=ST.map(function(s,i){return '<div class="step" style="--k:'+i+'"><div class="no">'+(i+1)+'</div><div><h3>'+s[0]+'</h3><p>'+s[1]+'</p><p class="why">'+s[2]+'</p></div></div>'}).join("");

/* 案例 */
var CASES={
 "禮哇客":{
  lead:"禮哇客做企業贈品與客製紀念品，和佳利一樣是企業客製、有需求才找人的生意。2025/10/20 開始 SEO，網站資料從 2025/10/19 起可查，這張圖取完整月份。",
  months:["25/11","25/12","26/01","26/02","26/03","26/04","26/05","26/06","26/07","26/08","26/09","26/10"],
  imp:[5736,8645,11000,8762,25000,25000,21000,34000,38000,42000,47000,46000],
  appr:[0,0,1,0,1,1,1,1,1,1,1,1],
  clk:[193,277,398,351,661,896,973,1527,1959,2181,2502,2404],
  res:[["14,787 次","Google 搜尋點擊；曝光 321,988 次（2025/10/19–2026/11/04，382 天）"],["約 12.5 倍","單月點擊：2025/11 為 193，2026/10 為 2,404"],["每天約 30 組","客戶回報的詢問（電話、LINE、網站）；累積表單超過 400 筆；初期約每天 1–2 組"]],
  src:"資料來源：瑪卡鎷客戶成效頁（Google Search Console 匯出），禮哇客，2025/10/19–2026/11/04，月走勢取 2025/11 至 2026/10 完整月份。曝光標「約」者為頁面四捨五入到萬的數字。詢問數為客戶回報，不是系統統計。2026/10 點擊較 2026/09 下降 3.9%，可能受季節與其他行銷影響。"},
 "污水管博士":{
  lead:"污水管博士做水刀通管與馬桶、排水管疏通，客群是有急需的屋主與社區管委會。網站資料從 2025 年 8 月起可查，內容全是文章，沒有廣告。",
  months:["25/08","25/09","25/10","25/11","25/12","26/01","26/02","26/03","26/04","26/05","26/06","26/07","26/08","26/09","26/10","26/11"],
  imp:[227,689,1940,4330,10100,17400,22800,42000,61200,64400,78400,78000,63700,73500,81200,77000],
  appr:[0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1],
  clk:[13,17,63,139,306,485,612,962,1200,1240,1770,1700,1500,1690,1490,1360],
  res:[["14,600 次","點擊；曝光約 68.1 萬次（2025/08/03–2026/12/02）"],["約 4.4 倍","單月點擊：2025/12 為 306，2026/11 為 1,360"],["38 頁","有搜尋成效的頁面，全部是文章"]],
  src:"資料來源：Google Search Console，污水管博士整站，網頁搜尋，2025/08/03–2026/12/02，月走勢取 2025/08 至 2026/11。曝光標「約」者為畫面四捨五入到萬的數字。"},
 "清潔特攻隊":{
  lead:"清潔特攻隊有兩個網站：.com.tw 做了文章與 SEO，.com 是其他公司架設、沒做 SEO 的網站。同品牌、同樣看 Search Console，差距很明顯。",
  months:["25/10","25/11","25/12","26/01","26/02","26/03","26/04","26/05","26/06","26/07","26/08","26/09","26/10","26/11"],
  imp:[71,104,298,429,746,1868,3203,9742,19107,25641,30478,29831,28680,26133],
  appr:[0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  clk:[4,4,9,5,9,26,58,149,318,424,576,471,398,310],
  clk2:[null,null,null,null,null,null,null,62,64,62,58,72,43,48],clk2n:"沒做 SEO 的另一個網站（點擊）",
  res:[["約 7.2 倍","2026/06–11 六個完整月的點擊：做 SEO 的站 2,497 次，另一站 347 次"],["約 12.3 倍","同期曝光：做 SEO 的站 159,870 次，另一站 12,986 次"],["2,810 次","做 SEO 的站累計點擊；曝光約 18.1 萬次（2025/10/13–2026/12/05）"]],
  src:"資料來源：Google Search Console，super-cleaning-team.com.tw 2025/10/13 起、www.super-cleaning-team.com 2026/05/07 起（可查資料的起點），皆至 2026/12/05，月走勢取到 2026/11。兩站內容與上線時間不同，是同品牌的對照，不是條件完全相同的實驗。"}
};
var cNames=Object.keys(CASES),cCur=cNames[0],mSel=-1;
function nice(m){var p=Math.pow(10,Math.floor(Math.log10(m)));var f=m/p;return (f<=1?1:f<=2?2:f<=5?5:10)*p}
function renderCase(){
 var c=CASES[cCur];mSel=c.months.length-1;
 $("#casetabs").innerHTML=cNames.map(function(t){return '<button type="button" role="tab" class="chip" aria-selected="'+(t===cCur)+'" data-t="'+t+'">'+t+'</button>'}).join("");
 $$("#casetabs .chip").forEach(function(b){b.onclick=function(){cCur=b.getAttribute("data-t");renderCase()}});
 $("#caselead").textContent=c.lead;
 var L='<span><i style="border-color:#b8895a;border-top-style:dashed"></i>曝光次數（左軸）</span><span><i style="border-color:#1c1b19"></i>點擊次數（右軸）</span>'+(c.clk2?'<span><i style="border-color:#8a8680;border-top-style:dotted"></i>'+c.clk2n+'（右軸）</span>':'');
 $("#legend").innerHTML=L+'<span>兩條線各用自己的縱軸，線的高低不代表兩者數量大小</span>';
 $("#res").innerHTML=c.res.map(function(r,i){return '<div style="--k:'+i+'"><b>'+r[0]+'</b><span>'+r[1]+'</span></div>'}).join("");$("#res").classList.add("in");
 $("#casesrc").textContent=c.src;
 $("#months").innerHTML=c.months.map(function(m,i){return '<button type="button" class="mchip" data-i="'+i+'" aria-pressed="'+(i===mSel)+'">20'+m+'</button>'}).join("");
 $$("#months .mchip").forEach(function(b){b.onclick=function(){mSel=+b.getAttribute("data-i");draw()}});
 var rows='<thead><tr><th>月份</th><th class="n">曝光</th><th class="n">點擊</th>'+(c.clk2?'<th class="n">另一站點擊</th>':'')+'</tr></thead><tbody>';
 c.months.forEach(function(m,i){rows+='<tr><td>20'+m+'</td><td class="n">'+(c.appr[i]?'約 ':'')+fmt(c.imp[i])+'</td><td class="n">'+fmt(c.clk[i])+'</td>'+(c.clk2?'<td class="n">'+(c.clk2[i]==null?'尚未取得':fmt(c.clk2[i]))+'</td>':'')+'</tr>'});
 $("#mtable").innerHTML=rows+'</tbody>';
 draw();
}
function draw(){
 var c=CASES[cCur],W=760,H=300,pl=62,pr=62,pt=14,pb=34,n=c.months.length;
 var mi=nice(Math.max.apply(null,c.imp)),mc=nice(Math.max.apply(null,c.clk.concat((c.clk2||[]).filter(function(v){return v!=null}))));
 var x=function(i){return pl+(W-pl-pr)*i/(n-1)},yi=function(v){return pt+(H-pt-pb)*(1-v/mi)},yc=function(v){return pt+(H-pt-pb)*(1-v/mc)};
 var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+cCur+' 曝光與點擊逐月曲線">';
 for(var g=0;g<=4;g++){var yy=pt+(H-pt-pb)*g/4;s+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+yy+'" y2="'+yy+'" stroke="#e2d8cb"/><text x="'+(pl-8)+'" y="'+(yy+4)+'" text-anchor="end" font-size="11" fill="#8a6a47">'+fmt(Math.round(mi*(1-g/4)))+'</text><text x="'+(W-pr+8)+'" y="'+(yy+4)+'" font-size="11" fill="#1c1b19">'+fmt(Math.round(mc*(1-g/4)))+'</text>'}
 c.months.forEach(function(m,i){if(i%2===0||n<10)s+='<text x="'+x(i)+'" y="'+(H-10)+'" text-anchor="middle" font-size="11" fill="#5d5a55">'+m+'</text>'});
 var path=function(arr,f){var d="",st=false;arr.forEach(function(v,i){if(v==null){st=false;return}d+=(st?"L":"M")+x(i).toFixed(1)+" "+f(v).toFixed(1)+" ";st=true});return d};
 s+='<path id="l1" d="'+path(c.imp,yi)+'" fill="none" stroke="#b8895a" stroke-width="2.4" stroke-dasharray="7 5"/>';
 if(c.clk2)s+='<path id="l3" d="'+path(c.clk2,yc)+'" fill="none" stroke="#8a8680" stroke-width="2.2" stroke-dasharray="2 4"/>';
 s+='<path id="l2" d="'+path(c.clk,yc)+'" fill="none" stroke="#1c1b19" stroke-width="2.6"/>';
 s+='<line x1="'+x(mSel)+'" x2="'+x(mSel)+'" y1="'+pt+'" y2="'+(H-pb)+'" stroke="#1c1b19" stroke-opacity=".25"/><circle cx="'+x(mSel)+'" cy="'+yi(c.imp[mSel])+'" r="5" fill="'+(c.appr[mSel]?'#fff':'#b8895a')+'" stroke="#b8895a" stroke-width="2"/><circle cx="'+x(mSel)+'" cy="'+yc(c.clk[mSel])+'" r="5" fill="#1c1b19"/></svg>';
 $("#chart").innerHTML=s;
 $$("#months .mchip").forEach(function(b){b.setAttribute("aria-pressed",+b.getAttribute("data-i")===mSel)});
 $("#readout").textContent="20"+c.months[mSel]+"　曝光 "+(c.appr[mSel]?"約 ":"")+fmt(c.imp[mSel])+" 次　點擊 "+fmt(c.clk[mSel])+" 次"+(c.clk2?"　另一站點擊 "+(c.clk2[mSel]==null?"尚未取得":fmt(c.clk2[mSel])+" 次"):"");
 if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&!draw.done){draw.done=1;[ "l1","l2","l3"].forEach(function(id){var p=document.getElementById(id);if(!p)return;var L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.getBoundingClientRect();p.style.transition="stroke-dashoffset 1.4s ease";p.style.strokeDashoffset=0;setTimeout(function(){p.style.strokeDasharray=id==="l1"?"7 5":id==="l3"?"2 4":"none";p.style.transition=""},1500)})}
}
renderCase();

/* 方案：未稅；每期 = 總價 ÷ 期數 */
var PL=[{y:"1 年",total:180000,n:10,p:12,m:12},{y:"2 年",total:240000,n:20,p:24,m:24},{y:"3 年",total:300000,n:30,p:24,m:36}];
var pSel=-1;
function renderPlans(){
 $("#plans").innerHTML=PL.map(function(p,i){var per=p.total/p.p,avg=Math.round(p.total/p.m);return '<button type="button" role="radio" class="plan" aria-checked="'+(i===pSel)+'" tabindex="'+((pSel<0?i===0:i===pSel)?0:-1)+'" data-i="'+i+'" style="--k:'+i+'"><div class="y"><span>'+p.y+'</span><span class="dot"></span></div><div class="per">NT$'+fmt(Math.round(per))+' <small>／期</small></div><div class="sub">每期付款，'+p.p+' 期零利率，未稅</div><dl><dt>合約總價</dt><dd>NT$'+fmt(p.total)+'</dd><dt>服務期間</dt><dd>'+p.m+' 個月</dd><dt>文章總量</dt><dd>'+p.n+' 篇</dd><dt>平均每月投入</dt><dd>NT$'+fmt(avg)+'</dd></dl></button>'}).join("");
 $("#plans").classList.add("in");
 $$("#plans .plan").forEach(function(b){b.onclick=function(){pSel=+b.getAttribute("data-i");renderPlans();detail()};b.onkeydown=function(e){var i=pSel<0?0:pSel;if(e.key==="ArrowRight"||e.key==="ArrowDown")i=(i+1)%PL.length;else if(e.key==="ArrowLeft"||e.key==="ArrowUp")i=(i+PL.length-1)%PL.length;else return;pSel=i;renderPlans();detail();$$("#plans .plan")[i].focus();e.preventDefault()}});
}
function detail(){
 var p=PL[pSel];
 $("#pdetail").innerHTML='<b>'+p.y+'方案</b>：服務 '+p.m+' 個月，共 '+p.n+' 篇文章，網站上線後每月持續上架；合約總價 NT$'+fmt(p.total)+'（未稅），分 '+p.p+' 期零利率，每期 NT$'+fmt(Math.round(p.total/p.p))+'。平均每月投入（按服務期間攤算）為 NT$'+fmt(Math.round(p.total/p.m))+'，只是比較用的金額，不是另一種付款方式。方案包含網站優化，選擇僅作比較，不代表簽約。';
}
renderPlans();

/* 選單 */
var secs=$$("section.slide");
$("#pop").innerHTML='<div class="sep">章節</div>'+secs.map(function(s){return '<button type="button" data-id="'+s.id+'">'+s.getAttribute("data-title")+'</button>'}).join("");
var menu=$("#menu"),mb=$("#menub");
mb.onclick=function(){var o=menu.classList.toggle("open");mb.setAttribute("aria-expanded",o)};
$$("#pop button").forEach(function(b){b.onclick=function(){var t=document.getElementById(b.getAttribute("data-id"));t&&t.scrollIntoView({behavior:"smooth",block:"start"});menu.classList.remove("open");mb.setAttribute("aria-expanded","false")}});
document.addEventListener("click",function(e){if(!menu.contains(e.target)){menu.classList.remove("open")}});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){menu.classList.remove("open");lb.classList.remove("open")}});

/* 放大圖 */
var lb=$("#lb");
$$(".shot-b").forEach(function(b){b.onclick=function(){$("#lbi").src=b.getAttribute("data-img");$("#lbi").alt=b.getAttribute("data-alt");lb.classList.add("open");$("#lbc").focus()}});
$("#lbc").onclick=function(){lb.classList.remove("open")};
lb.onclick=function(e){if(e.target===lb)lb.classList.remove("open")};

/* 進場 */
var els=$$(".rv,h2,.flow,.strip,.steps,.kwgrid,.res,.plans");
if("IntersectionObserver" in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12,rootMargin:"0px 0px -4% 0px"});
 els.forEach(function(e){io.observe(e)});
}else els.forEach(function(e){e.classList.add("in")});
})();
