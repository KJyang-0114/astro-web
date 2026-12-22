// 紙是漫反射材質：一盞柔光箱（主光）、一個天空穹頂（補光＋接觸陰影）、幾盞藏在紙層之間的小燈。
// 每盞面光源拆成數個點取樣，各有一格深度圖；靜止時換取樣點累加，陰影就會收斂成真正的柔影。
const bend = `
uniform float uBend;
vec3 flex(vec3 local, vec3 world){ float h = max(local.y, 0.); world.z += uBend * h * h; world.y -= abs(uBend) * uBend * sign(uBend) * h * h * h * .5; return world; }`;
export const depthVert = `${bend}
void main(){ vec3 w = flex(position, (modelMatrix * vec4(position, 1.)).xyz); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`;
export const depthFrag = `void main(){ gl_FragColor = vec4(1.); }`;
export const paperVert = `${bend}
attribute float edge;
varying vec3 vW, vN, vL, vT, vB; varying float vEdge;
void main(){
  vL = position; vEdge = edge; vec3 w = flex(position, (modelMatrix * vec4(position, 1.)).xyz);
  mat3 m = mat3(modelMatrix); vN = m * normal; vT = m * vec3(1., 0., 0.); vB = m * vec3(0., 1., 0.);
  float tilt = 2. * uBend * max(position.y, 0.); vN = normalize(vN); vN.y -= tilt * vN.z; vN = normalize(vN);
  vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.);
}`;
export const paperFrag = `
precision highp float; precision highp sampler2DShadow;
varying vec3 vW, vN, vL, vT, vB; varying float vEdge;
uniform sampler2DShadow uDepth; uniform sampler2D uFibre, uEmboss;
uniform mat4 uSM[TILES]; uniform vec4 uTile[TILES]; uniform vec3 uDir[TILES]; uniform vec3 uCol[TILES];
uniform vec3 uColor, uCore, uBounce, uAmbient, uKeyPos; uniform float uKeyRange, uCone, uTap, uGrain, uEmb, uCrease, uThrough, uSpin, uFloor, uFast;
uniform vec4 uEmbArea;
float tap(vec2 uv, float z, vec4 tile){ return texture(uDepth, vec3(tile.xy + clamp(uv, vec2(.003), vec2(.997)) * tile.zw, z)); }
float lit(int i, vec3 p, float bias, float wide){
  vec4 s = uSM[i] * vec4(p, 1.); vec3 q = s.xyz / s.w * .5 + .5;
  if (s.w <= 0. || q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1. || q.z > 1.) return 1.;
  float z = q.z - bias; vec4 t = uTile[i]; float a = uSpin + float(i) * 2.4; vec2 u = vec2(cos(a), sin(a)) * uTap * wide, v = vec2(-u.y, u.x);
  if (uFast > .5) return (tap(q.xy + u, z, t) + tap(q.xy - u, z, t)) * .5;
  return (tap(q.xy + u, z, t) + tap(q.xy - u, z, t) + tap(q.xy + v * .55, z, t) + tap(q.xy - v * .55, z, t)) * .25;
}
void main(){
  vec3 N = normalize(vN); vec2 uv = vL.xy;
  vec4 fib = texture2D(uFibre, uv * .62 + vec2(.13, .37)); vec4 soft = texture2D(uFibre, uv * .083 + .5);
  vec3 bump = vec3(fib.xy - .5, 0.) * uGrain;
  if (uEmb > 0. && vEdge < .5) {
    vec2 e = (uv - uEmbArea.xy) / uEmbArea.zw; vec2 px = vec2(1. / 1024.);
    float h = texture2D(uEmboss, e).r; bump.xy += vec2(h - texture2D(uEmboss, e + vec2(px.x, 0.)).r, h - texture2D(uEmboss, e + vec2(0., px.y)).r) * uEmb;
  }
  float scored = uCrease * exp(-pow(uv.x / .012, 2.)); bump.x += sign(uv.x) * scored * .5;
  if (vEdge < .5) N = normalize(N + vT * bump.x + vB * bump.y);
  vec3 base = mix(uColor, uCore, vEdge * .82);
  base *= 1. + (fib.z - .5) * .09 + (soft.z - .5) * .07 - scored * .08;
  vec3 P = vW + normalize(vN) * .014; vec3 light = uAmbient;
  vec3 toKey = uKeyPos - vW; float d = length(toKey); vec3 K = toKey / d;
  float fall = (uKeyRange * uKeyRange) / (d * d);
  float cone = uCone > 0. ? smoothstep(uCone, uCone + .2, dot(K, normalize(uKeyPos - vec3(0., .5, 0.)))) : 1.;
  for (int i = 0; i < KEYS; i++) { float n = dot(N, uDir[i]); if (n > 0.) light += uCol[i] * n * fall * cone * lit(i, P, .0012, 1.); }
  for (int i = KEYS; i < KEYS + DOMES; i++) { float n = dot(N, uDir[i]); if (n > 0.) light += uCol[i] * n * lit(i, P, .002, 2.6); }
  for (int i = KEYS + DOMES; i < TILES; i++) {
    vec3 L = uDir[i] - vW; float r2 = dot(L, L); L /= sqrt(r2); float n = dot(N, L);
    float back = uThrough * max(-n, 0.) * (1. - vEdge); n = max(n, 0.);
    float s = L.z < 0. && n > 0. ? lit(i, P, .0006, 1.6) : 1.;
    light += uCol[i] * (n * s + back) / (r2 + .12) * smoothstep(9., 2., r2);
  }
  // 紙與紙之間的反射光：越靠近染色紙頁，越帶一點紙色。
  light += uBounce * (.35 + .65 * max(0., .55 - N.y * .45)) * exp(-max(vW.y - uFloor, 0.) * .9);
  gl_FragColor = vec4(base * light, 1.);
}`;
export const quadVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
export const blendFrag = `varying vec2 vUv; uniform sampler2D uMap; uniform float uMix; uniform vec4 uPart; void main(){ gl_FragColor = vec4(texture2D(uMap, min(vUv * uPart.xy, uPart.xy - uPart.zw)).rgb, uMix); }`;
export const outFrag = `
varying vec2 vUv; uniform sampler2D uMap; uniform float uExposure, uVignette, uSeed; uniform vec2 uSize;
vec3 film(vec3 c){
  float start = .72, x = min(c.r, min(c.g, c.b)), off = x < .08 ? x - 6.25 * x * x : .04; c -= off * .35;
  float peak = max(c.r, max(c.g, c.b)); if (peak < start) return c;
  float d = 1. - start, np = 1. - d * d / (peak + d - start); c *= np / peak; float g = 1. - 1. / (.12 * (peak - np) + 1.); return mix(c, vec3(np), g);
}
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
void main(){
  vec3 c = texture2D(uMap, vUv).rgb * uExposure; vec2 q = vUv - .5; c *= 1. - uVignette * smoothstep(.12, .75, dot(q, q) * 1.9);
  c = film(c); c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c));
  c += (hash(floor(vUv * uSize) + uSeed) - .5) * .014; gl_FragColor = vec4(c, 1.);
}`;
