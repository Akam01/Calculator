// Acoustic properties of each sound. Edit these to experiment.
// speed: m/s of the visible wave (far slower than real sound, so you can see it)
// range: metres reached    fade: seconds the afterimage lasts
// detail: 0 = broad, soft (low pitch), 1 = thin, finely dotted (high pitch)
export const SOUNDS = {
  tap:   { speed: 10, range: 11,  fade: 1.3,  detail: 0.7,  color: [0.55, 0.85, 1.0], power: 1.3 },
  clap:  { speed: 13, range: 18,  fade: 1.0,  detail: 1.0,  color: [0.85, 0.95, 1.0], power: 1.4 },
  thud:  { speed: 6,  range: 24,  fade: 2.2,  detail: 0.05, color: [1.0, 0.45, 0.15], power: 1.3 },
  step:  { speed: 8,  range: 7,   fade: 0.8,  detail: 0.45, color: [0.3, 0.65, 1.0],  power: 0.9 },
  sneak: { speed: 7,  range: 3.2, fade: 0.6,  detail: 0.45, color: [0.3, 0.65, 1.0],  power: 0.5 },
  land:  { speed: 8,  range: 8,   fade: 0.7,  detail: 0.15, color: [0.95, 0.65, 0.35], power: 0.55 },
  heartbeat: { speed: 7, range: 7, fade: 0.45, detail: 0.25, color: [0.28, 0.38, 0.52], power: 0.3 },
  rain:  { speed: 7,  range: 2.8, fade: 0.45, detail: 0.9,  color: [0.35, 0.5, 0.9],  power: 0.8 },
  walker:{ speed: 8,  range: 8,   fade: 0.9,  detail: 0.45, color: [1.0, 0.3, 0.4],   power: 1.0 },
  drip:  { speed: 7,  range: 9,   fade: 1.2,  detail: 0.8,  color: [0.3, 1.0, 0.65],  power: 1.0 },
};
