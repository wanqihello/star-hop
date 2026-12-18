"use strict";
/* Moon Runner: a one-button platform runner. The explorer runs by itself; tap to jump, hold for a bigger jump,
   tap again in the air for a double jump. 6 worlds of 20 levels. Each level is made from its number, so it is the same every time. */
const RWORLDS = [
  {name: 'Crater Hills', plat: ['#a8ffbf', '#5fd88a', '#3fbf6a'], foe: {g: '#c9a6ff', D: '#8a4bff'}, planets: [['#e6fffb', '#20d6b0', '#0a6a72'], ['#fffbe0', '#ffe66d', '#c9a020']]},
  {name: 'Candy Comets', plat: ['#ffe0f6', '#ff8fd0', '#d63fa8'], foe: {g: '#7cf29a', D: '#3fbf6a'}, planets: [['#ffd0f0', '#ff4fc0', '#8a0f5c'], ['#fff1c9', '#ffb85c', '#c96a1c']]},
  {name: 'Ice Moon', plat: ['#ffffff', '#bff3ff', '#6fb8e0'], foe: {g: '#ff9cb0', D: '#ff4f6d'}, planets: [['#ffffff', '#bff3ff', '#3f8fc0'], ['#e0e8ff', '#8fb6ff', '#3f5fc0']]},
  {name: 'Lava Rocks', plat: ['#ffd0a0', '#ff9a3c', '#b8501c'], foe: {g: '#ffe66d', D: '#ffb52e'}, planets: [['#ffd0a0', '#ff4f3c', '#8a1f0c'], ['#fff1c9', '#ffd23f', '#c96a1c']]},
  {name: 'Robot Belt', plat: ['#eeeaf7', '#a7a1bf', '#5c5880'], foe: {g: '#9cf0ff', D: '#3fb6ff'}, planets: [['#eeeaf7', '#a7a1bf', '#5c5880'], ['#d0f0ff', '#3fb6ff', '#1f4fa0']]},
  {name: 'Shadow Nebula', plat: ['#e6dcff', '#b57bff', '#6a3fc8'], foe: {g: '#ff8fd0', D: '#d63fa8'}, planets: [['#ffd6f4', '#ff6fd8', '#8a0f5c'], ['#d9cff5', '#8a4bff', '#2a1440']]},
];
const RUN_LEVELS = 120;
const runLabel = n => `${Math.floor((n - 1) / 20) + 1}-${(n - 1) % 20 + 1}`;
/* physics, in stage pixels and seconds */
const RP = {G: 2500, GH: 1250, JV: 760, DJV: 690, HOLD: .3, SPRING: 1180, W: 28, H: 46};
const RTIPS = {1: 'Tap anywhere (or JUMP) to jump!', 3: 'Jump on a slime to squish it!', 6: 'Hold for a BIG jump!', 8: 'Jump over the spikes!', 11: 'Tap again in the air for a double jump!', 15: 'Grey rocks crumble. Keep moving!', 20: 'Boss! Dodge the falling goo!', 21: 'Some rocks move up and down.', 25: 'Bounce pads throw you up high!', 61: 'Watch out for fireballs!', 81: 'Flying slimes! Jump over or squish them.'};

/* how far a jump goes before landing dy higher (negative) or lower (positive) */
function runReach(mode, dy, vx, path){
  let x = 0, y = 0, vy = mode === 'spring' ? -RP.SPRING : -RP.JV, ht = 0, did = mode !== 'double';
  const hold = mode === 'hold' || mode === 'double', dt = 1 / 240;
  for (let i = 0; i < 2000; i++){
    const g = hold && vy < 0 && ht < RP.HOLD ? RP.GH : RP.G; if (hold) ht += dt;
    vy += g * dt; y += vy * dt; x += vx * dt; if (path && i % 6 === 0) path.push([x, y]);
    if (!did && vy >= 0){ vy = -RP.DJV; did = true; ht = 0; }
    if (vy > 0 && did && y >= dy) return x;
    if (y > 600) return 0;
  }
  return 0;
}

