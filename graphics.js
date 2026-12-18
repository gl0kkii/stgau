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
const floors=()=>`<g class="levels">
 ${repeat(6,k=>{
 const i=[0,1,2,4,5,3][k];
 const y=715-i*88;
 return `<g class="level floor${i+1}" style="--at:${75*i}ms">
 ${plate(1495,y,520,i===3)}
 <text x="1810" y="${y+10}" fill="${i===3?'#0058c6':'#20344b'}" text-anchor="middle" font-size="${i===3?42:25}" font-weight="600">${i+1}</text>
 ${i===3?`<g class="inside">${path('M1338 454l111-50 118 53 73-33','room-path',0,960)}
 <circle cx="1338" cy="454" r="8" fill="white"/>${use('pin',1611,355,58,73)}</g>`:''}</g>`
 })}</g>`;

$('#trip').innerHTML=path(heroPath)+node(852,878,0,18)+use('pin',1457,232,140,177);
$('.stack').innerHTML=floors();
const mark='<svg viewBox="0 0 64 64" aria-hidden="true"><use href="#mark"/></svg>';
$('h1').insertAdjacentHTML('afterbegin',mark);
const itinerary='M-10 780L110 692Q140 670 140 640V520Q140 481 171 460L750 90 1400 620 1644 717Q1680 731 1703 714L1819 628Q1843 610 1843 577V390';
$('.cover').insertAdjacentHTML('afterbegin',`<svg class="cover-lines" viewBox="0 0 1920 1080" aria-hidden="true">
 <defs><clipPath id="sides"><path d="M0 0H224V1080H0Z M1696 0H1920V1080H1696Z"/></clipPath></defs>
 <g clip-path="url(#sides)">${path(itinerary,'rail')}${path(itinerary,'travel')}${node(140,640,0,17)}${node(1843,390,0,15)}${use('pin',1795,245,96,124)}</g></svg>`);
slides.forEach((s,i)=>{
 s.id='slide-'+(i+1);
 if(i)s.insertAdjacentHTML('afterbegin',`<div class="brand">${mark}Навигатор СтГАУ</div>`);
 const progress=i/(slides.length-1);
 s.insertAdjacentHTML('beforeend',`<footer><i style="--pct:${progress*100}%;--at:${progress*514}px"></i>${num(i+1)} / ${num(slides.length)}</footer>`);
});
$$('.links').forEach(w=>w.innerHTML=`<a href="https://gl0kkii.github.io/stgau-navigator/app.html" target="_blank" rel="noopener">Открыть сайт ${icon('out')}</a>
<a href="https://t.me/stgau_navigation_bot" target="_blank" rel="noopener">${icon('plane')} Telegram-бот</a>`);
$$('[data-icon]').forEach(el=>{
 el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));
 if(el.title) el.setAttribute('aria-label',el.title);
});

$$('section a').forEach(el=>{el.target='_blank';el.rel='noopener noreferrer'});
// One-point perspective. All the floor seams converge behind the student.
$('.hall').innerHTML=`<svg width="100%" height="100%" viewBox="975 0 945 1080" preserveAspectRatio="xMidYMid slice">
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
