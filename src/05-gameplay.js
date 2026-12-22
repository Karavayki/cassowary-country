
// ---------- audio (all synthesised)
const A = { ctx: null };
function audioInit() {
  if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume().catch(() => {}); return; }
  try {
    const C = new (window.AudioContext || window.webkitAudioContext)();
    A.ctx = C; A.master = C.createGain(); A.master.gain.value = 0.8; A.master.connect(C.destination);
    const len = C.sampleRate * 2, buf = C.createBuffer(1, len, C.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    A.noise = buf;
    const src = C.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
    const wg = C.createGain(); wg.gain.value = 0.05;
    const lfo = C.createOscillator(); lfo.frequency.value = 0.09; const lg = C.createGain(); lg.gain.value = 160; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    src.connect(lp); lp.connect(wg); wg.connect(A.master); src.start();
  } catch (e) { A.ctx = null; }
}
function tone({ f = 440, f2, type = 'sine', t = 0.2, g = 0.2, delay = 0, vib = 0, pan = 0 }) {
  const C = A.ctx; if (!C) return;
  const now = C.currentTime + delay;
  const o = C.createOscillator(), gn = C.createGain();
  o.type = type; o.frequency.setValueAtTime(f, now);
  if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(f2, 1), now + t);
  if (vib) { const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = 7; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(now); l.stop(now + t + 0.05); }
  gn.gain.setValueAtTime(0.0001, now); gn.gain.exponentialRampToValueAtTime(g, now + 0.012); gn.gain.exponentialRampToValueAtTime(0.0001, now + t);
  let out = gn;
  if (pan && C.createStereoPanner) { const p = C.createStereoPanner(); p.pan.value = pan; gn.connect(p); out = p; }
  o.connect(gn); out.connect(A.master); o.start(now); o.stop(now + t + 0.05);
}
function noise({ t = 0.2, g = 0.2, f = 1000, f2, type = 'bandpass', q = 1, delay = 0, pan = 0 }) {
  const C = A.ctx; if (!C) return;
  const now = C.currentTime + delay;
  const s = C.createBufferSource(); s.buffer = A.noise;
  const fl = C.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, now);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, now + t);
  const gn = C.createGain(); gn.gain.setValueAtTime(0.0001, now); gn.gain.exponentialRampToValueAtTime(g, now + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, now + t);
  s.connect(fl); fl.connect(gn);
  let out = gn;
  if (pan && C.createStereoPanner) { const p = C.createStereoPanner(); p.pan.value = pan; gn.connect(p); out = p; }
  out.connect(A.master); s.start(now, Math.random()); s.stop(now + t + 0.05);
}
function panOf(x, z) { const dx = x - P.pos.x, dz = z - P.pos.z; const rx = Math.cos(P.yaw) * dx - Math.sin(P.yaw) * dz; return clamp(rx / (Math.hypot(dx, dz) + 1), -0.9, 0.9); }
function vol(x, z, base) { return base / (1 + Math.hypot(x - P.pos.x, z - P.pos.z) * 0.06); }
const sfx = {
  throw: k => noise({ t: 0.22, f: 500, f2: 2600, q: 0.7, g: 0.18 + k * 0.15 }),
  bounce: (v, x, z) => { const g = Math.min(0.22, v * 0.03) * vol(x, z, 1.6); if (g < 0.005) return; tone({ f: 150 + v * 12, f2: 80, type: 'triangle', t: 0.07, g, pan: panOf(x, z) }); },
  thock: (x, z) => noise({ t: 0.05, f: 1800, q: 2, g: vol(x, z, 0.15), pan: panOf(x, z) }),
  hit: (x, z) => { tone({ f: 140, f2: 55, type: 'triangle', t: 0.18, g: 0.35, pan: panOf(x, z) }); noise({ t: 0.12, f: 700, q: 1, g: 0.25, pan: panOf(x, z) }); },
  bonk: (x, z) => { tone({ f: 640, f2: 300, t: 0.22, g: 0.25, pan: panOf(x, z) }); tone({ f: 960, f2: 450, t: 0.16, g: 0.12, delay: 0.03, pan: panOf(x, z) }); },
  pickup: () => { tone({ f: 880, t: 0.08, g: 0.15 }); tone({ f: 1320, t: 0.12, g: 0.13, delay: 0.06 }); },
  boom: (x, z) => { const g = vol(x, z, 0.6); tone({ f: 62, f2: 40, t: 1.1, g, vib: 4, pan: panOf(x, z) }); tone({ f: 124, f2: 80, t: 0.8, g: g * 0.3, pan: panOf(x, z) }); },
  hiss: (x, z) => noise({ t: 0.45, f: 3500, type: 'highpass', q: 0.5, g: vol(x, z, 0.4), pan: panOf(x, z) }),
  thud: () => { tone({ f: 90, f2: 30, type: 'sine', t: 0.5, g: 0.6 }); noise({ t: 0.25, f: 300, q: 0.8, g: 0.5 }); },
  empty: () => tone({ f: 220, f2: 180, type: 'square', t: 0.06, g: 0.05 }),
  bleat: (x, z) => { const g = vol(x, z, 0.14); if (g < 0.01) return; tone({ f: rr(300, 380), type: 'sawtooth', t: 0.5, g, vib: 18, pan: panOf(x, z) }); },
  chirp: () => { const f = rr(1800, 3200), p = rr(-0.8, 0.8); for (let i = 0; i < 3; i++) tone({ f: f * rr(0.9, 1.2), f2: f * rr(0.6, 1.4), t: 0.08, g: 0.03, delay: i * 0.1, pan: p }); },
  magpie: () => { const p = rr(-0.8, 0.8), b = rr(600, 900); [1, 1.5, 1.25, 2, 1.68, 1.5].forEach((m, i) => tone({ f: b * m, f2: b * m * rr(0.95, 1.1), t: 0.18, g: 0.035, delay: i * 0.13, pan: p })); },
  whistle: () => { tone({ f: 1800, f2: 2600, t: 0.22, g: 0.16 }); tone({ f: 2600, f2: 1700, t: 0.3, g: 0.16, delay: 0.25 }); },
  bark: (x, z) => { for (let i = 0; i < 2; i++) { tone({ f: 420, f2: 260, type: 'sawtooth', t: 0.09, g: vol(x, z, 0.2), delay: i * 0.18, pan: panOf(x, z) }); noise({ t: 0.08, f: 900, q: 1.5, g: vol(x, z, 0.12), delay: i * 0.18, pan: panOf(x, z) }); } },
  wave: () => [523, 659, 784].forEach((f, i) => tone({ f, t: 0.25, g: 0.12, delay: i * 0.12, type: 'triangle' })),
  clear: () => [784, 988, 1175, 1568].forEach((f, i) => tone({ f, t: 0.3, g: 0.1, delay: i * 0.1, type: 'triangle' }))
};

// ---------- game state
const G = { weapon: 'ball', boomCarry: 0, boomTier: 0, state: 'menu', locked: false, noLock: false, score: 0, wave: 1, levelT: 0, spawnT: 0, carry: 20, store: 300, off: 0, best: 0, charging: false, chargeT: 0, throwAnim: 0, dieT: 0, time: 0, ambT: 3 };
const P = { pos: new V3(0, 0, 8), vel: new V3(), yaw: 0, pitch: 0, vy: 0, ground: true, bob: 0, roll: 0 };
const cass = [];
const keys = {};
const touch = { mx: 0, my: 0 };

