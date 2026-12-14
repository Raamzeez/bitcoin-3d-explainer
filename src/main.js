import { sha256 } from '@noble/hashes/sha2.js'
import { world } from './world.js'
import { lessons, terms } from './lessons.js'
import { icon } from './icons.js'
const $ = (id) => document.getElementById(id)
const atlas = $('atlas'),
  modal = $('modal'),
  lesson = $('lesson')
let current = 0,
  paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
  big = false,
  scene
const buttons = [],
  labels = []
document
  .querySelectorAll('[data-icon]')
  .forEach((b) => b.insertAdjacentHTML('afterbegin', icon(b.dataset.icon)))
function setIcon(id, key, title) {
  $(id).innerHTML = icon(key)
  $(id).title = title
  $(id).setAttribute('aria-label', title)
}
function expand(value) {
  big = value
  atlas.classList.toggle('big', big)
  setIcon('expand', big ? 'shrink' : 'expand', big ? 'Exit expanded view' : 'Expand scene')
  if (big) $('expand').focus()
}
function select(i) {
  current = i
  if (big) expand(false)
  scene?.change(i)
  buttons.forEach((b, j) => {
    if (j === i) b.setAttribute('aria-current', 'step')
    else b.removeAttribute('aria-current')
  })
  const l = lessons[i]
  lesson.classList.toggle('detail', i !== 0)
  lesson.innerHTML =
    '<div class="eyebrow">' +
    (i ? '0' + i + ' / 06 &nbsp; ' + l.name : 'Interactive 3D guide') +
    '</div><h1>' +
    l.title +
    '</h1><p class="' +
    (i ? '' : 'intro') +
    '">' +
    l.copy +
    '</p>' +
    (i
      ? '<div class="experiment"><div id="example">' +
        l.lab +
        '</div><button id="try" class="try">' +
        l.action +
        '</button></div>'
      : '') +
    '<div class="actions">' +
    (i ? '<button id="back" aria-label="Previous chapter" class="back">' + icon('back') + '</button>' : '') +
    '<button class="primary" id="next">' +
    (i === 6 ? 'Overview' : i ? 'Next step' : 'Start exploring') +
    icon('arrow') +
    '</button>' +
    (i ? '<button class="further" id="more">Learn more</button>' : '') +
    '</div>'
  $('next').onclick = () => select((i + 1) % 7)
  if (i) {
    $('back').onclick = () => select(i - 1)
    $('more').onclick = () =>
      open(
        l.name,
        l.more.map((s, i) => (i % 2 ? '<p>' + s + '</p>' : '<h3>' + s + '</h3>')).join('') + refs(l),
      )
    let tried = false
    $('try').onclick = async () => {
      const action = $('try'),
        out = $('example')
      tried = !tried
      scene?.demo.run(tried)
      scene?.invalidate()
      if (i === 4 && tried) {
        action.disabled = true
        action.textContent = 'Searching…'
        out.innerHTML = await mine(action)
        action.disabled = false
      } else out.innerHTML = tried ? l.result : l.lab
      action.textContent = tried ? 'Reset example' : l.action
    }
  }
  if (window.scrollY > 0 && !document.body.classList.contains('embed')) window.scrollTo(0, 0)
}
async function mine(button) {
  const seed = Math.floor(Math.random() * 100000)
  const bytes = new TextEncoder()
  for (let nonce = 0; ; nonce++) {
    const hash = sha256(sha256(bytes.encode('Alice pays Bob 0.4 BTC / ' + seed + ' / ' + nonce)))
    if (!button.isConnected) return ''
    if (nonce % 16 === 0 || !hash[0]) {
      const prefix = Array.from(hash.slice(0, 8), (x) => x.toString(16).padStart(2, '0')).join('')
      scene?.demo.hash(nonce, prefix, !hash[0])
      scene?.invalidate()
      if (!hash[0])
        return (
          '<strong>Found in ' +
          (nonce + 1) +
          (nonce ? ' tries' : ' try') +
          '. Nonce ' +
          nonce +
          '</strong><br>Hash ' +
          prefix +
          '… starts with 00. Anyone can check it in one try.'
        )
      if (!paused) await new Promise(requestAnimationFrame)
    }
  }
}
lessons.forEach(({ name }, i) => {
  const button = document.createElement('button')
  button.className = 'chapter'
  button.innerHTML = icon(name) + name
  button.onclick = () => select(i)
  $('chapters').append(button)
  buttons.push(button)
  if (i) {
    const label = document.createElement('button')
    label.className = 'label'
    label.textContent = name
    label.onclick = () => select(i)
    $('world').append(label)
    labels[i] = label
  }
})
function refs(l) {
  return (
    '<div class="ref"><div>Bitcoin and Blockchain <b>pp. ' +
    l.pages[0] +
    '</b></div><div>Bitcoin Whitepaper Explained <b>pp. ' +
    l.pages[1] +
    '</b></div></div>'
  )
}
function open(title, html) {
  $('title').textContent = title
  $('content').innerHTML = html
  modal.showModal()
  modal.scrollTop = 0
}
$('glossary').onclick = () => {
  open(
    'Glossary',
    '<input id="search" type="search" placeholder="Find a term" aria-label="Find a term"><dl id="terms"></dl>',
  )
  const search = $('search')
  search.oninput = () => {
    $('terms').innerHTML =
      Object.entries(terms)
        .filter(([k, d]) => (k + ' ' + d).toLowerCase().includes(search.value.trim().toLowerCase()))
        .map(([k, d]) => '<dt>' + k + '</dt><dd>' + d + '</dd>')
        .join('') || 'No matching terms.'
  }
  search.oninput()
  search.focus()
}
$('sources').onclick = () =>
  open(
    'Reading guide',
    '<p>This tour follows two illustrated self-study texts from December 2026. The page numbers refer to the supplied editions. The central coin on the map represents Bitcoin. Each node checks the rules independently.</p><h3>Bitcoin and Blockchain</h3><p>From first principles to protocol engineering. The payment example comes from the worked transaction on page 10.</p><h3>Bitcoin Whitepaper Explained</h3><p>A guided reading of Satoshi Nakamoto’s 2008 paper, <em>Bitcoin: A Peer-to-Peer Electronic Cash System</em>.</p>' +
      lessons.map((l) => '<h3>' + l.name + '</h3>' + refs(l)).join(''),
  )
$('close').onclick = () => modal.close()
modal.onclick = (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close()
  }
}
$('home').onclick = () => select(0)
$('plus').onclick = () => scene.magnify(1.2)
$('minus').onclick = () => scene.magnify(1 / 1.2)
$('reset').onclick = () => scene.reset()
$('expand').onclick = () => expand(!big)
function motion() {
  setIcon('motion', paused ? 'play' : 'pause', paused ? 'Resume animation' : 'Pause animation')
  scene?.invalidate()
}
$('motion').onclick = () => {
  paused = !paused
  motion()
}
window.addEventListener('keydown', (e) => {
  if (modal.open && e.key === 'Escape') {
    e.preventDefault()
    modal.close()
    return
  }
  if (modal.open || e.altKey || e.metaKey || e.ctrlKey) return
  if (e.key === 'Escape') big ? expand(false) : select(0)
  if (e.key === 'ArrowRight') select((current + 1) % 7)
  if (e.key === 'ArrowLeft') select((current + 6) % 7)
})
motion()
select(0)
scene = world($('world'), labels, select, () => paused)
