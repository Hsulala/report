"use strict";
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),fmt=n=>Number(n).toLocaleString('zh-TW');
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));

/* ---------- 現場討論選項 ---------- */
const groups={
 sell:['全台農會','藥局','雲林良品等平台','展售會、市集','自己的網路商店','FB、IG 私訊','企業團購、ESG 採購','新鮮甜菜根批發'],
 goals:['網路商店自己有穩定訂單','客人記住「愛鮮族」這個名字','通路以外，也有人主動找上門','機能飲賣給真正需要的人','企業禮盒與團購','行銷有固定方向可以照著做'],
 product:['100% 甜菜根原粉','甜菜根脆脆','粉鮮美機能沖泡飲','新鮮甜菜根','鮮果乾（西瓜、紅龍果、鳳梨）','企業禮盒'],
 who:['運動、健身的人','注重保養的女性','給長輩補充營養','小朋友、上班族的健康零食','企業送禮與 ESG 採購','農會、藥局、店家進貨'],
 name:['愛鮮族','義庄（農業生技、合作農場）','粉纖美','還沒想過'],
 action:['直接在網站下單','加 LINE 詢問','企業與通路來洽詢','找到附近買得到的農會、藥局']
};
const goalText=[
 '每篇文章都接到網路商店：原粉、脆脆、機能飲直接下單。',
 '官網、商店、粉專都用「愛鮮族」，每篇文章寫清楚「雲林二崙・十甲甜菜根田」，AI 摘要才抄得到。',
 '搜「甜菜根哪裡買」「甜菜根粉推薦」的人，找到的是愛鮮族自己的網站。',
 '寫「甜菜根功效」「一氧化氮」這類文章，把機能飲介紹給正在找答案的人。',
 '「雲林伴手禮」「交換禮物」文章，帶到脆脆小包與禮盒，再接企業詢問。',
 '題目照真實搜尋量排好，每月一篇，行銷照著做就好。'];
const productText=[
 '原粉：「甜菜根粉」每月 1,900 次，寫怎麼挑、怎麼吃、和果汁差在哪。',
 '脆脆：產品名很少人搜，要從「健康零食」1,300 次、「交換禮物」9,900 次帶進來。',
 '機能飲：先寫「甜菜根功效」2,900 次、「一氧化氮」2,900 次，再介紹配方。',
 '新鮮甜菜根：「甜菜根料理」3,600 次、「甜菜根哪裡買」1,300 次，冬天產季前就要上架。',
 '鮮果乾：「鳳梨乾」720 次、「果乾」4,400 次，可以和雲林水果一起寫。',
 '企業禮盒：「雲林伴手禮」2,400 次、「企業送禮」260 次，接團購與 ESG 採購。'];
const whoText=['運動族：寫甜菜根與運動表現、一氧化氮。','保養族：寫天然色素、怎麼喝不膩。','長輩：寫營養、禁忌、什麼人不能吃。','零食族：寫低溫烘乾、無油炸的健康零食。','企業：寫伴手禮、交換禮物與禮盒選購。','店家：網站放通路合作頁，接進貨詢問。'];
const nameText=['官網、商店、粉專都叫「愛鮮族」，文章裡帶出「義庄二崙產地」。','以「義庄」為主，愛鮮族當產品線，官網結構要一起調整。','粉纖美當主打商品頁，品牌仍需要一個總名字承接。','今天先定下來，網站和文章才能從第一篇就用同一個名字。'];
const actionText=['商店與官網整合，每篇文章底部直接放商品。','每篇文章放 LINE 按鈕，詢問的人先加好友。','官網做企業與通路合作頁，文章帶到詢價表單。','官網列出農會與藥局通路，客人找得到附近哪裡買。'];
let state={};try{state=JSON.parse(localStorage.getItem('yizhuang-proposal-v1')||'{}')||{}}catch{}
const save=()=>{try{localStorage.setItem('yizhuang-proposal-v1',JSON.stringify(state))}catch{}};
const sel=k=>Array.isArray(state[k])?state[k]:state[k]===undefined?[]:[state[k]];
const words=k=>sel(k).map(i=>groups[k][i]).filter(Boolean).join('、')||'尚未選擇';
function showChoices(){$$('[data-group]').forEach(box=>{const g=box.dataset.group,multi=box.dataset.multi==='true';box.innerHTML=groups[g].map((v,i)=>'<label class="choice"><input type="'+(multi?'checkbox':'radio')+'" name="'+g+'" value="'+i+'" '+(sel(g).includes(i)?'checked':'')+'><span>'+v+'</span></label>').join('');box.addEventListener('change',e=>{if(e.target.tagName!=='INPUT')return;state[g]=multi?[...box.querySelectorAll('input:checked')].map(x=>+x.value):+e.target.value;save();update()})})}
const box=(el,t,h)=>{$(el).innerHTML='<h3>'+t+'</h3>'+h};
const ul=a=>'<ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>';

