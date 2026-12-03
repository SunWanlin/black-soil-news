const networks = {
  yongji: {
    name: "永吉案", origin: "吉林永吉", shortOrigin: "永吉", total: "7400余",
    point: [126.501622, 43.667416], localLabel: [16, 22],
    destinations: [
      { id: "jilin-city", name: "吉林市", area: "吉林", point: [126.55302, 43.843577], label: [15, -17] },
      { id: "changchun", name: "长春市", area: "吉林", point: [125.3245, 43.886841], label: [-10, -14] },
      { id: "gongzhuling", name: "公主岭市", area: "吉林", point: [124.817588, 43.509474], label: [10, 22] },
      { id: "shouguang", name: "寿光市", area: "山东", region: 370000, point: [118.736451, 36.874411], label: [13, 4] }
    ]
  },
  dunhua: {
    name: "敦化案", origin: "吉林敦化", shortOrigin: "敦化", total: "1.2万余",
    point: [128.22986, 43.366921], localLabel: [12, 18],
    destinations: [
      { id: "hebei", name: "河北", region: 130000, label: [-14, 15] },
      { id: "shandong", name: "山东", region: 370000, label: [13, 6] },
      { id: "neimenggu", name: "内蒙古", region: 150000, label: [-15, -10] },
      { id: "anhui", name: "安徽", region: 340000, label: [12, 13] },
      { id: "jiaohe", name: "蛟河市", area: "吉林", point: [127.342739, 43.720579], label: [-12, -10] }
    ]
  }
};

const interactive = document.querySelector("#flow-interactive");
const switchButtons = [...interactive.querySelectorAll("[data-flow-switch]")];
const destinations = document.querySelector("#flow-destinations");
const detail = document.querySelector("#flow-detail");
const china = document.querySelector("#china-flow-map");
const jilin = document.querySelector("#jilin-flow-map");
const maps = [];
let networkId = "yongji";
let selectedId;

function svgNode(tag, attrs = {}, content) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  if (content) node.textContent = content;
  return node;
}

function ringsOf(geometry) {
  return geometry.type === "Polygon" ? geometry.coordinates : geometry.coordinates.flat();
}

function fitProjection(features, [x, y, width, height], latitude, focus) {
  const ratio = Math.cos(latitude * Math.PI / 180);
  let [minLon, minLat, maxLon, maxLat] = focus ?? [Infinity, Infinity, -Infinity, -Infinity];
  if (!focus) {
    for (const { geometry } of features) {
      for (const ring of ringsOf(geometry)) {
        for (const [lon, lat] of ring) {
          minLon = Math.min(minLon, lon);
          maxLon = Math.max(maxLon, lon);
          minLat = Math.min(minLat, lat);
          maxLat = Math.max(maxLat, lat);
        }
      }
    }
  }
  const dx = (maxLon - minLon) * ratio;
  const dy = maxLat - minLat;
  const scale = Math.min(width / dx, height / dy);
  const offsetX = x + (width - dx * scale) / 2;
  const offsetY = y + (height - dy * scale) / 2;
  return ([lon, lat]) => [offsetX + (lon - minLon) * ratio * scale, offsetY + (maxLat - lat) * scale];
}

function tiltPoint([x, y], tilt) {
  return [
    tilt.a * x + tilt.c * y + tilt.e,
    tilt.b * x + tilt.d * y + tilt.f
  ];
}

function tiltMatrix(tilt, depth = 0) {
  return `matrix(${tilt.a} ${tilt.b} ${tilt.c} ${tilt.d} ${tilt.e - depth * .18} ${tilt.f + depth})`;
}

