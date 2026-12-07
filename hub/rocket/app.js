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

/* ---- 業務勾選（第 2 頁）與後續頁面連動 ---- */
var BZ={
 a:{n:"科技抓漏與漏水檢測",kw:["核心抓漏","檢測與儀器","費用價格","地區"],sc:["先自己查漏水","想知道多少錢","想知道誰要負責","找人處理與在地"],tp:["熱像儀與儀器檢測，怎麼判斷漏水位置","抓漏費用怎麼算","漏水責任歸屬與處理步驟"]},
 b:{n:"防水工程",kw:["外牆與頂樓","費用價格","地區"],sc:["外牆與頂樓防水","想知道多少錢","找人處理與在地"],tp:["外牆防水工法比較","頂樓與屋頂防水費用"]},
 c:{n:"壁癌與天花板漏水",kw:["壁癌與浴室防水","責任與漏水狀況"],sc:["壁癌與浴室防水","想知道誰要負責"],tp:["壁癌原因與處理順序","天花板漏水怎麼辦"]},
 d:{n:"油漆",kw:["油漆與外牆磁磚"],sc:[],tp:["外牆與室內油漆費用","外牆磁磚剝落怎麼處理"]},
 e:{n:"老屋翻新與統包修繕",kw:["老屋翻新與案例","補助與貸款","費用與預算","浴室與廚房翻修","水電、泥作與隔間","老屋在地搜尋"],sc:["老屋翻新","老屋翻新費用","補助與貸款","浴室與廚房翻修"],tp:["老屋翻新費用怎麼算","老屋翻新補助與申請","浴室翻修價格與流程"]}
};
var BS=[];var BL_=[];
function bizLoad(){try{BS=JSON.parse(localStorage.getItem("rocket-biz")||"[]")}catch(e){BS=[]}}
function bizSet(v){BS=v;try{localStorage.setItem("rocket-biz",JSON.stringify(v))}catch(e){}BL_.forEach(function(f){f()})}
function bizOn(f){BL_.push(f)}
function bizHas(key,field){if(!BS.length)return true;return BS.some(function(k){return BZ[k][field].indexOf(key)>-1})}
function decorate(id,keyOf){var box=$("#"+id);if(!box)return;$$(".chip",box).forEach(function(b,i){var k=keyOf(i);b.classList.remove("sel","dim");if(!BS.length||k===null)return;b.classList.add(k?"sel":"dim")})}
bizLoad();

/* ---- 第 3 頁：流程 ---- */
$("#seo-flow").innerHTML=[["有需求的人先自己查","例如「屋頂漏水怎麼辦」「壁癌處理」「老屋翻新費用」",0],["看到搜尋結果","火箭的文章與網站出現在前面",1],["進入文章","回答原因、費用與責任，建立信任",1],["電話或 LINE 詢問","傳照片，由師傅評估",0]].map(function(p,i){return '<div class="node'+(p[2]?' me':'')+'" style="--k:'+i+'"><b>'+(i+1)+'　'+p[0]+(p[2]?'（我們負責）':'')+'</b><span>'+p[1]+'</span></div>'}).join("");

/* ---- 第 7 頁：真實搜尋畫面 ---- */
(function(){
 var P=window.SERP;
 tabs("se-tabs",P.map(function(x){return {label:"搜尋「"+x.t+"」",x:x}}),function(it,i,first){
  var x=it.x;
  var shots='<div class="shots">'+x.imgs.map(function(m,k){return '<div class="shot"><button type="button" class="shot-b '+(k?'sm':'tall')+'" data-img="'+m[0]+'" data-alt="'+esc(m[1])+'"><img src="'+m[0]+'" alt="'+esc(m[1])+'" loading="lazy"><span class="zoom">點擊放大</span></button></div>'}).join("")+'</div>';
  var rows=x.rows.map(function(r,k){return '<div class="fix"><span class="n">'+(k+1)+'</span><div><p class="rd" style="color:var(--ink)">'+esc(r[0])+'</p></div></div>'}).join("");
  put($("#se-panel"),'<div>'+shots+'</div><div><h3 style="font-size:16px;color:var(--gold);letter-spacing:.06em">畫面裡看到的</h3>'+rows+'<h3 style="font-size:16px;color:var(--gold);letter-spacing:.06em;margin-top:18px">這代表什麼</h3><div class="q"><p>'+esc(x.read)+'</p></div></div>',first);
 });
})();

