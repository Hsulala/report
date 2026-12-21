"use strict";
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),fmt=n=>Number(n).toLocaleString('zh-TW');
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));

/* ---------- 現場討論選項 ---------- */
const groups={
 sell:['老客人打電話、LINE 回購','團購商、朋友幫忙賣','郵局 i郵購','網紅合作','茶博、展售會','賣給盤商、農會','幫別人代工烘焙'],
 goals:['旺季還沒開始，就先有訂單','過年送禮再多賣一波','客人記住「永福」這個名字','不靠展覽，也有人自己找上門','價錢自己決定，不被團購壓價','讓下一代接得下去'],
 off:['過年送禮','冬天煮桂圓紅棗茶','坐月子、產後補身','中秋前預購','烘焙店、餐廳叫貨','其實都賣完了，沒貨'],
 soldout:['10 月前','年底前','過年前後','隔年夏天還有']
};
const goalText=[
 '6、7 月先上「預購」與「中秋送禮」文章，8 月新貨一出就有人等。',
 '「過年送禮」「南投伴手禮」文章在 10 月前上架，接年節訂單。',
 '官網和每篇文章都寫清楚「永福炭焙・南中寮・李家老龍眼木」，AI 摘要才抄得到。',
 '展覽遇到的客人回家一搜就找到；沒遇過的人搜「龍眼乾哪裡買」也找得到。',
 '自己的網站自己定價，客人直接跟您訂，不經過團購商。',
 '網站、文章、客人名單都留在永福自己手上，交棒時一起交。'];
const offText=[
 '過年送禮：10 月前上架「過年送禮」「南投伴手禮」文章。',
 '冬天進補：「桂圓紅棗茶功效」每月 1,600 次、「桂圓紅棗」1,300 次。',
 '坐月子：「坐月子」每月 1,600 次，帶到「龍眼乾功效」與吃法。',
 '中秋預購：6、7 月先上預購文章，8 月新貨一出就出貨。',
 '店家叫貨：寫給烘焙店、餐廳看的「桂圓米糕」「桂圓蛋糕用料」頁面，接批發詢問。',
 '都賣完了：那淡季的文章就是在幫明年排隊，名單先留下來。'];
const soldText=['賣得很快，表示可以談預購和價錢。','產季結束就差不多，過年那波可以再拚。','過年送禮是重點，文章要在 10 月前排上去。','全年都有貨，冬補、坐月子的文章可以一路接訂單。'];
let state={};try{state=JSON.parse(localStorage.getItem('yongfu-proposal-v1')||'{}')||{}}catch{}
const save=()=>{try{localStorage.setItem('yongfu-proposal-v1',JSON.stringify(state))}catch{}};
const sel=k=>Array.isArray(state[k])?state[k]:state[k]===undefined?[]:[state[k]];
const words=k=>sel(k).map(i=>groups[k][i]).filter(Boolean).join('、')||'尚未選擇';
function showChoices(){$$('[data-group]').forEach(box=>{const g=box.dataset.group,multi=box.dataset.multi==='true';box.innerHTML=groups[g].map((v,i)=>'<label class="choice"><input type="'+(multi?'checkbox':'radio')+'" name="'+g+'" value="'+i+'" '+(sel(g).includes(i)?'checked':'')+'><span>'+v+'</span></label>').join('');box.addEventListener('change',e=>{if(e.target.tagName!=='INPUT')return;state[g]=multi?[...box.querySelectorAll('input:checked')].map(x=>+x.value):+e.target.value;save();update()})})}
const box=(el,t,h)=>{$(el).innerHTML='<h3>'+t+'</h3>'+h};
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';

