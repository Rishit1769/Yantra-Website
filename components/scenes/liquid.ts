import * as T from 'three'
import type { Environment } from './types'

// Each spline is art-directed in XYZ. The frame twists a varying, closed foil
// around it, giving each fold broad reflective faces and finely rolled lips.
const profiles = [
  [[-2.8,-1.1,.45],[-2.6,.15,.8],[-1.9,.74,.43],[-.34,.34,.48],[.8,1.36,.54],[1.82,2.52,.16],[2.47,2.24,-.44],[2.47,.79,-.55],[1.2,-.55,-.73],[-.35,-1.73,-.65],[-1.7,-1.92,-.10]],
  [[-2.51,-.94,.25],[-1.98,-.13,1.05],[-.73,-.48,1.42],[.19,-.27,1.6],[1.42,1.03,1.45],[2.13,2.01,1.09],[2.7,1.2,.74],[2.45,.02,.55],[1.32,-.64,.91],[.05,-1.95,.88],[-1.47,-2.37,.65]],
  [[-2,-.87,-.43],[-1.4,.29,-.51],[-.44,1.05,-.73],[.46,1.67,-.86],[1.55,2.54,-1.02],[2.21,1.54,-1.33],[1.52,.26,-1.55],[2.13,-1.1,-.8],[1.64,-2.15,-.11],[.3,-1.43,-.13],[-.47,-1.09,-.46]],
  [[-.84,-1.43,-.34],[-.4,-.56,-.35],[.37,.06,-.32],[1.17,1.22,-.33],[1.61,.95,-.16],[1.42,-.38,.21],[1.91,-1.36,.16],[1.75,-2.17,-.12],[.72,-1.99,-.36]],
]

function foil(profile: number[][], layer: number, compact: boolean) {
  const curve = new T.CatmullRomCurve3(profile.map(([x, y, z]) => new T.Vector3(x, y, z)), true)
  const length = compact ? 112 : 196
  const sides = compact ? 18 : 28
  const frames = curve.computeFrenetFrames(length, true)
  const vertices: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  const base = new T.Color(layer === 2 ? '#46494e' : '#414247')
  const inner = new T.Color('#421b17')
  const color = new T.Color()

  for (let i = 0; i < length; i++) {
    const u = i / length
    const angle = u * Math.PI * 2
    const twist = angle * (layer === 1 ? -1 : 1) + .8 * Math.sin(angle * 2 + layer)
    const normal = frames.normals[i].clone().applyAxisAngle(frames.tangents[i], twist)
    const binormal = frames.tangents[i].clone().cross(normal)
    const center = curve.getPointAt(u)
    const width = [0.64, .65, .46, .30][layer] * (1 + .37 * Math.sin(angle * 3 + layer) + .19 * Math.cos(angle * 5))
    for (let j = 0; j < sides; j++) {
      const v = 2 * Math.PI * j / sides
      const edge = Math.cos(v)
      const face = Math.sin(v)
      const cupping = .26 * edge * edge + .052 * Math.sin(v * 6 + angle * 3)
      const point = center.clone().addScaledVector(normal, width * edge)
        .addScaledVector(binormal, width * (face * (.27 + .18 * Math.cos(angle + layer)) + cupping))
      vertices.push(point.x, point.y, point.z)
      color.copy(base).lerp(inner, Math.max(0, -face) * (.4 + .4 * Math.sin(angle * 2 + layer) ** 2))
      colors.push(color.r, color.g, color.b)
      const a = i * sides + j
      const b = i * sides + (j + 1) % sides
      const c = ((i + 1) % length) * sides + j
      const d = ((i + 1) % length) * sides + (j + 1) % sides
      indices.push(a, c, b, b, c, d)
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function createLiquid(compact: boolean): Environment {
  const object = new T.Group()
  const clock = { value: 0 }
  const material = new T.MeshPhysicalMaterial({
    vertexColors: true, metalness: .91, roughness: .33, clearcoat: .56,
    clearcoatRoughness: .27, envMapIntensity: 2.5, side: T.DoubleSide,
  })
  material.onBeforeCompile = shader => {
    shader.uniforms.liquidTime = clock
    shader.vertexShader = 'uniform float liquidTime;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       transformed.z += sin(position.y * 1.3 + liquidTime * 3.0) * .11;
       transformed.x += sin(position.z * 1.55 + position.y + liquidTime * 2.0) * .105;
       transformed.y += cos(position.x * 1.17 + liquidTime) * .13;`,
    )
  }
  profiles.forEach((profile, i) => object.add(new T.Mesh(foil(profile, i, compact), material)))

  return {
    object, distance: 8.8,
    update(frame) {
      // All harmonics resolve after one 36-second cycle.
      const phase = (frame.time % 36) * Math.PI * 2 / 36
      clock.value = phase
      object.rotation.set(
        -.16 + Math.sin(phase) * .145,
        -.28 + Math.sin(phase + .32) * .32,
        -.13 + Math.sin(phase * 2) * .075,
      )
      object.position.set(frame.compact ? .14 : .72, frame.compact ? .05 : .2, 0)
    },
  }
}
