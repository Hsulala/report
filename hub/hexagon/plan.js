(function(){
 var P=window.PLANS,S=window.SERVICES,box=document.getElementById("plan-opts"),det=document.getElementById("plan-detail");if(!box)return;
 function f(n){return Number(n).toLocaleString("en-US")}
 function money(n){return typeof n==="string"?"已包含":n==null?"待定":"NT$ "+f(n)}
 function calc(p){
  var sum=0,pend=false;S.forEach(function(s){var v=p.items[s.id];if(v===undefined||typeof v==="string")return;if(v==null)pend=true;else sum+=v});
  var ls=0;S.forEach(function(s){var v=p.items[s.id];if(v===undefined||v==null||typeof v==="string")return;ls+=(p.list&&p.list[s.id])||v});
  return {t:sum,pend:pend,l:ls};
 }
 function mm(n,pend){return "NT$ "+f(n)+(pend?"＋網站":"")}
 box.innerHTML=P.map(function(p){
  var c=calc(p),t=c.t,per=Math.round(t/p.periods),avg=Math.round(t/p.months);
  return '<label class="plan"><input type="radio" name="plan" value="'+p.id+'"><span class="plan-in"><b class="plan-t">'+p.label+'</b>'+
  '<span class="plan-per"><small>每期付款</small><em>'+mm(per,c.pend)+'</em><small>共 '+p.periods+' 期，零利率</small></span>'+
  '<span class="plan-rows">'+S.filter(function(s){return p.items[s.id]!==undefined}).map(function(s){return '<span>'+s.label+'<b>'+((p.list&&p.list[s.id])?'<s>'+money(p.list[s.id])+'</s> ':'')+money(p.items[s.id])+'</b></span>'}).join("")+(c.l>c.t?'<span class="plan-save">單購合計<b><s>'+mm(c.l,c.pend)+'</s></b></span>':'')+
  '<span class="plan-sum">'+(c.l>c.t?'方案價（合約總價）':'合約總價')+'<b>'+mm(t,c.pend)+'</b></span>'+(c.l>c.t?'<span class="plan-save">組合省下<b>NT$ '+f(c.l-c.t)+'</b></span>':'')+
  '<span>服務期間<b>'+p.months+' 個月</b></span><span>付款期數<b>'+p.periods+' 期</b></span><span>平均每月投入<b>'+mm(avg,c.pend)+'</b></span>'+(p.articles==null?'':'<span>文章總量<b>'+p.articles+' 篇</b></span>')+'</span></span></label>';
 }).join("");
 function show(id){
  var p=P.filter(function(x){return x.id===id})[0],L=[];
  L.push("網站製作與上線（已包含在方案價內）");
  if(p.items.local!==undefined)L.push("地標（Google 商家）：內容擴充、每月四則貼文、評論回覆");
  if(p.items.ig!==undefined)L.push("社群（Instagram）：每週發布貼文");
  if(p.items.seo!==undefined)L.push("SEO 與 AI 搜尋：網站正式上線後陸續發布專欄文章，共 "+p.articles+" 篇");
  (p.bonus||[]).forEach(function(b){L.push("加贈："+b)});
  L.push("付款：分 "+p.periods+" 期零利率；平均每月投入是按服務期間攤算的比較金額，不是付款方式");
  det.innerHTML='<h3>'+p.label+'：服務 '+p.months+' 個月</h3><ul class="list">'+L.map(function(x){return '<li>'+x+'</li>'}).join("")+'</ul>';
 }
 box.addEventListener("change",function(e){if(e.target.name==="plan")show(e.target.value)});
 det.innerHTML='<p class="small">選擇一個方案，查看服務內容與付款方式。</p>';
})();
