"use strict";
/* Play Zone puzzle games: Super Squish (slide and double), Jelly Rise (squish up to 20), Secret Signal (guess the word), Letter Moons (make words). */

/* ================= Super Squish ================= */
const SQ_COL = {2: '#9cf0ff', 4: '#7cf29a', 8: '#ffe66d', 16: '#ffb85c', 32: '#ff9cb0', 64: '#ff4f6d', 128: '#ff8fd0', 256: '#b57bff', 512: '#8fb6ff', 1024: '#20d6b0', 2048: '#ffd23f', 4096: '#ffffff', 8192: '#ffffff'};
const SQ_THEMES = {
  num: ['Numbers', null],
  space: ['Space', [px => sprite('star', px * .9, {y: '#fff'}), px => ph(() => planetCanvas(9, ['#d9d6e8', '#9a96b8', '#5c5880'], px * 1.4)), px => ph(() => planetCanvas(12, ['#fffbe0', '#ffe66d', '#c9a020'], px * 1.3)), px => ph(() => planetCanvas(14, ['#d0f0ff', '#3fb6ff', '#1f4fa0'], px * 1.3)), px => ph(() => planetCanvas(14, ['#e6fffb', '#20d6b0', '#0a6a72'], px * 1.3)), px => ph(() => planetCanvas(11, ['#ffd0f0', '#ff4fc0', '#8a0f5c'], px * 1.2, {ring: '#ffe66d'})), px => sprite('star', px * 2.2), px => isprite('sun', px * 2.2), px => rocketSvg(px * 1.6), px => ufoSvg(px * 1.4), px => alienSvg(px * 1.6)]],
  snack: ['Snacks', ['grapes', 'strawberry', 'banana', 'apple', 'carrot', 'egg', 'cheese', 'bread', 'cookie', 'donut', 'cupcake', 'icecream'].map(k => px => isprite(k, px * 2))],
  pet: ['Animals', ['chick', 'moonbunny', 'jelly', 'kitty', 'puppy', 'cometfox', 'panda', 'bear', 'snowkitty', 'stardragon', 'unicorn', 'nebulablob'].map(k => px => petSvg(k, px * 1.6))],
};
let SQ = null;
/* lv = level number (0 = free play). Rocks are -1: they never move and split a row in two. */
function squishStart(lv){ const p = me(), f = funOf(p), cfg = lv ? sqLevel(lv) : null, N = cfg ? cfg.size : 4;
  SQ = {N, b: Array(N * N).fill(0), score: 0, moves: 0, undo: null, undos: 2, theme: f.sqTheme || 'num', over: false, won: false, top: 0, fresh: new Set(), merged: new Set(), lv: cfg};
  if (cfg) cfg.rocks.forEach(i => { SQ.b[i] = -1; });
  sqAdd(); sqAdd(); squishScreen(); }
function sqAdd(){ const e = SQ.b.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (!e.length) return; const i = e[Math.floor(Math.random() * e.length)]; SQ.b[i] = Math.random() < .9 ? 2 : 4; SQ.fresh.add(i); }
function sqTile(v){ const th = SQ_THEMES[SQ.theme]; const idx = Math.round(Math.log2(v)) - 1; const art = th[1] && th[1][idx], k = SQ.N === 5 ? .8 : 1;
  if (!art) return `<div class="sqt" style="background:${SQ_COL[v] || '#fff'}"><b style="font-size:${(v > 999 ? 20 : v > 99 ? 25 : 32) * k}px">${v}</b></div>`;
  return `<div class="sqt" style="background:${SQ_COL[v] || '#fff'}">${art({space: 2.1, snack: 1.7, pet: 1.6}[SQ.theme] * k)}<i>${v}</i></div>`; }
const sqRock = () => `<div class="sqt" style="background:#5c5880;box-shadow:inset 0 -7px 0 rgba(0,0,0,.25)">${ph(() => planetCanvas(13, ['#d9d6e8', '#9a96b8', '#5c5880'], SQ.N === 5 ? 3.6 : 4.4))}</div>`;
function squishScreen(){ const p = me(), f = funOf(p), c = SQ.lv;
  const left = c ? `<div style="font-weight:700;font-size:17px">Level ${c.n}</div>
     <div style="font-size:14px;margin-top:4px">Make a</div>
     <div style="width:84px;height:84px;margin:8px auto;border-radius:18px;border:4px solid #2a1440;background:${SQ_COL[c.goal]};display:flex;align-items:center;justify-content:center;font-family:Pix;font-size:${c.goal > 999 ? 18 : 24}px;color:#2a1440;box-shadow:0 0 20px #ffd23f">${c.goal}</div>
     <div style="font-size:20px;font-weight:700" id="sqmv"></div>
     <div style="font-size:13px;line-height:1.5;margin-top:4px;color:#d9d0ff">★★★ in ${c.par3} moves<br>★★ in ${c.par2} moves${c.rocks.length ? '<br>Rocks never move!' : ''}</div>`
    : `<div style="font-weight:700;font-size:17px">Goal</div>
     <div style="width:92px;height:92px;margin:10px auto;border-radius:18px;border:4px solid #2a1440;background:${SQ_COL[2048]};display:flex;align-items:center;justify-content:center;font-family:Pix;font-size:22px;color:#2a1440;box-shadow:0 0 20px #ffd23f">2048</div>
     <div style="font-size:14px;line-height:1.4">Make 2048! Then keep going for a high score.</div>`;
  show('squish', `<div class="top">${back('sqquit')}<div class="title" style="font-size:22px">SUPER SQUISH</div><div style="flex:1"></div><div class="pill" id="sqsc" style="font-family:Fredoka;font-weight:700;font-size:16px"></div>${c ? '' : `<div class="pill" style="font-family:Fredoka;font-weight:700;font-size:16px">Best ${(f.best.squish || 0).toLocaleString('en-GB')}</div>`}<div class="pill">${coinS()}${p.coins}</div></div>
   <div id="sqb" style="position:absolute;left:258px;top:84px;width:444px;height:444px;padding:12px;box-sizing:border-box;border-radius:24px;background:rgba(10,5,40,.6);border:4px solid #fff;display:grid;grid-template-columns:repeat(${SQ.N},1fr);grid-template-rows:repeat(${SQ.N},1fr);gap:10px"></div>
   <div class="center" style="bottom:22px;font-size:16px;font-weight:700;color:#d9d0ff">Swipe any way (or use the arrow keys). Two the same squish together and double!</div>
   <div class="card dark" style="position:absolute;right:26px;top:84px;width:200px;padding:12px 14px">
     <div style="font-weight:700;font-size:17px;margin-bottom:6px">Tile look</div>
     ${Object.entries(SQ_THEMES).map(([k, [n]]) => `<div data-act="sqtheme:${k}" style="display:flex;align-items:center;gap:10px;padding:7px 10px;margin:6px 0;border-radius:12px;border:3px solid ${SQ.theme === k ? '#ffe66d' : 'rgba(255,255,255,.3)'};font-weight:700">${n}</div>`).join('')}
     <div style="font-size:13px;color:#d9d0ff;margin-top:6px">Same game, different pictures. The number is in the corner.</div></div>
   <div class="card dark" style="position:absolute;left:30px;top:84px;width:196px;padding:14px;box-sizing:border-box;text-align:center">${left}</div>
   <div class="btn small grey" id="squndo" data-act="squndo" style="position:absolute;left:52px;top:${c ? 380 : 330}px"></div>
   <div class="btn small blue" data-act="sqnew" style="position:absolute;left:66px;top:${c ? 440 : 390}px">${c ? 'Start again' : 'New game'}</div>`, 61);
  const scr = stage.querySelector('.scr'); let st = null;
  scr.addEventListener('pointerdown', e => { if (e.target.closest('[data-act]')) return; st = [e.clientX, e.clientY]; });
  scr.addEventListener('pointerup', e => { if (!st) return; const dx = e.clientX - st[0], dy = e.clientY - st[1]; st = null; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; sqMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); });
  sqDraw(); }