/* ---------- 關鍵字（Google Ads 台灣） ---------- */
const cats=['龍眼乾本身','柴燒與產地','哪裡買','功效與吃法','送禮與進補'];
const kw=[
 ['龍眼乾',5400,'0.60～4.14',0],['桂圓',5400,'0.39～5.55',0],['龍眼肉',590,'0.62～3.32',0],['桂圓乾',320,'0.60～5.06',0],['桂圓肉',260,'0.60～4.53',0],['帶殼龍眼乾',260,'0.58～4.53',0],['帶殼桂圓',140,'尚未取得',0],
 ['東山龍眼乾',320,'0.57～3.02',1],['柴燒龍眼乾',210,'0.60～3.52',1],['柴燒桂圓',110,'0.85～11.42',1],['東山龍眼乾土窯柴燒',70,'0.52～1.55',1],['中寮龍眼乾',50,'0.53～3.51',1],['土窯龍眼乾',50,'0.36～3.86',1],['柴燒龍眼乾推薦',50,'0.49～3.86',1],['土窯柴燒龍眼乾',50,'尚未取得',1],['炭焙龍眼乾',20,'尚未取得',1],
 ['龍眼乾哪裡買',480,'0.49～4.53',2],['帶殼桂圓哪裡買',320,'0.60～8.35',2],['龍眼乾價格',210,'0.55～1.65',2],['帶殼龍眼乾哪裡買',210,'0.55～3.27',2],['帶殼龍眼乾全聯',210,'尚未取得',2],['東山龍眼乾哪裡買',110,'0.50～2.92',2],['龍眼乾推薦',70,'0.68～4.44',2],
 ['龍眼乾功效',2900,'0.32～12.16',3],['桂圓紅棗茶功效',1600,'0.23～5.99',3],['桂圓紅棗',1300,'4.80～41.27',3],['桂圓米糕',590,'尚未取得',3],['帶殼龍眼乾功效',480,'0.45～2.09',3],['龍眼乾怎麼吃',390,'尚未取得',3],['桂圓茶',320,'4.51～32.57',3],['龍眼乾泡茶',260,'尚未取得',3],['龍眼乾保存',260,'尚未取得',3],['帶殼龍眼乾泡茶',110,'尚未取得',3],['龍眼乾熱量',90,'尚未取得',3],
 ['南投伴手禮',1900,'6.84～25.11',4],['坐月子',1600,'5.76～35.14',4],['黑糖桂圓紅棗',50,'3.78～19.65',4],['桂圓蛋',40,'尚未取得',4]
];
let kwFilter='all',sort=0;
function renderKw(){const f=[['all','全部'],...cats.map((c,i)=>[i,c])];$('#kwfilters').innerHTML=f.map(([id,n])=>'<button class="pill" type="button" data-kw="'+id+'" aria-pressed="'+(String(id)===String(kwFilter))+'">'+n+'</button>').join('');let rows=kw.filter(a=>kwFilter==='all'||a[3]===+kwFilter);if(sort)rows=[...rows].sort((a,b)=>sort*(b[1]-a[1]));$('#kwbody').innerHTML=rows.map(a=>'<tr><td>'+a[0]+'</td><td class="num">'+fmt(a[1])+'</td><td class="bid">'+a[2]+'</td></tr>').join('');$('#sortkw').textContent='平均月搜尋量 '+(sort===1?'↓':sort===-1?'↑':'↕');$('#sortkw').closest('th').setAttribute('aria-sort',sort===1?'descending':sort===-1?'ascending':'none');$('#kwcount').textContent=rows.length+' 組';$$('[data-kw]').forEach(b=>b.onclick=()=>{kwFilter=b.dataset.kw==='all'?'all':+b.dataset.kw;renderKw()})}
$('#sortkw').onclick=()=>{sort=sort===0?1:sort===1?-1:0;renderKw()};