function runLevel(n){
  const R = rng(n * 977 + 31), w = Math.floor((n - 1) / 20), k = (n - 1) % 20, boss = k === 19, d = (n - 1) / (RUN_LEVELS - 1);
  const has = f => n >= {slime: 3, spike: 8, crumble: 15, moving: 21, spring: 25, fire: 61, flyer: 81}[f];
  const speed = Math.round(250 + 110 * d + 15 * k / 19);
  const L = {n, w, k, boss, speed, plats: [], stars: [], foes: [], spikes: [], springs: [], fires: [], flags: []};
  const len = Math.round(5200 + 5000 * d + 80 * k + (boss ? 1800 : 0));
  const f0 = Math.min(.8, .5 + .24 * d + .1 * k / 19);
  const pickMode = () => { const ws = [['tap', 1], ['hold', n >= 6 ? .6 + d : 0], ['double', n >= 11 ? .25 + .8 * d : 0]]; let t = R() * ws.reduce((s, a) => s + a[1], 0); for (const [m, v] of ws){ if ((t -= v) <= 0) return m; } return 'tap'; };
  const arc = (x0, y0, mode, dy) => { const path = []; const r = runReach(mode, dy, speed, path); if (!r) return; const pts = path.filter(([px]) => px > 10 && px < r - 10);
    [.25, .5, .75].forEach(t => { const q = pts[Math.floor(pts.length * t)]; if (q) L.stars.push({x: x0 + q[0] + RP.W / 2, y: y0 + q[1] - RP.H / 2 - 4}); }); };
  let x = 520, y = 440, ylow = 440;
  L.plats.push({x: -300, y, w: 820});
  while (x < len){
    let ny = Math.max(250, Math.min(500, y + Math.round((R() * 2 - 1) * (60 + 70 * d)))), mode = pickMode();
    const f = f0 * (.86 + .14 * R());
    const pw = Math.round(110 + R() * (320 - 170 * d));
    const pl = {w: pw};
    if (has('crumble') && pw < 210 && R() < .2 + .1 * d){ pl.crumble = 1; pl.cd = pw / speed * .85 + .12; }
    else if (has('moving') && pw < 200 && R() < .22){ pl.move = {amp: 40 + Math.round(R() * 30), per: 2.2 + R(), ph: R() * 6}; ny = Math.max(250 + pl.move.amp, Math.min(500 - pl.move.amp, ny)); }
    const hiTop = ny - (pl.move ? pl.move.amp : 0); /* the highest this platform gets: every jump must reach that */
    let gap;
    if (!pl.move && has('spring') && R() < .13 && L.plats.length > 1){
      const last = L.plats[L.plats.length - 1];
      if (last.w > 150 && !last.crumble && !last.move){
        const sx = last.x + last.w - 70; L.springs.push({x: sx, y: last.y});
        ny = Math.max(200, last.y - 150 - Math.round(R() * 70));
        gap = Math.max(60, runReach('spring', ny - last.y, speed) * (.55 + .2 * R()) - 70);
        const pth = []; runReach('spring', ny - last.y, speed, pth); [.3, .5, .7].forEach(t => { const q = pth[Math.floor(pth.length * t)]; if (q) L.stars.push({x: sx + q[0] + 14, y: last.y + q[1] - 26}); });
        mode = null;
      }
    }
    if (mode){
      const top = mode ? Math.min(hiTop, ny) : ny;
      gap = Math.max(46, Math.round(runReach(mode, top - ylow, speed) * f));
      arc(x - 12, ylow, mode, top - ylow);
    }
    if (has('fire') && R() < .3 && gap > 110) L.fires.push({x: x + gap / 2 - 12, per: 2 - .5 * d, ph: R() * 2});
    if (has('flyer') && R() < .25) L.foes.push({t: 'fly', x0: x + gap / 2, y0: Math.min(y, ny) - 70 - R() * 50, amp: 40 + R() * 30, sp: 1.5 + R(), ph: R() * 6});
    x += gap; y = ny; ylow = ny + (pl.move ? pl.move.amp : 0);
    pl.x = x; pl.y = y;
    L.plats.push(pl);
    const roomy = pw >= 210 && !pl.crumble && !pl.move;
    if (roomy && has('spike') && R() < .4){ const sw = 30 + Math.round(R() * 30 * (1 + d)); L.spikes.push({x: x + pw / 2 - sw / 2, y, w: sw}); }
    else if (roomy && has('slime') && R() < .5) L.foes.push({t: 'slime', x: x + pw / 2, y, min: x + 20, max: x + pw - 20, dir: -1, sp: 40 + 50 * d});
    else if (pw >= 150 && R() < .5) for (let i = 0; i < 3; i++) L.stars.push({x: x + pw / 2 + (i - 1) * 30, y: y - 40});
    x += pw;
  }
  const gEnd = Math.round(runReach('tap', 440 - ylow, speed) * f0);
  x += gEnd; L.plats.push({x, y: 440, w: 520, last: 1}); L.rocket = x + 300; L.len = L.rocket;
  for (const q of [.25, .5, .75]){ const tx = L.len * q; const pl = L.plats.find(p => p.x + p.w > tx && !p.crumble && !p.move && p.w >= 120);
    if (pl && !L.flags.some(fl => fl.pl === pl)) L.flags.push({x: pl.x + 24, y: pl.y, pl}); }
  return L;
}