function sqDraw(){ const el = stage.querySelector('#sqb'); if (!el) return;
  el.innerHTML = SQ.b.map((v, i) => `<div class="sqc">${v > 0 ? sqTile(v).replace('class="sqt"', `class="sqt ${SQ.fresh.has(i) ? 'nw' : SQ.merged.has(i) ? 'mg' : ''}"`) : v < 0 ? sqRock() : ''}</div>`).join(''); fill(el);
  SQ.fresh.clear(); SQ.merged.clear();
  stage.querySelector('#sqsc').textContent = SQ.lv ? `Moves ${SQ.moves}` : 'Score ' + SQ.score.toLocaleString('en-GB');
  const mv = stage.querySelector('#sqmv'); if (mv){ const c = SQ.lv, s = SQ.moves <= c.par3 ? 3 : SQ.moves <= c.par2 ? 2 : 1; mv.innerHTML = `${'★'.repeat(s)}<span style="opacity:.3">${'★'.repeat(3 - s)}</span>`; }
  const u = stage.querySelector('#squndo'); u.textContent = `↶ Undo (${SQ.undos} left)`; u.classList.toggle('off', !SQ.undo || !SQ.undos); }
document.addEventListener('keydown', e => { if (SCREEN !== 'squish') return; const m = {ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D'}[e.key]; if (m){ e.preventDefault(); sqMove(m); } });
function sqMove(dir){ if (!SQ || SQ.over || stage.querySelector('.modal')) return;
  const b = SQ.b, N = SQ.N, before = b.slice(), sc = SQ.score; let moved = false;
  for (let line = 0; line < N; line++){
    const all = [...Array(N).keys()].map(j => dir === 'L' ? line * N + j : dir === 'R' ? line * N + N - 1 - j : dir === 'U' ? j * N + line : (N - 1 - j) * N + line);
    const segs = [[]]; all.forEach(i => { if (b[i] < 0) segs.push([]); else segs[segs.length - 1].push(i); });
    for (const idx of segs){ const vals = idx.map(i => b[i]).filter(v => v > 0), out = [], mg = [];
      for (let j = 0; j < vals.length; j++){ if (vals[j] === vals[j + 1]){ out.push(vals[j] * 2); SQ.score += vals[j] * 2; mg.push(out.length - 1); j++; } else out.push(vals[j]); }
      idx.forEach((i, j) => { const v = out[j] || 0; if (b[i] !== v) moved = true; b[i] = v; }); mg.forEach(j => SQ.merged.add(idx[j])); }
  }
  if (!moved){ SQ.merged.clear(); return; }
  SQ.undo = {b: before, score: sc, moves: SQ.moves}; SQ.moves++; sqAdd(); SQ.top = Math.max(...b);
  if (SQ.merged.size) sfx('tap');
  sqDraw();
  const c = SQ.lv;
  if (c && SQ.top >= c.goal){ SQ.over = true; const s = SQ.moves <= c.par3 ? 3 : SQ.moves <= c.par2 ? 2 : 1; setTimeout(() => lvWin('squish', c.n, s, `You made ${c.goal} in <b>${SQ.moves}</b> moves.`), 350); return; }
  if (!c && SQ.top >= 2048 && !SQ.won){ SQ.won = true; sfx('buy'); const cn = funCoin(me()); funBest(me(), 'squish', SQ.score); save();
    modal(`<div style="font-size:28px">You made 2048!</div><div style="font-size:18px;font-weight:500;margin:10px 0 16px">Amazing squishing! ${cn ? '+1 coin. ' : ''}Keep going for a high score?</div><div class="btn green" data-act="close">Keep going</div>`); }
  if (!sqCanMove()) sqOver(); }
function sqCanMove(){ const b = SQ.b, N = SQ.N; for (let i = 0; i < N * N; i++){ if (b[i] < 0) continue; if (!b[i]) return true; if (i % N < N - 1 && b[i] === b[i + 1]) return true; if (i < N * (N - 1) && b[i] === b[i + N]) return true; } return false; }
function sqOver(){ const p = me(); SQ.over = true; const c = SQ.lv;
  if (c) return setTimeout(() => SQ.undos && SQ.undo ? modal(`<div style="font-size:28px">No more moves!</div><div style="font-size:18px;font-weight:500;margin:10px 0 16px">Use an undo, or try the level again.</div><div style="display:flex;gap:14px;justify-content:center"><div class="btn grey" data-act="squndo">↶ Undo</div><div class="btn blue" data-act="lvgo:squish:${c.n}">Try again</div><div class="btn grey" data-act="lvmap:squish">Map</div></div>`) : lvLose('squish', c.n, 'No more moves!', `Your biggest tile was ${SQ.top}. You need ${c.goal}.`), 400);
  const best = funBest(p, 'squish', SQ.score); const cn = SQ.top >= 128 ? funCoin(p) : 0; save();
  setTimeout(() => modal(`<div style="font-size:28px">No more moves!</div><div style="font-size:19px;font-weight:500;margin:10px 0">Score: <b>${SQ.score.toLocaleString('en-GB')}</b>${best ? ' (new best!)' : ''}</div><div style="font-size:17px;font-weight:500;margin-bottom:14px">${cn ? coinLine(1) : SQ.top < 128 ? 'Make a 128 to win a coin.' : ''}</div>
   <div style="display:flex;gap:14px;justify-content:center">${SQ.undos && SQ.undo ? `<div class="btn grey" data-act="squndo">↶ Undo</div>` : ''}<div class="btn green" data-act="sqnew">Play again</div><div class="btn blue" data-act="sqquit">Map</div></div>`), 400); }
ACT.squndo = () => { if (!SQ || !SQ.undo || !SQ.undos) return; closeModal(); SQ.b = SQ.undo.b; SQ.score = SQ.undo.score; SQ.moves = SQ.undo.moves; SQ.undo = null; SQ.undos--; SQ.over = false; sqDraw(); };
ACT.sqnew = () => { closeModal(); if (SQ && !SQ.lv && !SQ.over && SQ.score) funBest(me(), 'squish', SQ.score); squishStart(SQ && SQ.lv ? SQ.lv.n : 0); };
ACT.sqtheme = k => { SQ.theme = k; funOf(me()).sqTheme = k; save(); squishScreen(); };
ACT.sqquit = () => { closeModal(); if (SQ && !SQ.lv && SQ.score){ funBest(me(), 'squish', SQ.score); save(); } SQ = null; lvMapScreen('squish'); };

/* ================= Jelly Rise ================= */
const JELLY_COL = [null, ['#9cf0ff', '#3fb6ff'], ['#7cf29a', '#3fbf6a'], ['#ffe66d', '#ffb52e'], ['#ffb85c', '#ff7a1c'], ['#ff9cb0', '#ff4f6d'], ['#ff8fd0', '#d63fa8'], ['#c9a6ff', '#8a4bff'], ['#8fb6ff', '#3f6bff'], ['#5fe0d0', '#20a090'], ['#d6ff7a', '#8acc20'], ['#ffffff', '#c0b8e0']];
function jellyHtml(n, s = 1){ const c = JELLY_COL[((n - 1) % 11) + 1];
  return `<div class="jel" style="width:${56 * s}px;height:${50 * s}px;border-width:${Math.max(2.5, 4 * s)}px;border-radius:50% 50% ${14 * s}px ${14 * s}px / 62% 62% ${14 * s}px ${14 * s}px;background:${c[0]};box-shadow:inset 0 ${-6 * s}px 0 ${c[1]},inset ${5 * s}px ${5 * s}px 0 rgba(255,255,255,.55)">
    <i style="left:${14 * s}px;top:${9 * s}px;width:${5 * s}px;height:${7 * s}px"></i><i style="right:${14 * s}px;top:${9 * s}px;width:${5 * s}px;height:${7 * s}px"></i>
    <b style="font-size:${(n > 9 ? 15 : 18) * s}px;margin-bottom:${7 * s}px;text-shadow:${s}px ${s}px 0 #fff">${n}</b></div>`; }
const JC = 8, JR = 10, JS = 46, JL = 296, JT = 90;
let JG = null;
function jellyStart(lv){ const cfg = lv ? jLevel(lv) : null;
  JG = {g: Array.from({length: JR}, () => Array(JC).fill(0)), top: 3, t: 0, next: 10, over: false, held: null, won: false, last: performance.now(), lv: cfg, goal: cfg ? cfg.goal : 20};
  for (let y = JR - (cfg ? cfg.rows : 3); y < JR; y++) for (let x = 0; x < JC; x++) JG.g[y][x] = 1 + Math.floor(Math.random() * 3);
  JG.top = 3; jellyScreen(); requestAnimationFrame(jellyFrame); }
const jRowTime = () => Math.max(4, 11 - JG.top * .35 - (JG.lv ? JG.lv.speed : 0));
const jPile = () => JR - JG.g.findIndex(r => r.some(v => v)); /* how many rows tall the pile is */
const jStarsNow = () => jPile() <= 5 ? 3 : jPile() <= 7 ? 2 : 1;
function jellyScreen(){ const p = me(), f = funOf(p);
  show('jelly', `<div class="top">${back('jquit')}<div class="title" style="font-size:22px">JELLY RISE</div><div style="flex:1"></div>${JG.lv ? `<div class="pill" style="font-family:Fredoka;font-weight:700;font-size:16px">Level ${JG.lv.n}</div>` : `<div class="pill" style="font-family:Fredoka;font-weight:700;font-size:16px">Best ${f.best.jelly || '-'}</div>`}<div class="pill">${coinS()}${p.coins}</div></div>
   <div style="position:absolute;left:${JL - 8}px;top:${JT - 8}px;width:${JC * JS + 16}px;height:${JR * JS + 16}px;border-radius:20px;background:rgba(10,5,40,.6);border:4px solid #fff"></div>
   <div style="position:absolute;left:${JL - 8}px;top:${JT + JS - 2}px;width:${JC * JS + 16}px;border-top:4px dashed #ff4f6d"></div>
   <div style="position:absolute;left:${JL + 6}px;top:${JT + JS - 24}px;color:#ff9cb0;font-weight:700;font-size:13px">danger line</div>
   <div id="jb" style="position:absolute;left:${JL}px;top:${JT}px;width:${JC * JS}px;height:${JR * JS}px;touch-action:none"></div>
   <div class="card dark" style="position:absolute;left:30px;top:90px;width:230px;padding:16px;text-align:center">
     <div style="font-weight:700;font-size:18px">Goal</div><div style="display:flex;justify-content:center;margin:8px 0">${jellyHtml(JG.goal, 1.4)}</div>
     <div style="font-size:15px;line-height:1.4">Drag a jelly onto one with the same number. They squish into the next number!</div>
     <div style="margin-top:12px;font-weight:700">Biggest so far</div><div id="jtop" style="display:flex;justify-content:center;margin-top:6px"></div>${JG.lv ? '<div style="margin-top:8px;font-size:14px;color:#d9d0ff">Keep the pile low for more stars: 5 rows or fewer = ★★★</div><div id="jst" style="font-size:22px;font-weight:700;margin-top:4px"></div>' : ''}</div>
   <div class="card dark" style="position:absolute;right:30px;top:90px;width:200px;padding:16px;text-align:center">
     <div style="font-weight:700;font-size:18px">New row in</div>
     <div style="height:20px;border-radius:10px;background:rgba(255,255,255,.15);border:3px solid #fff;margin:10px 0;overflow:hidden"><div id="jbar" style="height:100%;width:0;background:linear-gradient(90deg,#ff9a3c,#ff4f6d)"></div></div>
     <div style="font-size:14px;color:#d9d0ff">A new row pops up from the bottom. Keep the jellies below the line!</div>
     <div class="btn small blue" data-act="jrise" style="margin-top:12px">Rise now ⇡</div></div>
   <div style="position:absolute;right:56px;bottom:30px;display:flex;align-items:flex-end;gap:6px">${avatarSvg(p.look, 3)}${petSvg('jelly', 2.6)}</div>`, 51);
  const jb = stage.querySelector('#jb');
  const cellAt = e => { const r = jb.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * JC), Math.floor((e.clientY - r.top) / r.height * JR)]; };
  jb.addEventListener('pointerdown', e => { if (JG.over) return; const [x, y] = cellAt(e); if (x < 0 || x >= JC || y < 0 || y >= JR || !JG.g[y][x]) return; e.preventDefault(); try { jb.setPointerCapture(e.pointerId); } catch (_) {} JG.held = {x, y}; jDraw(); });
  jb.addEventListener('pointermove', e => { if (!JG.held) return; const [tx, ty] = cellAt(e); jStep(tx, ty); });
  const up = () => { if (!JG.held) return; JG.held = null; jGravity(); jDraw(); };
  jb.addEventListener('pointerup', up); jb.addEventListener('pointercancel', up);
  jDraw(); }
/* move the held jelly one cell at a time towards the finger; stop at walls, squish into a twin */
function jStep(tx, ty){ const G = JG.g; let h = JG.held; for (let k = 0; k < 20 && h; k++){
    const dx = Math.sign(tx - h.x), dy = Math.sign(ty - h.y); if (!dx && !dy) break;
    const tries = Math.abs(tx - h.x) >= Math.abs(ty - h.y) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]]; let moved = false;
    for (const [mx, my] of tries){ if (!mx && !my) continue; const nx = h.x + mx, ny = h.y + my; if (nx < 0 || nx >= JC || ny < 0 || ny >= JR) continue;
      const v = G[h.y][h.x];
      if (!G[ny][nx]){ G[ny][nx] = v; G[h.y][h.x] = 0; h.x = nx; h.y = ny; moved = true; break; }
      if (G[ny][nx] === v){ G[ny][nx] = v + 1; G[h.y][h.x] = 0; JG.held = h = null; jMerged(v + 1, nx, ny); moved = true; break; } }
    if (!moved) break; }
  jGravity(); jDraw(); }