/* ---------- 關鍵字（Google Ads 台灣） ---------- */
const cats=['甜菜根與哪裡買','功效與禁忌','料理與吃法','原粉、果汁、零食','伴手禮與送禮'];
const kw=[
 ['甜菜根',9900,'0.65～15.59',0],['甜菜根哪裡買',1300,'0.70～13.84',0],['紅菜頭',480,'尚未取得',0],['甜菜根季節',170,'尚未取得',0],['甜菜根價格',70,'尚未取得',0],['有機甜菜根',50,'3.95～25.68',0],['甜菜根保存',40,'尚未取得',0],['雲林甜菜根',30,'尚未取得',0],
 ['甜菜根功效',2900,'0.35～13.42',1],['一氧化氮',2900,'1.01～40.25',1],['甜菜根的功效',1000,'0.50～12.91',1],['甜菜根什麼人不能吃',1000,'0.24～13.37',1],['甜菜根的壞處',320,'尚未取得',1],['甜菜根功效及禁忌',210,'2.12～26.47',1],['甜菜根禁忌',210,'尚未取得',1],['甜菜根汁什麼人不能吃',210,'尚未取得',1],['甜菜根營養',170,'0.29～20.26',1],['甜菜根汁功效',140,'0.55～25.83',1],
 ['甜菜根料理',3600,'0.58～106.48',2],['甜菜根如何吃',480,'尚未取得',2],['甜菜根怎麼吃',260,'尚未取得',2],['甜菜根的吃法',210,'尚未取得',2],['甜菜根湯',170,'尚未取得',2],['甜菜根果汁要煮嗎',110,'尚未取得',2],['甜菜根料理涼拌',110,'尚未取得',2],['甜菜根生吃',90,'尚未取得',2],['甜菜根沙拉',90,'尚未取得',2],['甜菜根食譜',90,'尚未取得',2],
 ['甜菜根粉',1900,'0.81～13.40',3],['健康零食',1300,'2.71～14.16',3],['甜菜根果汁',1000,'0.93～15.09',3],['甜菜根汁',880,'2.92～15.12',3],['鳳梨乾',720,'1.35～14.59',3],['甜菜根粉功效',210,'0.62～18.77',3],['濃縮甜菜根汁',170,'0.90～15.09',3],['甜菜根粉怎麼吃',140,'0.65～6.21',3],['甜菜根汁哪裡買',140,'1.81～15.12',3],['甜菜根粉推薦',90,'0.64～7.95',3],['有機甜菜根粉',90,'0.63～11.28',3],['西瓜乾',110,'尚未取得',3],['甜菜根脆條',40,'尚未取得',3],['甜菜根餅乾',40,'尚未取得',3],['甜菜根脆片',20,'0.51～14.68',3],
 ['交換禮物',9900,'1.63～11.74',4],['雲林伴手禮',2400,'0.42～21.37',4],['雲林名產',1000,'0.32～1.88',4],['西螺伴手禮',480,'5.34～20.23',4],['斗南伴手禮',320,'尚未取得',4],['企業送禮',260,'33.84～93.16',4],['雲林必買',170,'0.32～1.62',4],['斗六必買伴手禮',140,'13.49～87.14',4]
];
let kwFilter='all',sort=0;
function renderKw(){const f=[['all','全部'],...cats.map((c,i)=>[i,c])];$('#kwfilters').innerHTML=f.map(([id,n])=>'<button class="pill" type="button" data-kw="'+id+'" aria-pressed="'+(String(id)===String(kwFilter))+'">'+n+'</button>').join('');let rows=kw.filter(a=>kwFilter==='all'||a[3]===+kwFilter);if(sort)rows=[...rows].sort((a,b)=>sort*(b[1]-a[1]));$('#kwbody').innerHTML=rows.map(a=>'<tr><td>'+a[0]+'</td><td class="num">'+fmt(a[1])+'</td><td class="bid">'+a[2]+'</td></tr>').join('');$('#sortkw').textContent='平均月搜尋量 '+(sort===1?'↓':sort===-1?'↑':'↕');$('#sortkw').closest('th').setAttribute('aria-sort',sort===1?'descending':sort===-1?'ascending':'none');$('#kwcount').textContent=rows.length+' 組';$$('[data-kw]').forEach(b=>b.onclick=()=>{kwFilter=b.dataset.kw==='all'?'all':+b.dataset.kw;renderKw()})}
$('#sortkw').onclick=()=>{sort=sort===0?1:sort===1?-1:0;renderKw()};

