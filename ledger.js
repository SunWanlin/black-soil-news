const stage = document.querySelector('.ledger-stage');
const steps = [...document.querySelectorAll('.ledger-step')];
const edge = document.querySelector('#peat-edge');
const grains = document.querySelector('#peat-grains');
const flecks = document.querySelector('#peat-flecks');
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
for(let i=0;i<112;i++) dot(flecks,19+(i*79)%330,22+(i*47)%102,1+(i%3)*.3,hues[i%4]);
const grainsList=Array.from({length:64},(_,i)=>dot(grains,0,0,1+(i%4)*.44,hues[i%4]));
function erode(progress) {
  const x=348-143*progress;
  edge.setAttribute('d',`M18 16H${x}l9 17 -12 11 15 18 -7 12 11 19 -3 16 14 19H18Z`);
  grainsList.forEach((node,i)=>{
    const t=(progress*3+i*.618)%1;
    node.setAttribute('cx',x+6+25*t+(i%9)*2.4+47*t*t);
    node.setAttribute('cy',24+(i%7)*11+77*t*t);
    node.setAttribute('opacity', Math.min(1,progress*12)*(1-t));
  });
}

function updateRepair() {
  const percent = Number(slider.value);
  output.value = `${percent}%`;
  stage.querySelector('#repair-soil').setAttribute('transform', `translate(0 ${96*(1-Math.min(percent/40,1))})`);
  stage.querySelector('#repair-cover').setAttribute('opacity', Math.max(0,Math.min(1,(percent-40)/35)));
  phases.forEach((phase, index) => {
    phase.classList.toggle('is-lit', percent > [0, 40, 75][index]);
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