function jMerged(n, x, y){ sfx(n >= 10 ? 'buy' : 'tap'); JG.pop = [x, y]; if (n > JG.top) JG.top = n;
  if (JG.lv && n >= JG.goal && !JG.won){ JG.won = true; JG.over = true; JG.held = null; jGravity(); const s = jStarsNow(), c = JG.lv; setTimeout(() => lvWin('jelly', c.n, s, `You made a ${c.goal}! The pile was ${jPile()} rows tall.`), 350); return; }
  if (n >= 20 && !JG.won){ JG.won = true; JG.over = true; const p = me(); funBest(p, 'jelly', 20); const c = funCoin(p); save();
    setTimeout(() => modal(`<div style="font-size:30px">You made 20!</div><div style="display:flex;justify-content:center;margin:12px 0">${jellyHtml(20, 1.6)}</div><div style="font-size:18px;font-weight:500;margin-bottom:14px">Super squishing! ${c ? '+1 coin' : ''}</div><div style="display:flex;gap:14px;justify-content:center"><div class="btn green" data-act="jnew">Play again</div><div class="btn blue" data-act="jquit">Map</div></div>`), 300); } }
function jGravity(){ const G = JG.g, h = JG.held; for (let x = 0; x < JC; x++){ for (let y = JR - 2; y >= 0; y--){ if (!G[y][x] || (h && h.x === x && h.y === y)) continue; let yy = y; while (yy + 1 < JR && !G[yy + 1][x]){ G[yy + 1][x] = G[yy][x]; G[yy][x] = 0; yy++; } } } }
function jRise(){ const G = JG.g; if (G[0].some(v => v) || (JG.held && JG.held.y === 0)) return jOver();
  G.shift(); const hi = Math.max(3, Math.min(9, Math.floor(JG.top * .6))); G.push(Array.from({length: JC}, () => 1 + Math.floor(Math.random() * hi)));
  if (JG.held){ JG.held.y--; } JG.t = 0; JG.next = jRowTime(); jGravity(); jDraw(); }