/* ---------- 文章示意 ---------- */
const arts=[
 {tab:'功效',k:'龍眼乾功效',v:2900,also:'帶殼龍眼乾功效 480・龍眼乾熱量 90',t:'龍眼乾功效有哪些？怎麼吃不上火、誰要少吃，產地農民一次講清楚',o:['龍眼乾的營養與功效','一天吃多少、會不會上火','坐月子、冬天進補怎麼吃','帶殼和龍眼肉，挑哪一種'],n:['帶殼龍眼乾商品','產銷履歷查詢','LINE 訂購']},
 {tab:'怎麼吃',k:'龍眼乾怎麼吃',v:390,also:'桂圓米糕 590・龍眼乾泡茶 260・龍眼乾保存 260',t:'帶殼龍眼乾怎麼吃？泡茶、煮桂圓紅棗茶、做米糕，還有怎麼保存',o:['剝殼直接吃','泡茶與桂圓紅棗茶','桂圓米糕的作法','開封後怎麼保存'],n:['龍眼乾商品','禮盒裝','LINE 訂購']},
 {tab:'柴燒',k:'柴燒龍眼乾',v:210,also:'土窯龍眼乾 50・中寮龍眼乾 50・炭焙龍眼乾 20',t:'柴燒龍眼乾和電烘的差在哪？南中寮老龍眼木，日夜翻焙 120 小時',o:['柴燒和電熱烘乾的差別','為什麼用龍眼木','日夜翻焙的一天','怎麼看是不是真的柴燒'],n:['永福的故事頁','產銷履歷查詢','LINE 訂購']},
 {tab:'送禮',k:'南投伴手禮',v:1900,also:'龍眼乾推薦 70・龍眼乾價格 210',t:'南投伴手禮推薦：中寮龍眼乾、在地名產，送長輩送客戶都體面',o:['南投各鄉鎮的代表名產','中寮龍眼乾為什麼是代表','依預算挑禮盒','宅配與預購時間'],n:['龍眼乾禮盒','中秋、過年預購','LINE 訂購']}
];
let artSel=0;
function renderArticle(){$('#article-tabs').innerHTML=arts.map((a,i)=>'<button class="pill" type="button" aria-pressed="'+(i===artSel)+'" data-art="'+i+'">'+a.tab+'</button>').join('');const a=arts[artSel];$('#article-example').innerHTML='<div class="af-search"><div class="step-label">他搜尋</div><div class="af-kw">'+a.k+'</div><div class="af-vol">'+fmt(a.v)+'<small> 次／月</small></div><p class="small">同一篇也接住：'+a.also+'</p></div><div class="af-arrow" aria-hidden="true"></div><div class="af-page"><div class="step-label">讀到永福的文章</div><div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>永福炭焙官網／文章</span></div><div class="browser-body"><h3>'+a.t+'</h3><ol>'+a.o.map(x=>'<li>'+x+'</li>').join('')+'</ol></div></div></div><div class="af-arrow" aria-hidden="true"></div><div class="af-next"><div class="step-label">再帶他去</div>'+a.n.map(x=>'<div class="af-dest">'+x+'</div>').join('')+'</div>';$$('[data-art]').forEach(b=>b.onclick=()=>{artSel=+b.dataset.art;renderArticle()})}

/* ---------- 方案 ---------- */
const planData=[{year:1,months:12,articles:10,total:150000,terms:12},{year:2,months:24,articles:15,total:180000,terms:24},{year:3,months:36,articles:20,total:240000,terms:24}];
function renderPlans(){$('#plans').innerHTML=planData.map((p,i)=>'<label class="plan"><div class="plan-title"><input type="radio" name="plan" value="'+i+'" '+(state.plan===i?'checked':'')+'>'+p.year+' 年合作</div><div class="price">'+fmt(Math.round(p.total/p.terms))+' <small>元／期</small></div><div class="small">'+p.terms+' 期零利率（每期付款）</div><dl><div><dt>合約總價</dt><dd>NT$ '+fmt(p.total)+'</dd></div><div><dt>服務期間</dt><dd>'+p.months+' 個月</dd></div><div><dt>SEO 文章</dt><dd>'+p.articles+' 篇</dd></div><div><dt>平均每月投入<br>（按服務期間攤算）</dt><dd>NT$ '+fmt(Math.round(p.total/p.months))+'</dd></div><div><dt>官網建置</dt><dd>包含</dd></div></dl></label>').join('');$$('input[name=plan]').forEach(x=>x.onchange=()=>{state.plan=+x.value;save();update()})}

