import { scene } from './scene.js'
import { course, player, step, distance } from './physics.js'
import { pages, beats, chapters, assemblies } from './course.js'
import { compute } from './labs.js'
import { notes } from './notes.js'
import { soundtrack } from './music.js'
const $ = (id) => document.getElementById(id)
const canvas = $('scene'),
  sheet = $('sheet'),
  host = $('inside'),
  pins = [$('left'), $('right')]
const audio = soundtrack(),
  world = course(),
  storage = 'bitbound.beacon.1'
const state = { id: 0, tokens: [], stars: 0, done: [], sound: true }
try {
  Object.assign(state, JSON.parse(localStorage.getItem(storage)))
} catch {}
const got = new Set(state.tokens)
const save = () => {
  try {
    localStorage.setItem(storage, JSON.stringify({ ...state, tokens: [...got] }))
  } catch {}
}
const engine = canvas.getContext('webgl2', { antialias: true }) ? scene(canvas) : null
const view = engine?.view || {}
const held = new Set()
let studying = false
function study() {
  if (!active) return
  studying = !studying
  $('guide').classList.toggle('study', studying)
  if (studying) {
    const b = beats[current]
    $('speaker').textContent = 'Field notes  /  Textbook p. ' + b.page
    $('speech').textContent = notes[b.page - 3]
  } else describe()
}
$('guide').onclick = study
let stick = { x: 0, z: 0 },
  p,
  checkpoint,
  current,
  waiting,
  active,
  t = 0,
  last = 0,
  wrongUntil = 0,
  announcement = 0,
  hintTime = 0,
  readoutVersion = 0,
  bankUntil = 0
