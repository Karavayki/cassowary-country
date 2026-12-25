
// ---------- input
const cvs = renderer.domElement;
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (G.state === 'play') {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    if (e.code === 'KeyF' && !e.repeat) whistle();
    if (e.code === 'KeyQ' && !e.repeat) switchWeapon();
    if (e.code === 'KeyV' && !e.repeat) { G.fp = !G.fp; toast(G.fp ? 'First person' : 'Third person'); }
    if (e.code === 'Digit1') switchWeapon('ball');
    if (e.code === 'Digit2') switchWeapon('boom');
    if (e.code === 'Digit3') switchWeapon('staff');
    if (e.code === 'KeyP' || (e.code === 'Escape' && (G.noLock || !G.locked))) pause();
  }
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('wheel', e => { if (G.state === 'play' && G.boomTier && Math.abs(e.deltaY) > 20 && !(G.staffT > 0)) switchWeapon(); }, { passive: true });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; release(); });
document.addEventListener('mousemove', e => {
  if (G.state !== 'play' || G.touch) return;
  if (!G.locked && !G.noLock) return;
  if (Math.abs(e.movementX) > 250 || Math.abs(e.movementY) > 250) return; // ignore browser jumps when the cursor re-enters
  P.yaw -= e.movementX * 0.0022;
  P.pitch = clamp(P.pitch - e.movementY * 0.0022, G.fp ? -1.45 : -1.0, G.fp ? 1.45 : 0.75);
});
cvs.addEventListener('mousedown', e => {
  if (G.state !== 'play' || e.button !== 0 || G.touch) return;
  if (!G.locked && !G.noLock) { lock(); return; }
  startCharge();
});
addEventListener('mouseup', e => { if (e.button === 0 && !G.touch) release(); });
document.addEventListener('pointerlockchange', () => {
  G.locked = document.pointerLockElement === cvs;
  if (!G.locked && G.state === 'play' && !G.noLock) pause();
});
document.addEventListener('pointerlockerror', () => { G.noLock = true; });
function lock() {
  if (G.touch) return;
  try { const r = cvs.requestPointerLock(); if (r && r.catch) r.catch(() => { G.noLock = true; }); }
  catch (e) { G.noLock = true; }
}
// touch controls
{
  const tl = $('tl'), tr = $('tr'), knob = $('knob');
  let mid = null, ox = 0, oy = 0, lid = null, lx = 0, ly = 0;
  tl.addEventListener('pointerdown', e => { mid = e.pointerId; ox = e.clientX; oy = e.clientY; knob.style.display = 'block'; knob.style.left = ox + 'px'; knob.style.top = oy + 'px'; tl.setPointerCapture(mid); });
  tl.addEventListener('pointermove', e => {
    if (e.pointerId !== mid) return;
    const dx = clamp((e.clientX - ox) / 50, -1, 1), dy = clamp((e.clientY - oy) / 50, -1, 1);
    touch.mx = dx; touch.my = -dy;
    knob.firstChild.style.transform = `translate(${dx * 35}px,${dy * 35}px)`;
  });
  const endL = e => { if (e.pointerId !== mid) return; mid = null; touch.mx = touch.my = 0; knob.style.display = 'none'; knob.firstChild.style.transform = ''; };
  tl.addEventListener('pointerup', endL); tl.addEventListener('pointercancel', endL);
  tr.addEventListener('pointerdown', e => { lid = e.pointerId; lx = e.clientX; ly = e.clientY; tr.setPointerCapture(lid); });
  tr.addEventListener('pointermove', e => {
    if (e.pointerId !== lid || G.state !== 'play') return;
    P.yaw -= (e.clientX - lx) * 0.006; P.pitch = clamp(P.pitch - (e.clientY - ly) * 0.006, G.fp ? -1.45 : -1.0, G.fp ? 1.45 : 0.75); lx = e.clientX; ly = e.clientY;
  });
  const endR = e => { if (e.pointerId === lid) lid = null; };
  tr.addEventListener('pointerup', endR); tr.addEventListener('pointercancel', endR);
  $('tthrow').addEventListener('pointerdown', e => { e.preventDefault(); if (G.state === 'play') startCharge(); });
  $('tthrow').addEventListener('pointerup', () => release());
  $('tthrow').addEventListener('pointercancel', () => release());
  $('twhistle').addEventListener('pointerdown', e => { e.preventDefault(); whistle(); });
  $('tswitch').addEventListener('pointerdown', e => { e.preventDefault(); if (G.state === 'play') switchWeapon(); });
  $('tjump').addEventListener('pointerdown', e => { e.preventDefault(); keys.Space = true; setTimeout(() => { keys.Space = false; }, 120); });
}

