// nathan_2027.js
// The last ten seconds of 2026 over the Han River, drawn with letters.
import { at, put, panel, drone, dial, star, rocket, flash, say, film } from './night.js'
import { rand, spread, mix, hash, noise, TAU, GOLDEN } from './night.js'

const { sin, cos, abs, sqrt, floor, round, exp } = Math
const MIDNIGHT = 10
const ICE = [.62, .82, 1], GOLD = [1, .43, .09], WHITE = [1, .90, .76], WARM = [1, .52, .18]
const RED = [1, .16, .12], ROSE = [1, .30, .52], MINT = [.22, 1, .58], BLUE = [.26, .46, 1]
const STONE = [.30, .38, .62], VIOLET = [.66, .34, 1], AMBER = [1, .72, .36]

// a clear night, hills behind the city, a dark river
at(-2, -1)
for (let i = 0; i < 900; i++) {
  const a = rand() * TAU, y = 4 + 66 * rand()
  put([80 * cos(a), y, 80 * sin(a)], [0, 1, 0], ICE,
    { ink: 'spark', glow: .08 + .5 * rand() ** 5, twinkle: .6 })
}
for (let i = 0; i < 60000; i++) {
  const x = 90 * (rand() - .5), h = 3.4 * noise(x * .16 + 3, 1) + 1.1 * noise(x * .7, 5)
  put([x, h * sqrt(rand()), -30], [noise(x * 3, h) - .5, .4, 1], STONE, { ink: 'hill', size: .1 })
}
for (let i = 0; i < 26000; i++)
  put([spread(26), 0, 15 - 24 * rand()], [0, 1, 0], [.20, .34, .72], { ink: 'water', size: .04 })

// the city grows up out of the dark, window by window
at(-.7, 2.4)
const block = (x, z, w, h, t, lit) => {
  const floors = round(h / .36), rooms = round(w / .27)
  const face = (a, b) => {
    const i = floor(a * rooms), j = floor(b * floors), on = hash(i + x * 7, j + z) < lit
    const glass = abs(a * rooms - i - .5) < .33 && abs(b * floors - j - .5) < .29
    return glass && on
      ? [hash(j, i + x) < .8 ? WARM : ICE,
        { ink: 'pane', glow: .95, t: t + .3 * b, late: .5 * hash(i, j) }]
      : [STONE, { t: t + .3 * b }]
  }
  panel([x - w / 2, 0, z], [w, 0, 0], [0, h, 0], face)
  panel([x + w / 2, 0, z], [0, 0, -w], [0, h, 0], face)
  panel([x - w / 2, 0, z - w], [0, 0, w], [0, h, 0], face)
  if (h > 2.2)
    put([x, h + .1, z], [0, 1, 0], RED, { ink: 'pane', glow: 1.6, size: .08, t, twinkle: 1 })
}
for (let i = 0; i < 44; i++) {
  const x = mix(-14, 14, i / 43) + spread(.2), back = i % 2
  const tall = .5 + .7 * rand() + back * (.7 + .9 * rand())
  block(x, -9.5 - 2 * back, .75 + .4 * rand(), tall, .7 * hash(i, 3), .4 + .3 * rand())
}

// Lotte World Tower on the right, N Seoul Tower on its hill on the left
at(.4, 2.6)
for (let i = 0; i < 26000; i++) {
  const u = rand(), a = rand() * TAU, r = .62 * (1 - .78 * u ** 2.4)
  const seam = abs(sin(a / 2 + .4)) < .07
  if (u > .9 && seam) continue
  const lit = hash(floor(u * 46), floor(a * 7)) < .42
  put([7.7 + r * cos(a), 4.8 * u, -9 + r * sin(a)], [cos(a), 0, sin(a)],
    seam || lit ? WHITE : STONE,
    { ink: lit ? 'pane' : 'steel', glow: seam ? 1.5 : lit ? .62 : 0, t: .7 * u })
}
for (let i = 0; i < 22000; i++) {
  const x = spread(3.4), z = spread(2.4), h = 1.7 * exp(-(x * x + z * z) / 2.4)
  put([x - 7.9, h, z - 11], [x, 1, z], [.24, .42, .34],
    { ink: 'hill', size: .07, t: .4 * rand() })
}
for (let i = 0; i < 5200; i++) {
  const u = rand(), a = rand() * TAU, pod = abs(u - .55) < .07
  const r = pod ? .24 : u < .55 ? .085 : .03
  put([r * cos(a) - 7.9, 1.6 + 2 * u, r * sin(a) - 11], [cos(a), 0, sin(a)],
    pod ? WHITE : BLUE, { ink: 'steel', glow: pod ? 1.2 : .9, t: .3 + .6 * u })
}

