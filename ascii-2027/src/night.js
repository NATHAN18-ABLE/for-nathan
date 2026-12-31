// night.js: everything nathan_2027.js is written with. Points in space become letters on the screen.
const { sin, cos, abs, sqrt, hypot, floor, min, max, exp, PI, round } = Math
export const TAU = PI * 2, GOLDEN = 2.399963
let seed = 20270101
export const rand = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
export const spread = s => (rand() + rand() + rand() - 1.5) * s
export const mix = (a, b, t) => a + (b - a) * t
export const clamp = (x, a = 0, b = 1) => min(b, max(a, x))
export const pick = a => a[floor(rand() * a.length)]
export const hash = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s) }
export const noise = (x, y) => {
  const i = floor(x), j = floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g)
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v)
}
const unit = v => { const l = hypot(...v) || 1; return v.map(q => q / l) }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

// inks: every material has its own alphabet, dark to bright. The year is written with its own digits.
const INKS = {
  none: ' ', water: ' ..--~~==~=', hill: ' ..,:^^', wall: ' ..::--=+', pane: ' .:oO088@', steel: ' .:-=+*#',
  zero: ' .:000000000', two: ' .:222222222', six: ' .:666666666', seven: ' .:777777777', dial: ' .:+*##%@@', word: ' .:+*##%@@',
  ember: " ..'`:,", spark: " .'`:+**o%#@", ripple: ' .--~~==~',
}
const INK = Object.fromEntries(Object.keys(INKS).map((k, i) => [k, i]))
const STATIC = 0, CAR = 1, DRONE = 2, DIAL = 3, STAR = 4, ROCKET = 5

const STRIDE = 20, MAX = 900000, cloud = new Float32Array(MAX * STRIDE), births = []
let count = 0, T0 = 0, T1 = 1
const point = (kind, ink, a, b, c, d, phase, y = 0, z = 0) => { if (count >= MAX) return; cloud.set([...a, ...b, ...c, ...d, INK[ink] + 32 * kind, phase, y, z], count++ * STRIDE); births.push(b[3]) }
// at(a, b): what is placed after this line appears between second a and second b
export const at = (a, b) => { T0 = a; T1 = b }
const when = t => mix(T0, T1, t ?? rand()), SKYLIGHT = unit([-.5, .6, .62])
// put: one point = position, surface normal, colour
export const put = (p, n, c, o = {}) => {
  const m = unit(n), k = o.glow ? .05 : .15 + .08 * m[1] + .24 * max(0, m[0] * SKYLIGHT[0] + m[1] * SKYLIGHT[1] + m[2] * SKYLIGHT[2]), g = o.glow ?? 0, t = when(o.t)
  point(o.drive ? CAR : STATIC, o.ink ?? 'wall', [...p, o.size ?? .05], [c[0] * k * .8, c[1] * k * .95, c[2] * k * 1.25, t], [c[0] * g, c[1] * g, c[2] * g, t + (o.late ?? 0)], [o.drive ?? 0, o.twinkle ?? 0, 0, 0], rand())
}
// panel: a flat sheet from corner o along u and v; paint(a, b) returns [colour, options]
export const panel = (o, u, v, paint, gap = .04) => {
  const nu = max(2, round(hypot(...u) / gap)), nv = max(2, round(hypot(...v) / gap)), n = cross(u, v)
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = (i + .5) / nu, b = (j + .5) / nv, r = paint(a, b)
    if (r) put([o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b], n, r[0], { size: gap * 1.4, ...r[1] })
  }
}
// drone: a light that waits on the river, flies to place a at second t, and moves on to place b at second flip
export const drone = ({ pad, a, b, k, inks, shade, t, flip, turn }) => point(DRONE, inks[0], [...pad, .058], [...a, when(t)], [...b, flip], [...shade, 1.25, turn], k, INK[inks[0]], INK[inks[1]])
// dial: a light of the countdown, on for one second; sweep hides it when that part of the second has passed
export const dial = (p, center, t, sweep = 0, shade = 1) => point(DIAL, 'dial', [...p, .058], [shade, shade, shade, t], [p[0] - center[0], p[1] - center[1], spread(1), t + 1], [sweep, ...center], rand())
// star: one burning piece of a shell; lag > 0 is its tail, seen that much later
export const star = (p, v, o) => point(STAR, 'spark', [...p, .03], [...o.from, o.t], [...o.to, o.life], [...v, o.lag], o.phase, o.fall, floor(o.drag * 10) + (o.crackle ? .5 : 0))
export const rocket = (p, q, t, burst) => { for (let i = 0; i < 70; i++) point(ROCKET, 'spark', [...p, .03], [1, .72, .38, t], [0, 0, 0, burst], [...q, i ? .55 * rand() ** 1.6 : 0], rand()) }
const flashes = []
export const flash = (p, t, color, power) => flashes.push({ p, t, color, power })
let camera, tint
export const said = []
// say: words typed out under the year, one letter after another
export const say = (words, t, seconds) => said.push({ words, t, seconds })
export const film = (keys, colors) => { camera = t => glide(t, keys); tint = colors }

