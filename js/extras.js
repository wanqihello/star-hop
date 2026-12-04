"use strict";
/* Part 3: Draw, Trip Diary, Gift Rocket and the Family Star Jar */

/* ---------- pixel drawing pad (used by Draw and the diary doodle) ---------- */
const PAPER = '#fffaf0';
const INKS = ['#2a1440', '#ff4f6d', '#ff9a3c', '#ffd23f', '#7cf29a', '#20b070', '#3fb6ff', '#3f7bff', '#b57bff', '#ff8fd0', '#a8683a', '#ffffff'];
const PADS = {};
function padHtml2(id, w, h, scale){ return `<canvas id="${id}" class="pixpad" width="${w}" height="${h}" style="width:${w * scale}px;height:${h * scale}px"></canvas>`; }
function padMount(id, img, onchange){
  const cv = stage.querySelector('#' + id); if (!cv) return null;
  const w = cv.width, h = cv.height, x = cv.getContext('2d', {willReadFrequently: true});
  x.fillStyle = PAPER; x.fillRect(0, 0, w, h);
  const st = PADS[id] = {cv, x, w, h, col: INKS[0], size: id === 'dpad' ? 2 : 3, tool: 'pen', undo: [], marks: false, onchange};
  if (img){ const im = new Image(); im.onload = () => { x.drawImage(im, 0, 0, w, h); st.marks = true; }; im.src = img; }
  let last = null;
  const cell = e => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * w), Math.floor((e.clientY - r.top) / r.height * h)]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
    padSnap(st); const c = cell(e);
    if (st.tool === 'fill'){ flood(st, c[0], c[1]); last = null; padDone(st); return; }
    dab(st, c[0], c[1]); last = c; });
  cv.addEventListener('pointermove', e => { if (!last) return; e.preventDefault(); const c = cell(e); lineCells(last, c, (a, b) => dab(st, a, b)); last = c; });
  const end = () => { if (last){ last = null; padDone(st); } };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', end);
  return st;
}
function padSnap(st){ st.undo.push(st.x.getImageData(0, 0, st.w, st.h)); if (st.undo.length > 25) st.undo.shift(); }
function padDone(st){ st.marks = true; if (st.onchange) st.onchange(st); }
function dab(st, cx, cy){ const s = st.tool === 'rub' ? st.size + 2 : st.size; st.x.fillStyle = st.tool === 'rub' ? PAPER : st.col; st.x.fillRect(cx - Math.floor(s / 2), cy - Math.floor(s / 2), s, s); }
function lineCells([x0, y0], [x1, y1], f){ const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let err = dx + dy;
  for (let i = 0; i < 2000; i++){ f(x0, y0); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy){ err += dy; x0 += sx; } if (e2 <= dx){ err += dx; y0 += sy; } } }