/* ---- 各站排名字 ---- */
(function(){
 var R=window.RK;
 tabs("rk-tabs",R.map(function(r){return {label:r.t}}),function(x,i,first){
  var it=R[i];
  function li(r,lost){return '<li><span>'+esc(r[0])+(r[1]?'<em>月搜尋 '+esc(r[1])+'</em>':'')+'</span><b>'+(lost?esc(r[2]):('第 '+esc(r[2])+' 名'+(r[3]?'（'+esc(r[3])+'）':'')))+'</b></li>'}
  var h='<div><h3>目前有排名（'+it.now.length+'）</h3><ul class="prl cp">'+it.now.map(function(r){return li(r,0)}).join("")+'</ul></div><div><h3>近半年掉出（'+it.lost.length+'）</h3><ul class="prl cp">'+it.lost.map(function(r){return li(r,1)}).join("")+'</ul></div>';
  put($("#rk-panel"),h,first);
 });
})();

/* ---- 第 11 頁：網站分析 ---- */
(function(){
 tabs("si-tabs",window.SITE,function(it,i,first){
  var h='<div class="box"><ul class="prl stk">'+it.rows.map(function(r){return '<li class="'+(r[2]?'me':'')+'"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></li>'}).join("")+'</ul></div>'+
  '<div><h3 style="font-size:16px;color:var(--gold);letter-spacing:.06em">對搜尋的影響</h3><div class="q"><p>'+esc(it.why)+'</p></div><h3 style="font-size:16px;color:var(--gold);letter-spacing:.06em;margin-top:18px">我們建議怎麼處理</h3><div class="q"><p>'+esc(it.fix)+'</p></div></div>';
  put($("#si-panel"),h,first);
 });
})();

/* ---- 第 12、13 頁：長條 ---- */
(function(){
 var B=window.BL,mb=Math.max.apply(null,B.map(function(r){return r[1]}));
 $("#bl").innerHTML=B.map(function(r,i){return '<div class="lrow w'+(r[2]<r[1]/2?' g':'')+'" style="--k:'+i+'"><span class="t">'+r[0]+'</span><span class="tr"><i style="--k:'+i+';--a:0%;--b:'+(r[1]/mb*100).toFixed(1)+'%"></i></span><span class="v">'+r[1]+'　垃圾 '+r[2]+'</span></div>'}).join("");
 var P=window.PEER,mp=Math.max.apply(null,P.map(function(r){return r[1]}));
 $("#pe").innerHTML=P.map(function(r,i){return '<div class="lrow w" style="--k:'+i+'"><span class="t">'+r[0]+'</span><span class="tr"><i style="--k:'+i+';--a:0%;--b:'+(r[1]/mp*100).toFixed(1)+'%"></i></span><span class="v">'+fmt(r[1])+'　'+r[2]+' 個詞</span></div>'}).join("");
})();

/* ---- 第 4 頁：搜尋情境 ---- */
(function(){
 var S=window.SC;
 function decSC(){decorate("sc-tabs",function(i){return bizHas(S[i].t,"sc")&&BS.some(function(k){return BZ[k].sc.indexOf(S[i].t)>-1})?1:0})}
 tabs("sc-tabs",S,function(it,i,first){
  var h='<div class="box"><ul class="vl head"><li><span>搜尋詞</span><b>月搜尋量</b><i>最高出價 NT$</i></li></ul><ul class="vl">'+it.terms.map(function(t){return '<li><span>'+esc(t[0])+'</span><b>'+fmt(t[1])+'</b><i>'+t[2].split("～")[1]+'</i></li>'}).join("")+'</ul></div>'+
  '<div><h3 style="font-size:16px;color:var(--gold);letter-spacing:.06em">他們想知道</h3>'+it.ask.map(function(a){return '<div class="q"><p>'+esc(a)+'</p></div>'}).join("")+'<h3 style="font-size:16px;color:var(--gold);letter-spacing:.06em;margin-top:18px">火箭怎麼接上</h3><div class="q"><p>'+esc(it.link)+'</p></div></div>';
  put($("#sc-panel"),h,first);
 });
 decSC();bizOn(decSC);
})();