const spline = (t, keys) => {
  let i = 0; const u = clamp(t, keys[0][0], keys[keys.length - 1][0]); while (i < keys.length - 2 && u > keys[i + 1][0]) i++
  const a = keys[max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[min(keys.length - 1, i + 2)], h = c[0] - b[0], s = (u - b[0]) / h, s2 = s * s, s3 = s2 * s
  return b.map((p, k) => { const m = i ? (c[k] - a[k]) / (c[0] - a[0]) * h : c[k] - p, n = (d[k] - b[k]) / (d[0] - b[0]) * h; return (2 * s3 - 3 * s2 + 1) * p + (s3 - 2 * s2 + s) * m + (3 * s2 - 2 * s3) * c[k] + (s3 - s2) * n })
}
const glide = (t, keys) => { const [, angle, away, height, look] = spline(t, keys), a = angle * PI / 180; return { eye: [away * sin(a), height, away * cos(a)], look: [0, look, 0] } }

// ---------------------------------------------------------------- points -> small image -> letters -> glow
const VERT = `#version 300 es
layout(location=0) in vec4 aPos; layout(location=1) in vec4 aBase; layout(location=2) in vec4 aWarm; layout(location=3) in vec4 aTree; layout(location=4) in vec4 aMeta;
uniform mat4 uView, uProj; uniform float uT, uPx, uMirror; uniform vec4 uFlash[8]; uniform vec3 uFlashC[8], uIce, uGold; out vec4 vCol;
float ease(float x){ x = clamp(x,0.,1.); return x*x*(3.-2.*x); }
float rnd(float x){ return fract(sin(x*91.7)*43758.5); }
void main(){
  int code = int(aMeta.x+.5), kind = code/32, ink = code - kind*32; float phase = aMeta.y, age = uT - aBase.w, size = aPos.w; vec3 p = aPos.xyz, c = vec3(0.); bool hide = age < 0.;
  if (kind == ${STATIC} || kind == ${CAR}) {
    if (kind == ${CAR}) { p.x = mod(p.x + aTree.x*uT + 16., 32.) - 16.; }
    vec3 fl = vec3(0.); for (int i=0;i<8;i++) { vec3 d = uFlash[i].xyz - p; fl += uFlashC[i]*uFlash[i].w/(1. + .035*dot(d,d)); }
    float on = smoothstep(0., .35, uT - aWarm.w)*(1. - aTree.y*(.5 + .5*sin(uT*(1.+3.*phase) + phase*60.)));
    c = aBase.rgb*(1. + 2.6*fl) + aWarm.rgb*on; if (ink != ${INK.water} && ink != ${INK.spark}) c += vec3(.5,.7,1.)*exp(-max(age,0.)*6.)*.5*step(0., aBase.w);
    float d = length(p - vec3(0.,2.,17.)); if (ink == ${INK.hill}) c = mix(c, vec3(.03,.05,.11), .45);
    if (ink == ${INK.water}) { p.y += .02*sin(p.x*3.+uT*1.6+p.z*2.); c *= .5 + .8*pow(.5+.5*sin(p.x*1.3 + p.z*2.6 + uT*1.1 + sin(p.z*1.1-uT*.7)*1.5), 3.); c += fl*.10*(.4 + aMeta.y); }
  }
  else if (kind == ${DRONE}) {
    vec3 A = aBase.xyz, B = aWarm.xyz; bool still = distance(A, B) < .001; float e = ease(age/aTree.z), few = rnd(phase*3.7);
    hide = uT < aBase.w - 1.; float a = phase*34. + e*7., m = clamp((uT - aWarm.w)/(.55 + .5*phase), 0., 1.);
    bool air = e < .985; p = mix(p, A, pow(e, 1.25)) + vec3(cos(a), .25*sin(a*2.), sin(a))*sin(3.1416*e)*(.55 + .15*few);
    if (m > 0. && !still) { vec3 away = normalize(vec3(A.xy - vec2(3.63, 5.1), 0.) + (vec3(rnd(phase*5.), rnd(phase*9.), rnd(phase*13.)) - .5)*2.6); float back = ease((m - .25)/.75); p = mix(A + away*(1. - exp(-m*5.))*(.8 + 2.*few), B, back); air = m < .985; }
    if (air && few > .2) hide = true;
    float hov = smoothstep(.9, 1., e); p.y += .05*sin(uT*1.1 + p.x*.5)*hov; p.z += .04*sin(uT*.9 + p.x)*hov;
    float w = uT - aTree.w, gold = smoothstep(0., .3, w), beat = uT > 6.95 && uT < 10. ? exp(-fract(uT)*4.5)*.6 : 0., shade = m > .5 ? aTree.y : aTree.x;
    c = air ? (m > 0. ? uGold*1.35 + vec3(.8,.6,.4)*exp(-m*7.) : uIce*(.35 + 1.1*e)) : mix(uIce*(.70 + beat), uGold*(1.25 + .06*sin(uT*3. + p.x*2.)), gold)*shade + vec3(1.,.90,.72)*step(0.,w)*exp(-max(w,0.)*3.4)*1.4;
    c *= .92 + .16*rnd(phase*7. + floor(uT*7.+phase*5.)); if (e <= 0.) c = uIce*.4*smoothstep(-1., -.2, age);
    ink = air ? ${INK.spark} : m > .5 ? int(aMeta.w+.5) : int(aMeta.z+.5); if (air) size *= .5;
  }
  else if (kind == ${DIAL}) {
    float gone = max(uT - aWarm.w, 0.); vec3 mid = aTree.yzw; hide = age < 0. || gone > .1 || (aTree.x > 0. && aTree.x < age);
    p = mid + (p - mid)*(1. + .55*exp(-max(age,0.)*11.)) + aWarm.xyz*gone*2.6;
    c = mix(uGold, vec3(1.,.95,.85), .35)*aBase.r*(1.05 + 1.1*exp(-max(age,0.)*6.))*(1. - gone/.1); if (gone > 0.) ink = ${INK.spark};
  }
  else if (kind == ${STAR}) {
    float lag = aTree.w, tau = age - lag, life = aWarm.w*(.72 + .45*phase), k = floor(aMeta.w)*.1, crackle = fract(aMeta.w)*2., f = 1. - tau/life; hide = tau < 0. || f < 0.;
    float s = 1. - exp(-k*max(tau,0.)); p += aTree.xyz*s; p.y -= aMeta.z*(max(tau,0.) - s/k)/k*1.6;
    c = mix(aBase.rgb, aWarm.rgb, smoothstep(.22, .6, 1.-f)); c = c*2.3*pow(max(f,0.), .9) + aBase.rgb*exp(-max(tau,0.)*7.)*1.2;
    c *= lag > 0. ? .42*exp(-lag*1.9) : 1.; if (crackle > .5 && f < .5) c *= rnd(phase*13. + floor(uT*16. + phase*9.)) > .6 ? 2.4 : .12;
    size *= lag > 0. ? .8 : 1.5; if (lag > 0. && f < .55) ink = ${INK.ember};
  }
  else {
    float lag = aTree.w, u = (uT - lag - aBase.w)/(aWarm.w - aBase.w), e = 1. - pow(1. - clamp(u,0.,1.), 1.9); hide = u < 0. || u > 1.;
    p = mix(p, aTree.xyz, e); p.x += (phase-.5)*lag*.5 + .05*sin(u*22.)*(1.-u); p.y -= lag*lag*.9; c = aBase.rgb*(lag > 0. ? 1.1*exp(-lag*5.) : 2.4);
  }
  if (uMirror > .5) {
    if (ink == ${INK.water} || p.y < 0. || (kind == ${STATIC} && ink == ${INK.spark})) hide = true;
    float h = p.y; p.y = -(min(h,2.)*.62 + max(h-2.,0.)*.27)*(1. + .04*sin(h*9. + uT*2.3 + p.x)) ; p.x += (.03 + .035*h)*sin(h*5.5 - uT*2.4 + p.z*1.7) + .02*h*sin(h*17. + uT*3.1);
    c *= 1.05*exp(-h*.045); ink = ink >= ${INK.ember} ? ${INK.ripple} : ${INK.water}; size *= 1.25;
  }
  vec4 v = uView * vec4(p,1.); float d = -v.z; gl_Position = uProj * v; gl_PointSize = clamp(size*uPx/d, 1., 30.);
  if (hide || d < .5) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; }
  vCol = vec4(c, float(ink));
}`
const FRAG = `#version 300 es
precision highp float; in vec4 vCol; out vec4 o; void main(){ o = vCol; }`
const QUAD = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.-1.,0.,1.); }`
// one texel per letter: average six samples, then choose the letter whose shape or weight fits best
const CELL = `#version 300 es
precision highp float; precision highp int; uniform sampler2D uScene, uRamp, uShape; uniform int uShapes; uniform float uT; out vec4 o;
bool line(int k){ return k==${INK.steel}; }
void main(){
  ivec2 g = ivec2(gl_FragCoord.xy), c = g*ivec2(2,3); vec4 s[6]; float n = 0.; vec3 sum = vec3(0.), fleck = vec3(0.); int fk = 0;
  for (int i=0;i<6;i++){ s[i] = texelFetch(uScene, c + ivec2(i%2, i/2), 0); int k = int(s[i].a+.5);
    if (k >= ${INK.ember}) { if (dot(s[i].rgb,vec3(1.)) > dot(fleck,vec3(1.))) { fleck = s[i].rgb; fk = k; } } else if (k > 0) { n += 1.; sum += s[i].rgb; } }
  int ink = 0; float best = -1.;
  for (int i=0;i<6;i++){ int k = int(s[i].a+.5); if (k==0||k>=${INK.ember}) continue; float w = 0.; for (int j=0;j<6;j++) if (int(s[j].a+.5)==k) w += .35 + dot(s[j].rgb,vec3(.33)); if (w>best){best=w;ink=k;} }
  vec3 col = n > 0. ? sum/n : vec3(0.); float glyph = 0.; bool shaped = false;
  if (fk > 0 && dot(fleck,vec3(.33)) > dot(col,vec3(.33))*.9) { col = fleck; ink = fk; n = 6.; }
  else if (n > 0. && line(ink)) {
    float hi = 0., lo = 9.; float v[6]; for (int i=0;i<6;i++){ int k = int(s[i].a+.5); v[i] = (k==0||k>=${INK.ember}) ? 0. : max(s[i].r,max(s[i].g,s[i].b)); hi = max(hi,v[i]); lo = min(lo,v[i]); }
    if (hi > .05 && lo < hi*.42) { shaped = true; float bd = 1e9; for (int q=0; q<uShapes; q++){ vec4 a = texelFetch(uShape, ivec2(q,0),0), b = texelFetch(uShape, ivec2(q,1),0); float e = 0.; for (int i=0;i<6;i++){ float t = i<4 ? a[i] : b[i-4]; float r = v[i]/hi - t; e += r*r; } if (e<bd){bd=e; glyph=b.z;} }
      vec3 m = vec3(0.); for (int i=0;i<6;i++) if (v[i] >= hi*.42) m = max(m, s[i].rgb); col = m; } }
  if (ink == ${INK.water} || ink == ${INK.ripple}) col *= .45 + .75*pow(.5 + .5*sin(float(g.y)*2.1 + sin(float(g.x)*.13 + uT*1.3)*1.8 + uT*2.2), 1.5);
  col = 1. - exp(-col*1.75); float L = max(col.r,max(col.g,col.b));
  if (!shaped) glyph = n > 0. ? floor(texelFetch(uRamp, ivec2(int(clamp(pow(L,.72)*sqrt(n/6.)*11.99,0.,11.)), ink),0).r*255.+.5) : 0.;
  o = vec4(L > 0. ? col/L*pow(L,.8) : vec3(0.), glyph);
}`
const BLUR = `#version 300 es
precision highp float; uniform sampler2D uTex; uniform vec2 uDir; uniform float uR, uFirst; out vec4 o;
void main(){ vec2 sz = vec2(textureSize(uTex,0)); vec3 a = vec3(0.); float w = 0.; for (float i=-20.;i<=20.;i++){ float k = exp(-i*i/(2.*uR*uR)); vec3 c = texture(uTex,(gl_FragCoord.xy+uDir*i)/sz).rgb; if (uFirst>.5){ float L=max(c.r,max(c.g,c.b)); c *= mix(.35, 1.5, smoothstep(.35,1.,L)); } a += c*k; w += k; } o = vec4(a/w,1.); }`
const FINAL = `#version 300 es
precision highp float; precision highp int; uniform sampler2D uCells, uAtlas, uNear, uFar; uniform vec2 uCell, uGrid, uHud; uniform float uHorizon; uniform vec4 uGlow[8]; uniform vec3 uFlashC[8]; out vec4 o;
void main(){
  vec2 px = gl_FragCoord.xy, g = floor(px/uCell), uv = px/(uCell*uGrid); vec4 c = texelFetch(uCells, ivec2(g), 0);
  vec2 l = px - g*uCell; float quiet = 1. - .85*smoothstep(1.15,.75,max(uv.x/uHud.x, uv.y/uHud.y)); c.rgb *= quiet; float ink = texelFetch(uAtlas, ivec2(int(c.a)*int(uCell.x) + int(l.x), int(l.y)), 0).r;
  vec3 sky = mix(vec3(.010,.014,.036), vec3(.050,.050,.098), exp(-abs(uv.y-uHorizon)*5.)); float down = step(uv.y, uHorizon); sky = mix(sky, vec3(.010,.015,.034), .6*down);
  float asp = uGrid.x*uCell.x/(uGrid.y*uCell.y); for (int i=0;i<8;i++){ vec2 q = uGlow[i].xy; if (down > .5) q.y = uHorizon - (q.y - uHorizon)*.42; vec2 d = (uv - q)*vec2(asp,1.); sky += uFlashC[i]*uGlow[i].w*exp(-dot(d,d)/(uGlow[i].z*uGlow[i].z))*mix(.17,.15,down); }
  vec3 near = texture(uNear, uv).rgb*quiet, far = texture(uFar, uv).rgb;
  vec3 col = sky*quiet + near*.20 + far*.36 + c.rgb*.055 + c.rgb*ink*1.18 + near*ink*.18;
  vec2 q = uv - .5; col *= 1. - dot(q,q)*.5; col *= .75 + .25*smoothstep(0.,.08,uv.y);
  col = min(col, 1.25); col = col / (1. + max(col-.85, 0.)*.5); o = vec4(pow(col, vec3(.93)), 1.);
}`
const canvas = document.getElementById('sky'), gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true }); gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
const program = (v, f) => {
  const p = gl.createProgram()
  for (const [k, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h) }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n) }
  return { p, u }
}
const texture = (w, h, int, fmt, type, data, filter = gl.NEAREST) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, int, w, h, 0, fmt, type, data); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t }
const target = (w, h, filter, depth) => {
  const tex = texture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null, filter), fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
  if (depth) { const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb) }
  return { tex, fb, w, h }
}
const CHARS = [...new Set(Object.values(INKS).join('') + "_/\\|-=^.'`,:;#\"o")], SHAPES = [..." _/\\|-=^.'`,:#\"o"]
let P, vao, G
export function setup(W, H, cw = 8, ch = 14) {
  P = { points: program(VERT, FRAG), cell: program(QUAD, CELL), blur: program(QUAD, BLUR), final: program(QUAD, FINAL) }
  vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, cloud.subarray(0, count * STRIDE), gl.STATIC_DRAW)
  for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, STRIDE * 4, i * 16) }
  const cols = Math.ceil(W / cw), rows = Math.ceil(H / ch); canvas.width = cols * cw; canvas.height = rows * ch
  const c = document.createElement('canvas'); c.width = cw * CHARS.length; c.height = ch; const x = c.getContext('2d', { willReadFrequently: true })
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, ch); x.fillStyle = '#fff'; x.font = `700 ${cw / .6}px JB`; x.textAlign = 'center'
  CHARS.forEach((k, i) => { x.save(); x.beginPath(); x.rect(i * cw, 0, cw, ch); x.clip(); x.fillText(k, (i + .5) * cw, ch * .77); x.restore() })
  const d = x.getImageData(0, 0, c.width, ch).data, atlas = new Uint8Array(c.width * ch), shape = new Float32Array(SHAPES.length * 8)
  for (let y = 0; y < ch; y++) for (let i = 0; i < c.width; i++) atlas[(ch - 1 - y) * c.width + i] = d[(y * c.width + i) * 4]
  let peak = 0; const vec = SHAPES.map(k => { const g = CHARS.indexOf(k), v = [0, 0, 0, 0, 0, 0]; for (let y = 0; y < ch; y++) for (let i = 0; i < cw; i++) v[min(2, floor(y / ch * 3)) * 2 + (i < cw / 2 ? 0 : 1)] += atlas[y * c.width + g * cw + i]; peak = max(peak, ...v); return v })
  vec.forEach((v, i) => { const s = v.map(q => min(1, q / peak * 1.35)); shape.set(s.slice(0, 4), i * 4); shape.set([s[4], s[5], CHARS.indexOf(SHAPES[i]), 0], (SHAPES.length + i) * 4) })
  const names = Object.keys(INKS), ramp = new Uint8Array(12 * names.length); names.forEach((k, j) => { for (let i = 0; i < 12; i++) ramp[j * 12 + i] = CHARS.indexOf(INKS[k][min(INKS[k].length - 1, floor(i / 12 * INKS[k].length))]) })
  G = { cw, ch, cols, rows, scene: target(cols * 2, rows * 3, gl.NEAREST, true), cells: target(cols, rows, gl.LINEAR), a: target(cols, rows, gl.LINEAR), near: target(cols, rows, gl.LINEAR), far: target(cols, rows, gl.LINEAR),
    atlas: texture(c.width, ch, gl.R8, gl.RED, gl.UNSIGNED_BYTE, atlas), ramp: texture(12, names.length, gl.R8, gl.RED, gl.UNSIGNED_BYTE, ramp), shape: texture(SHAPES.length, 2, gl.RGBA32F, gl.RGBA, gl.FLOAT, shape) }
  births.sort((a, b) => a - b); return count
}
const pass = (prog, t, tex, set) => { gl.useProgram(prog.p); gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : canvas.width, t ? t.h : canvas.height); Object.entries(tex).forEach(([k, v], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(prog.u[k], i) }); set?.(prog.u); gl.drawArrays(gl.TRIANGLES, 0, 3) }
export const placed = t => { let a = 0, b = births.length; while (a < b) { const m = (a + b) >> 1; births[m] <= t ? a = m + 1 : b = m } return a }
export function draw(t) {
  const { eye, look } = camera(t), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], asp = G.cols * G.cw / (G.rows * G.ch), fy = asp / Math.tan(18.25 * PI / 180), f = unit(look.map((v, i) => v - eye[i])), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), N = .3, F = 160
  const view = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1], proj = [fy / asp, 0, 0, 0, 0, fy, 0, 0, 0, 0, (F + N) / (N - F), -1, 0, 0, 2 * F * N / (N - F), 0]
  // the eight strongest bursts light the city, the river and the smoke around them
  const lights = flashes.map(q => { const a = t - q.t; return { ...q, k: a < 0 ? 0 : q.power * min(1, a * 30) * (.8 * exp(-a * 5) + .5 * exp(-a * 1.1)) } }).sort((a, b) => b.k - a.k).slice(0, 8), at4 = new Float32Array(32), rgb = new Float32Array(24), glow = new Float32Array(32)
  lights.forEach((q, i) => { const v = q.p.map((s, j) => s - eye[j]), d = dot(v, f); at4.set([...q.p, q.k], i * 4); rgb.set(q.color, i * 3); glow.set([.5 + .5 * dot(v, r) * fy / asp / d, .5 + .5 * dot(v, u) * fy / d, .15 + .05 * min(2, t - q.t), q.k], i * 4) })
  gl.bindFramebuffer(gl.FRAMEBUFFER, G.scene.fb); gl.viewport(0, 0, G.scene.w, G.scene.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.useProgram(P.points.p); gl.bindVertexArray(vao)
  const q = P.points.u; gl.uniformMatrix4fv(q.uView, false, view); gl.uniformMatrix4fv(q.uProj, false, proj); gl.uniform1f(q.uT, t); gl.uniform1f(q.uPx, fy * G.scene.h / 2); gl.uniform4fv(q.uFlash, at4); gl.uniform3fv(q.uFlashC, rgb); gl.uniform3fv(q.uIce, tint[0]); gl.uniform3fv(q.uGold, tint[1])
  for (const m of [1, 0]) { gl.uniform1f(q.uMirror, m); gl.drawArrays(gl.POINTS, 0, count) }
  gl.disable(gl.DEPTH_TEST)
  pass(P.cell, G.cells, { uScene: G.scene.tex, uRamp: G.ramp, uShape: G.shape }, u => { gl.uniform1i(u.uShapes, SHAPES.length); gl.uniform1f(u.uT, t) })
  const blur = (src, dst, R, first) => { pass(P.blur, G.a, { uTex: src.tex }, u => { gl.uniform2f(u.uDir, 1, 0); gl.uniform1f(u.uR, R); gl.uniform1f(u.uFirst, first) }); pass(P.blur, dst, { uTex: G.a.tex }, u => { gl.uniform2f(u.uDir, 0, .57); gl.uniform1f(u.uR, R); gl.uniform1f(u.uFirst, 0) }) }
  const k = sqrt(G.cols * G.rows / 12690); blur(G.cells, G.near, 1.3 * k, 1); blur(G.near, G.far, 6.5 * k, 0)
  const horizon = .5 + .5 * fy * -f[1] / hypot(f[0], f[2])
  pass(P.final, null, { uCells: G.cells.tex, uAtlas: G.atlas, uNear: G.near.tex, uFar: G.far.tex }, u => { gl.uniform2f(u.uCell, G.cw, G.ch); gl.uniform2f(u.uGrid, G.cols, G.rows); gl.uniform1f(u.uHorizon, horizon); gl.uniform2f(u.uHud, .27, .115); gl.uniform4fv(u.uGlow, glow); gl.uniform3fv(u.uFlashC, rgb) })
}
