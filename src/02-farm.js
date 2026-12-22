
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

// homestead: a Queenslander-style farmhouse on stumps. Steep corrugated-iron gable roof, a curved
// ("bullnose") verandah roof in red and cream stripes wrapping the front and sides, a turned-post
// balustrade with fretwork brackets, a battened skirt between the stumps, front stairs, sash windows
// and French doors in dark green trim, a brick chimney, a whirlybird vent and a tank on a stand.
const HOUSE = { x: 0, z: -22, fy: 1.2 };
{
  const hx = HOUSE.x, hz = HOUSE.z, FY = HOUSE.fy, base = H(hx, hz);
  const g = new T.Group(); g.position.set(hx, base, hz); scene.add(g);
  const M = o => new T.MeshStandardMaterial(Object.assign({ noBlinds: true }, o));
  const cream = M({ color: col('#efe5cb') }), trim = M({ color: col('#2f5a3e') }), whiteM = M({ color: col('#f4efe2') });
  const deckM = M({ color: col('#9a7650') }), darkM = M({ color: col('#1d140e') }), battenM = M({ color: col('#e9dfc4') });
  const brick = M({ map: canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#9a4a30'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8c8a8'; for (let y = 0; y < h; y += 8) { c.fillRect(0, y, w, 1); for (let x = (y / 8) % 2 ? 0 : 8; x < w; x += 16) c.fillRect(x, y, 1, 8); } for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(60,20,10,${Math.random() * 0.25})`; c.fillRect(Math.random() * w, Math.random() * h, 6, 3); } }, [1, 3]) });
  const glassM = M({ color: col('#1b2a33'), emissive: col('#ffb466'), emissiveIntensity: 0.08 });
  scene.userData.glass = glassM;
  const bx = (w, h, d, m, x, y, z, p = g, cast = true) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
  const W = 5.5, D = 3.5, WT = FY + 3.2;            // half width, half depth, wall top
  const VF = 5.9, VS = 7.9, VB = -2.6;              // verandah front edge z, side edge x, back end z
  // weatherboard walls: real overlapping boards, so every board throws a thin shadow line
  const boards = (len, h) => {
    const pos = [], bh = 0.19, lip = 0.028;
    for (let y = 0; y < h - 1e-3; y += bh) {
      const y1 = Math.min(h, y + bh);
      pos.push(-len / 2, y, lip, len / 2, y, lip, len / 2, y1, 0, -len / 2, y, lip, len / 2, y1, 0, -len / 2, y1, 0);
      pos.push(-len / 2, y, 0, len / 2, y, 0, len / 2, y, lip, -len / 2, y, 0, len / 2, y, lip, -len / 2, y, lip);
    }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals(); return geo;
  };
  const wall = (len, x, z, ry) => { const m = new T.Mesh(boards(len, WT - FY), cream); m.position.set(x, FY, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); };
  wall(2 * W, 0, D, 0); wall(2 * W, 0, -D, Math.PI); wall(2 * D, W, 0, Math.PI / 2); wall(2 * D, -W, 0, -Math.PI / 2);
  bx(2 * W - 0.05, WT - FY, 2 * D - 0.05, darkM, 0, (FY + WT) / 2, 0, g, false);   // the inside is dark and solid
  for (const [x, z] of [[W, D], [-W, D], [W, -D], [-W, -D]]) bx(0.12, WT - FY, 0.12, whiteM, x, (FY + WT) / 2, z);   // corner boards
  // floor, deck and the battened skirt between the stumps
  bx(2 * W, 0.16, 2 * D, deckM, 0, FY - 0.08, 0);
  const deck = new T.Group(); g.add(deck);
  const plank = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#a07a52'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = 'rgba(50,30,15,.5)'; c.fillRect(x, 0, 2, h); } for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(70,40,20,${Math.random() * 0.15})`; c.fillRect(Math.random() * w, Math.random() * h, 1, 10 + Math.random() * 30); } }, [6, 2]);
  const deckTop = M({ map: plank });
  bx(2 * VS, 0.16, VF - D, deckTop, 0, FY - 0.08, (VF + D) / 2, deck);
  for (const s of [-1, 1]) bx(VS - W, 0.16, D - VB, deckTop, s * (VS + W) / 2, FY - 0.08, (D + VB) / 2, deck);
  bx(2 * W - 0.1, FY - 0.2, 2 * D - 0.1, darkM, 0, (FY - 0.2) / 2, 0, g, false);
  bx(2 * VS - 0.15, FY - 0.2, VF - VB - 0.1, darkM, 0, (FY - 0.2) / 2, (VF + VB) / 2, g, false);
  {
    const pts = [];  // skirt perimeter, walked round the outside
    const run = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / 0.115); for (let i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * (i + 0.5) / n, z0 + (z1 - z0) * (i + 0.5) / n, Math.atan2(x1 - x0, z1 - z0)]); };
    run(-VS, VF, VS, VF); run(VS, VF, VS, VB); run(VS, VB, W, VB); run(W, VB, W, -D); run(W, -D, -W, -D); run(-W, -D, -W, VB); run(-W, VB, -VS, VB); run(-VS, VB, -VS, VF);
    const bat = new T.InstancedMesh(new T.BoxGeometry(0.07, FY - 0.18, 0.025), battenM, pts.length);
    const m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new V3(1, 1, 1);
    pts.forEach(([x, z, a], i) => { q.setFromAxisAngle(new V3(0, 1, 0), a + Math.PI / 2); m4.compose(new V3(x, (FY - 0.18) / 2, z), q, sc); bat.setMatrixAt(i, m4); });
    bat.castShadow = true; bat.receiveShadow = true; g.add(bat);
    for (const [x0, z0, x1, z1] of [[-VS, VF, VS, VF], [VS, VF, VS, VB], [-VS, VF, -VS, VB], [-W, -D, W, -D]]) {   // top and bottom rails of the skirt
      const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0);
      for (const y of [0.08, FY - 0.22]) { const r = bx(0.07, 0.07, L, whiteM, (x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.y = a; }
    }
    for (const [x, z] of [[-VS, VF], [VS, VF], [-VS, VB], [VS, VB], [-W, -D], [W, -D]]) { bx(0.2, FY - 0.15, 0.2, M({ color: col('#6e5236') }), x, (FY - 0.15) / 2, z); bx(0.3, 0.025, 0.3, M({ color: col('#b8bcb6') }), x, FY - 0.16, z); }  // stumps with ant caps
  }
  // front stairs with stringers, treads and handrails
  const STEP = 0.2, TREAD = 0.32, NST = 5, SW = 1.0;
  for (let k = 1; k <= NST; k++) {
    const z = VF + (NST - k + 0.5) * TREAD;
    bx(2 * SW, 0.05, TREAD + 0.03, deckTop, 0, k * STEP - 0.025, z);
    bx(2 * SW - 0.1, STEP - 0.04, 0.03, darkM, 0, k * STEP - STEP / 2, z + TREAD / 2 - 0.02, g, false);
    floors.push({ x0: hx - SW - 0.05, x1: hx + SW + 0.05, z0: hz + VF + (NST - k) * TREAD, z1: hz + VF + (NST - k + 1) * TREAD, y: base + k * STEP });
  }
  const sLen = Math.hypot(NST * TREAD, FY), sAng = Math.atan2(FY, NST * TREAD);
  for (const s of [-1, 1]) {
    const st = bx(0.06, 0.24, sLen, whiteM, s * (SW + 0.03), FY / 2 - 0.05, VF + NST * TREAD / 2); st.rotation.x = sAng;
    const hr = bx(0.06, 0.06, sLen + 0.2, whiteM, s * (SW + 0.03), FY / 2 + 0.9, VF + NST * TREAD / 2); hr.rotation.x = sAng;
    bx(0.12, 1.05, 0.12, whiteM, s * (SW + 0.03), 0.52, VF + NST * TREAD - 0.06);   // newel post
    for (let i = 1; i < 6; i++) { const t = i / 6; bx(0.035, 0.85, 0.035, whiteM, s * (SW + 0.03), FY * (1 - t) + 0.42, VF + NST * TREAD * t, g, false); }
  }
  // posts, balustrade, frieze and brackets
  const VT = WT - 0.45, R = 0.42, DROP = 0.22, DEP = VF - D;          // verandah roof: top at the wall, curve radius, fall
  const rimY = VT - DROP - R;                                           // underside of the curved edge
  const posts = [];
  for (const x of [-VS + 0.06, -4.6, -SW - 0.06, SW + 0.06, 4.6, VS - 0.06]) posts.push([x, VF - 0.06]);
  for (const s of [-1, 1]) for (const z of [1.6, -0.8, VB + 0.08]) posts.push([s * (VS - 0.06), z]);
  for (const [x, z] of posts) {
    bx(0.13, rimY - FY, 0.13, whiteM, x, (FY + rimY) / 2, z);
    bx(0.19, 0.12, 0.19, whiteM, x, FY + 0.06, z);
  }
  const bracketG = (() => { const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(0.42, 0); sh.lineTo(0.42, -0.06); sh.absarc(0.42, -0.42, 0.36, Math.PI / 2, Math.PI, false); sh.lineTo(0, -0.42); sh.lineTo(0, 0); const ex = new T.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }); ex.translate(0, 0, -0.015); return ex; })();
  for (const [x, z] of posts) for (const dir of [-1, 1]) {
    const br = new T.Mesh(bracketG, whiteM); br.position.set(x, rimY - 0.14, z);
    const alongX = Math.abs(z - (VF - 0.06)) < 0.01; br.rotation.y = alongX ? (dir < 0 ? Math.PI : 0) : (dir < 0 ? Math.PI / 2 : -Math.PI / 2);
    if ((alongX && Math.abs(x + dir * 0.4) > VS) || (!alongX && (z + dir * 0.4 > VF || z + dir * 0.4 < VB))) continue;
    br.castShadow = true; g.add(br);
  }
  const rails = [];   // [x0,z0,x1,z1]: balustrade runs, with the gap at the stairs
  rails.push([-VS + 0.06, VF - 0.06, -SW - 0.06, VF - 0.06], [SW + 0.06, VF - 0.06, VS - 0.06, VF - 0.06]);
  for (const s of [-1, 1]) rails.push([s * (VS - 0.06), VF - 0.06, s * (VS - 0.06), VB + 0.08], [s * (VS - 0.06), VB + 0.08, s * W, VB + 0.08]);
  const balPts = [];
  for (const [x0, z0, x1, z1] of rails) {
    const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0);
    for (const y of [FY + 0.1, FY + 0.92]) { const r = bx(0.07, 0.07, L, whiteM, (x0 + x1) / 2, y, (z0 + z1) / 2); r.rotation.y = a; }
    for (const y of [rimY - 0.04, rimY - 0.3]) { const r = bx(0.05, 0.05, L, whiteM, (x0 + x1) / 2, y, (z0 + z1) / 2, g, false); r.rotation.y = a; }
    const n = Math.floor(L / 0.13); for (let i = 1; i < n; i++) balPts.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]);
    // keep the farmer on the deck: the balustrade is solid from up there
    boxes.push({ x0: hx + Math.min(x0, x1) - 0.06, x1: hx + Math.max(x0, x1) + 0.06, z0: hz + Math.min(z0, z1) - 0.06, z1: hz + Math.max(z0, z1) + 0.06, h: 3, who: 'player', bottom: base + FY - 0.5 });
  }
  {
    const bal = new T.InstancedMesh(new T.CylinderGeometry(0.022, 0.022, 0.8, 6), whiteM, balPts.length * 2);
    const fr = new T.Matrix4();
    balPts.forEach(([x, z], i) => { fr.makeTranslation(x, FY + 0.51, z); bal.setMatrixAt(i * 2, fr); fr.makeScale(0.6, 0.3, 0.6).setPosition(x, rimY - 0.17, z); bal.setMatrixAt(i * 2 + 1, fr); });
    bal.castShadow = true; g.add(bal);
  }
  // curved verandah roof, corrugated, painted in red and cream stripes
  const prof = []; // [s, y] from the wall outwards
  for (let i = 0; i <= 6; i++) { const t = i / 6; prof.push([t * (DEP - R), VT - DROP * t]); }
  for (let i = 1; i <= 9; i++) { const a = i / 9 * Math.PI / 2; prof.push([DEP - R + R * Math.sin(a), VT - DROP - R * (1 - Math.cos(a))]); }
  const red = new T.Color(col('#8c3326')), creamC = new T.Color(col('#efe2c4'));
  const strip = (len, place) => {   // place(u, s, y, off) -> [x,y,z]; u runs along the house, s out from the wall
    const pos = [], colr = [], idx = [], pitch = 0.11, cols = Math.ceil(len / (pitch / 4));
    for (let i = 0; i <= cols; i++) {
      const u = -len / 2 + len * i / cols, off = Math.sin(u / pitch * TAU) * 0.016, c = Math.floor((u + 50) / 0.33) % 2 ? red : creamC;
      for (let j = 0; j < prof.length; j++) {
        const [sv, yv] = prof[j], j0 = Math.max(0, j - 1), j1 = Math.min(prof.length - 1, j + 1);
        const ts = prof[j1][0] - prof[j0][0], ty = prof[j1][1] - prof[j0][1], tl = Math.hypot(ts, ty);
        pos.push(...place(u, sv - ty / tl * off, yv + ts / tl * off)); colr.push(c.r, c.g, c.b);
      }
    }
    const nj = prof.length;
    for (let i = 0; i < cols; i++) for (let j = 0; j < nj - 1; j++) { const a = i * nj + j, b = a + nj; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new T.Mesh(geo, M({ vertexColors: true, side: T.DoubleSide })); m.castShadow = true; m.receiveShadow = true; g.add(m);
  };
  strip(2 * W, (u, sv, y) => [u, y, D + sv]);
  for (const s of [-1, 1]) {
    strip(D - VB, (u, sv, y) => [s * (W + sv), y, (D + VB) / 2 + u]);
    // the corner: a mitred patch that meets both strips
    const pos = [], idx = [], nj = prof.length;
    for (let i = 0; i < nj; i++) for (let j = 0; j < nj; j++) { const k = Math.max(i, j); pos.push(s * (W + prof[i][0]), prof[k][1], D + prof[j][0]); }
    for (let i = 0; i < nj - 1; i++) for (let j = 0; j < nj - 1; j++) { const a = i * nj + j; idx.push(a, a + nj, a + 1, a + nj, a + nj + 1, a + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new T.Mesh(geo, M({ color: col('#7d2c21'), side: T.DoubleSide })); m.castShadow = true; g.add(m);
  }
  // the beam that carries the curved edge
  for (const [x0, z0, x1, z1] of [[-VS, VF - 0.06, VS, VF - 0.06], [VS - 0.06, VF, VS - 0.06, VB], [-VS + 0.06, VF, -VS + 0.06, VB]]) {
    const L = Math.hypot(x1 - x0, z1 - z0); const r = bx(0.1, 0.16, L, whiteM, (x0 + x1) / 2, rimY - 0.02, (z0 + z1) / 2); r.rotation.y = Math.atan2(x1 - x0, z1 - z0);
  }
  // main roof: a steep gable of corrugated iron, ridge running across the house
  const PITCH = 0.62, OV = 0.38, rise = (D + OV) * Math.tan(PITCH), ridgeY = WT + D * Math.tan(PITCH);
  const roofM = M({ vertexColors: true, side: T.DoubleSide });
  for (const s of [-1, 1]) {
    const pos = [], colr = [], idx = [], len = 2 * W + 0.7, pitch = 0.11, cols = Math.ceil(len / (pitch / 4));
    const slope = Math.hypot(D + OV, rise);
    for (let i = 0; i <= cols; i++) {
      const u = -len / 2 + len * i / cols, off = Math.sin(u / pitch * TAU) * 0.018, shade = 0.92 + 0.08 * Math.sin(u * 0.7);
      for (const t of [0, 1]) {
        const z = s * (D + OV) * (1 - t), y = ridgeY - rise * (1 - t) + 0.05;
        pos.push(u, y + off * Math.cos(PITCH), z + s * off * Math.sin(PITCH)); colr.push(red.r * shade, red.g * shade, red.b * shade);
      }
    }
    for (let i = 0; i < cols; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 2, a + 3, a + 1); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new T.Mesh(geo, roofM); m.castShadow = true; m.receiveShadow = true; g.add(m);
    const gut = bx(2 * W + 0.8, 0.1, 0.12, whiteM, 0, ridgeY - rise - 0.02, s * (D + OV + 0.04)); gut.castShadow = false;   // quad gutter
  }
  bx(2 * W + 0.75, 0.08, 0.22, M({ color: col('#b9bdb5') }), 0, ridgeY + 0.08, 0);   // ridge capping
  // gable ends: battened infill with a louvred vent, white bargeboards and a finial
  for (const s of [-1, 1]) {
    const sh = new T.Shape(); sh.moveTo(-D, 0); sh.lineTo(D, 0); sh.lineTo(0, ridgeY - WT); sh.lineTo(-D, 0);
    const tri = new T.Mesh(new T.ShapeGeometry(sh), cream); tri.position.set(s * (W + 0.01), WT, 0); tri.rotation.y = s * Math.PI / 2; tri.castShadow = true; g.add(tri);
    for (let z = -D + 0.25; z < D; z += 0.3) { const hgt = (ridgeY - WT) * (1 - Math.abs(z) / D); if (hgt > 0.1) bx(0.03, hgt, 0.06, whiteM, s * (W + 0.03), WT + hgt / 2, z, g, false); }
    bx(0.06, 0.6, 0.8, trim, s * (W + 0.05), WT + 0.95, 0);
    for (let i = 0; i < 4; i++) bx(0.08, 0.03, 0.7, whiteM, s * (W + 0.09), WT + 0.75 + i * 0.13, 0, g, false);
    for (const t of [-1, 1]) { const bb = bx(0.05, 0.22, Math.hypot(D + OV, rise) + 0.1, whiteM, s * (W + 0.36), ridgeY - rise / 2 + 0.02, t * (D + OV) / 2); bb.rotation.x = t * PITCH; }
    bx(0.06, 0.55, 0.06, whiteM, s * (W + 0.36), ridgeY + 0.28, 0);
  }
  // doors and windows
  const sash = (x, y, z, ry, w = 1.0, h = 1.75) => {
    const o = new T.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o);
    bx(w + 0.16, h + 0.16, 0.05, trim, 0, 0, 0.03, o); bx(w, h, 0.05, glassM, 0, 0, 0.05, o, false);
    bx(w, 0.06, 0.07, trim, 0, 0, 0.07, o, false); bx(0.04, h, 0.07, trim, 0, 0, 0.07, o, false);
    bx(w + 0.3, 0.06, 0.16, whiteM, 0, -h / 2 - 0.09, 0.08, o);
    for (const t of [-1, 1]) bx(0.35, h, 0.04, trim, t * (w / 2 + 0.26), 0, 0.05, o);   // shutters
    return o;
  };
  const french = (x, z, ry) => {
    const o = new T.Group(); o.position.set(x, FY + 1.15, z); o.rotation.y = ry; g.add(o);
    bx(1.5, 2.3, 0.05, trim, 0, 0, 0.03, o);
    for (const t of [-1, 1]) { bx(0.6, 1.9, 0.05, glassM, t * 0.34, 0.1, 0.05, o, false); for (let r = 0; r < 4; r++) bx(0.6, 0.03, 0.06, trim, t * 0.34, -0.6 + r * 0.45, 0.07, o, false); }
    bx(1.4, 0.35, 0.05, glassM, 0, 1.35, 0.04, o, false); bx(1.6, 0.06, 0.08, trim, 0, 1.15, 0.06, o, false);
  };
  { // front door with fanlight and a fly-screen door
    const o = new T.Group(); o.position.set(0, FY + 1.15, D); g.add(o);
    bx(1.2, 2.3, 0.06, trim, 0, 0, 0.03, o); bx(0.95, 2.15, 0.06, M({ color: col('#3e6b4c') }), 0, -0.05, 0.05, o, false);
    for (const [py, ph] of [[0.45, 0.8], [-0.55, 0.8]]) for (const t of [-1, 1]) bx(0.32, ph, 0.03, M({ color: col('#355e43') }), t * 0.2, py, 0.09, o, false);
    bx(1.1, 0.4, 0.05, glassM, 0, 1.38, 0.04, o, false);
    bx(1.0, 2.15, 0.02, M({ color: col('#6d6a62'), transparent: true, opacity: 0.35 }), 0, -0.05, 0.14, o, false);
  }
  for (const x of [-2.6, 2.6]) french(x, D, 0);
  for (const x of [-4.4, 4.4]) sash(x, FY + 1.55, D, 0, 0.8, 1.6);
  for (const s of [-1, 1]) { french(s * W, 0.6, s * Math.PI / 2); sash(s * W, FY + 1.55, -2.2, s * Math.PI / 2, 0.8, 1.6); }
  for (const x of [-3.2, 0.2, 3.2]) {   // back windows with tin sunhoods
    sash(x, FY + 1.6, -D, Math.PI, 0.9, 1.5);
    const hood = bx(1.5, 0.04, 0.6, M({ color: col('#9b2f22') }), x, FY + 2.6, -D - 0.28); hood.rotation.x = -0.35;
  }
  // brick chimney on the back wall, with a corbelled top and two pots
  const chH = ridgeY + 0.9;
  bx(1.0, chH, 0.7, brick, -3.0, chH / 2, -D - 0.36);
  bx(1.2, 0.14, 0.9, brick, -3.0, chH - 0.3, -D - 0.36); bx(1.15, 0.1, 0.85, brick, -3.0, chH - 0.06, -D - 0.36);
  for (const t of [-0.22, 0.22]) { const pot = new T.Mesh(new T.CylinderGeometry(0.09, 0.12, 0.35, 10), M({ color: col('#b5643a') })); pot.position.set(-3.0 + t, chH + 0.17, -D - 0.36); pot.castShadow = true; g.add(pot); }
  // whirlybird roof vent
  {
    const wy = ridgeY - 0.55 * Math.tan(PITCH) * 1.0;
    const wb = new T.Group(); wb.position.set(2.4, wy, -0.55); g.add(wb);
    const steelM = M({ color: col('#c9ccc4') });
    const neck = new T.Mesh(new T.CylinderGeometry(0.14, 0.16, 0.25, 12), steelM); neck.position.y = 0.1; wb.add(neck);
    const head = new T.Mesh(new T.SphereGeometry(0.24, 12, 8, 0, TAU, 0, Math.PI * 0.62), M({ color: col('#d7dad2'), flatShading: true })); head.position.y = 0.3; head.castShadow = true; wb.add(head);
    head.userData.dynamic = true; scene.userData.whirly = head;
  }
  // a couple of things on the verandah
  { const chairM = M({ color: col('#8a5a32') });
    for (const x of [-5.6, -4.6]) { const c = new T.Group(); c.position.set(x, FY, 4.9); c.rotation.y = 0.3; g.add(c); bx(0.55, 0.06, 0.55, chairM, 0, 0.42, 0, c); bx(0.55, 0.55, 0.06, chairM, 0, 0.72, -0.25, c); for (const [a, b] of [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24], [0.24, 0.24]]) bx(0.05, 0.42, 0.05, chairM, a, 0.21, b, c); }
    const pot = new T.Mesh(new T.CylinderGeometry(0.22, 0.16, 0.4, 12), M({ color: col('#b4613a') })); pot.position.set(-1.45, FY + 0.2, 5.55); g.add(pot);
    const fern = new T.Mesh(jitter(new T.IcosahedronGeometry(0.32, 1), 0.12, 5), M({ color: col('#4e6b33'), flatShading: true })); fern.position.set(-1.45, FY + 0.55, 5.55); fern.castShadow = true; g.add(fern);
    for (const t of [-0.08, 0.08]) bx(0.09, 0.22, 0.24, M({ color: col('#4a2c1a') }), 0.8 + t, FY + 0.11, 4.0);   // boots by the door
  }
  // colliders: the house is solid; under the deck is solid; the deck and stairs can be walked on
  const hb = (x0, x1, z0, z1, extra) => boxes.push(Object.assign({ x0: hx + x0, x1: hx + x1, z0: hz + z0, z1: hz + z1, h: ridgeY, who: 'all' }, extra || {}));
  hb(-W, W, -D, D);
  hb(-3.55, -2.45, -D - 0.75, -D);                                   // chimney
  hb(-VS, VS, VB, VF - 0.55, { top: base + FY - 0.05, h: FY });       // the skirt (only from below the deck)
  hb(-W, W, -D, VB, { top: base + FY - 0.05, h: FY });
  hb(-VS, -SW, VF - 0.55, VF, { top: base + FY - 0.05, h: FY }); hb(SW, VS, VF - 0.55, VF, { top: base + FY - 0.05, h: FY });
  floors.push({ x0: hx - VS, x1: hx + VS, z0: hz + D - 0.01, z1: hz + VF, y: base + FY });
  for (const s of [-1, 1]) floors.push({ x0: hx + Math.min(s * W, s * VS), x1: hx + Math.max(s * W, s * VS), z0: hz + VB, z1: hz + D + 0.01, y: base + FY });
  camBoxes.push({ x0: hx - W - 0.4, x1: hx + W + 0.4, y0: base, y1: base + ridgeY - 0.2, z0: hz - D, z1: hz + D });
  camBoxes.push({ x0: hx - W - 0.3, x1: hx + W + 0.3, y0: base + WT, y1: base + ridgeY, z0: hz - D - OV, z1: hz + D + OV });
  camBoxes.push({ x0: hx - VS, x1: hx + VS, y0: base, y1: base + FY, z0: hz + VB, z1: hz + VF });
  camBoxes.push({ x0: hx - VS - 0.1, x1: hx + VS + 0.1, y0: base + rimY - 0.1, y1: base + VT + 0.1, z0: hz + D, z1: hz + VF + 0.1 });
  for (const s of [-1, 1]) camBoxes.push({ x0: hx + Math.min(s * W, s * (VS + 0.1)), x1: hx + Math.max(s * W, s * (VS + 0.1)), y0: base + rimY - 0.1, y1: base + VT + 0.1, z0: hz + VB, z1: hz + D });
  camBoxes.push({ x0: hx - 3.55, x1: hx - 2.45, y0: base, y1: base + chH, z0: hz - D - 0.75, z1: hz - D });
  // downpipe from the back gutter to the tank
  const pipeM = M({ color: col('#e8e2d0') });
  const pipe = (a, b) => { const v = new V3().subVectors(b, a), m = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, v.length(), 8), pipeM); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new V3(0, 1, 0), v.normalize()); m.castShadow = true; g.add(m); };
  const ey = ridgeY - rise - 0.05;
  pipe(new V3(W + 0.1, ey, -D - OV - 0.05), new V3(W + 0.1, 4.6, -D - OV - 0.05));
  pipe(new V3(W + 0.1, 4.6, -D - OV - 0.05), new V3(8.4, 4.3, -4.6));
  bakeStatic(g);
}
// water tank on a timber stand, fed from the back gutter
{
  const tx = HOUSE.x + 9.8, tz = HOUSE.z - 4.8;
  const tg = new T.Group(); tg.position.set(tx, H(tx, tz), tz); scene.add(tg);
  box(3.6, 1.0, 3.6, timber, 0, 0.5, 0, tg);
  const tank = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, 2.8, 28), new T.MeshStandardMaterial({ map: tankTex, roughness: 0.5, metalness: 0.5, noBlinds: true }));
  tankTex.repeat.set(4, 1);
  tank.position.y = 2.4; tank.castShadow = tank.receiveShadow = true; tg.add(tank);
  const lid = new T.Mesh(new T.ConeGeometry(1.75, 0.35, 28), std('#a7aaa2', { metalness: 0.5, roughness: 0.5, noBlinds: true })); lid.position.y = 3.97; lid.castShadow = true; tg.add(lid);
  const tap = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 0.3, 6), std('#7a7a72')); tap.rotation.x = Math.PI / 2; tap.position.set(0, 1.25, 1.8); tg.add(tap);
  circles.push({ x: tx, z: tz, r: 2.1, h: 4.2 });
  camBoxes.push({ x0: tx - 1.8, x1: tx + 1.8, y0: H(tx, tz), y1: H(tx, tz) + 4.2, z0: tz - 1.8, z1: tz + 1.8 });
}
{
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
  const wall = new T.MeshStandardMaterial({ map: ironRust, roughness: 0.6, metalness: 0.4, side: T.DoubleSide, noBlinds: true });
  box(10, 3.6, 0.08, wall, 0, 1.8, -3.5, g);
  box(0.08, 3.6, 7, wall, -5, 1.8, 0, g);
  box(0.08, 3.6, 7, wall, 5, 1.8, 0, g);
  const roof = new T.Mesh(new T.BoxGeometry(10.8, 0.08, 7.8), new T.MeshStandardMaterial({ map: ironRust, roughness: 0.6, metalness: 0.4, noBlinds: true }));
  roof.position.set(0, 3.8, 0); roof.rotation.x = -0.09; roof.castShadow = roof.receiveShadow = true; g.add(roof);
  for (const px of [-5, -1.7, 1.7, 5]) { box(0.18, 4, 0.18, timber, px, 2, 3.5, g); circles.push({ x: sx + px, z: sz + 3.5, r: 0.2, h: 4 }); }
  boxes.push({ x0: sx - 5.2, x1: sx + 5.2, z0: sz - 3.7, z1: sz - 3.3, h: 4, who: 'all' });
  boxes.push({ x0: sx - 5.2, x1: sx - 4.8, z0: sz - 3.7, z1: sz + 3.5, h: 4, who: 'all' });
  boxes.push({ x0: sx + 4.8, x1: sx + 5.2, z0: sz - 3.7, z1: sz + 3.5, h: 4, who: 'all' });
  { const y0 = H(sx, sz); for (const b of boxes.slice(-3)) camBoxes.push({ x0: b.x0, x1: b.x1, y0, y1: y0 + 3.9, z0: b.z0, z1: b.z1 });
    camBoxes.push({ x0: sx - 5.4, x1: sx + 5.4, y0: y0 + 3.6, y1: y0 + 4.05, z0: sz - 3.9, z1: sz + 3.9 }); }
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
    const g = jitter(new T.IcosahedronGeometry(1, 1), 0.2, k + c.x);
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
  // a lighter version for far-off trees: two of each clump's four leaf blobs, a little bigger
  const low = F.filter((f, i) => i % 4 < 2).map(f => Object.assign({}, f, { g: f.g.clone().scale(1.18, 1.12, 1.18) }));
  const leafLow = merge(low);
  return { trunk: merge(L), leaf: merge(F), leafLow, r: r0 * 1.1 };
}
const trunkMat = new T.MeshLambertMaterial({ vertexColors: true });
const leafMat = new T.MeshLambertMaterial({ vertexColors: true });
addSway(trunkMat, 'tree', 0.0022, 0.4, 0);
addSway(leafMat, 'tree', 0.0022, 0.4, 0.05);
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
  // each tree shape is drawn in a dozen patches (six slices round the farm, near and far), so trees
  // behind the camera or outside the sun's shadow box are skipped instead of drawn every frame
  const cellOf = (x, z) => Math.floor(((Math.atan2(z, x) + Math.PI) / TAU) * 6) % 6 * 2 + (Math.hypot(x, z) < 80 ? 0 : 1);
  templates.forEach((t, k) => {
    const cells = new Map();
    for (const sp of per[k]) { const c = cellOf(sp[0], sp[1]); if (!cells.has(c)) cells.set(c, []); cells.get(c).push(sp); }
    for (const [cell, list] of cells) {
    const tm = new T.InstancedMesh(t.trunk, trunkMat, list.length), lm = new T.InstancedMesh(cell % 2 ? t.leafLow : t.leaf, leafMat, list.length);
    list.forEach(([x, z, s], i) => {
      const m = M4(new V3(x, H(x, z), z), new T.Quaternion().setFromEuler(new T.Euler(0, rr(0, TAU), 0)), new V3(s, s * rr(0.9, 1.15), s));
      tm.setMatrixAt(i, m); lm.setMatrixAt(i, m);
      circles.push({ x, z, r: t.r * s + 0.05, h: 99 });
      if (Math.hypot(x, z) < 120) shadeSpots.push({ x: x + rr(-1.5, 1.5), z: z + rr(-1.5, 1.5), kind: 'tree' });
    });
    tm.castShadow = lm.castShadow = true; tm.receiveShadow = lm.receiveShadow = true;
    // a bounding sphere around just this patch's trees (the vertex data itself is shared), so culling works per patch
    { const c = new V3(), pts = list.map(([x, z]) => new V3(x, H(x, z), z)); pts.forEach(p => c.add(p)); c.divideScalar(pts.length);
      let r = 0; pts.forEach(p => { r = Math.max(r, p.distanceTo(c)); });
      for (const im of [tm, lm]) {
        const src = im.geometry, g2 = new T.BufferGeometry();
        for (const k in src.attributes) g2.setAttribute(k, src.attributes[k]);
        if (src.index) g2.setIndex(src.index);
        g2.boundingSphere = new T.Sphere(c, r + 16); im.geometry = g2; im.frustumCulled = true;
      } }
    scene.add(tm, lm);
    }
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
  const scrubMat = new T.MeshLambertMaterial({ flatShading: true }); addSway(scrubMat, 'scrub', 0.022, 1.0, 0.03);
  const im = new T.InstancedMesh(g1, scrubMat, pos.length);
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
// out in the far bush: tall scrub and rock outcrops, placed so there is always a clear way between them
function roomy(x, z, r, gap) {
  for (let i = 0; i < circles.length; i++) { const c = circles[i]; const dx = x - c.x, dz = z - c.z, m = c.r + r + gap; if (dx * dx + dz * dz < m * m) return false; }
  return true;
}
{
  const g1 = jitter(new T.IcosahedronGeometry(1, 1), 0.5, 13);
  const cols = ['#45522f', '#56633b', '#6b7148', '#7d8a6a', '#3f4a2c'].map(col);
  const pos = [];
  let tries = 0;
  const N = MOBILE ? 200 : 340;
  while (pos.length < N && tries < 30000) {
    tries++;
    const a = rnd() * TAU, r = 58 + Math.pow(rnd(), 0.8) * 130, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (fbm(x * 0.03 + 40, z * 0.03 - 12, 2) < 0.42) continue;   // in thickets, with open ground between
    const s = rr(0.9, 1.7);
    if (farmClear(x, z, 2) || blocked(x, z, 2) || !roomy(x, z, s, 2.4)) continue;
    pos.push([x, z, s]); circles.push({ x, z, r: s * 0.85, h: s * 2.2 });
    if (rnd() < 0.3) shadeSpots.push({ x, z: z + s * 1.4, kind: 'bush' });
  }
  const scrubMat = new T.MeshLambertMaterial({ flatShading: true }); addSway(scrubMat, 'scrub', 0.022, 1.0, 0.03);
  const im = new T.InstancedMesh(g1, scrubMat, pos.length);
  pos.forEach(([x, z, s], i) => {
    im.setMatrixAt(i, M4(new V3(x, H(x, z) + s * 0.9, z), new T.Quaternion().setFromEuler(new T.Euler(0, rr(0, TAU), 0)), new V3(s * rr(0.9, 1.2), s * rr(1.1, 1.5), s * rr(0.9, 1.2))));
    im.setColorAt(i, pick(cols));
  });
  im.castShadow = true; im.receiveShadow = true; scene.add(im);
  // rock outcrops: a big boulder with a few smaller ones leaning on it
  const rg = jitter(new T.DodecahedronGeometry(1, 0), 0.35, 21);
  const rcols = ['#8a7563', '#9c8166', '#6d5f53', '#a98a6c'].map(col);
  const rp = [];
  tries = 0;
  while (rp.length < (MOBILE ? 150 : 240) && tries < 30000) {
    tries++;
    const a = rnd() * TAU, r = 55 + rnd() * 140, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const s = rr(0.8, 2.2);
    if (farmClear(x, z, 2) || blocked(x, z, 2) || !roomy(x, z, s, 2.6)) continue;
    rp.push([x, z, s]); circles.push({ x, z, r: s * 0.85, h: s * 1.2 });
    const n = Math.floor(rr(0, 3));
    for (let k = 0; k < n; k++) { const aa = rr(0, TAU), dd = s * rr(0.8, 1.2), ss = s * rr(0.35, 0.6); rp.push([x + Math.cos(aa) * dd, z + Math.sin(aa) * dd, ss]); }
  }
  const rm = new T.InstancedMesh(rg, new T.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), rp.length);
  rp.forEach(([x, z, s], i) => {
    rm.setMatrixAt(i, M4(new V3(x, H(x, z) + s * 0.25, z), new T.Quaternion().setFromEuler(new T.Euler(rr(0, 3), rr(0, 3), rr(0, 3))), new V3(s, s * rr(0.6, 0.95), s * rr(0.8, 1.2))));
    rm.setColorAt(i, pick(rcols));
  });
  rm.castShadow = rm.receiveShadow = true; scene.add(rm);
}
// CC0 model props (bushes, boulders, stumps and logs) through the far bush, thicker the further out
{
  const tint = { grass: ['#4a5733', '#56633b', '#66703f', '#7a8466'], dirt: ['#8a7563', '#9c8166', '#a3876b', '#7a6656'], leafsGreen: ['#5b6b3f'], woodBark: ['#6e5236', '#7d6040'] };
  const greens = ['#4f5e36', '#5d6a3c', '#6a7444', '#46532f'];
  const toGeo = (gltf, salt, green) => {
    const pos = [], cl = [], c = new T.Color(); gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse(o => {
      if (!o.isMesh) return;
      let g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); if (g.index) g = g.toNonIndexed();
      const name = o.material.name, list = green && !/wood|bark|trunk/i.test(name) ? greens : (tint[name] || ['#8a7563']);
      c.set(list[salt % list.length]).convertSRGBToLinear();
      const P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); cl.push(c.r, c.g, c.b); }
    });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(cl, 3));
    geo.computeBoundingBox(); const b = geo.boundingBox, sz = new V3(); b.getSize(sz);
    const k = 1 / Math.max(sz.x, sz.y, sz.z); geo.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); geo.scale(k, k, k);
    geo.computeVertexNormals(); geo.computeBoundingBox(); return geo;
  };
  const kinds = [
    { n: 'bush', N: 220, size: [0.8, 1.4], gap: 2.0, sink: 0.05, green: true },
    { n: 'bush_large', N: 150, size: [1.3, 2.2], gap: 2.2, sink: 0.08, green: true },
    { n: 'rock_large', N: 110, size: [1.8, 3.8], gap: 2.6, sink: 0.12 },
    { n: 'rock_tall', N: 60, size: [2.2, 4.2], gap: 2.6, sink: 0.1 },
    { n: 'stump', N: 50, size: [0.7, 1.2], gap: 2.0, sink: 0.05 },
    { n: 'log', N: 50, size: [2.6, 4.2], gap: 2.2, sink: 0.08 },
  ];
  for (const kd of kinds) {
    const gl = ASSETS.props[kd.n]; if (!gl) continue;
    for (let variant = 0; variant < 2; variant++) {
      const geo = toGeo(gl, variant + (kd.green ? 2 * (kd.n === 'bush') : 0), kd.green), ext = geo.boundingBox.getSize(new V3());
      const list = [];
      let tries = 0;
      while (list.length < kd.N / 2 && tries < 20000) {
        tries++;
        const a = rnd() * TAU, r = 55 + Math.pow(rnd(), 0.7) * 150, x = Math.cos(a) * r, z = Math.sin(a) * r;
        if (rnd() > 0.25 + 0.75 * sstep(55, 170, r)) continue;            // thicker further from the house
        const sz = rr(kd.size[0], kd.size[1]), ya = rr(0, TAU);
        const rad = Math.max(ext.x, ext.z) * sz * (kd.n === 'log' ? 0.18 : 0.42);
        if (farmClear(x, z, 3) || blocked(x, z, 2) || !roomy(x, z, kd.n === 'log' ? sz * 0.5 : rad, kd.gap)) continue;
        list.push([x, z, sz, ya]);
        if (kd.n === 'log') {   // a log is long and thin: three small colliders along it
          const lx = ext.x >= ext.z ? Math.cos(ya) : Math.sin(ya), lz = ext.x >= ext.z ? -Math.sin(ya) : Math.cos(ya);
          for (const t of [-0.35, 0, 0.35]) circles.push({ x: x + lx * t * sz, z: z + lz * t * sz, r: Math.min(ext.x, ext.z) * sz * 0.5 + 0.05, h: 1 });
        } else circles.push({ x, z, r: rad, h: ext.y * sz });
        if (kd.n === 'bush_large' && rnd() < 0.3) shadeSpots.push({ x, z: z + rad + 0.6, kind: 'bush' });
      }
      if (!list.length) continue;
      const pm = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }); if (kd.green) addSway(pm, 'bush', 0.06, 0, 0.012);
      const im = new T.InstancedMesh(geo, pm, list.length);
      list.forEach(([x, z, sz, ya], i) => im.setMatrixAt(i, M4(new V3(x, H(x, z) - kd.sink * sz, z), new T.Quaternion().setFromEuler(new T.Euler(0, ya, 0)), new V3(sz, sz * rr(0.85, 1.15), sz))));
      im.castShadow = true; im.receiveShadow = true; scene.add(im);
    }
  }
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
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = list[i]; list[i] = list[j]; list[j] = t; }  // shuffled, so lower quality can just draw fewer
  const im = new T.InstancedMesh(g, mat, list.length);
  im.userData.full = list.length; scene.userData.grass = im;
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
  const bodyG = new T.SphereGeometry(0.16, 6, 4), wingG = new T.PlaneGeometry(0.7, 0.28); wingG.translate(0.35, 0, 0);
  // six flocks of eight, some skimming low over the paddocks (Low graphics shows two of them)
  for (let f = 0; f < 6; f++) {
    const a = rr(0, TAU), low = f % 2 === 1, d = low ? rr(15, 60) : rr(20, 110), cx = Math.cos(a) * d, cz = Math.sin(a) * d - 20;
    const fl = { c: new V3(cx, Math.max(0, H(cx, cz)) + (low ? rr(14, 22) : rr(28, 44)), cz), r: rr(22, 42), sp: rr(0.18, 0.3) * (f % 3 ? -1 : 1), birds: [] };
    for (let i = 0; i < 8; i++) {
      const g = new T.Group();
      const body = new T.Mesh(bodyG, pink); body.scale.set(1, 0.8, 2.2); g.add(body);
      const wl = new T.Mesh(wingG, grey); wl.rotation.x = -Math.PI / 2; const wr = wl.clone(); wr.scale.x = -1;
      const pl = new T.Group(); pl.add(wl); const pr = new T.Group(); pr.add(wr); g.add(pl, pr);
      grey.side = T.DoubleSide;
      g.userData = { pl, pr, o: rr(0, TAU), off: new V3(rr(-6, 6), rr(-3, 3), rr(-6, 6)) };
      scene.add(g); fl.birds.push(g);
    }
    flocks.push(fl);
  }
}
