(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var slides=$$('.slide'),N=slides.length,cur=0,mq=window.matchMedia('(min-width:861px)');
var reduce=window.matchMedia('(prefers-reduced-motion:reduce)').matches;

/* 搜尋池子 */
function renderBars(v){
  var all=[].concat(KW_NOW.map(function(x){return {k:x.k,v:x.v,now:1}}),KW_NEAR.map(function(x){return {k:x.k,v:x.v,now:0}}));
  var box=$('#bars4');box.innerHTML='';
  var pool=all.filter(function(y){return v==='all'||(v==='now'?y.now:!y.now)});
  var m=Math.max.apply(null,pool.map(function(y){return y.v}));
  all.forEach(function(x){
    var d=document.createElement('div');d.className='bar'+(x.now?' now':'');
    if(v==='now'&&!x.now||v==='near'&&x.now)d.className+=' hide';
    var w=Math.max(1.5,x.v/m*100);
    d.innerHTML='<span></span><i style="--w:'+w+'%"></i><em>'+x.v.toLocaleString('en-US')+'</em>';
    d.firstChild.textContent=x.k;box.appendChild(d);
  });
  requestAnimationFrame(function(){requestAnimationFrame(function(){$$('i',box).forEach(function(i){i.style.width=i.style.getPropertyValue('--w')})})});
}
$$('[data-v]').forEach(function(b){b.addEventListener('click',function(){
  $$('[data-v]').forEach(function(x){x.setAttribute('aria-selected',x===b)});renderBars(b.dataset.v)})});
renderBars('all');

/* 軟性切角分頁 */
function renderTab(id){
  var t=KW_TABS.filter(function(x){return x.id===id})[0],h='<div><span class="tag '+t.cls+'">'+t.tag+'</span><p class="intent"></p>';
  if(t.rows.length){
    var max=Math.max.apply(null,t.rows.map(function(r){return r[1]}));
    h+='<div class="kwhead"><span>搜尋詞</span><span>每月搜尋</span><span></span></div>';
    t.rows.forEach(function(r){h+='<div class="kwrow"><span>'+r[0]+'<small class="kwbid">'+(r[2]==null?'頁首廣告出價 Google Ads 未回傳':'頁首廣告出價 NT$'+Number(r[2]).toFixed(2)+' 至 NT$'+Number(r[3]).toFixed(2))+'</small></span><i style="--w:'+(r[1]/max*100)+'%"></i><em>'+r[1].toLocaleString('en-US')+'</em></div>'});
  }else{h+='<p class="note" style="margin-top:0">搜尋量尚未查詢。簽約後以 Google Ads 補查，再決定是否投入。</p>'}
  h+='</div><div class="arts"><h4>可以先寫的文章</h4><ul>'+t.arts.map(function(a){return '<li>'+a+'</li>'}).join('')+'</ul></div>';
  var p=$('#panel8');p.innerHTML=h;$('.intent',p).textContent=t.intent;
  requestAnimationFrame(function(){requestAnimationFrame(function(){$$('.kwrow i',p).forEach(function(i){i.style.width=i.style.getPropertyValue('--w')})})});
  $$('#tabs8 button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.id===id)});
}

/* 案例成效：折線圖（點擊、曝光各一條） */
function lineSvg(m,idx,label,unit){
  var W=620,H=128,pl=58,pr=24,pt=14,pb=26,n=m.length,mx=Math.max.apply(null,m.map(function(r){return r[idx]})),
      nice=Math.pow(10,Math.floor(Math.log(mx)/Math.LN10)),top=Math.ceil(mx/nice)*nice;if(top/mx>1.6)top=Math.ceil(mx/(nice/2))*(nice/2);
  var x=function(i){return pl+(n===1?0:i*(W-pl-pr)/(n-1))},y=function(v){return pt+(H-pt-pb)*(1-v/top)};
  var pts=m.map(function(r,i){return x(i).toFixed(1)+','+y(r[idx]).toFixed(1)}).join(' ');
  var g='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+label+'每月折線圖">';
  [0,.5,1].forEach(function(f){var v=top*f,yy=y(v);g+='<line x1="'+pl+'" x2="'+(W-pr)+'" y1="'+yy+'" y2="'+yy+'" stroke="#DCE3CF"/><text x="'+(pl-6)+'" y="'+(yy+4)+'" text-anchor="end" font-size="11" fill="#6B6B5E">'+Math.round(v).toLocaleString('en-US')+'</text>'});
  var step=n>8?Math.ceil(n/6):1;
  m.forEach(function(r,i){if(i%step===0||i===n-1)g+='<text x="'+x(i)+'" y="'+(H-6)+'" text-anchor="middle" font-size="11" fill="#6B6B5E">'+r[0].slice(2).replace('-','/')+'</text>'});
  g+='<polyline class="ln" points="'+pts+'" fill="none" stroke="'+(idx===1?'#2B4627':'#B8741A')+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
  m.forEach(function(r,i){g+='<circle cx="'+x(i)+'" cy="'+y(r[idx])+'" r="3.5" fill="'+(idx===1?'#2B4627':'#B8741A')+'"><title>'+r[0]+'　'+label+' '+r[idx].toLocaleString('en-US')+unit+'</title></circle>'});
  return g+'</svg>';
}
function renderCase(id){
  var c=CASES.filter(function(x){return x.id===id})[0],h='<div class="cs-l"><span class="tag">'+c.tag+'</span><h3></h3><p class="per"></p>';
  h+='<div class="cs-st">'+c.stat.map(function(s){return '<div><b>'+s[1]+'</b><span>'+s[0]+'</span></div>'}).join('')+'</div>';
  if(c.fb.length)h+='<ul class="cs-fb">'+c.fb.map(function(f){return '<li>'+f+'</li>'}).join('')+'</ul>';
  h+='<p class="note" style="margin-top:12px"></p></div><div class="cs-r">';
  if(c.m){h+='<div class="cs-ch"><h4>每月點擊（次）</h4>'+lineSvg(c.m,1,'點擊','次')+'</div><div class="cs-ch"><h4>每月曝光（次）</h4>'+lineSvg(c.m,2,'曝光','次')+'</div>'}
  else{h+='<div class="cs-ch"><h4>山川製茶</h4><p class="note" style="margin:0">累計數字取自「抓成效」月度彙總，逐月曲線不在這份提案內展示。</p></div>'}
  h+='</div>';
  var p=$('#panel13');p.innerHTML=h;$('h3',p).textContent=c.name;$('.per',p).textContent=c.period;$('.note',p).textContent=c.note;
  $$('#tabs13 button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.id===id)});
}
var tb13=$('#tabs13');CASES.forEach(function(c){var b=document.createElement('button');b.setAttribute('role','tab');b.dataset.id=c.id;b.textContent=c.name;b.addEventListener('click',function(){renderCase(c.id)});tb13.appendChild(b)});
renderCase('qishi');
var tb=$('#tabs8');KW_TABS.forEach(function(t){var b=document.createElement('button');b.setAttribute('role','tab');b.dataset.id=t.id;b.textContent=t.name;b.addEventListener('click',function(){renderTab(t.id)});tb.appendChild(b)});
renderTab('cook');

/* 方案細節 */
var yearHtml=function(t,price,n,months,avg,per){return '<h3>'+t+'　'+price+'（未稅）</h3><ul><li>服務期間 '+months+' 個月，平均每月約 '+avg+'，平均每篇 '+per+'</li><li>SEO 文章共 '+n+' 篇，每篇 2,000 字以上、2 至 3 張圖</li><li>網站優化：全站標題與描述、效能與技術優化</li><li>關鍵字拓展與長尾字建議</li><li>品牌說法整理與結構化資料（依後台可調整範圍）</li><li>文章分散在合約期間，每月持續上架</li><li>確實成效可用 LINE 機器人查詢</li></ul><h3>共同不含</h3><ul><li>網站重建、購物車、線上金流、會員系統與客製資料庫功能，若超出現有網站支援範圍，另行確認範圍與報價</li><li>廣告投放費用與額外文章篇數</li></ul><p class="mn">金額為整份合約總價，付款方式依正式報價單為準。文章篇數分配在整個合作期間。</p>'};
var PLANS={
 y1:yearHtml('一年方案','NT$150,000',10,12,'NT$12,500','NT$15,000'),
 y2:yearHtml('兩年方案','NT$180,000',15,24,'NT$7,500','NT$12,000'),
 y3:yearHtml('三年方案','NT$240,000',20,36,'NT$6,667','NT$12,000')
};
$$('[data-plan]').forEach(function(b){b.addEventListener('click',function(){$('#plancontent').innerHTML=PLANS[b.dataset.plan];$('#plan').hidden=false;$('#plan .modal-c').scrollTop=0})});

/* 導覽 */
var toc=$('#toc'),tl=$('#toclist');
slides.forEach(function(s,i){var li=document.createElement('li'),b=document.createElement('button');
  b.innerHTML='<span>'+(i+1)+'</span><span></span>';b.lastChild.textContent=s.dataset.title;b.addEventListener('click',function(){go(i);toc.hidden=true});li.appendChild(b);tl.appendChild(li)});
var circ=144.5;
function ui(){
  $('#pgbar').style.strokeDashoffset=circ*(1-(cur+1)/N);$('#pgn').textContent=cur+1;
  $('#pg').setAttribute('aria-label','開啟目錄，目前第 '+(cur+1)+' 頁，共 '+N+' 頁');
  $$('#toclist button').forEach(function(b,i){b.className=i===cur?'on':''});
}
function go(i,instant){
  i=Math.max(0,Math.min(N-1,i));
  if(document.body.classList.contains('paged')){
    slides.forEach(function(s,k){s.classList.toggle('on',k===i)});slides[i].scrollTop=0;cur=i;
    if(location.hash!=='#'+(i+1))history.replaceState(null,'','#'+(i+1));
  }else{slides[i].scrollIntoView({behavior:reduce||instant?'auto':'smooth'});cur=i}
  ui();
}
$$('[data-go]').forEach(function(b){b.addEventListener('click',function(){go(parseInt(b.dataset.go,10)-1)});
  b.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go(parseInt(b.dataset.go,10)-1)}})});
