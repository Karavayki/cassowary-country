// ---------- wildlife out in the bush (never enemies): emus, wallabies and wombats, built from simple
// shapes the same way as the cassowaries, plus a small bush plane that crosses the sky now and then.
const wild = [];
const _wv = new V3();
function wildSpot(rMin, rMax) {
  for (let i = 0; i < 60; i++) {
    const a = rnd() * TAU, r = rr(rMin, rMax), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!farmClear(x, z, 4) && !blocked(x, z, 2)) return new V3(x, 0, z);
  }
  return new V3(rMin, 0, 0);
}
const wcol = (a, b, t) => col(a).lerp(col(b), t);
// --- emu: shaggy grey-brown plumage that hangs like a mop, long bluish neck, small dark head, no casque
const emuPlumeGeo = (() => {
  const L = [], c1 = col('#6f604e'), c2 = col('#9a8a72'), c3 = col('#4b4034');
  L.push({ g: jitter(new T.IcosahedronGeometry(0.5, 2), 0.2, 9), m: M4(new V3(0, 0, -0.05), null, new V3(0.62, 0.6, 0.95)), c: c3 });
  for (let i = 0; i < 150; i++) {
    const a = rnd() * TAU, lat = rr(-1.0, 0.7), cl = Math.cos(lat), sl = Math.sin(lat);
    const p = new V3(0.31 * cl * Math.cos(a), 0.3 * sl, -0.05 + 0.47 * cl * Math.sin(a));
    const dir = p.clone().normalize().multiplyScalar(0.25).add(new V3(0, -1, -0.25)).normalize();
    const len = rr(0.3, 0.55), ctr = p.clone().addScaledVector(dir, len * 0.4);
    const t = rnd(), cc = (t < 0.4 ? c1 : t < 0.75 ? c2 : c3).clone().multiplyScalar(rr(0.85, 1.15));
    L.push({ g: new T.ConeGeometry(rr(0.025, 0.045), len, 4), m: M4(ctr, new T.Quaternion().setFromUnitVectors(UP, dir)), c: cc });
  }
  return merge(L);
})();
const EM = {
  plume: std('#ffffff', { vertexColors: true, roughness: 0.9, flatShading: true }),
  neck: std('#6f7f98', { roughness: 0.6 }), neckFeather: std('#3f3830', { roughness: 0.9, flatShading: true }),
  head: std('#3a332c', { roughness: 0.8 }), beak: std('#2a2420', { roughness: 0.6 }), eye: std('#6a3a14', { roughness: 0.2 }),
  leg: std('#77705f', { roughness: 0.85, flatShading: true }), toes: std('#ffffff', { vertexColors: true, roughness: 0.85, flatShading: true }), neckTop: std('#ffffff', { vertexColors: true, roughness: 0.9, flatShading: true }), thigh: std('#5d5144', { roughness: 0.9, flatShading: true }),
};
// the upper neck with its tuft of dark feathers, and each foot's three toes, as one mesh apiece
const emuNeckGeo = (() => { const L = [], c = col('#3f3830');
  L.push({ g: new T.CylinderGeometry(0.045, 0.05, 0.36, 9), m: M4(new V3(0, 0.66, 0)), c });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; L.push({ g: new T.ConeGeometry(0.022, 0.12, 4), m: M4(new V3(Math.cos(a) * 0.05, 0.55 + (i % 3) * 0.1, Math.sin(a) * 0.05), new T.Quaternion().setFromEuler(new T.Euler(Math.PI, 0, Math.cos(a) * 0.4))), c }); }
  return merge(L); })();
