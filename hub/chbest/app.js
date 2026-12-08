(function(){
"use strict";
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fmt(n){return Number(n).toLocaleString("en-US")}
function tabs(id,items,onSel){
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
function IC(n){return '<svg class="ic" aria-hidden="true"><use href="#i-'+n+'"/></svg>'}
var H3S='font-size:16px;color:var(--gold);letter-spacing:.06em';
function H3(n){return '<h3 class="hi" style="'+H3S+'">'+IC(n)}
function H3B(n){return '<h3 class="hi" style="'+H3S+';margin-top:18px">'+IC(n)}

/* 第 3 頁：流程 */
$("#seo-flow").innerHTML=[["search","屋主搜尋或問 AI","「外牆防水價格」「外牆拉皮費用」",0],["ai","看到結果與 AI 摘要","千輝的文章與網站出現在答案裡",1],["doc","進入文章","回答原因、價格與做法，建立信任",1],["phone","電話或 LINE 詢問","傳外牆照片，由師傅評估",0]].map(function(p,i){return '<div class="node'+(p[3]?' me':'')+'" style="--k:'+i+'"><span class="ib">'+IC(p[0])+'</span><b>'+p[1]+(p[3]?'（我們負責）':'')+'</b><span>'+p[2]+'</span></div>'}).join("");

/* 第 4 頁：搜尋畫面 */
tabs("se-tabs",window.SERP.map(function(x){return {label:"搜尋「"+x.t+"」",x:x}}),function(it,i,first){
 var x=it.x;
 var shots='<div class="shots">'+x.imgs.map(function(m,k){return '<div class="shot"><button type="button" class="shot-b tall" data-img="'+m[0]+'" data-alt="'+esc(m[1])+'"><img src="'+m[0]+'" alt="'+esc(m[1])+'" loading="lazy"><span class="zoom">點擊放大</span></button></div>'}).join("")+'</div>';
 var rows=x.rows.map(function(r,k){return '<div class="fix"><span class="n">'+(k+1)+'</span><div><p class="rd" style="color:var(--ink)">'+esc(r)+'</p></div></div>'}).join("");
 put($("#se-panel"),'<div>'+shots+'</div><div>'+H3('search')+'畫面裡看到的</h3>'+rows+H3B('ai')+'這代表什麼</h3><div class="q"><p>'+esc(x.read)+'</p></div></div>',first);
});

/* 第 5 頁：搜尋情境 */
tabs("sc-tabs",window.SC,function(it,i,first){
 var h='<div class="box"><ul class="vl head"><li><span>搜尋詞</span><b>月搜尋量</b><i>最高出價 NT$</i></li></ul><ul class="vl">'+it.terms.map(function(t){return '<li><span>'+esc(t[0])+'</span><b>'+fmt(t[1])+'</b><i>'+t[2].split("～")[1]+'</i></li>'}).join("")+'</ul></div>'+
 '<div>'+H3('chat')+'他們想知道</h3>'+it.ask.map(function(a){return '<div class="q"><p>'+esc(a)+'</p></div>'}).join("")+H3B('link')+'千輝怎麼接上</h3><div class="q"><p>'+esc(it.link)+'</p></div></div>';
 put($("#sc-panel"),h,first);
});

/* 第 7 頁：關鍵字清單 */
(function(){
 var D=window.KW;$("#kwl-n").textContent=fmt(D.length);
 var gs=[];D.forEach(function(r){if(gs.indexOf(r[4])<0)gs.push(r[4])});
 var curG=null,mode=0;
 function cnt(g){return D.filter(function(r){return !g||r[4]===g}).length}
 function rows(){var r=D.filter(function(x){return !curG||x[4]===curG});return r.slice().sort(function(a,b){return mode===0?b[1]-a[1]:((b[3]||0)-(a[3]||0))||b[1]-a[1]})}
 function grid(){var rs=rows(),mx=Math.max.apply(null,rs.map(function(r){return r[1]}));
  $("#kwl-grid").innerHTML=rs.map(function(r){return '<div class="kwr"><span class="t"><span class="bar" style="--w:'+Math.max(2,r[1]/mx*120)+'px"></span>'+esc(r[0])+'</span><b>'+fmt(r[1])+'</b><i>'+(r[3]==null?"尚未取得":r[3].toFixed(2))+'</i></div>'}).join("")}
 tabs("kwl-tabs",[{label:"全部 "+cnt(null),g:null}].concat(gs.map(function(g){return {label:g+" "+cnt(g),g:g}})),function(it){curG=it.g;grid()});
 tabs("kwl-sort",[{label:"依搜尋量"},{label:"依最高出價"}],function(it,i){mode=i;grid()});
})();

/* 第 8 頁：出價階梯 */
function renderVT(id,rows,hd){
 var mx=Math.max.apply(null,rows.map(function(r){return r[1]}));
 $("#"+id).innerHTML='<div class="vh"><span>關鍵字</span><span>每月搜尋次數</span><span>每次點擊最多願付</span></div>'+rows.map(function(r,i){return '<div class="vrow" style="--k:'+i+'"><span class="t">'+esc(r[0])+'</span><span class="vb"><i style="--w:'+(r[1]/mx*100).toFixed(1)+'%"></i><em>'+fmt(r[1])+'</em></span><span class="bd">NT$'+Math.round(r[3])+'</span></div>'}).join("");
}
renderVT("lad",window.LAD.filter(function(r){return r[0]!=="外牆石頭漆"}).sort(function(a,b){return b[1]-a[1]||b[3]-a[3]}));
renderVT("tb",window.KW.filter(function(r){return ["老屋翻新","水電工程","統包工程","泥作工程","老屋翻修","舊屋翻新","高雄油漆工程","室內油漆","高雄室內裝潢"].indexOf(r[0])>-1}).sort(function(a,b){return b[1]-a[1]||b[3]-a[3]}));
(function(){var P=window.PEER,mp=Math.max.apply(null,P.map(function(r){return r[1]}));
 $("#pe").innerHTML=P.map(function(r,i){return '<div class="lrow w" style="--k:'+i+'"><span class="t">'+r[0]+'</span><span class="tr"><i style="--k:'+i+';--a:0%;--b:'+(r[1]/mp*100).toFixed(1)+'%"></i></span><span class="v">'+fmt(r[1])+'　'+r[2]+' 個詞</span></div>'}).join("");})();

/* 第 9 頁：官網現況 */
tabs("si-tabs",window.SITE,function(it,i,first){
 var h='<div class="box"><ul class="prl stk">'+it.rows.map(function(r){return '<li class="'+(r[2]?'me':'')+'"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></li>'}).join("")+'</ul></div>'+
 '<div>'+H3('chart')+'對搜尋的影響</h3><div class="q"><p>'+esc(it.why)+'</p></div>'+H3B('check')+'我們建議怎麼處理</h3><div class="q"><p>'+esc(it.fix)+'</p></div></div>';
 put($("#si-panel"),h,first);
});

/* 第 10 頁：外部連結 */
(function(){
 var B=window.BL,mb=Math.max.apply(null,B.map(function(r){return r[1]}));
 $("#bl").innerHTML=B.map(function(r,i){return '<div class="lrow w" style="--k:'+i+'"><span class="t">'+r[0]+'</span><span class="tr"><i style="--k:'+i+';--a:0%;--b:'+(r[1]/mb*100).toFixed(1)+'%"></i></span><span class="v">'+r[1]+'　垃圾 '+r[2]+'</span></div>'}).join("");
})();

/* 折線圖（雙軸） */
function niceMax(v){var p=Math.pow(10,Math.floor(Math.log(v)/Math.LN10)),c=[1,1.2,1.6,2,2.4,3,4,5,6,8,10],k;for(k=0;k<c.length;k++){if(c[k]*p>=v)return c[k]*p}return 10*p}
function short(v){return v>=10000?(v/10000)+"萬":fmt(v)}
function mkChart(C){
 var box=$("#cs-chart"),n=C.months.length,W=760,H=300,L=58,R=54,T=16,B=32,pw=W-L-R,ph=H-T-B;
 var mi=niceMax(Math.max.apply(null,C.imp)),mc=niceMax(Math.max.apply(null,C.clk));
 function X(i){return L+(n===1?pw/2:i*pw/(n-1))}
 function Yi(v){return T+ph-v/mi*ph}
 function Yc(v){return T+ph-v/mc*ph}
 var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="曝光與點擊逐月走勢">',k,i;
 for(k=0;k<=4;k++){var y=T+ph-k*ph/4;s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y+'" y2="'+y+'" stroke="#dfe7f2"/><text x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end">'+short(mi*k/4)+'</text><text x="'+(W-R+8)+'" y="'+(y+4)+'">'+short(mc*k/4)+'</text>'}
 var step=n>10?2:1;
 for(i=0;i<n;i+=step){s+='<text x="'+X(i)+'" y="'+(H-10)+'" text-anchor="middle">'+C.months[i]+'</text>'}
 var pi=C.imp.map(function(v,j){return (j?"L":"M")+X(j).toFixed(1)+" "+Yi(v).toFixed(1)}).join(" ");
 var pc=C.clk.map(function(v,j){return (j?"L":"M")+X(j).toFixed(1)+" "+Yc(v).toFixed(1)}).join(" ");
 var p2="";if(C.clk2){C.clk2.forEach(function(v,j){if(v!=null)p2+=(p2?"L":"M")+X(j).toFixed(1)+" "+Yc(v).toFixed(1)+" "})}
 s+='<path class="draw" id="p-i" d="'+pi+'" fill="none" stroke="#14286b" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
 s+='<path class="draw" id="p-c" d="'+pc+'" fill="none" stroke="#ED5D2C" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
 if(p2)s+='<path d="'+p2+'" fill="none" stroke="#8a8f96" stroke-width="3" stroke-dasharray="7 5" stroke-linejoin="round" stroke-linecap="round"/><circle id="g-2" r="5" fill="#fff" stroke="#8a8f96" stroke-width="3" style="display:none"/>';
 s+='<line id="g-line" y1="'+T+'" y2="'+(T+ph)+'" stroke="#0a62d0" stroke-dasharray="4 4" stroke-width="1.2"/><circle id="g-i" r="5.5" fill="#fff" stroke="#14286b" stroke-width="3"/><circle id="g-c" r="5.5" fill="#fff" stroke="#ED5D2C" stroke-width="3"/>';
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

/* 第 12 頁：文章分析 */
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

/* 第 13 頁：文章示意 */
(function(){
 var WS=window.WF,W=WS[0];
 function build(){
  $("#wf-box").innerHTML='<div class="doc"><div class="tt">'+esc(W.title)+'</div>'+W.parts.map(function(p,i){return '<mark tabindex="0" role="button" data-i="'+i+'" aria-selected="'+(i===0)+'"><b>'+esc(p[0])+'</b>'+esc(p[1])+'</mark>'}).join("")+'</div><div id="wf-side"></div>';
  show(0);
 }
 function show(i){
  $$("#wf-box mark").forEach(function(m,k){m.setAttribute("aria-selected",String(k===i))});
  put($("#wf-side"),'<div class="q"><h3>這一段在做什麼</h3><p>'+esc(W.parts[i][2])+'</p></div><p class="small" style="margin-top:14px"><span class="tag">示意</span>文章架構為示意，實際內容會依千輝企業社的服務範圍與施工案例撰寫。</p>');
 }
 tabs("wf-tabs",WS.map(function(w){return {label:w.t+"文章"}}),function(it,i){W=WS[i];build()});
 $("#wf-box").addEventListener("click",function(e){var m=e.target.closest("mark");if(m)show(+m.dataset.i)});
 $("#wf-box").addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.matches("mark")){show(+e.target.dataset.i);e.preventDefault();e.stopPropagation()}});
})();

/* 第 15 頁：方案單選 */
(function(){
 var P=window.PLANS,box=$("#pl"),det=$("#pdet");
 function per(p){return p.total/p.p}
 function avg(p){return Math.round(p.total/p.m)}
 box.innerHTML='<legend class="small" style="margin-bottom:10px">選擇合作年期（單選）</legend>'+P.map(function(p,i){return '<label style="--k:'+i+'"><input type="radio" name="plan" value="'+i+'"><div class="py">'+p.y+'方案</div><div class="per">NT$'+fmt(per(p))+'<small>／期</small></div><div class="pz">'+p.p+' 期零利率</div><dl><dt>合約總價（未稅）</dt><dd>NT$'+fmt(p.total)+'</dd><dt>服務期間</dt><dd>'+p.m+' 個月</dd><dt>文章總量</dt><dd>'+p.n+' 篇</dd><dt>平均每月投入（按服務期間攤算）</dt><dd>NT$'+fmt(avg(p))+'</dd></dl></label>'}).join("");
 function empty(){det.innerHTML='<h3 class="hi">'+IC('coin')+'方案說明</h3><p class="small" style="margin:0">選擇上方一個方案，這裡會顯示服務期間、文章總量與付款方式。</p>'}
 function show(i){var p=P[i];
  det.innerHTML='<h3>'+p.y+'方案</h3><ul><li>服務期間 '+p.m+' 個月，合約總篇數 '+p.n+' 篇，網站上線後每月持續上架</li><li>含官網優化，設計頁 5 頁</li><li>合約總價 NT$'+fmt(p.total)+'（未稅），分 '+p.p+' 期零利率，每期 NT$'+fmt(per(p))+'；'+p.p+' 期 × NT$'+fmt(per(p))+' = NT$'+fmt(p.total)+'</li><li>平均每月投入（按服務期間攤算）NT$'+fmt(avg(p))+'，是用總價除以 '+p.m+' 個月的比較金額，不是另一種付款方式</li></ul>';
  det.classList.remove("swap");void det.offsetWidth;det.classList.add("swap")}
 empty();
 box.addEventListener("change",function(e){if(e.target.name==="plan")show(+e.target.value)});
})();

/* 放大檢視 */
var lb=$("#lb"),lbImg=$("#lb-img"),lbFrom=null;
function openLb(b){lbFrom=b;lbImg.src=b.dataset.img;lbImg.alt=b.dataset.alt||"";lb.hidden=false;$("#lb-x").focus();$(".lb-body").scrollTop=0}
function closeLb(){if(lb.hidden)return;lb.hidden=true;lbImg.removeAttribute("src");if(lbFrom)lbFrom.focus()}
document.addEventListener("click",function(e){var b=e.target.closest(".shot-b");if(b){openLb(b);return}if(!lb.hidden&&(e.target===lb||e.target.closest("#lb-x")||e.target.classList.contains("lb-body")))closeLb()});

/* 目錄、資料來源、進度 */
var slides=$$(".slide"),N=slides.length,cur=0;
var sources=[
 ["Google 搜尋畫面","2026/12/08 取得的三組搜尋畫面截圖：「外牆防水」「外牆拉皮」「高雄外牆防水」，地區台灣。AI 摘要與搜尋結果因人、因時間而異，內容為當次畫面的觀察。對應第 5、7 頁。"],
 ["Google Ads 關鍵字工具（Keyword Planner）","2026/12/08 於營運中控台查詢，地區台灣、繁體中文、幣別新台幣；本提案排除品牌、廠牌與 DIY 的字。月搜尋量為平均值；頁首最高出價為廣告歷史參考，不是 SEO 費用或保證成本；工具未回傳出價者標示「尚未取得」，「外牆拉皮」等 12 組寫法工具回傳「無資料」。對應第 6、7、8、9、10 頁。"],
 ["Ahrefs","2026/12/08 擷取：chbest.com.tw 的概覽與關鍵字（台灣，與 2026/06/08 比較），以及反向連結匯出 33 筆。為第三方工具估計，非 Google 實際排名或點擊；垃圾標記為 Ahrefs 的判斷。對應第 2、12 頁。"],
 ["官網公開頁面","2026/12/08 閱讀 chbest.com.tw：外牆防水與外牆拉皮兩個頁面、導覽與施工案例分類。內容為公開頁面所見，收錄情況需 Search Console 佐證。對應第 11 頁。"],
 ["案例：清潔特攻隊、污水管博士","Google Search Console（整站，網頁搜尋；清潔特攻隊兩個站 2025/10/13、2026/05/07 起至 2026/12/05，污水管博士 2025/08/03–2026/12/02，月走勢至 2026/11）；文章結構取自公開網頁，點擊為各頁於該期間的累計。對應第 14、15 頁。"],
 ["同業：耐仕止漏家","Ahrefs 於 2026/12/04 擷取 nice25.com.tw（台灣，與上個月比較）；為第三方工具估計，非 Google 實際點擊，僅作對照，不代表千輝可得到相同結果。對應第 13 頁。"],
 ["示意內容","第 3 頁路徑、第 4 頁 AI 說明與第 16 頁文章架構為示意，不代表已發布或已取得數據。"]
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
slides.forEach(function(s,i){s.classList.add("fx-"+"abcde"[i%5])});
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
