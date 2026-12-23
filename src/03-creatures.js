
// ---------- shared sprite textures
const glowTex = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(250,255,190,1)'); g.addColorStop(0.25, 'rgba(225,250,90,.8)'); g.addColorStop(1, 'rgba(200,240,60,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const starTex = canvasTex(64, 64, (c) => { c.fillStyle = '#ffe14a'; c.strokeStyle = '#8a5a00'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 28, a = i / 10 * TAU - Math.PI / 2; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); });
const zzzTex = canvasTex(64, 64, (c) => { c.fillStyle = '#fff6e0'; c.strokeStyle = 'rgba(60,30,10,.7)'; c.lineWidth = 4; c.font = 'bold 30px Georgia,serif'; c.strokeText('z', 8, 50); c.fillText('z', 8, 50); c.font = 'bold 22px Georgia,serif'; c.strokeText('z', 34, 28); c.fillText('z', 34, 28); });

// ---------- tennis balls
const BALL_R = 0.065;
const ballTex = canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = '#d3ec36'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,200' : '120,140,20'},${Math.random() * 0.18})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  g.strokeStyle = '#f8f8ee'; g.lineWidth = 7; g.beginPath();
  for (let x = 0; x <= w; x += 2) { const u = x / w * TAU; g.lineTo(x, h / 2 + Math.sin(u * 2) * h * 0.3); }
  g.stroke();
});
const ballGeo = new T.SphereGeometry(BALL_R, 16, 12);
const ballMat = new T.MeshStandardMaterial({ map: ballTex, roughness: 0.95, emissive: col('#4a5a00'), emissiveIntensity: 0.25 });
const shaftMat = new T.MeshBasicMaterial({ color: col('#e8ff7a'), transparent: true, opacity: 0.16, blending: T.AdditiveBlending, depthWrite: false, fog: false });
const shaftGeo = new T.CylinderGeometry(0.03, 0.09, 2.6, 8, 1, true); shaftGeo.translate(0, 1.3, 0);
const balls = [];   // loose balls in the world; picked-up ones go back to the pool
function makeBall() {
  const m = new T.Mesh(ballGeo, ballMat); m.castShadow = true; m.visible = false; scene.add(m);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: false, fog: false }));
  glow.scale.set(0.028, 0.028, 1); glow.visible = false; glow.renderOrder = 5; scene.add(glow);
  const shaft = new T.Mesh(shaftGeo, shaftMat); shaft.visible = false; shaft.renderOrder = 4; scene.add(shaft);
  const b = { m, glow, shaft, pos: new V3(), vel: new V3(), state: 'pool', age: 0, restT: 0, hitCd: 0, ground: false };
  balls.push(b); return b;
}
for (let i = 0; i < 20; i++) makeBall();
// the spare-ball basket on the homestead verandah
const STORE = { x: 2.6, z: -16.2, r: 2.4 };
const basket = (() => {
  const g = new T.Group(); g.position.set(STORE.x + 0.2, H(HOUSE.x, HOUSE.z) + HOUSE.fy, STORE.z - 0.4); scene.add(g);
  const wire = new T.MeshStandardMaterial({ color: col('#6d6a62'), wireframe: true });
  const bk = new T.Mesh(new T.CylinderGeometry(0.42, 0.34, 0.55, 12, 3, true), wire); bk.position.y = 0.28; g.add(bk);
  const fill = new T.Group(); g.add(fill);
  for (let i = 0; i < 26; i++) { const b = new T.Mesh(ballGeo, ballMat); const a = rnd() * TAU, r = Math.sqrt(rnd()) * 0.3; b.position.set(Math.cos(a) * r, 0.1 + (i / 26) * 0.5, Math.sin(a) * r); fill.add(b); }
  const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: false, fog: false }));
  glow.scale.set(0.045, 0.045, 1); glow.position.y = 1.1; g.add(glow);
  return { g, fill, glow };
})();