function heldCount() { return G.carry; }
const pipsEl = $('pips');
pipsEl.innerHTML = Array.from({ length: 20 }, () => '<i class="on"></i>').join('');
let lastHeld = -1;
function hudBalls() {
  const n = heldCount(); const key = n + G.store * 100 + G.boomCarry * 100000 + G.boomTier * 1e7 + (G.weapon === 'boom' ? 1e9 : 0); if (key === lastHeld) return; lastHeld = key;
  $('bcount').innerHTML = n + '<small> / 20</small>';
  $('store').textContent = G.store > 0 ? G.store + ' spares at the house' : 'No spares left at the house';
  basket.fill.visible = G.store > 0;
  $('bwrap').classList.toggle('sel', G.weapon === 'ball');
  $('boombox').style.display = G.boomTier ? 'block' : 'none';
  $('boombox').classList.toggle('sel', G.weapon === 'boom');
  if (G.boomTier) { const st = boomStats(G.boomTier); $('bmn').textContent = G.boomCarry; $('bmi').textContent = `boomerang${G.boomCarry === 1 ? '' : 's'}, ${st.R} m reach, ${st.dmg} hit${st.dmg > 1 ? 's' : ''} each`; }
  heldBall.visible = G.weapon === 'ball' && n > 0; heldBoom.visible = G.weapon === 'boom' && G.boomCarry > 0;
  [...pipsEl.children].forEach((e, i) => e.classList.toggle('on', i < n));
}
function toast(text, color = '#fff3e0') {
  const d = document.createElement('div'); d.textContent = text; d.style.color = color;
  $('toasts').appendChild(d); setTimeout(() => d.remove(), 1000);
}
let bannerTimer = 0;
function banner(t, s, dur = 2.6) { $('bt').textContent = t; $('bs').textContent = s; $('banner').style.opacity = 1; bannerTimer = dur; }
function addScore(n) { G.score += n; $('hscore').textContent = G.score; }

// ---------- throwing
function startCharge() {
  if (G.weapon === 'boom') { if (G.boomCarry > 0) { G.charging = true; G.chargeT = 0; } else { sfx.empty(); toast('No boomerang in hand. Fetch it, or press Q for balls', '#ffb35a'); } return; }
  if (heldCount() === 0) { sfx.empty(); toast(G.store > 0 ? 'Out of balls. Fetch them, or restock at the house' : 'Out of balls. Go fetch!', '#d9f23f'); return; }
  G.charging = true; G.chargeT = 0;
}
const _f = new V3(), _r = new V3();
function release() {
  if (!G.charging) return;
  G.charging = false;
  if (G.weapon === 'boom') { throwBoom(clamp(G.chargeT / 0.85, 0, 1)); return; }
  if (G.carry <= 0) return;
  const b = balls.find(x => x.state === 'pool') || makeBall();
  G.carry--;
  const k = clamp(G.chargeT / 0.85, 0, 1);
  const sp = 13 + 23 * k;
  const aim = aimPoint(14 + 34 * k);
  launchFrom(b.pos);
  // solve a simple ballistic arc so the ball comes down on the crosshair
  const d = _r.subVectors(aim, b.pos), dist = d.length();
  const Tt = Math.max(0.12, dist / sp);
  b.vel.copy(d).multiplyScalar(1 / Tt); b.vel.y += 0.5 * 13 * Tt;
  b.vel.x += P.vel.x * 0.3; b.vel.z += P.vel.z * 0.3;
  b.state = 'fly'; b.age = 0; b.restT = 0; b.hitCd = 0; b.ground = false;
  b.m.visible = true; b.m.position.copy(b.pos);
  G.throwAnim = 1;
  sfx.throw(k);
  hudBalls();
}

