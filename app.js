import * as THREE from "three";

const canvas = document.querySelector("#soil-canvas");
const loading = document.querySelector("#loading-screen");
const motionToggle = document.querySelector("#motion-toggle");
const progressFill = document.querySelector("#progress-fill");
const progressLabel = document.querySelector("#progress-label");
const statusTitle = document.querySelector("#status-title");
const statusDetail = document.querySelector("#status-detail");
const scaleLabel = document.querySelector("#scale-label");
const scaleValue = document.querySelector("#scale-value");
const topLayerLabel = document.querySelector("#layer-top-label");
const middleLayerLabel = document.querySelector("#layer-middle-label");
const baseLayerLabel = document.querySelector("#layer-base-label");
const naturalLabel = document.querySelector("#natural-label");
const miningLabel = document.querySelector("#mining-label");

let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.body.classList.toggle("reduced-motion", reducedMotion);
let activeScene = 0;
let erosionMode = "water";
let soilSceneActive = true;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 800 ? 1.35 : 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = window.innerWidth >= 800;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x6e7967);
scene.fog = new THREE.Fog(0x6e7967, 14, 32);

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(9.5, 6.4, 11.5);
camera.lookAt(0, 0, 0);

scene.add(new THREE.HemisphereLight(0xdde5d2, 0x392117, 2.4));
const sun = new THREE.DirectionalLight(0xffe3bc, 3.2);
sun.position.set(-7, 12, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -15;
sun.shadow.camera.right = 15;
sun.shadow.camera.top = 15;
sun.shadow.camera.bottom = -15;
scene.add(sun);

const world = new THREE.Group();
scene.add(world);

function material(color, roughness = 0.9, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

const soilMat = material(0x24170f, 1);
const midSoilMat = material(0x4a2e1d, 1);
const clayMat = material(0x996842, 1);
const grassMat = material(0x74824d, 1);
const darkMat = material(0x222722, 0.9);
const rustMat = material(0xb44e2e, 0.8);
const steelMat = material(0x3f4b4c, 0.55, 0.1);

function mesh(geometry, mat, position = [0, 0, 0]) {
  const object = new THREE.Mesh(geometry, mat);
  object.position.set(...position);
  object.castShadow = true;
  object.receiveShadow = true;
  return object;
}

const profile = new THREE.Group();
world.add(profile);

// The cut faces and the planting plan share a seed, so rotation never reshuffles the field.
let fieldSeed=53712;
function rand() {
  fieldSeed=(Math.imul(1664525,fieldSeed)+1013904223)>>>0;
  return fieldSeed / 4294967296;
}
const tau=Math.PI*2;
const rows=15, perRow=13, pitch=.51;
const rowX=i=>(i-(rows-1)*.5)*pitch;
const rowZ=j=>(j-(perRow-1)*.5)*.385;

function fieldTexture(w,h,paint) {
  const tile=document.createElement('canvas');
  tile.width=w;tile.height=h;
  const ctx=tile.getContext('2d');
  paint(ctx,w,h);
  const tex=new THREE.CanvasTexture(tile);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  return tex;
}

// A shared facet atlas gives the four walls the same grain size and different details.
function sectionArt(level) {
  const palettes=[
    ['#231b16','#423428','#30241d','#39281e','#171514','#a6875b'],
    ['#493325','#745039','#583926','#694531','#412d24','#c28e62'],
    ['#825438','#b37d52','#996540','#a87550','#68412e','#e6b887']
  ];
  const p=palettes[level];
  const height=[200,220,340][level];
  return fieldTexture(2048,height,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    [0,.21,.65,1].forEach((k,i)=>grad.addColorStop(k,p[i]));
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    // Very fine grains over broad, broken sediment streaks.
    const grit=c.getImageData(0,0,w,h),a=grit.data;
    for(let y=0;y<h;y++) {
      const shift=3*Math.sin(y*.17)+1.6*Math.sin(y*.91);
      for(let x=0;x<w;x++){
        const j=(y*w+x)*4;
        const g=(rand()+rand()-1)*23+shift+3*Math.sin(x*.036+y*.041)+3*Math.sin(x*.017-y*.073);
        a[j]+=g;a[j+1]+=g*.86;a[j+2]+=g*.71;
      }
    }
    c.putImageData(grit,0,0);
    for(let i=0;i<2050;i++){
      const x=w*rand(), y=h*rand(), r=1+Math.pow(rand(),3)*14;
      c.fillStyle=rand()<.55?p[4]:p[5];c.globalAlpha=.05+rand()*.17;
      c.beginPath();c.ellipse(x,y,r*(1+level*.7),r*(.16+rand()*.52),rand()*.45-.23,0,tau);c.fill();
    }
    for(let i=0;i<3900;i++){
      const x=w*rand(), y=h*rand(), r=.45+Math.pow(rand(),6)*(i<210?12:3.3);
      const l=r*(.35+rand()*.55),q=rand()*.7-.35;
      c.save();c.translate(x,y);c.rotate(q);c.globalAlpha=.21+rand()*.53;
      c.fillStyle=p[4];c.beginPath();c.ellipse(0,1,r,l,0,0,tau);c.fill();
      if(rand()>.36){
        c.fillStyle=rand()<.65?p[3]:p[5];
        c.beginPath();c.moveTo(-r,-.13*l);c.lineTo(-r*.48,-l);c.lineTo(r*.54,-.86*l);
        c.lineTo(r,.09*l);c.lineTo(r*.3,l*.6);c.lineTo(-r*.55,l*.5);c.fill();
      }
      c.restore();
    }
    c.globalAlpha=1;
    if(level===0){
      c.lineCap='round';
      function root(x,y,dx,len,thickness,depth){
        const parts=depth===0?5:10;
        for(let i=0;i<parts;i++){
          const nx=x+dx*len/parts+(rand()-.5)*len*.092,ny=y+len/parts*(.7+.46*rand());
          c.strokeStyle=depth===2?'#debe89b5':'#d1aa738c';
          c.lineWidth=Math.max(.55,thickness*(1-i/parts));
          c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke();
          if(depth>0 && rand()<.45)root(nx,ny,dx*.4+(rand()<.5?1:-1)*(.34+rand()*.82),len*(.1+.23*rand()),thickness*.53,depth-1);
          x=nx;y=ny;dx=dx*.88+(rand()-.5)*.44;
        }
      }
      for(let i=0;i<rows;i++){
        const x=(rowX(i)/8+.5)*w;
        for(let j=-2;j<=2;j++)root(x+rand()*12-6,-2,j*.31,(.38+.56*rand())*h*(1-.18*Math.abs(j)),2+rand()*2,2);
      }
    }
  });
}
// Match each side of the gently varying horizons at every thickness.
function horizon(x,z,boundary) {
  const f=boundary===1?1.3:2.9;
  return .054*Math.sin(x*2.1+z*1.38+f)+.026*Math.cos(x*5.1-z*3.6+f)+.011*Math.sin(x*11+z*9);
}
function stratum(level,height,y){
  const g=new THREE.BoxGeometry(8,height,5.4,72,1,48);
  const pos=g.attributes.position, normals=g.attributes.normal, uv=g.attributes.uv;
  const tints=[], slim=pos.clone();
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getZ(i),v=pos.getY(i),boundary=level+(v<0?1:0);
    const offset=(boundary===0||boundary===3)?0:horizon(x,z,boundary);
    pos.setY(i,v+offset);
    slim.setY(i,v+(level===1 && v>0?0:offset));
    const side=normals.getX(i),face=normals.getZ(i);
    const m=side>.5?.59:side<-.5?.87:face<-.5?.70:1;
    tints.push(m,m,m);
    if(Math.abs(side)>.5)uv.setX(i,.04+uv.getX(i)*.675);
  }
  if(level===1)g.morphAttributes.position=[slim];
  g.setAttribute('color',new THREE.Float32BufferAttribute(tints,3));
  const mat=new THREE.MeshBasicMaterial({map:sectionArt(level),vertexColors:true,toneMapped:false});
  const layer=new THREE.Mesh(g,mat);
  layer.position.y=y;profile.add(layer);
  return layer;
}
const baseLayer=stratum(2,1.7,-1.85);
const midLayer=stratum(1,1.1,-.45);
const topLayer=stratum(0,1,.6);

