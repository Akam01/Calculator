import * as THREE from 'three';
import { buildWorld } from './world.js';
import { Waves } from './waves.js';
import { AudioEngine } from './audio.js';
import { Player } from './player.js';
import { Sources } from './sources.js';
import { uniforms } from './shader.js';

const renderer = new THREE.WebGLRenderer({ powerPreference: 'high-performance' });
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, 1, 0.05, 60);

const world = buildWorld(scene);
const waves = new Waves(scene);
const audio = new AudioEngine();
const player = new Player(camera, world.solids);

let time = 0;
const emit = (type, pos) => { waves.emit(type, pos, time); audio.play(type, pos); };
const sources = new Sources(world.solids, emit);

// Render resolution is the main performance control.
const QUALITY = [
  { name: 'low', scale: 0.5, shells: false },
  { name: 'medium', scale: 0.75, shells: true },
  { name: 'high', scale: 1, shells: true },
];
let quality = 1;
function resize() {
  renderer.setPixelRatio(QUALITY[quality].scale);
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  waves.showShells = QUALITY[quality].shells;
}
addEventListener('resize', resize);
resize();

const overlay = document.getElementById('start');
const locked = () => document.pointerLockElement !== null;
overlay.onclick = () => {
  Promise.resolve(audio.start())
    .catch(() => {})
    .finally(() => {
      if (renderer.domElement.requestPointerLock) {
        renderer.domElement.requestPointerLock();
      }
    });
};
let greeted = false;
document.addEventListener('pointerlockchange', () => {
  overlay.style.display = locked() ? 'none' : 'grid';
  if (locked() && !greeted) { greeted = true; emit('clap', camera.position.clone()); }
});

// Click: tap the surface under the crosshair, like a thrown pebble.
const ray = new THREE.Raycaster();
addEventListener('mousedown', e => {
  if (!locked() || e.button !== 0) return;
  ray.setFromCamera(new THREE.Vector2(0, 0), camera);
  const hit = ray.intersectObjects(world.meshes, false)[0];
  if (!hit) return;
  emit('tap', hit.point.addScaledVector(ray.ray.direction, -0.15));
});

addEventListener('keydown', e => {
  if (!locked() || e.repeat) return;
  if (e.code === 'Digit1') emit('clap', camera.position.clone());
  if (e.code === 'Digit2') emit('thud', new THREE.Vector3(camera.position.x, 0.1, camera.position.z));
  if (e.code === 'KeyR') sources.toggle('rain');
  if (e.code === 'KeyF') sources.toggle('walker');
  if (e.code === 'KeyM') sources.toggle('drip');
  if (e.code === 'KeyV') uniforms.uDotsEnabled.value = 1 - uniforms.uDotsEnabled.value;
  if (e.code === 'KeyQ') { quality = (quality + 1) % QUALITY.length; resize(); }
});

const stats = document.getElementById('stats');
const forward = new THREE.Vector3();
let last = performance.now(), frames = 0, since = last;

renderer.setAnimationLoop(now => {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (locked()) { // pausing also freezes the waves
    time += dt;
    player.update(dt, sneaking => {
      const p = camera.position;
      emit(sneaking ? 'sneak' : 'step', new THREE.Vector3(p.x, 0.1, p.z));
    }, () => {
      const p = camera.position;
      emit('land', new THREE.Vector3(p.x, 0.1, p.z));
    });
    sources.update(dt, camera.position);
  }
  audio.setListener(camera.position, camera.getWorldDirection(forward));
  waves.update(time);
  renderer.render(scene, camera);

  frames++;
  if (now - since > 500) {
    stats.textContent = `${Math.round(frames * 1000 / (now - since))} FPS, ${QUALITY[quality].name} quality`;
    frames = 0;
    since = now;
  }
});
