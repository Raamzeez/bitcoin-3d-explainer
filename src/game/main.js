import { scene } from './scene.js'
import { spawn, regions, nearest, distance, step, ground, surface } from './physics.js'
import { items, props, adventure } from './island.js'
import { pages } from './course.js'
import { notes } from './notes.js'
import { compute } from './labs.js'
import { soundtrack } from './music.js'
const $ = (id) => document.getElementById(id)
const canvas = $('scene'),
  sheet = $('sheet'),
  host = $('inside')
const storage = 'bitbound.isle.1',
  audio = soundtrack()
const state = { sound: true, done: [], stars: [], choice: 0 }
try {
  Object.assign(state, JSON.parse(localStorage.getItem(storage)))
} catch {}
const got = new Set(state.stars)
const game = adventure(state.done, state.choice)
const save = () => {
  state.done = regions.filter((a) => game.zones[a.i].done).map((a) => a.i)
  state.stars = [...got]
  state.choice = game.zones[4].choice
  try {
    localStorage.setItem(storage, JSON.stringify(state))
  } catch {}
}
const engine = canvas.getContext('webgl2', { antialias: true }) ? scene(canvas, game) : null
const held = new Set(),
  view = engine?.view || {}
const num = (n) => String(n).padStart(2, '0')
let p = spawn(),
  stick = { x: 0, z: 0 },
  waiting = true,
  t = 0,
  last = 0,
  zone = -1,
  fly = false,
  boost = false,
  since = 0,
  cinema = 0,
  cueUntil = 0,
  drawMapAt = 0
