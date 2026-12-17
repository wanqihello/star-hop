"use strict";
/* Play Zone: games that are just for fun, with no questions in them.
   This file has the shared parts: the saucer on Star Port, the games page, the daily fun time limit and coins. */
const FUN_GAMES = [
  ['runner', 'Moon Runner', '120 levels of jumping! Grab stars to spend in the Shop.', ['#c9f7ff', '#5fc8ff'], 'everyone'],
  ['moons', 'Letter Moons', 'Make words from 7 letters. Always use the gold one!', ['#fff1c9', '#ffc94f'], 'age 6+'],
  ['signal', 'Secret Signal', 'Zib the alien sent a secret 5-letter word. Crack it in 6 tries!', ['#d6ffe0', '#7cf29a'], 'age 6+'],
  ['jelly', 'Jelly Rise', 'Squish same jellies together. Can you make a 20?', ['#ffe0f4', '#ff8fd0'], 'age 5+'],
  ['squish', 'Super Squish', 'Slide and squish the same numbers. Can you reach 2048?', ['#e6dcff', '#b08cff'], 'age 7+'],
];
const FUN_SCREENS = ['runner', 'moons', 'signal', 'jelly', 'squish'];
const FUN_DAY_COINS = 5;
const FUN_LIMITS = [0, 10, 15, 20, 30, 45, 60, 90];

function funOf(p){ p.fun = p.fun || {}; const f = p.fun; f.run = f.run || {}; f.run.st = f.run.st || {}; f.run.done = f.run.done || 0; f.best = f.best || {}; return f; }
function funUsed(p){ const t = funOf(p).t; return t && t.d === todayStr() ? t.ms : 0; }
function funLeft(p){ const lim = p.funLimit || 0; return lim ? Math.max(0, lim * 60000 - funUsed(p)) : Infinity; }
/* 1 coin for each finished game (Moon Runner pays in stars instead), up to 5 a day */
function funCoin(p){ const f = funOf(p); if (!f.c || f.c.d !== todayStr()) f.c = {d: todayStr(), n: 0};
  if (f.c.n >= FUN_DAY_COINS) return 0; f.c.n++; addCoins(p, 1); return 1; }
function funBest(p, game, v){ const f = funOf(p); if (v > (f.best[game] || 0)){ f.best[game] = v; return true; } return false; }

/* The clock: counts time spent inside a game, and stops play when today's fun time is used up */
let FUN_TICKS = 0;
setInterval(() => {
  const p = me(); if (!p || !FUN_SCREENS.includes(SCREEN) || document.hidden) return;
  const f = funOf(p); if (!f.t || f.t.d !== todayStr()) f.t = {d: todayStr(), ms: 0};
  f.t.ms += 1000; if (++FUN_TICKS % 15 === 0) save();
  if (funLeft(p) <= 0){ save(); funTimeUp(); }
}, 1000);
function funTimeUp(){ playScreen(); modal(`<div style="font-size:26px">Fun time is done for today!</div><div style="font-size:18px;font-weight:500;margin:10px 0 16px">Come back tomorrow for more games.</div><div class="btn" data-act="funhome">OK</div>`); }
ACT.funhome = () => { closeModal(); homeScreen(); };
const funMins = ms => { const m = Math.ceil(ms / 60000); return m + (m === 1 ? ' min' : ' min'); };

/* ---------- pixel art ---------- */
const UFO = mirror(["......kkkk", "....kkcccc", "...kcLccgg", "..kcLcccge", "..kccccggg", ".kkkkkkkkk", "kvvvvvvvvv", "kvyvvyvvyv", "kVVVVVVVVV", ".kkVVVVVVV", "...kkkkkkk"]);
const ALIEN = mirror(["..k....", "..kg...", "...k...", "...kkkk", "..kgggg", ".kggggg", "kgwwggg", "kgwekgg", "kgwwkgg", "kgggggg", "kgppggg", ".kgggkk", "..kgggg", "..kkgkk", "..kgk..", "..kk..."]);
const ufoSvg = px => gridSvg(UFO, px, PAL);
const alienSvg = px => gridSvg(ALIEN, px, PAL);
/* a grid of letters drawn onto a small canvas, 1 pixel per letter (draw it bigger with imageSmoothing off) */
function gridCanvas(rows, pal, px = 1){ const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const c = document.createElement('canvas'); c.width = w * px; c.height = h * px; const x = c.getContext('2d');
  rows.forEach((r, y) => { for (let X = 0; X < r.length; X++){ const k = r[X]; if (k === '.' || !pal[k]) continue; x.fillStyle = pal[k]; x.fillRect(X * px, y * px, px, px); } });
  return c; }