/* ---------- sprites for the canvas ---------- */
let RSPR = null;
function runSprites(){
  const p = me(), look = Object.assign({}, p.look);
  const rk = (ROCKETS[look.rocket || 'classic'] || ROCKETS.classic).pal;
  const s = {me: gridCanvas(avatarGrid(look), avatarPal(look), 2), star: gridCanvas(SPR.star, PAL, 3), rocket: gridCanvas(IT.rocket, Object.assign({}, IP, rk), 6), boss: gridCanvas(BOSS, PAL, 5), heart: gridCanvas(IT.heart, IP, 3)};
  s.foes = RWORLDS.map(W => gridCanvas(SPR.blob, Object.assign({}, PAL, W.foe), 3));
  s.planets = RWORLDS.map(W => W.planets.map((c, i) => planetCanvas(i ? 14 : 30, c, 4, i ? {} : {ring: '#ffe66d'})));
  return s;
}

/* ---------- level map ---------- */
let RUNW = null;
function runMapScreen(){ const p = me(), f = funOf(p); RSPR = null;
  const open = n => p.unlockAll || n <= f.run.done + 1;
  if (RUNW == null) RUNW = Math.min(5, Math.floor(Math.min(f.run.done, RUN_LEVELS - 1) / 20));
  const W = RWORLDS[RUNW], base = RUNW * 20;
  const pos = j => { const row = Math.floor(j / 5), col = row % 2 ? 4 - j % 5 : j % 5; return [192 + col * 140, 190 + row * 100]; };
  let lines = ''; for (let j = 0; j < 19; j++){ const [a, b] = pos(j), [c, e] = pos(j + 1); lines += `<line x1="${a}" y1="${b}" x2="${c}" y2="${e}" stroke="${base + j + 1 <= f.run.done ? '#ffe9a8' : 'rgba(255,255,255,.3)'}" stroke-width="6" stroke-dasharray="6 10" stroke-linecap="round"/>`; }
  let nodes = ''; for (let j = 0; j < 20; j++){ const n = base + j + 1, [cx, cy] = pos(j), boss = j === 19, done = n <= f.run.done, now = n === f.run.done + 1, ok = open(n);
    const sz = boss ? 84 : 64, rt = runRating(f, n);
    nodes += `<div class="node ${now ? 'now' : ''} ${boss ? 'boss' : ''}" ${ok ? `data-act="rgo:${n}"` : ''} style="left:${cx - sz / 2}px;top:${cy - sz / 2}px;background:${done ? '#20b070' : now ? '#ffd23f' : '#4a3a8a'}">${boss ? 'BOSS' : j + 1}${done ? `<div class="st">${[1, 2, 3].map(i => sprite('star', 1.6, i <= rt ? {} : {y: '#4a3a8a'})).join('')}</div>` : ''}${ok ? '' : `<div class="lk">${sprite('lock', 1.6)}</div>`}</div>`; }
  const total = Object.values(f.run.st).reduce((a, b) => a + b, 0);
  show('runmap', `<div class="top">${back('play')}<div class="title" style="font-size:22px">MOON RUNNER</div><div style="flex:1"></div><div class="pill">${starS()}${total}</div><div class="pill">${coinS()}${p.coins}</div></div>
   <div style="position:absolute;left:0;right:0;top:80px;display:flex;justify-content:center;gap:8px">${RWORLDS.map((w, i) => { const ok = open(i * 20 + 1), on = i === RUNW;
     return `<div ${ok ? `data-act="rworld:${i}"` : ''} style="padding:6px 12px;border-radius:14px;border:3px solid ${on ? '#fff' : 'rgba(255,255,255,.5)'};background:${on ? `linear-gradient(${w.plat[0]},${w.plat[1]})` : 'rgba(10,5,40,.6)'};color:${on ? '#2a0b6b' : ok ? '#fff' : '#a49cc8'};font-weight:700;font-size:14px;display:flex;gap:6px;align-items:center">${ok ? '' : sprite('lock', 1.6)}${i + 1}. ${w.name}</div>`; }).join('')}</div>
   <svg style="position:absolute;left:0;top:0;pointer-events:none" width="960" height="600">${lines}</svg>${nodes}
   <div class="center" style="bottom:14px;font-size:15px;color:#d9d0ff">Every star you grab is a coin for the Shop. Get 9 out of 10 stars in a level for ★★★.</div>`, 22 + RUNW);
}
ACT.rworld = i => { RUNW = +i; runMapScreen(); };
function runRating(f, n){ const s = f.run.st[n]; if (s == null || n > f.run.done) return 0; const tot = (f.run.tot || {})[n] || 1; return s / tot >= .9 ? 3 : s / tot >= .6 ? 2 : 1; }

