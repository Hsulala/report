(function(){
var deck=document.getElementById('deck');
var slides=[].slice.call(deck.querySelectorAll('.slide'));
var total=slides.length,cur=0;
var mq=window.matchMedia('(max-width:820px)');
var ringFg=document.getElementById('ringFg'),pageNo=document.getElementById('pageNo');
var C=2*Math.PI*23;ringFg.style.strokeDasharray=C;
var menu=document.getElementById('menu'),ringBtn=document.getElementById('ringBtn'),toc=document.getElementById('toc');
slides.forEach(function(s,i){
  [].forEach.call(s.querySelectorAll('.rv'),function(el,j){el.style.setProperty('--i',j)});
  var li=document.createElement('li'),b=document.createElement('button');
  b.textContent=(i+1)+'　'+s.getAttribute('data-title');
  b.onclick=function(){go(i);toggleMenu(false)};
  li.appendChild(b);toc.appendChild(li);
});
function setProgress(i){
  cur=i;pageNo.textContent=i+1;
  ringFg.style.strokeDashoffset=C*(1-(i+1)/total);
  [].forEach.call(toc.querySelectorAll('button'),function(b,k){b.classList.toggle('cur',k===i)});
}
function go(i,fromHash){
  i=Math.max(0,Math.min(total-1,i));
  if(mq.matches){slides[i].scrollIntoView({behavior:'smooth',block:'start'});setProgress(i);return}
  slides.forEach(function(s,k){s.classList.toggle('active',k===i)});
  slides[i].querySelector('.inner').scrollTop=0;
  setProgress(i);
  if(!fromHash)history.replaceState(null,'','#slide-'+(i+1));
}
function toggleMenu(open){
  var o=open===undefined?menu.hidden:open;
  menu.hidden=!o;ringBtn.setAttribute('aria-expanded',o);
}
ringBtn.onclick=function(){toggleMenu()};
document.getElementById('prevBtn').onclick=function(){go(cur-1)};
document.getElementById('nextBtn').onclick=function(){go(cur+1)};
document.addEventListener('click',function(e){if(!menu.hidden&&!e.target.closest('.prog'))toggleMenu(false)});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){toggleMenu(false);return}
  if(mq.matches)return;
  var t=e.target;
  if(t.closest&&t.closest('[role=tablist]')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
    var bs=[].slice.call(t.closest('[role=tablist]').querySelectorAll('button')),k=bs.indexOf(t);
    if(k>-1){var n=bs[(k+(e.key==='ArrowRight'?1:-1)+bs.length)%bs.length];n.focus();n.click();e.preventDefault();return}
  }
  if(t.matches&&t.matches('input[type=radio]')&&/Arrow/.test(e.key))return;
  var inner=slides[cur].querySelector('.inner');
  var atEnd=inner.scrollTop+inner.clientHeight>=inner.scrollHeight-4,atTop=inner.scrollTop<=2;
  if(e.key==='ArrowRight'||(e.key==='ArrowDown'&&atEnd)||(e.key==='PageDown'&&atEnd)){go(cur+1);e.preventDefault()}
  else if(e.key==='ArrowLeft'||(e.key==='ArrowUp'&&atTop)||(e.key==='PageUp'&&atTop)){go(cur-1);e.preventDefault()}
  else if(e.key==='Home'){go(0)}else if(e.key==='End'){go(total-1)}
});
var lock=false;
deck.addEventListener('wheel',function(e){
  if(mq.matches||lock)return;
  var inner=slides[cur].querySelector('.inner');
  var atEnd=inner.scrollTop+inner.clientHeight>=inner.scrollHeight-4,atTop=inner.scrollTop<=2;
  if(Math.abs(e.deltaY)<30)return;
  if(e.deltaY>0&&atEnd&&cur<total-1){lock=true;go(cur+1);setTimeout(function(){lock=false},800)}
  else if(e.deltaY<0&&atTop&&cur>0){lock=true;go(cur-1);setTimeout(function(){lock=false},800)}
},{passive:true});
// tabs
[].forEach.call(document.querySelectorAll('[data-tabs]'),function(g){
  var name=g.getAttribute('data-tabs');
  [].forEach.call(g.querySelectorAll('button'),function(b){
    b.onclick=function(){
      [].forEach.call(g.querySelectorAll('button'),function(x){x.setAttribute('aria-selected',x===b)});
      if(name==='pyr'){
        [].forEach.call(document.querySelectorAll('.cnt'),function(c){c.textContent=c.getAttribute('data-'+b.getAttribute('data-k'));c.classList.add('bump');setTimeout(function(){c.classList.remove('bump')},300)});
        return;
      }
      var sec=g.closest('.slide');
      [].forEach.call(sec.querySelectorAll('.panel'),function(p){p.hidden=p.getAttribute('data-p')!==name+'-'+b.getAttribute('data-k')});
    };
  });
});
// plan single choice
var radios=[].slice.call(document.querySelectorAll('input[name=plan]'));
radios.forEach(function(r){r.addEventListener('change',function(){
  [].forEach.call(document.querySelectorAll('[data-d]'),function(d){d.hidden=d.getAttribute('data-d')!==r.value});
})});
// mobile reveal / progress
var io=new IntersectionObserver(function(es){es.forEach(function(en){
  if(en.isIntersecting){en.target.classList.add('shown');if(mq.matches)setProgress(slides.indexOf(en.target))}
})},{threshold:.25});
slides.forEach(function(s){io.observe(s)});
function init(){
  var m=/slide-(\d+)/.exec(location.hash),i=m?+m[1]-1:0;
  if(mq.matches){slides.forEach(function(s){s.classList.add('active')});setProgress(i);if(m)slides[i].scrollIntoView()}
  else go(i,true);
}
mq.addEventListener&&mq.addEventListener('change',function(){location.reload()});
window.addEventListener('hashchange',function(){var m=/slide-(\d+)/.exec(location.hash);if(m&&!mq.matches)go(+m[1]-1,true)});
init();
})();