const num = (n) => String(n).padStart(2, '0')
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches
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
function score() {
  $('score').textContent = num(state.stars)
}
function earn(n, bonus) {
  got.add(n)
  state.stars += bonus ? 5 : 1
  score()
  save()
  audio.sfx(bonus ? 'star' : 'tick')
  if (!reduced)
    $('score').animate([{ transform: 'scale(1.22) rotate(-5deg)' }, { transform: 'none' }], { duration: 290 })
  if (bonus) notice('Hidden star! +5')
}
function notice(text, duration = 2.6) {
  $('notice').textContent = text
  $('notice').hidden = false
  hintTime = t + duration
}
function ribbon(small, text, duration = 2.15) {
  const box = $('ribbon')
  box.innerHTML = '<small>' + small + '</small>' + text
  box.hidden = false
  announcement = t + duration
  if (!reduced)
    box.animate(
      [
        { opacity: 0, transform: 'translate(-75%,15px) skew(-10deg)' },
        { opacity: 1, transform: 'translate(-50%,0)' },
      ],
      { duration: 435, easing: 'ease-out' },
    )
}
function board(beat) {
  const box = $('readout'),
    version = ++readoutVersion
  box.replaceChildren()
  box.hidden = !beat
  if (!beat) return
  const [label, ...values] = beat.board.split('|')
  box.innerHTML = '<small></small><div class="cells"></div>'
  box.firstElementChild.textContent = label
  const cells = box.lastElementChild
  if (beat.id === 0 && engine && t < bankUntil) box.hidden = true
  for (const value of values) {
    const text = value.startsWith('@') ? compute(value.slice(1)) : value
    const el = document.createElement(text.length === 64 ? 'code' : 'b')
    cells.append(el)
    const isHash = text.length === 64

    const start = performance.now()
    function spin(now) {
      if (readoutVersion !== version) return
      const f = Math.min(1, (now - start) / 860)
      if (f === 1 || reduced) {
        el.textContent = text
        return
      }
      if (isHash) el.textContent = text.slice(0, Math.floor(f * 64)) + '·'.repeat(64 - Math.floor(f * 64))
      else if (value === '@mine') el.textContent = 'Nonce ' + Math.floor(f * parseInt(text.slice(6))) + ' …'
      else el.textContent = text
      requestAnimationFrame(spin)
    }
    spin(start)
  }
  const figures = {
    4: ['A', 'Bob', 'Carol'],
    5: ['B', 'Carol', 'Bob'],
    10: ['0', '1 BTC'],
    11: ['0', 'H(0)', '1'],
    12: ['10 BTC', '✕', 'H(0)'],
    14: ['Message', 'Sign', 'Signature'],
    15: ['Signature', 'Public key', '✓'],
    16: ['Edit', 'Verify', '✕'],
    18: ['G', '2G', '3G', '…'],
    19: ['d × G', 'P'],
    30: ['A:0', 'B:1', 'C:0'],
    31: ['C:0', 'D:0', 'D:1'],
    32: ['Alice', 'X:0', 'Bob'],
    36: ['Search × many', 'Check × 1'],
    37: ['Header', 'SHA-256', 'SHA-256'],
    41: ['Extra nonce', 'Root', 'Header'],
    42: ['101A', '100', '101B'],
    43: ['100', '101A', '102'],
    45: ['▣'],
    46: ['▣', '▣'],
    47: ['▣', '▣', '▣'],
    54: ['H0', 'H1', 'H01'],
    55: ['H01', 'H23', 'Root'],
    57: ['4', '32', '32'],
    58: ['68', '+ 4', '+ 4', '+ 4'],
    60: ['Wallet', 'Peers', 'Mempools'],
    62: ['Mine', 'Check', 'Connect'],
    63: ['S', 'Block', 'S′'],
    64: ['S′', 'Undo', 'S'],
    65: ['Sig', 'Key', 'Key'],
    66: ['Sig', 'Key', 'H', 'H'],
    67: ['Sig', 'Key'],
    68: ['True'],
    78: ['Subsidy + fees', 'Power', 'Work'],
    79: ['One writer', 'One database'],
    80: ['Hashes', 'Keys', 'UTXOs', 'Work'],
    81: ['Genesis', 'Edited ✕', 'Tip ✕'],
    82: ['Genesis', 'Rebuilt', 'Tip ✕'],
    83: ['Genesis', 'Rebuilt', 'Tip ✓'],
  }
  const portions = {
    0: [70, 50],
    20: [50],
    21: [50, 30],
    22: [50, 30, 20],
    23: [50, 30, 20],
    24: [100],
    25: [40, 60],
    26: [40, 59.999],
    27: [50, 30, 20],
    28: [70, 9.999, 20],
    29: [20, 9.999],
    49: [100],
    50: [50],
    51: [25],
    52: [12.5],
    53: [6.25],
    72: [70, 30],
    73: [50, 50],
    74: [60, 40],
  }
  if (portions[beat.id]) {
    const strip = document.createElement('div')
    strip.className = 'strip'
    const sum = beat.id === 0 ? 120 : 100
    portions[beat.id].forEach((value, index) => {
      const bar = document.createElement('i')
      strip.append(bar)
      bar.style.width = (value / sum) * 100 + '%'
      const prior = portions[beat.id - 1]?.[index] ?? 0
      if (!reduced)
        bar.animate(
          [
            { width: ((beat.id === 0 ? [100, 20][index] : prior) / sum) * 100 + '%' },
            { width: bar.style.width },
          ],
          { duration: 700, easing: 'ease-in-out' },
        )
    })
    box.append(strip)
  } else if (figures[beat.id]) {
    const tray = document.createElement('div')
    tray.className = 'diagram'
    const parts = figures[beat.id]
    for (const [i, word] of parts.entries()) {
      const piece = document.createElement('span')
      piece.textContent = word
      tray.append(piece)
      if (!reduced)
        piece.animate(
          [
            { opacity: 0, transform: 'translateY(-10px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: 390, delay: i * 195, fill: 'both' },
        )
    }
    box.append(tray)
  }
}
function stop() {
  held.clear()
  stick = { x: 0, z: 0 }
  $('stick').firstElementChild.style.transform = ''
  if (p) p.vx = p.vz = p.buffer = 0
}
function respawn() {
  p = player(checkpoint)
  if (checkpoint.kind === 'home') p.z = current === 0 ? 1.45 : -8.3
  if (checkpoint.hit !== undefined) {
    delete checkpoint.hit
    checkpoint.gone = false
  }
  engine?.reset(p)
}
function describe() {
  studying = false
  $('guide').classList.remove('study')
  const b = beats[current],
    ch = b.ch
  $('number').textContent = (ch === 14 ? 'Lab' : 'Chapter ' + num(ch)) + '   /   p. ' + b.page
  $('title').textContent = chapters[ch - 1]
  const group = beats.filter((v) => v.ch === ch)
  $('steps').innerHTML = group
    .map((v) => '<i class="' + (v.id < current ? 'past' : v === b ? 'now' : '') + '"></i>')
    .join('')
  $('speaker').textContent = 'Luma   /   ' + b.title
  $('speech').textContent = b.cue
  if (!reduced)
    $('guide').animate(
      [
        { opacity: 0.65, transform: 'translate(-50%,9px)' },
        { opacity: 1, transform: 'translate(-50%,0)' },
      ],
      { duration: 260 },
    )
  if (!engine) assisted()
}
function begin(id) {
  current = state.id = Math.min(id, beats.length - 1)
  state.finished = false
  active = true
  for (const pad of world.pads) pad.active = false
  checkpoint = !current ? world.pads[0] : world.runs[current - 1].targets[beats[current - 1].correct]
  waiting = !current
  respawn()
  stop()
  $('notice').hidden = $('ribbon').hidden = $('assistChoices').hidden = true
  $('fallback').hidden = !!engine
  bankUntil = 0
  wrongUntil = 0
  describe()
  board(current ? beats[current - 1] : null)
  score()
  save()
}
function success(pad) {
  const b = beats[current]
  if (!active || pad.id !== current) return
  if ((pad.choice ?? 0) !== b.correct) {
    studying = false
    $('guide').classList.remove('study')
    wrongUntil = t + 3.7
    $('speech').textContent = b.why
    $('speaker').textContent = 'Luma   /   Try the other route'
    audio.sfx('fall')
    respawn()
    stop()
    if (!engine) assisted()
    return
  }
  if (!state.done.includes(current)) state.done.push(current)
  waiting = false
  wrongUntil = 0
  const next = beats[current + 1]
  checkpoint = pad
  $('assistChoices').hidden = true
  engine?.burst({ x: p.x, y: p.y + 0.75, z: p.z }, t, 48)
  if (b.id === 0 && engine) bankUntil = t + 1.7
  board(b)
  if (!next) {
    studying = false
    $('guide').classList.remove('study')
    active = false
    state.finished = true
    save()
    audio.sfx('finish')
    $('speech').textContent =
      'You kept the same output from being spent twice. Every island can now check the history for itself. Thanks, Pip!'
    $('speaker').textContent = 'Luma   /   Journey complete'
    $('left').hidden = $('right').hidden = true
    ribbon('The Lost Beacon • Journey complete', 'The islands are connected', 7)
    return
  }
  current = state.id = next.id
  save()
  const change = next.ch !== b.ch
  if (change) {
    ribbon(
      next.ch === 14 ? 'Beacon restored • Bonus labs' : 'Chapter ' + num(next.ch),
      next.ch === 14 ? 'The Workshop' : chapters[next.ch - 1],
    )
  }
  audio.sfx(next.ch === 14 && change ? 'finish' : change ? 'clear' : 'resolve')
  describe()
}
function assisted() {
  const box = $('assistChoices')
  box.replaceChildren()
  if (!active) return
  waiting = false
  bankUntil = 0
  const run = world.runs[current],
    b = beats[current]
  if (engine && run.targets.length === 1) {
    for (const pad of remaining()) pad.active = true
    const a = run.targets[0]
    p = player(a)
    Object.assign(p, a.target)
    engine.reset(p)
    success(a)
    return
  }
  if (engine) {
    checkpoint = run.path.find((g) => g.kind === 'launch')
    respawn()
    return
  }
  box.hidden = false
  run.targets.forEach((a, i) => {
    const button = document.createElement('button')
    button.textContent = b.labels[i]
    button.onclick = () => success(a)
    box.append(button)
  })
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
function map() {
  open(
    'The Lost Beacon • ' + state.done.length + ' / ' + beats.length,
    '<h2>Journey map</h2><p>Travel to any textbook page. Completed crossings keep their stars.</p>' +
      pages
        .map(
          (pg) =>
            '<button data-page="' +
            pg.number +
            '">' +
            pg.title +
            '<span>' +
            (state.done.includes(pg.start + pg.length - 1) ? '✓ ' : '') +
            'p. ' +
            pg.number +
            '</span></button>',
        )
        .join(''),
  )
  host.querySelectorAll('[data-page]').forEach(
    (btn) =>
      (btn.onclick = () => {
        close()
        begin(pages[Number(btn.dataset.page) - 3].start)
      }),
  )
}
function pause() {
  open(
    'Bitbound • The Lost Beacon',
    '<h2>' +
      chapters[beats[current].ch - 1] +
      '</h2><p>Run with WASD or arrows. Jump with Space and press again near the top for a boost. Drag or use Q and E to look around. R faces forward.</p><p>Touch the joystick to run and tap ↑ to jump. Land on marked platforms. Tap Luma or press F to see the textbook notes, then tap again to return. Gold stars track exploration and have no payment value.</p><button class="primary" id="resume">Resume</button><button id="help">Assist this crossing <span>H</span></button><button id="again">Replay this page</button><button id="map">Journey map <span>M</span></button><button id="restart">Return to the bank</button><a href="index.html">Explore Bitcoin Atlas ↗</a><p>Adapted from Bitcoin and Blockchain, chapters 1–13 and Appendix A. All payments are simulations. Practice keys stay on this device.</p>',
  )
  $('resume').onclick = close
  $('help').onclick = () => {
    close()
    assisted()
  }
  $('again').onclick = () => {
    close()
    begin(pages[beats[current].page - 3].start)
  }
  $('map').onclick = map
  $('restart').onclick = () => {
    close()
    begin(0)
  }
}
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
      'KeyF',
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
  if (e.code === 'KeyH') return assisted()
  if (e.code === 'KeyF') return study()
  if (e.code === 'KeyM') return map()
  if (e.code === 'KeyR') {
    view.yaw = 0
    view.pitch = 0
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
drag($('stick'), steer, steer, stop)
const key = (...keys) => Number(keys.some((k) => held.has(k)))
const trailHints = {
  hub: 'Land on the side islands',
  fast: 'Speed boost',
  tight: 'Balance',
  drop: 'Drop down',
  shuttle: 'Moving platform',
  orbit: 'Orbiting platform',
  sweep: 'Jump the beam',
  spring: 'Spring launch',
  crumble: 'Keep moving',
  rail: 'Ride the rail',
  rise: 'Jump up',
  launch: 'Choose a path',
}
function remaining() {
  return (world.runs[current].stations || []).filter((pad) => !pad.active)
}
function collect(pad) {
  pad.active = true
  const count = remaining().length
  audio.sfx(count ? 'star' : 'clear')
  engine.burst({ ...pad, y: pad.y + 1 }, t, 32)
  const [label, items] = assemblies[current]
  $('readout').hidden = false
  $('readout').innerHTML =
    '<small>' +
    label +
    ' • ' +
    (items.length - count) +
    ' / ' +
    items.length +
    '</small><div class="cells">' +
    world.runs[current].stations.map((a) => '<b>' + (a.active ? '✓ ' : '') + a.text + '</b>').join('') +
    '</div>'
  notice(count ? pad.text + ' connected' : 'The route is open!', 1.3)
}
function markers() {
  if (!active) return
  if (bankUntil > t) {
    pins.forEach((el) => (el.hidden = true))
    return
  }
  const run = world.runs[current]
  const closer = run.path.find((a) => a.kind !== 'bonus' && a.z < p.z - 1.9 && a !== p.on)
  const showGoal = !closer || distance(p, run.targets[0].target) < 11
  const pending = remaining().sort((a, b) => distance(a, p) - distance(b, p))
  const station = pending.length && Math.abs(pending[0].z - p.z) < 19 ? pending[0] : null
  const nodes = station ? [station] : showGoal ? run.targets : [closer]
  pins.forEach((pin, i) => {
    const a = nodes[i]
    if (!a) {
      pin.hidden = true
      return
    }
    const goal = a.target || a,
      dist = distance(p, goal)
    const point = engine.project({ ...goal, y: goal.y + (showGoal ? 1.35 : 0.86) })
    pin.hidden = false
    let label = station
      ? 'Jump to ' + station.text
      : showGoal
        ? beats[current].labels[i]
        : trailHints[a.kind] ||
          (a.kind === 'bridge'
            ? 'Cross the bridge'
            : a.kind === 'turn'
              ? 'Follow the path'
              : dist > 8
                ? 'Double jump'
                : '◆')
    if (point.behind) label = '↶ Turn around'
    else if (station && (point.x < 0 || point.x > canvas.clientWidth))
      label = (point.x < 0 ? '← ' : '→ ') + station.text
    if (pin.textContent !== label) pin.textContent = label
    pin.classList.toggle('way', !showGoal)
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      edge = pin.offsetWidth / 2 + 6
    const min = $('readout').hidden ? 50 : $('readout').getBoundingClientRect().bottom + pin.offsetHeight + 7
    pin.style.left = Math.min(w - edge, Math.max(edge, point.x)) + 'px'
    pin.style.top = (point.behind ? 0.51 * h : Math.min(h * 0.69, Math.max(min, point.y))) + 'px'
  })
  if (!pins[1].hidden) {
    const a = pins[0].getBoundingClientRect(),
      b = pins[1].getBoundingClientRect()
    if (a.right + 8 > b.left && b.right + 8 > a.left) {
      const forward = Math.cos(view.yaw) > 0
      pins[0].style.left = forward ? '26%' : '74%'
      pins[1].style.left = forward ? '74%' : '26%'
    }
  }
}
let visible = [],
  nearby = []
function physics(dt) {
  t += dt
  if (wrongUntil && t > wrongUntil) {
    wrongUntil = 0
    describe()
  }
  if (t > announcement) $('ribbon').hidden = true
  if (t > hintTime) $('notice').hidden = true
  view.yaw += (key('KeyQ') - key('KeyE')) * 2.55 * dt
  const a = key('ArrowRight', 'KeyD') - key('ArrowLeft', 'KeyA') + stick.x
  const b = key('ArrowDown', 'KeyS') - key('ArrowUp', 'KeyW') + stick.z
  if (a || b) waiting = false
  const c = Math.cos(view.yaw),
    s = Math.sin(view.yaw)
  if (bankUntil) {
    if (t < bankUntil) {
      p.vx = p.vz = p.buffer = 0
      p.z += (-8.3 - p.z) * dt * 4
      p.x += -p.x * dt * 5
      return
    }
    bankUntil = 0
    $('readout').hidden = false
  }
  const hazard = step(p, visible, { x: a * c + b * s, z: b * c - a * s, sound: audio.sfx }, dt, t)
  if (hazard || p.y < checkpoint.y - 7) {
    audio.sfx('fall')
    notice(hazard ? 'Jump over the moving beam.' : 'Jump again at the top for more distance.')
    respawn()
    return
  }
  if (p.on && active) {
    if (p.on.id === current && p.on.kind === 'satellite' && !p.on.active) collect(p.on)
    else if (p.on.id === current && p.on.target && distance(p, p.on.target) < (current ? 2.36 : 1.87)) {
      if (remaining().length) {
        notice('Visit the side islands first.')
        respawn()
      } else success(p.on)
    } else if (
      p.on.id === current &&
      ['hub', 'launch', 'bridge', 'turn', 'rise'].includes(p.on.kind) &&
      p.on.n > checkpoint.n
    )
      checkpoint = p.on
  }
}
function frame(now) {
  const dt = Math.min(0.085, (now - last) / 1000)
  last = now
  if (!sheet.open) {
    nearby = world.pads.filter((a) => a.z > p.z - 104 && a.z < p.z + 32)
    visible = nearby.filter((a) => a.id <= current)
    for (let left = dt; left > 0; left -= 1 / 120) physics(Math.min(left, 1 / 120))
    engine.draw(p, t, dt, current, nearby, waiting, got, earn)
    markers()
    audio.mix(beats[current].ch, p.on?.target != null || waiting)
  }
  requestAnimationFrame(frame)
}
window.addEventListener('visibilitychange', () => audio.pause(document.hidden || sheet.open))
begin(state.finished ? 0 : state.id)
if (engine) requestAnimationFrame(frame)
else {
  $('touch').hidden = true
  document.querySelector('footer').hidden = true
}
