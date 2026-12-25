// Headless play-test: loads dist/index.html in Chromium (software WebGL), plays through the main
// rules by stepping the game loop directly, and fails on any page error or broken rule.
// Run with `npm test`. Set CHROME_PATH to use another Chromium build.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const page_url = 'file://' + path.resolve('dist/index.html');
fs.mkdirSync('smoke-shots', { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split(' ') : [])]
});
const p = await browser.newPage({ viewport: { width: 960, height: 540 } });
p.setDefaultTimeout(180000);
const errors = [];
p.on('pageerror', e => errors.push(e.message));
if (process.env.THREE_FILE) await p.route('**/three.min.js', r => r.fulfill({ body: fs.readFileSync(process.env.THREE_FILE), contentType: 'application/javascript' }));

let failed = 0;
const check = (ok, what) => { console.log((ok ? 'ok   ' : 'FAIL ') + what); if (!ok) failed++; };
const sim = sec => p.evaluate(sec => { const w = window.__game; for (let i = 0; i < sec * 30; i++) w.tick(1 / 30); }, sec);
const state = () => p.evaluate(() => { const w = window.__game; return { st: w.G.state, carry: w.G.carry, store: w.G.store, score: w.G.score, lvl: w.G.wave, boom: w.G.boomCarry, tier: w.G.boomTier, dog: w.dog.state, fatigue: w.dog.fatigue }; });
// Screenshots are a bonus: software WebGL on CI runners can be too slow to capture a frame in time.
const shot = async name => {
  try {
    await p.evaluate(() => { const w = window.__game; w.renderer.render(w.scene, w.camera); });
    await p.screenshot({ path: `smoke-shots/${name}.png`, timeout: 45000 });
  } catch (e) { console.log(`note screenshot ${name} skipped (${e.name})`); }
};

await p.goto(page_url);
await p.waitForFunction(() => !document.getElementById('load') && window.__game);
check(await p.isVisible('#start'), 'start screen shows');
await p.evaluate(() => { window.__noRender = true; });
await p.click('#go');
await p.evaluate(() => { const w = window.__game; w.G.noLock = true; w.dog.pos.set(150, 0, 150); w.dog.state = 'sleep'; });
await sim(0.5);
let s = await state();
check(s.st === 'play' && s.carry === 20 && s.store === 300, 'game starts with 20 balls and 300 in the house');
await shot('01-start');

// throw a ball, let it land, walk over it
await p.evaluate(() => { const w = window.__game; w.P.yaw = 1.3; w.tick(1 / 30); w.tick(1 / 30); w.startCharge(); w.G.chargeT = 0.4; w.release(); });  // away from the house basket
await sim(4);
s = await state();
check(s.carry === 19, 'throwing uses a ball');
const rest = await p.evaluate(() => { const w = window.__game; const b = w.balls.find(b => b.state !== 'pool'); return b && b.state; });
check(rest === 'rest', 'thrown ball comes to rest in the world');
await p.evaluate(() => { const w = window.__game; const b = w.balls.find(b => b.state !== 'pool'); w.P.pos.set(b.pos.x, w.P.pos.y, b.pos.z + 3); w.P.yaw = 0; w.keys.KeyW = true; });
await sim(1.5);
await p.evaluate(() => { window.__game.keys.KeyW = false; });
check((await state()).carry === 20, 'walking over a ball picks it up');

// restock from the verandah basket
await p.evaluate(() => { const w = window.__game; w.G.carry = 5; w.P.pos.set(2.6, 0.6, -14.8); });
await sim(0.3);
s = await state();
check(s.carry === 20 && s.store === 285, 'the house basket tops you up and does not refill');

// walk up the front stairs onto the verandah
await p.evaluate(() => { const w = window.__game; w.P.pos.set(0, 0, -12); w.P.vel.set(0, 0, 0); w.P.yaw = 0; w.keys.KeyW = true; });
await sim(1.6);
const deckY = await p.evaluate(() => { const w = window.__game; w.keys.KeyW = false; return w.P.pos.y; });
check(deckY > 1.1 && deckY < 1.4, 'the farmer climbs the stairs and stands on the deck');