// ---------- sheep
const woolGeo = jitter(new T.IcosahedronGeometry(0.5, 2), 0.35, 11);
const woolMat = std('#ece3cf', { roughness: 1, flatShading: true });
const faceMat = std('#e9dcc8', { roughness: 0.9 });
const legMat = std('#d6c9b4');
const noseMat = std('#c99a8e');
const eyeMat = std('#151210', { roughness: 0.3 });
const sheep = [];
function makeSheep(x, z) {
  const g = new T.Group();
  const body = new T.Mesh(woolGeo, woolMat); body.scale.set(0.75, 0.68, 1.05); body.position.y = 0.72; body.castShadow = true; g.add(body);
  const head = new T.Group(); head.position.set(0, 0.86, 0.5); g.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(0.15, 10, 8), faceMat); skull.scale.set(0.85, 0.95, 1.3); skull.position.z = 0.1; skull.castShadow = true; head.add(skull);
  const poll = new T.Mesh(woolGeo, woolMat); poll.scale.setScalar(0.3); poll.position.set(0, 0.11, 0.02); head.add(poll);
  const nose = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), noseMat); nose.position.set(0, -0.04, 0.29); head.add(nose);
  for (const s of [-1, 1]) {
    const ear = new T.Mesh(new T.SphereGeometry(0.06, 6, 4), faceMat); ear.scale.set(1.6, 0.4, 0.8); ear.position.set(s * 0.15, 0.04, 0.02); ear.rotation.z = s * 0.4; head.add(ear);
    const eye = new T.Mesh(new T.SphereGeometry(0.022, 6, 4), eyeMat); eye.position.set(s * 0.1, 0.04, 0.17); head.add(eye);
  }
  const legs = [];
  for (const [lx, lz] of [[-0.18, 0.3], [0.18, 0.3], [-0.18, -0.32], [0.18, -0.32]]) {
    const lg = new T.Group(); lg.position.set(lx, 0.5, lz); g.add(lg);
    const l = new T.Mesh(new T.CylinderGeometry(0.045, 0.04, 0.5, 6), legMat); l.position.y = -0.25; l.castShadow = true; lg.add(l);
    legs.push(lg);
  }
  g.position.set(x, H(x, z), z);
  scene.add(g);
  const s = { g, head, legs, pos: new V3(x, 0, z), yaw: rr(0, TAU), tgt: new V3(x, 0, z), t: rr(0, 4), phase: 0, graze: 0, speed: 0, bleat: rr(5, 25) };
  sheep.push(s); return s;
}
function sheepTarget(s) { s.tgt.set(rr(PADDOCK.x0 + 2, PADDOCK.x1 - 2), 0, rr(PADDOCK.z0 + 2, PADDOCK.z1 - 2)); }
for (let i = 0; i < 16; i++) { const s = makeSheep(rr(PADDOCK.x0 + 3, PADDOCK.x1 - 3), rr(PADDOCK.z0 + 3, PADDOCK.z1 - 3)); sheepTarget(s); }

