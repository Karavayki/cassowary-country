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

// one kick ends the run
await p.evaluate(() => { const w = window.__game; w.dog.pos.set(150, 0, 150); w.dog.state = 'sleep'; w.spawnCass(); const c = w.cass[w.cass.length - 1]; c.pos.set(w.P.pos.x, 0, w.P.pos.z - 3); c.state = 'charge'; c.ag = 1; c.hp = 9; c.yaw = 0; });
await sim(5);
s = await state();
check(s.st === 'over' && await p.isVisible('#over'), 'a single kick ends the game');
await shot('04-over');

check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
await browser.close();
if (failed) { console.log(`${failed} check(s) failed`); process.exit(1); }
console.log('all checks passed');