// walk back down the stairs, then walk and jump at the verandah from every side and corner, at a
// smooth and a very choppy frame rate: he must never end up standing inside the deck below its top
const down = await p.evaluate(() => { const w = window.__game; w.P.yaw = Math.PI; w.keys.KeyW = true; for (let i = 0; i < 60; i++) w.tick(1 / 30); w.keys.KeyW = false; return w.P.pos.y < 0.5 && w.P.pos.z > -14; });
check(down, 'the farmer walks back down the stairs');
const porch = await p.evaluate(() => { const w = window.__game, P = w.P, hx = w.HOUSE.x, hz = w.HOUSE.z, deck = w.H(hx, hz) + w.HOUSE.fy;
  const inDeck = (x, z) => w.floors.some(f => Math.abs(f.y - deck) < 0.01 && x > f.x0 + 0.05 && x < f.x1 - 0.05 && z > f.z0 + 0.05 && z < f.z1 - 0.05);
  let sunk = 0, runs = 0, where = ''; w.G.god = true;   // no kicks while we walk about
  for (let k = 0; k < 36; k++) for (const dt of [1 / 30, 1 / 10]) for (const jump of [false, true]) {
    runs++; w.G.levelT = 0; const a = k / 36 * Math.PI * 2;
    P.pos.set(hx + Math.sin(a) * 13, 0, hz + 1.6 + Math.cos(a) * 13); P.pos.y = w.groundAt(P.pos.x, P.pos.z, 99); P.vy = 0; P.vel.set(0, 0, 0);
    P.yaw = Math.atan2(P.pos.x - hx, P.pos.z - hz - 1.6); w.keys.KeyW = true; w.keys.ShiftLeft = k % 2 === 0;
    for (let i = 0; i < Math.round(3.5 / dt); i++) { w.keys.Space = jump && i % Math.round(0.5 / dt) === 0; w.tick(dt); if (inDeck(P.pos.x, P.pos.z) && P.pos.y < deck - 0.1 && P.ground) { sunk++; where += ` ${(P.pos.x - hx).toFixed(2)},${(P.pos.z - hz).toFixed(2)},${(P.pos.y - deck).toFixed(2)},${w.G.state}`; break; } }
  }
  w.keys.KeyW = w.keys.ShiftLeft = w.keys.Space = false; P.pos.set(0, 0, 8); P.vel.set(0, 0, 0); w.G.god = false;
  return sunk + '/' + runs + where; });
check(porch.startsWith('0/'), 'walking or jumping at the verandah from every side never sinks him into the deck (' + porch + ')');
check(await p.evaluate(() => { const m = window.__game.maxBirds; return m(1) === 5 && m(4) > 11 && m(6) > 2 * m(3); }), 'the flock grows faster each level');
await p.evaluate(() => { const w = window.__game; w.P.pos.set(0, 0, 8); w.P.vel.set(0, 0, 0); });
await sim(0.3);

// hit a cassowary 16 m away
await p.evaluate(() => { const w = window.__game; w.P.pos.set(0, 0, 8); w.spawnCass(); const c = w.cass[w.cass.length - 1]; c.pos.set(3, 0, -8); c.state = 'windup'; c.t = -2; c.speed = 0; c.ag = 0.6; }); // holds still for the shot
await sim(0.2);
await p.evaluate(() => { const w = window.__game; const c = w.cass[w.cass.length - 1];
  const dx = c.bodyW.x - w.camera.position.x, dy = c.bodyW.y - w.camera.position.y, dz = c.bodyW.z - w.camera.position.z;
  w.P.yaw = Math.atan2(-dx, -dz); w.P.pitch = Math.atan2(dy, Math.hypot(dx, dz)); w.tick(1 / 30); w.tick(1 / 30); w.startCharge(); w.G.chargeT = 0.6; });
await sim(0.1);
await p.evaluate(() => window.__game.release());
await sim(1.2);
check((await state()).score > 0, 'a ball hits a cassowary and scores');
await shot('02-hit');

// whistle for Blue
await p.evaluate(() => { const w = window.__game; w.dog.pos.set(20, 0, 8); w.dog.state = 'wander'; w.dog.fatigue = 0; w.dog.lastWhistle = -9; w.whistle(); });
await sim(0.2);
s = await state();
check(s.fatigue > 0.15 && (s.dog === 'come' || s.dog === 'chase'), 'whistle calls Blue and tires her');

// Blue comes when called but stops about two yards short, and a sleeping pig wakes when bumped
const blue = await p.evaluate(() => { const w = window.__game; for (const c of w.cass) { c.state = 'flee'; c.alive = false; }
  w.dog.pos.set(12, 0, 8); w.dog.state = 'come'; let m = 99; for (let i = 0; i < 150; i++) { w.tick(1 / 30); m = Math.min(m, Math.hypot(w.dog.pos.x - w.P.pos.x, w.dog.pos.z - w.P.pos.z)); } return m; });
check(blue >= 1.8, 'Blue keeps about two yards from the farmer (' + blue.toFixed(2) + ' m)');
const pig = await p.evaluate(() => { const w = window.__game; const pg = w.pigs[0]; pg.state = 'sleep'; pg.oinkT = 0; const keep = w.P.pos.clone();
  w.P.pos.set(pg.pos.x + 0.6, pg.pos.y, pg.pos.z); w.tick(1 / 30); const st = pg.state; w.P.pos.copy(keep); w.tick(1 / 30); return w.pigs.length + ' ' + st; });
