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

const baseLayer = mesh(new THREE.BoxGeometry(8, 1.7, 5.4), clayMat, [0, -1.85, 0]);
const midLayer = mesh(new THREE.BoxGeometry(8, 1.1, 5.4), midSoilMat, [0, -0.45, 0]);
const topLayer = mesh(new THREE.BoxGeometry(8, 1, 5.4), soilMat, [0, 0.6, 0]);
const topSurface = mesh(new THREE.BoxGeometry(8.02, 0.12, 5.42), material(0xa9ba77), [0, 1.16, 0]);
profile.add(baseLayer, midLayer, topLayer, topSurface);

// One field stays attached to the surface as the camera moves into the profile.
const crops = new THREE.Group();
// Share one folded-leaf stalk between the instances, batching by wind row.
const vertices = [], pigments = [];
function facet(a, b, c, hex) {
  vertices.push(...a, ...b, ...c);
  const tint = new THREE.Color(hex);
  for (let i=0; i<3; i++) pigments.push(tint.r,tint.g,tint.b);
}
for (let i=0; i<4; i++) {
  const a=i*Math.PI/2, b=a+Math.PI/2;
  facet([.013*Math.cos(a),0,.013*Math.sin(a)], [.013*Math.cos(b),0,.013*Math.sin(b)], [0,.37,0], 0x7c974e);
}
for (let i=0; i<6; i++) {
  const a=i*2.62, h=.055+i*.041, length=.165-i*.009;
  const point=(along,across,y)=>[along*Math.cos(a)-across*Math.sin(a),y,along*Math.sin(a)+across*Math.cos(a)];
  const root=[0,h,0], ridge=point(length*.53,0,h+.098), tip=point(length,0,h+.065+i*.003);
  for (const side of [-1,1]) {
    const edge=point(length*.48,side*.026,h+.081), tint=side<0 ? 0x7c974e : 0x8ca458;
    facet(root,edge,ridge,tint); facet(ridge,edge,tip,tint);
  }
}
for (let i=0; i<3; i++) {
  const a=i*2.094;
  facet([0,.335,0], [.009*Math.cos(a+1),.37,.009*Math.sin(a+1)], [.032*Math.cos(a),i===0 ? .435 : .409,.032*Math.sin(a)], 0xded3a0);
}
const stalk=new THREE.BufferGeometry();
stalk.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
stalk.setAttribute('color',new THREE.Float32BufferAttribute(pigments,3));
const foliage=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false});
const placement=new THREE.Object3D();
for (let row=0; row<20; row++) {
  const depth=row/19, count=32-Math.round(6*depth);
  const plants=new THREE.InstancedMesh(stalk,foliage,count);
  plants.position.z=-2.53+5.06*depth;
  for (let j=0; j<count; j++) {
    const u=j/(count-1);
    placement.position.set(-3.83+7.62*u+(row%2)*.044,0,0);
    placement.rotation.y=.44*Math.sin(row*17+j*7);
    placement.scale.setScalar(.82+.15*depth+.09*u+.025*Math.sin(j*11+row));
    placement.updateMatrix(); plants.setMatrixAt(j,placement.matrix);
  }
  crops.add(plants);
}
profile.add(crops);

const rootLines = [];
for (let i=0; i<32; i++) {
  let x=-3.84+i*.24, y=1.12;
  for (let j=0; j<6; j++) {
    const nx=x+.04*Math.sin(i+j), ny=y-.10-.025*Math.cos(i);
    rootLines.push(x,y,2.715,nx,ny,2.715,nx,ny,2.715,nx+(j%2?1:-1)*.085,ny-.072,2.716);
    x=nx; y=ny;
  }
}
const rootGeometry=new THREE.BufferGeometry();
rootGeometry.setAttribute('position',new THREE.Float32BufferAttribute(rootLines,3));
const roots=new THREE.LineSegments(rootGeometry,new THREE.LineBasicMaterial({color:0xe5c590}));
const protection=new THREE.LineSegments(new THREE.EdgesGeometry(topLayer.geometry),new THREE.LineBasicMaterial({color:0xffcf71}));
protection.position.copy(topLayer.position); protection.scale.setScalar(1.003);
profile.add(roots,protection);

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