function jOver(){ const p = me(); JG.over = true; JG.held = null; if (JG.lv) return lvLose('jelly', JG.lv.n, 'The jellies reached the top!', `Your biggest jelly was ${JG.top}. You need ${JG.goal}.`); const best = funBest(p, 'jelly', JG.top); const c = JG.top >= 8 ? funCoin(p) : 0; save(); sfx('back');
  modal(`<div style="font-size:28px">The jellies reached the top!</div><div style="font-size:19px;font-weight:500;margin:10px 0">Your biggest jelly: <b>${JG.top}</b>${best ? ' (new best!)' : ''}</div><div style="font-size:17px;font-weight:500;margin-bottom:14px">${c ? coinLine(1) : 'Make an 8 or more to win a coin.'}</div>
   <div style="display:flex;gap:14px;justify-content:center"><div class="btn green" data-act="jnew">Play again</div><div class="btn blue" data-act="jquit">Map</div></div>`); }
function jellyFrame(now){ if (!JG || SCREEN !== 'jelly') return; const dt = Math.min(.1, (now - JG.last) / 1000); JG.last = now;
  if (!JG.over && !stage.querySelector('.modal')){ JG.t += dt; if (JG.t >= JG.next) jRise(); const bar = stage.querySelector('#jbar'); if (bar) bar.style.width = Math.min(100, JG.t / JG.next * 100) + '%'; }
  requestAnimationFrame(jellyFrame); }
