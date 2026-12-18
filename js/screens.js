"use strict";
/* Login, secret pictures, grown-up area, Star Port home, explorer maker, Planet Plus map */

/* ---------- Who's playing ---------- */
const KIDBG = {JS: ['linear-gradient(#ff9cf0,#ff4f9a)', '#ff4f9a'], JY: ['linear-gradient(#6fe3ff,#3f7bff)', '#3fb6ff'], JE: ['linear-gradient(#ffe66d,#ff9a3c)', '#ffb800']};
function loginScreen(){
  DB.current = null; save();
  const kids = ['JS', 'JY', 'JE'].map(k => DB.profiles[k]);
  const testers = ['WY', 'WL', 'WQ'].map(k => DB.profiles[k]);
  show('login', `
  <div class="center title" style="top:24px;font-size:34px">STAR HOP</div>
  <div class="center" style="top:76px;font-weight:700;font-size:22px">Who's playing?</div>
  <div style="position:absolute;left:0;right:0;top:116px;display:flex;justify-content:center;gap:30px">
   ${kids.map(p => `<div class="kid" data-act="pick:${p.id}" style="background:${KIDBG[p.id][0]};box-shadow:0 10px 0 rgba(0,0,0,.35),0 0 40px ${KIDBG[p.id][1]}">
     <div style="display:flex;align-items:flex-end;gap:4px">${avatarSvg(p.look, 6.4)}${petSvg(p.look.pet, 3.6)}</div>
     <div class="nm">${p.name}</div></div>`).join('')}
  </div>
  <div class="center" style="top:440px;font-weight:700;font-size:15px;color:#d9d0ff">Grown-up testers</div>
  <div style="position:absolute;left:0;right:0;top:464px;display:flex;justify-content:center;gap:20px">
   ${testers.map(p => `<div class="tester" data-act="pick:${p.id}">${headSvg(p.look, 52)}<div style="font-family:Pix;font-size:18px">${p.name}</div></div>`).join('')}
  </div>
  <div class="btn small grey" data-act="grownups" style="position:absolute;right:18px;top:18px">Grown-ups</div>
  <div class="center" style="bottom:14px;font-size:14px;color:#d9d0ff">Tap your name, then your 2 secret pictures.</div>`, 31);
}
ACT.switch = loginScreen;

/* ---------- Secret pictures ---------- */
let PICKED = [], PICK_FOR = null;
ACT.pick = id => { PICK_FOR = id; PICKED = []; pickScreen(); };
function pickScreen(msg){
  const p = DB.profiles[PICK_FOR];
  show('pick', `
  <div class="top">${back('switch')}<div style="display:flex;align-items:center;gap:10px">${headSvg(p.look, 52)}<div class="title" style="font-size:22px">HI ${p.name}!</div></div></div>
  <div class="center" style="top:94px;font-weight:700;font-size:26px">Tap your 2 secret pictures</div>
  <div style="position:absolute;top:138px;width:100%;display:flex;justify-content:center;gap:14px">${[0, 1].map(i => `<div class="dot ${PICKED.length > i ? 'on' : ''}"></div>`).join('')}</div>
  <div style="position:absolute;left:290px;top:180px;display:grid;grid-template-columns:repeat(3,110px);gap:16px">
   ${PICS.map(([k, c]) => `<div class="pic ${PICKED.includes(k) ? 'on' : ''}" data-act="pic:${k}" style="background:${c}">${isprite(k, 5)}</div>`).join('')}
  </div>
  ${msg ? `<div class="card dark" style="position:absolute;left:30px;top:250px;width:220px;padding:14px;font-size:18px;line-height:1.4;font-weight:700">${msg}</div>` : ''}
  <div class="card dark" style="position:absolute;right:30px;top:250px;width:220px;padding:14px;font-size:15px;line-height:1.45">Forgot? A grown-up can see and change secret pictures in the Grown-ups area.</div>`, 33);
}
ACT.pic = k => {
  if (PICKED.includes(k)) PICKED = PICKED.filter(x => x !== k); else PICKED.push(k);
  if (PICKED.length < 2) return pickScreen();
  const p = DB.profiles[PICK_FOR];
  if (PICKED.every(x => p.pics.includes(x))){ DB.current = p.id; save(); homeScreen(); }
  else { PICKED = []; pickScreen('Oops, not quite! Try again.'); }
};

