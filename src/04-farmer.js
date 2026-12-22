// ---------- the farmer
// A rigged, animated character model (Quaternius's CC0 "Adventurer", trimmed: no backpack) dressed as an
// Aussie farmer: checked work shirt, moleskins, brown elastic-sided boots and an Akubra-style hat.
// Its own walk, run, idle and death clips are blended by speed; the throws are layered on top by
// turning the right arm's bones.
const farmer = (() => {
  const gl = ASSETS.farmer, model = gl.scene;
  const root = new T.Group(); root.add(model); scene.add(root);
  const C = { Black: '#3a2418', Grey: '#70492b', Brown2: '#b9a07a', Brown: '#c9b28b', Green: '#4f7fa8', LightGreen: '#5d8db6', Skin: '#d8956c', Eyebrows: '#4a2e1c', Eye: '#1c120c', Hair: '#5a3a22', Gold: '#9c7a3c' };
  model.traverse(o => {
    if (!o.isMesh) return;
    const mk = m => new T.MeshStandardMaterial({ color: col(C[m.name] || '#999999'), skinning: !!o.isSkinnedMesh, noBlinds: true,
      pattern: (m.name === 'Green' || m.name === 'LightGreen') ? 'plaid' : '', patScale: 9 });
    o.material = Array.isArray(o.material) ? o.material.map(mk) : mk(o.material);
    o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
  });
  const B = {}; model.traverse(o => { if (o.isBone) B[o.name] = o; });
  root.updateMatrixWorld(true);
  // things that ride on bones: undo the armature's scale and turn them upright in the farmer's frame
  const _q = new T.Quaternion(), _s = new V3();
  const ride = (bone, obj, x, y, z) => {
    bone.getWorldScale(_s); bone.getWorldQuaternion(_q);
    const g = new T.Group(); g.scale.setScalar(1 / _s.x); g.quaternion.copy(_q).invert();
    const inner = new T.Group(); inner.position.set(x, y, z); inner.add(obj); g.add(inner); bone.add(g); return inner;
  };
  // Akubra-style hat: wide brim curled up at the sides, a pinched crown and a dark band
  const felt = new T.MeshStandardMaterial({ color: col('#7a5634'), noBlinds: true }), band = new T.MeshStandardMaterial({ color: col('#2b1d14'), noBlinds: true });
  const hat = new T.Group();
  const brimG = new T.RingGeometry(0.1, 0.24, 28, 2); brimG.rotateX(-Math.PI / 2);
  { const p = brimG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, Math.pow(Math.max(0, r - 0.12) / 0.12, 2) * 0.05 * (0.3 + Math.abs(x) / r)); } brimG.computeVertexNormals(); }
  const brim = new T.Mesh(brimG, new T.MeshStandardMaterial({ color: col('#7a5634'), noBlinds: true, side: T.DoubleSide })); brim.castShadow = true; hat.add(brim);
  const crownG = new T.CylinderGeometry(0.085, 0.112, 0.13, 20, 2); crownG.translate(0, 0.065, 0);
  { const p = crownG.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0.1) { p.setY(i, p.getY(i) - Math.abs(p.getX(i)) * 0.3); p.setX(i, p.getX(i) * 0.86); } } crownG.computeVertexNormals(); }
  const crown = new T.Mesh(crownG, felt); crown.castShadow = true; hat.add(crown);
  const bandM = new T.Mesh(new T.CylinderGeometry(0.113, 0.115, 0.03, 20, 1, true), band); bandM.position.y = 0.016; hat.add(bandM);
  hat.scale.set(1.05, 1, 1.12);
  ride(B.Head, hat, 0, 0.215, -0.005);
  // what the right hand holds
  const heldMat = ballMat.clone(); heldMat.blinds = false;   // never faded by the near-camera lines
  const hBall = new T.Mesh(ballGeo, heldMat); hBall.castShadow = true;
  const hBoom = new T.Mesh(boomGeo, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, noBlinds: true }));
  hBoom.scale.setScalar(1.5 * 1.25); hBoom.rotation.set(Math.PI / 2, 0, 0.3); hBoom.castShadow = true;
  const handR = ride(B.WristR, new T.Group(), 0, 0, 0);
  // the ball sits in the palm, between the wrist and the middle knuckles, not round the wrist
  const palmW = new V3(), knW = new V3(), iW = new V3(), pW = new V3(), hipW = new V3();
  B.WristR.getWorldPosition(palmW); (B.Middle2R || B.Middle1R).getWorldPosition(knW);
  B.Index1R.getWorldPosition(iW); B.Pinky1R.getWorldPosition(pW); B.Hips.getWorldPosition(hipW);
  // (this rig's finger roots all sit at the wrist, so the spot is set by eye: at the curl of the
  // fingers and a ball's width in front of them, held in the fingertips rather than round the hand)
  palmW.lerp(knW, 0.8); palmW.z += 0.065; palmW.y -= 0.01;
  const ballAt = ride(B.WristR, hBall, 0, 0, 0); ballAt.parent.updateMatrixWorld(true); ballAt.position.copy(ballAt.parent.worldToLocal(palmW.clone()));
  const boomAt = ride(B.WristR, hBoom, 0, 0, 0); boomAt.position.copy(ballAt.position);
  // a long torch for the night: carried in the left hand and pointed where you look
  const torchMesh = new T.Group();
  { const body = new T.Mesh(new T.CylinderGeometry(0.03, 0.026, 0.3, 10), new T.MeshStandardMaterial({ color: col('#26282b'), noBlinds: true })); body.rotation.x = Math.PI / 2; torchMesh.add(body);
    const head = new T.Mesh(new T.CylinderGeometry(0.045, 0.034, 0.07, 12), new T.MeshStandardMaterial({ color: col('#c9a23a'), noBlinds: true })); head.rotation.x = Math.PI / 2; head.position.z = 0.17; torchMesh.add(head);
    const lens = new T.Mesh(new T.CircleGeometry(0.04, 12), new T.MeshBasicMaterial({ color: 0xfff6d8 })); lens.position.z = 0.206; torchMesh.add(lens); }
  torchMesh.visible = false;
  const torchAt = ride(B.WristL, torchMesh, 0, -0.06, 0.03);
  const torch = new T.SpotLight(col('#fff1d0'), 0, 60, 0.21, 0.4, 1.1); torch.castShadow = false;
  scene.add(torch, torch.target);
  const beamGeo = new T.ConeGeometry(Math.tan(0.21) * 30, 30, 20, 1, true); beamGeo.translate(0, -15, 0); beamGeo.rotateX(-Math.PI / 2);
  const beam = new T.Mesh(beamGeo, new T.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
  beam.renderOrder = 5; beam.frustumCulled = false; scene.add(beam);
  const mixer = new T.AnimationMixer(model), A = {};
  for (const c of gl.animations) { const a = mixer.clipAction(c); a.play(); a.setEffectiveWeight(0); A[c.name] = a; }
  // every bone's resting pose, put back each frame before the clips and the throw turns are applied,
  // so a turn on a bone that the current clips don't move can never pile up frame after frame
  const rest = Object.values(B).map(b => [b, b.quaternion.clone()]);
  // The clips move the feet as separate targets, and blended or not they drift up to 10% off the
  // ends of the shins, which stretches the boots into long flat toes. Pin each foot to its own
  // ankle: where it sits on the shin in the resting pose.
  model.updateMatrixWorld(true);
  const ankles = [['LowerLegL', 'FootL'], ['LowerLegR', 'FootR']].map(([l, ft]) => {
    const leg = model.getObjectByName(l), foot = model.getObjectByName(ft);
    return leg && foot ? { leg, foot, off: leg.worldToLocal(foot.getWorldPosition(new V3())) } : null;
  }).filter(Boolean);
  return { root, model, B, A, mixer, rest, ankles, handR, hat, hBall, hBoom, torch, torchMesh, torchAt, beam, torchK: 0, yaw: Math.PI, phase: 0, idleT: 0, fall: 0, run: 0, land: 0, air: 0, throwK: 0 };
})();

