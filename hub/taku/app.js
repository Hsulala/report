"use strict";
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),fmt=n=>Number(n).toLocaleString('zh-TW');
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));

/* ---------- 現場討論選項 ---------- */
const groups={
 goals:['搜「大古」相關問題時，由大古自己回答','鑄鐵壺被更多人看見','接觸送禮的人：送家人、送長輩、企業送禮','清楚知道每篇文章帶來什麼','問 AI 時，回答裡會提到大古','讓門市體驗課有更多人報名'],
 seo:['先了解 SEO 到底在做什麼','想比較和現在合作方式的差別','已經有概念，想看具體做法'],
 line:['鑄鐵鍋先','鑄鐵壺先','兩條一起','看數據再決定'],
 buyer:['買給自己家裡用','送給爸媽、長輩','企業、節日送禮','愛下廚的料理人','喝茶、泡茶的人']
};
const goalText=[
 '替「大古鑄鐵鍋缺點」「評價」「價格」寫官方說明，把重量、養鍋、保固講清楚。',
 '用「南部鐵器」「日本鐵壺」「鐵壺煮水」這類字，讓找壺、找茶具的人看到大古。',
 '寫「退休禮物」「送長輩禮物」「喬遷禮物」，接到鐵壺禮盒與客製雷雕。',
 '每篇文章都看得到點擊與曝光，確實成效查得到。',
 '品牌說法（陶瓷模鑄造、天然無塗層、台灣製）在每一頁寫一致，AI 摘要才抓得到。',
 '文章裡標明各門市的體驗課，讓讀完的人知道去哪裡摸摸看。'];
const seoText=['我們會從下一頁開始，用大古的例子一步一步說明。','我們做的事情跟一般內容產出不一樣的地方：先查真實搜尋量，再寫文章，每篇都追成效。','直接看第 10 頁的關鍵字表與第 12 頁的文章示意。'];
const lineAdvice=[
 {h:'先推鑄鐵鍋',p:'需求最大的是鍋：鑄鐵鍋 12,100、鐵鍋推薦 2,400、鑄鐵鍋開鍋 1,000。先補「買前擔心」的題目，鍋的排名基礎已經在。'},
 {h:'先推鑄鐵壺',p:'直接搜壺的人不多（鑄鐵壺 390、南部鐵器 590），所以壺要搭「送禮」和「泡茶」的題目一起推：退休禮物 1,000、送長輩禮物 390。'},
 {h:'兩條一起',p:'用鍋的大字帶流量，用送禮題目帶壺。文章比例可以先鍋多壺少，再依成效調整。'},
 {h:'看數據再決定',p:'鍋的搜尋量是壺的 31 倍；壺的機會在送禮與泡茶。我們建議以鍋為主、壺搭送禮題目。'}
];
const buyerMap=[0,1,1,0,0];
let state={};try{state=JSON.parse(localStorage.getItem('taku-proposal-v1')||'{}')||{}}catch{}
const save=()=>{try{localStorage.setItem('taku-proposal-v1',JSON.stringify(state))}catch{}};
const sel=k=>Array.isArray(state[k])?state[k]:state[k]===undefined?[]:[state[k]];
const words=k=>sel(k).map(i=>groups[k][i]).filter(Boolean).join('、')||'尚未選擇';
function showChoices(){$$('[data-group]').forEach(box=>{const g=box.dataset.group,multi=box.dataset.multi==='true';box.innerHTML=groups[g].map((v,i)=>'<label class="choice"><input type="'+(multi?'checkbox':'radio')+'" name="'+g+'" value="'+i+'" '+(sel(g).includes(i)?'checked':'')+'><span>'+v+'</span></label>').join('');box.addEventListener('change',e=>{if(e.target.tagName!=='INPUT')return;state[g]=multi?[...box.querySelectorAll('input:checked')].map(x=>+x.value):+e.target.value;save();if(g==='line'){artSel=state.line===1?1:0;kwFilter=state.line===1?2:state.line===0?1:'all'}update()})})}
const box=(el,t,h)=>{$(el).innerHTML='<h3>'+t+'</h3>'+h};
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';