function jDraw(){ const jb = stage.querySelector('#jb'); if (!jb) return; let h = '';
  JG.g.forEach((r, y) => r.forEach((n, x) => { if (!n) return; const held = JG.held && JG.held.x === x && JG.held.y === y, pop = JG.pop && JG.pop[0] === x && JG.pop[1] === y;
    h += `<div class="jcell ${pop ? 'mg' : ''}" style="left:${x * JS}px;top:${y * JS}px;${held ? 'filter:drop-shadow(0 0 8px #fff) drop-shadow(0 0 5px #ffe66d);transform:scale(1.12);z-index:2' : ''}">${jellyHtml(n, .72)}</div>`; }));
  jb.innerHTML = h; JG.pop = null; const t = stage.querySelector('#jtop'); if (t) t.innerHTML = jellyHtml(JG.top, .9);
  const st = stage.querySelector('#jst'); if (st){ const s = jStarsNow(); st.innerHTML = `${'★'.repeat(s)}<span style="opacity:.3">${'★'.repeat(3 - s)}</span>`; } }
ACT.jrise = () => { if (JG && !JG.over) jRise(); };
ACT.jnew = () => { closeModal(); jellyStart(0); };
ACT.jquit = () => { closeModal(); if (JG && !JG.lv && !JG.over && JG.top > 3){ funBest(me(), 'jelly', JG.top); save(); } JG = null; lvMapScreen('jelly'); };

/* ================= Secret Signal ================= */
const dayNum = () => Math.floor((new Date(todayStr() + 'T00:00:00Z')) / 864e5);
let SG = null;
function signalStart(extra){ const p = me(), f = funOf(p); f.sig = f.sig && f.sig.d === todayStr() ? f.sig : {d: todayStr(), done: 0, rows: []};
  const daily = !extra && !f.sig.done;
  const ans = daily ? SIG_ANS[(dayNum() * 37 + 11) % SIG_ANS.length] : SIG_ANS[Math.floor(Math.random() * SIG_ANS.length)];
  SG = {ans, rows: daily ? f.sig.rows.slice() : [], cur: '', done: false, clue: null, daily, msg: ''};
  if (daily && SG.rows.length >= 6) return signalStart(true);
  signalScreen(); }
function signalLevel(n){ const L = lvOf(me(), 'signal'); L.tr = L.tr || {};
  SG = {ans: sigLevelWord(n, L.tr[n] || 0), rows: [], cur: '', done: false, clue: null, daily: false, lv: n, msg: ''}; signalScreen(); }
function sigMarks(g, a){ const m = Array(5).fill('r'), left = {}; for (let i = 0; i < 5; i++){ if (g[i] === a[i]) m[i] = 's'; else left[a[i]] = (left[a[i]] || 0) + 1; }
  for (let i = 0; i < 5; i++) if (m[i] !== 's' && left[g[i]]){ m[i] = 'm'; left[g[i]]--; } return m; }