var lock=0;
function wheel(e){
  if(!document.body.classList.contains('paged')||!$('#lb').hidden||!$('#src').hidden||!$('#plan').hidden||!toc.hidden)return;
  var s=slides[cur],atEnd=s.scrollTop+s.clientHeight>=s.scrollHeight-2,atTop=s.scrollTop<=0,now=Date.now();
  if(now<lock||Math.abs(e.deltaY)<20)return;
  if(e.deltaY>0&&atEnd&&cur<N-1){lock=now+800;go(cur+1)}
  else if(e.deltaY<0&&atTop&&cur>0){lock=now+800;go(cur-1)}
}
window.addEventListener('wheel',wheel,{passive:true});
window.addEventListener('keydown',function(e){
  if(e.key==='Escape'){toc.hidden=true;closeModals();return}
  if(!document.body.classList.contains('paged')||/INPUT|BUTTON/.test(document.activeElement.tagName)&&e.key.indexOf('Arrow')<0&&e.key!==' ')return;
  if(['ArrowRight','ArrowDown','PageDown'].indexOf(e.key)>=0){go(cur+1);e.preventDefault()}
  if(['ArrowLeft','ArrowUp','PageUp'].indexOf(e.key)>=0){go(cur-1);e.preventDefault()}
});
$('#pg').addEventListener('click',function(){toc.hidden=!toc.hidden});
$('#tocx').addEventListener('click',function(){toc.hidden=true});
$('#srcbtn').addEventListener('click',function(){toc.hidden=true;$('#src').hidden=false});
function closeModals(){$$('.modal').forEach(function(m){m.hidden=true})}
$$('.modal').forEach(function(m){m.addEventListener('click',function(e){if(e.target===m||e.target.hasAttribute('data-close'))closeModals()})});
$$('[data-lb]').forEach(function(b){b.addEventListener('click',function(){$('#lbimg').src=b.dataset.lb;$('#lbimg').alt=b.getAttribute('aria-label')||'';$('#lbcap').textContent=b.dataset.cap||'';$('#lb').hidden=false})});

/* 模式：桌機逐頁、手機長捲動 */
var io;
function mode(){
  var paged=mq.matches;
  document.body.classList.toggle('paged',paged);document.body.classList.toggle('scroll',!paged);
  if(io){io.disconnect();io=null}
  if(paged){slides.forEach(function(s,k){s.classList.toggle('on',k===cur)})}
  else{
    slides.forEach(function(s){s.classList.remove('on')});
    io=new IntersectionObserver(function(es){es.forEach(function(en){
      if(en.isIntersecting){$$('.rv',en.target).forEach(function(r){r.classList.add('in')});cur=slides.indexOf(en.target);ui()}})},{threshold:.15});
    slides.forEach(function(s){io.observe(s)});
  }
  ui();
}
mq.addEventListener('change',mode);
var h=parseInt((location.hash||'').slice(1),10);if(h>=1&&h<=N)cur=h-1;
mode();if(cur)go(cur,true);
window.addEventListener('hashchange',function(){var n=parseInt((location.hash||'').slice(1),10);if(n>=1&&n<=N&&n-1!==cur)go(n-1,true)});
})();
