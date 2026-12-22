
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
    if (e.code === 'KeyP' || (e.code === 'Escape' && (G.noLock || !G.locked))) pause();
  }
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('wheel', e => { if (G.state === 'play' && G.boomTier && Math.abs(e.deltaY) > 20) switchWeapon(); }, { passive: true });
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
  const g = H(P.pos.x, P.pos.z);
  if (P.jumpBuf > 0 && (P.ground || P.coyote > 0) && P.vy <= 0) { P.vy = 5.4; P.ground = false; P.coyote = 0; P.jumpBuf = 0; }
  P.vy -= 15 * dt; P.pos.y += P.vy * dt;
  if (P.pos.y <= g || (P.ground && P.vy <= 0 && P.pos.y - g < 0.3)) { if (!P.ground && P.vy < -2.5) farmer.land = clamp(-P.vy / 8, 0.3, 1); P.pos.y = g; P.vy = 0; P.ground = true; } else P.ground = false;
  const hs = Math.hypot(P.vel.x, P.vel.z);
  if (P.ground) P.bob += hs * dt * 1.7;
  if (G.charging) G.chargeT += dt;
  G.throwAnim = Math.max(0, G.throwAnim - dt * 3.2);
  // the farmer turns toward where they walk, and toward the crosshair when throwing
  const aimYaw = P.yaw + Math.PI;
  if (G.charging || G.throwAnim > 0 || G.fp) farmer.yaw += angDiff(farmer.yaw, aimYaw) * Math.min(1, dt * 16);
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
  // don't sink into the ground or walls behind
  let d = want;
  for (; d > 1.0; d -= 0.25) {
    const x = tx - fx * d, y = ty - fy * d, z = tz - fz * d;
    if (y < H(x, z) + 0.35) continue;
    let hit = false;
    for (const b of boxes) if (b.who === 'all' && x > b.x0 - 0.3 && x < b.x1 + 0.3 && z > b.z0 - 0.3 && z < b.z1 + 0.3 && y < H(x, z) + b.h) { hit = true; break; }
    if (!hit) break;
  }
  camDist = lerp(camDist, d, Math.min(1, dt * (d < camDist ? 20 : 4)));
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
  for (const b of booms) { b.state = 'pool'; b.g.visible = false; b.glow.visible = false; }
  lastHeld = -1; hudBalls();
}
function newGame() {
  clearWorld();
  Object.assign(G, { score: 0, wave: 1, levelT: 0, spawnT: 4, carry: 20, store: 300, weapon: 'ball', boomCarry: 0, boomTier: 0, off: 0, charging: false, dieT: 0 });
  $('hscore').textContent = 0; $('hwave').textContent = 1;
  P.pos.set(0, H(0, 8), 8); P.vel.set(0, 0, 0); P.yaw = 0; P.pitch = -0.12; P.roll = 0; P.vy = 0;
  farmer.fall = 0; farmer.yaw = Math.PI; camDist = 3.8;
  dog.pos.set(-4, 0, 2); dog.state = 'sit'; dog.t = 0; dog.bored = 6; dog.fatigue = 0; dog.prey = null; dog.zzz.visible = false;
  $('vig').style.opacity = 0;
  show('start', false); show('over', false); show('pause', false);
  $('hud').classList.add('on');
  $('touch').classList.toggle('on', !!G.touch);
  arm.visible = true;
  lastHeld = -1; hudBalls();
  banner('Level 1', 'They are stirring in the scrub', 2.5);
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
  show('over', true);
  if (document.pointerLockElement) document.exitPointerLock();
}
$('go').addEventListener('click', newGame);
$('again').addEventListener('click', newGame);
$('resume').addEventListener('click', resume);

// ---------- main loop
const clock = new T.Clock();
let menuA = 0;
function frame() {
  requestAnimationFrame(frame);
  if (window.__noRender) return;
  tick(Math.min(clock.getDelta(), 0.05));
  renderer.render(scene, camera);
}
function tick(dt) {
  G.time += dt; U.time.value = G.time;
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
    P.pos.y = H(P.pos.x, P.pos.z);
    farmer.fall = k; farmer.yaw = away + Math.PI;
    if (G.fp) { camera.position.set(P.pos.x, P.pos.y + lerp(1.65, 0.35, k), P.pos.z); camera.rotation.set(lerp(P.pitch, 0.5, k), P.yaw + k * 0.4, k * 0.9); }
    else { P.pitch = lerp(P.pitch, -0.45, dt * 2); placeCamera(dt, 0); }
    farmer.root.position.copy(P.pos); farmer.root.rotation.set(-farmer.fall * 1.45, farmer.yaw, 0, 'YXZ');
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
    for (const c of cass) updateCass(c, dt);
    for (let i = cass.length - 1; i >= 0; i--) if (!cass[i].alive) { scene.remove(cass[i].g); cass.splice(i, 1); }
    for (const s of sheep) updateSheep(s, dt);
    updateDog(dt);
    if (windWheel) windWheel.rotation.z -= dt * 2.4;
    if (scene.userData.hoist) scene.userData.hoist.rotation.y = Math.sin(G.time * 0.3) * 0.3;
    for (const fl of flocks) fl.birds.forEach((b, i) => {
      const a = G.time * fl.sp + i * 0.25, u = b.userData;
      b.position.set(fl.c.x + Math.cos(a) * fl.r + u.off.x, fl.c.y + u.off.y + Math.sin(G.time + i) * 0.6, fl.c.z + Math.sin(a) * fl.r + u.off.z);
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
  sun.position.copy(sun.target.position).addScaledVector(SUN, 120);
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
  $('load').remove();
  show('start', true);
  dogWanderTarget();
  P.pos.set(0, H(0, 8), 8);
  hudBalls();
  frame();
}
window.__game = { tick, farmer, aimPoint, G, P, balls, booms, grantBoomerangs, switchWeapon, updateWaves, cass, dog, sheep, spawnCass, whistle, startCharge, release, keys, hitCass, newGame, camera, renderer, scene };
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? {});
}
</script>
</body>
</html>
