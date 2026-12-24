const stage = document.querySelector('.ledger-stage');
const steps = [...document.querySelectorAll('.ledger-step')];
// Peat, court record and reinstatement share a restrained earth palette.
const drawMany=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const grainPattern=(id,base)=>`<pattern id="${id}" width="62" height="43" patternUnits="userSpaceOnUse"><rect width="62" height="43" fill="${base}"/>${drawMany(87,i=>`<ellipse cx="${i*53%62}" cy="${i*17%43}" rx="${.45+(i%9)**2*.032}" ry="${.4+i%4*.23}" fill="${['#e5bd87','#211713','#b07747','#35231e'][i%4]}" opacity=".46"/>`)}</pattern>`;
const bankPlants=(start,n,y)=>drawMany(n,i=>`<g transform="translate(${start+i*6} ${y}) scale(1 ${.55+.38*Math.sin(i*8)})"><path d="M0 3Q-1-11-7-15L0-5Q3-21 5-22L2-6L8-12L2 3Z" fill="${['#7d8e47','#99a552','#647c43','#b1ac62'][i%4]}"/></g>`);
const sectionCut=stage.querySelector('.ledger-cut');
sectionCut.innerHTML=`<defs>${grainPattern('peat-humus','#513824')}${grainPattern('peat-clay','#90603b')}<clipPath id="peat-cut"><path id="peat-edge"/></clipPath></defs><ellipse cx="205" cy="134" rx="193" ry="11" fill="#191714"/>
<g clip-path="url(#peat-cut)"><path d="M18 39H394V134H18Z" fill="url(#peat-clay)"/><path d="M18 37H394V89Q330 113 249 94T108 101L18 97Z" fill="url(#peat-humus)"/><path d="M18 37H394V54L18 48Z" fill="#382a1d"/>
${drawMany(23,i=>`<path d="M${26+i*15} 39q-4 9 3 17t-2 ${8+i%6*3}m1 -11l-7 6m7 -12l4 4" stroke="#cab183" opacity=".64" stroke-width=".95" fill="none"/>`)}
<path d="M18 40Q51 33 98 39T198 39T296 39T396 40" stroke="#819051" stroke-width="6" fill="none"/>${bankPlants(21,62,38)}</g>
<path d="M19 133H398" stroke="#a48254"/><g id="peat-pile"><path d="M233 133l23-6 15-12 13 1 16-10 18 6 14 12 34 9Z" fill="url(#peat-humus)" stroke="#936f4a"/>${drawMany(28,i=>`<ellipse cx="${252+i*5}" cy="${130+i*7%9}" rx="${i%4+1}" ry="${1+i%3}" fill="${['#73492d','#906744','#4f3625'][i%3]}"/>`)}</g><g id="peat-grains"/>`;
const scales=stage.querySelector('.ledger-scales');
scales.innerHTML=`<defs><linearGradient id="court-brass"><stop stop-color="#b3874c"/><stop offset=".48" stop-color="#f1d69c"/><stop offset="1" stop-color="#be904d"/></linearGradient></defs><g fill="url(#court-brass)" stroke="none"><path d="M116 20h8l3 67h-14Z M96 94h48l-8-10h-32Z M88 97h64l6 7H82Z"/><circle cx="120" cy="12" r="6"/></g><path d="M40 32Q70 34 106 24Q120 18 134 24Q168 34 200 32" stroke="#dfbd7e" stroke-width="4"/><circle cx="120" cy="23" r="7" fill="#463524" stroke="#efd396"/>${[50,190].map(x=>`<g transform="translate(${x} 32)"><path d="M-35 39L0 0 35 39M0 0V39" stroke="#d6ba85" stroke-width="1.5"/><circle r="3" fill="#efce8a"/><path d="M-36 39Q0 77 36 39Z" fill="url(#court-brass)" stroke="#e2c18a"/><path d="M-24 44h48" stroke="#866538" stroke-width="1.2"/></g>`).join('')}`;
stage.querySelector('.ledger-file svg').insertAdjacentHTML('beforeend',`<g stroke="#886c44" stroke-width="1" opacity=".34">${[36,291].map(x=>`<path d="M${x} 39h188m-188 93h188m-188 5h188"/>`).join('')}</g><path d="M444 12v36l8-7 8 7V12Z" fill="#93533a"/>`);
const repairPlate=stage.querySelector('.repair-section');
// Keep the fills inside this SVG: the market illustration is hidden during repair.
const repairLayers=`<path d="M12 68H468V213H12Z" fill="url(#bank-clay)"/>
<path d="M12 68H468V163Q386 174 308 161T150 167T12 157Z" fill="url(#bank-transition)"/>
<path d="M12 68H468V123Q382 136 300 121T160 123T12 116Z" fill="url(#bank-dark)"/>
<path d="M12 69H468" stroke="#342419" stroke-width="5"/>
${drawMany(32,i=>`<path transform="translate(${18+14*i} 68) scale(1 ${.52+(i*19%23)/36})" d="M0 0q-4 10 1 17t-3 17m4-13 5 6M-1 12l-6 6" fill="none" stroke="#bf9868" stroke-width=".8" opacity=".72"/>`)}`;
repairPlate.innerHTML=`<defs>${grainPattern('bank-clay','#956741')}${grainPattern('bank-transition','#734b32')}${grainPattern('bank-dark','#493326')}
<clipPath id="reclaim-pit"><path d="M114 68l21 14 8 29 19 16 13 36 31 12 84-4 13-23 24-20 7-32 27-28Z"/></clipPath>
<clipPath id="rise-mask"><rect id="repair-soil" x="100" y="175" width="270" height="120"/></clipPath>
<linearGradient id="bank-shadow" x2="0" y2="1"><stop stop-color="#34281f"/><stop offset="1" stop-color="#171513"/></linearGradient></defs>
${repairLayers}<path d="M12 68H114M361 68H468" stroke="#8c994e" stroke-width="5"/>${bankPlants(16,17,68)+bankPlants(364,17,68)}
<g clip-path="url(#reclaim-pit)"><rect x="100" y="66" width="270" height="120" fill="url(#bank-shadow)"/>
<path d="M116 72l19 9 46 70 25 12 73-3 44-39 22-47" stroke="#5a443322" stroke-width="17" fill="none"/>
<g clip-path="url(#rise-mask)">${repairLayers}<path id="fill-surface" d="M108 1q21-2 45 0t49 0t45 0t55 0t62 0" stroke="#c59866" stroke-width="3" fill="none"/></g></g>
<path d="M114 68H361" stroke="#d6be8c" stroke-dasharray="5 6" stroke-width="1.5"/>
<g id="repair-cover"><path d="M112 68H365" stroke="#87934d" stroke-width="5"/>${bankPlants(117,41,68)}</g>
<g id="repair-check" transform="translate(302 9)"><path d="M0 1V91h7V1Z" fill="#e9ce98"/><path d="${drawMany(11,i=>`M0 ${6+i*8}h${i%2?3:5}`)}" stroke="#674f2a" stroke-width="1.5"/></g>`;
const edge = document.querySelector('#peat-edge');
const grains = document.querySelector('#peat-grains');