const topSurface=new THREE.Group(),crops=new THREE.Group();
profile.add(topSurface,crops);
const ground=new THREE.PlaneGeometry(8,5.4,160,80);
ground.rotateX(-Math.PI/2);
const land=ground.attributes.position;
for(let i=0;i<land.count;i++){
  const x=land.getX(i),z=land.getZ(i);
  const edge=Math.min(1,(4-Math.abs(x))/.2,(2.7-Math.abs(z))/.22);
  const hill=Math.pow(.5+.5*Math.cos(tau*x/pitch),2);
  land.setY(i,.003+Math.max(0,edge)*(.008+.069*hill+rand()*.011));
}
ground.computeVertexNormals();
const mulch=fieldTexture(1024,768,(c,w,h)=>{
  c.fillStyle='#5b442a';c.fillRect(0,0,w,h);
  for(let i=0;i<rows;i++){
    const x=(rowX(i)/8+.5)*w;
    const band=c.createLinearGradient(x-32,0,x+32,0);
    ['#271e14','#52391d','#44311b','#281c11','#271e14'].forEach((col,j)=>band.addColorStop(j*.25,col));
    c.fillStyle=band;c.fillRect(x-33,0,66,h);
  }
  for(let i=0;i<17000;i++){
    c.fillStyle=['#d9b46860','#382715ab','#81612e9c','#1a1a11a6'][i%4];
    c.fillRect(w*rand(),h*rand(),.6+rand()*3.4,.7+rand()*4);
  }
});
topSurface.add(new THREE.Mesh(ground,new THREE.MeshBasicMaterial({map:mulch,toneMapped:false})));

// Small indexed meshes carry the painted light through the whole leaf, including its crease.
function batch(){
  const xyz=[],rgb=[],indices=[];
  function vertex(p,c){
    xyz.push(...p);rgb.push(c.r,c.g,c.b);return xyz.length/3-1;
  }
  function tri(a,b,c){indices.push(a,b,c)}
  function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
  function geo(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));g.setIndex(indices);
    return g;
  }
  return {vertex,tri,quad,geo};
}
const tint=(c,f=1)=>new THREE.Color(c).multiplyScalar(f);
const foliage=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false});
function spindle(b,points,radii,colors,sides=5){
  let prev;
  for(let k=0;k<points.length;k++){
    const [x,y,z]=points[k],r=radii[k],ring=[];
    for(let j=0;j<sides;j++){
      const a=tau*j/sides;
      ring.push(b.vertex([x+Math.cos(a)*r,y,z+Math.sin(a)*r],tint(colors[k],.82-.24*Math.cos(a)+.13*Math.sin(a))));
    }
    if(prev)for(let j=0;j<sides;j++){
      const n=(j+1)%sides;b.quad(prev[j],prev[n],ring[n],ring[j]);
    }
    prev=ring;
  }
}
function cornPlant(variant){
  const b=batch();
  spindle(b,[[0,0,0],[0,.40,0],[0,.80,0],[0,.98,0]],[.023,.02,.012,.005],[0x516426,0x8ca339,0xb0ba46,0xe9b958]);
  const az=variant*.47;
  for(let k=0;k<10;k++){
    const h=.085+k*.073, a=az+k*2.91+rand()*.42;
    const reach=(.22+Math.sin((k+1)/11*Math.PI)*.128)*(k>7?.77:1);
    const lift=.082+k*.02, fall=.27-.017*k;
    const width=(.043+.018*Math.sin(k*.35))*(k>7?.8:1);
    const twist=(rand()-.5)*.86;
    let prev;
    for(let j=0;j<=6;j++){
      const t=j/6, d=reach*(.56*t+.44*t*t),angle=a+twist*t;
      const y=h+lift*t+fall*4*t*(1-t)*.64-(k<6?.15:.05)*t*t;
      const w=width*Math.pow(Math.sin(Math.PI*(.075+.925*t)),.79);
      const row=[];
      const col=tint(k<2?0x64832c:k<5?0x599332:k<8?0x81b439:0xa9c53a,
        (.55+.62*t)*(.90-.16*Math.cos(a)+.08*Math.sin(a))*(.93+.07*variant));
      for(let side=-1;side<=1;side++){
        const across=w*side;
        const tone=col.clone().multiplyScalar(side===0?1.37:side===1?.62:.88);
        if(j>=5)tone.lerp(tint(0xd7bf45),k<3?.35:.12);
        row.push(b.vertex([d*Math.cos(angle)-across*Math.sin(angle),
          y-Math.abs(across)*.36+across*Math.sin(t*4+a)*.54,d*Math.sin(angle)+across*Math.cos(angle)],tone));
      }
      if(prev)for(let side=0;side<2;side++)b.quad(prev[side],row[side],row[side+1],prev[side+1]);
      prev=row;
    }
  }
  // One angled ear in a split husk, followed by the pollen-bearing tassel.
  const ear=az+1.2,at=(r,y,offset=0)=>[r*Math.cos(ear+offset),y,r*Math.sin(ear+offset)];
  spindle(b,[at(.017,.34),at(.056,.43),at(.09,.53),at(.121,.61),at(.13,.64)],
    [.012,.051,.045,.029,.002],[0x62852b,0x9aae37,0xf5b52e,0xffcf47,0xb9661a],7);
  for(const dir of [-1,1]){
    const p=b.vertex(at(.01,.34),tint(0x558131)),q=b.vertex(at(.13,.46,dir*.34),tint(0x92b837));
    b.tri(p,q,b.vertex(at(.176,.586,dir*.38),tint(0xe6d453)));
  }
  for(let i=0;i<6;i++){
    const a=i*2.4, r=i===0?.006:.044+rand()*.041,peak=i===0?1.125:1.035+rand()*.055;
    const p=(f,y)=>[Math.cos(a)*r*f,y,Math.sin(a)*r*f];
    spindle(b,[p(0,.899),p(.72,.99),p(1,peak)],[.004,.010,.001],[0xc29236,0xf6bd50,0xffe198],3);
  }
  return b.geo();
}
const types=[0,1,2,3].map(cornPlant);
const placement=new THREE.Object3D();
for(let i=0;i<rows;i++){
  const stalks=new THREE.InstancedMesh(types[i%4],foliage,perRow);
  stalks.position.x=rowX(i);
  for(let j=0;j<perRow;j++){
    const h=.88+rand()*.2+.068*Math.cos(i*.81-j*.48);
    placement.position.set((rand()-.5)*.051,0,rowZ(j)+(rand()-.5)*.095);
    placement.rotation.set((rand()-.5)*.081,rand()*tau,(rand()-.5)*.065);
    placement.scale.set(.98+rand()*.16,h,.99+rand()*.14);
    placement.updateMatrix();stalks.setMatrixAt(j,placement.matrix);
    const light=.77+rand()*.32;
    stalks.setColorAt(j,new THREE.Color(light*(.82+rand()*.32),light,light*(.78+rand()*.42)));
  }
  crops.add(stalks);
}