/* ---------- playing a level ---------- */
let RG = null;
ACT.rgo = n => runStart(+n);
function runStart(n){
  const p = me(); if (funLeft(p) <= 0) return funTimeUp();
  if (!RSPR) RSPR = runSprites();
  const L = runLevel(n);
  RG = {L, n, hearts: 3, got: new Set(), cp: null, t: 0, cam: 0, over: false, down: false, inv: 0, goo: [], gooT: 1.5, msg: RTIPS[n] || (L.boss ? 'Boss! Dodge the falling goo!' : ''), msgT: 3.2, last: 0};
  runSpawn();
  const W = RWORLDS[L.w];
  show('runner', `<canvas id="rcv" width="960" height="600" style="position:absolute;left:0;top:0;width:960px;height:600px;image-rendering:pixelated"></canvas>
   <div class="top">${back('rquit')}<div class="pill" id="rhp" style="gap:4px"></div><div class="pill" style="font-family:Fredoka;font-weight:700;font-size:16px">${runLabel(n)}${L.boss ? ' BOSS' : ''}</div><div style="flex:1"></div>
    <div style="width:340px;height:22px;border-radius:12px;background:rgba(10,5,40,.6);border:3px solid #fff;position:relative"><div id="rbar" style="position:absolute;left:0;top:0;bottom:0;width:0;border-radius:10px;background:linear-gradient(90deg,${W.plat[1]},#3fb6ff)"></div>${L.flags.map(fl => `<div style="position:absolute;left:${fl.x / L.len * 100}%;top:-14px;font-size:16px">🚩</div>`).join('')}<div id="rhead" style="position:absolute;left:0;top:-12px;margin-left:-17px">${headSvg(p.look, 34)}</div></div>
    <div style="flex:1"></div><div class="pill" id="rst">${starS()}0/${L.stars.length}</div></div>
   <div class="bigbtn" id="rjump" style="right:30px;bottom:22px;width:120px;height:120px;background:#ff4f9a;font-size:18px;z-index:5">JUMP</div>
   <div id="rmsg" class="note" style="left:50%;transform:translateX(-50%);top:84px;font-size:20px;display:none;z-index:5"></div>`, 21 + L.w);
  const scr = stage.querySelector('.scr');
  const press = e => { if (e.target.closest('[data-act]') || e.target.closest('.modal')) return; e.preventDefault(); runPress(true); };
  scr.addEventListener('pointerdown', press);
  scr.addEventListener('pointerup', () => runPress(false)); scr.addEventListener('pointercancel', () => runPress(false)); scr.addEventListener('pointerleave', () => runPress(false));
  runHud(); RG.last = performance.now(); requestAnimationFrame(runFrame);
}
function runSpawn(){ const g = RG, L = g.L, at = g.cp || {x: 40, y: 440};
  g.p = {x: at.x, y: at.y, vy: 0, ground: true, jumps: 0, ht: 0, hold: false, plat: null};
  g.dead = 0; g.inv = 1.5; g.down = false; g.cam = at.x - 260; g.camY = 0; /* move the view back to the flag too */
  for (const pl of L.plats){ pl.fall = 0; pl.touch = 0; pl.dy = 0; pl.gone = false; }
  for (const fo of L.foes){ fo.dead = false; if (fo.t === 'slime'){ fo.cx = fo.x; fo.dir = -1; } }
  g.goo = [];
}
document.addEventListener('keydown', e => { if (SCREEN === 'runner' && (e.code === 'Space' || e.code === 'ArrowUp') && !e.repeat){ e.preventDefault(); runPress(true); } });
document.addEventListener('keyup', e => { if (SCREEN === 'runner' && (e.code === 'Space' || e.code === 'ArrowUp')) runPress(false); });
function runPress(on){ const g = RG; if (!g || g.over) return; const P = g.p; if (!P) return;
  if (on && !g.down){
    if (P.ground || (P.fell && P.coyote > 0)){ P.vy = -RP.JV; P.ground = false; P.jumps = 1; P.ht = 0; P.plat = null; P.fell = false; sfx('tap'); }
    else if (P.jumps < 2 && g.n >= 11){ P.vy = -RP.DJV; P.jumps = 2; P.ht = 0; P.fell = false; sfx('tap'); }
  }
  g.down = on; P.hold = on;
}
ACT.rquit = () => { if (RG) RG.over = true; RG = null; runMapScreen(); };