// ---------- cassowary
const CM = {
  neckLo: std('#3446b8', { roughness: 0.45, emissive: col('#0d1550'), emissiveIntensity: 0.6 }),
  neckHi: std('#2f9ee6', { roughness: 0.4, emissive: col('#0a2e58'), emissiveIntensity: 0.7 }),
  red: std('#d21d2b', { roughness: 0.5, emissive: col('#4a0509'), emissiveIntensity: 0.7 }),
  casque: std('#8f6a3a', { roughness: 0.45 }),
  beak: std('#2a2521', { roughness: 0.6 }),
  leg: std('#6a6650', { roughness: 0.85, flatShading: true }),
  claw: std('#191614', { roughness: 0.5 }),
  eye: std('#5a2a08', { roughness: 0.15 }),
  thigh: std('#1a1612', { roughness: 0.9, flatShading: true })
};
const plumageGeo = (() => {
  const L = [];
  const body = jitter(new T.IcosahedronGeometry(0.5, 2), 0.25, 5);
  L.push({ g: body, m: M4(new V3(0, 0, -0.05), null, new V3(0.72, 0.7, 1.02)) });
  for (let i = 0; i < 110; i++) {
    const a = rnd() * TAU, lat = rr(-1.1, 0.5);
    const c = Math.cos(lat), s = Math.sin(lat);
    const p = new V3(0.36 * c * Math.cos(a), 0.35 * s, -0.05 + 0.51 * c * Math.sin(a));
    const out = p.clone().normalize();
    const back = Math.sin(a) < -0.3 ? 1.6 : 1;
    const dir = out.multiplyScalar(0.35).add(new V3(0, -1, -0.55 * back)).normalize();
    const len = rr(0.25, 0.48) * back;
    const ctr = p.clone().addScaledVector(dir, len * 0.4);
    L.push({ g: new T.ConeGeometry(rr(0.03, 0.055), len, 4), m: M4(ctr, new T.Quaternion().setFromUnitVectors(UP, dir)) });
  }
  return merge(L);
})();
function makeCassowaryMesh() {
  const g = new T.Group();
  const plume = std('#17130f', { roughness: 0.82, flatShading: true, emissive: col('#ffffff'), emissiveIntensity: 0 });
  const bp = new T.Group(); bp.position.y = 1.05; g.add(bp);
  const body = new T.Mesh(plumageGeo, plume); body.castShadow = true; bp.add(body);
  const neck = new T.Group(); neck.position.set(0, 0.18, 0.36); neck.rotation.x = 0.3; bp.add(neck);
  const n1 = new T.Mesh(new T.CylinderGeometry(0.075, 0.12, 0.45, 10), CM.neckLo); n1.position.y = 0.2; n1.castShadow = true; neck.add(n1);
  const n2 = new T.Mesh(new T.CylinderGeometry(0.055, 0.075, 0.35, 10), CM.neckHi); n2.position.y = 0.58; n2.castShadow = true; neck.add(n2);
  const redGlow = CM.red.clone();
  for (const s of [-1, 1]) { const w = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), redGlow); w.scale.set(1, 2.6, 0.9); w.position.set(s * 0.04, 0.05, 0.1); w.rotation.x = 0.2; neck.add(w); }
  const nape = new T.Mesh(new T.SphereGeometry(0.06, 8, 6), redGlow); nape.scale.set(1, 2, 0.6); nape.position.set(0, 0.45, -0.05); neck.add(nape);
  const head = new T.Group(); head.position.y = 0.78; head.rotation.x = -0.45; neck.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(0.085, 12, 10), CM.neckHi); skull.scale.set(0.9, 1, 1.2); head.add(skull);
  const beak = new T.Mesh(new T.ConeGeometry(0.038, 0.17, 8), CM.beak); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.015, 0.15); head.add(beak);
  const casque = new T.Mesh(new T.SphereGeometry(1, 12, 10), CM.casque); casque.scale.set(0.035, 0.12, 0.1); casque.position.set(0, 0.1, 0.0); casque.rotation.x = -0.35; casque.castShadow = true; head.add(casque);
  for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.018, 8, 6), CM.eye); e.position.set(s * 0.068, 0.02, 0.05); head.add(e); }
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new T.Group(); hip.position.set(s * 0.17, -0.08, 0.03); bp.add(hip);
    const th = new T.Mesh(new T.CylinderGeometry(0.1, 0.07, 0.4, 8), CM.thigh); th.position.y = -0.18; th.castShadow = true; hip.add(th);
    const knee = new T.Group(); knee.position.y = -0.38; hip.add(knee);
    const sh = new T.Mesh(new T.CylinderGeometry(0.048, 0.04, 0.58, 7), CM.leg); sh.position.y = -0.29; sh.castShadow = true; knee.add(sh);
    const foot = new T.Group(); foot.position.y = -0.58; knee.add(foot);
    for (const a of [-0.45, 0, 0.45]) {
      const toe = new T.Mesh(new T.BoxGeometry(0.035, 0.03, 0.2), CM.leg); toe.position.set(Math.sin(a) * 0.09, 0, Math.cos(a) * 0.09); toe.rotation.y = a; foot.add(toe);
    }
    const claw = new T.Mesh(new T.ConeGeometry(0.018, 0.13, 6), CM.claw); claw.rotation.x = Math.PI / 2 + 0.3; claw.position.set(-s * 0.06, 0.01, 0.2); foot.add(claw);
    legs.push({ hip, knee, foot });
  }
  // dizzy stars and health pips
  const stars = new T.Group(); stars.position.set(0, 0.95, 0); neck.add(stars);
  for (let i = 0; i < 3; i++) { const st = new T.Sprite(new T.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false })); st.scale.setScalar(0.16); stars.add(st); }
  stars.visible = false;
  const pc = document.createElement('canvas'); pc.width = 128; pc.height = 24;
  const ptex = new T.CanvasTexture(pc); ptex.encoding = T.sRGBEncoding;
  const pips = new T.Sprite(new T.SpriteMaterial({ map: ptex, transparent: true, depthWrite: false, fog: false })); pips.scale.set(0.7, 0.13, 1); pips.position.y = 2.25; pips.visible = false; g.add(pips);
  return { g, bp, body, neck, head, legs, stars, pips, pc, ptex, plume, redGlow };
}
function drawPips(c) {
  const x = c.pc.getContext('2d'); x.clearRect(0, 0, 128, 24);
  const n = c.maxHp, w = 118 / n;
  x.lineWidth = 2; x.strokeStyle = 'rgba(0,0,0,.6)';
  for (let i = 0; i < n; i++) { x.fillStyle = i < c.hp ? '#fff3e0' : 'rgba(255,255,255,.25)'; x.beginPath(); x.rect(5 + i * w, 2, w - 6, 8); x.fill(); x.stroke(); }
  const a = clamp(c.ag || 0, 0, 1);
  x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(5, 13, 118, 8);
  x.fillStyle = a > 0.8 ? '#ff3b1f' : a > 0.5 ? '#ff8a2a' : '#f2c14a'; x.fillRect(5, 13, 118 * a, 8);
  c.ptex.needsUpdate = true;
}
// ---------- Blue, the Australian Shepherd
// A rigged, animated dog model (Quaternius's CC0 "Husky") repainted as a blue merle Aussie: merle coat
// with black patches, copper legs, white socks and chest, and a bobbed tail.
const dog = (() => {
  const gl = ASSETS.dog, model = gl.scene;
  // a touch lower and longer than the husky it started as, for a sturdier Aussie outline
  const g = new T.Group(); model.scale.set(0.284, 0.236, 0.296); g.add(model);
  model.traverse(o => {
    if (!o.isMesh) return;
    const pick = m => {
      const n = m.name;
      if (n === 'Material') return new T.MeshStandardMaterial({ color: col('#8d96a0'), skinning: true, noBlinds: true, pattern: 'merle', patScale: 7 });
      if (n === 'Material.001') return new T.MeshStandardMaterial({ color: col('#f1ece2'), skinning: true, noBlinds: true, pattern: 'merleLight', patScale: 7 });
      if (n === 'Material.003') return new T.MeshStandardMaterial({ color: col('#7fb6dd'), skinning: true, noBlinds: true, emissive: col('#1c4a6a'), emissiveIntensity: 0.4 });
      return new T.MeshStandardMaterial({ color: col('#141414'), skinning: true, noBlinds: true });
    };
    o.material = Array.isArray(o.material) ? o.material.map(pick) : pick(o.material);
    o.castShadow = true; o.frustumCulled = false;
  });
  const B = {}; model.traverse(o => { if (o.isBone) B[o.name] = o; });
  const mixer = new T.AnimationMixer(model), A = {};
  for (const c of gl.animations) { const a = mixer.clipAction(c); a.play(); a.setEffectiveWeight(0); A[c.name] = a; }
  const rest = Object.values(B).map(b => [b, b.quaternion.clone(), b.scale.clone()]);
  const zzz = new T.Sprite(new T.SpriteMaterial({ map: zzzTex, transparent: true, depthWrite: false })); zzz.scale.setScalar(0.5); zzz.position.set(0, 0.9, 0.3); zzz.visible = false; g.add(zzz);
  // the Aussie coat: a full ruff and white bib round the neck, feathering behind the front legs, fluffy
  // britches on the hind legs and a tuft on the bobbed tail. Each tuft rides on its bone, so it moves
  // with her and leaves the rig and the clips exactly as they were.
  {
    model.updateMatrixWorld(true);
    const furW = new T.MeshStandardMaterial({ color: col('#efe9dd'), skinning: false, noBlinds: true, flatShading: true });
    const furG = new T.MeshStandardMaterial({ color: col('#454c57'), noBlinds: true, flatShading: true });
    const furD = new T.MeshStandardMaterial({ color: col('#24262b'), noBlinds: true, flatShading: true });
    const furC = new T.MeshStandardMaterial({ color: col('#93471a'), noBlinds: true, flatShading: true });
    const blob = (r, seed) => jitter(new T.IcosahedronGeometry(r, 1), 0.35, seed);
    const tuft = (bone, mat, pts) => {
      const b = B[bone]; if (!b) return;
      for (const [x, y, z, r, sx, sy, sz] of pts) {
        const m = new T.Mesh(blob(r, Math.round(x * 97 + y * 53 + z * 31)), mat);
        m.position.set(x, y, z); m.scale.set(sx || 1, sy || 1, sz || 1); m.castShadow = true;
        g.add(m); m.updateMatrixWorld(true); b.attach(m);
      }
    };
    const nk = B.Neck1.getWorldPosition(new V3()), hd = B.Head.getWorldPosition(new V3());
    // ruff: grey merle over the top and sides of the neck, a white bib and collar underneath
    const ruffTop = [], ruffBib = [];
    for (let i = 0; i < 9; i++) { const a = -1.25 + i * 0.31; ruffTop.push([Math.sin(a) * 0.075, nk.y + 0.05 + Math.cos(a) * 0.04, nk.z + 0.01 + (i % 2) * 0.02, 0.05, 1, 1.1, 0.9]); }
    for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; ruffBib.push([Math.sin(a) * 0.065, nk.y - 0.05 - Math.cos(a) * 0.035 - (i % 2) * 0.02, nk.z + 0.05 - Math.abs(Math.sin(a)) * 0.03, 0.05, 1, 1.15, 0.9]); }
    ruffBib.push([0, nk.y - 0.11, nk.z + 0.02, 0.055, 1.2, 1.3, 0.9], [0, nk.y - 0.17, nk.z - 0.02, 0.05, 1.1, 1.2, 0.85]);
    tuft('Neck1', furG, ruffTop); tuft('Neck1', furW, ruffBib);
    tuft('Neck1', furD, [[0.06, nk.y + 0.07, nk.z - 0.03, 0.035], [-0.05, nk.y + 0.08, nk.z + 0.02, 0.03]]);
    // britches: soft fur on the back of each hind thigh
    for (const sd of ['L', 'R']) { const b = B['BackUpperLeg' + sd]; if (!b) continue; const p = b.getWorldPosition(new V3()), x = p.x * 1.05;
      tuft('BackUpperLeg' + sd, furG, [[x, p.y + 0.01, p.z - 0.055, 0.034, 0.8, 1.2, 0.9], [x, p.y - 0.04, p.z - 0.065, 0.03, 0.75, 1.3, 0.85]]); }
    // a fluffy stub where the tail was docked
    { const p = B.Tail1.getWorldPosition(new V3()); tuft('Tail1', furG, [[0, p.y + 0.01, p.z - 0.03, 0.045, 1, 1, 1.2]]); tuft('Tail1', furD, [[0.015, p.y + 0.03, p.z - 0.05, 0.028]]); }
    void hd;
  }
  scene.add(g);
  return { g, model, B, A, mixer, rest, head: B.Head, zzz, pos: new V3(-6, 0, -12), yaw: 0.6, vel: 0, state: 'wander', tgt: new V3(), t: 0, phase: 0, idleT: 0, lieT: 0, fatigue: 0, sleepT: 0, prey: null, bored: 0, sit: 0, barkT: 0, lastWhistle: -9 };
})();