/* ---------- 關鍵字（2026-12 Google Ads 台灣） ---------- */
const cats=['品牌','鑄鐵鍋','鑄鐵壺','送禮','用法與保養'];
// [字, 月搜尋量, 出價, 類別, 大古目前]
const kw=[
 ['大古鑄鐵鍋',4400,'0.49～5.52',0,''],['大古鑄鐵鍋缺點',1000,'0.68～5.02',0,'第 7'],['大古',880,'0.39～7.40',0,''],['大古鑄鐵',720,'0.65～15.70',0,''],['太古鑄鐵鍋',720,'0.45～8.04',0,''],['大古鐵鍋',390,'0.61～8.50',0,''],['大古鑄鐵鍋評價',210,'0.47～4.86',0,'第 1'],['大古鑄鐵鍋價格',210,'0.51～2.62',0,''],['大古鑄鐵壺',90,'0.47～1.21',0,''],
 ['鑄鐵鍋',12100,'1.59～9.19',1,'第 2'],['不沾鍋',8100,'2.86～13.30',1,''],['鐵鍋',6600,'2.15～9.49',1,''],['鍋具',2900,'3.44～16.07',1,''],['鐵鍋推薦',2400,'1.36～9.92',1,'未出現'],['炒鍋推薦',2400,'1.01～9.59',1,''],['鑄鐵鍋推薦',1600,'0.93～8.07',1,'第 2'],['琺瑯鑄鐵鍋',1000,'1.01～8.49',1,''],['鍋具推薦',880,'2.81～13.09',1,''],['鑄鐵平底鍋',720,'0.93～8.97',1,''],['鑄鐵烤盤',590,'0.65～4.26',1,''],['鑄鐵炒鍋',320,'1.81～11.35',1,''],['鑄鐵鍋品牌',170,'1.09～8.04',1,''],
 ['南部鐵器',590,'0.65～11.60',2,'未出現'],['鑄鐵壺',390,'0.61～7.37',2,'第 1'],['鐵壺',390,'0.60～4.02',2,'第 3'],['日本鐵壺',210,'0.69～13.35',2,''],['鐵壺煮水',90,'0.49～5.12',2,''],['鐵壺泡茶',40,'0.93～15.46',2,''],['鐵壺煮水好處',30,'尚未取得',2,''],['鑄鐵壺推薦',20,'0.80～5.44',2,''],['泡茶壺',20,'1.95～13.13',2,''],
 ['結婚禮物',2400,'1.81～15.50',3,''],['退休禮物',1000,'4.63～17.59',3,'未出現'],['喬遷禮物',1000,'0.85～12.81',3,''],['送長輩禮物',390,'3.51～20.79',3,'未出現'],['長輩禮物',170,'3.00～20.50',3,''],
 ['鐵氟龍',4400,'11.70～28.58',4,''],['鑄鐵鍋開鍋',1000,'0.57～22.90',4,'未出現'],['鐵鍋開鍋',880,'0.24～1.28',4,'未出現'],['鑄鐵鍋煮飯',880,'1.74～10.79',4,'第 2'],['鑄鐵鍋缺點',720,'0.68～9.44',4,'第 2'],['鑄鐵鍋料理',590,'5.03～24.60',4,''],['鑄鐵鍋生鏽',590,'尚未取得',4,'未出現'],['鑄鐵鍋保養',320,'3.13～30.64',4,''],['鐵鍋保養',210,'尚未取得',4,''],['鑄鐵鍋清洗',170,'尚未取得',4,''],['鑄鐵鍋好處',110,'1.98～19.95',4,''],['鑄鐵鍋食譜',90,'尚未取得',4,''],['鐵壺生鏽',50,'尚未取得',4,'']
];
let kwFilter='all',sort=0;
function renderKw(){const f=[['all','全部'],...cats.map((c,i)=>[i,c])];$('#kwfilters').innerHTML=f.map(([id,n])=>'<button class="pill" type="button" data-kw="'+id+'" aria-pressed="'+(String(id)===String(kwFilter))+'">'+n+'</button>').join('');let rows=kw.filter(a=>kwFilter==='all'||a[3]===+kwFilter);if(sort)rows=[...rows].sort((a,b)=>sort*(b[1]-a[1]));$('#kwbody').innerHTML=rows.map(a=>'<tr><td>'+a[0]+'</td><td class="num">'+fmt(a[1])+'</td><td class="bid">'+a[2]+'</td><td>'+(a[4]?'<span class="pos '+(a[4]==='未出現'?'no':'ok')+'">'+a[4]+'</span>':'')+'</td></tr>').join('');$('#sortkw').textContent='平均月搜尋量 '+(sort===1?'↓':sort===-1?'↑':'↕');$('#sortkw').closest('th').setAttribute('aria-sort',sort===1?'descending':sort===-1?'ascending':'none');$('#kwcount').textContent=rows.length+' 組';$$('[data-kw]').forEach(b=>b.onclick=()=>{kwFilter=b.dataset.kw==='all'?'all':+b.dataset.kw;renderKw()})}
$('#sortkw').onclick=()=>{sort=sort===0?1:sort===1?-1:0;renderKw()};