/* ---------- 文章示意 ---------- */
const arts=[
 {tab:'功效',k:'甜菜根功效',v:2900,also:'甜菜根的功效 1,000・一氧化氮 2,900・甜菜根營養 170',t:'甜菜根功效有哪些？天然硝酸鹽、一氧化氮和營養，產地農場一次講清楚',o:['甜菜根的營養成分','天然硝酸鹽與一氧化氮','一天吃多少、怎麼吃最方便','新鮮、原粉、果汁怎麼選'],n:['100% 甜菜根原粉','粉鮮美機能沖泡飲','網路商店下單']},
 {tab:'禁忌',k:'甜菜根什麼人不能吃',v:1000,also:'甜菜根的壞處 320・甜菜根禁忌 210・甜菜根汁什麼人不能吃 210',t:'甜菜根什麼人不能吃？吃完尿液變紅正常嗎？這幾種人要注意',o:['哪些人要少吃','吃完尿液變紅是怎麼回事','一天吃多少剛好','有機與產銷履歷怎麼看'],n:['產地與認證頁','甜菜根原粉','LINE 詢問']},
 {tab:'料理',k:'甜菜根料理',v:3600,also:'甜菜根如何吃 480・甜菜根湯 170・甜菜根料理涼拌 110',t:'甜菜根料理 10 道：打汁、涼拌、煮湯，不想切就用甜菜根粉',o:['甜菜根可以生吃嗎','打汁怎麼去土味','涼拌與羅宋湯','不想切：用原粉做飲料、烘焙'],n:['新鮮甜菜根（產季）','甜菜根原粉','網路商店下單']},
 {tab:'原粉',k:'甜菜根粉',v:1900,also:'甜菜根粉功效 210・甜菜根粉怎麼吃 140・有機甜菜根粉 90',t:'甜菜根粉怎麼挑、怎麼吃？看產地、看成分，是不是 100% 原粉',o:['甜菜根粉和甜菜根汁差在哪','怎麼看是不是 100% 原粉','沖泡、果昔、烘焙怎麼用','台灣產地和進口的差別'],n:['100% 甜菜根原粉','二崙產地故事','網路商店下單']},
 {tab:'伴手禮',k:'雲林伴手禮',v:2400,also:'雲林名產 1,000・西螺伴手禮 480・斗南伴手禮 320',t:'雲林伴手禮推薦：二崙甜菜根脆脆和在地名產，送同事送長輩都適合',o:['雲林各鄉鎮的代表名產','二崙甜菜根為什麼特別','依預算挑伴手禮','企業團購與宅配'],n:['甜菜根脆脆','企業禮盒詢問','網路商店下單']}
];
let artSel=0;
function renderArticle(){$('#article-tabs').innerHTML=arts.map((a,i)=>'<button class="pill" type="button" aria-pressed="'+(i===artSel)+'" data-art="'+i+'">'+a.tab+'</button>').join('');const a=arts[artSel];$('#article-example').innerHTML='<div class="af-search"><div class="step-label">他搜尋</div><div class="af-kw">'+a.k+'</div><div class="af-vol">'+fmt(a.v)+'<small> 次／月</small></div><p class="small">同一篇也接住：'+a.also+'</p></div><div class="af-arrow" aria-hidden="true"></div><div class="af-page"><div class="step-label">讀到愛鮮族的文章</div><div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>愛鮮族官網／文章</span></div><div class="browser-body"><h3>'+a.t+'</h3><ol>'+a.o.map(x=>'<li>'+x+'</li>').join('')+'</ol></div></div></div><div class="af-arrow" aria-hidden="true"></div><div class="af-next"><div class="step-label">再帶他去</div>'+a.n.map(x=>'<div class="af-dest">'+x+'</div>').join('')+'</div>';$$('[data-art]').forEach(b=>b.onclick=()=>{artSel=+b.dataset.art;renderArticle()})}

