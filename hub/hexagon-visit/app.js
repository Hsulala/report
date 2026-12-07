(function(){
"use strict";
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var tabsEl=$("#map-tabs");
if(tabsEl){tabsEl.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
 $$("button",tabsEl).forEach(function(x){x.setAttribute("aria-selected",String(x===b))});
 $$(".kwmap").forEach(function(p){var on=+p.dataset.p===+b.dataset.i;p.hidden=!on;if(on){p.classList.remove("swap");void p.offsetWidth;p.classList.add("swap")}})})}
$$(".mtx-r").forEach(function(r){var ps=$$("p",r),l=["官網文章","Google 地標","Instagram"];ps.forEach(function(p,i){p.setAttribute("data-l",l[i])})});
/* ---------- 目錄、資料來源、進度 ---------- */
var slides=$$(".slide"),N=slides.length,cur=0;
var sources=[
 ["Google Ads 關鍵字規劃工具（Keyword Planner）","2026/11/30 查詢，地區台灣、繁體中文、幣別新台幣，共 555 組搜尋詞；搜尋量為月平均，最高出價為 Google 頁首出價的高標，同一字不同廣告主的實際出價會有差異。"],
 ["2026/12/01 會議回報","現況：Instagram 為主要來源、LINE 預約未到的人未追蹤、Google 地標由內部維護、最新評論約一年前。"],
 ["Google 搜尋與商家檔案查閱","2026/11/30 於無痕視窗搜尋台中婚戒、翡翠、珠寶店及品牌名；Google 地圖商家檔案評分 4.9、43 則評論。"],
 ["文章與貼文方向","第 6、7、13、14 頁的文章題目與貼文主題為規劃方向，不代表已發布。"]
];
$("#menu-toc").innerHTML=slides.map(function(s,i){return '<button class="toc-i" data-i="'+i+'"><b>'+(i+1)+'</b><span>'+esc(s.dataset.title)+'</span></button>'}).join("");
$("#menu-toc").insertAdjacentHTML("beforeend",'<a class="toc-i toc-x" href="/report/hexagon/p/d4daa59a-ed6c-42b0-ae38-88e2e84bb01d/"><b>↗</b><span>第一次簡報（11/30）</span></a>');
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
  if(false){}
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
