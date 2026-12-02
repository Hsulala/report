(function(){
"use strict";
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fmt(n){return Number(n).toLocaleString("en-US")}
function tabs(id,items,onSel,keep){
 var box=$("#"+id);if(!box)return;
 box.innerHTML=items.map(function(it,i){return '<button type="button" class="chip" role="tab" data-i="'+i+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'">'+esc(it.label||it.t)+'</button>'}).join("");
 function sel(i,first){
  $$(".chip",box).forEach(function(b,k){b.setAttribute("aria-selected",String(k===i));b.tabIndex=k===i?0:-1});
  onSel(items[i],i,first);
 }
 box.addEventListener("click",function(e){var b=e.target.closest("button");if(b)sel(+b.dataset.i)});
 box.addEventListener("keydown",function(e){
  var b=e.target.closest("button");if(!b)return;var i=+b.dataset.i,n=items.length;
  if(e.key==="ArrowRight"||e.key==="ArrowDown"){i=(i+1)%n}else if(e.key==="ArrowLeft"||e.key==="ArrowUp"){i=(i-1+n)%n}else return;
  e.preventDefault();sel(i);$$(".chip",box)[i].focus();
 });
 sel(0,true);
}
function put(el,html,first){el.innerHTML=html;if(!first){$$(":scope > *",el).forEach(function(c){c.classList.remove("swap");void c.offsetWidth;c.classList.add("swap")})}}

/* ---- 第 3 頁：流程 ---- */
$("#seo-flow").innerHTML=[["有人搜尋","例如「企業送禮」「花生糖推薦」",0],["看到搜尋結果","秝豪的文章出現在前面",1],["進入文章","文章回答問題，建立信任",1],["看禮盒、詢問或下單","官網、電話、E-mail",0]].map(function(p,i){return '<div class="node'+(p[2]?' me':'')+'" style="--k:'+i+'"><b>'+(i+1)+'　'+p[0]+(p[2]?'（我們負責）':'')+'</b><span>'+p[1]+'</span></div>'}).join("");

$("#rhythm").innerHTML=[["對齊與資料","主打方向、商品與企業訂購條件"],["官網重做","5 個設計頁與文章版型上線"],["文章每月上架","新官網上線後，整個合作期間持續"],["觀察與調整","看搜尋變化，調整後續題目"]].map(function(p,i){return '<div class="node'+(i===2?' me':'')+'" style="--k:'+i+'"><b>'+(i+1)+'　'+p[0]+'</b><span>'+p[1]+'</span></div>'}).join("");

/* ---- 第 4 頁：搜尋情境 ---- */
(function(){
 var S=window.SC;
 tabs("sc-tabs",S,function(it,i,first){
  var h='<div class="box"><ul class="vl head"><li><span>搜尋詞</span><b>月搜尋量</b><i>最高出價 NT$</i></li></ul><ul class="vl">'+it.terms.map(function(t){return '<li><span>'+esc(t[0])+'</span><b>'+fmt(t[1])+'</b><i>'+t[2].split("～")[1]+'</i></li>'}).join("")+'</ul></div>'+
  '<div><h3 style="font-size:16px;color:var(--gold);letter-spacing:.06em">他們想知道</h3>'+it.ask.map(function(a){return '<div class="q"><p>'+esc(a)+'</p></div>'}).join("")+'<h3 style="font-size:16px;color:var(--gold);letter-spacing:.06em;margin-top:18px">秝豪怎麼接上</h3><div class="q"><p>'+esc(it.link)+'</p></div></div>';
  put($("#sc-panel"),h,first);
 });
})();

/* ---- 第 7 頁：關鍵字清單 ---- */
(function(){
 var D=window.KW;$("#kwl-n").textContent=fmt(D.length);
 var order=["企業贈禮","年節與伴手禮","花生與花生糖","交換禮物與節慶"];
 var items=[{label:"全部 "+D.length,g:null}].concat(order.map(function(g){return {label:g+" "+D.filter(function(r){return r[4]===g}).length,g:g}}));
 var curG=null,mode=0;
 function rows(){var r=D.filter(function(x){return !curG||x[4]===curG});return r.slice().sort(function(a,b){return mode===0?b[1]-a[1]:((b[3]||0)-(a[3]||0))||b[1]-a[1]})}
 function grid(){var rs=rows(),mx=Math.max.apply(null,rs.map(function(r){return r[1]}));
  $("#kwl-grid").innerHTML=rs.map(function(r){return '<div class="kwr"><span class="t"><span class="bar" style="--w:'+Math.max(2,r[1]/mx*120)+'px"></span>'+esc(r[0])+'</span><b>'+fmt(r[1])+'</b><i>'+(r[3]==null?"尚未取得":r[3].toFixed(2))+'</i></div>'}).join("")}
 tabs("kwl-tabs",items,function(it){curG=it.g;grid()});
 tabs("kwl-sort",[{label:"依搜尋量"},{label:"依最高出價"}],function(it,i){mode=i;grid()});
})();

/* ---- 第 8 頁：出價階梯 ---- */
(function(){
 var R=[["企業贈禮",140,26.83,96.03,0],["企業送禮",260,30.00,80.24,0],["企業送禮推薦",140,23.20,76.87,0],["企業送禮客製化",40,28.18,62.26,0],["客戶送禮推薦",40,24.48,54.83,0],["伴手禮推薦",6600,6.54,26.42,1],["花生糖",18100,1.04,6.81,1],["黑金剛花生",1600,0.65,3.11,1]];
 $("#lad").innerHTML=R.map(function(r,i){return '<div class="lrow'+(r[4]?' g':'')+'" style="--k:'+i+'"><span class="t">'+esc(r[0])+'</span><span class="tr"><i style="--k:'+i+';--a:'+r[2]+'%;--b:'+r[3]+'%" title="NT$'+r[2].toFixed(2)+'～'+r[3].toFixed(2)+'"></i></span><span class="v">'+r[2].toFixed(0)+'～'+r[3].toFixed(0)+'　月 '+fmt(r[1])+'</span></div>'}).join("");
})();

/* ---- 折線圖（雙軸） ---- */
function niceMax(v){var p=Math.pow(10,Math.floor(Math.log(v)/Math.LN10)),c=[1,1.2,1.6,2,2.4,3,4,5,6,8,10],k;for(k=0;k<c.length;k++){if(c[k]*p>=v)return c[k]*p}return 10*p}
function short(v){return v>=10000?(v/10000)+"萬":fmt(v)}
function mkChart(C){
 var box=$("#cs-chart"),n=C.months.length,W=760,H=300,L=58,R=54,T=16,B=32,pw=W-L-R,ph=H-T-B;
 var mi=niceMax(Math.max.apply(null,C.imp)),mc=niceMax(Math.max.apply(null,C.clk));
 function X(i){return L+(n===1?pw/2:i*pw/(n-1))}
 function Yi(v){return T+ph-v/mi*ph}
 function Yc(v){return T+ph-v/mc*ph}
 var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="曝光與點擊逐月走勢">',k,i;
 for(k=0;k<=4;k++){var y=T+ph-k*ph/4;s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'" stroke="#eee6f2"/><text x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end">'+short(mi*k/4)+'</text><text x="'+(W-R+8)+'" y="'+(y+4)+'">'+short(mc*k/4)+'</text>'}
 var step=n>10?2:1;
 for(i=0;i<n;i+=step){s+='<text x="'+X(i)+'" y="'+(H-10)+'" text-anchor="middle">'+C.months[i]+'</text>'}
 var pi=C.imp.map(function(v,j){return (j?"L":"M")+X(j).toFixed(1)+" "+Yi(v).toFixed(1)}).join(" ");
 var pc=C.clk.map(function(v,j){return (j?"L":"M")+X(j).toFixed(1)+" "+Yc(v).toFixed(1)}).join(" ");
 s+='<path class="draw" id="p-i" d="'+pi+'" fill="none" stroke="#42215c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
 s+='<path class="draw" id="p-c" d="'+pc+'" fill="none" stroke="#c9a15a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
 s+='<line id="g-line" y1="'+T+'" y2="'+(T+ph)+'" stroke="#a97a2c" stroke-dasharray="4 4" stroke-width="1.2"/><circle id="g-i" r="5.5" fill="#fff" stroke="#42215c" stroke-width="3"/><circle id="g-c" r="5.5" fill="#fff" stroke="#c9a15a" stroke-width="3"/>';
 s+='<rect id="hit" x="'+L+'" y="'+T+'" width="'+pw+'" height="'+ph+'" fill="transparent" style="cursor:pointer"/></svg>';
 box.innerHTML=s;
 ["p-i","p-c"].forEach(function(id){var p=$("#"+id,box),len=Math.ceil(p.getTotalLength())+4;p.style.setProperty("--len",len)});
 $("#cs-months").innerHTML=C.months.map(function(m,j){return '<button type="button" class="mchip" role="tab" data-i="'+j+'" aria-selected="false">'+m+'</button>'}).join("");
 function pick(j){
  $$(".mchip").forEach(function(b,k){b.setAttribute("aria-selected",String(k===j))});
  var x=X(j);$("#g-line",box).setAttribute("x1",x);$("#g-line",box).setAttribute("x2",x);
  $("#g-i",box).setAttribute("cx",x);$("#g-i",box).setAttribute("cy",Yi(C.imp[j]));
  $("#g-c",box).setAttribute("cx",x);$("#g-c",box).setAttribute("cy",Yc(C.clk[j]));
  var ap=C.impApprox[j]?"約 ":"";
  $("#cs-read").innerHTML='<div><b>20'+C.months[j].slice(0,2)+' 年 '+(+C.months[j].slice(3))+' 月</b><span>統計月份</span></div><div><b>'+ap+fmt(C.imp[j])+'</b><span>搜尋曝光（次）</span></div><div><b>'+fmt(C.clk[j])+'</b><span>點擊（次）</span></div>';
 }
 $("#cs-months").onclick=function(e){var b=e.target.closest(".mchip");if(b)pick(+b.dataset.i)};
 $("#hit",box).addEventListener("click",function(e){var r=this.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*pw;pick(Math.max(0,Math.min(n-1,Math.round(px/(pw/(n-1))))))});
 pick(n-1);
}
tabs("cs-tabs",window.CASES.map(function(c){return {label:c.t.split("（")[0],c:c}}),function(it,i,first){
 var C=it.c;
 $("#cs-lead").textContent=C.lead;
 mkChart(C);
 put($("#cs-res"),C.res.map(function(r){return '<div class="rr"><b>'+esc(r[0])+'</b><span>'+esc(r[1])+'</span></div>'}).join(""),first);
 $("#cs-tl").innerHTML=C.tl.map(function(t){return '<li><b>'+esc(t[0])+'</b>'+esc(t[1])+'</li>'}).join("");
 $("#cs-src").textContent=C.src;
 var chart=$("#cs-chart");
 if(!first){chart.closest(".slide").classList.remove("in");void chart.offsetWidth;chart.closest(".slide").classList.add("in")}
});

/* ---- 第 10 頁：文章分析 ---- */
(function(){
 var A=window.ART,keys=Object.keys(A),cur=null;
 function show(key,i){
  var a=A[key],r=a.rows[i];
  $$(".arow").forEach(function(b,k){b.setAttribute("aria-selected",String(k===i))});
  put($("#ar-det"),'<h3>'+esc(r.t)+'（'+esc(r.d)+'）</h3><p>'+esc(r.n)+'</p>');
 }
 tabs("ar-tabs",keys.map(function(k){return {label:A[k].label,k:k}}),function(it,i,first){
  cur=it.k;var a=A[cur],mc=Math.max.apply(null,a.rows.map(function(r){return r.c})),mi=Math.max.apply(null,a.rows.map(function(r){return r.i}));
  put($("#ar-rows"),a.rows.map(function(r,j){return '<button type="button" class="arow" role="tab" data-j="'+j+'" aria-selected="false"><div class="ti">'+esc(r.t)+'<small>'+esc(r.d)+'</small></div><div class="mb" style="--k:'+j+'"><i style="--w:'+Math.max(3,r.i/mi*100)+'%;width:var(--w)"></i><em>'+fmt(r.i)+'</em></div><div class="mb g" style="--k:'+j+'"><i style="--w:'+Math.max(3,r.c/mc*100)+'%;width:var(--w)"></i><em>'+fmt(r.c)+'</em></div></button>'}).join("")+'<div class="small" style="display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:16px;padding:0 16px"><span></span><span>搜尋曝光（次）</span><span>點擊（次）</span></div>',first);
  $("#ar-src").textContent=a.src;
  show(cur,0);
 });
 $("#ar-rows").addEventListener("click",function(e){var b=e.target.closest(".arow");if(b)show(cur,+b.dataset.j)});
})();

/* ---- 第 11 頁：文章示意 ---- */
(function(){
 var W=window.WF;
 $("#wf-box").innerHTML='<div class="doc"><div class="tt">'+esc(W.title)+'</div>'+W.parts.map(function(p,i){return '<mark tabindex="0" role="button" data-i="'+i+'" aria-selected="'+(i===0)+'"><b>'+esc(p[0])+'</b>'+esc(p[1])+'</mark>'}).join("")+'</div><div id="wf-side"></div>';
 function show(i){
  $$("#wf-box mark").forEach(function(m,k){m.setAttribute("aria-selected",String(k===i))});
  put($("#wf-side"),'<div class="q"><h3>這一段在做什麼</h3><p>'+esc(W.parts[i][2])+'</p></div><p class="small" style="margin-top:14px"><span class="tag">示意</span>文章架構為示意，實際內容會依秝豪提供的商品與訂購條件撰寫。</p>');
 }
 $("#wf-box").addEventListener("click",function(e){var m=e.target.closest("mark");if(m)show(+m.dataset.i)});
 $("#wf-box").addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.matches("mark")){show(+e.target.dataset.i);e.preventDefault();e.stopPropagation()}});
 show(0);
})();

