(function(){
"use strict";
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fmt(n){return Number(n).toLocaleString("en-US")}

/* ---------- SVG 線條圖示 ---------- */
var ICONS={
 users:'<path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20"/><circle cx="10" cy="8" r="3.5"/><path d="M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35M15.5 4.7a3.5 3.5 0 0 1 0 6.6"/>',
 eye:'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
 store:'<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M10 20v-6h4v6"/>',
 tag:'<path d="M3 12V4h8l9 9-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
 camera:'<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'
};
function ic(n){return '<span class="icon"><svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[n]+'</svg></span>'}
$$(".icon[data-i]").forEach(function(e){e.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+ICONS[e.dataset.i]+'</svg>'});

/* ---------- 通用頁籤 ---------- */
function tabs(id,items,render,btn){
  var box=$("#"+id); if(!box)return;
  box.innerHTML=items.map(function(it,i){return btn?btn(it,i):'<button class="chip" role="tab" data-i="'+i+'" aria-selected="'+(i===0)+'">'+esc(it.label)+'</button>'}).join("");
  var first=true;
  function sel(i){
    $$("button",box).forEach(function(b){b.setAttribute("aria-selected",String(+b.dataset.i===i))});
    render(items[i],i,first);first=false;
  }
  box.addEventListener("click",function(e){var b=e.target.closest("button");if(b)sel(+b.dataset.i)});
  box.addEventListener("keydown",function(e){
    if(e.key!=="ArrowRight"&&e.key!=="ArrowLeft")return;
    var bs=$$("button",box),cur=bs.findIndex(function(b){return b.getAttribute("aria-selected")==="true"});
    var n=(cur+(e.key==="ArrowRight"?1:-1)+bs.length)%bs.length;
    sel(n);bs[n].focus();e.stopPropagation();e.preventDefault();
  });
  sel(0);
}
function put(el,html,first){el.innerHTML=html;if(!first){$$(":scope > *",el).forEach(function(c){c.classList.remove("swap");void c.offsetWidth;c.classList.add("swap")})}}
function abx(h,p,s){return '<div class="ab"><h3>'+h+'</h3><p>'+p+'</p>'+(s?'<p class="small">'+s+'</p>':'')+'</div>'}

/* ---------- 第 4 頁：接力 ---------- */
var stages=[
 {label:"認識",ig:"看到 Reels、貼文與配戴畫面，對品牌產生好感與好奇，還不一定有明確需求。",gg:"搜尋「新中式翡翠」「五行珠寶」這類概念，尋找靈感與基本認識。",mid:"社群先讓人記住；有概念性內容與文章，才接得住這群好奇的人。"},
 {label:"信任",ig:"回頭翻看過往貼文、精選動態與顧客配戴，判斷品牌是不是真的、值不值得信任。",gg:"搜尋品牌名「珍御珠寶」「hexagon jewelry」，看官網、評論、報導與門市資訊。",mid:"買家會用品牌名再確認一次，官網與商家檔案要經得起這次檢查。"},
 {label:"比較",ig:"私訊詢問或看其他人的留言，了解款式與價格感。",gg:"搜尋「翡翠耳骨夾」「訂婚鑽戒切工」「珠寶訂製流程」，比較款式、工藝與費用。",mid:"高單價商品的比較階段，最需要完整的說明頁與專欄文章。"},
 {label:"到店",ig:"透過簡介連結或私訊預約，也可能看門市限時動態。",gg:"搜尋「台中珠寶店」「台中婚戒訂製」，看地圖、營業時間、路線與評論。",mid:"商家檔案與 LINE 預約入口，負責把決定變成到店。"}
];
tabs("stage-track",stages,function(s,i,f){put($("#stage-lane"),'<div><h3>'+ic("camera")+'Instagram 擅長的事</h3><p>'+s.ig+'</p></div><div><h3>'+ic("target")+'Google 搜尋擅長的事</h3><p>'+s.gg+'</p><div class="note">'+s.mid+'</div></div>',f)},
 function(it,i){return '<button role="tab" data-i="'+i+'" aria-selected="'+(i===0)+'"><i>'+(i+1)+'</i>'+it.label+'</button>'});

/* ---------- 第 5 頁：SEO 路徑 ---------- */
function flow(id,arr){$("#"+id).innerHTML=arr.map(function(p,i){return '<div class="node" style="--k:'+i+'"><b>'+(i+1)+'　'+p[0]+'</b><span>'+p[1]+'</span></div>'}).join("")}
flow("seo-flow",[["買家搜尋","例如「台中婚戒訂製」「翡翠耳骨夾」"],["看見結果","官網頁面、文章、Google 商家與地圖"],["進入頁面","分類頁、系列頁或專欄文章"],["詢問與到店","LINE 諮詢、預約鑑賞、到門市"]]);

/* ---------- 搜尋截圖 ---------- */
var SHOTS={
 custom:{img:"assets/ai-custom-jewelry.jpg",alt:"Google AI 模式「訂製珠寶」畫面：推薦台中翡翠與金工訂製店家與評價"},
 dia:{img:"assets/ai-taichung-diamond.jpg",alt:"Google AI 模式「台中鑽戒」畫面：依品牌類型分類推薦"},
 jewelry:{img:"assets/serp-taichung-jewelry.jpg",alt:"Google 搜尋「台中珠寶店」畫面：贊助商廣告與品牌商家"},
 ring:{img:"assets/serp-taichung-wedding-ring.jpg",alt:"Google 搜尋「台中婚戒訂製」畫面：工作室、贊助商廣告與婚戒系列頁"},
 ear:{img:"assets/serp-jade-ear-cuff.jpg",alt:"Google 搜尋「翡翠耳骨夾」畫面：品牌分類頁與 AI 摘要"},
 neo:{img:"assets/serp-neo-chinese-jade.jpg",alt:"Google 搜尋「新中式翡翠」畫面：Pinkoi 賣場、AI 摘要與穿搭文章"},
 wood:{img:"assets/serp-five-elements-wood.jpg",alt:"Google 搜尋「五行缺木戴什麼」畫面：AI 摘要、水晶與命理網站文章"}
};
function shot(k,q){var o=SHOTS[k];return '<div class="shot"><button type="button" class="shot-b" data-img="'+o.img+'" data-alt="'+esc(o.alt)+'" aria-label="放大查看：'+esc(q)+'"><img src="'+o.img+'" alt="'+esc(o.alt)+'" width="1000" height="1495" loading="lazy"><span class="zoom">點擊放大</span></button><div class="small" style="margin-top:8px">搜尋「'+esc(q)+'」　2026/11/30　無痕視窗</div></div>'}
var serps=[
 {label:"台中珠寶店",k:"jewelry",see:"最上方是贊助商廣告：大亞鑽石（4.9 星、540 則評論）、亞立詩、法國珠寶品牌 Chaumet 的官方線上商店，往下才是地點商家。",mean:"這個詞的首屏被廣告與大品牌占滿。要被看見，Google 商家檔案與在地頁面是必要的基礎，單靠一般網頁排名不夠。",do:"整理商家檔案、累積評論，並建立門市與在地頁面（第 17 頁）。"},
 {label:"台中婚戒訂製",k:"ring",see:"第一筆是手作婚戒體驗工作室的頁面，接著是贊助商廣告，再往下是婚戒價格指南、款式系列頁等延伸問答。",mean:"買家在這個詞想看的是流程、價格說明與款式。目前呈現的都是內容完整的專頁。",do:"ESSENCE 婚嫁與訂製流程頁，把天數、流程與諮詢方式寫清楚，並搭配相關文章。"},
 {label:"翡翠耳骨夾",k:"ear",see:"排第一的是翡翠專營品牌的耳骨夾分類頁，AI 摘要引用同一品牌與另一家店；下方是商品圖片。",mean:"同品類的分類頁，已經直接被摘要引用。hexagon 有 Finery 耳骨夾，但要先有一個說清楚這個品類的頁面。",do:"建立耳骨夾分類頁與說明，標題、尺寸、材質與配戴方式都寫在頁面上（第 16 頁）。"},
 {label:"新中式翡翠",k:"neo",see:"排第一的是設計師市集 Pinkoi 的賣場，接著 AI 摘要先定義新中式翡翠，再列款式與搭配；下方是其他品牌的穿搭文章。",mean:"這是 hexagon 想主打的概念，但定義權目前在別人手上。工具查不到搜尋量，不代表沒有人在找。",do:"由官方頁面與文章，清楚說明 hexagon 對新中式翡翠的主張，也是社群主軸的延伸。"},
 {label:"五行缺木戴什麼",k:"wood",see:"AI 摘要建議木質飾品與綠色系水晶、玉石；其後是水晶品牌與命理網站的文章。其中有一篇提到翡翠。",mean:"回答這個問題的主要是水晶與命理網站，珠寶品牌缺席。五行是 hexagon 的品牌核心，這裡有空位。",do:"撰寫以翡翠與珍珠為主的解答文章（第 13 頁）。"}
];
tabs("serp-tabs",serps,function(x,i,f){put($("#serp-panel"),shot(x.k,x.label)+'<div class="serp-t">'+abx("畫面上看到什麼",x.see)+abx("這代表什麼",x.mean)+abx("我們的做法",x.do)+'</div>',f)});
var ais=[
 {label:"訂製珠寶（AI 模式）",k:"custom",q:"訂製珠寶（AI 模式，追問翡翠）",how:"AI 模式把台中的訂製店家分成「現代設計與翡翠訂製」「金工鑲嵌與傳統工藝」兩類，列出店名、Google 星等與評論數、地點與一句特色，並附地圖。",who:"推薦的是 Google 商家上評價扎實的店，例如磨樣 MODE YANG（5.0 星、201 則評論）。",mean:"AI 模式像是在幫買家挑店。能不能上榜，取決於商家檔案、評論與官網說明是否清楚。這個畫面中未見 hexagon。"},
 {label:"台中鑽戒（AI 模式）",k:"dia",q:"台中鑽戒（AI 模式）",how:"依品牌類型分成日系與百貨連鎖、專業鑽戒與客製化、高 CP 在地銀樓三類，各列店名、據點與特色，附地圖與來源。",who:"列出的多為婚戒與鑽戒專門品牌，以及有大量評論的在地店家。",mean:"婚戒的購買決策，AI 會先幫買家分類比較。hexagon 的 ESSENCE 婚嫁與訂製，需要有頁面說清楚自己屬於哪一類、特色在哪。"},
 {label:"翡翠耳骨夾",k:"ear",how:"摘要先用一句話說明商品特色（不必穿耳洞、玉石質感、俐落線條），再條列款式與參考品項，並附上材質、尺寸與適合的人。",who:"引用的是翡翠專營品牌的分類頁與另一家店的商品頁。",mean:"被引用的都是頁面資訊完整的商品與分類頁。尺寸與材質寫得越清楚，越容易被整理進摘要。"},
 {label:"新中式翡翠",k:"neo",how:"摘要先給出定義：傳統翡翠款式結合現代極簡線條與金屬鑲嵌，再以「款式設計」「顏色與搭配」分段說明。",who:"主要來源是 Pinkoi 的賣場頁，其他為品牌的穿搭文章。",mean:"這個概念的定義，已經由設計師市集與其他品牌寫好了。若 hexagon 不補上自己的說法，AI 只會引用他們的。"},
 {label:"五行缺木戴什麼",k:"wood",how:"摘要分點列出：天然木質飾品，以及綠色系水晶與玉石，並建議減少過多金屬飾品。",who:"標示的來源是購物平台的商品與內容，而非品牌的解說文章。",mean:"AI 目前找不到珠寶品牌對這件事的完整說明。一篇寫得扎實的文章，就有機會成為被引用的來源，但不保證。"}
];
tabs("ai-tabs",ais,function(x,i,f){put($("#ai-panel"),shot(x.k,x.q||x.label)+'<div class="serp-t">'+abx("它怎麼寫",x.how,x.who)+abx("這代表什麼",x.mean)+'</div>',f)});

/* ---------- 第 8 頁：官網診斷 ---------- */
var diag=[
 ["首頁標題","no","只有「hexagon jewelry」。搜尋者看不到「珍御珠寶」「台中」「新中式翡翠」，無法判斷這是什麼品牌、在哪裡。","重寫首頁標題，帶出品牌中文名、品類與台中；分類頁與商品頁依同一格式設定。"],
 ["說明文字","no","首頁未設定說明文字，分享預覽的描述只有「hexagon」。搜尋結果的摘要由系統隨機擷取。","為首頁與主要分類頁寫簡短說明：天然材質、工藝亮點、私人訂製與門市資訊。"],
 ["店家與商品標記","no","首頁原始碼未見店家與商品的結構化資料，Google 較難直接讀懂門市地址、營業時間與商品價格。","加入店家與商品資訊標記，屬於一次性設定。"],
 ["搜尋能見度","no","Ahrefs 顯示自然搜尋關鍵字 0。年中曾有 2 個英文詞進前 10（halo engagement ring、white gold chain，搜尋量 10 與 0），現已掉出。","以第 9 頁的中文搜尋詞重新建立頁面與文章，不依賴這 2 個英文詞。"],
 ["外部連結","no","1,176 筆連結資料全是英文頁面，主要是 SEO 連結買賣與目錄頁，未見台灣媒體、設計師平台或珠寶相關網站。","不新增這類連結；以媒體專訪、創作者合作、商家檔案與評論累積真實提及。"],
 ["已具備的基礎","ok","官網已設定繁體中文與英文的語系對應，並有自動更新的網站地圖。","維持現狀，新增內容時沿用同一結構。"]
];
$("#diag").innerHTML=diag.map(function(d,i){return '<div class="drow" style="--k:'+i+'"><b><span class="dot '+d[1]+'"></span>'+d[0]+'</b><p><span class="k">現況</span>'+d[2]+'</p><p><span class="k">建議</span>'+d[3]+'</p></div>'}).join("");

/* ---------- 第 9 頁：關鍵字長條 ---------- */
var kwAll=[
 ["翡翠",9900,"5.68 至 50.74","c2"],["翡翠手鐲",1900,"5.12 至 52.70","c2"],["帝王綠",1000,"6.68 至 34.32","c2"],["翡翠戒指",590,"3.10 至 31.62","c2"],["翡翠等級",590,"1.74 至 25.31","c2"],["翡翠項鍊",480,"2.18 至 25.48","c2"],["翡翠價格",390,"4.18 至 17.58","c2"],["翡翠耳環",260,"3.10 至 27.22","c2"],["翡翠耳環款式",90,"2.33 至 25.29","c2"],
 ["鑽石",12100,"16.26 至 60.18","c1"],["鑽戒",4400,"27.52 至 87.15","c1"],["鑽石價格",2400,"11.96 至 48.07","c1"],["鑽石項鍊",1600,"16.17 至 47.17","c1"],["鑽石等級",1300,"5.08 至 39.01","c1"],["鑽戒價格",1000,"19.30 至 63.02","c1"],["鑽石戒指",1000,"21.32 至 62.64","c1"],["鑽石耳環",880,"16.17 至 39.93","c1"],["鑽戒品牌",590,"34.13 至 126.27","c1"],["鑽戒推薦",320,"37.14 至 149.46","c1"],
 ["大亞鑽石",880,"19.26 至 232.52","c3"],["亞立詩鑽石",880,"32.15 至 60.13","c3"],["akoya珍珠等級",170,"2.06 至 10.80","c3"],["台中鑽戒",70,"60.78 至 150.94","c3"],["天然珍珠耳環",50,"2.89 至 15.69","c3"],["台中珠寶店推薦",30,"12.28 至 45.72","c3"],["台中鑽戒推薦",30,"38.74 至 260.03","c3"],["台中珠寶推薦",10,"15.09 至 54.49","c3"],["珍御珠寶",10,"4.92 至 18.78","c3"],["hexagon jewelry",10,"尚未取得","c3"],["珍御珠寶有限公司",10,"尚未取得","c3"]
].sort(function(a,b){return b[1]-a[1]});
var kwF=[{label:"翡翠",c:"c2"},{label:"鑽石與婚戒",c:"c1"},{label:"珍珠、在地與品牌名",c:"c3"}];
tabs("kw-tabs",kwF,function(f2){
 var rows=kwAll.filter(function(r){return r[3]===f2.c}),mx=rows[0][1];
 $("#kw-bars").innerHTML='<div class="krow head"><span>搜尋詞</span><span>長條以本分頁最高值為滿格</span><span style="text-align:right">月搜尋量</span><span style="text-align:right">頁首出價 NT$</span></div>'+rows.map(function(r){return '<div class="krow"><span class="t">'+esc(r[0])+'</span><span class="bar"><i class="'+r[3]+'" style="--w:'+(r[1]/mx*100)+'%"></i></span><span class="v">'+fmt(r[1])+'</span><span class="b">'+r[2]+'</span></div>'}).join("");
});

/* ---------- 第 13 頁：文章線框 ---------- */
var wfItems=[
 {n:1,h:"標題直接對應搜尋問題",l:["標題方向：五行缺木，可以戴什麼？翡翠與日常配戴的選擇","把買家真正輸入的字放進標題","同一篇只回答一個主要問題"]},
 {n:2,h:"第一段先給答案",l:["兩三句話直接回答，不先講品牌故事","讀者與 AI 摘要都能立刻擷取","語氣平實，不做功效保證"]},
 {n:3,h:"小標依序回答後續問題",l:["木行代表什麼意象","哪些材質常被對應到木行，翡翠與其他選擇的差別","日常怎麼搭配：耳骨夾、項鍊、手鍊","挑選注意：天然材質、鑑定與保養","常見問題"]},
 {n:4,h:"自然帶出 hexagon 的觀點與商品",l:["對應 WOOD 系列與命定珠寶的主張","加入設計師對材質與工藝的看法","文中商品卡可直接點進分類頁"]},
 {n:5,h:"文末接到詢問",l:["連到 WOOD 系列分類頁與相關商品","附上 LINE 諮詢與預約台中門市鑑賞","同一篇改寫成 Instagram 輪播，兩邊互相導流"]}
];
(function(){
 var box=$("#wf-box");if(!box)return;
 var pg='<div class="page"><div class="bar"><i></i><i></i><i></i></div><div class="body">'+
  '<button class="hot" data-i="0"><em>1</em><div class="t">五行缺木，可以戴什麼？翡翠與日常配戴的選擇</div></button>'+
  '<button class="hot" data-i="1"><em>2</em><div class="s">先用兩三句話，直接回答「五行缺木可以戴什麼」。</div><div class="l1" style="width:92%"></div><div class="l1" style="width:70%"></div></button>'+
  '<button class="hot" data-i="2"><em>3</em><div class="t" style="font-size:14px">木行的意象｜材質對應｜日常搭配｜挑選注意｜常見問題</div><div class="l1" style="width:88%"></div><div class="l1" style="width:60%"></div></button>'+
  '<button class="hot" data-i="3"><em>4</em><div class="s">WOOD 系列商品卡　翡翠耳骨夾　翡翠項鍊　翡翠手鍊</div></button>'+
  '<button class="hot" data-i="4"><em>5</em><span class="btn">LINE 諮詢</span> <span class="btn">預約台中門市鑑賞</span></button>'+
  '</div></div>';
 box.innerHTML=pg+'<div class="wf-t" id="wf-t"></div>';
 function show(i){$$(".hot",box).forEach(function(b){b.setAttribute("aria-pressed",String(+b.dataset.i===i))});var x=wfItems[i];put($("#wf-t"),'<div class="ab"><h3>'+x.n+'　'+x.h+'</h3></div><ul class="list">'+x.l.map(function(t){return '<li>'+t+'</li>'}).join("")+'</ul>',false)}
 box.addEventListener("click",function(e){var b=e.target.closest(".hot");if(b)show(+b.dataset.i)});
 show(0);
})();

/* ---------- 第 14 頁：折線圖 ---------- */
var ng=[["2025/12",35,0,381.5],["2026/1",5610,22,38682.4],["2026/2",4505,38,28722.8],["2026/3",3339,65,21905.7],["2026/4",4685,83,34962.9],["2026/5",6363,141,52195.6],["2026/6",7522,181,56651.4],["2026/7",9124,304,61695.3],["2026/8",11526,323,78198],["2026/9",7756,227,52103.5],["2026/10",9365,245,63162.4],["2026/11",7019,179,48498.2]];
var ngTot=ng.reduce(function(a,r){return [a[0]+r[1],a[1]+r[2]]},[0,0]);
function mkChart(P,ng,cfg){
 var box=$("#"+P+"-chart");if(!box)return;
 var W=720,H=320,ml=54,mr=46,mt=22,mb=36,pw=W-ml-mr,ph=H-mt-mb,n=ng.length,LM=cfg.lmax,RM2=cfg.rmax;
 function x(i){return ml+i*pw/(n-1)}
 function yl(v){return mt+ph*(1-v/LM)}
 function yr(v){return mt+ph*(1-v/RM2)}
 var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+cfg.aria+'">';
 for(var t=0;t<=4;t++){var yy=mt+ph*t/4;s+='<line class="gl" x1="'+ml+'" x2="'+(W-mr)+'" y1="'+yy+'" y2="'+yy+'"/><text class="ax" x="'+(ml-8)+'" y="'+(yy+4)+'" text-anchor="end">'+fmt(LM-t*LM/4)+'</text><text class="ax" x="'+(W-mr+8)+'" y="'+(yy+4)+'">'+(RM2-t*RM2/4)+'</text>'}
 s+='<text class="ax" x="'+ml+'" y="12" text-anchor="end">曝光</text><text class="ax" x="'+(W-mr)+'" y="12">點擊</text>';
 ng.forEach(function(r,i){s+='<text class="ax" x="'+x(i)+'" y="'+(H-14)+'" text-anchor="middle">'+cfg.tick(r,i)+'</text>'});
 var pl=ng.map(function(r,i){return (i?"L":"M")+x(i).toFixed(1)+" "+yl(r[1]).toFixed(1)}).join(" ");
 var pr=ng.map(function(r,i){return (i?"L":"M")+x(i).toFixed(1)+" "+yr(r[2]).toFixed(1)}).join(" ");
 s+='<path class="ar" d="'+pl+' L'+x(n-1)+' '+(mt+ph)+' L'+x(0)+' '+(mt+ph)+' Z"/>';
 s+='<line class="sel" id="'+P+'-sel" x1="0" x2="0" y1="'+mt+'" y2="'+(mt+ph)+'"/>';
 s+='<path class="l1 draw" pathLength="1" d="'+pl+'"/><path class="l2 draw" pathLength="1" d="'+pr+'"/>';
 ng.forEach(function(r,i){var hollow=(i===n-1);s+='<circle class="pt1" cx="'+x(i)+'" cy="'+yl(r[1])+'" r="3.4" '+(hollow?'style="fill:#fff;stroke:var(--green);stroke-width:2"':'')+'/><circle class="pt2" cx="'+x(i)+'" cy="'+yr(r[2])+'" r="3.4" '+(hollow?'style="fill:#fff;stroke:var(--gold);stroke-width:2"':'')+'/>'});
 s+='<rect id="'+P+'-hit" x="'+ml+'" y="'+mt+'" width="'+pw+'" height="'+ph+'" fill="transparent" style="cursor:pointer"/></svg>';
 box.innerHTML=s;
 $("#"+P+"-months").innerHTML=ng.map(function(r,i){return '<button class="chip" data-i="'+i+'" aria-pressed="false">'+cfg.chip(r,i)+(i===n-1?"（未完整）":"")+'</button>'}).join("");
 function pick(i){
  var r=ng[i];$$("#"+P+"-months .chip").forEach(function(b){b.setAttribute("aria-selected",String(+b.dataset.i===i))});
  var sel=$("#"+P+"-sel");sel.setAttribute("x1",x(i));sel.setAttribute("x2",x(i));
  $("#"+P+"-read").innerHTML='<div><b>'+fmt(r[1])+'</b><span>'+cfg.chip(r,i)+' '+cfg.unit+'曝光量</span></div><div><b>'+fmt(r[2])+'</b><span>點擊數</span></div><div><b>'+(r[1]?(r[2]/r[1]*100).toFixed(1):"0.0")+'%</b><span>點擊率</span></div>'+(r[3]==null?'':'<div><b>'+(r[1]?(r[3]/r[1]).toFixed(1):"-")+'</b><span>平均排名（依曝光加權）</span></div>');
 }
 $("#"+P+"-months").addEventListener("click",function(e){var b=e.target.closest(".chip");if(b)pick(+b.dataset.i)});
 $("#"+P+"-hit").addEventListener("click",function(e){var rc=this.getBoundingClientRect();var px=(e.clientX-rc.left)/rc.width*pw;pick(Math.max(0,Math.min(n-1,Math.round(px/(pw/(n-1))))))});
 pick(cfg.def);
}
mkChart("ng",ng,{lmax:12000,rmax:400,def:10,unit:"",aria:"NG金工育所 2025 年 12 月至 2026 年 11 月網站曝光量與點擊數折線圖",tick:function(r,i){return i===0||i===1?r[0]:r[0].split("/")[1]+"月"},chip:function(r){return r[0]}});
var csLead=["NG金工育所是嘉義的金工手作與戒指製作工作室，和珠寶訂製的主題相近。我們從 2025 年 10 月起為它製作文章，下圖是整個網站的 Google 曝光與點擊。","聖寶華香品賣沉香與檀香，和珠寶一樣是高單價、買家要先了解的商品。我們從 2026 年 8 月 27 日起為它製作文章，下圖是 6 篇文章每週的曝光與點擊。"];
tabs("cs-tabs",[{label:"NG金工育所（嘉義，金工與戒指）"},{label:"聖寶華香品（沉香檀香）"}],function(it,i){$("#cs-ng").hidden=i!==0;$("#cs-sb").hidden=i!==1;$("#cs-lead").textContent=csLead[i]});
/* 聖寶華：Search Console 逐週（歷史封存，文章網址合計，週一起算）；11/23 週僅到 11/25 */
var sb=[["10/12",3483,25,null],["10/19",5524,69,null],["10/26",7749,112,null],["11/2",7346,84,null],["11/9",10050,137,null],["11/16",11768,205,null],["11/23",4940,80,null]];
mkChart("sb",sb,{lmax:12000,rmax:240,def:5,unit:"當週",aria:"聖寶華香品 2026 年 10 月 12 日起每週文章曝光量與點擊數折線圖",tick:function(r){return r[0]},chip:function(r){return r[0]+" 起"}});


/* ---------- 第 15 頁：逐篇文章 ---------- */
var cases=[
 {label:"NG金工育所（嘉義，金工與戒指）",strip:[[fmt(ngTot[0]),"網站曝光合計","2025/12 至 2026/11"],[fmt(ngTot[1]),"網站點擊合計","同期間"],["7","篇文章","2025/10 起陸續上線"],["5.8","「嘉義金工」文章排名","平均排名，累計 548 次點擊"]],
  rows:[
   {l:"嘉義手作",t:"嘉義手作推薦！精選 6 家體驗課程，親手做出獨特紀念品！",d:"2026/1/28",i:17145,c:704,r:"5.9",a:"整理多家體驗課程供比較。買家在決定前最需要的，就是比較型內容。",s:"hexagon 可做「台中珠寶訂製怎麼比較」「翡翠與珍珠怎麼選」這類比較文章。"},
   {l:"嘉義金工",t:"嘉義金工體驗｜課程、費用、文化幣用法一次看懂",d:"2026/1/12",i:8137,c:548,r:"5.8",a:"回答課程、費用與付款方式，也就是買前最在意的幾件事。曝光不到最高那篇的一半，點擊卻高於多數文章。",s:"hexagon 的訂製流程、費用與天數說明，是同一類型的文章。"},
   {l:"嘉義兩天一夜",t:"（標題未取得）",d:"2025/12/1",i:23060,c:339,r:"7.7",a:"旅遊行程類，曝光最大，但點擊率約 1.5%，與工作室的業務關聯較遠。",s:"曝光大不等於和生意相關。hexagon 以買家意圖明確的詞為主。"},
   {l:"文化幣哪裡可以用",t:"（標題未取得）",d:"2025/10/28",i:22339,c:75,r:"7.9",a:"資訊查詢類，曝光高、點擊率僅約 0.3%。",s:"同上：先做買家會下單前搜尋的詞。"},
   {l:"嘉義文化幣",t:"（標題未取得）",d:"2025/10/28",i:6074,c:142,r:"5.2",a:"主題較窄，排名靠前，點擊率約 2.3%。",s:"窄而具體的詞，排名容易靠前，補齊整個主題。"},
   {l:"嘉義一日遊",t:"【2026 嘉義一日遊】市區怎麼玩？手作體驗、散步景點與一日行程推薦",d:"2026/8/24",i:746,c:8,r:"9.6",a:"上線約三個月，數字仍在累積。",s:"新文章需要時間，不以單月判斷。"},
   {l:"指紋戒指",t:"2026 指紋戒指推薦｜情侶、週年與寵物紀念怎麼選？款式、價格一次看",d:"2026/9/18",i:352,c:13,r:"7.5",a:"戒指客製主題，9 月剛上線，已有曝光。",s:"最接近 hexagon 的主題：客製戒指的款式與價格說明。"}
  ]},
 {label:"聖寶華香品（沉香檀香）",strip:[["55,372","文章曝光","占網站整體 153,628 的 36.0%"],["691","文章點擊","占網站整體 3,977 的 17.4%"],["5.7","網站平均排名","文章平均 6.2"],["6","篇文章","自 2026/8/27 起上線"]],
  rows:[
   {l:"沉香",t:"沉香是什麼？從沉香種類、產地、等級價格到功效完整指南",d:"2026/8/27",i:26444,c:203,r:"6.9",a:"回答買家第一個問題：這是什麼、有哪些種類、怎麼分等級與價格、有什麼功效。主要關鍵字：沉香、沉香的功效。",s:"對應「翡翠是什麼、怎麼分等級與價格」這類總覽文章。"},
   {l:"檀香",t:"檀香完整指南：一次認識檀香種類、功效、價格、用途與挑選技巧",d:"2026/8/27",i:15685,c:166,r:"6.3",a:"種類、功效、價格、用途與挑選放在同一篇，連「禁忌」這類小問題也涵蓋。",s:"「翡翠、珍珠的挑選與配戴注意」可用同樣方式整理。"},
   {l:"老山檀香",t:"老山檀香完整指南：產地、真假辨別、功效與價格全解析",d:"2026/10/13",i:5889,c:182,r:"3.9",a:"加入「真假辨別」，回答高單價商品買家最擔心的事。曝光不到沉香的四分之一，點擊接近（點擊率約 3.1%）。",s:"天然翡翠與鑑定說明，是同樣讓買家安心的內容。"},
   {l:"惠安沉香",t:"惠安沉香是什麼？特色、等級、價格與立香、臥香、盤香挑選指南",d:"2026/9/17",i:3953,c:63,r:"5.2",a:"針對更細的品項，回答特色、等級與價格，以及不同形式怎麼選。",s:"Akoya 珍珠、特定翡翠種類等細分品項，各自成篇。"},
   {l:"台灣肖楠",t:"台灣肖楠是什麼？認識台灣肖楠特徵、味道、用途與價格",d:"2026/11/9",i:2837,c:68,r:"5.4",a:"上線未滿一個月，已取得曝光。新材質的介紹文，也能快速被看見。",s:"新系列或新材質上線時，同步配一篇說明文章。"},
   {l:"臥香",t:"臥香是什麼？從香材、尺寸、用法到禁忌，一次搞懂臥香知識",d:"2026/11/9",i:564,c:9,r:"4.8",a:"主題較窄、搜尋量小，但平均排名靠前。",s:"窄而具體的主題，作用在補齊完整的內容地圖。"}
  ]}
];
tabs("ab-tabs",cases,function(c,i,f){
 $("#ab-strip").innerHTML=c.strip.map(function(s,k){return '<div style="--k:'+k+'"><div class="big">'+s[0]+'</div><div class="lab"><b>'+s[1]+'</b><br>'+s[2]+'</div></div>'}).join("");
 var mx=Math.max.apply(null,c.rows.map(function(r){return r.i}));
 $("#ab-rows").innerHTML='<div class="brow head"><span>文章（關鍵字）</span><span>曝光量</span><span class="v"></span><span class="v c">點擊</span><span class="v r">排名</span></div>'+c.rows.map(function(r,k){return '<button class="brow" data-k="'+k+'" aria-pressed="'+(k===0)+'"><span>'+esc(r.l)+'</span><span class="bar"><i style="--w:'+(r.i/mx*100)+'%"></i></span><span class="v">'+fmt(r.i)+'</span><span class="v c">'+fmt(r.c)+'</span><span class="v r">'+r.r+'</span></button>'}).join("");
 function show(k){var r=c.rows[k];$$("#ab-rows .brow[data-k]").forEach(function(b){b.setAttribute("aria-pressed",String(+b.dataset.k===k))});put($("#ab-detail"),abx(esc(r.l)+"　"+r.d+" 上線",esc(r.t))+abx("它回答什麼",r.a)+abx("對 hexagon 的借鏡",r.s),false)}
 $("#ab-rows").onclick=function(e){var b=e.target.closest(".brow[data-k]");if(b)show(+b.dataset.k)};
 show(0);
});

/* ---------- 第 18 頁：AI 引用示意 ---------- */
var geo=[
 {h:"一句話定義",l:["每個核心頁，第一句就說清楚這是什麼，例如「什麼是新中式翡翠」「什麼是五行命定珠寶」","一句話定義，後面接條列說明","語氣平實，不用空泛的形容詞"]},
 {h:"條列規格",l:["材質、珍珠尺寸、鑲嵌金屬","適合的場合與搭配","用表格呈現系列比較，方便被整理引用"]},
 {h:"可被核實的來源",l:["材質與鑑定說明清楚","累積第三方報導與顧客評論，並核對過往報導連結是否仍有效","不寫無法證實的功效"]},
 {h:"各處資訊一致",l:["中文名「珍御珠寶」與英文名「hexagon jewelry」並列使用","官網、商家檔案與 Instagram 的地址、營業時間與電話一致","品牌簡介固定一段，讓各處引用相同"]}
];
(function(){
 var box=$("#geo-box");if(!box)return;
 box.innerHTML='<div class="aians"><div class="hd">AI 摘要結構（示意）</div>'+
  '<p><mark data-i="0" role="button" tabindex="0">新中式翡翠，是把傳統翡翠款式結合現代簡約線條與金屬鑲嵌的珠寶設計。</mark></p>'+
  '<ul><li><mark data-i="1" role="button" tabindex="0">款式：耳骨夾、項鍊、手鍊；材質：天然翡翠、18K 金；適合日常與正式場合。</mark></li><li><mark data-i="3" role="button" tabindex="0">品牌：珍御珠寶 hexagon jewelry，台中門市可預約鑑賞。</mark></li></ul>'+
  '<div class="src"><mark data-i="2" role="button" tabindex="0">來源：品牌官網、商品頁、媒體報導與顧客評論</mark></div></div><div class="wf-t" id="geo-t"></div>';
 function show(i){$$("mark",box).forEach(function(m){m.setAttribute("aria-pressed",String(+m.dataset.i===i))});var x=geo[i];put($("#geo-t"),'<div class="ab"><h3>'+x.h+'</h3></div><ul class="list">'+x.l.map(function(t){return '<li>'+t+'</li>'}).join("")+'</ul>',false)}
 box.addEventListener("click",function(e){var m=e.target.closest("mark");if(m)show(+m.dataset.i)});
 box.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&e.target.matches("mark")){show(+e.target.dataset.i);e.preventDefault();e.stopPropagation()}});
 show(0);
})();

