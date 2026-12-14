import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { add, group, glow, batch, flat, model } from '../models.js'
import { sky } from './sky.js'

const pi = Math.PI
const metal = (c) => new T.MeshPhongMaterial({ color: c, specular: 0x343849, shininess: 32 })
const white = metal(0xfff5df),
  orange = metal(0xff7912),
  cream = metal(0xfad57b),
  black = metal(0x10182b),
  steel = metal(0x445674),
  shadow = metal(0x1f2b47),
  glass = new T.MeshPhongMaterial({ color: 0x061525, specular: 0x314763, shininess: 16 })
const aqua = flat(0x58ffed),
  gold = flat(0xffb236),
  neon = flat(0xfff2b0),
  red = metal(0xf03519)
const shapes = new Map()
function shape(key, create) {
  if (!shapes.has(key)) shapes.set(key, create())
  return shapes.get(key).clone()
}
function box(p, m, w, h, d, x, y, z, r = 0) {
  const geo = shape([w, h, d, r].join(), () =>
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
  )
  return add(p, new T.Mesh(geo, m), x, y, z)
}
function disk(p, m, r, d, x, y, z) {
  const obj = add(
    p,
    new T.Mesh(
      shape('disc' + [r, d], () => new T.CylinderGeometry(r, r, d, 32)),
      m,
    ),
    x,
    y,
    z,
  )
  obj.rotation.x = pi / 2
  return obj
}
function hoop(p, m, r, t, x, y, z) {
  return add(
    p,
    new T.Mesh(
      shape('ring' + [r, t], () => new T.TorusGeometry(r, t, 8, 48)),
      m,
    ),
    x,
    y,
    z,
  )
}
function courier(scene) {
  const root = group(scene),
    body = group(root, 0, 0.61),
    head = group(body, 0, 0.58)
  box(body, black, 0.57, 0.58, 0.48, 0, 0, 0, 0.12)
  box(body, orange, 0.66, 0.43, 0.54, 0, 0.01, 0, 0.098)
  box(body, white, 0.48, 0.34, 0.086, 0, 0.025, 0.254, 0.041)
  box(body, black, 0.29, 0.176, 0.035, 0, 0.04, 0.301, 0.017)
  for (let i = -1; i <= 1; i++) box(body, aqua, 0.045, 0.1, 0.02, i * 0.07, 0.04, 0.326)
  box(body, steel, 0.62, 0.54, 0.31, 0, 0.06, -0.35, 0.08)
  box(body, red, 0.72, 0.146, 0.64, 0, 0.266, 0, 0.07)
  box(head, white, 1.14, 0.88, 0.87, 0, 0.125, 0, 0.205)
  box(head, orange, 1.168, 0.69, 0.58, 0, 0.12, -0.05, 0.18)
  box(head, shadow, 1.03, 0.691, 0.33, 0, 0.122, 0.306, 0.156)
  box(head, glass, 0.972, 0.61, 0.298, 0, 0.12, 0.351, 0.145)
  box(head, orange, 0.24, 0.06, 0.564, 0, 0.553, 0, 0.023)
  box(head, steel, 0.046, 0.32, 0.046, -0.328, 0.642, -0.06)
  box(head, black, 0.12, 0.084, 0.12, -0.328, 0.565, -0.06, 0.028)
  disk(head, orange, 0.092, 0.12, -0.328, 0.816, -0.06)
  disk(head, neon, 0.051, 0.13, -0.328, 0.822, -0.057)
  glow(head, 0xff9f24, 0.64, -0.328, 0.83, 0, 0.83)
  const eyes = [],
    limbs = []
  for (const side of [-1, 1]) {
    const ear = group(head, 0.55 * side, 0.132, -0.054)
    ear.rotation.y = (side * pi) / 2
    disk(ear, shadow, 0.269, 0.12, 0, 0, 0)
    disk(ear, orange, 0.214, 0.15, 0, 0, 0)
    disk(ear, cream, 0.128, 0.17, 0, 0, 0)
    for (let j = -1; j <= 1; j++) box(ear, black, 0.025, 0.114, 0.02, j * 0.052, 0, 0.083)
    const eye = group(head, side * 0.207, 0.13, 0.504)
    box(eye, aqua, 0.102, 0.202, 0.064, 0, 0, 0, 0.032)
    glow(eye, 0x19dfff, 0.43, 0, 0, 0.036, 0.49)
    eyes.push(eye)
    const leg = group(root, side * 0.196, 0.437, 0)
    box(leg, black, 0.182, 0.34, 0.222, 0, -0.152, 0, 0.068)
    box(leg, white, 0.312, 0.231, 0.398, 0, -0.284, 0.03, 0.084)
    box(leg, orange, 0.318, 0.105, 0.419, 0, -0.364, 0.037, 0.047)
    box(leg, shadow, 0.34, 0.067, 0.423, 0, -0.403, 0.042, 0.029)
    const arm = group(body, side * 0.387, 0.155, 0)
    box(arm, black, 0.193, 0.418, 0.206, 0, -0.19, 0, 0.08)
    box(arm, white, 0.25, 0.236, 0.27, 0, -0.045, 0, 0.077)
    box(arm, orange, 0.258, 0.183, 0.266, 0, -0.287, 0, 0.048)
    box(arm, shadow, 0.245, 0.204, 0.233, 0, -0.434, 0.03, 0.068)
    box(arm, black, 0.095, 0.125, 0.08, -side * 0.065, -0.4, 0.148, 0.035)
    const jet = glow(leg, 0xff8322, 0.61, 0, -0.475, 0.01, 1)
    limbs.push({ leg, arm, side, jet })
  }
  box(head, steel, 0.3, 0.028, 0.013, -0.203, 0.349, 0.483, 0.005).rotation.z = 0.035
  box(head, black, 0.243, 0.044, 0.08, 0, -0.221, 0.373, 0.014)
  const scarf = group(body, 0, 0.272, -0.23)
  const tails = []
  let node = scarf
  for (let i = 0; i < 5; i++) {
    const a = group(node, 0, 0, -0.131)
    box(a, i === 3 ? orange : red, 0.25, 0.074, 0.184, 0, 0, -0.044, 0.016)
    tails.push(a)
    node = a
  }
  const pad = add(
    root,
    new T.Mesh(
      new T.CircleGeometry(0.59, 36),
      new T.MeshBasicMaterial({ color: 0x01051a, opacity: 0.56, transparent: true }),
    ),
    0,
    0.015,
    0,
  )
  pad.rotation.x = -pi / 2
  pad.scale.y = 0.61
  return (p, time, cover) => {
    const run = Math.abs(p.vx) / 6.8,
      air = p.on === null,
      bob = Math.sin(time * 3.32)
    root.rotation.y = cover ? -0.49 + Math.sin(time * 0.8) * 0.13 : p.face * (0.53 + run * 0.61)
    pad.visible = !air
    body.position.y = 0.61 + 0.022 * bob + run * 0.051 * Math.abs(Math.sin(time * 13))
    head.rotation.z = 0.033 * bob
    head.rotation.x = cover ? -0.08 + bob * 0.022 : 0.05 * run
    for (const eye of eyes) eye.scale.y = Math.sin(time * 2.07) > 0.994 ? 0.075 : 1
    limbs.forEach(({ leg, arm, side, jet }) => {
      const swing = Math.sin(time * 13) * side * run
      leg.rotation.x = air ? side * 0.65 : swing * 0.76
      arm.rotation.x = air ? -0.53 * side : -swing
      arm.rotation.z =
        side * (cover && side === -1 ? 2.25 + Math.sin(time * 4.5) * 0.3 : air ? 1 : 0.18 + 0.08 * bob)
      jet.visible = air && !p.extra && p.vy > 0
    })
    tails.forEach((a, i) => (a.rotation.x = 0.18 * Math.sin(time * 7 - i * 0.7) - 0.056 + run * 0.06))
    root.position.set(p.x, p.y, 0.23)
    return root
  }
}
function platform(w, trim, thin) {
  const p = new T.Group()
  const h = thin ? 0.65 : 1.15
  box(p, black, w - 0.16, h, 1.85, 0, -h * 0.54, 0, 0.096)
  box(p, steel, w, 0.186, 1.94, 0, -0.099, 0, 0.058)
  box(p, trim, w - 0.1, 0.056, 1.95, 0, -0.197, 0)
  box(p, shadow, w - 0.17, h * 0.64, 1.94, 0, -h * 0.55, 0, 0.046)
  const count = Math.ceil(w / 0.83),
    step = w / count
  for (let i = 0; i < count; i++) {
    const x = -w / 2 + step * (i + 0.5)
    box(p, steel, step - 0.04, 0.074, 1.65, x, -0.027, 0, 0.022)
    box(p, shadow, step - 0.14, 0.011, 1.32, x, 0.011, 0)
    box(p, black, step - 0.1, h * 0.43, 0.051, x, -h * 0.565, 1, 0.021)
    if (i === 0 || i === count - 1) {
      box(p, trim, step - 0.21, 0.064, 0.044, x, -h * 0.55, 1.04)
      box(p, orange, step - 0.12, 0.09, 0.301, x, -0.064, 0.88)
    } else {
      for (let j = -1; j <= 1; j++)
        box(p, i === 1 ? orange : steel, 0.064, h * 0.24, 0.057, x + j * 0.141, -h * 0.56, 1.04).rotation.z =
          -0.39
    }
  }
  for (let side of [-1, 1]) {
    box(p, black, 0.55, 0.16, 1.26, side * (w / 2 - 0.53), -h - 0.014, 0, 0.048)
    box(p, trim, 0.381, 0.08, 0.817, side * (w / 2 - 0.53), -h - 0.1, 0)
    glow(p, trim.color, 2.1, side * (w / 2 - 0.53), -h - 0.24, 0.29, 0.31)
  }
  batch(p)
  return p
}
function terminal(p, trim) {
  const g = group(p)
  box(g, black, 0.66, 0.81, 0.52, 0, 0.415, -0.32, 0.093)
  box(g, steel, 0.84, 0.155, 0.73, 0, 0.089, -0.32, 0.054)
  box(g, orange, 0.76, 0.129, 0.61, 0, 0.809, -0.32, 0.032)
  box(g, trim, 0.292, 0.083, 0.091, 0, 0.538, -0.033)
  box(g, shadow, 1.1, 0.856, 0.453, 0, 1.25, -0.326, 0.096)
  box(g, black, 0.986, 0.75, 0.193, 0, 1.25, -0.106, 0.076)
  box(g, trim, 0.321, 0.062, 0.031, 0.17, 1.146, 0)
  for (const side of [-1, 1])
    box(g, trim, 0.27, 0.084, 0.052, -0.18, 1.25 + side * 0.076, 0).rotation.z = -side * 0.65
  batch(g)
  const mark = group(g, 0, 2.19, 0)
  for (const side of [-1, 1])
    box(mark, gold, 0.34, 0.114, 0.111, side * 0.121, 0, 0).rotation.z = side * 0.667
  glow(mark, 0xff8c1c, 1.13, 0, 0, 0, 0.72)
  return mark
}
function portal(p) {
  const g = group(p, 0, 1.49, -0.46)
  hoop(g, black, 1.47, 0.191, 0, 0, 0)
  hoop(g, steel, 1.46, 0.124, 0, 0, 0.116)
  hoop(g, aqua, 1.32, 0.046, 0, 0, 0.202)
  for (let i = 0; i < 12; i++) {
    const a = group(g)
    a.rotation.z = (i * pi) / 6
    box(a, shadow, 0.344, 0.358, 0.32, 0, 1.464, 0.121, 0.055)
    box(a, i % 3 === 0 ? gold : aqua, 0.158, 0.038, 0.044, 0, 1.458, 0.283)
  }
  batch(g)
  const light = glow(g, 0x3cfdf2, 4.9, 0, 0, 0, 0.74)
  return light
}
export function makeScene(canvas, bg) {
  const background = sky(bg),
    scene = new T.Scene(),
    cam = new T.OrthographicCamera(-10, 10, 6, -6, 0.1, 125)
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  const renderer = context && new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const ctx = !renderer && canvas.getContext('2d')
  const hero = renderer && courier(scene)
  add(scene, new T.HemisphereLight(0xfff7ed, 0x7275de, 1.52))
  add(scene, new T.DirectionalLight(0xffe6bc, 2.01), -5, 9, 5)
  add(scene, new T.DirectionalLight(0x9cdfff, 2.3), 5, 1, -5)
  add(scene, new T.DirectionalLight(0xffb960, 1.3), -4, 2, -4)

  let stage = group(scene),
    pads = [],
    coins = [],
    term = [],
    gate,
    trim,
    cover,
    palette,
    w,
    h,
    scale,
    base,
    center = 0
  const gems = new T.OctahedronGeometry(0.169)
  const gemMat = new T.MeshPhongMaterial({ color: 0xffad22, emissive: 0xb34c00, flatShading: true })
  const sparks = Array.from({ length: 28 }, (_, i) =>
    add(scene, new T.Mesh(new T.BoxGeometry(0.053, 0.053, 0.053), i % 2 ? neon : aqua)),
  )
  function burst(x, y) {
    sparks.forEach((s, i) => {
      s.position.set(x, y, 0.86)
      s.userData = { t: 0.29 + (i % 6) * 0.05, dx: Math.sin(i * 7.4) * 3, dy: Math.cos(i * 7.4) * 2 + 2 }
    })
  }
  function start(list, color, title, index = 0) {
    scene.remove(stage)
    stage.traverse((o) => {
      if (o.isMesh) o.geometry.dispose()
      if (o.isSprite) o.material.dispose()
    })
    stage = group(scene)
    term = []
    coins = []
    cover = title
    pads = list
    palette = color
    trim = flat(color)
    background.zone(color, index)
    center = 0
    for (const [i, b] of pads.entries()) {
      const p = renderer ? group(stage, b.x, b.y) : null
      b.node = p
      if (p) p.add(platform(b.w, trim, b.moving))
      if (cover) continue
      if (p && (i === 2 || i === 5)) {
        const mark = terminal(p, trim)
        const subject = model(mark, [1, 2, 6, 3, 5, 5, 4, 6, 5, 1][index])
        subject.base.scale.setScalar(0.57)
        subject.base.position.y = 0.38
        term.push(mark)
      }
      if (p && i === 7) gate = portal(p)
      if (i > 0 && i < 8) {
        const before = pads[i - 1]
        for (let j = 1; j <= 3; j++) {
          const f = j / 4
          const x = before.x + before.w * 0.34 + (b.x - b.w * 0.34 - before.x - before.w * 0.34) * f
          const y = before.y * (1 - f) + b.y * f + 1.15 + Math.sin(f * pi) * 0.94
          const g = group(stage, x, y, 0)
          add(g, new T.Mesh(gems.clone(), gemMat)).scale.set(1, 1.37, 1)
          glow(g, 0xff961b, 0.84, 0, 0, 0, 0.69)
          coins.push({ g, y, id: coins.length })
        }
      }
    }
  }
  function draw(p, t, dt, done, bits, follow) {
    const width = canvas.clientWidth,
      height = canvas.clientHeight
    if (w !== width || h !== height) {
      w = width
      h = height
      if (renderer) {
        renderer.setPixelRatio(Math.min(1.7, devicePixelRatio, 2100 / w))
        renderer.setSize(w, h, false)
      } else {
        canvas.width = w
        canvas.height = h
      }
    }
    const small = w / h < 0.94
    scale = cover
      ? Math.min(h * (small ? 0.18 : 0.234), w * 0.307)
      : Math.min(h / 10.7, w / (small ? 9.8 : 17.9))
    base = cover ? h * (small ? 0.837 : 0.768) : h * (small ? 0.647 : 0.699)
    const aim = cover ? 0 : Math.min(p.x + (w / scale) * 0.21, pads[7].x - (w / scale) * 0.18)
    center = follow ? center + (aim - center) * (1 - Math.exp(-dt * 7)) : aim
    const project = (x, y) => ({
      x: w * (cover ? (small ? 0.597 : 0.741) : 0.5) + (x - center) * scale,
      y: base - y * scale,
    })
    if (cover) {
      pads[0].w = 5.6
      if (pads[0].node) pads[0].node.position.x = 0
    }
    background.paint(w, h, center, t, cover)
    if (!renderer) {
      fallback(ctx, p, pads, project, scale, palette, done, t, cover)
      for (const { g, id, y } of coins)
        if (!bits.has(id)) {
          const pos = project(g.position.x, y)
          ctx.fillStyle = '#ffad22'
          ctx.save()
          ctx.translate(pos.x, pos.y)
          ctx.rotate(0.785)
          ctx.fillRect(-0.12 * scale, -0.12 * scale, 0.24 * scale, 0.24 * scale)
          ctx.restore()
        }
      return project
    }
    const pitch = 0.221
    const ox = project(0, 0).x
    cam.left = -ox / scale
    cam.right = (w - ox) / scale
    cam.top = (base / scale) * Math.cos(pitch)
    cam.bottom = ((base - h) / scale) * Math.cos(pitch)
    cam.position.set(0, Math.sin(pitch) * 40, Math.cos(pitch) * 40)
    cam.lookAt(0, 0, 0)
    cam.updateProjectionMatrix()
    hero(p, t, cover)
    for (const b of pads) b.node.position.y = b.y
    term.forEach((mark, i) => {
      mark.position.y = 2.21 + 0.103 * Math.cos(t * 4)
      mark.visible = i === done
    })
    if (!cover) gate.material.opacity = done === 2 ? 0.85 + 0.12 * Math.sin(t * 4) : 0.07
    for (const { g, y, id } of coins) {
      g.visible = !bits.has(id)
      g.rotation.y = t * 2 + id
      g.position.y = y + 0.071 * Math.sin(t * 4 + id)
    }
    for (const s of sparks) {
      const a = s.userData
      s.visible = a.t > 0
      if (!s.visible) continue
      a.t -= dt
      s.position.x += a.dx * dt
      s.position.y += a.dy * dt
      a.dy -= 11 * dt
      s.rotation.z += dt * 7
    }
    renderer.render(scene, cam)
    return project
  }
  return { start, draw, burst, coins: () => coins }
}
function fallback(c, p, pads, at, s, color, done, t, cover) {
  c.clearRect(0, 0, c.canvas.width, c.canvas.height)
  function rect(x, y, w, h, col) {
    const a = at(x, y)
    c.fillStyle = col
    c.fillRect(a.x, a.y, w * s, h * s)
  }
  for (const [i, b] of pads.entries()) {
    if (b.disabled) continue
    rect(b.x - b.w * 0.5, b.y, b.w, 0.82, '#152341')
    rect(b.x - b.w * 0.5, b.y, b.w, 0.09, color)
    for (let j = 0; j < b.w - 0.62; j += 0.6)
      rect(b.x - b.w * 0.5 + 0.19 + j, b.y - 0.25, 0.3, 0.32, '#425476')
    if ([2, 5].includes(i)) {
      rect(b.x - 0.45, b.y + 1.5, 0.9, 1.5, '#192942')
      rect(b.x - 0.38, b.y + 1.36, 0.76, 0.52, color)
    }
    if (i === 7) {
      const a = at(b.x, b.y + 1.25)
      c.strokeStyle = done === 2 ? color : '#47607e'
      c.lineWidth = 0.1 * s
      c.beginPath()
      c.arc(a.x, a.y, s * 1.21, 0, 7)
      c.stroke()
    }
  }
  const { x, y } = p
  rect(x - 0.38, y + 0.8, 0.76, 0.73, '#fe9128')
  rect(x - 0.63, y + 1.68, 1.26, 0.93, 'white')
  rect(x - 0.54, y + 1.59, 1.08, 0.68, '#0c1631')
  for (const j of [-1, 1]) {
    rect(x + j * 0.21 - 0.07, y + 1.36, 0.14, 0.24, '#49ffe6')
    rect(x + j * 0.236 - 0.154, y + 0.21, 0.31, 0.21, '#303c5e')
  }
  rect(x - 0.31, y + 1.94, 0.054, 0.32, 'white')
  rect(x - 0.355, y + 2, 0.14, 0.14, 'orange')
}
