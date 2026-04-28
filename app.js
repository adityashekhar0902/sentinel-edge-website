const scenarios = {
  normal: {
    label: 'Normal Operations',
    risk: 'Low',
    latency: 18,
    cameras: 2418,
    fusion: 'Stable',
    color: 0x00a99d,
    signals: [18, 12, 22, 15],
    incidents: [
      ['Traffic density rising', 'Central Avenue camera cluster', 67, '#f4a62a'],
      ['Perimeter gate unattended', 'Civic Stadium east access', 54, '#00a99d'],
      ['Responder route clear', 'Medical corridor M-4', 91, '#00a99d']
    ]
  },
  crowd: {
    label: 'Crowd Surge',
    risk: 'Elevated',
    latency: 21,
    cameras: 2496,
    fusion: 'Crowd pressure',
    color: 0xf4a62a,
    signals: [64, 38, 88, 24],
    incidents: [
      ['Crowd pressure increasing', 'Transit Hub platform 3', 92, '#f4a62a'],
      ['Exit lane congestion', 'Market north gate', 84, '#f4a62a'],
      ['Medical team staged', 'Command post Alpha', 73, '#00a99d']
    ]
  },
  smoke: {
    label: 'Smoke Alert',
    risk: 'Critical',
    latency: 16,
    cameras: 2433,
    fusion: 'Hazard detected',
    color: 0xe14b4b,
    signals: [81, 51, 34, 93],
    incidents: [
      ['Smoke plume verified', 'Warehouse block C', 96, '#e14b4b'],
      ['Thermal camera anomaly', 'River Gate service lane', 89, '#e14b4b'],
      ['Fire crew dispatched', 'Station 12 response path', 78, '#f4a62a']
    ]
  },
  flood: {
    label: 'Flood Risk',
    risk: 'Watch',
    latency: 19,
    cameras: 2387,
    fusion: 'Water level rising',
    color: 0x2ba7e8,
    signals: [33, 18, 46, 87],
    incidents: [
      ['Drainage sensor threshold', 'River Gate underpass', 88, '#2ba7e8'],
      ['Traffic diversion ready', 'Lowline Road junction', 72, '#f4a62a'],
      ['Pump station online', 'Canal sector P-2', 94, '#00a99d']
    ]
  }
};

const canvas = document.querySelector('#cityCanvas');
let activeScenario = 'normal';

function initThree(THREE) {
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x11151c, 20, 86);

const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 140);
camera.position.set(18, 22, 31);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

const ambient = new THREE.AmbientLight(0xffffff, 0.55);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.position.set(16, 28, 12);
sun.castShadow = true;
scene.add(sun);

const accentLight = new THREE.PointLight(0x00a99d, 2.8, 52);
accentLight.position.set(-8, 8, 9);
scene.add(accentLight);

const base = new THREE.Mesh(
  new THREE.CylinderGeometry(21, 23, 1.1, 8),
  new THREE.MeshStandardMaterial({ color: 0x20262d, metalness: 0.24, roughness: 0.5 })
);
base.position.y = -0.65;
base.receiveShadow = true;
scene.add(base);

const grid = new THREE.GridHelper(42, 18, 0x5de3ce, 0x46515b);
grid.position.y = 0.02;
scene.add(grid);

const buildingGroup = new THREE.Group();
const nodeGroup = new THREE.Group();
const alertGroup = new THREE.Group();
const links = [];
const buildings = [];
const nodes = [];

const buildingMaterial = new THREE.MeshStandardMaterial({
  color: 0x59656f,
  metalness: 0.18,
  roughness: 0.46
});

for (let x = -15; x <= 15; x += 5) {
  for (let z = -15; z <= 15; z += 5) {
    if (Math.abs(x) < 4 && Math.abs(z) < 4) continue;
    const height = 2 + Math.random() * 8;
    const building = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, height, 2.1),
      buildingMaterial.clone()
    );
    building.position.set(x + (Math.random() - 0.5), height / 2, z + (Math.random() - 0.5));
    building.castShadow = true;
    building.receiveShadow = true;
    building.userData.baseHeight = height;
    buildingGroup.add(building);
    buildings.push(building);

    if (Math.random() > 0.34) {
      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 18, 18),
        new THREE.MeshStandardMaterial({
          color: 0x00a99d,
          emissive: 0x00a99d,
          emissiveIntensity: 0.8,
          roughness: 0.22
        })
      );
      node.position.set(building.position.x, height + 0.58, building.position.z);
      nodeGroup.add(node);
      nodes.push(node);
    }
  }
}

scene.add(buildingGroup, nodeGroup, alertGroup);

const hub = new THREE.Mesh(
  new THREE.OctahedronGeometry(1.35, 1),
  new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x00a99d,
    emissiveIntensity: 0.42,
    metalness: 0.34,
    roughness: 0.2
  })
);
hub.position.set(0, 5.2, 0);
scene.add(hub);

