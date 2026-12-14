import { beats, assemblies } from './course.js'
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function contains(a, p, m = 0.12) {
  return !a.gone && Math.abs(p.x - a.x) <= a.w * 0.5 + m && Math.abs(p.z - a.z) <= a.d * 0.5 + m
}
// Distances are measured edge to edge. Each pattern is authored in the
// textbook script. Only a small neighborhood is rendered at a time.
export function course() {
  const pads = [],
    runs = []
  let x = 0,
    z = -5,
    y = 0,
    d = 25
  function add(id, kind, w, depth, dx = 0) {
    const a = { id, n: pads.length, kind, w, d: depth, x: x + dx, z, y, home: x + dx, base: y, origin: z }
    pads.push(a)
    return a
  }
  for (const beat of beats) {
    const { id, ch } = beat
    const path = []
    const late = ch > 3
    const travel = (depth, gap, dx, dy) => {
      z -= d * 0.5 + gap + depth * 0.5
      d = depth
      x += dx
      y += dy
    }
    if (!id) {
      const a = add(id, 'home', 25, d)
      a.target = { x: 0, y: 0, z: -8.3 }
      runs.push({ path, targets: [a] })
      continue
    }
    const start = x
    let prior = ''
    for (const k of beat.route) {
      const pattern = {
        b: ['bridge', 5.8, 10, 0, 0, 0],
        l: ['turn', late ? 4.5 : 6, 5, -4, 0, 0.5],
        r: ['turn', late ? 4.5 : 6, 5, 4, 0, 0.4],
        u: ['rise', 4.6, 4.5, 0, 1.45, 2.15],
        m: ['shuttle', 4.4, 4.7, 0, 0, late ? 3.5 : 2.3],
        p: ['orbit', 4.5, 4.6, 0, 0.35, 3],
        h: ['sweep', 7, 10, 0, 0, 1.45],
        c: ['crumble', late ? 3.65 : 5, 4, 0, -0.45, late ? 2.8 : 1.95],
        '^': ['spring', 6, 6, 0, 0, 2],
        s: ['rail', 3, 19, 0, 0, 0.35],
        f: ['fast', 5, 8, 0, 0, 1.5],
        t: ['tight', 2.55, 7, 0, 0.25, 3.3],
        v: ['drop', 6, 6, 0, -3, 3.5],
        a: ['arc', 5, 5, 6, 0.8, 1.8],
        k: ['arc', 5, 5, -6, 0.8, 1.8],
      }[k]
      let [kind, w, depth, dx, dy, gap] = pattern
      if (prior === '^') {
        dx = 0
        dy = 3.5
        gap = 5
      }
      if (prior === 'f') {
        dx = 0
        dy = -0.6
        gap = 8.1
      }
      if (y > 9 && dy >= 0 && prior !== '^') dy = -1.2
      if (y < -2 && dy < 0) dy = 0
      if (Math.abs(x + dx) > 17) dx = -dx
      if (k === 'm' && Math.abs(x) > 4) dx = -Math.sign(x) * 1.9
      if (!late && ch === 1) gap = Math.min(1.8, gap)
      travel(depth, gap, dx, dy)
      const a = add(id, kind, w, depth)
      path.push(a)
      prior = k
    }
    const stations = []
    if (assemblies[id]) {
      travel(21, 1.5, 0, 0)
      path.push(add(id, 'hub', 13, 21))
      const labels = assemblies[id][1]
      labels.forEach((text, i) => {
        const side = i % 2 === 0 ? -1 : 1
        const sat = add(id, 'satellite', 5, 5, side * (ch === 1 ? 9 : 11))
        sat.origin = sat.z = z + (i < 2 ? 4 : -4)
        sat.base = sat.y = y + (i < 2 ? 0.85 : 1.42)
        sat.text = text
        stations.push(sat)
      })
    }
    const fork = beat.labels.length > 1
    if (fork) {
      travel(6, 1, 0, 0)
      path.push(add(id, 'launch', 10, 6))
    }
    const big = beat.j === 0 && !fork
    const depth = fork ? 6 : big ? 14 : 8
    const gap =
      prior === '^'
        ? 5
        : fork
          ? 2.2
          : prior === 's'
            ? 0.1
            : ch === 1
              ? 1.2
              : late && id % 4 === 2
                ? 5.65
                : 2.2
    travel(depth, gap, 0, prior === '^' ? 3.4 : y > 3 ? -1.3 : y < -3 ? 1 : 0)
    const targets = beat.labels.map((label, i) => {
      const a = add(
        id,
        fork ? 'choice' : big ? 'plaza' : 'action',
        fork ? 5.7 : big ? 18 : 9,
        depth,
        fork ? (i ? 3.3 : -3.3) : 0,
      )
      a.choice = i
      a.target = { x: a.x, y, z }
      return a
    })
    if (fork) {
      // A wide landing after either branch prevents a blind diagonal jump.
      travel(5, 0.5, 0, 0)
      targets[beat.correct].exit = add(id, 'merge', 12, 5)
    }
    // An optional, harder line bends around the central path to a star.
    if (path.length >= 2 && id % 3 === 1) {
      const a = path[0],
        side = x > start ? -1 : 1
      const bonus = add(id, 'bonus', 3.3, 3.3)
      bonus.home = bonus.x = a.x + side * (a.w / 2 + 5.8)
      bonus.origin = bonus.z = a.z - 1
      bonus.y = bonus.base = a.y + 1
      path.push(bonus)
    }
    runs.push({ path, targets, stations })
  }
  return { pads, runs }
}
export function player(a) {
  return {
    x: a.x,
    y: a.y,
    z: a.z,
    face: Math.PI,
    vx: 0,
    vy: 0,
    vz: 0,
    on: a,
    grace: 0.1,
    extra: true,
    buffer: 0,
    spin: 0,
    boost: 0,
  }
}
export function motion(a, t) {
  if (a.kind === 'shuttle') a.x = a.home + Math.sin(t * 1.56 + a.n) * 2
  if (a.kind === 'orbit') {
    a.x = a.home + Math.sin(t * 1.36 + a.n) * 2.35
    a.z = a.origin + Math.cos(t * 1.36 + a.n) * 1.45
  }
  if (a.kind === 'crumble' && a.hit !== undefined) {
    a.gone = t - a.hit > 1.16
    if (t - a.hit > 3.65) {
      a.gone = false
      delete a.hit
    }
  }
  if (a.kind === 'sweep') a.beam = a.z + Math.sin(t * 1.62 + a.n) * 2.5
}
export function step(p, pads, input, dt, t) {
  for (const a of pads) {
    const { x, z } = a
    motion(a, t)
    if (p.on === a) {
      p.x += a.x - x
      p.z += a.z - z
    }
  }
  const rail = p.on?.kind === 'rail'
  let { x, z } = input
  if (rail) {
    x = (p.on.x - p.x) * 1.6
    z = -1
  }
  const scale = (rail ? 17 : p.boost > 0 ? 13 : 8.7) / Math.max(1, Math.hypot(x, z))
  const k = 1 - Math.exp(-dt * (p.on ? 26 : 13))
  p.vx += (x * scale - p.vx) * k
  p.vz += (z * scale - p.vz) * k
  if (Math.hypot(p.vx, p.vz) > 0.36) {
    const delta = Math.atan2(p.vx, p.vz) - p.face
    p.face += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(dt * 19, 1)
  }
  p.grace = p.on ? 0.115 : p.grace - dt
  p.boost -= dt
  p.spin = Math.max(0, p.spin - dt)
  if (p.buffer > 0 && (p.grace > 0 || p.extra)) {
    if (p.grace <= 0) {
      p.extra = false
      p.spin = 0.39
    }
    p.vy = p.extra ? 11.7 : 10
    p.buffer = p.grace = 0
    p.on = null
    input.sound?.(p.extra ? 'jump' : 'spin')
  }
  p.buffer -= dt
  p.x += p.vx * dt
  p.z += p.vz * dt
  const before = p.y,
    last = p.on
  p.vy -= 29 * dt
  p.y += p.vy * dt
  p.on = null
  for (const a of pads) {
    if (!contains(a, p)) continue
    if (a.kind === 'sweep' && Math.abs(p.z - a.beam) < 0.24 && p.y < a.y + 0.63 && p.y > a.y - 0.1)
      return 'shock'
    if (before >= a.y && p.y <= a.y && p.vy <= 0) {
      p.y = a.y
      p.vy = 0
      p.extra = true
      p.on = a
      if (a.kind === 'crumble') a.hit ??= t
      if (a.kind === 'spring') {
        p.vy = 18.85
        p.on = null
        p.grace = 0
        p.buffer = 0
        input.sound?.('spring')
      } else if (a.kind === 'fast' && last !== a) {
        p.boost = 1.42
        input.sound?.('rail')
      } else if (!last) {
        p.landed = t
        input.sound?.('land')
      }
      if (a.kind === 'rail' && last !== a) input.sound?.('rail')
      break
    }
  }
}
