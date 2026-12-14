// Original score. Schedule short phrases ahead on the audio clock, keeping
// the beat independent of the render loop and the harmony through transitions.
const melody = [
  [12, 0, 16, 19, 21, 0, 19, 16, 14, 0, 12, 0, 9, 12, 14, 0],
  [16, 0, 19, 21, 23, 0, 21, 0, 19, 16, 14, 12, 0, 9, 7, 0],
  [9, 12, 0, 16, 14, 0, 12, 9, 7, 0, 12, 14, 16, 0, 14, 0],
  [12, 0, 0, 7, 9, 0, 12, 0, 14, 16, 19, 0, 16, 14, 12, 0],
]
const bass = [0, -3, -5, -7, -3, -5, -7, 0]
const voicing = [
  [0, 4, 7, 11],
  [-3, 0, 4, 7],
  [-5, 0, 4, 7],
  [-7, -3, 0, 4],
  [-3, 0, 4, 7],
  [-5, 0, 4, 7],
  [-7, -3, 0, 2],
  [0, 4, 7, 12],
]
const hz = (n) => 261.6256 * 2 ** (n / 12)
export function soundtrack() {
  let ctx,
    master,
    echo,
    noise,
    beat = 0,
    next = 0,
    enabled = true,
    paused = false,
    zone = 1,
    quiet = true
  function note(f, at, duration, amp, type = 'sine', pan = 0, to = 0, send = false) {
    const n = type === 'noise' ? ctx.createBufferSource() : ctx.createOscillator()
    if (type === 'noise') n.buffer = noise
    else {
      n.type = type
      n.frequency.setValueAtTime(f, at)
      if (to) n.frequency.exponentialRampToValueAtTime(to, at + duration * 0.8)
    }
    const gain = ctx.createGain(),
      balance = ctx.createStereoPanner()
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(amp, at + Math.min(0.018, duration / 5))
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    balance.pan.value = pan
    n.connect(gain).connect(balance).connect(master)
    if (send) balance.connect(echo)
    n.start(at)
    n.stop(at + duration + 0.02)
  }
  function schedule() {
    if (!ctx || ctx.state !== 'running' || paused || !enabled) return
    if (next < ctx.currentTime) next = ctx.currentTime + 0.025
    const shift = [0, 0, 5, 2, 7, 3, -2, 0, 5, 7, 2, 3, 5, 0, 7][zone]
    const pulse = 60 / [116, 116, 122, 99, 113, 124, 132, 126, 112, 106, 128, 116, 138, 118, 103][zone] / 4
    while (next < ctx.currentTime + 0.22) {
      const i = beat % 16,
        j = Math.floor(beat / 16) % 8,
        at = next + (i % 2 ? 0.016 : 0)
      const chord = voicing[j],
        bassNote = bass[j] + shift
      if (!i) chord.forEach((n, k) => note(hz(n + shift), at, pulse * 19, 0.031, 'sine', k % 2 ? 0.5 : -0.5))
      if ([0, 6, 10, 14].includes(i))
        note(hz(bassNote - 12 + (i === 10 ? 7 : 0)), at, pulse * 4, 0.118, 'triangle')
      if (i % 2 === 0) {
        const motif = melody[(Math.floor(beat / 32) + zone - 1) % 4][(beat / 2) % 16]
        if (motif)
          note(
            hz(motif + shift),
            at,
            0.5,
            quiet ? 0.045 : 0.073,
            zone % 3 ? 'sine' : 'triangle',
            0.22,
            0,
            true,
          )
      } else if (!quiet || i % 4 === 3) {
        note(hz(chord[((i >> 1) + zone) % 4] + shift + 12), at, 0.18, 0.031, 'sine', -0.53)
      }
      if (!quiet) {
        if (i === 0 || i === 8 || i === 11) note(148, at, 0.21, 0.2, 'sine', 0, 43)
        if (i % 8 === 4) note(0, at, 0.115, 0.058, 'noise')
        else if (i % 2 === 0) note(0, at, 0.036, 0.024, 'noise', -0.3)
      }
      next += pulse
      beat++
    }
  }
  function volume() {
    if (ctx) master.gain.setTargetAtTime(enabled && !paused ? 0.68 : 0, ctx.currentTime, 0.04)
  }
  function start() {
    if (!enabled || !window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      master = ctx.createGain()
      master.connect(ctx.destination)
      echo = ctx.createDelay()
      echo.delayTime.value = 0.31
      const wet = ctx.createGain()
      wet.gain.value = 0.18
      echo.connect(wet).connect(master)
      noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.25), ctx.sampleRate)
      const wave = noise.getChannelData(0)
      for (let i = 0; i < wave.length; i++) wave[i] = Math.random() * 2 - 1
      setInterval(schedule, 55)
      volume()
    }
    if (ctx.state !== 'running') ctx.resume().then(schedule)
    else schedule()
  }
  function sfx(type) {
    if (!ctx || !enabled || paused) return
    const t = ctx.currentTime
    if (type === 'land') return note(104, t, 0.106, 0.12, 'sine', 0, 52)
    if (type === 'jump' || type === 'spin' || type === 'spring')
      return note(type === 'jump' ? 250 : 410, t, 0.25, 0.094, 'sine', 0, type === 'spring' ? 1440 : 740)
    if (type === 'fall') return note(310, t, 0.41, 0.095, 'triangle', 0, 87)
    const sequence = {
      clear: [0, 4, 7, 12, 16, 19],
      star: [12, 19, 24],
      rail: [0, 7, 14],
      tick: [12 + (beat % 5)],
      finish: [0, 4, 7, 11, 12, 16, 19, 24, 26, 28],
    }[type] || [7, 12, 16]
    sequence.forEach((n, i) => note(hz(n), t + i * 0.08, 0.45, 0.125, 'sine', i % 2 ? 0.24 : -0.24, 0, true))
  }
  return {
    start,
    sfx,
    enable(v) {
      enabled = v
      volume()
    },
    pause(v) {
      paused = v
      volume()
    },
    mix(ch, rest) {
      zone = ch
      quiet = rest
    },
  }
}
