import * as T from 'three'
import { add, group, glow, flat, cube, batch, v } from './models.js'

const orange = 0xff9c2c,
  blue = 0x6caedf,
  fail = 0xff554d
// Positions and scales are in world units. Labels follow their anchors as the camera moves.
export function diagrams(scene, parts, element) {
  const root = group(scene),
    tags = [],
    edges = [],
    pieces = []
  let stage = 0,
    update = () => {},
    status
  const orangeLine = flat(orange),
    blueLine = flat(blue),
    broken = flat(fail),
    off = flat(0x394960)
  const lineShape = new T.CylinderGeometry(0.024, 0.024, 1, 8)
  const dotShape = new T.SphereGeometry(0.048, 10, 8),
    light = flat(0xffedc6)
  const blocks = [false, true].map((gold) => {
    const b = new T.Group()
    cube(b, gold)
    batch(b)
    return b
  })
  const templates = parts.map((p) => p.base)
  // Reuse the original meshes and materials across examples.
  function place(obj, x, z, size, y = 0) {
    const item = add(root, obj.clone(), x, y, z)
    item.scale.setScalar(size)
    pieces.push(item)
    const halo = item.children.find((o) => o.isSprite)
    if (halo) halo.visible = false
    return item
  }
  function tag(anchor, top, bottom, offset = 0.98) {
    const node = document.createElement('div')
    node.className = 'tag'
    element.append(node)
    const set = (a, b, tone = '') => {
      node.innerHTML = '<span>' + a + '</span><b>' + b + '</b>'
      node.dataset.tone = tone
    }
    set(top, bottom)
    tags.push({ anchor, node, offset, set })
    return set
  }
  function connect(start, end, material = orangeLine) {
    const line = add(root, new T.Mesh(lineShape, material))
    const pulse = add(root, new T.Mesh(dotShape, light))
    const halo = glow(pulse, orange, 0.66, 0, 0, 0, 0.94)
    function sync() {
      const dir = end.position.clone().sub(start.position)
      line.scale.y = dir.length()
      line.quaternion.setFromUnitVectors(v(0, 1, 0), dir.normalize())
      line.position.lerpVectors(start.position, end.position, 0.5)
      line.position.y -= 0.095
    }
    sync()
    edges.push({ start, end, pulse, line, sync, halo })
    return line
  }
  const block = (x, z, gold = false) => {
    const b = place(blocks[+gold], x, z, 1.32, 0.35)
    b.rotation.y = -0.43
    return b
  }
  function show(i) {
    stage = i
    update = () => {}
    status = null
    tags.forEach((tag) => tag.node.remove())
    edges.forEach((edge) => edge.halo.material.dispose())
    root.clear()
    tags.length = pieces.length = edges.length = 0
    if (!i) return
    root.position.copy(parts[i].base.position)
    if (i === 1) {
      const a = place(templates[1], -1.51, -0.35, 1.22),
        b = place(templates[2], 1.42, 0.3, 1.08)
      tag(a, 'Alice’s wallet', 'Private key', 1.32)
      const label = tag(b, '', '', 1.18),
        line = connect(a, b)
      update = (bad) => {
        line.material = bad ? broken : orangeLine
        label(
          bad ? '0.5 BTC' : '0.4 BTC',
          bad ? 'Invalid signature' : 'Signed payment',
          bad ? 'error' : 'good',
        )
      }
    }
    if (i === 2) {
      const a = place(templates[1], -2.2, 0, 0.74),
        doc = place(templates[2], -0.25, 0, 0.69)
      const bob = place(templates[1], 1.77, -1.36, 0.74),
        change = place(templates[1], 1.77, 1.45, 0.74)
      connect(a, doc)
      connect(doc, bob)
      connect(doc, change, blueLine)
      tag(a, 'Input', '1 BTC', 0.81)
      tag(bob, 'Bob', '0.4 BTC', -1.18)
      const fee = tag(doc, '', '', 0.8),
        back = tag(change, '', '', 0.82)
      update = (high) => {
        fee('Fee', high ? '2,000 sats' : '1,000 sats', 'gold')
        back('Alice’s change', high ? '0.59998 BTC' : '0.59999 BTC')
      }
    }
    if (i === 3) {
      const a = place(templates[3], 0, -1.85, 0.85),
        b = place(templates[3], -1.8, 1.14, 0.76),
        c = place(templates[3], 1.8, 1.14, 0.76)
      const lines = [connect(a, b), connect(a, c)]
      tag(a, 'Node 1', 'In mempool', 0.9)
      const peers = [tag(b, '', '', 0.85), tag(c, '', '', 0.85)]
      update = (sent) => {
        peers.forEach((label, k) =>
          label('Node ' + (k + 2), sent ? 'In mempool' : 'Waiting', sent ? 'good' : ''),
        )
        lines.forEach((line) => (line.material = sent ? orangeLine : off))
      }
    }
    if (i === 4) {
      const rig = place(templates[4], 0, 0, 1.38)
      status = tag(rig, '', '', 1.48)
      update = (found) =>
        status('Target prefix · 00', found ? 'Searching…' : 'Ready to hash', found ? 'gold' : '')
    }
    if (i === 5) {
      const a = block(-2.06, -0.57),
        b = block(0, 0, true),
        c = block(2.06, 0.57)
      connect(a, b, blueLine)
      const tail = connect(b, c)
      tag(a, 'Block A', 'Previous', 0.83)
      const center = tag(b, '', '', 0.83),
        end = tag(c, '', '', 0.83)
      update = (edited) => {
        b.position.y = edited ? 0.73 : 0.35
        b.rotation.y = edited ? -0.95 : -0.43
        edges[0].sync()
        tail.visible = !edited
        center('Block B', edited ? 'Hash changed' : 'Bob’s payment', edited ? 'error' : 'gold')
        end('Block C', edited ? 'Link broken' : '2 confirmations', edited ? 'error' : 'good')
      }
    }
    if (i === 6) {
      const base = block(-1.98, 0),
        a = block(0.15, -1.53, true),
        b = block(0.15, 1.42),
        extension = block(2.1, -1.53, true)
      connect(base, a)
      const other = connect(base, b, blueLine),
        extra = connect(a, extension)
      tag(base, 'Block 100', 'Shared history', 0.83)
      tag(a, 'Branch A', 'Pays Bob', -0.88)
      const branch = tag(b, '', '', 0.83)
      tag(extension, 'Block 102', 'A wins', -0.88)
      update = (won) => {
        branch('Branch B', won ? 'Stale' : 'No payment')
        other.material = won ? off : blueLine
        extension.visible = extra.visible = won
      }
    }
    update(false)
  }
  function frame(camera, w, h, scale, t, visible) {
    root.visible = visible
    const shown = []
    for (const tag of tags) {
      const { anchor, node, offset } = tag
      node.hidden = !visible || !anchor.visible
      if (node.hidden) continue
      const pos = anchor.position.clone().add(root.position).project(camera)
      const x = (pos.x + 1) * w * 0.5,
        y = (1 - pos.y) * h * 0.5 + scale * offset - (offset < 0 ? node.offsetHeight : 0)
      const tw = node.offsetWidth,
        th = node.offsetHeight
      const left = Math.max(4, Math.min(w - tw - 4, x - tw / 2))
      let top = Math.max(4, Math.min(h - th - 4, y))
      for (const r of shown) {
        if (left + tw > r.left - 3 && left < r.right + 3 && top + th > r.top - 3 && top < r.bottom + 3)
          top = r.bottom + 4
      }
      node.style.transform = 'translate(' + Math.round(left) + 'px,' + Math.round(top) + 'px)'
      const outside = top > h - th || x < 0 || x > w || Math.abs(pos.y) > 1.1
      node.style.visibility = outside ? 'hidden' : 'visible'
      if (!outside) shown.push({ left, top, right: left + tw, bottom: top + th })
    }
    if (!visible) return
    for (const { start, end, line, pulse } of edges) {
      pulse.visible = line.visible && line.material !== off && line.material !== broken
      pulse.position.lerpVectors(start.position, end.position, (t * 0.59) % 1)
      pulse.position.y -= 0.095
    }
  }
  return {
    show,
    frame,
    hit(ray) {
      return (
        root.visible &&
        pieces.some(
          (o) =>
            o.visible &&
            ray.intersectObject(o, true).some((h) => h.object.isMesh && !h.object.material.transparent),
        )
      )
    },
    run(value) {
      update(value)
    },
    hash(n, hash, ok) {
      if (stage === 4) status('Nonce ' + n, hash + '…', ok ? 'good' : 'gold')
    },
  }
}