function platY(pl, t){ return pl.y + (pl.move ? Math.sin(t / pl.move.per * Math.PI * 2 + pl.move.ph) * pl.move.amp : 0) + (pl.dy || 0); }
function runStep(dt){
  const g = RG, L = g.L, P = g.p; g.t += dt; g.inv = Math.max(0, g.inv - dt); if (g.msgT > 0) g.msgT -= dt;
  if (g.dead > 0){ g.dead -= dt; if (g.dead <= 0) runSpawn(); return; }
  if (g.win){ g.win -= dt; g.rocketY = (g.rocketY || 0) - 600 * dt * (1.2 - g.win); if (g.win <= 0) runFinish(); return; }
  const prevBottom = P.y;
  P.x += L.speed * dt; P.coyote = (P.coyote || 0) - dt;
  const grav = P.hold && P.vy < 0 && P.ht < RP.HOLD ? RP.GH : RP.G; if (P.hold) P.ht += dt;
  P.vy += grav * dt; P.y += P.vy * dt;
  /* crumbling and moving platforms */
  for (const pl of L.plats){ if (pl.crumble && pl.touch){ pl.touch += dt; if (pl.touch > pl.cd){ pl.fall += 900 * dt; pl.dy += pl.fall * dt; if (pl.dy > 500) pl.gone = true; } } }
  /* land on a platform */
  const wasGround = P.ground; P.ground = false;
  for (const pl of L.plats){ if (pl.gone) continue; const top = platY(pl, g.t); if (P.x + RP.W <= pl.x || P.x >= pl.x + pl.w) continue;
    const prevTop = platY(pl, g.t - dt);
    if (P.vy >= 0 && prevBottom <= prevTop + 10 && P.y >= top){ P.y = top; P.vy = 0; P.ground = true; P.jumps = 0; P.plat = pl; P.fell = false; if (pl.crumble && !pl.touch) pl.touch = .001; break; }
    if (P.y > top + 12 && P.y - RP.H < top + 40 && P.x + RP.W - L.speed * dt <= pl.x + 2){ P.x = pl.x - RP.W; } /* ran into the side: slide down it */
  }
  if (wasGround && !P.ground && P.vy >= 0){ P.jumps = 1; P.coyote = .1; P.fell = true; } /* ran off an edge: a short moment to still jump */
  /* springs */
  for (const s of L.springs){ if (P.vy >= 0 && P.x + RP.W > s.x && P.x < s.x + 36 && Math.abs(P.y - s.y) < 6){ P.vy = -RP.SPRING; P.ground = false; P.jumps = 1; P.ht = RP.HOLD; s.boing = .25; sfx('open'); } if (s.boing) s.boing = Math.max(0, s.boing - dt); }
  /* stars */
  const cx = P.x + RP.W / 2, cy = P.y - RP.H / 2;
  L.stars.forEach((s, i) => { if (!g.got.has(i) && Math.abs(s.x - cx) < 30 && Math.abs(s.y - cy) < 36){ g.got.add(i); sfx('buy'); runHud(); } });
  /* checkpoints */
  for (const fl of L.flags) if (!fl.on && P.x >= fl.x){ fl.on = true; g.cp = {x: fl.x, y: fl.y}; g.msg = 'Checkpoint!'; g.msgT = 1.2; sfx('open'); }
  /* hazards */
  const hit = () => { if (g.inv > 0) return; g.hearts--; g.inv = 1.4; sfx('back'); runHud(); if (g.hearts <= 0) runFail(); };
  const box = (x, y, w, h) => P.x + RP.W > x && P.x < x + w && P.y > y && P.y - RP.H < y + h;
  for (const sp of L.spikes) if (box(sp.x + 4, sp.y - 20, sp.w - 8, 20)) hit();
  for (const fo of L.foes){ if (fo.dead) continue; let fx, fy, fw = 42, fh = 34;
    if (fo.t === 'slime'){ fo.cx += fo.dir * fo.sp * dt; if (fo.cx < fo.min){ fo.cx = fo.min; fo.dir = 1; } if (fo.cx > fo.max){ fo.cx = fo.max; fo.dir = -1; } fx = fo.cx - fw / 2; fy = fo.y - fh; }
    else { fx = fo.x0 + Math.sin(g.t * fo.sp + fo.ph) * 60 - fw / 2; fy = fo.y0 + Math.cos(g.t * fo.sp * 1.3 + fo.ph) * fo.amp - fh / 2; }
    fo.fx = fx; fo.fy = fy;
    if (box(fx + 4, fy + 4, fw - 8, fh - 4)){
      if (P.vy > 0 && prevBottom <= fy + 14){ fo.dead = true; P.vy = -560; P.jumps = 1; P.ht = RP.HOLD; sfx('buy'); }
      else hit(); } }
  for (const fi of L.fires){ const ph = ((g.t + fi.ph) % fi.per) / fi.per; const h = Math.sin(Math.min(1, ph / .6) * Math.PI); fi.fy = 640 - h * 380; if (ph < .6 && box(fi.x + 4, fi.fy, 20, 24)) hit(); }
  if (L.boss){ g.gooT -= dt; if (g.gooT <= 0 && P.x < L.rocket - 500){ g.gooT = 1.6 - .12 * L.w; g.goo.push({x: g.cam + 640 + Math.random() * 120, y: 140, vy: 0}); }
    for (const b of g.goo){ b.vy += 900 * dt; b.y += b.vy * dt; if (!b.done && box(b.x - 12, b.y - 12, 24, 24)){ b.done = true; hit(); }
      for (const pl of L.plats) if (!b.done && b.x > pl.x && b.x < pl.x + pl.w && b.y >= platY(pl, g.t) && b.y < platY(pl, g.t) + 30){ b.done = true; b.splat = .3; } }
    g.goo = g.goo.filter(b => b.y < 700 && !(b.done && !b.splat) && !(b.splat && (b.splat -= dt) <= 0)); }
  /* fell off */
  if (P.y > 680){ g.hearts--; sfx('back'); runHud(); if (g.hearts <= 0) return runFail(); g.dead = .6; g.msg = g.cp ? 'Oops! Back to the flag.' : 'Oops! Back to the start.'; g.msgT = 1.6; }
  /* reached the rocket */
  if (P.x + RP.W >= L.rocket + 10){ g.win = 1.2; g.rocketY = 0; P.hidden = true; sfx('open'); }
}
function runFrame(now){
  const g = RG; if (!g || g.over || SCREEN !== 'runner'){ return; }
  let dt = Math.min(.05, (now - g.last) / 1000); g.last = now;
  while (dt > 0){ const s = Math.min(dt, 1 / 120); runStep(s); dt -= s; if (!RG || g.over) return; }
  runDraw(); requestAnimationFrame(runFrame);
}
function runHud(){ const g = RG; if (!g) return; const hp = stage.querySelector('#rhp'), st = stage.querySelector('#rst');
  if (hp) hp.innerHTML = [0, 1, 2].map(i => `<span style="opacity:${i < g.hearts ? 1 : .25}">${isprite('heart', 2.4)}</span>`).join('');
  if (st) st.innerHTML = `${starS()}${g.got.size}/${g.L.stars.length}`; }

