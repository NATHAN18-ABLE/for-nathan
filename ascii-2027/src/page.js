// ---------------------------------------------------------------- the page: picture on top, the code below
await Promise.all([document.fonts.load('700 20px JB'), document.fonts.load('400 20px JB')])
const total = setup(1440, 1754, +(new URLSearchParams(location.search).get('cw') || 7), +(new URLSearchParams(location.search).get('ch') || 12)), hud = document.getElementById('hud'), words = document.getElementById('words')
window.total = total
window.seek = t => {
  draw(floor(t * RATE + .01) / RATE); drawPane(round(t * 60))
  const s = 52 + t, c = s < 60 ? `23:59:${floor(s)}` : `00:00:${String(floor(s - 60)).padStart(2, '0')}`
  const q = said[0], n = clamp(floor((t - q.t) / q.seconds * q.words.length), 0, q.words.length); words.textContent = q.words.slice(0, n) + (n > 0 && n < q.words.length ? '_' : ' '.repeat(+(n === 0)))
  words.style.opacity = t < q.t ? 0 : 1
  hud.textContent = `seoul   ${c}\npoints  ${placed(t).toLocaleString('en-US')}\nyear    ${t < 8 ? 2026 : 2027}`
}
window.drawPane = drawPane
window.ready = true
