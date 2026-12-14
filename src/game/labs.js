import { sha256 } from '@noble/hashes/sha2.js'
import { schnorr } from '@noble/curves/secp256k1.js'
import { missions } from './course.js'

const bytes = (s) => new TextEncoder().encode(s)
const hex = (a) => Array.from(a, (x) => x.toString(16).padStart(2, '0')).join('')
const double = (a) => sha256(sha256(a))
const pair = (l, r) => double(Uint8Array.from([...l, ...r]))
const msg = (to) => bytes('Alice:0 -> ' + to + ' 6000 | Alice 3800')
const key = schnorr.keygen()
const sig = schnorr.sign(msg('Bob'), key.secretKey)
const leaves = ['coinbase', msg('Bob'), 'C', 'D'].map((v) => double(typeof v === 'string' ? bytes(v) : v))
const root = pair(pair(...leaves), pair(...leaves.slice(2)))
const short = (h) => hex(h).slice(0, 12) + '…'
const header = new Uint8Array(80)
const data = new DataView(header.buffer)
data.setInt32(0, 0x20000000, true)
header.set(double(bytes('prior example block')), 4)
header.set(root, 36)
data.setUint32(68, 1730000000, true)
data.setUint32(72, 0x2000ffff, true)
const caption = (k, v) => '<div class="reading"><small>' + k + '</small><strong>' + v + '</strong></div>'
const digest = (h) => '<code>' + h + '</code>'