/* ---- 放大檢視 ---- */
var lb=$("#lb"),lbImg=$("#lb-img"),lbFrom=null;
function openLb(b){lbFrom=b;lbImg.src=b.dataset.img;lbImg.alt=b.dataset.alt||"";lb.hidden=false;$("#lb-x").focus();$(".lb-body").scrollTop=0}
function closeLb(){if(lb.hidden)return;lb.hidden=true;lbImg.removeAttribute("src");if(lbFrom)lbFrom.focus()}
document.addEventListener("click",function(e){var b=e.target.closest(".shot-b");if(b){openLb(b);return}if(!lb.hidden&&(e.target===lb||e.target.closest("#lb-x")||e.target.classList.contains("lb-body")))closeLb()});

/* ---- 目錄、資料來源、進度 ---- */
var slides=$$(".slide"),N=slides.length,cur=0;
var sources=[
 ["Google Ads 關鍵字工具（Keyword Planner）","2026/12/02 於營運中控台查詢，地區台灣、繁體中文、幣別新台幣；以 20 組種子詞取得 301 組詞（含相關詞）。月搜尋量為平均值；頁首最高出價為廣告歷史參考，不是 SEO 費用或保證成本。對應第 4、7、8、12 頁。"],
 ["Ahrefs（www.lihor23.com）","2026/12/02 網域概覽，地區台灣：自然搜尋關鍵字 5、預估自然流量 63、DR 0.9、引薦網域 564、反向連結 588、付費關鍵字 0。為工具估算，不是 Google 實際畫面。對應第 5 頁。"],
 ["秝豪花生官網（lihor23.com）","2026/12/02 查閱：首頁標題與說明文字、主選單、商品名稱、價格與克數、最新消息日期、最上方網址文字、聯絡方式；視覺色彩與標誌取自官網。對應第 2、5、6 頁。"],
 ["品牌盤點資料","品牌由來、創辦人經歷（第一屆百大青農、2026 雲林縣十大菁英農民）、服務項目（批發、團購、客製化禮盒）、公益與食農教育，由品牌提供與公開資料整理。對應第 2、6 頁。"],
 ["案例：齊食、豐滄","瑪卡鎷客戶成效頁（齊食：統計 2026/06/28–11/04；豐滄：累積 2025/07/16–2026/11/30），Google Search Console 資料；業務數字（盒數、營業額、訂單）為客戶回報。豐滄 2025/08–2026/09 曝光為頁面標示的約略值。對應第 9、10 頁。"],
 ["案例：山川製茶","公司內部成效試算表「抓成效」（shanchuanchaye.com.tw），Google Search Console 彙整，更新至 2026/12/02；月走勢取 2025/09–2026/09 完整月份，文章數字為上架至 2026/10/13 的累積。對應第 9、10 頁。"],
 ["示意內容","第 3 頁路徑、第 11 頁文章架構、第 12 頁文章題目為示意，不代表已發布或已取得數據。"]
];
$("#menu-toc").innerHTML=slides.map(function(s,i){return '<button class="toc-i" data-i="'+i+'"><b>'+(i+1)+'</b><span>'+esc(s.dataset.title)+'</span></button>'}).join("");
$("#menu-src").innerHTML=sources.map(function(s){return '<div class="src-i"><b>'+esc(s[0])+'</b>'+esc(s[1])+'</div>'}).join("");
var ring=$("#ring"),menu=$("#menu");
function setMenu(open){menu.hidden=!open;ring.setAttribute("aria-expanded",String(open))}
ring.addEventListener("click",function(){setMenu(menu.hidden)});
$("#menu-x").addEventListener("click",function(){setMenu(false);ring.focus()});
$$(".menu-tabs .chip").forEach(function(b){b.addEventListener("click",function(){
 $$(".menu-tabs .chip").forEach(function(x){x.setAttribute("aria-selected",String(x===b))});
 $("#menu-toc").hidden=b.dataset.m!=="toc";$("#menu-src").hidden=b.dataset.m!=="src";
})});
$("#menu-toc").addEventListener("click",function(e){var b=e.target.closest("[data-i]");if(b){go(+b.dataset.i);setMenu(false)}});
$("#prev").addEventListener("click",function(){go(cur-1)});
$("#next").addEventListener("click",function(){go(cur+1)});
document.addEventListener("click",function(e){if(!menu.hidden&&!e.target.closest("#menu")&&!e.target.closest("#ring"))setMenu(false)});
var CIR=2*Math.PI*23;
function progress(i,frac){
 var p=(typeof frac==="number")?frac:(i+1)/N;
 $("#ring-fg").style.strokeDashoffset=String(CIR*(1-Math.min(1,Math.max(0,p))));
 $("#ring-n").textContent=String(i+1);
 $$(".toc-i").forEach(function(b){b.setAttribute("aria-current",String(+b.dataset.i===i))});
}
var desk=window.matchMedia("(min-width:900px)");
function isDeck(){return desk.matches}
var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
function countUp(s){
 if(RM)return;
 $$(".big",s).forEach(function(b){
  var t=b.firstChild;if(!t||t.nodeType!==3)return;
  if(!b._o)b._o=t.nodeValue;
  var m=b._o.match(/^([\d,]+(?:\.\d+)?)(.*)$/);if(!m)return;
  var raw=m[1],n=parseFloat(raw.replace(/,/g,"")),dec=(raw.split(".")[1]||"").length,comma=raw.indexOf(",")>-1,t0=null;
  if(n>=1900&&n<=2100&&dec===0&&!comma)return;
  function f(v){var s2=v.toFixed(dec);return comma?Number(s2).toLocaleString("en-US",{minimumFractionDigits:dec,maximumFractionDigits:dec}):s2}
  function step(ts){if(t0===null)t0=ts;var p=Math.min(1,(ts-t0)/900),e=1-Math.pow(1-p,3);t.nodeValue=f(n*e)+m[2];if(p<1)requestAnimationFrame(step);else t.nodeValue=b._o}
  t.nodeValue=f(0)+m[2];requestAnimationFrame(step);
 });
}
function go(i){
 i=Math.max(0,Math.min(N-1,i));
 if(isDeck()){
  slides.forEach(function(s,k){s.classList.toggle("active",k===i);if(k===i){s.classList.remove("in");s.scrollTop=0;void s.offsetWidth;s.classList.add("in");countUp(s)}else{s.classList.remove("in")}});
  cur=i;progress(i);
  try{history.replaceState(null,"","#s"+(i+1))}catch(e){}
 }else{slides[i].scrollIntoView({behavior:"smooth",block:"start"});cur=i;progress(i)}
}
function mode(){
 document.body.classList.toggle("deck",isDeck());
 if(isDeck()){go(cur)}else{slides.forEach(function(s){s.classList.remove("active");s.classList.add("in")});onScroll()}
}
slides.forEach(function(s){var k=0;$$(".rv",s).forEach(function(e){if(!e.style.getPropertyValue("--d")){e.style.setProperty("--d",(k*.07).toFixed(2)+"s")}k++})});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!isDeck()&&!e.target.classList.contains("in")){e.target.classList.add("in");countUp(e.target)}})},{threshold:.12});
slides.forEach(function(s){io.observe(s)});
function onScroll(){
 if(isDeck())return;
 var y=window.scrollY+window.innerHeight*.35,idx=0;
 slides.forEach(function(s,k){if(s.offsetTop<=y)idx=k});
 cur=idx;var max=document.documentElement.scrollHeight-window.innerHeight;
 progress(idx,max>0?window.scrollY/max:1);
}
window.addEventListener("scroll",onScroll,{passive:true});
document.addEventListener("keydown",function(e){
 if(e.target.closest&&e.target.closest("input,textarea"))return;
 if(!lb.hidden){if(e.key==="Escape"){closeLb()}else if(e.key==="Tab"){e.preventDefault();$("#lb-x").focus()}return}
 if(e.key==="Escape"){setMenu(false);return}
 if(!isDeck())return;
 if(e.target.closest&&e.target.closest("[role=tablist]")&&/^Arrow/.test(e.key))return;
 var s=slides[cur],atEnd=s.scrollTop+s.clientHeight>=s.scrollHeight-4,atTop=s.scrollTop<=2;
 if(e.key==="ArrowRight"){go(cur+1);e.preventDefault()}
 else if(e.key==="ArrowLeft"){go(cur-1);e.preventDefault()}
 else if(e.key==="ArrowDown"||e.key==="PageDown"||e.key===" "){if(atEnd){go(cur+1);e.preventDefault()}else if(e.key!=="ArrowDown"){s.scrollBy({top:s.clientHeight*.85,behavior:"smooth"});e.preventDefault()}else{s.scrollBy({top:80,behavior:"smooth"});e.preventDefault()}}
 else if(e.key==="ArrowUp"||e.key==="PageUp"){if(atTop){go(cur-1);e.preventDefault()}else{s.scrollBy({top:e.key==="ArrowUp"?-80:-s.clientHeight*.85,behavior:"smooth"});e.preventDefault()}}
 else if(e.key==="Home"){go(0)}else if(e.key==="End"){go(N-1)}
});
desk.addEventListener?desk.addEventListener("change",mode):desk.addListener(mode);
var h=parseInt((location.hash||"").replace("#s",""),10);
if(h>=1&&h<=N)cur=h-1;
mode();
requestAnimationFrame(function(){requestAnimationFrame(function(){document.body.classList.add("ready")})});
if(!isDeck()&&cur>0)slides[cur].scrollIntoView();
})();