/* ---- 第 7 頁：關鍵字清單 ---- */
(function(){
 var D=window.KW;$("#kwl-n").textContent=fmt(D.length);
 var lanes=[{label:"漏水與抓漏",gs:["核心抓漏","費用價格","檢測與儀器","責任與漏水狀況","外牆與頂樓","壁癌與浴室防水","地區"]},{label:"老屋翻新與修繕",gs:["老屋翻新與案例","補助與貸款","費用與預算","浴室與廚房翻修","水電、泥作與隔間","老屋在地搜尋","油漆與外牆磁磚"]}];
 var subItems=[];
 function selG(g){return BS.some(function(k){return BZ[k].kw.indexOf(g)>-1})}
 function decKW(){decorate("kwl-lane",function(i){if(i===0)return null;return lanes[i-1].gs.some(selG)?1:0});decorate("kwl-tabs",function(i){if(i===0)return null;return selG(subItems[i].g)?1:0});sum()}
 function sum(){var el=$("#kwl-sum");if(!el)return;if(!BS.length){el.textContent="尚未在第 2 頁勾選業務，以下為全部候選詞。勾選後，會標出對應的分組。";return}
  var gs=[];BS.forEach(function(k){BZ[k].kw.forEach(function(g){if(gs.indexOf(g)<0)gs.push(g)})});
  var rs=D.filter(function(r){return gs.indexOf(r[4])>-1}).sort(function(a,b){return b[1]-a[1]});
  el.textContent="依第 2 頁勾選的 "+BS.length+" 項業務（"+BS.map(function(k){return BZ[k].n}).join("、")+"），對應 "+gs.length+" 個分組、"+rs.length+" 組關鍵字；搜尋量較大的有："+rs.slice(0,4).map(function(r){return r[0]+" "+fmt(r[1])}).join("、")+"。有標 ◆ 的分組是勾選項目。"}
 var curG=null,curL=null,mode=0;
 function cnt(gs){return D.filter(function(r){return !gs||gs.indexOf(r[4])>-1}).length}
 function sub(){var gs=curL?curL.gs:null;var it=[{label:"全部 "+cnt(gs),g:null}].concat((gs||lanes[0].gs.concat(lanes[1].gs)).map(function(g){return {label:g+" "+cnt([g]),g:g}}));curG=null;subItems=it;tabs("kwl-tabs",it,function(x){curG=x.g;grid()});decKW()}
 function rows(){var r=D.filter(function(x){return curG?x[4]===curG:(!curL||curL.gs.indexOf(x[4])>-1)});return r.slice().sort(function(a,b){return mode===0?b[1]-a[1]:((b[3]||0)-(a[3]||0))||b[1]-a[1]})}
 function grid(){var rs=rows(),mx=Math.max.apply(null,rs.map(function(r){return r[1]}));
  $("#kwl-grid").innerHTML=rs.map(function(r){return '<div class="kwr"><span class="t"><span class="bar" style="--w:'+Math.max(2,r[1]/mx*120)+'px"></span>'+esc(r[0])+'</span><b>'+fmt(r[1])+'</b><i>'+(r[3]==null?"尚未取得":r[3].toFixed(2))+'</i></div>'}).join("")}
 tabs("kwl-lane",[{label:"全部 "+D.length,l:null}].concat(lanes.map(function(l){return {label:l.label+" "+cnt(l.gs),l:l}})),function(it){curL=it.l;sub();grid()});decKW();bizOn(decKW);
 tabs("kwl-sort",[{label:"依搜尋量"},{label:"依最高出價"}],function(it,i){mode=i;grid()});
})();