// ---------- cassowaries
// They come out of the bush in a steady stream, spread themselves evenly over the farm,
// and whoever ends up closest to you gets more and more worked up until it charges.
const FARM_R = 60;
function spawnCass() {
  const a = rnd() * TAU, r = rr(95, 112);
  let x = Math.cos(a) * r, z = Math.sin(a) * r;
  for (let i = 0; i < 10 && blocked(x, z, 2); i++) x += 3;
  const mesh = makeCassowaryMesh();
  const hp = 2 + Math.floor((G.wave - 1) / 3);
  const c = Object.assign(mesh, {
    pos: new V3(x, H(x, z), z), yaw: Math.atan2(-x, -z), speed: 0, state: 'roam', t: 0, hp, maxHp: hp, stun: 0, phase: rr(0, 6),
    flash: 0, pipT: 0, kb: new V3(), boomT: rr(3, 9), ag: 0, agShown: -1, peck: 0, scareT: 0, headW: new V3(), bodyW: new V3(), alive: true, wx: rr(-1, 1), wz: rr(-1, 1)
  });
  scene.add(c.g);
  cass.push(c);
  drawPips(c);
  sfx.boom(x, z);
}
function kickPlayer(c) {
  if (G.state !== 'play') return;
  G.state = 'dying'; G.dieT = 0; G.killer = c;
  sfx.thud();
  $('vig').style.opacity = 1;
  G.charging = false;
}
function driveOff(c, byDog) {
  if (c.state === 'flee') return;
  c.state = 'flee'; c.t = 0; c.hp = 0; c.stun = 0; c.stars.visible = false; c.ag = 0;
  G.off++;
  addScore(100);
  toast(byDog ? 'Blue saw it off! +100' : 'Shooed off! +100', '#ffcf7a');
  sfx.boom(c.pos.x, c.pos.z);
}
const _s = new V3();
function spacing(c) {
  // push away from every other bird, stay inside the farm, drift slowly
  _s.set(0, 0, 0);
  for (const o of cass) {
    if (o === c || o.state === 'flee') continue;
    const dx = c.pos.x - o.pos.x, dz = c.pos.z - o.pos.z, d = Math.hypot(dx, dz) || 0.01;
    if (d < 70) { const k = (70 - d) / 70; _s.x += dx / d * k * k * 2.2; _s.z += dz / d * k * k * 2.2; }
  }
  const r = Math.hypot(c.pos.x, c.pos.z) || 0.01;
  const inward = r * 0.012 + (r > FARM_R ? (r - FARM_R) * 0.12 : 0);
  _s.x -= c.pos.x / r * inward; _s.z -= c.pos.z / r * inward;
  _s.x += c.wx * 0.15; _s.z += c.wz * 0.15;
  return _s;
}
function updateCass(c, dt) {
  c.t += dt;
  const dx = P.pos.x - c.pos.x, dz = P.pos.z - c.pos.z, dist = Math.hypot(dx, dz);
  const toP = Math.atan2(dx, dz);
  const dogD = Math.hypot(dog.pos.x - c.pos.x, dog.pos.z - c.pos.z);
  let want = c.speed, face = c.yaw, turn = 3.0;
  const playing = G.state === 'play';
  if (rnd() < dt * 0.1) { c.wx = rr(-1, 1); c.wz = rr(-1, 1); }
  // aggression: rises the closer you are, faster for the nearest birds and at higher levels
  if (c.state !== 'flee' && c.state !== 'scared' && c.state !== 'stunned' && playing) {
    const near = c.rank < 3 ? 1.6 : 1;
    if (dist < 32) c.ag += dt * 0.055 * (1 + 0.15 * (G.wave - 1)) * near * Math.pow(1 - dist / 32, 0.7) * (1 + 1.5 * sstep(14, 4, dist));
    else c.ag -= dt * 0.03;
    c.ag = clamp(c.ag, 0, 1.2);
  }
  // fear of Blue
  if (c.hp <= 0 && c.state !== 'stunned' && c.state !== 'flee') driveOff(c);
  if (c.state !== 'flee' && c.state !== 'scared' && c.state !== 'stunned' && dogD < 6.5 && dog.state !== 'sleep') { c.state = 'scared'; c.t = 0; c.scareT = 0; sfx.hiss(c.pos.x, c.pos.z); }
  switch (c.state) {
    case 'roam': {
      const v = spacing(c), m = Math.hypot(v.x, v.z);
      if (m > 0.25) { face = Math.atan2(v.x, v.z); want = clamp(m * 1.4, 0.6, 3.0); c.peck = 0; }
      else { want = 0; c.peck += dt; }
      if (playing && c.ag > 0.5) { c.state = 'stalk'; c.t = 0; sfx.boom(c.pos.x, c.pos.z); }
      break;
    }
    case 'stalk': {
      face = toP; want = 1.2 + c.ag * 2.6;
      if (c.ag >= 1 || (dist < 7 && c.ag > 0.8)) { c.state = 'charge'; c.t = 0; sfx.hiss(c.pos.x, c.pos.z); }
      if (!playing || c.ag < 0.35) { c.state = 'roam'; c.t = 0; }
      break;
    }
    case 'charge': {
      face = toP; want = Math.min(7.0 + G.wave * 0.35, 10.5); turn = 2.0;
      if (dist < 2.3) { c.state = 'windup'; c.t = 0; sfx.hiss(c.pos.x, c.pos.z); }
      if (c.t > 6 || !playing) { c.state = 'stalk'; c.t = 0; c.ag = 0.7; }
      break;
    }
    case 'windup': {
      face = toP; want = 0; turn = 4;
      if (c.t > 0.45) { c.state = 'kick'; c.t = 0; c.speed = 4.5; }
      break;
    }
    case 'kick': {
      want = 0;
      if (c.t < 0.12) {
        const ang = Math.abs(angDiff(c.yaw, toP));
        if (dist < 2.55 && ang < 1.1 && Math.abs(P.pos.y - c.pos.y) < 1.6 && !G.god) kickPlayer(c);
      }
      if (c.t > 0.25) { c.state = 'recover'; c.t = 0; }
      break;
    }
    case 'recover': { want = 0.6; face = toP; if (c.t > 0.9) { c.ag = 0.75; c.state = 'stalk'; c.t = 0; } break; }
    case 'stunned': {
      want = 0; c.stun -= dt;
      if (c.stun <= 0) { c.stars.visible = false; if (c.hp <= 0) driveOff(c); else { c.state = c.ag > 0.5 ? 'stalk' : 'roam'; c.t = 0; } }
      break;
    }
    case 'scared': {
      face = Math.atan2(c.pos.x - dog.pos.x, c.pos.z - dog.pos.z); want = 8.5; turn = 5;
      c.scareT += dt; c.ag = Math.max(0, c.ag - dt * 0.3);
      if (dogD < 2.2 || (c.scareT > 3.5 && dog.prey === c)) driveOff(c, true);
      else if (dogD > 14) { c.state = 'roam'; c.t = 0; }
      break;
    }
    case 'flee': {
      face = Math.atan2(c.pos.x, c.pos.z); want = 9;
      if (Math.hypot(c.pos.x, c.pos.z) > 150) { c.alive = false; }
      break;
    }
  }
  // steer
  const d = angDiff(c.yaw, face);
  c.yaw += clamp(d, -turn * dt, turn * dt);
  c.speed = lerp(c.speed, want, Math.min(1, dt * (c.state === 'kick' ? 1 : 3)));
  c.pos.x += Math.sin(c.yaw) * c.speed * dt + c.kb.x * dt;
  c.pos.z += Math.cos(c.yaw) * c.speed * dt + c.kb.z * dt;
  c.kb.multiplyScalar(Math.max(0, 1 - 5 * dt));
  if (c.state !== 'flee') pushOut(c.pos, 0.45, 'bird');
  for (const o of cass) if (o !== c) { const ox = c.pos.x - o.pos.x, oz = c.pos.z - o.pos.z, dd = Math.hypot(ox, oz); if (dd < 1.2 && dd > 0.01) { c.pos.x += ox / dd * (1.2 - dd) * 0.5; c.pos.z += oz / dd * (1.2 - dd) * 0.5; } }
  // they step around sheep and Blue, never into them
  for (const s of sheep) { const ox = c.pos.x - s.pos.x, oz = c.pos.z - s.pos.z, dd = Math.hypot(ox, oz); if (dd < 1.3 && dd > 0.01) { c.pos.x += ox / dd * (1.3 - dd); c.pos.z += oz / dd * (1.3 - dd); } }
  { const dx = c.pos.x - P.pos.x, dz = c.pos.z - P.pos.z, dd = Math.hypot(dx, dz); if (dd < 0.85 && dd > 1e-4 && c.state !== 'flee') { c.pos.x = P.pos.x + dx / dd * 0.85; c.pos.z = P.pos.z + dz / dd * 0.85; } }
  c.pos.y = H(c.pos.x, c.pos.z);
  c.boomT -= dt; if (c.boomT < 0) { c.boomT = rr(6, 14); if (c.state !== 'flee') sfx.boom(c.pos.x, c.pos.z); }
  // aggression meter above the head
  const show = c.state !== 'flee' && (c.ag > 0.3 || c.pipT > 0);
  const agq = Math.round(c.ag * 20);
  if (show && agq !== c.agShown) { c.agShown = agq; drawPips(c); }
  animateCass(c, dt);
}
function animateCass(c, dt) {
  const k = clamp(c.speed / 7, 0, 1.4);
  c.phase += dt * (2 + c.speed * 1.5);
  const s = Math.sin(c.phase);
  let lean = c.state === 'charge' || c.state === 'flee' || c.state === 'scared' ? 0.28 : 0.05;
  let crouch = 0, neckX = 0.3 + Math.sin(c.phase * 2) * 0.08 * k;
  const L = c.legs;
  for (let i = 0; i < 2; i++) {
    const ph = c.phase + i * Math.PI;
    L[i].hip.rotation.x = Math.sin(ph) * 0.55 * k;
    L[i].knee.rotation.x = Math.max(0, Math.cos(ph)) * 0.9 * k;
    L[i].foot.rotation.x = -L[i].hip.rotation.x - L[i].knee.rotation.x * 0.5;
  }
  c.bp.rotation.z = 0;
  if (c.state === 'windup') {
    lean = -0.28; crouch = 0.12; neckX = 0.05;
    const tt = clamp(c.t / 0.45, 0, 1);
    L[1].hip.rotation.x = -1.25 * tt; L[1].knee.rotation.x = 1.6 * tt; L[1].foot.rotation.x = -0.5 * tt;
    L[0].hip.rotation.x = 0.2; L[0].knee.rotation.x = 0.5;
    c.bp.rotation.z = Math.sin(c.t * 40) * 0.03;
  } else if (c.state === 'kick') {
    lean = -0.18; L[1].hip.rotation.x = -1.45; L[1].knee.rotation.x = 0.1; L[1].foot.rotation.x = 0.4; neckX = 0.1;
  } else if (c.state === 'stunned') {
    c.bp.rotation.z = Math.sin(c.t * 9) * 0.16; neckX = 0.9 + Math.sin(c.t * 6) * 0.15; crouch = 0.08;
    c.stars.rotation.y += dt * 5;
    c.stars.children.forEach((st, i) => { const a = i / 3 * TAU + c.t * 4; st.position.set(Math.cos(a) * 0.25, Math.sin(c.t * 7 + i) * 0.04, Math.sin(a) * 0.25); });
  }
  c.bp.rotation.x = lerp(c.bp.rotation.x, lean, Math.min(1, dt * 8));
  c.bp.position.y = 1.05 - crouch + Math.abs(s) * 0.05 * k;
  c.neck.rotation.x = lerp(c.neck.rotation.x, neckX, Math.min(1, dt * 8));
  c.head.rotation.y = c.state === 'roam' ? Math.sin(c.t * 0.9) * 0.4 : 0;
  if (c.state === 'roam' && c.peck > 0) neckX = 0.3 + Math.max(0, Math.sin(c.peck * 2.2)) * 1.1;
  if (c.state === 'stalk') { neckX = 0.05 + Math.sin(c.t * 3) * 0.05; lean = 0.15; }
  c.g.position.copy(c.pos);
  c.g.rotation.y = c.yaw;
  // hit flash and pips
  c.flash = Math.max(0, c.flash - dt * 4);
  c.plume.emissiveIntensity = c.flash * 0.8;
  c.pipT -= dt; c.pips.visible = c.state !== 'flee' && (c.pipT > 0 || c.ag > 0.3);
  const agl = clamp(c.ag, 0, 1);
  c.body.scale.setScalar(1 + agl * 0.12);
  CM.neckHi.emissiveIntensity = 0.7;
  c.redGlow.emissiveIntensity = 0.7 + agl * 2.2 + (c.state === 'windup' ? Math.sin(c.t * 40) * 1.5 + 1.5 : 0);
  c.g.updateMatrixWorld();
  c.head.getWorldPosition(c.headW);
  c.body.getWorldPosition(c.bodyW);
}
function hitCass(c, b, head, extra = 0) {
  if (c.state === 'flee') return;
  const dmg = (head ? 2 : 1) + extra;
  c.hp = Math.max(0, c.hp - dmg);
  c.flash = 1; c.pipT = 3; drawPips(c);
  c.state = 'stunned'; c.t = 0; c.stun = head ? 1.9 : 1.2; c.stars.visible = true; c.ag = Math.max(0, c.ag - 0.3);
  c.kb.set(b.vel.x, 0, b.vel.z).normalize().multiplyScalar(head ? 4 : 5);
  c.speed = 0;
  addScore(head ? 25 : 10);
  if (extra) { sfx.bonk(c.pos.x, c.pos.z); toast('Boomerang! +' + (head ? 25 : 10), '#ffb35a'); }
  else if (head) { sfx.bonk(c.pos.x, c.pos.z); toast('Bonk! +25', '#d9f23f'); } else { sfx.hit(c.pos.x, c.pos.z); toast('+10'); }
}

