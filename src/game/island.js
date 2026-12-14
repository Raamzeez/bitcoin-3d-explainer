import { regions, surface, distance } from './physics.js'
// chapter, local position, altitude, model, inscription. A highlighted object
// is a live part of a machine. Receiving sockets light up as pieces arrive.
export const props = []
function prop(zone, kind, u, v, h, label = '', radius = 2.25) {
  const a = regions[zone],
    x = a.x + u,
    z = a.z + v
  props.push({ zone, kind, x, z, y: surface(x, z) + h, h, label, radius, n: props.length })
}
prop(0, 'letter', 0, 2, 1.4, '$30', 2.1)
prop(1, 'bit', 0, 3, 1.5, 'h ⇄ H')
prop(2, 'key', -5, 5, 1.4)
prop(2, 'lock', 5, -2, 2, '✓')
prop(2, 'falseLock', -6, -4, 2, '×')
prop(3, 'fruit', -7, 4, 1.4, '0.5')
prop(3, 'fruit', 7, 4, 1.4, '0.3')
prop(3, 'fruit', 10, -5, 1.4, '0.2')
prop(3, 'basket', 0, -2, 1.2, '0.7')
prop(4, 'piece', 0, 5, 1.3, '1 BTC')
prop(4, 'recipient', -7, -3, 1.2, 'Alice')
prop(4, 'recipient', 7, -3, 1.2, 'Bob')
for (let i = -1; i <= 1; i++) prop(5, 'gear', i * 7, i ? 2 : -3, 1.75, '', 3.1)
prop(6, 'weak', -7, -1, 2, '5 × 10')
prop(6, 'heavy', 7, -1, 2, '4 × 20')
for (let i = 0; i < 4; i++) prop(7, 'halo', 0, 2, 3.1 + i * 4.3, ['25', '12.5', '6.25', '3.125'][i], 2.9)
prop(8, 'leaf', -7, 5, 1.4, 'H1')
prop(8, 'branch', 7, -2, 3, 'H23')
for (const [x, z] of [
  [0, 6],
  [-9, 0],
  [1, -8],
  [10, 0],
])
  prop(9, 'relay', x, z, 1.8)
for (const [x, z] of [
  [-8, 4],
  [8, 4],
  [0, -7],
])
  prop(10, 'friend', x, z, 1.35)
for (const [x, z] of [
  [0, 7],
  [-4, -4],
  [1, -15],
  [8, -23],
  [3, -34],
  [-5, -45],
])
  prop(11, 'race', x, z, 1.82, '', 2.75)
prop(12, 'lamp', 0, 4, 3, '', 3)
prop(13, 'repair', -5, 3, 1.4, '1')
prop(13, 'repair', 5, -3, 1.4, '2')
export const items = regions.map((r) => props.filter((o) => o.zone === r.i))
export const beacons = [1, 2, 3, 6]
export function adventure(done = [], choice = 0) {
  const zones = regions.map((r, i) => ({
    done: done.includes(i),
    collected: new Set(),
    time: -100,
    choice: i === 4 ? choice : 0,
    flip: false,
    fail: -100,
  }))
  // Each jet feeds a suspended current. Its height profile and banked turns
  // are shared by the flight controller, the collectibles and the renderer.
  const springs = [
    [9, 101, 6],
    [17, -33, 2],
    [-42, 14, 12],
    [48, 50, 3],
    [-76, -32, 9],
  ].map(([x, z, i]) => {
    const end = regions[i],
      startY = surface(x, z) + 16
    const span = distance({ x, z }, end),
      dx = (end.x - x) / span,
      dz = (end.z - z) / span
    const path = (f, offset = 0) => {
      const curve = 7 * Math.sin(Math.PI * f) + offset
      return {
        x: x + dx * f * (span - 11) - dz * curve,
        z: z + dz * f * (span - 11) + dx * curve,
        y: startY + (end.y + 6 - startY) * f + 8 * Math.sin(Math.PI * f),
      }
    }
    return { x, z, path, startY, duration: (span - 11) / 23 }
  })
  let race = 0
  function live(o) {
    const a = zones[o.zone],
      n = a.collected.size
    if (o.kind === 'bit') return true
    if (a.done || a.collected.has(o)) return false
    switch (o.kind) {
      case 'lock':
      case 'falseLock':
      case 'recipient':
      case 'branch':
        return n === 1
      case 'basket':
        return n === 2
      case 'fruit':
        return n < 2 && o.label !== '0.2'
      case 'lamp':
        return beacons.every((i) => zones[i].done)
      case 'repair':
      case 'race':
      case 'halo':
        return items[o.zone][n] === o
      default:
        return true
    }
  }
  function touch(o, t, dash) {
    const a = zones[o.zone],
      n = a.collected.size
    if (!live(o)) return
    const rejected = o.kind === 'falseLock' || o.kind === 'weak'
    if (rejected) {
      a.fail = t
      return 'fail'
    }
    if (o.kind === 'gear' && !dash) return 'spin'
    a.time = t
    a.collected.add(o)
    if (o.kind === 'bit') a.flip = !a.flip
    if (o.kind === 'recipient') a.choice = items[4].indexOf(o)
    if (o.kind === 'race' && !n) race = t + 9
    const goal = [1, 1, 2, 3, 2, 3, 1, 4, 2, 4, 2, 6, 1, 2][o.zone]
    a.done = a.collected.size === goal
    return a.done ? 'win' : 'pickup'
  }
  function advance(t) {
    if (race && race < t && !zones[11].done) {
      zones[11].collected.clear()
      race = 0
      return true
    }
  }
  function reset(i) {
    if (i === 11) race = 0
    Object.assign(zones[i], { time: -100, done: false, flip: false, choice: 0, fail: -100 })
    zones[i].collected.clear()
  }
  return {
    zones,
    live,
    touch,
    reset,
    advance,
    springs,
    remaining: (t) => (race && !zones[11].done ? Math.max(0, race - t) : 0),
  }
}