/* ---------- Grown-ups area ---------- */
let GATE = null;
ACT.grownups = () => { const a = rnd(6, 9), b = rnd(6, 9); GATE = {a, b, v: ''}; gateScreen(); };
function gateScreen(bad){
  show('gate', `<div class="top">${back('switch')}<div class="title" style="font-size:18px">GROWN-UPS ONLY</div></div>
  <div class="qcard" style="left:80px;top:150px;width:380px;height:300px"><div style="font-size:20px;margin-bottom:10px">Please answer:</div><div class="qt">${GATE.a} ${TIMES} ${GATE.b} = ?</div><div class="ansbox ${bad ? 'bad' : ''}">${GATE.v || '&nbsp;'}</div></div>
  ${padHtml('gk', 540, 130)}`, 5);
}
function padHtml(act, x, y){ return `<div class="pad" style="left:${x}px;top:${y}px">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<div class="key" data-act="${act}:${n}">${n}</div>`).join('')}<div class="key del" data-act="${act}:del">⌫</div><div class="key" data-act="${act}:0">0</div><div class="key ok" data-act="${act}:ok">OK</div></div>`; }
ACT.gk = k => { if (k === 'del') GATE.v = GATE.v.slice(0, -1); else if (k === 'ok'){ if (+GATE.v === GATE.a * GATE.b) return parentScreen(); GATE.v = ''; return gateScreen(true); } else if (GATE.v.length < 3) GATE.v += k; gateScreen(); };
function parentScreen(){
  show('parent', `<div class="top">${back('switch')}<div class="title" style="font-size:18px">GROWN-UPS AREA</div><div style="flex:1"></div>${typeof funLimitCtl === 'function' ? funLimitCtl() : ''}</div>
  <div style="position:absolute;left:30px;right:30px;top:84px;display:flex;flex-direction:column;gap:8px">
  ${ORDER.map(k => { const p = DB.profiles[k]; const startLbl = p.track === 'liftoff' ? 'Lift-off (age 3+)' : {1: 'Launch (age 4+)', 11: 'Orbit (age 5+)', 21: 'Moon (age 7+)', 31: 'Galaxy (age 8+)'}[p.start] || 'Launch';
    return `<div class="prow">${headSvg(p.look, 44)}<div style="width:120px;font-family:Pix;font-size:15px">${p.name}<div style="font-family:Fredoka;font-size:12px;color:#d9d0ff;margin-top:4px">${p.tester ? 'tester, like ' + p.mirrorOf : 'age ' + p.age}</div></div>
      <div style="display:flex;gap:6px">${p.pics.map(x => `<div class="mini" style="background:${PICS.find(q => q[0] === x)[1]}">${isprite(x, 2.4)}</div>`).join('')}</div>
      <div class="btn small blue" data-act="setpics:${k}">Change</div>
      <div style="flex:1"></div>
      <div style="width:150px;text-align:right">Difficulty<br><span style="color:#ffe66d">${startLbl}</span></div>
      <div class="round blue" style="width:40px;height:40px;font-size:22px" data-act="startlv:${k}:-1">−</div><div class="round blue" style="width:40px;height:40px;font-size:22px" data-act="startlv:${k}:1">+</div>
      <div class="btn small ${p.unlockAll ? 'gold' : 'grey'}" data-act="unlock:${k}">${p.unlockAll ? 'All open' : 'Normal'}</div>
      <div class="btn small grey" data-act="reset:${k}">Reset</div></div>`; }).join('')}
  </div>
  <div class="center" style="bottom:14px;font-size:14px;color:#d9d0ff;padding:0 40px">Every child starts at level 1. "Difficulty" sets how hard their levels are. "All open" unlocks every level for testing. Progress is saved on this device. <span class="btn small blue" data-act="syncset" style="margin-left:8px">Family sync${SYNC && SYNC.on ? ': on' : ''}</span></div>`, 9);
}
ACT.startlv = (k, d) => { const p = DB.profiles[k]; const opts = ['L', 1, 11, 21, 31]; let i = p.track === 'liftoff' ? 0 : Math.max(1, opts.indexOf(p.start)); i = Math.max(0, Math.min(opts.length - 1, i + (+d))); if (opts[i] === 'L'){ p.track = 'liftoff'; p.start = 1; } else { p.track = 'main'; p.start = opts[i]; } touch(k); save(); parentScreen(); };
ACT.unlock = k => { DB.profiles[k].unlockAll = !DB.profiles[k].unlockAll; touch(k); save(); parentScreen(); };
let RESET_ARM = null;
ACT.reset = k => { if (RESET_ARM !== k){ RESET_ARM = k; return toast(`Tap Reset again to wipe ${k}'s stars and coins.`); } RESET_ARM = null; const p = DB.profiles[k]; p.stars = {}; p.cbase = p.coins = 10; p.cbaseAt = Date.now(); p.cl = {}; p.tries = {}; p.owned = []; p.resetAt = Date.now(); touch(k); save(); toast(`${k} has been reset.`); parentScreen(); };
let SETPICS = null;
ACT.setpics = k => { SETPICS = {k, sel: []}; setPicsScreen(); };
function setPicsScreen(){
  const p = DB.profiles[SETPICS.k];
  show('setpics', `<div class="top">${back('parentback')}<div class="title" style="font-size:18px">${p.name}'S SECRET PICTURES</div></div>
  <div class="center" style="top:90px;font-weight:700;font-size:22px">Choose 2 pictures (now: ${p.pics.join(' + ')})</div>
  <div style="position:absolute;left:290px;top:140px;display:grid;grid-template-columns:repeat(3,110px);gap:16px">${PICS.map(([x, c]) => `<div class="pic ${SETPICS.sel.includes(x) ? 'on' : ''}" data-act="sp:${x}" style="background:${c}">${isprite(x, 5)}</div>`).join('')}</div>`, 9);
}
ACT.parentback = parentScreen;
ACT.sp = x => { const s = SETPICS.sel; if (s.includes(x)) s.splice(s.indexOf(x), 1); else s.push(x);
  if (s.length === 2){ DB.profiles[SETPICS.k].pics = s.slice(); touch(SETPICS.k); save(); toast(`Saved: ${s.join(' + ')}`); return parentScreen(); } setPicsScreen(); };

