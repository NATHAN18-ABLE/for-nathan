// node render.cjs FROM_FRAME TO_FRAME OUT.mp4   (60 fps, 1440 x 2560)
const { chromium } = require('playwright'), { spawn } = require('child_process'), path = require('path');
(async () => {
  const [, , a, b, out] = process.argv, W = 1440, H = 2560
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  const p = await br.newPage({ viewport: { width: W, height: H } })
  await p.goto('file://' + path.resolve(process.env.PAGE || path.join(__dirname, 'index.html')) + '?capture'); await p.waitForFunction('window.ready')
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv444p', out], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let f = +a; f < +b; f++) {
    await p.evaluate(t => seek(t), f / 60)
    const shot = await p.screenshot({ type: 'jpeg', quality: 97 }); if (!ff.stdin.write(shot)) await new Promise(r => ff.stdin.once('drain', r))
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await br.close()
})()