// a bridge with arches, lamps, and people driving home
at(1, 2.8)
for (let x = -16; x < 16; x += .012) {
  const s = (x / 2.6 % 1 + 1) % 1, arch = .42 + 2.6 * s * (1 - s), t = (x + 16) / 32
  put([x, .42, -5], [0, 0, 1], STONE, { ink: 'steel', t })
  put([x, .34, -5], [0, 0, 1], ICE, { ink: 'steel', glow: .5, t })
  put([x, arch, -5], [0, 1, 1], ICE, { ink: 'steel', glow: .42, t: t + .05 })
  if (s < .06) put([x, .34 * rand(), -5], [0, 0, 1], STONE, { ink: 'steel', t })
  if (floor(x * 83) % 26 === 0)
    for (let y = .42; y < arch; y += .03) put([x, y, -5], [0, 0, 1], STONE, { ink: 'steel', t })
}
for (let i = 0; i < 90; i++) {
  const home = i % 2 ? 1 : -1
  put([spread(20), .5, -5 + home * .12], [0, 0, 1], home > 0 ? RED : WHITE,
    { ink: 'pane', glow: 1.5, size: .07, drive: home * (.7 + .3 * rand()) })
}

// digits, each one drawn like a pen would draw it
const arc = (x, y, w, h, a, b) => u => [x + w * cos(mix(a, b, u)), y + h * sin(mix(a, b, u))]
const line = (x, y, X, Y) => u => [mix(x, X, u), mix(y, Y, u)]
const PEN = {
  0: [[arc(0, 0, .44, .76, 0, TAU), 1]],
  1: [[line(-.30, .46, .04, .76), .2], [line(.04, .76, .04, -.76), .8]],
  2: [[arc(0, .32, .42, .44, 2.8, -.72), .46], [line(.32, .03, -.42, -.76), .28],
    [line(-.42, -.76, .46, -.76), .26]],
  3: [[arc(-.02, .37, .40, .39, 2.5, -1.5), .47], [arc(-.02, -.36, .45, .40, 1.5, -2.6), .53]],
  6: [[arc(.36, -.31, .80, 1.07, 1.75, 3.14), .36], [arc(0, -.31, .44, .45, 0, TAU), .64]],
  7: [[line(-.44, .76, .44, .76), .36], [line(.44, .76, -.14, -.76), .64]],
}
const ink = { 0: 'zero', 2: 'two', 6: 'six', 7: 'seven' }
// where light k of a digit belongs, and how much it faces us
const write = (digit, k, x, y, size, thick) => {
  let i = 0; while (i < PEN[digit].length - 1 && k > PEN[digit][i][1]) k -= PEN[digit][i++][1]
  const [px, py] = PEN[digit][i][0](k / PEN[digit][i][1]), r = sqrt(rand()), a = rand() * TAU
  const front = sqrt(1 - r * r), X = px * size + thick * r * cos(a)
  return [[x + X, y + py * size + thick * r * sin(a), thick * front], .3 + .8 * front]
}

// thousands of lights leave the river and write the year
at(2.8, 4.8)
for (let d = 0; d < 4; d++) for (let i = 0; i < 9000; i++) {
  const k = i / 9000, x = (d - 1.5) * 2.42, was = '2026'[d], is = '2027'[d]
  const [a, front] = write(was, k, x, 5.2, 1.9, .25)
  const [b, turned] = was === is ? [a, front] : write(is, k, x, 5.2, 1.9, .25)
  const far = (3.63 - a[0]) / 9
  drone({ pad: [x + spread(.5), .05, 3], a, b, k, inks: [ink[was], ink[is]],
    shade: [front, turned], t: .14 * d + .5 * k, flip: MIDNIGHT, turn: MIDNIGHT + .5 * far })
}

// three, two, one
const TOP = [0, 9.15, 0]
for (const n of [3, 2, 1]) {
  for (let i = 0; i < 5000; i++) {
    const [p, front] = write(n, i / 5000, TOP[0], TOP[1], 1.05, .15)
    dial(p, TOP, MIDNIGHT - n, 0, front)
  }
  for (let i = 0; i < 2600; i++) {
    const k = i / 2600, a = TAU / 4 + k * TAU, r = 1.55 + spread(.06)
    dial([TOP[0] + r * cos(a), TOP[1] + r * sin(a), 0], TOP, MIDNIGHT - n, 1 - k, .7)
  }
}