/* ---------- 方案 ---------- */
const planData=[{year:1,months:12,articles:10,total:180000,terms:12},{year:2,months:24,articles:15,total:240000,terms:24},{year:3,months:36,articles:25,total:300000,terms:24}];
function renderPlans(){$('#plans').innerHTML=planData.map((p,i)=>'<label class="plan"><div class="plan-title"><input type="radio" name="plan" value="'+i+'" '+(state.plan===i?'checked':'')+'>'+p.year+' 年合作</div><div class="price">'+fmt(Math.round(p.total/p.terms))+' <small>元／期</small></div><div class="small">'+p.terms+' 期零利率（每期付款）</div><dl><div><dt>合約總價</dt><dd>NT$ '+fmt(p.total)+'</dd></div><div><dt>服務期間</dt><dd>'+p.months+' 個月</dd></div><div><dt>SEO 文章</dt><dd>'+p.articles+' 篇</dd></div><div><dt>平均每月投入<br>（按服務期間攤算）</dt><dd>NT$ '+fmt(Math.round(p.total/p.months))+'</dd></div><div><dt>官網建置</dt><dd>包含</dd></div></dl></label>').join('');$$('input[name=plan]').forEach(x=>x.onchange=()=>{state.plan=+x.value;save();update()})}

function update(){
 const gs=sel('goals'),ss=sel('sell');
 let h=gs.length?ul(gs.map(i=>goalText[i])):'<p>選好之後，這裡會列出後面要特別談的重點。</p>';
 if(ss.length)h+='<p class="small" style="margin-top:8px">現在的通路：'+ss.map(i=>groups.sell[i]).join('、')+'。這些照做，網站是多一條自己的路。</p>';
 box('#goal-result','接下來會特別談',h);
 const ps=sel('product'),ws=sel('who');let ph=ps.length?ul(ps.map(i=>productText[i])):'<p>選好之後，這裡會列出先寫的文章方向。</p>';
 if(ws.length)ph+=ul(ws.map(i=>whoText[i]));
 box('#product-result','第一年先寫',ph);
 let nh=state.name!==undefined?'<p>'+nameText[state.name]+'</p>':'<p>選好之後，這裡會整理官網怎麼命名。</p>';
 if(state.action!==undefined)nh+='<p class="small" style="margin-top:8px">'+actionText[state.action]+'</p>';
 box('#name-result','官網會這樣接',nh);
 renderKw();renderArticle();renderPlans();
 const p=planData[state.plan];
 box('#plan-result',p?'已選 '+p.year+' 年合作':'請選擇一個方案',p?'<p>服務 '+p.months+' 個月，含官網建置與 '+p.articles+' 篇 SEO 文章。網站上線後每月一篇，依合約總篇數執行；確實成效查得到。</p>':'<p>選擇後會顯示服務期間與內容。</p>');
 const rows=[['現在怎麼賣',words('sell')],['明年最想做到',words('goals')],['先推的產品',words('product')],['最想賣給誰',words('who')],['客人記住的名字',words('name')],['網站最想讓客人做',words('action')],['合作方案',p?p.year+' 年合作':'尚未選擇']];
 $('#summary').innerHTML=rows.map(([a,b])=>'<div><b>'+a+'</b><span>'+esc(b)+'</span></div>').join('');
}

