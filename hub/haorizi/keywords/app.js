'use strict';
{
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>n==null?'尚未取得':Number(n).toLocaleString('zh-TW');
const bid=n=>n==null?'尚未取得':'NT$'+n;
const key=s=>String(s).replace(/\s/g,'').toLowerCase();
const LS='haorizi-kw-v1';
let pool=[],groups=[],tab='all',selected=new Set(),notes={},meeting='',token='',online=false,pending=0,failed=false;
const timers=new Map();
try{if(parent!==window&&parent.location.origin===location.origin){document.body.classList.add('embedded');token=parent.CLIENT_TOKEN||'';}}catch(e){}

function saveLocal(){try{localStorage.setItem(LS,JSON.stringify({selected:[...selected],notes,meeting}))}catch(e){}}
function status(){$('saveStatus').textContent=online?(failed?'有變更沒有存到，請再試一次。':pending||timers.size?'正在儲存…':'已存到網頁，換電腦或重新開啟都看得到。'):'目前從簡報網址直接開啟，勾選與備註只存在這台電腦的瀏覽器。從客戶專區開啟才會存到網頁，也才能查詢新關鍵字。';}
async function api(path,body){const r=await fetch('/api/c/'+encodeURIComponent(token)+path,{credentials:'same-origin',cache:'no-store',...(body?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}:{})});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'暫時無法完成');return d;}
function apply(d){
 const base=pool.filter(x=>!x.custom),have=new Set(base.map(x=>key(x.keyword)));
 pool=[...base,...(d.customCandidates||[]).filter(x=>!have.has(key(x.keyword))).map(x=>({keyword:x.keyword,group:x.group,vol:x.vol??null,hi:x.hi??null,comp:x.comp||null,custom:true}))];
 selected=new Set(d.selected||[]);notes={...(d.notes||{})};meeting=d.meetingNotes||'';$('gnote').value=meeting;
}
function write(body){pending++;status();return api('/research-selection',body).then(d=>{failed=false;return d}).catch(e=>{failed=true;$('msg').textContent=e.message;throw e}).finally(()=>{pending--;status()});}
function later(k,body){clearTimeout(timers.get(k));timers.set(k,setTimeout(()=>{timers.delete(k);write(body).catch(()=>{})},600));status();}