// The margins are rooted in the soil, independent of the swaying stalks.
const verge=batch();
function tuft(x,z,size) {
  const hue=[0x849c39,0x758a28,0xb7b94b,0x4f792f,0x91a739][Math.floor(rand()*5)];
  for(let i=0;i<8;i++){
    const a=rand()*tau,r=.022+rand()*.105,dx=Math.cos(a),dz=Math.sin(a),wid=.009+rand()*.015;
    const h=(.06+.14*rand())*size, base=tint(0x42512b),tip=tint(hue,.85+rand()*.4);
    const l=verge.vertex([x-wid*dz,.007,z+wid*dx],base),m=verge.vertex([x+wid*dz,.007,z-wid*dx],base);
    const v=verge.vertex([x+dx*r*.36+wid*dz,.046+h*.55,z+dz*r*.36-wid*dx],tip);
    const u=verge.vertex([x+dx*r*.36-wid*dz,.046+h*.55,z+dz*r*.36+wid*dx],tip);
    verge.quad(l,m,v,u);verge.tri(v,u,verge.vertex([x+dx*r,.04+h,z+dz*r],tip));
  }
}
function wildflower(x,z,h,cream){
  const stem=tint(0x99a542),col=tint(cream?0xfff1c2:0xffc533);
  verge.tri(verge.vertex([x-.008,.02,z],stem),verge.vertex([x+.008,.02,z+.006],stem),verge.vertex([x,h,z],stem));
  const mid=verge.vertex([x,h,z],tint(0xffac25));
  for(let i=0;i<5;i++){
    const a=tau*i/5;
    const edge=t=>verge.vertex([x+.035*Math.cos(t),h+.009-.017*Math.sin(t),z+.029*Math.sin(t)],col);
    verge.tri(mid,edge(a-.51),edge(a+.51));
  }
}
for(let side of [-1,1]){
  for(let direction=0;direction<2;direction++){
    const span=direction?5.4:8, outward=direction?4:2.7;
    const coordinate=(u,v)=>direction?[side*(outward-v),u]:[u,side*(outward-v)];
    for(let i=0;i<span*44;i++){
      const u=(rand()-.5)*(span-.1),v=.018+rand()*.275;
      tuft(...coordinate(u,v),.61+rand()*.56+.25*Math.cos(u*5));
    }
    for(let i=0;i<span*1.45;i++){
      const u=(rand()-.5)*(span-.42),color=rand()>.42;
      for(let j=0;j<4;j++)wildflower(...coordinate(u+(rand()-.5)*.26,.04+rand()*.195),.165+rand()*.143,color);
    }
  }
}
topSurface.add(new THREE.Mesh(verge.geo(),foliage));
const pebbles=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshBasicMaterial({toneMapped:false}),560);
for(let i=0;i<pebbles.count;i++){
  const x=(rand()-.5)*7.94,z=(rand()-.5)*5.34,r=.012+.044*rand();
  placement.position.set(x,.024,z);
  placement.rotation.set(rand(),rand()*tau,rand());
  placement.scale.set(r*1.26,r*.67,r);placement.updateMatrix();
  pebbles.setMatrixAt(i,placement.matrix);
  pebbles.setColorAt(i,tint([0x8f704f,0x453527,0x4a3220,0xb29b68][i%4]));
}
topSurface.add(pebbles);
const protection=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(8,1,5.4)),new THREE.LineBasicMaterial({color:0xffcf71}));
protection.position.copy(topLayer.position);protection.scale.setScalar(1.003);
profile.add(protection);

const layerLabels = [
  { element: topLayerLabel, object: topLayer, point: new THREE.Vector3(4.05, 0, 2.1) },
  { element: middleLayerLabel, object: midLayer, point: new THREE.Vector3(4.05, 0, 2.1) },
  { element: baseLayerLabel, object: baseLayer, point: new THREE.Vector3(4.05, 0, 2.1) }
];

const ghostMaterial = new THREE.MeshBasicMaterial({ color: 0xd8c38a, transparent: true, opacity: 0.16, wireframe: true });
const ghostLayer = mesh(new THREE.BoxGeometry(8.08, 2.1, 5.48), ghostMaterial, [0, 0.05, 0]);
ghostLayer.visible = false;
profile.add(ghostLayer);

const comparison = new THREE.Group();
comparison.visible = false;
comparison.position.y = -6.5;
comparison.scale.setScalar(.72);
world.add(comparison);

