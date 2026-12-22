
// ---------- farm buildings
const shadeSpots = []; // {x,z} under trees and bushes where Blue can nap
const std = (c, o = {}) => new T.MeshStandardMaterial(Object.assign({ color: col(c), roughness: 0.85, metalness: 0 }, o));
function box(w, h, d, mat, x, y, z, parent = scene, cast = true) {
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z);
  m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m;
}
const weatherboard = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#efe3c5'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) {
    const gr = g.createLinearGradient(0, y, 0, y + 16);
    gr.addColorStop(0, 'rgba(90,60,30,.35)'); gr.addColorStop(0.25, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(120,80,40,.12)');
    g.fillStyle = gr; g.fillRect(0, y, w, 16);
  }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(110,80,50,${Math.random() * 0.08})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 20, 1); }
}, [3, 1]);
function corrugated(base, rust, horizontal) {
  return canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const gr = horizontal ? g.createLinearGradient(0, i * 8, 0, i * 8 + 8) : g.createLinearGradient(i * 8, 0, i * 8 + 8, 0);
      gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(0.5, 'rgba(0,0,0,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.3)');
      g.fillStyle = gr; horizontal ? g.fillRect(0, i * 8, w, 8) : g.fillRect(i * 8, 0, 8, h);
    }
    for (let i = 0; i < 70; i++) {
      g.fillStyle = rust + (0.1 + Math.random() * 0.35) + ')';
      const x = Math.random() * w, y = Math.random() * h; g.beginPath(); g.ellipse(x, y, 3 + Math.random() * 14, 2 + Math.random() * 8, 0, 0, TAU); g.fill();
    }
  });
}
const roofRed = corrugated('#8c3a28', 'rgba(70,30,15,', false);
const ironRust = corrugated('#9a9d96', 'rgba(140,70,30,', false);
const tankTex = corrugated('#b3b6ae', 'rgba(150,80,40,', true);
const timber = std('#7a5a3c', { roughness: 0.95 });
const white = std('#f1eadb');

function hipRoof(w, d, h, overhang, tex) {
  const W = w / 2 + overhang, D = d / 2 + overhang, r = Math.max(W - D, 0.01);
  const v = [], uv = [];
  const quad = (a, b, c, e, f, g2, axis) => { v.push(...a, ...b, ...c, ...e, ...f, ...g2); for (const p of [a, b, c, e, f, g2]) uv.push(axis ? p[0] * 0.5 : p[2] * 0.5, (axis ? p[2] : p[0]) * 0.5); };
  const A = [-W, 0, D], B = [W, 0, D], C = [W, 0, -D], E = [-W, 0, -D], R1 = [-r, h, 0], R2 = [r, h, 0];
  quad(A, B, R2, A, R2, R1, 1);       // front
  quad(C, E, R1, C, R1, R2, 1);       // back
  quad(B, C, R2, B, R2, R2, 0);       // right
  quad(E, A, R1, E, R1, R1, 0);       // left
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0.35, side: T.DoubleSide }));
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

