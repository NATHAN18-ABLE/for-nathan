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
  none: ' ', hill: ' ..,:^^', wall: ' ..::--=+', pane: ' .:oO088@', steel: ' .:-=+*#',
  zero: ' .:000000000', two: ' .:222222222', six: ' .:666666666', seven: ' .:777777777', 
  ember: " ..'`:,", spark: " .'`,:;+*o#%@", ripple: ' ..--~~==~=',
}
const INK = Object.fromEntries(Object.keys(INKS).map((k, i) => [k, i]))
const STATIC = 0, CAR = 1, DRONE = 2, STAR = 3, ROCKET = 4

const STRIDE = 20, births = []
// two clouds: things you can stand in front of, and pure light, which adds up where it overlaps
const cloud = max => ({ data: new Float32Array(max * STRIDE), n: 0, max, born: [], dies: [] })
const solid = cloud(620000), light = cloud(700000)
let T0 = 0, T1 = 1
const point = (to, kind, ink, a, b, c, d, phase, y = 0, z = 0, born = b[3], dies = 1e9) => {
  if (to.n >= to.max) throw Error('too many points')
  to.data.set([...a, ...b, ...c, ...d, INK[ink] + 32 * kind, phase, y, z], to.n++ * STRIDE); to.born.push(born); to.dies.push(dies); births.push(b[3])
}
// at(a, b): what is placed after this line appears between second a and second b
export const at = (a, b) => { T0 = a; T1 = b }
const when = t => mix(T0, T1, t ?? rand()), SKYLIGHT = unit([-.5, .6, .62])
// put: one point = position, surface normal, colour
export const put = (p, n, c, o = {}) => {
  const m = unit(n), k = o.glow ? .05 : .15 + .08 * m[1] + .24 * max(0, m[0] * SKYLIGHT[0] + m[1] * SKYLIGHT[1] + m[2] * SKYLIGHT[2]), g = o.glow ?? 0, t = when(o.t)
  point(o.ink === 'spark' ? light : solid, o.drive ? CAR : STATIC, o.ink ?? 'wall', [...p, o.size ?? .05], [c[0] * k * .8, c[1] * k * .95, c[2] * k * 1.25, t], [c[0] * g, c[1] * g, c[2] * g, t + (o.late ?? 0)], [o.drive ?? 0, o.twinkle ?? 0, 0, 0], rand())
}
// panel: a flat sheet from corner o along u and v; paint(a, b) returns [colour, options]
export const panel = (o, u, v, paint, gap = .04) => {
  const nu = max(2, round(hypot(...u) / gap)), nv = max(2, round(hypot(...v) / gap)), n = cross(u, v)
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = (i + .5) / nu, b = (j + .5) / nv, r = paint(a, b)
    if (r) put([o[0] + u[0] * a + v[0] * b, o[1] + u[1] * a + v[1] * b, o[2] + u[2] * a + v[2] * b], n, r[0], { size: gap * 1.4, ...r[1] })
  }
}
// drone: a light that lifts off the river, flies to its place a at second t, and at second flip is thrown out and lands at b
export const drone = ({ pad, a, b, k, inks, shade, t, flip, turn, leap }) => {
  const T = when(t), far = leap ? flip + 2.2 : T + 2.2, ph = rand()
  for (const [to, lag] of [[solid, 0], [light, 0], [light, .03], [light, .06], [light, .10]])
    point(to, DRONE, inks[0], [...pad, lag], [...a, T], [...b, leap ? flip : 1e6], [...shade, k, turn], ph, INK[inks[0]], INK[inks[1]], T - 1, to === light ? far : 1e9)
}
// star: one burning piece of a shell; q = 0 is its head, up to 1 the end of the line it leaves behind
export const star = (p, v, o) => point(light, STAR, 'spark', [...p, o.trail ?? .3], [...o.from, o.t], [...o.to, o.life], [...v, o.q ?? 0], o.phase ?? rand(), o.fall, floor(o.drag * 10) + (o.glitter ? .5 : 0), o.t, o.t + o.life * 1.2)
// rocket: a spark that climbs from p past c to q and gets there at second b
export const rocket = (p, c, q, a, b, bright = 1, tail = .5, n = 90) => { for (let i = 0; i < n; i++) point(light, ROCKET, 'spark', [...p, bright], [1, .62, .26, a], [...c, b], [...q, i ? tail * (i / n) ** 1.5 : 0], rand(), 0, 0, a, b + tail) }
const flashes = []
export const flash = (p, t, color, power) => flashes.push({ p, t, color, power })
let camera, tint, still = [1e9, 1e9, 1], water = [.1, .17, .36]
// hush: between second a and second b the city turns its lights down
export const hush = (a, b, level) => { still = [a, b, level] }
// river: from the shore down, the picture is folded over and broken up by the waves
export const river = c => { water = c }
export const said = []
// say: words typed out under the year, one letter after another
export const say = (words, t, seconds) => said.push({ words, t, seconds })
export const film = (keys, colors) => { camera = t => glide(t, keys); tint = colors }

