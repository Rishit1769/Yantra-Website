'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import {
  AdditiveBlending, DoubleSide, EdgesGeometry, ExtrudeGeometry, Group, PMREMGenerator,
  ShaderMaterial, Shape, Vector3,
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { polishOptic } from './prism-glass'
import { prismLane } from './prism-layout'
import {
  createPhotons, createRibbons, photonFragment, photonVertex, ribbonFragment, ribbonVertex,
} from './prism-light'

const secondsPerLane = 2.6
const entryPoint = new Vector3(-0.98, -0.29, 0.12)
const exitPoint = new Vector3(0.93, -0.3, 0.23)

function createOptic() {
  const shape = new Shape()
  shape.moveTo(-1.28, -0.87)
  shape.lineTo(1.3, -0.87)
  shape.lineTo(-0.15, 1.33)
  shape.closePath()
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.66, bevelEnabled: true, bevelThickness: 0.052, bevelSize: 0.047, bevelSegments: 4,
  })
  geometry.translate(0, 0, -0.33)
  return geometry
}

function Prism({ host, laneCount }: { host: RefObject<HTMLDivElement | null>; laneCount: number }) {
  const get = useThree(state => state.get)
  const optic = useRef<Group>(null)
  const ribbonsMaterial = useRef<ShaderMaterial>(null)
  const photonsMaterial = useRef<ShaderMaterial>(null)
  const time = useRef(0)
  const reveal = useRef<gsap.core.Tween | null>(null)
  const labels = useRef<HTMLElement[]>([])
  const rayCount = laneCount + 2
  const solid = useMemo(() => {
    const glass = createOptic()
    return { glass, edges: new EdgesGeometry(glass, 26) }
  }, [])
  const ribbons = useMemo(() => createRibbons(rayCount), [rayCount])
  const photons = useMemo(() => createPhotons(rayCount), [rayCount])

  useEffect(() => () => {
    solid.glass.dispose()
    solid.edges.dispose()
    ribbons.dispose()
    photons.dispose()
  }, [solid, ribbons, photons])
  const defines = useMemo(() => ({ RAY_COUNT: rayCount }), [rayCount])
  const light = useMemo(() => ({
    uTime: { value: 0 },
    uStep: { value: 0 },
    uPixelRatio: { value: 1 },
    uStart: { value: Array.from({ length: rayCount }, () => new Vector3()) },
    uEnd: { value: Array.from({ length: rayCount }, () => new Vector3()) },
  }), [rayCount])

  useEffect(() => {
    const { gl, scene } = get()
    const generator = new PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const reflection = generator.fromScene(room, 0.055)
    scene.environment = reflection.texture
    room.dispose()
    generator.dispose()
    return () => {
      scene.environment = null
      reflection.dispose()
    }
  }, [get])

  useEffect(() => {
    const node = host.current
    if (!node) return
    labels.current = Array.from(node.parentElement?.querySelectorAll<HTMLElement>('.prism-labels li') ?? [])
    return () => {
      reveal.current?.kill()
      reveal.current = null
      node.style.removeProperty('opacity')
      node.removeAttribute('data-prism-ready')
      labels.current.forEach(label => label.style.removeProperty('--prism-emphasis'))
    }
  }, [host])

  useFrame((state, delta) => {
    const lens = optic.current
    const ribbon = ribbonsMaterial.current?.uniforms
    const photon = photonsMaterial.current?.uniforms
    if (!lens || !ribbon || !photon) return
    const { size, gl, camera } = state
    const node = host.current
    if (node && !node.hasAttribute('data-prism-ready') && time.current > 0) {
      node.setAttribute('data-prism-ready', '')
      reveal.current = gsap.to(node, { opacity: 1, duration: 0.85, ease: 'power2.out' })
    }
    time.current += Math.min(delta, 0.1)
    const elapsed = time.current
    const compact = window.innerWidth < 750
    const density = size.width / (compact ? 5.8 : 10.2)
    const width = size.width / density
    const height = size.height / density
    const entrance = ribbon.uEnd.value[0]
    const exit = ribbon.uEnd.value[1]

    if (camera.zoom !== density) {
      camera.zoom = density
      camera.updateProjectionMatrix()
    }
    lens.position.set(width * (compact ? -0.195 : -0.108), height * 0.015 + Math.sin(elapsed * 0.42) * 0.028, 0)
    lens.rotation.set(-0.26 + Math.sin(elapsed * 0.39) * 0.032, -0.48 + Math.sin(elapsed * 0.31) * 0.073, -0.21)
    lens.scale.setScalar(compact ? 0.81 : 1.13)
    lens.updateMatrixWorld()

    entrance.copy(entryPoint).applyMatrix4(lens.matrixWorld)
    exit.copy(exitPoint).applyMatrix4(lens.matrixWorld)
    ribbon.uStart.value[0].set(-width * 0.49, entrance.y + 0.25, 0)
    ribbon.uStart.value[1].copy(entrance)
    const step = (elapsed / secondsPerLane) % laneCount
    for (let index = 0; index < laneCount; index++) {
      ribbon.uStart.value[index + 2].copy(exit)
      ribbon.uEnd.value[index + 2].set(
        width * (compact ? 0.126 : 0.241),
        height * (0.5 - prismLane(index, laneCount, compact)),
        (index - (laneCount - 1) / 2) * 0.12,
      )
      const distance = Math.abs(step - index)
      const cyclic = Math.min(distance, laneCount - distance)
      const blend = Math.max(0, Math.min(1, (cyclic - 0.16) / 0.76))
      const label = labels.current[index]
      const emphasis = `${Math.round((1 - blend * blend * (3 - 2 * blend)) * 100)}%`
      if (label && label.style.getPropertyValue('--prism-emphasis') !== emphasis) {
        label.style.setProperty('--prism-emphasis', emphasis)
      }
    }
    ribbon.uTime.value = photon.uTime.value = elapsed
    ribbon.uStep.value = photon.uStep.value = step
    photon.uPixelRatio.value = gl.getPixelRatio()
  })

  return <>
    <directionalLight position={[-3, 5, 4]} intensity={2.5} color="#f3eeec" />
    <directionalLight position={[3, -1, -3]} intensity={2.3} color="#fa7253" />
    <directionalLight position={[-5, -3, 2]} intensity={0.44} color="#b6c3d4" />
    <group ref={optic}>
      <mesh geometry={solid.glass}>
        <meshPhysicalMaterial color="#242528" roughness={0.19} metalness={0.35}
          clearcoat={1} clearcoatRoughness={0.12} envMapIntensity={0.46}
          onBeforeCompile={polishOptic}
          transmission={0.28} thickness={0.55} ior={1.52} attenuationColor="#6e727b" attenuationDistance={0.75} />
      </mesh>
      <lineSegments geometry={solid.edges}>
        <lineBasicMaterial color="#a7a2a1" transparent opacity={0.19} />
      </lineSegments>
    </group>
    <mesh frustumCulled={false} renderOrder={2}>
      <primitive attach="geometry" object={ribbons} />
      <shaderMaterial ref={ribbonsMaterial} defines={defines} uniforms={light} vertexShader={ribbonVertex} fragmentShader={ribbonFragment}
        transparent side={DoubleSide} blending={AdditiveBlending} depthWrite={false} depthTest={false} />
    </mesh>
    <points frustumCulled={false} renderOrder={3}>
      <primitive attach="geometry" object={photons} />
      <shaderMaterial ref={photonsMaterial} defines={defines} uniforms={light} vertexShader={photonVertex} fragmentShader={photonFragment}
        transparent blending={AdditiveBlending} depthWrite={false} depthTest={false} />
    </points>
  </>
}

export default function PrismCanvas({ host, running, laneCount }: {
  host: RefObject<HTMLDivElement | null>; running: boolean; laneCount: number
}) {
  return <Canvas orthographic camera={{ position: [0, 0, 12], near: 0.1, far: 30 }}
    frameloop={running ? 'always' : 'never'} dpr={[1, 1.5]}
    events={() => ({ enabled: false, priority: 0 })}
    gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
    onCreated={({ gl }) => { gl.transmissionResolutionScale = 0.5 }}>
    <Prism host={host} laneCount={laneCount} />
  </Canvas>
}
