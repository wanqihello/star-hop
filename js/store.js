"use strict";
/* Saving and profiles. Everything lives in localStorage on this device; js/sync.js can also share it across family devices. */
const SAVE_KEY = 'starhop-v1';
const PICS = [['rocket','#3fb6ff'],['moon','#b57bff'],['apple','#ff9cb0'],['cat','#ffb85c'],['star','#ff9a3c'],['dino','#b8f5c2'],['donut','#fff1c9'],['ball','#9cf0ff'],['rainbow','#d9cff5']];

function defaultProfiles(){
  const p = (id, name, age, track, start, look, pics, tester = false, mirrorOf = null) => ({
    id, name, age, track, start, tester, mirrorOf, look, pics,
    coins: 10, cbase: 10, cl: {}, stars: {}, owned: [], tries: {}, stickers: [], unlockAll: tester, best: {endless: 0},
    diary: {trip: {}, days: []}, gallery: [], gone: [], mailbox: [], paid: [], updated: 0, resetAt: 0
  });
  return {
    JS: p('JS', 'JS', 4, 'main', 1, {skin:0, hair:'short', hairCol:0, clothes:'suit', col:'#ff5c7a', hat:'none', pet:'moonbunny'}, ['rocket','star']),
    JY: p('JY', 'JY', 7, 'main', 21, {skin:0, hair:'short', hairCol:1, clothes:'suit', col:'#7cf29a', hat:'none', pet:'jelly'}, ['dino','ball']),
    JE: p('JE', 'JE', 3, 'liftoff', 1, {skin:0, hair:'pigtails', hairCol:0, clothes:'dress', col:'#ff8fd0', hat:'bow', pet:'moonbunny'}, ['cat','donut']),
    WY: p('WY', 'WY', null, 'liftoff', 1, {skin:0, hair:'long', hairCol:4, clothes:'dress', col:'#b57bff', hat:'none', pet:'jelly'}, ['rocket','moon'], true, 'JE'),
    WL: p('WL', 'WL', null, 'main', 1, {skin:0, hair:'long', hairCol:1, clothes:'suit', col:'#20d6b0', hat:'none', pet:'moonbunny'}, ['rocket','moon'], true, 'JS'),
    WQ: p('WQ', 'WQ', null, 'main', 21, {skin:0, hair:'buns', hairCol:0, clothes:'suit', col:'#ffd23f', hat:'none', pet:'jelly'}, ['rocket','moon'], true, 'JY'),
  };
}
const ORDER = ['JS', 'JY', 'JE', 'WY', 'WL', 'WQ'];
const FREE = ['suit', 'dress', 'none', 'moonbunny', 'jelly', 'classic'];

let DB = load();
/* One-off fresh start for everyone (asked for on 7 Dec 2026, and again on 17 Dec 2026, merged 18 Dec): levels, stars, coins, shop items and Puzzle Dome tracks.
   A fixed time is used so every device and the family sync agree, and older copies cannot bring stars back. Drawings, diaries and looks are kept.
   For another reset later, set this to a newer time. */
const RESET_ALL_AT = 1797596400000; /* 18 Dec 2026, 12:20 UTC (when this was merged) */
(() => { let n = 0; for (const k in DB.profiles){ const p = DB.profiles[k]; if ((p.resetAt || 0) >= RESET_ALL_AT) continue;
  Object.assign(p, {stars: {}, tries: {}, owned: [], cl: {}, cbase: 10, coins: 10, cbaseAt: RESET_ALL_AT, resetAt: RESET_ALL_AT, open: {done: 1}, best: {endless: 0}, updated: Date.now()}); n++; }
  if (n) saveLocal(); })();
function load(){
  try { const d = JSON.parse(localStorage.getItem(SAVE_KEY)); if (d && d.profiles){ if (d.v !== 2 && d.v !== 3){ for (const k in d.profiles){ d.profiles[k].stars = {}; d.profiles[k].tries = {}; } d.v = 2; }
    if (d.v === 2){ for (const k in d.profiles){ const q = d.profiles[k]; q.cbase = 10; q.cbaseAt = Date.now(); if (q.cl){ q.coins = q.cbase; for (const x in q.cl) q.coins += q.cl[x][0] - q.cl[x][1]; } else q.coins = 10; q.updated = Date.now(); } d.v = 3; } const def = defaultProfiles(); for (const k of ORDER){ const q = d.profiles[k] = Object.assign(def[k], d.profiles[k]); if (!q.cl || q.cbase == null){ q.cbase = q.coins; q.cl = {}; } } d.jar = d.jar || 0; return d; } } catch (e) {}
  return {v: 3, profiles: defaultProfiles(), current: null, updated: Date.now(), jar: 0};
}
function save(){ DB.updated = Date.now(); if (DB.current && DB.profiles[DB.current]) DB.profiles[DB.current].updated = DB.updated; saveLocal(); if (typeof syncSoon === 'function') syncSoon(); }
function saveLocal(){ try { localStorage.setItem(SAVE_KEY, JSON.stringify(DB)); } catch (e) { if (typeof toast === 'function') toast('This device is full. Ask a grown-up to delete some old drawings.'); } }
function touch(k){ DB.profiles[k].updated = Date.now(); }
/* Coins are kept as a little ledger per device, so two iPads never overwrite each other's coins when they sync. */
const DEV = localStorage.getItem('starhop-dev') || (() => { const d = 'd' + Math.random().toString(36).slice(2, 9); localStorage.setItem('starhop-dev', d); return d; })();
function coinsOf(p){ let c = p.cbase || 0; for (const k in p.cl) c += p.cl[k][0] - p.cl[k][1]; return c; }
function addCoins(p, n){ const e = p.cl[DEV] = p.cl[DEV] || [0, 0]; if (n >= 0) e[0] += n; else e[1] -= n; p.coins = coinsOf(p); }
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function me(){ return DB.profiles[DB.current]; }
function owns(p, item){ return FREE.includes(item) || p.owned.includes(item) || p.tester || (DEFAULT_LOOK[p.id] || []).includes(item); }
const DEFAULT_LOOK = {}; for (const [k, q] of Object.entries(defaultProfiles())) DEFAULT_LOOK[k] = Object.values(q.look);
function totalStars(p){ let t = 0; for (const pl in p.stars) for (const k in p.stars[pl]) t += p.stars[pl][k]; return t; }
/* Everyone sees levels 1 to 50 (100 outside Lantern House). Behind the scenes each child's level maps to their own difficulty.
   Levels 51 to 100 carry straight on from level 50, getting harder than their age (Singapore P3 to P5). */
function contentKey(p, n, pl){ n = +n;
  if (p.track === 'liftoff') return n <= 20 ? 'L' + n : String(n - 20);
  if (n > 50) return String(n);
  const s = (START_BY[p.id] || {})[pl || (typeof CUR_PL !== 'undefined' ? CUR_PL : '')] || p.start || 1; return String(s + Math.floor((n - 1) * (51 - s) / 50)); }
/* Per-planet head start: JS (and WL, who plays like him) gets Number Tower sums for a 5 to 6 year old,
   and Number Puzzles start at the 1 to 100 chart with skip counting, chart jumps and arrow paths. */
const START_BY = {JS: {plus: 6, bnum: 11}, WL: {plus: 6, bnum: 11}};
function starsOf(p, planet, id){ return ((p.stars[planet] || {})[id]) || 0; }
