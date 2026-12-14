import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { add, group, glow, batch, flat, model } from '../models.js'
import { texture } from '../models.js'
import { paths } from './course.js'
import { contains } from './physics.js'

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
  return (p, time, cover) => {
    const run = Math.hypot(p.vx, p.vz) / 7.6,
      air = p.on === null,
      bob = Math.sin(time * 3.32)
    root.rotation.y = cover ? -0.49 + Math.sin(time * 0.8) * 0.13 : p.face
    root.rotation.x = !air && run > 0.5 ? 0.1 : 0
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
    root.position.set(p.x, p.y, p.z)
    return root
  }
}

const blue = metal(0x195dec),
  tile = metal(0xffedc4),
  leaf = metal(0x04b886),
  lime = metal(0x89d53d),
  turf = metal(0x79d14b),
  mint = metal(0x1ed585),
  pink = metal(0xff577a),
  sunny = metal(0xffc024),
  wood = metal(0xba603c),
  cloud = metal(0xf5fbff),
  teal = metal(0x099ea7)
function oval(p, m, x, y, z, w, h = w, d = w) {
  const o = add(
    p,
    new T.Mesh(
      shape('ball', () => new T.SphereGeometry(1, 12, 8)),
      m,
    ),
    x,
    y,
    z,
  )
  o.scale.set(w, h, d)
  return o
}
function post(p, m, r, h, x, y, z, top = r) {
  return add(p, new T.Mesh(new T.CylinderGeometry(top, r, h, 20), m), x, y, z)
}
function sign(p, str, x, y, z, w, h, color = '#123668', bg = null) {
  const map = texture(
    (ctx, cw, ch) => {
      if (bg) {
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, cw, ch)
      }
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = color
      ctx.font = '1000 ' + Math.min(ch * 0.93, 860 / str.length) + 'px Arial'
      ctx.fillText(str, cw / 2, ch * 0.54, cw * 0.97)
    },
    640,
    Math.round((640 * h) / w),
  )
  map.anisotropy = 4
  const mat = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  add(p, new T.Mesh(new T.PlaneGeometry(w, h), mat), x, y, z)
}
function tree(p, x, z, s, color) {
  const a = group(p, x, 0, z)
  a.scale.setScalar(s)
  post(a, wood, 0.26, 2.65, 0, 1.32, 0, 0.16)
  post(a, wood, 0.115, 1.03, 0.32, 1.47, 0).rotation.z = -0.75
  oval(a, color, 0, 2.94, 0, 1.26, 1.85, 1.25)
  oval(a, color, 0.76, 2.54, 0.2, 0.93, 1.06, 0.96)
  oval(a, mint, -0.69, 2.47, 0.25, 0.81, 1.1, 0.83)
  for (let i = 0; i < 4; i++)
    oval(a, i % 2 ? sunny : orange, Math.sin(i * 2) * 0.84, 2.47 + i * 0.43, 1.08 - i * 0.06, 0.155)
  oval(a, leaf, 0, 0.04, 0, 1.15, 0.12, 0.86)
}
function bot(p, x, z, c) {
  const a = group(p, x, 0, z)
  a.rotation.y = x < 0 ? 0.65 : -0.65
  for (const s of [-1, 1]) {
    oval(a, shadow, 0.21 * s, 0.14, 0, 0.2, 0.14, 0.28)
    oval(a, white, 0.37 * s, 0.54, 0, 0.16, 0.23, 0.17)
  }
  oval(a, c, 0, 0.56, 0, 0.43, 0.44, 0.38)
  box(a, white, 1.03, 0.76, 0.79, 0, 1.12, 0, 0.25)
  box(a, glass, 0.94, 0.56, 0.37, 0, 1.12, 0.255, 0.18)
  for (const s of [-1, 1]) box(a, aqua, 0.088, 0.194, 0.04, s * 0.17, 1.12, 0.44, 0.02)
  post(a, c, 0.63, 0.1, 0, 1.5, 0)
  post(a, c, 0.35, 0.27, 0, 1.68, 0, 0.31)
}
const themes = [
  0x136be9, 0xd55c27, 0x7545d5, 0x0b9399, 0x344ee5, 0xd94722, 0x6458cf, 0xb13867, 0x10864d, 0x2456b1,
  0x922bbc, 0x127497, 0xde6422,
]
const snow = metal(0xeafcff),
  frost = metal(0x4fdaf8),
  blush = metal(0xff99bd),
  amethyst = metal(0x9869ff),
  peach = metal(0xff9f38),
  slate = metal(0x273866)