/* ---------- Instagram ---------- */
var pillars=[
 {label:"五行命定",say:"每個人都有對應自己的元素，珠寶是陪伴一生的信物。",topics:["金、木、水、火、土、人：每個元素的意象與對應材質","「怎麼選屬於自己的那一件」的選購說明","依場合與個性搭配的配戴方式"],fmt:"輪播（可收藏）為主，搭配限時動態互動",ser:"WOOD 翡翠、WATER 天然珍珠、ESSENCE 婚嫁，及其他五行系列",note:"命理與能量的說法，以品牌既有論述為準，不做功效保證。"},
 {label:"新中式翡翠日常",say:"翡翠不是長輩專屬，是現代人每天都能戴的配件。",topics:["Finery 和菓子翡翠耳骨夾的日常穿搭","Zodiac 十二星座翡翠項鍊","通勤、約會、聚會的三種配戴情境"],fmt:"Reels（吸引新受眾）為主，搭配單圖貼文",ser:"WOOD 系列：Finery 耳骨夾、Zodiac 星座項鍊",note:"這個主軸最適合被還不認識品牌的年輕客群看見。"},
 {label:"工藝與婚嫁訂製",say:"二十年的設計與手工，為人生重要時刻訂製。",topics:["私人訂製流程：裸石挑選、設計確認、手工製作","訂婚鑽戒切工與款式的選擇說明","Sonata、Overture、Harmony、HALO 等婚嫁款式"],fmt:"輪播（流程說明）與工藝影片",ser:"ESSENCE 婚嫁系列與私人訂製",note:"單價最高、決策最長的主軸，重點是建立安心感。"}
];
tabs("pillar-tabs",pillars,function(p,i,f){put($("#pillar-panel"),'<div class="cols"><div style="flex:1.2"><div class="n0" style="font-size:20px;color:var(--gold)">讓人記住的一句話</div><p style="font-size:24px;line-height:1.55;color:var(--green);font-weight:600">'+p.say+'</p><p class="small">對應系列：'+p.ser+'</p><div class="note">'+p.note+'</div></div><div><h3>內容題材</h3><ul class="list">'+p.topics.map(function(t){return '<li>'+t+'</li>'}).join("")+'</ul><p class="small">主要形式：'+p.fmt+'</p></div></div>',f)});
var posts=[
 {label:"輪播：五行缺木戴什麼",type:"輪播貼文 5 張",why:"對應主軸「五行命定」。目標是讓人收藏、轉傳，並在最後一張私訊詢問。",fr:[["封面","五行缺木，可以怎麼戴？"],["第 2 張","木行代表什麼：生機、成長與安定的象徵"],["第 3 張","為什麼 hexagon 用翡翠對應木行"],["第 4 張","日常搭配三種：耳骨夾、項鍊、手鍊"],["第 5 張","想知道自己適合哪個元素？LINE 私訊我們"]]},
 {label:"Reels：翡翠耳骨夾",type:"Reels 15 秒",why:"對應主軸「新中式翡翠日常」。目標是讓不認識品牌的年輕客群看見並停下來。",fr:[["0–3 秒","特寫：翡翠耳骨夾在光下的色澤"],["3–8 秒","戴上耳骨夾的過程，不需要穿耳洞"],["8–12 秒","搭配三種髮型與穿搭的快速切換"],["12–15 秒","字幕：新中式翡翠，日常也能戴；標示系列名稱"]]},
 {label:"輪播：45 個工作天",type:"輪播貼文 5 張",why:"對應主軸「工藝與婚嫁訂製」。目標是用透明的流程建立高單價的安心感。",fr:[["封面","一枚婚戒的 45 個工作天"],["第 2 張","第一步：與設計師討論，挑選裸石"],["第 3 張","第二步：3D 設計確認，修改到滿意"],["第 4 張","第三步：純手工製作、驗收與包裝"],["第 5 張","預約台中門市鑑賞或 LINE 訂製諮詢"]]}
];
tabs("post-tabs",posts,function(p,i,f){put($("#post-panel"),'<div class="phone"><div class="small" style="margin-bottom:10px">'+p.type+'（示意架構）</div><div class="frames">'+p.fr.map(function(r){return '<div class="frame"><i>'+r[0]+'</i><span>'+r[1]+'</span></div>'}).join("")+'</div></div><div>'+abx("這則內容的任務",p.why)+'</div>',f)});
var grow=[
 ["優化帳號本身","讓第一次點進來的人，十秒內知道你是誰。",["帳號名稱與簡介加入台中、新中式翡翠、命定珠寶等關鍵詞","置頂三則貼文：品牌介紹、系列介紹、訂製流程","精選動態補齊品牌故事與預約說明"]],
 ["創作者配戴合作","借用別人的受眾，讓同樣喜歡美感生活的人看見。",["以微型創作者為主：穿搭、婚禮籌備、生活美學領域","贈送或借戴，請對方以自己的方式拍攝與標註","挑選與品牌調性一致的對象，不追求粉絲數最大"]],
 ["顧客實戴與分享","真實的配戴畫面，比官方照片更有說服力。",["門市試戴與交件時，邀請顧客拍照並標註帳號","經顧客同意後轉發到限時動態或精選動態"]],
 ["付費推廣加速","把表現好的貼文推給更多可能感興趣的人。",["從自然表現最好的 Reels 與輪播中挑選推廣","針對台中周邊與有婚嫁、精品配飾興趣的族群測試","廣告預算另計，不含在每月內容製作內"]],
 ["外部曝光導回帳號","讓其他地方的曝光，都能指向 Instagram。",["媒體專訪、設計市集與活動露出時附上帳號 QR Code","官網與門市放上 Instagram 入口","LINE 官方帳號定期推送最新貼文"]]
];
$("#grow-rows").innerHTML=grow.map(function(g,i){return '<div style="--k:'+i+'"><div class="n0">'+(i+1)+'</div><h3>'+g[0]+'</h3><div><p>'+g[1]+'</p><ul class="list">'+g[2].map(function(x){return '<li>'+x+'</li>'}).join("")+'</ul></div></div>'}).join("");