const spline = (t, keys) => {
  let i = 0; const u = clamp(t, keys[0][0], keys[keys.length - 1][0]); while (i < keys.length - 2 && u > keys[i + 1][0]) i++
  const a = keys[max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[min(keys.length - 1, i + 2)], h = c[0] - b[0], s = (u - b[0]) / h, s2 = s * s, s3 = s2 * s
  return b.map((p, k) => { const m = i ? (c[k] - a[k]) / (c[0] - a[0]) * h : c[k] - p, n = (d[k] - b[k]) / (d[0] - b[0]) * h; return (2 * s3 - 3 * s2 + 1) * p + (s3 - 2 * s2 + s) * m + (3 * s2 - 2 * s3) * c[k] + (s3 - s2) * n })
}
const sm = x => { x = clamp(x); return x * x * (3 - 2 * x) }
const glide = (t, keys) => { const [, angle, away, height, look] = spline(t, keys), a = angle * PI / 180; return { eye: [away * sin(a), height, away * cos(a)], look: [0, look, 0] } }

// ---------------------------------------------------------------- points -> small image -> letters -> glow
const VERT = `#version 300 es
layout(location=0) in vec4 aPos; layout(location=1) in vec4 aBase; layout(location=2) in vec4 aWarm; layout(location=3) in vec4 aTree; layout(location=4) in vec4 aMeta;
uniform mat4 uView, uProj; uniform float uT, uPx, uLight, uHush; uniform vec4 uFlash[8]; uniform vec3 uFlashC[8], uIce, uGold; out vec4 vCol;
float ease(float x){ x = clamp(x,0.,1.); return x*x*(3.-2.*x); }
float rnd(float x){ return fract(sin(x*91.7)*43758.5); }
void main(){
  int code = int(aMeta.x+.5), kind = code/32, ink = code - kind*32; float phase = aMeta.y, age = uT - aBase.w, size = aPos.w; vec3 p = aPos.xyz, c = vec3(0.); bool hide = age < 0.;
  if (kind == ${STATIC} || kind == ${CAR}) {
    if (kind == ${CAR}) { p.x = mod(p.x + aTree.x*uT + 16., 32.) - 16.; }
    vec3 fl = vec3(0.); for (int i=0;i<8;i++) { vec3 d = uFlash[i].xyz - p; fl += uFlashC[i]*uFlash[i].w/(1. + .035*dot(d,d)); }
    float on = smoothstep(0., .35, uT - aWarm.w)*(1. - aTree.y*(.5 + .5*sin(uT*(1.+3.*phase) + phase*60.)));
    c = aBase.rgb*(1. + 1.7*fl) + aWarm.rgb*on*(ink == ${INK.spark} ? 1. : mix(uHush, 1., .35*rnd(phase*17.)*step(uHush, 1.)));
    if (ink != ${INK.spark}) c += vec3(.5,.7,1.)*exp(-max(age,0.)*6.)*.5*step(0., aBase.w);
    if (ink == ${INK.hill}) c = mix(c, vec3(.03,.05,.11)*(1. + fl), .45);
  }
  else if (kind == ${DRONE}) {
    float lag = aPos.w, now = uT - lag, order = aTree.z; vec3 A = aBase.xyz, B = aWarm.xyz; float few = rnd(phase*3.7), few2 = rnd(phase*8.3), took = 1.5 + .35*phase, e = clamp((now - aBase.w)/took, 0., 1.), k = ease(e), flown = now - aWarm.w, home = .62 + .62*order + .12*phase;
    size = .058; hide = uT < aBase.w - 1.; bool air = e < 1.;
    // the way up: lights of the same stroke fly together, as a ribbon that winds itself into the digit
    float a = order*11. + A.x*.5 + k*5.2 + (few - .5)*1.1, r = (.55 + .45*sin(order*19. + A.x)) + (few2 - .5)*.5, open = sin(3.1416*pow(k,.75))*(1. - .5*k);
    p = mix(p, A, k*k*(1.6 - .6*k)) + vec3(cos(a)*2.3, .7*sin(a*1.3) + .25*(few - .5), sin(a)*2.)*open*r;
    c = uIce*(few2 > .95 ? 1.5 : .06 + .05*k)*(.6 + .4*sin(uT*9. + phase*80.));
    if (flown > 0.) {
      // midnight: thrown out from the middle of the 6, slowed by the air, then called back stroke by stroke
      float back = ease((flown - home + .5)/.5), th = 1.1*flown*(few2 - .35); vec3 mid = vec3(3.63, 5.15, 0.);
      vec3 out3 = normalize(vec3((A.xy - mid.xy)*.7, 0.) + (vec3(few, few2, rnd(phase*13.)) - .5)*2.6)*(1.2 + 3.6*few*few); vec3 r3 = A + out3*(1. - exp(-flown*4.2)) - mid; r3.xz = mat2(cos(th), sin(th), -sin(th), cos(th))*r3.xz; r3.y -= .35*flown*flown;
      p = mix(mid + r3, B, back); air = flown < home;
      c = (uGold*.9 + vec3(1.,.8,.55)*.8*exp(-flown*5.))*(few2 > .93 ? 1.8*rnd(phase*7. + floor(uT*20.)) : .045 + .10*back);
    }
    if (uLight > .5) { if (!air) hide = true; c *= exp(-lag*11.); size = few2 > .9 ? .05 : .03; ink = ${INK.spark}; if (e <= 0.) c = uIce*(few2 > .94 ? .6 : .018)*smoothstep(-1., 0., age)*step(lag, 0.); }
    else {
      hide = air; float w = uT - aTree.w, gold = smoothstep(0., .3, w), shade = flown > 0. ? aTree.y : aTree.x, land = flown > 0. ? flown - home : now - aBase.w - took;
      p.y += .04*sin(uT*1.1 + p.x*.5); float band = p.x*.8 + p.y*.45 - (uT - aTree.w)*3.2, shine = exp(-pow(mod(band + 5., 13.) - 6.5, 2.)*5.)*gold;
      c = mix(uIce*(.62 + .2*(1. - uHush)), uGold*(1.12 + .06*sin(uT*3. + p.x*2.)), gold)*shade + vec3(1.,.80,.5)*shine*shade*.55
        + vec3(1.,.90,.72)*step(0.,w)*exp(-max(w,0.)*3.)*1.6 + (gold > .5 ? uGold : uIce)*exp(-max(land,0.)*5.)*.9;
      c *= .9 + .2*rnd(phase*7. + floor(uT*7.+phase*5.)); ink = flown > 0. ? int(aMeta.w+.5) : int(aMeta.z+.5);
    }
  }
  else if (kind == ${STAR}) {
    // drag: the way covered is 1 - exp(-k t). The line behind is spread evenly along that way, so it never breaks into dots
    float q = aTree.w, life = aWarm.w*(.7 + .5*phase), k = floor(aMeta.w)*.1, glit = fract(aMeta.w)*2., sh = 1. - exp(-k*max(age,0.)), s = sh*(1. - q*aPos.w), tau = -log(max(1. - s, 1e-4))/k, lag, f = 1. - age/life;
    if (aPos.w > .96 && rnd(q*77.) > .4) { tau = max(age - q*1.5, 0.); s = 1. - exp(-k*tau); }  // a willow also draws its slow fall
    lag = age - tau;
    hide = age < 0. || f < 0.; p += aTree.xyz*s; p.y -= aMeta.z*(tau - s/k)/k*1.6; p.x += .10*lag*lag*sin(phase*40.); p.y -= .16*lag*lag;
    float u = 1. - f; c = mix(aBase.rgb, aWarm.rgb, smoothstep(.25, .6, u)); c = c*(q > 0. ? .85 : 3.2)*pow(max(f,0.), 1.05) + vec3(1.,.82,.6)*exp(-age*9.)*.3;
    c *= q > 0. ? exp(-lag*(.4 + 4.6/aWarm.w)) : 1.; c = mix(c, vec3(dot(c,vec3(.4)))*vec3(1.,.42,.12), .55*smoothstep(.5,1.,u)*step(.001,q));
    if (glit > .5 && u > .32) c *= rnd(phase*13. + q*31. + floor(uT*18. + phase*9.)) > .72 ? 3.2 : .22;
    size = q > 0. ? .028 : .036;
  }
  else {
    float lag = aTree.w, u = (uT - lag - aBase.w)/(aWarm.w - aBase.w), e = 1. - pow(1. - clamp(u,0.,1.), 1.45), fall = max(uT - aWarm.w, 0.); hide = u < 0. || u > 1.; vec3 q0 = p, m1 = aWarm.xyz, q1 = aTree.xyz;
    p = mix(mix(q0, m1, e), mix(m1, q1, e), e); float w = lag*aPos.w; p += (vec3(rnd(phase*3.), rnd(phase*5.), rnd(phase*7.)) - .5)*w*.7; p.y -= lag*lag*1.1;
    c = aBase.rgb*aPos.w*(lag > 0. ? .9*exp(-lag*3.4)*(rnd(phase*9. + floor(uT*22.)) > .35 ? 1.3 : .3) : 3.2)*exp(-fall*6.); size = lag > 0. ? .03 : .05 + .04*aPos.w;
  }
  vec4 v = uView * vec4(p,1.); float d = -v.z; gl_Position = uProj * v; gl_PointSize = clamp(size*uPx/d, 1., uLight > .5 ? 2. : 30.);
  if (hide || d < .5) { gl_Position = vec4(2.,2.,2.,1.); gl_PointSize = 0.; }
  vCol = vec4(c, float(ink));
}`
const FRAG = `#version 300 es
precision highp float; in vec4 vCol; out vec4 o; void main(){ o = vCol; }`
const QUAD = `#version 300 es
void main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.-1.,0.,1.); }`
// one texel per letter: average six samples, then choose the letter whose shape or weight fits best
const CELL = `#version 300 es
precision highp float; precision highp int; uniform sampler2D uScene, uLit, uRamp, uShape; uniform int uShapes; uniform float uT; uniform vec2 uSize; uniform vec4 uGlow[8]; uniform vec3 uFlashC[8]; out vec4 o;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ return .55*n2(p) + .28*n2(p*2.1+7.) + .17*n2(p*4.3+3.); }
float fit(float v[6], float hi){ float bd = 1e9, g = 0.; for (int q=0; q<uShapes; q++){ vec4 a = texelFetch(uShape, ivec2(q,0),0), b = texelFetch(uShape, ivec2(q,1),0); float e = 0.; for (int i=0;i<6;i++){ float t = i<4 ? a[i] : b[i-4]; float r = v[i]/hi - t; e += r*r; } if (e<bd){bd=e; g=b.z;} } return g; }
bool line(int k){ return k==${INK.steel}; }
void main(){
  ivec2 g = ivec2(gl_FragCoord.xy), c = g*ivec2(2,3); vec4 s[6]; float n = 0.; vec3 sum = vec3(0.);
  for (int i=0;i<6;i++){ s[i] = texelFetch(uScene, c + ivec2(i%2, i/2), 0); if (s[i].a > .5) { n += 1.; sum += s[i].rgb; } }
  int ink = 0; float best = -1.;
  for (int i=0;i<6;i++){ int k = int(s[i].a+.5); if (k==0) continue; float w = 0.; for (int j=0;j<6;j++) if (int(s[j].a+.5)==k) w += .35 + dot(s[j].rgb,vec3(.33)); if (w>best){best=w;ink=k;} }
  vec3 col = n > 0. ? sum/n : vec3(0.); float glyph = 0.; bool shaped = false;
  if (n > 0. && line(ink)) {
    float hi = 0., lo = 9.; float v[6]; for (int i=0;i<6;i++){ v[i] = s[i].a < .5 ? 0. : max(s[i].r,max(s[i].g,s[i].b)); hi = max(hi,v[i]); lo = min(lo,v[i]); }
    if (hi > .05 && lo < hi*.42) { shaped = true; glyph = fit(v, hi); vec3 m = vec3(0.); for (int i=0;i<6;i++) if (v[i] >= hi*.42) m = max(m, s[i].rgb); col = m; } }
  // light adds up. Alone in the sky it is drawn with sparks, and thin lines with strokes that lean the same way
  vec3 lit = vec3(0.), top = vec3(0.); float l[6], hi = 0., lo = 1e9;
  for (int i=0;i<6;i++){ vec3 q = texelFetch(uLit, c + ivec2(i%2, i/2), 0).rgb; l[i] = max(q.r,max(q.g,q.b)); lit += q/6.; top = max(top, q); hi = max(hi, l[i]); lo = min(lo, l[i]); }
  lit = lit*.7 + top*.42;
  // smoke hangs where the shells went off, and shows in their light
  vec2 uv = (vec2(g)+.5)/uSize; vec3 smoke = vec3(0.); if (n < 1.) for (int i=0;i<8;i++) { if (uGlow[i].w < .02) continue; vec2 d = (uv - uGlow[i].xy)*vec2(.82,1.); float r = uGlow[i].z*1.25; smoke += uFlashC[i]*uGlow[i].w*exp(-dot(d,d)/(r*r)); }
  if (n < 1.) smoke *= .15*smoothstep(.40, .78, fbm(uv*vec2(7.,9.) + vec2(uT*.10, -uT*.04)));
  vec3 air = lit + smoke; float La = max(air.r,max(air.g,air.b)), Ls = max(col.r,max(col.g,col.b));
  if (n < 1. || La > Ls*1.1) { bool thin = hi > .10 && hi < 1.3 && lo < hi*.30; shaped = thin; if (thin) glyph = fit(l, hi); ink = ${INK.spark}; col = n < 1. ? air : air + col*.5; n = 6.; }
  else col += lit*.6;
  col = 1. - exp(-col*1.75); float L = max(col.r,max(col.g,col.b));
  if (!shaped) glyph = n > 0. && L > .02 ? floor(texelFetch(uRamp, ivec2(int(clamp(pow(L,.72)*sqrt(n/6.)*11.99,0.,11.)), ink),0).r*255.+.5) : 0.;
  o = vec4(L > 0. ? col/L*pow(L,.8) : vec3(0.), glyph + (n > 0. && ink != ${INK.spark} ? 1024. : 0.));
}`
// the river: every free letter below the shore looks up at the picture folded over, smeared by the waves
const WATER = `#version 300 es
precision highp float; precision highp int; uniform sampler2D uSky, uRamp; uniform float uShore, uT; uniform vec2 uSize; uniform vec3 uTint; out vec4 o;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
void main(){
  ivec2 g = ivec2(gl_FragCoord.xy); vec4 s = texelFetch(uSky, g, 0); float d = uShore - float(g.y); bool full = s.a > 1023.; s.a = mod(s.a, 1024.);
  if (d < 0. || full) { o = s; return; }
  float near = d/uShore, X = float(g.x), Y = float(g.y);
  float wave = n2(vec2(X*mix(.10,.045,near) + uT*.35, Y*mix(1.3,.55,near) + uT*1.15)), wave2 = n2(vec2(X*mix(.22,.09,near) - uT*.5, Y*mix(1.7,.8,near) - uT*.9 + 40.));
  float tilt = wave - .5, far = d/.50; vec3 c = vec3(0.); float w = 0.;
  for (int i=-4;i<=4;i++) { float k = exp(-float(i*i)*.12), y = uShore + far + (float(i)*.55 + tilt*3.)*(1. + d*.13), x = X + (wave2 - .5)*(1.5 + d*.22) + float(i)*tilt*1.2; if (y < uSize.y) c += texelFetch(uSky, ivec2(clamp(x,0.,uSize.x-1.), clamp(y, uShore, uSize.y-1.)), 0).rgb*k; w += k; }
  c /= w; c *= .25 + .95*smoothstep(.05, .55, max(c.r,max(c.g,c.b))); float crest = smoothstep(.30, .80, wave*.6 + wave2*.4 + .12*(1.-near));
  c = c*(.30 + 1.15*crest)*(1. - .35*near) + uTint*(.25 + 1.5*pow(crest, 2.))*(1. - .3*near);
  float L = max(c.r,max(c.g,c.b)); if (s.r+s.g+s.b > L) { o = s; return; }
  o = vec4(c, floor(texelFetch(uRamp, ivec2(int(clamp(pow(L,.62)*14.,0.,11.)), ${INK.ripple}),0).r*255.+.5));
}`
const BLUR = `#version 300 es
precision highp float; uniform sampler2D uTex; uniform vec2 uDir; uniform float uR, uFirst; out vec4 o;
void main(){ vec2 sz = vec2(textureSize(uTex,0)); vec3 a = vec3(0.); float w = 0.; for (float i=-24.;i<=24.;i++){ float k = exp(-i*i/(2.*uR*uR)); vec3 c = texture(uTex,(gl_FragCoord.xy+uDir*i)/sz).rgb; if (uFirst>.5){ float L=max(c.r,max(c.g,c.b)); c *= mix(.35, 1.5, smoothstep(.35,1.,L)); } a += c*k; w += k; } o = vec4(a/w,1.); }`
const FINAL = `#version 300 es
precision highp float; precision highp int; uniform sampler2D uCells, uAtlas, uNear, uFar; uniform vec2 uCell, uGrid, uHud; uniform float uHorizon; uniform vec4 uGlow[8]; uniform vec3 uFlashC[8]; out vec4 o;
void main(){
  vec2 px = gl_FragCoord.xy, g = floor(px/uCell), uv = px/(uCell*uGrid); vec4 c = texelFetch(uCells, ivec2(g), 0);
  vec2 l = px - g*uCell; float quiet = 1. - .85*smoothstep(1.15,.75,max(uv.x/uHud.x, uv.y/uHud.y)); c.rgb *= quiet; float ink = texelFetch(uAtlas, ivec2(int(c.a)*int(uCell.x) + int(l.x), int(l.y)), 0).r;
  vec3 sky = mix(vec3(.010,.014,.036), vec3(.050,.050,.098), exp(-abs(uv.y-uHorizon)*5.)); float down = step(uv.y, uHorizon); sky = mix(sky, vec3(.010,.015,.034), .6*down);
  float asp = uGrid.x*uCell.x/(uGrid.y*uCell.y); for (int i=0;i<8;i++){ vec2 q = uGlow[i].xy; if (down > .5) q.y = uHorizon - (q.y - uHorizon)*.5; vec2 d = (uv - q)*vec2(asp,1.); sky += uFlashC[i]*uGlow[i].w*exp(-dot(d,d)/(uGlow[i].z*uGlow[i].z))*mix(.16,.09,down); }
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
  if (depth) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth)
  return { tex, fb, w, h }
}
// the light layer shares the depth of the solid one, so a tower can stand in front of a burst
const pair = (w, h) => { const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); return { scene: target(w, h, gl.NEAREST, rb), lit: target(w, h, gl.NEAREST, rb) } }
const CHARS = [...new Set(Object.values(INKS).join('') + "_/\\|-=^.'`,:;#\"o")], SHAPES = [..." _/\\|-=^.'`,:#\"o"]
let P, G
export function setup(W, H, cw = 8, ch = 14) {
  P = { points: program(VERT, FRAG), cell: program(QUAD, CELL), blur: program(QUAD, BLUR), final: program(QUAD, FINAL), water: program(QUAD, WATER) }
  for (const c of [solid, light]) {
    c.vao = gl.createVertexArray(); gl.bindVertexArray(c.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, c.data.subarray(0, c.n * STRIDE), gl.STATIC_DRAW)
    for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, STRIDE * 4, i * 16) }
    c.blocks = []; for (let i = 0; i < c.n; i += 1024) { const e = min(c.n, i + 1024); let a = 1e9, b = -1e9; for (let j = i; j < e; j++) { a = min(a, c.born[j]); b = max(b, c.dies[j]) } c.blocks.push([i, e, a, b]) }
  }
  const cols = Math.ceil(W / cw), rows = Math.ceil(H / ch); canvas.width = cols * cw; canvas.height = rows * ch
  const c = document.createElement('canvas'); c.width = cw * CHARS.length; c.height = ch; const x = c.getContext('2d', { willReadFrequently: true })
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, ch); x.fillStyle = '#fff'; x.font = `700 ${cw / .6}px JB`; x.textAlign = 'center'
  CHARS.forEach((k, i) => { x.save(); x.beginPath(); x.rect(i * cw, 0, cw, ch); x.clip(); x.fillText(k, (i + .5) * cw, ch * .77); x.restore() })
  const d = x.getImageData(0, 0, c.width, ch).data, atlas = new Uint8Array(c.width * ch), shape = new Float32Array(SHAPES.length * 8)
  for (let y = 0; y < ch; y++) for (let i = 0; i < c.width; i++) atlas[(ch - 1 - y) * c.width + i] = d[(y * c.width + i) * 4]
  let peak = 0; const vec = SHAPES.map(k => { const g = CHARS.indexOf(k), v = [0, 0, 0, 0, 0, 0]; for (let y = 0; y < ch; y++) for (let i = 0; i < cw; i++) v[min(2, floor(y / ch * 3)) * 2 + (i < cw / 2 ? 0 : 1)] += atlas[y * c.width + g * cw + i]; peak = max(peak, ...v); return v })
  vec.forEach((v, i) => { const s = v.map(q => min(1, q / peak * 1.35)); shape.set(s.slice(0, 4), i * 4); shape.set([s[4], s[5], CHARS.indexOf(SHAPES[i]), 0], (SHAPES.length + i) * 4) })
  const names = Object.keys(INKS), ramp = new Uint8Array(12 * names.length); names.forEach((k, j) => { for (let i = 0; i < 12; i++) ramp[j * 12 + i] = CHARS.indexOf(INKS[k][min(INKS[k].length - 1, floor(i / 12 * INKS[k].length))]) })
  G = { cw, ch, cols, rows, ...pair(cols * 2, rows * 3), raw: target(cols, rows, gl.NEAREST), cells: target(cols, rows, gl.LINEAR), a: target(cols, rows, gl.LINEAR), near: target(cols, rows, gl.LINEAR), far: target(cols, rows, gl.LINEAR),
    atlas: texture(c.width, ch, gl.R8, gl.RED, gl.UNSIGNED_BYTE, atlas), ramp: texture(12, names.length, gl.R8, gl.RED, gl.UNSIGNED_BYTE, ramp), shape: texture(SHAPES.length, 2, gl.RGBA32F, gl.RGBA, gl.FLOAT, shape) }
  births.sort((a, b) => a - b); return births.length
}
const pass = (prog, t, tex, set) => { gl.useProgram(prog.p); gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : canvas.width, t ? t.h : canvas.height); Object.entries(tex).forEach(([k, v], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(prog.u[k], i) }); set?.(prog.u); gl.drawArrays(gl.TRIANGLES, 0, 3) }
export const placed = t => { let a = 0, b = births.length; while (a < b) { const m = (a + b) >> 1; births[m] <= t ? a = m + 1 : b = m } return a }
export function draw(t) {
  const { eye, look } = camera(t), hit = flashes.reduce((a, q) => t < q.t || t > q.t + 1 ? a : a + max(0, q.power - 1.6) * .05 * exp((q.t - t) * 6) * sin((t - q.t) * 55), 0); eye[1] += hit; look[1] += hit * 1.6; look[0] += hit * .8
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], asp = G.cols * G.cw / (G.rows * G.ch), fy = asp / Math.tan(18.25 * PI / 180), f = unit(look.map((v, i) => v - eye[i])), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), N = .3, F = 160
  const view = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1], proj = [fy / asp, 0, 0, 0, 0, fy, 0, 0, 0, 0, (F + N) / (N - F), -1, 0, 0, 2 * F * N / (N - F), 0]
  // the eight strongest bursts light the city, the river and the smoke around them
  const lights = flashes.map(q => { const a = t - q.t; return { ...q, k: a < 0 ? 0 : q.power * min(1, a * 30) * (.8 * exp(-a * 5) + .5 * exp(-a * 1.1)) } }).sort((a, b) => b.k - a.k).slice(0, 8), at4 = new Float32Array(32), rgb = new Float32Array(24), glow = new Float32Array(32)
  lights.forEach((q, i) => { const v = q.p.map((s, j) => s - eye[j]), d = dot(v, f); at4.set([...q.p, q.k], i * 4); rgb.set(q.color, i * 3); glow.set([.5 + .5 * dot(v, r) * fy / asp / d, .5 + .5 * dot(v, u) * fy / d, .15 + .05 * min(2, t - q.t), q.k], i * 4) })
  gl.useProgram(P.points.p); const q = P.points.u, dark = t < still[0] ? 1 : t < still[1] ? mix(1, still[2], sm((t - still[0]) / (still[1] - still[0]) * 1.5)) : 1
  gl.uniformMatrix4fv(q.uView, false, view); gl.uniformMatrix4fv(q.uProj, false, proj); gl.uniform1f(q.uT, t); gl.uniform1f(q.uHush, dark); gl.uniform1f(q.uPx, fy * G.scene.h / 2); gl.uniform4fv(q.uFlash, at4); gl.uniform3fv(q.uFlashC, rgb); gl.uniform3fv(q.uIce, tint[0]); gl.uniform3fv(q.uGold, tint[1])
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.viewport(0, 0, G.scene.w, G.scene.h)
  for (const [c, to, isLight] of [[solid, G.scene, 0], [light, G.lit, 1]]) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb); gl.depthMask(!isLight); gl.clear(gl.COLOR_BUFFER_BIT | (isLight ? 0 : gl.DEPTH_BUFFER_BIT)); if (isLight) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE) }
    gl.uniform1f(q.uLight, isLight); gl.bindVertexArray(c.vao); let from = -1, to2 = -1
    for (const [a, b, born, dies] of c.blocks) { if (t < born || t > dies) continue; if (a !== to2) { if (from >= 0) gl.drawArrays(gl.POINTS, from, to2 - from); from = a } to2 = b }
    if (from >= 0) gl.drawArrays(gl.POINTS, from, to2 - from)
  }
  gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.DEPTH_TEST)
  const shore = (() => { const v = [0 - eye[0], 0 - eye[1], -9.3 - eye[2]]; return (.5 + .5 * dot(v, u) * fy / dot(v, f)) * G.rows })()
  pass(P.cell, G.raw, { uScene: G.scene.tex, uLit: G.lit.tex, uRamp: G.ramp, uShape: G.shape }, u => { gl.uniform1i(u.uShapes, SHAPES.length); gl.uniform1f(u.uT, t); gl.uniform2f(u.uSize, G.cols, G.rows); gl.uniform4fv(u.uGlow, glow); gl.uniform3fv(u.uFlashC, rgb) })
  pass(P.water, G.cells, { uSky: G.raw.tex, uRamp: G.ramp }, u => { gl.uniform1f(u.uShore, shore); gl.uniform1f(u.uT, t); gl.uniform2f(u.uSize, G.cols, G.rows); gl.uniform3fv(u.uTint, water) })
  const blur = (src, dst, R, first) => { pass(P.blur, G.a, { uTex: src.tex }, u => { gl.uniform2f(u.uDir, 1, 0); gl.uniform1f(u.uR, R); gl.uniform1f(u.uFirst, first) }); pass(P.blur, dst, { uTex: G.a.tex }, u => { gl.uniform2f(u.uDir, 0, .57); gl.uniform1f(u.uR, R); gl.uniform1f(u.uFirst, 0) }) }
  const k = sqrt(G.cols * G.rows / 12690); blur(G.cells, G.near, 1.3 * k, 1); blur(G.near, G.far, 6.5 * k, 0)
  const horizon = .5 + .5 * fy * -f[1] / hypot(f[0], f[2])
  pass(P.final, null, { uCells: G.cells.tex, uAtlas: G.atlas, uNear: G.near.tex, uFar: G.far.tex }, u => { gl.uniform2f(u.uCell, G.cw, G.ch); gl.uniform2f(u.uGrid, G.cols, G.rows); gl.uniform1f(u.uHorizon, horizon); gl.uniform2f(u.uHud, .27, .115); gl.uniform4fv(u.uGlow, glow); gl.uniform3fv(u.uFlashC, rgb) })
}