// ---------- balls
const _v = new V3();
function updateBall(b, dt) {
  b.age += dt; b.hitCd -= dt;
  if (b.state === 'rest' || b.state === 'pool') return;
  const sub = 3, h = dt / sub;
  for (let s = 0; s < sub; s++) {
    b.vel.y -= 13 * h;
    b.vel.multiplyScalar(1 - 0.06 * h);
    b.pos.addScaledVector(b.vel, h);
    const spd = b.vel.length();
    // obstacles
    for (const c of circles) {
      const dx = b.pos.x - c.x, dz = b.pos.z - c.z, r2 = c.r + BALL_R;
      if (dx > r2 || dx < -r2 || dz > r2 || dz < -r2 || b.pos.y - H(c.x, c.z) > c.h) continue;
      const dd = Math.hypot(dx, dz);
      if (dd < r2) {
        const nx = dx / (dd || 1), nz = dz / (dd || 1);
        b.pos.x = c.x + nx * r2; b.pos.z = c.z + nz * r2;
        const vn = b.vel.x * nx + b.vel.z * nz;
        if (vn < 0) { b.vel.x -= 1.55 * vn * nx; b.vel.z -= 1.55 * vn * nz; if (-vn > 2) sfx.thock(b.pos.x, b.pos.z); }
      }
    }
    for (const bx of boxes) {
      if (bx.who === 'player') continue;
      const x0 = bx.x0 - BALL_R, x1 = bx.x1 + BALL_R, z0 = bx.z0 - BALL_R, z1 = bx.z1 + BALL_R;
      if (b.pos.x > x0 && b.pos.x < x1 && b.pos.z > z0 && b.pos.z < z1 && b.pos.y < (bx.top !== undefined ? bx.top : bx.h + H(b.pos.x, b.pos.z) + 0.5)) {
        const dl = b.pos.x - x0, dr = x1 - b.pos.x, dd = b.pos.z - z0, du = z1 - b.pos.z, m = Math.min(dl, dr, dd, du);
        if (m === dl) { b.pos.x = x0; if (b.vel.x > 0) b.vel.x *= -0.5; }
        else if (m === dr) { b.pos.x = x1; if (b.vel.x < 0) b.vel.x *= -0.5; }
        else if (m === dd) { b.pos.z = z0; if (b.vel.z > 0) b.vel.z *= -0.5; }
        else { b.pos.z = z1; if (b.vel.z < 0) b.vel.z *= -0.5; }
        if (spd > 3) sfx.thock(b.pos.x, b.pos.z);
      }
    }
    // cassowaries
    if (spd > 5 && b.hitCd <= 0) {
      for (const c of cass) {
        if (c.state === 'flee') continue;
        const hd = b.pos.distanceTo(c.headW), bd = b.pos.distanceTo(c.bodyW);
        _v.set(c.pos.x, c.pos.y + 0.5, c.pos.z);
        const ld = b.pos.distanceTo(_v);
        let hit = 0, ctr = null;
        if (hd < 0.2) { hit = 2; ctr = c.headW; } else if (bd < 0.58) { hit = 1; ctr = c.bodyW; } else if (ld < 0.35) { hit = 1; ctr = _v; }
        if (hit) {
          hitCass(c, b, hit === 2);
          const n = _v.subVectors(b.pos, ctr).normalize();
          const vn = b.vel.dot(n); if (vn < 0) b.vel.addScaledVector(n, -1.6 * vn);
          b.vel.multiplyScalar(0.45); b.hitCd = 0.5;
          break;
        }
      }
    }
    // ground
    const g = groundAt(b.pos.x, b.pos.z, b.pos.y);
    b.ground = false;
    if (b.pos.y - BALL_R < g) {
      b.pos.y = g + BALL_R;
      const n = normalAt(b.pos.x, b.pos.z);
      const vn = b.vel.dot(n);
      if (vn < 0) {
        const hard = -vn > 1.4;
        b.vel.addScaledVector(n, -vn * (hard ? 1.55 : 1));
        if (hard) { b.vel.x *= 0.82; b.vel.z *= 0.82; sfx.bounce(-vn, b.pos.x, b.pos.z); }
      }
      b.ground = true;
      const f = Math.max(0, 1 - 2.2 * h); b.vel.x *= f; b.vel.z *= f;
    }
    const r = Math.hypot(b.pos.x, b.pos.z); if (r > 185) { b.pos.x *= 185 / r; b.pos.z *= 185 / r; b.vel.x *= -0.3; b.vel.z *= -0.3; }
  }
  if (b.ground && b.vel.length() < 0.3) { b.restT += dt; if (b.restT > 0.3) { b.state = 'rest'; b.vel.set(0, 0, 0); } } else b.restT = 0;
  b.m.position.copy(b.pos);
  const sp = Math.hypot(b.vel.x, b.vel.z);
  if (sp > 0.05) { _v.set(b.vel.z, 0, -b.vel.x).normalize(); b.m.rotateOnWorldAxis(_v, sp * dt / BALL_R); }
}
function updateBallFx(b) {
  const loose = b.state !== 'pool';
  const show = b.state === 'rest' || (loose && b.age > 1.2);
  b.glow.visible = show; b.shaft.visible = show && b.state === 'rest';
  if (show) {
    b.glow.position.set(b.pos.x, b.pos.y + 0.5, b.pos.z);
    const pulse = 0.55 + 0.35 * Math.sin(G.time * 3 + b.age);
    b.glow.material.opacity = pulse;
    b.shaft.position.copy(b.pos);
  }
}
function pickups() {
  let full = false;
  for (const b of balls) {
    if (b.state === 'pool' || b.age < 0.5) continue;
    if (b.state === 'fly' && b.vel.length() > 5) continue;
    const dx = b.pos.x - P.pos.x, dz = b.pos.z - P.pos.z;
    if (dx * dx + dz * dz < 1.6 * 1.6 && b.pos.y - P.pos.y < 1.8 && b.pos.y - P.pos.y > -1) {
      if (G.carry >= 20) { full = true; continue; }
      b.state = 'pool'; b.m.visible = false; b.glow.visible = false; b.shaft.visible = false;
      G.carry++;
      sfx.pickup(); hudBalls();
      if (G.carry === 20) toast('Hands full: twenty', '#d9f23f');
    }
  }
  if (full && G.time - (G.fullT || 0) > 3) { G.fullT = G.time; toast('Hands full. You carry twenty at most', '#d9f23f'); }
  // restock from the basket on the verandah
  if (G.store > 0 && G.carry < 20 && Math.hypot(P.pos.x - STORE.x, P.pos.z - STORE.z) < STORE.r) {
    const n = Math.min(20 - G.carry, G.store);
    G.carry += n; G.store -= n;
    sfx.pickup(); setTimeout(sfx.pickup, 90);
    toast(`+${n} from the house. ${G.store} left`, '#d9f23f');
    hudBalls();
  }
}