const emuToesGeo = (() => { const c = col('#77705f'); return merge([-0.4, 0, 0.4].map(a => ({ g: new T.BoxGeometry(0.03, 0.025, 0.17), m: M4(new V3(Math.sin(a) * 0.08, 0, Math.cos(a) * 0.08), new T.Quaternion().setFromEuler(new T.Euler(0, a, 0))), c }))); })();
function makeEmu(x, z) {
  const g = new T.Group();
  const bp = new T.Group(); bp.position.y = 1.0; g.add(bp);
  const body = new T.Mesh(emuPlumeGeo, EM.plume); body.castShadow = true; bp.add(body);
  const neck = new T.Group(); neck.position.set(0, 0.16, 0.34); neck.rotation.x = 0.25; bp.add(neck);
  const n1 = new T.Mesh(new T.CylinderGeometry(0.05, 0.09, 0.5, 9), EM.neck); n1.position.y = 0.25; n1.castShadow = true; neck.add(n1);
  const n2 = new T.Mesh(emuNeckGeo, EM.neckTop); neck.add(n2);
  const head = new T.Group(); head.position.y = 0.86; head.rotation.x = -0.35; neck.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(0.07, 10, 8), EM.head); skull.scale.set(0.95, 0.95, 1.25); head.add(skull);
  const beak = new T.Mesh(new T.ConeGeometry(0.03, 0.12, 6), EM.beak); beak.scale.set(1.3, 1, 0.55); beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.012, 0.12); head.add(beak);
  for (const s of [-1, 1]) { const e = new T.Mesh(new T.SphereGeometry(0.016, 6, 5), EM.eye); e.position.set(s * 0.055, 0.015, 0.04); head.add(e); }
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new T.Group(); hip.position.set(s * 0.15, -0.1, 0.02); bp.add(hip);
    const th = new T.Mesh(new T.CylinderGeometry(0.085, 0.06, 0.36, 7), EM.thigh); th.position.y = -0.16; th.castShadow = true; hip.add(th);
    const knee = new T.Group(); knee.position.y = -0.34; hip.add(knee);
    const sh = new T.Mesh(new T.CylinderGeometry(0.04, 0.034, 0.56, 6), EM.leg); sh.position.y = -0.28; sh.castShadow = true; knee.add(sh);
    const foot = new T.Group(); foot.position.y = -0.56; knee.add(foot);
    foot.add(new T.Mesh(emuToesGeo, EM.toes));
    legs.push({ hip, knee, foot });
  }
  scene.add(g);
  return { kind: 'emu', g, bp, neck, head, legs, pos: new V3(x, H(x, z), z), yaw: rr(0, TAU), speed: 0, phase: rr(0, 6), t: rr(0, 5), state: 'graze', tgt: new V3(x, 0, z), peck: 0, fear: 0 };
}
// --- wallaby: grey-brown with a pale belly, big hind legs and feet, short arms, thick tail, tall ears
function makeWallaby(x, z) {
  const fur = std('#8a7460', { roughness: 0.9, flatShading: true }), pale = std('#cdbb9f', { roughness: 0.9 }), dark = std('#3a2e24', { roughness: 0.8 });
  const g = new T.Group();
  const bp = new T.Group(); bp.position.y = 0.42; g.add(bp);       // pivot at the hips
  const body = new T.Mesh(jitter(new T.SphereGeometry(0.2, 10, 8), 0.06, 3), fur); body.scale.set(0.95, 1.55, 1.0); body.position.set(0, 0.2, 0.03); body.castShadow = true; bp.add(body);
  const belly = new T.Mesh(new T.SphereGeometry(0.15, 8, 6), pale); belly.scale.set(0.9, 1.6, 0.7); belly.position.set(0, 0.16, 0.12); bp.add(belly);
  const neck = new T.Group(); neck.position.set(0, 0.48, 0.05); bp.add(neck);
  const head = new T.Group(); head.position.set(0, 0.06, 0.02); neck.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(0.075, 9, 7), fur); skull.scale.set(0.9, 0.95, 1.2); head.add(skull);
  const snout = new T.Mesh(new T.ConeGeometry(0.05, 0.13, 7), fur); snout.rotation.x = Math.PI / 2; snout.position.set(0, -0.02, 0.11); head.add(snout);
  const nose = new T.Mesh(new T.SphereGeometry(0.02, 6, 5), dark); nose.position.set(0, -0.015, 0.175); head.add(nose);
  const ears = [];
  for (const s of [-1, 1]) {
    const e = new T.Mesh(new T.ConeGeometry(0.032, 0.14, 5), fur); e.scale.set(1, 1, 0.45); e.position.set(s * 0.045, 0.1, -0.03); e.rotation.z = -s * 0.18; head.add(e); ears.push(e);
    const ey = new T.Mesh(new T.SphereGeometry(0.014, 6, 5), dark); ey.position.set(s * 0.05, 0.02, 0.06); head.add(ey);
  }
  const arms = [];
  for (const s of [-1, 1]) { const a = new T.Group(); a.position.set(s * 0.09, 0.36, 0.13); bp.add(a); const m = new T.Mesh(new T.CylinderGeometry(0.022, 0.018, 0.18, 5), fur); m.position.y = -0.09; a.add(m); a.rotation.x = -0.5; arms.push(a); }
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new T.Group(); hip.position.set(s * 0.11, 0.08, -0.02); bp.add(hip);
    const th = new T.Mesh(new T.SphereGeometry(0.1, 8, 6), fur); th.scale.set(0.8, 1.5, 1.2); th.position.set(0, -0.06, 0.02); th.castShadow = true; hip.add(th);
    const knee = new T.Group(); knee.position.set(0, -0.18, 0.08); hip.add(knee);
    const sh = new T.Mesh(new T.CylinderGeometry(0.035, 0.028, 0.26, 6), fur); sh.position.y = -0.13; sh.castShadow = true; knee.add(sh);
    const ankle = new T.Group(); ankle.position.y = -0.26; knee.add(ankle);
    const foot = new T.Mesh(new T.BoxGeometry(0.055, 0.035, 0.26), dark); foot.position.set(0, -0.01, 0.1); foot.castShadow = true; ankle.add(foot);
    legs.push({ hip, knee, ankle });
  }
  const tail = new T.Group(); tail.position.set(0, 0.05, -0.12); bp.add(tail);
  const t1 = new T.Mesh(new T.CylinderGeometry(0.035, 0.07, 0.6, 7), fur); t1.rotation.x = Math.PI / 2; t1.position.z = -0.3; t1.castShadow = true; tail.add(t1);
  scene.add(g);
  return { kind: 'wallaby', g, bp, neck, head, ears, arms, legs, tail, pos: new V3(x, H(x, z), z), yaw: rr(0, TAU), speed: 0, hop: 0, t: rr(0, 5), state: 'graze', tgt: new V3(x, 0, z), fear: 0, twitch: 0 };
}
// --- wombat: a low, round, solid barrel on short legs, blunt head with small round ears
function makeWombat(x, z) {
  const fur = std('#6b5d4d', { roughness: 0.95, flatShading: true }), dark = std('#2a231d', { roughness: 0.8 });
  const g = new T.Group();
  const bp = new T.Group(); bp.position.y = 0.3; g.add(bp);
  const body = new T.Mesh(jitter(new T.SphereGeometry(0.3, 12, 9), 0.05, 7), fur); body.scale.set(1.05, 0.85, 1.45); body.castShadow = true; bp.add(body);
  const head = new T.Group(); head.position.set(0, 0.0, 0.42); bp.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), fur); skull.scale.set(1.1, 0.85, 1.0); head.add(skull);
  const nose = new T.Mesh(new T.BoxGeometry(0.13, 0.08, 0.06), dark); nose.position.set(0, -0.03, 0.15); head.add(nose);
  for (const s of [-1, 1]) {
    const e = new T.Mesh(new T.SphereGeometry(0.04, 6, 5), fur); e.scale.set(1, 1, 0.4); e.position.set(s * 0.1, 0.11, -0.02); head.add(e);
    const ey = new T.Mesh(new T.SphereGeometry(0.014, 6, 5), dark); ey.position.set(s * 0.08, 0.03, 0.12); head.add(ey);
  }
  const legs = [];
  for (const [lx, lz] of [[-0.2, 0.25], [0.2, 0.25], [-0.2, -0.25], [0.2, -0.25]]) {
    const lg = new T.Group(); lg.position.set(lx, -0.12, lz); bp.add(lg);
    const m = new T.Mesh(new T.CylinderGeometry(0.06, 0.055, 0.2, 6), fur); m.position.y = -0.08; m.castShadow = true; lg.add(m);
    const p = new T.Mesh(new T.SphereGeometry(0.06, 6, 5), dark); p.scale.set(1, 0.5, 1.3); p.position.set(0, -0.18, 0.02); lg.add(p);
    legs.push(lg);
  }
  scene.add(g);
  return { kind: 'wombat', g, bp, head, legs, pos: new V3(x, H(x, z), z), yaw: rr(0, TAU), speed: 0, phase: rr(0, 6), t: rr(0, 5), state: 'graze', tgt: new V3(x, 0, z), fear: 0 };
}
// --- pigs: pink and round, mostly asleep on their sides, now and then trotting somewhere else
function makePig(x, z) {
  const skin = std('#e6a49a', { roughness: 0.8 }), dark = std('#5a2f2a', { roughness: 0.7 }), spot = std('#8a5a4a', { roughness: 0.9 });
  const g = new T.Group();
  const bp = new T.Group(); bp.position.y = 0.36; g.add(bp);
  const body = new T.Mesh(new T.SphereGeometry(0.3, 12, 9), skin); body.scale.set(0.95, 0.85, 1.45); body.castShadow = true; bp.add(body);
  if (rnd() < 0.5) { const sp = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), spot); sp.scale.set(1, 0.6, 1.3); sp.position.set(0.18, 0.13, -0.1); bp.add(sp); }
  const head = new T.Group(); head.position.set(0, 0.05, 0.42); bp.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(0.17, 10, 8), skin); skull.scale.set(1, 0.95, 0.95); head.add(skull);
  const snout = new T.Mesh(new T.CylinderGeometry(0.075, 0.085, 0.1, 10), skin); snout.rotation.x = Math.PI / 2; snout.position.set(0, -0.03, 0.17); head.add(snout);
  for (const s of [-1, 1]) {
    const n = new T.Mesh(new T.SphereGeometry(0.016, 6, 4), dark); n.position.set(s * 0.028, -0.03, 0.223); head.add(n);
    const e = new T.Mesh(new T.ConeGeometry(0.07, 0.14, 4), skin); e.scale.set(1, 1, 0.35); e.position.set(s * 0.1, 0.13, 0.02); e.rotation.set(0.9, 0, -s * 0.5); head.add(e);
    const ey = new T.Mesh(new T.SphereGeometry(0.014, 6, 4), dark); ey.position.set(s * 0.07, 0.05, 0.13); head.add(ey);
  }
  const tail = new T.Mesh(new T.TorusGeometry(0.04, 0.012, 5, 10, Math.PI * 1.6), skin); tail.position.set(0, 0.12, -0.44); tail.rotation.y = Math.PI / 2; bp.add(tail);
  const legs = [];
  for (const [lx, lz] of [[-0.15, 0.26], [0.15, 0.26], [-0.15, -0.26], [0.15, -0.26]]) {
    const lg = new T.Group(); lg.position.set(lx, -0.16, lz); bp.add(lg);
    const m = new T.Mesh(new T.CylinderGeometry(0.045, 0.04, 0.2, 6), skin); m.position.y = -0.09; m.castShadow = true; lg.add(m);
    const h = new T.Mesh(new T.CylinderGeometry(0.042, 0.045, 0.04, 6), dark); h.position.y = -0.19; lg.add(h);
    legs.push(lg);
  }
  const zz = new T.Sprite(new T.SpriteMaterial({ map: zzzTex, transparent: true, depthWrite: false })); zz.scale.setScalar(0.35); zz.position.set(0, 0.75, 0.2); g.add(zz);
  scene.add(g);
  return { kind: 'pig', g, bp, head, tail, legs, zz, pos: new V3(x, H(x, z), z), yaw: rr(0, TAU), speed: 0, phase: rr(0, 6), t: rr(0, 30), state: 'sleep', tgt: new V3(x, 0, z), fear: 0, sleepK: 1, oinkT: 0, home: new V3(0, 0, 0) };
}
const pigs = [];
{
  let tries = 0;
  while (pigs.length < 9 && tries < 400) {
    tries++;
    const a = rnd() * TAU, r = rr(12, 85), x = Math.cos(a) * r, z = Math.sin(a) * r - 6;
    if (blocked(x, z, 2) || Math.hypot(x, z - 8) < 6 || pigs.some(p => Math.hypot(p.pos.x - x, p.pos.z - z) < 14)) continue;
    if (x > PADDOCK.x0 - 1 && x < PADDOCK.x1 + 1 && z > PADDOCK.z0 - 1 && z < PADDOCK.z1 + 1) continue;
    const pg = makePig(x, z); pigs.push(pg); wild.push(pg);
  }
}
function oink(x, z, startled) {
  const g = vol(x, z, 0.35); if (g < 0.01 || !A.ctx) return;
  const pn = panOf(x, z), f = rr(150, 210);
  if (sample(startled ? 'pigwake' : 'pig', g * (startled ? 2.4 : 2.5), pn)) return;
  for (let i = 0; i < 2; i++) { tone({ f: f * (i ? 0.85 : 1), f2: f * 0.7, type: 'sawtooth', t: 0.13, g, delay: i * 0.17, pan: pn }); noise({ t: 0.1, f: 600, q: 3, g: g * 0.6, delay: i * 0.17, pan: pn }); }
}
function wakePig(pg) {
  if (pg.state === 'sleep') { pg.state = 'graze'; pg.t = 0; }
  pg.fear = 1.8; if (pg.oinkT <= 0) { oink(pg.pos.x, pg.pos.z, true); pg.oinkT = 1.2; }
}
// anything bumping into a pig wakes it: the farmer, Blue, sheep, cassowaries, the other wildlife, balls and boomerangs
function pigBumps(dt) {
  for (const pg of pigs) {
    pg.oinkT -= dt;
    const near = (x, z, r) => (pg.pos.x - x) ** 2 + (pg.pos.z - z) ** 2 < r * r;
    let hit = near(P.pos.x, P.pos.z, 0.95) || near(dog.pos.x, dog.pos.z, 0.9);
    for (const s of sheep) if (near(s.pos.x, s.pos.z, 0.9)) hit = true;
    for (const c of cass) if (near(c.pos.x, c.pos.z, 0.9)) hit = true;
    for (const w of wild) if (w !== pg && near(w.pos.x, w.pos.z, 0.8)) hit = true;
    for (const b of balls) if (b.state !== 'pool' && b.pos.y < pg.pos.y + 0.9 && near(b.pos.x, b.pos.z, 0.55) && (b.state !== 'rest' || b.age < 0.5)) hit = true;
    for (const b of booms) if (b.state !== 'pool' && b.pos.y < pg.pos.y + 1.0 && near(b.pos.x, b.pos.z, 0.7)) hit = true;
    if (hit) wakePig(pg);
    // keep bodies apart so nothing passes through a pig
    const push = (o, r) => { const dx = o.x - pg.pos.x, dz = o.z - pg.pos.z, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { o.x = pg.pos.x + dx / d * r; o.z = pg.pos.z + dz / d * r; } };
    push(P.pos, 0.8); push(dog.pos, 0.75);
  }
}
function animPig(a, dt) {
  // asleep most of the time; awake ones potter about, then lie down again
  if (a.state !== 'sleep' && a.fear <= 0 && a.state !== 'move' && a.t > rr(6, 12)) { a.state = 'sleep'; a.t = 0; }
  const asleep = a.state === 'sleep';
  a.sleepK = lerp(a.sleepK, asleep ? 1 : 0, Math.min(1, dt * 2.5));
  const k = clamp(a.speed / 1.5, 0, 2);
  a.phase += dt * (2 + a.speed * 7);
  a.legs.forEach((lg, i) => { const ph = a.phase + ((i === 0 || i === 3) ? 0 : Math.PI); lg.rotation.x = Math.sin(ph) * 0.5 * Math.min(1, k) * (1 - a.sleepK); lg.rotation.z = a.sleepK * (i % 2 ? -0.5 : 0.5) * 0; });
  const breathe = Math.sin(G.time * 1.7 + a.phase) * 0.012;
  a.bp.rotation.z = a.sleepK * 1.35 + Math.sin(a.phase) * 0.04 * Math.min(1, k);
  a.bp.position.y = lerp(0.36, 0.26, a.sleepK) + Math.abs(Math.sin(a.phase)) * 0.02 * Math.min(1, k) + breathe * a.sleepK;
  a.head.rotation.x = lerp(a.head.rotation.x, a.state === 'graze' && a.speed < 0.15 && !asleep ? 0.45 + Math.sin(a.t * 4) * 0.08 : 0, Math.min(1, dt * 4));
  a.tail.rotation.z = Math.sin(G.time * 6 + a.phase) * 0.4 * (1 - a.sleepK);
  a.zz.visible = asleep && a.sleepK > 0.8; a.zz.position.y = 0.6 + Math.sin(G.time * 1.5 + a.phase) * 0.05;
  if (!asleep && rnd() < dt * 0.15 && a.oinkT <= 0) { oink(a.pos.x, a.pos.z); a.oinkT = 2; }
  a.pos.y = H(a.pos.x, a.pos.z);
  a.g.position.copy(a.pos); a.g.rotation.y = a.yaw;
}