/* ---------- the saucer on Star Port ---------- */
function saucerHtml(){ const p = me(); const seen = p && funOf(p).seen;
  return `<div style="position:absolute;left:776px;top:414px;z-index:3;display:flex;flex-direction:column;align-items:center" data-act="play">
    <div style="position:relative;animation:bob 2.4s ease-in-out infinite">${ufoSvg(5.2)}<div style="position:absolute;left:26px;top:54px;width:52px;height:30px;background:linear-gradient(rgba(255,230,109,.75),rgba(255,230,109,0));clip-path:polygon(25% 0,75% 0,100% 100%,0 100%)"></div></div>
    <div class="sign" style="margin-top:12px;background:#ffe66d">Play Zone</div>${seen ? '' : '<div class="newb">NEW</div>'}</div>`; }

/* ---------- the games page ---------- */
ACT.play = () => { const p = me(); const f = funOf(p); if (!f.seen){ f.seen = 1; save(); } playScreen(); };
function funBestLabel(p, g){ const f = funOf(p), b = f.best;
  if (g === 'runner') return f.run.done >= 120 ? 'All done!' : `Next: level ${runLabel(f.run.done + 1)}`;
  if (g === 'moons') return `Words found: ${b.moonsWords || 0}`;
  if (g === 'signal') return `Cracked: ${b.signal || 0}`;
  if (g === 'jelly') return b.jelly ? `Best: ${b.jelly}` : 'New!';
  if (g === 'squish') return b.squish ? `Best: ${b.squish.toLocaleString('en-GB')}` : 'New!';
  return ''; }
