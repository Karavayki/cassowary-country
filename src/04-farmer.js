
// ---------- the farmer: an original stylised Aussie character
// One smooth skinned body (legs, torso and arms bend at real joints, like a rigged character),
// with rigid head, hat, hands and boots riding on the bones. Animated procedurally below.
const farmer = (() => {
  const shirtTex = canvasTex(64, 64, (g) => { g.fillStyle = '#4f7fa8'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(20,35,60,.45)'; for (let i = 0; i < 64; i += 16) { g.fillRect(i, 0, 6, 64); g.fillRect(0, i, 64, 6); } g.fillStyle = 'rgba(255,245,220,.25)'; for (let i = 10; i < 64; i += 16) { g.fillRect(i, 0, 2, 64); g.fillRect(0, i, 64, 2); } }, [3, 3]);
  const skinM = o => new T.MeshStandardMaterial(Object.assign({ noBlinds: true, skinning: true }, o));
  const rigM = o => new T.MeshStandardMaterial(Object.assign({ noBlinds: true }, o));
  const SKIN = '#d8956c';
  const M = {
    shirt: skinM({ map: shirtTex }), pants: skinM({ color: col('#a58c5a') }), arms: skinM({ color: col(SKIN) }),
    collar: rigM({ map: shirtTex }),
    skin: rigM({ color: col(SKIN) }), boot: rigM({ color: col('#5b3a22') }), sole: rigM({ color: col('#2e1f14') }),
    hat: rigM({ color: col('#7d5634') }), band: rigM({ color: col('#3a2616') }), dark: rigM({ color: col('#2a1e16') }),
    white: rigM({ color: col('#f4efe6') }), cheek: rigM({ color: col('#e48a6c') }), brow: rigM({ color: col('#7a4a26') })
  };
  const root = new T.Group(); scene.add(root);

  // skeleton, in the bind pose (standing straight, arms down, feet at y = 0)
  const B = {}, bones = [];
  const bone = (name, parent, x, y, z) => { const b = new T.Bone(); b.name = name; b.position.set(x, y, z); (parent || root).add(b); B[name] = b; bones.push(b); return b; };
  bone('hips', null, 0, 0.93, 0);
  bone('spine', B.hips, 0, 0.12, 0);
  bone('chest', B.spine, 0, 0.2, 0);
  bone('neck', B.chest, 0, 0.25, 0);
  bone('head', B.neck, 0, 0.08, 0);
  const SIDES = [['R', -1], ['L', 1]];
  for (const [n, s] of SIDES) {
    bone('thigh' + n, B.hips, s * 0.1, -0.03, 0);
    bone('shin' + n, B['thigh' + n], 0, -0.43, 0.01);
    bone('foot' + n, B['shin' + n], 0, -0.41, -0.01);
    bone('upper' + n, B.chest, s * 0.215, 0.18, 0);
    bone('fore' + n, B['upper' + n], 0, -0.27, 0);
    bone('hand' + n, B['fore' + n], 0, -0.25, 0.01);
  }
  root.updateMatrixWorld(true);
  const W = n => B[n].getWorldPosition(new V3());
  const I = n => bones.indexOf(B[n]);

  // skinned pieces: smooth tubes and lathes, weighted across each joint
  const blend = (a, b, t) => [[I(a), 1 - t], [I(b), t]];
  function skinWeights(g, wf) {
    const p = g.attributes.position, si = [], sw = [];
    for (let i = 0; i < p.count; i++) {
      const w = wf(p.getX(i), p.getY(i), p.getZ(i));
      si.push(w[0][0], w[1] ? w[1][0] : 0, 0, 0); sw.push(w[0][1], w[1] ? w[1][1] : 0, 0, 0);
    }
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4));
    return g;
  }
  function tube(top, bot, radius, wf) {
    const len = top.y - bot.y, g = new T.CylinderGeometry(1, 1, len, 14, 20, true).toNonIndexed();
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = 0.5 - p.getY(i) / len; // 0 at the top, 1 at the bottom
      const r = radius(t);
      p.setXYZ(i, p.getX(i) * r + lerp(top.x, bot.x, t), lerp(top.y, bot.y, t), p.getZ(i) * r * 0.92 + lerp(top.z, bot.z, t));
    }
    g.computeVertexNormals();
    return skinWeights(g, wf);
  }
  function lathe(profile, wf, zScale = 0.78) {
    const g = new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), 24).toNonIndexed();
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * zScale);
    g.computeVertexNormals();
    return skinWeights(g, wf);
  }
  function mergeSkinned(list) {
    const out = new T.BufferGeometry();
    for (const k of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) {
      const arr = [], size = list[0].attributes[k].itemSize;
      for (const g of list) arr.push(...g.attributes[k].array);
      out.setAttribute(k, k === 'skinIndex' ? new T.Uint16BufferAttribute(arr, size) : new T.Float32BufferAttribute(arr, size));
    }
    return out;
  }
  const torsoW = (x, y) => {
    if (y < 1.0) return [[I('hips'), 1]];
    if (y < 1.13) return blend('hips', 'spine', sstep(1.0, 1.13, y));
    if (y < 1.32) return blend('spine', 'chest', sstep(1.16, 1.3, y));
    return [[I('chest'), 1]];
  };
  const pantsG = [lathe([[0.0, 0.84], [0.15, 0.85], [0.19, 0.9], [0.195, 0.98], [0.185, 1.05]], torsoW)];
  const shirtG = [lathe([[0.19, 1.0], [0.182, 1.1], [0.2, 1.2], [0.232, 1.3], [0.235, 1.38], [0.2, 1.45], [0.11, 1.5], [0.0, 1.52]], torsoW)];
  const armG = [];
  for (const [n] of SIDES) {
    const hip = W('thigh' + n), knee = W('shin' + n), ankle = W('foot' + n);
    const top = new V3(hip.x, hip.y + 0.04, hip.z), bot = new V3(ankle.x, ankle.y - 0.02, ankle.z);
    const kneeT = (top.y - knee.y) / (top.y - bot.y);
    pantsG.push(tube(top, bot,
      t => t < kneeT ? lerp(0.095, 0.07, t / kneeT) : lerp(0.07, 0.055, (t - kneeT) / (1 - kneeT)) + 0.012 * Math.sin(Math.PI * clamp((t - kneeT) / (1 - kneeT) * 1.4, 0, 1)),
      (x, y) => blend('thigh' + n, 'shin' + n, sstep(knee.y + 0.07, knee.y - 0.07, y))));
    const sh = W('upper' + n), el = W('fore' + n), wr = W('hand' + n);
    const armW = (x, y) => blend('upper' + n, 'fore' + n, sstep(el.y + 0.06, el.y - 0.06, y));
    shirtG.push(tube(new V3(sh.x, sh.y + 0.05, sh.z), new V3(el.x, el.y - 0.05, el.z), t => lerp(0.078, 0.066, t) + (t > 0.82 ? 0.01 : 0), armW)); // rolled cuff
    armG.push(tube(new V3(el.x, el.y + 0.09, el.z), new V3(wr.x, wr.y - 0.02, wr.z), t => lerp(0.056, 0.044, t), armW));
  }
  const skeleton = new T.Skeleton(bones);
  for (const [geos, m] of [[pantsG, M.pants], [shirtG, M.shirt], [armG, M.arms]]) {
    const sm = new T.SkinnedMesh(mergeSkinned(geos), m);
    sm.castShadow = true; sm.frustumCulled = false;
    root.add(sm); root.updateMatrixWorld(true); sm.bind(skeleton);
  }

  // rigid parts that ride on the bones
  const mk = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  const belt = mk(new T.TorusGeometry(0.19, 0.022, 6, 24), M.dark, B.hips, 0, 0.1, 0); belt.rotation.x = Math.PI / 2; belt.scale.set(1, 0.79, 1);
  mk(new T.BoxGeometry(0.06, 0.045, 0.02), M.white, B.hips, 0, 0.1, 0.152);
  const collar = mk(new T.TorusGeometry(0.085, 0.025, 6, 16), M.collar, B.chest, 0, 0.22, 0.01); collar.rotation.x = Math.PI / 2 - 0.2;
  // head
  mk(new T.CylinderGeometry(0.06, 0.07, 0.12, 10), M.skin, B.neck, 0, 0.02, 0);
  const skull = mk(new T.SphereGeometry(0.16, 20, 16), M.skin, B.head, 0, 0.14, 0.01); skull.scale.set(0.95, 1.05, 0.98);
  mk(new T.SphereGeometry(0.036, 10, 8), M.cheek, B.head, 0, 0.12, 0.165).scale.set(1, 0.9, 1.1); // nose
  for (const s of [-1, 1]) {
    const eye = mk(new T.SphereGeometry(0.02, 10, 8), M.dark, B.head, s * 0.058, 0.17, 0.14); eye.scale.set(1, 1.25, 0.6);
    mk(new T.SphereGeometry(0.036, 8, 6), M.skin, B.head, s * 0.155, 0.13, 0.0).scale.set(0.45, 1, 0.8); // ears
    const brow = mk(new T.BoxGeometry(0.055, 0.013, 0.012), M.brow, B.head, s * 0.058, 0.215, 0.145); brow.rotation.z = s * 0.18;
    mk(new T.SphereGeometry(0.03, 8, 6), M.cheek, B.head, s * 0.09, 0.1, 0.13).scale.set(1, 0.6, 0.4); // rosy cheeks
  }
  const smile = mk(new T.TorusGeometry(0.035, 0.008, 6, 12, Math.PI), M.dark, B.head, 0, 0.07, 0.15); smile.rotation.z = Math.PI;
  // wide-brim hat with a dented crown and a band
  const hat = new T.Group(); hat.position.set(0, 0.26, 0); hat.rotation.x = -0.1; B.head.add(hat);
  const brimG = new T.CylinderGeometry(0.34, 0.34, 0.018, 32, 1);
  { const p = brimG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, p.getY(i) + Math.max(0, r - 0.2) * 0.35 * Math.abs(x) / (r || 1)); } brimG.computeVertexNormals(); }
  mk(brimG, M.hat, hat, 0, 0, 0).scale.set(1, 1, 0.9);
  mk(new T.CylinderGeometry(0.15, 0.175, 0.16, 24), M.hat, hat, 0, 0.09, 0).scale.set(1, 1, 0.86);
  mk(new T.CylinderGeometry(0.178, 0.178, 0.035, 24), M.band, hat, 0, 0.03, 0).scale.set(1, 1, 0.87);
  const crown = mk(new T.SphereGeometry(0.15, 18, 8, 0, TAU, 0, Math.PI / 2), M.hat, hat, 0, 0.165, 0); crown.scale.set(1, 0.32, 0.86);
  mk(new T.BoxGeometry(0.04, 0.02, 0.2), M.band, hat, 0, 0.21, 0); // the pinch along the crown
  // mitten hands with a thumb
  for (const [n, s] of SIDES) {
    const h = mk(new T.SphereGeometry(0.055, 12, 10), M.skin, B['hand' + n], 0, -0.045, 0.01); h.scale.set(0.8, 1.15, 1);
    const th = mk(new T.SphereGeometry(0.025, 8, 6), M.skin, B['hand' + n], -s * 0.035, -0.02, 0.04); th.scale.set(1, 1.6, 1);
  }
  // elastic-sided boots with a sole and a rounded toe
  for (const [n] of SIDES) {
    const f = B['foot' + n];
    mk(new T.CylinderGeometry(0.068, 0.078, 0.13, 14), M.boot, f, 0, 0.02, -0.005);
    mk(new T.SphereGeometry(0.075, 14, 10), M.boot, f, 0, -0.025, 0.07).scale.set(0.95, 0.62, 1.45);
    mk(new T.BoxGeometry(0.13, 0.025, 0.27), M.sole, f, 0, -0.06, 0.045);
  }
  // what the right hand holds (the right hand is on the -x side when facing +z)
  const hBall = new T.Mesh(ballGeo, ballMat); hBall.position.set(0, -0.09, 0.06); hBall.castShadow = true; B.handR.add(hBall);
  const hBoom = new T.Mesh(boomGeo, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, noBlinds: true }));
  hBoom.scale.setScalar(1.5); hBoom.position.set(0, -0.09, 0.06); hBoom.rotation.set(Math.PI / 2, 0, 0.3); hBoom.castShadow = true; B.handR.add(hBoom);

  const legs = SIDES.map(([n]) => ({ hip: B['thigh' + n], knee: B['shin' + n], foot: B['foot' + n] }));
  const arms = SIDES.map(([n, s]) => ({ sh: B['upper' + n], el: B['fore' + n], hand: B['hand' + n], s }));
  return { root, B, legs, arms, R: arms[0], hBall, hBoom, yaw: Math.PI, phase: 0, fall: 0, run: 0, land: 0 };
})();