const total = document.querySelector('#ledger-repair-total');
const slider = document.querySelector('#ledger-progress');
const output = document.querySelector('#ledger-progress-value');
const phases = [...document.querySelectorAll('.ledger-phases li')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function dot(parent,x,y,r,color) {
  const node=document.createElementNS('http://www.w3.org/2000/svg','circle');
  for (const [key,value] of Object.entries({cx:x,cy:y,r,fill:color})) node.setAttribute(key,value);
  parent.append(node); return node;
}
const hues=['#a88460','#846449','#bb9b71','#5a4638'];
const grainsList=Array.from({length:64},(_,i)=>dot(grains,0,0,1+(i%4)*.44,hues[i%4]));
function erode(progress) {
  const x=348-143*progress;
  edge.setAttribute('d',`M18 6H${x}l0 36 -9 12 13 17 -6 18 11 12 -3 16 14 19H18Z`);
  stage.querySelector('#peat-pile').setAttribute('opacity',Math.max(0,(progress-.72)/.28));
  grainsList.forEach((node,i)=>{
    const t=(progress*3+i*.618)%1;
    node.setAttribute('cx',x+6+25*t+(i%9)*2.4+47*t*t);
    node.setAttribute('cy',40+(i%7)*9+45*t*t);
    node.setAttribute('opacity', Math.min(1,progress*12)*(1-t));
  });
}

function updateRepair() {
  const percent = Number(slider.value);
  output.value = `${percent}%`;
  const surface=175-107*Math.min(1,percent/90);
  stage.querySelector('#repair-soil').setAttribute('y',surface);
  stage.querySelector('#fill-surface').setAttribute('transform','translate(0 '+surface+')');
  stage.querySelector('#repair-cover').setAttribute('opacity',Math.min(1,Math.max(0,(percent-90)/7)));
  stage.querySelector('#repair-check').setAttribute('opacity',Math.max(0,(percent-97)/3));
  phases.forEach((phase, index) => {
    phase.classList.toggle('is-lit', percent > [0, 45, 97][index]);
  });
}
slider.addEventListener('input', updateRepair);
updateRepair();

let frame = 0;
let marketFrame = 0, elapsed = 0, previous = null;
let inView = false;
const duration = 8500;
function paintMarket(p) {
  erode(Math.min(1,p/.9));
  grains.style.opacity = Math.min(1,(1-p)*10);
  stage.classList.toggle('show-estimate', p >= .65);
  stage.classList.toggle('show-conversion', p >= .9);
}
function tickMarket(now) {
  elapsed = Math.min(duration, elapsed + (previous === null ? 0 : now-previous));
  previous = now;
  paintMarket(elapsed/duration);
  marketFrame = elapsed < duration ? requestAnimationFrame(tickMarket) : 0;
}
function syncMarket() {
  const still = reduced.matches || document.body.classList.contains('reduced-motion');
  if (!inView || stage.dataset.book !== 'market' || document.hidden || still) {
    cancelAnimationFrame(marketFrame);
    marketFrame = 0; previous = null;
    if (still) paintMarket(1);
  } else if (!marketFrame && elapsed < duration) {
    marketFrame = requestAnimationFrame(tickMarket);
  }
}
paintMarket(0);
new IntersectionObserver(([entry]) => {
  inView = entry.intersectionRatio >= .35;
  syncMarket();
}, {threshold:[0,.35]}).observe(stage);
document.addEventListener('visibilitychange',syncMarket);
function render() {
  frame = 0;
  const readingLine = innerHeight * .64;
  const index = steps.reduce((active, step, i) => step.getBoundingClientRect().top <= readingLine ? i : active, 0);
  const card = steps[index];
  const book = card.dataset.book;
  const progress = reduced.matches || document.body.classList.contains('reduced-motion') ? 1
    : Math.max(0, Math.min(1, (readingLine - card.getBoundingClientRect().top) / Math.min(230, innerHeight * .29)));
  stage.dataset.book = book;
  document.querySelector('#ledger-scene-label').textContent = card.querySelector('h3').textContent;
  syncMarket();
  if (book === 'court') stage.classList.toggle('show-fine', progress >= .35);
  if (book === 'repair') total.textContent = (189.81 * progress).toFixed(2);
  else if (index < 2) total.textContent = '189.81';
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(render);
}
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);
window.addEventListener('pageshow', schedule);
reduced.addEventListener('change', schedule);
document.querySelector('#motion-toggle').addEventListener('click', schedule);
render();