/* ---- 第 6 頁：出價階梯 ---- */
(function(){
 var R=window.LAD;
 $("#lad").innerHTML=R.map(function(r,i){return '<div class="lrow'+(r[4]?' g':'')+'" style="--k:'+i+'"><span class="t">'+esc(r[0])+'</span><span class="tr"><i style="--k:'+i+';--a:'+(r[2]/120*100).toFixed(1)+'%;--b:'+(r[3]/120*100).toFixed(1)+'%" title="NT$'+r[2].toFixed(2)+'～'+r[3].toFixed(2)+'"></i></span><span class="v">'+Math.round(r[2])+'～'+Math.round(r[3])+'　月 '+fmt(r[1])+'</span></div>'}).join("");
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
 for(k=0;k<=4;k++){var y=T+ph-k*ph/4;s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'" stroke="#e8e3d6"/><text x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end">'+short(mi*k/4)+'</text><text x="'+(W-R+8)+'" y="'+(y+4)+'">'+short(mc*k/4)+'</text>'}
 var step=n>10?2:1;
 for(i=0;i<n;i+=step){s+='<text x="'+X(i)+'" y="'+(H-10)+'" text-anchor="middle">'+C.months[i]+'</text>'}
 var pi=C.imp.map(function(v,j){return (j?"L":"M")+X(j).toFixed(1)+" "+Yi(v).toFixed(1)}).join(" ");
 var pc=C.clk.map(function(v,j){return (j?"L":"M")+X(j).toFixed(1)+" "+Yc(v).toFixed(1)}).join(" ");
 var p2="";if(C.clk2){C.clk2.forEach(function(v,j){if(v!=null)p2+=(p2?"L":"M")+X(j).toFixed(1)+" "+Yc(v).toFixed(1)+" "})}
 s+='<path class="draw" id="p-i" d="'+pi+'" fill="none" stroke="#23272b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
 s+='<path class="draw" id="p-c" d="'+pc+'" fill="none" stroke="#ED5D2C" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
 if(p2)s+='<path d="'+p2+'" fill="none" stroke="#8a8f96" stroke-width="3" stroke-dasharray="7 5" stroke-linejoin="round" stroke-linecap="round"/><circle id="g-2" r="5" fill="#fff" stroke="#8a8f96" stroke-width="3" style="display:none"/>';
 s+='<line id="g-line" y1="'+T+'" y2="'+(T+ph)+'" stroke="#c2410c" stroke-dasharray="4 4" stroke-width="1.2"/><circle id="g-i" r="5.5" fill="#fff" stroke="#23272b" stroke-width="3"/><circle id="g-c" r="5.5" fill="#fff" stroke="#ED5D2C" stroke-width="3"/>';
 s+='<rect id="hit" x="'+L+'" y="'+T+'" width="'+pw+'" height="'+ph+'" fill="transparent" style="cursor:pointer"/></svg>';
 box.innerHTML=s;
 ["p-i","p-c"].forEach(function(id){var p=$("#"+id,box),len=Math.ceil(p.getTotalLength())+4;p.style.setProperty("--len",len)});
 $("#cs-months").innerHTML=C.months.map(function(m,j){return '<button type="button" class="mchip" role="tab" data-i="'+j+'" aria-selected="false">'+m+'</button>'}).join("");
 function pick(j){
  $$(".mchip").forEach(function(b,k){b.setAttribute("aria-selected",String(k===j))});
  var x=X(j);$("#g-line",box).setAttribute("x1",x);$("#g-line",box).setAttribute("x2",x);
  $("#g-i",box).setAttribute("cx",x);$("#g-i",box).setAttribute("cy",Yi(C.imp[j]));
  $("#g-c",box).setAttribute("cx",x);$("#g-c",box).setAttribute("cy",Yc(C.clk[j]));
  var g2=$("#g-2",box);if(g2){if(C.clk2[j]!=null){g2.style.display="";g2.setAttribute("cx",x);g2.setAttribute("cy",Yc(C.clk2[j]))}else g2.style.display="none"}
  var ap=C.impApprox[j]?"約 ":"";
  $("#cs-read").innerHTML='<div><b>20'+C.months[j].slice(0,2)+' 年 '+(+C.months[j].slice(3))+' 月</b><span>統計月份</span></div><div><b>'+ap+fmt(C.imp[j])+'</b><span>搜尋曝光（次）</span></div><div><b>'+fmt(C.clk[j])+'</b><span>點擊（次）</span></div>'+(C.clk2?'<div><b>'+(C.clk2[j]!=null?fmt(C.clk2[j]):"—")+'</b><span>另一個站點擊（次）</span></div>':'');
 }
 $("#cs-months").onclick=function(e){var b=e.target.closest(".mchip");if(b)pick(+b.dataset.i)};
 $("#hit",box).addEventListener("click",function(e){var r=this.getBoundingClientRect(),px=(e.clientX-r.left)/r.width*pw;pick(Math.max(0,Math.min(n-1,Math.round(px/(pw/(n-1))))))});
 pick(n-1);
}
tabs("cs-tabs",window.CASES.map(function(c){return {label:c.t.split("（")[0],c:c}}),function(it,i,first){
 var C=it.c;
 $("#cs-lead").textContent=C.lead;
 var cl=$("#cs-cl");if(cl)cl.innerHTML='<span style="--c:var(--pu)">曝光次數（左軸）</span><span style="--c:#ED5D2C">點擊次數（右軸）</span>'+(C.clk2?'<span style="--c:#8a8f96">'+esc(C.cmpName)+'</span>':'');
 mkChart(C);
 put($("#cs-res"),C.res.map(function(r){return '<div class="rr"><b>'+esc(r[0])+'</b><span>'+esc(r[1])+'</span></div>'}).join(""),first);
 $("#cs-tl").innerHTML=C.tl.map(function(t){return '<li><b>'+esc(t[0])+'</b>'+esc(t[1])+'</li>'}).join("");
 $("#cs-src").textContent=C.src;
 var chart=$("#cs-chart");
 if(!first){chart.closest(".slide").classList.remove("in");void chart.offsetWidth;chart.closest(".slide").classList.add("in")}
});

/* ---- 第 15 頁：文章分析 ---- */
(function(){
 var A=window.ART,keys=Object.keys(A),cur=null;
 function show(key,i){
  var a=A[key],r=a.rows[i];
  $$(".arow").forEach(function(b,k){b.setAttribute("aria-selected",String(k===i))});
  put($("#ar-det"),'<h3>'+esc(r.t)+'（'+esc(r.d)+'）</h3><p>'+esc(r.n)+'</p>');
 }
 tabs("ar-tabs",keys.map(function(k){return {label:A[k].label,k:k}}),function(it,i,first){
  cur=it.k;var a=A[cur],mc=Math.max.apply(null,a.rows.map(function(r){return r.c}));
  put($("#ar-rows"),a.rows.map(function(r,j){return '<button type="button" class="arow one" role="tab" data-j="'+j+'" aria-selected="false"><div class="ti">'+esc(r.t)+'<small>'+esc(r.d)+'</small></div><div class="mb g" style="--k:'+j+'"><i style="--w:'+Math.max(3,r.c/mc*100)+'%;width:var(--w)"></i><em>'+fmt(r.c)+'</em></div></button>'}).join("")+'<div class="small" style="display:grid;grid-template-columns:1.6fr 1fr;gap:16px;padding:0 16px"><span></span><span>點擊（次，2025/08/03–2026/12/02）</span></div>',first);
  $("#ar-src").textContent=a.src;
  show(cur,0);
 });
 $("#ar-rows").addEventListener("click",function(e){var b=e.target.closest(".arow");if(b)show(cur,+b.dataset.j)});
})();

/* ---- 文章示意 ---- */
(function(){
 var WS=window.WF,W=WS[0];
 function build(){
  $("#wf-box").innerHTML='<div class="doc"><div class="tt">'+esc(W.title)+'</div>'+W.parts.map(function(p,i){return '<mark tabindex="0" role="button" data-i="'+i+'" aria-selected="'+(i===0)+'"><b>'+esc(p[0])+'</b>'+esc(p[1])+'</mark>'}).join("")+'</div><div id="wf-side"></div>';
  show(0);
 }
 function show(i){
  $$("#wf-box mark").forEach(function(m,k){m.setAttribute("aria-selected",String(k===i))});
  put($("#wf-side"),'<div class="q"><h3>這一段在做什麼</h3><p>'+esc(W.parts[i][2])+'</p></div><p class="small" style="margin-top:14px"><span class="tag">示意</span>文章架構為示意，實際內容會依火箭工程行提供的服務範圍與案例撰寫。</p>');
 }
 tabs("wf-tabs",WS.map(function(w){return {label:w.t+"文章"}}),function(it,i,first){W=WS[i];build()});
 $("#wf-box").addEventListener("click",function(e){var m=e.target.closest("mark");if(m)show(+m.dataset.i)});
 $("#wf-box").addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.matches("mark")){show(+e.target.dataset.i);e.preventDefault();e.stopPropagation()}});
})();

