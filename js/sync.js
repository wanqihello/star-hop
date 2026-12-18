"use strict";
/* Family sync: shares everyone's progress, drawings, diaries and gifts across the family's devices.
   It uses a free Supabase project (one small table). Settings live only on each device, entered in the Grown-ups area.
   Offline? Nothing changes: the game saves on the device and catches up next time it is online. */
const SYNC_KEY = 'starhop-sync';
let SYNC = (() => { try { return JSON.parse(localStorage.getItem(SYNC_KEY)); } catch (e) { return null; } })();
let SYNC_T = null, SYNC_BUSY = false, SYNC_MSG = '';
function syncSave(){ localStorage.setItem(SYNC_KEY, JSON.stringify(SYNC)); }
function syncSoon(ms = 4000){ if (!SYNC || !SYNC.on) return; clearTimeout(SYNC_T); SYNC_T = setTimeout(syncNow, ms); }

/* ---- merging two copies of the save, field by field, so nothing is lost ---- */
const byId = (a, b, pick) => { const m = new Map(); for (const x of a || []) m.set(x.id, x); for (const x of b || []) { const o = m.get(x.id); m.set(x.id, o ? pick(o, x) : x); } return [...m.values()]; };
const newer = (a, b) => ((b.updated || 0) > (a.updated || 0) ? b : a);
function mergeProfile(a, b){
  if (!a) return b; if (!b) return a;
  const n = newer(a, b), o = n === a ? b : a; const r = JSON.parse(JSON.stringify(n));
  const resetAt = Math.max(a.resetAt || 0, b.resetAt || 0); r.resetAt = resetAt;
  const live = x => (x.updated || 0) >= resetAt; /* a copy from before a reset does not bring old stars back */
  const sides = [a, b].filter(live);
  r.stars = {}; r.tries = {}; r.owned = []; r.cl = {};
  for (const s of sides){
    for (const pl in s.stars || {}) { r.stars[pl] = r.stars[pl] || {}; for (const k in s.stars[pl]) r.stars[pl][k] = Math.max(r.stars[pl][k] || 0, s.stars[pl][k]); }
    for (const k in s.tries || {}) r.tries[k] = Math.max(r.tries[k] || 0, s.tries[k]);
    for (const x of s.owned || []) if (!r.owned.includes(x)) r.owned.push(x);
    for (const d in s.cl || {}) { const e = r.cl[d] = r.cl[d] || [0, 0]; e[0] = Math.max(e[0], s.cl[d][0]); e[1] = Math.max(e[1], s.cl[d][1]); }
  }
  const base = (b.cbaseAt || 0) > (a.cbaseAt || 0) ? b : a; r.cbase = base.cbase; r.cbaseAt = base.cbaseAt || 0;
  if (!sides.length) r.cl = {};
  r.coins = coinsOf(r);
  r.best = {endless: Math.max(0, ...sides.map(x => (x.best || {}).endless || 0))};
  r.gone = [...new Set([...(a.gone || []), ...(b.gone || [])])];
  const keep = x => !r.gone.includes(x.id);
  r.gallery = byId(a.gallery, b.gallery, newer).filter(keep).sort((x, y) => y.at - x.at);
  r.mailbox = byId(a.mailbox, b.mailbox, (x, y) => Object.assign({}, x, {opened: x.opened || y.opened, thanked: x.thanked || y.thanked}));
  r.paid = [...new Set([...(a.paid || []), ...(b.paid || [])])];
  if (typeof mergeFun === 'function') r.fun = mergeFun(n.fun, o.fun);
  const da = a.diary || {trip: {}, days: []}, db = b.diary || {trip: {}, days: []};
  r.diary = {trip: newer(da.trip || {}, db.trip || {}), days: byId(da.days, db.days, newer).filter(keep).sort((x, y) => (x.date < y.date ? -1 : 1))};
  r.trips = byId(a.trips, b.trips, (x, y) => Object.assign({}, newer(x, y), {days: byId(x.days, y.days, newer).filter(keep).sort((m, n) => (m.date < n.date ? -1 : 1))})).filter(keep);
  r.updated = Math.max(a.updated || 0, b.updated || 0);
  return r;
}
function mergeDB(local, remote){
  const out = {v: 3, profiles: {}, current: local.current, updated: Math.max(local.updated || 0, remote.updated || 0), jar: Math.max(local.jar || 0, remote.jar || 0)};
  for (const k of ORDER) out.profiles[k] = mergeProfile(local.profiles[k], (remote.profiles || {})[k]);
  return out;
}

