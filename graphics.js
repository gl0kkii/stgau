'use strict';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const slides = $$('section');
const num = n => String(n).padStart(2, '0');
const icons = {
  search:'M18 18l6 6M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',
  building:'M4 24V4h14v20m0-14h6v14H3M9 9h.5m4 0h.5M9 14h.5m4 0h.5M10 24v-5h3v5',
  food:'M4 3v7q0 3 4 3t4-3V3M8 3v22M23 3q-6 2-6 14h6m0-14v22',
  map:'M3 6l7-3 8 3 7-3v19l-7 3-8-3-7 3ZM10 3v19M18 6v19',
  server:'M3 4h22v8H3ZM3 16h22v8H3ZM7 8h1m-1 12h1m9-12h4m-4 12h4',
  database:'M4 7a10 4 0 1 1 20 0 10 4 0 1 1-20 0ZM4 7v14a10 4 0 0 0 20 0V7M4 14a10 4 0 0 0 20 0',
  users:'M2 24a8 7 0 0 1 16 0M10 4a5 5 0 1 0 .1 0M18 4a5 5 0 0 1 0 10m2 3q6 1 6 7',
  qr:'M3 3h8v8H3ZM17 3h8v8h-8ZM3 17h8v8H3ZM17 17h3v3h5v5M17 25h2M25 16v.5',
  left:'M23 14H5m9-9-9 9 9 9',right:'M5 14h18m-9-9 9 9-9 9',
  out:'M6 22 22 6M7 6h15v15',close:'M5 5l18 18M5 23 23 5',
  grid:'M4 4h7v7H4ZM17 4h7v7h-7ZM4 17h7v7H4ZM17 17h7v7h-7Z',
  full:'M4 10V4h6m8 0h6v6m0 8v6h-6m-8 0H4v-6',
  replay:'M4 12a10 10 0 1 1 1.5 8M4 5v8h8',
  check:'M5 14l6 6L23 7',
  plane:'M3 13 25 4 20 24 12 18 8 21 9 16 21 7 10 15Z'
};
const icon = name => `<svg viewBox="0 0 28 28" class="icon" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const use=(id,x,y,w,h=w)=>`<use href="#${id}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const path=(d,c='route',delay=0,dur=1000)=>`<path class="${c}" d="${d}" pathLength="1" style="--at:${delay}ms;--time:${dur}ms"/>`;
const node=(x,y,t=0,r=12)=>`<g class="dot" style="--at:${t}ms"><circle cx="${x}" cy="${y}" r="${r+12}" fill="#007aff" opacity=".19"/><circle cx="${x}" cy="${y}" r="${r}" fill="#147eff" stroke="white" stroke-width="4"/></g>`;
const ring=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="#508ecb" stroke-opacity=".4" fill="none"/>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const plate=(x,y,w,active=false,h=14)=>`<g transform="translate(${x} ${y}) scale(${w/400})">
 <path d="M-200 0v${h}l200 90 200-90V0" fill="${active?'#004bd8':'#102035'}" stroke="${active?'#418fff':'#3e5b7f'}" stroke-width="2"/>
 <path d="M0 0V${90+h}l200-90V0" fill="#060911" opacity=".32"/>
 <path d="M-200 0 0-90 200 0 0 90Z" fill="${active?'url(#ice)':'url(#metal)'}" stroke="${active?'#a1f2ff':'#6990bb'}" stroke-width="2"/>
 <path d="M-182 0 0-82 182 0 0 82Z" fill="none" stroke="#92dfff" opacity=".42"/>
 </g>`;
const heroPath='M852 878 1085 707Q1106 692 1133 703L1299 772Q1326 783 1347 767L1565 607Q1587 591 1561 580L1420 522Q1393 511 1414 496L1527 413';
const heroArt=()=>`
 <g class="trail">${path(heroPath,'route',230,1450)}</g>
 ${node(852,878,160,20)}
 <g class="target">
 <ellipse cx="1527" cy="413" rx="78" ry="40" fill="#007aff" fill-opacity=".26" stroke="#5ec7ff" stroke-width="2"/>
 <ellipse class="pulse" cx="1527" cy="413" rx="66" ry="33" stroke="#67dcff" fill="none" stroke-width="5"/>
 <ellipse cx="1527" cy="413" rx="37" ry="19" fill="#0487ff" stroke="white" stroke-width="4"/>
 <g class="pin">${use('pin',1457,221,140,177)}</g>
 </g>`;
