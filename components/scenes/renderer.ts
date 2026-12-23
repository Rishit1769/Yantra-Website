import * as T from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Environment, SceneName } from './types'

gsap.registerPlugin(ScrollTrigger)

function studioMap() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#1b1c20'
  ctx.fillRect(0, 0, 512, 256)
  const panels = [
    [42, 65, 124, 44, '#eef3ff'],
    [235, 114, 95, 16, '#a9aebb'],
    [329, 25, 52, 100, '#e2e6ed'],
    [125, 167, 82, 14, '#8f2617'],
    [406, 125, 51, 30, '#ae331d'],
    [478, 77, 35, 48, '#545764'],
  ] as const
  ctx.shadowBlur = 13
  for (const [x, y, width, height, color] of panels) {
    ctx.shadowColor = ctx.fillStyle = color
    ctx.fillRect(x, y, width, height)
  }
  const texture = new T.CanvasTexture(canvas)
  texture.mapping = T.EquirectangularReflectionMapping
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

export function mountScene(host: HTMLElement, name: SceneName, create: (compact: boolean) => Environment) {
  const compact = matchMedia('(max-width: 749px), (pointer: coarse)').matches
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: !compact, powerPreference: 'high-performance' })
  if (!gl) return
  const context = gl

  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: !compact })
  const scene = new T.Scene()
  renderer.setClearColor(0, 0)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15
  const camera = new T.PerspectiveCamera(39, 1, .1, 70)
  const environment = create(compact)
  const studio = name === 'particles' ? undefined : studioMap()
  scene.environment = studio ?? null
  scene.add(environment.object)
  if (name !== 'particles') {
    const key = new T.DirectionalLight('#e2e8f1', name === 'engine' ? 2.2 : 1.65)
    key.position.set(-3, 5, 7)
    if (name === 'engine') {
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = T.PCFShadowMap
      key.castShadow = true
      const bounds = key.shadow.camera
      bounds.left = bounds.bottom = -5
      bounds.right = bounds.top = 5
      bounds.near = 1
      bounds.far = 18
      key.shadow.mapSize.setScalar(compact ? 512 : 1024)
      key.shadow.bias = -.0003
      key.shadow.normalBias = .025
      environment.object.traverse(node => {
        if (node instanceof T.Mesh) node.castShadow = node.receiveShadow = true
      })
    }
    const rim = new T.DirectionalLight('#ff533d', 1.2)
    rim.position.set(1, -4, -2)
    scene.add(key, rim)
  }

  const subject = host.closest<HTMLElement>('[data-scene-track]') ?? host.parentElement ?? host
  const notes = Array.from(subject.querySelectorAll('.engine-caption li'))
  const motion = { scroll: 0 }
  const gpuTimer = process.env.NODE_ENV === 'development' ? context.getExtension('EXT_disjoint_timer_query_webgl2') : null
  let query: WebGLQuery | null = null
  let gpuMs: number | null = null
  let activeNote = -1
  const engineStage = name === 'engine' ? subject.querySelector<HTMLElement>('.engine-stage') : null
  // The runtime pins its whole composition when it fits the viewport, and
  // only the assembly stage on short screens. CSS decides which.
  const track = engineStage ? subject.closest<HTMLElement>('.runtime-track') : null
  const frame = track?.querySelector<HTMLElement>('.runtime-frame')
  const unified = () => !!frame && getComputedStyle(frame).position === 'sticky'
  if (engineStage) subject.setAttribute('data-assembly', '')
  const choreography = name === 'liquid' ? null : gsap.to(motion, {
    scroll: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: track ?? subject,
      start: name === 'particles' ? 'top 92%' : track
        ? () => unified() ? 'top top' : `top+=${subject.getBoundingClientRect().top - track.getBoundingClientRect().top} top`
        : 'top top',
      end: engineStage
        ? () => `+=${unified() ? track!.offsetHeight - frame!.offsetHeight : subject.offsetHeight - engineStage.offsetHeight}`
        : name === 'engine' ? 'bottom bottom' : 'bottom top',
      invalidateOnRefresh: true,
      scrub: name === 'engine' ? 1.05 : .65,
    },
  })
  const cursor = new T.Vector2()
  const target = new T.Vector2()
  let time = 0
  let lastFrame = 0
  let raf = 0
  let visible = false
  let lost = false
  let disposed = false
  let quality = compact ? .79 : 1
  let frames = 0
  let windowTime = 0
  let cpu = 0

  function resize() {
    const { clientWidth: width, clientHeight: height } = host
    if (!width || !height) return
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, compact ? 1.55 : 1.6) * quality)
    renderer.setSize(width, height, false)
  }

  function render(now: number) {
    if (!visible || lost || document.hidden || disposed) return
    const elapsed = lastFrame ? (now - lastFrame) / 1000 : 1 / 60
    lastFrame = now
    time += elapsed
    cursor.lerp(target, 1 - Math.exp(-elapsed * 4))
    const start = performance.now()
    environment.update({ time, scroll: motion.scroll, x: cursor.x, y: cursor.y, compact, quality, aspect: camera.aspect })
    const framing = camera.aspect < 1.22 ? 1 + (1.22 - camera.aspect) * .55 : 1
    const dolly = environment.cameraProgress?.(motion.scroll) ?? 0
    camera.position.set(0, dolly * .24, environment.distance * framing * (1 + dolly * .16))
    camera.lookAt(0, 0, 0)
    if (gpuTimer && query && context.getQueryParameter(query, context.QUERY_RESULT_AVAILABLE)) {
      if (!context.getParameter(gpuTimer.GPU_DISJOINT_EXT)) {
        gpuMs = +(context.getQueryParameter(query, context.QUERY_RESULT) / 1e6).toFixed(2)
      }
      context.deleteQuery(query)
      query = null
    }
    const sampleGpu = gpuTimer && !query && frames % 8 === 0
    if (sampleGpu) {
      query = context.createQuery()
      if (query) context.beginQuery(gpuTimer.TIME_ELAPSED_EXT, query)
    }
    renderer.render(scene, camera)
    if (sampleGpu && query) context.endQuery(gpuTimer.TIME_ELAPSED_EXT)
    if (notes.length) {
      const next = environment.stageAt?.(motion.scroll) ?? 0
      if (next !== activeNote) {
        notes[activeNote]?.removeAttribute('data-active')
        notes[next].setAttribute('data-active', '')
        activeNote = next
      }
    }
    const cost = performance.now() - start
    host.dataset.webgl = 'ready'
    frames++
    windowTime += elapsed
    cpu += cost
    if (windowTime >= 1.5) {
      const fps = frames / windowTime
      host.dataset.profile = JSON.stringify({
        fps: +fps.toFixed(1), cpuSubmitMs: +(cpu / frames).toFixed(2),
        gpuMs, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, points: renderer.info.render.points,
      })
      if (fps < 44 && quality > .54 && time > 2.5) {
        quality = Math.max(.54, quality - .13)
        resize()
      }
      frames = windowTime = cpu = 0
    }
    raf = requestAnimationFrame(render)
  }

  function sync() {
    cancelAnimationFrame(raf)
    lastFrame = 0
    if (visible && !lost && !document.hidden && !disposed) raf = requestAnimationFrame(render)
  }
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  })
  const dimensions = new ResizeObserver(resize)
  function pointer(event: PointerEvent) {
    if (!visible || event.pointerType === 'touch') return
    const rect = host.getBoundingClientRect()
    target.set(
      T.MathUtils.clamp((event.clientX - rect.left) / rect.width * 2 - 1, -1, 1),
      T.MathUtils.clamp(1 - (event.clientY - rect.top) / rect.height * 2, -1, 1),
    )
  }
  function reset() { target.set(0, 0) }
  function onLoss(event: Event) {
    event.preventDefault()
    lost = true
    query = null
    gpuMs = null
    delete host.dataset.webgl
    sync()
  }
  function onRestore() {
    lost = false
    sync()
  }

  host.append(canvas)
  resize()
  dimensions.observe(host)
  intersection.observe(host)
  if (name === 'particles') {
    subject.addEventListener('pointermove', pointer, { passive: true })
    subject.addEventListener('pointerleave', reset)
  }
  document.addEventListener('visibilitychange', sync)
  canvas.addEventListener('webglcontextlost', onLoss)
  canvas.addEventListener('webglcontextrestored', onRestore)

  return () => {
    disposed = true
    cancelAnimationFrame(raf)
    intersection.disconnect()
    dimensions.disconnect()
    choreography?.scrollTrigger?.kill()
    choreography?.kill()
    if (engineStage) subject.removeAttribute('data-assembly')
    notes[activeNote]?.removeAttribute('data-active')
    if (query) context.deleteQuery(query)
    subject.removeEventListener('pointermove', pointer)
    subject.removeEventListener('pointerleave', reset)
    document.removeEventListener('visibilitychange', sync)
    canvas.removeEventListener('webglcontextlost', onLoss)
    canvas.removeEventListener('webglcontextrestored', onRestore)
    const materials = new Set<T.Material>()
    scene.traverse(node => {
      if (node instanceof T.Mesh || node instanceof T.Points) node.geometry.dispose()
      if (node instanceof T.InstancedMesh) node.dispose()
      if (node instanceof T.DirectionalLight) node.shadow.dispose()
      if (node instanceof T.Mesh || node instanceof T.Points || node instanceof T.Sprite) {
        for (const material of Array.isArray(node.material) ? node.material : [node.material]) materials.add(material)
      }
    })
    materials.forEach(material => {
      if (material instanceof T.SpriteMaterial) material.map?.dispose()
      material.dispose()
    })
    studio?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
    delete host.dataset.webgl
    delete host.dataset.profile
  }
}
