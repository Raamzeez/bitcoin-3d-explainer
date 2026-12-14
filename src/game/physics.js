// World coordinates use the top of each platform as the collision plane.
export function course(zone) {
  const profiles = [
    [0, 0.7, 1.25, 0.45, 1.25, 1.75, 0.85, 0.2],
    [0, 1.15, 0.55, 1.85, 0.9, 1.9, 1, 0.3],
    [0, 0.4, 1.35, 2.35, 1.25, 0.35, 1.15, 1.8],
    [0, 0.75, 1.5, 0.75, 1.6, 2.25, 1.2, 0.2],
    [0, 1.55, 0.5, 1.65, 0.7, 1.95, 0.65, 1.1],
  ]
  const levels = profiles[zone % 5],
    widths = [6.6, 3.1, 4.6, 2.85, 3, 4.6, 3.2, 5.1]
  const pads = []
  let x = 0
  levels.forEach((y, i) => {
    const w = widths[i]
    if (i) x += (widths[i - 1] + w) * 0.5 + 1.25 + (zone ? ((zone + i) % 3) * 0.42 : 0)
    pads.push({ x, y, base: y, w, moving: zone > 0 && [1, 3, 6].includes(i) && (zone + i) % 2 === 0 })
  })
  // One-way stacked platforms. Running off the previous ledge reaches the lower lane.
  pads[3].base = pads[3].y = pads[2].y - 1.05
  pads[3].moving = false
  pads.push({ ...pads[3], base: pads[2].y + 1.52, y: pads[2].y + 1.52 })
  pads[4].y = pads[4].base = pads[2].y + 0.1
  return pads
}
export function createPlayer() {
  return { x: 0, y: 0, vx: 0, vy: 0, face: 1, on: 0, extra: true, grace: 0.1, buffer: 0, checkpoint: 0 }
}
export function respawn(p, pads, index) {
  Object.assign(p, createPlayer(), { x: pads[index].x, y: pads[index].y, on: index, checkpoint: index })
}
export function step(p, pads, dir, dt, time, limit, fx) {
  for (let i = 0; i < pads.length; i++) {
    const b = pads[i]
    if (b.moving) b.y = b.base + 0.44 * Math.sin(time * 1.85 + i)
    if (p.on === i) p.y = b.y
  }
  p.buffer -= dt
  p.grace -= dt
  if (p.on !== null) {
    p.grace = 0.11
    p.extra = true
  }
  if (p.buffer > 0 && (p.grace > 0 || p.extra)) {
    const boost = p.grace <= 0
    if (boost) p.extra = false
    p.vy = boost ? 9.6 : 10.9
    p.on = null
    p.grace = 0
    p.buffer = 0
    fx(boost ? 'boost' : 'jump')
  }
  const speed = 6.8
  p.vx += Math.max(-45 * dt, Math.min(45 * dt, dir * speed - p.vx))
  if (dir) p.face = dir
  p.x = Math.max(-2.7, Math.min(limit, p.x + p.vx * dt))
  const old = p.y,
    ground = p.on
  p.vy -= 24 * dt
  p.y += p.vy * dt
  p.on = null
  if (p.vy <= 0) {
    for (const [i, b] of pads.entries()) {
      if (b.disabled || Math.abs(p.x - b.x) > b.w / 2 + 0.18 || old < b.y - 0.03 || p.y > b.y) continue
      p.on = i
      p.y = b.y
      p.vy = 0
      if (ground === null) fx('land')
      if (!b.moving) p.checkpoint = i
      break
    }
  }
  if (p.y < -4.5) {
    respawn(p, pads, p.checkpoint)
    fx('fall')
  }
}
