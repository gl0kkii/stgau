'use strict';
// Each visit owns its animations and callbacks, including delayed demo steps.
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const ease='cubic-bezier(.16,1,.3,1)', glide='cubic-bezier(.65,0,.35,1)';
const $demo=slides[14], bridge=$('#bridge');
let jobs=[],frames=new Set(),timers=new Set(),demoStep=0;
function play(el,keys,duration,delay=0,easing=ease){
 if(!el||motion.matches)return;
 const anim=el.animate(keys,{duration,delay,easing,fill:'backwards'});
 jobs.push(anim);
 return anim;
}
function later(fn,ms){
 const id=setTimeout(()=>{timers.delete(id);fn()},ms);
 timers.add(id);
}
function tick(fn){
 const id=requestAnimationFrame(t=>{frames.delete(id);fn(t)});
 frames.add(id);
}
function tween(ms,fn){
 const start=performance.now();
 function step(t){
  const progress=Math.max(0,Math.min(1,(t-start)/ms));
  fn(progress);
  if(progress<1)tick(step);
 }
 tick(step);
}
function cancelScene(){
 bridge.style.visibility='hidden';
 jobs.forEach(a=>a.cancel());jobs=[];
 timers.forEach(clearTimeout);timers.clear();
 frames.forEach(cancelAnimationFrame);frames.clear();
 $$('.leaving').forEach(el=>el.classList.remove('leaving'));
 $$('.morph').forEach(el=>el.remove());
 $$('[data-count]').forEach(el=>el.textContent=el.dataset.count);
 $$('.engaged,.selected').forEach(el=>el.classList.remove('engaged','selected'));
}
const appear=[{opacity:0},{opacity:1}];
const rise=[{transform:'translateY(38px)',opacity:0},{transform:'translateY(0)',opacity:1}];
const reveal=[{clipPath:'inset(0 0 100% 0)',transform:'translateY(62px)'},{clipPath:'inset(0 0 0% 0)',transform:'translateY(0)'}];
const draw=[{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}];
const at=el=>parseFloat(el.style.getPropertyValue('--at'))||0;
function count(el,i){
 const end=Number(el.dataset.count);
 el.textContent='0';
 later(()=>tween(1150,p=>el.textContent=Math.round(end*(1-(1-p)**3))),180+i*110);
}
// Resample corridor paths into the same number of points as the straight route.
function straighten(old,s){
 const svg=$('.art',s);
 $$('.branch',old).forEach((el,j)=>{
  const length=el.getTotalLength(), samples=Array.from({length:92},(_,i)=>el.getPointAtLength(length*i/91));
  const trace=document.createElementNS(svg.namespaceURI,'path');
  trace.setAttribute('class','route morph');svg.append(trace);
  tween(760,t=>{
   const k=t*t*(3-2*t);
   trace.setAttribute('d','M'+samples.map(({x,y},i)=>[x*(1-k)+(i*1920/91)*k,y*(1-k)+601*k]).join(' '));
   trace.style.opacity=(1-k*.7)/(1+j*.35);
   if(t===1)trace.remove();
  });
 });
}
// The route keeps the same drawing surface across the matched cuts.
function connect(old,s){
 const source=$('.route',old), dest=$('.route',s), line=$('path',bridge);
 const sample=el=>{
  const len=el.getTotalLength(), m=bridge.getScreenCTM().inverse().multiply(el.getScreenCTM());
  return Array.from({length:128},(_,i)=>el.getPointAtLength(i*len/127).matrixTransform(m));
 };
 const a=sample(source), b=sample(dest);
 play(dest,[{opacity:0},{opacity:0}],670);
 play(source,[{opacity:0},{opacity:0}],690);
 bridge.style.visibility='visible';
 tween(680,t=>{
  const k=t*t*(3-2*t);
  line.setAttribute('d','M'+a.map((p,i)=>[p.x+(b[i].x-p.x)*k,p.y+(b[i].y-p.y)*k]).join(' '));
  line.style.opacity=1-.6*Math.sin(Math.PI*t);
  if(t===1)bridge.style.visibility='hidden';
 });
}
function enter(s,index,old){
 if(index===14)startDemo();
 if(motion.matches)return;
 const forward=!old||slides.indexOf(old)<index;
 if(old){
  old.classList.add('leaving');
  later(()=>old.classList.remove('leaving'),770);
  // Clear the previous typography before exposing the next title.
  $$(':scope > :not(.city,.hall,.grid,.art,header)',old).forEach(el=>{
   play(el,[{opacity:1},{opacity:0,offset:.24},{opacity:0}],810,0,'linear');
  });
  play($('.city,.hall',old),[{}, {transform:forward?'scale(1.075)':'scale(.95)'}],810,0,glide);
  play($('.page',old),[{opacity:1},{opacity:0,offset:.24},{opacity:0}],810,0,'linear');
  if([7,10,13].includes(index)&&forward){
   play(s,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],760,0,glide);
  }else play(s,appear,old===slides[2]?400:620,0,'ease-in-out');
  play($('.page i',s),[{transform:'scaleX(.65)',transformOrigin:'left'},{transform:'none',transformOrigin:'left'}],660);
 }
 const linked=old&&slides.indexOf(old)===index-1&&[1,4,16].includes(index);
 if(linked)connect(old,s);
 const first=index===0, morph=index===3&&old===slides[2];
 if(morph)straighten(old,s);
 if(!old)play($('header',s),appear,590,first?430:0);
 const city=$('.city,.hall',s);
 if(city) play(city,[{transform:'scale('+(first?'.91':'1.09')+')',opacity:0},{}],first?2000:1500,0,'cubic-bezier(.2,.68,.26,1)');
 if(!first)play($('.grid',s),appear,1150);
 if(first)play($('.grid',s),[{opacity:0},{opacity:1,offset:.34},{opacity:.69}],1620,0,'ease-out');
 const heading=$('h1,h2',s);
 const lines=heading.children.length?[...heading.children]:[heading];
 lines.forEach((el,i)=>play(el,reveal,820,(first?420:morph?490:150)+i*130));
 $$('.copy>p,section.active>p,section.active>strong,.credit,footer,.links,.note,.topic,.compass,.big,.hub,#restart',s)
  .forEach((el,i)=>play(el,el.matches('footer,.credit,.compass')?appear:rise,720,(first?980:400)+i*85));
 $$('.art .route,.art .stem,.art .chevrons',s).filter(el=>!el.classList.contains('morph')).forEach(el=>{
  if((linked&&el===$('.route',s))||index===8)return;
  const time=parseFloat(el.style.getPropertyValue('--time'))||1100;
  play(el,draw,time,morph?480:at(el),first||index===11?'cubic-bezier(.35,.05,.58,1)':'cubic-bezier(.36,.1,.3,1)');
 });
 $$('.dot,.stop,.piece,.question',s).forEach(el=>play(el,[{opacity:0,transform:'scale(.64) translateY(28px)'},{opacity:1,transform:'none'}],600,at(el)+(morph?300:0)));
 $$('.stagger',s).forEach((group,g)=>{
  [...group.children].forEach((el,i)=>{
   const delay=320+i*([3,4,8,11].includes(index)?245:160)+g*230+(morph?320:0);
   play(el,index===8||index===13?[{opacity:0,transform:'translateX(54px)'},{opacity:1,transform:'none'}]:rise,680,delay);
   if(index===9)play(el,[{color:'#67d5ff'},{}],650,delay+250);
   if(index===10)play($('.icon,i',el),[{transform:'scale(.5) rotate(-45deg)',opacity:0},{transform:'none',opacity:1}],540,delay+120);
  });
 });
 switch(index){
 case 0:
  play($('.target',s),appear,360,1380);
  play($('.pin',s),[{transform:'translateY(-46px) scale(.8)',opacity:0},{transform:'none',opacity:1}],610,1330);
  play($('.pulse',s),[{transform:'scale(.2)',opacity:1},{transform:'scale(2.35)',opacity:0}],790,1480);
  break;
 case 1:
  play($('figure',s),[{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0%)'}],950,20,glide);
  play($('figure img',s),[{transform:'scale(1.14) translateX(4%)'},{transform:'none'}],1800);
  break;
 case 2:
  $$('.schedule',s).forEach((el,i)=>play(el,rise,610,530+i*350));break;
 case 6:
  play(heading,[{letterSpacing:'.012em',filter:'blur(4px)'},{letterSpacing:'-.041em',filter:'blur(0px)'}],890,150);break;
 case 7:
  $$('[data-count]',s).forEach(count);
  $$('.metrics>div',s).forEach((el,i)=>play(el,rise,700,140+i*120));break;
 case 8:
  play($('.route',s),[{strokeDasharray:'1 1',strokeDashoffset:-1},{strokeDasharray:'1 1',strokeDashoffset:0}],1220,145);break;
 case 9:
  $$('.devices .phone',s).forEach((el,i)=>play(el,[{opacity:0,transform:'translate3d(35px,250px,-850px) rotateY(-27deg) rotateZ(9deg)'},{}],1400,140+i*225));break;
 case 10:
  $$('.comparison h3',s).forEach((el,i)=>play(el,reveal,660,165+i*260));break;
 case 11:
  $$('.track,.dates',s).forEach(el=>play(el,[{transform:'translateX(340px)'},{transform:'translateX(0)'}],1620,0,'cubic-bezier(.22,.7,.25,1)'));break;
 case 14:
  play($('.interactive',s),rise,750,50);break;
 case 16:
  play($('.qr',s),appear,500,900);break;
 }
}
const demoTimes=[730,420,145,145,420,830,340,750,730,1050];
function startDemo(from=0,manual=false){
 const field=$('.query',$demo),result=$('.match',$demo),card=$('.card',$demo);
 const steps=$$('li',$demo);
 const reduced=motion.matches;
 demoStep=reduced&&!manual?10:from;
 function step(){
  const n=demoStep;
  field.classList.toggle('shown',n>=1&&n<5);
  $('span',field).textContent='415'.slice(0,Math.max(0,n-1));
  result.classList.toggle('shown',n>=5&&n<7);
  result.classList.toggle('choosing',n===6);
  card.classList.toggle('shown',n>=7);
  steps.forEach((el,i)=>el.classList.toggle('done',n>=[0,1,6,7][i]));
  $('.levels',$demo).style.visibility=n>=8?'visible':'hidden';
  $('.inside',$demo).style.visibility=n>=9?'visible':'hidden';
  $('.floor-info',$demo).style.visibility=n>=10?'visible':'hidden';
  $('.floor4',$demo).classList.toggle('highlight',n>=9);
  if(n===8)$$('.level',$demo).forEach(el=>play(el,[{opacity:0,transform:'translateY(87px) scale(.83)'},{}],740,at(el)));
  if(n===9){
   play($('.floor4>g',$demo),[{opacity:.45,filter:'grayscale(.8)'},{opacity:1,filter:'grayscale(0)'}],400);
   play($('.room-path',$demo),draw,830,120,glide);
   play($('.inside use',$demo),appear,330,680);
  }
  if(n===10)play($('.floor-info',$demo),rise,600);
  if(n<10)later(()=>{demoStep++;step()},demoTimes[n]);
 }
 step();
}