const environments = [
  [turf, leaf, lime, mint],
  [sand(), teal, mint, lime],
  [slate, amethyst, blue, frost],
  [turf, blush, pink, blush],
  [snow, frost, blue, teal],
  [slate, peach, red, orange],
  [snow, frost, blue, white],
  [sand(), peach, orange, lime],
  [turf, mint, lime, leaf],
  [slate, blue, teal, frost],
  [turf, blush, amethyst, pink],
  [sand(), mint, teal, leaf],
  [snow, teal, frost, blue],
]
function sand() {
  return metal(0xffc766)
}
function machine(a, zone, title, accent) {
  const dark = environments[zone][0] === slate
  for (const s of [-1, 1]) {
    const m = group(a, 3.6 * s, 0, 0)
    box(m, shadow, 2.52, 4.9, 2.88, 0, 2.46, 0, 0.38)
    box(m, accent, 2.67, 4.61, 2.79, 0, 2.43, 0, 0.3)
    box(m, black, 2.19, 3.46, 0.43, 0, 2.54, 1.32, 0.18)
    for (let j = 0; j < 6; j++) {
      box(m, dark ? aqua : neon, 0.2, 0.19, 0.1, -0.72, 1.29 + j * 0.5, 1.56, 0.04)
      box(m, steel, 1.16, 0.16, 0.14, 0.22, 1.29 + j * 0.5, 1.56, 0.07)
    }
    for (const y of [0.38, 4.66]) box(m, white, 2.8, 0.58, 3, 0, y, 0, 0.22)
    box(m, white, 0.25, 3.9, 2.21, -s * 1.27, 2.56, 0, 0.1)
    if (zone % 2) {
      post(m, steel, 0.11, 2.5, 0, 5.85, 0)
      oval(m, sunny, 0, 7.13, 0, 0.24)
      for (let j = 0; j < 3; j++) post(m, accent, 0.68 - j * 0.11, 0.25, 0, 5.39 + j * 0.37, 0)
    } else {
      const lock = group(m, 0, 5.4, 0)
      box(lock, white, 1.72, 1.72, 1.72, 0, 0.32, 0, 0.26)
      box(lock, accent, 1.4, 1.4, 0.21, 0, 0.32, 0.85, 0.1)
      sign(lock, '₿', 0, 0.32, 0.98, 1, 1.26, 'white')
    }
  }
  box(a, accent, 7.86, 1.51, 1.91, 0, 5.45, 0, 0.39)
  box(a, glass, 7.22, 1.34, 0.4, 0, 5.48, 0.83, 0.18)
  sign(a, title, 0, 5.48, 1.05, 6.7, 1.13, '#8dfffb')
  for (let j = 0; j < 5; j++) box(a, aqua, 0.5, 0.093, 0.6, (j - 2) * 0.8, 4.69, 0, 0.04)
}
function hall(p, zone, title, accent) {
  const a = group(p, 0, 0, -12)
  if (zone) return machine(a, zone, title, accent)
  for (const side of [-1, 1]) {
    const x = side * 3.6
    box(a, accent, 2.42, 4.8, 2, x, 2.38, 0, 0.2)
    for (let i = 0; i < 2; i++) {
      const dx = side * (2.78 + 1.65 * i)
      post(a, white, 0.405, 4.27, dx, 2.5, 1, 0.355)
      for (const y of [0.25, 4.56]) {
        box(a, white, 1.14, 0.5, 1.13, dx, y, 1, 0.085)
        post(a, sunny, 0.51, 0.12, dx, y === 0.25 ? 0.56 : 4.25, 1)
      }
    }
    box(a, cream, 0.28, 3.65, 0.18, x, 2.44, 1.01, 0.06)
    box(a, white, 3.1, 0.26, 3.12, x, 0.13, 0.26, 0.09)
    box(a, accent, 0.37, 3.7, 0.4, side * 2.21, 2, -0.81, 0.09)
    box(a, aqua, 0.09, 3.54, 0.09, side * 2.25, 2, -0.55)
  }
  box(a, accent, 10.61, 0.42, 3.86, 0, 4.85, 0.17, 0.18)
  box(a, white, 10.25, 1.33, 3.55, 0, 5.55, 0.16, 0.2)
  sign(a, title, 0, 5.54, 1.95, 7, 1.23)
  box(a, sunny, 10.59, 0.2, 3.75, 0, 6.19, 0.17, 0.075)
  {
    const roof = new T.Shape()
    roof.moveTo(-5.41, 0)
    roof.lineTo(0, 1.86)
    roof.lineTo(5.41, 0)
    roof.closePath()
    add(
      a,
      new T.Mesh(
        new T.ExtrudeGeometry(roof, { depth: 3.41, bevelSegments: 2, bevelThickness: 0.07, bevelSize: 0.07 }),
        accent,
      ),
      0,
      6.32,
      -1.55,
    )
    for (const side of [-1, 1])
      box(a, white, 5.94, 0.24, 3.9, side * 2.7, 7.26, 0.18, 0.12).rotation.z = -side * 0.33
    disk(a, orange, 1.02, 0.32, 0, 7.24, 2.12)
    disk(a, sunny, 0.91, 0.18, 0, 7.24, 2.29)
    hoop(a, cream, 0.87, 0.061, 0, 7.24, 2.39)
    sign(a, '$', 0, 7.24, 2.43, 1.24, 1.52, '#fff7ce')
  }
}
function platform(a, p, accent, ground) {
  const { w, d, kind } = p
  const big = ['start', 'stop', 'end'].includes(kind)
  const h = big ? 2 : 1
  box(a, shadow, w - 0.65, h + 0.38, d - 0.65, 0, -h * 0.66 - 0.41, 0, 0.49)
  box(a, accent, w - 0.18, h, d - 0.18, 0, -h * 0.6 - 0.19, 0, 0.43)
  box(a, white, w, h * 0.57, d, 0, -h * 0.45, 0, 0.31)
  box(a, big ? ground : kind === 'fork' ? sunny : white, w + 0.025, 0.4, d + 0.025, 0, -0.2, 0, 0.17)
  if (big) box(a, leaf, w + 0.01, 0.17, d + 0.01, 0, -0.401, 0, 0.08)
  else {
    box(a, accent, w - 0.46, 0.035, d - 0.47, 0, 0.013, 0, 0.017)
    box(a, kind === 'fork' ? sunny : tile, w - 0.68, 0.035, d - 0.69, 0, 0.035, 0, 0.017)
    for (let s of [-1, 1])
      box(a, kind === 'fork' ? white : accent, 1.08, 0.024, 0.27, s * 0.39, 0.064, 0, 0.01).rotation.y =
        -s * 0.61
  }
  for (const s of [-1, 1])
    for (let i = -1; i < 2; i++)
      box(a, aqua, w * 0.15, 0.12, 0.03, i * w * 0.235, -h - 0.12, s * (d / 2 - 0.08))
}
function garden(a, p, rand, zone, accent) {
  const { w, d, kind } = p
  const [ground, ...colors] = environments[zone]
  const cyber = ground === slate
  for (let s of [-1, 1]) {
    for (let j = 0; j < (kind === 'start' ? 4 : 2); j++) {
      const tx = (w / 2 - 1.44 - rand() * 0.65) * s,
        tz = d / 2 - 1.75 - j * 5.86,
        c = colors[(j + (s + 1) / 2) % 3]
      const h = 0.67 + rand() * 0.65
      if (cyber) {
        for (let k = -1; k <= 1; k++) {
          const crystal = group(a, tx + k * 0.61, 0, tz)
          crystal.rotation.z = -k * 0.27
          const height = h * (k ? 2.7 : 4.35)
          post(crystal, c, k ? 0.46 : 0.72, height, 0, height / 2, 0, k ? 0.39 : 0.61)
          post(crystal, k ? c : colors[2], k ? 0.4 : 0.62, 1.3, 0, height + 0.64, 0, 0)
          post(crystal, aqua, k ? 0.44 : 0.7, 0.08, 0, height * 0.53, 0)
        }
      } else if (ground === snow) {
        post(a, wood, 0.25, 1.55, tx, 0.7, tz)
        for (let k = 0; k < 3; k++) {
          post(a, c, 1.55 - k * 0.26, h * 2.8, tx, 1.5 + h * k, tz, 0)
          post(a, snow, 1.06 - k * 0.18, h * 2, tx, 2 + h * k, tz, 0)
        }
      } else tree(a, tx, tz, h, c)
    }
    for (let j = 0; j < 19; j++) {
      const z = (rand() - 0.5) * (d - 1.2),
        x = (w / 2 - rand() * 2.43 - 0.56) * s
      oval(a, colors[j % 3], x, 0.16, z, 0.49, 0.28 + rand() * 0.5, 0.51)
    }
    for (let j = 0; j < (cyber ? 0 : 27); j++) {
      const z = (rand() - 0.5) * (d - 1),
        x = (2.98 + rand() * (w / 2 - 4)) * s
      for (const k of [-1, 1]) post(a, leaf, 0.081, 0.32, x + 0.066 * k, 0.132, z, 0).rotation.z = -k * 0.42
      if (j % 2) {
        post(a, leaf, 0.035, 0.41, x, 0.2, z)
        const petal = [white, sunny, pink][j % 3]
        for (let i = 0; i < 5; i++)
          oval(a, petal, x + Math.sin(i * 1.257) * 0.105, 0.45 + Math.cos(i * 1.257) * 0.105, z, 0.085)
        oval(a, sunny, x, 0.45, z + 0.05, 0.073)
      }
    }
    if (kind === 'start') {
      for (const z of [-9.8, -2.1, 5.5]) {
        const x = 5.61 * s
        post(a, white, 0.116, 3.3, x, 1.65, z)
        oval(a, sunny, x, 3.46, z, 0.185)
        box(a, accent, 1.07, 1.86, 0.083, x + s * 0.59, 2.32, z, 0.04)
        box(a, sunny, 1.065, 0.15, 0.09, x + s * 0.59, 1.56, z)
        sign(a, zone ? '₿' : '$', x + s * 0.59, 2.44, z + 0.055, 0.8, 0.92, 'white')
      }
    }
  }
  if (kind === 'start') {
    for (let i = 0; i < 14; i++) {
      const z = 10.5 - 1.57 * i
      box(a, cyber ? steel : ground === snow ? frost : tile, 4.21, 0.13, 1.53, 0, -0.04, z, 0.063)
      for (const s of [-1, 1]) box(a, cyber ? aqua : white, 0.28, 0.17, 1.53, 2.3 * s, 0, z, 0.064)
    }
    bot(a, -3.21, -1.63, accent)
    bot(a, 3.22, -3.6, orange)
  }
}
function entrance(a, zone, accent) {
  hall(
    a,
    zone,
    zone === 0
      ? 'B A N K'
      : [
          '',
          'SHA-256',
          'SIGNATURES',
          'WALLET',
          'TRANSACTIONS',
          'MINING',
          'CONSENSUS',
          'SUBSIDY',
          'MERKLE TREE',
          'NETWORK',
          'SCRIPT',
          'LIGHTNING',
          'SECURITY',
        ][zone],
    accent,
  )
}
function backdrop(scene, random) {
  const sky = new T.Mesh(
    new T.SphereGeometry(224, 32, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { night: { value: 0 } },
      vertexShader:
        'varying float h; void main(){ h=position.y/224.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying float h;uniform float night;
    void main(){
      gl_FragColor=vec4(mix(vec3(.68,.93,1.),vec3(.015,.272,.96),smoothstep(-.23,.48,h)),1.);
      gl_FragColor.rgb=mix(gl_FragColor.rgb, mix(vec3(.21,.09,.56),vec3(.007,.012,.11),smoothstep(-.13,.36,h)),night);
      #include <colorspace_fragment>
    }`,
    }),
  )
  scene.add(sky)
  const sea = add(scene, new T.Mesh(new T.PlaneGeometry(300, 300), flat(0x49d9ed)), 0, -7, -24)
  sea.rotation.x = -pi / 2
  const land = group(scene)
  const spinners = []
  for (let i = 0; i < 36; i++) {
    const angle = i * 2.4,
      r = 43 + 33 * random()
    const x = r * Math.cos(angle),
      z = r * Math.sin(angle) - 26
    const puff = group(land, x, 1 + random() * 16, z)
    for (let k = -2; k <= 2; k++)
      oval(puff, cloud, k * 3.6, 0, 0, 4.5, 1.4 + (3 - Math.abs(k)) * random() * 1.55, 4)
  }
  for (let i = 0; i < 23; i++) {
    const x = (i % 2 ? -1 : 1) * (21 + random() * 21),
      z = 22 - i * 4.55,
      y = random() * 10 - 4
    const b = group(land, x, y, z)
    post(b, blue, 2.6, 3, 0, -1.99, 0, 4.25)
    post(b, white, 4.22, 0.86, 0, -0.59, 0, 4.5)
    post(b, mint, 4.58, 0.48, 0, -0.08, 0)
    for (let j = 0; j < 3; j++) tree(b, Math.cos(j * 2) * 2.7, Math.sin(j * 2) * 2.7, random() + 0.48, leaf)
    if (i % 3 === 1) {
      for (let j = -1; j <= 1; j++) {
        const height = 5 + 4 * random()
        box(b, cloud, 2.25, height, 2.2, j * 1.92, height / 2, j, 0.83)
        for (let k = 0; k < 4; k++) box(b, teal, 1.48, 0.42, 0.1, j * 1.92, height - 1.25 - k * 0.89, j + 1.1)
      }
    } else {
      post(b, white, 0.52, 7.9, 0, 4, 0, 0.22)
      const rot = group(scene, x, y + 7.86, z + 0.42)
      for (let k = 0; k < 3; k++) {
        const blade = group(rot)
        blade.rotation.z = (k * 2 * pi) / 3
        box(blade, white, 0.52, 3.82, 0.22, 0, 2, 0, 0.105)
        box(blade, orange, 0.54, 0.55, 0.24, 0, 3.57, 0, 0.11)
      }
      oval(rot, orange, 0, 0, 0.18, 0.5)
      batch(rot)
      spinners.push(rot)
    }
  }
  for (let i = 0; i < 370; i++) {
    box(
      land,
      cloud,
      0.2 + random() * 2,
      0.025,
      0.14,
      (random() - 0.5) * 95,
      -6.97,
      (random() - 0.5) * 140 - 24,
    )
  }
  batch(land)
  return (time, cam, night) => {
    sky.material.uniforms.night.value = night ? 1 : 0
    sea.material.color.set(night ? 0x4640a2 : 0x49d9ed)
    sky.position.copy(cam.position)
    for (const r of spinners) r.rotation.z = time * 0.56 + r.position.x
  }
}
function coin() {
  const a = new T.Group()
  disk(a, orange, 0.345, 0.131, 0, 0, 0)
  disk(a, sunny, 0.31, 0.147, 0, 0, 0)
  for (const s of [-1, 1]) {
    hoop(a, neon, 0.295, 0.023, 0, 0, s * 0.074)
    box(a, neon, 0.19, 0.19, 0.02, 0, 0, s * 0.081).rotation.z = pi / 4
  }
  batch(a)
  return a
}
export function scene(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const stage = new T.Scene(),
    cam = new T.PerspectiveCamera(52, 1, 0.09, 275)
  stage.fog = new T.FogExp2(0xb4ecff, 0.021)
  const sun = add(stage, new T.DirectionalLight(0xfff6dc, 2.08), 9, 19, 8)
  stage.add(sun.target)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -19, right: 19, bottom: -19, top: 19, near: 0.1, far: 58 })
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.normalBias = 0.028
  sun.shadow.bias = -0.00016
  stage.add(new T.HemisphereLight(0xfffbff, 0xd5e2ff, 1.86))
  const move = courier(stage)
  const hero = move({ x: 0, y: 0, z: 0, vx: 0, vz: 0, on: true }, 0, true)
  hero.traverse((o) => {
    if (o.isMesh) o.castShadow = true
  })
  const shade = add(
    stage,
    new T.Mesh(
      new T.CircleGeometry(0.58, 36),
      new T.MeshBasicMaterial({ color: 0x233d63, transparent: true, opacity: 0.31 }),
    ),
  )
  shade.rotation.x = -pi / 2
  let seed = 734
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const sky = backdrop(stage, random)
  const token = coin()
  const view = { yaw: 0, pitch: 0.295 }
  const flecks = Array.from({ length: 36 }, (_, i) => {
    const mesh = box(stage, [neon, sunny, aqua, white][i % 4], 0.104, 0.104, 0.104, 0, 0, 0)
    mesh.visible = false
    return { mesh, start: -1 }
  })
  let cursor = 0
  function burst(pos, t, n = 10) {
    for (let i = 0; i < n; i++) {
      const o = flecks[cursor++ % flecks.length]
      const angle = (i / n) * pi * 2
      Object.assign(o, {
        start: t,
        x: pos.x,
        y: pos.y,
        z: pos.z,
        dx: Math.cos(angle) * 2.2,
        dz: Math.sin(angle) * 2.2,
        dy: random() * 3 + 1.7,
      })
    }
  }
  let level,
    world,
    parts,
    ring,
    stations,
    coins,
    focusY = 0,
    gate,
    displays = [],
    arch,
    night,
    accent
  const size = () => {
    const { clientWidth: w, clientHeight: h } = canvas
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65))
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    cam.fov = cam.aspect < 0.85 ? 65 : 55
    cam.updateProjectionMatrix()
  }
  new ResizeObserver(size).observe(canvas)
  size()
  function load(zone, layout) {
    world = layout
    seed = 700 + zone
    if (level) {
      stage.remove(level)
      level.traverse((o) => {
        if (o.isMesh && !o.userData.shared) {
          o.geometry.dispose()
          if (o.material.map && o.material.transparent) {
            o.material.map.dispose()
            o.material.dispose()
          }
        }
      })
    }
    level = group(stage)
    accent?.dispose()
    accent = metal(themes[zone])
    const ground = environments[zone][0]
    night = ground === slate
    stage.fog.color.set(night ? 0x6153c0 : 0xb4ecff)
    stage.fog.density = night ? 0.038 : 0.021
    arch = group(level)
    entrance(arch, zone, accent)
    batch(arch)
    arch.traverse((o) => {
      if (o.isMesh) o.castShadow = o.receiveShadow = true
    })
    parts = world.pads.map((p, i) => {
      const a = group(level, p.x, p.y, p.z)
      platform(a, p, accent, ground)
      if (['start', 'stop', 'end'].includes(p.kind)) garden(a, p, random, zone, accent)
      if (zone && (i === 1 || i === 2)) {
        const board = group(a, 0, 0.09, 1.09)
        board.rotation.x = -pi / 2
        sign(board, paths[zone][i - 1][0], 0, 0, 0, 3.6, 0.94)
        const light = hoop(a, aqua, 1.53, 0.062, 0, 0.11, 0)
        light.rotation.x = pi / 2
      }
      batch(a)
      a.traverse((o) => {
        if (o.isMesh) o.castShadow = o.receiveShadow = true
      })
      return a
    })
    displays = []
    for (const s of [-1, 1]) {
      const { x, y, z } = world.stop
      const a = group(level, x + s * 3.72, y, z - 0.8)
      a.rotation.y = -s * 0.55
      if (!zone) {
        post(a, accent, 1.08, 0.32, 0, 0.16, 0)
        box(a, white, 0.65, 1, 0.65, 0, 0.74, 0, 0.16)
        box(a, white, 2.95, 2.16, 0.78, 0, 2, 0, 0.28)
        box(a, black, 2.71, 1.89, 0.32, 0, 2, 0.32, 0.16)
        sign(a, s === -1 ? 'Node A' : 'Node B', 0, 2.26, 0.5, 2.31, 0.54, '#8fffea')
        sign(a, s === -1 ? 'Bob  $70' : 'Carol  $70', 0, 1.64, 0.5, 2.33, 0.5, 'white')
        batch(a)
      } else {
        const obj = model(a, [0, 5, 6, 1, 2, 4, 5, 0, 5, 3, 6, 2, 6][zone])
        obj.base.scale.setScalar(1.35)
        displays.push(obj.body)
      }
    }
    stations = [world.first, world.last].map((o) => {
      const a = group(level, o.x, o.y + 0.11, o.z)
      post(a, blue, 1.54, 0.083, 0, -0.046, 0)
      hoop(a, neon, 1.44, 0.069, 0, 0.018, 0).rotation.x = pi / 2
      hoop(a, aqua, 1.23, 0.045, 0, 0.018, 0).rotation.x = pi / 2
      return a
    })
    gate = group(level, world.end.x, world.end.y, world.end.z)
    hoop(gate, accent, 2.32, 0.36, 0, 2.04, 0)
    hoop(gate, white, 2.12, 0.16, 0, 2.04, 0.22)
    ring = hoop(gate, aqua, 1.97, 0.083, 0, 2.04, 0.29)
    for (let i = 0; i < 12; i++) {
      const a = group(gate, 0, 2, 0)
      a.rotation.z = (i * pi) / 6
      box(a, sunny, 0.36, 0.21, 0.32, 0, 2.39, 0.31, 0.061)
    }
    coins = []
    function place(a, x, y, z) {
      const c = token.clone()
      c.traverse((o) => (o.userData.shared = true))
      add(a, c, x, y, z)
      coins.push({ c, y })
    }
    for (const z of [-3.2, -5.15, -7.1, -14.84])
      place(level, z === -14.84 ? 0 : -0.88 + (z + 3.2) * -0.43, 0.79, z)
    world.pads.forEach((p, i) => {
      if (['bridge', 'tile', 'ledge'].includes(p.kind)) place(parts[i], 0, 1, 0)
    })
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) place(parts[0], s * 4.17, 1, 6.7 - j * 2.75)
    view.yaw = 0
    view.pitch = 0.295
    focusY = 0
    return coins.length
  }
  const point = new T.Vector3()
  function project(pos, h) {
    point.set(pos.x, pos.y + h, pos.z).project(cam)
    return {
      x: (point.x + 1) * 0.5 * canvas.clientWidth,
      y: (1 - point.y) * 0.5 * canvas.clientHeight,
      behind: point.z > 1,
    }
  }
  function draw(p, t, dt, phase, waiting, collected, earn) {
    move(p, t, waiting)
    focusY += (p.y - focusY) * (1 - Math.exp(-dt * 6))
    const r = cam.aspect < 0.85 ? 9.15 : 8.35
    const pitch = view.pitch + (phase === 0 && cam.aspect > 0.85 ? -0.085 : phase >= 1 ? 0.165 : 0)
    cam.position.set(
      p.x + Math.sin(view.yaw) * Math.cos(pitch) * r,
      focusY + 2.07 + Math.sin(pitch) * r,
      p.z + Math.cos(view.yaw) * Math.cos(pitch) * r,
    )
    // Hide only the gate if it is between the camera and Pip.
    const along = (-12 - p.z) / (cam.position.z - p.z)
    const crossingX = p.x + (cam.position.x - p.x) * along
    arch.visible = !(
      along > 0 &&
      along < 1.32 &&
      Math.abs(crossingX) < 6 &&
      (Math.abs(crossingX) > 1.65 || cam.position.y > 3.95 || p.y > 1)
    )
    cam.lookAt(p.x, focusY + 2.07, p.z)
    cam.updateMatrixWorld()
    sun.target.position.set(p.x, 0, p.z - 4)
    sun.position.set(p.x + 10, 21, p.z + 4)
    sky(t, cam, night)
    const ground = world.pads.find((o) => contains(o, p, 0) && o.y <= p.y + 0.1)
    shade.visible = !!ground
    if (ground) shade.position.set(p.x, ground.y + 0.1, p.z)
    parts.forEach((a, i) => {
      a.position.x = world.pads[i].x
    })

    stations.forEach((s, i) => (s.visible = i === phase))
    displays.forEach((o) => (o.rotation.y = Math.sin(t * 0.69) * 0.43))
    ring.scale.setScalar(0.96 + 0.04 * Math.sin(t * 3))
    ring.visible = phase === 3
    coins.forEach(({ c, y }, i) => {
      c.visible = !collected.includes(i)
      if (!c.visible) return
      c.rotation.y = 0.9 * Math.sin(t * 2.1 + i * 0.63)
      c.position.y = y + 0.096 * Math.sin(t * 3 + i)
      c.getWorldPosition(point)
      if (Math.hypot(p.x - point.x, p.y + 0.9 - point.y, p.z - point.z) < 1.09) {
        earn(i)
        burst(point, t)
      }
    })
    for (const f of flecks) {
      const age = t - f.start
      f.mesh.visible = age >= 0 && age < 0.54
      if (!f.mesh.visible) continue
      f.mesh.position.set(f.x + age * f.dx, f.y + age * (f.dy - age * 7), f.z + age * f.dz)
      f.mesh.scale.setScalar(1 - age / 0.54)
      f.mesh.rotation.set(age * 13, age * 5, age * 8)
    }
    renderer.render(stage, cam)
  }
  return { view, load, draw, project, burst }
}
