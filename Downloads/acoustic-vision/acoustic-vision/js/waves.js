import * as THREE from 'three';
import { uniforms, RAIN_SLOTS, OTHER_SLOTS, MAX_WAVES } from './shader.js';
import { SOUNDS } from './config.js';

// Owns the wave slots, plus a faint particle shell showing each wave in the air.
export class Waves {
  constructor(scene) {
    this.nextRain = 0;
    this.nextOther = 0;
    this.showShells = true;

    const points = [];
    for (let i = 0; i < 350; i++) points.push(new THREE.Vector3().randomDirection());
    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    this.shells = Array.from({ length: MAX_WAVES }, () => {
      const shell = new THREE.Points(geometry, new THREE.PointsMaterial({
        size: 0.025, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      shell.visible = false;
      scene.add(shell);
      return shell;
    });
  }

  emit(type, origin, time) {
    const s = SOUNDS[type];
    // Rain has its own slots so it can never erase your footsteps or taps.
    const i = type === 'rain'
      ? this.nextRain++ % RAIN_SLOTS
      : RAIN_SLOTS + (this.nextOther++ % OTHER_SLOTS);

    uniforms.uWaveA.value[i].set(origin.x, origin.y, origin.z, time);
    uniforms.uWaveB.value[i].set(s.speed, s.range, s.fade, s.detail);
    uniforms.uWaveC.value[i].set(...s.color.map(c => c * s.power), 0);

    const shell = this.shells[i];
    if (type === 'heartbeat') {
      shell.visible = false;
      shell.userData = { type };
      return;
    }

    shell.position.copy(origin);
    shell.material.color.setRGB(...s.color, THREE.SRGBColorSpace);
    shell.userData = { type, start: time, speed: s.speed, range: s.range, power: s.power };
  }

  update(time) {
    uniforms.uTime.value = time;
    for (const shell of this.shells) {
      if (shell.userData.type === 'heartbeat') continue;
      const { start, speed, range, power } = shell.userData;
      const radius = (time - start) * speed;
      shell.visible = this.showShells && radius < range;
      if (!shell.visible) continue;
      shell.scale.setScalar(Math.max(radius, 0.01));
      shell.material.opacity = 0.35 * power * (1 - radius / range) ** 2;
    }
  }
}
