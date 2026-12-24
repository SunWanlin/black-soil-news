const $ = id => document.getElementById(id);
const clamp = (v, max = 1) => Math.max(0, Math.min(max, v));
const svgNode = (name, attrs) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', name);
  Object.entries(attrs).forEach(([key,val]) => el.setAttribute(key,val));
  return el;
};

// Field notes. The same parcel anchors the five views of the investigation.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const grad=(id,a,b)=>`<linearGradient id="${id}" x2=".28" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const fieldNotes=document.createElement('div');fieldNotes.className='field-notes';
const list=$('tool-chain');list.removeAttribute('aria-hidden');list.before(fieldNotes);fieldNotes.append(list);
const panel=`<rect x="-47" y="-21" width="94" height="42" fill="#294b62" stroke="#eedcb4" stroke-width="2"/><path d="${repeat(11,i=>`M${i*8-40} -20v40`)}M-46 -10h92M-46 0h92M-46 10h92" stroke="#8fbed0" stroke-width=".8"/><path d="M-46 -18h92v9l-92 11Z" fill="#a6cfe7" opacity=".17"/>`;
const satellite=`<g transform="translate(160 80) rotate(-18)"><path d="M-56 0H56" stroke="#e5c380" stroke-width="10"/><g transform="translate(-94 0)">${panel}</g><g transform="translate(94 0)">${panel}</g><path d="M-35-24l20-18h49l-3 54-18 20h-48Z" fill="#c0803b"/><path d="M-35-24l20-18h49L14-24Z" fill="#ffe7a2"/><path d="M14-24l20-18v51L14 32Z" fill="#85582f"/><path d="M-29-20H9v45h-38Z" fill="url(#inq-brass)"/><path d="M-33-19L10 25M10-19L-32 25" stroke="#f9da8b"/><path d="M0-32v-21M-23-58Q-5-32 24-58Z" fill="#d1daca" stroke="#eee7d7" stroke-width="3"/><g transform="translate(-8 3)"><circle r="19" fill="#505955" stroke="#ece4cb" stroke-width="4"/><circle cy="4" r="14" fill="#182a31" stroke="#a9b6b3" stroke-width="3"/><circle cx="-4" r="5" fill="#8fc0c7"/></g></g>`;
const cone=`<path d="M160 91L71 207 169 246 244 202Z" fill="url(#inq-ray)"/><path d="M160 91L71 207 169 246 244 202Z" fill="none" stroke="#f9d690" opacity=".6" stroke-dasharray="4 5"/>`;
const parcel=`<path d="M14 201l148 55 145-55v13l-145 57-148-55Z" fill="#714d32"/><path d="M14 201l148 55 145-55v6l-145 57-148-55Z" fill="#463425"/><path d="M14 201L160 148 307 201 162 256Z" fill="#859956" stroke="#bbbc80" stroke-width="1.5"/><path d="M14 201l73-27 76 27-74 28Z" fill="#516b43"/><path d="M162 256l74-28-75-27-72 28Z" fill="#ac9059"/><path d="M160 148l147 53-69 25-146-53Z" fill="#697e4d"/><path d="${repeat(15,i=>`M${24+i*4.45} ${198-i*1.6}l139 52`)}${repeat(17,i=>`M${165+i*7.6} ${151+i*2.75}l-63 23`)}" stroke="#d8cf8d" opacity=".54" stroke-width="1.6"/><path d="M88 174l148 54M89 229l144-54" stroke="#e6d6a3" stroke-width="4"/><path d="M121 204l42-16 44 16-42 16Z" stroke="#ffe3a0" fill="#825932" stroke-width="2"/>`;
const pin=`<ellipse cx="163" cy="204" rx="55" ry="20" stroke="#f0cc7d" fill="none" stroke-dasharray="6 4"/><ellipse cx="163" cy="204" rx="25" ry="9" fill="#fff0a2" opacity=".6"/><path d="M163 201C149 174 109 141 109 106a54 54 0 1 1 108 0c0 36-44 77-54 95" fill="url(#inq-brass)" stroke="#ffdf97" stroke-width="3"/><circle cx="163" cy="105" r="34" fill="#27382e" stroke="#f6e8bc" stroke-width="4"/><path d="M163 80v50m-25-25h50" stroke="#efcf86" stroke-width="3"/><circle cx="163" cy="105" r="10" fill="#efcf86"/><path d="M92 114a68 68 0 0 1 136-28M57 101A106 106 0 0 1 247 48" stroke="#e3d8a6" stroke-width="2" stroke-dasharray="5 6" fill="none"/>`;
const drone=`${[-1,1].map(sign=>`<g transform="translate(160 0) scale(${sign} 1)"><path d="M10 90L85 55M20 83l90 22" stroke="#43504c" stroke-width="16"/><path d="M10 87L85 52M20 80l90 22" stroke="#e5decb" stroke-width="9"/><path d="M38 97l19 46h21" fill="none" stroke="#9caca2" stroke-width="6"/>${[[85,49],[110,96]].map(([x,y])=>`<g transform="translate(${x} ${y})"><rect x="-10" y="-6" width="20" height="21" rx="5" fill="#b48440"/><ellipse rx="48" ry="9" fill="#dbebda" opacity=".2" stroke="#f7f5e3"/><path d="M-46 3L44-4" stroke="#ebede1" stroke-width="4"/><circle r="6" fill="#484f47"/></g>`).join('')}</g>`).join('')}<path d="M108 74l33-15h38l33 15-19 34h-68Z" fill="url(#inq-ivory)"/><path d="M108 74l33-15h38l33 15-35 11h-35Z" fill="#fffbeb"/><rect x="138" y="98" width="44" height="33" rx="8" fill="#343e3c" stroke="#aaa997" stroke-width="3"/><circle cx="160" cy="115" r="12" fill="#132931" stroke="#e2d6af" stroke-width="3"/><circle cx="156" cy="112" r="4" fill="#9bc7c5"/>`;
const layers=`<path d="M14 78v127M307 78v127M162 130v122" stroke="#f2cc81" stroke-dasharray="5 6"/>${[67,126].map((y,i)=>`<g transform="translate(0 ${y})"><path d="M14 0L160-52 307 0 162 55Z" stroke="${i?'#a3cebf':'#efcd88'}" stroke-width="2" fill="${i?'#305f57':'#7a693f'}" fill-opacity=".87"/><path d="M57-14l147 53M104-32l146 53M62 18l145-53M110 35l145-53" stroke="#efe7c4" opacity=".5"/><path d="M87 4l32-20 42 7 28-3 39 19-56 23Z" fill="${i?'#8acdbb':'#f4be64'}" stroke="#fff1c9" stroke-width="2"/>${[87,161,228,172].map((x,k)=>`<circle cx="${x}" cy="${[4,-9,7,30][k]}" r="4" fill="#fff4cb"/>`).join('')}</g>`).join('')}`;
const evidence=`<g transform="translate(60 30) rotate(-10 80 100)"><rect width="154" height="211" rx="9" fill="#aa713b" stroke="#e8be73" stroke-width="4"/><rect x="10" y="12" width="134" height="185" fill="#f1e6c7"/><rect x="43" y="-6" width="68" height="30" rx="5" fill="url(#inq-ivory)"/><path d="M31 48h89" stroke="#6b5b41" stroke-width="7"/>${repeat(4,i=>`<g transform="translate(24 ${74+i*29})"><path d="M0 0l6 6 10-13" stroke="#597250" fill="none" stroke-width="4"/><path d="M26 1h68" stroke="#ab9673" stroke-width="4"/></g>`)}</g><g transform="translate(141 152) rotate(8 80 54)"><rect x="11" y="-10" rx="3" width="29" height="16" fill="#e6b356"/><path d="M0 4h46l9-18h54l11 18h39v95H0Z" fill="url(#inq-ivory)"/><rect y="22" width="159" height="67" fill="#343f3c"/><rect x="115" y="7" width="27" height="9" fill="#36413f"/><circle cx="79" cy="54" r="50" fill="#384241" stroke="#e9dcb6" stroke-width="4"/><circle cx="79" cy="54" r="38" fill="#1d292e" stroke="#657572" stroke-width="7"/><circle cx="79" cy="54" r="24" fill="#335761"/><circle cx="70" cy="44" r="10" fill="#a8d3c7"/><circle cx="23" cy="38" r="6" fill="#eca859"/></g>`;
const drawings=[parcel+cone+satellite,parcel+pin,parcel+cone.replaceAll('160 91','160 124')+drone,parcel+layers,evidence];
fieldNotes.insertAdjacentHTML('beforeend',`<svg class="tool-art" viewBox="0 0 320 290" aria-hidden="true"><defs>${grad('inq-brass','#ffe3a0','#c17d30')}${grad('inq-ivory','#fff5d5','#889993')}<linearGradient id="inq-ray" x2="0" y2="1"><stop stop-color="#ffd57d" stop-opacity=".65"/><stop offset="1" stop-color="#ffd57d" stop-opacity=".12"/></linearGradient></defs><ellipse cx="160" cy="146" rx="137" ry="137" fill="#809264" fill-opacity=".07" stroke="#95a275" stroke-opacity=".28" stroke-dasharray="2 7"/>${drawings.map((d,i)=>`<g data-tool-art="${i}">${d}</g>`).join('')}</svg>`);

