// Three independent parallax planes of circuit towers, ducts and signal lights.
function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
function glow(ctx, x, y, size, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, size)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  ctx.fillStyle = g
  ctx.fillRect(x - size, y - size, size * 2, size * 2)
}
function layer(n, color, sector) {
  const tex = document.createElement('canvas')
  tex.width = 2100
  tex.height = 1000
  const ctx = tex.getContext('2d')
  const rnd = random(734 + n * 211 + sector * 31)
  const rect = (x, y, w, h, c) => {
    ctx.fillStyle = c
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h)
  }
  const main = ['#474e8f', '#222e63', '#101938'][n],
    side = ['#545b96', '#313e78', '#172554'][n]
  for (let x = 0; x < 2100; ) {
    const w = Math.floor(34 + rnd() * 94 + n * 29),
      y = Math.floor(480 + n * 114 + rnd() * 267 - 110 * Math.sin(x * 0.009 + n)),
      edge = w * 0.22
    if (rnd() < 0.53) {
      let h = 44 + rnd() * 134
      rect(x + w * 0.45, y - h, 3, h, main)
      rect(x + w * 0.45 - 2, y - h, 7, 7, '#ffc88c')
      glow(ctx, x + w * 0.45, y - h, 19, '#ff996799')
      rect(x + w * 0.32, y - 26, w * 0.27, 30, side)
    }
    rect(x, y, w, 1000 - y, main)
    rect(x, y, edge, 1000 - y, side)
    rect(x, y, w, 3, '#9ddcff5c')
    const light = rnd() < 0.24 ? '#ffae63' : color
    if (w > 69) {
      rect(x + edge + 7, y + 9, w - edge - 14, 26, side)
      for (let j = 0; j < 4; j++) rect(x + edge + 12, y + 13 + j * 5, w - edge - 24, 3, main)
      for (let j = 0; j < 3; j++) {
        rect(x + 6 + j * 6, y + 12, 2, 75 + 100 * rnd(), main)
        if (rnd() < 0.38) rect(x + 6 + j * 6, y + 13, 2, 24 + 50 * rnd(), light + '98')
      }
    }
    for (let j = y + 48; j < 1000; j += 17) {
      if (rnd() < 0.19) {
        rect(x + edge + 8, j, w - edge - 15, 3, side)
        continue
      }
      for (let k = x + edge + 7; k < x + w - 8; k += 11)
        if (rnd() < 0.42) rect(k, j, 5, 7, rnd() < 0.27 ? light + 'bc' : side)
    }
    if (n > 0 && rnd() < 0.64) {
      const s = 20 + rnd() * 44
      rect(x + w - 0.5 * s, y + 56, s, 82, main)
      rect(x + w - 0.5 * s + 3, y + 59, s - 6, 76, light + '3a')
      for (let i = 0; i < 3; i++) {
        rect(x + w - 0.5 * s + 7, y + 69 + i * 20, s - 15, 3, light)
        rect(x + w - 0.5 * s + 7, y + 75 + i * 20, s * 0.46, 2, light)
      }
      glow(ctx, x + w, y + 94, 92, light + '32')
    }
    x += w + rnd() * 23
  }
  return tex
}
export function sky(canvas) {
  const ctx = canvas.getContext('2d')
  const rnd = random(771)
  const stars = Array.from({ length: 170 }, () => [rnd(), rnd() * 0.82, rnd()])
  let color, layers, zoneId
  function zone(c, i) {
    zoneId = i
    color = c
    layers = [0, 1, 2].map((n) => layer(n, c, i))
  }
  function paint(w, h, x, t, cover) {
    const ratio = Math.min(1.75, devicePixelRatio)
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio)
      canvas.height = Math.round(h * ratio)
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    const grad = ctx.createLinearGradient(0, 0, 0, h)
    ;['#070c21', '#182355', '#38428b', '#a55a91', '#ff9574', '#182352'].forEach((c, i) =>
      grad.addColorStop(i / 5, c),
    )
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
    const small = w / h < 0.94
    const sx = w * (small ? 0.72 : 0.755) - x * 0.8,
      sy = h * (small ? 0.56 : 0.475),
      r = Math.min(w * 0.176, h * 0.258)
    glow(ctx, sx, sy, r * 2.4, cover ? '#ff5936af' : color + '8c')
    for (const [a, b, c] of stars) {
      ctx.fillStyle = 'rgba(216,241,255,' + (0.52 + Math.sin(t * 2 + c * 54) * 0.34) + ')'
      const px = (((a * w - x * 2) % w) + w) % w,
        py = b * h
      ctx.fillRect(px, py, 1 + c * 1.8, 1 + c * 1.8)
      if (c > 0.935) {
        ctx.fillRect(px - 3, py + 1, 9, 1)
        ctx.fillRect(px + 1, py - 3, 1, 9)
      }
    }
    ctx.save()
    ctx.beginPath()
    ctx.arc(sx, sy, r, 0, Math.PI * 2)
    ctx.clip()
    const solar = ctx.createLinearGradient(0, sy - r, 0, sy + r)
    solar.addColorStop(0, cover ? '#fff2a4' : '#f4fbff')
    solar.addColorStop(0.49, cover ? '#ffb550' : color)
    solar.addColorStop(1, cover ? '#ff586b' : '#9969cb')
    ctx.fillStyle = solar
    ctx.fillRect(sx - r, sy - r, r * 2, r * 0.88)
    for (let i = 0; i < 11; i++)
      ctx.fillRect(sx - r, sy + r * (-0.1 + i * 0.105), 2 * r, r * (0.092 - i * 0.0056))
    ctx.restore()
    if (!cover) {
      ctx.save()
      ctx.globalAlpha = 0.3
      ctx.strokeStyle = color
      ctx.fillStyle = color
      ctx.lineWidth = 1.4
      const wire = (ax, ay, bx, by) => {
        ctx.beginPath()
        ctx.moveTo(ax, ay)
        ctx.lineTo(bx, by)
        ctx.stroke()
        const u = (t * 0.36 + Math.abs(ax * 0.003)) % 1
        ctx.fillRect(ax + (bx - ax) * u, ay + (by - ay) * u, 4, 4)
      }
      const unit = Math.min(w, h)
      const left = w * 0.32 - x * 2.1,
        top = h * 0.36
      if (zoneId === 4) {
        ctx.font = '14px monospace'
        for (const [a, b, s] of stars.slice(0, 32)) {
          const py = (b * h + t * 36 * s) % (h * 0.7)
          for (let k = 0; k < 7; k++)
            ctx.fillText(Math.floor((k + s * 302) % 16).toString(16), a * w, py - k * 17)
        }
      } else if ([1, 3, 5, 8, 9].includes(zoneId)) {
        function branch(x, y, d, levels) {
          ctx.strokeRect(x - 7, y - 7, 14, 14)
          if (levels === 0) return
          for (const sign of [-1, 1]) {
            const px = x + sign * d,
              py = y + unit * 0.117
            wire(x, y, px, py)
            branch(px, py, d * 0.5, levels - 1)
          }
        }
        branch(left, top - 0.125 * unit, 0.165 * unit, [1, 8].includes(zoneId) ? 1 : zoneId === 5 ? 3 : 2)
      } else {
        ctx.translate(left, top)
        for (let j = 0; j < 3; j++) {
          ctx.rotate(t * (j + 1) * 0.086)
          const radius = unit * (0.083 + 0.042 * j)
          ctx.setLineDash(j === 1 ? [2, 8] : [unit * 0.18, 14])
          ctx.beginPath()
          ctx.arc(0, 0, radius, 0, Math.PI * 2)
          ctx.stroke()
          ctx.fillRect(-5, radius - 5, 10, 10)
        }
      }
      ctx.restore()
    }
    const scale = h / 1000
    layers.forEach((img, i) => {
      const span = img.width * scale,
        off = ((((x * (i + 1) * 7 + 128 * i) * scale) % span) + span) % span
      ctx.globalAlpha = [0.52, 0.87, 1][i]
      for (let k = -off; k < w; k += span) ctx.drawImage(img, k, 0, span, h)
    })
    ctx.globalAlpha = 1
    const fade = ctx.createLinearGradient(0, 0, 0, h)
    fade.addColorStop(0, '#070d21c9')
    fade.addColorStop(0.4, '#0a153000')
    fade.addColorStop(0.68, '#10193912')
    fade.addColorStop(1, '#050816fa')
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, w, h)
    if (cover) {
      const veil = small ? ctx.createLinearGradient(0, 0, 0, h) : ctx.createLinearGradient(0, 0, w, 0)
      veil.addColorStop(0, '#050c22dd')
      veil.addColorStop(0.32, '#090f2abc')
      veil.addColorStop(0.71, '#070e2600')
      ctx.fillStyle = veil
      ctx.fillRect(0, 0, w, h)
    }
    for (let n = 0; n < 29; n++) {
      let [a, b, c] = stars[n]
      let px = (((w * a - x * 21 + t * (7 + c * 19)) % w) + w) % w,
        py = (b + 0.17 + 0.04 * Math.sin(t + c * 10)) * h
      ctx.fillStyle = n % 3 ? color : '#ffc472'
      ctx.fillRect(px, py, 3, 3)
      glow(ctx, px, py, 12, n % 3 ? color + '78' : '#ffac4ea5')
    }
  }
  return { zone, paint }
}
