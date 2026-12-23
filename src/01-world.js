{
// soft cel-shading: every lit material in the scene is a toon material on a 6-step light ramp
const RAMP = (() => {
  const v = [44, 58, 80, 165, 220, 255], d = new Uint8Array(v.length * 4);
  v.forEach((x, i) => d.set([x, x, x, 255], i * 4));
  const t = new THREE.DataTexture(d, v.length, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
})();
// Shading idea learned from Summer Afternoon, written fresh: the amount of sun picks the colour, so shade
// turns cool and lilac and lit faces turn warm; far things lose colour into the haze; anything right in
// front of the camera fades out in horizontal lines so it never blocks the view of the farmer.
function shadeChunk(s, blinds) {
  s.fragmentShader = s.fragmentShader.replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', `
    float sunAmt = dot(reflectedLight.directDiffuse, vec3(0.3333)) / max(dot(diffuseColor.rgb, vec3(0.3333)), 0.003);
    float lit = smoothstep(0.08, 1.0, sunAmt);
    vec3 outgoingLight = reflectedLight.directDiffuse * vec3(1.06, 1.0, 0.9)
      + reflectedLight.indirectDiffuse * mix(vec3(0.74, 0.78, 1.2), vec3(1.0, 0.97, 0.92), lit)
      + totalEmissiveRadiance;
    float camD = length(vViewPosition);
    float haze = smoothstep(45.0, 260.0, camD);
    float lum = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
    outgoingLight = mix(outgoingLight, vec3(lum) * vec3(1.05, 0.98, 1.02), haze * 0.55);
    ${blinds ? `float bl = 1.0 - smoothstep(1.1, 2.3, camD);
    if (bl > 0.0 && abs(mod(gl_FragCoord.y, 5.0) - 2.5) < bl * 2.7) discard;` : ''}`);
}
// Painted patterns for the glTF characters, worked out from the model's own (rest pose) coordinates so
// they stick to the cloth and fur as the skeleton moves: a checked work shirt and a blue merle coat.
const PATTERN_GLSL = `
float pHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float pNoise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(pHash(i), pHash(i + vec3(1,0,0)), f.x), mix(pHash(i + vec3(0,1,0)), pHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(pHash(i + vec3(0,0,1)), pHash(i + vec3(1,0,1)), f.x), mix(pHash(i + vec3(0,1,1)), pHash(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
function patternChunk(s, kind, k) {
  s.vertexShader = 'varying vec3 vPat;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPat = position;');
  s.fragmentShader = 'varying vec3 vPat;\n' + PATTERN_GLSL + '\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + (kind === 'plaid' ? `
    { vec3 q = vPat * ${(k || 1).toFixed(4)};
      float a = step(0.55, fract(q.x + q.z * 0.6)), b = step(0.55, fract(q.y));
      float thinA = step(0.94, fract(q.x * 2.0 + q.z * 1.2)), thinB = step(0.94, fract(q.y * 2.0 + 0.5));
      diffuseColor.rgb *= 1.0 - 0.32 * a - 0.32 * b;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.08, 0.05), (thinA + thinB) * 0.6 * (1.0 - a * b)); }` : `
    { vec3 q = vPat * ${(k || 1).toFixed(4)};
      float n = pNoise(q) * 0.6 + pNoise(q * 2.3 + 7.0) * 0.4;
      float fleck = pNoise(q * 6.0 + 3.0), marble = pNoise(q * 1.7 + 11.0);
      // blue merle: blue-grey marbled with darker smoke, then ragged black patches and fine ticking
      vec3 merle = mix(vec3(0.25, 0.29, 0.35), vec3(0.12, 0.135, 0.17), smoothstep(0.35, 0.65, marble)) * (0.85 + 0.25 * fleck);
      float edge = pNoise(q * 4.0 + 5.0) * 0.08;
      vec3 coat = mix(merle, vec3(0.03, 0.03, 0.04), smoothstep(0.545, 0.575, n + edge));
      coat = mix(coat, vec3(0.04, 0.04, 0.05), step(0.8, fleck) * 0.7);
      vec3 copper = vec3(0.6, 0.26, 0.08) * (0.9 + 0.2 * fleck), white = vec3(0.94, 0.92, 0.88);
      float legs = 1.0 - smoothstep(-0.24, -0.12, vPat.z);   // the dog model is z-up in its own space, nose at -y
      ${kind === 'merleLight' ? `
      // Aussie trim: copper legs with white feet, a white collar and chest, white muzzle and a narrow
      // blaze up the face, copper cheeks; the rest of the underside copper
      float feet = 1.0 - smoothstep(-0.7, -0.62, vPat.z);
      float chest = (1.0 - smoothstep(-0.36, -0.26, vPat.y)) * smoothstep(-0.24, -0.14, vPat.z);
      float face = (1.0 - smoothstep(-0.62, -0.55, vPat.y)) * smoothstep(0.3, 0.38, vPat.z);
      float muzzle = 1.0 - smoothstep(-0.86, -0.8, vPat.y);
      float blaze = 1.0 - smoothstep(0.035, 0.06, abs(vPat.x));
      coat = copper;
      coat = mix(coat, white, chest * (1.0 - face));
      coat = mix(coat, mix(copper, white, max(muzzle, blaze)), face);
      coat = mix(coat, white, feet);` : `
      coat = mix(coat, copper, legs);`}
      diffuseColor.rgb = coat; }`));
}
class Toon extends THREE.MeshToonMaterial {
  constructor(p = {}) {
    const q = Object.assign({}, p); const nb = q.noBlinds; delete q.noBlinds; delete q.roughness; delete q.metalness; delete q.flatShading;
    const pat = q.pattern, pk = q.patScale; delete q.pattern; delete q.patScale;
    super(Object.assign({ gradientMap: RAMP }, q));
    this.blinds = !nb; this.wind = null; this.windKey = ''; this.pattern = pat || ''; this.patScale = pk || 1;
    this.onBeforeCompile = s => { shadeChunk(s, this.blinds); if (this.pattern) patternChunk(s, this.pattern, this.patScale); if (this.wind) this.wind(s); };
    this.customProgramCacheKey = () => 'toon' + (this.blinds ? 'B' : 'n') + this.windKey + this.pattern + this.patScale;
  }
}
const T = Object.assign({}, THREE, { MeshStandardMaterial: Toon, MeshLambertMaterial: Toon }), V3 = T.Vector3, TAU = Math.PI * 2;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let seed = 20261221;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const rr = (a, b) => a + (b - a) * rnd();
const pick = a => a[Math.floor(rnd() * a.length)];
const col = h => new T.Color(h).convertSRGBToLinear();
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

function hash(x, z) { const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return n - Math.floor(n); }
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash(xi, zi), b = hash(xi + 1, zi), c = hash(xi, zi + 1), d = hash(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, o = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, z * f); f *= 2.03; a *= 0.5; } return s; }

// terrain height
function H(x, z) {
  const r = Math.hypot(x, z);
  const f = sstep(32, 85, r);
  // the yard and paddock stay gentle; past them the bush rolls into rises, ridges and gullies
  const far = sstep(50, 130, r);
  const ridge = 1 - Math.abs(2 * fbm(x * 0.017 + 31, z * 0.017 - 17, 4) - 1);
  const gully = sstep(0.62, 0.8, fbm(x * 0.012 - 50, z * 0.012 + 22, 3));
  return f * (fbm(x * 0.011 + 7.3, z * 0.011 - 2.1) - 0.45) * 18
    + far * (ridge * ridge * 11 - 3.5 - gully * 5) * 1.35 * (1 + 0.65 * sstep(95, 210, r))   // rougher the further out
    + sstep(38, 70, r) * (fbm(x * 0.045 - 5, z * 0.045 + 9, 3) - 0.5) * 5.4 * (1 + 0.8 * sstep(80, 200, r))
    + sstep(150, 260, r) * 16
    + (fbm(x * 0.09, z * 0.09, 2) - 0.5) * (0.25 + 0.4 * f + 0.85 * far);
}
const _n = new V3();
function normalAt(x, z) { const e = 0.3; _n.set(H(x - e, z) - H(x + e, z), 2 * e, H(x, z - e) - H(x, z + e)).normalize(); return _n; }
function trackD(x, z) { return z > -14 ? Math.abs(x - 4 * Math.sin(z * 0.035)) : 99; }
function dirt(x, z) {
  let d = 1 - sstep(1.5, 3.4, trackD(x, z));
  const yard = 1 - sstep(9, 17, Math.hypot(x * 0.8, z + 20));
  d = Math.max(d, yard * 0.85);
  const shed = 1 - sstep(5, 9, Math.hypot(x + 24, z + 26));
  d = Math.max(d, shed * 0.8);
  const trough = 1 - sstep(2, 4.5, Math.hypot(x + 15, z + 8));
  d = Math.max(d, trough * 0.9);
  const p = fbm(x * 0.045 + 40, z * 0.045 - 13, 3);
  d = Math.max(d, sstep(0.6, 0.7, p) * 0.9);
  return d;
}

// ---------- renderer / scene
let renderer;
try {
  renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('load').textContent = 'This game needs WebGL, which this browser has turned off.';
  throw e;
}
const MOBILE = matchMedia('(pointer:coarse)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio, MOBILE ? 1.5 : 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.outputEncoding = T.sRGBEncoding;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
$('view').appendChild(renderer.domElement);

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(72, innerWidth / innerHeight, 0.05, 1000);
camera.rotation.order = 'YXZ';
scene.add(camera);
const U = { time: { value: 0 } };

// r128 applies fog after tone mapping, so the fog colour is a display colour
const FOG = new T.Color('#e3b48c');
scene.fog = new T.FogExp2(FOG.getHex(), 0.0046);
scene.background = FOG.clone();

const SUN = new V3(-0.78, 0.26, -0.42).normalize();
const MOON = new V3(0.42, 0.62, 0.5).normalize();
// time of day and weather, driven by the level: tod 0 is the golden afternoon, 1 is moonlit night
const ENV = { tod: 0, dusk: 0, night: 0, dust: 0, light: SUN.clone() };

// sky dome
{
  const g = new T.SphereGeometry(900, 48, 24);
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { sunDir: { value: SUN }, moonDir: { value: MOON }, time: U.time, hor: { value: FOG }, horL: { value: FOG.clone().convertSRGBToLinear().multiplyScalar(1.25) }, dusk: { value: 0 }, night: { value: 0 }, haze: { value: 0 } },
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }`,
    fragmentShader: `uniform vec3 sunDir; uniform vec3 moonDir; uniform float time; uniform vec3 hor; uniform vec3 horL; uniform float dusk; uniform float night; uniform float haze; varying vec3 vD;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.07;a*=.5;}return s;}
      void main(){
        vec3 d = normalize(vD);
        float y = max(d.y, 0.);
        vec3 mid = vec3(0.42,0.46,0.52), zen = vec3(0.07,0.17,0.42);
        vec3 c = mix(horL, mid, smoothstep(0.0, 0.22, y));
        c = mix(c, zen, smoothstep(0.18, 0.85, y));
        float s = max(dot(d, sunDir), 0.);
        c += vec3(1.0,0.45,0.15) * pow(s, 6.) * 0.55 + vec3(1.0,0.7,0.35) * pow(s, 60.) * 0.9;
        c += vec3(1.0,0.9,0.7) * smoothstep(0.9990, 0.9995, s) * 12.;
        vec2 uv = d.xz / (d.y + 0.15) * 1.4 + vec2(time*0.006, time*0.002);
        float cl = fb(uv*vec2(1.0,2.6));
        cl = smoothstep(0.52, 0.8, cl) * smoothstep(0.03, 0.3, d.y);
        vec3 cc = mix(vec3(0.85,0.42,0.30), vec3(1.0,0.75,0.5), pow(s, 3.));
        c = mix(c, cc * (1.0 - 0.85 * night), cl * 0.75);
        c *= mix(vec3(1.0), vec3(1.08, 0.62, 0.5), dusk * (1.0 - smoothstep(0.1, 0.6, y)));
        vec3 nightSky = mix(vec3(0.03, 0.045, 0.1), vec3(0.008, 0.012, 0.035), smoothstep(0.0, 0.7, y));
        float st = step(0.9972, h(floor(d.xz / (d.y + 0.35) * 160.0))) * smoothstep(0.04, 0.3, d.y) * (1.0 - cl);
        float mm = max(dot(d, moonDir), 0.);
        nightSky += vec3(0.85, 0.9, 1.0) * st * 0.8 + vec3(0.95, 0.96, 1.0) * smoothstep(0.9990, 0.9994, mm) * 2.5 + vec3(0.25, 0.3, 0.45) * pow(mm, 30.) * 0.35;
        c = mix(c, nightSky, night);
        c = mix(c, horL, haze);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <encodings_fragment>
        gl_FragColor.rgb = mix(hor, gl_FragColor.rgb, smoothstep(0.0, 0.1 + haze * 0.3, d.y + 0.01));
      }`
  });
  const sky = new T.Mesh(g, m);
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);
  scene.userData.sky = sky;
}