const SGC = {s: '#20b070', m: '#ffb52e', r: '#6b6790'};
function signalScreen(){ const p = me();
  show('signal', `<div class="top">${back('sgquit')}<div class="title" style="font-size:22px">SECRET SIGNAL</div><div style="flex:1"></div><div class="btn small purple" id="sgclue" data-act="sgclue">${isprite('bulb', 2.2)} Clue</div><div class="pill">${coinS()}${p.coins}</div></div>
   <div style="position:absolute;left:30px;top:90px;display:flex;flex-direction:column;align-items:center;gap:8px;width:220px">${alienSvg(5)}<div class="note" id="sgsay" style="position:relative;width:210px;text-align:center"></div>
     <div class="card dark" style="width:210px;padding:10px;font-size:14px;line-height:1.4;text-align:center">${SG.lv ? `Level ${SG.lv}. Crack it in 3 tries or fewer for ★★★.` : SG.daily ? "Today's word! Everyone in the family gets the same one." : 'An extra word, just for fun.'}</div></div>
   <div id="sgg" style="position:absolute;left:328px;top:76px;display:flex;flex-direction:column;gap:6px"></div>
   <div style="position:absolute;right:26px;top:96px;width:220px" class="card dark"><div style="padding:12px;font-size:16px;line-height:1.5">
     <div style="display:flex;gap:8px;align-items:center"><div class="sgt sm" style="background:${SGC.s}">A</div> Right place ${sprite('star', 2)}</div>
     <div style="display:flex;gap:8px;align-items:center;margin-top:8px"><div class="sgt sm" style="background:${SGC.m}">B</div> In the word ${isprite('moon', 2)}</div>
     <div style="display:flex;gap:8px;align-items:center;margin-top:8px"><div class="sgt sm" style="background:${SGC.r}">C</div> Not in it</div></div></div>
   <div id="sgk" style="position:absolute;left:0;right:0;bottom:10px;display:flex;flex-direction:column;gap:5px"></div>`, 41);
  sgDraw(); }
function sgDraw(){ const marks = {}; const rank = {s: 3, m: 2, r: 1};
  SG.rows.forEach(w => sigMarks(w, SG.ans).forEach((m, i) => { if (!marks[w[i]] || rank[m] > rank[marks[w[i]]]) marks[w[i]] = m; }));
  const ic = m => m === 's' ? sprite('star', 1.7) : m === 'm' ? isprite('moon', 1.7) : '';
  let h = ''; for (let r = 0; r < 6; r++){ const w = SG.rows[r], now = r === SG.rows.length && !SG.done; const mk = w ? sigMarks(w, SG.ans) : null;
    h += `<div class="sgrow ${now && SG.shake ? 'shake' : ''}" style="display:flex;gap:6px">${[0, 1, 2, 3, 4].map(i => { const l = w ? w[i] : now ? SG.cur[i] || '' : '';
      return `<div class="sgt ${mk ? 'fl' : ''}" style="${mk ? `background:${SGC[mk[i]]};animation-delay:${i * .12}s` : `border-color:${now ? (l ? '#fff' : 'rgba(255,255,255,.7)') : 'rgba(255,255,255,.35)'}`}">${l.toUpperCase()}${mk && ic(mk[i]) ? `<div class="ic">${ic(mk[i])}</div>` : ''}${!w && now && !l && SG.clue && SG.clue[0] === i ? `<span style="opacity:.45">${SG.clue[1].toUpperCase()}</span>` : ''}</div>`; }).join('')}</div>`; }
  stage.querySelector('#sgg').innerHTML = h; SG.shake = false;
  const key = k => `<div class="kb" data-act="sgk:${k}" style="${marks[k] ? `background:${SGC[marks[k]]};color:#fff` : ''}">${k.toUpperCase()}</div>`;
  stage.querySelector('#sgk').innerHTML = ['qwertyuiop', 'asdfghjkl'].map(r => `<div style="display:flex;gap:5px;justify-content:center">${r.split('').map(key).join('')}</div>`).join('') +
    `<div style="display:flex;gap:5px;justify-content:center"><div class="kb" data-act="sgk:go" style="padding:0 14px;font-size:12px;background:#20b070;color:#fff">GO</div>${'zxcvbnm'.split('').map(key).join('')}<div class="kb" data-act="sgk:del" style="padding:0 14px">⌫</div></div>`;
  const say = SG.msg || (SG.done ? '' : SG.rows.length ? `${6 - SG.rows.length} tries left. You can do it!` : 'Beep boop! My secret word has 5 letters. You get 6 tries!');
  stage.querySelector('#sgsay').textContent = say; stage.querySelector('#sgclue').classList.toggle('off', !!SG.clue || SG.done); }
ACT.sgk = k => { if (!SG || SG.done) return; SG.msg = '';
  if (k === 'del') SG.cur = SG.cur.slice(0, -1);
  else if (k === 'go') return sgGuess();
  else if (SG.cur.length < 5) SG.cur += k;
  sgDraw(); };
document.addEventListener('keydown', e => { if (SCREEN !== 'signal' || stage.querySelector('.modal')) return; if (/^[a-z]$/i.test(e.key)) ACT.sgk(e.key.toLowerCase()); else if (e.key === 'Backspace') ACT.sgk('del'); else if (e.key === 'Enter') ACT.sgk('go'); });
function sgGuess(){ const w = SG.cur;
  if (w.length < 5){ SG.msg = 'Needs 5 letters!'; SG.shake = true; return sgDraw(); }
  if (!SIG_OK.has(w)){ SG.msg = `Hmm, "${w.toUpperCase()}" is not in Zib's word book. Try another word.`; SG.shake = true; return sgDraw(); }
  SG.rows.push(w); SG.cur = ''; const p = me(), f = funOf(p); if (SG.daily) f.sig.rows = SG.rows.slice();
  const win = w === SG.ans, lose = !win && SG.rows.length >= 6;
  if (win || lose){ SG.done = true; if (SG.daily) f.sig.done = 1; }
  if (SG.lv){ const n = SG.lv, L = lvOf(p, 'signal'); L.tr = L.tr || {};
    if (win){ f.best.signal = (f.best.signal || 0) + 1; let s = SG.rows.length <= 3 ? 3 : SG.rows.length <= 5 ? 2 : 1; if (SG.clue) s = Math.max(1, s - 1); sgDraw(); return setTimeout(() => lvWin('signal', n, s, `You cracked <b>${SG.ans.toUpperCase()}</b> in ${SG.rows.length} ${SG.rows.length === 1 ? 'try' : 'tries'}${SG.clue ? ' (with a clue)' : ''}.`), 900); }
    if (lose){ L.tr[n] = (L.tr[n] || 0) + 1; save(); sgDraw(); return setTimeout(() => lvLose('signal', n, 'So close!', `The word was <b>${SG.ans.toUpperCase()}</b>. Try again with a new word?`), 900); }
    save(); return sgDraw(); }
  let c = 0; if (win){ f.best.signal = (f.best.signal || 0) + 1; c = funCoin(p); sfx('buy'); } save(); sgDraw();
  if (win || lose) setTimeout(() => modal(`<div style="font-size:28px">${win ? ['Wow, first try!', 'Brilliant!', 'Super!', 'Well done!', 'Nice one!', 'Phew, got it!'][SG.rows.length - 1] : 'So close!'}</div>
    <div style="font-size:19px;font-weight:500;margin:10px 0">The secret word was</div><div style="font-family:Pix;font-size:30px;letter-spacing:6px;margin-bottom:12px">${SG.ans.toUpperCase()}</div>
    <div style="font-size:17px;font-weight:500;margin-bottom:14px">${c ? coinLine(1) : ''}</div>
    <div style="display:flex;gap:14px;justify-content:center"><div class="btn green" data-act="sgmore">Another word</div><div class="btn blue" data-act="sgquit">Map</div></div>`), 900); }