function runDraw(){
  const g = RG, L = g.L, P = g.p, W = RWORLDS[L.w], cv = stage.querySelector('#rcv'); if (!cv) return; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
  g.cam = Math.max(g.cam, P.x - 260); const cam = Math.round(g.cam);
  x.clearRect(0, 0, 960, 600);
  /* far planets drift slowly */
  const [pA, pB] = RSPR.planets[L.w];
  const wrap = (v, m) => ((v % m) + m) % m;
  x.globalAlpha = .8; x.drawImage(pA, Math.round(wrap(760 - cam * .08, 1500) - 300), 70); x.drawImage(pB, Math.round(wrap(200 - cam * .15, 1300) - 150), 120); x.globalAlpha = 1;
  /* look up a little when the explorer jumps very high */
  g.camY = (g.camY || 0) + (Math.min(0, P.y - 150) - (g.camY || 0)) * .12; x.save(); x.translate(0, Math.round(-g.camY));
  /* platforms */
  for (const pl of L.plats){ if (pl.gone) continue; const px = Math.round(pl.x - cam); if (px > 960 || px + pl.w < 0) continue; const py = Math.round(platY(pl, g.t));
    const c = pl.crumble ? ['#fff1c9', '#d9b36a', '#9a7438'] : W.plat; const shake = pl.crumble && pl.touch && pl.touch < pl.cd ? (Math.random() - .5) * 4 : 0;
    const h = pl.last || pl.x < 0 ? 140 : pl.move ? 24 : 34;
    x.fillStyle = K; x.fillRect(px - 4 + shake, py - 4, pl.w + 8, h + 8);
    x.fillStyle = c[1]; x.fillRect(px + shake, py, pl.w, h);
    x.fillStyle = c[0]; x.fillRect(px + shake, py, pl.w, 8);
    x.fillStyle = c[2]; x.fillRect(px + shake, py + h - 8, pl.w, 8);
    if (pl.crumble){ x.fillStyle = '#6b4a1c'; for (let i = 16; i < pl.w - 10; i += 34){ x.fillRect(px + i + shake, py + 10, 4, 10); x.fillRect(px + i + 4 + shake, py + 18, 4, 6); } }
    else { x.fillStyle = c[2]; for (let i = 12; i < pl.w - 8; i += 40) x.fillRect(px + i, py + 16, 8, 6); }
    if (pl.move){ x.fillStyle = '#ffe66d'; x.fillRect(px + pl.w / 2 - 3, py + 30, 6, 6); }
  }
  /* springs */
  for (const s of L.springs){ const sx = Math.round(s.x - cam), sy = s.y, sq = s.boing ? 6 : 0; x.fillStyle = K; x.fillRect(sx - 2, sy - 20 + sq, 40, 22 - sq); x.fillStyle = '#ff4f6d'; x.fillRect(sx, sy - 18 + sq, 36, 8); x.fillStyle = '#ffe66d'; x.fillRect(sx + 6, sy - 10 + sq, 24, 10 - sq); }
  /* spikes */
  for (const sp of L.spikes){ const sx = Math.round(sp.x - cam); for (let i = 0; i + 16 <= sp.w + 2; i += 16){ const c = sx + i + 8; for (let r = 0; r < 21; r += 3){ const half = Math.ceil((r + 3) / 21 * 8); x.fillStyle = K; x.fillRect(c - half - 2, sp.y - 21 + r - 2, half * 2 + 4, 5); x.fillStyle = r < 9 ? '#ffd6e0' : '#ff4f6d'; x.fillRect(c - half, sp.y - 21 + r, half * 2, 3); } } }
  /* flags */
  for (const fl of L.flags){ const fx = Math.round(fl.x - cam); x.fillStyle = K; x.fillRect(fx, fl.y - 70, 5, 70); x.fillStyle = fl.on ? '#20d6b0' : '#ff4f6d'; x.fillRect(fx + 5, fl.y - 70, 30, 20); x.fillStyle = K; x.fillRect(fx + 5, fl.y - 52, 30, 3); }
  /* stars */
  L.stars.forEach((s, i) => { if (g.got.has(i)) return; const sx = Math.round(s.x - cam - 15), sy = Math.round(s.y - 15 + Math.sin(g.t * 4 + i) * 3); if (sx < -40 || sx > 980) return; x.drawImage(RSPR.star, sx, sy); });
  /* fireballs */
  for (const fi of L.fires){ if (fi.fy == null || fi.fy > 620) continue; const fx = Math.round(fi.x - cam); x.fillStyle = K; x.fillRect(fx - 2, fi.fy - 2, 28, 28); x.fillStyle = '#ff4f3c'; x.fillRect(fx, fi.fy, 24, 24); x.fillStyle = '#ffd23f'; x.fillRect(fx + 6, fi.fy + 6, 12, 12); x.fillStyle = '#ff9a3c'; x.fillRect(fx + 4, fi.fy + 24, 16, 10); }
  /* slimes */
  for (const fo of L.foes){ if (fo.dead || fo.fx == null) continue; const fx = Math.round(fo.fx - cam); if (fx < -60 || fx > 1000) continue; x.drawImage(RSPR.foes[fo.t === 'fly' ? (L.w + 1) % 6 : L.w], fx - 3, Math.round(fo.fy) - 2 + (fo.t === 'slime' ? Math.round(Math.abs(Math.sin(g.t * 6)) * -3) : 0));
    if (fo.t === 'fly'){ x.fillStyle = '#fff'; const fl = Math.sin(g.t * 20) > 0 ? 6 : 0; x.fillRect(fx - 10, Math.round(fo.fy) + 4 - fl, 12, 6); x.fillRect(fx + 40, Math.round(fo.fy) + 4 - fl, 12, 6); } }
  /* boss and goo */
  if (L.boss){ const bx = 660 + Math.sin(g.t * 1.3) * 60, by = 96 + Math.sin(g.t * 2.1) * 10; if (!g.win) x.drawImage(RSPR.boss, Math.round(bx), Math.round(by));
    for (const b of g.goo){ const gx = Math.round(b.x - cam); x.fillStyle = K; x.fillRect(gx - 12, Math.round(b.y) - 12, 24, 24); x.fillStyle = b.splat ? '#c9a6ff' : '#8a4bff'; x.fillRect(gx - 9, Math.round(b.y) - 9, 18, 18); x.fillStyle = '#e6dcff'; x.fillRect(gx - 5, Math.round(b.y) - 6, 5, 5); } }
  /* rocket */
  const rx = Math.round(L.rocket - cam), ry = 440 - RSPR.rocket.height + Math.round(g.rocketY || 0);
  if (rx < 1000){ x.drawImage(RSPR.rocket, rx, ry); if (g.win){ x.fillStyle = '#ffd23f'; x.fillRect(rx + 18, ry + RSPR.rocket.height - 4, 18, 30 + Math.random() * 20); x.fillStyle = '#ff9a3c'; x.fillRect(rx + 22, ry + RSPR.rocket.height, 10, 20); } }
  /* the explorer */
  if (!P.hidden && g.dead <= 0 && !(g.inv > 0 && Math.floor(g.t * 12) % 2)){
    const bob = P.ground ? Math.round(Math.abs(Math.sin(g.t * 14)) * -3) : 0, sx = Math.round(P.x - cam - 10), sy = Math.round(P.y - 54 + bob);
    if (!P.ground){ x.save(); x.translate(sx + 24, sy + 27); x.rotate(P.vy < 0 ? -.12 : .08); x.drawImage(RSPR.me, -24, -27); x.restore(); } else x.drawImage(RSPR.me, sx, sy); }
  x.restore();
  /* HUD bits */
  const bar = stage.querySelector('#rbar'), head = stage.querySelector('#rhead'); const pc = Math.min(100, Math.max(0, P.x / L.len * 100)); if (bar){ bar.style.width = pc + '%'; head.style.left = pc + '%'; }
  const m = stage.querySelector('#rmsg'); if (m){ if (g.msgT > 0 && g.msg){ m.style.display = 'block'; m.textContent = g.msg; } else m.style.display = 'none'; }
}
function runFail(){ const g = RG; g.over = true; sfx('back');
  modal(`<div style="font-size:28px">Oh no!</div><div style="font-size:18px;font-weight:500;margin:8px 0 16px">You ran out of hearts. Try again?</div>
   <div style="display:flex;gap:14px;justify-content:center"><div class="btn blue" data-act="rretry:${g.n}">Try again</div><div class="btn grey" data-act="rmap">Map</div></div>`); }
