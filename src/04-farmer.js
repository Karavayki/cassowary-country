
// ---------- the farmer: an original stylised Aussie character, built from simple rounded parts
const farmer = (() => {
  const cm = o => new T.MeshStandardMaterial(Object.assign({ noBlinds: true }, o));
  const shirtTex = canvasTex(64, 64, (g) => { g.fillStyle = '#4f7fa8'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(20,35,60,.45)'; for (let i = 0; i < 64; i += 16) { g.fillRect(i, 0, 6, 64); g.fillRect(0, i, 64, 6); } g.fillStyle = 'rgba(255,245,220,.25)'; for (let i = 10; i < 64; i += 16) { g.fillRect(i, 0, 2, 64); g.fillRect(0, i, 64, 2); } }, [2, 2]);
  const M = {
    shirt: cm({ map: shirtTex }), skin: cm({ color: col('#d8956c') }), pants: cm({ color: col('#a8915f') }),
    boot: cm({ color: col('#5b3a22') }), hat: cm({ color: col('#7d5634') }), band: cm({ color: col('#3a2616') }),
    dark: cm({ color: col('#2a1e16') }), white: cm({ color: col('#f4efe6') })
  };
  const mk = (g, m, parent, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; parent.add(o); return o; };
  const root = new T.Group(); scene.add(root);
  const hips = new T.Group(); hips.position.y = 0.92; root.add(hips);
  mk(new T.SphereGeometry(0.19, 14, 10), M.pants, hips, 0, 0.02, 0).scale.set(1, 0.75, 0.8);
  // legs
  const legs = [];
  for (const s of [-1, 1]) {
    const hip = new T.Group(); hip.position.set(s * 0.1, -0.02, 0); hips.add(hip);
    mk(new T.CylinderGeometry(0.085, 0.075, 0.44, 10), M.pants, hip, 0, -0.22, 0);
    const knee = new T.Group(); knee.position.y = -0.44; hip.add(knee);
    mk(new T.CylinderGeometry(0.07, 0.06, 0.4, 10), M.pants, knee, 0, -0.2, 0);
    const boot = mk(new T.SphereGeometry(0.09, 12, 8), M.boot, knee, 0, -0.43, 0.04); boot.scale.set(0.9, 0.7, 1.5);
    legs.push({ hip, knee });
  }
  // torso
  const torso = new T.Group(); torso.position.y = 0.08; hips.add(torso);
  mk(new T.SphereGeometry(0.24, 16, 12), M.shirt, torso, 0, 0.26, 0).scale.set(1, 1.25, 0.78);
  mk(new T.CylinderGeometry(0.2, 0.19, 0.12, 14), M.dark, torso, 0, 0.02, 0); // belt
  mk(new T.BoxGeometry(0.06, 0.05, 0.03), M.white, torso, 0, 0.02, 0.19);
  // head and hat
  const head = new T.Group(); head.position.y = 0.6; torso.add(head);
  mk(new T.CylinderGeometry(0.06, 0.07, 0.1, 10), M.skin, head, 0, -0.05, 0);
  const skull = mk(new T.SphereGeometry(0.15, 18, 14), M.skin, head, 0, 0.1, 0); skull.scale.set(0.95, 1.05, 0.98);
  mk(new T.SphereGeometry(0.035, 10, 8), cm({ color: col('#e07f62') }), head, 0, 0.08, 0.15);
  for (const s of [-1, 1]) {
    mk(new T.SphereGeometry(0.018, 8, 6), M.dark, head, s * 0.055, 0.13, 0.13);
    mk(new T.SphereGeometry(0.035, 8, 6), M.skin, head, s * 0.145, 0.1, 0).scale.set(0.5, 1, 0.8);
    const brow = mk(new T.BoxGeometry(0.05, 0.012, 0.01), cm({ color: col('#7a4a26') }), head, s * 0.055, 0.17, 0.14); brow.rotation.z = s * 0.15;
  }
  const smile = mk(new T.TorusGeometry(0.035, 0.007, 6, 12, Math.PI), M.dark, head, 0, 0.03, 0.135); smile.rotation.z = Math.PI;
  const hat = new T.Group(); hat.position.y = 0.2; hat.rotation.x = -0.08; head.add(hat);
  const brim = mk(new T.CylinderGeometry(0.33, 0.33, 0.02, 28), M.hat, hat, 0, 0, 0); brim.scale.set(1, 1, 0.92);
  mk(new T.CylinderGeometry(0.15, 0.17, 0.16, 20), M.hat, hat, 0, 0.09, 0).scale.set(1, 1, 0.85);
  mk(new T.CylinderGeometry(0.172, 0.172, 0.035, 20), M.band, hat, 0, 0.03, 0).scale.set(1, 1, 0.86);
  mk(new T.SphereGeometry(0.15, 14, 8, 0, TAU, 0, Math.PI / 2), M.hat, hat, 0, 0.16, 0).scale.set(1, 0.35, 0.85);
  // arms
  const arms = [];
  for (const s of [-1, 1]) {
    const sh = new T.Group(); sh.position.set(s * 0.26, 0.44, 0); torso.add(sh);
    mk(new T.SphereGeometry(0.075, 10, 8), M.shirt, sh, 0, 0, 0);
    mk(new T.CylinderGeometry(0.068, 0.06, 0.26, 10), M.shirt, sh, 0, -0.13, 0);
    const el = new T.Group(); el.position.y = -0.27; sh.add(el);
    mk(new T.CylinderGeometry(0.052, 0.045, 0.25, 10), M.skin, el, 0, -0.12, 0);
    const hand = new T.Group(); hand.position.y = -0.27; el.add(hand);
    mk(new T.SphereGeometry(0.055, 10, 8), M.skin, hand, 0, 0, 0.01).scale.set(0.9, 1.1, 1);
    arms.push({ sh, el, hand, s });
  }
  // what the right hand holds (the right hand is on the -x side when facing +z)
  const R = arms[0];
  const hBall = new T.Mesh(ballGeo, ballMat); hBall.position.set(0, -0.05, 0.05); hBall.castShadow = true; R.hand.add(hBall);
  const hBoom = new T.Mesh(boomGeo, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, noBlinds: true }));
  hBoom.scale.setScalar(1.5); hBoom.position.set(0, -0.06, 0.05); hBoom.rotation.set(Math.PI / 2, 0, 0.3); hBoom.castShadow = true; R.hand.add(hBoom);
  return { root, hips, torso, head, hat, legs, arms, R, hBall, hBoom, yaw: Math.PI, phase: 0, fall: 0 };
})();
const _hp = new V3();
function animateFarmer(dt, speed) {
  const f = farmer, k = clamp(speed / 5, 0, 1.6);
  f.phase += dt * (3 + speed * 1.55);
  const s = Math.sin(f.phase), c = Math.cos(f.phase);
  const air = !P.ground;
  const throwing = G.charging || G.throwAnim > 0;
  const boom = G.weapon === 'boom';
  const ch = G.charging ? clamp(G.chargeT / 0.85, 0, 1) : 0;
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  const L = (o, prop, v, r = 14) => { o[prop] = lerp(o[prop], v, Math.min(1, dt * r)); };
  // legs
  f.legs.forEach((l, i) => {
    const ph = i ? -1 : 1;
    L(l.hip.rotation, 'x', air ? (i ? -0.5 : 0.3) : -s * ph * 0.75 * k);
    L(l.knee.rotation, 'x', air ? 0.8 : Math.max(0, -c * ph) * 1.1 * k + 0.05);
  });
  f.hips.position.y = 0.92 + Math.abs(s) * 0.045 * k - (air ? 0 : 0.02 * k);
  L(f.torso.rotation, 'x', 0.08 * k + (air ? -0.1 : 0));
  // arms swing opposite to the legs
  f.arms.forEach((a, i) => {
    const ph = i ? 1 : -1;
    L(a.sh.rotation, 'x', s * ph * 0.6 * k + (air ? -0.6 : 0));
    L(a.sh.rotation, 'z', a.s * (0.12 + (air ? 0.5 : 0)));
    L(a.el.rotation, 'x', -0.25 - 0.5 * k);
    L(a.sh.rotation, 'y', 0);
  });
  let twist = 0;
  const R = f.R;
  if (throwing) {
    const t = G.throwAnim > 0 ? ease(1 - G.throwAnim) : 0;
    if (!boom) {
      // overhand: arm comes up and back while charging, whips forward on release
      const back = G.charging ? 0.6 + ch * 2.1 : lerp(2.7, -0.9, t);
      R.sh.rotation.x = lerp(R.sh.rotation.x, back, Math.min(1, dt * (G.charging ? 10 : 40)));
      R.sh.rotation.z = lerp(R.sh.rotation.z, -0.25, Math.min(1, dt * 20));
      R.el.rotation.x = lerp(R.el.rotation.x, G.charging ? -1.4 * ch - 0.3 : lerp(-1.6, -0.1, t), Math.min(1, dt * 30));
      twist = G.charging ? 0.45 * ch : lerp(0.45, -0.35, t);
      f.arms[1].sh.rotation.x = lerp(f.arms[1].sh.rotation.x, -0.9 * (G.charging ? ch : 1 - t), Math.min(1, dt * 12));
    } else {
      // side-arm boomerang throw: arm out wide and back, then swept across the body
      R.sh.rotation.z = lerp(R.sh.rotation.z, -1.35, Math.min(1, dt * 20));
      R.sh.rotation.x = lerp(R.sh.rotation.x, 0.0, Math.min(1, dt * 20));
      R.sh.rotation.y = lerp(R.sh.rotation.y, G.charging ? -0.9 * ch : lerp(-1.2, 1.3, t), Math.min(1, dt * (G.charging ? 10 : 40)));
      R.el.rotation.x = lerp(R.el.rotation.x, -0.5, Math.min(1, dt * 20));
      twist = G.charging ? 0.7 * ch : lerp(0.8, -0.7, t);
    }
  }
  L(f.torso.rotation, 'y', twist, 18);
  // the hand shows what you're carrying, except right after it's thrown
  const justThrew = G.throwAnim > 0.15 && G.throwAnim < 1;
  f.hBall.visible = !boom && G.carry > 0 && !justThrew;
  f.hBoom.visible = boom && G.boomCarry > 0 && !justThrew;
  // head follows the aim a little
  L(f.head.rotation, 'x', -P.pitch * 0.4);
  f.root.position.set(P.pos.x, P.pos.y, P.pos.z);
  f.root.rotation.set(-f.fall * 1.45, f.yaw, 0, 'YXZ');
}
function farmerHand(out) { farmer.root.updateMatrixWorld(); return farmer.R.hand.getWorldPosition(out); }
