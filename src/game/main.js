import { scene } from './scene.js'
import { course, player, distance, step } from './physics.js'
import { levels, paths } from './course.js'
import { lab, operator } from './labs.js'
const $ = (id) => document.getElementById(id)
const sheet = $('sheet'),
  host = $('inside'),
  canvas = $('scene')
const lanes = [$('lane0'), $('lane1')]
const storage = 'bitbound.islands.v1'
let state = { zone: 0, phases: {}, collected: {}, completed: {}, sound: false }
try {
  Object.assign(state, JSON.parse(localStorage.getItem(storage)))
} catch {}
const save = () => {
  try {
    localStorage.setItem(storage, JSON.stringify(state))
  } catch {}
}
const engine = canvas.getContext('webgl2', { antialias: true }) ? scene(canvas) : null
$('fallback').hidden = !!engine
const view = engine?.view || {}
let atLedge = false,
  crossed = 0,
  phase,
  level,
  world,
  p,
  waiting,
  total,
  checkpoint,
  collected,
  ignore = false,
  elapsed = 0,
  timeout,
  audio
const held = new Set()
let stick = { x: 0, z: 0 }
function tone(freq, duration = 0.14, end = freq * 1.3) {
  if (!state.sound || !window.AudioContext) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume()
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    t = audio.currentTime
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, t)
  osc.frequency.exponentialRampToValueAtTime(end, t + duration)
  gain.gain.setValueAtTime(0.075, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  osc.connect(gain).connect(audio.destination)
  osc.start(t)
  osc.stop(t + duration)
}
function sound() {
  $('waves').setAttribute('d', state.sound ? 'M16 8q4 4 0 8 M19 5q7 7 0 14' : 'm16 9 6 6m0-6-6 6')
  $('sound').ariaLabel = $('sound').title = state.sound ? 'Mute sound' : 'Turn on sound'
}
$('sound').onclick = () => {
  state.sound = !state.sound
  sound()
  save()
  tone(784)
}
sound()
function toast(s, ms = 3400) {
  clearTimeout(timeout)
  $('feedback').textContent = s
  timeout = setTimeout(() => ($('feedback').textContent = ''), ms)
}
function stop() {
  held.clear()
  stick = { x: 0, z: 0 }
  $('stick').firstElementChild.style.transform = ''
  if (p) p.vx = p.vz = p.buffer = 0
}
function open(label, body = '') {
  stop()
  host.innerHTML = body
  $('sheetTitle').textContent = label
  if (!sheet.open) sheet.showModal()
  sheet.scrollTop = 0
}
function close() {
  sheet.close()
  host.replaceChildren()
}
sheet.oncancel = (e) => {
  e.preventDefault()
  close()
}
$('close').onclick = close
const num = (n) => String(n).padStart(2, '0')
function count() {
  $('score').textContent = collected.length + ' / ' + total
}
function respawn(pos) {
  p = player(pos)
  p.face = Math.PI
  view.yaw = 0
  view.pitch = 0.295
}
function load(zone, restart = false) {
  crossed = 0
  state.zone = zone
  level = levels[zone]
  world = course(zone)
  total = engine?.load(zone, world) || 0
  collected = state.collected[zone] ??= []
  phase = restart ? 0 : state.phases[zone] || 0
  checkpoint = [world.start, world.first, world.last, world.forks[level.bridge[3]]][phase]
  respawn(checkpoint)
  waiting = phase === 0
  $('num').textContent = num(zone + 1)
  $('count').textContent = 'Bitbound  /  Chapter ' + num(zone + 1)
  $('title').textContent = level.name
  $('question').textContent = level.bridge[0]
  lanes.forEach((lane, i) => (lane.textContent = level.bridge[i + 1]))
  count()
  toast('')
  update()
  close()
}
function goal() {
  return [world.first, world.last, world.ledge, world.end][phase]
}
function reveal() {
  atLedge = true
  checkpoint = world.ledge
  $('mission').hidden = true
  $('fork').hidden = false
  $('beacon').hidden = true
  lanes.forEach((l) => (l.hidden = false))
}
function update() {
  state.phases[state.zone] = phase
  save()
  ignore = false
  atLedge = false
  $('mission').hidden = false
  $('fork').hidden = true
  $('goal').textContent =
    phase === 0
      ? state.zone
        ? 'Reach the glowing pad'
        : 'Walk to the bank'
      : phase === 1
        ? state.zone
          ? 'Jump to the first pad'
          : 'Walk to the two computers'
        : phase === 2
          ? 'Jump to the center ledge'
          : 'Reach the portal'
  $('beacon').hidden = !engine
  lanes.forEach((l) => (l.hidden = true))
  if (!engine) {
    if (phase === 2) reveal()
    $('fallback').textContent = phase === 2 ? '' : 'The 3D world needs WebGL 2. Play the lessons below.'
    $('assist').textContent = phase === 2 ? 'Choose above' : phase === 3 ? 'Finish chapter' : 'Open lesson'
    $('assist').hidden = phase === 2
    $('touch').hidden = $('keys').hidden = true
    lanes.forEach((l, i) => {
      l.style.left = 25 + i * 50 + '%'
      l.style.top = '62%'
    })
  }
}
function lesson() {
  ignore = true
  open(level.name + ' · ' + (phase + 1) + ' / 2')
  const current = phase
  lab(level.ids[phase], host, () => {
    tone(660, 0.31, 1320)
    checkpoint = current ? world.last : world.first
    phase++
    update()
    close()
    if (current && engine) toast('At the edge, jump once. Jump again in midair to go farther.', 3600)
    if (!current && state.zone && engine) toast('Press jump again in the air for a boost.')
  })
}
function choose(i) {
  if (phase !== 2) return
  if (i !== level.bridge[3]) {
    tone(300, 0.3, 125)
    toast(level.bridge[4] + ' Try again.', 4500)
    if (engine) respawn(world.ledge)
    return
  }
  checkpoint = world.forks[i]
  engine?.burst(checkpoint, elapsed, 30)
  respawn(checkpoint)
  tone(610, 0.4, 1680)
  phase = 3
  update()
  toast('Correct! ' + level.bridge[4])
}
lanes.forEach((l, i) => (l.onclick = () => choose(i)))
function finish() {
  const last = state.zone === levels.length - 1
  state.completed[state.zone] = true
  save()
  ignore = true
  tone(445, 0.65, 1530)
  open(
    'Chapter ' + num(state.zone + 1) + ' clear',
    '<h2>' +
      level.name +
      '</h2><p>' +
      level.summary +
      '</p><details><summary>Go deeper · Textbook pp. ' +
      level.book +
      '</summary><p>' +
      level.detail +
      '</p></details><button class="prime" id="next">' +
      (last ? 'Take the operator trial' : 'Next · ' + levels[state.zone + 1].name + ' →') +
      '</button><div class="menu"><button id="overview">View learning map</button></div>',
  )
  $('next').onclick = () => (last ? trial() : load(state.zone + 1, true))
  $('overview').onclick = map
}
function trial() {
  open('Advanced practice')
  operator(host, () => {
    state.trial = true
    save()
    open(
      'Operator trial · 6 / 6',
      '<h2>Payment verified</h2><p>You followed a new payment from its fee through mining, verification and settlement. Bob can spend his output, starting the cycle again.</p><button class="prime" id="overview">Learning map</button>',
    )
    $('overview').onclick = map
  })
}
function map() {
  open(
    'Bitbound · ' + Object.keys(state.completed).length + ' / ' + levels.length + ' complete',
    '<h2>World map</h2><p>Follow a payment from a bank ledger to an independent network. Choose any chapter.</p><div class="map">' +
      levels
        .map(
          (a, i) =>
            '<button data-zone="' +
            i +
            '" class="' +
            (state.zone === i ? 'now' : '') +
            '"><b>' +
            (state.completed[i] ? '✓' : num(i + 1)) +
            '</b>' +
            a.name +
            '<span>pp. ' +
            a.book +
            '</span></button>',
        )
        .join('') +
      '</div><div class="menu"><button id="trial">' +
      (state.trial ? '✓ ' : '') +
      'Operator trial · 6 advanced checks</button><a href="index.html">Explore the 3D Bitcoin Atlas ↗</a></div><p class="fine">Pages refer to Bitcoin and Blockchain, the computer science textbook. All payments and mining are simulations. Gold tokens track exploration.</p>',
  )
  host.querySelectorAll('[data-zone]').forEach((b) => (b.onclick = () => load(+b.dataset.zone, true)))
  $('trial').onclick = trial
}
function pause() {
  open(
    'Bitbound · Pause',
    '<h2>' +
      level.name +
      '</h2><p>Move with WASD or the arrows. Drag the world or hold Q / E to turn. Press R to face forward. Press Space twice for a double jump.</p><p>On touchscreens use the joystick, swipe to look around and tap ↑ to jump. Follow the gold tokens. Assist takes you to the objective.</p><div class="menu"><button id="back">Resume</button><button id="warp">Assist · Go to objective</button><button id="overview">World map</button><button id="restart">Restart this chapter</button><button id="mute">Sound · ' +
      (state.sound ? 'On' : 'Off') +
      '</button><a href="index.html">Open Bitcoin Atlas ↗</a></div>',
  )
  $('back').onclick = close
  $('warp').onclick = () => {
    close()
    assist()
  }
  $('overview').onclick = map
  $('restart').onclick = () => load(state.zone, true)
  $('mute').onclick = () => {
    $('sound').click()
    pause()
  }
}
function assist() {
  waiting = false
  stop()
  respawn(goal())
  if (phase === 1 && state.zone) crossed = 2
  if (phase < 2) lesson()
  else if (phase === 3) finish()
  else if (engine) {
    reveal()
    toast('Jump to a platform or tap an answer.')
  }
}
$('assist').onclick = $('beacon').onclick = assist
$('pause').onclick = pause
$('route').onclick = map
function jump() {
  waiting = false
  p.buffer = 0.13
}
window.onkeydown = (e) => {
  if (sheet.open || e.altKey || e.metaKey || e.ctrlKey) return
  if (e.code === 'Space' && e.target.matches('button:focus-visible') && !held.size) return
  if (
    ![
      'KeyA',
      'KeyD',
      'KeyS',
      'KeyW',
      'KeyQ',
      'KeyE',
      'KeyM',
      'KeyH',
      'KeyR',
      'Space',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'Escape',
    ].includes(e.code)
  )
    return
  e.preventDefault()
  if (e.repeat) return
  if (e.target.matches('button')) e.target.blur()
  if (e.code === 'Escape') return pause()
  if (e.code === 'KeyH') return assist()
  if (e.code === 'KeyM') return map()
  if (e.code === 'KeyR') {
    view.yaw = 0
    view.pitch = 0.295
    return
  }
  held.add(e.code)
  if (e.code === 'Space') jump()
}
window.onkeyup = (e) => held.delete(e.code)
window.onblur = stop
$('jump').onpointerdown = (e) => {
  e.preventDefault()
  jump()
}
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
    view.pitch = Math.max(0.08, Math.min(0.99, view.pitch + (e.clientY - prev.clientY) * 0.005))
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
drag($('stick'), steer, steer, stop)
function anchor(el, pos, h) {
  const loc = engine.project(pos, h)
  const w = canvas.clientWidth,
    height = canvas.clientHeight
  const edge = el.offsetWidth / 2 + 8
  el.style.left = Math.min(w - edge, Math.max(edge, loc.x)) + 'px'
  el.style.top = (loc.behind ? height * 0.72 : Math.max(85, Math.min(height * 0.76, loc.y))) + 'px'
  if (el === $('beacon')) el.textContent = loc.behind ? '↶' : loc.x < 0 ? '‹' : loc.x > w ? '›' : '⌄'
}
const key = (...keys) => Number(keys.some((k) => held.has(k)))
function instruction(label) {
  if ($('goal').textContent !== label) $('goal').textContent = label
}
function simulate(dt) {
  elapsed += dt
  view.yaw += (key('KeyQ') - key('KeyE')) * 2.47 * dt
  const a = key('ArrowRight', 'KeyD') - key('ArrowLeft', 'KeyA') + stick.x
  const b = key('ArrowDown', 'KeyS') - key('ArrowUp', 'KeyW') + stick.z
  if (a || b) waiting = false
  const c = Math.cos(view.yaw),
    s = Math.sin(view.yaw)
  const input = { x: a * c + b * s, z: b * c - a * s, jump: (first) => tone(first ? 350 : 570, 0.22) }
  step(p, world, input, dt, elapsed)
  if (p.y < -5) {
    respawn(checkpoint)
    toast('Back on solid ground. Jump again in midair to go farther.')
    return
  }
  if (phase === 2) {
    if (!atLedge && !world.forks.includes(p.on) && p.on !== world.ledge) {
      instruction(p.z > world.stop.z - 3.8 ? 'Walk to the far edge' : 'Jump to the center ledge')
    }
    if (!atLedge && (p.on === world.ledge || world.forks.includes(p.on))) reveal()
    const i = world.forks.indexOf(p.on)
    if (i >= 0) choose(i)
    return
  }
  if (phase === 1 && state.zone && crossed < 2) {
    if (crossed === 0) instruction(p.z > -13 ? 'Walk through the gate' : 'Jump to the first pad')
    const pad = world.pads[crossed + 1]
    if (p.on !== pad) return
    checkpoint = pad
    toast(paths[state.zone][crossed][1], 3300)
    tone(650 + crossed * 210)
    engine.burst(p, elapsed, 18)
    crossed++
    $('goal').textContent = crossed === 2 ? 'Reach the glowing pad' : 'Jump to the second pad'
    return
  }
  const g = goal()
  if (distance(p, g) > 1.9) ignore = false
  if (!ignore && p.on && distance(p, g) < 1.65 && Math.abs(p.y - g.y) < 0.2) {
    if (phase < 2) lesson()
    else finish()
  }
}
function earn(i) {
  collected.push(i)
  count()
  save()
  tone(920, 0.14, 1550)
}
let last = 0
function frame(now) {
  const dt = Math.min(0.09, (now - last) / 1000)
  last = now
  if (!sheet.open) {
    for (let left = dt; left > 0 && !sheet.open; left -= 1 / 120) simulate(Math.min(left, 1 / 120))
    engine.draw(p, elapsed, dt, phase, waiting, collected, earn)
    if (phase === 2 && atLedge) {
      lanes.forEach((l, i) => anchor(l, world.forks[i], 1.22))
      const first = lanes[0].getBoundingClientRect(),
        second = lanes[1].getBoundingClientRect()
      const bottom = $('fork').getBoundingClientRect().bottom
      if (
        (first.right + 6 > second.left && second.right + 6 > first.left) ||
        Math.min(first.top, second.top) < bottom + 8
      ) {
        const facing = Math.cos(view.yaw) > 0 ? 1 : -1
        lanes.forEach((l, i) => {
          l.style.left = 50 + Math.sign(world.forks[i].x - world.ledge.x) * facing * 24 + '%'
          l.style.top = bottom + 38 + 'px'
        })
      }
    } else {
      const nextPad = phase === 1 && state.zone && crossed < 2
      anchor($('beacon'), nextPad ? world.pads[crossed + 1] : goal(), phase === 3 ? 2.35 : 1.97)
    }
  }
  requestAnimationFrame(frame)
}
load(state.zone)
if (engine) requestAnimationFrame(frame)