// ---------- sheep
function updateSheep(s, dt) {
  s.t -= dt;
  let fear = null, fd = 9;
  for (const c of cass) { const d = Math.hypot(c.pos.x - s.pos.x, c.pos.z - s.pos.z); if (d < fd) { fd = d; fear = c; } }
  let want = 0, face = s.yaw;
  if (fear) { face = Math.atan2(s.pos.x - fear.pos.x, s.pos.z - fear.pos.z); want = 3.2; s.graze = 0; }
  else {
    const tx = s.tgt.x - s.pos.x, tz = s.tgt.z - s.pos.z, d = Math.hypot(tx, tz);
    if (s.t < 0) { s.t = rr(3, 9); if (rnd() < 0.55) { s.graze = rr(2, 6); } else sheepTarget(s); }
    if (s.graze > 0) { s.graze -= dt; want = 0; }
    else if (d > 0.8) { face = Math.atan2(tx, tz); want = 0.9; }
  }
  s.yaw += clamp(angDiff(s.yaw, face), -3 * dt, 3 * dt);
  s.speed = lerp(s.speed, want, Math.min(1, dt * 3));
  s.pos.x = clamp(s.pos.x + Math.sin(s.yaw) * s.speed * dt, PADDOCK.x0 + 0.8, PADDOCK.x1 - 0.8);
  s.pos.z = clamp(s.pos.z + Math.cos(s.yaw) * s.speed * dt, PADDOCK.z0 + 0.8, PADDOCK.z1 - 0.8);
  for (const o of sheep) if (o !== s) { const ox = s.pos.x - o.pos.x, oz = s.pos.z - o.pos.z, d = Math.hypot(ox, oz); if (d < 1.1 && d > 0.01) { s.pos.x += ox / d * (1.1 - d) * 0.5; s.pos.z += oz / d * (1.1 - d) * 0.5; } }
  { const dx = s.pos.x - P.pos.x, dz = s.pos.z - P.pos.z, dd = Math.hypot(dx, dz); if (dd < 0.9 && dd > 1e-4) { s.pos.x = P.pos.x + dx / dd * 0.9; s.pos.z = P.pos.z + dz / dd * 0.9; } }
  s.phase += dt * s.speed * 6;
  s.legs.forEach((l, i) => l.rotation.x = Math.sin(s.phase + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * 0.5 * Math.min(1, s.speed));
  s.head.rotation.x = lerp(s.head.rotation.x, s.graze > 0 ? 0.9 : 0, Math.min(1, dt * 3));
  s.g.position.set(s.pos.x, H(s.pos.x, s.pos.z), s.pos.z); s.g.rotation.y = s.yaw;
  s.bleat -= dt; if (s.bleat < 0) { s.bleat = rr(8, 30); sfx.bleat(s.pos.x, s.pos.z); }
}

// ---------- Blue
const DOG_FAST = 11.5;
function dogSpeed() { return Math.max(2.6, DOG_FAST * (1 - 0.75 * dog.fatigue)); }
function dogWanderTarget() { const a = rnd() * TAU, r = rr(10, 70); dog.tgt.set(Math.cos(a) * r, 0, Math.sin(a) * r); }
function nearestShade() {
  let best = null, bd = 1e9;
  for (const s of shadeSpots) {
    if (Math.hypot(s.x - P.pos.x, s.z - P.pos.z) < 25) continue;
    const d = Math.hypot(s.x - dog.pos.x, s.z - dog.pos.z);
    if (d < bd) { bd = d; best = s; }
  }
  return best;
}
function threatNear(x, z, r) {
  let best = null, bd = r;
  for (const c of cass) { if (c.state === 'flee') continue; const d = Math.hypot(c.pos.x - x, c.pos.z - z); if (d < bd) { bd = d; best = c; } }
  return best;
}
function whistle() {
  if (G.state !== 'play') return;
  if (G.time - dog.lastWhistle < 1.2) return;
  dog.lastWhistle = G.time;
  sfx.whistle();
  const wasSleeping = dog.state === 'sleep';
  dog.fatigue = Math.min(1, dog.fatigue + (wasSleeping ? 0.12 : 0.2));
  dog.state = 'come'; dog.t = 0; dog.prey = null; dog.zzz.visible = false;
  setTimeout(() => sfx.bark(dog.pos.x, dog.pos.z), 500);
}
function updateDog(dt) {
  const d = dog;
  d.t += dt;
  const pd = Math.hypot(P.pos.x - d.pos.x, P.pos.z - d.pos.z);
  let want = 0, face = d.yaw, tx = d.tgt.x, tz = d.tgt.z;
  const sp = dogSpeed();
  switch (d.state) {
    case 'wander': {
      want = 1.6;
      if (Math.hypot(tx - d.pos.x, tz - d.pos.z) < 2 || d.t > 14) { dogWanderTarget(); d.t = 0; }
      // tired dogs look for shade
      if (d.fatigue > 0.18) { const s = nearestShade(); if (s) { d.state = 'toShade'; d.tgt.set(s.x, 0, s.z); d.t = 0; } }
      // she'll still go for a bird that wanders right past her
      const c = threatNear(d.pos.x, d.pos.z, 9); if (c) { d.state = 'chase'; d.prey = c; d.t = 0; sfx.bark(d.pos.x, d.pos.z); }
      break;
    }
    case 'toShade': {
      want = Math.min(sp, 3.2);
      if (Math.hypot(tx - d.pos.x, tz - d.pos.z) < 1.2) { d.state = 'sleep'; d.sleepT = 0; d.t = 0; }
      if (d.t > 40) { d.state = 'wander'; d.t = 0; dogWanderTarget(); }
      break;
    }
    case 'sleep': {
      want = 0; d.sleepT += dt;
      d.zzz.visible = true;
      d.zzz.position.y = 0.9 + Math.sin(d.t * 1.5) * 0.08;
      if (pd < 9) {
        // disturbed: she gets up and trots off somewhere else
        d.zzz.visible = false; d.state = 'wander'; d.t = 0; dogWanderTarget();
      } else if (d.sleepT > 4) {
        d.fatigue = Math.max(0, d.fatigue - dt * 0.035);
        if (d.fatigue <= 0) { d.zzz.visible = false; d.state = 'wander'; d.t = 0; dogWanderTarget(); }
      }
      break;
    }
    case 'come': {
      tx = P.pos.x; tz = P.pos.z; want = sp;
      const c = threatNear(P.pos.x, P.pos.z, 26);
      if (c && (pd < 12 || Math.hypot(c.pos.x - d.pos.x, c.pos.z - d.pos.z) < 12)) { d.state = 'chase'; d.prey = c; d.t = 0; sfx.bark(d.pos.x, d.pos.z); }
      else if (pd < 3) { d.state = 'sit'; d.t = 0; d.bored = rr(4, 8); }
      break;
    }
    case 'sit': {
      want = 0; tx = P.pos.x; tz = P.pos.z;
      const c = threatNear(P.pos.x, P.pos.z, 26);
      if (c) { d.state = 'chase'; d.prey = c; d.t = 0; sfx.bark(d.pos.x, d.pos.z); }
      else if (d.t > d.bored) { d.state = 'wander'; d.t = 0; dogWanderTarget(); }
      else if (pd > 6) { d.state = 'come'; }
      break;
    }
    case 'chase': {
      const c = d.prey;
      if (!c || !c.alive || c.state === 'flee') {
        const n = d.t < 10 ? threatNear(d.pos.x, d.pos.z, 15) : null;
        if (n) { d.prey = n; } else { d.prey = null; d.state = 'wander'; d.t = 0; dogWanderTarget(); }
        break;
      }
      tx = c.pos.x; tz = c.pos.z; want = sp * 1.05;
      d.barkT -= dt; if (d.barkT < 0) { d.barkT = rr(0.8, 1.6); sfx.bark(d.pos.x, d.pos.z); }
      if (d.t > 18) { d.prey = null; d.state = 'wander'; d.t = 0; dogWanderTarget(); }
      break;
    }
  }
  if (d.state !== 'sleep' && d.state !== 'sit') { face = Math.atan2(tx - d.pos.x, tz - d.pos.z); }
  else if (d.state === 'sit') face = Math.atan2(tx - d.pos.x, tz - d.pos.z);
  d.yaw += clamp(angDiff(d.yaw, face), -6 * dt, 6 * dt);
  d.vel = lerp(d.vel, want, Math.min(1, dt * 4));
  d.pos.x += Math.sin(d.yaw) * d.vel * dt; d.pos.z += Math.cos(d.yaw) * d.vel * dt;
  pushOut(d.pos, 0.35, 'dog');
  for (const sp of sheep) { const dx = d.pos.x - sp.pos.x, dz = d.pos.z - sp.pos.z, dd = Math.hypot(dx, dz); if (dd < 0.9 && dd > 1e-4) { d.pos.x = sp.pos.x + dx / dd * 0.9; d.pos.z = sp.pos.z + dz / dd * 0.9; } }
  { const dx = d.pos.x - P.pos.x, dz = d.pos.z - P.pos.z, dd = Math.hypot(dx, dz); if (dd < 0.75 && dd > 1e-4) { d.pos.x = P.pos.x + dx / dd * 0.75; d.pos.z = P.pos.z + dz / dd * 0.75; } }
  const r = Math.hypot(d.pos.x, d.pos.z); if (r > 170) { d.pos.x *= 170 / r; d.pos.z *= 170 / r; dogWanderTarget(); }
  // animation: the model's own walk, gallop and idle clips, blended by speed; lying down to sleep
  const A = d.A, lying = d.state === 'sleep', sitting = d.state === 'sit';
  const walkK = sstep(0.1, 0.8, d.vel), runK = sstep(2.6, 4.2, d.vel);
  d.phase = (d.phase + dt * (runK > 0.5 ? d.vel / 2.6 : Math.max(d.vel, 0.5) / 1.05)) % 1;
  d.idleT += dt;
  d.lieT = lying ? Math.min(1, d.lieT + dt * 0.8) : Math.max(0, d.lieT - dt * 2.5);
  const up = 1 - d.lieT;
  const sniff = d.state === 'wander' && d.vel < 0.3 ? 1 : 0;
  const w = (n, v, t) => { A[n].setEffectiveWeight(v); A[n].time = t; };
  w('Idle', (1 - walkK) * up * (1 - sniff), d.idleT % A.Idle.getClip().duration);
  w('Idle_2_HeadLow', (1 - walkK) * up * sniff, d.idleT % A.Idle_2_HeadLow.getClip().duration);
  w('Walk', walkK * (1 - runK) * up, d.phase * A.Walk.getClip().duration);
  w('Gallop', walkK * runK * up, d.phase * A.Gallop.getClip().duration);
  // asleep she lies flat out on her side, breathing slowly
  w('Death', d.lieT, A.Death.getClip().duration * (0.999 - 0.04 * (0.5 + 0.5 * Math.sin(G.time * 1.6)) * d.lieT));
  for (const [b, q, sc] of d.rest) { b.quaternion.copy(q); b.scale.copy(sc); }
  d.mixer.update(0);
  if (d.B.Tail2) d.B.Tail2.scale.setScalar(0.32);                  // bobbed tail
  for (const s of ['L', 'R']) { const e = d.B['Ear2' + s]; if (e) e.rotateX(0.55); }   // ears tip over
  d.g.position.set(d.pos.x, H(d.pos.x, d.pos.z) - (sitting ? 0.02 : 0), d.pos.z);
  d.g.rotation.y = d.yaw;
}
function dogHud() {
  const d = dog, labels = { wander: 'wandering', toShade: 'looking for shade', sleep: 'napping in the shade', come: 'on her way', sit: 'by your side', chase: 'chasing a cassowary' };
  $('dogstate').textContent = labels[d.state] || d.state;
  $('dogbar').firstChild.style.width = Math.round((1 - d.fatigue) * 100) + '%';
  const dx = d.pos.x - P.pos.x, dz = d.pos.z - P.pos.z, dist = Math.hypot(dx, dz);
  $('dogdist').textContent = Math.round(dist) + ' m';
  const a = Math.atan2(dx, -dz);
  const rel = a + P.yaw;
  $('dogarrow').style.transform = `rotate(${rel}rad)`;
  const tired = d.fatigue > 0.66 ? 'Worn out, she will be slow' : d.fatigue > 0.33 ? 'Getting tired' : 'Fresh';
  $('doghint').textContent = d.state === 'sleep' && d.sleepT > 4 ? 'Resting. Let her be.' : tired;
}

// ---------- steady invasion: the level goes up every minute and more birds keep coming
const LEVEL_TIME = 60;
function updateWaves(dt) {
  G.levelT += dt;
  if (G.levelT > LEVEL_TIME) {
    G.levelT = 0; G.wave++;
    $('hwave').textContent = G.wave;
    banner('Level ' + G.wave, 'More cassowaries are pushing in from the bush');
    grantBoomerangs(G.wave);
    sfx.wave();
    levelFlash();
    planDust();
  }
  const alive = cass.filter(c => c.state !== 'flee');
  // rank birds by how close they are to you
  alive.sort((a, b) => Math.hypot(a.pos.x - P.pos.x, a.pos.z - P.pos.z) - Math.hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z)).forEach((c, i) => c.rank = i);
  const maxAlive = maxBirds(G.wave);
  G.spawnT -= dt;
  if (G.spawnT <= 0 && alive.length < maxAlive) { spawnCass(); G.spawnT = spawnGap(G.wave) * rr(0.7, 1.2); }
}
// the flock grows faster than the levels: 5, 7, 9, 12, 16, 23, 31, then 32 at most
function maxBirds(L) { return Math.min(32, Math.round(1 + 4 * Math.pow(1.4, L - 1))); }
function spawnGap(L) { return Math.max(1.4, 11 * Math.pow(0.8, L - 1)); }
// a quick wash toward white when a new level starts
function levelFlash() {
  const f = $('fade'); f.style.transition = 'opacity .22s ease-out'; f.style.opacity = '0.45';
  setTimeout(() => { f.style.transition = 'opacity .9s ease-in'; f.style.opacity = '0'; }, 260);
}
// from level 3, each level brings one dust spell, shorter than the level, thicker on later levels
function planDust() {
  if (G.wave < 3) { G.dustA = G.dustB = -1; return; }
  G.dustA = rr(6, 22); G.dustB = G.dustA + rr(18, 34);
  G.dustStr = Math.min(1, 0.45 + 0.15 * (G.wave - 3));
}

