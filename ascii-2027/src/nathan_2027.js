// nathan_2027.js
// The last seconds of 2026 over the Han River, drawn with letters.
import { at, put, panel, drone, star, rocket, flash, hush, river, say, film } from './night.js'
import { rand, spread, mix, hash, noise, TAU, GOLDEN } from './night.js'

const { sin, cos, abs, sqrt, floor, round, exp } = Math
const MIDNIGHT = 8
const ICE = [.62, .82, 1], GOLD = [1, .43, .09], WHITE = [1, .90, .76], WARM = [1, .52, .18]
const RED = [1, .14, .10], ROSE = [1, .24, .46], MINT = [.16, 1, .52], BLUE = [.20, .42, 1]
const STONE = [.24, .31, .54], VIOLET = [.60, .28, 1], AMBER = [1, .66, .28]

// a clear night, hills behind the city, a dark river
at(-2, -1)
for (let i = 0; i < 1300; i++) {
  const a = rand() * TAU, y = 4 + 66 * rand()
  put([80 * cos(a), y, 80 * sin(a)], [0, 1, 0], ICE,
    { ink: 'spark', glow: .05 + 1.4 * rand() ** 7, twinkle: .7 })
}
for (let i = 0; i < 70000; i++) {
  const x = 90 * (rand() - .5), h = 3.6 * noise(x * .16 + 3, 1) + 1.1 * noise(x * .7, 5)
  put([x, h * sqrt(rand()), -30], [noise(x * 3, h) - .5, .4, 1], STONE,
    { ink: 'hill', size: .1 })
}
river([.030, .060, .150])

// the city grows up out of the dark, window by window
at(-.7, 2.2)
const block = (x, z, w, h, t, lit, y = 0) => {
  const floors = round(h / .29), rooms = round(w / .21)
  const face = (a, b) => {
    const i = floor(a * rooms), j = floor(b * floors), on = hash(i + x * 7, j + z) < lit
    const glass = abs(a * rooms - i - .5) < .32 && abs(b * floors - j - .5) < .28
    const edge = b > 1 - .05 / h ? { glow: .22, t: t + .3 } : { t: t + .3 * b }
    return glass && on
      ? [hash(j, i + x) < .8 ? WARM : ICE,
        { ink: 'pane', glow: .5 + .7 * hash(i, j + x), t: t + .3 * b, late: .5 * hash(i, j) }]
      : [STONE, edge]
  }
  panel([x - w / 2, y, z], [w, 0, 0], [0, h, 0], face)
  panel([x + w / 2, y, z], [0, 0, -w], [0, h, 0], face)
  panel([x - w / 2, y, z - w], [0, 0, w], [0, h, 0], face)
}
const mast = (x, y, z, h, t) => {
  for (let b = 0; b < h; b += .03)
    put([x, y + b, z], [0, 0, 1], STONE, { ink: 'steel', glow: .2, t })
  put([x, y + h, z], [0, 1, 0], RED, { ink: 'pane', glow: 1.8, size: .09, t, twinkle: 1 })
}
for (let i = 0; i < 54; i++) {
  const x = mix(-14, 14, i / 53) + spread(.2), back = i % 2, w = .6 + .45 * rand()
  const tall = .45 + .7 * rand() + back * (.6 + 1.1 * rand()), t = .7 * hash(i, 3)
  block(x, -9.5 - 2 * back, w, tall, t, .3 + .35 * rand())
  if (tall > 1.5) block(x, -9.7 - 2 * back, w * .55, .32, t + .1, .6, tall)
  if (tall > 1.7) mast(x, tall + .3, -9.9 - 2 * back, .5, t + .2)
}

// Lotte World Tower on the right, N Seoul Tower on its hill on the left
at(.4, 2.4)
for (let i = 0; i < 34000; i++) {
  const u = rand(), a = rand() * TAU, r = .6 * (1 - .78 * u ** 2.4)
  const seam = abs(sin(a / 2 + .4)) < .07
  if (u > .9 && seam) continue
  const lit = hash(floor(u * 54), floor(a * 8)) < .42
  put([7.5 + r * cos(a), 4.7 * u, -9 + r * sin(a)], [cos(a), 0, sin(a)],
    seam || lit ? WHITE : ICE,
    { ink: lit ? 'pane' : 'steel', glow: seam ? 1.5 : lit ? .6 : .16, t: .7 * u })
}
for (let i = 0; i < 26000; i++) {
  const x = spread(3.4), z = spread(2.4), h = 1.7 * exp(-(x * x + z * z) / 2.4)
  put([x - 7.7, h, z - 11], [x, 1, z], [.20, .40, .32],
    { ink: 'hill', size: .07, t: .4 * rand() })
}
for (let i = 0; i < 6000; i++) {
  const u = rand(), a = rand() * TAU, pod = abs(u - .55) < .07
  const r = pod ? .24 : u < .55 ? .085 : .03
  put([r * cos(a) - 7.7, 1.6 + 2 * u, r * sin(a) - 11], [cos(a), 0, sin(a)],
    pod ? WHITE : BLUE, { ink: 'steel', glow: pod ? 1.2 : .9, t: .3 + .6 * u })
}

