import * as T from 'three'
import gsap from 'gsap'
import type { Environment } from './types'

const steel = (color: string, roughness = .32) => new T.MeshStandardMaterial({
  color, roughness, metalness: .89, envMapIntensity: 1.85,
})

export function createEngine(compact: boolean): Environment {
  const object = new T.Group()
  const graphite = steel('#505258')
  const machined = steel('#7b7e85', .29)
  const housing = steel('#24262c', .4)
  const copper = steel('#7d3124')
  const hot = new T.MeshStandardMaterial({
    color: '#dd2e10', emissive: '#ff1506', emissiveIntensity: .9, roughness: .38,
  })
  const segments = compact ? 56 : 96
  const stages = Array.from({ length: 5 }, () => new T.Group())
  object.add(...stages)

  function collar(group: T.Group, radius: number, width: number, depth: number, z: number, material: T.Material, arc = Math.PI * 2) {
    const inside = radius - width
    const chamfer = Math.min(width * .23, depth * .3)
    const profile = [
      [inside, -depth / 2 + chamfer], [inside + chamfer, -depth / 2],
      [radius - chamfer, -depth / 2], [radius, -depth / 2 + chamfer],
      [radius, depth / 2 - chamfer], [radius - chamfer, depth / 2],
      [inside + chamfer, depth / 2], [inside, depth / 2 - chamfer],
      [inside, -depth / 2 + chamfer],
    ].reverse()
    const mesh = new T.Mesh(new T.LatheGeometry(profile.map(([r, h]) => new T.Vector2(r, h)), segments, 0, arc), material)
    mesh.rotation.x = Math.PI / 2
    mesh.position.z = z
    group.add(mesh)
    return mesh
  }

  function repeat(group: T.Group, geometry: T.BufferGeometry, material: T.Material, count: number, radius: number, z: number, yaw = 0) {
    const instances = new T.InstancedMesh(geometry, material, count)
    const transform = new T.Object3D()
    for (let i = 0; i < count; i++) {
      const angle = Math.PI * 2 * i / count
      transform.position.set(radius * Math.cos(angle), radius * Math.sin(angle), z)
      transform.rotation.set(0, yaw, angle)
      transform.updateMatrix()
      instances.setMatrixAt(i, transform.matrix)
    }
    group.add(instances)
  }

  const [back, housingStage, stator, rotor, hub] = stages
  collar(back, 2.34, .33, .39, -.18, housing)
  collar(back, 2.29, .078, .08, .06, machined)
  collar(back, 1.95, .25, .32, -.08, graphite)
  collar(back, 1.07, .25, .32, .01, graphite)
  repeat(back, new T.BoxGeometry(.51, .115, .23), graphite, 26, 1.74, 0)

  for (let i = 0; i < 6; i++) {
    const shell = collar(housingStage, 2.54, .28, .54, 0, graphite, Math.PI / 3 - .065)
    shell.rotateY(Math.PI / 3 * i)
  }
  collar(housingStage, 2.43, .068, .075, .21, machined)
  collar(housingStage, 2.13, .085, .27, -.075, housing)
  repeat(housingStage, new T.CylinderGeometry(.068, .068, .08, 6).rotateX(Math.PI / 2), machined, 36, 2.37, .29)
  repeat(housingStage, new T.BoxGeometry(.18, .064, .36), graphite, 60, 2.13, -.05)

  collar(stator, 2.03, .22, .23, -.08, housing)
  collar(stator, 1.87, .082, .09, .07, machined)
  collar(stator, 1.82, .045, .04, .1, copper)
  repeat(stator, new T.BoxGeometry(.13, .053, .15), machined, 66, 1.79, 0)

  const section = new T.Shape()
  section.moveTo(-.62, -.175)
  section.quadraticCurveTo(-.14, -.19, .65, .065)
  section.lineTo(.65, .19)
  section.quadraticCurveTo(.02, -.005, -.62, .055)
  section.closePath()
  const blade = new T.ExtrudeGeometry(section, { depth: .16, bevelThickness: .026, bevelSize: .025, bevelSegments: 2, steps: 1, curveSegments: 5 })
  blade.rotateX(.63)
  repeat(rotor, blade, graphite, compact ? 25 : 32, 1.15, -.03, -.15)
  collar(rotor, .74, .20, .32, .03, machined)
  collar(rotor, 1.8, .07, .15, 0, graphite)

  const gimbal = collar(housingStage, 2.66, .14, .15, -.11, graphite)
  gimbal.rotateX(.25)
  const brace = collar(back, 2.72, .18, .31, -.16, housing, Math.PI * 1.66)
  brace.rotateX(-.52)
  brace.rotateY(.62)
  const guide = collar(stator, 2.12, .16, .24, .02, graphite, Math.PI * 1.52)
  guide.rotateX(.22)
  guide.rotateY(.45)
  collar(hub, .63, .16, .32, .04, housing)
  collar(hub, .54, .055, .07, .20, machined)
  collar(hub, .426, .053, .12, .18, copper)
  collar(hub, .345, .049, .045, .24, hot)
  const lens = new T.Mesh(new T.SphereGeometry(.27, 36, 16), hot)
  lens.scale.z = .32
  lens.position.z = .216
  hub.add(lens)
  repeat(hub, new T.BoxGeometry(.07, .032, .056), machined, 14, .47, .225)
  const coreLight = new T.PointLight('#ff3b19', 3.2, 4, 2)
  coreLight.position.z = .51
  hub.add(coreLight)

  const depth = [-.71, -.39, -.02, .08, .39]
  const ease = gsap.parseEase('sine.inOut')
  const travel = (scroll: number, start: number, end: number) =>
    ease(T.MathUtils.clamp((scroll - start) / (end - start), 0, 1))

  return {
    object, distance: 9.4,
    // Stage changes sit on the mechanical beats: rotor opens, assembly holds
    // apart, rotor returns, gaps close.
    stageAt: scroll => [.23, .45, .64, .83].filter(beat => scroll >= beat).length,
    cameraProgress: scroll => travel(scroll, .07, .44) - travel(scroll, .66, .96),
    update({ scroll, compact }) {
      // Open the gaps in sequence, then close them in reverse order.
      // Group offsets accumulate at the joints to preserve their axial order.
      const gaps = [0, 1, 2, 3].map(index =>
        travel(scroll, .08 + index * .052, .295 + index * .052)
        - travel(scroll, .64 + (3 - index) * .038, .83 + (3 - index) * .038),
      )
      const total = gaps.reduce((sum, gap) => sum + gap, 0)
      const spread = total / gaps.length
      let offset = -total / 2
      stages.forEach((stage, index) => {
        stage.position.z = depth[index] + offset * (compact ? .63 : .91)
        offset += gaps[index] ?? 0
      })
      rotor.rotation.z = -.67 * (travel(scroll, .23, .45) + travel(scroll, .73, .94))
      stator.rotation.z = .14 * spread
      hub.rotation.z = .19 * spread
      object.rotation.set(-.31 + spread * .05, -.59 - spread * .5, -.12 - spread * .04)
      object.scale.setScalar(compact ? .96 : 1)
    },
  }
}
