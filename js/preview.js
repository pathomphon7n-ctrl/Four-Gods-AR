import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const stage = document.querySelector('#character-stage');
const fallback = document.querySelector('#portrait');
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-0.58, 0.58, 1.1, -0.065, 0.01, 8);
camera.position.z = 4;
const loader = new GLTFLoader();
const models = new Map();
let active;
let angle = -0.14;

function loadModel(path) {
  if (!models.has(path)) {
    models.set(path, loader.loadAsync(path).then(gltf => gltf.scene).catch(error => {
      models.delete(path);
      throw error;
    }));
  }
  return models.get(path);
}

function startPreview() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  stage.append(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xfffaff, 0xccc7ff, 1.86));
  const sunlight = new THREE.DirectionalLight(0xfff4dc, 2.1);
  sunlight.position.set(-3, 4, 4);
  const rim = new THREE.DirectionalLight(0xaad6ff, 2.4);
  rim.position.set(4, 1, -2);
  const fill = new THREE.DirectionalLight(0xfefeff, 0.5);
  fill.position.set(2, 0, 3);
  scene.add(sunlight, rim, fill);

  function render() {
    if (!active) return;
    active.rotation.y = angle;
    applyHouseColors(active);
    renderer.render(scene, camera);
  }

  async function displayMage() {
    const id = currentMage();
    if (active) scene.remove(active);
    active = null;
    renderer.clear();
    fallback.hidden = false;
    const model = await loadModel(mageTypes[id].model);
    if (id !== currentMage()) return;
    active = model;
    scene.add(model);
    fallback.hidden = true;
    render();
    if (selectedWand) {
      const wand = await loadModel('assets/models/wands/original/' + selectedWand.id + '.glb');
      if (active !== model) return;
      model.getObjectByName('WandGrip').add(wand);
      render();
    }
  }

  const resize = new ResizeObserver(() => {
    const halfWidth = 0.5825 * stage.clientWidth / stage.clientHeight;
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.updateProjectionMatrix();
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    render();
  });
  resize.observe(stage);
  let lastX;
  stage.addEventListener('pointerdown', event => {
    stage.setPointerCapture(event.pointerId);
    lastX = event.clientX;
  });
  stage.addEventListener('pointermove', event => {
    if (!stage.hasPointerCapture(event.pointerId)) return;
    angle += (event.clientX - lastX) * 0.021;
    lastX = event.clientX;
    render();
  });
  stage.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    angle += event.key === 'ArrowRight' ? 0.35 : -0.35;
    render();
  });
  function refresh() {
    displayMage().catch(error => console.error('Failed to load preview', error));
  }
  stage.addEventListener('magechange', refresh);
  stage.addEventListener('housechange', render);
  refresh();
}

if (location.protocol !== 'file:') startPreview();
