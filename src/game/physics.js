// Forward is -Z at the default camera angle. All positions are in world space.
export function course(zone) {
  const side = zone % 2 ? -1 : 1
  const pads = []
  const add = (x, z, y, w, d, kind, drift = 0) => {
    const pad = { x: side * x, home: side * x, z, y, w, d, kind, drift }
    pads.push(pad)
    return pad
  }
  add(0, -5, 0, 18, 23, 'start')
  const start = { x: 0, y: 0, z: 0 }
  const first = { x: 0, y: 0, z: -9.5 }
  const turn = [4, 9, 1, -7, 6, -6][zone % 6]
  if (!zone) add(1, -18, 0, 6, 6, 'bridge')
  else {
    add(turn * 0.25, -19, 0.45, 5, 4, 'tile')
    add(turn * 0.69, -24, 1.1, 4.7, 4, 'tile', zone % 3 === 1 ? 1.35 : 0)
  }
  const h = zone ? 1.5 : 0
  const stop = add(turn, zone ? -34 : -27, h, 16, 14, 'stop')
  const last = { x: stop.x, y: h, z: stop.z + 1 }
  const ledge = add(turn, stop.z - 10, h + 0.45, 9, 4.4, 'ledge')
  const forks = [-1, 1].map((s) => add(turn + s * 3.8, ledge.z - 5.7, h + 1.05, 5.7, 5, 'fork'))
  const exitX = turn + ((zone % 3) - 1) * 2.2
  add(exitX, ledge.z - 11.7, h + 1.65, 7, 4.8, 'tile', zone % 2 ? 0 : 1)
  if (zone > 1) {
    add(exitX + side * 4.5, ledge.z - 17.3, h + 2.1, 5.6, 4.2, 'tile', zone > 4 ? 1.25 : 0)
    add(exitX + side * 6, ledge.z - 23, h + 2.4, 5.5, 4.8, 'tile')
  }
  const end = add(
    exitX + (zone > 1 ? side * 4 : 0),
    ledge.z - (zone > 1 ? 31 : 20),
    h + (zone > 1 ? 2.65 : 2),
    13,
    11,
    'end',
  )
  return { pads, start, first, last, stop, ledge, forks, end }
}
export function player(pos) {
  return {
    x: pos.x,
    y: pos.y,
    z: pos.z,
    vx: 0,
    vy: 0,
    vz: 0,
    face: 0,
    on: pos,
    extra: true,
    grace: 0.1,
    buffer: 0,
  }
}
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export function contains(a, p, margin = 0.15) {
  return Math.abs(p.x - a.x) <= a.w / 2 + margin && Math.abs(p.z - a.z) <= a.d / 2 + margin
}
export function step(p, world, input, dt, t) {
  for (const a of world.pads) {
    if (!a.drift) continue
    const x = a.home + Math.sin(t * 1.4) * a.drift
    if (p.on === a) p.x += x - a.x
    a.x = x
  }
  const scale = 7.6 / Math.max(1, Math.hypot(input.x, input.z))
  const k = 1 - Math.exp(-dt * (p.on ? 28 : 15))
  p.vx += (input.x * scale - p.vx) * k
  p.vz += (input.z * scale - p.vz) * k
  if (Math.hypot(p.vx, p.vz) > 0.35) {
    const delta = Math.atan2(p.vx, p.vz) - p.face
    p.face += Math.atan2(Math.sin(delta), Math.cos(delta)) * Math.min(dt * 20, 1)
  }
  p.grace = p.on ? 0.11 : p.grace - dt
  if (p.buffer > 0 && (p.grace > 0 || p.extra)) {
    if (p.grace <= 0) p.extra = false
    p.vy = p.extra ? 10.6 : 9
    p.grace = 0
    p.buffer = 0
    p.on = null
    input.jump?.(p.extra)
  }
  p.buffer -= dt
  p.x += p.vx * dt
  p.z += p.vz * dt
  // Keep the bank's walkway open and prevent clipping through the pillars.
  if (Math.abs(p.z + 12) < 1.56 && Math.abs(p.x) > 2 && Math.abs(p.x) < 5.25) {
    const edge = Math.abs(p.x) < 3.625 ? 2 : 5.25
    if (Math.abs(Math.abs(p.x) - edge) < 1.56 - Math.abs(p.z + 12)) p.x = Math.sign(p.x) * edge
    else p.z = -12 + Math.sign(p.z + 12) * 1.56
  }
  const before = p.y
  p.vy -= 28 * dt
  p.y += p.vy * dt
  p.on = null
  for (const a of world.pads) {
    if (before >= a.y && p.y <= a.y && p.vy <= 0 && contains(a, p)) {
      p.y = a.y
      p.vy = 0
      p.on = a
      p.extra = true
    }
  }
}
