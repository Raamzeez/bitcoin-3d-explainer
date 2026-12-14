import { sha256 } from '@noble/hashes/sha2.js'
import { schnorr } from '@noble/curves/secp256k1.js'
const bytes = (s) => new TextEncoder().encode(s)
const hex = (a) => Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('')
const hash = (s) => hex(sha256(bytes(s)))
const double = (a) => sha256(sha256(a))
const pair = (a, b) => double(Uint8Array.from([...a, ...b]))
const short = (h) => h.slice(0, 12) + '…'
const key = schnorr.keygen()
const msg = bytes('Pay Bob')
const signature = schnorr.sign(msg, key.secretKey)
const verify = (m) => (schnorr.verify(signature, m, key.publicKey) ? 'Valid ✓' : 'Invalid ✕')
const [a, b, c, d] = ['H0', 'H1', 'H2', 'H3'].map((v) => double(bytes(v)))
const root = pair(pair(a, b), pair(c, d))
const header = new Uint8Array(80)
const fields = new DataView(header.buffer)
fields.setInt32(0, 0x20000000, true)
header.set(double(bytes('parent')), 4)
header.set(root, 36)
fields.setUint32(68, 1730000000, true)
fields.setUint32(72, 0x2000ffff, true)
let nonce = 0
export function search() {
  let h
  do {
    h = hash('Bitcoin:' + nonce++)
  } while (!h.startsWith('0000'))
  return { n: nonce - 1, h }
}
let winner
function mine(prev, data) {
  for (let nonce = 0; ; nonce++) {
    const h = hash(JSON.stringify({ data, nonce, prev }))
    if (h.startsWith('000')) return { data, prev, nonce, h }
  }
}
let lab
function chain(test) {
  if (!lab) {
    const g = mine('0'.repeat(64), 'genesis')
    const mid = mine(g.h, 'Alice -> Bob')
    const tip = mine(mid.h, 'Bob -> Carol')
    const changed = mine(g.h, 'edited')
    const fixed = mine(changed.h, tip.data)
    lab = {
      editLab: hash(JSON.stringify({ data: 'edited', nonce: mid.nonce, prev: g.h })) === mid.h,
      partialLab: tip.prev === changed.h,
      fixedLab: fixed.prev === changed.h && fixed.h.startsWith('000'),
    }
  }
  return lab[test] ? 'Valid ✓' : 'Invalid ✕'
}
export function apply(set, inputs, outputs, id) {
  if (
    !inputs.length ||
    !outputs.length ||
    new Set(inputs).size !== inputs.length ||
    inputs.some((x) => !set.has(x))
  )
    throw Error('Missing or spent')
  if (outputs.some((v, i) => !Number.isSafeInteger(v) || v < 0 || set.has(id + ':' + i)))
    throw Error('Bad output')
  const fee = inputs.reduce((n, x) => n + set.get(x), 0) - outputs.reduce((n, x) => n + x, 0)
  if (fee < 0) throw Error('Overspend')
  const state = new Map(set)
  for (const x of inputs) state.delete(x)
  outputs.forEach((v, i) => state.set(id + ':' + i, v))
  return { state, fee }
}
export function compute(tag) {
  switch (tag) {
    case 'hello':
    case 'Hello':
      return hash(tag)
    case 'block':
      return short(hash('1 BTC'))
    case 'edited':
      return short(hash('10 BTC'))
    case 'signature':
      return short(hex(signature))
    case 'verify':
      return verify(msg)
    case 'tamper':
      return verify(bytes('Pay Eve'))
    case 'mine':
      winner ??= search()
      return 'Nonce ' + winner.n + '  •  ' + short(winner.h)
    case 'proof':
      winner ??= search()
      return hash('Bitcoin:' + winner.n) === winner.h && winner.h.startsWith('0000') ? 'One hash ✓' : 'Failed'
    case 'header':
      return short(hex(double(header).reverse()))
    case 'pair':
      return short(hex(pair(a, b)))
    case 'root':
      return short(hex(root))
    case 'editLab':
    case 'partialLab':
    case 'fixedLab':
      return chain(tag)
    case 'applyLab':
    case 'repeatLab': {
      const spend = (s) => apply(s, ['funding:0'], [40000000, 59999000], 'pay')
      const answer = spend(new Map([['funding:0', 100000000]]))
      if (tag === 'applyLab') return 'Fee ' + answer.fee + ' sats'
      try {
        spend(answer.state)
      } catch (err) {
        return err.message
      }
      return 'Unexpected acceptance'
    }
    default:
      throw Error('Unknown demo ' + tag)
  }
}
export const computeTrial = (n) => hash('Bitcoin:' + n).slice(0, 12) + '…'