/* ---------- 三種搜尋者 ---------- */
const personas=[
 {tab:'自己要用的人',h:'怕重、怕生鏽、怕買貴',worry:'一只鍋七、八千元，買之前一定會先查缺點。',kws:[['大古鑄鐵鍋缺點',1000],['鑄鐵鍋開鍋',1000],['鑄鐵鍋缺點',720],['鑄鐵鍋生鏽',590],['鑄鐵鍋保養',320]],ans:'大古自己寫一篇誠實的「缺點與保養」：每個尺寸多重、出廠已開鍋、生鏽怎麼處理、保固怎麼算，再邀請到門市體驗課拿拿看。'},
 {tab:'送禮的人',h:'想送一份天天用得到的禮物',worry:'送禮的人不一定懂鍋，但知道收禮的人在意健康、東西要好。',kws:[['結婚禮物',2400],['退休禮物',1000],['喬遷禮物',1000],['送長輩禮物',390],['長輩禮物',170]],ans:'依預算、收禮對象分好的送禮清單，放進鐵壺、鍋、客製雷雕和禮盒包裝，結尾接 LINE 詢問。'},
 {tab:'問 AI 的人',h:'「哪個牌子的鑄鐵鍋比較好？」',worry:'越來越多人直接問 AI，只看整理好的答案。',kws:[['鑄鐵鍋推薦',1600],['南部鐵器',590],['日本鐵壺',210],['鑄鐵鍋品牌',170]],ans:'AI 會照抄網頁上寫清楚的說法。把「陶瓷模鑄造、天然無塗層、台灣製」在官網、購物網、文章寫得一致。'}
];
function renderPersona(){const hi=new Set(sel('buyer').map(i=>buyerMap[i]));$('#personas').innerHTML=personas.map((p,i)=>'<div class="persona'+(hi.has(i)?' on':'')+'"><div class="who">'+p.tab+'</div><h3>'+p.h+'</h3><p class="worry">'+p.worry+'</p><ul class="kwlist">'+p.kws.map(k=>'<li><span>'+k[0]+'</span><b>'+fmt(k[1])+'</b></li>').join('')+'</ul><p class="answer"><b>大古可以這樣接</b>'+p.ans+'</p></div>').join('')}