function playScreen(){ const p = me(); const left = funLeft(p), out = left <= 0;
  const art = {
    runner: `<div style="position:relative;width:120px;height:100px"><div class="plat" style="left:0;top:70px;width:50px;height:18px"></div><div class="plat" style="left:64px;top:44px;width:56px;height:18px"></div><div style="position:absolute;left:30px;top:0">${avatarSvg(p.look, 2.3)}</div><div style="position:absolute;left:86px;top:12px">${sprite('star', 2.2)}</div></div>`,
    moons: `<div style="position:relative;width:120px;height:110px">${[[38, 32, '#ffe66d', 'A'], [44, 0, '#fff', 'P'], [80, 18, '#fff', 'L'], [80, 58, '#fff', 'N'], [44, 74, '#fff', 'T'], [6, 58, '#fff', 'E'], [6, 18, '#fff', 'S']].map(([x, y, c, l], i) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${i ? 34 : 44}px;height:${i ? 34 : 44}px;border-radius:50%;background:${c};border:3px solid #2a1440;font-family:Pix;font-size:${i ? 13 : 17}px;display:flex;align-items:center;justify-content:center">${l}</div>`).join('')}</div>`,
    signal: `<div style="display:grid;grid-template-columns:repeat(5,22px);gap:3px;margin-top:24px">${'MOUSEHORSE'.split('').map((l, i) => `<div style="width:22px;height:22px;border-radius:5px;background:${[0, 2].includes(i) ? '#6b6790' : '#20b070'};border:3px solid #2a1440;font-family:Pix;font-size:10px;color:#fff;display:flex;align-items:center;justify-content:center">${l}</div>`).join('')}</div><div style="position:absolute;top:0;right:4px">${alienSvg(2.2)}</div>`,
    jelly: `<div style="display:flex;align-items:flex-end;gap:2px">${jellyHtml(4, .65)}${jellyHtml(4, .65)}<div style="font-family:Pix;font-size:16px;margin:0 2px 14px">→</div>${jellyHtml(5, .85)}</div>`,
    squish: `<div style="display:grid;grid-template-columns:repeat(2,54px);gap:6px">${[8, 8, 32, 128].map(n => `<div style="width:54px;height:54px;border-radius:12px;border:3px solid #2a1440;background:${SQ_COL[n]};display:flex;align-items:center;justify-content:center;font-family:Pix;font-size:${n > 99 ? 13 : 17}px">${n}</div>`).join('')}</div>`,
  };
  show('play', `<div class="top">${back('home')}<div class="title" style="font-size:22px">PLAY ZONE</div><div style="flex:1"></div>${left < Infinity ? `<div class="pill" style="font-family:Fredoka;font-size:16px;font-weight:700">⏱ Fun time: ${out ? 'done for today' : funMins(left) + ' left'}</div>` : ''}<div class="pill">${coinS()}${p.coins}</div></div>
   <div class="center" style="top:90px;font-size:22px;font-weight:700">${out ? 'Fun time is done for today. Come back tomorrow!' : 'Just for fun! No questions here. Pick a game:'}</div>
   <div style="position:absolute;left:20px;right:20px;top:150px;display:flex;gap:18px;justify-content:center">
   ${FUN_GAMES.map(([id, n, w, c, a]) => `<div class="fcard ${out ? 'off' : ''}" data-act="fun:${id}" style="background:linear-gradient(${c[0]},${c[1]})"><div class="age">${a}</div><div class="fart">${art[id]}</div><b>${n}</b><span>${w}</span><div class="fbest">${funBestLabel(p, id)}</div></div>`).join('')}
   </div>
   <div class="center" style="bottom:18px;font-size:15px;color:#d9d0ff">Moon Runner stars go to the Shop as coins. The other games give 1 coin each time you finish (up to ${FUN_DAY_COINS} a day).</div>`, 11); }
ACT.fun = g => { const p = me(); if (funLeft(p) <= 0) return funTimeUp();
  ({runner: runMapScreen, moons: moonsStart, signal: signalStart, jelly: jellyStart, squish: squishStart})[g](); };

/* ---------- grown-ups: fun time limit (the same for every child) ---------- */
function funLimitCtl(){ const lim = (DB.profiles[ORDER[0]] || {}).funLimit || 0;
  return `<div style="font-size:15px;font-weight:700;text-align:right">Play Zone time a day<br><span style="color:#ffe66d">${lim ? lim + ' minutes' : 'no limit'}</span></div><div class="round blue" style="width:40px;height:40px;font-size:22px" data-act="funlim:-1">−</div><div class="round blue" style="width:40px;height:40px;font-size:22px" data-act="funlim:1">+</div>`; }
const coinLine = n => `<div style="display:flex;justify-content:center;align-items:center;gap:6px">${coinS(2.2)} +${n} coin${n === 1 ? '' : 's'}</div>`;
ACT.funlim = d => { const cur = (DB.profiles[ORDER[0]] || {}).funLimit || 0; let i = Math.max(0, FUN_LIMITS.indexOf(cur)); i = Math.max(0, Math.min(FUN_LIMITS.length - 1, i + (+d)));
  for (const k of ORDER){ DB.profiles[k].funLimit = FUN_LIMITS[i]; touch(k); } save(); parentScreen(); };

/* ---------- sync: combine two copies of the fun progress ---------- */
function mergeFun(a, b){
  if (a == null) return b; if (b == null) return a;
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (Array.isArray(a) && Array.isArray(b)) return [...new Set([...a, ...b])];
  if (typeof a === 'object' && typeof b === 'object'){
    if ('d' in a && 'd' in b && a.d !== b.d) return a.d > b.d ? a : b; /* daily counters: the later day wins */
    if ('g' in a && 'g' in b) return (a.at || 0) >= (b.at || 0) ? a : b; /* a game in progress: keep the newest */
    const r = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) r[k] = mergeFun(a[k], b[k]); return r; }
  return a; }