// a bridge hung on two fans of cables, and people driving home
at(1, 2.8)
const PYLON = 3.7
for (let x = -16; x < 16; x += .012) {
  const t = abs(x - PYLON) / 20
  put([x, .40, -5], [0, 0, 1], ICE, { ink: 'steel', glow: .55, t })
  put([x, .32, -5], [0, 0, 1], STONE, { ink: 'steel', t })
  if (floor(abs(x) * 83) % 100 < 7)
    put([x, .30 * rand(), -5], [0, 0, 1], STONE, { ink: 'steel', t })
}
for (let y = 0; y < 2.9; y += .012) for (const s of [-1, 1])
  put([PYLON + s * .16 * (1 - y / 2.9), y, -5], [0, 0, 1], WHITE,
    { ink: 'steel', glow: .7, t: .1 })
for (let i = 1; i <= 11; i++) for (const s of [-1, 1]) for (let k = 0; k < 1; k += .006)
  put([PYLON + s * i * .42 * k, mix(2.85 - i * .06, .4, k), -5], [0, 0, 1], ICE,
    { ink: 'steel', glow: .30, size: .02, t: .2 + .04 * i + .2 * k })
for (let i = 0; i < 110; i++) {
  const home = i % 2 ? 1 : -1
  put([spread(20), .48, -5 + home * .12], [0, 0, 1], home > 0 ? RED : WHITE,
    { ink: 'pane', glow: 1.6, size: .07, drive: home * (.7 + .3 * rand()) })
}

// digits, each one drawn like a pen would draw it
const arc = (x, y, w, h, a, b) => u => [x + w * cos(mix(a, b, u)), y + h * sin(mix(a, b, u))]
const line = (x, y, X, Y) => u => [mix(x, X, u), mix(y, Y, u)]
const PEN = {
  0: [[arc(0, 0, .44, .76, 0, TAU), 1]],
  2: [[arc(0, .32, .42, .44, 2.8, -.72), .46], [line(.32, .03, -.42, -.76), .28],
    [line(-.42, -.76, .46, -.76), .26]],
  6: [[arc(.36, -.31, .80, 1.07, 1.75, 3.14), .36], [arc(0, -.31, .44, .45, 0, TAU), .64]],
  7: [[line(-.44, .76, .44, .76), .36], [line(.44, .76, -.14, -.76), .64]],
}
const ink = { 0: 'zero', 2: 'two', 6: 'six', 7: 'seven' }
// where light k of a digit belongs, and how much it faces us
const write = (digit, k, x) => {
  let i = 0; while (i < PEN[digit].length - 1 && k > PEN[digit][i][1]) k -= PEN[digit][i++][1]
  const [px, py] = PEN[digit][i][0](k / PEN[digit][i][1]), r = sqrt(rand()), a = rand() * TAU
  const front = sqrt(1 - r * r), X = 1.9 * px + .25 * r * cos(a)
  return [[x + X, 5.2 + 1.9 * py + .25 * r * sin(a), .25 * front], .3 + .8 * front]
}

// thousands of lights leave the river and write the year
at(2.4, 4.4)
for (let d = 0; d < 4; d++) for (let i = 0; i < 13000; i++) {
  const k = i / 13000, x = (d - 1.5) * 2.42, was = '2026'[d], is = '2027'[d]
  const [a, front] = write(was, k, x), leap = was !== is
  const [b, turned] = leap ? write(is, k, x) : [a, front]
  drone({ pad: [x + 4 * sin(9 * k), .05, 2 * cos(7 * k) + spread(3)], a, b, k, leap,
    inks: [ink[was], ink[is]], shade: [front, turned], t: .12 * d + .5 * k + .1 * rand(),
    flip: MIDNIGHT, turn: MIDNIGHT + .5 * (3.63 - a[0]) / 9 })
}

// the city holds its breath, and one spark crosses the river
hush(5.9, MIDNIGHT, .16)
rocket([-6.5, .1, 1], [-1.5, .6, 3], [3.63, 5.1, .4], 6.1, MIDNIGHT, 2.2, 1.1, 900)