// ---------- first-person arm
const arm = new T.Group(); camera.add(arm);
const flannel = canvasTex(64, 64, (g) => { g.fillStyle = '#8e2b22'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(20,10,10,.55)'; for (let i = 0; i < 64; i += 16) { g.fillRect(i, 0, 7, 64); g.fillRect(0, i, 64, 7); } g.fillStyle = 'rgba(255,220,180,.2)'; for (let i = 8; i < 64; i += 16) { g.fillRect(i + 2, 0, 1, 64); g.fillRect(0, i + 2, 64, 1); } }, [2, 2]);
const vm = o => { o.material.depthTest = false; o.renderOrder = 1000; o.frustumCulled = false; return o; };
const sleeve = vm(new T.Mesh(new T.CylinderGeometry(0.06, 0.075, 0.42, 10), new T.MeshStandardMaterial({ map: flannel, roughness: 1 })));
sleeve.rotation.x = Math.PI / 2 - 0.25; sleeve.position.set(0, -0.04, 0.2); arm.add(sleeve);
const hand = vm(new T.Mesh(new T.SphereGeometry(0.055, 10, 8), std('#d49a74', { roughness: 0.7 })));
hand.scale.set(1, 0.8, 1.3); hand.position.set(0, 0.01, -0.02); arm.add(hand);
const heldBall = vm(new T.Mesh(ballGeo, new T.MeshStandardMaterial({ map: ballTex, roughness: 0.95, emissive: col('#4a5a00'), emissiveIntensity: 0.3 })));
heldBall.position.set(-0.01, 0.06, -0.06); heldBall.renderOrder = 1001; arm.add(heldBall);
sleeve.renderOrder = 999;
arm.position.set(0.3, -0.27, -0.5);

const DOG_GAP = 1.85;   // Blue never comes nearer the farmer than this
// ---------- boomerangs (from level 2)
const boomGeo = (() => {
  const L = [], wood = col('#5e3518'), band = col('#1e0f07'), ochre = col('#c9772e');
  const sh = new T.Shape();
  // a classic bent boomerang outline, about 45 cm tip to tip
  sh.moveTo(-0.22, -0.02); sh.quadraticCurveTo(-0.12, 0.05, 0, 0.12); sh.quadraticCurveTo(0.12, 0.05, 0.22, -0.02);
  sh.quadraticCurveTo(0.24, -0.05, 0.2, -0.05); sh.quadraticCurveTo(0.1, 0.0, 0, 0.06); sh.quadraticCurveTo(-0.1, 0.0, -0.2, -0.05); sh.quadraticCurveTo(-0.24, -0.05, -0.22, -0.02);
  const g = new T.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 10 });
  g.rotateX(-Math.PI / 2); g.translate(0, 0, 0.02);
  L.push({ g, cv: (x, y, z, t) => (Math.abs(Math.abs(x) - 0.14) < 0.012 ? t.copy(band) : Math.abs(Math.abs(x) - 0.17) < 0.006 ? t.copy(ochre) : t.copy(wood).multiplyScalar(0.85 + 0.25 * hash(Math.round(x * 60), 1))) });
  return merge(L);
})();
const BOOM_S = 1.7;   // boomerangs are drawn 1.7x their old size so they read well in flight
const boomMat = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, emissive: col('#2a1004'), emissiveIntensity: 0.15 });
// a warm locator beam over a dropped boomerang, like the ones over dropped balls
const boomShaftMat = new T.MeshBasicMaterial({ color: col('#ffb24a'), transparent: true, opacity: 0.2, blending: T.AdditiveBlending, depthWrite: false, fog: false });
const boomShaftGeo = new T.CylinderGeometry(0.04, 0.12, 3.4, 8, 1, true); boomShaftGeo.translate(0, 1.7, 0);
const booms = [];
function makeBoom() {
  const g = new T.Group(); const m = new T.Mesh(boomGeo, boomMat); m.scale.setScalar(1.6 * BOOM_S); m.castShadow = true; g.add(m); g.visible = false; scene.add(g);
  const shaft = new T.Mesh(boomShaftGeo, boomShaftMat); shaft.visible = false; shaft.renderOrder = 4; scene.add(shaft);
  const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xffa040, transparent: true, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: false, fog: false }));
  glow.scale.set(0.04, 0.04, 1); glow.visible = false; glow.renderOrder = 5; scene.add(glow);
  const b = { g, m, glow, shaft, tgt: null, A: new V3(), C1: new V3(), state: 'pool', t: 0, D: 1, R: 20, W: 6, O: new V3(), f: new V3(), r: new V3(), pos: new V3(), prev: new V3(), vel: new V3(), age: 0, side: 1 };
  booms.push(b); return b;
}
const heldBoom = vm(new T.Mesh(boomGeo, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide })));
heldBoom.scale.setScalar(BOOM_S * 0.8);
heldBoom.renderOrder = 1001; heldBoom.rotation.set(1.2, 0.3, -0.4); heldBoom.position.set(-0.02, 0.06, -0.08); heldBoom.visible = false; arm.add(heldBoom);