const maze=()=>[
 'M1040 817v-88q0-24 24-24h95q25 0 25-25V475q0-25 25-25h196q25 0 25-25V245h323',
 'M1184 620h359q25 0 25 25v168q0 25 25 25h150V436h-98V350h-215',
 'M1324 620v163h122V497h124v-80h-256V252h-130v98H998',
 'M1568 712h-58V544h170v-95h-67V213h-79',
 'M1184 536h-100v-96h-65v179h87v181h166v80h195'
 ].map((d,i)=>path(d,'route branch',120*i,1450)).join('')+
 [[1040,817],[1743,838],[1184,350],[1613,245],[1446,620]].map(([x,y],i)=>`<g class="question" style="--at:${700+i*130}ms"><circle cx="${x}" cy="${y}" r="32" fill="#10284b" stroke="#369fff" stroke-width="2"/><text x="${x}" y="${y+13}" font-size="39" font-weight="600" fill="white" text-anchor="middle">?</text></g>`).join('');
const stageIcon=(x,name,i)=>`<g class="piece" style="--at:${260*i}ms">
 ${plate(x,540,370)}${plate(x,503,370,true)}
 <g transform="translate(${x-86},330) skewY(-12)">
 <rect width="172" height="155" rx="25" fill="#0f223f" stroke="#73b9ff" stroke-width="3"/>
 <svg x="38" y="28" width="96" height="96" viewBox="0 0 28 28" fill="none" stroke="#eaf7ff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg></g></g>`;
const pipeline=()=>path('M0 523H1920','route',200,1250)+
 repeat(2,i=>`<g class="flow" transform="translate(${673+565*i} 523)">${path('M-16 -19 4 0-16 19M5-19 25 0 5 19','chevrons',450+i*300,500)}</g>`)+['database','search','check'].map((name,i)=>stageIcon(395+i*565,name,i)).join('');
const people=()=>`
 ${ring(960,600,243)}${ring(960,600,218)}${ring(960,600,192)}
 <circle cx="960" cy="600" r="217" stroke="#5fc4ff" stroke-opacity=".55" fill="none" stroke-width="9" stroke-dasharray="1 13.2"/>
 ${['M768 600H700Q670 600 655 576L600 484Q587 460 559 460H151','M1152 600H1210Q1240 600 1254 574L1307 464Q1321 440 1347 440H1767','M1152 600H1210Q1240 600 1254 626L1307 734Q1321 760 1347 760H1767'].map((d,i)=>`<g class="edge">${path(d,'route',i*180,850)}${node(i?1767:151,[460,440,760][i],700+i*180,8)}</g>`).join('')}`;
const tasks=()=>path('M0 912H735Q810 912 810 837V232','route',180,1220)+
 repeat(4,i=>`<g class="stop" style="--at:${i*225+200}ms"><circle cx="810" cy="${232+205*i}" r="41" fill="#091627" stroke="#288fff" stroke-width="3"/><text x="810" y="${243+205*i}" font-weight="580" font-size="31" text-anchor="middle" fill="#fff">0${i+1}</text></g>`);
const road=()=>`<g class="track">${path('M-200 742H308Q340 742 360 720L435 637Q455 615 487 615H977Q1010 615 1030 593L1098 517Q1118 495 1150 495H2150','route',90,1560)}
 ${[742,615,615,495,495].map((y,i)=>{
 const x=150+i*342;
 return path(`M${x} ${y}v${i%2?70:-65}`,'stem',350+240*i,420)+node(x,y,300+240*i,15)
 }).join('')}</g>`;
const network=()=>['M960 526 737 425Q706 411 673 411H148','M960 673 737 774Q706 788 673 788H148','M960 526 1183 425Q1214 411 1247 411H1772','M960 673 1183 774Q1214 788 1247 788H1772'].map((d,i)=>path(d,'route',250+i*125,900)+node(i<2?148:1772,i%2?788:411,900+i*120,9)).join('')+
 repeat(4,i=>`<g class="piece" style="--at:${i*130}ms">${plate(960,706-i*76,470,i===2,25)}</g>`)+
 `<g transform="translate(960 478) scale(1 .46) rotate(45)" class="piece" style="--at:570ms">${use('mark',-90,-90,180)}</g>`;
