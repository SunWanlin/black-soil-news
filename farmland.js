const chapter=document.querySelector('#chapter-seven');
const $=id=>document.getElementById(id), clamp=x=>Math.max(0,Math.min(1,x));
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const path=(d,s,w=1,f='none')=>`<path d="${d}" stroke="${s}" stroke-width="${w}" fill="${f}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const label=(x,y,s)=>`<text x="${x}" y="${y}">${s}</text>`;
const ns='http://www.w3.org/2000/svg';
const scenes={};
for(const host of chapter.querySelectorAll('.farm-view')){const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 480 340');svg.setAttribute('role','img');svg.setAttribute('aria-label',host.closest('figure')?.querySelector('figcaption').textContent||host.parentElement.textContent.trim());host.append(svg);scenes[host.dataset.view]=svg;}
// Shared orthographic field plan. The 10 by 9 divisions remain individually countable.
const texture=(id,c)=>`<pattern id="${id}" width="43" height="29" patternUnits="userSpaceOnUse">${rect(0,0,43,29,c)}${repeat(50,i=>`<ellipse cx="${i*31%43}" cy="${i*13%29}" rx="${.5+i%4*.41}" ry=".8" fill="${['#d9ad76','#37251c','#aa784c'][i%3]}" opacity=".49"/>`)}</pattern>`;
// Soft furrows share one orientation across adjoining parcels; only the area diagram needs a counting grid.
const fieldDefs=`<defs>${texture('loam-seven','#573c2a')}${texture('sub-seven','#936641')}
<pattern id="tilled-seven" width="126" height="84" patternUnits="userSpaceOnUse">
${rect(0,0,126,84,'#98754d')}
${repeat(12,i=>`<g transform="translate(0 ${i*7})"><path d="M0 4Q32 3 63 4T126 4" stroke="#5b412c" stroke-opacity=".51" stroke-width="2.5" fill="none"/><path d="M0 2Q32 1 63 2T126 2" stroke="#d6af75" stroke-opacity=".57" stroke-width="1.6" fill="none"/></g>`)}
${repeat(193,i=>`<ellipse cx="${i*83%126}" cy="${i*47%84}" rx="${.38+i%7*.23}" ry=".53" fill="${i%2?'#e4c391':'#463121'}" opacity=".36"/>`)}
${repeat(22,i=>`<path d="M${i*37%121} ${Math.floor(i*7.4%12)*7+4}l-2-2 2 1 3-2-2 3Z" fill="#737344"/>`)}
</pattern></defs>`;
const frameField=`<path d="M21 30H450V292H21Z" fill="#846745"/>${rect(24,33,423,256,'#b69970')}`;
function tile(i,b,counted=false){
  const x=26+i%10*42,y=35+Math.floor(i/10)*28;
  const tone=b?'#261b13':['#8b5e37','#edd398','#69482d','#dfbb7e'][Math.floor(i/30)+Math.floor(i%10/4) & 3];
  const field=rect(x,y,42,28,b?'url(#loam-seven)':'url(#tilled-seven)');
  const wear=b?`<path d="M${x+5+i*17%16} ${y+23}l7-6-3-4 7-8m-4 11 8 3 5-4" fill="none" opacity=".58" stroke="#271f18"/>`:'';
  return field+`<rect x="${x}" y="${y}" width="42" height="28" fill="${tone}" fill-opacity="${.07+i*11%7*.015}" stroke="${counted?'#d9c39e':'none'}" stroke-opacity=".67" stroke-width=".85"/>`+wear;
}
const grid=(n=0)=>frameField+repeat(90,i=>tile(i,i<n))+path('M152 35V287M320 35V287M26 119H446M26 231H446','#a88a60',2.1);
const rig=(x,y,dig=false)=>`<g transform="translate(${x} ${y})"><ellipse cx="1" cy="3" rx="21" ry="13" fill="#271d1566"/>${[-1,1].map(d=>`<g transform="translate(0 ${10*d})"><rect x="-16" y="-4" width="${dig?31:13}" height="8" rx="2" fill="#22251f"/>${dig?'':rect(7,-3,10,6,'#22251f')}${path('M-14-3v6m4-6v6m4-6v6M10-3v6m4-6v6','#777361',1.3)}</g>`).join('')}<rect x="-14" y="-9" width="27" height="18" rx="3" fill="${dig?'#e1a343':'#d7a94f'}"/>${rect(-8,-8,12,16,'#263c3d')}${rect(-7,-7,8,14,'#efe0b1')}${path('M7-5v10m3-10v10','#87572e',1.4)}${dig?`<g transform="rotate(22)">${path('M1 3L-17 0 -26 9','#6c431c',6)}${path('M1 2L-17-1 -26 8','#ffc76b',4)}${path('M-28 4l-6 1 2 12 8-4Z','#be9356',1,'#383932')}</g>`:''}</g>`;
let lastLost=-1;
scenes.loss.innerHTML=fieldDefs+frameField+repeat(90,i=>`<g data-acre="${i}">${tile(i,false,true)}</g>`)+`<g id="field-digger">${rig(0,0,true)}</g>`+label(24,326,'');
const acres=scenes.loss.querySelectorAll('[data-acre]');
function loss(p){const n=Math.round(90*p);if(n===lastLost)return;
  for(let a=Math.max(0,Math.min(n,lastLost));a<Math.max(n,lastLost);a++)acres[a].innerHTML=tile(a,a<n,true);
  lastLost=n;const i=Math.min(89,n);$('field-digger').setAttribute('transform',`translate(${48+i%10*42} ${49+Math.floor(i/10)*28})`);
  scenes.loss.lastElementChild.textContent=n===0?'完整农田':n===90?'种植条件严重毁坏 · 90余亩':'耕作层逐步被剥离';
}
const depth=$('farm-depth');let manualDepth=false;
function roots(){const cm=+depth.value,k=(cm-10)/20,h=cm*3.8,ground=154;
  const corn=(x,i)=>`<g transform="translate(${x} ${ground}) scale(${.8+.17*k-i%2*.06})"><path d="M0 2Q-5-68 0-125" stroke="#adb157" stroke-width="5" fill="none"/>
  ${repeat(8,j=>{const y=-16-j*12,d=j%2?-1:1,w=48-j*2;return `<g transform="translate(0 ${y}) scale(${d} 1)">${path(`M0 3Q${w*.68}-46 ${w+7}-16Q${w*.57}-28 0 9Z`,'none',0,['#657d40','#82974c','#9aab51'][j%3])}${path(`M0 3Q${w*.55}-27 ${w}-19`,'#c0c877',.95)}</g>`})}
  <ellipse transform="rotate(26 7 -63)" cx="7" cy="-63" rx="6" ry="16" fill="#e4b854"/>${path('M0-42L4-75 8-57 20-70Z','none',0,'#798c3a')}${path('M0-115L-8-131M0-115V-139M0-115L10-132M0-118L5-137','#ddbd6b',1.9)}</g>`;
  const root=x=>repeat(11,i=>{const d=i-5,a=d*(3.4+k*5.6),b=h*(.95-.079*Math.abs(d));return `<g transform="translate(${x} ${ground})" fill="none" stroke="#ecd49e"><path d="M0 0Q${a*.76+3} ${b*.28} ${a*.65} ${b*.52}T${a} ${b}" stroke-width="1.2"/>${repeat(4,j=>{const u=.18+j*.16;return `<path d="M${a*u*1.15} ${b*u}q${(j%2?1:-1)*5} 3 ${(j%2?1:-1)*(5+k*7)} ${b*.19}" stroke-width=".77"/>`})}</g>`});
  const water=(x,y)=>path(`M${x} ${y-5}q-8 10 0 10q8 0 0-10`,'none',0,'#9ac2c8');
  scenes.roots.innerHTML=rect(12,ground,456,147,'url(#sub-seven)')+rect(12,ground,456,h,'url(#loam-seven)')+path(`M12 ${ground+h}h456`,'#c49760',1.4)+repeat(Math.floor(9+29*k),i=>{const x=21+i*71%366,y=ground+7+i*53%(h-15);return i%3===0?water(x,y):i%3===1?dot(x,y,3,'#f0ce78'):rect(x-2,y-2,5,5,'#f8a284')})+[81,203,325].map((x,i)=>corn(x,i)+root(x)).join('')+path(`M407 ${ground}h-10v${h}h10`,'#f2dbac',2)+label(411,ground+h/2+5,cm+' cm')+water(45,325)+label(57,331,'水分')+dot(163,325,3.7,'#f0ce78')+label(176,331,'速效氮')+rect(289,321,7,7,'#f8a284')+label(306,331,'速效磷');
  $('farm-depth-out').value=`${cm} 厘米`;chapter.querySelectorAll('[data-depth]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.depth===cm)));}
depth.oninput=()=>{manualDepth=true;roots()};chapter.querySelectorAll('[data-depth]').forEach(b=>b.onclick=()=>{depth.value=b.dataset.depth;depth.oninput()});
const rain=$('farm-rain'),drive=$('farm-drive');let pitStage=-1,vehicle;
function driveTo(request){const r=+rain.value/100,limit=pitStage>0?Math.floor(42-9*r):100,v=Math.min(request,limit);drive.value=v;vehicle?.setAttribute('transform',`translate(${32+4.12*v} 163)`);const msg=request>=limit&&pitStage>0?'采坑阻断作业路线，农机停在坑缘前。':v?'农机沿田间道路行驶。':'农机位于田间道路起点。';if($('farm-road-state').value!==msg)$('farm-road-state').value=msg;}
function pits(){const r=+rain.value/100;
  const cut=([x,y],i)=>`<g transform="translate(${x} ${y}) scale(${1+r*.48} ${1+r*.4}) rotate(${[0,-22,12][i]})">
    ${path('M-34-10L-18-26 7-23 24-17 34-5 27 11 13 21 -12 19 -27 12 -35 3Z','#ce9d65',2.5,'url(#sub-seven)')}
    ${path('M-29-7L-12-19 9-17 26-6 22 9 8 15 -14 12 -27 5Z','#633f29',3,'#32251e')}
    ${path('M-23 3L-14-9 2-12 19-6 16 7 2 12 -17 9Z','none',0,'#1d1a16')}
    ${r?`<ellipse cy="4" rx="${8+11*r}" ry="${2+6*r}" fill="#658c8a"/><path d="M-10 4h8m3 3h10M-41-28q9 11 21 21m48-23q0 8-13 20" stroke="#9fc3bb" fill="none" stroke-width="${r*2}"/>`:''}
    ${path('M-15-23l-5-9-6 1-6-5M28 9l9 4 3-4 7 1M-28 13l-4 9-8 2','#50331e',1.9)}
  </g>`;
  scenes.pits.innerHTML=grid()+path('M21 163H455','#735437',24)+path('M21 163H455','#caaa77',21)+path('M21 157H455M21 169H455','#916e4b',2)+(pitStage>0?[[236,163],[109,88],[355,222]].map(cut).join(''):'')+(r?`<g opacity="${r*.69}">${repeat(95,i=>path(`M${26+i*79%425} ${31+i*43%237}l-4 11`,'#c1dee1',1.5))}</g>`:'')+label(22,326,pitStage>0?'三处土坑 · 深度均超过8米':'连续的农机作业路线')+`<g class="farm-drive-handle">${rect(-22,-20,44,40,'transparent')}${rig(0,0)}</g>`;vehicle=scenes.pits.lastElementChild;driveTo(+drive.value);}
drive.oninput=()=>driveTo(+drive.value);rain.oninput=()=>{pitStage=1;pits()};
let drag=false;scenes.pits.onpointerdown=e=>{if(!e.target.closest('.farm-drive-handle'))return;drag=true;scenes.pits.setPointerCapture(e.pointerId);e.preventDefault()};scenes.pits.onpointermove=e=>{if(drag){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(scenes.pits.getScreenCTM().inverse());driveTo(Math.round(100*clamp((p.x-32)/412)))}};scenes.pits.onpointerup=scenes.pits.onpointercancel=()=>drag=false;
const stats=['办理公益诉讼案件：374件','发出诉前检察建议：229件','提起公益诉讼：28件','督促修复受损耕地：500余亩'];let stat=0,outline='',zoom=-1;
fetch('./data/china-provinces.geojson').then(r=>r.json()).then(({features})=>{const g=features.find(f=>f.properties.name.startsWith('吉林')).geometry;const rings=(g.type==='Polygon'?[g.coordinates]:g.coordinates).flat();const pts=rings.flat();const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const l=Math.min(...xs),t=Math.max(...ys),s=Math.min(420/(Math.max(...xs)-l),190/(t-Math.min(...ys))*.73);outline=rings.map(r=>r.map(([x,y],i)=>`${i?'L':'M'}${(29+(x-l)*s).toFixed(1)} ${(25+(t-y)*s/.73).toFixed(1)}`).join('')+'Z').join('');province(zoom,true)}).catch(()=>{});
function province(z,force=false){z=Math.max(0,z);if(!force&&z===zoom)return;zoom=z;const k=z/24;
  const [name,value]=stats[stat].split('：');
  const badge=[`<path d="M-21-17h15l5 6h24v29h-44ZM-18-4h44l-5 22"/>`,`<path d="M-17-23H9l9 9v37h-35ZM8-22v10h9M-10-5h20M-10 3h16M-10 11H1"/>`,`<path d="M-25-10L0-23 25-10ZM-21 19h42M-25 24h50M-16-5v19M-5-5v19M6-5v19M17-5v19"/>`,`<path d="M0 21V1Q-19 3-20-14Q0-16 0 1Q1-21 21-19Q19 1 0 1M-23 21Q0 10 23 21"/>`][stat];
  scenes.province.innerHTML=(k<1?`<g opacity="${1-k}" transform="translate(${232*k} ${132*k}) scale(${1-.92*k})">${grid(90)}</g>`:'')+`<g opacity="${k}"><defs><pattern id="jl-parcels" width="52" height="37" patternUnits="userSpaceOnUse" patternTransform="rotate(-21)">${rect(0,0,52,37,'#516643')}${rect(1,1,25,35,'#64774d')}${rect(28,1,23,16,'#768055')}${path('M0 0H52V37H0Z','#9b9d6a',.85)}</pattern></defs>${path(outline,'#a8b47a',1.8,'url(#jl-parcels)')}<g transform="translate(411 59)" stroke="#e4c68c" stroke-width="2.5" stroke-linejoin="round" fill="none">${badge}</g>${label(30,255,'吉林省  /  2021 年')}${label(30,303,name)}<text x="451" y="305" text-anchor="end" class="stat-total">${value}</text></g>`;
  chapter.querySelectorAll('[data-stat]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.stat===stat)));}
let manualStat=false;chapter.querySelectorAll('[data-stat]').forEach(b=>b.onclick=()=>{manualStat=true;stat=+b.dataset.stat;province(24,true)});
scenes.away.innerHTML=grid(78)+rig(350,248,true);scenes.back.innerHTML=grid(0)+label(26,319,'回填 → 重建耕层 → 持续培肥');
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('reduced-motion');
function progress(id){const r=$(id).getBoundingClientRect();return clamp((innerHeight*.48-r.top)/Math.max(innerHeight*.48,r.height*.54));}
let pending=false;function update(){pending=false;const p=progress('farm-loss');loss(reduce()?1:p);if(!manualDepth){const v=30-Math.round(20*progress('farm-roots'));if(+depth.value!==v){depth.value=v;roots()}}const stage=progress('farm-pits')>.24||+rain.value>0?1:0;if(stage!==pitStage){pitStage=stage;pits()}province(manualStat||reduce()?24:Math.round(24*clamp(progress('farm-province')*1.8)));}
function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});roots();update();chapter.classList.add('farm-ready');