export function lab(id, host, finish) {
  const [title, lead, type, correct, why, pass] = missions[id]
  host.innerHTML =
    '<h2>' +
    title +
    '</h2><p>' +
    lead +
    '</p><div class="panel"></div><div class="options"></div><div class="answer" role="status"></div>'
  const panel = host.querySelector('.panel'),
    options = host.querySelector('.options'),
    answer = host.querySelector('.answer')
  const draw = (html) => (panel.innerHTML = html)
  const note = (text, bad = false) => {
    answer.className = 'answer ' + (bad ? 'bad' : '')
    answer.textContent = text
  }
  function buttons(labels, onClick) {
    options.replaceChildren()
    labels.forEach((text, i) => {
      const b = document.createElement('button')
      b.textContent = text
      b.onclick = () => onClick(i, b)
      options.append(b)
    })
  }
  const single = (s, fn) => buttons([s], fn)
  function won() {
    answer.className = 'answer good'
    answer.textContent = pass || correct
    options.replaceChildren()
    const b = document.createElement('button')
    b.className = 'prime'
    b.id = 'resume'
    b.textContent = 'Continue →'
    b.onclick = finish
    host.append(b)
    b.focus({ preventScroll: true })
    b.scrollIntoView({ block: 'nearest' })
  }
  if (Array.isArray(type)) {
    buttons(type, (i, b) => {
      if (i === correct) {
        draw(caption('Correct', type[i]))
        won()
      } else {
        b.className = 'wrong'
        note(why[i], true)
        answer.scrollIntoView({ block: 'nearest' })
      }
    })
    return
  }

  const explain = (message) => (host.querySelector('p').textContent = message)
  if (type === 'bank') {
    const account = (name, before, after) =>
      '<div class="account"><b>' +
      name +
      '</b><span>$' +
      before +
      '</span>' +
      (after ? '<i>→</i><strong>$' + after + '</strong>' : '') +
      '</div>'
    const ledger = (paid) => draw(account('Alice', 100, paid ? 70 : 0) + account('Bob', 20, paid ? 50 : 0))
    ledger(false)
    single('Send $30 to Bob', () => {
      ledger(true)
      explain('Alice’s balance went down by $30. Bob’s went up by $30.')
      won()
    })
  }
  if (type === 'copies') {
    const nodes = (b) =>
      draw(
        caption('Node A · first request', 'Pay Bob $70') +
          caption('Node B · first request', b ? 'Pay Carol $70' : '?'),
      )
    nodes(false)
    single('Check what node B saw first', () => {
      nodes(true)
      won()
    })
  }
  if (type === 'channel') {
    const balances = (a, b) => draw(caption('Alice', a + ' sats') + caption('Bob', b + ' sats'))
    balances('8,000', '2,000')
    single('Send 3,000 sats', () => {
      balances('5,000', '5,000')
      won()
    })
  }
  if (type === 'split') {
    draw(caption('Alice’s input', '10,000 sats'))
    single('Pay Bob 6,000 sats', () => {
      draw(caption('Bob', '6,000 sats') + caption('Left over', '4,000 sats'))
      explain('The miner gets a 200-sat fee. How much of the 4,000 sats should return to Alice as change?')
      buttons(['4,000 sats', '3,800 sats', '200 sats'], (i) => {
        if (i !== 1)
          return note(
            i === 0 ? 'Leave 200 sats for the miner.' : 'That’s the fee. Subtract it from 4,000.',
            true,
          )
        draw(
          caption('Bob', '6,000 sats') +
            caption('Alice’s change', '3,800 sats') +
            caption('Miner fee', '200 sats'),
        )
        won()
      })
    })
  }
  if (type === 'sign' || type === 'edit') {
    function verify(to, signed = true) {
      draw(
        caption('Message', '6,000 sats → ' + to) +
          caption('Public key', short(key.publicKey)) +
          (signed
            ? caption(
                'Signature · ' + short(sig),
                schnorr.verify(sig, msg(to), key.publicKey) ? '✓ Valid' : '✕ Invalid',
              )
            : ''),
      )
    }
    verify('Bob', type === 'edit')
    if (type === 'sign')
      single('Sign and verify', () => {
        verify('Bob')
        won()
      })
    else
      single('Replace Bob with Eve', () => {
        verify('Eve')
        note('The same signature fails on a different destination.', true)
        single('Restore Bob', () => {
          verify('Bob')
          won()
        })
      })
  }
  if (type === 'relay') {
    const done = new Set()
    const render = () =>
      draw(
        [1, 2, 5]
          .map((rate, i) =>
            caption(
              'Node ' + (i + 1) + ' · minimum ' + rate + ' sats/vB',
              done.has(i) ? (i === 2 ? 'Declined' : 'In mempool') : 'Waiting',
            ),
          )
          .join(''),
      )
    render()
    buttons(['Send to 1', 'Send to 2', 'Send to 3'], (i, b) => {
      done.add(i)
      b.disabled = true
      render()
      if (done.size === 3) won()
      else
        note(
          i === 2
            ? 'Our 2 sats/vB is below this peer’s minimum.'
            : 'Stored locally. Send the same message to the other peers.',
        )
    })
  }
  if (type === 'hash') {
    const a = sha256(bytes('Pay Bob 6000')),
      b = sha256(bytes('Pay Bob 6001'))
    const count = a.reduce((n, x, i) => n + (x ^ b[i]).toString(2).replaceAll('0', '').length, 0)
    const render = (flip) =>
      draw(
        caption('Input', 'Pay Bob ' + (flip ? '6001' : '6000')) +
          digest(
            [...hex(flip ? b : a)]
              .map((c, i) => (flip && c !== hex(a)[i] ? '<em>' + c + '</em>' : c))
              .join(''),
          ),
      )
    render(false)
    single('Change 6000 to 6001', () => {
      render(true)
      explain(
        'That edit flipped one bit of the message. Orange marks the parts of the fingerprint that changed.',
      )
      note(count + ' of 256 bits changed.')
      single('Restore the original', () => {
        render(false)
        won()
      })
    })
  }
  if (type === 'tree') {
    const render = (i) =>
      draw(
        '<div class="tree">' +
          (i === 2 ? short(root) : 'Root ?') +
          '<br>╱　　　　╲<br>' +
          (i ? 'AB' : '?') +
          '　　　 CD<br>╱　╲　　 ╱　╲<br>A　 <em>B</em>　 C　 D</div>',
      )
    render(0)
    buttons(['Hash A', 'Hash C', 'Pair CD'], (i) => {
      if (i !== 0) return note('B’s neighbor at the bottom is A.', true)
      render(1)
      note('')
      explain('AB is ready. Which hash covers the other half of the tree?')
      buttons(['Hash D', 'Pair CD', 'Hash C'], (j) => {
        if (j !== 1) return note('One leaf is only half of the right subtree.', true)
        render(2)
        won()
      })
    })
  }
  if (type === 'mine') {
    data.setUint32(68, 1730000000 + Math.floor(Math.random() * 900), true)
    let nonce = 0
    const render = (h) =>
      draw(
        caption('Nonce · ' + nonce, 'Target 00ffff00…') +
          digest(h || 'Ready to hash a sample 80-byte header'),
      )
    render()
    const step = (auto) => {
      if (!host.isConnected || !panel.isConnected) return
      const n = auto ? 32 : 1
      for (let i = 0; i < n; i++) {
        data.setUint32(76, ++nonce, true)
        const result = hex(double(header).reverse())
        if (result <= '00ffff' + '0'.repeat(58)) {
          render(result)
          return won()
        }
        if (i === n - 1) render(result)
      }
      if (auto) requestAnimationFrame(() => step(true))
      else note('Above target. Each new nonce gives a fresh chance.')
    }
    buttons(['Try once', 'Run until solved'], (i) => {
      if (i) options.replaceChildren()
      step(i)
    })
  }
  if (type === 'reward') {
    let halves = 0
    const render = () =>
      draw(
        caption('Halvings · ' + halves + ' / 4', 50 / 2 ** halves + ' BTC subsidy') +
          caption('Fees', '20,000 sats = 0.0002 BTC'),
      )
    render()
    single('Halve subsidy', () => {
      halves++
      render()
      if (halves === 4)
        explain('The miner can also claim fees. Add 0.0002 BTC to the subsidy. How much can the miner claim?')
      if (halves === 4)
        buttons(['3.125 BTC', '3.1252 BTC', '6.2502 BTC'], (i) =>
          i === 1 ? won() : note('Add exactly 0.0002 BTC to the remaining subsidy.', true),
        )
    })
  }
  if (type === 'fork') {
    draw(
      '<div class="branches">' +
        ['A　▣─▣─▣　10 each · valid', 'B　▣─▣　　 18 each · valid', 'C　▣─▣　　 30 each · invalid'].join(
          '<br>',
        ) +
        '</div>',
    )
    buttons(['Follow A', 'Follow B', 'Follow C'], (i) =>
      i === 1
        ? won()
        : note(
            i === 2
              ? 'Discard C before comparing work. It breaks the rules.'
              : 'Count work, not blocks. Compare 3 × 10 with 2 × 18.',
            true,
          ),
    )
  }
  if (type === 'chain') {
    const h = short(double(bytes('A'))),
      edit = short(double(bytes('A!')))
    const render = (x) =>
      draw(
        caption('A · header hash', x ? edit : h) +
          caption('B · previous hash', h) +
          caption('Link', x ? '✕ Broken' : '✓ Matches'),
      )
    render(false)
    single('Edit block A', () => {
      render(true)
      single('Restore block A', () => {
        render(false)
        won()
      })
    })
  }
  if (type === 'depth') {
    let depth = 2
    const render = () => draw(caption('Confirmations · ' + depth, '<em>▣</em>' + '─▣'.repeat(depth - 1)))
    render()
    single('Extend branch', () => {
      depth++
      render()
      if (depth === 4) won()
    })
  }
  if (type === 'audit') {
    const steps = [
      'Check signatures and inputs',
      'Compare work of valid branches',
      'Apply the winning branch',
      'Count Bob’s confirmations',
    ]
    let n = 0
    buttons([steps[3], steps[1], steps[0], steps[2]], (i, b) => {
      if (b.textContent !== steps[n])
        return note(
          [
            'Validity comes before chain selection.',
            'Pick the valid history with the most work.',
            'Update the spendable outputs first.',
          ][n],
          true,
        )
      b.textContent = '✓ ' + steps[n++]
      b.disabled = true
      b.className = 'correct'
      note('')
      if (n === 4) won()
      else explain('Which step comes next?')
    })
  }
}

