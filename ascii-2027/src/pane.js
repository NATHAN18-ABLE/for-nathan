const TOKENS = /(\/\/.*$)|('[^']*')|\b(import|from|const|let|continue|for|of|if|return|function|while)\b|((?:\b\d+\.?\d*|\.\d+)\b)|([A-Za-z_]\w*)(?=\()/g
const lines = document.getElementById('scene').textContent.replace(/^\n/, '').trimEnd().split('\n'), x = document.getElementById('c').getContext('2d')
const W = 1440, H = 806, BAR = 50, LH = 36, CW = W / (Math.max(...lines.map(l => l.length)) + 9)
const COL = { '': '#a9b1cc', c: '#565f7d', s: '#c3e88d', k: '#c792ea', n: '#f78c6c', f: '#82aaff', C: '#ffcb6b', o: '#7fa8d8' }
const tokens = l => {
  const o = []; let k = 0
  const plain = s => { let j = 0; for (const m of s.matchAll(/\b[A-Z]{2,}\b|[-+*\/=<>?:&|.%,;()[\]{}]+/g)) { o.push(['', s.slice(j, m.index)], [/[A-Z]/.test(m[0]) ? 'C' : 'o', m[0]]); j = m.index + m[0].length } o.push(['', s.slice(j)]) }
  for (const m of l.matchAll(TOKENS)) { plain(l.slice(k, m.index)); o.push([m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : m[4] ? 'n' : 'f', m[0]]); k = m.index + m[0].length } plain(l.slice(k)); return o
}
const painted = lines.map(tokens)
// what the picture shows in second a..b, and the lines that make it (1-based, as in the editor)
const find = re => { const n = lines.findIndex(l => re.test(l)); if (n < 0) throw Error('no line ' + re); return n + 1 }
const city = find(/^  const floors/), tower = find(/r = \.6 \*/), cable = find(/^for \(let i = 1; i <= 11/), pen = find(/^  0: \[\[/), fly = find(/^for \(let d = 0/)
const PARTS = [
  ['city', 0, 1.4, city, city + 6], ['tower', 1.4, 2, tower, tower + 2], ['bridge', 2, 2.6, cable, cable + 2],
  ['digits', 2.6, 3.8, pen, pen + 5], ['lights', 3.8, 5.9, fly, fly + 6]]
const walk = PARTS.flatMap(([name, a, b, from, to]) => {
  const l = []; for (let n = from - 1; n < to; n++) if (lines[n].trim() && !/^\s*(\/\/|[}\])]+[;,)]*$)/.test(lines[n])) l.push(n)
  return l.map((n, i) => ({ t: a + (b - a) * i / l.length, n, name }))
})
// every firework lights its own line at the second it bursts
lines.forEach((l, n) => { const m = l.match(/^fire\('\w+', ([\d.]+)/); if (m) walk.push({ t: +m[1], n, name: +m[1] < 8.9 ? 'midnight' : 'fireworks' }) })
const line = (t, n, name) => walk.push({ t, n: n - 1, name })
const calm = find(/^hush\(/), fan = find(/i < 520/), rain = find(/^const RAIN/), film = find(/^film\(/)
line(5.9, calm, 'hush'); line(6.1, calm + 1, 'spark'); const load = find(/const h = kind/); for (let i = 0; i < 6; i++) line(6.8 + i * .2, load + i, 'fireworks'); line(8.4, fan, 'midnight'); line(8.65, fan + 1, 'midnight')
line(15, rain, 'golden rain'); line(15.4, rain + 1, 'golden rain'); line(15.9, rain + 2, 'golden rain'); line(16.6, rain + 3, 'golden rain')
;[0, 2, 3, 4].forEach((k, i) => line(17.9 + i * .5, film + k, 'camera'))
walk.sort((a, b) => a.t - b.t)
// the view keeps the running line a little above the middle and glides after it
const ROWS = (H - BAR) / LH, glide = new Float64Array(1201); { let k = 0, y = null
  for (let f = 0; f <= 1200; f++) { while (walk[k + 1]?.t <= f / 60 + .1) k++; const g = Math.max(0, Math.min(walk[k].n - ROWS * .42, lines.length - ROWS + .6)); y = y === null ? g : y + (g - y) * .17; glide[f] = y } }
const text = (s, px, y, c) => { x.fillStyle = c; for (let i = 0; i < s.length; i++) if (s[i] !== ' ') x.fillText(s[i], px + i * CW, y) }
window.draw = f => {
  const now = walk.findLast(w => w.t <= f / 60 + 1e-6), y0 = glide[f]
  x.fillStyle = '#02030c'; x.fillRect(0, 0, W, H); x.font = `${CW / .6}px JB`
  for (let n = Math.floor(y0); n < Math.min(lines.length, y0 + ROWS + 1); n++) {
    const y = Math.round(BAR + (n - y0) * LH), b = y + 25, on = n === now.n
    if (on) { x.fillStyle = '#12162e'; x.fillRect(0, y, W, LH); x.fillStyle = '#82aaff'; x.fillRect(0, y, 4, LH) }
    text(String(n + 1).padStart(4), CW * 1.2, b, on ? '#e8ecfb' : '#3b4262')
    let c = 7; for (const [k, s] of painted[n]) { text(s, c * CW, b, COL[k]); c += s.length }
  }
  x.fillStyle = '#000'; x.fillRect(0, 0, W, BAR)
  x.fillStyle = '#e5281c'; x.beginPath(); x.arc(CW * 2.3, BAR / 2, 8, 0, 7); x.fill()
  text('nathan_2027.js ×', CW * 4, 33, '#e8ecfb'); const r = `${now.name}  Ln ${now.n + 1}  JavaScript  UTF-8`; text(r, W - (r.length + 1.5) * CW, 33, '#4a5274')
}