function createTerrain(x, color) {
  const group = new THREE.Group();
  group.position.x = x;
  const ground = mesh(new THREE.BoxGeometry(7.4, 1.1, 6.2), material(color, 1), [0, -0.25, 0]);
  const surface = mesh(new THREE.PlaneGeometry(7.4, 6.2, 32, 28), grassMat, [0, 0.32, 0]);
  surface.rotation.x = -Math.PI / 2;
  const positions = surface.geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    const px = positions.getX(i);
    const py = positions.getY(i);
    positions.setZ(i, Math.sin(px * 1.3) * 0.06 + Math.cos(py * 1.7) * 0.04);
  }
  surface.geometry.computeVertexNormals();
  group.add(ground, surface);
  return { group, surface };
}

const naturalTerrain = createTerrain(-4.2, 0x4a2e1d);
const miningTerrain = createTerrain(4.2, 0x4a2e1d);
comparison.add(naturalTerrain.group, miningTerrain.group);

const divider = mesh(new THREE.BoxGeometry(0.03, 0.03, 7), new THREE.MeshBasicMaterial({ color: 0xe1cf9d, transparent: true, opacity: 0.5 }), [0, 1.1, 0]);
comparison.add(divider);

const gullies = new THREE.Group();
const waterRunoff = new THREE.Group();
naturalTerrain.group.add(gullies);
naturalTerrain.group.add(waterRunoff);
for (let i = 0; i < 7; i++) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.9 + i * 0.85, 0.38, -2.7),
    new THREE.Vector3(-2.6 + i * 0.72, 0.36, -1.1),
    new THREE.Vector3(-2.8 + i * 0.8 + (i % 2 ? .45 : -.3), 0.34, .5),
    new THREE.Vector3(-2.3 + i * 0.66, 0.33, 2.7)
  ]);
  const tube = mesh(new THREE.TubeGeometry(curve, 36, 0.075 + i * 0.01, 6, false), midSoilMat);
  tube.scale.set(1, 0.55, 1);
  gullies.add(tube);
  const streamMaterial = new THREE.MeshBasicMaterial({ color: 0x70b6c8, transparent: true, opacity: .72 });
  const stream = mesh(new THREE.TubeGeometry(curve, 36, 0.026 + i * 0.003, 6, false), streamMaterial);
  stream.position.y = .065;
  waterRunoff.add(stream);
}

const rainCount = 220;
const rainPositions = new Float32Array(rainCount * 6);
for (let i = 0; i < rainCount; i++) {
  const offset = i * 6;
  const x = -7.8 + Math.random() * 7.1;
  const y = .8 + Math.random() * 7.2;
  const z = -3 + Math.random() * 6;
  rainPositions[offset] = x;
  rainPositions[offset + 1] = y;
  rainPositions[offset + 2] = z;
  rainPositions[offset + 3] = x + .08;
  rainPositions[offset + 4] = y - .62;
  rainPositions[offset + 5] = z + .04;
}
const rainGeometry = new THREE.BufferGeometry();
rainGeometry.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
const rain = new THREE.LineSegments(rainGeometry, new THREE.LineBasicMaterial({ color: 0xbce8f1, transparent: true, opacity: .8 }));
comparison.add(rain);

const windScours = new THREE.Group();
naturalTerrain.group.add(windScours);
for (let i = 0; i < 7; i++) {
  const scour = mesh(
    new THREE.PlaneGeometry(5.4 - i * .25, .16 + i * .025),
    new THREE.MeshBasicMaterial({ color: 0x765035, transparent: true, opacity: .7 }),
    [-.15 + (i % 2) * .25, .425 + i * .002, -2.1 + i * .7]
  );
  scour.rotation.x = -Math.PI / 2;
  scour.rotation.z = -.14;
  windScours.add(scour);
}
windScours.visible = false;

