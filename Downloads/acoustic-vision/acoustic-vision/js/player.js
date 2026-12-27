import * as THREE from 'three';

const RADIUS = 0.35, EYE = 1.65;
const GRAVITY = 20, JUMP_SPEED = 7.5;

export class Player {
  constructor(camera, solids) {
    this.camera = camera;
    this.solids = solids;
    this.keys = new Set();
    this.walked = 0;
    this.velocityY = 0;
    this.grounded = true;
    camera.position.set(0, EYE, 3);
    camera.rotation.order = 'YXZ';

    addEventListener('keydown', e => {
      this.keys.add(e.code);
      if (e.code === 'Space' && !e.repeat && document.pointerLockElement && this.grounded) {
        this.velocityY = JUMP_SPEED;
        this.grounded = false;
      }
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
    addEventListener('mousemove', e => {
      if (!document.pointerLockElement) return;
      camera.rotation.y -= e.movementX * 0.002;
      camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x - e.movementY * 0.002, -1.5, 1.5);
    });
  }

  blocked(x, z) {
    // Boxes approximate every object; that is enough for this prototype.
    return this.solids.some(b =>
      x > b.min.x - RADIUS && x < b.max.x + RADIUS && z > b.min.z - RADIUS && z < b.max.z + RADIUS);
  }

  // Calls onStep(sneaking) once per stride.
  update(dt, onStep, onLand) {
    const k = code => (this.keys.has(code) ? 1 : 0);
    const forward = k('KeyW') - k('KeyS'), side = k('KeyD') - k('KeyA');
    const p = this.camera.position;

    if (forward || side) {
      const sneaking = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
      const step = (sneaking ? 1.4 : 3) * dt / Math.hypot(forward, side);
      const yaw = this.camera.rotation.y;
      const dx = (-Math.sin(yaw) * forward + Math.cos(yaw) * side) * step;
      const dz = (-Math.cos(yaw) * forward - Math.sin(yaw) * side) * step;

      const oldX = p.x, oldZ = p.z;
      if (!this.blocked(p.x + dx, p.z)) p.x += dx; // separate axes let you slide along walls
      if (!this.blocked(p.x, p.z + dz)) p.z += dz;

      this.walked += Math.hypot(p.x - oldX, p.z - oldZ);
      if (this.walked > (sneaking ? 0.7 : 1.1)) {
        this.walked = 0;
        onStep(sneaking);
      }
    }

    this.velocityY -= GRAVITY * dt;
    p.y += this.velocityY * dt;
    if (p.y <= EYE) {
      const landed = !this.grounded;
      p.y = EYE;
      this.velocityY = 0;
      this.grounded = true;
      if (landed) onLand();
    }
  }
}