check(/^[1-9]0? (graze|move)$/.test(pig), 'a sleeping pig wakes when the farmer bumps it (' + pig + ')');

// level 2 brings boomerangs
await p.evaluate(() => { const w = window.__game; w.G.levelT = 61; w.updateWaves(0.01); w.switchWeapon('boom'); w.P.pitch = -0.05; });
s = await state();
check(s.lvl === 2 && s.tier === 2 && s.boom === 10, 'level 2 gives ten boomerangs');
await p.evaluate(() => { const w = window.__game; w.startCharge(); w.G.chargeT = 0.8; w.release(); });
await sim(0.4);
await shot('03-boomerang');
await sim(5);
const bm = await p.evaluate(() => { const w = window.__game; return w.G.boomCarry + w.booms.filter(b => b.state === 'rest' || b.state === 'loose').length; });
check(bm === 10, 'the boomerang comes back or lands where it can be fetched');

// the staff stays locked until level 5
const locked = await p.evaluate(() => { const w = window.__game; w.switchWeapon('staff'); return w.G.weapon; });
check(locked !== 'staff', 'the staff is locked before level 5');

// on to level 5: full night, Blue more helpful, the staff unlocked
await p.evaluate(() => { const w = window.__game; for (let l = 0; l < 3; l++) { w.G.levelT = 61; w.updateWaves(0.01); } w.G.god = true; for (const c of w.cass) c.alive = false; w.cass.length = 0; });
await sim(4);
s = await state();
check(s.lvl === 5 && await p.evaluate(() => window.__game.G.staff), 'level 5 unlocks the fighting staff');

// the torch barrel points along its beam in every pose
const torchErr = await p.evaluate(() => {
  const w = window.__game, T = window.THREE, z = new T.Vector3(), d = new T.Vector3(); let worst = 0, seen = 0;
  w.ENV.tod = 1; for (let i = 0; i < 60; i++) w.tick(1 / 30);
  const look = () => { if (!w.farmer.torchMesh.visible) return; seen++; z.set(0, 0, 1).applyQuaternion(w.farmer.torchMesh.quaternion); d.subVectors(w.farmer.torch.target.position, w.farmer.torch.position); worst = Math.max(worst, z.angleTo(d)); };
  w.switchWeapon('ball');
  for (let i = 0; i < 40; i++) { w.P.yaw += 0.13; w.P.pitch = Math.sin(i * 0.4) * 0.5; w.tick(1 / 30); look(); }
  w.keys.KeyW = true; for (let i = 0; i < 40; i++) { w.tick(1 / 30); look(); }
  w.keys.ShiftLeft = true; for (let i = 0; i < 40; i++) { w.P.yaw += 0.05; w.tick(1 / 30); look(); }
  w.keys.KeyW = w.keys.ShiftLeft = false;
  w.startCharge(); for (let i = 0; i < 20; i++) { w.tick(1 / 30); look(); } w.release(); for (let i = 0; i < 20; i++) { w.tick(1 / 30); look(); }
  return seen ? worst * 180 / Math.PI : 999;
});
check(torchErr < 3, 'the torch barrel stays aligned with its beam (worst ' + torchErr.toFixed(1) + ' deg)');

// Blue goes for a bird stalking the farmer on her own
const blueSelf = await p.evaluate(() => {
  const w = window.__game; w.dog.pos.set(w.P.pos.x + 25, 0, w.P.pos.z + 18); w.dog.state = 'wander'; w.dog.fatigue = 0.1; w.dog.t = 0;
  w.spawnCass(); const c = w.cass[w.cass.length - 1]; c.pos.set(w.P.pos.x - 6, 0, w.P.pos.z - 6); c.state = 'stalk'; c.ag = 0.8;
  for (let i = 0; i < 120 && w.dog.state !== 'chase'; i++) w.tick(1 / 30);
  const st = w.dog.state; c.alive = false; w.cass.length = 0; return st;
});
check(blueSelf === 'chase', 'at level 5 Blue chases a bird closing in on the farmer by herself');
const rested = await p.evaluate(() => { const w = window.__game; for (const c of w.cass) c.alive = false; w.tick(1 / 30); w.dog.pos.set(w.P.pos.x + 60, 0, w.P.pos.z + 50); w.dog.state = 'wander'; w.dog.fatigue = 1; w.dog.t = 0;
  let t = 0; for (; t < 120 && w.dog.fatigue > 0.02; t += 1 / 30) { w.G.levelT = 1; w.G.spawnT = 99; w.tick(1 / 30); } return t; });
check(rested < 30, 'at level 5 a worn-out Blue is fresh again quickly (' + rested.toFixed(0) + ' s; about 33 s at level 1)');

