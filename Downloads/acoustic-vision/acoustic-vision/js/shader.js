import * as THREE from 'three';

export const RAIN_SLOTS = 20, OTHER_SLOTS = 12;
export const MAX_WAVES = RAIN_SLOTS + OTHER_SLOTS;

// Shared by every material, so updating a wave updates the whole world.
const vec4s = () => Array.from({ length: MAX_WAVES }, () => new THREE.Vector4(0, -100, 0, 0));
export const uniforms = {
  uTime:  { value: 0 },
  uDotsEnabled: { value: 0 },
  uWaveA: { value: vec4s() }, // origin.xyz, start time
  uWaveB: { value: vec4s() }, // speed, range, fade, detail
  uWaveC: { value: vec4s() }, // colour * power
};

const vertexShader = `
varying vec3 vPos;
varying vec3 vNormal;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vPos = world.xyz;
  vNormal = mat3(modelMatrix) * normal; // fine: our meshes are never stretched by scale
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const fragmentShader = `
uniform float uTime;
uniform float uDotsEnabled;
uniform vec4 uWaveA[${MAX_WAVES}], uWaveB[${MAX_WAVES}], uWaveC[${MAX_WAVES}];
varying vec3 vPos;
varying vec3 vNormal;

void main() {
  vec3 light = vec3(0.0);
#ifndef LINE
  vec3 n = normalize(vNormal);
  // World-space dot grid, projected along the surface's main axis.
  vec3 an = abs(n);
  vec2 uv = an.y > 0.6 ? vPos.xz : (an.x > an.z ? vPos.zy : vPos.xy);
  float px = fwidth(uv.x) + fwidth(uv.y);              // anti-shimmer
  float d0 = length(fract(uv * 4.0) - 0.5) / 4.0;
  float dots = uDotsEnabled * (1.0 - smoothstep(0.018, 0.018 + px, d0)) * clamp(1.5 - px * 8.0, 0.0, 1.0);
#endif
  for (int i = 0; i < ${MAX_WAVES}; i++) {
    vec4 a = uWaveA[i], b = uWaveB[i];
    vec3 toSource = a.xyz - vPos;
    float d = length(toSource);
    if (d >= b.y) continue;
    float age = uTime - a.w - d / b.x;                 // seconds since the front passed
    if (age < 0.0) continue;                           // sound has not arrived yet
    float falloff = 1.0 - d / b.y;
    float trail = exp(-age / b.z);
#ifdef LINE
    light += uWaveC[i].rgb * falloff * trail * 1.3;
#else
    float front = exp(-age * b.x * mix(2.5, 12.0, b.w)); // bright ripple edge
    float facing = 0.25 + 0.75 * max(dot(n, toSource / max(d, 0.001)), 0.0);
    light += uWaveC[i].rgb * falloff * facing *
             (front * 0.7 + trail * (dots * mix(0.25, 0.9, b.w) + 0.035));
#endif
  }
  gl_FragColor = vec4(1.0 - exp(-light), 1.0);         // soft clip for overlaps
}`;

// Surfaces are opaque black until revealed, so they still hide what is behind them.
export const surfaceMaterial = new THREE.ShaderMaterial({
  uniforms, vertexShader, fragmentShader,
  polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
});

export const lineMaterial = new THREE.ShaderMaterial({
  uniforms, vertexShader, fragmentShader, defines: { LINE: 1 },
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
});
