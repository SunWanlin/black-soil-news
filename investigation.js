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
const labels=[...document.querySelectorAll('.obstacles span')];
function progress(id){const r=$(id).getBoundingClientRect();return clamp((68-r.top)/Math.max(1,r.height-innerHeight));}
const marchCaption=document.getElementById('net-caption').textContent;
let frame=0;
function update(){
  frame=0;
  const p=progress('patrol');labels.forEach((el,i)=>el.classList.toggle('on',p>(i+1)*.24));
  const n=Math.min(39,Math.floor(progress('months')*40));months.forEach((el,i)=>el.classList.toggle('on',i<=n));
  $('tracks').style.setProperty('--travel', `${progress('months')*100}%`);
  $('month-date').textContent=`${2017+Math.floor(n/12)} 年 ${n%12+1} 月`;$('month-count').textContent=`第 ${n+1} / 40 个月`;
  const t=progress('network'),wide=t>=.56;
  $('network').style.setProperty('--edge-offset',1-clamp((t-.28)/.24));
  mesh.forEach((path,i)=>path.setAttribute('stroke-dashoffset',1-clamp((t-.56-i*.008)/.24)));
  const date=wide?'2024 年':t>=.28?'2023 年 5 月':'2023 年 3 月';
  if ($('net-date').textContent!==date) {
    $('net-date').textContent=date;
    $('net-caption').textContent=wide?'2024年，三地又形成“两江流域”协作机制。白城市检察院建设的公益诉讼“空天大数据”平台，利用卫星监测、北斗定位、无人机、第三方测绘和数据库套合，已向成员单位移送生态保护线索30余条。':t>=.28?'两个月后，白城、松原、大庆及相关基层检察院建立跨区域协作。':marchCaption;
  }
}
function queue(){if(!frame)frame=requestAnimationFrame(update);}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);update();

$('inspect').onclick=()=>{const open=$('volume-result').hidden;$('volume-result').hidden=!open;$('inq-volume').classList.toggle('expanded',open);$('inspect').setAttribute('aria-expanded',String(open));$('inspect').textContent=open?'返回现场查获量':'查看完整调查';};
const chain=[['卫星监测','发现地表变化'],['北斗定位','定位异常区域'],['无人机测绘','测量范围和体积'],['数据库套合','核对土地性质和保护边界'],['人工调查取证','确认数量、运输去向、行为人和许可手续']];
const buttons=[];
for(const [title,steps] of [['发现线索',chain.slice(0,4)],['形成证据',chain.slice(4)]]){
  const group=document.createElement('fieldset');group.appendChild(document.createElement('legend')).textContent=title;$('inq-tools').append(group);
  for(const [name,detail] of steps){const btn=document.createElement('button');btn.textContent=name;group.append(btn);buttons.push(btn);btn.onclick=()=>{buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));$('tool-result').textContent=`${name}：${detail}。`;};}
}
buttons[0].click();
function measure(){const limit=Number($('land-kind').value),amount=Number($('inq-amount').value),met=amount>=limit;$('inq-ruler').classList.toggle('met',met);$('inq-ruler').style.setProperty('--mark',`${100*limit/1500}%`);$('amount-out').textContent=`${amount} 立方米`;$('limit-out').textContent=`${met?'已达到':'未达到'} ${limit} 立方米数量标准。对应毁坏面积标准：${limit===500?3:6} 亩。`;}
$('land-kind').addEventListener('change',measure);$('inq-amount').addEventListener('input',measure);measure();
