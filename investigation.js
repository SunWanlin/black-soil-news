const $ = id => document.getElementById(id);
const clamp = (v, max = 1) => Math.max(0, Math.min(max, v));
const svgNode = (name, attrs) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', name);
  Object.entries(attrs).forEach(([key,val]) => el.setAttribute(key,val));
  return el;
};

async function drawPatrol() {
  const {features} = await (await fetch('./data/china-provinces.geojson')).json();
  for (const {properties,geometry} of features) {
    if (!/^(吉林|辽宁|黑龙江|内蒙古)/.test(properties.name)) continue;
    const polygons = geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates];
    if (!properties.name.startsWith('辽宁')) {
      const local = polygons.flatMap(poly => poly.map(ring => ring.map(([lon,lat],i) => `${i?'L':'M'}${((lon-122.35)*123).toFixed(1)},${((47.05-lat)*158).toFixed(1)}`).join('')+'Z')).join('');
      $('net-provinces').append(svgNode('path',{d:local,fill:properties.name.startsWith('吉林')?'#364031':properties.name.startsWith('黑龙江')?'#424534':'#252a22',stroke:'#81816a','stroke-width':1.1}));
    }
    const d = polygons.flatMap(poly => poly.map(ring => ring.map(([lon,lat],i) => `${i?'L':'M'}${((lon-112)*18).toFixed(1)},${((54-lat)*20).toFixed(1)}`).join('')+'Z')).join('');
    $('province-shapes').append(svgNode('path',{d}));
  }
}
drawPatrol().catch(() => $('patrol-map').setAttribute('aria-label','省界底图未能加载'));
const map = $('patrol-map');
let x=240,y=155;
function shine(a,b) {
  x=clamp(a,480); y=clamp(b,310);
  for (const c of [$('beam').firstElementChild,$('beam-edge')]) {c.setAttribute('cx',x);c.setAttribute('cy',y);}
}
function point(e) {const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse());shine(p.x,p.y);}
map.addEventListener('pointermove',point);map.addEventListener('pointerdown',point);
map.addEventListener('keydown',e=>{const delta={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(delta){e.preventDefault();shine(x+delta[0],y+delta[1]);}});

const months=Array.from({length:40},()=> $('tracks').appendChild(document.createElement('i')));
// Join matching subdivisions of the three city-to-city edges, keeping the mesh inside them.
const cities=[[60,226],[338,73],[304,302]];
const mesh=[];
for(let k=1;k<7;k++) for(let j=0;j<3;j++) {
  const origin=cities[j], lerp=(end)=>origin.map((v,i)=>v+(end[i]-v)*k/7).join(' ');
  mesh.push($('net-mesh').appendChild(svgNode('path',{d:`M${lerp(cities[(j+1)%3])}L${lerp(cities[(j+2)%3])}`,pathLength:1,'stroke-dasharray':1})));
}
const chapter = $('chapter-six');
const stage = chapter.querySelector('.inq-stage');
const scenes = [...stage.querySelectorAll('.inq-scene')];
const steps = scenes.map(scene => $(scene.dataset.for));
const dates = [...$('network').querySelectorAll('.net-story')];
const labels = [...$('patrol').querySelectorAll('.obstacles span')];
let active = -1, frame = 0;
function showScene(index) {
  if (index === active) return;
  active = index;
  scenes.forEach((scene,i) => { scene.hidden = i !== index; });
  $('inq-caption').textContent = steps[index].querySelector('small').textContent.replace(/^\d+ \/ /,'');
  $('inq-index').textContent = String(index+1).padStart(2,'0')+' / '+String(steps.length).padStart(2,'0');
}
function update() {
  frame = 0;
  const outer = chapter.getBoundingClientRect();
  if (outer.bottom < 0 || outer.top > innerHeight) return;
  // Keep the current graphic until the next heading enters the reading area.
  const stacked = stage.offsetWidth > chapter.clientWidth * .7;
  const inset = parseFloat(getComputedStyle(stage).top);
  stage.classList.toggle('is-pinned',stacked && stage.getBoundingClientRect().top <= inset + 1);
  const line = stacked ? inset + stage.offsetHeight + innerHeight * .21 : innerHeight * .49;
  const rects = steps.map(step => step.getBoundingClientRect());
  const index = rects.reduce((last,r,i) => r.top <= line ? i : last, 0);
  showScene(index);
  const {top,height} = rects[index];
  const progress = clamp((line-top)/height);
  switch (steps[index].id) {
    case 'patrol':
      labels.forEach((el,i)=>el.classList.toggle('on',progress >= i*.15));
      break;
    case 'months': {
      const travel = clamp(progress/.84);
      const n = Math.min(39,Math.floor(travel*40));
      months.forEach((el,i)=>el.classList.toggle('on',i<=n));
      $('tracks').style.setProperty('--travel', travel*100+'%');
      $('month-date').textContent = (2017+Math.floor(n/12))+' 年 '+(n%12+1)+' 月';
      $('month-count').textContent = '第 '+(n+1)+' / 40 个月';
      break;
    }
    case 'network': {
      const phase = dates.map(p=>clamp((line-p.getBoundingClientRect().top+innerHeight*.09)/(innerHeight*.19)));
      stage.style.setProperty('--edge-offset',1-phase[1]);
      mesh.forEach((path,i)=>path.setAttribute('stroke-dashoffset',1-clamp(phase[2]*1.6-i*.034)));
      break;
    }
  }
}
function queue(){if(!frame)frame=requestAnimationFrame(update);}
addEventListener('scroll',queue,{passive:true});
addEventListener('resize',queue);
addEventListener('pageshow',queue);
new ResizeObserver(queue).observe(chapter);
update();

// A control may be reachable at the lower edge before its section becomes active.
function revealStep(step) {
  if (steps[active] !== step) {
    step.scrollIntoView({behavior:'instant',block:'start'});
    update();
  }
}
$('inspect').onclick=()=>{
  revealStep($('inq-volume'));
  const open=$('volume-result').hidden;
  $('volume-result').hidden=!open;
  stage.classList.toggle('expanded',open);
  $('volume-number').textContent=open?'1.28 万余立方米':'约 4,499 立方米';
  $('volume-label').textContent=open?'最终鉴定涉案量 · 虚线为现场查获量':'现场查获量';
  $('inspect').setAttribute('aria-expanded',String(open));
  $('inspect').textContent=open?'返回现场查获量':'查看完整调查';
};
const chain=[['卫星监测','发现地表变化'],['北斗定位','定位异常区域'],['无人机测绘','测量范围和体积'],['数据库套合','核对土地性质和保护边界'],['人工调查取证','确认数量、运输去向、行为人和许可手续']];
const buttons=[];
for(const [title,steps] of [['发现线索',chain.slice(0,4)],['形成证据',chain.slice(4)]]){
  const group=document.createElement('fieldset');
  group.appendChild(document.createElement('legend')).textContent=title;
  $('inq-tools').append(group);
  for(const [name,detail] of steps){
    const node=document.createElement('li');
    node.textContent=name;
    $('tool-chain').append(node);
    const btn=document.createElement('button');
    btn.textContent=name;
    group.append(btn);
    buttons.push(btn);
    btn.onclick=()=>{
      revealStep($('evidence'));
      chooseTool(btn);
    };
  }
}
function chooseTool(selected){
  buttons.forEach((btn,i)=>{
    const chosen=btn===selected;
    btn.setAttribute('aria-pressed',String(chosen));
    $('tool-chain').children[i].classList.toggle('current',chosen);
    if (chosen) $('tool-result').textContent=chain[i].join('：')+'。';
  });
}
chooseTool(buttons[0]);

function measure(){
  const limit=Number($('land-kind').value), amount=Number($('inq-amount').value);
  const met=amount>=limit;
  chapter.classList.toggle('met',met);
  chapter.style.setProperty('--mark',100*limit/1500+'%');
  chapter.style.setProperty('--amount',100*amount/1500+'%');
  $('land-label').textContent=$('land-kind').selectedOptions[0].textContent;
  $('threshold').textContent=limit+' m³';
  $('slider-amount').textContent=$('amount-out').textContent=amount+' 立方米';
  $('limit-out').textContent=(met?'已达到':'未达到')+' '+limit+' 立方米数量标准。对应毁坏面积标准：'+(limit===500?3:6)+' 亩。';
}
$('land-kind').addEventListener('change',measure);
$('inq-amount').addEventListener('input',measure);
$('inq-ruler').addEventListener('focusin',()=>revealStep($('inq-ruler')));
measure();