// Chapter 2. Use the same surface for cut faces, planting and runoff.
const clamp01=v=>Math.max(0,Math.min(1,v));
const fade=THREE.MathUtils.smoothstep;
const {sin,cos,abs,exp}=Math;
function relief(x,z){
  return .044*sin(3*x+z)*cos(2.2*z-x)+.022*cos(8*x-5*z)+.013*sin(17*z+9*x)+.009*cos(27*x-22*z);
}
const streamX=z=>.38*sin(z*1.7)+.17*sin(z*3.15)+.19*z;
function channel(x,z){
  const main=streamX(z), w=.42+.033*z+.04*sin(z*7);
  const left=main-1.02*(.62-z)+.13*sin(5*(z-.62));
  const right=main+.81*(1.6-z)+.21*sin(4*(z-1.6));
  return Math.min(abs(x-main)/w,z<.62?abs(x-left)/.30:20,z<1.6?abs(x-right)/.31:20);
}
function farm(x,z){
  const d=channel(x,z), row=cos((x+.06*sin(z))*tau/.49);
  const bank=fade(d,.28,1.23), slope=.68-z*.154;
  return slope-(.54+z*.029)*(1-bank)+(.07*row+relief(x,z)+.09*sin(x*2-z))*bank;
}
function dry(x,z){return .42-.062*z+.12*sin(z*3+x*.37)+.035*cos(z*17+x)+relief(x,z)*.62}
function pitRadius(x,z){
  return Math.hypot((x-.94)/1.76,(z-.71)/1.47)+relief(x,z)*1.34+.055*sin(x*4+z);
}
function quarry(x,z){
  const d=pitRadius(x,z), road=fade(abs(z+2.03),.64,.98);
  const depth=1.24-.61*fade(d,.42,.69)-.63*fade(d,.75,1.02);
  const pad=fade(Math.hypot(x+1.91,z-.59),1,1.39);
  const pile=(a,b,r)=>exp(-((x-a)**2+(z-b)**2)/r);
  const spoil=.61*pile(2.77,1.93,.27)+.37*pile(2.1,2.33,.23)+.45*pile(-.9,2.28,.29)+.36*pile(-2.98,-.68,.18);
  return .4+road*pad*(spoil-depth+.11*sin(x-z)+relief(x,z)*1.85)+.008*sin(x*25+z*11);
}
const gritMap=fieldTexture(512,512,(c,w,h)=>{
  const image=c.createImageData(w,h),p=image.data;
  for(let i=0;i<p.length;i+=4){const v=146+rand()*108;p[i]=p[i+1]=p[i+2]=v;p[i+3]=255}
  c.putImageData(image,0,0);
  for(let i=0;i<5600;i++){
    const x=rand()*w,y=rand()*h,r=.4+rand()**4*3.5;
    c.fillStyle='#29170670';c.beginPath();c.ellipse(x,y,r,.72*r,rand(),0,tau);c.fill();
    c.fillStyle='#fff6dd69';c.fillRect(x-r*.7,y-r*.6,r*1.2,r*.52);
  }
});
gritMap.wrapS=gritMap.wrapT=THREE.RepeatWrapping;gritMap.repeat.set(2.4,2);
const turf=new THREE.MeshStandardMaterial({map:gritMap,vertexColors:true,roughness:1});
function terrain(kind,fn,center){
  const group=new THREE.Group();group.position.x=center;comparison.add(group);
  const mine=kind==='mine',dust=kind==='dust';
  const nx=168,nz=144,g=new THREE.PlaneGeometry(7.4,6.2,nx,nz);g.rotateX(-Math.PI/2);
  const p=g.attributes.position,colors=[];
  function grass(x,z){
    if(mine)return fade(Math.max(abs(x)*.84,z)-relief(x,z)*2,2.49,3.08)*fade(abs(z+2.03),.64,1);
    if(dust)return .72*fade(sin(x*.8-z*2)+relief(x,z)*6,.48,1.4);
    return fade(channel(x,z),1.04,1.86)*(.63+.21*sin(x*4-z)+.16*cos((x+.06*sin(z))*tau/.49));
  }
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i),y=fn(x,z);p.setY(i,y);
    let color;
    if(mine){
      const d=pitRadius(x,z),lane=abs(z+2.03);
      color=tint(0x442e21).lerp(tint(0xb17c4d),fade(d,.4,.74)).lerp(tint(0x755033),fade(d,.75,.97));
      if(y>.55)color.lerp(tint(0x402e1f),fade(y,.55,.87));
      if(lane<.94){
        const track=1-fade(abs(lane-.386),.06,.15);
        const road=tint(0xbf996d).lerp(tint(0x543b29),track*(.59+.25*cos(x*45+lane*9)));
        color.lerp(road,1-fade(lane,.65,.92));
      }
    }else if(dust)color=tint(0x895834).lerp(tint(0xd2a063),.48+.31*sin(z*17+x)+.2*sin(z*4));
    else color=tint(0x493022).lerp(tint(0xb58352),fade(channel(x,z),.44,1.13)).lerp(tint(0x513721),fade(channel(x,z),1.14,1.57));
    color.lerp(tint(0x83953a),grass(x,z)).multiplyScalar((.78+rand()*.52)*(1+relief(x,z)*2.1));
    colors.push(color.r,color.g,color.b);
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();group.add(mesh(g,turf));
  // Extrude the exact perimeter to expose the same three horizons as chapter 1.
  const edges=[i=>i,i=>i*(nx+1)+nx,i=>nz*(nx+1)+nx-i,i=>(nz-i)*(nx+1)];
  [topLayer,midLayer,baseLayer].forEach((layer,level)=>{
    const wall=batch(),uv=[];
    edges.forEach((edge,side)=>{
      const count=side%2?nz:nx;
      for(let i=0;i<=count;i++){
        const j=edge(i),x=p.getX(j),z=p.getZ(j),y=p.getY(j);
        const bounds=[y,Math.min(y-.11,-.16+.11*sin(x*1.2+z)+horizon(x,z,1)), -.69+horizon(x,z,2),-1.21];
        const col=tint(0xffffff,side===2?1:.62);
        const a=wall.vertex([x,bounds[level],z],col),b=wall.vertex([x,bounds[level+1],z],col);
        uv.push(i/count,1,i/count,0);if(i)wall.quad(a-2,a,b,b-2);
      }
    });
    const geo=wall.geo();geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    const mat=layer.material.clone();mat.side=THREE.DoubleSide;group.add(new THREE.Mesh(geo,mat));
  });
  const blades=batch(),stones=[];
  for(let i=0;i<8400;i++){
    const x=rand()*7.34-3.67,z=rand()*6.12-3.06,y=fn(x,z);
    if(rand()<grass(x,z)){
      const h=.055+rand()**2*.17,shade=tint(dust?0xcfa358:[0xaab53c,0x638630,0xc6c951,0x809c34][i%4],.75+rand()*.54);
      for(let j=0;j<5;j++){
        const a=rand()*tau,dx=.018*cos(a),dz=.018*sin(a),bend=rand()*6;
        blades.tri(blades.vertex([x-dx,y-.028,z-dz],tint(0x403e13)),blades.vertex([x+dx,y-.028,z+dz],shade),
          blades.vertex([x+dz*bend+(dust?.16:0),y+h*(.57+rand()*.6),z-dx*bend],shade));
      }
    }else if(i%5===0&&(!mine||abs(z+2.03)>.67)&& (mine||dust||channel(x,z)>.58)){
      stones.push([x,y,z,(.015+.068*rand()**3)*(mine&&y>.54?1.8:1)]);
    }
  }
  group.add(new THREE.Mesh(blades.geo(),foliage));
  const stonesMesh=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),material(0xffffff),stones.length);
  stones.forEach(([x,y,z,s],i)=>{
    placement.position.set(x,y,z);placement.rotation.set(rand()*.6,rand()*tau,rand()*.6);placement.scale.set(s*1.42,s*.74,s);placement.updateMatrix();
    stonesMesh.setMatrixAt(i,placement.matrix);stonesMesh.setColorAt(i,tint([0x493524,0x725238,0x34261c,0xae8357,0x62422d][i%5]));
  });group.add(stonesMesh);
  // Interrupted rows make the loss of cropland legible at a distance.
  const plants=[];
  for(let row=-7;row<=7;row++)for(let k=0;k<14;k++){
    const z=-2.92+k*.44+rand()*.07,x=row*.49+.06*sin(z);
    if(mine?((abs(x)<3.23&&z<2.68)||abs(z+2.03)<.82):dust?grass(x,z)<.44||rand()<.64:channel(x,z)<1.94)continue;
    plants.push([x,fn(x,z)-.025,z]);
  }
  const crop=new THREE.InstancedMesh(types[2],foliage,plants.length);
  plants.forEach(([x,y,z],i)=>{
    placement.position.set(x,y,z);placement.rotation.set(.04,rand()*tau,dust?-.62:.06);
    placement.scale.setScalar((dust?.24:mine?.42:.51)*(.71+rand()*.47));placement.updateMatrix();
    crop.setMatrixAt(i,placement.matrix);crop.setColorAt(i,tint(dust?0xffbd6b:0xffffcf,.76+rand()*.45));
  });crop.castShadow=true;group.add(crop);
  return group;
}
const fillLight=new THREE.DirectionalLight(0xfff8e2,.61);
fillLight.position.set(5,6,4);comparison.add(fillLight);
const wetField=terrain('wet',farm,-4.2),dryField=terrain('dust',dry,-4.2),mineField=terrain('mine',quarry,4.2);
dryField.visible=false;
// A shallow water sheet intersects the banks. Its animated highlights follow the current.
const water=batch(),waterUV=[];
for(let j=0;j<=144;j++){
  const z=-3.099+j*6.198/144;
  for(let i=0;i<=168;i++){
    const x=-3.699+i*7.398/168,d=channel(x,z);
    const v=water.vertex([x,.24-.183*z,z],tint(0x77b3b4).lerp(tint(0x885f3a),fade(d,.28,.62)));
    waterUV.push(x*.98,z*.87);
    if(i&&j)water.quad(v-170,v-1,v,v-169);
  }
}
const flowTex=fieldTexture(128,128,(c,w,h)=>{
  c.fillStyle='#aac7c3';c.fillRect(0,0,w,h);
  for(let i=0;i<120;i++){c.fillStyle=rand()<.6?'#fffbdeb5':'#42606455';c.fillRect(rand()*w,rand()*h,1+rand()*3,2+rand()*14)}
});
flowTex.wrapS=flowTex.wrapT=THREE.RepeatWrapping;
const waterGeo=water.geo();waterGeo.setAttribute('uv',new THREE.Float32BufferAttribute(waterUV,2));waterGeo.computeVertexNormals();
wetField.add(new THREE.Mesh(waterGeo,new THREE.MeshStandardMaterial({map:flowTex,vertexColors:true,roughness:.24,metalness:.09})));
const showers=Array.from({length:260},()=>{const x=rand()*7.12-3.56,z=rand()*5.97-3;return [x,z,Math.max(farm(x,z),.24-.183*z),rand(),.11+rand()*.23]});
const rainGeo=new THREE.BufferGeometry(),rainPos=new THREE.BufferAttribute(new Float32Array(showers.length*6),3);
rainGeo.setAttribute('position',rainPos);
const rain=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0xdaf4ff,transparent:true,opacity:.42,depthWrite:false}));rain.frustumCulled=false;wetField.add(rain);
const motes=Array.from({length:1350},()=>[rand(),rand()*5.7-2.85,rand()**2,rand()]);
const hazeMap=fieldTexture(96,96,(ctx)=>{
  const gradient=ctx.createRadialGradient(48,48,0,48,48,48);
  gradient.addColorStop(0,'#ffe0aabb');gradient.addColorStop(.58,'#e9af673b');gradient.addColorStop(1,'#d0994900');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);
});
const hazeMat=new THREE.SpriteMaterial({map:hazeMap,transparent:true,opacity:.32,depthWrite:false,toneMapped:false});
const gusts=Array.from({length:68},(_,i)=>{
  const sprite=new THREE.Sprite(hazeMat);dryField.add(sprite);
  sprite.scale.set(1.14+rand()*1.14,.23+rand()*.52,1);
  return {sprite,s:rand(),lane:(i%4-1.5)*1.43,drift:rand()};
});
const dustGeo=new THREE.BufferGeometry(),dustPos=new THREE.BufferAttribute(new Float32Array(motes.length*3),3);
dustGeo.setAttribute('position',dustPos);
const dustCloud=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xffcf90,transparent:true,opacity:.77,size:.055,depthWrite:false}));dustCloud.frustumCulled=false;dryField.add(dustCloud);
function weather(t){
  if(wetField.visible){
    flowTex.offset.y=-t*.62;
    showers.forEach(([x,z,h,s,length],i)=>{const y=h+((s+1-(t*1.04)%1)%1)*(activeScene===5?1.74:2.7);
      rainPos.setXYZ(2*i,x-.12*y,y+length,z);rainPos.setXYZ(2*i+1,x-.12*y+.035,y,z);
    });rainPos.needsUpdate=true;
  }else{
    gusts.forEach(({sprite,s,lane,drift})=>{
      const x=((s+t*.29)%1)*7-3.5,z=lane+.22*sin(x*1.72+drift*2)+.21*drift;
      sprite.position.set(x,dry(x,z)+.17+drift*.41+.21*sin(x*1.68+lane+t),z);
    });
    motes.forEach(([s,z,h,v],i)=>{const x=((s+t*(.26+.22*v))%1)*7.34-3.67;
      dustPos.setXYZ(i,x,dry(x,z)+.055+h*(.74+.44*sin(z*4+x+t)),z+.13*sin(2*x+t+v));
    });dustPos.needsUpdate=true;
  }
}