function update(){
 const gs=sel('goals'),ss=sel('sell');
 let h=gs.length?ul(gs.map(i=>goalText[i])):'<p>選好之後，這裡會列出後面要特別談的重點。</p>';
 if(ss.length)h+='<p class="small" style="margin-top:8px">現在的通路：'+ss.map(i=>groups.sell[i]).join('、')+'。這些照做，網站是多一條自己的路。</p>';
 box('#goal-result','接下來會特別談',h);
 const os=sel('off');let oh=os.length?ul(os.map(i=>offText[i])):'<p>選好之後，這裡會列出淡季可以寫的題目。</p>';
 if(state.soldout!==undefined)oh+='<p class="small" style="margin-top:8px">'+soldText[state.soldout]+'</p>';
 box('#off-result','淡季可以接的生意',oh);
 renderKw();renderArticle();renderPlans();
 const p=planData[state.plan];
 box('#plan-result',p?'已選 '+p.year+' 年合作':'請選擇一個方案',p?'<p>服務 '+p.months+' 個月，含官網建置與 '+p.articles+' 篇 SEO 文章。網站上線後每月一篇，依合約總篇數執行；確實成效查得到。</p>':'<p>選擇後會顯示服務期間與內容。</p>');
 const rows=[['現在怎麼賣',words('sell')],['明年最想做到',words('goals')],['淡季的生意',words('off')],['大概幾月賣完',words('soldout')],['合作方案',p?p.year+' 年合作':'尚未選擇']];
 $('#summary').innerHTML=rows.map(([a,b])=>'<div><b>'+a+'</b><span>'+esc(b)+'</span></div>').join('');
}