/* ---- 方案頁、下一步：依勾選顯示 ---- */
(function(){
 function render(){
  var pb=$("#plan-biz"),nb=$("#next-biz");
  if(pb){
   if(!BS.length){pb.innerHTML='<h3>文章主題怎麼分配</h3><p>確認業務後（第 2 頁），文章會依勾選的項目分配主題。目前尚未勾選。</p>'}
   else{var n=BS.length;
    pb.innerHTML='<h3>依第 2 頁勾選的 '+n+' 項業務，文章主題示意</h3><div class="pbr">'+BS.map(function(k){return '<div><b>'+esc(BZ[k].n)+'</b><ul>'+BZ[k].tp.map(function(t){return '<li>'+esc(t)+'</li>'}).join("")+'</ul></div>'}).join("")+'</div><p class="small">平均分配時，1 年 10 篇約每項 '+Math.max(1,Math.round(10/n))+' 篇；2 年 20 篇約每項 '+Math.max(1,Math.round(20/n))+' 篇；3 年 30 篇約每項 '+Math.max(1,Math.round(30/n))+' 篇。實際會依搜尋量與成效調整，不保證排名。</p>'}
  }
  if(nb){nb.textContent=BS.length?"　目前勾選："+BS.map(function(k){return BZ[k].n}).join("、")+"。":""}
 }
 render();bizOn(render);
})();