// Bake rigid vehicle parts into a single mesh per joint.
const yellow=0xf2a41b, gold=0xce7410, iron=0x343a3b,rubber=0x1c1c19,chrome=0xb6beb6,glass=0x375765,red=0xb54321;
function assembly(parent,x=0,y=0,z=0){
  const group=new THREE.Group();group.position.set(x,y,z);parent.add(group);const b=batch();
  function add(g,col,x,y,z,angle=0){
    g.rotateZ(angle);g.translate(x,y,z);const p=g.attributes.position,idx=g.index,c=tint(col);
    const start=b.vertex([p.getX(0),p.getY(0),p.getZ(0)],c);
    for(let i=1;i<p.count;i++)b.vertex([p.getX(i),p.getY(i),p.getZ(i)],c);
    for(let i=0;i<(idx?idx.count:p.count);i+=3){const id=n=>start+(idx?idx.getX(i+n):i+n);b.tri(id(0),id(1),id(2))}
    g.dispose();
  }
  const box=(c,x,y,z,w,h,d,a)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z,a);
  const wheel=(c,x,y,z,r,d)=>add(new THREE.CylinderGeometry(r,r,d,20).rotateX(Math.PI/2),c,x,y,z);
  function panel(c,z,d,points){
    const s=new THREE.Shape(points.map(([u,v])=>new THREE.Vector2(u,v)));
    add(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.008,bevelSize:.009,bevelSegments:1}),c,0,0,z-d/2);
  }
  function finish(){const g=b.geo();g.computeVertexNormals();group.add(mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:.15})));return group}
  return {box,wheel,panel,finish,add};
}
function buildHauler(){
  const {box,wheel,panel,finish,add}=assembly(mineField,1.07,.407,-2.03);
  box(iron,0,.31,0,2.75,.18,.72);
  panel(red,0,.94,[[.63,.42],[1.42,.42],[1.42,.84],[1.28,1.34],[.63,1.34]]);
  box(0xe1d4af,.96,1.361,0,.71,.046,.99);box(glass,1.362,1.049,0,.04,.407,.883,.28);
  box(iron,1.448,.632,0,.04,.27,.71);box(chrome,1.46,.393,0,.11,.115,1.01);
  for(let j=0;j<4;j++)box(chrome,1.473,.52+.061*j,0,.018,.018,.64);
  box(0x5b6966,-.45,.61,0,2.03,.23,1.04);
  for(const sign of [-1,1]){
    const z=sign*.49;
    panel(glass,z,.026,[[.736,.87],[1.33,.87],[1.228,1.24],[.736,1.24]]);
    box(iron,.932,1.065,z*1.04,.03,.399,.023);box(chrome,.795,.789,z,.116,.025,.04);
    box(iron,1.27,1,z*1.16,.08,.17,.06);box(0xffecaf,1.45,.524,z*.84,.04,.1,.14);
    box(0x546461,-.456,.923,z*1.06,2.04,.66,.084);
    for(let i=0;i<8;i++)box(0x83908a,-1.421+.275*i,.91,z*1.169,.048,.59,.044,-.09);
    for(const y of [.602,1.262])box(0x93978a,-.445,y,z*1.11,2.11,.054,.097);
    for(const x of [-1.11,-.565,1.049]){
      wheel(rubber,x,.25,z*.864,.25,.244);wheel(0x403f37,x,.25,z*1.114,.18,.023);
      wheel(chrome,x,.25,z*1.16,.132,.035);wheel(iron,x,.25,z*1.21,.059,.045);
      for(let i=0;i<6;i++)wheel(iron,x+.094*cos(i*tau/6),.25+.094*sin(i*tau/6),z*1.206,.013,.016);
    }
  }
  for(const x of [-1.45,.53])box(0x546461,x,.93,0,.07,.7,1.068);
  box(0x38291d,-.443,1.134,0,1.93,.204,.982);
  for(let i=0;i<220;i++){
    const x=rand()*1.73-.865,z=rand()*.77-.385,r=.045+.11*rand();
    add(new THREE.IcosahedronGeometry(r,0),[0x39291d,0x513721,0x30251a,0x604735][i%4],x-.459,1.224+.235*(1-abs(x))*(1-2*abs(z)),z,rand());
  }
  return finish();
}
const truck=buildHauler();truck.scale.setScalar(.91);
function buildDigger(){
  const {box,wheel,panel,finish}=assembly(mineField,-1.91,.4,.61);
  for(const s of [-1,1]){
    const z=s*.465;
    box(rubber,0,.226,z,1.55,.423,.298);
    for(const x of [-.764,.764])wheel(rubber,x,.226,z,.213,.3);
    box(iron,0,.221,s*.618,1.605,.29,.024);
    for(let j=0;j<=7;j++){
      const x=(j-3.5)*.216;wheel(0x635c48,x,.226,s*.64,.101,.04);wheel(0x2d2d29,x,.226,s*.669,.065,.019);
    }
    for(let i=-6;i<=6;i++)for(const y of [.018,.435])box(iron,i*.121,y,z,.098,.032,.34);
    for(const dir of [-1,1])for(let i=-2;i<=2;i++){
      const a=i*.55;box(iron,dir*(.76+.21*cos(a)),.222+.21*sin(a),z,.042,.094,.341,dir*a);
    }
  }
  box(iron,0,.46,0,1.2,.19,.84);box(yellow,-.14,.626,0,1.79,.208,1.22);
  panel(gold,0,1.2,[[-1.09,.59],[-.42,.59],[-.42,1.16],[-.98,1.16],[-1.12,.96]]);
  box(yellow,-.74,.92,0,.694,.343,1.216);box(iron,-.724,1.191,-.132,.56,.057,.69);
  for(let i=0;i<7;i++)box(iron,-.967+i*.068,.932,.62,.032,.197,.014,-.16);
  box(iron,-.77,1.373,-.384,.082,.365,.076);box(iron,-.79,1.568,-.384,.12,.048,.091);
  panel(iron,.36,.567,[[-.361,.735],[.584,.735],[.41,1.665],[-.361,1.665]]);
  panel(glass,.658,.024,[[-.304,.854],[.509,.854],[.366,1.585],[-.304,1.585]]);
  box(0x6a939a,.483,1.241,.364,.024,.75,.49,.187);box(iron,-.017,1.23,.685,.046,.789,.033);
  box(yellow,.025,1.692,.36,.857,.075,.677);box(iron,.356,1.747,.37,.168,.072,.411);
  box(0xfff1cd,.445,1.752,.37,.018,.047,.343);box(iron,.026,.741,.681,.965,.082,.119);
  const base=finish();base.rotation.y=-.095;
  const A=assembly(base,.33,.84,-.19);
  A.panel(yellow,0,.258,[[-.095,.01],[.532,1.19],[.703,1.3],[1.934,.917],[1.944,.707],[.823,.909],[.157,-.084]]);
  A.box(iron,1.27,1.211,0,1.17,.037,.087,-.301);
  for(const s of [-1,1])for(const [x,y] of [[0,0],[.643,1.121],[1.861,.817]]){
    A.wheel(gold,x,y,s*.134,.122,.037);A.wheel(iron,x,y,s*.161,.069,.043);A.wheel(chrome,x,y,s*.193,.035,.02);
  }
  const boom=A.finish(),B=assembly(boom,1.861,.817,0);
  B.panel(yellow,0,.208,[[-.154,.33],[.106,.39],[.475,-1.459],[.309,-1.507],[-.155,-.107]]);
  B.box(gold,.384,-.572,0,.097,1.034,.153,.202);B.box(chrome,.516,-1.146,0,.058,.518,.085,.22);
  B.wheel(iron,.378,-1.448,0,.092,.286);const stick=B.finish();
  const C=assembly(stick,.378,-1.448,0);
  C.panel(iron,0,.582,[[-.059,.043],[.145,.064],[.196,-.213],[.078,-.443],[-.231,-.53],[-.606,-.476],[-.396,-.327]]);
  for(let i=-2;i<=2;i++)C.box(0xa49478,-.583,-.466,i*.124,.229,.052,.061,-.058);
  const bucket=C.finish();
  const rods=[];
  function piston(parent,start,end){
    const rod=mesh(new THREE.CylinderGeometry(.038,.038,1,10),material(chrome,.34,.43));
    const sleeve=mesh(new THREE.CylinderGeometry(.066,.066,1,10),material(gold));parent.add(rod,sleeve);
    const up=new THREE.Vector3(0,1,0),a=new THREE.Vector3(...start),v=new THREE.Vector3();
    rods.push(()=>{v.copy(end()).sub(a);rod.position.copy(a).addScaledVector(v,.5);sleeve.position.copy(a).addScaledVector(v,.269);
      rod.scale.y=v.length();sleeve.scale.y=rod.scale.y*.538;rod.quaternion.setFromUnitVectors(up,v.normalize());sleeve.quaternion.copy(rod.quaternion)});
  }
  const joint=(obj,x,y,z)=>new THREE.Vector3(x,y,z).applyQuaternion(obj.quaternion).add(obj.position);
  piston(base,[.727,.675,-.01],()=>joint(boom,.699,1.056,.18));
  piston(boom,[.648,1.29,0],()=>joint(stick,0,.318,0));
  return t=>{
    const lift=.5+.5*sin(t*1.04);boom.rotation.z=-.355+.47*lift;
    stick.rotation.z=.36-.33*lift;bucket.rotation.z=-.27+.93*lift;rods.forEach(update=>update());
  };
}
const dig=buildDigger();dig(0);weather(0);