const windCount = 120;
const windPositions = new Float32Array(windCount * 6);
for (let i = 0; i < windCount; i++) {
  const offset = i * 6;
  const x = -8 + Math.random() * 7;
  const y = .45 + Math.random() * 2.8;
  const z = -3 + Math.random() * 6;
  windPositions[offset] = x;
  windPositions[offset + 1] = y;
  windPositions[offset + 2] = z;
  windPositions[offset + 3] = x + .72 + Math.random() * .35;
  windPositions[offset + 4] = y + .05;
  windPositions[offset + 5] = z + .08;
}
const windGeometry = new THREE.BufferGeometry();
windGeometry.setAttribute("position", new THREE.BufferAttribute(windPositions, 3));
const wind = new THREE.LineSegments(windGeometry, new THREE.LineBasicMaterial({ color: 0xe0bd83, transparent: true, opacity: .78 }));
wind.visible = false;
comparison.add(wind);

const pit = mesh(new THREE.CylinderGeometry(1.45, 1.05, 0.95, 32), midSoilMat, [0.45, 0.38, 0.4]);
miningTerrain.group.add(pit);
const pitDark = mesh(new THREE.CylinderGeometry(1.15, 0.78, 0.18, 32), darkMat, [0.45, 0.91, 0.4]);
miningTerrain.group.add(pitDark);

function makeTruck() {
  const truck = new THREE.Group();
  const cab = mesh(new THREE.BoxGeometry(0.75, 0.72, 0.9), rustMat, [0.92, 0.58, 0]);
  const bed = mesh(new THREE.BoxGeometry(1.45, 0.55, 1), steelMat, [-0.2, 0.62, 0]);
  const load = mesh(new THREE.BoxGeometry(1.15, 0.32, 0.82), soilMat, [-0.2, 1.03, 0]);
  truck.add(cab, bed, load);
  for (const x of [-.62, .72]) {
    for (const z of [-.52, .52]) {
      const wheel = mesh(new THREE.CylinderGeometry(.2, .2, .16, 16), darkMat, [x, .22, z]);
      wheel.rotation.x = Math.PI / 2;
      truck.add(wheel);
    }
  }
  truck.scale.setScalar(.8);
  return truck;
}

const truck = makeTruck();
truck.position.set(1.6, 0.34, -1.8);
truck.rotation.y = -0.28;
miningTerrain.group.add(truck);

function makeExcavator() {
  const ex = new THREE.Group();
  const base = mesh(new THREE.BoxGeometry(1.3, .28, .8), darkMat, [0, .18, 0]);
  const cabin = mesh(new THREE.BoxGeometry(.65, .72, .68), rustMat, [-.2, .67, 0]);
  const arm1 = mesh(new THREE.BoxGeometry(1.5, .15, .18), rustMat, [.72, 1.06, 0]);
  arm1.rotation.z = .45;
  const arm2 = mesh(new THREE.BoxGeometry(1.1, .12, .16), rustMat, [1.72, .86, 0]);
  arm2.rotation.z = -.62;
  const bucket = mesh(new THREE.BoxGeometry(.4, .35, .48), steelMat, [2.12, .5, 0]);
  ex.add(base, cabin, arm1, arm2, bucket);
  return ex;
}
const excavator = makeExcavator();
excavator.position.set(-1.15, 0.32, 1.05);
excavator.rotation.y = -.55;
miningTerrain.group.add(excavator);