function flood(st, sx, sy){
  if (sx < 0 || sy < 0 || sx >= st.w || sy >= st.h) return;
  const im = st.x.getImageData(0, 0, st.w, st.h), d = im.data, W = st.w; const at = (x, y) => (y * W + x) * 4;
  const t = d.slice(at(sx, sy), at(sx, sy) + 4); const hex = st.tool === 'fill' ? st.col : PAPER;
  const n = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  if (t[0] === n[0] && t[1] === n[1] && t[2] === n[2]) return;
  const same = i => d[i] === t[0] && d[i + 1] === t[1] && d[i + 2] === t[2];
  const q = [[sx, sy]];
  while (q.length){ const [x, y] = q.pop(); const i = at(x, y); if (x < 0 || y < 0 || x >= W || y >= st.h || !same(i)) continue;
    d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255; q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  st.x.putImageData(im, 0, 0);
}
ACT.ink = (id, i) => { const st = PADS[id]; st.col = INKS[+i]; if (st.tool === 'rub') st.tool = 'pen'; padTools(id); };
ACT.tool = (id, t) => { const st = PADS[id]; st.tool = st.tool === t ? 'pen' : t; padTools(id); };
ACT.bsize = (id, n) => { const st = PADS[id]; st.size = +n; if (st.tool === 'fill') st.tool = 'pen'; padTools(id); };
ACT.undo = id => { const st = PADS[id]; const u = st.undo.pop(); if (u){ st.x.putImageData(u, 0, 0); padDone(st); } };
ACT.wipe = id => { const st = PADS[id]; padSnap(st); st.x.fillStyle = PAPER; st.x.fillRect(0, 0, st.w, st.h); st.marks = false; if (st.onchange) st.onchange(st); toast('Cleared! Tap Undo to bring it back.', 1500); };
function padTools(id){ const st = PADS[id]; if (!st) return;
  stage.querySelectorAll(`[data-pad="${id}"]`).forEach(el => { const [k, v] = el.dataset.k.split('='); el.classList.toggle('on', k === 'ink' ? st.tool !== 'rub' && st.col === INKS[+v] : k === 'tool' ? st.tool === v : k === 'size' ? st.size === +v && st.tool !== 'fill' : false); }); }
function toolsHtml(id, inks, cols){
  return `<div class="tools" style="grid-template-columns:repeat(${cols},1fr)">${inks.map(i => `<div class="ink" data-pad="${id}" data-k="ink=${i}" data-act="ink:${id}:${i}" style="background:${INKS[i]}"></div>`).join('')}</div>`;
}
function bigTools(id, sizes){
  return `<div class="tools" style="grid-template-columns:repeat(2,1fr)">
    ${sizes.map(n => `<div class="tl2" data-pad="${id}" data-k="size=${n}" data-act="bsize:${id}:${n}"><i style="width:${4 + n * 3}px;height:${4 + n * 3}px"></i></div>`).join('')}
    <div class="tl2" data-pad="${id}" data-k="tool=fill" data-act="tool:${id}:fill">${isprite('bucket', 2.8)}<span>Fill</span></div>
    <div class="tl2" data-pad="${id}" data-k="tool=rub" data-act="tool:${id}:rub">${isprite('rubber', 2.8)}<span>Rubber</span></div>
    <div class="tl2" data-act="undo:${id}"><b>↶</b><span>Undo</span></div>
    <div class="tl2" data-act="wipe:${id}"><b>✕</b><span>Clear</span></div></div>`;
}

/* ---------- Draw ---------- */
const PROMPTS = ['What did the astronaut see?', 'Draw your pet in space', 'Design a new planet', 'Draw what you ate today', 'Draw your family on the plane', 'Invent a new rocket', 'Draw anything you like!'];
let DRAW = {prompt: 0, gid: null, img: null};
ACT.draw = () => drawScreen();
function drawScreen(){
  const p = me();
  show('draw', `<div class="top">${back('home')}<div class="title" style="font-size:22px">DRAW</div><div style="flex:1"></div>
     <div class="btn small green" data-act="dsave">Save</div><div class="btn small purple" data-act="gallery:0">My gallery (${p.gallery.length})</div></div>
   <div class="card dark" style="position:absolute;left:20px;top:86px;width:236px;padding:12px;display:flex;flex-direction:column;gap:7px">
     <div style="font-weight:700;color:#ffe66d;font-size:17px">Pick something to draw</div>
     ${PROMPTS.map((t, i) => `<div class="prm ${DRAW.prompt === i ? 'on' : ''}" data-act="prm:${i}">${t}</div>`).join('')}
     <div class="btn small grey" data-act="dnew" style="margin-top:4px">New page</div></div>
   <div class="paperc" style="left:270px;top:86px;width:568px">
     <div style="font-weight:700;color:#ff4f6d;font-size:20px;padding:4px 4px 8px">${PROMPTS[DRAW.prompt]}</div>${padHtml2('dpad', 140, 100, 3.8)}</div>
   <div style="position:absolute;left:852px;top:86px;width:96px;display:flex;flex-direction:column;gap:10px">${toolsHtml('dpad', INKS.map((_, i) => i), 2)}${bigTools('dpad', [1, 2, 4])}</div>`, 12);
  padMount('dpad', DRAW.img, st => { DRAW.img = st.cv.toDataURL(); DRAW.dirty = true; }); padTools('dpad');
}
ACT.prm = i => { DRAW.prompt = +i; drawScreen(); };
ACT.dnew = () => { DRAW = {prompt: DRAW.prompt, gid: null, img: null}; drawScreen(); };
ACT.dsave = () => {
  const p = me(), st = PADS.dpad; if (!st || !st.marks) return toast('Draw something first!');
  const img = st.cv.toDataURL(); let msg = 'Saved to your gallery!';
  const old = DRAW.gid && p.gallery.find(g => g.id === DRAW.gid);
  if (old){ old.img = img; old.at = Date.now(); }
  else { DRAW.gid = uid(); p.gallery.unshift({id: DRAW.gid, prompt: PROMPTS[DRAW.prompt], img, at: Date.now()});
    if (p.gallery.length > 60){ const gone = p.gallery.pop(); p.gone.push(gone.id); }
    if (!p.paid.includes('draw:' + todayStr())){ p.paid.push('draw:' + todayStr()); addCoins(p, 10); msg += ` +10 ${coinS(2.4)}`; } }
  DRAW.dirty = false; save(); drawScreen(); popText(pick(PRAISE), 300); toast(msg, 1800);
};
let GPAGE = 0;
ACT.gallery = pg => { GPAGE = +pg || 0; galleryScreen(); };
function galleryScreen(){
  const p = me(), per = 8, n = p.gallery.length, pages = Math.max(1, Math.ceil(n / per)); GPAGE = Math.min(GPAGE, pages - 1);
  const items = p.gallery.slice(GPAGE * per, GPAGE * per + per);
  show('gallery', `<div class="top">${back('draw')}<div class="title" style="font-size:22px">MY GALLERY</div></div>
   ${n ? `<div style="position:absolute;left:40px;top:92px;display:grid;grid-template-columns:repeat(4,206px);gap:18px">${items.map(g => `<div class="gthumb" data-act="gview:${g.id}"><img src="${g.img}"><span>${g.prompt}</span></div>`).join('')}</div>`
       : `<div class="center" style="top:250px;font-size:26px;font-weight:700">No drawings yet. Draw something and tap Save!</div>`}
   ${pages > 1 ? `<div style="position:absolute;bottom:20px;left:0;right:0;display:flex;justify-content:center;gap:20px;align-items:center">
     <div class="round blue" data-act="gallery:${Math.max(0, GPAGE - 1)}">‹</div><b style="font-size:20px">${GPAGE + 1} / ${pages}</b><div class="round blue" data-act="gallery:${Math.min(pages - 1, GPAGE + 1)}">›</div></div>` : ''}`, 14);
}
let GDEL = null;
ACT.gview = id => { const g = me().gallery.find(x => x.id === id); if (!g) return; GDEL = null;
  modal(`<div style="display:flex;flex-direction:column;align-items:center;gap:12px"><div style="font-weight:700;font-size:22px;color:#ff4f6d">${g.prompt}</div>
    <img src="${g.img}" style="width:560px;height:400px;image-rendering:pixelated;border-radius:12px;border:4px solid #2a1440">
    <div style="display:flex;gap:12px"><div class="btn grey small" data-act="close">Close</div><div class="btn blue small" data-act="gedit:${id}">Keep drawing</div><div class="btn small" data-act="gdel:${id}">Delete</div></div></div>`); };
ACT.gedit = id => { const g = me().gallery.find(x => x.id === id); closeModal(); const pi = PROMPTS.indexOf(g.prompt); DRAW = {prompt: pi < 0 ? 6 : pi, gid: id, img: g.img}; drawScreen(); };
ACT.gdel = id => { if (GDEL !== id){ GDEL = id; return toast('Tap Delete again to throw this drawing away.', 1800); }
  const p = me(); p.gallery = p.gallery.filter(x => x.id !== id); p.gone.push(id); if (DRAW.gid === id) DRAW.gid = null; save(); closeModal(); galleryScreen(); };

/* ---------- Trip Diary ---------- */
const FEELS = ['happy', 'ok', 'meh', 'sad', 'angry'];
const faceSvg = (i, px) => msprite(FEELS[i], px);
let DTAB = null;
const niceDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'}); };
ACT.diary = () => { const p = me(); const t = p.diary.days.find(d => d.date === todayStr()); DTAB = t ? t.id : (p.diary.days.length ? p.diary.days[p.diary.days.length - 1].id : 'trip'); diaryScreen(); };
function diaryScreen(){
  const p = me(), D = p.diary; const day = D.days.find(d => d.id === DTAB); if (!day) DTAB = 'trip';
  const paidToday = p.paid.includes('diary:' + todayStr());
  const tabs = `<div class="dtabs"><div class="dtab ${DTAB === 'trip' ? 'on' : ''}" data-act="dtab:trip">Trip</div>${D.days.map((d, i) => `<div class="dtab ${DTAB === d.id ? 'on' : ''}" data-act="dtab:${d.id}">Day ${i + 1}</div>`).join('')}<div class="dtab add" data-act="dadd">+ Day</div></div>`;
  let page;
  if (!day){ const T = D.trip;
    page = `<div class="dh">My trip</div>
     <div class="dcol"><div class="dl">Where are we going?</div><input class="din" data-f="trip.where" value="${esc(T.where)}" maxlength="60" placeholder="Tap to write">
      <div class="dl">Who is coming?</div><input class="din" data-f="trip.who" value="${esc(T.who)}" maxlength="80" placeholder="Tap to write">
      <div class="dl">What I am most excited about</div><textarea class="din" data-f="trip.excited" rows="2" maxlength="140" placeholder="Tap to write">${esc(T.excited)}</textarea></div>`;
  } else {
    page = `<div class="dh">Day ${D.days.indexOf(day) + 1}: ${niceDate(day.date)}</div>
     <div class="dcol"><div class="dl">What I did</div><textarea class="din" data-f="did" rows="2" maxlength="160" placeholder="Tap to write">${esc(day.did)}</textarea>
      <div class="dl">What I ate</div><input class="din" data-f="ate" value="${esc(day.ate)}" maxlength="80" placeholder="Tap to write">
      <div class="dl">How I feel</div><div style="display:flex;gap:10px">${FEELS.map((f, i) => `<div class="feel ${day.feel === i ? 'on' : ''}" data-act="dfeel:${i}">${faceSvg(i, 4)}</div>`).join('')}</div>
      <div class="dl">Rating of the day</div><div style="display:flex;gap:6px">${[1, 2, 3, 4, 5].map(n => `<div data-act="drate:${n}" style="opacity:${(day.rate || 0) >= n ? 1 : .28}">${starS(4)}</div>`).join('')}</div></div>`;
  }
  show('diary', `<div class="top">${back('home')}<div class="title" style="font-size:22px">MY TRIP DIARY</div><div style="flex:1"></div>
     <div class="pill" style="font-family:Fredoka;font-size:17px;font-weight:700">${paidToday ? `${starS(2.4)} Today's page is done!` : `+20 ${coinS(2.4)} for today's page`}</div></div>
   ${tabs}
   <div class="dpage">${page}
     <div class="dl" style="position:absolute;left:478px;top:20px">${day ? 'Doodle' : 'Draw where we are going'}</div>
     <div class="doodle">${padHtml2('ddl', 80, 64, 4)}${toolsHtml('ddl', [0, 1, 3, 4, 6, 8, 9, 10], 8)}
       <div style="display:flex;gap:8px;justify-content:center"><div class="btn small grey" data-act="undo:ddl">Undo</div><div class="btn small grey" data-act="tool:ddl:rub" data-pad="ddl" data-k="tool=rub">Rubber</div><div class="btn small grey" data-act="wipe:ddl">Clear</div></div></div>
     ${day && dayEmpty(day) && D.days.length && day === D.days[D.days.length - 1] ? `<div class="btn small grey" data-act="ddel" style="position:absolute;left:28px;bottom:16px">Remove this empty page</div>` : ''}
   </div>`, 15);
  const target = day || D.trip;
  padMount('ddl', target.doodle, st => { target.doodle = st.marks ? st.cv.toDataURL() : null; diaryChanged(target); });
  PADS.ddl.size = 2; padTools('ddl');
  stage.querySelectorAll('.din').forEach(el => el.addEventListener('input', () => { const f = el.dataset.f; if (f.startsWith('trip.')) D.trip[f.slice(5)] = el.value; else day[f] = el.value; diaryChanged(target, true); }));
}
const esc = s => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const dayEmpty = d => !d.did && !d.ate && d.feel == null && !d.rate && !d.doodle;
let DSAVE = null;
function diaryChanged(target, typing){
  target.updated = Date.now(); const p = me();
  if (!dayEmpty(target)) stage.querySelectorAll('[data-act="ddel"]').forEach(el => el.remove());
  clearTimeout(DSAVE); DSAVE = setTimeout(save, typing ? 800 : 50);
  const day = p.diary.days.find(d => d === target);
  if (day && day.date === todayStr() && !p.paid.includes('diary:' + todayStr()) && day.feel != null && (day.did || day.ate || day.doodle)){
    p.paid.push('diary:' + todayStr()); addCoins(p, 20); save(); popText(`+20 ${coinS(3)} for today's page!`, 300);
    const pill = stage.querySelector('.top .pill'); if (pill) pill.innerHTML = `${starS(2.4)} Today's page is done!`;
  }
}
ACT.dtab = id => { DTAB = id; diaryScreen(); };
ACT.dadd = () => { const p = me(), D = p.diary; let date = todayStr();
  if (D.days.some(d => d.date === date)){ const last = D.days[D.days.length - 1].date.split('-').map(Number); const n = new Date(last[0], last[1] - 1, last[2] + 1); date = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; }
  const d = {id: uid(), date, did: '', ate: '', feel: null, rate: 0, doodle: null, updated: Date.now()}; D.days.push(d); D.days.sort((a, b) => a.date < b.date ? -1 : 1); DTAB = d.id; save(); diaryScreen(); };
ACT.ddel = () => { const p = me(), D = p.diary; const d = D.days.find(x => x.id === DTAB); if (!d || !dayEmpty(d)) return; D.days = D.days.filter(x => x !== d); p.gone.push(d.id); DTAB = D.days.length ? D.days[D.days.length - 1].id : 'trip'; save(); diaryScreen(); };
ACT.dfeel = i => { const d = me().diary.days.find(x => x.id === DTAB); d.feel = +i; diaryChanged(d); stage.querySelectorAll('.feel').forEach((el, j) => el.classList.toggle('on', j === +i)); };
ACT.drate = n => { const d = me().diary.days.find(x => x.id === DTAB); d.rate = +n; diaryChanged(d); stage.querySelectorAll('[data-act^="drate"]').forEach((el, j) => el.style.opacity = j < n ? 1 : .28); };

/* ---------- Gift Rocket + Family Star Jar ---------- */
const GIFTS = {treat: ['Pet treat', 'carrot', 'a pet treat'], bow: ['Bow', 'bow', 'a bow'], sticker: ['Sticker', 'star', 'a star sticker'], snack: ['Snack', 'donut', 'a doughnut'], cake: ['Cupcake', 'cupcake', 'a cupcake'], ball: ['Ball', 'ball', 'a ball']};
const GIFT_COST = 5;
const JAR = [[500, 'stardragon'], [1200, 'unicorn']];
const KIDS3 = ['JS', 'JY', 'JE'];
const jarStars = () => KIDS3.reduce((a, k) => a + totalStars(DB.profiles[k]), 0);
const unread = p => (p.mailbox || []).filter(m => !m.opened).length;
let GIFT = {to: null, g: 'sticker'};
ACT.gifts = () => { jarCheck(); giftScreen(); };
function giftScreen(){
  const p = me(); const others = ORDER.filter(k => k !== p.id); if (!GIFT.to || GIFT.to === p.id) GIFT.to = others[0];
  const to = DB.profiles[GIFT.to]; const g = GIFTS[GIFT.g];
  const mail = p.mailbox.slice().sort((a, b) => (a.opened - b.opened) || (b.at - a.at)).slice(0, 2);
  const total = jarStars(); const next = JAR[Math.min(DB.jar, JAR.length - 1)]; const full = DB.jar >= JAR.length;
  const prize = full ? JAR[JAR.length - 1][1] : next[1];
  show('gifts', `<div class="top">${back('home')}<div class="title" style="font-size:22px">GIFT ROCKET</div><div style="flex:1"></div><div class="pill">${coinS()}${p.coins}</div></div>
   <div class="card dark" style="position:absolute;left:24px;top:84px;width:420px;height:300px;padding:12px 14px">
     <div style="font-weight:700;font-size:19px">1. Who is it for?</div>
     <div style="display:flex;gap:8px;margin:8px 0 12px">${others.map(k => { const o = DB.profiles[k]; return `<div class="who ${GIFT.to === k ? 'on' : ''}" data-act="gto:${k}">${headSvg(o.look, 50)}<b>${o.name}</b></div>`; }).join('')}</div>
     <div style="font-weight:700;font-size:19px">2. Pick a gift <span style="font-size:15px;color:#ffe66d">(${GIFT_COST} coins)</span></div>
     <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:7px;margin-top:8px">${Object.entries(GIFTS).map(([k, [n, sp]]) => `<div class="gpick ${GIFT.g === k ? 'on' : ''}" data-act="gpk:${k}">${isprite(sp, 3.4)}<span>${n}</span></div>`).join('')}</div></div>
   <div style="position:absolute;left:470px;top:84px;width:470px;height:300px;display:flex;flex-direction:column;align-items:center;gap:12px">
     <div id="gbox" style="filter:drop-shadow(0 0 24px #ff4fc0);margin-top:6px">${isprite('gift', 11)}</div>
     <div class="gnote">To ${to.name}, love from ${p.name} ♥<br><span style="font-size:15px;color:#8a7ab8">${g[2]}</span></div>
     <div class="btn green" data-act="gsend">Send</div></div>
   <div class="card dark" style="position:absolute;left:24px;top:400px;width:420px;height:180px;padding:12px 14px" data-act="mail">
     <div style="font-weight:700;font-size:19px;margin-bottom:6px">My mailbox ${unread(p) ? `<span class="badge" style="position:static;display:inline-flex">${unread(p)}</span>` : ''}</div>
     ${mail.length ? mail.map(m => `<div class="mrow">${isprite(m.kind === 'gift' ? (m.opened ? GIFTS[m.gift][1] : 'gift') : m.kind === 'jar' ? 'star' : 'heart', 3)}<div><b>${mailTitle(m)}</b><br><span style="color:#ffe66d">${m.opened ? (m.kind === 'gift' && !m.thanked ? 'Tap to say thank you' : 'Opened') : 'Tap to open'}</span></div></div>`).join('')
       : '<div style="opacity:.75;font-size:17px">No post yet. Gifts from your family will land here!</div>'}</div>
   <div class="card dark" style="position:absolute;left:470px;top:400px;width:466px;height:180px;padding:12px 16px">
     <div style="display:flex;align-items:center"><div style="font-weight:700;font-size:20px;flex:1">Family Star Jar</div>
       <div style="display:flex;align-items:flex-end;gap:2px;filter:drop-shadow(0 0 6px #ffd23f)">${full || DB.jar > JAR.indexOf(next) ? petSvg(prize, 3.4) : petSvg(prize, 3.4).replace(/fill="#[0-9a-fA-F]{3,8}"/g, 'fill="#1d1238"')}<b style="font-family:Pix;color:#ffe66d;font-size:20px">${full ? '' : '?'}</b></div></div>
     <div style="font-size:15px;line-height:1.35;margin:4px 0 8px;color:#e6e0ff">${full ? 'The jar is full! Everyone has the Star Dragon and the Rainbow Unicorn. Well done, team!' : 'Every star JS, JY and JE earn goes in the jar. When it is full, every child gets the same rare pet. What could it be?'}</div>
     <div class="jarbar"><i style="width:${Math.min(100, 100 * total / (full ? total || 1 : next[0]))}%"></i></div>
     <div style="display:flex;justify-content:space-between;font-weight:700;font-size:16px;margin-top:6px"><span>${full ? total : `${total} / ${next[0]}`} stars</span><span style="color:#ffe66d">Prize: a rare pet for everyone</span></div></div>`, 16);
}
function mailTitle(m){ const f = DB.profiles[m.from]; const n = f ? f.name : 'Family';
  if (m.kind === 'gift') return m.opened ? `From ${n}: ${GIFTS[m.gift][2]}!` : `A present from ${n}!`;
  if (m.kind === 'thanks') return `${n} says thank you for ${GIFTS[m.gift] ? GIFTS[m.gift][2] : 'the gift'}!`;
  return `The Star Jar is full: ${PETS[m.gift].name}!`; }
ACT.gto = k => { GIFT.to = k; giftScreen(); };
ACT.gpk = k => { GIFT.g = k; giftScreen(); };
ACT.gsend = () => {
  const p = me(); if (p.coins < GIFT_COST) return toast(`A gift costs ${GIFT_COST} coins. Play a level to earn some!`);
  addCoins(p, -GIFT_COST); const to = DB.profiles[GIFT.to];
  to.mailbox.push({id: uid(), kind: 'gift', from: p.id, gift: GIFT.g, at: Date.now(), opened: false, thanked: false}); save();
  const box = stage.querySelector('#gbox'); if (box) box.classList.add('fly');
  setTimeout(() => { giftScreen(); popText(`Sent to ${to.name}!`, 300); }, 900);
};
ACT.mail = () => { const p = me(); if (!p.mailbox.length) return;
  const list = p.mailbox.slice().sort((a, b) => (a.opened - b.opened) || (b.at - a.at)).slice(0, 6);
  modal(`<div style="width:560px;display:flex;flex-direction:column;gap:10px"><div style="font-weight:700;font-size:24px">My mailbox</div>
    ${list.map(m => `<div class="mrow big" data-act="mopen:${m.id}">${isprite(m.kind === 'gift' ? (m.opened ? GIFTS[m.gift][1] : 'gift') : m.kind === 'jar' ? 'star' : 'heart', 3.4)}<div style="flex:1"><b>${mailTitle(m)}</b></div>${m.opened ? (m.kind === 'gift' && !m.thanked ? '<span class="btn small green">Say thank you</span>' : '') : '<span class="btn small">Open</span>'}</div>`).join('')}
    <div class="btn grey small" data-act="close" style="align-self:center">Close</div></div>`); };
ACT.mopen = id => { const p = me(); const m = p.mailbox.find(x => x.id === id); if (!m) return;
  if (!m.opened){ m.opened = true; save(); closeModal();
    const art = m.kind === 'gift' ? isprite(GIFTS[m.gift][1], 9) : m.kind === 'jar' ? petSvg(m.gift, 7) : isprite('heart', 8);
    modal(`<div style="display:flex;flex-direction:column;align-items:center;gap:14px;width:440px;text-align:center"><div class="wiggle">${art}</div><div style="font-weight:700;font-size:24px">${mailTitle(m)}</div>
      <div style="display:flex;gap:12px">${m.kind === 'gift' ? `<div class="btn green" data-act="mthank:${m.id}">Say thank you</div>` : ''}${m.kind === 'jar' ? `<div class="btn blue" data-act="me">Try it on</div>` : ''}<div class="btn grey" data-act="mclose">Close</div></div></div>`);
    return; }
  if (m.kind === 'gift' && !m.thanked) ACT.mthank(id); };
ACT.mthank = id => { const p = me(); const m = p.mailbox.find(x => x.id === id); if (!m || m.thanked) return closeModal();
  m.thanked = true; const f = DB.profiles[m.from]; if (f) f.mailbox.push({id: uid(), kind: 'thanks', from: p.id, gift: m.gift, at: Date.now(), opened: false});
  save(); closeModal(); giftScreen(); popText(`Thank you sent to ${f ? f.name : ''}!`, 300); };
ACT.mclose = () => { closeModal(); if (SCREEN === 'gifts') giftScreen(); };
/* When the family fills the jar, every child gets the rare pet (and it lands in their mailbox). */
function jarCheck(){
  let changed = false;
  while (DB.jar < JAR.length && jarStars() >= JAR[DB.jar][0]){
    const pet = JAR[DB.jar][1];
    for (const k of KIDS3){ const c = DB.profiles[k]; if (!c.owned.includes(pet)) c.owned.push(pet); c.mailbox.push({id: 'jar-' + pet + '-' + k, kind: 'jar', from: 'jar', gift: pet, at: Date.now(), opened: false}); touch(k); }
    DB.jar++; changed = true;
  }
  if (changed) save();
  return changed;
}

ACT.shop = () => { EXTAB = 'clothes'; explorerScreen(); };
