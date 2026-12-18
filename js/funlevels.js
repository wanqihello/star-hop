"use strict";
/* Levels for the Play Zone puzzle games: a 60-level map for each, 1 to 3 stars a level, and 1 Shop coin for each new star.
   Free play (daily word, daily puzzle, endless boards) is still there from the map. */
const LV_N = 60;
const LV_GAMES = {
  squish: {name: 'SUPER SQUISH', col: ['#e6dcff', '#8a4bff'], free: 'Free play', how: 'Reach the goal tile. Fewer moves = more stars.'},
  jelly: {name: 'JELLY RISE', col: ['#ffe0f4', '#d63fa8'], free: 'Free play (make 20)', how: 'Make the goal jelly. Keep the pile low for more stars.'},
  signal: {name: 'SECRET SIGNAL', col: ['#d6ffe0', '#20b070'], free: "Today's word", how: 'Crack the word. Fewer tries = more stars. A clue costs 1 star.'},
  moons: {name: 'LETTER MOONS', col: ['#fff1c9', '#ffb52e'], free: "Today's puzzle", how: 'Comet = 1 star, Rocket = 2 stars, Super Nova = 3 stars.'},
};
function lvOf(p, g){ const f = funOf(p); f.lv = f.lv || {}; const L = f.lv[g] = f.lv[g] || {}; L.done = L.done || 0; L.st = L.st || {}; return L; }
const lvStars = L => Object.values(L.st).reduce((a, b) => a + b, 0);
const LVPAGE = {};
function lvMapScreen(g){ const p = me(), L = lvOf(p, g), G = LV_GAMES[g];
  const open = n => p.unlockAll || n <= L.done + 1;
  if (LVPAGE[g] == null) LVPAGE[g] = Math.min(2, Math.floor(Math.min(L.done, LV_N - 1) / 20));
  const pg = LVPAGE[g], base = pg * 20;
  const pos = j => { const row = Math.floor(j / 5), col = row % 2 ? 4 - j % 5 : j % 5; return [192 + col * 140, 196 + row * 98]; };
  let lines = ''; for (let j = 0; j < 19; j++){ const [a, b] = pos(j), [c, e] = pos(j + 1); lines += `<line x1="${a}" y1="${b}" x2="${c}" y2="${e}" stroke="${base + j + 1 <= L.done ? '#ffe9a8' : 'rgba(255,255,255,.3)'}" stroke-width="6" stroke-dasharray="6 10" stroke-linecap="round"/>`; }
  let nodes = ''; for (let j = 0; j < 20; j++){ const n = base + j + 1, [cx, cy] = pos(j), done = !!L.st[n], now = n === L.done + 1, ok = open(n), st = L.st[n] || 0;
    nodes += `<div class="node ${now ? 'now' : ''}" ${ok ? `data-act="lvgo:${g}:${n}"` : ''} style="left:${cx - 32}px;top:${cy - 32}px;background:${done ? G.col[1] : now ? '#ffd23f' : '#4a3a8a'}">${n}${done ? `<div class="st">${[1, 2, 3].map(i => sprite('star', 1.6, i <= st ? {} : {y: '#4a3a8a'})).join('')}</div>` : ''}${ok ? '' : `<div class="lk">${sprite('lock', 1.6)}</div>`}</div>`; }
  show('lvmap', `<div class="top">${back('play')}<div class="title" style="font-size:22px">${G.name}</div><div style="flex:1"></div><div class="btn small blue" data-act="lvfree:${g}">${G.free}</div><div class="pill">${starS()}${lvStars(L)}</div><div class="pill">${coinS()}${p.coins}</div></div>
   <div style="position:absolute;left:0;right:0;top:82px;display:flex;justify-content:center;gap:10px">${[0, 1, 2].map(i => { const ok = open(i * 20 + 1), on = i === pg;
     return `<div ${ok ? `data-act="lvpage:${g}:${i}"` : ''} style="padding:6px 14px;border-radius:14px;border:3px solid ${on ? '#fff' : 'rgba(255,255,255,.5)'};background:${on ? `linear-gradient(${G.col[0]},${G.col[1]})` : 'rgba(10,5,40,.6)'};color:${on ? '#2a0b6b' : ok ? '#fff' : '#a49cc8'};font-weight:700;font-size:15px;display:flex;gap:6px;align-items:center">${ok ? '' : sprite('lock', 1.6)}Levels ${i * 20 + 1} to ${i * 20 + 20}</div>`; }).join('')}</div>
   <svg style="position:absolute;left:0;top:0;pointer-events:none" width="960" height="600">${lines}</svg>${nodes}
   <div class="center" style="bottom:14px;font-size:15px;color:#d9d0ff">${G.how} Every new star is a coin for the Shop.</div>`, 71 + pg);
}
ACT.lvpage = (g, i) => { LVPAGE[g] = +i; lvMapScreen(g); };
ACT.lvgo = (g, n) => { if (funLeft(me()) <= 0) return funTimeUp(); closeModal(); ({squish: squishStart, jelly: jellyStart, signal: signalLevel, moons: moonsLevel})[g](+n); };
ACT.lvfree = g => { if (funLeft(me()) <= 0) return funTimeUp(); ({squish: () => squishStart(0), jelly: () => jellyStart(0), signal: () => signalStart(), moons: () => moonsStart()})[g](); };
ACT.lvmap = g => { closeModal(); LVPAGE[g] = null; lvMapScreen(g); };
/* record stars for a level; returns the new coins */
function lvStar(g, n, stars){ const p = me(), L = lvOf(p, g), before = L.st[n] || 0, gain = Math.max(0, stars - before);
  L.st[n] = Math.max(before, stars); if (n > L.done) L.done = n; if (gain) addCoins(p, gain); save(); return gain; }
