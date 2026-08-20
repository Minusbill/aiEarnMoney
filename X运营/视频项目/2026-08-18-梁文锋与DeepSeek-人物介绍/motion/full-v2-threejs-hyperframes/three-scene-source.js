import * as THREE from "three";

const DURATION = 187.008;
const BLUE = new THREE.Color("#54aee5");
const INK = new THREE.Color("#0d1b2a");
const MUTED = new THREE.Color("#7d8b97");
const GOLD = new THREE.Color("#d7a441");

const routePoints = [
  [-8.2, -0.55, 0.2], [-6.8, -0.42, -0.1], [-5.3, -0.18, 0.25],
  [-3.7, 0.08, -0.05], [-2.0, 0.28, 0.35], [-0.4, 0.12, 0.08],
  [1.35, 0.42, -0.08], [3.0, 0.75, 0.2], [4.65, 0.42, -0.15], [6.65, 0.72, 0.18], [8.2, 0.5, -0.1],
].map(([x, y, z]) => new THREE.Vector3(x, y, z));

const milestones = [
  { t: 0.15, color: BLUE }, { t: 0.27, color: MUTED }, { t: 0.4, color: MUTED },
  { t: 0.56, color: GOLD }, { t: 0.68, color: BLUE }, { t: 0.8, color: BLUE }, { t: 0.94, color: BLUE },
];

function seeded(index) {
  const value = Math.sin(index * 78.233) * 43758.5453;
  return value - Math.floor(value);
}

function makeLine(points, color, opacity, width = 1) {
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity, linewidth: width, depthWrite: false });
  const line = new THREE.Line(geometry, material);
  line.frustumCulled = false;
  return line;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function createThreeNarrative(container) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(1920, 1080, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.domElement.className = "three-route-canvas";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(39, 16 / 9, 0.1, 80);
  camera.position.set(0, 2.6, 17.5);
  camera.lookAt(0, 0.35, 0);

  const baseCurve = new THREE.CatmullRomCurve3(routePoints);
  const sampleCount = 180;
  const baseSamples = baseCurve.getPoints(sampleCount);
  const base = makeLine(baseSamples, MUTED, 0.23);
  scene.add(base);

  const activeGeometry = new THREE.BufferGeometry().setFromPoints(baseSamples);
  activeGeometry.setDrawRange(0, 2);
  const active = new THREE.Line(activeGeometry, new THREE.LineBasicMaterial({ color: BLUE, transparent: true, opacity: 0.94, depthWrite: false }));
  active.frustumCulled = false;
  scene.add(active);

  const branchCurve = new THREE.CatmullRomCurve3([
    baseCurve.getPointAt(0.56), new THREE.Vector3(0.8, 1.35, 0.45), new THREE.Vector3(2.35, 1.52, 0.1), new THREE.Vector3(3.65, 1.12, -0.18),
  ]);
  const branchSamples = branchCurve.getPoints(70);
  const branch = makeLine(branchSamples, BLUE, 0.12);
  scene.add(branch);

  const markerGeometry = new THREE.SphereGeometry(0.16, 20, 12);
  const markerMaterial = new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0.96 });
  const cursor = new THREE.Mesh(new THREE.SphereGeometry(0.23, 24, 16), new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 1 }));
  scene.add(cursor);

  const milestoneMeshes = milestones.map((milestone) => {
    const mesh = new THREE.Mesh(markerGeometry, markerMaterial.clone());
    mesh.material.color.copy(milestone.color);
    mesh.position.copy(baseCurve.getPointAt(milestone.t));
    scene.add(mesh);
    return mesh;
  });

  const branchNode = new THREE.Mesh(new THREE.SphereGeometry(0.25, 24, 16), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0 }));
  branchNode.position.copy(baseCurve.getPointAt(0.56));
  scene.add(branchNode);

  const particleCount = 100;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: BLUE, size: 0.058, transparent: true, opacity: 0.58, depthWrite: false }));
  scene.add(particles);

  const grid = new THREE.GridHelper(19, 24, 0x1d4058, 0x173246);
  grid.position.set(0, -1.22, -1.7);
  grid.rotation.x = Math.PI / 2.18;
  grid.material.transparent = true;
  grid.material.opacity = 0.18;
  scene.add(grid);

  const meshGroup = new THREE.Group();
  for (let index = 0; index < 30; index += 1) {
    const r = seeded(index);
    const angle = r * Math.PI * 2;
    const radius = 2.0 + seeded(index + 99) * 6.5;
    const geometry = new THREE.OctahedronGeometry(0.025 + seeded(index + 31) * 0.06, 0);
    const material = new THREE.MeshBasicMaterial({ color: index % 4 === 0 ? MUTED : BLUE, transparent: true, opacity: 0.18 });
    const shard = new THREE.Mesh(geometry, material);
    shard.position.set(Math.cos(angle) * radius, (seeded(index + 2) - 0.5) * 3.4, Math.sin(angle) * 1.5 - 1.3);
    meshGroup.add(shard);
  }
  scene.add(meshGroup);

  function resize() {
    const width = container.clientWidth || 1920;
    const height = container.clientHeight || 1080;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  function renderAt(time) {
    const progress = clamp(time / DURATION, 0, 1);
    const routeProgress = clamp((progress - 0.035) / 0.925, 0, 1);
    activeGeometry.setDrawRange(0, Math.max(2, Math.floor(routeProgress * sampleCount)));
    const cursorPoint = baseCurve.getPointAt(routeProgress);
    cursor.position.copy(cursorPoint);
    cursor.scale.setScalar(0.72 + 0.28 * Math.sin(Math.PI * clamp((time % 2.4) / 2.4, 0, 1)));

    milestoneMeshes.forEach((mesh, index) => {
      const reveal = clamp((routeProgress - milestones[index].t + 0.025) / 0.045, 0, 1);
      mesh.scale.setScalar(0.35 + reveal * 1.15);
      mesh.material.opacity = 0.12 + reveal * 0.86;
    });

    const branchProgress = clamp((time - 73) / 17, 0, 1);
    branch.material.opacity = 0.1 + branchProgress * 0.82;
    branchNode.material.opacity = branchProgress;
    branchNode.scale.setScalar(0.6 + branchProgress * 1.0);

    for (let index = 0; index < particleCount; index += 1) {
      const phase = (progress * 1.8 + seeded(index)) % 1;
      const point = baseCurve.getPointAt(phase);
      const lane = (seeded(index + 33) - 0.5) * 0.42;
      particlePositions[index * 3] = point.x;
      particlePositions[index * 3 + 1] = point.y + lane;
      particlePositions[index * 3 + 2] = point.z + (seeded(index + 66) - 0.5) * 0.25;
    }
    particleGeometry.attributes.position.needsUpdate = true;
    particles.material.opacity = time > 90 && time < 160 ? 0.66 : 0.38;

    const chapterTilt = time < 55 ? -0.12 : time < 105 ? 0.06 : time < 147 ? -0.04 : 0.1;
    meshGroup.rotation.y = chapterTilt;
    camera.position.set(progress * 0.36 - 0.18, 2.5 + (time > 73 && time < 100 ? 0.24 : 0), 17.45 - progress * 0.48);
    camera.lookAt(progress * 0.7 - 0.35, 0.28, 0);
    renderer.render(scene, camera);
  }

  resize();
  renderAt(0);
  window.addEventListener("resize", resize);

  return { renderAt, dispose() { window.removeEventListener("resize", resize); renderer.dispose(); } };
}
