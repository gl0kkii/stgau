'use strict';
// Each visit owns its animations and callbacks, including delayed demo steps.
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const ease='cubic-bezier(.16,1,.3,1)', glide='cubic-bezier(.65,0,.35,1)';
const $demo=$('.demo');
let jobs=[],timers=new Set(),demoStep=0;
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
function cancelScene(){
 jobs.forEach(a=>a.cancel());jobs=[];
 timers.forEach(clearTimeout);timers.clear();
 $$('.leaving').forEach(el=>el.classList.remove('leaving'));
}
const appear=[{opacity:0},{opacity:1}];
const rise=[{transform:'translateY(38px)',opacity:0},{transform:'translateY(0)',opacity:1}];
const reveal=[{clipPath:'inset(0 0 100% 0)',transform:'translateY(62px)'},{clipPath:'inset(0 0 0% 0)',transform:'translateY(0)'}];
const draw=[{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}];
const at=el=>parseFloat(el.style.getPropertyValue('--at'))||0;

function enter(s,index,old){
 if(s===$demo)startDemo();
 if(motion.matches)return;
 if(old){
  old.classList.add('leaving');
  later(()=>old.classList.remove('leaving'),530);
  play(old,[{opacity:1},{opacity:0}],540,0,'ease-out');
 }
 play(s,appear,460,0,'ease-in-out');
 play($('h2',s),reveal,620,35);
 play($('.sheet,.frame',s),[{transform:'translateY(25px)'},{transform:'none'}],720);
 const groups=$$('.portraits figure,.sheet h3,.sheet>p,.sheet>small,.example>*,.economics>div,.journey>div,.map,.lead,tbody tr,.model article,.distribution article,.interview li,.qr,.copy,.phone,.persona',s);
 groups.forEach((el,i)=>{
  const frames=el.matches('.portraits figure,.persona,.map')?
   [{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}]:
   el.matches('.phone')?appear:rise;
  play(el,frames,640,100+i*85);
 });
 if(old){
  const n=slides.indexOf(old), gap=514/(slides.length-1);
  const marker=$('footer i',s);
  marker.style.setProperty('--from',n*gap+'px');
  marker.style.setProperty('--frac',n/(slides.length-1)*100+'%');
  marker.classList.remove('moving');
  void marker.offsetWidth;
  marker.classList.add('moving');
 }
 play($('.travel',s),draw,1600,0,'linear');
 play($('.cover-lines use',s),appear,350,1370);
 play($('h1',s),rise,750,140);
 play($('#trip .route',s),draw,1250,350,glide);
 play($('#trip use',s),appear,420,1300);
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