function lvWin(g, n, stars, line){ const gain = lvStar(g, n, stars); sfx('buy');
  modal(`<div style="font-size:28px">Level ${n} done!</div>
   <div style="display:flex;justify-content:center;gap:6px;margin:12px 0">${[1, 2, 3].map(i => sprite('star', 5, i <= stars ? {} : {y: '#d9d0ff'})).join('')}</div>
   <div style="font-size:18px;font-weight:500">${line || ''}</div>
   <div style="font-size:18px;margin:8px 0 16px">${gain ? coinLine(gain) : stars < 3 ? 'Play again for more stars!' : ''}</div>
   <div style="display:flex;gap:14px;justify-content:center">${n < LV_N ? `<div class="btn green" data-act="lvgo:${g}:${n + 1}">Next level</div>` : ''}<div class="btn blue" data-act="lvgo:${g}:${n}">Play again</div><div class="btn grey" data-act="lvmap:${g}">Map</div></div>`); }
function lvLose(g, n, title, line){ sfx('back');
  modal(`<div style="font-size:28px">${title}</div><div style="font-size:18px;font-weight:500;margin:10px 0 16px">${line || 'Try again?'}</div>
   <div style="display:flex;gap:14px;justify-content:center"><div class="btn blue" data-act="lvgo:${g}:${n}">Try again</div><div class="btn grey" data-act="lvmap:${g}">Map</div></div>`); }

/* ---------- level settings ---------- */
const SQ_GOALS = [32, 64, 128, 256, 512, 1024, 2048];
function sqLevel(n){ const goal = SQ_GOALS[Math.min(6, Math.floor((n - 1) / 9))];
  const size = n >= 28 && n <= 45 ? 5 : 4, nRocks = n >= 13 && n <= 27 ? 1 : n >= 28 && n <= 45 ? 2 : 0;
  const R = rng(n * 131 + 7), rocks = []; while (rocks.length < nRocks){ const i = Math.floor(R() * size * size); const x = i % size, y = Math.floor(i / size); if (x && y && x < size - 1 && y < size - 1 && !rocks.includes(i)) rocks.push(i); else if (size === 4 && !rocks.includes(i) && (x === 1 || x === 2) && (y === 1 || y === 2)) rocks.push(i); }
  const base = goal / 2.2; return {n, goal, size, rocks, par3: Math.ceil(base * 1.35), par2: Math.ceil(base * 1.8)}; }
function jLevel(n){ return {n, goal: 6 + Math.round((n - 1) * 14 / (LV_N - 1)), rows: n > 30 ? 4 : 3, speed: Math.min(3, (n - 1) * .05)}; }
/* Secret Signal: words from easier (common letters, no repeats) to harder */
const SIG_FREQ = 'etaoinshrdlcumwfgypbvkjxqz';
const SIG_LEVELS = SIG_ANS.slice().sort((a, b) => sigHard(a) - sigHard(b) || (a < b ? -1 : 1));
function sigHard(w){ let s = 0; for (const c of w) s += SIG_FREQ.indexOf(c); return s + (5 - new Set(w).size) * 12; }
function sigLevelWord(n, attempt){ const band = SIG_LEVELS.length / LV_N; const i = Math.floor((n - 1) * band + ((attempt * 7 + n * 3) % Math.max(1, Math.floor(band)))); return SIG_LEVELS[Math.min(SIG_LEVELS.length - 1, i)]; }
/* Letter Moons: puzzles with lots of words first */
const MOON_LEVELS = MOON_PUZ.map((s, i) => [i, s.split('|')[1].split(' ').length]).sort((a, b) => b[1] - a[1] || a[0] - b[0]).map(a => a[0]);
const moonLevelPuz = n => MOON_LEVELS[Math.floor((n - 1) * MOON_LEVELS.length / LV_N)];