const targetCamera = { x: 9.5, y: 6.4, z: 11.5, lookX: 0, lookY: 0, lookZ: 0 };
const currentLook = new THREE.Vector3(0, 0, 0);
const targetLook = new THREE.Vector3(0, 0, 0);
let targetTopScale = 1;
let targetWorldRotation = -0.08;
let targetProfileX = 0;
let targetProfileY = 0;
let targetProfileScale = 1;
let targetComparisonY = -6.5;
let targetComparisonScale = .72;

const sceneCopy = [
  ["东北黑土地", "地表之下，每一厘米都需要漫长时间形成"],
  ["进入土层", "面积之外，更紧迫的变量是厚度"],
  ["土层剖面", "黑土、过渡层与母质构成可见的土地断面"],
  ["厚度警戒", "部分吉林黑土已薄到不足30厘米"],
  ["平均减薄23.65厘米", "半透明轮廓表示原有土层位置"],
  ["双重流失", "同样是离开农田，机制与速度并不相同"],
  ["水力侵蚀", "降雨和径流持续搬运表土"],
  ["侵蚀沟", "缓慢流失留下可见的地表裂口"],
  ["人为盗采", "机械、道路与订单改变土的去向"],
  ["驶离农田", "下一章将追踪采挖、运输与销售网络"]
];

function updateStoryChapter(index) {
  progressLabel.textContent = index === 0 ? "引言" : index <= 4 ? "第一章" : "第二章";
}