function nav(){$('nav').innerHTML=[['all','全部'],...groups.map(g=>[g,g])].map(([id,n])=>`<button type="button" data-t="${esc(id)}" aria-pressed="${tab===id}">${esc(n)}</button>`).join('');}
function list(){
 const gs=groups.filter(g=>tab==='all'||tab===g);
 $('list').innerHTML=gs.map(g=>{const ks=pool.filter(x=>x.group===g),sum=ks.reduce((a,x)=>a+(x.vol||0),0),desc=ks.find(x=>x.groupDesc)?.groupDesc||'';
  return `<section><div class="ch"><h2>${esc(g)}</h2><span>${ks.length} 組・合計 ${fmt(sum)}</span></div>${desc?`<p class="desc">${esc(desc)}</p>`:''}<div class="grid">${ks.map(x=>`<label class="k" data-k="${esc(key(x.keyword))}"><input type="checkbox" value="${esc(x.keyword)}" ${selected.has(x.keyword)?'checked':''}>${x.custom?'<em>現場新增</em>':''}<b>${esc(x.keyword)}</b><span class="v">${fmt(x.vol)}</span><i>出價 ${bid(x.hi)}・競爭${esc(x.comp||'尚未取得')}</i></label>`).join('')}</div></section>`;}).join('');
}
function side(){
 const p=pool.filter(x=>selected.has(x.keyword));
 $('cnt').textContent=p.length;$('tot').textContent=p.reduce((a,x)=>a+(x.vol||0),0).toLocaleString('zh-TW');
 $('sel').innerHTML=p.length?p.map(x=>`<div class="sel"><div class="hd"><div><b>${esc(x.keyword)}</b><br><small>${esc(x.group)}・月搜 ${fmt(x.vol)}</small></div><button type="button" class="x" data-rm="${esc(x.keyword)}">移除</button></div><textarea data-n="${esc(x.keyword)}" maxlength="2000" aria-label="${esc(x.keyword)} 備註" placeholder="備註：要強調的重點或內容方向">${esc(notes[x.keyword]||'')}</textarea></div>`).join(''):'<p class="empty">從左邊勾選關鍵字，這裡就會出現，並可寫備註。</p>';
}
function render(){nav();list();side();status();}
async function toggle(kw,on){
 if(!online){on?selected.add(kw):selected.delete(kw);saveLocal();side();return;}
 try{const d=await write({keyword:kw,selected:on});selected=new Set(d.selected||[]);}catch(e){}
 list();side();
}
$('nav').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;tab=b.dataset.t;nav();list();});
$('list').addEventListener('change',e=>{if(e.target.type==='checkbox')toggle(e.target.value,e.target.checked);});
$('sel').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b)toggle(b.dataset.rm,false).then(list);});
$('sel').addEventListener('input',e=>{const k=e.target.dataset.n;if(k==null)return;notes[k]=e.target.value;if(online)later('n:'+k,{keyword:k,note:e.target.value});else saveLocal();});
$('gnote').addEventListener('input',e=>{meeting=e.target.value;if(online)later('m',{meetingNotes:meeting});else saveLocal();});
$('copy').addEventListener('click',async()=>{
 const p=pool.filter(x=>selected.has(x.keyword));
 if(!p.length){$('msg').textContent='還沒有勾選關鍵字';return}
 const L=['【好日籽 購物頁關鍵字】',`共 ${p.length} 組・合計月搜尋量 ${p.reduce((a,x)=>a+(x.vol||0),0).toLocaleString('zh-TW')}`];
 if(meeting.trim())L.push('','整體備註：'+meeting.trim());
 groups.forEach(g=>{const ks=p.filter(x=>x.group===g);if(!ks.length)return;L.push('','▸ '+g);ks.forEach(x=>L.push(`・${x.keyword}｜月搜 ${fmt(x.vol)}｜出價 ${bid(x.hi)}`+((notes[x.keyword]||'').trim()?'\n　備註：'+notes[x.keyword].trim():'')));});
 L.push('','資料：Google Ads 關鍵字規劃工具，台灣／繁體中文');
 try{await navigator.clipboard.writeText(L.join('\n'));$('msg').textContent='已複製，可以直接貼給 PM'}catch(e){$('msg').textContent='瀏覽器不允許複製，請再按一次'}
});
function showKw(kw){tab='all';nav();list();const el=document.querySelector(`[data-k="${CSS.escape(key(kw))}"]`);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');}}
$('lookForm').addEventListener('submit',async e=>{
 e.preventDefault();const kw=$('lookKw').value.trim().replace(/\s+/g,' ');$('lookResult').innerHTML='';
 if(!kw){$('lookStatus').textContent='請輸入一組關鍵字';return}
 const hit=pool.find(x=>key(x.keyword)===key(kw));
 if(hit){$('lookStatus').textContent='「'+hit.keyword+'」已經在「'+hit.group+'」裡。';showKw(hit.keyword);return}
 if(!online){$('lookStatus').textContent='請從客戶專區開啟這一頁，才能查詢新的關鍵字。';return}
 $('lookGo').disabled=true;$('lookStatus').textContent='正在向 Google Ads 查詢「'+kw+'」…';
 try{
  const d=await api('/research-keyword-lookup',{keyword:kw}),x=d.result||{};
  $('lookStatus').textContent='';
  $('lookResult').innerHTML=`<div class="lr"><h3>${esc(d.keyword)}</h3><div class="nums"><div>月搜尋量<strong>${fmt(x.vol)}</strong></div><div>頁首出價<strong>${bid(x.hi)}</strong></div><div>競爭<strong>${esc(x.comp||'尚未取得')}</strong></div></div>${x.vol==null?'<p class="note">Google Ads 沒有提供這個字的搜尋量，不代表是 0。</p>':''}<div class="add"><select id="addGroup" aria-label="加入分類"><option value="">選擇分類</option>${groups.map(g=>`<option>${esc(g)}</option>`).join('')}</select><button type="button" class="go" id="addBtn">加入</button></div></div>`;
  $('addBtn').onclick=async()=>{const g=$('addGroup').value;if(!g){$('lookStatus').textContent='請先選擇分類';return}
   $('addBtn').disabled=true;
   try{const r=await api('/research-candidates',{keyword:d.keyword,group:g});apply(r);render();$('lookResult').innerHTML='';$('lookKw').value='';$('lookStatus').textContent=r.exists?'「'+r.keyword+'」已經在清單裡。':'已加入「'+g+'」，可以直接勾選。';showKw(r.keyword||d.keyword);}
   catch(err){$('lookStatus').textContent=err.message+'，還沒有加入。';$('addBtn').disabled=false;}};
 }catch(err){$('lookStatus').textContent=err.message+'，沒有用估算數字代替。';}
 finally{$('lookGo').disabled=false;}
});
addEventListener('beforeunload',e=>{if(pending||timers.size){e.preventDefault();e.returnValue='';}});
(async()=>{
 const data=await fetch('data.json?v=20261221',{cache:'no-store'}).then(r=>r.json());
 pool=data.pool;groups=[...new Set(pool.map(x=>x.group))];
 if(token){try{apply(await api('/research-selection'));online=true;}catch(e){$('msg').textContent=e.message;}}
 if(!online){try{const s=JSON.parse(localStorage.getItem(LS)||'null');const o=s?null:JSON.parse(localStorage.getItem('teaseed-kw-v1')||'null');if(s){selected=new Set(s.selected||[]);notes=s.notes||{};meeting=s.meeting||'';}else if(o){selected=new Set(o.picked||[]);notes=o.notes||{};meeting=o.gnote||'';}$('gnote').value=meeting;}catch(e){}}
 render();
})();
}