// fireworks: a shell is a sphere of stars, slowed by air and pulled down
const SHELL = {
  peony: { stars: 260, tail: 6, life: 1.9, drag: 3.4, fall: .5 },
  chrys: { stars: 190, tail: 20, life: 2.4, drag: 3.0, fall: .6 },
  crackle: { stars: 280, tail: 4, life: 2.4, drag: 3.2, fall: .5, crackle: true },
  ring: { stars: 110, tail: 8, life: 1.8, drag: 3.2, fall: .4 },
  palm: { stars: 24, tail: 34, life: 2.2, drag: 2.4, fall: .9 },
  willow: { stars: 120, tail: 44, life: 4.4, drag: 1.9, fall: .62, crackle: true },
}
const fire = (kind, t, x, y, size, from, to = from) => {
  const { stars, tail, ...o } = SHELL[kind], z = -2.5 - 3 * rand(), lean = rand() * 2
  if (t > MIDNIGHT + 1) rocket([x * .7, 0, z], [x, y, z], t - 1.1, t)
  flash([x, y, z], t, from, size / 3)
  for (let i = 0; i < stars; i++) {
    const h = kind === 'ring' ? 0 : 1 - 2 * (i + .5) / stars, r = sqrt(1 - h * h), a = i * GOLDEN
    const push = size * (kind === 'ring' ? 1 : .86 + .16 * rand()), phase = rand(), s = r * sin(a)
    const v = [r * cos(a), h * cos(lean) + s * sin(lean), s * cos(lean) - h * sin(lean)]
    for (let j = 0; j < tail; j++)
      star([x, y, z], v.map(q => q * push), { ...o, t, from, to, phase, lag: j * .026 })
  }
}

// midnight
fire('chrys', 10.0, 0, 9.2, 4.6, WHITE, GOLD)
fire('peony', 10.2, -4.4, 8.4, 3.2, RED, ROSE)
fire('peony', 10.4, 4.4, 8.4, 3.2, BLUE, ICE)
for (let i = 0; i < 270; i++) {
  const x = mix(-7.5, 7.5, i % 15 / 14), p = [x, .5, -5], a = spread(.2) + x * .05
  const up = 2 + 2.6 * rand()
  const o = { t: 10 + abs(x) * .05, from: AMBER, to: GOLD, life: 1.6, drag: 1.8, fall: 1.1 }
  const v = [up * sin(a), up * cos(a), spread(.5)], phase = rand()
  for (let j = 0; j < 12; j++) star(p, v, { ...o, phase, lag: j * .024 })
}
fire('palm', 11.0, -2.6, 10.2, 3.6, GOLD)
fire('crackle', 11.3, 3.0, 9.6, 3.4, MINT, WHITE)
fire('ring', 11.7, -4.6, 9.0, 2.4, ROSE)
fire('peony', 11.9, -4.6, 9.0, 1.4, WHITE, VIOLET)
fire('peony', 12.1, 4.9, 7.6, 2.2, GOLD, RED)
fire('chrys', 12.4, .8, 10.3, 4.2, VIOLET, ROSE)
fire('peony', 12.7, 4.7, 8.6, 3.0, RED, GOLD)
fire('crackle', 12.9, -1.8, 8.0, 2.2, ICE, WHITE)
fire('palm', 13.1, -4.2, 9.8, 3.4, WHITE, MINT)
fire('crackle', 13.4, -.6, 9.8, 3.8, BLUE, WHITE)
fire('peony', 13.6, -5.0, 7.8, 2.2, GOLD, ROSE)
fire('ring', 13.8, 3.6, 10.2, 2.6, MINT)
fire('peony', 14.0, 3.6, 10.2, 1.5, RED, ROSE)
fire('chrys', 14.2, -3.4, 9.0, 3.9, ROSE, GOLD)
fire('palm', 14.4, 4.8, 8.8, 3.0, GOLD)
fire('peony', 14.6, 1.6, 9.2, 3.4, ICE, BLUE)
fire('crackle', 15.0, 4.6, 9.4, 3.3, GOLD, RED)
fire('ring', 15.2, -4.6, 9.8, 2.6, VIOLET)
fire('peony', 15.4, -1.2, 10.4, 3.6, MINT, BLUE)

// and one last golden rain over the whole city
const RAIN = [[15.9, 0, 10], [16.2, -4, 9.2], [16.2, 4, 9.2], [16.6, -2, 11], [16.6, 2, 11]]
for (const [t, x, y] of RAIN) fire('willow', t, x, y, 5, AMBER, GOLD)
say('happy new year', 17.2, 1.2)

film([
  // second, angle, away, height, looking at
  [0, -34, 13, .8, 1.5], [3.4, -11, 16.5, 1.5, 3.2], [6.6, -3, 17.4, 1.9, 4.2],
  [9.9, 0, 16.4, 1.9, 4.5], [10.7, .5, 18.4, 2.0, 4.8],
  [15.5, 1.5, 19.0, 2.2, 4.9], [20, 2.5, 18.3, 2.4, 4.6],
], [ICE, GOLD])