/* ---------- Star Port home ---------- */
const BUILDINGS = [['tower', 'Number Tower', 'plus'], ['mushroom', 'Letter Lab', 'lexi'], ['clock', 'Clock House', 'tick'], ['mart', 'Space Mart', 'jingle'], ['pagoda', 'Lantern House', 'chinese'], ['dome', 'Puzzle Dome', 'brainy']];
function homeScreen(){
  const p = me(); if (!p) return loginScreen(); if (typeof jarCheck === 'function') jarCheck();
  show('home', `
  ${ph(() => planetCanvas(26, ['#ffd0f0', '#ff4fc0', '#8a0f5c'], 4, {ring: '#ffe66d'}), 'position:absolute;left:6px;top:78px;filter:drop-shadow(0 0 18px #ff2fa0)')}
  ${ph(() => planetCanvas(20, ['#e6fffb', '#20d6b0', '#0a6a72'], 4), 'position:absolute;right:36px;top:92px;filter:drop-shadow(0 0 16px #20d6b0)')}
  ${topbar(p, `<div class="round purple" data-act="switch" style="width:46px;height:46px;font-size:15px;font-weight:700">⇄</div>${soundBtn()}`)}
  <div class="center title" style="top:84px;font-size:24px">STAR PORT</div>
  ${ph(groundCanvas, 'position:absolute;left:12px;top:384px')}
  <div style="position:absolute;left:10px;top:176px;width:940px;display:flex;justify-content:space-around;align-items:flex-end;z-index:2">
   ${BUILDINGS.map(([k, n, pl]) => `<div style="position:relative;display:flex;flex-direction:column;align-items:center" data-act="go:${pl}">
     <span class="pb" data-b="${k}" data-s="3.6" style="filter:drop-shadow(0 0 10px rgba(255,255,255,.35))${PLANETS[pl] ? '' : ' saturate(.85)'}"></span>
     <div class="sign">${n}</div>${PLANETS[pl] ? '' : '<div class="soon">Soon</div>'}</div>`).join('')}
  </div>
  ${typeof saucerHtml === 'function' ? saucerHtml() : ''}
  <div style="position:absolute;left:96px;top:440px;display:flex;align-items:flex-end;gap:4px;z-index:3" data-act="me">${avatarSvg(p.look, 3.4)}${petSvg(p.look.pet, 2.6)}</div>
  <div style="position:absolute;bottom:12px;left:0;right:0;display:flex;justify-content:center;gap:22px;z-index:4">
   <div class="navb" data-act="me"><div class="c" style="background:#ff9a3c">${headSvg(p.look, 52).replace('border:4px solid #fff', '')}</div>Me</div>
   <div class="navb" data-act="shop"><div class="c" style="background:#ff2fa0">${sprite('bag', 4.4)}</div>Shop</div>
   <div class="navb" data-act="diary"><div class="c" style="background:#3fb6ff">${sprite('book', 4.4)}</div>Diary</div>
   <div class="navb" data-act="draw"><div class="c" style="background:#20c997">${sprite('pencil', 4.4)}</div>Draw</div>
   <div class="navb" data-act="challenge"><div class="c" style="background:#ff9a3c">${isprite('watch', 4.4)}</div>Challenge</div>
   <div class="navb" data-act="gifts" style="position:relative"><div class="c" style="background:#b57bff">${isprite('gift', 4.6)}</div>Gifts${unread(p) ? `<div class="badge">${unread(p)}</div>` : ''}</div>
  </div>`, 7);
}
ACT.home = homeScreen;
ACT.later = what => toast(`${what} is coming in the next update!`);
ACT.go = pl => { if (pl === 'brainy' && typeof domeScreen === 'function') return domeScreen(); if (PLANETS[pl]){ CUR_PL = pl; return mapScreen(); } const names = {lexi: 'Planet Lexi', tick: 'Planet Tick-Tock', jingle: 'Planet Jingle', chinese: 'Planet Chinese', brainy: 'Planet Brainy'}; toast(`${names[pl]} is being built. Coming soon!`); };

