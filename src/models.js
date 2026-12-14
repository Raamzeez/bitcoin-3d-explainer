import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const pi = Math.PI
export const v = (...xyz) => new T.Vector3(...xyz)
export function add(parent, obj, x = 0, y = 0, z = 0) {
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}
export const group = (p, ...pos) => add(p, new T.Group(), ...pos)
const metal = (color, metalness = 0.48, roughness = 0.32) =>
  new T.MeshStandardMaterial({ color, metalness, roughness })
export const flat = (color) => new T.MeshBasicMaterial({ color })
const navy = metal(0x26344a),
  dark = metal(0x101725),
  mid = metal(0x4b5b75),
  silver = metal(0x9dacc0),
  ice = metal(0xe5f1fa, 0.28)
const black = metal(0x06090e, 0.24),
  gold = metal(0xffa020, 0.42, 0.25),
  brass = metal(0xba5406, 0.65),
  pale = metal(0xffe49b, 0.3)
const orange = flat(0xff941e),
  hot = flat(0xffdb87),
  cyan = flat(0x77deff),
  green = flat(0x59ffc8)
const mesh = (p, g, m, ...pos) => add(p, new T.Mesh(g, m), ...pos)
function box(p, m, w, h, d, x, y, z, r = 0) {
  return mesh(p, r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d), m, x, y, z)
}
function disk(p, m, r, h, x, y, z, front = false, n = 64) {
  let o = mesh(p, new T.CylinderGeometry(r, r, h, n), m, x, y, z)
  if (front) o.rotation.x = pi / 2
  return o
}
function ring(p, m, r, w, x, y, z, front = false) {
  const o = mesh(p, new T.TorusGeometry(r, w, 8, 100), m, x, y, z)
  if (!front) o.rotation.x = pi / 2
  return o
}
function extrude(p, m, shape, depth, bevel, x, y, z) {
  const geo = new T.ExtrudeGeometry(shape, {
    depth,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 16,
  })
  return mesh(p, geo, m, x, y, z)
}
// Batch the stationary details on each miniature while retaining movable parts.
export function batch(root) {
  const batches = new Map()
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  root.traverse((o) => {
    if (!o.isMesh || o.material.transparent) return
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    if (!batches.has(o.material)) batches.set(o.material, [])
    batches.get(o.material).push([o, g])
  })
  for (const [mat, items] of batches) {
    const geo = mergeGeometries(items.map((i) => i[1]))
    items.forEach(([o, g]) => {
      o.removeFromParent()
      o.geometry.dispose()
      g.dispose()
    })
    mesh(root, geo, mat)
  }
}
export function texture(fn, w = 256, h = w) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  fn(canvas.getContext('2d'), w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}
const blur = texture((ctx) => {
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  ;[1, 0.75, 0.44, 0.22, 0.085, 0.018, 0].forEach((a, i) =>
    grad.addColorStop(i / 6, 'rgba(255,255,255,' + a + ')'),
  )
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
})
export function glow(p, c, size, x, y, z, opacity = 0.5) {
  const o = add(
    p,
    new T.Sprite(
      new T.SpriteMaterial({
        map: blur,
        blending: T.AdditiveBlending,
        depthWrite: false,
        color: c,
        transparent: true,
        opacity,
      }),
    ),
    x,
    y,
    z,
  )
  o.scale.set(size, size, 1)
  return o
}
function shadow(p, width, depth, y, x = 0, z = 0, opacity = 0.92, color = 0x00030a) {
  const o = mesh(
    p,
    new T.PlaneGeometry(width, depth),
    new T.MeshBasicMaterial({ map: blur, transparent: true, depthWrite: false, color, opacity }),
    x,
    y,
    z,
  )
  o.rotation.x = -pi / 2
  return o
}
export function studio(scene) {
  const env = texture(
    (ctx, w, h) => {
      let grad = ctx.createLinearGradient(0, 0, 0, h)
      ;['#adbcd1', '#8f9bb2', '#435776', '#1d2a3d', '#7887a1', '#23344d'].forEach((c, i) =>
        grad.addColorStop(i / 5, c),
      )
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, w, h)
      for (const [x, y, a, b] of [
        [0, 90, 400, 64],
        [210, 0, 160, 225],
        [590, 40, 60, 250],
        [690, 110, 210, 120],
        [80, 320, 370, 18],
        [930, 270, 150, 100],
      ]) {
        ctx.fillStyle = '#fff'
        ctx.fillRect(x, y, a, b)
      }
    },
    1024,
    512,
  )
  env.mapping = T.EquirectangularReflectionMapping
  scene.environment = env
  scene.environmentIntensity = 0.85
  add(scene, new T.HemisphereLight(0xe1edff, 0x9caad2, 0.88))
  add(scene, new T.DirectionalLight(0xfff3e1, 2.05), -4, 9, 4)
  add(scene, new T.DirectionalLight(0x94bcff, 2.7), 3, 3, -6)
  add(scene, new T.DirectionalLight(0xfffcf7, 0.95), 6, 1, 4)
  add(scene, new T.DirectionalLight(0xfff4d8, 0.89), -4, 2, 6)
}
function plinth(p, main) {
  let g = group(p)
  g.rotation.y = pi / 4
  const s = main ? 2.74 : 1.68
  shadow(p, s * 2.65, s * 2.6, -0.44)
  shadow(p, s * 1.62, s * 1.62, -0.43, 0, 0.08, 0.65)
  box(g, black, s, 0.16, s, 0, -0.3, 0, 0.077)
  box(g, main ? orange : mid, s - 0.05, 0.055, s - 0.05, 0, -0.218, 0, 0.024)
  box(g, navy, s, 0.19, s, 0, -0.107, 0, 0.067)
  box(g, mid, s - 0.04, 0.041, s - 0.04, 0, -0.028, 0, 0.02)
  box(g, dark, s - 0.095, 0.04, s - 0.095, 0, -0.01, 0, 0.019)
  for (let i = 0; i < 4; i++) {
    const side = group(g)
    side.rotation.y = (i * pi) / 2
    for (const sign of [-1, 1]) {
      box(side, main ? hot : orange, 0.19, 0.032, 0.012, sign * (s / 2 - 0.23), -0.105, s / 2)
      box(side, main ? orange : silver, 0.13, 0.008, 0.019, sign * (s / 2 - 0.21), 0.012, s / 2 - 0.135)
    }
    if (main) {
      for (let k = -5; k <= 5; k++) box(side, black, 0.052, 0.092, 0.016, k * 0.095, -0.109, s / 2)
      glow(side, 0xff7e09, 1.25, 0, -0.212, s / 2, 0.42)
    }
  }
  shadow(p, s * 1.35, s * 1.1, 0.022)
  batch(g)
}
function bitcoin(p) {
  for (const [r, w, m] of [
    [1.24, 0.021, brass],
    [1.16, 0.014, orange],
    [1.07, 0.027, mid],
    [0.87, 0.022, orange],
    [0.79, 0.012, hot],
  ])
    ring(p, m, r, w, 0, 0.035, 0)
  for (let i = 0; i < 60; i++) {
    const g = group(p)
    g.rotation.y = (i * pi) / 30
    box(g, i % 5 ? brass : hot, 0.024, 0.012, i % 5 ? 0.045 : 0.085, 0, 0.035, 0.97)
  }
  disk(p, navy, 0.77, 0.055, 0, 0.045, 0)
  shadow(p, 2.8, 2, 0.078, 0, 0, 1, 0xff8003)
  glow(p, 0xff7b06, 3.1, 0, 0.1, 0, 0.7).scale.y = 0.8
  glow(p, 0xff870f, 5.6, 0, 1.55, -0.52, 0.58)
  batch(p)
  const coin = group(p, 0, 1.65, 0)
  add(coin, new T.PointLight(0xffd690, 2.55, 3), -0.77, 0.87, 1.03)
  coin.rotation.order = 'YXZ'
  coin.rotation.set(-0.27, -0.38, -0.19)
  disk(coin, brass, 1.304, 0.27, 0, 0, 0, true, 144)
  for (let i = 0; i < 144; i++) {
    const g = group(coin)
    g.rotation.z = (i * pi) / 72
    box(g, gold, 0.035, 0.04, 0.266, 0, 1.31, 0, 0.007)
  }
  for (let j = 0; j < 2; j++) {
    const face = group(coin)
    face.rotation.y = j * pi
    disk(face, gold, 1.328, 0.058, 0, 0, 0.153, true, 144)
    disk(face, metal(0xff9609, 0.26, 0.34), 1.192, 0.022, 0, 0, 0.186, true, 144)
    for (const [r, w, m] of [
      [1.297, 0.025, pale],
      [1.245, 0.014, brass],
      [1.19, 0.021, pale],
      [1.15, 0.008, brass],
      [1.032, 0.011, pale],
      [1.003, 0.008, brass],
    ])
      ring(face, m, r, w, 0, 0, 0.199, true)
    for (let i = 0; i < 100; i++) {
      const g = group(face)
      g.rotation.z = (i * pi) / 50
      box(g, i % 5 ? pale : brass, 0.017, i % 5 ? 0.055 : 0.092, 0.015, 0, 1.092, 0.205)
    }
    // Raised B with a double vertical stroke, inset counters and a milled edge.
    let s = new T.Shape()
    s.moveTo(-0.54, 0.63)
    s.lineTo(0.04, 0.63)
    s.bezierCurveTo(0.59, 0.63, 0.67, 0.17, 0.35, 0.045)
    s.bezierCurveTo(0.78, -0.065, 0.64, -0.632, 0.086, -0.632)
    s.lineTo(-0.55, -0.632)
    s.lineTo(-0.52, -0.48)
    s.quadraticCurveTo(-0.35, -0.5, -0.35, -0.405)
    s.lineTo(-0.35, 0.405)
    s.quadraticCurveTo(-0.35, 0.49, -0.54, 0.48)
    s.closePath()
    for (const [y, r, w] of [
      [0.295, 0.187, 0.405],
      [-0.277, 0.2, 0.482],
    ]) {
      const h = new T.Path()
      h.moveTo(-0.115, y - r)
      h.lineTo(-0.115, y + r)
      h.bezierCurveTo(w, y + r + 0.042, w, y - r - 0.042, -0.115, y - r)
      s.holes.push(h)
    }
    for (const x of [-0.192, 0.043]) {
      box(face, pale, 0.106, 0.245, 0.103, x, 0.705, 0.255, 0.013)
      box(face, pale, 0.106, 0.245, 0.103, x, -0.705, 0.255, 0.013)
    }
    extrude(face, brass, s, 0.027, 0.024, 0, -0.026, 0.214)
    extrude(face, pale, s, 0.062, 0.016, 0, 0, 0.251)
  }
  batch(coin)
  return coin
}
function wallet(p) {
  p.rotation.y = -0.45
  const leather = metal(0x9b461e, 0.09, 0.59),
    hide = metal(0x602812, 0.12, 0.53)
  box(p, hide, 1.52, 0.98, 0.22, 0, 0.54, -0.22, 0.105)
  box(p, dark, 1.4, 0.85, 0.21, 0, 0.52, 0, 0.075)
  for (let i = 0; i < 3; i++) {
    const card = group(p, 0, 0.86 - i * 0.111, -0.18 + i * 0.14)
    card.rotation.z = [0.13, -0.065, 0.04][i]
    box(card, [gold, ice, mid][i], 1.22, 0.77, 0.072, 0, 0, 0, 0.035)
    box(card, i ? navy : pale, 1.2, 0.084, 0.01, 0, 0.26, 0.039)
  }
  box(p, leather, 1.55, 0.92, 0.23, 0, 0.5, 0.206, 0.112)
  box(p, leather, 0.225, 0.925, 0.58, -0.664, 0.505, 0, 0.104)
  for (let i = -9; i <= 9; i++) {
    for (const y of [0.145, 0.862]) box(p, brass, 0.047, 0.013, 0.012, i * 0.07, y, 0.322)
  }
  for (let i = 0; i <= 9; i++) box(p, brass, 0.012, 0.042, 0.01, -0.65, 0.19 + i * 0.068, 0.322)
  box(p, hide, 0.63, 0.34, 0.13, 0.5, 0.505, 0.365, 0.063)
  disk(p, brass, 0.115, 0.06, 0.329, 0.508, 0.45, true)
  disk(p, pale, 0.087, 0.06, 0.329, 0.508, 0.46, true)
}
function transactions(p) {
  p.rotation.y = 0.42
  for (let i = 0; i < 3; i++) {
    const paper = group(p, -0.105 + i * 0.084, 0.725, -0.27 + i * 0.21)
    paper.rotation.z = (2 - i) * 0.115 - 0.054
    paper.rotation.x = -0.16
    box(paper, [mid, silver, ice][i], 1.014, 1.29, 0.118, 0, 0, 0, 0.055)
    if (i === 2) {
      box(paper, gold, 0.419, 0.114, 0.018, -0.152, 0.42, 0.065)
      for (let j = 0; j < 5; j++)
        box(paper, mid, j === 4 ? 0.364 : 0.727, 0.045, 0.016, j === 4 ? -0.18 : 0, 0.186 - j * 0.139, 0.065)
    }
  }
  const seal = group(p, 0.453, 0.397, 0.31)
  disk(seal, brass, 0.365, 0.142, 0, 0, 0, true)
  disk(seal, gold, 0.346, 0.061, 0, 0, 0.078, true)
  check(seal, 0.116, 0.87)
}
function check(p, z, s) {
  const c = group(p, 0, 0, z)
  c.scale.setScalar(s)
  box(c, ice, 0.229, 0.09, 0.057, -0.117, -0.048, 0, 0.025).rotation.z = -0.77
  box(c, ice, 0.38, 0.09, 0.057, 0.071, 0.013, 0, 0.025).rotation.z = 0.82
}
function nodes(p) {
  p.rotation.y = -0.53
  for (let i = 0; i < 3; i++) {
    const y = 0.249 + i * 0.42
    box(p, black, 1.23, 0.42, 1.05, 0, y - 0.053, 0, 0.076)
    box(p, i === 2 ? silver : mid, 1.42, 0.367, 1.14, 0, y, 0, 0.06)
    box(p, navy, 1.315, 0.267, 0.038, 0, y, 0.575, 0.018)
    for (let j = 0; j < 8; j++) box(p, black, 0.035, 0.14, 0.016, -0.52 + j * 0.063, y, 0.599)
    for (let j = 0; j < 3; j++)
      disk(p, j === 0 ? orange : cyan, 0.034, 0.014, 0.296 + j * 0.113, y, 0.602, true, 16)
    box(p, black, 0.012, 0.116, 0.776, 0.711, y, 0)
    for (let j = 0; j < 9; j++) box(p, mid, 0.021, 0.123, 0.024, 0.71, y, j * 0.085 - 0.34)
  }
  box(p, mid, 0.54, 0.012, 0.5, 0, 1.278, 0)
  for (let i = 0; i < 3; i++) box(p, ice, 0.374, 0.008, 0.051, 0, 1.29, i * 0.117 - 0.114)
}
function mining(p) {
  p.rotation.y = -0.58
  box(p, silver, 1.23, 1.096, 1.315, 0, 0.59, 0, 0.045)
  box(p, dark, 1.13, 1.05, 0.18, 0, 0.59, 0.68, 0.058)
  disk(p, black, 0.49, 0.045, 0, 0.59, 0.784, true)
  for (let j = 0; j < 9; j++) {
    const blade = group(p, 0, 0.59, 0.815)
    blade.rotation.z = (j * pi * 2) / 9
    box(blade, mid, 0.151, 0.355, 0.026, 0, 0.275, 0, 0.013).rotation.z = -0.4
  }
  for (let j = 0; j < 5; j++) ring(p, navy, 0.198 + j * 0.066, 0.017, 0, 0.59, 0.865, true)
  for (let j = 0; j < 4; j++) {
    const arm = group(p, 0, 0.59, 0.867)
    arm.rotation.z = ((j + 0.5) * pi) / 2
    box(arm, dark, 0.04, 0.551, 0.02, 0, 0.379, 0)
    disk(arm, silver, 0.033, 0.016, 0, 0.619, 0.028, true, 16)
  }
  disk(p, navy, 0.182, 0.083, 0, 0.59, 0.864, true)
  disk(p, gold, 0.119, 0.089, 0, 0.59, 0.871, true)
  for (let j = 0; j < 15; j++) box(p, mid, 0.042, 0.845, 0.038, 0.62, 0.59, j * 0.079 - 0.552)
  box(p, mid, 0.854, 0.201, 1.098, 0, 1.223, -0.059, 0.035)
  box(p, navy, 0.804, 0.145, 0.028, 0, 1.224, 0.489)
  box(p, black, 0.254, 0.103, 0.05, -0.158, 1.224, 0.507)
  disk(p, green, 0.032, 0.05, 0.303, 1.222, 0.511, true)
  for (let j = 0; j < 4; j++) box(p, gold, 0.065, 0.035, 0.45, j * 0.115 - 0.18, 1.333, 0.041)
}
export function cube(p, active) {
  const m = active ? orange : cyan
  box(p, active ? gold : metal(0x387abd, 0.46), 0.638, 0.638, 0.638, 0, 0, 0, 0.052)
  for (let i = 0; i < 6; i++) {
    const f = group(p)
    if (i < 4) f.rotation.y = (i * pi) / 2
    else f.rotation.x = ((i === 4 ? 1 : -1) * pi) / 2
    for (const side of [-1, 1]) box(f, m, 0.591, 0.019, 0.017, 0, 0.288 * side, 0.314)
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++)
        box(f, active ? brass : navy, 0.116, 0.116, 0.009, (j - 1) * 0.151, (k - 1) * 0.151, 0.32)
  }
}
function chain(p) {
  p.rotation.y = 0.38
  for (let i = -1; i <= 1; i++) {
    const g = group(p, i * 0.955, 0.547, 0)
    cube(g, i === 0)
    if (i < 1) box(g, pale, 0.36, 0.095, 0.095, 0.477, 0, 0)
    shadow(p, 1, 0.9, 0.019, i * 0.955)
  }
}
function shield(p) {
  p.rotation.y = 0.39
  p.rotation.x = -0.14
  const s = new T.Shape()
  s.moveTo(0, 1.56)
  s.quadraticCurveTo(0.339, 1.352, 0.69, 1.298)
  s.bezierCurveTo(0.695, 0.683, 0.66, 0.412, 0, 0.053)
  s.bezierCurveTo(-0.66, 0.412, -0.695, 0.683, -0.69, 1.298)
  s.quadraticCurveTo(-0.339, 1.352, 0, 1.56)
  extrude(p, silver, s, 0.153, 0.047, 0, 0, -0.088)
  extrude(p, navy, s, 0.049, 0.028, 0, 0.069, 0.099).scale.setScalar(0.91)
  extrude(p, metal(0x245994, 0.46), s, 0.037, 0.03, 0, 0.132, 0.157).scale.setScalar(0.83)
  check(group(p, 0, 0.844, 0), 0.245, 1.79)
}
export function model(parent, i) {
  const base = group(parent)
  plinth(base, !i)
  const body = group(base)
  if (!i) return { base, body, coin: bitcoin(body) }
  ;[null, wallet, transactions, nodes, mining, chain, shield][i](body)
  batch(body)
  return { base, body }
}