// Use a seeded texture so that toggling the estimate preserves the same strata.
let seed=127;const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const vessel=document.querySelector('.inq-vessel');
const baseY=250, depth=165, first=depth*4499/12800;
const prism=(height,extra)=>`<g transform="translate(0 ${baseY-height})"><path d="M106-38l158 38 121-48v${height}l-121 48-158-38Z" fill="url(#inq-earth)"/><path d="M264 0l121-48v${height}l-121 48Z" fill="#170e09" opacity=".38"/><path d="M106-38l158 38 121-48-158-37Z" fill="url(#inq-mulch)" stroke="#d8aa70" stroke-width="1.4"/>${repeat(180,()=>{const a=random(),b=random();return `<ellipse cx="${(106+158*a+121*b).toFixed(1)}" cy="${(-38+38*a-47*b).toFixed(1)}" rx="${(random()*3+.55).toFixed(1)}" ry="1.1" fill="${random()>.5?'#edc592':'#1f150f'}" opacity=".65"/>`})}${extra?`<path d="M106 ${height-first-38}l158 38 121-48" stroke="#ffedb3" stroke-dasharray="6 4" fill="none" stroke-width="2.4"/>`:''}</g>`;
vessel.innerHTML=`<svg viewBox="0 -10 470 278"><defs>${grad('inq-mulch','#64432d','#b7844f')}<pattern id="inq-earth" width="120" height="84" patternUnits="userSpaceOnUse"><rect width="120" height="84" fill="#825334"/>${repeat(470,()=>`<ellipse cx="${Math.round(120*random())}" cy="${Math.round(84*random())}" rx="${(.7+random()**3*5).toFixed(1)}" ry="${(.6+random()**3*2).toFixed(1)}" fill="${['#291f16','#eec587','#9c7240','#422a1b'][Math.floor(random()*4)]}" opacity=".51"/>`)}</pattern></defs><ellipse cx="240" cy="211" rx="182" ry="41" fill="#111b13" opacity=".36"/><g stroke="#d8cb94" fill="none" stroke-dasharray="4 4" opacity=".75"><path d="M106 47l158 38 121-48-158-37Z M106 47v165M385 37v165M264 85v165M227 0v165"/></g><g class="volume-low">${prism(first,false)}</g><g class="volume-high">${prism(depth,true)}</g><path d="M87 47v165${repeat(21,i=>`M87 ${47+8.25*i}h${i%5?6:13}`)}" stroke="#e1d9b8" fill="none"/><path d="M77 ${212-first}h33" stroke="#ffda84" stroke-width="3"/><text x="74" y="53" text-anchor="end">100%</text><text x="73" y="${218-first}" text-anchor="end">≈35%</text><text x="74" y="219" text-anchor="end">0</text></svg>`;
// Schematic field parcels use the original province polygons and survey locations.
const chart=$('patrol-map');
const defs=chart.querySelector('defs');defs.insertAdjacentHTML('beforeend',`<pattern id="inq-grid" patternUnits="userSpaceOnUse" width="38" height="38"><path d="M0 38V0H38" stroke="#acc799" stroke-opacity=".17" fill="none"/></pattern><pattern id="inq-fields" patternUnits="userSpaceOnUse" width="184" height="144" patternTransform="rotate(-23)"><rect width="184" height="144" fill="#293224"/>${repeat(8,j=>repeat(8,i=>`<g transform="translate(${23*i} ${18*j})"><rect width="22.5" height="17.7" fill="${['#445b39','#485940','#58633e','#596844','#4d6046','#625f40','#354833'][Math.floor(random()*7)]}"/><path d="${random()>.5?'M3 0v18m4 0V0m4 0v18m4 0V0m4 0v18':'M0 3h23M0 7h23M0 11h23M0 15h23'}" stroke="#b3bf87" opacity=".13"/></g>`))}</pattern><radialGradient id="inq-sweep"><stop stop-color="#ffe393" stop-opacity="0"/><stop offset="1" stop-color="#f6d98a" stop-opacity=".24"/></radialGradient>`);
$('province-shapes').insertAdjacentHTML('beforebegin',`<rect width="480" height="310" fill="url(#inq-grid)"/><g transform="translate(438 30)"><path d="M0 0L-7 24 0 19 7 24Z" fill="#eccb88"/><path d="M0 0V19L7 24Z" fill="#95845e"/><text x="0" y="-5" text-anchor="middle">N</text></g>`);
const beam=$('beam-edge');
for(const c of [$('beam').firstElementChild,beam])c.setAttribute('r','40');
beam.setAttribute('fill','url(#inq-sweep)');beam.setAttribute('stroke-width','2');
beam.insertAdjacentHTML('afterend',`<g id="sight" fill="none" stroke="#ffe6aa"><circle r="45" stroke-dasharray="1 4"/><path d="M-49 0h14M49 0H35M0-49v14M0 49V35M-5 0H5M0-5V5" stroke-width="1.6"/></g>`);
chart.querySelector('g[clip-path] path').setAttribute('stroke','#ffdd82');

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
let x=0,y=0;
shine(305,146);
function shine(a,b) {
  x=Math.max(48,clamp(a,432)); y=Math.max(48,clamp(b,262));
  $('sight').setAttribute('transform','translate('+x+' '+y+')');
  for (const c of [$('beam').firstElementChild,$('beam-edge')]) {c.setAttribute('cx',x);c.setAttribute('cy',y);}
}
function point(e) {const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse());shine(p.x,p.y);}
map.addEventListener('pointermove',point);map.addEventListener('pointerdown',point);
map.addEventListener('keydown',e=>{const delta={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(delta){e.preventDefault();shine(x+delta[0],y+delta[1]);}});

// A forty-month drive through a schematic landscape, drawn from above.
const routeScene=$('tracks').parentElement;
const notes=routeScene.lastElementChild;
const route='M40 175C110 175 92 78 183 78S282 211 365 162S415 62 481 62';
const orchard=(x,y,scale)=>`<g transform="translate(${x} ${y}) scale(${scale})"><ellipse cx="4" cy="4" rx="12" ry="9" fill="#1b251aa8"/><circle r="10" fill="#435e34"/><circle cx="-4" cy="-4" r="7.6" fill="#778c42"/><circle cx="3" cy="-3" r="6" fill="#627d3a"/><circle cx="-6" cy="-6" r="3.6" fill="#a8ae5c"/></g>`;
const lane=$('tracks');
const oldTruck=$('track-truck');oldTruck.remove();
lane.innerHTML=`<svg viewBox="0 0 520 244" preserveAspectRatio="xMidYMid meet"><defs>
<pattern id="crop-band" patternUnits="userSpaceOnUse" width="9" height="11" patternTransform="rotate(29)"><path d="M3 0v11" stroke="#c8c57c" stroke-width="2" opacity=".36"/><path d="M6 0v11" stroke="#2d4028" stroke-width="1.4" opacity=".5"/></pattern>
<pattern id="turned-band" href="#crop-band" patternTransform="rotate(-61)"/>
<clipPath id="route-clip"><rect x="3" y="2" width="514" height="238" rx="18"/></clipPath></defs>
<g clip-path="url(#route-clip)"><rect width="520" height="244" fill="#495637"/>
<g transform="rotate(29 260 122)">${repeat(5,j=>repeat(7,i=>`<rect x="${i*108-110}" y="${j*110-156}" width="104" height="106" fill="${['#78834d','#7a6742','#4d6a42','#8e854b','#5f763f','#777347'][(j*3+i*5+i*j)%6]}"/>`))}</g>
<path d="M0 0H520V244H0Z" fill="url(#crop-band)"/><path d="M35 0H160L25 244H0V65ZM355 0H462L326 244H218Z" fill="url(#turned-band)"/>
${repeat(47,i=>orchard(i*12,12+Math.sin(i*.58)*6,.5+random()*.69))}${repeat(21,i=>orchard(100+i*14,223+Math.sin(i*.7)*8,.65+random()*.58))}
${repeat(8,i=>orchard(479-i*6,143+i*11,1.1))}${repeat(7,i=>orchard(34+i*5,43+i*9,.92))}
<g fill="none" stroke-linecap="round"><path d="${route}" stroke="#362b20" stroke-opacity=".46" stroke-width="53"/><path id="month-road" d="${route}" stroke="#ae8c60" stroke-width="44"/><path d="${route}" stroke="#c5a573" stroke-width="38"/><path d="${route}" stroke="#b58f5b" stroke-width="9"/></g>
<g id="tread-months"></g><g id="year-posts"></g><g id="truck-location"><g id="haul-position"><g transform="rotate(-90) translate(-19 -32)"><rect x="0" y="2" width="43" height="67" rx="7" fill="#20180877"/><path d="M1 8v18M39 8v18M1 48v10M39 48v10" stroke="#201c15" stroke-width="5"/><rect x="3" y="0" width="34" height="45" rx="2" fill="#574633" stroke="#d7c9a7" stroke-width="2.6"/>${repeat(45,i=>`<circle cx="${7+random()*25}" cy="${5+random()*33}" r="${2+random()*3}" fill="${['#352319','#644329','#433120'][i%3]}"/>`)}<path d="M2 44h36v16l-5 5H7l-5-5Z" fill="#e6a331" stroke="#704021" stroke-width="1.5"/><path d="M5 51h30l-3 8H8Z" fill="#213d43"/><path d="M6 62h6m16 0h6" stroke="#fff4b2" stroke-width="3"/></g></g></g></g></svg>`;
const roadPath=$('month-road'),roadLength=roadPath.getTotalLength();
function roadPose(f){
  const a=roadPath.getPointAtLength(f*roadLength),p=roadPath.getPointAtLength(f*roadLength-1),q=roadPath.getPointAtLength(f*roadLength+1);
  return `translate(${a.x} ${a.y}) rotate(${Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI})`;
}
const months=Array.from({length:40},(_,i)=>$('tread-months').appendChild(svgNode('path',{d:'M-5-13l8 2v6l-8-2Z M-5 13l8-2V5l-8 2Z',transform:roadPose(i/39)})));
$('year-posts').innerHTML=[[42,224],[165,37],[303,221],[413,42]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><rect x="-29" y="-16" rx="6" width="58" height="25" fill="#20291f" stroke="#c4bd8a"/><text y="2" text-anchor="middle">${2017+i}</text></g>`).join('');
const truckPose=$('haul-position');truckPose.id='track-truck';
const routeHint=notes.querySelector('small');routeScene.append(routeHint);routeScene.prepend(notes);
// Keep the original boundaries and coordinates. The emblems identify the three cities.
const region=$('net-provinces').ownerSVGElement;
region.classList.add('coop-map');
region.querySelector('defs').insertAdjacentHTML('beforeend',`<pattern id="coop-weave" patternUnits="userSpaceOnUse" width="54" height="54"><path d="M0 0H54V54H0Z" fill="none" stroke="#b4c69a" stroke-opacity=".14"/><path d="M0 27h54M27 0v54" stroke="#c4ce93" stroke-opacity=".055"/></pattern><radialGradient id="coop-aura"><stop stop-color="#efd388" stop-opacity=".4"/><stop offset="1" stop-color="#d9a348" stop-opacity="0"/></radialGradient>`);
$('net-provinces').parentElement.insertAdjacentHTML('afterend',`<rect width="465" height="336" fill="url(#coop-weave)"/><g fill="none" stroke="#bdc995" stroke-opacity=".14">${repeat(11,i=>`<path d="M-12 ${296-i*7}q90 17 108 51t90 8M${175+i*8} -8Q220 55 ${297+i*5} 30T478 ${147+i*6}"/>`)}</g><path id="coop-zone" d="M60 226L338 73 304 302Z" fill="#ddb059" opacity="0"/>`);
region.querySelector('.net-cities').insertAdjacentHTML('beforebegin',`<g id="coop-emblems">${[[60,226],[338,73],[304,302]].map(([a,b],i)=>`<g transform="translate(${a} ${b})"><circle r="44" fill="url(#coop-aura)"/><circle r="21" fill="#253126" stroke="#ecd094" stroke-width="1.5"/><path d="M-14 10H14M-11 9V-4H-4V9M-4 9V-12H4V9M5 9V-7H11V9" stroke="#eace8c" stroke-width="2.4" fill="#7d673f"/><path d="M0-9v15M-8-1V6M8-4V6" stroke="#fcedbf" stroke-width="2" stroke-dasharray="2 2"/></g>`).join('')}</g>`);
region.querySelectorAll('.net-cities circle').forEach(c=>c.remove());
region.querySelectorAll('.net-cities text').forEach((label,i)=>{const [x,y]=[[40,266],[242,312],[368,81]][i];label.setAttribute('x',x);label.setAttribute('y',y)});
region.insertAdjacentHTML('beforeend',`<g transform="translate(154 182)"><circle r="42" fill="url(#coop-aura)"/><circle r="24" fill="#203d35" stroke="#e2d09e" stroke-width="1.5"/>
<path d="M-16 9q8-3 16 0t16 0M-12 14q7-2 12 0t12 0" stroke="#8cbead" fill="none"/><path d="M-5 0l-1 10M0 0l2 11" stroke="#f7d697" stroke-width="1.5"/><path d="M-16-5Q-5 8 4 0L7-11Q7-15 12-11L9-9 7 2Q-3 10-16-5" fill="#f8f5e4"/><path d="M-13-4L-4 1-7-6" fill="#8eaba2"/><circle cx="9" cy="-12" r="2" fill="#e68054"/><path d="M11-12l7 2-7 1" fill="#f3bb67"/></g>`);
const phaseText=document.createElement('div');phaseText.className='coop-time';
phaseText.innerHTML=['2023.03　反映线索','2023.05　三地协作','2024　机制形成'].map(v=>`<span>${v}</span>`).join('');region.before(phaseText);
function cooperationProgress(phase){
  const index=phase[2]>.05?2:phase[1]>.05?1:0;
  [...phaseText.children].forEach((el,i)=>el.classList.toggle('active',i===index));
  $('coop-zone').setAttribute('opacity',.13*phase[1]);
  $('coop-emblems').setAttribute('opacity',.64+phase[1]*.36);
}
// Three equal-volume blocks share a single scale. Area is reported independently.
const gauge=document.querySelector('.inq-gauge');
gauge.innerHTML=`<svg viewBox="0 0 480 191"><defs><pattern id="soil-tick" width="42" height="36" patternUnits="userSpaceOnUse"><rect width="42" height="36" fill="#825934"/>${repeat(68,i=>`<ellipse cx="${42*random()}" cy="${36*random()}" rx="${.45+2*random()}" ry="${.35+random()}" fill="${['#4c3221','#b9935d','#412f22','#aa7546'][i%4]}"/>`)}</pattern></defs>
${repeat(3,i=>`<g transform="translate(${94+146*i} 137)"><ellipse rx="71" ry="24" fill="#152015" opacity=".58"/><path d="M-61-22L0-45 61-22 0 0Z" transform="translate(0 20)" fill="#434b38"/>
<path d="M-61-87L0-110 61-87 0-65Z M-61-87V-2L0 20 61-2V-87 M0-65V20 M0-110V-25L61-2M0-25L-61-2" stroke="#b2af86" stroke-dasharray="4 4" fill="none" opacity=".8"/>
<g class="soil-qty"><path class="soil-face" fill="url(#soil-tick)"/><path class="soil-side" fill="#201009" opacity=".4"/><g class="soil-lid"><path d="M-61-22L0-45 61-22 0 0Z" stroke="#e8bc7e" fill="#986437"/>${repeat(90,k=>{const a=random(),b=random();return `<ellipse cx="${(-58+58*a+58*b).toFixed(2)}" cy="${(-22+21*a-21*b).toFixed(2)}" rx="${1+random()*1.6}" ry="1" fill="${['#4f341c','#c99053','#ecc383','#77512e'][k%4]}"/>`})}</g></g>
<g class="soil-flag"><path d="M-61-87L0-110 61-87 0-65Z" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M0-110v-14h-29" stroke="currentColor" stroke-width="1.7"/><text x="-34" y="-119" text-anchor="end">标准</text></g>
<text class="soil-unit" text-anchor="middle" y="48">${500*(i+1)} m³</text></g>`)}
</svg>`;
const quantities=[...gauge.querySelectorAll('.soil-qty')];
function showQuantity(amount,limit){
  quantities.forEach((g,i)=>{
    const h=85*clamp(amount/500-i);
    g.style.visibility=h>0?'visible':'hidden';
    g.querySelector('.soil-face').setAttribute('d',`M-61 -2l61 22 61-22v${-h}l-61 22-61-22Z`);
    g.querySelector('.soil-side').setAttribute('d',`M0 20l61-22v${-h}l-61 22Z`);
    g.querySelector('.soil-lid').setAttribute('transform',`translate(0 ${20-h})`);
    g.nextElementSibling.style.visibility=500*(i+1)===limit?'visible':'hidden';
    g.parentElement.classList.toggle('limit-cell',500*(i+1)===limit);
  });
}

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
const prev = $('prevScene'), next = $('nextScene');
function jump(offset){
  const i = active+offset;
  if(!steps[i])return;
  steps[i].scrollIntoView({behavior:'instant',block:'start'});
  update();
  if((prev.disabled||next.disabled) && document.activeElement===document.body)(prev.disabled?next:prev).focus({preventScroll:true});
}
prev.onclick=()=>jump(-1);next.onclick=()=>jump(1);
const guide=$('patrol-guide').querySelector('span');
const coarse=matchMedia('(pointer: coarse)');
const guideText=()=>{guide.textContent=coarse.matches?'轻触地图，寻找盗采地块':'移动光圈，寻找盗采地块'};
guideText();coarse.addEventListener('change',guideText);
function showScene(index) {
  if (index === active) return;
  active = index;
  prev.disabled=index===0;next.disabled=index===steps.length-1;
  for (const [button,delta,word] of [[prev,-1,'上一节'],[next,1,'下一节']]) {
    const name=steps[index+delta]?.querySelector('h3')?.textContent;
    button.title=name?word+' · '+name:word;button.setAttribute('aria-label',button.title);
  }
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
  const line = stacked ? inset + stage.offsetHeight + (innerHeight-inset-stage.offsetHeight)*.32 : innerHeight * .49;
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
      truckPose.parentNode.setAttribute('transform',roadPose(document.body.classList.contains('reduced-motion')?n/39:travel));
      $('tracks').style.setProperty('--travel', travel*100+'%');
      $('month-date').textContent = (2017+Math.floor(n/12))+' 年 '+(n%12+1)+' 月';
      $('month-count').textContent = '第 '+(n+1)+' / 40 个月';
      break;
    }
    case 'network': {
      const phase = dates.map(p=>clamp((line-p.getBoundingClientRect().top+innerHeight*.09)/(innerHeight*.19)));
      cooperationProgress(phase);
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
  $('inspect').textContent=open?'返回现场查获量':'对比最终鉴定量';
};
const chain=[['卫星监测','发现地表变化'],['北斗定位','定位异常区域'],['无人机测绘','测量范围和体积'],['数据库套合','核对土地性质和保护边界'],['人工调查取证','确认数量、运输去向、行为人和许可手续']];
const buttons=[];
for(const [title,steps] of [['发现线索',chain.slice(0,4)],['形成证据',chain.slice(4)]]){
  const group=document.createElement('fieldset');
  group.appendChild(document.createElement('legend')).textContent=title;
  $('inq-tools').append(group);
  for(const [name,detail] of steps){
    const node=document.createElement('li');
    const entry=document.createElement('button');entry.type='button';entry.textContent=name;
    entry.setAttribute('aria-controls','tool-result');node.append(entry);
    entry.onclick=()=>chooseTool(btn);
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
    list.children[i].firstElementChild.setAttribute('aria-pressed',String(chosen));
    fieldNotes.querySelectorAll('[data-tool-art]')[i].classList.toggle('chosen',chosen);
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
  showQuantity(amount,limit);
  $('slider-amount').textContent=$('amount-out').textContent=amount+' 立方米';
  $('limit-out').innerHTML='<span>'+(met?'已达到':'未达到')+' '+limit+' 立方米数量标准</span>毁坏面积标准　'+(limit===500?3:6)+' 亩';
}
$('land-kind').addEventListener('change',measure);
$('inq-amount').addEventListener('input',measure);
$('inq-ruler').addEventListener('focusin',()=>revealStep($('inq-ruler')));
measure();