/* ---------- 流程 ---------- */
flow("path-flow",[["看見或搜到","Instagram 貼文與 Reels，或 Google 搜尋結果"],["確認品牌","個人檔案、官網與 Google 商家檔案"],["LINE 諮詢","珠寶訂製諮詢，一對一專人回覆"],["台中門市鑑賞","親自試戴，確認材質與光澤"]]);

/* ---------- 放大檢視 ---------- */
var lb=$("#lb"),lbImg=$("#lb-img"),lbFrom=null;
function openLb(btn){lbFrom=btn;lbImg.src=btn.dataset.img;lbImg.alt=btn.dataset.alt||"";lb.hidden=false;$("#lb-x").focus();$(".lb-body").scrollTop=0}
function closeLb(){if(lb.hidden)return;lb.hidden=true;lbImg.removeAttribute("src");if(lbFrom)lbFrom.focus()}
document.addEventListener("click",function(e){var b=e.target.closest(".shot-b");if(b){openLb(b);return}if(!lb.hidden&&(e.target===lb||e.target.closest("#lb-x")||e.target.classList.contains("lb-body")))closeLb()});


/* ---------- 第 15–17 頁：在地與 Google 商家 ---------- */
flow("map-flow",[["搜尋","例如「台中珠寶店」「南屯珠寶」「台中婚戒訂製」"],["看地圖前幾名","星等、評論數與店名"],["點進商家檔案","相片、評論、服務說明、營業時間"],["聯絡或到店","路線、電話、官網與 LINE 諮詢"]]);
flow("loop-flow",[["Instagram","展示作品與門市空間"],["預約鑑賞","個人檔案連結，LINE 專人回覆"],["到店體驗","試戴、看實物、與專人討論"],["留下評論與相片","Google 評論與實戴照"],["下一位搜尋者","在地圖看見評價，更放心聯絡"]]);
(function(){
 var rows=[["大亞鑽石",540,"4.9 星","#2b3a27"],["MODE YANG",201,"5.0 星","#2b3a27"],["hexagon",43,"4.9 星","#a97f4f"]];
 $("#rv-bars").innerHTML='<div class="krow head"><span>商家</span><span></span><span style="text-align:right">評論數</span><span style="text-align:right">星等</span></div>'+rows.map(function(r){return '<div class="krow"><span class="t">'+esc(r[0])+'</span><span class="bar"><i style="--w:'+(r[1]/540*100)+'%;background:'+r[3]+'"></i></span><span class="v">'+r[1]+'</span><span class="b">'+r[2]+'</span></div>'}).join("")+'<p class="small" style="margin-top:10px">大亞鑽石、MODE YANG 的數字取自第 6、7 頁搜尋畫面；hexagon 為 Google 地圖商家檔案。</p>';
})();


