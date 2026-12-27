import * as THREE from 'three';
import { surfaceMaterial, lineMaterial } from './shader.js';

// Builds the room. `solids` are used for collision and rain, `meshes` for aiming.
export function buildWorld(scene) {
  const solids = [], meshes = [];

  function add(geometry, x, y, z, { solid = true, rotY = 0 } = {}) {
    const mesh = new THREE.Mesh(geometry, surfaceMaterial);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 20), lineMaterial));
    scene.add(mesh);
    meshes.push(mesh);
    mesh.updateMatrixWorld();
    if (solid) solids.push(new THREE.Box3().setFromObject(mesh));
  }
  const box = (w, h, d, x, y, z, opts) => add(new THREE.BoxGeometry(w, h, d), x, y, z, opts);
  const cylinder = (r, h, x, z) => add(new THREE.CylinderGeometry(r, r, h, 10), x, h / 2, z);

  box(20, 0.2, 20, 0, -0.1, 0, { solid: false });          // floor
  for (const s of [-1, 1]) {
    box(20, 4, 0.3, 0, 2, s * 10);                         // walls
    box(0.3, 4, 20, s * 10, 2, 0);
  }
  for (const x of [-5, 5]) for (const z of [-5, 1]) cylinder(0.5, 4, x, z); // pillars

  box(2.4, 0.1, 1.2, 0, 0.95, -4);                         // table
  for (const x of [-1.1, 1.1]) for (const z of [-4.5, -3.5]) box(0.1, 0.9, 0.1, x, 0.45, z);
  box(1.2, 1.2, 1.2, -7, 0.6, -6, { rotY: 0.4 });          // crates
  box(0.8, 0.8, 0.8, -6.8, 1.6, -6, { rotY: 0.9 });
  for (let i = 0; i < 5; i++) box(3, 0.25 * (i + 1), 0.5, 7, 0.125 * (i + 1), -5 - i * 0.5); // steps
  cylinder(0.45, 1.1, 6, 6);                               // barrels
  cylinder(0.45, 1.1, 7.1, 5.5);
  add(new THREE.IcosahedronGeometry(1, 1), -6, 1, 5);      // boulder
  add(new THREE.TorusGeometry(1.2, 0.25, 8, 20), 0, 1.45, 7, { solid: false }); // ring
  cylinder(0.12, 3, 9, -9);                                // dripping pipe

  return { solids, meshes };
}