// ---------- player
function updatePlayer(dt) {
  let fx = 0, fz = 0;
  if (keys.KeyW || keys.ArrowUp) fz += 1;
  if (keys.KeyS || keys.ArrowDown) fz -= 1;
  if (keys.KeyA) fx -= 1;
  if (keys.KeyD) fx += 1;
  if (keys.ArrowLeft) P.yaw += 1.9 * dt;
  if (keys.ArrowRight) P.yaw -= 1.9 * dt;
  fx += touch.mx; fz += touch.my;
  const len = Math.hypot(fx, fz); if (len > 1) { fx /= len; fz /= len; }
  const run = keys.ShiftLeft || keys.ShiftRight || (G.touch && Math.hypot(touch.mx, touch.my) > 0.95);
  const sp = run ? 8.4 : 5.0;
  const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  const wx = (-sy * fz + cy * fx) * sp, wz = (-cy * fz - sy * fx) * sp;
  const a = P.ground ? 12 : 2.5;
  P.vel.x += (wx - P.vel.x) * Math.min(1, a * dt); P.vel.z += (wz - P.vel.z) * Math.min(1, a * dt);
  P.coyote = P.ground ? 0.12 : Math.max(0, (P.coyote || 0) - dt);
  if (keys.Space) P.jumpBuf = 0.15; else P.jumpBuf = Math.max(0, (P.jumpBuf || 0) - dt);
  P.pos.x += P.vel.x * dt; P.pos.z += P.vel.z * dt;
  pushOut(P.pos, 0.35, 'player');
  // you can't walk through Blue, the sheep or a cassowary either
  const bodies = [[dog.pos, 0.42]];
  for (const sp of sheep) bodies.push([sp.pos, 0.55]);
  for (const c of cass) if (c.state !== 'flee') bodies.push([c.pos, 0.5]);
  for (const [bp, br] of bodies) {
    const dx = P.pos.x - bp.x, dz = P.pos.z - bp.z, rr2 = br + 0.35, d = Math.hypot(dx, dz);
    if (d < rr2 && d > 1e-4) { P.pos.x = bp.x + dx / d * rr2; P.pos.z = bp.z + dz / d * rr2; }
  }
  const r = Math.hypot(P.pos.x, P.pos.z); if (r > 175) { P.pos.x *= 175 / r; P.pos.z *= 175 / r; }
  const g = groundAt(P.pos.x, P.pos.z, P.pos.y, true);
  if (P.jumpBuf > 0 && (P.ground || P.coyote > 0) && P.vy <= 0) { P.vy = 5.4; P.ground = false; P.coyote = 0; P.jumpBuf = 0; }
  P.vy -= 15 * dt; P.pos.y += P.vy * dt;
  if (P.pos.y <= g || (P.ground && P.vy <= 0 && P.pos.y - g < 0.3)) { if (!P.ground && P.vy < -2.5) farmer.land = clamp(-P.vy / 8, 0.3, 1); P.pos.y = g; P.vy = 0; P.ground = true; } else P.ground = false;
  const hs = Math.hypot(P.vel.x, P.vel.z);
  if (P.ground) P.bob += hs * dt * 1.7;
  if (G.charging) G.chargeT += dt;
  G.throwAnim = Math.max(0, G.throwAnim - dt * 3.2);
  updateStaff(dt);
  // the farmer turns toward where they walk, and toward the crosshair when throwing
  const aimYaw = P.yaw + Math.PI;
  if (G.charging || G.throwAnim > 0 || G.staffT > 0 || G.fp) farmer.yaw += angDiff(farmer.yaw, aimYaw) * Math.min(1, dt * 16);
  else if (hs > 0.4) farmer.yaw += angDiff(farmer.yaw, Math.atan2(P.vel.x, P.vel.z)) * Math.min(1, dt * 9);
  animateFarmer(dt, hs);
  placeCamera(dt, hs);
}
let camDist = 3.8;
const _cp = new V3();
function placeCamera(dt, hs) {
  const k = G.charging ? clamp(G.chargeT / 0.85, 0, 1) : 0;
  farmer.root.visible = !G.fp;
  arm.visible = G.fp;
  if (G.fp) {
    const bob = Math.sin(P.bob * 2) * 0.045 * Math.min(1, hs / 5);
    camera.position.set(P.pos.x, P.pos.y + 1.62 + bob, P.pos.z);
    camera.rotation.set(P.pitch, P.yaw, 0);
    arm.position.set(0.3 + Math.sin(P.bob) * 0.012, -0.27 + bob * 0.3 + k * 0.06 - G.throwAnim * 0.05, -0.5 + k * 0.16 - G.throwAnim * 0.18);
    arm.rotation.set(k * 0.5 - G.throwAnim * 0.7, 0, -k * 0.15);
    heldBall.visible = G.weapon === 'ball' && G.carry > 0; heldBoom.visible = G.weapon === 'boom' && G.boomCarry > 0;
    return;
  }
  // over the right shoulder; pull in a little while aiming
  const want = 3.9 - k * 1.0;
  const cp = Math.cos(P.pitch), fx = -Math.sin(P.yaw) * cp, fy = Math.sin(P.pitch), fz = -Math.cos(P.yaw) * cp;
  const rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
  const tx = P.pos.x + rx * 0.55, ty = P.pos.y + 1.62, tz = P.pos.z + rz * 0.55;
  // stop short of walls and roofs behind you (so the house never turns see-through), and of the ground
  let d = Math.min(want, camRay(tx, ty, tz, -fx, -fy, -fz, want + 0.4) - 0.35);
  for (; d > 0.6; d -= 0.2) { const x = tx - fx * d, y = ty - fy * d, z = tz - fz * d; if (y >= H(x, z) + 0.35) break; }
  d = Math.max(0.45, d);
  camDist = lerp(camDist, d, Math.min(1, dt * (d < camDist ? 25 : 4)));
  _cp.set(tx - fx * camDist, ty - fy * camDist, tz - fz * camDist);
  _cp.y = Math.max(_cp.y, H(_cp.x, _cp.z) + 0.3);
  camera.position.copy(_cp);
  camera.rotation.set(P.pitch, P.yaw, 0);
}