function sound() {
  audio.enable(state.sound)
  $('slash').style.display = state.sound ? 'none' : ''
  $('sound').ariaLabel = state.sound ? 'Mute music and sounds' : 'Play music and sounds'
}
sound()
$('sound').onclick = () => {
  state.sound = !state.sound
  sound()
  audio.start()
  save()
}
window.addEventListener('keydown', () => audio.start())
window.addEventListener('pointerdown', () => audio.start())
function hud() {
  $('number').textContent = 'Beacon Isle  /  ' + num(zone + 1)
  $('title').textContent = regions[zone].name
  $('steps').innerHTML = game.zones
    .map((a, i) => '<i class="' + (a.done ? 'past' : i === zone ? 'now' : '') + '"></i>')
    .join('')
  $('score').textContent = num(got.size)
}
function earn(i) {
  got.add(i)
  save()
  audio.sfx('star')
  hud()
  $('score').animate([{ transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 340 })
}
function stop() {
  held.clear()
  stick = { x: 0, z: 0 }
  fly = boost = false
  $('stick').firstElementChild.style.transform = ''
  p.vx = p.vz = p.buffer = 0
}
function start(i) {
  stop()
  props.forEach((o) => (o.inside = false))
  zone = i
  p = spawn(i)
  engine?.reset(p)
  waiting = i === 0
  since = t
  cinema = 0
  hud()
}
function open(title, html) {
  stop()
  audio.pause(true)
  $('caption').textContent = title
  host.innerHTML = html
  if (!sheet.open) sheet.showModal()
  sheet.scrollTop = 0
}
function close() {
  sheet.close()
  audio.pause(false)
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}
$('close').onclick = close
sheet.oncancel = (e) => {
  e.preventDefault()
  close()
}
const base = document.createElement('canvas')
base.width = base.height = 640
if (engine) {
  const ctx = base.getContext('2d')
  ctx.drawImage(engine.map, 0, 0, 640, 640)
  const map = ctx.getImageData(0, 0, 640, 640)
  for (let i = 0; i < map.data.length; i += 4) {
    const x = (i / 4) % 640,
      z = Math.floor(i / 2560)
    if (ground(x / 2 - 160, z / 2 - 160) < 0.22) map.data.set([41, 174, 206, 255], i)
  }
  ctx.putImageData(map, 0, 0)
}
function paint(map, mini) {
  const c = map.getContext('2d'),
    s = map.width / 2,
    scale = mini ? 2.51 : 2
  c.save()
  c.fillStyle = '#24a9ca'
  c.fillRect(0, 0, s * 2, s * 2)
  c.translate(s, s)
  if (mini) c.rotate(view.yaw)
  c.scale(scale, scale)
  if (mini) c.translate(-p.x, -p.z)
  c.drawImage(base, -160, -160, 320, 320)
  for (const a of regions) {
    const ok = game.zones[a.i].done
    c.beginPath()
    c.arc(a.x, a.z, mini ? 3.79 : 7, 0, Math.PI * 2)
    c.fillStyle = ok ? '#035655' : '#142647'
    c.fill()
    c.lineWidth = mini ? 1 : 1.45
    c.strokeStyle = ok ? '#6affc1' : '#fff'
    c.stroke()
    c.fillStyle = ok ? '#6affc1' : '#ffcb4e'
    c.font = '900 ' + (mini ? 5 : 8) + 'px Arial'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(ok ? '✓' : a.i + 1, a.x, a.z + 0.2)
  }
  if (mini) {
    for (const jet of game.springs) {
      c.strokeStyle = '#014e70'
      c.fillStyle = '#69fffa'
      c.lineWidth = 0.67
      c.beginPath()
      c.arc(jet.x, jet.z, 2.2, 0, 2 * Math.PI)
      c.fill()
      c.stroke()
    }
    for (const o of props)
      if (game.live(o) && distance(o, p) < 58) {
        c.fillStyle = '#ff731b'
        c.strokeStyle = 'white'
        c.lineWidth = 0.55
        c.beginPath()
        c.arc(o.x, o.z, 1.77, 0, 2 * Math.PI)
        c.fill()
        c.stroke()
      }
  }
  c.translate(p.x, p.z)
  c.rotate(-view.yaw)
  c.beginPath()
  c.moveTo(0, -6.3)
  c.lineTo(4.55, 4.11)
  c.lineTo(0, 2.73)
  c.lineTo(-4.55, 4.11)
  c.closePath()
  c.fillStyle = '#fff'
  c.strokeStyle = '#0a284b'
  c.lineWidth = 1.1
  c.fill()
  c.stroke()
  c.restore()
}
function go(i) {
  close()
  start(i)
}
function map() {
  if (!engine) return book()
  open(
    'Beacon Isle · ' + state.done.length + ' / 14',
    '<h2>Island map</h2><canvas id="atlas" width="640" height="640" aria-label="Island destinations"></canvas><div class="places">' +
      regions
        .map((a) => '<button data-to="' + a.i + '"><em>' + num(a.i + 1) + '</em> ' + a.name + '</button>')
        .join('') +
      '</div><button id="notes">Field guide</button>',
  )
  const atlas = $('atlas')
  paint(atlas, false)
  atlas.onclick = (e) => {
    const r = atlas.getBoundingClientRect()
    go(
      nearest({
        x: ((e.clientX - r.left) / r.width) * 320 - 160,
        z: ((e.clientY - r.top) / r.height) * 320 - 160,
      }).i,
    )
  }
  host.querySelectorAll('[data-to]').forEach((b) => (b.onclick = () => go(+b.dataset.to)))
  $('notes').onclick = () => book(zone)
}
function book(i = zone) {
  const a = regions[i]
  const rows = pages.filter((page) => page.ch === i + 1)
  open(
    'Field guide · ' + num(i + 1),
    '<h2>' +
      a.name +
      '</h2>' +
      rows
        .map((page) => {
          return (
            '<h3>p. ' +
            page.number +
            ' · ' +
            page.title +
            '</h3><p>' +
            notes[page.number - 3] +
            '</p><details><summary>Worked examples</summary>' +
            page.examples
              .map(
                (b) =>
                  '<div class="figure">' +
                  b
                    .split('|')
                    .map((x) => (x[0] === '@' ? compute(x.slice(1)) : x))
                    .join('  ·  ') +
                  '</div>',
              )
              .join('') +
            '</details>'
          )
        })
        .join('') +
      '<button id="next">Next chapter →</button><button id="visit" class="primary">Visit ' +
      a.name +
      '</button><button id="return">Island map</button>',
  )
  $('next').onclick = () => book((i + 1) % 14)
  $('visit').hidden = $('return').hidden = !engine
  $('visit').onclick = () => go(i)
  $('return').onclick = map
}
function pause() {
  open(
    'Beacon Isle',
    '<h2>' +
      regions[zone].name +
      '</h2><p>Run with WASD or the arrow keys. Hold Space to hover, release to coast down, and tap Shift to dash. Updrafts carry you onto sky trails. Steer sideways for stars or dash to leave. Drag or use Q and E to turn. R faces north.</p><p>On a touchscreen, hold ↑ for flight and tap » to dash. Orange dots point to active objects. Touch the compass to travel. F opens optional textbook notes.</p><button id="resume" class="primary">Resume</button><button id="travel">Island map</button><button id="notes">Field guide</button><button id="again">Replay this area</button><a href="index.html">Explore Bitcoin Atlas ↗</a>',
  )
  $('resume').onclick = close
  $('travel').onclick = map
  $('notes').onclick = () => book()
  $('again').onclick = () => {
    game.reset(zone)
    save()
    go(zone)
  }
}
$('pause').onclick = pause
$('compass').onclick = $('route').onclick = map
$('guideLink').onclick = () => book()
window.onkeydown = (e) => {
  if (!engine && e.code !== 'KeyF') return
  if (sheet.open || e.altKey || e.metaKey || e.ctrlKey) return
  if (
    !'KeyW KeyA KeyS KeyD KeyM KeyR KeyQ KeyE KeyF ArrowUp ArrowDown ArrowLeft ArrowRight ShiftLeft ShiftRight Escape Space'
      .split(' ')
      .includes(e.code)
  )
    return
  if (e.code === 'Space' && e.target.matches('button:focus-visible')) return
  e.preventDefault()
  if (e.repeat) return
  if (e.code === 'Escape') return pause()
  if (e.code === 'KeyM') return map()
  if (e.code === 'KeyF') return book()
  if (e.code === 'KeyR') {
    view.pitch = view.yaw = 0
    return
  }
  held.add(e.code)
  if (e.code === 'Space') p.buffer = 0.14
  if (e.code.startsWith('Shift')) boost = true
}
window.onkeyup = (e) => held.delete(e.code)
window.onblur = stop
function drag(el, start, move, end) {
  let id
  el.onpointerdown = (e) => {
    e.preventDefault()
    if (id !== undefined) return
    id = e.pointerId
    el.setPointerCapture(id)
    start(e)
  }
  el.onpointermove = (e) => {
    if (e.pointerId === id) move(e)
  }
  el.onlostpointercapture = (e) => {
    if (e.pointerId === id) {
      id = undefined
      end()
    }
  }
}
let prev
drag(
  canvas,
  (e) => (prev = e),
  (e) => {
    view.yaw -= (e.clientX - prev.clientX) * 0.007
    view.pitch = Math.max(-0.29, Math.min(0.57, view.pitch + (e.clientY - prev.clientY) * 0.005))
    prev = e
  },
  () => {},
)
function steer(e) {
  const r = $('stick').getBoundingClientRect(),
    x = e.clientX - r.left - r.width / 2,
    z = e.clientY - r.top - r.height / 2
  const len = Math.max(32, Math.hypot(x, z))
  stick = { x: x / len, z: z / len }
  $('stick').firstElementChild.style.transform = 'translate(' + stick.x * 30 + 'px,' + stick.z * 30 + 'px)'
}
drag($('stick'), steer, steer, () => {
  stick = { x: 0, z: 0 }
  $('stick').firstElementChild.style.transform = ''
})
const key = (...keys) => Number(keys.some((k) => held.has(k)))
drag(
  $('jump'),
  () => {
    fly = true
    p.buffer = 0.15
  },
  () => {},
  () => (fly = false),
)
$('dash').onpointerdown = (e) => {
  e.preventDefault()
  boost = true
}
function cue(s, seconds = 1.55) {
  $('cue').textContent = s
  $('cue').hidden = false
  cueUntil = t + seconds
}
function physics(dt) {
  t += dt
  if (cinema > t) return
  const runX = key('ArrowRight', 'KeyD') - key('ArrowLeft', 'KeyA') + stick.x
  const runZ = key('ArrowDown', 'KeyS') - key('ArrowUp', 'KeyW') + stick.z
  const hold = fly || held.has('Space')
  if (waiting && (runX || runZ || hold || boost)) {
    waiting = false
    since = t
  }
  view.yaw += (key('KeyQ') - key('KeyE')) * 2.55 * dt
  const c = Math.cos(view.yaw),
    s = Math.sin(view.yaw)
  const thermal = game.springs.find((a) => distance(a, p) < 1.72 && p.y < surface(a.x, a.z) + 17)
  step(
    p,
    { x: runX * c + runZ * s, z: runZ * c - runX * s, steer: runX, hold, dash: boost, sound: audio.sfx },
    dt,
    game.zones[0].done,
    engine.obstacles,
    thermal,
  )
  if (p.rail) {
    const diff = p.face + Math.PI - view.yaw
    view.yaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-dt * 6))
    view.pitch *= Math.exp(-dt * 6)
  }
  view.yaw = Math.atan2(Math.sin(view.yaw), Math.cos(view.yaw))
  boost = false
  const current = nearest(p).i
  if (current !== zone) {
    zone = current
    hud()
  }
  if (game.advance(t)) audio.sfx('fall')
  for (const o of items[zone]) {
    const d = Math.hypot(o.x - p.x, o.z - p.z, o.y - p.y - 1)
    if (d > o.radius + 0.75) {
      o.inside = false
      continue
    }
    if (d > o.radius || (o.inside && !(o.kind === 'gear' && p.dash > 0))) continue
    o.inside = true
    const event = game.touch(o, t, p.dash > 0 || p.spin > 0.02)
    if (!event) continue
    if (event === 'spin') {
      cue(matchMedia('(pointer:coarse)').matches ? '»   ⟳' : 'Shift   ⟳')
      continue
    }
    if (event === 'fail') {
      cue('✕', 0.92)
      audio.sfx('fall')
      continue
    }
    audio.sfx(event === 'win' ? 'clear' : 'star')
    engine.burst(o, t, event === 'win' ? 52 : 24)
    if (zone === 0) {
      p.dash = p.spin = 0
      p.on = true
      p.hover = false
      view.yaw = view.pitch = 0
      p.x = 0
      p.z = 3.83
      p.y = regions[0].y
      p.face = Math.PI
      p.vy = p.vz = p.vx = 0
      cinema = t + 2.48
    }
    if (zone === 1) {
      // Frame the avalanche wave while it runs across all 64 digits.
      p.dash = p.spin = 0
      p.x = 0
      p.z = regions[1].z + 5
      p.y = regions[1].y
      p.face = Math.PI
      p.vx = p.vz = p.vy = 0
      p.on = true
      p.hover = false
      view.yaw = view.pitch = 0
      cinema = t + 1.4
    }
    if (event === 'win' && zone === 12) {
      audio.sfx('finish')
      view.yaw = view.pitch = 0
      cinema = t + 1.6
    }
    save()
    hud()
  }
}
function frame(now) {
  const dt = Math.min(0.085, (now - last) / 1000)
  last = now
  if (!sheet.open) {
    for (let left = dt; left > 0; left -= 1 / 120) physics(Math.min(left, 1 / 120))
    engine.draw(p, t, dt, waiting, got, earn)
    audio.mix(zone + 1, waiting || Math.hypot(p.vx, p.vz) < 1)
    $('fuel').hidden = p.fuel >= 1
    $('fuel').firstElementChild.style.transform = 'scaleX(' + p.fuel + ')'
    if (t > cueUntil) $('cue').hidden = true
    if (game.remaining(t)) cue(game.remaining(t).toFixed(1), 0.05)
    document.querySelector('footer').style.opacity = waiting || t - since < 5 ? '1' : '0'
    if (t >= drawMapAt) {
      paint($('radar'), true)
      drawMapAt = t + 0.066
    }
  }
  requestAnimationFrame(frame)
}
document.onvisibilitychange = () => audio.pause(document.hidden || sheet.open)
start(0)
if (engine) requestAnimationFrame(frame)
else {
  $('fallback').hidden = false
  $('touch').hidden =
    $('compass').hidden =
    $('route').hidden =
    $('pause').hidden =
    document.querySelector('footer').hidden =
      true
}
