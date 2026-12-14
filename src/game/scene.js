import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { add, group, glow, batch, flat } from '../models.js'
import { texture } from '../models.js'
import { compute, computeTrial } from './labs.js'
import { items, props, beacons } from './island.js'
import { regions, ground, groundAt, surface, smooth, waterY, clamp, distance, roads } from './physics.js'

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
    const run = Math.min(1, Math.hypot(p.vx, p.vz) / 9),
      air = !p.on,
      bob = Math.sin(time * 3.32)
    root.rotation.y = cover ? -0.49 + Math.sin(time * 0.8) * 0.13 : p.face + (p.spin * 2 * pi) / 0.39
    root.rotation.x = !air && run > 0.5 ? 0.1 : 0
    body.position.y = 0.61 + 0.022 * bob + run * 0.051 * Math.abs(Math.sin(time * 13))
    head.rotation.z = 0.033 * bob
    head.rotation.x = cover ? -0.08 + bob * 0.022 : 0.05 * run
    for (const eye of eyes) eye.scale.y = Math.sin(time * 2.07) > 0.994 ? 0.075 : 1
    limbs.forEach(({ leg, arm, side, jet }) => {
      const swing = Math.sin(time * 13) * side * run
      leg.rotation.x = p.skim ? side * 0.27 : p.hover ? -0.31 : air ? side * 0.65 : swing * 0.76
      arm.rotation.x = air ? -0.53 * side : -swing
      arm.rotation.z =
        side * (cover && side === -1 ? 2.25 + Math.sin(time * 4.5) * 0.3 : air ? 1 : 0.18 + 0.08 * bob)
      jet.visible = p.hover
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
  return add(p, new T.Mesh(new T.PlaneGeometry(w, h), mat), x, y, z)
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
  const peaks = group(scene)
  for (let i = 0; i < 54; i++) {
    const angle = i * 2.4,
      r = 162 + rng() * 34,
      x = r * Math.cos(angle),
      z = r * Math.sin(angle),
      h = 8 + rng() * 33
    post(peaks, i % 2 ? teal : blue, 26, h + 19, x, (h - 19) / 2, z, 7.5)
    oval(peaks, ice, x, h, z, 8.2, 6, 8.2)
    for (let j = -2; j <= 2; j++)
      oval(peaks, cloud, x + j * 4, 19 + (i % 5) * 4, z, 6.2, 2 + (3 - Math.abs(j)) * rng() * 2.3, 6)
  }
  batch(peaks)
  const balloons = []
  for (let i = 0; i < 13; i++) {
    const b = group(scene)
    balloon(b, 0, 0, 0, [pink, jade, sunny, blue][i % 4])
    batch(b)
    b.position.x = i === 0 ? -20 : i === 1 ? 34 : 115 * Math.sin(i * 2.4)
    b.position.z = i < 2 ? -40 + i * 9 : 115 * Math.cos(i * 2.4)
    balloons.push(b)
  }
  return (p, t) => {
    sky.position.copy(p)
    for (const [i, b] of balloons.entries()) {
      b.position.y = 15 + (i % 5) * 3 + 1.45 * Math.sin(t * 0.55 + i)
      b.rotation.y = t * 0.13 + i
    }
  }
}

// Use the very same painted terrain for the in-game compass and travel map.
function islandTerrain(scene, rng) {
  const size = 320
  const map = texture((c, w, h) => {
    c.scale(w / size, h / size)
    c.translate(size / 2, size / 2)
    c.fillStyle = '#8ed54d'
    c.fillRect(-160, -160, size, size)
    function spot(x, z, r, color) {
      c.beginPath()
      c.arc(x, z, r, 0, 2 * pi)
      c.fillStyle = color
      c.fill()
    }
    for (const a of regions) {
      const gradient = c.createRadialGradient(a.x, a.z, 3, a.x, a.z, 35)
      gradient.addColorStop(
        0,
        [
          '#9dd648',
          '#51dda3',
          '#b4b2ff',
          '#badb48',
          '#ffe285',
          '#d56046',
          '#a1ddfe',
          '#fdce75',
          '#35cf86',
          '#43dfcb',
          '#938fd5',
          '#ffe185',
          '#6dc491',
          '#76c469',
        ][a.i],
      )
      gradient.addColorStop(1, 'rgba(140,221,70,0)')
      spot(a.x, a.z, 35, gradient)
    }
    for (let i = 0; i < 19000; i++)
      spot(rng() * 300 - 150, rng() * 300 - 150, 0.25 + rng() * 0.85, i % 2 ? '#0b954414' : '#ffff9127')
    c.lineCap = 'round'
    c.lineJoin = 'round'
    for (const [width, color] of [
      [5.95, '#589e5591'],
      [5.67, '#ffebb0'],
      [5.05, '#f5cf85'],
    ]) {
      c.lineWidth = width
      c.strokeStyle = color
      for (const path of roads) {
        c.beginPath()
        for (const pt of path) c.lineTo(pt.x, pt.z)
        c.stroke()
      }
      for (const a of regions) spot(a.x, a.z, 4.9 + width * 0.5, color)
    }
    for (let i = 0; i < 70000; i++)
      spot(rng() * 300 - 150, rng() * 300 - 150, 0.036 + rng() * 0.085, i % 2 ? '#ffffed52' : '#75643825')
  }, 2048)
  map.anisotropy = 8
  const geo = new T.PlaneGeometry(size, size, 240, 240)
  geo.rotateX(-pi / 2)
  const pos = geo.attributes.position,
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      y = ground(x, z)
    pos.setY(i, y)
    const shade = 0.87 + 0.12 * Math.sin(x * 0.4) * Math.sin(z * 0.55)
    colors.push(shade, shade, shade)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  geo.computeVertexNormals()
  const mat = new T.MeshLambertMaterial({ map, vertexColors: true })
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying float altitude;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\naltitude=position.y;')
    shader.fragmentShader =
      'varying float altitude;\n' +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        `#include <map_fragment>
  diffuseColor.rgb=mix(vec3(1.,.78,.39),diffuseColor.rgb,smoothstep(.24,1.21,altitude));`,
      )
  }
  const mesh = add(scene, new T.Mesh(geo, mat))
  mesh.receiveShadow = true
  const time = { value: 0 }
  const ocean = add(
    scene,
    new T.Mesh(
      new T.PlaneGeometry(490, 490),
      new T.ShaderMaterial({
        uniforms: { time },
        vertexShader:
          'varying vec3 v; void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}',
        fragmentShader: `uniform float time;varying vec3 v;void main(){
    float a=sin(v.z*3.+sin(v.x*.84+time)+time*1.6)+sin(v.z*2.+v.x*.89-time);
    float f=.5+.5*sin(v.x*.062+v.z*.084+time*.3);
    vec3 col=mix(vec3(.005,.46,.86),vec3(.025,.83,.76),f);
    col+=.38*smoothstep(1.79,1.96,a);
    col=mix(col,vec3(.61,.86,1.),smoothstep(44.,155.,length(cameraPosition-v)));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`,
      }),
    ),
    0,
    waterY,
    0,
  )
  ocean.rotation.x = -pi / 2
  return { time, map: map.image }
}
function cable(a, m, points, w = 0.1) {
  const curve = new T.CatmullRomCurve3(points.map((x) => new T.Vector3(...x)))
  add(a, new T.Mesh(new T.TubeGeometry(curve, 28, w, 6, false), m))
  return curve
}
function palm(a, x, z, s) {
  const p = group(a, x, 0, z)
  p.scale.setScalar(s)
  for (let i = 0; i < 7; i++)
    post(
      p,
      i % 2 ? bronze : wood,
      0.24 - i * 0.012,
      0.55,
      i * i * 0.017,
      0.245 + i * 0.49,
      0,
      0.206 - i * 0.012,
    ).rotation.z = -0.032 * i
  for (let j = 0; j < 9; j++) {
    const f = group(p, 0.67, 3.36, 0)
    f.rotation.y = j * 2.4
    for (let k = 0; k < 4; k++) {
      const b = group(f, 0.3 + k * 0.59, 0.28 * Math.sin(k * 1.28) + k * (j % 2 ? 0.19 : -0.1), 0)
      b.rotation.z = 0.43 - 0.42 * k + (j % 2 ? 0.18 : -0.1)
      oval(b, [mint, jade, leaf, lime][j % 4], 0, 0, 0, 0.58, 0.14, 0.45 - k * 0.068)
    }
  }
  for (let j = 0; j < 3; j++)
    oval(p, orange, 0.67 + Math.cos(j * 2.1) * 0.31, 3.22, Math.sin(j * 2.1) * 0.31, 0.216)
}
function landscape(scene, rng, obstacles) {
  // Reuse a small set of detailed trees instead of duplicating geometry.
  const prototypes = []
  for (let k = 0; k < 5; k++) {
    const a = new T.Group()
    if (k === 0) palm(a, 0, 0, 1)
    else if (k === 1 || k === 2) crown(a, 0, 0, k === 1 ? blossom : lilac)
    else tree(a, 0, 0, 1, k === 3 ? lime : mint)
    batch(a)
    prototypes.push(a)
  }
  const trees = []
  function plant(x, z, k, s) {
    const y = ground(x, z)
    const a = add(scene, prototypes[k].clone(), x, y, z)
    a.rotation.y = rng() * 6.28
    a.scale.setScalar(s)
    a.traverse((o) => {
      if (o.isMesh) o.castShadow = true
    })
    trees.push(a)
    obstacles.push({ x, z, r: 0.43 + s * 0.2, top: y + 2.3 * s })
  }
  for (const s of sides) {
    plant(s * 8.71, 6.1, 0, 1.12)
    plant(s * 11.5, -1, 1, 1.37)
    plant(s * 15, -9, 0, 1.3)
  }
  const pathpoints = roads.flat()
  for (let i = 0; i < 545; i++) {
    const x = rng() * 264 - 132,
      z = rng() * 264 - 132
    const y = ground(x, z)
    if (
      y < 0.45 ||
      Math.hypot(x, z) < 17 ||
      props.some((o) => Math.hypot(o.x - x, o.z - z) < 5) ||
      regions.some((r) => Math.hypot(x - r.x, z - r.z) < 14) ||
      pathpoints.some((p) => Math.hypot(x - p.x, z - p.z) < 5)
    )
      continue
    plant(x, z, y < 1.75 ? 0 : Math.floor(5 * rng()), 0.77 + rng() * 0.95)
  }
  const plants = new T.Group()
  for (let s of sides) post(plants, leaf, 0.11, 0.42, s * 0.08, 0.18, 0, 0).rotation.z = -s * 0.48
  for (let k = 0; k < 5; k++)
    oval(plants, white, Math.cos(k * 1.26) * 0.139, 0.49 + Math.sin(k * 1.26) * 0.139, 0, 0.105)
  oval(plants, sunny, 0, 0.49, 0.074, 0.12)
  batch(plants)
  const flowers = []
  for (const s of sides)
    for (let i = 0; i < 32; i++) {
      const x = (3.7 + rng() * 4) * s,
        z = rng() * 17 - 3
      if (Math.hypot(x, z) > 8.1) flowers.push([x, z])
    }
  for (let i = 0; i < 1300; i++) {
    const x = rng() * 244 - 122,
      z = rng() * 244 - 122
    if (ground(x, z) > 1.4 && !pathpoints.some((p) => Math.hypot(p.x - x, p.z - z) < 4)) flowers.push([x, z])
  }
  for (const part of plants.children) {
    const inst = new T.InstancedMesh(part.geometry, part.material, flowers.length)
    const obj = new T.Object3D()
    flowers.forEach(([x, z], i) => {
      obj.position.set(x, ground(x, z), z)
      obj.rotation.y = Math.sin(i) * 0.75
      obj.scale.setScalar(0.5 + (i % 13) * 0.069)
      obj.updateMatrix()
      inst.setMatrixAt(i, obj.matrix)
      if (part.material === white) inst.setColorAt(i, new T.Color([0xff5783, 0xffbd09, 0xffffff][i % 3]))
    })
    scene.add(inst)
  }
  const mills = []
  for (let i = 0; i < 14; i++) {
    const r = regions[i],
      x = r.x + 16,
      z = r.z - 15,
      y = ground(x, z)
    if (y < 0 || i % 3 === 1) continue
    const b = group(scene, x, y, z)
    post(b, white, 1.8, 10, 0, 5, 0, 0.98)
    post(b, coral, 1.68, 2.61, 0, 11, 0, 0)
    for (const h of [1, 4, 7]) box(b, teal, 0.64, 1.13, 0.31, 0, h, 1.71 - h * 0.07, 0.12)
    batch(b)
    const rot = group(b, 0, 9.59, 2)
    for (let j = 0; j < 4; j++) {
      const blade = group(rot)
      blade.rotation.z = (j * pi) / 2
      box(blade, wood, 0.21, 5.9, 0.17, 0, 3, 0)
      box(blade, cream, 1, 4.58, 0.2, 0.37, 3.66, 0, 0.09)
      box(blade, coral, 1.04, 0.6, 0.26, 0.37, 5.64, 0, 0.08)
    }
    oval(rot, sunny, 0, 0, 0.13, 0.58)
    batch(rot)
    mills.push(rot)
    obstacles.push({ x, z, r: 2.2, top: y + 11 })
  }
  return (p, t, camera) => {
    for (const m of mills) m.rotation.z = t * 0.48
    for (const a of trees) {
      const d = distance(a.position, p)
      a.visible = d < 75 && (d > 21 || distance(a.position, camera) > 16)
    }
  }
}

