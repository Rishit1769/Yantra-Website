import { BufferAttribute, BufferGeometry } from 'three'

const varyings = `
  varying float vDistance;
  varying float vOffset;
  varying float vFocus;
  varying float vLane;
  uniform float uTime;
`

const path = `
  uniform vec3 uStart[RAY_COUNT];
  uniform vec3 uEnd[RAY_COUNT];
  uniform float uStep;
  uniform float uPixelRatio;

  float focus(float lane) {
    float count = float(RAY_COUNT - 2);
    float phase = mod(uStep - (lane - 2.0) + count, count);
    float distance = min(phase, count - phase);
    return 1.0 - smoothstep(0.16, 0.92, distance);
  }

  vec3 rayPosition(int ray, float distance, float offset, float depth) {
    vec3 start = uStart[ray];
    vec3 end = uEnd[ray];
    vec2 tangent = normalize(end.xy - start.xy);
    vec3 normal = vec3(-tangent.y, tangent.x, 0.0);
    float spread = ray == 0 ? mix(1.3, 0.48, distance) : mix(0.45, 1.0, distance);
    return mix(start, end, distance) + (normal * offset + vec3(0.0, 0.0, depth)) * spread;
  }
`

export const ribbonVertex = `
  ${varyings}
  ${path}
  attribute vec3 aRay;

  void main() {
    int ray = int(aRay.x);
    vLane = aRay.x;
    vDistance = aRay.y;
    vOffset = aRay.z;
    vFocus = ray < 2 ? 1.0 : focus(vLane);
    float width = ray == 0 ? 0.19 : (ray == 1 ? 0.13 : 0.105);
    vec3 point = rayPosition(ray, vDistance, width * vOffset, 0.0);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
  }
`

export const ribbonFragment = `
  ${varyings}

  void main() {
    float offset = abs(vOffset);
    float shaft = exp(-offset * offset * 185.0);
    float halo = exp(-offset * offset * 5.8);
    float packet = pow(max(0.0, 0.5 + 0.5 * cos(vDistance * 20.0 - uTime * 2.4 + vLane * 0.18)), 5.0);
    float intensity = (shaft * 0.46 + halo * 0.09) * (0.51 + packet * 0.38);
    vec3 silver = vec3(0.86, 0.89, 0.94);

    if (vLane < 0.5) {
      float incidence = exp(-pow((1.0 - vDistance) * 21.0, 2.0));
      intensity = intensity * 1.54 + incidence * halo * 0.16;
      intensity *= smoothstep(0.0, 0.28, vDistance);
    } else if (vLane < 1.5) {
      intensity *= 1.55;
      silver = mix(silver, vec3(1.0, 0.63, 0.48), vDistance * 0.73);
    } else {
      intensity *= (0.45 + vFocus * 1.25) * (0.86 + 0.14 * smoothstep(0.0, 0.36, vDistance));
      float contact = exp(-pow(vDistance * 29.0, 2.0));
      intensity += contact * halo * (0.045 + 0.06 * vFocus);
      intensity *= 1.0 - 0.68 * smoothstep(0.87, 1.0, vDistance);
      silver = mix(silver, vec3(1.0, 0.37, 0.23), vFocus * (0.37 + offset * 0.3));
    }

    gl_FragColor = vec4(silver, intensity * (1.0 - smoothstep(0.76, 1.0, offset)));
  }
`

export const photonVertex = `
  ${varyings}
  ${path}
  attribute vec4 aPhoton;

  void main() {
    int ray = int(aPhoton.x);
    vLane = aPhoton.x;
    vFocus = ray < 2 ? 1.0 : focus(vLane);
    float speed = ray == 1 ? 0.54 : 0.23;
    vDistance = fract(aPhoton.y + uTime * speed * mix(0.75, 1.25, aPhoton.w));
    vOffset = aPhoton.w;
    float width = ray == 0 ? 0.22 : 0.14;
    float offset = aPhoton.z * width;
    float depth = sin(aPhoton.y * 93.0) * width;
    vec3 point = rayPosition(ray, vDistance, offset, depth);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(point, 1.0);
    gl_PointSize = (0.9 + 1.45 * pow(aPhoton.w, 3.0)) * uPixelRatio;
  }
`

export const photonFragment = `
  ${varyings}

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float glow = 1.0 - smoothstep(0.0, 0.5, length(uv));
    float envelope = smoothstep(0.0, vLane < 0.5 ? 0.24 : 0.09, vDistance)
      * (1.0 - smoothstep(0.91, 1.0, vDistance));
    float brightness = vLane < 2.0 ? 0.85 : 0.33 + vFocus * 0.67;
    vec3 silver = vec3(0.85, 0.89, 0.96);
    if (vLane > 1.5) silver = mix(silver, vec3(1.0, 0.45, 0.29), vFocus * 0.57);
    gl_FragColor = vec4(silver, glow * envelope * brightness * mix(0.26, 0.85, vOffset));
  }
`

export function createRibbons(count: number) {
  const geometry = new BufferGeometry()
  const rays: number[] = []
  const indices: number[] = []

  for (let ray = 0; ray < count; ray++) {
    const base = rays.length / 3
    rays.push(ray, 0, -1, ray, 0, 1, ray, 1, -1, ray, 1, 1)
    indices.push(base, base + 1, base + 2, base + 2, base + 1, base + 3)
  }

  geometry.setAttribute('position', new BufferAttribute(new Float32Array(rays.length), 3))
  geometry.setAttribute('aRay', new BufferAttribute(new Float32Array(rays), 3))
  geometry.setIndex(indices)
  return geometry
}

export function createPhotons(count: number) {
  const geometry = new BufferGeometry()
  const photons: number[] = []
  let seed = 1234
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  for (let ray = 0; ray < count; ray++) {
    const amount = ray === 0 ? 230 : ray === 1 ? 85 : 105
    for (let index = 0; index < amount; index++) {
      const spread = random() - random()
      photons.push(ray, (index + random()) / amount, spread, random())
    }
  }

  geometry.setAttribute('position', new BufferAttribute(new Float32Array(photons.length / 4 * 3), 3))
  geometry.setAttribute('aPhoton', new BufferAttribute(new Float32Array(photons), 4))
  return geometry
}
