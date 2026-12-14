import { diagrams } from './diagrams.js'
import * as T from 'three'
import { add, flat, glow, group, model, studio, v } from './models.js'
const coords = [
  [0, 0],
  [-5.51, 0],
  [-2.88, -5.25],
  [2.88, -5.25],
  [5.51, 0],
  [2.88, 5.25],
  [-2.88, 5.25],
]
const clamp = T.MathUtils.clamp
const mix = T.MathUtils.lerp
const pitch = 0.58
export function world(element, labels, select, paused) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120)
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  const renderer = context ? new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true }) : null
  // Still frames use the same projected positions, labels and interactive examples.
  const still = context ? null : canvas.getContext('2d')
  let changed = false
  if (!context) {
    document.getElementById('atlas').classList.add('still')
    document.querySelector('.hint').textContent = 'Static view · WebGL unavailable'
    document.getElementById('motion').hidden = true
  }
  const frames = OFFLINE_FRAMES
  let poster
  function loadFrame() {
    if (renderer) return
    poster = new Image()
    poster.onload = () => {
      dirty = true
    }
    poster.src = 'data:image/webp;base64,' + (frames[active + (changed ? 'b' : '')] || frames[active])
  }
  canvas.setAttribute(
    'aria-label',
    'Interactive Bitcoin network. Drag to rotate. Use the labeled buttons to explore each model.',
  )
  element.prepend(canvas)
  if (renderer) studio(scene)
  const grid = new T.GridHelper(65, 64, 0x5b708e, 0x5b708e)
  grid.rotation.y = Math.PI / 4
  grid.position.y = -0.52
  grid.material.transparent = true
  grid.material.opacity = 0.162
  scene.add(grid)
  const floor = group(scene)
  floor.rotation.y = Math.PI / 4
  const crosses = []
  for (let x = -16; x <= 16; x += 2)
    for (let z = -16; z <= 16; z += 2) {
      const a = (x * 65) / 64,
        b = (z * 65) / 64
      crosses.push(
        v(a - 0.052, -0.51, b),
        v(a + 0.052, -0.51, b),
        v(a, -0.51, b - 0.052),
        v(a, -0.51, b + 0.052),
      )
    }
  floor.add(
    new T.LineSegments(
      new T.BufferGeometry().setFromPoints(crosses),
      new T.LineBasicMaterial({ color: 0x9aafcf, transparent: true, opacity: 0.36 }),
    ),
  )
  const network = group(scene)
  const parts = coords.map(([x, z], i) => {
    const m = model(network, i)
    m.base.position.set(x, 0, z)
    m.halo = glow(m.base, 0xff991c, 3.5, 0, 0.1, 0, 0)
    return m
  })
  const dust = []
  for (let i = 0; i < 480; i++)
    dust.push(v(Math.sin(i * 171.37) * 10, Math.cos(i * 36.67) * 4 + 0.9, Math.cos(i * 73.1) * 10))
  const stars = new T.Points(
    new T.BufferGeometry().setFromPoints(dust),
    new T.PointsMaterial({ size: 0.024, color: 0xffcb87, opacity: 0.69, transparent: true }),
  )
  scene.add(stars)
  const streams = []
  function connect(a, b, main) {
    const start = parts[a].base.position.clone(),
      end = parts[b].base.position.clone()
    start.y = end.y = -0.194
    const path = new T.LineCurve3(start, end)
    const rail = (size, mat) => network.add(new T.Mesh(new T.TubeGeometry(path, 1, size, 6, false), mat))
    rail(main ? 0.044 : 0.032, flat(main ? 0x8c491d : 0x394a66))
    rail(
      main ? 0.023 : 0.016,
      new T.MeshBasicMaterial({
        color: main ? 0xff9c33 : 0x9bbbd9,
        depthTest: true,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -4,
      }),
    )
    const points = path.getPoints(50)
    points.forEach((pt) => (pt.y += main ? 0.042 : 0.031))
    network.add(
      new T.Line(
        new T.BufferGeometry().setFromPoints(points),
        new T.LineBasicMaterial({ color: main ? 0xffac4f : 0x829fbe }),
      ),
    )
    const packet = group(network)
    const pulse = glow(packet, main ? 0xff7c12 : 0x74c5ff, 0.72, 0, 0, 0, 1)
    add(packet, new T.Mesh(new T.SphereGeometry(0.054, 10, 8), flat(main ? 0xffedaf : 0xcbf2ff)))
    const trace = add(
      packet,
      new T.Mesh(new T.CylinderGeometry(0.029, 0.013, 0.41, 8), flat(main ? 0xffbe68 : 0xa4cff5)),
    )
    const dir = end.clone().sub(start).normalize()
    trace.quaternion.setFromUnitVectors(v(0, 1, 0), dir)
    trace.position.copy(dir).multiplyScalar(-0.19)
    streams.push({ path, packet, pulse, main, a, b })
  }
  for (let i = 1; i <= 6; i++) {
    connect(0, i, true)
    connect(i, (i % 6) + 1, false)
  }
  const demo = diagrams(scene, parts, element)
  let active = 0,
    width = 1,
    height = 1,
    unit = 1,
    view = 1,
    angle = 0,
    elevation = pitch,
    zoom = 1
  let desiredAngle = 0,
    desiredElevation = pitch,
    desiredZoom = 1
  let focus = v(0, 0.5, 0),
    destination = focus.clone(),
    hover = -1,
    dirty = true
  const pointers = new Map(),
    ray = new T.Raycaster()
  function resize() {
    width = element.clientWidth
    height = element.clientHeight
    if (renderer) renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2, 2000 / width))
    if (renderer) renderer.setSize(width, height)
    else {
      canvas.width = width
      canvas.height = height
    }
    unit = Math.min(width / 14.62, height / 10.65)
    dirty = true
  }
  new ResizeObserver(resize).observe(element)
  resize()
  loadFrame()
  function reset() {
    desiredAngle = 0
    desiredElevation = pitch
    desiredZoom = 1
    dirty = true
  }
  function change(i) {
    active = i
    reset()
    changed = false
    loadFrame()
    demo.show(i)
    destination.copy(parts[i].base.position)
    destination.y = i === 4 ? 0.31 : i ? 0.08 : 0.5
    hover = -1
  }
  function magnify(n) {
    desiredZoom = clamp(desiredZoom * n, 0.62, active ? 1.56 : 2.5)
    dirty = true
  }
  function hitDiagram(e) {
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(((e.clientX - rect.left) / width) * 2 - 1, 1 - ((e.clientY - rect.top) / height) * 2),
      camera,
    )
    return demo.hit(ray)
  }
  function hit(e) {
    if (active) return -1
    const rect = canvas.getBoundingClientRect()
    ray.setFromCamera(
      new T.Vector2(((e.clientX - rect.left) / width) * 2 - 1, 1 - ((e.clientY - rect.top) / height) * 2),
      camera,
    )
    let d = Infinity,
      id = -1
    parts.forEach((part, i) => {
      const h = ray
        .intersectObject(part.base, true)
        .find((hit) => hit.object.isMesh && !hit.object.material.transparent)
      if (h && h.distance < d) {
        id = i
        d = h.distance
      }
    })
    return id
  }
  let moved = 0,
    dist = 0
  function distance() {
    const [a, b] = [...pointers.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    moved = pointers.size === 1 ? 0 : 30
    if (pointers.size === 2) dist = distance()
  }
  canvas.onpointermove = (e) => {
    const prev = pointers.get(e.pointerId)
    if (!prev) {
      hover = hit(e)
      dirty = true
      canvas.style.cursor = hover >= 0 || (active && hitDiagram(e)) ? 'pointer' : 'grab'
      return
    }
    const dx = e.clientX - prev.x,
      dy = e.clientY - prev.y
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
    moved += Math.abs(dx) + Math.abs(dy)
    if (pointers.size === 2) {
      const next = distance()
      magnify(next / Math.max(1, dist))
      dist = next
    } else if (renderer) {
      desiredAngle -= dx * 0.007
      desiredElevation = clamp(desiredElevation + dy * 0.004, 0.24, 1.12)
    }
    dirty = true
    canvas.style.cursor = 'grabbing'
  }
  canvas.onpointerup = (e) => {
    if (pointers.has(e.pointerId) && moved < 7) {
      const id = hit(e)
      if (active && hitDiagram(e)) document.getElementById('try')?.click()
      else if (id !== -1) select(id === 0 ? 1 : id)
    }
    pointers.delete(e.pointerId)
    canvas.style.cursor = 'grab'
  }
  canvas.onpointercancel = (e) => pointers.delete(e.pointerId)
  canvas.onpointerleave = () => {
    hover = -1
    dirty = true
  }
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey || window.innerWidth > 840 || document.fullscreenElement) {
        e.preventDefault()
        magnify(Math.exp(-e.deltaY * 0.0013))
      }
    },
    { passive: false },
  )
  let t = 0,
    prev = 0
  const project = v(),
    eye = v()
  function render(now) {
    requestAnimationFrame(render)
    if (!dirty && (!renderer || paused())) return
    const dt = Math.min((now - prev) * 0.001, 0.07)
    if (!dirty && dt < 0.03) return
    prev = now
    const k = !renderer || paused() ? 1 : 1 - Math.exp(-dt * 7.5)
    if (!paused()) t += dt
    angle = mix(angle, desiredAngle, k)
    elevation = mix(elevation, desiredElevation, k)
    zoom = mix(zoom, desiredZoom, k)
    focus.lerp(destination, k)
    view = mix(view, active ? Math.min(width / 6.65, height / 5.5) / unit : 1, k)
    const scale = unit * zoom * view
    camera.right = width / (2 * scale)
    camera.left = -camera.right
    camera.top = height / (2 * scale)
    camera.bottom = -camera.top
    camera.position.copy(focus).add(eye.setFromSphericalCoords(36, Math.PI / 2 - elevation, angle))
    camera.lookAt(focus)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const coin = parts[0].coin
    coin.position.y = 1.61 + Math.sin(t * 1.6) * 0.06
    coin.rotation.y = -0.39 + Math.sin(t * 0.72) * 0.115
    stars.rotation.y = t * 0.013
    for (const [i, s] of streams.entries()) {
      s.path.getPoint((t * (s.main ? 0.21 : 0.29) + i * 0.372 + 0.52) % 1, s.packet.position)
      s.packet.position.y += 0.061
      s.pulse.material.opacity = active === s.b ? 1 : 0.87
    }
    parts.forEach((part, i) => {
      const highlighted = hover === i || labels[i]?.matches(':hover,:focus-visible')
      part.halo.material.opacity = highlighted ? 0.6 : active === i && active ? 0.31 : 0
      if (i === 0) return
      part.body.position.y = highlighted ? 0.087 : 0
      const label = labels[i]
      label.hidden = !!active
      if (active) return
      project.copy(part.base.position)
      project.project(camera)
      const x = ((project.x + 1) * width) / 2,
        y = ((1 - project.y) * height) / 2 + scale * (0.415 + Math.sin(elevation) * 1.08) + 5
      label.style.left = x + 'px'
      label.style.top = y + 'px'
      label.classList.toggle('lit', highlighted)
      label.style.visibility = y > height - 28 || x < 30 || x > width - 30 ? 'hidden' : 'visible'
    })
    network.visible = !active || focus.distanceTo(destination) > 1.05
    demo.frame(camera, width, height, scale, t, !network.visible)
    if (renderer) renderer.render(scene, camera)
    else {
      scene.updateMatrixWorld()
      still.clearRect(0, 0, width, height)
      if (poster.complete && poster.naturalWidth) {
        const w = scale * (active ? 6.65 : 14.62),
          h = scale * (active ? 5.5 : 10.65)
        still.drawImage(poster, (width - w) / 2, (height - h) / 2, w, h)
      }
    }
    dirty = false
  }
  render(performance.now())
  return {
    reset,
    change,
    magnify,
    demo: {
      hash: demo.hash,
      run(value) {
        demo.run(value)
        changed = value
        loadFrame()
      },
    },
    invalidate() {
      dirty = true
    },
  }
}