// ---------- pause / start / over
function show(id, on) { $(id).classList.toggle('on', on); }
function pause() {
  if (G.state !== 'play') return;
  G.state = 'paused'; release();
  if (document.pointerLockElement) document.exitPointerLock();
  for (const k in keys) keys[k] = false;
  show('pause', true);
}
function resume() {
  show('pause', false); audioInit();
  G.state = 'play'; lock();
}
function clearWorld() {
  for (const c of cass) scene.remove(c.g);
  cass.length = 0;
  for (const b of balls) { b.state = 'pool'; b.m.visible = false; b.glow.visible = false; b.shaft.visible = false; }
  for (const b of booms) { b.state = 'pool'; b.g.visible = false; b.glow.visible = false; b.shaft.visible = false; }
  lastHeld = -1; hudBalls();
}
// Each level's starting point (score, birds shooed off, house spares), kept for this run so that
// after a kick you can retry the level you lost, or step back one if a retry failed too.
function snapLevel() { G.snaps[G.wave] = { score: G.score, off: G.off, store: G.store }; G.snaps.length = G.wave + 1; }
function startAt(L) {
  const sn = G.snaps[L] || { score: 0, off: 0, store: 300 }, snaps = G.snaps.slice(0, L + 1);
  newGame(L);
  G.snaps = snaps; G.retryOf = L;
  Object.assign(G, { wave: L, score: sn.score, off: sn.off, store: sn.store });
  $('hscore').textContent = G.score; $('hwave').textContent = L;
  const ph = DAY_CYCLE[(L - 1) % DAY_CYCLE.length]; ENV.tod = ph.tod; ENV.sunX = ph.sunX;   // straight to that time of day
  if (L >= 2) grantBoomerangs(L);
  if (L >= 5) G.staff = true;
  planDust();
  for (let i = Math.round(maxBirds(L) * 0.5); i > 0; i--) spawnCass();
  lastHeld = -1; hudBalls();
  banner('Level ' + L, 'Back on your feet. Here they come again', 2.5);
}
function newGame(from) {
  clearWorld();
  ENV.tod = 0; ENV.dust = 0; ENV.sunX = -0.78;
  Object.assign(G, { dustA: -1, dustB: -1, dustStr: 0, score: 0, wave: 1, levelT: 0, spawnT: 4, carry: 20, store: 300, weapon: 'ball', staff: false, staffT: 0, staffMove: 0, boomCarry: 0, boomTier: 0, off: 0, charging: false, dieT: 0 });
  $('hscore').textContent = 0; $('hwave').textContent = 1;
  P.pos.set(0, H(0, 8), 8); P.vel.set(0, 0, 0); P.yaw = 0; P.pitch = -0.12; P.roll = 0; P.vy = 0;
  farmer.fall = 0; farmer.yaw = Math.PI; camDist = 3.8;
  dog.pos.set(-4, 0, 2); if (Math.hypot(dog.pos.x - P.pos.x, dog.pos.z - P.pos.z) < 4) dog.pos.x -= 4; dog.state = 'sit'; dog.t = 0; dog.bored = 6; dog.fatigue = 0; dog.prey = null; dog.zzz.visible = false;
  $('vig').style.opacity = 0;
  show('start', false); show('over', false); show('pause', false);
  $('hud').classList.add('on');
  $('touch').classList.toggle('on', !!G.touch);
  arm.visible = true;
  lastHeld = -1; hudBalls();
  G.snaps = []; G.retryOf = 0; snapLevel();
  if (from === undefined || typeof from !== 'number') banner('Level 1', 'They are stirring in the scrub', 2.5);
  G.state = 'play';
  audioInit(); lock();
}
function gameOver() {
  G.state = 'over';
  G.best = Math.max(G.best, G.score);
  try { localStorage.setItem('cassowary-best', String(G.best)); } catch (e) {}
  $('oscore').textContent = G.score; $('owave').textContent = G.wave; $('ooff').textContent = G.off; $('obest').textContent = G.best;
  $('overmsg').textContent = G.wave <= 1 ? 'A cassowary got you on level 1. Watch for the crouch, then step aside.' : `A cassowary got you on level ${G.wave}, with ${G.store} spare balls left at the house.`;
  $('hud').classList.remove('on'); $('touch').classList.remove('on');
  // after a kick: retry the level you lost, or, if that was already a retry, step back one as well
  const L = G.wave, again = G.retryOf === L;
  $('retry').textContent = 'Retry level ' + L; $('retry').style.display = L > 1 ? '' : 'none';
  $('back').textContent = 'Back to level ' + (L - 1); $('back').style.display = again && L > 2 ? '' : 'none';
  $('again').textContent = L > 1 ? 'Start over' : 'Play again'; $('again').classList.toggle('alt', L > 1);
  $('retrynote').textContent = L <= 1 ? '' : again && L > 2 ? 'Level ' + L + ' got you twice. You can try it again, or go back to level ' + (L - 1) + ' to warm up.' : 'Retrying starts the level fresh, with the score and house spares you had when it began.';
  show('over', true);
  if (document.pointerLockElement) document.exitPointerLock();
}
$('go').addEventListener('click', () => newGame());
$('again').addEventListener('click', () => newGame());
$('retry').addEventListener('click', () => startAt(G.wave));
$('back').addEventListener('click', () => startAt(Math.max(1, G.wave - 1)));
$('resume').addEventListener('click', resume);