/* ---------- 文章示意 ---------- */
const arts=[
 {tab:'鑄鐵鍋',k:'大古鑄鐵鍋缺點',v:1000,also:'鑄鐵鍋缺點 720・鑄鐵鍋生鏽 590',t:'大古鑄鐵鍋缺點有哪些？重量、養鍋、價格，買之前一次說清楚',o:['各尺寸實際重量，誰適合哪一只','出廠已開鍋：日常洗、烘、上油三步驟','生鏽了怎麼辦、保固怎麼算','和琺瑯鍋、不沾鍋比使用年限'],n:['竹北店、台北旗艦店體驗課','對應尺寸的商品頁','LINE 詢問']},
 {tab:'鑄鐵壺',k:'南部鐵器',v:590,also:'鐵壺 390・日本鐵壺 210',t:'南部鐵器是什麼？日本鐵壺和台灣鑄鐵壺怎麼選',o:['南部鐵器的由來','內壁有沒有塗層，差在哪','容量、壺型怎麼挑','開壺與日常保養'],n:['鑄鐵壺系列頁','門市品茶課','LINE 詢問']},
 {tab:'送禮',k:'退休禮物',v:1000,also:'喬遷禮物 1,000・送長輩禮物 390',t:'退休禮物送什麼？送家人、送主管的實用清單',o:['挑退休禮物的三個原則','依預算分好的選擇','天天用得到：鐵壺與鍋','刻上名字：客製雷雕'],n:['客製化服務頁','禮盒商品頁','LINE 詢問']}
];
let artSel=0;
function renderArticle(){$('#article-tabs').innerHTML=arts.map((a,i)=>'<button class="pill" type="button" aria-pressed="'+(i===artSel)+'" data-art="'+i+'">'+a.tab+'</button>').join('');const a=arts[artSel];$('#article-example').innerHTML='<div class="af-search"><div class="step-label">他搜尋</div><div class="af-kw">'+a.k+'</div><div class="af-vol">'+fmt(a.v)+'<small> 次／月</small></div><p class="small">同一篇也接住：'+a.also+'</p></div><div class="af-arrow" aria-hidden="true"></div><div class="af-page"><div class="step-label">讀到大古的文章</div><div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>taku-art.com/life/…</span></div><div class="browser-body"><h3>'+a.t+'</h3><ol>'+a.o.map(x=>'<li>'+x+'</li>').join('')+'</ol></div></div></div><div class="af-arrow" aria-hidden="true"></div><div class="af-next"><div class="step-label">再帶他去</div>'+a.n.map(x=>'<div class="af-dest">'+x+'</div>').join('')+'</div>';$$('[data-art]').forEach(b=>b.onclick=()=>{artSel=+b.dataset.art;renderArticle()})}

/* ---------- 缺口長條 ---------- */
const gaps=[['鑄鐵鍋',12100,1],['鐵鍋推薦',2400,0],['鑄鐵鍋推薦',1600,1],['退休禮物',1000,0],['鑄鐵鍋開鍋',1000,0],['鐵鍋開鍋',880,0],['鑄鐵鍋煮飯',880,1],['鑄鐵鍋生鏽',590,0],['南部鐵器',590,0],['鑄鐵壺',390,1],['送長輩禮物',390,0]];
function renderGaps(){const max=2600;$('#gapchart').innerHTML=gaps.map((g,i)=>'<div class="gaprow '+(g[2]?'have':'miss')+'" style="--d:'+(i*.05)+'s"><span class="gk">'+g[0]+'</span><div class="gtrack"><div class="gfill" style="width:'+Math.min(100,g[1]/max*100)+'%"></div>'+(g[1]>max?'<span class="gcut">⋯</span>':'')+'</div><b>'+fmt(g[1])+'</b></div>').join('')}

/* ---------- 方案（金額由瑪卡鎷確認後填入 total） ---------- */
const planData=[{year:1,months:12,articles:10,total:180000,terms:12},{year:2,months:24,articles:15,total:240000,terms:24},{year:3,months:36,articles:25,total:300000,terms:24}];
function renderPlans(){$('#plans').innerHTML=planData.map((p,i)=>{const has=p.total!=null;return '<label class="plan"><div class="plan-title"><input type="radio" name="plan" value="'+i+'" '+(state.plan===i?'checked':'')+'>'+p.year+' 年合作</div><div class="price">'+(has?fmt(Math.round(p.total/p.terms))+' <small>元／期</small>':'<small>金額另附</small>')+'</div><div class="small">'+(has?p.terms+' 期零利率（每期付款）':'最多 '+p.terms+' 期零利率')+'</div><dl><div><dt>合約總價</dt><dd>'+(has?'NT$ '+fmt(p.total):'—')+'</dd></div><div><dt>服務期間</dt><dd>'+p.months+' 個月</dd></div><div><dt>SEO 文章</dt><dd>'+(p.articles?p.articles+' 篇':'—')+'</dd></div><div><dt>平均每月投入<br>（按服務期間攤算）</dt><dd>'+(has?'NT$ '+fmt(Math.round(p.total/p.months)):'—')+'</dd></div><div><dt>官網 SEO 優化</dt><dd>包含</dd></div></dl></label>'}).join('');$$('input[name=plan]').forEach(x=>x.onchange=()=>{state.plan=+x.value;save();update()})}