/* ---------- 案例雙曲線（自然搜尋，完整月份） ---------- */
const cases={
 xun:{m:['25/05','25/06','25/07','25/08','25/09','25/10','25/11','25/12','26/01','26/02','26/03','26/04','26/05','26/06','26/07','26/08','26/09','26/10','26/11'],c:[11,134,321,449,520,838,936,4571,2622,2570,2034,1862,2187,2379,2659,2972,2541,2066,1693],e:[763,10557,21891,29109,37199,62134,80189,178324,174963,203982,170064,143639,123250,117960,105693,102733,109570,106166,87938],maxC:4800,maxE:210000,period:'2025/05–2026/11'},
 hz:{m:['25/05','25/06','25/07','25/08','25/09','25/10','25/11','25/12','26/01','26/02','26/03','26/04','26/05','26/06','26/07','26/08','26/09','26/10','26/11'],c:[43,141,545,604,508,599,539,505,660,1005,715,1585,3315,3050,3837,4201,4210,3918,3392],e:[1590,11681,35356,47491,50897,66374,84072,65473,75744,101579,115275,130721,131606,116447,113894,110964,114484,192809,174967],maxC:4500,maxE:210000,period:'2025/05–2026/11'}
};
function drawChart(key){const d=cases[key],n=d.m.length,w=900,h=250,L=58,R=70,T=14,B=40,pw=w-L-R,ph=h-T-B,x=i=>L+i*pw/(n-1),y=(v,m)=>T+(1-v/m)*ph,path=(vs,m)=>vs.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+','+y(v,m).toFixed(1)).join(' ');
 let s='<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="每月自然點擊與搜尋曝光">';for(let i=0;i<=3;i++){const yy=T+ph*i/3;s+='<line class="gridline" x1="'+L+'" y1="'+yy+'" x2="'+(w-R)+'" y2="'+yy+'"/><text x="'+(L-8)+'" y="'+(yy+4)+'" text-anchor="end">'+fmt(d.maxC*(1-i/3))+'</text><text x="'+(w-R+8)+'" y="'+(yy+4)+'">'+fmt(d.maxE*(1-i/3))+'</text>'}
 s+='<path class="line imp" d="'+path(d.e,d.maxE)+'"/><path class="line click" d="'+path(d.c,d.maxC)+'"/>';d.m.forEach((m,i)=>{if(i%2===0||i===n-1)s+='<text x="'+x(i)+'" y="'+(h-12)+'" text-anchor="middle">'+m+'</text>';s+='<circle class="im" tabindex="0" data-i="'+i+'" cx="'+x(i)+'" cy="'+y(d.e[i],d.maxE)+'" r="4"><title>'+m+' 曝光 '+fmt(d.e[i])+'</title></circle><circle class="ct" tabindex="0" data-i="'+i+'" cx="'+x(i)+'" cy="'+y(d.c[i],d.maxC)+'" r="4"><title>'+m+' 點擊 '+fmt(d.c[i])+'</title></circle>'});s+='</svg>';
 const tc=d.c.reduce((a,b)=>a+b,0),te=d.e.reduce((a,b)=>a+b,0),last=n-1,peak=Math.max(...d.c);
 const root=$('#chart-'+key);root.innerHTML='<div class="stats"><div class="stat"><b>'+fmt(tc)+'</b><span>累積自然點擊</span></div><div class="stat"><b>'+fmt(te)+'</b><span>累積搜尋曝光</span></div><div class="stat"><b>'+fmt(d.c[0])+' → '+fmt(peak)+'</b><span>每月點擊，第一個月 → 最高</span></div></div><div class="chartwrap"><div class="legend"><span><i></i>自然點擊（左軸／次）</span><span><i class="steel"></i>搜尋曝光（右軸／次）</span><span>'+d.period+'</span></div>'+s+'<div class="chartselect"><label>查看月份 <select>'+d.m.map((m,i)=>'<option value="'+i+'" '+(i===last?'selected':'')+'>'+m+'</option>').join('')+'</select></label><span class="md"></span></div></div>';
 const se=root.querySelector('select');const show=i=>{se.value=i;root.querySelector('.md').innerHTML='自然點擊 <b>'+fmt(d.c[i])+'</b>　｜　搜尋曝光 <b>'+fmt(d.e[i])+'</b>'};se.onchange=()=>show(+se.value);root.querySelectorAll('circle').forEach(c=>{c.onclick=()=>show(+c.dataset.i);c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(+c.dataset.i)}}});show(last)}