async function makeMap(svg, url, bounds, latitude, local = false) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`底图请求失败：${response.status}`);
  const { features } = await response.json();
  const localExtent = local ? [124.2, 42.7, 128.9, 44.5] : null;
  const flatProject = fitProjection(features, bounds, latitude, localExtent);
  const tilt = local
    ? { a: .88, b: -.07, c: .13, d: .75, e: 4, f: 30 }
    : { a: .88, b: -.075, c: .13, d: .77, e: 3, f: 68 };
  const project = point => tiltPoint(flatProject(point), tilt);
  const prefix = local ? "flow-local" : "flow-national";
  const shadowId = `${prefix}-terrain-shadow`;
  const groundId = `${prefix}-ground`;
  const base = svgNode("g", {
    "aria-hidden": "true",
    class: "flow-map-surface",
    transform: tiltMatrix(tilt),
    filter: `url(#${shadowId})`
  });
  const depths = local ? [10, 7, 4] : [20, 15, 10, 5];
  const depthLayers = depths.map(depth => svgNode("g", {
    class: "flow-map-depth",
    transform: tiltMatrix(tilt, depth),
    "aria-hidden": "true"
  }));
  const regions = new Map();

  for (const feature of features) {
    const { adcode, center, centroid } = feature.properties;
    const pathData = ringsOf(feature.geometry).map(ring => ring.map((point, index) => {
      const [x, y] = flatProject(point);
      return `${index ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
    }).join("") + "Z").join("");
    const path = svgNode("path", {
      d: pathData,
      class: "flow-boundary",
      "data-region": adcode,
      "fill-rule": "evenodd"
    });
    regions.set(adcode, { path, anchor: centroid ?? center });
    base.append(path);
    depthLayers.forEach(layer => layer.append(svgNode("path", {
      d: pathData,
      class: "flow-boundary-depth",
      "fill-rule": "evenodd"
    })));
  }

  const arrowId = `${prefix}-arrow`;
  const arrow = svgNode("marker", {
    id: arrowId, viewBox: "0 0 8 8", refX: 7, refY: 4,
    markerWidth: 7, markerHeight: 7, markerUnits: "userSpaceOnUse", orient: "auto"
  });
  arrow.append(svgNode("path", { d: "M1 1L7 4L1 7", class: "flow-arrow" }));
  const defs = svgNode("defs");
  const groundGradient = svgNode("radialGradient", { id: groundId });
  groundGradient.append(
    svgNode("stop", { offset: "0", "stop-color": "#020402", "stop-opacity": ".72" }),
    svgNode("stop", { offset: ".72", "stop-color": "#050805", "stop-opacity": ".3" }),
    svgNode("stop", { offset: "1", "stop-color": "#050805", "stop-opacity": "0" })
  );
  const shadow = svgNode("filter", { id: shadowId, x: "-25%", y: "-25%", width: "150%", height: "180%" });
  shadow.append(svgNode("feDropShadow", {
    dx: local ? "-2" : "-6", dy: local ? "7" : "16", stdDeviation: local ? "4" : "9",
    "flood-color": "#020402", "flood-opacity": ".68"
  }));
  defs.append(arrow, groundGradient, shadow);
  const ground = svgNode("ellipse", {
    class: "flow-terrain-shadow",
    cx: local ? "160" : "360", cy: local ? "161" : "472",
    rx: local ? "140" : "310", ry: local ? "20" : "44",
    fill: `url(#${groundId})`,
    "aria-hidden": "true"
  });
  const overlay = svgNode("g");
  svg.append(defs, ground, ...depthLayers, base, overlay);
  maps.push({ svg, local, project, overlay, regions, arrowId });
}

function labelNode(label, [x, y], [dx, dy], className = "") {
  return svgNode("text", {
    x: x + dx, y: y + dy, "text-anchor": dx < 0 ? "end" : "start",
    class: `flow-map-label ${className}`
  }, label);
}

function drawRoutes(map, network) {
  const { svg, local, project, overlay, regions, arrowId } = map;
  const shown = network.destinations.filter(item => !local || item.area === "吉林");
  svg.setAttribute("aria-label", `${network.name}：从${network.origin}销往${shown.map(item => item.name).join("、")}`);
  for (const [code, region] of regions) {
    const target = shown.find(item => item.region === code);
    region.path.classList.toggle("flow-boundary-source", code === 220000);
    region.path.classList.toggle("flow-boundary-target", Boolean(target));
    region.path.classList.toggle("flow-boundary-selected", target?.id === selectedId && Boolean(target));
  }

  const [ox, oy] = project(network.point);
  const lines = svgNode("g");
  const points = svgNode("g");
  const labels = svgNode("g");
  shown.forEach((item, routeIndex) => {
    const point = item.point ?? regions.get(item.region).anchor;
    const [x, y] = project(point);
    const dx = x - ox, dy = y - oy;
    const length = Math.hypot(dx, dy);
    const bend = Math.min(35, length * .24);
    const mx = (ox + x) / 2 - dy / length * bend;
    const my = (oy + y) / 2 + dx / length * bend;
    const closePoint = !local && item.area === "吉林";
    const endLength = Math.hypot(x - mx, y - my);
    const endInset = Math.min(closePoint ? 1 : 7, endLength * .5);
    const ex = x - (x - mx) / endLength * endInset;
    const ey = y - (y - my) / endLength * endInset;
    const selected = item.id === selectedId;
    const route = svgNode("path", {
      d: `M${ox},${oy} Q${mx},${my} ${ex},${ey}`,
      class: `flow-route${selected ? " is-selected" : ""}`,
      style: `--route-delay:${(routeIndex * .22).toFixed(2)}s`
    });
    if (local || !closePoint) route.setAttribute("marker-end", `url(#${arrowId})`);
    lines.append(route);

    const marker = svgNode("g", {
      transform: `translate(${x},${y})`,
      class: `flow-point${selected ? " is-selected" : ""}`
    });
    if (!closePoint) {
      marker.append(svgNode("circle", { r: local ? 7 : 10, class: "flow-point-hit" }));
      marker.addEventListener("click", () => selectDestination(item.id));
    }
    marker.append(svgNode("title", {}, `${item.name} · ${item.point ? "城市级" : "省级"}销往地 · 通报物料为泥炭`));
    marker.append(item.region && !item.point
      ? svgNode("path", { d: "M0,-4.5L4.5,0L0,4.5L-4.5,0Z", class: "flow-point-head" })
      : svgNode("circle", { r: closePoint ? 1.6 : 3.5, class: "flow-point-head" }));
    points.append(marker);
    if (!closePoint) labels.append(labelNode(item.name, [x, y], item.label));
  });

  points.append(svgNode("circle", { cx: ox, cy: oy, r: local ? 4 : 5, class: "flow-map-origin" }));
  labels.append(labelNode(network.shortOrigin, [ox, oy], local ? network.localLabel : [14, -14], "flow-origin-label"));
  overlay.replaceChildren(lines, points, labels);
}

function selectDestination(id) {
  selectedId = id;
  const network = networks[networkId];
  const item = network.destinations.find(destination => destination.id === id);
  for (const button of destinations.children) button.setAttribute("aria-pressed", String(button.dataset.destination === id));
  const place = item?.area && item.name !== "吉林市" ? `${item.area}${item.name}` : item?.name;
  const heading = document.createElement("h4");
  heading.textContent = item ? `${network.shortOrigin} → ${place}` : `${network.name}的物料口径`;
  const definitions = document.createElement("dl");
  for (const [label, explanation] of [
    ["泥炭", "公安部通报明确记载的涉案物料。"],
    ["细土", "指物料形态。通报未披露是否经筛分或以细土出售。"],
    ["有机肥原料", "指下游用途。通报未披露是否用作有机肥原料。"]
  ]) {
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = explanation;
    definitions.append(term, description);
  }
  detail.replaceChildren(heading, definitions);
  for (const map of maps) drawRoutes(map, network);
}

function selectCase(id) {
  networkId = id;
  const network = networks[id];
  interactive.dataset.flowCase = id;
  for (const button of switchButtons) button.setAttribute("aria-pressed", String(button.dataset.flowSwitch === id));
  document.querySelector("#flow-origin").textContent = network.origin;
  document.querySelector("#flow-total").textContent = network.total;
  document.querySelector("#flow-count").textContent = `${network.destinations.length} 处`;
  destinations.replaceChildren(...network.destinations.map(item => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.destination = item.id;
    const name = document.createElement("strong");
    name.textContent = item.name;
    const level = document.createElement("span");
    level.textContent = item.point ? `${item.area} · 城市级` : "省级";
    button.append(name, level);
    button.addEventListener("click", () => selectDestination(item.id));
    return button;
  }));
  selectDestination();
}

for (const button of switchButtons) button.addEventListener("click", () => selectCase(button.dataset.flowSwitch));
selectCase(networkId);

const status = document.querySelector("#flow-map-status");
status.textContent = "正在加载行政区划底图…";
const loaded = await Promise.allSettled([
  makeMap(china, "./data/china-provinces.geojson", [12, 12, 696, 494], 35),
  makeMap(jilin, "./data/jilin-province.geojson", [12, 16, 296, 156], 44, true)
]);
status.textContent = loaded.some(result => result.status === "rejected") ? "部分底图加载失败，仍可从销往地列表查看通报信息。" : "";
for (const map of maps) drawRoutes(map, networks[networkId]);