/* ---------- 關鍵字清單 ---------- */
(function(){
 var D=window.KW||[];if(!$("#kwl-grid"))return;
 $("#kwl-n").textContent=fmt(D.length);
 var order=["求婚情境","婚戒與求婚戒指","鑽石與鑽戒","翡翠與玉","珍珠","台中在地與品牌名","他牌與品牌比較","口碑討論詞","其他"];
 var items=[{label:"全部 "+D.length,g:null}].concat(order.map(function(g){return {label:g+" "+D.filter(function(r){return r[4]===g}).length,g:g}}));
 var curG=null,q="",mode=0;
 function rows(){var r=D.filter(function(x){return(!curG||x[4]===curG)&&(!q||x[0].toLowerCase().indexOf(q)>-1)});return r.slice().sort(function(a,b){return mode===0?b[1]-a[1]:((b[3]||0)-(a[3]||0))||b[1]-a[1]})}
 function grid(){
  var rs=rows();
  $("#kwl-grid").innerHTML=rs.length?rs.map(function(r){return '<div class="kwr"><span class="t">'+esc(r[0])+'</span><b>'+fmt(r[1])+'</b><i>'+(r[3]==null?"尚未取得":r[3].toFixed(2))+'</i></div>'}).join(""):'<p class="small">沒有符合的詞。</p>';
 }
 tabs("kwl-tabs",items,function(it){curG=it.g;grid()});
 tabs("kwl-sort",[{label:"依搜尋量"},{label:"依最高出價"}],function(it,i){mode=i;grid()});
 $("#kwl-q").addEventListener("input",function(e){q=e.target.value.trim().toLowerCase();grid()});
})();