// ---------- main loop
const clock = new T.Clock();
let menuA = 0;
// ---------- graphics quality. Auto starts from a guess and steps down while frames come slowly;
// the menu button picks a level by hand. Low draws at about 60% resolution (scaled up), without
// shadows and with fewer grass tufts, so it stays playable on older laptops.
const QSET = {
  high: { pr: Math.min(devicePixelRatio, MOBILE ? 1.25 : 1.5), shadow: 2048, soft: true, shadows: true, grass: 1 },
  medium: { pr: Math.min(devicePixelRatio, 1), shadow: 1024, soft: false, shadows: true, grass: 0.7 },
  low: { pr: 0.6, shadow: 1024, soft: false, shadows: false, grass: 0.4 },
};
const QORDER = ['high', 'medium', 'low'];
let qMode = 'auto', qLevel = 'high', qSlow = 0, qCool = 0, qFrames = 0;
try { qMode = localStorage.getItem('cassowary-quality') || 'auto'; } catch (e) {}
function guessQuality() {
  if (MOBILE) return 'medium';
  try {
    const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    if (/swiftshader|llvmpipe|software/i.test(name)) return 'low';
    if (/intel.*(hd|uhd) graphics [0-9]{3}\b|intel.*hd graphics$|mali|adreno [1-5]/i.test(name)) return 'medium';
  } catch (e) {}
  return 'high';
}
function applyQuality(level) {
  const q = QSET[level]; qLevel = level;
  const relink = renderer.shadowMap.enabled !== q.shadows || (renderer.shadowMap.type === T.PCFSoftShadowMap) !== q.soft;
  renderer.shadowMap.enabled = q.shadows; renderer.shadowMap.type = q.soft ? T.PCFSoftShadowMap : T.PCFShadowMap;
  if (sun.shadow.mapSize.x !== q.shadow) { sun.shadow.mapSize.set(q.shadow, q.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  if (relink) scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.needsUpdate = true; }); });
  const gr = scene.userData.grass; if (gr) gr.count = Math.floor(gr.userData.full * q.grass);
  SWAY.flutter.value = level === 'low' ? 0 : 1;
  flocks.forEach((fl, i) => fl.birds.forEach(b => { b.userData.q = level !== 'low' || i < 2 || i === 3; }));
  renderer.setPixelRatio(q.pr); renderer.setSize(innerWidth, innerHeight);
  const nm = level[0].toUpperCase() + level.slice(1);
  $('quality').textContent = qMode === 'auto' ? 'Auto: ' + nm : nm;
  qSlow = 0; qCool = 3; qFrames = 0;
}
$('quality').addEventListener('click', () => {
  const modes = ['auto', 'high', 'medium', 'low'];
  qMode = modes[(modes.indexOf(qMode) + 1) % modes.length];
  try { localStorage.setItem('cassowary-quality', qMode); } catch (e) {}
  applyQuality(qMode === 'auto' ? guessQuality() : qMode);
});
// watch real frame times while playing; if they stay slow, step down a level
function watchFrames(real) {
  if (qMode !== 'auto' || G.state !== 'play') return;
  if (qCool > 0) { qCool -= real; return; }
  qFrames++;
  qSlow = qSlow * 0.97 + (real > 1 / 38 ? 1 : 0) * 0.03;
  if (qFrames > 120 && qSlow > 0.6) {
    const i = QORDER.indexOf(qLevel);
    if (i < QORDER.length - 1) { applyQuality(QORDER[i + 1]); toast('Graphics set to ' + qLevel + ' to keep things smooth', '#fff3c4'); }
  }
}
function frame() {
  requestAnimationFrame(frame);
  if (window.__noRender) return;
  const real = clock.getDelta();
  watchFrames(real);
  tick(Math.min(real, 0.05));
  renderer.render(scene, camera);
}
function tick(dt) {
  G.time += dt; U.time.value = G.time;
  updateEnv(dt);
  updateWildlife(dt);
  const active = G.state === 'play' || G.state === 'dying';
  if (G.state === 'play') {
    updatePlayer(dt);
    pickups();
    updateWaves(dt);
  } else if (G.state === 'dying') {
    G.dieT += dt;
    const c = G.killer;
    const away = Math.atan2(P.pos.x - c.pos.x, P.pos.z - c.pos.z);
    const k = Math.min(1, G.dieT * 2.5);
    P.pos.x += Math.sin(away) * (1 - k) * 6 * dt; P.pos.z += Math.cos(away) * (1 - k) * 6 * dt;
    P.pos.y = groundAt(P.pos.x, P.pos.z, P.pos.y, true);   // on the verandah he falls on the deck, not under it
    farmer.fall = k; farmer.yaw = away + Math.PI;
    if (G.fp) { camera.position.set(P.pos.x, P.pos.y + lerp(1.65, 0.35, k), P.pos.z); camera.rotation.set(lerp(P.pitch, 0.5, k), P.yaw + k * 0.4, k * 0.9); }
    else { P.pitch = lerp(P.pitch, -0.45, dt * 2); placeCamera(dt, 0); }
    animateFarmer(dt, 0);
    arm.visible = false;
    $('vig').style.opacity = (1 - G.dieT * 0.4).toFixed(2);
    if (G.dieT > 1.6) gameOver();
  } else if (G.state === 'menu' || G.state === 'over') {
    menuA += dt * 0.05;
    const cx = Math.sin(menuA) * 26, cz = 6 + Math.cos(menuA) * 26;
    camera.position.set(cx, H(cx, cz) + 4.5, cz);
    camera.lookAt(0, 2.5, -14);
    arm.visible = false;
    farmer.root.visible = true; farmer.fall = G.state === 'over' ? farmer.fall : 0;
    if (G.state === 'menu') animateFarmer(dt, 0);
  }
  if (G.state !== 'paused') {
    for (const b of balls) if (b.state !== 'pool') updateBall(b, dt);
    for (const b of booms) updateBoom(b, dt);
    updateBoomGuide(dt);
    for (const c of cass) updateCass(c, dt);
    for (let i = cass.length - 1; i >= 0; i--) if (!cass[i].alive) { scene.remove(cass[i].g); cass.splice(i, 1); }
    for (const s of sheep) updateSheep(s, dt);
    updateDog(dt);
    if (windWheel) windWheel.rotation.z -= dt * 2.4;
    if (scene.userData.hoist) scene.userData.hoist.rotation.y = Math.sin(G.time * 0.3) * 0.3;
    if (scene.userData.whirly) scene.userData.whirly.rotation.y += dt * (2 + Math.sin(G.time * 0.4));
    const galahsOut = ENV.night < 0.5;   // galahs roost at night, when the flying foxes are about
    for (const fl of flocks) fl.birds.forEach((b, i) => {
      b.visible = galahsOut && b.userData.q !== false; if (!b.visible) return;
      const a = G.time * fl.sp + i * 0.25, u = b.userData;
      const bx = fl.c.x + Math.cos(a) * fl.r + u.off.x, bz = fl.c.z + Math.sin(a) * fl.r + u.off.z;
      // low flocks follow the lie of the land, so they keep skimming just over the trees
      const by = fl.low ? Math.max(0, H(bx, bz)) + fl.hAbove + u.off.y * 0.5 + Math.sin(G.time * 0.7 + i) * 1.2 : fl.c.y + u.off.y + Math.sin(G.time + i) * 0.6;
      b.position.set(bx, by, bz);
      b.rotation.y = -a + (fl.sp > 0 ? 0 : Math.PI);
      const fp = Math.sin(G.time * 11 + u.o) * 0.6; u.pl.rotation.z = fp; u.pr.rotation.z = -fp;
    });
    // ambient birds
    G.ambT -= dt; if (G.ambT < 0) { G.ambT = rr(3, 9); (rnd() < 0.4 ? sfx.magpie : sfx.chirp)(); }
  }
  for (const b of balls) updateBallFx(b);
  // motes follow the viewer
  {
    const m = motes, cx = camera.position.x, cz = camera.position.z, cy = camera.position.y;
    for (let i = 0; i < m.base.length; i++) {
      const [bx, by, bz, ph] = m.base[i];
      let x = bx + Math.sin(G.time * 0.3 + ph) * 1.5, z = bz + Math.cos(G.time * 0.25 + ph) * 1.5;
      x = ((x - cx) % 50 + 75) % 50 - 25 + cx; z = ((z - cz) % 50 + 75) % 50 - 25 + cz;
      m.p[i * 3] = x; m.p[i * 3 + 1] = cy - 1.6 + by + Math.sin(G.time * 0.5 + ph) * 0.3; m.p[i * 3 + 2] = z;
    }
    m.pts.geometry.attributes.position.needsUpdate = true;
  }
  // sun and shadow box follow the camera
  const fx = camera.position.x, fz = camera.position.z;
  sun.target.position.set(fx, H(fx, fz), fz);
  sun.position.copy(sun.target.position).addScaledVector(ENV.light, 120);
  scene.userData.sky.position.copy(camera.position);
  if (active) { hudBalls(); hudFrame(dt); dogHud(); }
  // grass parts around you, Blue and the nearest birds
  PUSH[0].set(P.pos.x, 0, P.pos.z, G.state === 'menu' || G.state === 'over' ? 0 : 0.9);
  PUSH[1].set(dog.pos.x, 0, dog.pos.z, 0.7);
  for (let i = 0; i < 6; i++) { const c = cass[i]; if (c) PUSH[2 + i].set(c.pos.x, 0, c.pos.z, 0.8); else PUSH[2 + i].w = 0; }
  basket.glow.material.opacity = G.store > 0 && G.carry < 20 ? 0.5 + 0.4 * Math.sin(G.time * 3) : 0;
}
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ---------- boot
function boot(d) {
  let saved = 0;
  try { saved = parseInt(localStorage.getItem('cassowary-best') || '0', 10) || 0; } catch (e) {}
  G.best = Math.max(saved, (d && d.best) | 0);
  G.touch = MOBILE && !matchMedia('(pointer:fine)').matches;
  if (G.touch) {
    document.querySelector('#start .keys').innerHTML = '<kbd>Left side</kbd><span>drag to walk (push far to run)</span><kbd>Right side</kbd><span>drag to look</span><kbd>Throw</kbd><span>hold for a harder throw</span><kbd>Whistle</kbd><span>call Blue</span><kbd>Walk over</kbd><span>a ball to pick it up</span>';
    $('doghint').textContent = 'Tap Whistle to call';
  }
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ best: G.best }));
  applyQuality(qMode === 'auto' ? guessQuality() : qMode);
  $('load').remove();
  show('start', true);
  dogWanderTarget();
  P.pos.set(0, H(0, 8), 8);
  hudBalls();
  frame();
}
window.__game = { A, oink, batChatter, SAMP, sample, startAt, gameOver, staffStrike, STAFF_MOVES, bats, DAY_CYCLE, H, floors, boxes, groundAt, HOUSE, sfx, guide, ring, boomTarget, boomStats, wild, pigs, plane, ENV, planDust, maxBirds, applyQuality, tick, farmer, aimPoint, G, P, balls, booms, grantBoomerangs, switchWeapon, updateWaves, cass, dog, sheep, spawnCass, whistle, startCharge, release, keys, hitCass, newGame, camera, renderer, scene };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
}
</script>
</body>
</html>
