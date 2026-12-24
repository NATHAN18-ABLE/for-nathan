const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log(e.message))
  await p.goto('file://' + require('path').join(__dirname, 'index.html') + '?capture')
  const s = await p.evaluate(async () => {
    const c = new OfflineAudioContext(2, 48000 * 40, 48000); music(c); const r = await c.startRendering()
    const L = r.getChannelData(0), R = r.getChannelData(1), d = new Float32Array(L.length * 2)
    for (let i = 0; i < L.length; i++) { d[2 * i] = L[i]; d[2 * i + 1] = R[i] }
    const u = new Uint8Array(d.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s)
  })
  fs.writeFileSync(process.argv[2], Buffer.from(s, 'base64')); await b.close()
})()