nodes.slice(0, 42).forEach((node, index) => {
  const points = [
    new THREE.Vector3(node.position.x, node.position.y, node.position.z),
    new THREE.Vector3(hub.position.x, hub.position.y, hub.position.z)
  ];
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({
      color: index % 3 === 0 ? 0x7edbbf : 0x7567e8,
      transparent: true,
      opacity: 0.24
    })
  );
  scene.add(line);
  links.push(line);
});

const ring = new THREE.Mesh(
  new THREE.TorusGeometry(8.8, 0.04, 10, 96),
  new THREE.MeshBasicMaterial({ color: 0x7edbbf, transparent: true, opacity: 0.56 })
);
ring.rotation.x = Math.PI / 2;
ring.position.y = 0.12;
scene.add(ring);

let targetColor = new THREE.Color(scenarios.normal.color);

const elements = {
  label: document.querySelector('#scenarioLabel'),
  nodeCount: document.querySelector('#nodeCount'),
  latency: document.querySelector('#latencyMetric'),
  cameras: document.querySelector('#cameraMetric'),
  risk: document.querySelector('#riskMetric'),
  fusion: document.querySelector('#fusionState'),
  incidentCount: document.querySelector('#incidentCount'),
  incidentList: document.querySelector('#incidentList'),
  signals: [
    document.querySelector('#videoSignal'),
    document.querySelector('#audioSignal'),
    document.querySelector('#mobilitySignal'),
    document.querySelector('#environmentSignal')
  ]
};

elements.nodeCount.textContent = `${nodes.length} edge nodes`;

function renderIncidents(items) {
  elements.incidentList.innerHTML = items.map(([title, place, confidence, color]) => `
    <li>
      <span class="severity" style="background:${color}"></span>
      <span>
        <strong>${title}</strong>
        <small>${place}</small>
      </span>
      <span class="confidence">${confidence}%</span>
    </li>
  `).join('');
}

function setScenario(name) {
  activeScenario = name;
  const data = scenarios[name];
  targetColor = new THREE.Color(data.color);
  elements.label.textContent = data.label;
  elements.latency.textContent = `${data.latency}ms`;
  elements.cameras.textContent = data.cameras.toLocaleString();
  elements.risk.textContent = data.risk;
  elements.fusion.textContent = data.fusion;
  elements.incidentCount.textContent = `${data.incidents.length} active`;
  elements.signals.forEach((signal, index) => {
    signal.value = data.signals[index];
  });
  renderIncidents(data.incidents);

  document.querySelectorAll('.scenario-button').forEach((button) => {
    button.classList.toggle('active', button.dataset.scenario === name);
  });
}

document.querySelectorAll('.scenario-button').forEach((button) => {
  button.addEventListener('click', () => setScenario(button.dataset.scenario));
});

function resize() {
  const { clientWidth, clientHeight } = canvas.parentElement;
  camera.aspect = clientWidth / clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(clientWidth, clientHeight, false);
}

window.addEventListener('resize', resize);
resize();
setScenario('normal');

let pointerX = 0;
let pointerY = 0;

canvas.parentElement.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
  pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
});

function animate(time) {
  const seconds = time * 0.001;
  const scenario = scenarios[activeScenario];
  accentLight.color.lerp(targetColor, 0.05);
  hub.material.emissive.lerp(targetColor, 0.05);
  ring.material.color.lerp(targetColor, 0.05);

  buildingGroup.rotation.y = Math.sin(seconds * 0.18) * 0.05 + pointerX * 0.04;
  nodeGroup.rotation.y = buildingGroup.rotation.y;
  hub.rotation.y += 0.01;
  hub.rotation.x = Math.sin(seconds * 0.9) * 0.22;
  ring.rotation.z += 0.004;
  ring.scale.setScalar(1 + Math.sin(seconds * 1.8) * 0.025);

  nodes.forEach((node, index) => {
    const wave = Math.sin(seconds * 2.4 + index * 0.45);
    node.material.color.lerp(targetColor, 0.04);
    node.material.emissive.lerp(targetColor, 0.04);
    node.scale.setScalar(1 + Math.max(0, wave) * 0.42);
  });

  links.forEach((line, index) => {
    line.material.opacity = 0.18 + Math.max(0, Math.sin(seconds * 3 + index)) * 0.34;
    line.material.color.lerp(targetColor, 0.035);
  });

  buildings.forEach((building, index) => {
    const pressure = scenario.risk === 'Critical' ? 0.18 : scenario.risk === 'Elevated' ? 0.1 : 0.04;
    building.scale.y = 1 + Math.sin(seconds * 1.2 + index) * pressure;
  });

  camera.position.x += ((18 + pointerX * 3) - camera.position.x) * 0.04;
  camera.position.y += ((22 - pointerY * 2) - camera.position.y) * 0.04;
  camera.lookAt(0, 2.4, 0);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
}

