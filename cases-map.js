const cases = [
  { id: "yongji", name: "永吉", parent: "吉林市", center: [126.501622, 43.667416], volume: 7400, start: 2017, end: 2020.33, period: "2017.01—2020.04" },
  { id: "huadian", name: "桦甸", parent: "吉林市", center: [126.745445, 42.972093], volume: 9400, start: 2023.08, end: 2023.17, period: "2023.02" },
  { id: "dunhua", name: "敦化", parent: "延边朝鲜族自治州", center: [128.22986, 43.366921], volume: 12000, start: 2023.08, end: 2023.17, period: "2023.02" },
  { id: "antu", name: "安图", parent: "延边朝鲜族自治州", center: [128.901865, 43.110994], volume: 33000, start: 2023.25, end: 2023.42, period: "2023.04—05" }
];

const svg = document.querySelector("#jilin-case-map");
const chapter = document.querySelector("#chapter-three");
const flowChapter = document.querySelector("#chapter-four");
const ledgerChapter = document.querySelector("#chapter-five");
const investigationChapter = document.querySelector("#chapter-six");
const farmChapter = document.querySelector("#chapter-seven");
const recoveryChapter = document.querySelector("#chapter-eight");
const keepChapter = document.querySelector("#chapter-nine");
const steps = [...document.querySelectorAll(".case-step")];
const timeline = document.querySelector("#case-timeline");
const progressLabel = document.querySelector("#progress-label");
const ns = "http://www.w3.org/2000/svg";
const mapTilt = { a: .92, b: -.10, c: .18, d: .74, e: -16, f: 100 };
let markerNodes = new Map();
let timelineNodes = new Map();
let activeId = "yongji";

function allCoordinates(geometry) {
  const output = [];
  const visit = value => {
    if (typeof value[0] === "number") output.push(value);
    else value.forEach(visit);
  };
  visit(geometry.coordinates);
  return output;
}

