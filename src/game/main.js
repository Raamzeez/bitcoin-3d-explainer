import { makeScene } from './scene.js'
import { levels, bridges } from './course.js'
import { lab, operator } from './labs.js'
import { course, createPlayer, respawn, step } from './physics.js'
const $ = (id) => document.getElementById(id)
const sheet = $('sheet'),
  host = $('inside'),
  game = $('game')
const world = makeScene($('scene'), $('sky'))
const player = createPlayer(),
  held = new Set(),
  touch = new Map()
const num = (n) => String(n).padStart(2, '0')
const glyphs = [
  '11110/10001/10001/11110/10001/10001/11110',
  '11111/00100/00100/00100/00100/00100/11111',
  '11111/00100/00100/00100/00100/00100/00100',
  '11110/10001/10001/11110/10001/10001/11110',
  '01110/10001/10001/10001/10001/10001/01110',
  '10001/10001/10001/10001/10001/10001/01110',
  '10001/11001/11001/10101/10011/10011/10001',
  '11110/10001/10001/10001/10001/10001/11110',
]
let logo = ''
for (const base of [1, 0])
  glyphs.forEach((letter, x) => {
    const rows = letter.split('/')
    let path = ''
    rows.forEach((row, y) =>
      [...row].forEach((c, j) => {
        if (c === '1') path += 'M' + (6 * x + j) + ' ' + (y + base * 0.73) + 'h1.03v1.03h-1.03z'
      }),
    )
    logo +=
      '<path fill="' +
      (x < 3 ? (base ? '#94a9cf' : '#f7fbff') : base ? '#b45118' : '#ffab32') +
      '" d="' +
      path +
      '"/>'
  })
$('wordmark').innerHTML = logo
let save = { done: [], picked: [], last: 0 },
  zone = 0,
  pads,
  stage,
  time = 0,
  stamp = 0,
  acc = 0,
  cover = true,
  quiet = false,
  opening = false,
  mode = '',
  sound = false,
  audio,
  timeout,
  crossed = false