// lights
const hemi = new T.HemisphereLight(col('#ffe2bb'), col('#8a5a34'), 1.05);
scene.add(hemi);
const sun = new T.DirectionalLight(col('#ffcf96'), 2.3);
sun.castShadow = true;
sun.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
const sc = sun.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.near = 1; sc.far = 220;
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; sun.shadow.radius = 4;
scene.add(sun, sun.target);
const amb = new T.AmbientLight(col('#ffc896'), 0.22); scene.add(amb);

// ---------- geometry helpers
function merge(list) {
  const pos = [], nor = [], cl = [];
  const tmp = new T.Color();
  for (const it of list) {
    const g = it.g.index ? it.g.toNonIndexed() : it.g;
    if (it.m) g.applyMatrix4(it.m);
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) {
      pos.push(p[i], p[i + 1], p[i + 2]);
      if (it.nc) {
        let nx = p[i] - it.nc.x, ny = (p[i + 1] - it.nc.y) * 1.4 + 0.3 * it.ns, nz = p[i + 2] - it.nc.z;
        const l = Math.hypot(nx, ny, nz) || 1; nx = nx / l * 0.8 + n[i] * 0.2; ny = ny / l * 0.8 + n[i + 1] * 0.2; nz = nz / l * 0.8 + n[i + 2] * 0.2;
        const l2 = Math.hypot(nx, ny, nz) || 1; nor.push(nx / l2, ny / l2, nz / l2);
      } else nor.push(n[i], n[i + 1], n[i + 2]);
      const c = it.cv ? it.cv(p[i], p[i + 1], p[i + 2], tmp) : (it.c || tmp.setRGB(1, 1, 1));
      cl.push(c.r, c.g, c.b);
    }
  }
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  out.setAttribute('color', new T.Float32BufferAttribute(cl, 3));
  out.computeBoundingSphere();
  return out;
}
const M4 = (p, q, s) => new T.Matrix4().compose(p, q || new T.Quaternion(), s || new V3(1, 1, 1));
const UP = new V3(0, 1, 0);
function segM(a, b) {
  const d = new V3().subVectors(b, a); const len = d.length();
  return { m: M4(a.clone().add(b).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(UP, d.normalize())), len };
}
function jitter(g, amt, sx = 1) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = hash(Math.round(x * 97 + sx * 13), Math.round(y * 89 + z * 61));
    const s = 1 + (k - 0.5) * amt;
    p.setXYZ(i, x * s, y * s, z * s);
  }
  g.computeVertexNormals();
  return g;
}
const PUSH = Array.from({ length: 8 }, () => new THREE.Vector4(9999, 0, 9999, 0));
function addWind(mat, amp, minY, key, interactive) {
  mat.windKey = key;
  mat.wind = s => {
    s.uniforms.uTime = U.time;
    s.uniforms.uPush = { value: PUSH };
    s.vertexShader = 'uniform float uTime;\nuniform vec4 uPush[8];\n' + s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
      #ifdef USE_INSTANCING
      vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      #else
      vec3 ip = vec3(0.0);
      #endif
      float wk = max(position.y - ${minY.toFixed(2)}, 0.0);
      float gust = smoothstep(0.2, 1.0, sin(ip.x * 0.045 + ip.z * 0.03 - uTime * 1.3) * 0.5 + 0.5 + 0.35 * sin(ip.z * 0.11 - uTime * 0.7));
      float ww = sin(uTime*1.7 + ip.x*0.23 + ip.z*0.17) * 0.6 + 0.4*sin(uTime*3.1 + ip.x*0.41 - ip.z*0.3) + gust * 1.6;
      ${interactive ? '' : 'float seed = fract(sin(dot(ip.xz, vec2(12.9898, 78.233))) * 43758.5453); ww *= 0.35 + 1.3 * pow(0.5 + 0.5 * sin(uTime * (0.35 + 0.2 * seed) + seed * 120.0), 3.0);'}
      ${interactive ? '#ifdef USE_COLOR\n vColor.rgb *= 1.0 + gust * 0.22 * wk;\n#endif' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>
      transformed.x += ww * ${amp.toFixed(4)} * wk;
      transformed.z += ww * ${(amp * 0.55).toFixed(4)} * wk;
      ${interactive ? `
      vec3 wpos = (instanceMatrix * vec4(transformed, 1.0)).xyz;
      for (int i = 0; i < 8; i++) {
        vec2 dv = wpos.xz - uPush[i].xz;
        float dd = length(dv);
        float rad = uPush[i].w;
        if (dd < rad && rad > 0.0) {
          float k = (1.0 - dd / rad);
          vec2 pushv = normalize(dv + 0.0001) * k * k * wk * 1.1;
          transformed.xz += pushv;
          transformed.y -= k * wk * 0.45;
        }
      }` : ''}`);
  };
}
// trees and bushes lean in the same gusts that run through the grass: the whole plant bends more the
// higher up it is (so trunk and leaves stay joined), and leaves add a quick flutter on top
const SWAY = { flutter: { value: 1 } };
function addSway(mat, key, amp, base, flutter) {
  mat.windKey = 'sw' + key;
  mat.wind = s => {
    s.uniforms.uTime = U.time; s.uniforms.uFlutter = SWAY.flutter;
    s.vertexShader = 'uniform float uTime;\nuniform float uFlutter;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      vec3 sp = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
      #else
      vec3 sp = vec3(modelMatrix[3][0], modelMatrix[3][1], modelMatrix[3][2]);
      #endif
      float sh = max(position.y + ${base.toFixed(2)}, 0.0);
      float gust = smoothstep(0.2, 1.0, sin(sp.x * 0.045 + sp.z * 0.03 - uTime * 1.3) * 0.5 + 0.5 + 0.35 * sin(sp.z * 0.11 - uTime * 0.7));
      float ph = fract(sin(dot(sp.xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.2831;
      float sw = (sin(uTime * 0.85 + ph) * 0.55 + 0.3 * sin(uTime * 1.9 + ph * 1.7)) * (0.45 + gust) + gust * 0.9;
      float bend = sh * sh * ${amp.toFixed(5)};
      transformed.x += sw * bend;
      transformed.z += (sw * 0.45 + 0.4 * sin(uTime * 1.15 + ph * 0.6)) * bend;
      transformed.y -= abs(sw) * bend * bend * 0.4 / max(sh, 0.3);
      ${flutter ? `transformed += objectNormal * sin(uTime * 7.3 + position.x * 3.1 + position.z * 2.7 + ph) * ${flutter.toFixed(4)} * (0.4 + gust) * min(sh * 0.25, 1.0) * uFlutter;` : ''}`);
  };
}
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.encoding = T.sRGBEncoding;
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  t.anisotropy = 4;
  return t;
}