// Procedural gait built from the classic walk-cycle poses: contact (legs apart, body low),
// passing (legs together, body high), knees that fold through the swing, feet that roll from
// heel to toe, hips and shoulders that counter-rotate, and arms that swing with soft elbows.
function animateFarmer(dt, speed) {
  const f = farmer, B = f.B;
  const air = !P.ground;
  const k = clamp(speed / 2.5, 0, 1);
  f.run = lerp(f.run, clamp((speed - 5.2) / 2.6, 0, 1), Math.min(1, dt * 6));
  const R = f.run;
  f.phase += dt * speed * TAU / lerp(1.5, 2.6, R);   // one cycle = two steps
  const ph = f.phase;
  const throwing = G.charging || G.throwAnim > 0;
  const boom = G.weapon === 'boom';
  const ch = G.charging ? clamp(G.chargeT / 0.85, 0, 1) : 0;
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  const L = (o, prop, v, r = 16) => { o[prop] = lerp(o[prop], v, Math.min(1, dt * r)); };
  const breathe = Math.sin(G.time * 2.1) * (1 - k);

  // legs
  f.legs.forEach((l, i) => {
    const p = ph + (i ? Math.PI : 0);
    const s = Math.sin(p), c = Math.cos(p);
    const swing = Math.max(0, c);                        // leg travelling forward, foot in the air
    let hip = -s * lerp(0.5, 0.85, R) * k;
    let knee = (lerp(0.1, 0.25, R) + Math.pow(swing, 1.3) * lerp(1.05, 1.75, R) + Math.max(0, -c) * Math.max(0, s) * 0.2) * k;
    let foot = -(hip + knee) * 0.95;                     // keep the sole roughly level...
    if (s < -0.2 && c > -0.6) foot += (-s - 0.2) * 0.9 * k; // ...rolling onto the toe as the leg trails
    if (s > 0.6 && c < 0.2) foot -= 0.25 * k;            // ...and landing heel first
    if (air) { hip = i ? -0.7 : 0.25; knee = i ? 1.35 : 0.55; foot = -0.25; }
    else if (k < 0.05) { hip = 0.03 * (i ? 1 : -1); knee = 0.07; foot = -0.07; }
    L(l.hip.rotation, 'x', hip, 18); L(l.knee.rotation, 'x', knee, 18); L(l.foot.rotation, 'x', foot, 18);
    L(l.hip.rotation, 'z', (i ? 1 : -1) * 0.03, 8);
  });
  // body: lowest at contact, highest when passing; a little dip after landing
  f.land = Math.max(0, f.land - dt * 4);
  const bob = (Math.abs(Math.cos(ph)) - 0.6) * lerp(0.035, 0.065, R) * k;
  L(B.hips.position, 'y', 0.93 - 0.025 * k - 0.04 * R + bob - f.land * 0.12 + (air ? 0.02 : 0), 20);
  L(B.hips.rotation, 'y', Math.sin(ph) * lerp(0.14, 0.2, R) * k, 12);
  L(B.hips.rotation, 'z', Math.cos(ph) * 0.05 * k * (1 - R), 10);
  L(B.spine.rotation, 'x', lerp(0.04, 0.24, R) * k + (air ? -0.08 : 0), 10);
  let twist = -Math.sin(ph) * lerp(0.2, 0.28, R) * k;  // shoulders turn against the hips
  // arms swing against the legs, elbows soften as they come forward
  f.arms.forEach((a, i) => {
    const s = Math.sin(ph + (i ? 0 : Math.PI));
    L(a.sh.rotation, 'x', -s * lerp(0.45, 0.9, R) * k + (air ? -0.9 : 0) + breathe * 0.02, 14);
    L(a.sh.rotation, 'z', a.s * (0.1 + 0.05 * k + (air ? 0.6 : 0)), 10);
    L(a.sh.rotation, 'y', 0, 10);
    L(a.el.rotation, 'x', -(0.25 + Math.max(0, s) * 0.55 * k + R * 1.0 + (air ? 0.5 : 0)), 14);
    L(a.hand.rotation, 'x', -0.1, 10);
  });
  const Rt = f.R;
  if (throwing) {
    const t = G.throwAnim > 0 ? ease(1 - G.throwAnim) : 0;
    if (!boom) {
      // overhand: arm comes up and back while charging, whips forward on release
      const back = G.charging ? 0.6 + ch * 2.1 : lerp(2.7, -0.9, t);
      Rt.sh.rotation.x = lerp(Rt.sh.rotation.x, back, Math.min(1, dt * (G.charging ? 10 : 40)));
      Rt.sh.rotation.z = lerp(Rt.sh.rotation.z, -0.25, Math.min(1, dt * 20));
      Rt.el.rotation.x = lerp(Rt.el.rotation.x, G.charging ? -1.4 * ch - 0.3 : lerp(-1.6, -0.1, t), Math.min(1, dt * 30));
      twist = G.charging ? 0.45 * ch : lerp(0.45, -0.35, t);
      f.arms[1].sh.rotation.x = lerp(f.arms[1].sh.rotation.x, -0.9 * (G.charging ? ch : 1 - t), Math.min(1, dt * 12));
      f.legs[1].hip.rotation.x = lerp(f.legs[1].hip.rotation.x, -0.35 * (G.charging ? ch : 1 - t), Math.min(1, dt * 10)); // step into it
    } else {
      // side-arm boomerang throw: arm out wide and back, then swept across the body
      Rt.sh.rotation.z = lerp(Rt.sh.rotation.z, -1.35, Math.min(1, dt * 20));
      Rt.sh.rotation.x = lerp(Rt.sh.rotation.x, 0.0, Math.min(1, dt * 20));
      Rt.sh.rotation.y = lerp(Rt.sh.rotation.y, G.charging ? -0.9 * ch : lerp(-1.2, 1.3, t), Math.min(1, dt * (G.charging ? 10 : 40)));
      Rt.el.rotation.x = lerp(Rt.el.rotation.x, -0.5, Math.min(1, dt * 20));
      twist = G.charging ? 0.7 * ch : lerp(0.8, -0.7, t);
    }
  }
  L(B.chest.rotation, 'y', twist, 18);
  L(B.chest.rotation, 'x', breathe * 0.015, 6);
  // the hand shows what you're carrying, except right after it's thrown
  const justThrew = G.throwAnim > 0.15 && G.throwAnim < 1;
  f.hBall.visible = !boom && G.carry > 0 && !justThrew;
  f.hBoom.visible = boom && G.boomCarry > 0 && !justThrew;
  // the head steadies against the body's motion and follows the aim a little
  L(B.head.rotation, 'x', -P.pitch * 0.4 - B.spine.rotation.x * 0.6, 10);
  L(B.head.rotation, 'y', -twist * 0.5, 10);
  f.root.position.set(P.pos.x, P.pos.y, P.pos.z);
  f.root.rotation.set(-f.fall * 1.45, f.yaw, 0, 'YXZ');
}
function farmerHand(out) { farmer.root.updateMatrixWorld(); return farmer.B.handR.getWorldPosition(out); }