let openingShot='field';
let activeExplorer = null;
function setTargetForScene(index, shot = '') {
  const previousScene=activeScene;
  openingShot=shot;
  activeScene = index;
  const mobile = window.innerWidth < 800;
  profile.visible = index <= 4;
  comparison.visible = index >= 5;
  ghostLayer.visible = index === 4;
  scaleLabel.classList.toggle("visible", index >= 2 && index <= 4);
  naturalLabel.classList.toggle('visible',index===5);
  miningLabel.classList.toggle('visible',index===5);
  document.body.classList.toggle('loss-view',index>=5);
  layerLabels.forEach(({ element }) => element.classList.toggle("visible", index >= 1 && index <= 4));

  statusTitle.textContent = sceneCopy[index][0];
  statusDetail.textContent = sceneCopy[index][1];
  if (!document.body.classList.contains("maps-active")) {
    updateStoryChapter(index);
  }

  targetProfileX = index === 5 ? (mobile ? -1.2 : -2.4) : 0;
  targetProfileY = index === 5 ? -5.2 : 0;
  targetProfileScale = index === 5 ? .64 : 1;
  targetComparisonY = index >= 5 ? 0 : -6.5;
  targetComparisonScale = index >= 5 ? 1 : .72;

  if (index === 0) {
    Object.assign(targetCamera, mobile ? { x: 7.8, y: 4.8, z: 10 } : { x: 9.5, y: 6.4, z: 11.5 });
    targetLook.set(0, .2, 0); targetTopScale = 1; targetWorldRotation = -.08;
  } else if (index === 1) {
    Object.assign(targetCamera, mobile ? { x: 7, y: 4.1, z: 9 } : { x: 8.7, y: 5.2, z: 10 });
    targetLook.set(0, -.15, 0); targetTopScale = 1; targetWorldRotation = -.02;
  } else if (index === 2) {
    Object.assign(targetCamera, mobile ? { x: 7.2, y: 2.7, z: 8.4 } : { x: 8.8, y: 3.2, z: 8.5 });
    targetLook.set(.25, -.2, 0); targetTopScale = 1; targetWorldRotation = .04;
  } else if (index === 3) {
    Object.assign(targetCamera, mobile ? { x: 7.5, y: 2.4, z: 8.1 } : { x: 9, y: 2.6, z: 8.1 });
    targetLook.set(.4, -.28, 0); targetTopScale = .62; targetWorldRotation = .08;
  } else if (index === 4) {
    Object.assign(targetCamera, mobile ? { x: 7.8, y: 2.2, z: 8 } : { x: 9.2, y: 2.4, z: 7.8 });
    targetLook.set(.45, -.42, 0); targetTopScale = .35; targetWorldRotation = .11;
  } else {
    const overview=index===5,focus=overview?0:index<8?-4.2:4.2;
    Object.assign(targetCamera,{x:focus+(overview?0:index===7?-2.7:3.6),y:overview?8.3:index===7?10:7.6,z:overview?12.2:index===7?7.7:10.6});
    targetLook.set(focus,.24,0);targetWorldRotation=0;
    // Keep the new subject in frame on the cut from the gully to the pit.
    if((index===8 && previousScene===7)||(index===7 && previousScene===8)){
      camera.position.x=targetCamera.x;currentLook.x=focus;
    }
    mineField.visible=overview||index>=8;
    syncErosion();
  }
  scaleValue.textContent = index === 3 ? "< 30 cm" : index === 4 ? "−23.65 cm" : "43.65 cm";

  if(index>=5) frameOpening();
  protection.visible = shot === 'policy';
  if (shot === 'field') Object.assign(targetCamera,{x:6,y:10,z:9});
  if (shot === 'grain' || shot === 'policy') Object.assign(targetCamera,{x:5,y:3,z:9});
  if (index === 0 && !shot) targetTopScale=.55;
  if (activeExplorer) {
    Object.assign(targetCamera, { x: 7.4, y: 3.1, z: 9 });
    targetLook.set(0, -.6, 0);
    targetWorldRotation = activeExplorer.angle;
    const scale = activeExplorer.element.querySelector("[data-soil-scale]");
    if (scale) scale.textContent = scaleValue.textContent;
  }
}

const steps = [...document.querySelectorAll(".story-step")];
const explorers = [...document.querySelectorAll(".soil-explorer")].map(element => {
  const stage = element.querySelector(".soil-drag");
  const picker = element.querySelector(".soil-picker");
  const panels = [...element.querySelectorAll("[data-view]")];
  const explorer = { element, stage, scene: Number(element.dataset.scene), angle: 0 };
  const buttons = panels.map(panel => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = panel.querySelector(".step-label").textContent;
    button.setAttribute("aria-controls", panel.id);
    picker.append(button);
    return button;
  });
  function select(panel) {
    explorer.scene = Number(panel.dataset.view);
    panels.forEach((item, i) => {
      item.inert = item !== panel;
      buttons[i].setAttribute("aria-pressed", String(item === panel));
    });
    if (activeExplorer === explorer) setTargetForScene(explorer.scene);
  }
  buttons.forEach((button, i) => button.addEventListener("click", () => select(panels[i])));
  function rotate(delta, reset = false) {
    const next = reset ? 0 : THREE.MathUtils.clamp(explorer.angle + delta, -1.25, 1.25);
    if (activeExplorer === explorer) targetWorldRotation += next - explorer.angle;
    explorer.angle = next;
  }
  let drag = null;
  stage.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || activeExplorer !== explorer) return;
    drag = { id: event.pointerId, x: event.clientX };
    stage.setPointerCapture(event.pointerId);
  });
  stage.addEventListener("pointermove", event => {
    if (event.pointerId !== drag?.id) return;
    rotate((event.clientX - drag.x) * .009);
    drag.x = event.clientX;
  });
  stage.addEventListener("lostpointercapture", event => {
    if (event.pointerId === drag?.id) drag = null;
  });
  element.querySelectorAll("[data-rotate]").forEach(button => button.addEventListener("click", () => {
    const direction = Number(button.dataset.rotate);
    rotate(direction * .32, direction === 0);
  }));
  select(panels[0]);
  picker.hidden = false;
  element.querySelector(".soil-view-tools").hidden = false;
  element.classList.add("ready");
  return explorer;
});

function centerStep() {
  return steps.find(step => {
    const rect = step.getBoundingClientRect();
    return rect.top <= innerHeight * .5 && rect.bottom > innerHeight * .5;
  });
}

function updateExplorer(step = centerStep()) {
  const next = explorers.find(explorer => explorer.element === step) ?? null;
  if (next !== activeExplorer) {
    activeExplorer = next;
    document.body.classList.toggle("soil-exploring", Boolean(next));
    if (next) setTargetForScene(next.scene);
    else if (step) setTargetForScene(Number(step.dataset.scene), step.dataset.shot);
  }
  return next;
}

const observer = new IntersectionObserver((entries) => {
  const centered = centerStep();
  if (updateExplorer(centered)) return;
  if(centered && (activeScene>=5 || Number(centered.dataset.scene)>=5)){
    if(activeScene!==Number(centered.dataset.scene))setTargetForScene(Number(centered.dataset.scene),centered.dataset.shot);
    return;
  }
  const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  const step = visible?.target;
  if (step && !step.classList.contains("soil-explorer")) {
    setTargetForScene(Number(step.dataset.scene), step.dataset.shot);
  }
}, { threshold: [0.25, 0.5, 0.72], rootMargin: "-18% 0px -18% 0px" });
steps.forEach(step => observer.observe(step));