// ---------- colliders
const circles = [];   // {x,z,r,h}
const boxes = [];     // {x0,x1,z0,z1,h,who, optional top/bottom: only solid for things below top or above bottom}
// Merge a built group's many small static meshes into one mesh per look, to cut draw calls.
function bakeStatic(group) {
  group.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(group.matrixWorld).invert(), buckets = new Map(), v = new V3();
  group.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || o.userData.dynamic) return;
    const m = o.material;
    const key = [m.color && m.color.getHexString(), m.map ? m.map.uuid : '', m.vertexColors, m.side, m.transparent, m.opacity, m.emissive && m.emissive.getHexString(), m.emissiveIntensity, o.castShadow].join('|');
    let b = buckets.get(key); if (!b) buckets.set(key, b = { mat: m, list: [], cast: o.castShadow });
    b.list.push(o);
  });
  let removed = 0;
  for (const b of buckets.values()) {
    if (b.list.length < 2) continue;
    const pos = [], nor = [], uv = [], colr = [], hasUv = !!b.mat.map, hasCol = !!b.mat.vertexColors;
    for (const o of b.list) {
      const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
      const mtx = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), nm = new T.Matrix3().getNormalMatrix(mtx);
      const P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, C = g.attributes.color;
      for (let i = 0; i < P.count; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(mtx); pos.push(v.x, v.y, v.z);
        if (N) { v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); } else nor.push(0, 1, 0);
        if (hasUv) uv.push(UV ? UV.getX(i) : 0, UV ? UV.getY(i) : 0);
        if (hasCol) colr.push(C ? C.getX(i) : 1, C ? C.getY(i) : 1, C ? C.getZ(i) : 1);
      }
      o.parent.remove(o); removed++;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    if (hasUv) geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    if (hasCol) geo.setAttribute('color', new T.Float32BufferAttribute(colr, 3));
    const mesh = new T.Mesh(geo, b.mat); mesh.castShadow = b.cast; mesh.receiveShadow = true; group.add(mesh);
  }
  return removed;
}
const floors = [];    // raised walkable surfaces {x0,x1,z0,z1,y}: the verandah deck and its stairs
const camBoxes = [];  // solid volumes the camera may not pass through {x0,x1,y0,y1,z0,z1}
// the ground under a point: terrain, or a deck or step you can step up onto from height y
// solidUp: a deck or stair is solid all the way down, so anyone found inside its footprint below it
// stands on it, however they got there (used for the farmer, so he can never end up sunk in the deck)
function groundAt(x, z, y, solidUp) {
  let g = H(x, z);
  for (let i = 0; i < floors.length; i++) { const f = floors[i]; if (x > f.x0 && x < f.x1 && z > f.z0 && z < f.z1 && f.y > g && (f.y <= y + 0.45 || (solidUp && f.solid))) g = f.y; }
  return g;
}
// distance along a ray to the first camera-blocking box (Infinity when clear); rays starting inside a box ignore it
function camRay(ox, oy, oz, dx, dy, dz, maxT) {
  let best = maxT;
  for (const b of camBoxes) {
    let t0 = 0, t1 = best, ok = true;
    for (const [o, d, lo, hi] of [[ox, dx, b.x0, b.x1], [oy, dy, b.y0, b.y1], [oz, dz, b.z0, b.z1]]) {
      if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) { ok = false; break; } continue; }
      let a = (lo - o) / d, c = (hi - o) / d; if (a > c) { const t = a; a = c; c = t; }
      t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) { ok = false; break; }
    }
    if (ok && t0 > 0) best = Math.min(best, t0);
  }
  return best;
}
function pushOut(p, rad, who) {
  for (let i = 0; i < circles.length; i++) {
    const c = circles[i]; const dx = p.x - c.x, dz = p.z - c.z, r2 = rad + c.r;
    if (dx > r2 || dx < -r2 || dz > r2 || dz < -r2) continue;
    const d2 = dx * dx + dz * dz;
    if (d2 < r2 * r2) { const d = Math.sqrt(d2) || 1e-4; p.x = c.x + dx / d * r2; p.z = c.z + dz / d * r2; }
  }
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i];
    if (b.who === 'player' && who !== 'player') continue;
    if (b.top !== undefined && (p.y || 0) > b.top) continue;
    if (b.bottom !== undefined && (p.y || 0) < b.bottom) continue;
    const x0 = b.x0 - rad, x1 = b.x1 + rad, z0 = b.z0 - rad, z1 = b.z1 + rad;
    if (p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1) {
      const dl = p.x - x0, dr = x1 - p.x, dd = p.z - z0, du = z1 - p.z, m = Math.min(dl, dr, dd, du);
      if (m === dl) p.x = x0; else if (m === dr) p.x = x1; else if (m === dd) p.z = z0; else p.z = z1;
    }
  }
}
function blocked(x, z, pad) {
  for (const b of boxes) if (x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad) return true;
  return false;
}
// keep-out zones for vegetation
const PADDOCK = { x0: 12, x1: 44, z0: -10, z1: 20 };
function farmClear(x, z, pad = 0) {
  if (Math.hypot(x * 0.8, z + 22) < 15 + pad) return true;      // house + yard
  if (Math.hypot(x + 24, z + 27) < 9 + pad) return true;        // shed
  if (Math.hypot(x + 15, z + 8) < 6 + pad) return true;         // windmill
  if (x > PADDOCK.x0 - 2 - pad && x < PADDOCK.x1 + 2 + pad && z > PADDOCK.z0 - 2 - pad && z < PADDOCK.z1 + 2 + pad) return true;
  if (trackD(x, z) < 4 + pad) return true;
  if (Math.hypot(x, z - 8) < 6 + pad) return true;              // player start
  return false;
}