// Apply the same ideas to a fresh payment. All digests are computed locally.
export function operator(host, finish) {
  const total = 221 + Math.floor(Math.random() * 65),
    base = 113
  const weight = 3 * base + total,
    size = Math.ceil(weight / 4),
    fee = size * 3,
    change = 6000 - 4000 - fee
  const packet = bytes('Bob:0 -> Carol 4000 | Bob ' + change)
  const example = header.slice()
  example.set(pair(leaves[0], double(packet)), 36)
  const view = new DataView(example.buffer)
  const descriptor = ['Version', 'Parent hash', 'Merkle root', 'Timestamp', 'nBits', 'Nonce']
  const edges = [0, 4, 36, 68, 72, 76, 80]
  let step = 0
  function inspect() {
    const stages = [
      [
        'Price a new payment',
        'Bob spends his 6,000 sats to pay Carol 4,000. The wallet sets 3 sats per virtual byte (vB). Calculate the change after fees.',
        caption('SegWit transaction · example sizes', base + ' base bytes · ' + total + ' total bytes') +
          '<p>Weight = 3 × base bytes + total bytes<br>Virtual size = weight ÷ 4, rounded up<br>Fee = virtual size × fee rate</p>',
        [2000 - total * 3, change, 2000 - weight * 3].map((x) => x + ' sats'),
        1,
        weight +
          ' weight units make ' +
          size +
          ' vB. Subtract ' +
          fee +
          ' sats in fees from the 2,000 left after paying Carol.',
      ],
      [
        'Inspect the header',
        'The practice miner includes Carol’s payment. Below are all 80 bytes of a sample header in wire order. Select the field that commits to the ordered transaction IDs.',
        '<div class="inspect">' +
          descriptor
            .map(
              (name, i) =>
                '<div><small>' +
                name +
                ' · ' +
                (edges[i + 1] - edges[i]) +
                ' B</small><code>' +
                hex(example.slice(edges[i], edges[i + 1])) +
                '</code></div>',
            )
            .join('') +
          '</div>',
        ['Parent hash', 'nBits', 'Merkle root', 'Nonce'],
        2,
        'The Merkle root summarizes transaction IDs in 32 bytes. The parent hash connects blocks. The compact target is in nBits. The nonce varies the header.',
      ],
      [
        'Check the proof',
        'One of three nonces yields sufficient proof for our easy target. Each displayed number is a double SHA-256 digest of the preceding header with only its nonce changed, reversed into display order.',
        caption('Target · remaining digits are zero', '00ffff00…'),
        [],
        0,
        'Interpret the hash as an integer. Smaller than or equal to the target passes. This check alone tells you nothing about a transaction’s validity.',
      ],
      [
        'Test the light client',
        'Carol checks a Merkle path to a header with valid proof of work. She has not downloaded the block. Which extra check does full validation provide?',
        caption('Available evidence', 'Header + path + transaction'),
        [
          'All spending rules in the block passed',
          'The payment will never be reversed',
          'The payment arrived first everywhere',
        ],
        0,
        'A path establishes inclusion. A full node also checks spending conditions, unspent inputs and issuance against prior state.',
      ],
      [
        'Model the race',
        'An equal-difficulty competing chain is known to be three blocks behind. Estimate the chance it ever reaches a tie. Assume independent discoveries and constant hash shares.',
        '<p>For share q below 50%, the simplified catch-up probability from a known deficit z is (q ÷ (1 − q))ᶻ.</p><label for="share">Competing share</label><input id="share" type="range" min="1" max="49" value="10"><div id="odds"></div><p>Move the slider to 30%. Why can’t you use this result as Carol’s reversal risk after seeing three confirmations?</p>',
        ['A tie is impossible', 'Private mining progress is unknown', 'Every block takes ten minutes'],
        1,
        'Carol sees the public chain. A private competitor could already have made progress. The whitepaper averages over hidden progress under a particular model. This calculation assumes a known gap.',
      ],
      [
        'Take it off-chain',
        'Carol now has a Lightning channel with a friend. She has 3,000 sats on her side and her friend has 7,000. Ignore fees and reserves. Which update can they make without a new on-chain transaction?',
        caption('Channel capacity', '10,000 sats'),
        ['Carol sends 5,000 sats', 'Carol sends 2,000 sats', 'Both balances increase by 1,000'],
        1,
        'After a 2,000-sat transfer Carol has 1,000 and her friend has 9,000. Signed updates redistribute existing capacity. On-chain transactions fund and settle the channel.',
      ],
    ]
    const [title, lead, body, labels, correct, explanation] = stages[step]
    if (step === 2) {
      let winner,
        losses = []
      for (let nonce = 0; winner === undefined || losses.length < 2; nonce++) {
        view.setUint32(76, nonce, true)
        const hash = hex(double(example).reverse())
        const text = 'Nonce ' + nonce + ' · ' + hash.slice(0, 12) + '…'
        if (hash <= '00ffff' + '0'.repeat(58)) winner = text
        else if (losses.length < 2) losses.push(text)
      }
      labels.push(winner, ...losses)
    }
    host.innerHTML =
      '<small>Operator trial · ' +
      (step + 1) +
      ' / ' +
      stages.length +
      '</small><h2>' +
      title +
      '</h2><p>' +
      lead +
      '</p>' +
      body +
      '<div class="options"></div><div class="answer" role="status"></div>'
    const area = host.querySelector('.options'),
      msg = host.querySelector('.answer')
    const slider = host.querySelector('#share')
    if (slider) {
      slider.oninput = () => {
        const q = slider.value / 100
        host.querySelector('#odds').innerHTML = caption(
          slider.value + '% share · 3 blocks behind',
          (100 * (q / (1 - q)) ** 3).toFixed(4) + '% to tie',
        )
      }
      slider.oninput()
    }
    labels.forEach((label, i) => {
      const b = document.createElement('button')
      b.textContent = label
      b.onclick = () => {
        if (slider && Number(slider.value) !== 30) {
          msg.textContent = 'Move the share slider to 30% to compare it with 10%.'
          return
        }
        msg.textContent = explanation
        if (i !== correct) {
          msg.className = 'answer bad'
          b.className = 'wrong'
          return
        }
        b.className = 'correct'
        msg.className = 'answer good'
        area.querySelectorAll('button').forEach((btn) => (btn.disabled = true))
        const go = document.createElement('button')
        go.className = 'prime'
        go.id = 'advance'
        go.textContent = step === 5 ? 'Complete trial' : 'Next check →'
        go.onclick = () => {
          if (++step === stages.length) finish()
          else inspect()
        }
        host.append(go)
        go.focus({ preventScroll: true })
        go.scrollIntoView({ block: 'nearest' })
      }
      area.append(b)
    })
    host.parentElement.scrollTop = 0
  }
  inspect()
}
