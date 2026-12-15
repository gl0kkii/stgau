'use strict';
const deck=$('#deck'),overview=$('#overview'),controls=$('#controls');
let current=-1, idleTimer, touch=null;
function fit(){
 deck.style.setProperty('--scale',Math.min(innerWidth/1920,innerHeight/1080));
}
function hashIndex(){
 const match=location.hash.match(/^#slide-(\d+)$/);
 return match?Math.max(0,Math.min(slides.length-1,Number(match[1])-1)):0;
}
function go(n,replay=false){
 if(overview.open)overview.close();
 if(n<0||n>=slides.length||(current===n&&!replay))return;
 cancelScene();
 const prev=slides[current],next=slides[n];
 if(prev){
  prev.classList.remove('active');
  prev.inert=true;
 }
 current=n;
 next.inert=false;
 next.classList.add('active');
 document.title=num(n+1)+' · '+next.dataset.title+' — Навигатор СтГАУ';
 if(location.hash!=='#'+next.id)history.replaceState(null,'','#'+next.id);
 $('[data-action=prev]').disabled=!n;
 $('[data-action=next]').disabled=n===slides.length-1;
 enter(next,n,prev!==next?prev:null);
}
function wake(){
 clearTimeout(idleTimer);
 document.body.classList.remove('idle');
 idleTimer=setTimeout(()=>{if(!overview.open)document.body.classList.add('idle')},2450);
}
function toggleOverview(){
 if(overview.open){overview.close();return}
 wake();
 const choices=$$('#thumbs button');
 choices.forEach((el,i)=>el.setAttribute('aria-current',String(i===current)));
 overview.showModal();
 choices[current].focus({preventScroll:true});
 choices[current].scrollIntoView({block:'nearest'});
}
async function fullscreen(){
 try{
  if(document.fullscreenElement||document.webkitFullscreenElement)
   await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else{
   const root=document.documentElement;
   await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  }
 }catch{wake()}
}
const actions={prev:()=>go(current-1),next:()=>go(current+1),replay:()=>go(current,true),full:fullscreen,overview:toggleOverview};
slides.forEach((s,i)=>{
 s.inert=true;
 const b=document.createElement('button');
 b.textContent=num(i+1)+'  '+s.dataset.title;
 b.style.setProperty('--preview',`url("assets/preview/${num(i+1)}.jpg?v=3")`);
 b.onclick=()=>go(i);
 $('#thumbs').append(b);
});
$('#overview button').onclick=toggleOverview;
overview.onclose=wake;
$$('#controls button').forEach(el=>el.onclick=()=>{
 el.blur();
 actions[el.dataset.action]();
});
$('#restart').onclick=()=>{
 if(!motion.matches)return actions.replay();
 cancelScene();startDemo(0,true);
};
$$('.screen button').forEach((el,i)=>el.onclick=()=>{
 cancelScene();
 startDemo([5,6,demoStep===10?0:8][i],true);
});
$('.screen>img').onclick=()=>{if(demoStep===0){cancelScene();startDemo(1,true)}};
const partners=$('.partners');
function selectRole(index){
 partners.classList.toggle('engaged',index>=0);
 ['.roles button','.edge'].forEach(sel=>$$(sel,partners).forEach((el,i)=>{
  el.classList.toggle('selected',i===index);
  if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(i===index));
 }));
}
$$('.roles button').forEach((b,i)=>{
 b.onclick=()=>selectRole(b.classList.contains('selected')?-1:i);
});
partners.onclick=e=>{if(!e.target.closest('button'))selectRole(-1)};
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const key=e.key.toLowerCase(),code=e.code;
 if(code==='KeyG'&&!e.repeat){e.preventDefault();toggleOverview();return}
 if(overview.open){
  const choices=$$('#thumbs button'),i=choices.indexOf(document.activeElement);
  const cols=getComputedStyle($('#thumbs')).gridTemplateColumns.split(' ').length;
  const by={arrowleft:-1,arrowright:1,arrowdown:cols,arrowup:-cols}[key];
  if(by){e.preventDefault();choices[Math.max(0,Math.min(16,i+by))].focus()}
  return;
 }
 if(key==='escape'){
  if(document.fullscreenElement||document.webkitFullscreenElement)fullscreen();
  return;
 }
 const act=({arrowright:actions.next,arrowleft:actions.prev,' ':actions.next,home:()=>go(0),end:()=>go(16),f:actions.full,r:actions.replay,g:toggleOverview})[key]||
 ({KeyR:actions.replay,KeyF:actions.full,KeyG:toggleOverview,Space:actions.next})[code];
 if(act){
  e.preventDefault();
  if(!e.repeat||key.startsWith('arrow'))act();
 }
});
addEventListener('touchstart',e=>{
 touch=!overview.open&&e.touches.length===1?e.touches[0]:null;
 wake();
},{passive:true});
addEventListener('touchend',e=>{
 if(!touch)return;
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5)go(current+(dx<0?1:-1));
 touch=null;
},{passive:true});
addEventListener('touchcancel',()=>touch=null);
addEventListener('pointermove',wake);
addEventListener('pointerdown',wake);
addEventListener('hashchange',()=>go(hashIndex()));
addEventListener('resize',fit);
addEventListener('beforeprint',()=>{cancelScene();startDemo(10)});
addEventListener('afterprint',actions.replay);
motion.addEventListener('change',actions.replay);
fit();
go(hashIndex());
document.body.classList.add('idle');
