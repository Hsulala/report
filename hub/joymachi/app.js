(function(){
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var slides=$$('.slide'),N=slides.length,cur=0,mq=window.matchMedia('(min-width:861px)');
var fmt=function(n){return 'NT$'+n.toLocaleString('en-US')};
var reduce=window.matchMedia('(prefers-reduced-motion:reduce)').matches;

/* 資料渲染 */
function renderBars(v){
  var all=[].concat(KW_NOW.map(function(x){return {k:x.k,v:x.v,now:1}}),KW_NEAR.map(function(x){return {k:x.k,v:x.v,now:0}}));
  var max=Math.max.apply(null,all.map(function(x){return x.v}));
  var box=$('#bars4');box.innerHTML='';
  all.forEach(function(x){
    var d=document.createElement('div');d.className='bar'+(x.now?' now':'');
    if(v==='now'&&!x.now||v==='near'&&x.now)d.className+=' hide';
    var m=v==='all'?max:Math.max.apply(null,all.filter(function(y){return v==='now'?y.now:v==='near'?!y.now:1}).map(function(y){return y.v}));
    var w=Math.max(1.5,x.v/m*100);
    d.innerHTML='<span></span><i style="--w:'+w+'%"></i><em>'+x.v.toLocaleString('en-US')+'</em>';
    d.firstChild.textContent=x.k;box.appendChild(d);
  });
  requestAnimationFrame(function(){requestAnimationFrame(function(){$$('i',box).forEach(function(i){i.style.width=i.style.getPropertyValue('--w')})})});
}
$$('[data-v]').forEach(function(b){b.addEventListener('click',function(){
  $$('[data-v]').forEach(function(x){x.setAttribute('aria-selected',x===b)});renderBars(b.dataset.v)})});
renderBars('all');

function renderTab(id){
  var t=KW_TABS.filter(function(x){return x.id===id})[0],max=Math.max.apply(null,t.rows.map(function(r){return r[1]}));
  var h='<div><span class="tag '+t.cls+'">'+t.tag+'</span><p class="intent">'+t.intent+'</p><div class="kwhead"><span>搜尋詞</span><span>每月搜尋</span><span></span></div>';
  t.rows.forEach(function(r){h+='<div class="kwrow"><span>'+r[0]+'<small class="kwbid">廣告出價 NT$'+r[2]+' 至 NT$'+r[3]+'</small></span><i style="--w:'+(r[1]/max*100)+'%"></i><em>'+r[1].toLocaleString('en-US')+'</em></div>'});
  h+='</div><div class="arts"><h4>可以先寫的文章</h4><ul>'+t.arts.map(function(a){return '<li>'+a+'</li>'}).join('')+'</ul></div>';
  var p=$('#panel8');p.innerHTML=h;
  requestAnimationFrame(function(){requestAnimationFrame(function(){$$('.kwrow i',p).forEach(function(i){i.style.width=i.style.getPropertyValue('--w')})})});
  $$('#tabs8 button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.id===id)});
}
var tb=$('#tabs8');KW_TABS.forEach(function(t,i){var b=document.createElement('button');b.setAttribute('role','tab');b.dataset.id=t.id;b.textContent=t.name;b.addEventListener('click',function(){renderTab(t.id)});tb.appendChild(b)});
renderTab('stay');

/* 案例 */
function renderCase(id){
  var c=CASES.filter(function(x){return x.id===id})[0],n=c.clicks.length,max=Math.max.apply(null,c.clicks),pk=c.clicks.indexOf(max);
  var y=+c.start.slice(0,4),m=+c.start.slice(5),lab=[];
  for(var k=0;k<n;k++){var mm=(m-1+k)%12+1,yy=y+Math.floor((m-1+k)/12);lab.push({y:yy,m:mm})}
  var sum=function(a){return a.reduce(function(s,v){return s+v},0)},f=function(v){return v.toLocaleString('en-US')};
  var L=lab[n-1],F=lab[0];
  $('#ck1').textContent=f(c.clicks[0]);$('#cs1').textContent=F.y+'/'+F.m+' 月點擊（資料起點）';
  $('#ck2').textContent=f(c.clicks[n-1]);$('#cs2').textContent=L.y+'/'+L.m+' 月點擊';
  $('#ck3').textContent=f(sum(c.imps));$('#cs3').textContent='期間累計曝光';
  var h='';c.clicks.forEach(function(v,k){
    var show=k===0||k===n-1||k===pk,tick=k===0||k===n-1||k%3===0;
    h+='<div><i'+(k===n-1?' class="hi"':'')+' style="--h:'+(v/max*100)+'%">'+(show?'<em>'+f(v)+'</em>':'')+'</i><span>'+(tick?lab[k].m+'月':'')+'</span></div>'});
  var cb=$('#cb10');cb.innerHTML=h;
  cb.setAttribute('aria-label',c.name+'每月點擊：'+F.y+'/'+F.m+' 為 '+c.clicks[0]+'，'+L.y+'/'+L.m+' 為 '+c.clicks[n-1]+'，最高 '+max);
  $$('i',cb).forEach(function(i){i.style.height='0'});
  requestAnimationFrame(function(){requestAnimationFrame(function(){$$('i',cb).forEach(function(i){i.style.height=''})})});
  $('#cc10').textContent='每月點擊，'+F.y+'/'+F.m+' 至 '+L.y+'/'+L.m+'；最高為 '+lab[pk].y+'/'+lab[pk].m+' 月的 '+f(max)+'。';
  $('#ct10').textContent=c.name;$('#cn10').textContent=c.what+(c.top?' '+c.top:'');
  $$('#tabs10 button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.id===id)});
}
var tb10=$('#tabs10');CASES.forEach(function(c){var b=document.createElement('button');b.setAttribute('role','tab');b.dataset.id=c.id;b.textContent=c.name;b.addEventListener('click',function(){renderCase(c.id)});tb10.appendChild(b)});
renderCase('dy');

/* 方案細節 */
var yearHtml=function(t,price,n,avg){return '<h3>'+t+'　'+price+'（未稅）</h3><ul><li>平均每月約 '+avg+'</li><li>SEO 文章共 '+n+' 篇，每篇 2,000 字以上、2 至 3 張圖</li><li>網站優化：全站標題與描述、效能與技術優化</li><li>關鍵字拓展與長尾字建議</li><li>成效追蹤、持續優化與每月月報</li></ul>'};
var PLANS={
 y2:yearHtml('2 年約','NT$180,000',15,'NT$7,500'),
 y3:yearHtml('3 年約','NT$240,000',20,'NT$6,667'),
 m:(function(){
  var r='';PRICE.forEach(function(p,k){r+='<tr><td>'+p.label+'</td><td>'+(k?p.tot:'—')+'</td><td>'+(k?p.nb:'—')+'</td><td>'+(p.core||'—')+'</td><td>'+fmt(p.net)+'</td><td>'+fmt(Math.round(p.net*1.05))+'</td></tr>'});
  return '<h3>月付方案：達標級距</h3><p class="mn">一開始從約 120 組候選字選定 100 組正式字。級距看當月在 Google 前 10 名的字數，三項條件要同時符合（組數皆為至少）。</p><div class="pwrap"><table class="price"><thead><tr><th>級距</th><th>總達標字</th><th>其中非品牌字</th><th>其中核心字</th><th>未稅月費</th><th>含稅月費</th></tr></thead><tbody>'+r+'</tbody></table></div>'+
  '<h3>每月固定包含</h3><ul><li>至少 1 篇 SEO 文章（2,000 字以上、2 至 3 張圖、免費修改 3 次）</li><li>核心頁面優化，約 5 個設計頁，內容雙方討論後定案</li><li>索引、網站地圖、內部連結與標題描述等技術優化</li><li>AI 搜尋可讀性整理：規格、FAQ、結構化資料</li><li>每月成效月報，逐字列出 100 組字的數字</li></ul>'+
  '<h3>怎麼算</h3><ul><li>最短合作 6 個月，每月付費、不需一次付清；滿 6 個月後可每月續約或停止。</li><li>前 3 個月固定基礎月費。</li><li>第 4 個月起，依前一完整月 Search Console 資料（網頁、台灣、全部裝置）計算，每月重算。</li><li>當月有曝光且平均排名在 10 以內，算一組達標；達標比例＝達標組數 ÷ 100。</li><li>品牌字指含揪麻吉、汪喵揪了走等品牌名稱的搜尋詞；核心字為雙方標記的 10 組主力字。</li><li>最高級距需至少 2 組核心字達標；達最高級距，下個月多送 1 篇文章。</li><li>排名掉了，費用跟著降。</li></ul>'})()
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
  if(document.activeElement.type==='range')return;
  if(['ArrowRight','ArrowDown','PageDown'].indexOf(e.key)>=0){go(cur+1);e.preventDefault()}
  if(['ArrowLeft','ArrowUp','PageUp'].indexOf(e.key)>=0){go(cur-1);e.preventDefault()}
});
var ty;document.addEventListener('touchstart',function(e){ty=e.touches[0].clientY},{passive:true});

$('#pg').addEventListener('click',function(){toc.hidden=!toc.hidden});
$('#tocx').addEventListener('click',function(){toc.hidden=true});
$('#srcbtn').addEventListener('click',function(){toc.hidden=true;$('#src').hidden=false});
function closeModals(){$$('.modal').forEach(function(m){m.hidden=true})}
$$('.modal').forEach(function(m){m.addEventListener('click',function(e){if(e.target===m||e.target.hasAttribute('data-close'))closeModals()})});
$$('[data-lb]').forEach(function(b){b.addEventListener('click',function(){$('#lbimg').src=b.dataset.lb;$('#lbimg').alt=b.getAttribute('aria-label')||'';$('#lbcap').textContent=b.dataset.cap||'';$('#lb').hidden=false})});

/* 模式 */
var io;
function mode(){
  var paged=mq.matches;
  document.body.classList.toggle('paged',paged);document.body.classList.toggle('scroll',!paged);
  if(io){io.disconnect();io=null}
  if(paged){slides.forEach(function(s,k){s.classList.toggle('on',k===cur)})}
  else{
    slides.forEach(function(s){s.classList.remove('on')});
    io=new IntersectionObserver(function(es){es.forEach(function(en){
      if(en.isIntersecting){$$('.rv',en.target).forEach(function(r){r.classList.add('in')});cur=slides.indexOf(en.target);ui()}})},{threshold:.25});
    slides.forEach(function(s){io.observe(s)});
  }
  ui();
}
mq.addEventListener('change',mode);
var h=parseInt((location.hash||'').slice(1),10);if(h>=1&&h<=N)cur=h-1;
mode();if(cur)go(cur,true);
window.addEventListener('hashchange',function(){var n=parseInt((location.hash||'').slice(1),10);if(n>=1&&n<=N&&n-1!==cur)go(n-1,true)});
})();