// ---------- time of day and dust: golden afternoon to level 3, sunset on 4, twilight on 5, moonlit night from 6
const _c1 = new T.Color(), _c2 = new T.Color();
const PAL = {
  sun: ['#ffcf96', '#ff8a4a', '#8fa6e8'], sunI: [2.3, 1.55, 0.55],
  sky: ['#ffe2bb', '#f2a27e', '#3c4c7c'], gnd: ['#8a5a34', '#6a3a2a', '#171824'], hemiI: [1.05, 0.85, 0.42],
  amb: ['#ffc896', '#ff9a7a', '#7d8cc0'], ambI: [0.22, 0.18, 0.1],
  fog: ['#e3b48c', '#c88267', '#182033'], dens: [0.0046, 0.0054, 0.0085], exp: [1.15, 1.1, 1.0],
  dust: ['#cda57c', '#b07a5c', '#3c3a40'],
};
const pal3 = (arr, t, out) => t < 0.5 ? out.set(arr[0]).lerp(_c2.set(arr[1]), t * 2) : out.set(arr[1]).lerp(_c2.set(arr[2]), t * 2 - 1);
const num3 = (arr, t) => t < 0.5 ? lerp(arr[0], arr[1], t * 2) : lerp(arr[1], arr[2], t * 2 - 1);
function updateEnv(dt) {
  const L = G.state === 'menu' ? 1 : G.wave;
  const target = L <= 3 ? 0 : L === 4 ? 0.36 : L === 5 ? 0.7 : 1;
  ENV.tod = lerp(ENV.tod, target, Math.min(1, dt * 0.09));
  const t = ENV.tod;
  ENV.dusk = sstep(0.05, 0.4, t) * (1 - sstep(0.65, 0.95, t));
  ENV.night = sstep(0.55, 0.95, t);
  // dust spell
  const inDust = G.state === 'play' && G.dustA >= 0 && G.levelT > G.dustA && G.levelT < G.dustB;
  ENV.dust = lerp(ENV.dust, inDust ? (G.dustStr || 0.5) : 0, Math.min(1, dt * 0.45));
  // light: the sun sinks toward the horizon, then the moon takes over
  SUN.set(-0.78, lerp(0.26, 0.035, sstep(0, 0.6, t)), -0.42).normalize();
  ENV.light.copy(SUN).lerp(MOON, ENV.night).normalize();
  const tc = t;
  sun.color.copy(pal3(PAL.sun, tc, _c1)).convertSRGBToLinear(); sun.intensity = num3(PAL.sunI, tc) * (1 - 0.45 * ENV.dust);
  hemi.color.copy(pal3(PAL.sky, tc, _c1)).convertSRGBToLinear(); hemi.groundColor.copy(pal3(PAL.gnd, tc, _c1)).convertSRGBToLinear(); hemi.intensity = num3(PAL.hemiI, tc);
  amb.color.copy(pal3(PAL.amb, tc, _c1)).convertSRGBToLinear(); amb.intensity = num3(PAL.ambI, tc) + 0.12 * ENV.dust;
  pal3(PAL.fog, tc, FOG); FOG.lerp(pal3(PAL.dust, tc, _c1), ENV.dust * 0.8);
  scene.fog.color.copy(FOG); scene.background.copy(FOG);
  scene.fog.density = num3(PAL.dens, tc) + ENV.dust * 0.034;
  renderer.toneMappingExposure = num3(PAL.exp, tc);
  const su = scene.userData.sky.material.uniforms;
  su.horL.value.copy(FOG).convertSRGBToLinear().multiplyScalar(1.25);
  su.dusk.value = ENV.dusk; su.night.value = ENV.night; su.haze.value = ENV.dust * 0.85;
  if (scene.userData.glass) scene.userData.glass.emissiveIntensity = 0.08 + 1.1 * ENV.night + 0.5 * ENV.dusk;
}