// ---------- terrain
{
  const S = 560, N = MOBILE ? 180 : 240;
  const g = new T.PlaneGeometry(S, S, N, N);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, cl = [];
  const grassA = col('#b69048'), grassB = col('#d9bd78'), olive = col('#7c7a40'), red = col('#a3431f'), red2 = col('#c06a36'), tmp = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = H(x, z);
    p.setY(i, y);
    const n1 = fbm(x * 0.03 + 5, z * 0.03, 3), n2 = fbm(x * 0.12, z * 0.12, 2);
    tmp.copy(grassA).lerp(grassB, clamp(n1 * 1.4 - 0.2, 0, 1));
    tmp.lerp(olive, sstep(0.55, 0.72, fbm(x * 0.02 - 9, z * 0.02 + 4, 3)) * 0.6);
    const d = dirt(x, z);
    const dc = red.clone().lerp(red2, n2);
    tmp.lerp(dc, d);
    tmp.multiplyScalar(0.88 + n2 * 0.24);
    cl.push(tmp.r, tmp.g, tmp.b);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(cl, 3));
  g.computeVertexNormals();
  const m = new T.MeshLambertMaterial({ vertexColors: true });
  const ground = new T.Mesh(g, m);
  ground.receiveShadow = true;
  scene.add(ground);
}
// distant ranges
{
  const rings = [[330, 420, 45, '#9f8f8a'], [470, 560, 80, '#a39aa6']];
  for (const [r0, r1, hh, c] of rings) {
    const seg = 160, pos = [];
    for (let i = 0; i < seg; i++) {
      for (const k of [0, 1]) {
        const a = (i + k) / seg * TAU;
        const top = hh * (0.35 + fbm(Math.cos(a) * 3 + r0, Math.sin(a) * 3, 4) * 0.9);
        pos.push([Math.cos(a), Math.sin(a), top]);
      }
    }
    const verts = [];
    for (let i = 0; i < seg; i++) {
      const [c0, s0, t0] = pos[i * 2], [c1, s1, t1] = pos[i * 2 + 1];
      const A = [c0 * r0, 0, s0 * r0], B = [c1 * r0, 0, s1 * r0], C = [c1 * r1, t1, s1 * r1], D = [c0 * r1, t0, s0 * r1];
      verts.push(...A, ...C, ...B, ...A, ...D, ...C);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3));
    g.computeVertexNormals();
    const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ color: col(c), side: T.DoubleSide }));
    mesh.position.y = 8;
    scene.add(mesh);
  }
}