// mobs placed out past the paddocks: one of each kind (two wombats) within sight of the verandah,
// just beyond the sheep paddock, the rest scattered through the bush
function nearHouse(rMin, rMax) {
  for (let i = 0; i < 80; i++) {
    const a = rr(-0.9, 1.6), r = rr(rMin, rMax), x = HOUSE.x + Math.sin(a) * r, z = HOUSE.z + Math.cos(a) * r;   // the side the verandah faces
    if (!farmClear(x, z, 5) && !blocked(x, z, 2)) return new V3(x, 0, z);
  }
  return wildSpot(45, 70);
}
const LOW_WILD = typeof MOBILE !== 'undefined' && MOBILE;
{
  const emuMobs = LOW_WILD ? 3 : 5, wallabyMobs = LOW_WILD ? 4 : 8, wombats = LOW_WILD ? 5 : 8;
  for (let m = 0; m < emuMobs; m++) { const c = m === 0 ? nearHouse(38, 58) : wildSpot(55, 140); const n = Math.floor(rr(3, 6)); for (let i = 0; i < n; i++) { const e = makeEmu(c.x + rr(-6, 6), c.z + rr(-6, 6)); e.home = c; wild.push(e); } }
  for (let m = 0; m < wallabyMobs; m++) { const c = m === 0 ? nearHouse(34, 52) : wildSpot(50, 135); const n = Math.floor(rr(2, 5)); for (let i = 0; i < n; i++) { const w = makeWallaby(c.x + rr(-5, 5), c.z + rr(-5, 5)); w.home = c; wild.push(w); } }
  for (let m = 0; m < wombats; m++) { const c = m < 2 ? nearHouse(30, 55) : wildSpot(45, 125); const w = makeWombat(c.x, c.z); w.home = c; wild.push(w); }
}
// --- flying foxes: big fruit bats (about a metre across the wings) that come out as the light goes.
// A small mob makes a slow, low pass over the farmer every so often at twilight, at night and before
// dawn, with deep unhurried wingbeats, now and then a short glide, and a squabbling chatter.
const BAT = {
  body: std('#2b211c', { roughness: 0.9 }), collar: std('#8c4c24', { roughness: 0.9 }),
  wing: std('#3a2b24', { roughness: 0.8, side: T.DoubleSide }), eye: std('#120c08', { roughness: 0.3 }),
};
const batWingGeo = (inner) => {
  // a membrane with a scalloped trailing edge between the finger bones
  const sh = new T.Shape(), L = inner ? 0.26 : 0.32;
  if (inner) { sh.moveTo(0, 0.05); sh.lineTo(L, 0.06); sh.lineTo(L, -0.12); sh.quadraticCurveTo(L * 0.7, -0.08, L * 0.55, -0.16); sh.quadraticCurveTo(L * 0.3, -0.1, 0, -0.14); }
  else { sh.moveTo(0, 0.06); sh.lineTo(L * 0.55, 0.05); sh.lineTo(L, -0.02); sh.quadraticCurveTo(L * 0.8, -0.05, L * 0.75, -0.13); sh.quadraticCurveTo(L * 0.55, -0.07, L * 0.42, -0.17); sh.quadraticCurveTo(L * 0.22, -0.09, 0, -0.12); }
  const g = new T.ShapeGeometry(sh, 6); g.rotateX(-Math.PI / 2); return g;     // lies flat, span along +x, chord along z
};
const BWG = { inner: batWingGeo(true), outer: batWingGeo(false) };
function makeBat() {
  const g = new T.Group(); g.scale.setScalar(1.25);
  const body = new T.Mesh(new T.SphereGeometry(0.075, 8, 6), BAT.body); body.scale.set(1, 0.85, 2.3); g.add(body);
  const collar = new T.Mesh(new T.SphereGeometry(0.07, 8, 6), BAT.collar); collar.scale.set(1.05, 0.95, 0.9); collar.position.z = 0.13; g.add(collar);
  const head = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), BAT.body); head.scale.set(0.9, 0.9, 1.4); head.position.set(0, 0.01, 0.2); g.add(head);
  for (const s of [-1, 1]) { const e = new T.Mesh(new T.ConeGeometry(0.014, 0.04, 4), BAT.body); e.position.set(s * 0.025, 0.05, 0.19); g.add(e); }
  const wings = [];
  for (const s of [-1, 1]) {
    const sh = new T.Group(); sh.position.set(s * 0.05, 0.01, 0.07); g.add(sh);
    const inner = new T.Mesh(BWG.inner, BAT.wing); inner.scale.x = s; sh.add(inner);
    const el = new T.Group(); el.position.x = s * 0.26; sh.add(el);
    const outer = new T.Mesh(BWG.outer, BAT.wing); outer.scale.x = s; el.add(outer);
    wings.push({ s, sh, el });
  }
  g.visible = false; scene.add(g);
  return { g, wings, ph: rr(0, TAU), rate: rr(1.6, 2.1), off: new V3(), glide: 0, bob: rr(0, TAU) };
}
const bats = { list: Array.from({ length: 7 }, makeBat), on: false, wait: rr(8, 16), t: 0, dur: 0, a: new V3(), b: new V3(), h: 7, chatT: 0 };
function batChatter(x, z) {
  const g = vol(x, z, 0.09); if (g < 0.01 || !A.ctx) return; const pn = panOf(x, z);
  if (sample('bats', g * 5.2, pn, { jitter: 0.05 })) return;
  for (let i = 0; i < 4; i++) tone({ f: rr(1500, 2600), f2: rr(900, 1500), type: 'square', t: 0.05, g: g * rr(0.5, 1), delay: i * rr(0.05, 0.11), pan: pn });
}
function updateBats(dt) {
  const dark = Math.max(ENV.night, ENV.dusk * 0.9);
  const B = bats;
  if (!B.on) {
    B.wait -= dt;
    if (B.wait <= 0 && dark > 0.35 && (G.state === 'play' || G.state === 'menu')) {
      // a straight line that passes almost over the farmer's head
      const ang = rr(0, TAU), side = rr(-5, 5), dx = Math.cos(ang), dz = Math.sin(ang);
      const cx = P.pos.x - dz * side, cz = P.pos.z + dx * side;
      B.a.set(cx - dx * 70, 0, cz - dz * 70); B.b.set(cx + dx * 70, 0, cz + dz * 70);
      B.h = rr(5, 9); B.speed = rr(7, 9); B.dur = 140 / B.speed; B.t = 0; B.on = true; B.n = Math.floor(rr(4, 8));
      B.list.forEach((bt, i) => { bt.off.set(rr(-4, 4), rr(-1.2, 1.2), -i * rr(2, 3.5) + rr(-1, 1)); bt.g.visible = i < B.n; });
    } else if (dark <= 0.35) B.wait = Math.max(B.wait, 4);
    return;
  }
  B.t += dt;
  const k = B.t / B.dur, dir = _wv.subVectors(B.b, B.a).normalize(), yaw = Math.atan2(dir.x, dir.z);
  B.chatT -= dt;
  for (let i = 0; i < B.n; i++) {
    const bt = B.list[i];
    const kk = clamp(k + bt.off.z / 140, -0.2, 1.2);
    const x = lerp(B.a.x, B.b.x, kk) + Math.cos(yaw) * bt.off.x, z = lerp(B.a.z, B.b.z, kk) - Math.sin(yaw) * bt.off.x;
    bt.bob += dt * 1.3;
    const y = Math.max(0, H(x, z)) + B.h + bt.off.y + Math.sin(bt.bob) * 0.5;
    bt.g.position.set(x, y, z); bt.g.rotation.set(0, yaw, Math.sin(bt.bob * 0.7) * 0.15);
    // deep wingbeats with the hand lagging the arm; now and then a short glide with wings held out
    bt.glide = Math.max(0, bt.glide - dt); if (bt.glide <= 0 && rnd() < dt * 0.15) bt.glide = rr(0.6, 1.2);
    bt.ph += dt * bt.rate * TAU * (bt.glide > 0 ? 0.15 : 1);
    const amp = bt.glide > 0 ? 0.12 : 0.75;
    for (const wg of bt.wings) { wg.sh.rotation.z = wg.s * (Math.sin(bt.ph) * amp + 0.08); wg.el.rotation.z = wg.s * (Math.sin(bt.ph - 0.9) * amp * 0.7 - 0.05); }
  }
  if (B.chatT <= 0) { B.chatT = rr(0.6, 1.6); const b0 = B.list[0].g.position; batChatter(b0.x, b0.z); }
  if (k > 1.25) { B.on = false; B.list.forEach(bt => { bt.g.visible = false; }); B.wait = rr(14, 30); }
}