/* ---------- 目錄、資料來源、進度 ---------- */
var slides=$$(".slide"),N=slides.length,cur=0;
var sources=[
 ["Google 搜尋畫面截圖","2026/11/30 於無痕視窗搜尋，地區顯示台中西區：台中珠寶店、台中婚戒訂製、翡翠耳骨夾、新中式翡翠、五行缺木戴什麼；另有 AI 模式：訂製珠寶（追問翡翠）、台中鑽戒。搜尋結果隨時間、地點與設定變動，僅代表該次查詢。對應第 6、7、9、13、17 頁。"],
 ["Google 地圖商家檔案（Hexagon Jewelry 珍御珠寶）","2026/11/30 查閱；評分 4.9、43 則評論、主類別珠寶商、相片分類、評論常見主題、業主回覆。對應第 17、18、19 頁。大亞鑽石與 MODE YANG 的評論數見搜尋畫面截圖。"],
 ["Ahrefs（hexagon-jewelry.com）","2026/11/30 匯出，地區台灣：網域概覽、自然搜尋關鍵字（含年中曾收錄的 2 個英文詞）、反向連結清單 1,176 筆。為工具估算，不等於 Google 實際畫面。對應第 8 頁。"],
 ["Instagram @hexagon.official 公開個人檔案","2026/11/30 查閱；粉絲 2,800 位、簡介、精選動態分類、公開格線畫面。對應第 2、21 頁。"],
 ["hexagon-jewelry.com 官網","2026/11/30 查閱；系列與商品名稱、門市地址、營業時間、電話、LINE 入口、官方圖示與標誌。首頁標題、說明文字、結構化資料、語系對應與網站地圖，檢視自首頁原始碼。對應第 2、8、16、25 頁。"],
 ["Google Ads 關鍵字研究（Keyword Planner）","2026/11/30 於營運中控台查詢兩次，地區台灣、繁體中文、幣別新台幣；第二次以「翡翠」「鑽石」「翡翠飾品」為種子，取得 300 組相關詞；月搜尋量為平均值，頁首出價為廣告歷史參考，非 SEO 費用或保證成本。對應第 9、11、12 頁。"],
 ["自有客戶案例","NG金工育所（chiayi-next-georg.com）與聖寶華香品（shengbaohua.co）：內部成效試算表「抓成效」，來源為 Google Search Console 彙整。NG金工育所為 2025/12 至 2026/11 逐月與逐篇數據（11 月未完整，資料更新至 2026/11/30）；聖寶華香品為 6 篇文章（自 2026/8/27 起，資料更新至 2026/11/21）。對應第 14、15 頁。"],
 ["品牌調查資料（NotebookLM 整理）","品牌創立年份 2005、私人訂製工作天數、專欄方向。對應第 2、10、23 頁。"],
 ["示意內容","第 5 頁路徑、第 10、13、16、20 頁的文章與頁面架構、第 23 頁內容架構為示意，不代表已發布或已取得數據。"],
 ["尚未取得","Instagram 後台洞察、Google Search Console 與商家檔案數據，授權後取得。"]
];
$("#menu-toc").innerHTML=slides.map(function(s,i){return '<button class="toc-i" data-i="'+i+'"><b>'+(i+1)+'</b><span>'+esc(s.dataset.title)+'</span></button>'}).join("");
$("#menu-toc").insertAdjacentHTML("beforeend",'<a class="toc-i toc-x" href="/report/hexagon/"><b>↗</b><span>面訪版（12/08）</span></a>');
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

