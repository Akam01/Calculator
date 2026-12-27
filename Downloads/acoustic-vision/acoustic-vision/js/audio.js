// Every sound is synthesised, so there are no audio files. PannerNode places it in 3D.
const HEARTBEAT_VOLUME = 0.035;

export class AudioEngine {
  start() {
    if (this.ctx) return this.ctx.resume();
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return Promise.reject(new Error('Web Audio is not supported'));

    this.ctx = new AudioContextClass();
    const rate = this.ctx.sampleRate;
    this.noise = this.ctx.createBuffer(1, rate, rate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  play(type, pos) {
    if (!this.ctx) return;
    if (type === 'heartbeat') {
      this.playHeartbeat(pos);
      return;
    }

    // [filter type, frequency Hz, duration s, volume]
    const recipe = {
      tap: ['bandpass', 1800, 0.12, 1.2], clap: ['highpass', 1500, 0.18, 0.7],
      thud: ['lowpass', 140, 0.7, 2.0],   step: ['lowpass', 500, 0.14, 0.8],
      land: ['lowpass', 220, 0.22, 0.75],
      sneak: ['lowpass', 400, 0.1, 0.25], rain: ['bandpass', 4500, 0.04, 0.25],
      walker: ['lowpass', 600, 0.15, 1.0], drip: ['bandpass', 1100, 0.09, 1.5],
    }[type];
    const [filterType, freq, duration, volume] = recipe;
    const t = this.ctx.currentTime;

    const source = new AudioBufferSourceNode(this.ctx, { buffer: this.noise });
    const filter = new BiquadFilterNode(this.ctx, {
      type: filterType, frequency: freq, Q: filterType === 'bandpass' ? 6 : 1,
    });
    const gain = new GainNode(this.ctx, { gain: volume });
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    const panner = new PannerNode(this.ctx, {
      positionX: pos.x, positionY: pos.y, positionZ: pos.z, refDistance: 2,
    });
    source.connect(filter).connect(gain).connect(panner).connect(this.ctx.destination);
    source.start(t, Math.random() * 0.2, duration);
  }

  playHeartbeat(pos) {
    const t = this.ctx.currentTime;
    const panner = new PannerNode(this.ctx, {
      positionX: pos.x, positionY: pos.y, positionZ: pos.z, refDistance: 2,
    });
    panner.connect(this.ctx.destination);

    // Two softly enveloped, low-passed noise pulses make one lub-dub beat.
    for (const [offset, duration, strength] of [[0, 0.12, 1], [0.17, 0.14, 0.65]]) {
      const start = t + offset;
      const source = new AudioBufferSourceNode(this.ctx, { buffer: this.noise });
      const filter = new BiquadFilterNode(this.ctx, { type: 'lowpass', frequency: 140, Q: 1 });
      const gain = new GainNode(this.ctx, { gain: 0.0001 });
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(HEARTBEAT_VOLUME * strength, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      source.connect(filter).connect(gain).connect(panner);
      source.start(start, Math.random() * 0.2, duration);
    }
  }

  setListener(p, f) {
    const l = this.ctx?.listener;
    if (!l) return;
    if (l.positionX) {
      l.positionX.value = p.x; l.positionY.value = p.y; l.positionZ.value = p.z;
      l.forwardX.value = f.x; l.forwardY.value = f.y; l.forwardZ.value = f.z;
    } else {
      l.setPosition(p.x, p.y, p.z);
      l.setOrientation(f.x, f.y, f.z, 0, 1, 0);
    }
  }
}