// Turn a bone about an axis given in the farmer's own frame (x left, y up, z forward), on top of
// whatever pose the clips put it in.
const _fq = new T.Quaternion(), _fq2 = new T.Quaternion(), _fq3 = new T.Quaternion(), _fax = new V3();
const _ank = new V3();
function turnBone(bone, ax, ay, az, angle) {
  if (!angle) return;
  farmer.root.getWorldQuaternion(_fq3);
  _fax.set(ax, ay, az).normalize().applyQuaternion(_fq3);
  _fq.setFromAxisAngle(_fax, angle);
  bone.parent.getWorldQuaternion(_fq2);
  bone.getWorldQuaternion(_fq3);
  bone.quaternion.copy(_fq2.invert().multiply(_fq).multiply(_fq3));
  bone.updateMatrixWorld(true);
}

function animateFarmer(dt, speed) {
  const f = farmer, A = f.A;
  const air = !P.ground && G.state === 'play';
  f.air = lerp(f.air, air ? 1 : 0, Math.min(1, dt * 10));
  // blend weights: idle, walk below a stroll, run above; one shared phase keeps the feet in step
  const walkK = sstep(0.15, 1.0, speed), runK = sstep(1.8, 3.6, speed);
  const cyc = runK > 0.5 ? speed / lerp(3.6, 4.6, sstep(5, 8.4, speed)) : Math.max(speed, 0.6) / 1.45;
  f.phase = (f.phase + dt * cyc) % 1;
  f.idleT += dt;
  const fall = f.fall;
  const set = (n, w, t) => { const a = A[n]; if (!a) return; a.setEffectiveWeight(w); if (t !== undefined) a.time = t; };
  const live = 1 - fall;
  set('Idle', (1 - walkK) * (1 - f.air) * live, f.idleT % A.Idle.getClip().duration);
  set('Walk', walkK * (1 - runK) * (1 - f.air) * live, f.phase * A.Walk.getClip().duration);
  set('Run', (walkK * runK * (1 - f.air) + f.air) * live, (f.air > 0.5 ? 0.3 : f.phase) * A.Run.getClip().duration);
  set('Death', fall, fall * A.Death.getClip().duration * 0.98);
  for (const [b, q] of f.rest) b.quaternion.copy(q);
  f.mixer.update(0);
  if (f.ankles.length) {
    f.model.updateMatrixWorld(true);
    for (const k of f.ankles) { const w = k.leg.localToWorld(_ank.copy(k.off)); k.foot.parent.worldToLocal(w); k.foot.position.copy(w); }
  }
  f.root.position.set(P.pos.x, P.pos.y - f.land * 0.12, P.pos.z);
  f.root.rotation.set(0, f.yaw, 0);
  f.land = Math.max(0, f.land - dt * 3.5);
  f.root.updateMatrixWorld(true);
  if (fall > 0) { f.hBall.visible = f.hBoom.visible = false; return; }
  // throws layered over the gait
  const B = f.B, boom = G.weapon === 'boom';
  const ease = x => 1 - Math.pow(1 - x, 3);
  const ch = G.charging ? clamp(G.chargeT / 0.85, 0, 1) : 0;
  const t = G.throwAnim > 0 ? ease(1 - G.throwAnim) : 0;
  const throwing = G.charging || G.throwAnim > 0;
  f.throwK = lerp(f.throwK, throwing ? 1 : 0, Math.min(1, dt * (throwing ? 18 : 6)));
  const k = f.throwK;
  if (k > 0.01) {
    if (!boom) {
      // overhand: the arm comes up and back while you charge, then whips forward and down
      const sh = G.charging ? lerp(0.6, 2.5, ch) : lerp(2.5, -1.1, t);
      const el = G.charging ? lerp(0.3, 1.5, ch) : lerp(1.5, 0.1, t);
      const tw = G.charging ? -0.5 * ch : lerp(-0.5, 0.45, t);
      turnBone(B.Torso, 0, 1, 0, tw * k);
      turnBone(B.UpperArmR, 1, 0, 0, sh * k);
      turnBone(B.LowerArmR, 1, 0, 0, el * k);
      if (!f.torchK || f.torchK < 0.5) turnBone(B.UpperArmL, 1, 0, 0, -(G.charging ? 1.0 * ch : 1.0 * (1 - t)) * k);
    } else {
      // side-arm boomerang throw: arm out wide and back, then swept round across the body
      const sw = G.charging ? lerp(-0.4, -1.3, ch) : lerp(-1.3, 1.4, t);
      turnBone(B.Torso, 0, 1, 0, (G.charging ? -0.7 * ch : lerp(-0.7, 0.7, t)) * k);
      turnBone(B.UpperArmR, 0, 0, 1, -1.2 * k);
      turnBone(B.UpperArmR, 0, 1, 0, sw * k);
      turnBone(B.LowerArmR, 0, 1, 0, 0.3 * k);
    }
  }
  // at night the left arm holds the torch out in front, aimed where you look
  f.torchK = lerp(f.torchK, ENV.night > 0.45 ? 1 : 0, Math.min(1, dt * 3));
  if (f.torchK > 0.01) turnBone(B.UpperArmL, 1, 0, 0, -(1.3 + P.pitch * 0.8) * f.torchK);
  updateTorch();
  // look where you aim a little
  turnBone(B.Neck, 1, 0, 0, clamp(-P.pitch * 0.3, -0.22, 0.22));
  const justThrew = G.throwAnim > 0.15 && G.throwAnim < 1;
  f.hBall.visible = !boom && G.carry > 0 && !justThrew;
  f.hBoom.visible = boom && G.boomCarry > 0 && !justThrew;
}
function farmerHand(out) { farmer.root.updateMatrixWorld(true); return farmer.hBall.getWorldPosition(out); }