// ---------- HUD per frame
const _p = new V3();
const threatEls = [];
function hudFrame(dt) {
  $('hcass').textContent = cass.filter(c => c.state !== 'flee').length;
  // charge ring
  const k = G.charging ? clamp(G.chargeT / 0.85, 0, 1) : 0;
  $('charge').setAttribute('stroke-dasharray', (k * 75.4).toFixed(1) + ' 76');
  // danger vignette and edge arrows
  let danger = 0, n = 0;
  const W = innerWidth, Hh = innerHeight;
  for (const c of cass) {
    if (c.state === 'flee' || c.state === 'scared') continue;
    const d = Math.hypot(c.pos.x - P.pos.x, c.pos.z - P.pos.z);
    if (c.state === 'windup') danger = Math.max(danger, 0.9);
    else if (c.state === 'charge') danger = Math.max(danger, clamp(1 - d / 14, 0, 1) * 0.55);
    if ((c.state === 'charge' || c.state === 'stalk' || c.state === 'windup' || c.ag > 0.4) && d < 40) {
      _p.set(c.pos.x, c.pos.y + 1.2, c.pos.z).project(camera);
      const on = _p.z < 1 && Math.abs(_p.x) < 0.9 && Math.abs(_p.y) < 0.9;
      if (!on) {
        const dx = c.pos.x - P.pos.x, dz = c.pos.z - P.pos.z;
        const rx = Math.cos(P.yaw) * dx - Math.sin(P.yaw) * dz, rz = -Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz;
        const ang = Math.atan2(rx, rz);
        let el = threatEls[n]; if (!el) { el = document.createElement('i'); $('threats').appendChild(el); threatEls.push(el); }
        el.style.display = 'block';
        el.style.left = (W / 2 + Math.sin(ang) * W * 0.42) + 'px';
        el.style.top = (Hh / 2 - Math.cos(ang) * Hh * 0.4) + 'px';
        el.style.transform = `rotate(${ang}rad)`;
        el.style.opacity = c.state === 'stalk' ? 0.55 : 1;
        n++;
      }
    }
  }
  for (let i = n; i < threatEls.length; i++) threatEls[i].style.display = 'none';
  if (G.state === 'play') $('vig').style.opacity = (danger * (0.75 + 0.25 * Math.sin(G.time * 18))).toFixed(2);
  // nearest loose ball hint
  let nb = null, nd = 1e9;
  for (const b of balls) { if (b.state === 'pool' || b.age < 1) continue; const d = Math.hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z); if (d < nd) { nd = d; nb = b; } }
  const bh = $('bhl');
  if (nb && nd > 3 && heldCount() < 8) {
    const dx = nb.pos.x - P.pos.x, dz = nb.pos.z - P.pos.z;
    const rx = Math.cos(P.yaw) * dx - Math.sin(P.yaw) * dz, rz = -Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz;
    const ang = Math.atan2(rx, rz);
    bh.style.display = 'block';
    bh.style.transform = `translate(${Math.sin(ang) * 70}px,${-Math.cos(ang) * 70}px)`;
    bh.textContent = '● ' + Math.round(nd) + ' m';
  } else bh.style.display = 'none';
  if (bannerTimer > 0) { bannerTimer -= dt; if (bannerTimer <= 0) $('banner').style.opacity = 0; }
}