const policy = document.querySelector('#policy');
const revealPolicy = new IntersectionObserver(entries => {
  const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => a.boundingClientRect.top-b.boundingClientRect.top);
  visible.forEach(({target}, i) => {
    target.style.setProperty('--reveal-delay', `${i*140}ms`);
    target.classList.add('in-view');
    revealPolicy.unobserve(target);
  });
}, {threshold:0.08});
policy.querySelectorAll('.policy-copy > *').forEach(item => {
  item.classList.add('policy-reveal'); revealPolicy.observe(item);
});
const openingColor = new THREE.Color(0x353d30);
const chapterColor = scene.background.clone();
const grain = document.querySelector('#grain');
const harvest = document.querySelector('#harvest-art');
function frameOpening() {
  const mobile = innerWidth <= 800;
  const { top, bottom } = grain.getBoundingClientRect();
  const visible = Math.min(innerHeight - top, bottom) / innerHeight;
  // Crossfade on the same backdrop without moving the illustration against the scroll.
  const handoff = mobile ? Math.min(innerHeight - harvest.getBoundingClientRect().top, bottom) / innerHeight : visible;
  const soilFade = reducedMotion ? Number(handoff >= (mobile ? .25 : .5))
    : THREE.MathUtils.smoothstep(handoff, mobile ? .08 : .22, mobile ? .38 : .64);
  const harvestFade = mobile ? 1 : reducedMotion ? soilFade : THREE.MathUtils.smoothstep(visible, .39, .76);
  canvas.style.opacity = 1 - soilFade;
  harvest.style.opacity = harvestFade;
  const distance = policy.getBoundingClientRect().bottom / innerHeight;
  let blend = THREE.MathUtils.clamp((distance - .05) / .85, 0, 1);
  blend = reducedMotion ? Number(blend >= .5) : blend * blend * (3 - 2 * blend);
  document.documentElement.style.setProperty('--opening-opacity', blend);
  // Offset the projection rather than moving the canvas, so the model remains continuous.
  if (activeExplorer) {
    const stage = activeExplorer.stage.getBoundingClientRect();
    camera.setViewOffset(innerWidth, innerHeight, innerWidth / 2 - stage.left - stage.width / 2,
      innerHeight / 2 - stage.top - stage.height * .452, innerWidth, innerHeight);
    camera.zoom = Math.min(stage.width / innerHeight * (mobile ? .844 : .95),
      stage.height / innerHeight * .934);
  } else if(activeScene>=5){
    const wide=innerWidth>800, overview=activeScene===5;
    const step=steps.find(el=>Number(el.dataset.scene)===activeScene);
    const rect=step.getBoundingClientRect(),copy=step.querySelector('.story-card,div,.chapter-number').getBoundingClientRect();
    let cx=innerWidth*.5,cy=innerHeight*.5,spaceX=innerWidth*(wide?.9:.94),spaceY=innerHeight*.8;
    if(!wide){
      const upper=74,lower=copy.top-rect.top-12;
      cy=rect.top+(lower+upper)/2;spaceY=Math.max(120,lower-upper);
    }else if(overview){
      const top=step.lastElementChild.getBoundingClientRect().bottom-rect.top+12;
      spaceY=innerHeight-top-88;cy=rect.top+top+spaceY*.5;
    }else{
      spaceX=copy.left-52;cx=copy.left*.5;
    }
    camera.setViewOffset(innerWidth,innerHeight,innerWidth*.5-cx,innerHeight*.5-cy,innerWidth,innerHeight);
    camera.zoom=Math.min(spaceX/innerHeight*(overview?.533:.82),Math.max(.22,spaceY/innerHeight)*(overview?1.59:1.19));
  } else {
    camera.setViewOffset(innerWidth, innerHeight, -(mobile ? 0 : .235) * innerWidth * blend,
      -(mobile ? (innerHeight > 740 ? .148 : .19) : -.058) * innerHeight * blend, innerWidth, innerHeight);
    camera.zoom = THREE.MathUtils.lerp(1, Math.min(mobile ? .46 : .82, innerWidth / innerHeight * (mobile ? .795 : .422)), blend);
  }
  camera.updateProjectionMatrix();
  scene.background.copy(chapterColor).lerp(openingColor, blend);
  if(activeScene>=5)scene.background.set(0x414b3d);
  scene.fog.near=activeScene>=5?20:14;
  sun.intensity=activeScene>=5?3.65:3.2;
  scene.fog.color.copy(scene.background);
}
window.addEventListener("scroll", () => {
  const step=centerStep();
  updateExplorer(step);
  if(step && Number(step.dataset.scene)!==activeScene && (activeScene>=5 || Number(step.dataset.scene)>=5) && !activeExplorer)setTargetForScene(Number(step.dataset.scene),step.dataset.shot);
  frameOpening();
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? window.scrollY / max : 0;
  progressFill.style.width = `${Math.min(100, ratio * 100)}%`;
}, { passive: true });

const erosionButtons = [...document.querySelectorAll("[data-erosion]")];
function syncErosion() {
  const windMode = activeScene===6 && erosionMode==='wind';
  wetField.visible = activeScene<=7 && !windMode;
  dryField.visible = windMode;
  weather(0);
  if(activeScene!==6)return;
  statusTitle.textContent = windMode ? "风力侵蚀 7.66万平方公里" : "水力侵蚀 13.49万平方公里";
  statusDetail.textContent = windMode ? "风从裸露地表持续带走细颗粒土壤" : "降雨形成径流，沟壑随时间扩展";
}
erosionButtons.forEach(button => {
  button.setAttribute("aria-pressed", String(button.classList.contains("active")));
  button.addEventListener("click", () => {
    erosionMode = button.dataset.erosion;
    erosionButtons.forEach(item => {
      item.classList.toggle("active", item === button);
      item.setAttribute("aria-pressed", String(item === button));
    });
    syncErosion();
  });
});

motionToggle.addEventListener("click", () => {
  reducedMotion = !reducedMotion;
  frameOpening();
  document.body.classList.toggle("reduced-motion", reducedMotion);
  motionToggle.setAttribute("aria-pressed", String(reducedMotion));
  motionToggle.querySelector("span:last-child").textContent = reducedMotion ? "恢复动态" : "减少动态";
});

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  updateExplorer();
  frameOpening();
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 800 ? 1.35 : 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  setTargetForScene(activeScene, openingShot);
  frameOpening();
}
window.addEventListener("resize", resize);

const clock = new THREE.Clock();
function animate() {
  const t = clock.getElapsedTime();
  if (!soilSceneActive) {
    requestAnimationFrame(animate);
    return;
  }
  const ease = reducedMotion ? 1 : activeScene>=5 ? .17 : .055;
  camera.position.x += (targetCamera.x - camera.position.x) * ease;
  camera.position.y += (targetCamera.y - camera.position.y) * ease;
  camera.position.z += (targetCamera.z - camera.position.z) * ease;
  currentLook.lerp(targetLook, ease);
  camera.lookAt(currentLook);
  world.rotation.y += (targetWorldRotation - world.rotation.y) * ease;
  profile.position.x += (targetProfileX - profile.position.x) * ease;
  profile.position.y += (targetProfileY - profile.position.y) * ease;
  const nextProfileScale = profile.scale.x + (targetProfileScale - profile.scale.x) * ease;
  profile.scale.setScalar(nextProfileScale);
  comparison.position.y += (targetComparisonY - comparison.position.y) * ease;
  const nextComparisonScale = comparison.scale.x + (targetComparisonScale - comparison.scale.x) * ease;
  comparison.scale.setScalar(nextComparisonScale);

  if (profile.visible) {
    layerLabels.forEach(({ element, object, point }) => {
      const projected = object.localToWorld(point.clone()).project(camera);
      const x = (projected.x * .5 + .5) * window.innerWidth;
      const y = (-projected.y * .5 + .5) * window.innerHeight;
      const labelWidth = window.innerWidth < 800 ? 142 : 210;
      const safeX = Math.min(window.innerWidth - labelWidth, Math.max(8, x));
      const safeY = Math.min(window.innerHeight - 42, Math.max(72, y));
      element.style.left = `${safeX}px`;
      element.style.top = `${safeY}px`;
      element.style.opacity = projected.z > -1 && projected.z < 1 ? "1" : "0";
    });
  }

  topLayer.scale.y += (targetTopScale - topLayer.scale.y) * ease;
  topLayer.position.y = 0.1 + topLayer.scale.y * .5;
  midLayer.morphTargetInfluences[0]=1-topLayer.scale.y;
  topSurface.position.y = .1 + topLayer.scale.y;
  crops.position.y = topSurface.position.y + .061;
  if (profile.visible) crops.children.forEach((row, i) => {
    const wave = Math.sin(t*1.73-i*.54)+.36*Math.sin(t*2.45-i*.83);
    row.rotation.z = reducedMotion ? 0 : wave*.036;
  });

  if(comparison.visible){
    if(!reducedMotion){
      if(activeScene<=7)weather(t);
      if(mineField.visible)dig(t);
    }
    const travel=activeScene===9?clamp01(.57-steps.find(s=>s.dataset.scene==='9').getBoundingClientRect().top/innerHeight):0;
    truck.position.x=reducedMotion?1.07:1.07+1.09*travel;
  }
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

setTargetForScene(0);
updateExplorer();
frameOpening();
animate();
requestAnimationFrame(() => setTimeout(() => loading.classList.add("hidden"), 650));

window.addEventListener("soilscenechange", event => {
  soilSceneActive = event.detail.active;
  if (soilSceneActive) updateStoryChapter(activeScene);
});
