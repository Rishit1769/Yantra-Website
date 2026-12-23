import * as T from 'three'
import type { Environment } from './types'

export function createParticles(): Environment {
  const count = 94080
  const geometry = new T.BufferGeometry()
  const parameters = new Float32Array(count * 3)
  let seed = 42
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < count; i++) {
    parameters.set([random(), Math.floor(random() * 112) / 112, random()], i * 3)
  }
  geometry.setAttribute('position', new T.BufferAttribute(parameters, 3))

  const uniforms = {
    time: { value: 0 }, scroll: { value: 0 },
    cursor: { value: new T.Vector2() }, density: { value: 1 },
  }
  const material = new T.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `
      uniform float time, scroll, density;
      uniform vec2 cursor;
      varying float strength, red;
      float hash(float x) { return fract(sin(x * 127.1) * 43758.54); }
      float noise(float x) {
        float f = fract(x);
        return mix(hash(floor(x)), hash(floor(x) + 1.), f * f * (3. - 2. * f));
      }
      void main() {
        float lane = position.y;
        float seed = position.z;
        float t = fract(position.x + time * (.043 + lane * .024));
        float x = (t - .5) * 12.5;
        float width = .22 + 1.03 * smoothstep(.025, .44, abs(t - .5));
        float phase = 6.28318 * lane + x * (.40 + scroll * .48);
        float fan = (lane - .5) * width;
        float y = .24 * x + .52 * sin(x * 1.48 + lane * .16) + fan * 2.15 + cos(phase) * .15;
        float z = (sin(phase) * .55 + fan) * width * (1.05 + scroll * .68);
        float fringe = pow(seed, 9.);
        y += (noise(x * 1.48 + lane * 12. + time * .34) - .5) * (.012 + fringe * .91);
        z += (noise(x * 1.2 + lane * 13. - time * .24) - .5) * (.031 + fringe * 1.4);
        vec2 delta = vec2(x, y) - cursor * vec2(5., 2.8);
        float disturbance = exp(-dot(delta, delta) * .68) * length(cursor);
        y += disturbance * (cos(phase) * .48 - delta.y * .34);
        z += disturbance * .42;
        vec4 view = modelViewMatrix * vec4(x, y, z, 1.);
        gl_Position = projectionMatrix * view;
        gl_PointSize = clamp(density * (13. + 27. * pow(seed, 6.)) / -view.z, .95, 5.2);
        strength = (.46 + .66 * seed) * smoothstep(0., .12, t) * (1. - smoothstep(.88, 1., t));
        red = step(.54, hash(lane + seed * 15.)) * (1. - smoothstep(.17, .82, abs(x)));
      }`,
    fragmentShader: `
      varying float strength, red;
      void main() {
        float disk = 1. - smoothstep(.08, .5, length(gl_PointCoord - .5));
        gl_FragColor = vec4(mix(vec3(.71, .77, .85), vec3(1., .15, .055), red), disk * strength);
      }`,
  })
  const object = new T.Points(geometry, material)
  object.frustumCulled = false
  return {
    object, distance: 8.8,
    update(frame) {
      geometry.setDrawRange(0, Math.round(count * Math.max(.22, frame.quality ** 2)))
      uniforms.time.value = frame.time
      uniforms.scroll.value = frame.scroll
      uniforms.cursor.value.set(frame.x, frame.y)
      uniforms.density.value = frame.quality
      object.rotation.y = frame.x * .1 + frame.scroll * .24
      object.rotation.z = .065 - frame.scroll * .14
      object.scale.setScalar(frame.compact ? .78 : 1)
    },
  }
}