const road = mesh(new THREE.PlaneGeometry(7.6, 1.3), material(0x5d5a50, 1), [0, .36, -2.25]);
road.rotation.x = -Math.PI / 2;
miningTerrain.group.add(road);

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
  openingShot=shot;
  activeScene = index;
  const mobile = window.innerWidth < 800;
  profile.visible = index <= 4;
  comparison.visible = index >= 5;
  ghostLayer.visible = index === 4;
  scaleLabel.classList.toggle("visible", index >= 2 && index <= 4);
  naturalLabel.classList.toggle("visible", index >= 6 && index <= 8);
  miningLabel.classList.toggle("visible", index >= 6 && index <= 8);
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
    Object.assign(targetCamera, mobile ? { x: 11.5, y: 10.5, z: 15 } : { x: 12.8, y: 9.5, z: 15.8 });
    targetLook.set(0, 0, 0); targetWorldRotation = index === 9 ? -.16 : -.04;
  }
  scaleValue.textContent = index === 3 ? "< 30 cm" : index === 4 ? "−23.65 cm" : "43.65 cm";
  roots.visible = Boolean(shot);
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
  const distance = document.querySelector('#story').getBoundingClientRect().bottom / innerHeight;
  let blend = THREE.MathUtils.clamp((distance - .05) / .85, 0, 1);
  blend = reducedMotion ? Number(blend >= .5) : blend * blend * (3 - 2 * blend);
  document.documentElement.style.setProperty('--opening-opacity', blend);
  // Offset the projection rather than moving the canvas, so the model remains continuous.
  if (activeExplorer) {
    const stage = activeExplorer.stage.getBoundingClientRect();
    camera.setViewOffset(innerWidth, innerHeight, innerWidth / 2 - stage.left - stage.width / 2,
      innerHeight / 2 - stage.top - stage.height / 2, innerWidth, innerHeight);
    camera.zoom = Math.min(stage.width / innerHeight * (mobile ? .89 : .95),
      stage.height / innerHeight * 1.04);
  } else {
    camera.setViewOffset(innerWidth, innerHeight, -(mobile ? 0 : .255) * innerWidth * blend,
      -(mobile ? .18 : -.035) * innerHeight * blend, innerWidth, innerHeight);
    camera.zoom = THREE.MathUtils.lerp(1, Math.min(mobile ? .68 : .76, innerWidth / innerHeight * (mobile ? .75 : .365)), blend);
  }
  camera.updateProjectionMatrix();
  scene.background.copy(chapterColor).lerp(openingColor, blend);
  scene.fog.color.copy(scene.background);
}
window.addEventListener("scroll", () => {
  updateExplorer();
  frameOpening();
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = max > 0 ? window.scrollY / max : 0;
  progressFill.style.width = `${Math.min(100, ratio * 100)}%`;
}, { passive: true });

const erosionButtons = [...document.querySelectorAll("[data-erosion]")];
function syncErosion() {
  const windMode = erosionMode === "wind";
  rain.visible = waterRunoff.visible = gullies.visible = !windMode;
  wind.visible = windScours.visible = windMode;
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
  const ease = reducedMotion ? 1 : .055;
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
  topSurface.position.y = topLayer.position.y + topLayer.scale.y * .5 + .06;
  crops.position.y = topSurface.position.y + .06;
  // A delayed sample of the same gust preserves the far-to-near wave indefinitely.
  if (profile.visible) crops.children.forEach((row, i) => {
    const time = (t + 14.9 - i*.19) % 14.9;
    const phase = time < 6.4 ? time/6.4 : (time-6.4)/8.5;
    row.rotation.x = reducedMotion ? 0 : Math.sin(phase*Math.PI*2)*THREE.MathUtils.degToRad(.55);
  });

  if (!reducedMotion) {
    if (rain.visible) {
      const p = rain.geometry.attributes.position;
      for (let i = 0; i < p.count; i += 2) {
        let topY = p.getY(i) - .13;
        let bottomY = p.getY(i + 1) - .13;
        if (bottomY < .42) {
          topY = 7 + Math.random();
          bottomY = topY - .62;
        }
        p.setY(i, topY);
        p.setY(i + 1, bottomY);
      }
      p.needsUpdate = true;
    }
    if (wind.visible) {
      const p = wind.geometry.attributes.position;
      for (let i = 0; i < p.count; i += 2) {
        let headX = p.getX(i) + .11;
        let tailX = p.getX(i + 1) + .11;
        if (headX > -.7) {
          headX = -8;
          tailX = -7.05 - Math.random() * .3;
        }
        p.setX(i, headX);
        p.setX(i + 1, tailX);
      }
      p.needsUpdate = true;
    }
    if (activeScene === 8 || activeScene === 9) {
      truck.position.x = 1.6 + ((t * .5) % 4.5);
    } else {
      truck.position.x += (1.6 - truck.position.x) * .04;
    }
    excavator.rotation.z = Math.sin(t * .9) * .018;
  }
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

setTargetForScene(0,'field');
updateExplorer();
frameOpening();
animate();
requestAnimationFrame(() => setTimeout(() => loading.classList.add("hidden"), 650));

window.addEventListener("soilscenechange", event => {
  soilSceneActive = event.detail.active;
  if (soilSceneActive) updateStoryChapter(activeScene);
});