function makeProjection(geojson) {
  const coordinates = geojson.features.flatMap(feature => allCoordinates(feature.geometry));
  const xs = coordinates.map(point => point[0]);
  const ys = coordinates.map(point => point[1]);
  const bounds = { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
  const width = 680, height = 490, left = 42, top = 38;
  const scale = Math.min(width / (bounds.maxX - bounds.minX), height / (bounds.maxY - bounds.minY));
  const drawWidth = (bounds.maxX - bounds.minX) * scale;
  const drawHeight = (bounds.maxY - bounds.minY) * scale;
  const offsetX = left + (width - drawWidth) / 2;
  const offsetY = top + (height - drawHeight) / 2;
  return ([x, y]) => [offsetX + (x - bounds.minX) * scale, offsetY + (bounds.maxY - y) * scale];
}

function pathFromGeometry(geometry, project) {
  const polygonPath = polygon => polygon.map(ring => ring.map((point, index) => {
    const [x, y] = project(point);
    return `${index ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(" ") + " Z").join(" ");
  return geometry.type === "Polygon"
    ? polygonPath(geometry.coordinates)
    : geometry.coordinates.map(polygonPath).join(" ");
}

function tiltPoint([x, y]) {
  return [
    mapTilt.a * x + mapTilt.c * y + mapTilt.e,
    mapTilt.b * x + mapTilt.d * y + mapTilt.f
  ];
}

function tiltMatrix(depth = 0) {
  return `matrix(${mapTilt.a} ${mapTilt.b} ${mapTilt.c} ${mapTilt.d} ${mapTilt.e - depth * .22} ${mapTilt.f + depth})`;
}

function addMapDefinitions() {
  const defs = document.createElementNS(ns, "defs");
  defs.innerHTML = `
    <linearGradient id="case-map-top" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#566247"/>
      <stop offset=".55" stop-color="#394331"/>
      <stop offset="1" stop-color="#293126"/>
    </linearGradient>
    <linearGradient id="case-map-related" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7d8858"/>
      <stop offset=".58" stop-color="#596440"/>
      <stop offset="1" stop-color="#3d482f"/>
    </linearGradient>
    <linearGradient id="case-map-depth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2e382b"/>
      <stop offset="1" stop-color="#101510"/>
    </linearGradient>
    <radialGradient id="case-map-ground">
      <stop offset="0" stop-color="#070a07" stop-opacity=".72"/>
      <stop offset=".72" stop-color="#0a0d09" stop-opacity=".28"/>
      <stop offset="1" stop-color="#0a0d09" stop-opacity="0"/>
    </radialGradient>
    <filter id="case-map-shadow" x="-25%" y="-25%" width="150%" height="180%">
      <feDropShadow dx="-7" dy="18" stdDeviation="12" flood-color="#050705" flood-opacity=".7"/>
    </filter>
  `;
  svg.append(defs);
}

function drawTimeline() {
  const heading = document.createElement("div");
  heading.className = "timeline-heading";
  heading.innerHTML = "<strong>作案时间对比</strong><span>横条长度表示持续时间 · 悬停或点击定位</span>";
  timeline.append(heading);

  const scale = document.createElement("div");
  scale.className = "timeline-scale";
  [2017, 2019, 2021, 2023, 2024].forEach(year => {
    const label = document.createElement("span");
    label.textContent = year;
    label.style.left = `${((year - 2017) / 7) * 100}%`;
    if (year === 2017) label.className = "is-first";
    if (year === 2024) label.className = "is-last";
    scale.append(label);
  });
  timeline.append(scale);

  cases.forEach(item => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "timeline-case";
    row.dataset.case = item.id;
    row.setAttribute("aria-label", `${item.name}案，作案时间${item.period}，定位到案件详情`);
    const left = ((item.start - 2017) / 7) * 100;
    const width = Math.max(1.8, ((item.end - item.start) / 7) * 100);
    row.innerHTML = `<strong>${item.name}</strong><span class="timeline-track"><i style="left:${left}%;width:${width}%"></i></span><em>${item.period}</em>`;
    row.addEventListener("click", () => activateCase(item.id, true));
    row.addEventListener("pointerenter", () => activateCase(item.id, true));
    timeline.append(row);
    timelineNodes.set(item.id, row);
  });
}

async function drawMap() {
  const response = await fetch("./data/jilin-province.geojson");
  if (!response.ok) throw new Error(`吉林地图加载失败：${response.status}`);
  const geojson = await response.json();
  const project = makeProjection(geojson);
  addMapDefinitions();

  const ground = document.createElementNS(ns, "ellipse");
  ground.setAttribute("class", "map-terrain-shadow");
  ground.setAttribute("cx", "382");
  ground.setAttribute("cy", "482");
  ground.setAttribute("rx", "315");
  ground.setAttribute("ry", "54");
  svg.append(ground);

  const depthLayers = document.createElementNS(ns, "g");
  depthLayers.setAttribute("class", "map-depth-layers");
  [24, 18, 12, 6].forEach(depth => {
    const layer = document.createElementNS(ns, "g");
    layer.setAttribute("transform", tiltMatrix(depth));
    geojson.features.forEach(feature => {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", pathFromGeometry(feature.geometry, project));
      path.setAttribute("class", "map-region-depth");
      layer.append(path);
    });
    depthLayers.append(layer);
  });
  svg.append(depthLayers);

  const regions = document.createElementNS(ns, "g");
  regions.setAttribute("class", "map-regions");
  regions.setAttribute("transform", tiltMatrix());
  regions.setAttribute("filter", "url(#case-map-shadow)");
  geojson.features.forEach(feature => {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", pathFromGeometry(feature.geometry, project));
    path.setAttribute("class", `map-region ${["吉林市", "延边朝鲜族自治州"].includes(feature.properties.name) ? "is-related" : ""}`);
    path.setAttribute("data-name", feature.properties.name);
    const title = document.createElementNS(ns, "title");
    title.textContent = feature.properties.name;
    path.append(title);
    regions.append(path);
  });
  svg.append(regions);

  const markers = document.createElementNS(ns, "g");
  markers.setAttribute("class", "case-markers");
  // 半径按数量平方根缩放，因此圆的面积与公开涉案泥炭量成正比。
  const radius = volume => 11 * Math.sqrt(volume / 7400);
  cases.forEach(item => {
    const [x, y] = tiltPoint(project(item.center));
    const group = document.createElementNS(ns, "g");
    group.setAttribute("class", "case-marker");
    group.setAttribute("tabindex", "0");
    group.setAttribute("role", "button");
    group.setAttribute("aria-label", `${item.name}案，涉案泥炭${item.volume}余立方米`);
    group.setAttribute("transform", `translate(${x},${y})`);
    const halo = document.createElementNS(ns, "circle");
    halo.setAttribute("class", "marker-halo");
    halo.setAttribute("r", radius(item.volume) + 10);
    halo.setAttribute("cy", "-17");
    const core = document.createElementNS(ns, "circle");
    core.setAttribute("class", "marker-core");
    core.setAttribute("r", radius(item.volume));
    core.setAttribute("cy", "-17");
    const shadow = document.createElementNS(ns, "ellipse");
    shadow.setAttribute("class", "marker-ground-shadow");
    shadow.setAttribute("rx", Math.max(7, radius(item.volume) * .72));
    shadow.setAttribute("ry", Math.max(3, radius(item.volume) * .24));
    const stem = document.createElementNS(ns, "path");
    stem.setAttribute("class", "marker-stem");
    stem.setAttribute("d", "M0,-2 L0,-17");
    const text = document.createElementNS(ns, "text");
    text.setAttribute("x", radius(item.volume) + 8);
    text.setAttribute("y", -13);
    text.textContent = item.name;
    group.append(shadow, stem, halo, core, text);
    group.addEventListener("click", () => activateCase(item.id, true));
    group.addEventListener("pointerenter", () => activateCase(item.id, true));
    group.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activateCase(item.id, true);
      }
    });
    markers.append(group);
    markerNodes.set(item.id, group);
  });
  svg.append(markers);
  activateCase(activeId, false);
}

function activateCase(id, scroll) {
  activeId = id;
  markerNodes.forEach((node, key) => node.classList.toggle("is-active", key === id));
  timelineNodes.forEach((node, key) => node.classList.toggle("is-active", key === id));
  steps.forEach(step => step.classList.toggle("is-active", step.dataset.case === id));
  if (scroll) {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    document.querySelector(`.case-step[data-case="${id}"]`).scrollIntoView({ behavior, block: "center" });
  }
}

const stepObserver = new IntersectionObserver(entries => {
  const active = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (active) activateCase(active.target.dataset.case, false);
}, { threshold: [0.35, .55, .75], rootMargin: "-20% 0px -20% 0px" });
steps.forEach(step => stepObserver.observe(step));

let scrollFrame = 0;
let activeMapChapter = null;
function updateMapChapter() {
  const readingLine = window.innerHeight * .36;
  const nextChapter = keepChapter.getBoundingClientRect().top < readingLine ? keepChapter
    : recoveryChapter.getBoundingClientRect().top < readingLine ? recoveryChapter
    : farmChapter.getBoundingClientRect().top < readingLine ? farmChapter
    : investigationChapter.getBoundingClientRect().top < readingLine ? investigationChapter
    : ledgerChapter.getBoundingClientRect().top < readingLine ? ledgerChapter
    : flowChapter.getBoundingClientRect().top < readingLine ? flowChapter
    : chapter.getBoundingClientRect().top < readingLine ? chapter : null;
  if (nextChapter === activeMapChapter) return;
  activeMapChapter = nextChapter;
  document.body.classList.toggle("maps-active", Boolean(nextChapter));
  if (nextChapter) progressLabel.textContent = nextChapter === keepChapter ? "第九章" : nextChapter === recoveryChapter ? "第八章" : nextChapter === farmChapter ? "第七章" : nextChapter === investigationChapter ? "第六章" : nextChapter === ledgerChapter ? "第五章" : nextChapter === flowChapter ? "第四章" : "第三章";
  window.dispatchEvent(new CustomEvent("soilscenechange", { detail: { active: !nextChapter } }));
}

window.addEventListener("scroll", () => {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    updateMapChapter();
    if (activeMapChapter !== chapter) return;
    const center = window.innerHeight * .58;
    const closest = steps
      .map(step => ({ step, distance: Math.abs(step.getBoundingClientRect().top + step.offsetHeight / 2 - center) }))
      .sort((a, b) => a.distance - b.distance)[0];
    if (closest) activateCase(closest.step.dataset.case, false);
  });
}, { passive: true });

window.addEventListener("resize", updateMapChapter);
window.addEventListener("pageshow", updateMapChapter);
updateMapChapter();

drawTimeline();
drawMap().catch(error => {
  svg.insertAdjacentHTML("afterend", `<p class="map-note">${error.message}</p>`);
});
