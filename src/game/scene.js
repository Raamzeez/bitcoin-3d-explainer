import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { add, group, glow, batch, flat } from '../models.js'
import { texture } from '../models.js'
import { beats } from './course.js'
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
    root.rotation.y = cover ? -0.49 + Math.sin(time * 0.8) * 0.13 : p.face + (p.spin * 2 * pi) / 0.39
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

const jade = metal(0x039080),
  coral = metal(0xff6f54),
  blossom = metal(0xff92ab),
  navy = metal(0x15305b),
  lilac = metal(0xb7a4ff),
  purple = metal(0x6733aa),
  ice = metal(0x9becff),
  sand = metal(0xffce81),
  bronze = metal(0xa54f28),
  water = flat(0x58e4fa),
  foam = flat(0xedffff),
  beam = flat(0xff526d),
  led = flat(0x30fada)
const styles = [
  [turf, jade, blossom],
  [ice, blue, teal],
  [navy, purple, lilac],
  [turf, leaf, orange],
  [sand, coral, red],
  [steel, bronze, orange],
  [white, blue, ice],
  [cream, coral, metal(0xff986a)],
  [mint, teal, lilac],
  [navy, blue, pink],
  [lilac, purple, ice],
  [ice, teal, sunny],
  [turf, jade, blossom],
  [steel, blue, orange],
]