const _tp = new V3(), _td = new V3();
function updateTorch() {
  const f = farmer, on = f.torchK > 0.5 && f.fall < 0.5 && !G.fp;
  f.torchMesh.visible = f.torchK > 0.3 && !G.fp;
  f.torchAt.getWorldPosition(_tp);
  if (G.fp) _tp.copy(camera.position).add(_td.set(-0.25, -0.3, 0).applyQuaternion(camera.quaternion));
  camera.getWorldDirection(_td);
  f.torch.position.copy(_tp);
  f.torch.target.position.copy(_tp).addScaledVector(_td, 30);
  f.torch.intensity = lerp(f.torch.intensity, (on || (G.fp && ENV.night > 0.45)) ? 9 * ENV.night : 0, 0.2);
  f.beam.position.copy(_tp); f.beam.lookAt(f.torch.target.position);
  f.beam.material.opacity = 0.05 * f.torch.intensity / 9 * (1 + ENV.dust);
  // the torch body points the same way
  if (f.torchMesh.visible) { f.torchMesh.parent.updateMatrixWorld(true); const q = new T.Quaternion(); f.torchMesh.parent.getWorldQuaternion(q); f.torchMesh.quaternion.setFromUnitVectors(new V3(0, 0, 1), _td.clone().applyQuaternion(q.invert())); }
}