ACT.sgclue = () => { if (!SG || SG.clue || SG.done) return; const known = new Set(); SG.rows.forEach(w => { for (let i = 0; i < 5; i++) if (w[i] === SG.ans[i]) known.add(i); });
  const free = [0, 1, 2, 3, 4].filter(i => !known.has(i)); if (!free.length) return; const i = free[Math.floor(Math.random() * free.length)];
  SG.clue = [i, SG.ans[i]]; SG.msg = `Psst! Letter ${i + 1} is ${SG.ans[i].toUpperCase()}.`; sgDraw(); };
ACT.sgmore = () => { closeModal(); signalStart(true); };
ACT.sgquit = () => { closeModal(); SG = null; lvMapScreen('signal'); };

/* ================= Letter Moons ================= */
let MN = null;
function moonsStart(next){ const p = me(), f = funOf(p); f.mn = f.mn || {};
  if (next || f.mn.i == null) f.mn = {i: next ? (f.mn.i + 1 + Math.floor(Math.random() * 40)) % MOON_PUZ.length : (dayNum() * 13) % MOON_PUZ.length, found: [], paid: 0};
  const [let7, words, bonus] = MOON_PUZ[f.mn.i].split('|');
  MN = {gold: let7[0], outer: let7.slice(1).split(''), words: words.split(' '), bonus: new Set(bonus ? bonus.split(' ') : []), cur: '', msg: ''};
  save(); moonsScreen(); }
function moonsLevel(n){ const f = funOf(me()); f.mnl = f.mnl && f.mnl.n === n ? f.mnl : {n, found: []};
  const [let7, words, bonus] = MOON_PUZ[moonLevelPuz(n)].split('|');
  MN = {gold: let7[0], outer: let7.slice(1).split(''), words: words.split(' '), bonus: new Set(bonus ? bonus.split(' ') : []), cur: '', msg: '', lv: n};
  save(); moonsScreen(); }