function wildTarget(a, range) { const h = a.home; for (let i = 0; i < 8; i++) { const x = h.x + rr(-range, range), z = h.z + rr(-range, range); if (!blocked(x, z, 1) && !farmClear(x, z, 3)) { a.tgt.set(x, 0, z); return; } } a.tgt.set(h.x, 0, h.z); }
function updateWildlife(dt) {
  for (const a of wild) {
    a.t += dt;
    const dP = Math.hypot(a.pos.x - P.pos.x, a.pos.z - P.pos.z);
    if (a.kind === 'pig') {
      a.fear = Math.max(0, a.fear - dt);
      if (a.state === 'sleep') { a.speed = lerp(a.speed, 0, Math.min(1, dt * 4)); animPig(a, dt); continue; }
      if (a.state !== 'move' && a.t > 2 && rnd() < dt * 0.4) { const r = Math.hypot(a.pos.x, a.pos.z); const ang = Math.atan2(a.pos.z, a.pos.x) + rr(-0.6, 0.6), nr = clamp(r + rr(-15, 15), 12, 90); a.tgt.set(Math.cos(ang) * nr, 0, Math.sin(ang) * nr); a.state = 'move'; a.t = 0; }
      const d = Math.hypot(a.tgt.x - a.pos.x, a.tgt.z - a.pos.z);
      if (a.state === 'move' && (d < 0.8 || a.t > 25)) { a.state = 'graze'; a.t = 0; }
      const want = a.fear > 0 ? 2.2 : a.state === 'move' ? 1.1 : 0;
      if (a.fear > 0 && dP < 4) { const ax = a.pos.x - P.pos.x, az = a.pos.z - P.pos.z, l = Math.hypot(ax, az) || 1; a.tgt.set(a.pos.x + ax / l * 6, 0, a.pos.z + az / l * 6); }
      a.speed = lerp(a.speed, want, Math.min(1, dt * 3));
      if (a.speed > 0.05) { const ty = Math.atan2(a.tgt.x - a.pos.x, a.tgt.z - a.pos.z); a.yaw += angDiff(a.yaw, ty) * Math.min(1, dt * 3); a.pos.x += Math.sin(a.yaw) * a.speed * dt; a.pos.z += Math.cos(a.yaw) * a.speed * dt; pushOut(a.pos, 0.4, 'bird'); }
      animPig(a, dt); continue;
    }
    const scare = a.kind === 'wombat' ? 7 : a.kind === 'emu' ? 13 : 15;
    if (dP < scare && G.state === 'play') { a.fear = a.kind === 'wombat' ? 2.5 : 4; }
    a.fear = Math.max(0, a.fear - dt);
    // where to go
    let want = 0;
    if (a.fear > 0) {
      const ax = a.pos.x - P.pos.x, az = a.pos.z - P.pos.z, l = Math.hypot(ax, az) || 1;
      a.tgt.set(a.pos.x + ax / l * 12, 0, a.pos.z + az / l * 12);
      want = a.kind === 'emu' ? 8.5 : a.kind === 'wallaby' ? 7 : 2.6;
      a.state = 'move';
    } else {
      const d = Math.hypot(a.tgt.x - a.pos.x, a.tgt.z - a.pos.z);
      if (a.state === 'graze' || a.state === 'alert') {
        const owl = a.kind === 'wombat' ? ENV.dusk * 0.5 + ENV.night : 0;   // wombats come out more as the light goes
        if (a.t > (a.kind === 'wombat' ? 5 - 3 * owl : 4) + rr(0, 0.02) * 400) { wildTarget(a, a.kind === 'wombat' ? 16 + 14 * owl : 14); a.state = 'move'; a.t = 0; }
      } else if (d < 0.8) { a.state = rnd() < 0.3 ? 'alert' : 'graze'; a.t = 0; }
      if (a.state === 'move') want = a.kind === 'emu' ? 1.3 : a.kind === 'wallaby' ? 2.6 : 0.8 + 0.5 * (ENV.dusk * 0.5 + ENV.night);
    }
    a.speed = lerp(a.speed, want, Math.min(1, dt * (a.kind === 'wallaby' ? 2.5 : 3)));
    if (a.speed > 0.05) {
      const ty = Math.atan2(a.tgt.x - a.pos.x, a.tgt.z - a.pos.z);
      a.yaw += angDiff(a.yaw, ty) * Math.min(1, dt * 3);
      // a wallaby only travels while it's in the air
      const go = a.kind === 'wallaby' ? (Math.sin(a.hop * Math.PI) > 0.05 ? 1.6 : 0.15) : 1;
      a.pos.x += Math.sin(a.yaw) * a.speed * go * dt; a.pos.z += Math.cos(a.yaw) * a.speed * go * dt;
      pushOut(a.pos, a.kind === 'wombat' ? 0.4 : 0.35, 'bird');
      const r = Math.hypot(a.pos.x, a.pos.z); if (r > 175) { a.pos.x *= 175 / r; a.pos.z *= 175 / r; }
    }
    // far-off animals are not drawn (nearer still on Low graphics), so more of them cost little
    a.g.visible = dP < (qLevel === 'low' ? 55 : qLevel === 'medium' ? 75 : 95);
    if (!a.g.visible) { a.g.position.copy(a.pos); continue; }
    if (a.kind === 'emu') animEmu(a, dt); else if (a.kind === 'wallaby') animWallaby(a, dt); else animWombat(a, dt);
  }
  pigBumps(dt);
  updatePlane(dt);
  updateBats(dt);
}
function animEmu(a, dt) {
  const k = clamp(a.speed / 6, 0, 1.3);
  a.phase += dt * (2.2 + a.speed * 1.6);
  for (let i = 0; i < 2; i++) {
    const ph = a.phase + i * Math.PI, L = a.legs[i];
    L.hip.rotation.x = Math.sin(ph) * (0.25 + 0.35 * k) * Math.min(1, a.speed * 2);
    L.knee.rotation.x = Math.max(0, Math.cos(ph)) * (0.6 + 0.4 * k) * Math.min(1, a.speed * 2);
    L.foot.rotation.x = -L.hip.rotation.x - L.knee.rotation.x * 0.5;
  }
  // walking emus bob the head; grazing ones dip the neck to peck
  let neckX = 0.25 + Math.sin(a.phase * 2) * 0.1 * Math.min(1, a.speed);
  if (a.state === 'graze' && a.speed < 0.2) neckX = 1.4 + Math.max(0, Math.sin(a.t * 2.4)) * 0.35;
  if (a.state === 'alert') neckX = 0.05;
  a.neck.rotation.x = lerp(a.neck.rotation.x, neckX, Math.min(1, dt * 5));
  a.head.rotation.x = -0.35 - (a.neck.rotation.x - 0.25) * 0.6;
  a.bp.rotation.x = lerp(a.bp.rotation.x, a.fear > 0 ? 0.25 : 0.05, Math.min(1, dt * 4));
  a.bp.position.y = 1.0 + Math.abs(Math.sin(a.phase)) * 0.05 * k;
  a.pos.y = H(a.pos.x, a.pos.z);
  a.g.position.copy(a.pos); a.g.rotation.y = a.yaw;
}
function animWallaby(a, dt) {
  // one hop: crouch, push off with both feet together, fly with legs back and tail up, land and fold
  const moving = a.speed > 0.15;
  if (moving || a.hop > 0.02) a.hop = (a.hop + dt * (1.6 + a.speed * 0.32)) % 1; else a.hop = 0;
  const p = a.hop, air = moving ? Math.max(0, Math.sin(p * Math.PI)) : 0;
  const fold = moving ? 1 - air : 0.55;                   // legs folded on the ground, open in the air
  const lift = air * (0.18 + a.speed * 0.05);
  const graze = a.state === 'graze' && !moving ? 1 : 0;
  for (const L of a.legs) {
    L.hip.rotation.x = lerp(L.hip.rotation.x, moving ? -0.6 * fold + 0.5 * air : -0.7, Math.min(1, dt * 14));
    L.knee.rotation.x = lerp(L.knee.rotation.x, moving ? 1.2 * fold + 0.2 : 1.3, Math.min(1, dt * 14));
    L.ankle.rotation.x = lerp(L.ankle.rotation.x, moving ? -0.6 * fold + 0.6 * air : -0.55, Math.min(1, dt * 14));
  }
  // upright when alert, leaning forward to graze, flatter in a fast hop
  const lean = moving ? 0.55 + 0.15 * air : graze ? 0.95 : a.state === 'alert' ? -0.05 : 0.3;
  a.bp.rotation.x = lerp(a.bp.rotation.x, lean, Math.min(1, dt * 6));
  a.bp.position.y = 0.42 - 0.08 * fold * (moving ? 1 : 0) + lift - graze * 0.06;
  a.tail.rotation.x = lerp(a.tail.rotation.x, moving ? 0.2 - 0.45 * air : 0.55 - a.bp.rotation.x * 0.5, Math.min(1, dt * 10));
  a.arms.forEach(ar => { ar.rotation.x = lerp(ar.rotation.x, graze ? -1.2 : -0.5, Math.min(1, dt * 6)); });
  a.neck.rotation.x = lerp(a.neck.rotation.x, graze ? 0.6 : moving ? -0.35 : -0.6 * (a.state === 'alert' ? 1 : 0.5), Math.min(1, dt * 5));
  if (rnd() < dt * 0.8) a.twitch = 0.3;
  a.twitch = Math.max(0, a.twitch - dt);
  a.ears.forEach((e, i) => { e.rotation.x = (i ? 1 : -1) * Math.sin(a.twitch * 20) * 0.25; });
  a.pos.y = H(a.pos.x, a.pos.z);
  a.g.position.copy(a.pos); a.g.rotation.y = a.yaw;
}
function animWombat(a, dt) {
  const k = clamp(a.speed / 1.2, 0, 2);
  a.phase += dt * (1.5 + a.speed * 5);
  a.legs.forEach((lg, i) => {
    const ph = a.phase + ((i === 0 || i === 3) ? 0 : Math.PI);
    lg.rotation.x = Math.sin(ph) * 0.45 * Math.min(1, k);
  });
  a.bp.rotation.z = Math.sin(a.phase) * 0.07 * Math.min(1, k);          // the waddle
  a.bp.position.y = 0.3 + Math.abs(Math.sin(a.phase)) * 0.02 * Math.min(1, k);
  const graze = a.state === 'graze' && a.speed < 0.15;
  a.head.rotation.x = lerp(a.head.rotation.x, graze ? 0.45 + Math.sin(a.t * 3) * 0.05 : 0.05, Math.min(1, dt * 4));
  a.pos.y = H(a.pos.x, a.pos.z);
  a.g.position.copy(a.pos); a.g.rotation.y = a.yaw;
}