// two quick staff hits make a charging bird give up and run
await p.evaluate(() => { const w = window.__game; w.switchWeapon('staff'); w.dog.pos.set(150, 0, 150); w.dog.state = 'sleep'; });
const staff = await p.evaluate(() => {
  const w = window.__game; w.spawnCass(); const c = w.cass[w.cass.length - 1];
  w.farmer.yaw = w.P.yaw + Math.PI; const fy = w.farmer.yaw;
  c.pos.set(w.P.pos.x + Math.sin(fy) * 1.9, w.P.pos.y, w.P.pos.z + Math.cos(fy) * 1.9); c.state = 'charge'; c.ag = 1; c.hp = 9; c.yaw = fy + Math.PI;
  w.staffStrike(); for (let i = 0; i < 16; i++) w.tick(1 / 30);
  const first = c.state;
  c.pos.set(w.P.pos.x + Math.sin(fy) * 1.9, w.P.pos.y, w.P.pos.z + Math.cos(fy) * 1.9);
  w.staffStrike(); for (let i = 0; i < 16; i++) w.tick(1 / 30);
  return first + ' ' + c.state;
});
check(staff === 'stunned flee', 'one staff hit stuns a charging bird, a quick second sends it running (' + staff + ')');
await p.evaluate(() => { const w = window.__game; w.G.god = false; for (const c of w.cass) c.alive = false; w.cass.length = 0; });

// one kick ends the run
await p.evaluate(() => { const w = window.__game; w.dog.pos.set(150, 0, 150); w.dog.state = 'sleep'; w.spawnCass(); const c = w.cass[w.cass.length - 1]; c.pos.set(w.P.pos.x, 0, w.P.pos.z - 3); c.state = 'charge'; c.ag = 1; c.hp = 9; c.yaw = 0; });
await sim(5);
s = await state();
check(s.st === 'over' && await p.isVisible('#over'), 'a single kick ends the game');
const lie = await p.evaluate(() => { const w = window.__game, T = window.THREE, f = w.farmer; f.root.updateMatrixWorld(true);
  const g = f.root.position.y, head = f.B.Head.getWorldPosition(new T.Vector3()).y - g, hips = f.B.Hips.getWorldPosition(new T.Vector3()).y - g; return [head, hips]; });
check(lie[0] < 0.4 && lie[1] > -0.1, 'after the kick the farmer lies on the ground, not sunk upright (head ' + lie[0].toFixed(2) + ' m, hips ' + lie[1].toFixed(2) + ' m)');
await shot('04-over');

// after a kick: retry the lost level; fail that retry and you can also step back one level
const kickNow = () => p.evaluate(() => { const w = window.__game; w.G.god = false; w.dog.pos.set(150, 0, 150); w.dog.state = 'sleep'; w.spawnCass(); const c = w.cass[w.cass.length - 1]; c.pos.set(w.P.pos.x, 0, w.P.pos.z - 2.2); c.state = 'charge'; c.ag = 1; c.hp = 9; c.yaw = 0; for (let i = 0; i < 150; i++) w.tick(1 / 30); return w.G.state; });
const opts = () => p.evaluate(() => ['retry', 'back', 'again'].filter(id => getComputedStyle(document.getElementById(id)).display !== 'none').map(id => document.getElementById(id).textContent).join(' | '));
let o1 = await opts();
check(o1 === 'Retry level 5 | Start over', 'after a kick you can retry the level or start over (' + o1 + ')');
await p.click('#retry');
s = await state();
const st5 = await p.evaluate(() => window.__game.G.staff);
check(s.st === 'play' && s.lvl === 5 && st5 && s.carry === 20, 'retry starts level 5 again with its weapons');
const ov2 = await kickNow();
o1 = await opts();
check(ov2 === 'over' && o1 === 'Retry level 5 | Back to level 4 | Start over', 'failing the retry also offers going back one level (' + o1 + ')');
await p.click('#back');
s = await state();
check(s.st === 'play' && s.lvl === 4, 'going back starts level 4');
await kickNow();
await p.click('#again');
s = await state();
check(s.st === 'play' && s.lvl === 1 && s.score === 0, 'start over goes back to level 1');

const snd = await p.evaluate(async () => { const w = window.__game; for (let i = 0; i < 40 && Object.values(w.SAMP).reduce((a, l) => a + l.length, 0) < 55; i++) await new Promise(r => setTimeout(r, 250));
  return Object.entries(w.SAMP).map(([k, l]) => k + ' ' + l.length).sort().join(', '); });
check(/bark 8/.test(snd) && /growl 7/.test(snd) && /pig 8/.test(snd) && /pigwake 5/.test(snd) && /sheep 8/.test(snd) && /happy 5/.test(snd) && /magpie 5/.test(snd) && /bats 5/.test(snd) && /cass 4/.test(snd), 'the recorded animal sounds all decode (' + snd + ')');
check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close();
if (failed) { console.log(`${failed} check(s) failed`); process.exit(1); }
console.log('all checks passed');