/* ---- talking to Supabase ---- */
/* New Supabase keys (sb_publishable_...) go only in the apikey header; older anon keys (eyJ...) also go in Authorization. */
function sbHeaders(){ const h = {apikey: SYNC.key, 'Content-Type': 'application/json'}; if (SYNC.key.startsWith('eyJ')) h.Authorization = 'Bearer ' + SYNC.key; return h; }
const sbUrl = () => SYNC.url.replace(/\/+$/, '') + '/rest/v1/starhop_saves';
async function syncNow(){
  if (!SYNC || !SYNC.on || SYNC_BUSY) return; if (!navigator.onLine){ SYNC_MSG = 'Offline: will sync when back online.'; return; }
  if (RUN || CH || ['diary', 'draw', 'chplay'].includes(SCREEN)){ syncSoon(15000); return; }
  SYNC_BUSY = true;
  try {
    const res = await fetch(`${sbUrl()}?family=eq.${encodeURIComponent(SYNC.family)}&select=data`, {headers: sbHeaders(), cache: 'no-store'});
    if (!res.ok) throw new Error('read ' + res.status);
    const rows = await res.json(); const remote = rows[0] && rows[0].data;
    const before = JSON.stringify(DB.profiles);
    const merged = remote && remote.profiles ? mergeDB(DB, remote) : DB;
    const changedHere = JSON.stringify(merged.profiles) !== before;
    DB = merged; jarCheck(); saveLocal();
    if (!remote || JSON.stringify(merged.profiles) !== JSON.stringify(remote.profiles) || merged.jar !== remote.jar){
      const send = Object.assign({}, DB, {current: null});
      const up = await fetch(sbUrl(), {method: 'POST', headers: Object.assign(sbHeaders(), {Prefer: 'resolution=merge-duplicates,return=minimal'}), body: JSON.stringify([{family: SYNC.family, data: send, updated_at: new Date().toISOString()}])});
      if (!up.ok) throw new Error('write ' + up.status);
    }
    SYNC.last = Date.now(); syncSave(); SYNC_MSG = 'Synced ' + new Date().toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'});
    if (changedHere && ['home', 'gifts', 'login', 'map', 'parent', 'gallery'].includes(SCREEN)){ if (SCREEN === 'home') homeScreen(); else if (SCREEN === 'gifts') giftScreen(); else if (SCREEN === 'login') loginScreen(); else if (SCREEN === 'parent') parentScreen(); }
  } catch (e) { SYNC_MSG = 'Could not sync (' + e.message + '). Will try again.'; }
  SYNC_BUSY = false; if (SCREEN === 'syncset') syncScreen();
}
addEventListener('online', () => syncSoon(500));
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncSoon(300); });
setInterval(() => { if (document.visibilityState === 'visible' && !RUN) syncSoon(100); }, 90000);
setTimeout(() => syncSoon(500), 1500);

/* ---- grown-ups settings screen ---- */
ACT.syncset = () => syncScreen();
function syncScreen(){
  const S = SYNC || {};
  show('syncset', `<div class="top">${back('parentback')}<div class="title" style="font-size:18px">FAMILY SYNC</div></div>
   <div class="card dark" style="position:absolute;left:40px;right:40px;top:84px;padding:18px 22px;font-size:17px;line-height:1.45">
     Family sync keeps stars, coins, drawings, diaries and gifts the same on every family iPad and iPhone. Type the same three things on each device.
     <div class="srow"><b>Project URL</b><input class="sin" id="s-url" value="${esc(S.url)}" placeholder="https://xxxx.supabase.co" autocapitalize="off" autocorrect="off" spellcheck="false"></div>
     <div class="srow"><b>Publishable key</b><input class="sin" id="s-key" value="${esc(S.key)}" placeholder="sb_publishable_..." autocapitalize="off" autocorrect="off" spellcheck="false"></div>
     <div class="srow"><b>Family code</b><input class="sin" id="s-fam" value="${esc(S.family)}" placeholder="make up a secret word, e.g. purple-otter-42" autocapitalize="off" autocorrect="off" spellcheck="false"></div>
     <div style="display:flex;gap:12px;margin-top:14px;align-items:center">
       <div class="btn green small" data-act="syncon">${S.on ? 'Save and sync now' : 'Turn on sync'}</div>
       ${S.on ? '<div class="btn grey small" data-act="syncoff">Turn off</div>' : ''}
       <div style="color:#ffe66d;font-weight:700">${S.on ? (SYNC_BUSY ? 'Syncing…' : SYNC_MSG || 'On') : 'Off: progress stays on this device only.'}</div></div>
     <div style="margin-top:12px;font-size:14px;color:#d9d0ff">Setup steps are in the README on GitHub (wanqihello/star-hop). Turning sync on merges this device with the family copy; nothing is deleted.</div></div>`, 9);
}
ACT.syncon = () => {
  const v = id => stage.querySelector(id).value.trim();
  const url = v('#s-url'), key = v('#s-key'), family = v('#s-fam');
  if (!/^https:\/\/.+/.test(url) || key.length < 20 || family.length < 6) return toast('Please fill in all three. The family code needs at least 6 letters.');
  SYNC = {url, key, family, on: true, last: 0}; syncSave(); SYNC_MSG = ''; syncScreen(); syncNow();
};
ACT.syncoff = () => { SYNC.on = false; syncSave(); SYNC_MSG = ''; syncScreen(); };