function update(){
 const gs=sel('goals');box('#goal-result','接下來會特別談',gs.length?ul(gs.map(i=>goalText[i])):'<p>選好之後，這裡會列出後面要特別談的重點。</p>');
 if(state.seo!==undefined)$('#goal-result').innerHTML+='<p class="small" style="margin-top:8px">'+seoText[state.seo]+'</p>';
 const L=state.line;const bs=sel('buyer');
 box('#line-result',L===undefined?'選一條品線':lineAdvice[L].h,(L===undefined?'<p>選好之後，第 9 頁的建議、第 10 頁的關鍵字、第 12 頁的文章會跟著換。</p>':'<p>'+lineAdvice[L].p+'</p>')+(bs.length?'<p class="small">主要客人：'+bs.map(i=>groups.buyer[i]).join('、')+'</p>':''));
 const A=lineAdvice[L===undefined?3:L];box('#line-advice',A.h,'<p>'+A.p+'</p>');
 renderKw();renderPersona();renderArticle();renderPlans();
 const p=planData[state.plan];
 box('#plan-result',p?'已選 '+p.year+' 年合作':'請選擇一個方案',p?'<p>服務 '+p.months+' 個月'+(p.articles?'，'+p.articles+' 篇 SEO 文章':'')+'。文章上線後每月一篇，依合約總篇數執行；確實成效查得到。</p>':'<p>選擇後會顯示服務期間與內容。</p>');
 const rows=[['最希望改變',words('goals')],['對 SEO 的了解',words('seo')],['先推的品線',words('line')],['主要客人',words('buyer')],['合作方案',p?p.year+' 年合作':'尚未選擇']];
 $('#summary').innerHTML=rows.map(([a,b])=>'<div><b>'+a+'</b><span>'+esc(b)+'</span></div>').join('');
}

/* ---------- 案例雙曲線（自然搜尋，完整月份） ---------- */
const cases={
 wan:{m:['25/10','25/11','25/12','26/01','26/02','26/03','26/04','26/05','26/06','26/07','26/08','26/09','26/10','26/11'],c:[2,3,12,104,180,274,366,990,447,647,1024,1198,1057,975],e:[328,593,2638,11805,19690,30897,34524,52905,39614,51532,59985,64593,86294,65791],maxC:1500,maxE:90000,period:'2025/10–2026/11'},
 shan:{m:['25/10','25/11','25/12','26/01','26/02','26/03','26/04','26/05','26/06','26/07','26/08','26/09'],c:[6,16,63,106,99,157,239,383,361,527,579,578],e:[338,1241,3266,6452,7999,13167,14484,18602,25684,27497,30925,30652],maxC:600,maxE:36000,period:'2025/10–2026/09'}
};
function drawChart(key){const d=cases[key],n=d.m.length,w=900,h=250,L=58,R=66,T=14,B=40,pw=w-L-R,ph=h-T-B,x=i=>L+i*pw/(n-1),y=(v,m)=>T+(1-v/m)*ph,path=(vs,m)=>vs.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+','+y(v,m).toFixed(1)).join(' ');
 let s='<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="每月自然點擊與搜尋曝光">';for(let i=0;i<=3;i++){const yy=T+ph*i/3;s+='<line class="gridline" x1="'+L+'" y1="'+yy+'" x2="'+(w-R)+'" y2="'+yy+'"/><text x="'+(L-8)+'" y="'+(yy+4)+'" text-anchor="end">'+fmt(d.maxC*(1-i/3))+'</text><text x="'+(w-R+8)+'" y="'+(yy+4)+'">'+fmt(d.maxE*(1-i/3))+'</text>'}
 s+='<path class="line imp" d="'+path(d.e,d.maxE)+'"/><path class="line click" d="'+path(d.c,d.maxC)+'"/>';d.m.forEach((m,i)=>{s+='<text x="'+x(i)+'" y="'+(h-12)+'" text-anchor="middle">'+m+'</text><circle class="im" tabindex="0" data-i="'+i+'" cx="'+x(i)+'" cy="'+y(d.e[i],d.maxE)+'" r="4.5"><title>'+m+' 曝光 '+fmt(d.e[i])+'</title></circle><circle class="ct" tabindex="0" data-i="'+i+'" cx="'+x(i)+'" cy="'+y(d.c[i],d.maxC)+'" r="4.5"><title>'+m+' 點擊 '+fmt(d.c[i])+'</title></circle>'});s+='</svg>';
 const tc=d.c.reduce((a,b)=>a+b,0),te=d.e.reduce((a,b)=>a+b,0),last=n-1,peak=Math.max(...d.c);
 const root=$('#chart-'+key);root.innerHTML='<div class="stats"><div class="stat"><b>'+fmt(tc)+'</b><span>累積自然點擊</span></div><div class="stat"><b>'+fmt(te)+'</b><span>累積搜尋曝光</span></div><div class="stat"><b>'+fmt(d.c[0])+' → '+fmt(peak)+'</b><span>每月點擊，第一個月 → 最高</span></div></div><div class="chartwrap"><div class="legend"><span><i></i>自然點擊（左軸／次）</span><span><i class="steel"></i>搜尋曝光（右軸／次）</span><span>'+d.period+'</span></div>'+s+'<div class="chartselect"><label>查看月份 <select>'+d.m.map((m,i)=>'<option value="'+i+'" '+(i===last?'selected':'')+'>'+m+'</option>').join('')+'</select></label><span class="md"></span></div></div>';
 const se=root.querySelector('select');const show=i=>{se.value=i;root.querySelector('.md').innerHTML='自然點擊 <b>'+fmt(d.c[i])+'</b>　｜　搜尋曝光 <b>'+fmt(d.e[i])+'</b>'};se.onchange=()=>show(+se.value);root.querySelectorAll('circle').forEach(c=>{c.onclick=()=>show(+c.dataset.i);c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(+c.dataset.i)}}});show(last)}