/* ---- 放大檢視 ---- */
var lb=$("#lb"),lbImg=$("#lb-img"),lbFrom=null;
function openLb(b){lbFrom=b;lbImg.src=b.dataset.img;lbImg.alt=b.dataset.alt||"";lb.hidden=false;$("#lb-x").focus();$(".lb-body").scrollTop=0}
function closeLb(){if(lb.hidden)return;lb.hidden=true;lbImg.removeAttribute("src");if(lbFrom)lbFrom.focus()}
document.addEventListener("click",function(e){var b=e.target.closest(".shot-b");if(b){openLb(b);return}if(!lb.hidden&&(e.target===lb||e.target.closest("#lb-x")||e.target.classList.contains("lb-body")))closeLb()});

/* ---- 目錄、資料來源、進度 ---- */
var slides=$$(".slide"),N=slides.length,cur=0;
var sources=[
 ["Google 搜尋畫面","2026/12/06 取得的三組搜尋畫面截圖：「抓漏費用」「抓漏費用怎麼算」「台中抓漏推薦」。AI 摘要與搜尋結果因人、因時間而異，內容為當次畫面的觀察。對應第 7、8 頁。"],
 ["Google Ads 關鍵字工具（Keyword Planner）","2026/12/04、12/06 於營運中控台查詢，地區台灣、繁體中文、幣別新台幣；以 20 組種子詞取得相關詞，本提案排除同業品牌字。月搜尋量為平均值；頁首最高出價為廣告歷史參考，不是 SEO 費用或保證成本；相關詞未回傳出價者標示「尚未取得」。對應第 4、5、6 頁。"],
 ["Google 地圖與業務資料","火箭工程行評分 4.7、228 則評論、營業 10 年，取自 Google 搜尋畫面的商家區；內部行銷同仁 6 位，來自電話開發紀錄，據點數量（4 間或 6 間）尚待確認。對應第 2、3、18 頁。"],
 ["Ahrefs","2026/12/04–07 擷取：五個官網（taichungrocket-leak.com.tw、tprk-leak.com.tw、rockettechleak.com.tw、rocketfix.net、chenbu.tw）的概覽、關鍵字與反向連結；nice25.com.tw 的自然關鍵字。皆為第三方工具估計，非 Google 實際排名或點擊。對應第 4、5、7、14 頁。"],
 ["官網公開頁面","2026/12/04、12/06 閱讀：taichungrocket-leak.com.tw 的 sitemap 與文章；rocketfix.net 的文章頁面（沒有抓到可讀的 sitemap）；tprk-leak.com.tw、rockettechleak.com.tw 與 chenbu.tw 的首頁。結構觀察依公開頁面判讀。對應第 6 頁。"],
 ["案例：清潔特攻隊、污水管博士","Google Search Console（整站，網頁搜尋；清潔特攻隊兩個站 2025/10/13、2026/05/07 起至 2026/12/05，污水管博士 2025/08/03–2026/12/02，月走勢至 2026/11）；文章結構取自公開網頁，點擊為各頁於該期間的累計。對應第 15、16 頁。"],
 ["示意內容","第 10 頁路徑與第 17 頁文章架構為示意，不代表已發布或已取得數據。"]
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
/* ---- 第 2 頁：業務勾選 ---- */
(function(){
 var box=$("#biz-ck");if(!box)return;var cb=$$("input",box);
 cb.forEach(function(c){c.checked=BS.indexOf(c.value)>-1});
 function upd(){bizSet(cb.filter(function(c){return c.checked}).map(function(c){return c.value}));
  $("#biz-n").textContent=BS.length?"已勾選 "+BS.length+" 項。後面的搜尋情境、關鍵字、文章主題會標出對應的項目。":"勾選後，後面的搜尋情境、關鍵字與文章主題，會標出對應的項目。"}
 cb.forEach(function(c){c.onchange=upd});
 $("#biz-n").textContent=BS.length?"已勾選 "+BS.length+" 項。後面的搜尋情境、關鍵字、文章主題會標出對應的項目。":"勾選後，後面的搜尋情境、關鍵字與文章主題，會標出對應的項目。";
})();
})();