// ---------- boomerang logic
function boomStats(L) { return { R: 24 + 8 * (L - 2), dmg: 1 + Math.floor(L / 2), count: Math.max(1, 7 - L) }; }
function grantBoomerangs(L) {
  for (const b of booms) { b.state = 'pool'; b.g.visible = false; b.glow.visible = false; }
  const st = boomStats(L);
  G.boomTier = L; G.boomCarry = st.count;
  lastHeld = -1; hudBalls();
  setTimeout(() => banner('Level ' + L + ': ' + st.count + ' boomerang' + (st.count > 1 ? 's' : ''), `They reach ${st.R} m and hit ${st.dmg}x as hard. Press Q to switch.`, 4), 2800);
}
function throwBoom(k) {
  if (G.boomCarry <= 0) return;
  const st = boomStats(G.boomTier);
  const b = booms.find(x => x.state === 'pool') || makeBoom();
  G.boomCarry--;
  const aim = aimPoint(st.R);
  launchFrom(b.O);
  _f.subVectors(aim, b.O); const fy = _f.y / Math.max(1, _f.length()); _f.y = 0; _f.normalize();
  b.f.copy(_f); b.r.set(-_f.z, 0, _f.x); // curve to the left, like a right-handed throw
  b.R = st.R * (0.55 + 0.45 * k); b.W = b.R * 0.32; b.D = 1.1 + b.R / 16; b.t = 0; b.age = 0; b.climb = clamp(fy * b.R * 0.4, -2, 6);
  b.dmg = st.dmg; b.state = 'fly'; b.g.visible = true; b.pos.copy(b.O); b.prev.copy(b.O);
  G.throwAnim = 1; sfx.throw(1); tone({ f: 300, f2: 500, type: 'triangle', t: 0.3, g: 0.05 });
  lastHeld = -1; hudBalls();
}
function boomPath(b, t, out) {
  const th = t * TAU;
  out.copy(b.O).addScaledVector(b.f, b.R * Math.sin(th) * 0.5 + b.R * 0.5 * Math.sin(th * 0.5) * 1.0 * (1 - t) * 0)
    .addScaledVector(b.f, 0).addScaledVector(b.r, b.W * (1 - Math.cos(th)));
  out.addScaledVector(b.f, b.R * 0.5 * (1 - Math.cos(th * 0.5)) - b.R * 0.5 * Math.sin(th) * 0 );
  out.y = b.O.y + Math.sin(Math.PI * t) * (1.2 + b.climb);
  // on the way back it homes in on wherever you are now
  const k = sstep(0.45, 1, t);
  out.x += (P.pos.x - b.O.x) * k; out.z += (P.pos.z - b.O.z) * k; out.y += (P.pos.y + 1.3 - b.O.y) * k;
  return out;
}
function dropBoom(b) { b.state = 'loose'; b.age = 0; b.vel.subVectors(b.pos, b.prev).multiplyScalar(30).clampLength(0, 6); }
function updateBoom(b, dt) {
  if (b.state === 'pool') return;
  b.age += dt;
  if (b.state === 'fly') {
    b.prev.copy(b.pos);
    b.t += dt / b.D;
    boomPath(b, Math.min(b.t, 1), b.pos);
    b.g.position.copy(b.pos); b.m.rotation.y += dt * 28; b.g.rotation.set(0.25, 0, 0.35);
    if (rnd() < dt * 12) noise({ t: 0.08, f: 900 + rnd() * 300, q: 3, g: vol(b.pos.x, b.pos.z, 0.05), pan: panOf(b.pos.x, b.pos.z) });
    // hits
    for (const c of cass) {
      if (c.state === 'flee' || c.state === 'stunned') continue;
      const hd = b.pos.distanceTo(c.headW), bd = b.pos.distanceTo(c.bodyW);
      if (hd < 0.4 || bd < 0.8) { b.vel.subVectors(b.pos, b.prev); hitCass(c, { vel: b.vel.clone().multiplyScalar(30) }, hd < 0.4, b.dmg - 1); dropBoom(b); return; }
    }
    const g = groundAt(b.pos.x, b.pos.z, b.pos.y);
    if (b.pos.y < g + 0.15) { dropBoom(b); return; }
    for (const c of circles) { const dx = b.pos.x - c.x, dz = b.pos.z - c.z; if (dx * dx + dz * dz < (c.r + 0.15) ** 2 && b.pos.y - g < c.h) { sfx.thock(b.pos.x, b.pos.z); dropBoom(b); return; } }
    for (const bx of boxes) if (bx.who !== 'player' && b.pos.x > bx.x0 && b.pos.x < bx.x1 && b.pos.z > bx.z0 && b.pos.z < bx.z1 && (bx.top !== undefined ? b.pos.y < bx.top : b.pos.y - g < bx.h)) { dropBoom(b); return; }
    if (b.t >= 1) {
      if (Math.hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z) < 3.2 && G.state === 'play') { b.state = 'pool'; b.g.visible = false; G.boomCarry++; tone({ f: 660, t: 0.1, g: 0.15 }); tone({ f: 990, t: 0.14, g: 0.13, delay: 0.07 }); toast('Caught it', '#ffb35a'); lastHeld = -1; hudBalls(); }
      else dropBoom(b);
    }
    return;
  }
  if (b.state === 'loose') {
    b.vel.y -= 13 * dt; b.pos.addScaledVector(b.vel, dt);
    const g = groundAt(b.pos.x, b.pos.z, b.pos.y);
    if (b.pos.y < g + 0.03) { b.pos.y = g + 0.03; b.vel.set(0, 0, 0); b.state = 'rest'; sfx.thock(b.pos.x, b.pos.z); b.g.rotation.set(0, rr(0, TAU), 0); b.m.rotation.set(0, 0, 0); }
    else { b.m.rotation.y += dt * 10; }
    pushOut(b.pos, 0.1, 'bird');
    b.g.position.copy(b.pos);
  }
  b.glow.visible = b.state === 'rest';
  if (b.glow.visible) { b.glow.position.set(b.pos.x, b.pos.y + 0.5, b.pos.z); b.glow.material.opacity = 0.6 + 0.3 * Math.sin(G.time * 3); }
  // pick it up
  if ((b.state === 'rest' || b.state === 'loose') && b.age > 0.4 && Math.hypot(b.pos.x - P.pos.x, b.pos.z - P.pos.z) < 1.7 && G.state === 'play') {
    b.state = 'pool'; b.g.visible = false; b.glow.visible = false; G.boomCarry++; sfx.pickup(); lastHeld = -1; hudBalls();
  }
}
function switchWeapon(w) {
  if (!G.boomTier) { toast('Boomerangs come at level 2', '#ffb35a'); return; }
  G.weapon = w || (G.weapon === 'ball' ? 'boom' : 'ball');
  G.charging = false; lastHeld = -1; hudBalls();
}

// where the crosshair points: march along the camera ray until it meets the ground, up to a max range
const _a = new V3(), _cf = new V3();
function aimPoint(maxD) {
  camera.updateMatrixWorld();
  camera.getWorldDirection(_cf);
  const start = camera.position;
  const skip = G.fp ? 0 : camDist;
  // if the crosshair is over a cassowary, aim at it rather than the ground behind it
  let bestT = 1e9;
  for (const c of cass) {
    if (c.state === 'flee') continue;
    for (const [pt, rad] of [[c.headW, 0.35], [c.bodyW, 0.75]]) {
      const t = _a.subVectors(pt, start).dot(_cf);
      if (t < skip || t > skip + maxD + 10 || t > bestT) continue;
      const miss = _a.addScaledVector(_cf, -t).length();
      if (miss < rad) { bestT = t; }
    }
  }
  if (bestT < 1e9) return _a.copy(start).addScaledVector(_cf, bestT);
  for (let d = skip + 1; d < skip + maxD; d += 0.75) {
    _a.copy(start).addScaledVector(_cf, d);
    if (_a.y < H(_a.x, _a.z) + 0.1) return _a;
  }
  return _a.copy(start).addScaledVector(_cf, skip + maxD);
}
function launchFrom(out) {
  if (G.fp) { camera.updateMatrixWorld(); camera.getWorldDirection(_cf); out.copy(camera.position).addScaledVector(_cf, 0.5).add(new V3(0, -0.15, 0)); }
  else { farmerHand(out); out.y += 0.05; }
  return out;
}
