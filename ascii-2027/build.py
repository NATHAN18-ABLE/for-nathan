# python3 build.py : src/ -> index.html
import base64,re,os
D=os.path.dirname(os.path.abspath(__file__))+'/'
r=lambda f:open(D+f).read()
b=lambda f:base64.b64encode(open(D+'src/'+f,'rb').read()).decode()
scene=r('src/nathan_2027.js'); eng=r('src/night.js')
used=set(sum([re.findall(r'\w+',m) for m in re.findall(r"import \{(.*?)\}",scene)],[]))
exp=set(re.findall(r"export (?:const|let|function) (\w+)",eng))|{'GOLDEN'}
assert used<=exp,(used-exp)
body=re.sub(r"^import .*\n","",scene,flags=re.M)
eng=eng.replace("export ","")
pane=r('src/pane.js')
html=f'''<!doctype html><meta charset=utf-8><title>2027</title><style>
@font-face{{font-family:JB;font-weight:400;src:url(data:font/woff2;base64,{b('jb-Regular.woff2')})}}
@font-face{{font-family:JB;font-weight:700;src:url(data:font/woff2;base64,{b('jb-Bold.woff2')})}}
body{{margin:0;background:#000;width:1440px;height:2560px;position:relative;overflow:hidden}}canvas{{display:block;position:absolute;left:0}}#sky{{top:0}}#c{{top:1754px}}
#hud{{position:absolute;left:60px;top:1610px;margin:0;font:400 23px/37px JB;color:#97a3bd;text-shadow:0 0 6px #05070d,0 0 12px #05070d}}
#words{{position:absolute;left:0;width:1440px;top:1052px;margin:0;text-align:center;font:400 46px/60px JB;letter-spacing:.34em;text-indent:.34em;color:#ffe9c4;text-shadow:0 0 14px #ffb04899,0 0 44px #ff9a3066,0 0 6px #04050a}}</style>
<canvas id=sky></canvas><canvas id=c width=1440 height=806></canvas><pre id=hud></pre><pre id=words></pre>
<script id=scene type=text/plain>
{scene}</script>
<script type=module>
const RATE = +(new URLSearchParams(location.search).get('rate') || 60)
{eng}
{{ const {{ sin, cos, abs, sqrt, floor, round, exp }} = Math
{body.replace("const { sin, cos, abs, sqrt, floor, round, exp } = Math","")}
}}
const drawPane = (() => {{
{pane}
window.WALK = walk.map((w, i) => w.t.toFixed(2) + ':' + (w.n + 1) + (walk[i + 1] && walk[i + 1].t - w.t < .195 ? '!' : '')).join(' ')
return window.draw
}})()
{r('src/page.js')}</script>'''
open(D+'index.html','w').write(html)
