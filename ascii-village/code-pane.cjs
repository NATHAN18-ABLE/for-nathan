const {chromium}=require('playwright'),{spawn}=require('child_process'),fs=require('fs');(async()=>{const [,,a,b,out]=process.argv;const br=await chromium.launch(),p=await br.newPage({viewport:{width:1440,height:806}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/code-pane.html');await p.waitForFunction('window.ready',{timeout:8000});
if(b==='png'){for(const t of a.split(',')){await p.evaluate(f=>draw(f),Math.round(t*60));await p.screenshot({path:`s_${t}.png`})}console.log(await p.evaluate(()=>walk.map(w=>w.t.toFixed(2)+':'+(w.n+1)).join(' ')));return br.close()}
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','60','-c:v','png','-i','-','-c:v','libx264','-preset','veryfast','-crf','6','-pix_fmt','yuv444p',out],{stdio:['pipe','inherit','inherit']});
for(let f=+a;f<+b;f++){const d=await p.evaluate(f=>{draw(f);return document.getElementById('c').toDataURL('image/png').slice(22)},f);if(!ff.stdin.write(Buffer.from(d,'base64')))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await br.close()})()