// homestead
{
  const hx = 0, hz = -22, g = new T.Group(); g.position.set(hx, 0, hz); scene.add(g);
  box(12, 0.6, 8, timber, 0, 0.3, 0, g);
  for (const sx of [-5.6, -2, 2, 5.6]) for (const sz of [-3.6, 3.6]) box(0.25, 0.8, 0.25, timber, sx, 0.0, sz, g);
  const wallM = new T.MeshStandardMaterial({ map: weatherboard, roughness: 0.9 });
  box(11, 2.8, 7, wallM, 0, 2.0, 0, g);
  const roof = hipRoof(11, 7, 2.3, 0.45, roofRed); roof.position.y = 3.4; g.add(roof);
  // verandah
  box(12, 0.15, 3, std('#8a6a48'), 0, 0.55, 4.9, g);
  const vr = new T.Mesh(new T.BoxGeometry(12.4, 0.08, 3.4), new T.MeshStandardMaterial({ map: roofRed, roughness: 0.55, metalness: 0.35 }));
  vr.position.set(0, 3.05, 5.0); vr.rotation.x = 0.16; vr.castShadow = true; vr.receiveShadow = true; g.add(vr);
  for (const px of [-5.8, -2.9, 0, 2.9, 5.8]) {
    box(0.14, 2.5, 0.14, white, px, 1.85, 6.4, g);
    circles.push({ x: hx + px, z: hz + 6.4, r: 0.15, h: 3 });
  }
  box(12, 0.08, 0.08, white, 0, 1.4, 6.4, g); // rail
  for (let i = 0; i < 40; i++) box(0.04, 0.8, 0.04, white, -5.9 + i * 0.3, 1.0, 6.4, g, false);
  // windows glowing warm
  const glass = new T.MeshStandardMaterial({ color: col('#3b2a1a'), emissive: col('#ffae55'), emissiveIntensity: 0.9, roughness: 0.2 });
  for (const wx of [-3.6, 3.6]) {
    box(1.5, 1.4, 0.08, white, wx, 2.2, 3.52, g, false);
    box(1.3, 1.2, 0.1, glass, wx, 2.2, 3.53, g, false);
    box(0.06, 1.2, 0.12, white, wx, 2.2, 3.56, g, false);
  }
  for (const wz of [-1.5, 1.5]) { box(0.08, 1.4, 1.5, white, -5.52, 2.2, wz, g, false); box(0.1, 1.2, 1.3, glass, -5.53, 2.2, wz, g, false); }
  box(1.1, 2.1, 0.1, std('#35593a'), 0, 1.65, 3.53, g, false);
  box(0.9, 3.4, 0.9, std('#8a4630'), 4.2, 4.2, -1.8, g); // chimney
  box(2, 0.2, 0.8, timber, 0, 0.1, 4.0 + 2.4, g); // step
  boxes.push({ x0: hx - 6, x1: hx + 6, z0: hz - 4, z1: hz + 3.6, h: 6, who: 'all' });
  // water tank on stand
  const tg = new T.Group(); tg.position.set(8.6, 0, -24.5); scene.add(tg);
  box(3.6, 1.0, 3.6, timber, 0, 0.5, 0, tg);
  const tank = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, 2.8, 28), new T.MeshStandardMaterial({ map: tankTex, roughness: 0.5, metalness: 0.5 }));
  tankTex.repeat.set(4, 1);
  tank.position.y = 2.4; tank.castShadow = tank.receiveShadow = true; tg.add(tank);
  const lid = new T.Mesh(new T.ConeGeometry(1.75, 0.35, 28), std('#a7aaa2', { metalness: 0.5, roughness: 0.5 })); lid.position.y = 3.97; lid.castShadow = true; tg.add(lid);
  circles.push({ x: 8.6, z: -24.5, r: 2.1, h: 4.2 });
  // Hills hoist clothesline
  const hh = new T.Group(); hh.position.set(-3, H(-3, -33), -33); scene.add(hh);
  const steel = std('#9ea19a', { metalness: 0.6, roughness: 0.4 });
  box(0.08, 2.3, 0.08, steel, 0, 1.15, 0, hh);
  const arms = new T.Group(); arms.position.y = 2.2; hh.add(arms);
  for (let i = 0; i < 4; i++) { const a = new T.Mesh(new T.BoxGeometry(0.05, 0.05, 2.4), steel); a.rotation.y = i * Math.PI / 2; a.rotation.x = 0.12; a.position.set(Math.sin(i * Math.PI / 2) * 1.2, -0.12, Math.cos(i * Math.PI / 2) * 1.2); arms.add(a); }
  const cloth = ['#3d6fb4', '#e9e3d4', '#c4483b', '#e2b23a', '#5b8f4a'];
  for (let i = 0; i < 5; i++) {
    const c = new T.Mesh(new T.PlaneGeometry(0.6, 0.8), std(cloth[i], { side: T.DoubleSide })); c.position.set(-1 + i * 0.5, -0.6, 1.6 - (i % 2) * 3.2); c.castShadow = true; arms.add(c);
  }
  scene.userData.hoist = arms;
  circles.push({ x: -3, z: -33, r: 0.15, h: 2.3 });
}
// shed
{
  const sx = -24, sz = -27, g = new T.Group(); g.position.set(sx, H(sx, sz) - 0.05, sz); scene.add(g);
  const wall = new T.MeshStandardMaterial({ map: ironRust, roughness: 0.6, metalness: 0.4, side: T.DoubleSide });
  box(10, 3.6, 0.08, wall, 0, 1.8, -3.5, g);
  box(0.08, 3.6, 7, wall, -5, 1.8, 0, g);
  box(0.08, 3.6, 7, wall, 5, 1.8, 0, g);
  const roof = new T.Mesh(new T.BoxGeometry(10.8, 0.08, 7.8), new T.MeshStandardMaterial({ map: ironRust, roughness: 0.6, metalness: 0.4 }));
  roof.position.set(0, 3.8, 0); roof.rotation.x = -0.09; roof.castShadow = roof.receiveShadow = true; g.add(roof);
  for (const px of [-5, -1.7, 1.7, 5]) { box(0.18, 4, 0.18, timber, px, 2, 3.5, g); circles.push({ x: sx + px, z: sz + 3.5, r: 0.2, h: 4 }); }
  boxes.push({ x0: sx - 5.2, x1: sx + 5.2, z0: sz - 3.7, z1: sz - 3.3, h: 4, who: 'all' });
  boxes.push({ x0: sx - 5.2, x1: sx - 4.8, z0: sz - 3.7, z1: sz + 3.5, h: 4, who: 'all' });
  boxes.push({ x0: sx + 4.8, x1: sx + 5.2, z0: sz - 3.7, z1: sz + 3.5, h: 4, who: 'all' });
  const hay = std('#d4b061', { roughness: 1 });
  for (const [bx, bz] of [[-2.8, -1.8], [-1.1, -1.8], [-2.0, -0.2]]) {
    const b = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 1.2, 18), hay); b.rotation.z = Math.PI / 2; b.position.set(bx, 0.75, bz); b.castShadow = b.receiveShadow = true; g.add(b);
    circles.push({ x: sx + bx, z: sz + bz, r: 0.75, h: 1.5 });
  }
  // an old rusty drum or two
  const drum = std('#7d3b22', { roughness: 0.7, metalness: 0.3 });
  for (const [dx, dz] of [[3.2, -2.2], [3.9, -1.4]]) { const d = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.9, 14), drum); d.position.set(dx, 0.45, dz); d.castShadow = true; g.add(d); circles.push({ x: sx + dx, z: sz + dz, r: 0.32, h: 1 }); }
}
// windmill and trough
let windWheel;
{
  const wx = -15, wz = -8, g = new T.Group(); g.position.set(wx, H(wx, wz), wz); scene.add(g);
  const steel = std('#8f938b', { metalness: 0.6, roughness: 0.45 });
  const top = 10, b = 1.3, t = 0.3;
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (const [cx, cz] of corners) {
    const s = segM(new V3(cx * b, 0, cz * b), new V3(cx * t, top, cz * t));
    const leg = new T.Mesh(new T.BoxGeometry(0.09, s.len, 0.09), steel); leg.applyMatrix4(s.m); leg.castShadow = true; g.add(leg);
    circles.push({ x: wx + cx * b, z: wz + cz * b, r: 0.12, h: top });
  }
  for (const yy of [2.5, 5, 7.5]) {
    const k = lerp(b, t, yy / top);
    for (let i = 0; i < 4; i++) {
      const [ax, az] = corners[i], [bx2, bz2] = corners[(i + 1) % 4];
      const s = segM(new V3(ax * k, yy, az * k), new V3(bx2 * lerp(b, t, (yy + 2.5) / top), yy + 2.5, bz2 * lerp(b, t, (yy + 2.5) / top)));
      const br = new T.Mesh(new T.BoxGeometry(0.04, s.len, 0.04), steel); br.applyMatrix4(s.m); g.add(br);
    }
  }
  const head = new T.Group(); head.position.y = top + 0.3; head.rotation.y = -0.9; g.add(head);
  box(0.5, 0.5, 0.9, steel, 0, 0, 0, head);
  windWheel = new T.Group(); windWheel.position.z = 0.6; head.add(windWheel);
  const blade = std('#cfd2ca', { metalness: 0.5, roughness: 0.4, side: T.DoubleSide });
  for (let i = 0; i < 18; i++) {
    const bl = new T.Mesh(new T.BoxGeometry(0.34, 1.6, 0.02), blade);
    const a = i / 18 * TAU; bl.position.set(Math.sin(a) * 1.25, Math.cos(a) * 1.25, 0); bl.rotation.z = -a; bl.rotation.y = 0.45; bl.castShadow = true; windWheel.add(bl);
  }
  const ring = new T.Mesh(new T.TorusGeometry(2.0, 0.03, 6, 40), steel); windWheel.add(ring);
  const ring2 = new T.Mesh(new T.TorusGeometry(0.5, 0.03, 6, 20), steel); windWheel.add(ring2);
  const boom = new T.Mesh(new T.BoxGeometry(0.06, 0.06, 3), steel); boom.position.z = -1.6; head.add(boom);
  const vane = new T.Mesh(new T.BoxGeometry(0.03, 1.1, 1.5), std('#d9d6c8', { metalness: 0.4 })); vane.position.z = -3; vane.castShadow = true; head.add(vane);
  // trough
  const tr = new T.Group(); tr.position.set(2.8, 0, 1.2); g.add(tr);
  box(3, 0.6, 0.8, std('#8b8e86', { metalness: 0.5, roughness: 0.5 }), 0, 0.3, 0, tr);
  const water = new T.Mesh(new T.PlaneGeometry(2.8, 0.6), new T.MeshStandardMaterial({ color: col('#5d7f8f'), roughness: 0.05, metalness: 0.3 }));
  water.rotation.x = -Math.PI / 2; water.position.y = 0.55; tr.add(water);
  boxes.push({ x0: wx + 1.3, x1: wx + 4.3, z0: wz + 0.8, z1: wz + 1.6, h: 0.6, who: 'all' });
}
// paddock fence
{
  const post = std('#5d4632', { roughness: 1 });
  const wire = new T.LineBasicMaterial({ color: col('#b8b4a8'), transparent: true, opacity: 0.8 });
  const P = PADDOCK, gate = [3, 7];
  const sides = [[P.x0, P.z0, P.x1, P.z0], [P.x1, P.z0, P.x1, P.z1], [P.x1, P.z1, P.x0, P.z1], [P.x0, P.z1, P.x0, P.z0]];
  const postGeo = new T.CylinderGeometry(0.06, 0.08, 1.25, 6);
  const wv = [];
  const posts = [];
  for (const [ax, az, bx, bz] of sides) {
    const len = Math.hypot(bx - ax, bz - az), n = Math.round(len / 3);
    for (let i = 0; i <= n; i++) {
      const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n);
      if (ax === P.x0 && bx === P.x0 && z > P.z0 + gate[0] + 10 && z < P.z0 + gate[1] + 10) continue;
      posts.push([x, z]);
    }
    for (let i = 0; i < n; i++) {
      const x0 = lerp(ax, bx, i / n), z0 = lerp(az, bz, i / n), x1 = lerp(ax, bx, (i + 1) / n), z1 = lerp(az, bz, (i + 1) / n);
      if (ax === P.x0 && bx === P.x0 && Math.min(z0, z1) >= P.z0 + gate[0] + 9 && Math.max(z0, z1) <= P.z0 + gate[1] + 11) continue;
      for (const hy of [0.35, 0.65, 0.95]) wv.push(x0, H(x0, z0) + hy, z0, x1, H(x1, z1) + hy, z1);
    }
  }
  const im = new T.InstancedMesh(postGeo, post, posts.length);
  const q = new T.Quaternion();
  posts.forEach(([x, z], i) => { q.setFromEuler(new T.Euler(rr(-0.06, 0.06), 0, rr(-0.06, 0.06))); im.setMatrixAt(i, M4(new V3(x, H(x, z) + 0.55, z), q)); });
  im.castShadow = true; scene.add(im);
  const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(wv, 3));
  scene.add(new T.LineSegments(wg, wire));
  // player-only walls (cassowaries hop wire fences, balls fly through)
  const t = 0.15, gz0 = P.z0 + gate[0] + 10, gz1 = P.z0 + gate[1] + 10;
  boxes.push({ x0: P.x0, x1: P.x1, z0: P.z0 - t, z1: P.z0 + t, h: 1.2, who: 'player' });
  boxes.push({ x0: P.x0, x1: P.x1, z0: P.z1 - t, z1: P.z1 + t, h: 1.2, who: 'player' });
  boxes.push({ x0: P.x1 - t, x1: P.x1 + t, z0: P.z0, z1: P.z1, h: 1.2, who: 'player' });
  boxes.push({ x0: P.x0 - t, x1: P.x0 + t, z0: P.z0, z1: gz0, h: 1.2, who: 'player' });
  boxes.push({ x0: P.x0 - t, x1: P.x0 + t, z0: gz1, z1: P.z1, h: 1.2, who: 'player' });
}