const sides = [-1, 1]
function crown(a, x, z, m, s = 1) {
  const o = group(a, x, 0, z)
  o.scale.setScalar(s)
  post(o, wood, 0.25, 2.65, 0, 1.3, 0, 0.15)
  for (const side of sides) post(o, wood, 0.13, 1.48, side * 0.41, 1.89, 0).rotation.z = -side * 0.73
  for (let j = 0; j < 6; j++)
    oval(o, m, Math.sin(j * 2.5) * 1.07, 2.45 + j * 0.27, Math.cos(j * 2.5) * 0.75, 1.22, 1.15, 1.19)
  oval(o, leaf, 0, 0, 0, 1.12, 0.14, 0.84)
}
function grass(a, p, rng, color) {
  for (const s of sides) {
    for (let i = 0; i < Math.floor(p.d * 1.7); i++) {
      const x = (p.w / 2 - 0.6 - rng() * 3.5) * s,
        z = (rng() - 0.5) * (p.d - 1.2)
      if (i % 3 === 0) oval(a, i % 2 ? mint : lime, x, 0.12, z, 0.5, 0.45, 0.54)
      else {
        for (const f of sides) post(a, leaf, 0.095, 0.4, x + f * 0.095, 0.14, z, 0).rotation.z = -f * 0.58
        if (i % 2 === 0) {
          for (let k = 0; k < 5; k++)
            oval(
              a,
              [white, sunny, pink][i % 3],
              x + 0.127 * Math.sin(k * 1.257),
              0.42 + 0.127 * Math.cos(k * 1.257),
              z,
              0.099,
            )
          oval(a, sunny, x, 0.42, z + 0.08, 0.09)
        }
      }
    }
    for (let i = 0; i < Math.floor(p.d / 7); i++)
      crown(a, (p.w / 2 - 1.53 - rng()) * s, -p.d / 2 + 3 + i * 6.8, color, 0.85 + rng() * 0.37)
  }
}
function tower(a, x, y, z, h, c) {
  const p = group(a, x, y, z)
  box(p, white, 3.7, h, 3.7, 0, h / 2, 0, 0.35)
  for (const side of sides) box(p, c, 0.43, h - 0.5, 3.73, side * 1.33, h / 2, 0, 0.16)
  for (let i = 1; i < h - 0.95; i += 1.36) {
    box(p, navy, 1.49, 0.83, 0.13, 0, i, 1.86, 0.064)
    box(p, cream, 0.084, 0.85, 0.1, 0, i, 1.93)
    box(p, cream, 1.9, 0.17, 0.36, 0, i - 0.52, 1.88, 0.055)
  }
  box(p, c, 4.27, 0.47, 4.27, 0, h, 0, 0.17)
  box(p, cream, 4.06, 0.22, 4.06, 0, h + 0.28, 0, 0.09)
  post(p, c, 2.21, 2.1, 0, h + 1.32, 0, 0.54)
  post(p, sunny, 0.073, 1.77, 0, h + 2.98, 0)
  oval(p, sunny, 0, h + 3.8, 0, 0.27)
}
function bank(a) {
  for (const s of sides) {
    tower(a, 8.4 * s, 0, -12.1, 6.5, jade)
    const x = 5.69 * s
    post(a, white, 0.51, 5.7, x, 2.85, -12, 0.4)
    for (const y of [0.4, 4.55]) post(a, sunny, 0.7, 0.32, x, y, -12)
    for (let j = 0; j < 3; j++)
      box(a, white, 1.9 - j * 0.27, 0.24, 2 - j * 0.2, x, 0.1 + 0.23 * j, -12, 0.066)
    for (let j = -1; j <= 1; j++) box(a, cream, 0.088, 3.4, 0.17, x + j * 0.22, 2.54, -11.55, 0.04)
    box(a, jade, 1.74, 2.54, 0.13, x, 3.09, -11.22, 0.062)
    box(a, sunny, 1.76, 0.12, 0.16, x, 1.98, -11.22)
    sign(a, '$', x, 3.19, -11.12, 1.15, 1.5, '#fff3ca')
  }
  box(a, jade, 13.85, 3.66, 1.27, 0, 5.74, -12, 0.49)
  box(a, sunny, 12.93, 3.58, 0.64, 0, 5.72, -11.44, 0.31)
  box(a, navy, 12.56, 3.25, 0.39, 0, 5.72, -11.21, 0.195)
  for (let i = -6; i <= 6; i++) oval(a, neon, i * 0.94, 4.045, -11.18, 0.068)
  for (const s of sides)
    for (let i = 0; i < 3; i++)
      box(a, cream, 2.6 - 0.41 * i, 0.19, 0.52, s * (3.29 + i * 0.19), 7.6 + i * 0.25, -11.98, 0.085)
  box(a, white, 4.94, 1.12, 0.69, 0, 7.92, -11.88, 0.29)
  sign(a, 'B A N K', 0, 7.94, -11.52, 3.94, 0.99)
}
function scoreboard(stage) {
  const board = group(stage)
  const map = texture(() => {}, 1280, 320)
  map.anisotropy = 4
  const ctx = map.image.getContext('2d')
  const screen = add(
    board,
    new T.Mesh(new T.PlaneGeometry(12.18, 3.045), new T.MeshBasicMaterial({ map })),
    0,
    5.74,
    -10.98,
  )
  let prev = -1
  return (amount) => {
    amount = Math.round(amount)
    if (amount === prev) return
    prev = amount
    ctx.fillStyle = '#102748'
    ctx.fillRect(0, 0, 1280, 320)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (let i = 0; i < 3; i++) {
      const x = 220 + i * 420
      ctx.fillStyle = '#203f64'
      ctx.beginPath()
      ctx.roundRect(x - 198, 14, 396, 292, 28)
      ctx.fill()
      ctx.font = '800 59px Arial'
      ctx.fillStyle = ['#ffba72', '#7afbe7', '#e2e9ff'][i]
      ctx.fillText(['ALICE', 'BOB', 'TOTAL'][i], x, 84)
      ctx.fillStyle = 'white'
      ctx.font = '900 127px Arial'
      ctx.fillText('$' + [100 - amount, 20 + amount, 120][i], x, 218)
      ctx.fillStyle = '#0c234839'
      ctx.fillRect(x - 193, 212, 386, 5)
    }
    map.needsUpdate = true
  }
}
function balloon(parent, x, y, z, c) {
  const b = group(parent, x, y, z)
  oval(b, c, 0, 0, 0, 2.44, 3.1, 2.44)
  for (let i = 0; i < 6; i++)
    oval(b, cream, 1.66 * Math.sin((i * pi) / 3), 0, 1.66 * Math.cos((i * pi) / 3), 0.81, 2.82, 0.81)
  post(b, c, 0.55, 0.9, 0, -2.9, 0, 0.93)
  post(b, wood, 0.62, 0.84, 0, -4.42, 0, 0.78)
  for (const s of sides) post(b, steel, 0.05, 1.4, s * 0.55, -3.7, 0)
}
function backdrop(scene, rng) {
  const uniforms = { night: { value: 0 }, day: { value: new T.Color(0x4098ff) } }
  const sky = add(
    scene,
    new T.Mesh(
      new T.SphereGeometry(217, 32, 24),
      new T.ShaderMaterial({
        uniforms,
        side: T.BackSide,
        depthWrite: false,
        vertexShader:
          'varying vec3 v; void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec3 v;uniform float night;uniform vec3 day;
    void main(){
     vec3 sky=mix(vec3(1.,.86,.65),mix(vec3(.44,.84,1.),day,smoothstep(.0,.52,v.y)),smoothstep(-.19,.10,v.y));
     vec3 dark=mix(vec3(.53,.19,.5),vec3(.013,.015,.104),smoothstep(-.2,.32,v.y));
     float sun=max(0.,dot(normalize(v),normalize(vec3(.59,.32,-1.))));
     gl_FragColor=vec4(mix(sky,dark,night)+vec3(1.,.79,.43)*(pow(sun,38.)*.42+pow(sun,540.)),1.);
     #include <colorspace_fragment>
    }`,
      }),
    ),
  )
  const horizon = group(scene)
  for (let i = 0; i < 60; i++) {
    const angle = i * 2.4,
      r = 80 + rng() * 44,
      x = r * Math.cos(angle),
      z = r * Math.sin(angle)
    const h = 2 + rng() * 19
    post(horizon, i % 2 ? teal : blue, 12, h + 25, x, (h - 25) / 2, z, 4.5)
    oval(horizon, ice, x, h, z, 4.75, 3, 4.75)
    const y = rng() * 32 - 8
    for (let j = -2; j <= 2; j++)
      oval(horizon, cloud, x + j * 3.6, y, z, 5.1, 1.7 + (3 - Math.abs(j)) * rng() * 1.7, 4)
  }
  batch(horizon)
  const sea = add(scene, new T.Mesh(new T.PlaneGeometry(400, 400), flat(0x3fceec)), 0, -16, 0)
  sea.rotation.x = -pi / 2
  const floaters = []
  for (let i = 0; i < 9; i++) {
    const b = group(scene)
    balloon(b, 0, 0, 0, [coral, jade, blue, sunny][i % 4])
    batch(b)
    floaters.push(b)
  }
  const islands = []
  for (let i = 0; i < 16; i++) {
    const land = group(scene),
      h = rng() * 7
    post(land, navy, 2.4, 13, 0, -8, 0, 6.1)
    post(land, wood, 5.79, 1.66, 0, -1.3, 0, 6.38)
    post(land, turf, 6.46, 0.62, 0, -0.26, 0)
    if (i % 4 === 0) {
      for (let j = -1; j <= 1; j++) tower(land, j * 3.66, 0, -j, 6 + rng() * 9, j ? teal : blue)
    } else if (i % 4 === 1) {
      for (let j = 0; j < 4; j++) crown(land, Math.sin(j * 2) * 3, Math.cos(j * 2) * 3, blossom, 1.45)
      hoop(land, cream, 5.7, 0.38, 0, 4, 0)
      hoop(land, jade, 6.27, 0.17, 0, 4, 0)
    } else {
      for (let j = 0; j < 5; j++)
        tree(land, Math.sin(j * 2.42) * 4, Math.cos(j * 2.42) * 4, 1 + rng(), j % 2 ? mint : leaf)
      post(land, white, 0.88, 9, 0, 4.5, 0, 0.48)
      oval(land, coral, 0, 9, 0, 0.68)
    }
    const rotor = group(land, 0, 9, 0.6)
    if (i % 4 >= 2) {
      for (let j = 0; j < 3; j++) {
        const b = group(rotor)
        b.rotation.z = (j * pi * 2) / 3
        box(b, white, 0.69, 4.94, 0.31, 0, 2.66, 0, 0.13)
        box(b, coral, 0.7, 0.72, 0.34, 0, 4.66, 0, 0.11)
      }
    }
    land.remove(rotor)
    box(land, water, 2.51, 23, 0.66, 0, -11.43, 6.1)
    for (const s of sides) box(land, foam, 0.13, 22, 0.77, s * 1.23, -11, 6.15)
    batch(land)
    if (rotor.children.length) {
      land.add(rotor)
      batch(rotor)
    }
    const spray = group(land, 0, 0, 6.51)
    for (let j = 0; j < 24; j++)
      box(spray, foam, 0.06, 0.42 + rng() * 1.2, 0.03, rng() * 2.25 - 1.16, -j * 0.9, 0)
    batch(spray)
    land.rotation.y = i % 2 ? -0.86 : 0.86
    land.position.x = (i % 2 ? 1 : -1) * (29 + rng() * 16)
    land.position.y = h - 3
    islands.push({ land, rotor, spray })
  }
  const skyColors = [
    0x4098ff, 0x2fc5f4, 0x7477ed, 0xf8a854, 0xff9460, 0xff6350, 0x48adff, 0xffb661, 0x23c1b0, 0x8444d5,
    0xbd8af8, 0x42acff, 0xffbb70, 0x5e65aa,
  ].map((v) => new T.Color(v))
  const fog = new T.Color()
  let dusk = 0
  return (p, t, ch, dt) => {
    dusk += (([3, 6, 10, 14].includes(ch) ? 1 : 0) - dusk) * Math.min(1, dt * 0.65)
    uniforms.night.value = dusk
    uniforms.day.value.lerp(skyColors[ch - 1], Math.min(1, dt * 0.75))
    scene.fog.color.set(0xbceefe).lerp(fog.set(0x573989), dusk)
    sea.material.color.set(0x3fceec).lerp(fog.set(0x3c2262), dusk)
    sky.position.copy(p)
    horizon.position.z = p.z
    sea.position.z = p.z
    floaters.forEach((b, i) => {
      b.position.set(
        (i % 2 ? -1 : 1) * (17 + i * 3) + 2 * Math.cos(t * 0.21 + i),
        9 + (i % 3) * 3 + Math.sin(i + t * 0.52),
        p.z - 22 - i * 5,
      )
      b.rotation.y = t * 0.09
    })
    islands.forEach(({ land, rotor, spray }, i) => {
      land.position.z = i * 13 - 25 + Math.round((p.z - 34 - i * 13 + 25) / 208) * 208
      rotor.rotation.z = t * 0.72 + i
      spray.position.y = -((t * 6 + i) % 2.7)
      land.visible = Math.abs(land.position.z - p.z) < 90
    })
  }
}
// Regional machinery sits beside the playable route. All the moving subparts
// are batched separately, so the scenery never alters collision bounds.
function landmark(a, p, ch) {
  const [, color, accent] = styles[ch - 1]
  const beat = beats[p.id],
    page = beat.page
  const movable = []
  const at = (x, y, z, fn) => {
    const m = group(a, x, y, z)
    movable.push({ m, fn, origin: m.position.clone() })
    return m
  }
  const pillar = (x, y, z, c, h = 4) => {
    post(a, navy, 1.7, h, x, y - h / 2, z, 1.85)
    post(a, c, 1.97, 0.37, x, y, z)
    post(a, white, 1.93, 0.18, x, y - 0.33, z)
  }
  if (p.kind === 'choice' || p.kind === 'home' || !p.target) return movable
  const offset = p.w / 2 + 1.72
  for (const s of sides) {
    const x = s * offset,
      z = s * 1.45
    if (ch === 1 || ch === 10) {
      pillar(x, 0, z, color)
      const screen = group(a, x, 2.18, z)
      screen.rotation.y = -s * 0.48
      post(screen, navy, 0.4, 2, 0, -1.35, 0)
      box(screen, white, 3.54, 2.77, 0.98, 0, 0, 0, 0.29)
      box(screen, black, 3.27, 2.49, 0.56, 0, 0, 0.3, 0.27)
      const name = page === 3 ? (s < 0 ? 'ALICE' : 'BOB') : s < 0 ? 'NODE A' : 'NODE B'
      sign(screen, name, 0, 0.58, 0.605, 2.6, 0.64, '#77ffe5')
      sign(
        screen,
        page === 3
          ? s < 0
            ? '$70'
            : '$50'
          : page === 4
            ? s < 0
              ? 'Bob first'
              : 'Carol first'
            : s < 0
              ? 'mempool'
              : 'validate',
        0,
        -0.36,
        0.61,
        2.85,
        0.91,
        '#ffda74',
      )
      const r = at(x, 4.48, z, (o, k) => (o.rotation.y = k * 2))
      hoop(r, sunny, 0.59, 0.085, 0, 0, 0)
      oval(r, neon, 0, 0, 0, 0.17)
      box(a, navy, offset, 0.13, 0.24, x / 2, -0.42, z)
      const packet = at(x, 0.45, z, (o, k) => {
        o.position.x = x * (0.62 + 0.36 * Math.cos(k * 3))
      })
      box(packet, aqua, 0.43, 0.43, 0.43, 0, 0, 0, 0.1)
    } else if (ch === 2) {
      if (page === 5) {
        const wheel = at(x, 2.54, z, (o, t) => (o.rotation.z = s * t * 0.55))
        hoop(wheel, blue, 3.24, 0.22, 0, 0, 0)
        hoop(wheel, ice, 2.82, 0.26, 0, 0, 0)
        for (let i = 0; i < 12; i++) {
          const blade = group(wheel)
          blade.rotation.z = (i * pi) / 6
          box(blade, white, 0.53, 0.9, 0.86, 0, 3.15, 0, 0.1)
          box(blade, teal, 0.16, 2.46, 0.35, 0, 1.37, 0)
        }
        disk(wheel, sunny, 0.76, 0.69, 0, 0, 0)
        box(a, water, 2.6, 19, 1.23, x, -5, z - 1.5)
      } else {
        const block = at(x, 2, z, (o, t) => {
          o.rotation.y = t * 0.46
          o.position.y = 2 + 0.31 * Math.sin(t)
        })
        box(block, navy, 3, 3, 3, 0, 0, 0, 0.29)
        for (const side of sides)
          box(block, p.id === 12 ? beam : led, 3.09, 0.2, 3.09, 0, side * 0.92, 0, 0.085)
        for (let i = 0; i < 6; i++)
          hoop(a, cream, 0.6, 0.14, x, 1, z - 1.3 - i * 0.92).rotation.y = i % 2 ? pi / 2 : 0
      }
    } else if (ch === 3 || ch === 11) {
      pillar(x, -0.17, z, color)
      const planet = at(x, 2.75, z, (o, t) => (o.rotation.y = t * s * 0.74))
      oval(planet, purple, 0, 0, 0, 1.69)
      for (let i = 0; i < 3; i++) {
        const orbit = group(planet)
        orbit.rotation.set(i * 1.05, 0.37 * i, 0)
        hoop(orbit, i ? lilac : aqua, 2.35, 0.06, 0, 0, 0)
        oval(orbit, sunny, 2.35, 0, 0, 0.29)
      }
      if (page === 25)
        for (let i = 0; i <= beat.j; i++) box(a, ice, 2.75, 0.42, 1.1, x, i * 0.63, z + 2, 0.16)
    } else if (ch === 4 || ch === 8) {
      pillar(x, 0, z, color)
      const coin = at(x, 2.77, z, (o, t) => (o.rotation.y = 0.68 * Math.sin(t * 1.2)))
      disk(coin, orange, 2.06, 0.46, 0, 0, 0)
      disk(coin, sunny, 1.91, 0.53, 0, 0, 0)
      hoop(coin, cream, 1.76, 0.11, 0, 0, 0.3)
      sign(coin, '₿', 0, 0, 0.3, 2.93, 3.35, '#fff7c8')
      if (ch === 8) coin.scale.setScalar(1.33 * Math.pow(0.77, beat.j))
      if (ch === 4)
        for (let j = 0; j < 3; j++) oval(a, leaf, x + (j - 1) * 0.68, 0.48, z + 0.5, 0.68, 0.57, 0.6)
    } else if (ch === 5 || ch === 7) {
      for (let i = 0; i < 3; i++) {
        box(a, white, 3, 3, 3, x + s * i * 1.8, i * 1.13, z - i * 3.65, 0.28)
        box(a, s === 1 ? coral : blue, 3.1, 0.51, 3.1, x + s * i * 1.8, i * 1.13, z - i * 3.65, 0.16)
      }
      sign(a, ch === 5 ? (s < 0 ? 'A' : 'B') : s < 0 ? '101 A' : '101 B', x, 0.8, z + 1.51, 2.43, 0.86)
      const loop = at(x, 2.7, z, (o, t) => (o.rotation.y = t))
      hoop(loop, s < 0 ? mint : coral, 0.9, 0.136, 0, 0, 0)
    } else if (ch === 6 || ch === 14) {
      for (let j = 0; j < 3; j++) {
        const m = at(
          x + s * j * 1.7,
          -1,
          z - j * 3.67,
          (o, t) => (o.position.y = Math.sin(t * 2.8 + j) * 1.34),
        )
        post(m, steel, 1.63, 7, 0, -0.75, 0)
        for (let i = 0; i < 6; i++) post(m, i % 2 ? orange : neon, 1.69, 0.23, 0, i * 0.56 - 0.62, 0)
        post(m, black, 1.9, 0.4, 0, 2.78, 0)
      }
    } else if (ch === 9) {
      const origin = group(a, x, 0, z)
      origin.rotation.y = -s * 0.61
      for (let j = 0; j < 3; j++) {
        for (let k = 0; k < 2 ** j; k++) {
          const u = ((k - (2 ** j - 1) / 2) * 5.2) / 2 ** j
          const y = 5 - j * 1.96
          box(origin, j === 0 ? sunny : teal, 0.96, 0.96, 0.96, u, y, 0, 0.2)
          if (j > 0)
            box(
              origin,
              neon,
              0.14,
              2.25,
              0.18,
              u + ((k % 2 ? -1 : 1) * 1.3) / 2 ** j,
              y + 0.98,
              0,
            ).rotation.z = (k % 2 ? 1 : -1) * Math.atan(1.3 / 2 ** j)
        }
      }
    } else if (ch === 12) {
      for (let i = 0; i < 5; i++) {
        const ring = at(x, 1, z - 3 * i, (o, k) => (o.position.y = 1.56 + Math.sin(k * 4 + i * 0.68)))
        hoop(ring, i % 2 ? aqua : cream, 1.46, 0.13, 0, 0, 0)
      }
    } else if (ch === 13) {
      tower(a, x, 0, z, 11, jade)
      const light = at(x, 12.8, z, (o, k) => (o.rotation.y = k * 0.74))
      box(light, neon, 9, 0.48, 0.5, 0, 0, 0, 0.22)
      oval(light, sunny, 0, 0, 0, 1.09)
    }
  }
  return movable
}

function padMesh(p, stage, rng) {
  const ch = beats[p.id].ch
  const [ground, trim, flora] = styles[ch - 1]
  const { w, d, kind } = p
  const root = group(stage),
    a = group(root)
  const big = kind === 'home' || kind === 'plaza' || kind === 'hub'
  const track = kind === 'rail'
  const paint = {
    satellite: purple,
    fast: teal,
    tight: orange,
    arc: teal,
    crumble: coral,
    shuttle: blue,
    orbit: purple,
    spring: pink,
    bonus: orange,
    rail: navy,
    sweep: steel,
    bridge: wood,
  }
  const rim = paint[kind] || trim
  box(a, navy, w - 0.55, big ? 3.8 : 1.25, d - 0.54, 0, big ? -2.56 : -1.09, 0, 0.54)
  box(a, rim, w - 0.08, big ? 1.9 : 0.85, d - 0.08, 0, big ? -1.18 : -0.64, 0, 0.36)
  box(a, big ? ground : track ? navy : kind === 'crumble' ? sand : white, w, 0.45, d, 0, -0.225, 0, 0.185)
  if (big) {
    grass(a, p, rng, flora)
    if (kind === 'home') {
      for (let j = 0; j < 15; j++) {
        box(a, tile, 6.4, 0.165, 1.73, 0, -0.035, 7.4 - j * 1.78, 0.08)
        for (const s of sides) box(a, white, 0.29, 0.255, 1.74, s * 3.37, -0.044, 7.4 - j * 1.78, 0.08)
      }
      for (const s of sides) {
        bot(a, 4.32 * s, s * 1.55, s === 1 ? coral : teal)
        for (let j = 0; j < 5; j++) {
          const z = 4.5 - j * 3.8
          post(a, navy, 0.095, 1.4, s * 6.36, 0.7, z)
          post(a, sunny, 0.23, 0.22, s * 6.36, 1.37, z)
          oval(a, neon, s * 6.36, 1.72, z, 0.31)
          if (j < 4) box(a, white, 0.12, 0.12, 3.8, s * 6.36, 1.02, z - 1.9)
        }
        for (let j = 0; j < 15; j++) {
          const x = (6.8 + rng() * 2.49) * s,
            z = rng() * 19 - 12
          oval(a, j % 2 ? mint : leaf, x, 0.41, z, 0.61, 0.73, 0.64)
        }
      }
    } else {
      if (kind !== 'hub')
        for (const s of sides) {
          const prop = group(a, s * 6.3, 0, -2.9)
          if (ch === 6 || ch === 10 || ch === 14) {
            box(prop, navy, 3, 5, 3, 0, 2.5, 0, 0.3)
            for (let i = 0; i < 7; i++)
              box(prop, i % 3 ? led : gold, 2.28, 0.16, 0.15, 0, 0.65 + i * 0.62, 1.5, 0.07)
            post(prop, trim, 0.24, 2, 0, 5.7, 0)
          } else if (ch === 3 || ch === 9 || ch === 11) {
            for (let i = -1; i <= 1; i++)
              post(prop, i ? flora : trim, 0.88, 5 + i * 0.83, i * 1.22, 2.49, 0, 0).rotation.z = -i * 0.25
          } else if (ch === 7 || ch === 8 || ch === 13) {
            tower(prop, 0, 0, 0, 6.4, trim)
          } else {
            hoop(prop, trim, 2.45, 0.33, 0, 2.96, 0)
            hoop(prop, neon, 2.22, 0.09, 0, 2.96, 0)
            bot(prop, 0, 0, flora)
          }
        }
    }
  } else if (kind === 'bridge') {
    for (let i = 0; i < 10; i++) box(a, i % 2 ? cream : tile, w - 0.12, 0.16, 0.95, 0, 0.014, i - 4.5, 0.068)
    for (const s of sides) {
      for (let j = -2; j <= 2; j++) post(a, trim, 0.108, 1.2, (w / 2 - 0.14) * s, 0.6, j * 2.3)
      box(a, sunny, 0.16, 0.12, d, (w / 2 - 0.14) * s, 1, 0, 0.06)
    }
  } else {
    box(a, rim, w - 0.34, 0.055, d - 0.35, 0, 0.008, 0, 0.027)
    box(
      a,
      kind === 'crumble' ? sand : track ? black : kind === 'sweep' ? steel : tile,
      w - 0.61,
      0.059,
      d - 0.62,
      0,
      0.029,
      0,
      0.029,
    )
    for (const s of sides) box(a, track ? led : neon, 0.115, 0.04, d - 0.26, (w / 2 - 0.27) * s, 0.046, 0)
    if (!p.target) {
      for (const s of sides)
        for (let j = 0; j < (track ? 7 : 1); j++)
          box(
            a,
            track ? led : rim,
            1.04,
            0.052,
            0.23,
            s * 0.39,
            0.09,
            track ? j * 2.6 - 7.8 : 0,
            0.025,
          ).rotation.y = -s * 0.61
    }
    if (kind === 'crumble') {
      for (let i = 0; i < 4; i++)
        box(a, bronze, 0.085, 0.04, 1.14, i % 2 ? 0.14 : -0.14, 0.074, i - 0.15 - 1.32).rotation.y =
          i % 2 ? 0.48 : -0.48
    }
    if ([2, 3, 6, 8, 9, 10, 11, 12].includes(ch)) {
      const mat = [null, null, ice, lilac, null, null, orange, null, sunny, mint, blue, purple, teal][ch]
      for (const s of sides) {
        box(a, mat, 0.21, 0.4, d - 0.1, s * (w / 2 - 0.1), -0.36, 0, 0.08)
        for (let i = -1; i <= 1; i++)
          box(a, ch === 6 ? gold : led, 0.44, 0.18, 0.17, i * w * 0.26, -0.35, (s * d) / 2, 0.053)
      }
    }
    if (kind === 'sweep')
      for (const s of sides) box(a, red, 0.29, 0.48, d - 0.5, (w / 2 - 0.25) * s, 0.31, 0, 0.13)
    if (kind === 'spring') {
      for (let i = 0; i < 4; i++)
        hoop(a, i % 2 ? pink : white, 1.48 - i * 0.28, 0.184, 0, 0.15, 0).rotation.x = pi / 2
    }
    if (kind === 'shuttle' || kind === 'orbit') {
      for (const s of sides) post(a, led, 0.49, 0.38, s * 1.32, -1.71, 0)
    }
  }
  if (kind === 'hub') {
    for (const s of sides) {
      for (const j of [-1, 1]) box(a, tile, 6.36, 0.105, 3.79, s * 3.2, 0.011, j * 4, 0.05)
      box(a, tile, 4.16, 0.125, 10.5, 0, 0.043, s * 5.25, 0.06)
      bot(a, s * 3.94, 0, trim)
    }
  }
  if (kind === 'satellite') {
    post(a, trim, 1.75, 0.2, 0, 0.13, 0)
    hoop(a, neon, 1.6, 0.104, 0, 0.25, 0).rotation.x = pi / 2
  }
  if (kind === 'fast') {
    for (let j = -2; j <= 2; j++)
      for (const s of sides)
        box(a, teal, 1.62, 0.056, 0.41, 0.61 * s, 0.14, j * 1.4, 0.025).rotation.y = -s * 0.53
  }
  if (p.target) {
    const z = p.target.z - p.z
    post(a, navy, 1.91, 0.24, 0, 0.11, z)
    hoop(a, neon, 1.79, 0.09, 0, 0.25, z).rotation.x = pi / 2
    post(a, sunny, 1.66, 0.2, 0, 0.19, z)
    for (const s of sides) box(a, white, 1.32, 0.05, 0.29, s * 0.49, 0.314, z, 0.02).rotation.y = -s * 0.58
  }
  root.movers = landmark(a, p, ch)
  for (const { m } of root.movers) a.remove(m)
  batch(a)
  for (const { m } of root.movers) {
    a.add(m)
    batch(m)
  }
  a.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true
  })
  if (kind === 'satellite') {
    const gem = group(root, 0, 1.4, 0)
    box(gem, trim, 1, 1, 1, 0, 0, 0, 0.19)
    box(gem, neon, 1.09, 0.24, 1.09, 0, 0, 0, 0.085)
    hoop(gem, gold, 1.05, 0.079, 0, 0, 0)
    root.gem = gem
  }
  if (kind === 'sweep') {
    const laser = group(root, 0, 0.5, 0)
    box(laser, beam, w, 0.23, 0.19, 0, 0, 0, 0.09)
    for (const s of sides) oval(laser, red, s * (w / 2 - 0.19), 0, 0, 0.42)
    root.laser = laser
  }
  if (p.target) {
    const pulse = hoop(root, led, 1.92, 0.066, 0, 0.33, p.target.z - p.z)
    pulse.rotation.x = pi / 2
    root.pulse = pulse
  }
  return root
}
function beacon(stage) {
  const a = group(stage)
  post(a, navy, 7, 7, 0, -4, 0, 6)
  post(a, jade, 6.6, 1.4, 0, -0.15, 0)
  post(a, white, 4.68, 16, 0, 8, 0, 2.42)
  for (let i = 0; i < 4; i++) {
    post(a, i % 2 ? coral : teal, 4.8 - i * 0.57, 1.76, 0, 1.8 + i * 4, 0, 4.57 - i * 0.57)
    box(a, navy, 0.75, 1.25, 0.25, 0, 3.66 + i * 3.78, 4.22 - i * 0.53, 0.12)
  }
  post(a, navy, 3.85, 1, 0, 16, 0)
  post(a, cream, 3.99, 0.3, 0, 16.6, 0)
  post(a, teal, 3.83, 3, 0, 22, 0, 0)
  for (let i = 0; i < 8; i++)
    post(a, navy, 0.14, 4, 3.1 * Math.sin((i * pi) / 4), 18.61, 3.1 * Math.cos((i * pi) / 4))
  batch(a)
  const light = group(a, 0, 18.5, 0)
  oval(light, neon, 0, 0, 0, 1.88)
  glow(light, 0xffcb32, 16, 0, 0, 0, 1)
  const ray = post(light, flat(0xffed97), 0.7, 46, 23, 0, 0, 3.24)
  ray.material.transparent = true
  ray.material.opacity = 0.41
  ray.material.depthWrite = false
  ray.rotation.z = -pi / 2
  return (goal, t, active) => {
    a.visible = !!goal
    if (!goal) return
    a.position.set(goal.x + 10, goal.y - 2, goal.z - 16)
    light.visible = active
    light.rotation.y = t
  }
}
function guide(scene) {
  const a = group(scene)
  oval(a, teal, 0, 0, 0, 0.37, 0.37, 0.33)
  box(a, black, 0.6, 0.4, 0.33, 0, 0.01, 0.17, 0.164)
  for (const s of sides) {
    oval(a, neon, s * 0.117, 0, 0.342, 0.047, 0.09, 0.04)
    oval(a, white, s * 0.45, 0.11, 0, 0.22, 0.105, 0.16)
  }
  hoop(a, gold, 0.24, 0.029, 0, 0.46, 0).rotation.x = pi / 2
  batch(a)
  glow(a, 0x5ffff1, 1.96, 0, 0, 0, 0.4)
  return a
}
export function scene(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const stage = new T.Scene(),
    cam = new T.PerspectiveCamera(52, 1, 0.09, 275)
  stage.fog = new T.FogExp2(0xb4ecff, 0.017)
  const sun = add(stage, new T.DirectionalLight(0xffe1b0, 2.25), 9, 19, 8)
  stage.add(sun.target)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -19, right: 19, bottom: -19, top: 19, near: 0.1, far: 58 })
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.normalBias = 0.028
  sun.shadow.bias = -0.00016
  stage.add(new T.HemisphereLight(0xfffbff, 0xe6d5ff, 1.84))
  const move = courier(stage)
  const hero = move({ x: 0, y: 0, z: 0, vx: 0, vz: 0, on: true, spin: 0 }, 0, true)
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
  const shapeStar = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.25 : 0.5
    shapeStar[i ? 'lineTo' : 'moveTo'](Math.sin((i * pi) / 5) * r, Math.cos((i * pi) / 5) * r)
  }
  shapeStar.closePath()
  const star = new T.Mesh(
    new T.ExtrudeGeometry(shapeStar, {
      depth: 0.09,
      bevelSegments: 2,
      bevelThickness: 0.044,
      bevelSize: 0.042,
    }),
    sunny,
  )

  const view = { yaw: 0, pitch: 0 }
  const flecks = Array.from({ length: 68 }, (_, i) => {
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
  const luma = guide(stage),
    lamp = beacon(stage)
  const transfer = group(stage)
  for (let i = 0; i < 3; i++) {
    const piece = token.clone()
    piece.scale.setScalar(0.79)
    transfer.add(piece)
  }
  const bankRoot = group(stage)
  bank(bankRoot)
  batch(bankRoot)
  const updateBank = scoreboard(bankRoot)
  const loaded = new Map(),
    point = new T.Vector3()
  const petals = group(stage)
  for (let i = 0; i < 150; i++) {
    const o = box(
      petals,
      i % 2 ? neon : white,
      0.063,
      0.063,
      0.063,
      (random() - 0.5) * 52,
      random() * 13 - 1,
      (random() - 0.5) * 65,
    )
    o.rotation.x = random() * pi
  }
  batch(petals)
  let focus = 0,
    zoom = 0,
    bankTime = -1,
    pivot = 0
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    cam.fov = cam.aspect < 0.86 ? 66 : 54
    cam.updateProjectionMatrix()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  const project = (pos) => {
    point.set(pos.x, pos.y, pos.z).project(cam)
    return {
      x: ((point.x + 1) * canvas.clientWidth) / 2,
      y: ((1 - point.y) * canvas.clientHeight) / 2,
      behind: point.z > 1,
    }
  }
  function reset(p) {
    view.yaw = 0
    view.pitch = 0
    focus = p.y
    pivot = p.x
    zoom = p.z < -12 ? 1 : 0
    bankTime = -1
  }
  function draw(p, t, dt, current, pads, waiting, got, earn) {
    const chapter = beats[current].ch
    lamp(
      pads.find((pad) => pad.id === 80 && pad.target),
      t,
      current > 80,
    )
    const narrow = cam.aspect < 0.86
    sky(p, t, chapter, dt)
    petals.position.set(2 * Math.sin(t * 0.54), Math.sin(t * 0.92), p.z)
    transfer.visible = current === 1 && bankTime >= 0 && t - bankTime < 1.35
    if (transfer.visible)
      transfer.children.forEach((o, i) => {
        const f = Math.min(1, Math.max(0, (t - bankTime - i * 0.18) / 0.93))
        o.position.set(-4.07 + f * 4.07, 4.01 - 0.72 * Math.sin(f * pi), -10.79)
        o.rotation.y = f * pi * 2
        o.visible = f > 0 && f < 1
      })
    bankRoot.visible = p.z > -13.5
    if (bankRoot.visible) {
      if (current > 0 && bankTime < 0) bankTime = t
      updateBank(!current ? 0 : 30 * Math.min(1, (t - bankTime) * 1.16))
      bankRoot.position.y = 0
    }
    const a = move(p, t, waiting)
    const bounce = Math.max(0, 1 - (t - (p.landed ?? -1)) / 0.21)
    a.scale.set(1 + 0.08 * bounce, 1 - 0.12 * bounce, 1 + 0.08 * bounce)
    luma.position.set(
      p.x + 1.26 + Math.sin(t * 1.58) * 0.14,
      p.y + 1.66 + 0.19 * Math.sin(t * 3.41),
      p.z - 0.32,
    )
    luma.rotation.set(0, view.yaw - 0.31, Math.sin(t * 3) * 0.19)
    const nearest = pads.filter((g) => g.y <= p.y + 0.03 && contains(g, p, 0)).sort((a, b) => b.y - a.y)[0]
    shade.visible = !!nearest
    if (nearest) {
      shade.position.set(p.x, nearest.y + 0.35, p.z)
      shade.scale.setScalar(Math.max(0.5, 1 - (p.y - nearest.y) * 0.085))
      shade.material.opacity = 0.31
    }
    for (const [pad, node] of loaded) {
      if (!pads.includes(pad)) {
        loaded.delete(pad)
        stage.remove(node)
        node.traverse((o) => {
          if (o.isMesh && !o.userData.keep) o.geometry.dispose()
        })
      }
    }
    for (const pad of pads) {
      let node = loaded.get(pad)
      if (!node) {
        seed = 234 + pad.n
        node = padMesh(pad, stage, random)
        loaded.set(pad, node)

        if (!pad.target && pad.kind !== 'satellite' && pad.kind !== 'merge' && pad.kind !== 'launch') {
          const pickup = star.clone()
          pickup.traverse((o) => (o.userData.keep = true))
          node.add(pickup)
          node.pickup = pickup
          if (pad.kind === 'bonus') pickup.scale.setScalar(2)
        }
      }

      if (pad.id <= current && node.unlocked === undefined) node.unlocked = t - (pad.id < current ? 1 : 0)
      const rising = pad.id > current ? 0.91 : Math.max(0, 1 - (t - node.unlocked) * 1.55)
      for (const { m, fn } of node.movers) fn(m, t)
      const dropping = pad.hit === undefined ? 0 : Math.max(0, t - pad.hit - 0.93)
      node.visible = !pad.gone
      if (pad.id > current) node.scale.y = 0.7
      else node.scale.y = 1 - 0.3 * rising
      node.position.set(pad.x, pad.y - (pad.id ? 3.45 * rising ** 3 : 0) - dropping ** 2 * 16, pad.z)
      if (pad.hit !== undefined && !pad.gone) node.position.x += Math.sin(t * 65) * 0.066
      if (node.pulse) {
        node.pulse.visible = pad.id === current
        node.pulse.scale.setScalar(1.01 + 0.087 * Math.sin(t * 4))
      }
      if (node.gem) {
        node.gem.rotation.y = t * 2
        node.gem.position.y = 1.51 + 0.16 * Math.sin(t * 3.7)
        node.gem.visible = !pad.active
      }
      if (node.laser) node.laser.position.z = pad.beam - pad.z
      if (node.pickup) {
        const bonus = pad.kind === 'bonus'
        node.pickup.visible = pad.id <= current && !got.has(pad.n)
        node.pickup.position.y = 1.12 + 0.15 * Math.sin(3.1 * t + pad.n)
        node.pickup.rotation.y = t * 2.21
        if (node.pickup.visible && Math.hypot(p.x - pad.x, p.z - pad.z, p.y - pad.y) < (bonus ? 1.8 : 1.3)) {
          earn(pad.n, bonus)
          burst({ x: pad.x, y: pad.y + 1, z: pad.z }, t, bonus ? 30 : 8)
        }
      }
    }
    for (const f of flecks) {
      const age = t - f.start
      f.mesh.visible = age >= 0 && age < 0.72
      if (!f.mesh.visible) continue
      f.mesh.position.set(
        f.x + age * f.dx * 1.83,
        f.y + age * (f.dy * 1.7 - age * 8),
        f.z + age * f.dz * 1.83,
      )
      f.mesh.scale.setScalar(1.64 * (1 - age / 0.72))
      f.mesh.rotation.set(age * 13, age * 5, age * 8)
    }
    const rate = 1 - Math.exp(-dt * 6)
    if (p.on) focus += (p.y - focus) * rate
    else if (p.y > focus + 2.55) focus += (p.y - focus - 2.55) * rate
    else if (p.y < focus - 1.5) focus += (p.y - focus + 1.5) * rate
    pivot += (p.x - pivot) * (1 - Math.exp(-dt * 15))
    zoom += (Math.min(1, Math.max(0, (-p.z - 8) / 7)) - zoom) * rate

    const hub = pads.find((a) => a.id === current && a.kind === 'hub')
    const overhead = hub ? Math.max(0, 1 - Math.max(0, Math.abs(hub.z - p.z) - 7) / 12) : 0
    const pitch = Math.max(
      0.04,
      Math.min(1.1, (narrow ? 0.222 : 0.135) + zoom * 0.337 + view.pitch + overhead * 0.41),
    )
    const radius =
      (narrow ? 10.8 : 8.9) +
      zoom * 1.25 +
      overhead * (narrow ? 9 : 4) +
      Math.min(1, Math.max(0, (1.45 - p.z) / 7)) *
        Math.max(0, 1 - Math.max(0, -p.z - 9) / 7) *
        (narrow ? 5.2 : 2.4)
    const banking = Math.max(0, 1 - Math.max(0, -p.z - 9) / 4) * Math.min(1, Math.max(0, (2 - p.z) / 7))
    const height = focus + (narrow ? 2.34 : 2.32) + zoom * 0.45 + banking * 0.66
    cam.position.set(
      pivot + Math.sin(view.yaw) * Math.cos(pitch) * radius,
      height + Math.sin(pitch) * radius,
      p.z + Math.cos(view.yaw) * Math.cos(pitch) * radius,
    )
    cam.lookAt(pivot, height, p.z)
    cam.updateMatrixWorld()
    sun.target.position.set(p.x, p.y, p.z - 4)
    sun.position.set(p.x - 13, p.y + 21, p.z + 6)
    renderer.render(stage, cam)
  }
  return { reset, view, project, draw, burst }
}