function initCanvasFallback() {
  const context = canvas.getContext('2d');
  const elements = bindElements();
  elements.nodeCount.textContent = '42 edge nodes';

  function setScenario(name) {
    activeScenario = name;
    const data = scenarios[name];
    elements.label.textContent = data.label;
    elements.latency.textContent = `${data.latency}ms`;
    elements.cameras.textContent = data.cameras.toLocaleString();
    elements.risk.textContent = data.risk;
    elements.fusion.textContent = data.fusion;
    elements.incidentCount.textContent = `${data.incidents.length} active`;
    elements.signals.forEach((signal, index) => {
      signal.value = data.signals[index];
    });
    renderIncidents(elements, data.incidents);

    document.querySelectorAll('.scenario-button').forEach((button) => {
      button.classList.toggle('active', button.dataset.scenario === name);
    });
  }

  document.querySelectorAll('.scenario-button').forEach((button) => {
    button.addEventListener('click', () => setScenario(button.dataset.scenario));
  });

  const nodes = Array.from({ length: 42 }, (_, index) => ({
    x: ((index % 7) - 3) * 68,
    y: (Math.floor(index / 7) - 3) * 44,
    h: 22 + ((index * 17) % 72)
  }));

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  window.addEventListener('resize', resize);
  resize();
  setScenario('normal');

  function draw(time) {
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const centerX = width / 2;
    const centerY = height / 2 + 80;
    const data = scenarios[activeScenario];
    context.clearRect(0, 0, width, height);

    const gradient = context.createRadialGradient(centerX, centerY - 180, 20, centerX, centerY, width * 0.72);
    gradient.addColorStop(0, colorToCss(data.color, 0.35));
    gradient.addColorStop(1, 'rgba(10, 12, 16, 0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    context.save();
    context.translate(centerX, centerY);
    context.scale(1, 0.62);
    context.rotate(Math.sin(time * 0.00025) * 0.08);

    nodes.forEach((node, index) => {
      const depth = 1 + (node.y + 160) / 620;
      const x = node.x * depth;
      const y = node.y * depth;
      const pulse = Math.max(0, Math.sin(time * 0.003 + index));
      context.strokeStyle = colorToCss(data.color, 0.16 + pulse * 0.18);
      context.beginPath();
      context.moveTo(x, y - node.h);
      context.lineTo(0, -170);
      context.stroke();
    });

    nodes.forEach((node, index) => {
      const depth = 1 + (node.y + 160) / 620;
      const x = node.x * depth;
      const y = node.y * depth;
      context.fillStyle = 'rgba(88, 100, 110, 0.9)';
      context.fillRect(x - 13, y - node.h, 26, node.h);
      context.fillStyle = colorToCss(data.color, 0.9);
      context.beginPath();
      context.arc(x, y - node.h - 8, 4 + Math.max(0, Math.sin(time * 0.004 + index)) * 3, 0, Math.PI * 2);
      context.fill();
    });

    context.strokeStyle = colorToCss(data.color, 0.58);
    context.lineWidth = 2;
    context.beginPath();
    context.ellipse(0, 0, 220, 120 + Math.sin(time * 0.002) * 5, 0, 0, Math.PI * 2);
    context.stroke();
    context.restore();

    context.fillStyle = '#ffffff';
    context.beginPath();
    context.arc(centerX, centerY - 170, 18 + Math.sin(time * 0.004) * 3, 0, Math.PI * 2);
    context.fill();
    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}

function bindElements() {
  return {
    label: document.querySelector('#scenarioLabel'),
    nodeCount: document.querySelector('#nodeCount'),
    latency: document.querySelector('#latencyMetric'),
    cameras: document.querySelector('#cameraMetric'),
    risk: document.querySelector('#riskMetric'),
    fusion: document.querySelector('#fusionState'),
    incidentCount: document.querySelector('#incidentCount'),
    incidentList: document.querySelector('#incidentList'),
    signals: [
      document.querySelector('#videoSignal'),
      document.querySelector('#audioSignal'),
      document.querySelector('#mobilitySignal'),
      document.querySelector('#environmentSignal')
    ]
  };
}

function renderIncidents(elements, items) {
  elements.incidentList.innerHTML = items.map(([title, place, confidence, color]) => `
    <li>
      <span class="severity" style="background:${color}"></span>
      <span>
        <strong>${title}</strong>
        <small>${place}</small>
      </span>
      <span class="confidence">${confidence}%</span>
    </li>
  `).join('');
}

function colorToCss(hex, alpha) {
  const red = (hex >> 16) & 255;
  const green = (hex >> 8) & 255;
  const blue = hex & 255;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

let sceneStarted = false;

function startScene(starter, payload) {
  if (sceneStarted) return;
  sceneStarted = true;
  starter(payload);
}

const fallbackTimer = window.setTimeout(() => {
  startScene(initCanvasFallback);
}, 700);

import('three')
  .then((module) => {
    window.clearTimeout(fallbackTimer);
    startScene(initThree, module);
  })
  .catch(() => {
    window.clearTimeout(fallbackTimer);
    startScene(initCanvasFallback);
  });
