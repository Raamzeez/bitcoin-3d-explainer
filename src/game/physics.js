// A single continuous height field. The mesh, movement, map and camera all
// sample these coordinates. District numbers follow the book's chapter order.
export const regions = [
  ['Ledger Bay', 0, 0, 2.3, 0xffab38],
  ['Fingerprint Falls', 0, -52, 5, 0x23d6db],
  ['Key Observatory', 44, -78, 12, 0xa683ff],
  ['Coin Orchard', 81, -35, 5, 0xf9a036],
  ['Split Signal', 62, 10, 3, 0xff5d77],
  ['Mining Caldera', 98, 57, 10, 0xf47e41],
  ['Fork Ridge', 53, 76, 7, 0x50b8ff],
  ['Halving Heights', 9, 99, 4, 0xffbf35],
  ['Merkle Grove', -40, 75, 6, 0x58c54f],
  ['Relay Harbor', -84, 46, 2, 0x5dd7ed],
  ['Script Sanctuary', -61, 3, 8, 0xa588ef],
  ['Lightning Strait', -95, -43, 1, 0xffde45],
  ['Beacon Summit', -52, -81, 15, 0xff6499],
  ['The Workshop', 6, 48, 3, 0x49cda2],
].map(([name, x, z, y, color], i) => ({ name, x, y, z, color, i }))
export const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n))
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function smooth(a, b, n) {
  const f = clamp((n - a) / (b - a))
  return f * f * (3 - 2 * f)
}
export function nearest(p) {
  let best = regions[0],
    min = Infinity
  for (const r of regions) {
    const d = distance(p, r)
    if (d < min) {
      min = d
      best = r
    }
  }
  return best
}
export const links = [
  [0, 1],
  [0, 4],
  [0, 10],
  [0, 13],
  [13, 9],
  [13, 6],
  [13, 7],
  [13, 8],
  [1, 12],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [8, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [1, 3],
  [1, 10],
  [4, 6],
]
export const roads = links.map(([from, to], i) => {
  const a = regions[from],
    b = regions[to],
    dx = b.x - a.x,
    dz = b.z - a.z
  const l = Math.hypot(dx, dz),
    turn = i === 0 ? 0 : Math.sin(i * 6.8) * 7
  const path = []
  for (let j = 0; j <= 10; j++) {
    const f = j / 10,
      curve = turn * Math.sin(f * Math.PI)
    path.push({ x: a.x + f * dx + (curve * dz) / l, z: a.z + f * dz - (curve * dx) / l })
  }
  return path
})
export function ground(x, z) {
  const r = Math.hypot(x, z)
  let y =
    3 +
    1.7 * Math.sin(x * 0.108 + 1.3) * Math.cos(z * 0.077) +
    1.47 * Math.cos((x + z) * 0.122) +
    0.77 * Math.sin(z * 0.21)
  y += 6.3 * Math.exp(-((x + 46) ** 2 + (z + 77) ** 2) / 880) + 3.6 * Math.sin(0.051 * x - 0.017 * z)
  y -= 10 * smooth(107 + 8 * Math.sin(z * 0.09), 143, r)
  for (const a of regions) {
    const d = (x - a.x) ** 2 + (z - a.z) ** 2
    if (d < 1156) y += (a.y - y) * smooth(34, 15, Math.sqrt(d))
  }
  // The channel runs through town, broadens into a lagoon, then drains to sea.
  y -=
    5.5 * (1 - smooth(4, 10, Math.abs(z + 16 - 4 * Math.sin(x * 0.083)))) * (1 - smooth(18, 48, Math.abs(x)))
  y -= 5.1 * (1 - smooth(12, 29, Math.hypot(x + 28, z + 21)))
  y -= 6 * (1 - smooth(9, 19, Math.abs(x + 97 + Math.sin(z * 0.095) * 5))) * smooth(-19, -32, z)
  return y
}
export const waterY = 0.14
export const surface = (x, z) => Math.max(waterY, ground(x, z))
export function spawn(i = 0) {
  const a = regions[i],
    x = a.x,
    z = a.z + (i === 0 ? 11.5 : 14)
  return {
    x,
    z,
    y: surface(x, z),
    vx: 0,
    vy: 0,
    vz: 0,
    face: Math.PI,
    on: true,
    fuel: 1,
    spin: 0,
    dash: 0,
    cool: 0,
    hover: false,
    skim: false,
    buffer: 0,
    grace: 0,
    flight: 0,
  }
}
export function groundAt(x, z, bridge) {
  let y = surface(x, z)
  if (bridge && Math.abs(x) < 3.55 && z < -6 && z > -29)
    y = Math.max(y, 2.3 + Math.sin(((-z - 6) / 23) * Math.PI) * 1.24)
  return y
}
// A tap jumps, holding opens the wing pack, releasing glides. Crossing the
// shallows automatically deploys a board. Both land and water refill the jets.
export function step(p, input, dt, bridge, obstacles, thermal = false) {
  const { x, z, hold } = input
  const length = Math.hypot(x, z),
    oldY = groundAt(p.x, p.z, bridge)
  // Fly the current hands-free, bank to reach the outer stars or break
  // away with a dash. Holding hover at the crest skips the current.
  if (thermal && p.y >= thermal.startY - 0.12 && !hold && !p.rail && p.dash <= 0 && p.vy > 0) {
    p.rail = { jet: thermal, f: 0, lane: 0 }
    input.sound?.('rail')
  }
  if (p.rail && (input.dash || hold)) p.rail = null
  if (p.rail) {
    const ride = p.rail
    ride.f = Math.min(1, ride.f + dt / ride.jet.duration)
    ride.lane = clamp(ride.lane + (input.steer || 0) * dt * 12, -3.2, 3.2)
    const q = ride.jet.path(ride.f, ride.lane)
    p.vx = (q.x - p.x) / dt
    p.vz = (q.z - p.z) / dt
    p.vy = 0
    p.fuel = 1
    p.hover = true
    p.skim = p.on = false
    p.cruise = q.y
    p.face = Math.atan2(p.vx, p.vz)
    Object.assign(p, q)
    if (ride.f === 1) p.rail = null
    return
  }
  p.grace = p.on ? 0.12 : p.grace - dt
  p.cool -= dt
  p.dash -= dt
  p.spin = Math.max(0, p.spin - dt)
  if (input.dash && p.cool <= 0) {
    p.cool = 0.85
    p.dash = 0.225
    p.spin = 0.39
    const a = length > 0.12 ? Math.atan2(x, z) : p.face
    p.vx = Math.sin(a) * 32
    p.vz = Math.cos(a) * 32
    input.sound?.('spin')
  }
  if (p.buffer > 0 && p.grace > 0) {
    p.cruise = p.y + 4.2
    p.on = false
    p.vy = 10.9
    p.buffer = p.grace = p.flight = 0
    input.sound?.('jump')
  }
  p.buffer -= dt
  p.flight += dt
  p.hover = !p.on && hold && p.fuel > 0 && p.flight > 0.15
  // A jet catches an approaching runner until they reach the crest.
  if (thermal && p.dash <= 0) {
    if (p.y < surface(thermal.x, thermal.z) + 15.5) {
      p.vx = (thermal.x - p.x) * 6
      p.vz = (thermal.z - p.z) * 6
    }
    p.vy = Math.max(10, p.vy)
    p.fuel = 1
    p.on = false
    p.cruise = p.y + 1
  } else if (p.hover) {
    p.fuel = Math.max(0, p.fuel - dt * 0.194)
    const target = Math.max(p.cruise ?? oldY + 4.2, oldY + 2.8)
    p.vy += (clamp((target - p.y) * 3.18, -4, 6.2) - p.vy) * (1 - Math.exp(-dt * 8))
  } else p.vy = Math.max(p.flight > 0.51 ? -9 : -15, p.vy - 26 * dt)
  const speed = p.skim ? 19 : p.hover ? 15 : 10.8
  if (p.dash <= 0 && (!thermal || p.y >= surface(thermal.x, thermal.z) + 15.5)) {
    const f = 1 - Math.exp(-dt * (p.on && !p.skim ? 20 : p.hover ? 9 : 6.7))
    p.vx += ((speed * x) / Math.max(1, length) - p.vx) * f
    p.vz += ((speed * z) / Math.max(1, length) - p.vz) * f
  }
  if (Math.hypot(p.vx, p.vz) > 0.43) {
    const diff = Math.atan2(p.vx, p.vz) - p.face
    p.face += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 17)
  }
  p.x += p.vx * dt
  p.z += p.vz * dt
  for (const o of obstacles) {
    if (o.gate?.done || p.y > o.top || Math.abs(o.x - p.x) > o.r) continue
    const d = distance(p, o)
    if (d < o.r) {
      if (d < 0.001) p.x += o.r
      else {
        p.x = o.x + ((p.x - o.x) * o.r) / d
        p.z = o.z + ((p.z - o.z) * o.r) / d
      }
    }
  }
  const radius = Math.hypot(p.x, p.z)
  if (radius > 145) {
    p.x *= 145 / radius
    p.z *= 145 / radius
  }
  const h = groundAt(p.x, p.z, bridge)
  if (p.on) p.y += h - oldY
  p.y += p.vy * dt
  if (p.y <= h) {
    if (!p.on && p.vy < -5) input.sound?.('land')
    p.y = h
    p.vy = 0
    p.on = true
    p.fuel = Math.min(1, p.fuel + dt * 0.97)
    p.hover = false
  } else p.on = false
  p.skim = p.on && h === waterY
}
