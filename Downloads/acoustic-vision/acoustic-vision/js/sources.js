import * as THREE from 'three';

// Automatic sound sources: rain (R), a second walker (F), a dripping pipe (M).
export class Sources {
  constructor(solids, emit) {
    this.solids = solids;
    this.emit = emit;
    this.on = { rain: false, walker: false, drip: false };
    this.timer = { rain: 0, walker: 0, drip: 0 };
    this.angle = 0;
  }

  toggle(name) { this.on[name] = !this.on[name]; }

  update(dt) {
    this.every('rain', 0.1, dt, () => {
      const x = Math.random() * 19 - 9.5, z = Math.random() * 19 - 9.5;
      // Land on top of whatever is under this point.
      let y = 0;
      for (const b of this.solids)
        if (x > b.min.x && x < b.max.x && z > b.min.z && z < b.max.z) y = Math.max(y, b.max.y);
      this.emit('rain', new THREE.Vector3(x, y + 0.15, z));
    });
    this.every('walker', 0.5, dt, () => {
      this.angle += 0.17;
      this.emit('walker', new THREE.Vector3(Math.cos(this.angle) * 7.5, 0.1, Math.sin(this.angle) * 7.5));
    });
    this.every('drip', 1.6, dt, () => this.emit('drip', new THREE.Vector3(8.6, 0.1, -8.6)));
  }

  every(name, interval, dt, fire) {
    if (!this.on[name]) return;
    this.timer[name] -= dt;
    if (this.timer[name] <= 0) {
      this.timer[name] = interval;
      fire();
    }
  }
}