// ---------- the bush plane: a little high-wing single-engine plane drones across the sky now and then
const plane = (() => {
  const g = new T.Group();
  const white = std('#f2efe6', { noBlinds: true }), red = std('#b8322a', { noBlinds: true }), dark = std('#2b2c30', { noBlinds: true });
  const fus = new T.Mesh(new T.CylinderGeometry(0.5, 0.25, 6.2, 10), white); fus.rotation.x = Math.PI / 2; g.add(fus);
  const nose = new T.Mesh(new T.CylinderGeometry(0.42, 0.5, 0.8, 10), red); nose.rotation.x = Math.PI / 2; nose.position.z = 3.4; g.add(nose);
  const stripe = new T.Mesh(new T.CylinderGeometry(0.505, 0.4, 2.2, 10, 1, true), red); stripe.rotation.x = Math.PI / 2; stripe.position.set(0, 0, -0.4); g.add(stripe);
  const wing = new T.Mesh(new T.BoxGeometry(10.5, 0.12, 1.5), white); wing.position.set(0, 0.62, 0.7); g.add(wing);
  for (const s of [-1, 1]) { const tip = new T.Mesh(new T.BoxGeometry(0.4, 0.13, 1.5), red); tip.position.set(s * 5.2, 0.62, 0.7); g.add(tip); const strut = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 2.1), dark); strut.position.set(s * 1.4, -0.05, 0.8); strut.rotation.z = s * 1.0; g.add(strut); }
  const fin = new T.Mesh(new T.BoxGeometry(0.1, 1.3, 1.1), red); fin.position.set(0, 0.6, -2.9); g.add(fin);
  const stab = new T.Mesh(new T.BoxGeometry(3.4, 0.08, 0.9), white); stab.position.set(0, 0.1, -2.9); g.add(stab);
  const cab = new T.Mesh(new T.BoxGeometry(0.9, 0.55, 1.4), std('#5d7d96', { noBlinds: true, emissive: col('#1a2a3a'), emissiveIntensity: 0.3 })); cab.position.set(0, 0.35, 1.3); g.add(cab);
  for (const s of [-1, 1]) { const wh = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.12, 10), dark); wh.rotation.z = Math.PI / 2; wh.position.set(s * 0.8, -0.95, 1.4); g.add(wh); const leg = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1.0), dark); leg.position.set(s * 0.5, -0.5, 1.4); leg.rotation.z = s * 0.6; g.add(leg); }
  const prop = new T.Mesh(new T.CircleGeometry(1.05, 20), new T.MeshBasicMaterial({ color: 0x222222, transparent: true, opacity: 0.25, side: T.DoubleSide, depthWrite: false })); prop.position.z = 3.82; g.add(prop);
  // navigation lights for the night: red on the left wing tip, green on the right, a white strobe
  const lm = c => new T.Mesh(new T.SphereGeometry(0.16, 8, 6), new T.MeshBasicMaterial({ color: c }));
  const navL = lm(0xff3020), navR = lm(0x30ff60), strobe = lm(0xffffff);
  navL.position.set(5.45, 0.62, 0.7); navR.position.set(-5.45, 0.62, 0.7); strobe.position.set(0, 1.3, -3.3); g.add(navL, navR, strobe);
  g.scale.setScalar(1.0); g.visible = false; scene.add(g);
  return { g, prop, navL, navR, strobe, on: false, wait: rr(50, 90), pos: new V3(), dir: new V3(), speed: 38, audio: null };
})();
function updatePlane(dt) {
  const p = plane;
  if (!p.on) {
    p.wait -= dt;
    if (p.wait <= 0 && (G.state === 'play' || G.state === 'menu')) {
      const a = rr(0, TAU), off = rr(-120, 120);
      p.dir.set(Math.cos(a), 0, Math.sin(a));
      p.pos.set(-p.dir.x * 520 - p.dir.z * off, rr(85, 140), -p.dir.z * 520 + p.dir.x * off);
      p.on = true; p.g.visible = true; p.g.rotation.set(0, Math.atan2(p.dir.x, p.dir.z), 0);
      planeSoundStart();
    }
    return;
  }
  p.pos.addScaledVector(p.dir, p.speed * dt);
  p.g.position.copy(p.pos);
  p.g.rotation.z = Math.sin(G.time * 0.6) * 0.05;
  p.prop.rotation.z += dt * 60;
  const blink = (G.time % 1.2) < 0.08;
  p.strobe.visible = blink; p.navL.visible = p.navR.visible = ENV.night + ENV.dusk > 0.2;
  planeSoundUpdate();
  if (p.pos.dot(p.dir) > 540) { p.on = false; p.g.visible = false; p.wait = rr(110, 200); planeSoundStop(); }
}
// engine drone: two detuned saws through a low-pass, with a propeller beat; louder and higher as it comes
// toward you, lower as it goes away
function planeSoundStart() {
  const C = A.ctx; if (!C || plane.audio) return;
  const o1 = C.createOscillator(), o2 = C.createOscillator(), lp = C.createBiquadFilter(), gn = C.createGain(), trem = C.createOscillator(), tg = C.createGain(), tgain = C.createGain();
  o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = 74; o2.frequency.value = 37.4;
  lp.type = 'lowpass'; lp.frequency.value = 520; lp.Q.value = 0.8;
  trem.frequency.value = 23; tg.gain.value = 0.35; trem.connect(tg); tgain.gain.value = 0.65; tg.connect(tgain.gain);
  gn.gain.value = 0.0001;
  o1.connect(lp); o2.connect(lp); lp.connect(tgain); tgain.connect(gn);
  let out = gn; if (C.createStereoPanner) { const pn = C.createStereoPanner(); gn.connect(pn); out = pn; plane.pan = pn; }
  out.connect(A.master);
  o1.start(); o2.start(); trem.start();
  plane.audio = { o1, o2, trem, gn, lp };
}
function planeSoundUpdate() {
  const au = plane.audio, C = A.ctx; if (!au || !C) return;
  const p = plane, dx = p.pos.x - P.pos.x, dy = p.pos.y - P.pos.y, dz = p.pos.z - P.pos.z, d = Math.hypot(dx, dy, dz);
  const radial = -(dx * p.dir.x + dz * p.dir.z) / (d || 1) * p.speed;          // + when coming closer
  const dop = 1 + radial / 343, now = C.currentTime;
  au.o1.frequency.setTargetAtTime(74 * dop, now, 0.1); au.o2.frequency.setTargetAtTime(37.4 * dop, now, 0.1);
  au.gn.gain.setTargetAtTime(Math.min(0.16, 22 / (d + 40)) * 0.55, now, 0.2);
  au.lp.frequency.setTargetAtTime(380 + 600 * clamp(1 - d / 450, 0, 1), now, 0.2);
  if (p.pan) p.pan.pan.setTargetAtTime(panOf(p.pos.x, p.pos.z), now, 0.2);
}
function planeSoundStop() {
  const au = plane.audio, C = A.ctx; plane.audio = null; if (!au || !C) return;
  const now = C.currentTime; au.gn.gain.setTargetAtTime(0.0001, now, 0.3);
  for (const o of [au.o1, au.o2, au.trem]) o.stop(now + 1.5);
}