showChoices();renderGaps();drawChart('wan');drawChart('shan');
if(state.line!==undefined){artSel=state.line===1?1:0;kwFilter=state.line===1?2:state.line===0?1:'all'}
update();
$$('.vs-col.miss li').forEach((li,i)=>li.style.setProperty('--i',i));
$('#notes').value=state.notes||'';$('#notes').addEventListener('input',e=>{state.notes=e.target.value;save()});
let tt,ct;const toast=t=>{$('#toast').textContent=t;$('#toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('#toast').hidden=true,2200)};
$('#copy').onclick=async()=>{const pairs=Array.from($('#summary').children).map(r=>[r.querySelector('b').textContent,r.querySelector('span').textContent]);const txt='大古鑄鐵｜今日討論摘要\n\n'+pairs.map(([k,v],i)=>'①②③④⑤⑥'[i]+' '+k+'：'+v).join('\n')+'\n\n▍補充\n'+(state.notes||'無')+'\n\n瑪卡鎷網路行銷　徐昀　0903-966225';const ok=()=>{const b=$('#copy');b.classList.add('copied');clearTimeout(ct);ct=setTimeout(()=>b.classList.remove('copied'),1600)};try{await navigator.clipboard.writeText(txt);ok()}catch{const ta=document.createElement('textarea');ta.value=txt;document.body.append(ta);ta.select();const r=document.execCommand('copy');ta.remove();r?ok():toast('無法複製')}};
$('#reset').onclick=()=>{state={};save();$$('[data-group] input').forEach(i=>i.checked=false);$('#notes').value='';kwFilter='all';artSel=0;update();toast('已清除本次選擇')};

/* ---------- 翻頁、目錄、全螢幕 ---------- */
const slides=$$('.slide');let cur=0,demo=false;const menu=$('#menu');let mf;
$('#toc').innerHTML=slides.map((s,i)=>'<li><button type="button" data-go="'+i+'">'+(i+1)+' · '+esc((s.querySelector('h1,h2')?.textContent||'').replace(/\s+/g,''))+'</button></li>').join('');
function sync(i){cur=Math.min(slides.length-1,Math.max(0,i));$('#page').textContent=cur+1;$('#ring').setAttribute('aria-label','開啟目錄，目前第 '+(cur+1)+' 頁，共 '+slides.length+' 頁');$('.prog').style.strokeDashoffset=125.66*(1-(cur+1)/slides.length);$('#ring').classList.toggle('done',cur===slides.length-1);$('#potrect').setAttribute('y',(24-((cur+1)/slides.length)*14).toFixed(2));$$('[data-go]').forEach(b=>b.classList.toggle('current',+b.dataset.go===cur));slides.forEach((s,j)=>s.classList.toggle('active',j===cur));slides[cur].classList.add('is-visible');try{history.replaceState(null,'','#slide-'+(cur+1))}catch{}}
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