function counter(parent, x, y, z, w, h) {
  const map = texture(() => {}, 512, Math.round((512 * h) / w))
  map.anisotropy = 4
  const ctx = map.image.getContext('2d')
  add(
    parent,
    new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: true })),
    x,
    y,
    z,
  )
  let last
  return (s, c = '#fff8ca') => {
    if (last === s) return
    last = s
    const { width, height } = map.image
    ctx.clearRect(0, 0, width, height)
    if (s === '') {
      map.needsUpdate = true
      return
    }
    ctx.fillStyle = '#112949'
    ctx.beginPath()
    ctx.roundRect(0, 0, width, height, height * 0.34)
    ctx.fill()
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = '900 ' + height * 0.7 + 'px Arial'
    ctx.fillStyle = c
    ctx.fillText(s, width / 2, height * 0.554, width * 0.9)
    map.needsUpdate = true
  }
}
function bank(scene, game, obstacles) {
  const root = group(scene, 0, regions[0].y, 0),
    base = group(root)
  const rows = []
  for (const s of sides) {
    const x = s * 6.62,
      m = s < 0 ? coral : teal
    obstacles.push({ x, z: -2, r: 2.29, top: 10.6 })
    const house = group(base, x, 0, -2)
    post(house, white, 2.17, 0.51, 0, 0.25, 0)
    post(house, m, 1.98, 0.29, 0, 0.57, 0)
    for (let j = 0; j < 4; j++) {
      const dx = Math.sin((j * pi) / 2 + pi / 4) * 1.7,
        dz = Math.cos((j * pi) / 2 + pi / 4) * 1.7
      post(house, m, 0.142, 4.53, dx, 2.82, dz)
      post(house, cream, 0.232, 0.3, dx, 4.9, dz)
    }
    post(house, white, 2.31, 0.32, 0, 5.16, 0)
    post(house, m, 2.37, 0.25, 0, 5.36, 0)
    oval(house, m, 0, 5.46, 0, 2.12, 1.51, 2.12)
    post(house, cream, 0.065, 1.44, 0, 7.32, 0)
    oval(house, sunny, 0, 8.06, 0, 0.16)
    box(house, m, 1.41, 0.75, 0.12, 0.69, 7.58, 0, 0.055)
    box(house, white, 4.55, 1.62, 0.56, 0, 5.41, 2.64, 0.27)
    sign(house, s < 0 ? 'ALICE' : 'BOB', 0, 5.46, 2.95, 3.83, 1.09, '#132d4b')
    const display = counter(root, x, 1.41, 0.31, 3.47, 1.35)
    const pile = []
    for (let j = 0; j < 10; j++) {
      const stack = group(root, x, 1.32 + j * 0.36, -2)
      post(stack, orange, 1.14, 0.35, 0, 0, 0)
      post(stack, sunny, 1.17, 0.289, 0, 0.022, 0)
      post(stack, cream, 1.155, 0.042, 0, 0.148, 0)
      batch(stack)
      pile.push(stack)
    }
    rows.push({ pile, display })
    bot(base, x * 0.57, 2.44, m)
    for (let j = 0; j < 4; j++) {
      post(base, navy, 0.082, 1.31, (3.6 + j * 1.81) * s, 0.66, -5.48)
      oval(base, neon, (3.6 + j * 1.81) * s, 1.38, -5.48, 0.19)
      if (j < 3) box(base, white, 1.88, 0.13, 0.17, (4.51 + j * 1.81) * s, 0.96, -5.48)
    }
  }
  const wire = cable(
    base,
    cream,
    [
      [-6.62, 5, -2],
      [0, 7.15, -2],
      [6.62, 5, -2],
    ],
    0.097,
  )
  for (let i = 1; i <= 15; i++) {
    const q = wire.getPoint(i / 16)
    oval(base, i % 2 ? gold : neon, q.x, q.y, q.z, 0.152)
  }
  const pieces = []
  for (let i = 0; i < 3; i++) {
    const c = coin()
    c.scale.setScalar(1.74)
    root.add(c)
    pieces.push(c)
  }
  const bridge = []
  for (let i = 0; i < 23; i++) {
    const segment = group(root, 0, 0, -6.5 - i)
    box(segment, wood, 7.02, 0.42, 0.99, 0, -0.27, 0, 0.11)
    box(segment, cream, 6.95, 0.143, 0.952, 0, -0.085, 0, 0.053)
    for (const s of sides) {
      box(segment, jade, 0.23, 0.59, 1, s * 3.41, 0.25, 0, 0.07)
      if (i % 3 === 0) {
        post(segment, teal, 0.16, 1.36, s * 3.41, 0.68, 0)
        oval(segment, neon, 3.41 * s, 1.39, 0, 0.2)
      }
    }
    batch(segment)
    bridge.push(segment)
  }
  batch(base)
  base.traverse((o) => {
    if (o.isMesh) o.castShadow = o.receiveShadow = true
  })
  return (t) => {
    const state = game.zones[0],
      dt = state.done ? t - state.time : -1
    root.visible = true
    let arrived = 0
    pieces.forEach((piece, i) => {
      const f = clamp((dt - i * 0.37) / 1.16)
      piece.visible = f > 0 && f < 1
      if (f === 1) arrived++
      piece.position.set(-5.74 + 11.48 * f, 3.57 * (1 - f) + 2.62 * f + 3.44 * Math.sin(pi * f), 0.53)
      piece.rotation.y = t * 5
    })
    rows.forEach(({ pile, display }, i) => {
      const count = i ? 2 + arrived : 10 - arrived
      pile.forEach((piece, j) => (piece.visible = j < count))
      display('$' + count * 10)
    })
    bridge.forEach((segment, j) => {
      const f = smooth(1.43 + j * 0.035, 2.28 + j * 0.035, dt)
      segment.visible = f > 0
      segment.position.y = 1.24 * Math.sin(((j + 0.5) * pi) / 23) - (1 - f) * 4.2
      segment.rotation.z = (1 - f) * 0.88
    })
  }
}
function object(a, o) {
  const k = o.kind
  if (k === 'letter') {
    box(a, sunny, 2.24, 1.45, 0.43, 0, 0, 0, 0.18)
    for (const s of sides)
      box(a, cream, 1.31, 0.134, 0.128, 0.51 * s, 0.313, 0.215, 0.043).rotation.z = s * 0.57
    disk(a, orange, 0.43, 0.19, 0, -0.069, 0.257)
    sign(a, '$', 0, -0.069, 0.362, 0.66, 0.72, 'white')
  } else if (k === 'key') {
    hoop(a, sunny, 0.65, 0.187, -0.61, 0, 0)
    box(a, sunny, 1.55, 0.25, 0.26, 0.6, 0, 0, 0.067)
    for (const x of [0.8, 1.27]) box(a, sunny, 0.22, 0.56, 0.24, x, -0.24, 0, 0.042)
  } else if (k === 'gear') {
    for (let i = 0; i < 9; i++) {
      const part = group(a)
      part.rotation.z = (i * 2 * pi) / 9
      box(part, orange, 0.58, 0.82, 0.76, 0, 1.42, 0, 0.13)
    }
    disk(a, bronze, 1.42, 0.69, 0, 0, 0)
    disk(a, sunny, 1.28, 0.76, 0, 0, 0)
    disk(a, black, 0.99, 0.79, 0, 0, 0)
    sign(a, '⟳', 0, 0, 0.42, 1.89, 1.85, '#ffcf57')
  } else if (['race', 'halo', 'heavy', 'weak', 'lock', 'falseLock'].includes(k)) {
    const flatRing = k === 'halo'
    const ring = group(a)
    if (flatRing) ring.rotation.x = pi / 2
    hoop(ring, k === 'falseLock' ? red : orange, 2.45, 0.29, 0, 0, 0)
    hoop(ring, neon, 2.25, 0.085, 0, 0, 0.147)
    for (let j = 0; j < 12; j++)
      oval(ring, white, Math.cos((j * pi) / 6) * 2.45, Math.sin((j * pi) / 6) * 2.45, 0.24, 0.12)
  } else if (k === 'friend' || k === 'recipient') {
    bot(a, 0, 0, k === 'friend' ? purple : coral)
    a.scale.setScalar(1.26)
  } else if (k === 'piece' || k === 'fruit') {
    disk(a, orange, 0.98, 0.35, 0, 0, 0)
    disk(a, sunny, 0.88, 0.4, 0, 0, 0)
    hoop(a, cream, 0.78, 0.072, 0, 0, 0.21)
    sign(a, '₿', 0, 0, 0.24, 1.03, 1.34, 'white')
  } else if (k === 'basket') {
    post(a, wood, 1.14, 1.48, 0, 0, 0, 1.51)
    for (const y of [-0.57, 0.51]) post(a, sunny, 1.4 + y * 0.23, 0.18, 0, y, 0)
  } else if (k === 'relay' || k === 'lamp') {
    post(a, white, 0.71, 1.2, 0, -0.6, 0, 0.39)
    oval(a, teal, 0, 0.34, 0, 0.84)
    for (let j = 0; j < 3; j++)
      hoop(a, neon, 0.83 + j * 0.31, 0.053, 0, 0.98 + j * 0.31, 0).rotation.x = pi / 2
  } else {
    box(a, k === 'bit' ? navy : purple, 1.85, 1.85, 1.85, 0, 0, 0, 0.22)
    for (const s of sides) box(a, led, 1.91, 0.123, 1.91, 0, s * 0.68, 0, 0.053)
    if (k === 'bit') sign(a, '⟳', 0, 0, 0.954, 1.44, 1.48, '#ffdb69')
  }
  batch(a)
}
function tasks(scene, game) {
  const anchors = props.map((o) => {
    const root = group(scene, o.x, o.y, o.z)
    const obj = group(root)
    object(obj, o)
    const label = o.label
      ? group(
          root,
          0,
          ['weak', 'heavy', 'falseLock', 'lock'].includes(o.kind) ? 2.97 : o.kind === 'halo' ? 0 : 1.8,
          0,
        )
      : null
    if (label) {
      const w = Math.max(1.43, o.label.length * 0.44 + 0.92)
      box(label, navy, w, 1.02, 0.21, 0, 0, 0, 0.1)
      sign(label, o.label, 0, 0, 0.12, w - 0.16, 0.86, '#fff8c7')
    }
    const arrow = group(root, 0, label ? 2.92 : 2.19, 0)
    post(arrow, neon, 0, 0.67, 0, 0, 0, 0.465)
    post(arrow, orange, 0, 0.66, 0, -0.19, 0, 0.43)
    const shine = glow(root, 0xffb448, 4.9, 0, 0, 0.38, 0.53)
    return { o, obj, label, arrow, shine, root }
  })
  return (p, t, yaw) => {
    for (const { o, obj, label, arrow, shine, root } of anchors) {
      const a = game.zones[o.zone],
        live = game.live(o)
      const carrying =
        distance(regions[o.zone], p) < 27 &&
        a.collected.has(o) &&
        ['key', 'fruit', 'piece', 'friend', 'branch', 'leaf'].includes(o.kind) &&
        !a.done
      const fixed = [
        'recipient',
        'friend',
        'lock',
        'falseLock',
        'basket',
        'gear',
        'relay',
        'heavy',
        'weak',
        'lamp',
      ].includes(o.kind)
      root.visible =
        carrying ||
        (distance(o, p) < 58 &&
          (live || fixed || (o.kind === 'fruit' && o.label === '0.2') || (o.kind === 'race' && !a.done)))
      if (!root.visible) continue
      if (carrying) {
        const angle = t * 2 + items[o.zone].indexOf(o) * pi * 0.83
        root.position.set(
          p.x + 1.38 * Math.sin(angle),
          p.y + 1.8 + 0.25 * Math.sin(angle * 2),
          p.z + 1.38 * Math.cos(angle),
        )
      } else root.position.set(o.x, o.y + 0.115 * Math.sin(t * 2.6 + o.n), o.z)
      root.scale.setScalar(carrying ? 0.48 : 1)
      const gear = o.kind === 'gear'
      if (gear) obj.rotation.z = t * (a.collected.has(o) || a.done ? 5 : 0.38)
      else if (!['race', 'halo', 'heavy', 'weak', 'lock', 'falseLock'].includes(o.kind))
        obj.rotation.y = yaw + 0.26 * Math.sin(1.5 * t)
      if (label) {
        label.rotation.y = yaw
        label.visible = !carrying && distance(o, p) > 1.55
      }
      if (o.kind === 'bit') {
        const pressed = 1 - smooth(1.45, 1.93, t - a.time)
        root.position.y -= pressed * 2.54
        label.visible = label.visible && !pressed
      }
      if (o.kind === 'fruit') label.position.z = 1.23
      if (o.kind === 'halo') {
        label.position.z = 2.3
        label.position.x = 3.18
      }
      arrow.visible =
        live &&
        !(o.kind === 'bit' && t - a.time < 1.93) &&
        !['halo', 'race', 'lock', 'falseLock', 'heavy', 'weak'].includes(o.kind)
      arrow.position.y = (label ? 2.96 : 2.19) + 0.21 * Math.sin(t * 3.6)
      shine.visible =
        live &&
        !(o.kind === 'bit' && t - a.time < 1.93) &&
        !['halo', 'race', 'lock', 'falseLock'].includes(o.kind)
    }
  }
}
function districts(scene, game, obstacles) {
  const districts = regions.slice(1).map((r) => {
    const area = group(scene, r.x, r.y, r.z)
    const a = group(area),
      state = game.zones[r.i],
      list = items[r.i]
    const tick = []
    const barrier = (x, z, radius, height) =>
      obstacles.push({ x: r.x + x, z: r.z + z, r: radius, top: r.y + height })
    const position = (o) => [o.x - r.x, o.y - r.y, o.z - r.z]
    const lamp = group(area, r.i === 1 ? -9 : 0, 0, -4)
    const halo = hoop(lamp, led, 3, 0.09, 0, 0, 0)
    halo.rotation.x = pi / 2
    glow(lamp, 0xffdd46, 7, 0, 0, 0, 0.61)
    const diamond = add(lamp, new T.Mesh(new T.OctahedronGeometry(0.91), sunny))
    function wall(x, y, z, w, h) {
      box(a, navy, w + 0.23, h + 0.22, 0.41, x, y, z - 0.24, 0.17)
      return counter(area, x, y, z, w, h)
    }
    function online(x, y, z, rad = 0.5) {
      const m = oval(area, led, x, y, z, rad)
      tick.push(() => (m.visible = state.done))
    }
    function loom(from, to, i, lit) {
      const [x, y, z] = from,
        [u, v, w] = to
      const c = cable(a, steel, [from, [(x + u) / 2, (y + v) / 2 + 2, (z + w) / 2], to], 0.093)
      const packet = oval(area, led, 0, 0, 0, 0.32)
      tick.push((t) => {
        packet.visible = lit()
        packet.position.copy(c.getPoint((t * 0.73 + i * 0.24) % 1))
      })
    }
    function cube(x, y, z, m = blue) {
      box(a, m, 2.36, 2.36, 2.36, x, y, z, 0.23)
      for (const s of sides) box(a, cream, 2.46, 0.16, 2.46, x, y + s * 0.65, z, 0.07)
    }
    switch (r.i) {
      case 1: {
        for (const s of sides) {
          tower(a, s * 9, -0.6, -6, 12, teal)
          barrier(s * 9, -6, 2.53, 16)
          box(a, water, 3.66, 11, 0.91, s * 6.12, 5.34, -4.5)
          for (let j = 0; j < 9; j++) {
            const drop = box(
              area,
              foam,
              0.135,
              1 + 0.3 * (j % 3),
              0.21,
              s * 6.12 + Math.sin(j * 2.41) * 1.65,
              4,
              -4.01,
            )
            tick.push((t) => (drop.position.y = 11 - ((t * 7 + j * 1.76) % 11)))
          }
        }
        box(a, navy, 9.6, 8.76, 1.72, 0, 4.18, -5, 0.58)
        for (const x of [-3, 0, 3]) barrier(x, -5, 2, 8.56)
        const word = wall(0, 9.48, -4.17, 6.44, 1.88)
        const hashes = ['hello', 'Hello'].map((name) => compute(name))
        const panels = Array.from({ length: 64 }, (_, i) =>
          box(
            area,
            teal,
            0.895,
            0.895,
            0.42,
            ((i % 8) - 3.5) * 1.02,
            7.73 - Math.floor(i / 8) * 1.02,
            -4.02,
            0.106,
          ),
        )
        tick.push((t, dt) => {
          const k = state.flip ? 1 : 0
          word(k ? 'Hello' : 'hello')
          panels.forEach((b, i) => {
            const target = dt > 0.012 * i ? k : 1 - k
            const n = parseInt(hashes[target][i], 16)
            b.material = [
              mint,
              blue,
              pink,
              sunny,
              aqua,
              teal,
              orange,
              lilac,
              ice,
              purple,
              red,
              cream,
              greenLight,
              navy,
              coral,
              white,
            ][n]
            b.position.z = -4 + 0.31 * Math.sin(clamp((dt - i * 0.012) * 2) * pi)
          })
        })
        break
      }
      case 2: {
        const sphere = group(area, 0, 7, -7)
        oval(sphere, purple, 0, 0, 0, 2.37)
        for (let i = 0; i < 3; i++) {
          const orbit = group(sphere)
          orbit.rotation.set(i * 1.05, 0.43 * i, 0)
          hoop(orbit, i ? lilac : aqua, 3.64, 0.086, 0, 0, 0)
          oval(orbit, sunny, 3.65, 0, 0, 0.44)
        }
        batch(sphere)
        const door = group(area, 5, 0, -2)
        for (const x of [4, 6])
          obstacles.push({ x: r.x + x, z: r.z - 2, r: 1.15, top: r.y + 4.67, gate: state })
        for (const s of sides) box(door, teal, 2.12, 4.77, 0.31, s * 1.1, 2.19, 0, 0.15)
        const verdict = wall(0, 3, -5.8, 4.9, 1.66)
        tick.push((t, dt) => {
          door.position.y = state.done ? -5 * smooth(0, 0.71, dt) : 0
          sphere.rotation.y = t * 0.54
          verdict(
            state.done
              ? compute('verify')
              : t - state.fail < 2
                ? compute('tamper')
                : state.collected.size
                  ? '✓  /  ×'
                  : 'P = dG',
          )
        })
        break
      }
      case 3: {
        for (const o of list.slice(0, 3)) {
          const [x, , z] = position(o)
          crown(a, x, z - 3.55, leaf, 1.38)
          barrier(x, z - 3.55, 0.76, 4)
        }
        const change = wall(0, 4.83, -4.22, 10.25, 1.65)
        const money = [-3.2, 3.2].map((x, i) => {
          bot(a, x, -4, i ? teal : orange)
          const m = coin()
          area.add(m)
          return m
        })
        tick.push((t, dt) => {
          const n = state.collected.size,
            amount = n === 1 ? [...state.collected][0].label : n === 2 ? '0.8' : '0'
          change(state.done ? '0.7 + 0.09999 + 0.00001' : amount + '   →   0.7')
          money.forEach((o, i) => {
            const f = smooth(0, 1.25, dt)
            o.visible = state.done
            o.position.set((i ? 3.2 : -3.2) * f, 1.42 + f + 3 * Math.sin(f * pi), -2 - f * 2)
            o.scale.setScalar(i ? 1.45 : 2.5)
          })
        })
        break
      }
      case 4: {
        const result = wall(0, 6, -6, 7.8, 1.65)
        const payment = coin()
        area.add(payment)
        const rejected = group(area)
        for (const s of sides) box(rejected, red, 3, 0.52, 0.55, 0, 0, 0, 0.14).rotation.z = (s * pi) / 4
        tick.push((t, dt) => {
          payment.visible = rejected.visible = state.done
          const f = smooth(0, 1, dt),
            side = state.choice === 1 ? -1 : 1
          payment.position.set(side * 7 * f, 2.8 + Math.sin(pi * f) * 3, 5 - 8 * f)
          payment.rotation.y = t * 2.7
          payment.scale.setScalar(1.98)
          rejected.position.set(-side * 7, 2, -2)
          rejected.scale.setScalar(f)
        })
        for (let i = 1; i < 3; i++) {
          loom(position(list[0]), position(list[i]), 0, () => !state.done || i === state.choice)
          const mark = wall(i === 1 ? -7 : 7, 3.33, -3, 2, 1.44)
          tick.push(() =>
            mark(
              !state.done ? '?' : state.choice === i ? '✓' : '×',
              state.choice === i ? '#84ffe1' : '#ff876c',
            ),
          )
        }
        tick.push(() => result(state.done ? '1 BTC  →  ' + (state.choice === 1 ? 'Alice' : 'Bob') : '1 BTC'))
        break
      }
      case 5: {
        for (const x of [-11, -8, 8, 11]) {
          post(a, steel, 2.21, 10, x, 5, -7, 1.48)
          for (let i = 0; i < 6; i++) post(a, orange, 2 - i * 0.059, 0.28, x, 4 + i, -7)
          barrier(x, -7, 2.47, 10)
          for (let j = 0; j < 3; j++) {
            const spark = oval(area, neon, 0, 0, 0, 0.32)
            tick.push((t) => {
              spark.visible = state.collected.size > 0 || state.done
              spark.position.set(x + Math.sin(t * 3 + j), 10 + ((t * 4 + j * 3) % 8), -7 + Math.cos(t * 3))
            })
          }
        }
        const hash = wall(0, 6, -7, 12.33, 2.55)
        const block = group(area, 0, 1.74, -7)
        box(block, bronze, 3.3, 3.3, 3.3, 0, 0, 0, 0.34)
        for (const s of sides) box(block, neon, 3.39, 0.27, 3.39, 0, s * 0.93, 0, 0.12)
        const winning = compute('mine').split('•')[1].trim()
        tick.push((t, dt) => {
          const finished = state.done && dt > 1.6
          const value = Math.floor(state.collected.size ? t * 14 : 0)
          hash(finished ? winning : computeTrial(value))
          block.visible = finished
          block.position.y = 1.92 + Math.sin(t) * 0.32
          block.rotation.y = t * 0.92
        })
        break
      }
      case 6: {
        for (const s of sides) {
          const count = s < 0 ? 5 : 4
          const side = group(area)
          for (let n = 0; n < count; n++) {
            const b = group(side, s * (2.6 + 1.72 * n), 1.51 + n, -5.7 - n * 2.6)
            box(b, s < 0 ? coral : blue, 2.48, 2.48, 2.48, 0, 0, 0, 0.22)
            sign(b, s < 0 ? '10' : '20', 0, 0, 1.25, 2.1, 1.43, 'white')
            online(b.position.x, b.position.y + 1.46, b.position.z, 0.24)
          }
          const total = wall(s * 7, 5, -3.9, 3, 1.57)
          tick.push((t, dt) => {
            total(s < 0 ? '50' : '80')
            side.position.y = state.done ? smooth(0, 1.25, dt) * (s < 0 ? -9 : 2) : 0
          })
        }
        break
      }
      case 7: {
        const dial = group(area, 0, 5, -4.6)
        box(dial, navy, 7.13, 2.35, 0.41, 0, 0, -0.24, 0.17)
        const display = counter(dial, 0, 0, 0, 6.9, 2.13)
        const pile = []
        for (let i = 0; i < 16; i++)
          pile.push(post(area, i % 2 ? orange : sunny, 1.91, 0.84, -5, 0.5 + i * 0.89, -3))
        tick.push((t, dt) => {
          const n = state.done ? 4 : state.collected.size
          dial.position.y = 5 + (state.done ? 14 * (1 - smooth(0.42, 2.3, dt)) : n * 3.52)
          display(50 / 2 ** n + ' BTC')
          pile.forEach((o, i) => (o.visible = i < 16 / 2 ** n))
        })
        break
      }
      case 8: {
        for (let j = 0; j < 3; j++)
          for (let k = 0; k < 2 ** j; k++) {
            const x = ((k - (2 ** j - 1) * 0.5) * 20) / 2 ** j,
              y = 10 - j * 3.76
            cube(x, y, -6, j ? jade : sunny)
            if (j)
              loom(
                [x, y, -6],
                [x + ((k % 2 ? -1 : 1) * 10) / 2 ** j, y + 3.76, -6],
                k,
                () => state.done || (j === 2 && k < 2 && state.collected.size > 0),
              )
          }
        const root = wall(0, 12.55, -6, 8.21, 1.42)
        tick.push(() => root(state.done ? compute('root') : state.collected.size ? compute('pair') : 'H0'))
        break
      }
      case 9: {
        for (let i = 0; i < 4; i++) {
          const o = list[i],
            b = list[(i + 1) % 4]
          loom(position(o), position(b), i, () => state.done || state.collected.has(o))
          const [u, , z] = position(o),
            x = i === 0 ? -5 : u
          tower(a, x * 1.55, -0.45, z * 1.55, 6 + i * 1.42, blue)
          barrier(x * 1.55, z * 1.55, 2.45, 11)
          const roof = oval(area, led, x * 1.55, 10 + i * 1.42, z * 1.55, 0.86)
          tick.push(() => (roof.visible = state.collected.has(o) || state.done))
        }
        break
      }
      case 10: {
        for (const s of sides) {
          tower(a, s * 4.1, -0.5, 0, 7, lilac)
          barrier(s * 4.1, 0, 2.28, 9)
        }
        const door = group(area)
        for (const x of [-1.6, 0, 1.6])
          obstacles.push({ x: r.x + x, z: r.z, r: 1.1, top: r.y + 5, gate: state })
        for (let i = 0; i < 8; i++) post(door, purple, 0.188, 5, (i - 3.5) * 0.59, 2.5, 0)
        const tally = wall(0, 5.9, 0, 5.4, 1.65)
        tick.push((t, dt) => {
          tally((state.done ? 2 : state.collected.size) + ' / 2   ' + (state.done ? '✓' : ''))
          door.position.y = state.done ? -5.6 * smooth(0, 0.95, dt) : 0
        })
        break
      }
      case 11: {
        for (let i = 0; i < list.length; i++) {
          const [x, y, z] = position(list[i])
          const meter = counter(area, x, y + 3.54, z, 5.77, 1.28)
          tick.push(() => {
            const n = state.done ? 6 : state.collected.size
            meter(
              i !== n && !(n === 6 && i === 5)
                ? ''
                : n >= 6
                  ? '0.6  ⇄  0.4'
                  : n >= 3
                    ? '0.5  ⇄  0.5'
                    : '0.7  ⇄  0.3',
            )
          })
        }
        break
      }
      case 12: {
        const towerTop = group(area, 0, 15, -4)
        post(a, white, 3.96, 13, 0, 6.43, -4, 2.16)
        barrier(0, -4, 4.52, 20)
        for (let i = 0; i < 3; i++) post(a, coral, 3.76 - i * 0.55, 1.6, 0, i * 4 + 2.3, -4, 3.57 - i * 0.55)
        post(a, navy, 3.54, 0.66, 0, 13, -4)
        post(a, coral, 3.82, 3, 0, 18.8, -4, 0)
        oval(towerTop, neon, 0, 0, 0, 2)
        glow(towerTop, 0xffd842, 19, 0, 0, 0, 1)
        const ray = post(towerTop, flat(0xffeda3), 0.83, 74, 37, 0, 0, 5)
        ray.rotation.z = -pi / 2
        ray.material.transparent = true
        ray.material.opacity = 0.4
        ray.material.depthWrite = false
        for (let i = 0; i < 4; i++) {
          const lens = disk(area, led, 0.57, 0.29, (i - 1.5) * 1.44, 5.88, -0.32)
          sign(area, String(beacons[i] + 1), lens.position.x, 5.88, -0.15, 0.59, 0.72, 'white')
          tick.push(() => (lens.material = game.zones[beacons[i]].done ? led : navy))
        }
        tick.push((t) => {
          towerTop.visible = state.done
          towerTop.rotation.y = t * 0.77
        })
        break
      }
      case 13: {
        for (let j = 0; j < 3; j++) cube((j - 1) * 5, 3, -5, teal)
        for (let j = 0; j < 2; j++) {
          const link = box(area, beam, 3, 0.28, 0.38, j * 5 - 2.5, 3, -5)
          tick.push(() => (link.material = state.done || state.collected.size > j ? led : beam))
        }
        const check = wall(0, 5.61, -5, 5.92, 1.8)
        tick.push(() =>
          check(compute(state.done ? 'fixedLab' : state.collected.size ? 'partialLab' : 'editLab')),
        )
      }
    }
    batch(a)
    a.traverse((o) => {
      if (o.isMesh) o.castShadow = o.receiveShadow = true
    })
    return {
      area,
      r,
      update(t) {
        const dt = t - state.time
        lamp.visible = state.done
        lamp.position.y = (r.i === 1 ? 16.3 : r.i === 8 ? 15 : 8.1) + Math.sin(t * 2) * 0.39
        diamond.rotation.y = t * 1.5
        halo.scale.setScalar(0.8 + 0.21 * Math.sin(t * 3))
        for (const fn of tick) fn(t, dt)
      },
    }
  })
  return (p, t) => {
    for (const m of districts) {
      m.area.visible = distance(m.r, p) < (m.r.i === 12 ? 160 : 110)
      if (m.area.visible) m.update(t)
    }
  }
}
const greenLight = flat(0xbdff87)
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
export function scene(canvas, game) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const stage = new T.Scene(),
    cam = new T.PerspectiveCamera(52, 1, 0.09, 275)
  stage.fog = new T.FogExp2(0xb4ecff, 0.012)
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
  const obstacles = []
  const island = islandTerrain(stage, random)
  const flora = landscape(stage, random, obstacles)
  const town = bank(stage, game, obstacles)
  const updateDistricts = districts(stage, game, obstacles)
  const updateTasks = tasks(stage, game)
  const luma = guide(stage)
  const wings = []
  const board = group(hero, 0, 0, 0)
  box(board, navy, 1.17, 0.14, 2.09, 0, 0.04, 0, 0.07)
  box(board, orange, 1.23, 0.08, 1.84, 0, 0.12, 0, 0.04)
  for (const s of sides) {
    const arm = group(hero, s * 0.27, 0.65, -0.13)
    box(arm, white, 0.38, 0.23, 1.94, s * 0.08, 0, -0.42, 0.1).rotation.y = s * 0.34
    box(arm, orange, 0.38, 0.25, 0.44, s * 0.34, 0, -1.13, 0.1).rotation.y = s * 0.34
    const jet = post(arm, led, 0.018, 1.39, s * 0.05, -1.22, 0, 0.152)
    wings.push({ arm, jet, s })
    box(board, aqua, 0.08, 0.09, 1.81, s * 0.56, 0.082, 0, 0.04)
  }
  batch(board)
  const trail = Array.from({ length: 30 }, (_, i) => oval(stage, i % 2 ? neon : aqua, 0, 0, 0, 0.086))
  let index = 0
  const jets = game.springs.map((s) => {
    const a = group(stage, s.x, surface(s.x, s.z), s.z)
    for (let k = 0; k < 6; k++) hoop(a, k % 2 ? neon : aqua, 1.5, 0.062, 0, k * 0.5, 0).rotation.x = pi / 2
    return a
  })
  const prize = new T.Shape()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.22 : 0.47
    prize[i ? 'lineTo' : 'moveTo'](Math.sin((i * pi) / 5) * r, Math.cos((i * pi) / 5) * r)
  }
  prize.closePath()
  const geom = new T.ExtrudeGeometry(prize, {
    depth: 0.12,
    bevelThickness: 0.047,
    bevelSize: 0.033,
    bevelSegments: 2,
  })
  const stars = []
  for (const path of roads) {
    for (const [j, item] of path.entries()) {
      if (![2, 4, 6, 8].includes(j) || distance(item, regions[0]) < 14) continue
      const y = surface(item.x, item.z) + (j === 6 ? 5.3 : 1.15)
      stars.push(add(stage, new T.Mesh(geom, sunny), item.x, y, item.z))
    }
  }
  const currents = game.springs.map((jet) => {
    const ribbon = group(stage)
    const points = Array.from({ length: 41 }, (_, i) => {
      const q = jet.path(i / 40)
      return new T.Vector3(q.x, q.y - 0.14, q.z)
    })
    const curve = new T.CatmullRomCurve3(points)
    add(ribbon, new T.Mesh(new T.TubeGeometry(curve, 56, 0.103, 6, false), aqua))
    for (const [i, f] of [0.22, 0.41, 0.6, 0.79].entries()) {
      const q = jet.path(f)
      const ring = hoop(ribbon, teal, 3.98, 0.1, q.x, q.y + 1, q.z)
      ring.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), curve.getTangent(f))
      const star = jet.path(f, [0, 2.27, -2.27, 0][i])
      stars.push(add(stage, new T.Mesh(geom, sunny), star.x, star.y + 1, star.z))
    }
    batch(ribbon)
    return { ribbon, jet }
  })
  const routes = roads.map(([start, ...rest]) => {
    const route = [start, ...rest],
      end = route.at(-1)
    const path = route.map((p) => new T.Vector3(p.x, surface(p.x, p.z) + 0.32, p.z))
    const c = new T.CatmullRomCurve3(path)
    const pulse = oval(stage, aqua, 0, 0, 0, 0.24)
    glow(pulse, 0x42ffef, 7, 0, 0, 0)
    const line = add(stage, new T.Mesh(new T.TubeGeometry(c, 60, 0.066, 5, false), led))
    const from = regions.findIndex((a) => distance(a, start) < 0.01)
    return { pulse, line, from, c }
  })
  // Approach from any side. A sphere cast keeps the chase camera outside
  // scenery and the sampled relief keeps it above the hillside.
  const target = new T.Vector3(),
    position = new T.Vector3(),
    temp = new T.Vector3()
  let idle = 0,
    focus = 0,
    pivotX = 0,
    pivotZ = 0,
    flight = 0,
    camRadius = 10
  function reset(p) {
    idle = 0
    view.yaw = 0
    view.pitch = 0
    focus = p.y
    pivotX = p.x
    pivotZ = p.z
    flight = 0
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.55))
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    cam.fov = cam.aspect < 0.85 ? 67 : 54
    cam.updateProjectionMatrix()
  }
  new ResizeObserver(resize).observe(canvas)
  resize()
  function draw(p, t, dt, waiting, got, earn) {
    sky(p, t)
    island.time.value = t
    town(t)
    updateDistricts(p, t)
    updateTasks(p, t, view.yaw)
    move(p, t, waiting)
    const speed = Math.hypot(p.vx, p.vz),
      bank = game.zones[0]
    const surfaceY = groundAt(p.x, p.z, bank.done)
    shade.position.set(p.x, surfaceY + 0.083, p.z)
    shade.material.opacity = clamp(0.34 - (p.y - surfaceY) * 0.021, 0.08, 0.34)
    const lean = p.hover ? 0.21 : p.skim ? 0.11 : 0
    hero.rotation.x += lean
    board.visible = p.skim
    for (const { arm, jet, s } of wings) {
      arm.visible = p.hover
      arm.rotation.y = s * 1.41
      jet.scale.y = 0.89 + 0.18 * Math.sin(t * 31)
    }
    if (p.hover || p.dash > 0 || (p.skim && speed > 1)) {
      for (const s of sides) {
        const m = trail[index++ % trail.length]
        m.position.set(
          p.x + Math.cos(p.face) * s * 0.49,
          p.y + (p.hover ? 0.12 : 0.18),
          p.z - Math.sin(p.face) * s * 0.49,
        )
        m.scale.setScalar(0.106)
        m.userData.born = t
      }
    }
    for (const dot of trail) {
      const f = (t - (dot.userData.born ?? -10)) / 0.39
      dot.visible = f < 1
      if (dot.visible) {
        dot.scale.setScalar(0.109 * (1 - f))
        dot.position.y += dt * 0.89
      }
    }
    for (const jet of jets)
      jet.children.forEach((o, i) => {
        o.position.y = 0.13 + ((i * 0.76 + t * 2.64) % 4.56)
        o.scale.setScalar(1 - o.position.y * 0.13)
      })
    for (const { ribbon, jet } of currents)
      ribbon.visible = jet === p.rail?.jet || (distance(p, jet) < 44 && p.y - surfaceY > 5)
    for (const [i, o] of stars.entries()) {
      const d = distance(o.position, p)
      const behindPlayer =
        (o.position.x - p.x) * Math.sin(view.yaw) + (o.position.z - p.z) * Math.cos(view.yaw)
      o.visible =
        d < 45 &&
        !got.has(i) &&
        o.position.distanceTo(cam.position) > 4.3 &&
        !(behindPlayer > 1.6 && behindPlayer < camRadius && Math.abs(d - behindPlayer) < 0.24)
      if (!o.visible) continue
      o.rotation.y = t * 2.66 + i
      o.rotation.z = 0.18 * Math.sin(t * 2)
      if (d < 1.36 && Math.abs(p.y + 1 - o.position.y) < 1.25) {
        earn(i)
        burst(o.position, t, 10)
      }
    }
    for (const r of routes) {
      r.line.visible = r.pulse.visible = game.zones[r.from]?.done && distance(p, r.c.points[4]) < 64
      if (r.line.visible) r.pulse.position.copy(r.c.getPoint((t * 0.245) % 1))
    }
    for (const f of flecks) {
      const d = t - f.start
      f.mesh.visible = d < 0.85 && d >= 0
      if (f.mesh.visible) {
        f.mesh.position.set(f.x + d * f.dx * 2, f.y + d * (f.dy * 2 - 10 * d), f.z + d * f.dz * 2)
        f.mesh.scale.setScalar(1.88 * (1 - d / 0.85))
        f.mesh.rotation.set(d * 13, d * 5, d * 8)
      }
    }
    const rate = 1 - Math.exp(-dt * 7)

    const closeBank =
      smooth(16, 7, Math.hypot(p.x, p.z)) *
      (1 - smooth(0, 1, Math.abs(view.yaw))) *
      (1 - smooth(4, 9, p.y)) *
      (1 - smooth(0, 5, -p.z))
    const narrow = cam.aspect < 0.86
    // Widen the view as the player approaches the larger machines.
    let vista = 0
    for (const i of [1, 2, 6, 7, 8, 12]) {
      const r = regions[i]
      const weight =
        smooth(23, 10, distance(p, r)) *
        smooth(-4, 4, p.z - r.z) *
        (1 - smooth(0.26, 1.15, Math.abs(view.yaw)))
      vista = Math.max(vista, weight * (i === 12 ? 1.46 : 1))
    }
    flight += ((p.hover || p.skim ? 1 : 0) - flight) * rate
    focus += (p.y - focus) * rate
    pivotX += (p.x - pivotX) * (1 - Math.exp(-dt * 14))
    pivotZ += (p.z - pivotZ) * (1 - Math.exp(-dt * 14))
    const angle = clamp(
      0.31 + view.pitch + flight * (p.rail ? 0.025 : 0.21) - 0.109 * closeBank - 0.094 * vista,
      0.08,
      1.22,
    )
    // Pull back to show both ends of a completed transaction. Movement
    // remains live and leaving the landmark immediately blends the view out.
    let reveal = 0,
      center = 0,
      depth = 0
    for (const i of [2, 3, 4, 5, 6, 8, 10, 13]) {
      const state = game.zones[i],
        age = t - state.time,
        r = regions[i]
      if (!state.done || age > 3 || distance(p, r) > 18) continue
      reveal =
        smooth(0, 0.45, age) *
        (1 - smooth(1.8, 3, age)) *
        (1 - smooth(10, 18, distance(p, r))) *
        (1 - smooth(0.35, 1.75, Math.abs(view.yaw)))
      center = r.x
      depth = r.z + 3
    }
    const radius =
      reveal * (narrow ? 10 : 6) +
      (narrow ? 14.6 : 10.2) +
      flight * 2 +
      closeBank * (narrow ? 9 : 3.72) +
      vista * (narrow ? 6 : 4.1)
    target.set(pivotX, focus + 2.11 + 1.19 * closeBank + vista * 1.98, pivotZ)
    target.x += (center - target.x) * reveal * 0.79
    target.z += (depth - target.z) * reveal * 0.65
    position.set(Math.sin(view.yaw) * Math.cos(angle), Math.sin(angle), Math.cos(view.yaw) * Math.cos(angle))
    let r = radius
    for (let i = 1; i <= radius; i += 0.6) {
      temp.copy(target).addScaledVector(position, i)
      if (
        temp.y < surface(temp.x, temp.z) + 0.64 ||
        obstacles.some(
          (o) =>
            !o.gate?.done &&
            temp.y < o.top &&
            Math.abs(o.x - temp.x) < o.r &&
            Math.hypot(temp.x - o.x, temp.z - o.z) < o.r,
        )
      ) {
        r = Math.max(3.3, i - 0.41)
        break
      }
    }
    camRadius += (r - camRadius) * (r < camRadius ? 0.62 : rate)
    cam.position.copy(target).addScaledVector(position, camRadius)
    cam.position.y = Math.max(surface(cam.position.x, cam.position.z) + 0.6, cam.position.y)
    cam.lookAt(target)
    sun.target.position.set(p.x, p.y, p.z - 4)
    sun.position.set(p.x - 13, p.y + 21, p.z + 6)
    flora(p, t, cam.position)
    const side = 1.37 + 0.19 * Math.sin(t * 1.35)
    temp.set(
      p.x + Math.cos(view.yaw) * side,
      p.y + 1.67 + Math.sin(t * 3.74) * 0.18,
      p.z - Math.sin(view.yaw) * side - 0.36,
    )
    // If Pip stops to look around, Luma flies a little way toward the next object.
    if (speed > 1 || waiting) idle = 0
    else idle += dt
    if (idle > 1.35) {
      let nearest = null,
        dist = 22
      for (const o of props) {
        const d = distance(p, o)
        if (d > 2.3 && d < dist && game.live(o) && !game.zones[o.zone].done) {
          nearest = o
          dist = d
        }
      }
      if (nearest) {
        const f = smooth(1.35, 2.53, idle) * (0.72 + 0.28 * Math.sin(t * 2.5))
        const reach = Math.min(4.85, dist * 0.76) / dist
        temp.x += (p.x + (nearest.x - p.x) * reach - temp.x) * f
        temp.z += (p.z + (nearest.z - p.z) * reach - temp.z) * f
        temp.y += f * (0.68 + (nearest.y - p.y) * 0.18)
      }
    }
    luma.position.lerp(temp, distance(temp, luma.position) > 9 ? 1 : rate)
    luma.rotation.set(0, view.yaw - 0.33, 0.18 * Math.cos(t * 3.21))
    renderer.render(stage, cam)
  }
  return { view, reset, draw, burst, obstacles, map: island.map, starCount: stars.length }
}