// fireworks: a shell is a sphere of stars, slowed by air and pulled down
const SHELL = {
  peony: { stars: 300, line: 9, trail: .22, life: 1.9, drag: 3.2, fall: .5 },
  chrys: { stars: 210, line: 30, trail: .85, life: 2.5, drag: 2.7, fall: .6 },
  strobe: { stars: 340, line: 5, trail: .12, life: 2.8, drag: 3.0, fall: .5, glitter: true },
  ring: { stars: 130, line: 12, trail: .25, life: 1.9, drag: 3.0, fall: .4 },
  palm: { stars: 26, line: 90, trail: .95, life: 2.6, drag: 2.1, fall: .9 },
  willow: { stars: 150, line: 60, trail: .97, life: 5.4, drag: 1.7, fall: .95, glitter: true },
}
const fire = (kind, t, x, y, size, from, to = from) => {
  const { stars, line, ...o } = SHELL[kind], z = -2.5 - 3 * rand(), lean = rand() * 2
  if (t > MIDNIGHT + 1) rocket([x * .6, 0, z], [x * .7, y * .6, z], [x, y, z], t - 1.1, t)
  flash([x, y, z], t, from, size / 3)
  for (let i = 0; i < stars; i++) {
    const h = kind === 'ring' ? 0 : 1 - 2 * (i + rand()) / stars, r = sqrt(1 - h * h)
    const a = i * GOLDEN + .3 * rand(), push = size * (kind === 'ring' ? 1 : .84 + .2 * rand())
    const s = r * sin(a), phase = rand()
    const v = [r * cos(a), h * cos(lean) + s * sin(lean), s * cos(lean) - h * sin(lean)]
    for (let j = 0; j < line; j++)
      star([x, y, z], v.map(q => q * push), { ...o, t, from, to, phase, q: j / line })
  }
}

// midnight: the spark hits the 6, and the bridge answers with a wall of gold
flash([3.63, 5.1, 1], MIDNIGHT, WHITE, 3.4)
fire('chrys', 8.0, 3.63, 5.1, 5.2, WHITE, GOLD)
fire('ring', 8.2, 3.63, 5.1, 7.5, AMBER, GOLD)
for (let i = 0; i < 520; i++) {
  const x = mix(-7.6, 7.6, i % 40 / 39), a = spread(.3) + x * .03, up = 1.4 + 4.4 * rand()
  const t = 8.3 + abs(x - 3.6) * .05 + .7 * rand()
  const o = { t, from: AMBER, to: GOLD, life: 2.1, drag: 1.6, fall: 1.5 }
  const v = [up * sin(a), up * cos(a), spread(.4)], phase = rand()
  for (let j = 0; j < 20; j++) star([x, .5, -5], v, { ...o, phase, trail: .45, q: j / 20 })
}
fire('chrys', 8.9, -2, 9.3, 5.0, RED, GOLD)
fire('peony', 9.3, 1.2, 10.2, 4.1, BLUE, ICE)
fire('palm', 9.7, -2.2, 10.4, 4.8, GOLD)
fire('strobe', 10.0, 2.6, 9.4, 4.3, MINT, WHITE)
fire('chrys', 10.4, -0.6, 10.6, 5.5, VIOLET, ROSE)
fire('ring', 10.8, 3.7, 10.4, 3.2, ROSE)
fire('peony', 11.0, 4.2, 10.4, 1.9, WHITE, AMBER)
fire('peony', 11.4, -3.1, 8.9, 3.8, MINT, BLUE)
fire('palm', 11.8, 2, 10.8, 5.0, WHITE, AMBER)
fire('strobe', 12.1, -1.8, 9.8, 4.8, GOLD, WHITE)
fire('chrys', 12.5, 2.2, 9.2, 4.8, BLUE, VIOLET)
fire('ring', 12.8, -3.5, 10.6, 3.4, GOLD)
fire('peony', 13.0, -4.2, 10.6, 2.1, RED, ROSE)
fire('chrys', 13.3, 0.4, 10.8, 5.7, ROSE, GOLD)
fire('peony', 13.6, 3.5, 10.8, 3.4, RED, AMBER)
fire('strobe', 13.8, -2.6, 9.2, 4.3, ICE, WHITE)
fire('peony', 14.1, 2.2, 9.2, 3.6, MINT, ICE)
fire('chrys', 14.4, -2, 11.2, 5.0, VIOLET, BLUE)

// and one last golden rain over the whole city
const RAIN = [[15.0, 0, 10], [15.3, -4, 9.6], [15.3, 4, 9.6], [15.7, -2, 11], [15.7, 2, 11],
  [16.6, -3.2, 9], [16.6, 3.2, 9], [17.2, 0, 11]]
for (const [t, x, y] of RAIN) fire('willow', t, x, y, 5.6, AMBER, GOLD)
say('happy new year', 16.6, 1.2)

film([
  // second, angle, away, height, looking at
  [0, -32, 12.5, .8, 1.4], [2.8, -12, 16, 1.4, 3.1], [5.4, -4, 17.4, 1.8, 4.3],
  [7.9, -1, 15.4, 1.8, 4.6], [8.7, 0, 18.4, 2.0, 5.0],
  [14.5, 1.5, 19, 2.2, 5.1], [20, 2.5, 17.8, 2.4, 4.7],
], [ICE, GOLD])
