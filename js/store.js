"use strict";
/* Saving and profiles. Everything lives in localStorage on this device. Cloud sync comes in part 3. */
const SAVE_KEY = 'starhop-v1';
const PICS = [['rocket','#3fb6ff'],['moon','#b57bff'],['apple','#ff9cb0'],['cat','#ffb85c'],['star','#ff9a3c'],['dino','#b8f5c2'],['donut','#fff1c9'],['ball','#9cf0ff'],['rainbow','#d9cff5']];

function defaultProfiles(){
  const p = (id, name, age, track, start, look, pics, tester = false, mirrorOf = null) => ({
    id, name, age, track, start, tester, mirrorOf, look, pics,
    coins: tester ? 500 : 30, stars: {}, owned: [], tries: {}, stickers: [], unlockAll: tester, best: {endless: 0}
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
const FREE = ['suit', 'dress', 'none', 'moonbunny', 'jelly'];

let DB = load();
function load(){
  try { const d = JSON.parse(localStorage.getItem(SAVE_KEY)); if (d && d.profiles){ if (d.v !== 2){ for (const k in d.profiles){ d.profiles[k].stars = {}; d.profiles[k].tries = {}; } d.v = 2; } const def = defaultProfiles(); for (const k of ORDER) d.profiles[k] = Object.assign(def[k], d.profiles[k]); return d; } } catch (e) {}
  return {v: 2, profiles: defaultProfiles(), current: null, updated: Date.now()};
}
function save(){ DB.updated = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(DB)); } catch (e) {} }
function me(){ return DB.profiles[DB.current]; }
function owns(p, item){ return FREE.includes(item) || p.owned.includes(item) || p.tester; }
function totalStars(p){ let t = 0; for (const pl in p.stars) for (const k in p.stars[pl]) t += p.stars[pl][k]; return t; }
/* Everyone sees levels 1 to 50. Behind the scenes each child's level maps to their own difficulty. */
function contentKey(p, n){ n = +n;
  if (p.track === 'liftoff') return n <= 20 ? 'L' + n : String(n - 20);
  const s = p.start || 1; return String(s + Math.floor((n - 1) * (51 - s) / 50)); }
function starsOf(p, planet, id){ return ((p.stars[planet] || {})[id]) || 0; }