const floors=()=>`<g class="levels">
 ${repeat(6,k=>{
 const i=[0,1,2,4,5,3][k];
 const y=715-i*88;
 return `<g class="level floor${i+1}" style="--at:${75*i}ms">
 ${plate(1495,y,520,i===3)}
 <text x="1810" y="${y+10}" fill="${i===3?'#70daff':'#9eacbf'}" text-anchor="middle" font-size="${i===3?42:25}" font-weight="600">${i+1}</text>
 ${i===3?`<g class="inside">${path('M1338 454l111-50 118 53 73-33','room-path',0,960)}
 <circle cx="1338" cy="454" r="8" fill="white"/>${use('pin',1611,355,58,73)}</g>`:''}</g>`
 })}</g>`;
const routes=[
 heroArt,
 ()=>path('M0 862H634Q654 862 669 847L785 731Q800 716 822 716H1120','route',100,1250)+node(923,716,1000),
 maze,
 ()=>path('M-20 601H1940','route',0,1150)+[390,960,1530].map((x,i)=>node(x,601,220+i*315,16)).join(''),
 pipeline, people,
 ()=>path('M1035 1100 1351 889Q1370 876 1400 876H1675Q1695 876 1666 865L1532 822','route',450,1100)+node(1532,822,1450,9),
 ()=>path('M140 647H1780','route',120,1150)+node(140,647,100,8)+node(1780,647,1180,8),
 tasks,
 ()=>path('M760 1110 1350 455Q1395 405 1460 405H1950','route',200,1100),
 ()=>path('M960 0V915','route',80,800)+node(960,350,380),
 road,network,
 ()=>repeat(4,i=>path(`M825 ${385+i*149}h115m-16-16 16 16-16 16`,'route',180+i*160,580)),
 floors,
 ()=>path('M-20 603H195C350 603 334 481 232 529S253 707 404 630 503 478 413 514 406 687 522 646 746 475 597 508 616 676 801 610Q834 598 918 598H1740','route',140,1520)+node(1740,598,1470,17),
 ()=>path('M680 1090 965 805Q985 785 985 758V651Q985 620 1007 598L1040 565Q1064 541 1095 541H1235','route',100,1150)+node(1144,541,1090,17)
];
slides.forEach((s,i)=>{
 s.id='slide-'+(i+1);
 s.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 1920 1080" class="art" aria-hidden="true">${routes[i]()}</svg>
 <header><div>${'<svg><use href="#mark"/></svg>'}Find your way</div><div class="page">${num(i+1)}<span>/</span><em>17</em><i style="--progress:${(i+1)/17*100}%"></i></div></header>`);
});
$$('.links').forEach(w=>w.innerHTML=`<a href="https://gl0kkii.github.io/stgau-navigator/app.html" target="_blank" rel="noopener">Открыть сайт ${icon('out')}</a>
<a href="https://t.me/stgau_navigation_bot" target="_blank" rel="noopener">${icon('plane')} Telegram-бот</a>`);
$$('[data-icon]').forEach(el=>{
 el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));
 if(el.title) el.setAttribute('aria-label',el.title);
});
$$('.comparison li').forEach((el,i)=>el.insertAdjacentHTML('afterbegin',i<3?icon('check'):'<i></i>'));
$$('.stagger').forEach(group=>[...group.children].forEach((el,i)=>el.style.setProperty('--i',i)));
// One-point perspective. All the floor seams converge behind the student.
$('.hall').innerHTML=`<svg width="1920" height="1080" viewBox="0 0 1920 1080">
<defs>
 <radialGradient id="depth" cx=".766" cy=".54" r=".55"><stop stop-color="#f6feff"/><stop offset=".14" stop-color="#91d0ff"/><stop offset=".4" stop-color="#155bb8"/><stop offset=".78" stop-color="#061836"/><stop offset="1" stop-color="#060a13"/></radialGradient>
 <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#d9f9ff"/><stop offset=".37" stop-color="#368cf4"/><stop offset="1" stop-color="#082453"/></linearGradient>
 <linearGradient id="shadow"><stop stop-color="#060a10"/><stop offset=".7" stop-color="#090e1b"/><stop offset="1" stop-color="#102545"/></linearGradient>
 <filter id="soft"><feGaussianBlur stdDeviation="9"/></filter>
</defs>
<path fill="url(#depth)" d="M0 0H1920V1080H0Z"/>
<g fill="#081432" opacity=".62">
 ${repeat(10,i=>`<path d="M1470 577 ${-600+i*485} 0h8Z"/>`)}
</g>
<path d="M1470 577 -420 1080H3260Z" fill="url(#floor)"/>
${repeat(14,i=>`<path d="M1470 577 ${-2600+i*580} 1080h5Z" fill="#051c3e" opacity=".55"/>`)}
${repeat(9,i=>`<path d="M0 ${580+23*1.48**i}H1920" stroke="#071a3e" opacity=".55"/>`)}
${repeat(9,i=>{
 const d=63*(1.46**i),o=Math.min(.99,.035*i*i+.12);
 return `<g transform="translate(1470 577) scale(${d/200})" opacity="${o}">
 <path d="M-245 -286H245L200 -233H-200Z" fill="#071125"/>
 <path d="M-81 -207H81L73 -189H-73Z" fill="#c5eaff"/>
 ${[-1,1].map(j=>`<g transform="scale(${j} 1)">
 <path d="M200 -239V80L343 143V-393Z" fill="#0b2147"/>
 <path d="M200 -239V80H268V-239Z" fill="#040a16"/>
 <path d="M200 -230V80" stroke="#98d7ff" stroke-width="2"/>
 <path d="M206 83V290H242V97Z" fill="#020919" opacity=".33" filter="url(#soft)"/>
 <path d="M245 -91 294 -112V114L245 94Z" fill="#040b19"/>
 <path d="M240 -93 294 -116M245 -94V94" stroke="#4895f4" stroke-width="2"/>
 </g>`).join('')}</g>`;
})}
<ellipse cx="1460" cy="860" rx="72" ry="15" fill="#001131" filter="url(#soft)"/>
<path d="M1420 810 1495 836 1405 1080H1175Z" fill="#021230" opacity=".72" filter="url(#soft)"/>
<g transform="translate(1460 490) scale(1.13)" fill="url(#shadow)" stroke="#0a1422" stroke-linejoin="round">
 <path d="M-37 153Q-45 178-36 213L-27 252-22 289-7 290-7 248-10 215 1 184 9 231 17 264 21 314H40L42 258 36 228 40 170 31 148Z"/>
 <path d="M-21 284Q-31 295-29 307L-26 313H-11Q-4 301-7 285ZM21 311 15 322Q14 330 44 326L40 310Z"/>
 <path d="M-16 40-17 26Q-26 16-21 14L-23 4-20 1-21-5-16-3-15-9-11-8-4-13-3-10 6-14 9-10Q24-9 22 9L20 16Q25 16 17 27L16 39Z"/>
 <path d="M-17 32Q-30 33-31 42L-55 54Q-61 61-61 90L-67 119-61 148-57 167Q-44 172-41 163L-44 132-39 108-43 165Q-22 181 43 167L39 108 48 129 44 169H59L66 130 58 76Q57 54 46 51L30 44Q25 32 17 33Z"/>
 <path d="M-56 166Q-59 178-50 186L-45 183-46 171-43 174-44 165ZM46 166 43 181 48 189Q58 187 57 166Z"/>
 <path d="M-51 63-53 93M47 58 57 85M-22 43-38 51-43 78M18 45 37 53 43 83" fill="none" stroke="#304261" stroke-width="3"/>
 <path d="M-36 135-39 81Q-38 50-8 49H7Q34 52 35 81L38 132Q37 157 6 155H-11Q-35 155-36 135Z" fill="#050914" stroke="#25354b" stroke-width="2"/>
 <path d="M-30 100Q-34 55-5 55 31 53 31 99M-27 146V114Q-24 103 21 108L28 114V143" fill="none" stroke="#182233" stroke-width="3"/>
 <path d="M-1 75h7v6h-7Z" fill="#26446e"/>
</g></svg>`;