/* ---------- Explorer maker ---------- */
let EXTAB = 'body';
ACT.me = () => { EXTAB = EXTAB || 'body'; explorerScreen(); };
ACT.extab = t => { EXTAB = t; explorerScreen(); };
function priceTag(p, item, price){ return owns(p, item) || !price ? '' : `<div class="price">${coinS(1.8)}${price}</div>`; }
function explorerScreen(){
  const p = me(), L = p.look;
  const try1 = (patch) => Object.assign({}, L, patch);
  let panel = '';
  if (EXTAB === 'body'){
    panel = `<div class="rowlbl">Skin</div><div style="display:flex;gap:12px">${SKINS.map((s, i) => `<div class="swatch ${L.skin === i ? 'on' : ''}" style="background:${s[0]}" data-act="look:skin:${i}"></div>`).join('')}</div>
    <div class="rowlbl">Hair</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;height:118px">${HAIRS.map(h => `<div class="opt ${L.hair === h ? 'on' : ''}" data-act="look:hair:${h}">${gridSvg(avatarGrid(try1({hair: h, hat: 'none'})).slice(0, 17), 3.4, avatarPal(L))}${HAIR_NAMES[h]}</div>`).join('')}</div>
    <div class="rowlbl">Hair colour</div><div style="display:flex;gap:12px">${HAIRCOLS.map((c, i) => `<div class="swatch ${L.hairCol === i ? 'on' : ''}" style="background:${c[0]}" data-act="look:hairCol:${i}"></div>`).join('')}</div>`;
  } else if (EXTAB === 'clothes'){
    panel = `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px">${Object.entries(CLOTHES).filter(([k]) => owns(p, k)).map(([k, c]) => `<div class="opt ${L.clothes === k ? 'on' : ''}" style="height:132px" data-act="look:clothes:${k}">${avatarSvg(try1({clothes: k, hat: 'none', extra: 'none'}), 3.4)}<span>${c.name}</span>${priceTag(p, k, c.price)}</div>`).join('')}</div>
    <div class="rowlbl">Colour</div><div style="display:flex;gap:8px">${CLOTHCOLS.map(c => `<div class="swatch ${L.col === c ? 'on' : ''}" style="width:44px;height:44px;background:${c}" data-act="look:col:${c}"></div>`).join('')}</div>`;
  } else if (EXTAB === 'hats'){
    panel = `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px">${Object.entries(HATS).filter(([k]) => owns(p, k)).map(([k, h]) => `<div class="opt ${L.hat === k ? 'on' : ''}" style="height:124px" data-act="look:hat:${k}">${gridSvg(avatarGrid(try1({hat: k})).slice(0, 18), 3.3, avatarPal(L))}<span>${h.name}</span>${priceTag(p, k, h.price)}</div>`).join('')}</div>`;
  } else if (EXTAB === 'extras'){
    panel = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">${Object.entries(EXTRAS).filter(([k]) => owns(p, k)).map(([k, x]) => `<div class="opt ${(L.extra || 'none') === k ? 'on' : ''}" style="height:190px" data-act="look:extra:${k}">${avatarSvg(try1({extra: k}), 4.4)}<span>${x.name}</span>${priceTag(p, k, x.price)}</div>`).join('')}</div>`;
  } else if (EXTAB === 'rocket'){
    panel = `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">${Object.entries(ROCKETS).filter(([k]) => owns(p, k)).map(([k, r]) => `<div class="opt ${(L.rocket || 'classic') === k ? 'on' : ''}" style="height:130px" data-act="look:rocket:${k}">${rocketSvg(5, k)}<span>${r.name}</span></div>`).join('')}</div>`;
  } else {
    panel = `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px">${Object.entries(PETS).filter(([k]) => owns(p, k)).map(([k, pt]) => `<div class="opt ${L.pet === k ? 'on' : ''}" style="height:100px" data-act="look:pet:${k}">${petSvg(k, 3.3)}<span>${pt.name}</span>${pt.rare && !owns(p, k) ? '<div class="price" style="font-family:Fredoka;font-size:12px;padding:1px 6px">Star Jar</div>' : priceTag(p, k, pt.price)}</div>`).join('')}</div>`;
  }
  show('explorer', `
  <div class="top">${back('home')}<div class="title" style="font-size:18px">MAKE YOUR EXPLORER</div><div style="flex:1"></div><div class="btn small" data-act="shop" style="background:#ff2fa0">${sprite('bag', 2.6)} Shop for more</div><div class="pill">${coinS()}${p.coins}</div></div>
  <div class="card" style="position:absolute;left:36px;top:90px;width:350px;height:470px">
   <div style="position:absolute;left:50%;transform:translateX(-50%);bottom:56px;width:250px;height:50px;border-radius:50%;background:radial-gradient(#fff6,#fff0 70%)"></div>
   <div style="position:absolute;left:0;right:0;bottom:70px;display:flex;justify-content:center;align-items:flex-end;gap:8px">${avatarSvg(L, 10)}${petSvg(L.pet, 4.6)}</div>
   <div style="position:absolute;bottom:16px;width:100%;text-align:center"><span class="pill name" style="display:inline-flex">${p.name}</span></div>
  </div>
  <div class="tabs" style="position:absolute;left:420px;top:92px">${[['body', 'Body'], ['clothes', 'Clothes'], ['hats', 'Hats'], ['extras', 'Sparkles'], ['pet', 'Pet'], ['rocket', 'Rocket']].map(([k, n]) => `<div class="tab ${EXTAB === k ? 'on' : ''}" data-act="extab:${k}">${n}</div>`).join('')}</div>
  <div class="panel" style="position:absolute;left:420px;top:134px;width:510px;height:426px;overflow-y:auto">${panel}${EXTAB !== 'body' ? `<div style="margin-top:14px;text-align:center;color:#6b5a9a;font-weight:700;font-size:16px">Want more? Visit the Shop to buy new things with your coins!</div>` : ''}</div>`, 3);
}
ACT.look = (key, val) => {
  const p = me();
  if (key === 'skin' || key === 'hairCol') val = +val;
  if (key === 'pet' && PETS[val].rare && !owns(p, val)) return toast(`${PETS[val].name} is a Family Star Jar prize. Keep earning stars together!`);
  const price = key === 'clothes' ? CLOTHES[val].price : key === 'hat' ? HATS[val].price : key === 'pet' ? PETS[val].price : key === 'extra' ? EXTRAS[val].price : 0;
  if (price && !owns(p, val)){
    const name = ({clothes: CLOTHES, hat: HATS, pet: PETS, extra: EXTRAS}[key][val]).name;
    if (p.coins < price) return toast(`${name} costs ${price} coins. Play levels to earn more!`);
    modal(`<div style="display:flex;flex-direction:column;align-items:center;gap:14px">Buy ${name} for<div style="display:flex;align-items:center;gap:8px;font-family:Pix;font-size:22px">${coinS(4)}${price}</div><div style="display:flex;gap:14px"><div class="btn grey" data-act="close">No thanks</div><div class="btn green" data-act="buy:${key}:${val}:${price}">Yes, buy!</div></div></div>`);
    return;
  }
  p.look[key] = val; save(); explorerScreen();
};
ACT.buy = (key, val, price) => { const p = me(); addCoins(p, -price); p.owned.push(val); p.look[key] = val; save(); closeModal(); explorerScreen(); popText('Yours now!', 200); };