try {
  const prior = JSON.parse(localStorage.getItem('bitbound-v1'))
  if (prior?.done && prior?.picked) save = prior
} catch {}
function persist() {
  try {
    localStorage.setItem('bitbound-v1', JSON.stringify(save))
  } catch {}
}
function tone(hz, length, type = 'sine', delay = 0) {
  if (!audio || !sound) return
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    at = audio.currentTime + delay
  osc.type = type
  osc.frequency.value = hz
  osc.connect(gain)
  gain.connect(audio.destination)
  gain.gain.setValueAtTime(0.042, at)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.start(at)
  osc.stop(at + length)
}
function win() {
  ;[523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', i * 0.072))
}
function fx(name) {
  if (name === 'jump' || name === 'boost') {
    tone(name === 'jump' ? 302 : 504, 0.16, 'triangle')
    tone(name === 'jump' ? 465 : 717, 0.17, 'triangle', 0.06)
  }
  if (name === 'fall') {
    flash('Back at your checkpoint. Jump again in midair for a boost.')
    tone(164, 0.27)
  }
  if (name === 'boost' || name === 'land') world.burst(player.x, player.y)
}
function flash(s) {
  clearTimeout(timeout)
  $('feedback').textContent = s
  timeout = setTimeout(() => ($('feedback').textContent = ''), 3400)
}
let bits = new Set(),
  done = 0
const atBridge = () => done === 1 && !crossed
const target = () => (atBridge() ? 3 : [2, 5, 7][done])
const go = () => pads[target()]
function resetInput() {
  held.clear()
  touch.clear()
  player.vx = 0
  player.buffer = 0
}
function close() {
  sheet.close()
  mode = ''
  host.replaceChildren()
  resetInput()
}
function dialog(kind, tag, html) {
  resetInput()
  mode = kind
  $('sheetTitle').textContent = tag
  host.innerHTML = html
  if (!sheet.open) sheet.showModal()
  sheet.scrollTop = 0
}
function button(id, fn) {
  $(id).onclick = fn
}
function play(i, fromStart = false) {
  close()
  zone = i
  cover = false
  opening = true
  crossed = false
  quiet = false
  stage = levels[i]
  done = fromStart ? 0 : Math.min(save.done[i] || 0, 2)
  bits = new Set(save.picked[i] || [])
  pads = course(i)
  crossed = done === 2 || (!fromStart && done === 1 && !!save.crossed?.[zone])
  respawn(player, pads, [0, 2, 5][done])
  world.start(pads, stage.color, false, zone)
  game.style.setProperty('--accent', stage.color)
  $('intro').hidden = $('brand').hidden = true
  for (const k of ['mission', 'pause', 'score', 'stage']) $(k).hidden = false
  $('touch').hidden = !matchMedia('(pointer:coarse),(max-width:760px)').matches
  $('num').textContent = num(i + 1)
  $('title').textContent = stage.name
  save.last = i
  persist()
  update()
  flash(
    atBridge()
      ? ''
      : i === 0 && !done
        ? 'Move right. Jump across the gap to the glowing terminal.'
        : done === 2
          ? 'Both stations online. Reach the ring to leave.'
          : stage.goals[done],
  )
}
function update() {
  $('fork').hidden = !atBridge()
  $('question').textContent = bridges[zone][0]
  for (const k of [0, 1]) {
    const b = pads[k ? 3 : 8]
    b.disabled = done === 0 || (crossed && k !== bridges[zone][3])
    if (b.node) b.node.visible = !b.disabled
    const label = $('lane' + k)
    label.hidden = !atBridge()
    label.textContent = bridges[zone][k + 1]
    label.onclick = () => choose(k)
  }
  $('goal').textContent = atBridge()
    ? 'Land on an answer or tap it'
    : done === 2
      ? 'Enter the portal'
      : stage.goals[done]
  $('count').textContent = 'Sector ' + num(zone + 1) + ' / 10 · ' + done + ' / 2'
  $('score').textContent = bits.size + ' / 21'
}
function choose(k) {
  if (!atBridge()) return
  const correct = k === bridges[zone][3]
  respawn(player, pads, correct ? (k ? 3 : 8) : 2)
  resetInput()
  if (!correct) {
    tone(163, 0.28)
    $('question').textContent = bridges[zone][4] + ' Try again.'
    return
  }
  crossed = true
  save.crossed ??= {}
  save.crossed[zone] = true
  persist()
  win()
  world.burst(player.x, player.y + 0.7)
  update()
  flash('Correct! ' + bridges[zone][4])
}
window.addEventListener('resize', () => {
  opening = true
  $('touch').hidden = cover || !matchMedia('(pointer:coarse),(max-width:760px)').matches
})
function menu() {
  for (const id of ['fork', 'lane0', 'lane1']) $(id).hidden = true

  close()
  cover = true
  opening = true
  $('intro').hidden = $('brand').hidden = false
  for (const k of ['stage', 'beacon', 'pause', 'mission', 'score', 'touch']) $(k).hidden = true
  game.style.setProperty('--accent', '#61f4e4')
  $('play').querySelector('span').textContent = levels.every((_, i) => save.done[i] === 3)
    ? 'Play again'
    : save.done.some(Boolean)
      ? 'Continue'
      : 'Start game'
  pads = [{ x: 0, y: 0, w: 5.6 }]
  respawn(player, pads, 0)
  world.start(pads, '#50e8f9', true)
  flash('')
}
function pause() {
  dialog(
    'pause',
    'Game paused',
    '<h2>' +
      stage.name +
      '</h2><p>' +
      stage.goals.join(' · ') +
      '</p><div class="menu"><button id="atlasMap">World map & field notes</button><button id="control">How to play</button><button id="again">Replay sector</button><button id="quit">Title screen</button><a href="index.html">Open the 3D explainer ↗</a></div><button class="prime" id="return">Resume</button>',
  )
  button('return', close)
  button('atlasMap', map)
  button('again', () => play(zone, true))
  button('quit', menu)
  button('control', help)
}
function help() {
  dialog(
    'help',
    'Pilot manual',
    '<h2>Meet Pip</h2><p>Deliver one payment across ten parts of a computer network. The gold diamonds are optional collectibles. They have no monetary value.</p><h3>Cross the platforms</h3><p>Move with A and D or the arrow keys. Tap Space or ↑ to jump. Jump again in midair to boost. On touchscreens, use the on-screen arrows. Falling returns Pip to a safe ledge.</p><h3>Light up two terminals</h3><p>Walk up to the flashing terminal to start a challenge. After the first terminal, jump to the upper answer, run off the edge to the lower one, or tap a label. Wrong answers explain the rule and let you retry. Assist takes you straight to the next challenge or exit. After both terminals, enter the ring.</p><h3>See the whole journey</h3><p>Open the map with M to revisit a sector or read the technical notes. Esc pauses. Progress saves in this browser when storage is available.</p><button class="prime" id="understood">Got it</button>',
  )
  button('understood', close)
}
function trial() {
  dialog('trial', 'Advanced · Full node', '')
  operator(host, () => {
    save.operator = true
    persist()
    win()
    dialog(
      'award',
      'Trial complete',
      '<h2>Node operator</h2><p>You priced a SegWit payment, inspected an 80-byte header, checked its proof, identified a light client’s limits and modeled a competing branch. You also moved value inside a Lightning channel.</p><p class="fine">Further reading · Bitcoin and Blockchain pp. 18–19, 22, 26–27 and Bitcoin Whitepaper Explained pp. 12, 15–16.</p><button class="prime" id="returnMap">World map</button>',
    )
    button('returnMap', map)
  })
}
function map() {
  dialog(
    'map',
    'World map · ' + save.done.filter((v) => v === 3).length + ' / 10 crossed',
    '<h2>One payment, ten layers</h2><p>Choose any sector to inspect the idea, then play through it. Your progress in other sectors stays saved.</p><div class="map">' +
      levels
        .map(
          (l, i) =>
            '<button data-z="' +
            i +
            '" ' +
            (zone === i && !cover ? 'class="now"' : '') +
            '><b style="color:' +
            l.color +
            '">' +
            num(i + 1) +
            '</b>' +
            l.name +
            '<span>' +
            (save.done[i] === 3 ? '✓ Crossed' : save.done[i] ? save.done[i] + ' / 2' : 'Explore') +
            '　›</span></button>',
        )
        .join('') +
      '</div><div class="menu"><button id="trial">' +
      (save.operator ? '✓ Replay operator trial' : 'Advanced · Operator trial') +
      '</button><a href="index.html">Explore Bitcoin in 3D ↗</a></div>',
  )
  button('trial', trial)
  host.querySelectorAll('[data-z]').forEach((b) => (b.onclick = () => notes(+b.dataset.z)))
}
function notes(i) {
  const l = levels[i]
  dialog(
    'notes',
    'Field notes · ' + num(i + 1),
    ' <h2>' +
      l.name +
      '</h2><p>' +
      l.result +
      '</p><h3>Under the hood</h3><p>' +
      l.detail +
      '</p><p class="fine">Bitcoin and Blockchain · pp. ' +
      l.book +
      '<br>Bitcoin Whitepaper Explained · pp. ' +
      l.guide +
      '</p><div class="menu"><button id="mapBack">← World map</button></div><button id="warp" class="prime">' +
      (save.done[i] === 3 ? 'Replay' : 'Enter') +
      ' sector →</button>',
  )
  button('mapBack', map)
  button('warp', () => play(i, save.done[i] === 3))
}
function terminal() {
  quiet = true
  flash('')
  dialog('task', 'Sector ' + num(zone + 1) + '　/　Station ' + (done + 1) + ' of 2', '')
  const pad = target()
  respawn(player, pads, pad)
  lab(zone * 2 + done, host, () => {
    done++
    save.done[zone] = Math.max(save.done[zone] || 0, done)
    persist()
    win()
    close()
    update()
    quiet = false
    world.burst(player.x, player.y + 1)
    flash(done === 2 ? 'Portal online. Head right →' : '')
  })
}
function end() {
  quiet = true
  save.done[zone] = 3
  persist()
  win()
  flash('')
  const final = levels.every((_, i) => save.done[i] === 3) && zone === 9

  const onward = zone < 9 ? zone + 1 : levels.findIndex((_, i) => save.done[i] !== 3)
  dialog(
    'end',
    final ? 'Delivery complete · 10 / 10' : 'Sector ' + num(zone + 1) + ' complete',
    '<h2>' +
      (final ? 'Bob can spend it.' : stage.name) +
      '</h2><div class="answer good">' +
      stage.result +
      '</div>' +
      (final
        ? '<h3>The whole journey</h3><p>Alice’s wallet selected an output, built a payment and signed it. Nodes checked it and relayed it. A miner committed to it through a Merkle root and found a proof of work. Nodes checked the block and chose the valid history with the most work.</p><div class="reading"><small>Confirmed transaction</small><strong>10,000 in → 6,000 Bob + 3,800 Alice + 200 fee</strong></div><p>Bob controls a new output. Nobody can spend Alice’s original one again on this history.</p>'
        : '<h3>Under the hood</h3><p>' + stage.detail + '</p>') +
      '<div class="menu">' +
      (final ? '<button id="trial">Advanced · Operator trial</button>' : '') +
      '<button id="log">World map & field notes</button></div><button class="prime" id="forward">' +
      (final ? 'Back to title' : 'Next · ' + levels[onward].name + ' →') +
      '</button>',
  )
  if (final) button('trial', trial)
  button('forward', () => (final ? menu() : play(onward, save.done[onward] === 3)))
  button('log', map)
}
function visit() {
  if (done === 2) end()
  else terminal()
}
function assist() {
  if (atBridge()) {
    respawn(player, pads, 2)
    opening = true
    flash('Select the upper or lower answer.')
    return
  }
  respawn(player, pads, target())
  opening = true
  visit()
}
function dismiss() {
  if (mode === 'task' || mode === 'end') {
    quiet = true
    flash('Press E or use Assist to reopen.')
  }
  close()
}
button('play', () => {
  tone(620, 0.2)
  if (save.done[9] === 3 && levels.every((_, i) => save.done[i] === 3)) play(0, true)
  else play(save.done[save.last] === 3 ? levels.findIndex((_, i) => save.done[i] !== 3) : save.last)
})
button('assist', assist)
button('how', help)
button('pause', pause)
button('close', dismiss)
button('route', map)
button('sound', () => {
  if (!audio) audio = new AudioContext()
  audio.resume()
  sound = !sound
  $('sound').title = sound ? 'Mute sound' : 'Turn on sound'
  $('sound').setAttribute('aria-label', $('sound').title)
  $('waves').setAttribute('d', sound ? 'M16 8q4 4 0 8m3-11q7 7 0 14' : 'm16 9 6 6m0-6-6 6')
  tone(554, 0.19)
})
sheet.oncancel = (e) => {
  e.preventDefault()
  dismiss()
}
function jump() {
  player.buffer = 0.14
}
window.addEventListener('keydown', (e) => {
  if (sheet.open || e.metaKey || e.altKey || e.ctrlKey) return
  const k = e.key.toLowerCase()
  if (k === 'm') {
    map()
    return
  }
  if (cover) {
    if ((k === 'enter' || k === ' ') && !e.repeat && !e.target.closest('button,a')) {
      e.preventDefault()
      $('play').click()
    }
    return
  }
  if (k === 'escape' || k === 'p') {
    e.preventDefault()
    pause()
    return
  }
  if (k === 'e' && !atBridge() && Math.abs(player.x - go().x) < 1.5) {
    visit()
    return
  }
  if (['a', 'd', 'w', 'arrowright', 'arrowleft', 'arrowup', ' '].includes(k)) {
    e.preventDefault()
    if (!e.repeat && [' ', 'w', 'arrowup'].includes(k)) jump()
    held.add(k)
  }
})
window.addEventListener('keyup', (e) => held.delete(e.key.toLowerCase()))
window.addEventListener('blur', () => {
  resetInput()
  if (!cover && !sheet.open) pause()
})
$('touch')
  .querySelectorAll('button')
  .forEach((b) => {
    b.onpointerdown = (e) => {
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      if (b.id === 'jump') jump()
      else touch.set(e.pointerId, +b.dataset.dir)
    }
    b.onlostpointercapture = b.onpointercancel = b.onpointerup = (e) => touch.delete(e.pointerId)
  })
function tick(dt) {
  const dir =
    Number(held.has('arrowright') || held.has('d') || [...touch.values()].includes(1)) -
    Number(held.has('arrowleft') || held.has('a') || [...touch.values()].includes(-1))
  step(player, pads, dir, dt, time, go().x + 0.75, fx)
  for (const { id, g, y } of world.coins()) {
    if (!bits.has(id) && Math.hypot(g.position.x - player.x, y - player.y - 0.88) < 1.04) {
      bits.add(id)
      save.picked[zone] = [...bits]
      persist()
      update()
      tone(560 + (id % 3) * 125, 0.13)
    }
  }
  if (Math.abs(player.x - go().x) > 1.12) quiet = false
  if (atBridge()) {
    if (player.on === 3 || player.on === 8) choose(player.on === 8 ? 0 : 1)
    return
  }
  if (!quiet && player.on === target() && player.x >= go().x - 0.78) visit()
}
function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.08, (now - stamp) / 1000)
  stamp = now
  if (sheet.open && !opening) return
  if (!sheet.open) time += dt
  if (!cover && !sheet.open) {
    acc += dt
    while (acc >= 1 / 120 && !sheet.open) {
      tick(1 / 120)
      acc -= 1 / 120
    }
  }
  const at = world.draw(player, time, dt, done, bits, !opening)
  opening = false
  if (cover) return
  if (atBridge()) {
    $('beacon').hidden = true
    for (const k of [0, 1]) {
      const pad = pads[k ? 3 : 8],
        pt = at(pad.x, pad.y)
      const label = $('lane' + k)
      label.style.left = Math.max(82, Math.min(game.clientWidth - 82, pt.x)) + 'px'
      label.style.top = pt.y + 6 + 'px'
    }
    return
  }
  const a = at(go().x, go().y + (done === 2 ? 3.4 : 3.79))
  const mark = $('beacon')
  mark.hidden = a.x > game.clientWidth - 40 || a.x < 40
  mark.textContent = quiet ? 'E · Open' : done === 2 ? 'Portal' : 'Station 0' + (done + 1)
  mark.style.left = a.x + 'px'
  mark.style.top = a.y + 'px'
}
menu()
requestAnimationFrame(frame)