const mnProg = () => { const f = funOf(me()); return MN.lv ? f.mnl : f.mn; };
const MN_RANKS = [['Spark', 0], ['Comet', .2], ['Rocket', .45], ['Super Nova', .7]];
function mnFrac(){ return mnProg().found.filter(w => MN.words.includes(w)).length / MN.words.length; }
function moonsScreen(){ const p = me();
  const cx = 480, cy = 338, R = 138, cols = ['#ff9cb0', '#9cf0ff', '#b8f5c2', '#ffb85c', '#d9cff5', '#ff8fd0'];
  show('moons', `<div class="top">${back('mnquit')}<div class="title" style="font-size:22px">LETTER MOONS</div><div style="flex:1"></div>${MN.lv ? `<div class="pill" style="font-family:Fredoka;font-weight:700;font-size:16px">Level ${MN.lv}</div><div class="btn small green ${lvOf(p, 'moons').st[MN.lv] ? '' : 'off'}" id="mnnext" data-act="mnnext">Next level ›</div>` : '<div class="btn small blue" data-act="mnnew">New puzzle</div>'}<div class="pill">${coinS()}${p.coins}</div></div>
   <div id="mncur" style="position:absolute;left:300px;right:300px;top:84px;height:60px;border-radius:18px;background:rgba(10,5,40,.6);border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-family:Pix;font-size:30px;letter-spacing:4px"></div>
   ${ph(() => planetCanvas(34, ['#fffbe0', '#ffe66d', '#c9a020'], 4), `position:absolute;left:${cx - 76}px;top:${cy - 68}px;filter:drop-shadow(0 0 22px #ffd23f)`)}
   <div data-act="mnl:${MN.gold}" style="position:absolute;left:${cx - 64}px;top:${cy - 64}px;width:128px;height:128px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:Pix;font-size:50px;color:#2a0b6b;text-shadow:3px 3px 0 #fff">${MN.gold.toUpperCase()}</div>
   ${MN.outer.map((l, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return `<div class="moonb" data-act="mnl:${l}" style="left:${cx + Math.cos(a) * R - 42}px;top:${cy + Math.sin(a) * R - 42}px;background:${cols[i]}">${l.toUpperCase()}</div>`; }).join('')}
   <div class="btn grey" data-act="mnundo" style="position:absolute;left:276px;bottom:14px">⌫ Undo</div>
   <div class="btn blue" data-act="mnmix" style="position:absolute;left:418px;bottom:14px">⟳ Mix</div>
   <div class="btn green" data-act="mngo" style="position:absolute;left:546px;bottom:14px">Go! ✓</div>
   <div id="mnlist" class="card dark" style="position:absolute;left:26px;top:164px;width:210px;height:350px;padding:14px;box-sizing:border-box;overflow:hidden"></div>
   <div class="card dark" style="position:absolute;right:26px;top:164px;width:210px;height:350px;padding:14px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center">
     <div style="font-weight:700;font-size:18px">Rocket fuel</div>
     <div style="position:relative;width:60px;height:200px;margin:12px 0;border-radius:14px;border:4px solid #fff;background:rgba(255,255,255,.1);overflow:hidden"><div id="mnfuel" style="position:absolute;left:0;right:0;bottom:0;height:0;background:linear-gradient(#ffe66d,#ff9a3c);transition:height .4s"></div><div id="mnrk" style="position:absolute;left:8px;bottom:0;transition:bottom .4s">${rocketSvg(3.2)}</div></div>
     <div id="mnranks" style="font-size:15px;line-height:1.4;text-align:center"></div></div>`, 31);
  mnDraw(); }
function mnDraw(){ const f = funOf(me()), fr = mnFrac(), found = mnProg().found;
  stage.querySelector('#mncur').innerHTML = MN.cur ? MN.cur.split('').map(c => `<span style="${c === MN.gold ? 'color:#ffe66d' : ''}">${c.toUpperCase()}</span>`).join('') : `<span style="font-family:Fredoka;font-size:18px;letter-spacing:0;font-weight:700;color:${MN.msg ? '#ffe66d' : '#d9d0ff'}">${MN.msg || 'Tap the moons to make a word'}</span>`;
  const left = {}; MN.words.filter(w => !found.includes(w)).forEach(w => { left[w.length] = (left[w.length] || 0) + 1; });
  const nMain = found.filter(w => MN.words.includes(w)).length;
  stage.querySelector('#mnlist').innerHTML = `<div style="font-weight:700;font-size:17px;margin-bottom:6px">Words found: ${nMain} of ${MN.words.length}</div>
    <div style="display:flex;flex-wrap:wrap;gap:4px 12px;max-height:180px;overflow:hidden">${found.slice().reverse().map(w => `<div style="font-family:Pix;font-size:12px;${MN.words.includes(w) ? '' : 'color:#9cf0ff'}">${w.toUpperCase()}</div>`).join('')}</div>
    <div style="font-size:13px;color:#d9d0ff;margin-top:10px;line-height:1.4">Still hidden: ${Object.keys(left).sort((a, b) => a - b).map(n => `${left[n]} with ${n} letters`).join(', ') || 'none. You found them all!'}</div>
    <div style="font-size:13px;color:#ffe66d;font-weight:700;margin-top:6px">Every word needs the gold ${MN.gold.toUpperCase()}. Words are 4 letters or more.</div>`;
  stage.querySelector('#mnfuel').style.height = Math.min(100, fr / .7 * 100) + '%'; stage.querySelector('#mnrk').style.bottom = Math.min(72, fr / .7 * 72) + '%';
  stage.querySelector('#mnranks').innerHTML = MN_RANKS.slice().reverse().map(([n, at]) => `<div style="${fr >= at ? 'color:#ffe66d;font-weight:700' : 'color:#d9d0ff'}">${n}${fr >= at ? ' ✓' : ''}</div>`).join(''); }
ACT.mnl = l => { if (MN.cur.length >= 12) return; MN.cur += l; MN.msg = ''; mnDraw(); };
ACT.mnundo = () => { MN.cur = MN.cur.slice(0, -1); MN.msg = ''; mnDraw(); };
ACT.mnmix = () => { const o = MN.outer; for (let i = o.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } MN.cur = ''; moonsScreen(); };
ACT.mngo = () => { const w = MN.cur, p = me(), f = funOf(p); MN.cur = '';
  if (!w) return mnDraw();
  if (w.length < 4) MN.msg = 'Words need 4 letters or more.';
  else if (!w.includes(MN.gold)) MN.msg = `Don't forget the gold ${MN.gold.toUpperCase()}!`;
  else if (mnProg().found.includes(w)) MN.msg = 'You found that one already!';
  else if (MN.words.includes(w) || MN.bonus.has(w)){
    const before = mnFrac(); mnProg().found.push(w); f.best.moonsWords = (f.best.moonsWords || 0) + 1; const after = mnFrac();
    const all7 = new Set(w).size === 7; MN.msg = all7 ? 'SUPER WORD! You used all 7 letters!' : MN.words.includes(w) ? ['Nice!', 'Great word!', 'Yes!', 'Brilliant!'][Math.floor(Math.random() * 4)] : 'Bonus word! Clever!';
    sfx(all7 ? 'buy' : 'tap');
    const rk = MN_RANKS.find(([, at]) => before < at && after >= at); if (rk){ MN.msg = `${rk[0]}! ${MN.msg}`;
      if (MN.lv){ const s = MN_RANKS.indexOf(rk), gain = lvStar('moons', MN.lv, s); sfx('buy'); if (gain) MN.msg += ` +${gain} coin${gain > 1 ? 's' : ''}`; if (s === 1) toast(MN.lv < LV_N ? `Level ${MN.lv + 1} is open! Keep going for more stars.` : 'You finished every level!', 2600); const nx = stage.querySelector('#mnnext'); if (nx) nx.classList.remove('off'); }
      else if (rk[0] === 'Rocket' && !f.mn.paid){ f.mn.paid = 1; if (funCoin(p)) MN.msg += ' +1 coin'; } }
    save(); }
  else MN.msg = `"${w.toUpperCase()}" is not in the word book.`;
  mnDraw(); };
document.addEventListener('keydown', e => { if (SCREEN !== 'moons') return; const k = e.key.toLowerCase(); if (k === MN.gold || MN.outer.includes(k)) ACT.mnl(k); else if (e.key === 'Backspace') ACT.mnundo(); else if (e.key === 'Enter') ACT.mngo(); });
ACT.mnnew = () => moonsStart(true);
ACT.mnnext = () => { if (!MN || !MN.lv || !lvOf(me(), 'moons').st[MN.lv] || MN.lv >= LV_N) return; moonsLevel(MN.lv + 1); };
ACT.mnquit = () => { MN = null; lvMapScreen('moons'); };