showChoices();drawChart('xun');drawChart('hz');
update();
$$('.vs-col.miss li').forEach((li,i)=>li.style.setProperty('--i',i));
$('#notes').value=state.notes||'';$('#notes').addEventListener('input',e=>{state.notes=e.target.value;save()});
let tt,ct;const toast=t=>{$('#toast').textContent=t;$('#toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('#toast').hidden=true,2200)};
$('#copy').onclick=async()=>{const pairs=Array.from($('#summary').children).map(r=>[r.querySelector('b').textContent,r.querySelector('span').textContent]);const txt='永福炭焙工作室｜今日討論摘要\n\n'+pairs.map(([k,v],i)=>'①②③④⑤⑥'[i]+' '+k+'：'+v).join('\n')+'\n\n▍補充\n'+(state.notes||'無')+'\n\n瑪卡鎷網路行銷　徐昀　0903-966225';const ok=()=>{const b=$('#copy');b.classList.add('copied');clearTimeout(ct);ct=setTimeout(()=>b.classList.remove('copied'),1600)};try{await navigator.clipboard.writeText(txt);ok()}catch{const ta=document.createElement('textarea');ta.value=txt;document.body.append(ta);ta.select();const r=document.execCommand('copy');ta.remove();r?ok():toast('無法複製')}};
$('#reset').onclick=()=>{state={};save();$$('[data-group] input').forEach(i=>i.checked=false);$('#notes').value='';kwFilter='all';artSel=0;update();toast('已清除本次選擇')};

/* ---------- 翻頁、目錄、全螢幕 ---------- */
const slides=$$('.slide');let cur=0,demo=false;const menu=$('#menu');let mf;
$('#toc').innerHTML=slides.map((s,i)=>'<li><button type="button" data-go="'+i+'">'+(i+1)+' · '+esc((s.querySelector('h1,h2')?.textContent||'').replace(/\s+/g,''))+'</button></li>').join('');
function sync(i){cur=Math.min(slides.length-1,Math.max(0,i));$('#page').textContent=cur+1;$('#ring').setAttribute('aria-label','開啟目錄，目前第 '+(cur+1)+' 頁，共 '+slides.length+' 頁');$('.prog').style.strokeDashoffset=125.66*(1-(cur+1)/slides.length);$('#ring').classList.toggle('done',cur===slides.length-1);$('#potrect').setAttribute('y',(21-((cur+1)/slides.length)*14).toFixed(2));$$('[data-go]').forEach(b=>b.classList.toggle('current',+b.dataset.go===cur));slides.forEach((s,j)=>s.classList.toggle('active',j===cur));slides[cur].classList.add('is-visible');try{history.replaceState(null,'','#slide-'+(cur+1))}catch{}}
function go(i){i=Math.max(0,Math.min(slides.length-1,i));sync(i);if(demo)slides[i].scrollTop=0;else slides[i].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}
let st;window.addEventListener('scroll',()=>{if(demo)return;clearTimeout(st);st=setTimeout(()=>{let best=0,dist=Infinity;slides.forEach((s,i)=>{const r=s.getBoundingClientRect(),d=r.top<=innerHeight*.4&&r.bottom>innerHeight*.4?0:Math.abs(r.top-innerHeight*.4);if(d<dist){best=i;dist=d}});sync(best)},70)},{passive:true});
const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('is-visible')}),{threshold:.12});slides.forEach(s=>obs.observe(s));
function toggleMenu(o){menu.hidden=!o;if(o){mf=document.activeElement;$('#closemenu').focus()}else mf?.focus()}
$('#ring').onclick=()=>toggleMenu(menu.hidden);$('#closemenu').onclick=()=>toggleMenu(false);$$('[data-go]').forEach(b=>b.onclick=()=>{toggleMenu(false);go(+b.dataset.go)});
for(const id of['prev','mprev'])$('#'+id).onclick=()=>go(cur-1);for(const id of['next','mnext'])$('#'+id).onclick=()=>go(cur+1);
function setDemo(v){if(matchMedia('(max-width:800px)').matches)return;demo=v;document.body.classList.toggle('demo',v);$('#full').textContent=v?'×':'⛶';sync(cur);if(!v)slides[cur].scrollIntoView({block:'start',behavior:'instant'})}
$('#full').onclick=async()=>{if(!demo){setDemo(true);try{await document.documentElement.requestFullscreen()}catch{}}else{setDemo(false);if(document.fullscreenElement)await document.exitFullscreen()}};
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&demo)setDemo(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!menu.hidden)toggleMenu(false);else if(demo)setDemo(false);return}if(e.target.closest('input,textarea,select,button,summary,a'))return;if(e.key.toLowerCase()==='f'){$('#full').click();return}if(['ArrowRight','ArrowLeft','PageDown','PageUp','ArrowDown','ArrowUp',' '].includes(e.key)){const fw=['ArrowRight','PageDown','ArrowDown',' '].includes(e.key);if(!demo&&['PageDown','PageUp','ArrowDown','ArrowUp',' '].includes(e.key)){const r=slides[cur].getBoundingClientRect();if(fw&&r.bottom>innerHeight+20||!fw&&r.top<-20)return}e.preventDefault();go(cur+(fw?1:-1))}});
window.addEventListener('resize',()=>{if(demo&&innerWidth<=800)setDemo(false)});
const start=Number(location.hash.match(/slide-(\d+)/)?.[1]||1)-1;sync(start);if(start>0)setTimeout(()=>go(start),100);