/* ---------- 案例雙曲線（自然搜尋，完整月份） ---------- */
const cases={
 xun:{m:['25/05','25/06','25/07','25/08','25/09','25/10','25/11','25/12','26/01','26/02','26/03','26/04','26/05','26/06','26/07','26/08','26/09','26/10','26/11'],c:[11,134,321,449,520,838,936,4571,2622,2570,2034,1862,2187,2379,2659,2972,2541,2066,1693],e:[763,10557,21891,29109,37199,62134,80189,178324,174963,203982,170064,143639,123250,117960,105693,102733,109570,106166,87938],maxC:4800,maxE:210000,period:'2025/05–2026/11'},
 fc:{m:['25/06','25/07','25/08','25/09','25/10','25/11','25/12','26/01','26/02','26/03','26/04','26/05','26/06','26/07','26/08','26/09','26/10','26/11'],c:[835,1031,1276,1496,1372,1674,2365,2636,1764,2226,2501,2329,2551,4418,6054,6815,2098,3540],e:[9232,15402,24481,28980,27933,37024,65824,85366,68876,75653,71617,76020,74152,104959,134275,150000,61253,121094],maxC:7500,maxE:165000,period:'2025/06–2026/11'}
};
function drawChart(key){const d=cases[key],n=d.m.length,w=900,h=250,L=58,R=70,T=14,B=40,pw=w-L-R,ph=h-T-B,x=i=>L+i*pw/(n-1),y=(v,m)=>T+(1-v/m)*ph,path=(vs,m)=>vs.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+','+y(v,m).toFixed(1)).join(' ');
 let s='<svg class="chart" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="每月自然點擊與搜尋曝光">';for(let i=0;i<=3;i++){const yy=T+ph*i/3;s+='<line class="gridline" x1="'+L+'" y1="'+yy+'" x2="'+(w-R)+'" y2="'+yy+'"/><text x="'+(L-8)+'" y="'+(yy+4)+'" text-anchor="end">'+fmt(d.maxC*(1-i/3))+'</text><text x="'+(w-R+8)+'" y="'+(yy+4)+'">'+fmt(d.maxE*(1-i/3))+'</text>'}
 s+='<path class="line imp" d="'+path(d.e,d.maxE)+'"/><path class="line click" d="'+path(d.c,d.maxC)+'"/>';d.m.forEach((m,i)=>{if(i%2===0||i===n-1)s+='<text x="'+x(i)+'" y="'+(h-12)+'" text-anchor="middle">'+m+'</text>';s+='<circle class="im" tabindex="0" data-i="'+i+'" cx="'+x(i)+'" cy="'+y(d.e[i],d.maxE)+'" r="4"><title>'+m+' 曝光 '+fmt(d.e[i])+'</title></circle><circle class="ct" tabindex="0" data-i="'+i+'" cx="'+x(i)+'" cy="'+y(d.c[i],d.maxC)+'" r="4"><title>'+m+' 點擊 '+fmt(d.c[i])+'</title></circle>'});s+='</svg>';
 const tc=d.c.reduce((a,b)=>a+b,0),te=d.e.reduce((a,b)=>a+b,0),last=n-1,peak=Math.max(...d.c);
 const root=$('#chart-'+key);root.innerHTML='<div class="stats"><div class="stat"><b>'+fmt(tc)+'</b><span>累積自然點擊</span></div><div class="stat"><b>'+fmt(te)+'</b><span>累積搜尋曝光</span></div><div class="stat"><b>'+fmt(d.c[0])+' → '+fmt(peak)+'</b><span>每月點擊，第一個月 → 最高</span></div></div><div class="chartwrap"><div class="legend"><span><i></i>自然點擊（左軸／次）</span><span><i class="steel"></i>搜尋曝光（右軸／次）</span><span>'+d.period+'</span></div>'+s+'<div class="chartselect"><label>查看月份 <select>'+d.m.map((m,i)=>'<option value="'+i+'" '+(i===last?'selected':'')+'>'+m+'</option>').join('')+'</select></label><span class="md"></span></div></div>';
 const se=root.querySelector('select');const show=i=>{se.value=i;root.querySelector('.md').innerHTML='自然點擊 <b>'+fmt(d.c[i])+'</b>　｜　搜尋曝光 <b>'+fmt(d.e[i])+'</b>'};se.onchange=()=>show(+se.value);root.querySelectorAll('circle').forEach(c=>{c.onclick=()=>show(+c.dataset.i);c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(+c.dataset.i)}}});show(last)}

showChoices();drawChart('fc');drawChart('xun');
update();
$$('.vs-col.miss li').forEach((li,i)=>li.style.setProperty('--i',i));
$('#notes').value=state.notes||'';$('#notes').addEventListener('input',e=>{state.notes=e.target.value;save()});
let tt,ct;const toast=t=>{$('#toast').textContent=t;$('#toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('#toast').hidden=true,2200)};
$('#copy').onclick=async()=>{const pairs=Array.from($('#summary').children).map(r=>[r.querySelector('b').textContent,r.querySelector('span').textContent]);const txt='愛鮮族｜今日討論摘要\n\n'+pairs.map(([k,v],i)=>'①②③④⑤⑥⑦'[i]+' '+k+'：'+v).join('\n')+'\n\n▍補充\n'+(state.notes||'無')+'\n\n瑪卡鎷網路行銷　徐昀　0903-966225';const ok=()=>{const b=$('#copy');b.classList.add('copied');clearTimeout(ct);ct=setTimeout(()=>b.classList.remove('copied'),1600)};try{await navigator.clipboard.writeText(txt);ok()}catch{const ta=document.createElement('textarea');ta.value=txt;document.body.append(ta);ta.select();const r=document.execCommand('copy');ta.remove();r?ok():toast('無法複製')}};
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