function runFinish(){ const g = RG, p = me(), f = funOf(p), n = g.n; g.over = true;
  const got = g.got.size, tot = g.L.stars.length, before = f.run.st[n] || 0, gain = Math.max(0, got - before);
  f.run.tot = f.run.tot || {}; f.run.tot[n] = tot; f.run.st[n] = Math.max(before, got); const first = n > f.run.done; if (first) f.run.done = n;
  if (gain) addCoins(p, gain); save();
  const rt = runRating(f, n);
  modal(`<div style="font-size:28px">${g.L.boss ? 'You beat the boss!' : 'Level done!'}</div>
   <div style="display:flex;justify-content:center;gap:6px;margin:12px 0">${[1, 2, 3].map(i => sprite('star', 5, i <= rt ? {} : {y: '#d9d0ff'})).join('')}</div>
   <div style="font-size:19px;font-weight:500">You grabbed <b>${got}</b> of ${tot} stars.</div>
   <div style="font-size:19px;margin:6px 0 16px;display:flex;justify-content:center;align-items:center;gap:6px">${gain ? `${coinS(2.4)} +${gain} coins for the Shop!` : before ? `Your best is ${f.run.st[n]} stars. Beat it for more coins!` : ''}</div>
   <div style="display:flex;gap:14px;justify-content:center">${n < RUN_LEVELS ? `<div class="btn green" data-act="rnext:${n + 1}">Next level</div>` : ''}<div class="btn blue" data-act="rretry:${n}">Play again</div><div class="btn grey" data-act="rmap">Map</div></div>`);
  if (n % 20 === 0 && first && n < RUN_LEVELS) toast(`World ${n / 20 + 1}: ${RWORLDS[n / 20].name} is open!`, 3000);
}
ACT.rretry = n => { closeModal(); runStart(+n); };
ACT.rnext = n => { closeModal(); RUNW = Math.floor((+n - 1) / 20); runStart(+n); };
ACT.rmap = () => { closeModal(); RG = null; RUNW = null; runMapScreen(); };