// ---------- vegetation
const barkGhost = col('#e6dfcf'), barkGrey = col('#8a7a68'), barkDark = col('#5e4a3a');
const leafCols = ['#6f7c4c', '#7d8a5a', '#5f6e4e', '#8a9566', '#687a5a'].map(col);
function clump(F, c, s, lc) {
  const base = pick(lc), warm = col('#d8c27a'), cool = col('#3a4a3c');
  for (let k = 0; k < 4; k++) {
    const g = jitter(new T.IcosahedronGeometry(1, 2), 0.22, k + c.x);
    const sc = new V3(s * rr(0.6, 0.95), s * rr(0.45, 0.65), s * rr(0.6, 0.95));
    const p = c.clone().add(new V3(rr(-0.55, 0.55) * s, rr(-0.2, 0.3) * s, rr(-0.55, 0.55) * s));
    F.push({ g, m: M4(p, new T.Quaternion().setFromEuler(new T.Euler(0, rr(0, TAU), 0)), sc), nc: c, ns: s,
      cv: (x, y, z, t) => { const h = clamp((y - c.y) / (s * 1.4) + 0.5, 0, 1); return t.copy(base).lerp(cool, (1 - h) * 0.45).lerp(warm, h * h * 0.3); } });
  }
}
function makeTree(kind) {
  const L = [], F = [];
  const bark = kind === 0 ? barkGhost : (kind === 1 ? barkGrey : barkDark);
  const Ht = kind === 0 ? rr(9, 12) : rr(10, 14), r0 = kind === 0 ? 0.28 : 0.42;
  let p = new V3(0, -0.4, 0), dir = new V3(rr(-0.15, 0.15), 1, rr(-0.15, 0.15)).normalize(), r = r0;
  const pts = [p.clone()];
  const nseg = 5;
  for (let i = 0; i < nseg; i++) {
    const q = p.clone().addScaledVector(dir, Ht / nseg);
    dir.x += rr(-0.22, 0.22); dir.z += rr(-0.22, 0.22); dir.normalize();
    const nr = r * 0.8, s = segM(p, q);
    L.push({ g: new T.CylinderGeometry(nr, r, s.len, 8, 1, true), m: s.m, cv: (x, y, z, t) => t.copy(bark).multiplyScalar(0.8 + 0.35 * hash(Math.round(y * 3), Math.round(x * 5 + z * 7))) });
    p = q; r = nr; pts.push(p.clone());
  }
  for (let i = 2; i < pts.length; i++) {
    const nb = i === pts.length - 1 ? 3 : 2;
    for (let b = 0; b < nb; b++) {
      const a = rnd() * TAU;
      let bd = new V3(Math.cos(a), rr(0.45, 1.0), Math.sin(a)).normalize();
      const bp = pts[i].clone(), br = r0 * 0.42 * (1 - i / pts.length * 0.45), bl = rr(2.6, 4.6) * (kind === 0 ? 0.9 : 1.1);
      const q1 = bp.clone().addScaledVector(bd, bl * 0.55); bd.y -= 0.35; bd.normalize();
      const q2 = q1.clone().addScaledVector(bd, bl * 0.45);
      for (const [A, B, ra, rb] of [[bp, q1, br, br * 0.7], [q1, q2, br * 0.7, br * 0.35]]) {
        const s = segM(A, B); L.push({ g: new T.CylinderGeometry(rb, ra, s.len, 6, 1, true), m: s.m, c: bark });
      }
      clump(F, q2.clone().add(new V3(0, -0.2, 0)), rr(1.3, 2.0), leafCols);
      clump(F, q1.clone().lerp(q2, 0.5).add(new V3(0, 0.3, 0)), rr(0.9, 1.4), leafCols);
    }
  }
  clump(F, pts[pts.length - 1].clone().add(new V3(0, 0.5, 0)), 2.2, leafCols);
  return { trunk: merge(L), leaf: merge(F), r: r0 * 1.1 };
}
const trunkMat = new T.MeshLambertMaterial({ vertexColors: true });
const leafMat = new T.MeshLambertMaterial({ vertexColors: true });
addWind(leafMat, 0.008, 4.0, 'leaf', false);
{
  const templates = [];
  for (let i = 0; i < 6; i++) templates.push(makeTree(i % 3));
  const spots = [];
  // a few shade trees around the homestead
  for (const [x, z] of [[-11, -36], [15, -33], [-32, -6], [-36, -38], [27, -26], [8, 30], [-22, 18]]) spots.push([x, z, rr(0.95, 1.25)]);
  let tries = 0;
  const N = MOBILE ? 230 : 330;
  while (spots.length < N && tries < 20000) {
    tries++;
    const a = rnd() * TAU, r = 36 + Math.pow(rnd(), 0.8) * 190;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (farmClear(x, z, 3)) continue;
    const dens = fbm(x * 0.02 + 3, z * 0.02 + 8, 3);
    if (dens < 0.42 + (r < 60 ? 0.1 : 0)) continue;
    if (spots.some(s => Math.abs(s[0] - x) < 5 && Math.abs(s[1] - z) < 5)) continue;
    spots.push([x, z, rr(0.75, 1.35)]);
  }
  const per = templates.map(() => []);
  spots.forEach((s, i) => per[i % templates.length].push(s));
  templates.forEach((t, k) => {
    const list = per[k]; if (!list.length) return;
    const tm = new T.InstancedMesh(t.trunk, trunkMat, list.length), lm = new T.InstancedMesh(t.leaf, leafMat, list.length);
    list.forEach(([x, z, s], i) => {
      const m = M4(new V3(x, H(x, z), z), new T.Quaternion().setFromEuler(new T.Euler(0, rr(0, TAU), 0)), new V3(s, s * rr(0.9, 1.15), s));
      tm.setMatrixAt(i, m); lm.setMatrixAt(i, m);
      circles.push({ x, z, r: t.r * s + 0.05, h: 99 });
      if (Math.hypot(x, z) < 120) shadeSpots.push({ x: x + rr(-1.5, 1.5), z: z + rr(-1.5, 1.5), kind: 'tree' });
    });
    tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
    scene.add(tm, lm);
  });
}
// shrubs: dark bush and silvery saltbush
{
  const g1 = jitter(new T.IcosahedronGeometry(1, 1), 0.6, 3);
  const cols = ['#4f5c37', '#5d6b42', '#8f9a7e', '#a2a88c', '#6b6f3e'].map(col);
  const pos = [];
  let tries = 0;
  const N = MOBILE ? 380 : 600;
  while (pos.length < N && tries < 20000) {
    tries++;
    const a = rnd() * TAU, r = 22 + Math.pow(rnd(), 0.9) * 170;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (farmClear(x, z, 0.5) || blocked(x, z, 1)) continue;
    pos.push([x, z]);
  }
  const im = new T.InstancedMesh(g1, new T.MeshLambertMaterial({ flatShading: true }), pos.length);
  pos.forEach(([x, z], i) => {
    const s = rr(0.5, 1.4);
    im.setMatrixAt(i, M4(new V3(x, H(x, z) + s * 0.35, z), new T.Quaternion().setFromEuler(new T.Euler(0, rr(0, TAU), 0)), new V3(s * rr(1, 1.6), s * rr(0.6, 0.9), s * rr(1, 1.6))));
    im.setColorAt(i, pick(cols));
    if (s > 1.0) { circles.push({ x, z, r: s * 0.9, h: s * 1.2 }); if (Math.hypot(x, z) < 110) shadeSpots.push({ x, z: z + s * 1.3, kind: 'bush' }); }
  });
  im.castShadow = true; im.receiveShadow = true; scene.add(im);
}
// grass trees (Xanthorrhoea)
{
  const L = [];
  const trunkC = col('#1f1a16'), skirt = col('#3f4a2a'), green = col('#7d8f48'), spear = col('#5a4630');
  L.push({ g: new T.CylinderGeometry(0.22, 0.3, 1.2, 8), m: M4(new V3(0, 0.55, 0)), c: trunkC });
  for (let i = 0; i < 60; i++) {
    const a = rnd() * TAU, el = rr(-0.6, 1.2);
    const d = new V3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el));
    const len = rr(0.9, 1.4), base = new V3(0, 1.15, 0);
    const s = segM(base, base.clone().addScaledVector(d, len));
    L.push({ g: new T.ConeGeometry(0.025, s.len, 3), m: s.m, cv: (x, y, z, t) => t.copy(skirt).lerp(green, clamp((y - 0.9) / 1.2, 0, 1)) });
  }
  L.push({ g: new T.CylinderGeometry(0.03, 0.05, 2.4, 5), m: M4(new V3(0, 2.4, 0)), c: spear });
  const geo = merge(L);
  const pos = [];
  let tries = 0;
  while (pos.length < 70 && tries < 8000) {
    tries++;
    const a = rnd() * TAU, r = 30 + rnd() * 140, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (farmClear(x, z, 1) || blocked(x, z, 1)) continue;
    pos.push([x, z]);
  }
  const im = new T.InstancedMesh(geo, new T.MeshLambertMaterial({ vertexColors: true }), pos.length);
  pos.forEach(([x, z], i) => { const s = rr(0.7, 1.3); im.setMatrixAt(i, M4(new V3(x, H(x, z), z), new T.Quaternion().setFromEuler(new T.Euler(0, rr(0, TAU), 0)), new V3(s, s, s))); circles.push({ x, z, r: 0.3 * s, h: 2 }); });
  im.castShadow = true; scene.add(im);
}
// rocks, termite mounds and fallen logs
{
  const rg = jitter(new T.DodecahedronGeometry(1, 1), 0.45, 7);
  const rcols = ['#8c7a68', '#a1876a', '#6f6156', '#b49072'].map(col);
  const rp = [];
  let tries = 0;
  while (rp.length < 140 && tries < 9000) {
    tries++;
    const a = rnd() * TAU, r = 18 + rnd() * 180, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (farmClear(x, z, 0) || blocked(x, z, 1)) continue;
    rp.push([x, z]);
  }
  const rm = new T.InstancedMesh(rg, new T.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), rp.length);
  rp.forEach(([x, z], i) => {
    const s = rr(0.2, 1.3) * (rnd() < 0.1 ? 1.8 : 1);
    rm.setMatrixAt(i, M4(new V3(x, H(x, z) + s * 0.15, z), new T.Quaternion().setFromEuler(new T.Euler(rr(0, 3), rr(0, 3), rr(0, 3))), new V3(s, s * rr(0.5, 0.8), s * rr(0.8, 1.2))));
    rm.setColorAt(i, pick(rcols));
    if (s > 0.22) circles.push({ x, z, r: s * 0.8, h: s * 0.8 });
  });
  rm.castShadow = rm.receiveShadow = true; scene.add(rm);
  // termite mounds
  const mg = new T.CylinderGeometry(0.15, 0.9, 2.6, 9, 6);
  { const p = mg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + (hash(Math.round(p.getX(i) * 20), Math.round(y * 7 + p.getZ(i) * 13)) - 0.5) * 0.5; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } mg.computeVertexNormals(); }
  const mp = [];
  tries = 0;
  while (mp.length < 22 && tries < 4000) { tries++; const a = rnd() * TAU, r = 40 + rnd() * 140, x = Math.cos(a) * r, z = Math.sin(a) * r; if (farmClear(x, z, 2) || blocked(x, z, 2)) continue; mp.push([x, z]); }
  const mm = new T.InstancedMesh(mg, new T.MeshStandardMaterial({ color: col('#a8502a'), roughness: 1, flatShading: true }), mp.length);
  mp.forEach(([x, z], i) => { const s = rr(0.6, 1.3); mm.setMatrixAt(i, M4(new V3(x, H(x, z) + 1.2 * s, z), new T.Quaternion().setFromEuler(new T.Euler(0, rr(0, 3), 0)), new V3(s, s, s))); circles.push({ x, z, r: 0.85 * s, h: 2.4 * s }); });
  mm.castShadow = mm.receiveShadow = true; scene.add(mm);
  // logs
  const lg = new T.CylinderGeometry(0.22, 0.28, 4, 8);
  const lp = [];
  tries = 0;
  while (lp.length < 26 && tries < 4000) { tries++; const a = rnd() * TAU, r = 40 + rnd() * 140, x = Math.cos(a) * r, z = Math.sin(a) * r; if (farmClear(x, z, 3) || blocked(x, z, 2)) continue; lp.push([x, z]); }
  const lm = new T.InstancedMesh(lg, new T.MeshStandardMaterial({ color: col('#9a8c7a'), roughness: 1, flatShading: true }), lp.length);
  lp.forEach(([x, z], i) => {
    const ya = rr(0, TAU); lm.setMatrixAt(i, M4(new V3(x, H(x, z) + 0.2, z), new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, 0, ya, 'YXZ'))));
    for (const o of [-1.5, -0.5, 0.5, 1.5]) circles.push({ x: x - Math.sin(ya) * o, z: z + Math.cos(ya) * o, r: 0.3, h: 0.5 }); // the log lies along (-sin, cos)
  });
  lm.castShadow = true; scene.add(lm);
}
// grass: soft curved blades that sway in rolling gusts and part around anything walking through
{
  const pos = [], cl = [];
  const baseC = col('#6b5426'), midC0 = col('#b8964a'), tipC = col('#f6e0a0'), midC = col('#c9a654');
  for (let i = 0; i < 5; i++) {
    const a = rnd() * TAU, lean = rr(0.25, 0.6), h = rr(0.4, 0.85), w = rr(0.04, 0.065);
    const ox = rr(-0.18, 0.18), oz = rr(-0.18, 0.18), dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx;
    const P0 = [ox, 0, oz], m = 0.55, P1 = [ox + dx * lean * h * 0.3, h * m, oz + dz * lean * h * 0.3], P2 = [ox + dx * lean * h, h, oz + dz * lean * h];
    const L0 = [P0[0] - px * w, 0, P0[2] - pz * w], R0 = [P0[0] + px * w, 0, P0[2] + pz * w];
    const L1 = [P1[0] - px * w * 0.65, P1[1], P1[2] - pz * w * 0.65], R1 = [P1[0] + px * w * 0.65, P1[1], P1[2] + pz * w * 0.65];
    pos.push(...L0, ...R0, ...R1, ...L0, ...R1, ...L1, ...L1, ...R1, ...P2);
    const C = (c) => cl.push(c.r, c.g, c.b);
    [baseC, baseC, midC0, baseC, midC0, midC0, midC0, midC0, tipC].forEach(C);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(cl, 3));
  const nn = []; for (let i = 0; i < pos.length / 3; i++) nn.push(0, 1, 0);
  g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3));
  const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  addWind(mat, 0.13, 0.0, 'grass', true);
  const N1 = MOBILE ? 20000 : 46000, N2 = MOBILE ? 8000 : 18000, list = [];
  let tries = 0;
  while (list.length < N1 + N2 && tries < 300000) {
    tries++;
    const near = list.length < N1;
    const a = rnd() * TAU, r = near ? Math.sqrt(rnd()) * 70 : 70 + rnd() * 120;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const d = dirt(x, z);
    if (d > 0.45 && rnd() < d * 1.4) continue;
    if (blocked(x, z, 0.2)) continue;
    list.push([x, z, d]);
  }
  const im = new T.InstancedMesh(g, mat, list.length);
  const tmp = new T.Color();
  list.forEach(([x, z, d], i) => {
    const s = rr(0.6, 1.4) * (1 - d * 0.5);
    im.setMatrixAt(i, M4(new V3(x, H(x, z) - 0.03, z), new T.Quaternion().setFromEuler(new T.Euler(0, rr(0, TAU), 0)), new V3(s, s * rr(0.8, 1.3), s)));
    const n = fbm(x * 0.04, z * 0.04, 2);
    tmp.copy(midC).lerp(col('#e8d9a6'), n).lerp(col('#8d8a48'), sstep(0.55, 0.72, fbm(x * 0.02 - 9, z * 0.02 + 4, 3)) * 0.7);
    im.setColorAt(i, tmp.multiplyScalar(1.15));
  });
  im.receiveShadow = true;
  scene.add(im);
}
// golden dust motes
const motes = (() => {
  const n = 420, p = new Float32Array(n * 3), base = [];
  for (let i = 0; i < n; i++) base.push([rr(-25, 25), rr(0.2, 6), rr(-25, 25), rr(0, TAU)]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
  const tex = canvasTex(32, 32, (c, w, h) => { const gr = c.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const pts = new T.Points(g, new T.PointsMaterial({ size: 0.09, map: tex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: col('#ffd59a'), opacity: 0.7 }));
  pts.frustumCulled = false; scene.add(pts);
  return { pts, base, p };
})();
// galahs circling over the bush
const flocks = [];
{
  const pink = std('#e88aa0'), grey = std('#9a9ca4');
  for (let f = 0; f < 2; f++) {
    const fl = { c: new V3(rr(-80, 80), rr(30, 42), rr(-90, -30)), r: rr(25, 40), sp: rr(0.18, 0.28) * (f ? -1 : 1), birds: [] };
    for (let i = 0; i < 8; i++) {
      const g = new T.Group();
      const body = new T.Mesh(new T.SphereGeometry(0.16, 6, 4), pink); body.scale.set(1, 0.8, 2.2); g.add(body);
      const wl = new T.Mesh(new T.PlaneGeometry(0.7, 0.28), grey); wl.geometry.translate(0.35, 0, 0); wl.rotation.x = -Math.PI / 2; const wr = wl.clone(); wr.scale.x = -1;
      const pl = new T.Group(); pl.add(wl); const pr = new T.Group(); pr.add(wr); g.add(pl, pr);
      grey.side = T.DoubleSide;
      g.userData = { pl, pr, o: rr(0, TAU), off: new V3(rr(-6, 6), rr(-3, 3), rr(-6, 6)) };
      scene.add(g); fl.birds.push(g);
    }
    flocks.push(fl);
  }
}