/* ---------- Planet Plus map ---------- */
function pagesFor(p){ const pages = CUR_PL === 'chinese' ? 5 : 10; return Array.from({length: pages}, (_, k) => Array.from({length: 10}, (_, i) => String(10 * k + 1 + i))); }
function prevId(p, id){ const all = pagesFor(p).flat(); const i = all.indexOf(id); return i > 0 ? all[i - 1] : null; }
function isOpen(p, id){
  if (p.unlockAll) return true;
  if (p.open && (p.open[CUR_PL] || 0) >= +id) return true;
  const prev = prevId(p, id); if (!prev) return true;
  if (starsOf(p, CUR_PL, prev) > 0) return true;
  if ((p.tries[prev] || 0) >= 3) return true; // stuck 3 times: let them move on
  return false;
}
function nextLevel(p){ const all = pagesFor(p).flat(); const from = 0;
  const fresh = id => isOpen(p, id) && !starsOf(p, CUR_PL, id);
  return all.slice(from).find(fresh) || all.find(fresh) || all[all.length - 1]; }
function currentPage(p){ const nl = nextLevel(p); return Math.max(0, pagesFor(p).findIndex(pg => pg.includes(nl))); }
let CUR_PL = 'plus', MAPPAGE = null; const MAPPAGES = {};
ACT.page = d => { MAPPAGES[CUR_PL] = Math.max(0, Math.min(pagesFor(me()).length - 1, MAPPAGE + (+d))); mapScreen(true); };
const NODE_POS = [[70, 452], [170, 372], [282, 426], [384, 334], [488, 396], [590, 304], [694, 368], [790, 282], [858, 186], [706, 140]];
function mapScreen(keepPage){
  const p = me(); const pages = pagesFor(p);
  MAPPAGE = MAPPAGES[CUR_PL]; if (!keepPage || MAPPAGE == null || MAPPAGE >= pages.length) MAPPAGE = currentPage(p); MAPPAGES[CUR_PL] = MAPPAGE;
  const ids = pages[MAPPAGE];
  const first = ids[0], last = ids[ids.length - 1];
  const label = CUR_PL === 'chinese' ? `第 ${first} 至 ${last} 关` : `Levels ${first} to ${last}`;
  const nextUp = nextLevel(p);
  let trail = '';
  for (let i = 0; i < NODE_POS.length - 1; i++){ const [x0, y0] = NODE_POS[i], [x1, y1] = NODE_POS[i + 1]; const steps = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 22);
    for (let s = 1; s < steps; s++) trail += `<div class="trail" style="left:${x0 + 28 + (x1 - x0) * s / steps}px;top:${y0 + 28 + (y1 - y0) * s / steps}px"></div>`; }
  const nodes = ids.map((id, i) => {
    const [x, y] = NODE_POS[i]; const open = isOpen(p, id), st = starsOf(p, CUR_PL, id), boss = PLANETS[CUR_PL].type(id) === 'boss', now = id === nextUp;
    const bg = !open ? '#5a5478' : st ? '#20b070' : now ? 'linear-gradient(#ffe66d,#ff9a3c)' : '#3f7bff';
    const num = id[0] === 'L' ? id.slice(1) : id;
    return `<div class="node ${boss ? 'boss' : ''} ${now ? 'now' : ''}" style="left:${x - (boss ? 10 : 0)}px;top:${y - (boss ? 10 : 0)}px;background:${bg};${open ? '' : 'color:#b8b2d8'}" data-act="${open ? 'lvl:' + id : 'locked'}">
      ${boss ? `<div style="position:absolute;top:-34px">${sprite('crown', 4)}</div>` : ''}${num}
      ${st ? `<div class="st">${[1, 2, 3].map(k => sprite('star', 1.7, k <= st ? {} : {y: '#5a5478'})).join('')}</div>` : ''}
      ${open ? '' : `<div class="lk">${sprite('lock', 1.6)}</div>`}
      ${now ? `<div style="position:absolute;bottom:58px;left:6px">${avatarSvg(p.look, 2)}</div>` : ''}</div>`;
  }).join('');
  const allDone50 = starsOf(p, CUR_PL, '50') > 0 || p.unlockAll; const PLN = PLANETS[CUR_PL];
  show('map', `
  ${ph(() => planetCanvas(60, PLN.cols, 6, {ring: PLN.ring}), 'position:absolute;left:300px;top:70px;opacity:.2')}
  <div class="top">${back(/^b(word|num|logic)$/.test(CUR_PL) ? 'go:brainy' : 'home')}<div><div class="title" style="font-size:18px">${PLN.name}</div><div class="sub" style="margin-top:6px">${label}</div></div><div style="flex:1"></div><div class="pill">${starS()}${totalStars(p)}</div><div class="pill">${coinS()}${p.coins}</div></div>
  ${trail}${nodes}
  <div style="position:absolute;left:20px;bottom:18px;display:flex;gap:12px;align-items:center;z-index:5">
   <div class="round blue ${MAPPAGE ? '' : 'off'}" data-act="${MAPPAGE ? 'page:-1' : 'none'}">‹</div>
   <div style="font-family:Pix;font-size:12px">${MAPPAGE + 1} / ${pages.length}</div>
   <div class="round blue ${MAPPAGE < pages.length - 1 ? '' : 'off'}" data-act="${MAPPAGE < pages.length - 1 ? 'page:1' : 'none'}">›</div>
  </div>
  ${MAPPAGE === pages.length - 1 ? `<div class="btn ${allDone50 ? 'gold' : 'grey'} small" style="position:absolute;right:20px;bottom:20px;z-index:5" data-act="${allDone50 ? 'lvl:endless' : 'endlesslocked'}">${allDone50 ? 'Endless mode' : 'Endless mode opens after level 50'}</div>` : ''}`, 11 + MAPPAGE);
}
ACT.locked = () => toast('Finish the level before this one to open it!');
ACT.endlesslocked = () => toast('Beat level 50 to open Endless mode!');
ACT.map = () => mapScreen(true);
ACT.none = () => {};