var C=2*Math.PI*23;
function progress(i,frac){
  var p=(typeof frac==="number")?frac:(i+1)/N;
  $("#ring-fg").style.strokeDashoffset=String(C*(1-Math.min(1,Math.max(0,p))));
  $("#ring-n").textContent=String(i+1);
  $$(".toc-i").forEach(function(b){b.setAttribute("aria-current",String(+b.dataset.i===i))});
}
var desk=window.matchMedia("(min-width:900px)");
function isDeck(){return desk.matches}
function go(i){
  i=Math.max(0,Math.min(N-1,i));
  if(isDeck()){
    slides.forEach(function(s,k){s.classList.toggle("active",k===i);if(k===i){s.classList.remove("in");s.scrollTop=0;void s.offsetWidth;s.classList.add("in");countUp(s)}else{s.classList.remove("in")}});
    cur=i;progress(i);
    try{history.replaceState(null,"","#s"+(i+1))}catch(e){}
  }else{
    slides[i].scrollIntoView({behavior:"smooth",block:"start"});cur=i;progress(i);
  }
}
function mode(){
  document.body.classList.toggle("deck",isDeck());
  if(isDeck()){go(cur)}else{slides.forEach(function(s){s.classList.remove("active");s.classList.add("in")});onScroll()}
}
var RM=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
function countUp(s){
  if(RM)return;
  $$(".big",s).forEach(function(b){
    var t=b.firstChild;if(!t||t.nodeType!==3)return;
    if(!b._o)b._o=t.nodeValue;
    var m=b._o.match(/^([\d,]+(?:\.\d+)?)(.*)$/);if(!m)return;
    var raw=m[1],n=parseFloat(raw.replace(/,/g,"")),dec=(raw.split(".")[1]||"").length,comma=raw.indexOf(",")>-1;
    if(n<10&&dec===0&&n!==0&&false)return;
    var t0=null;
    function fmtv(v){var s2=v.toFixed(dec);return comma?Number(s2).toLocaleString("en-US",{minimumFractionDigits:dec,maximumFractionDigits:dec}):s2}
    function step(ts){if(t0===null)t0=ts;var p=Math.min(1,(ts-t0)/900),e=1-Math.pow(1-p,3);t.nodeValue=fmtv(n*e)+m[2];if(p<1)requestAnimationFrame(step);else t.nodeValue=b._o}
    t.nodeValue=fmtv(0)+m[2];requestAnimationFrame(step);
  });
}
/* 自動錯開出現順序 */
slides.forEach(function(s){var k=0;$$(".rv",s).forEach(function(e){if(!e.style.getPropertyValue("--d")){e.style.setProperty("--d",(k*.07).toFixed(2)+"s")}k++})});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!isDeck()){if(!e.target.classList.contains("in")){e.target.classList.add("in");countUp(e.target)}}})},{threshold:.12});
slides.forEach(function(s){io.observe(s)});
function onScroll(){
  if(isDeck())return;
  var y=window.scrollY+window.innerHeight*.35,idx=0;
  slides.forEach(function(s,k){if(s.offsetTop<=y)idx=k});
  cur=idx;
  var max=document.documentElement.scrollHeight-window.innerHeight;
  progress(idx,max>0?window.scrollY/max:1);
}
window.addEventListener("scroll",onScroll,{passive:true});
document.addEventListener("keydown",function(e){
  if(e.target.closest&&e.target.closest("input,textarea"))return;
  if(!lb.hidden){if(e.key==="Escape"){closeLb()}else if(e.key==="Tab"){e.preventDefault();$("#lb-x").focus()}return}
  if(e.key==="Escape"){setMenu(false);return}
  if(!isDeck())return;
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
if(!isDeck()&&cur>0)slides[cur].scrollIntoView();
})();
