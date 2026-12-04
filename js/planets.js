"use strict";
/* Every planet plugs into the same map and level engine.
   type(id): level layout for display level id ('1'..'50'). q(key): one question for content key (see contentKey). */

const PLANETS = {};
PLANETS.plus = {name: 'PLANET PLUS', cols: ['#ffe9a8', '#ff9a3c', '#c2410c'], ring: '#ffd0f0', type: id => levelType(id), q: key => makeQ(key), tiles: key => makeTiles(key)};

/* ---------- pixel clock ---------- */
const D35 = {'0':["###","#.#","#.#","#.#","###"],'1':[".#.","##.",".#.",".#.","###"],'2':["##.","..#",".#.","#..","###"],'3':["##.","..#",".#.","..#","##."],'4':["#.#","#.#","###","..#","..#"],'5':["###","#..","##.","..#","##."],'6':["###","#..","###","#.#","###"],'7':["###","..#",".#.",".#.",".#."],'8':["###","#.#","###","#.#","###"],'9':["###","#.#","###","..#","###"]};
function clockCanvas(h, m, scale = 4, frame = '#b57bff'){
  const S = 72, c = S / 2, p = new PB(S, S);
  p.circ(c, c, 35.5, K); p.circ(c, c, 34, frame); p.circ(c, c, 31.5, K); p.circ(c, c, 30.5, '#fffaf0');
  for (let t = 0; t < 60; t++){ const a = t / 60 * Math.PI * 2; const r = t % 5 ? 29 : 28.5; p.set(c + Math.sin(a) * r - .5, c - Math.cos(a) * r - .5, t % 5 ? '#d9d0f5' : '#8a7ab8'); }
  for (let n = 1; n <= 12; n++){
    const a = n / 12 * Math.PI * 2, r = 22.6; const s = String(n); const w = s.length * 4 - 1;
    const x0 = Math.round(c + Math.sin(a) * r - w / 2), y0 = Math.round(c - Math.cos(a) * r - 2.5);
    [...s].forEach((d, i) => D35[d].forEach((row, j) => { for (let k = 0; k < 3; k++) if (row[k] === '#') p.set(x0 + i * 4 + k, y0 + j, '#2a1440'); }));
  }
  const ma = m / 60 * Math.PI * 2, ha = ((h % 12) + m / 60) / 12 * Math.PI * 2;
  p.line(c, c, c + Math.sin(ha) * 13, c - Math.cos(ha) * 13, 3, '#3f7bff');
  p.line(c, c, c + Math.sin(ma) * 20, c - Math.cos(ma) * 20, 2, '#ff4f9a');
  p.circ(c, c, 2.2, K); p.circ(c, c, 1, '#ffd23f');
  return p.canvas(scale);
}
const clockPh = (h, m, scale, frame) => ph(() => clockCanvas(h, m, scale, frame));
const digital = (h, m) => `<span class="lcd">${h}:${String(m).padStart(2, '0')}</span>`;
const NUMW = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
function timeWords(h, m){
  const hh = ((h - 1) % 12) + 1, next = (hh % 12) + 1;
  if (m === 0) return `${hh} o'clock`;
  if (m === 30) return `half past ${hh}`;
  if (m === 15) return `quarter past ${hh}`;
  if (m === 45) return `quarter to ${next}`;
  if (m < 30) return `${m} past ${hh}`;
  return `${60 - m} to ${next}`;
}
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function randTime(step){ return [rnd(1, 12), step >= 60 ? 0 : step * rnd(0, 60 / step - 1)]; }
function timeChoices(h, m, step, n = 3){
  const key = (a, b) => a + ':' + b; const s = new Map([[key(h, m), [h, m]]]);
  const cands = shuffle([[h, (m + step) % 60], [h, (m + 60 - step) % 60], [(h % 12) + 1, m], [h === 1 ? 12 : h - 1, m], [m / 5 || 12, h * 5 % 60], [h, (m + 30) % 60]]);
  for (const [a, b] of cands){ if (s.size >= n) break; if (a >= 1 && a <= 12 && (step >= 60 ? b === 0 : b % step === 0) && !s.has(key(a, b))) s.set(key(a, b), [a, b]); }
  while (s.size < n){ const [a, b] = randTime(step); s.set(key(a, b), [a, b]); }
  return shuffle([...s.values()]);
}
function qReadClock(step, n = 3){
  const [h, m] = randTime(step); const ch = timeChoices(h, m, step, n);
  return {t: 'What time is it?', pic: clockPh(h, m, 2.4), a: timeWords(h, m), ch: ch.map(([a, b]) => timeWords(a, b)), mcq: true,
    h: ['The short blue hand shows the hour. The long pink hand shows the minutes.', m === 0 ? `The long hand points to 12, so it's something o'clock.` : `Count the minutes in 5s round from 12 to the long hand.`, `The short hand is near ${((h - 1) % 12) + 1}.`]};
}
function qPickClock(step){
  const [h, m] = randTime(step); const ch = timeChoices(h, m, step, 3); const o = {};
  ch.forEach(([a, b]) => { o[a + ':' + b] = clockPh(a, b, 1.9); });
  return {t: `Which clock shows ${timeWords(h, m)}?`, picCh: true, a: h + ':' + m, ch: Object.keys(o), opts: o, mcq: true, al: timeWords(h, m),
    h: ['Look at the long pink hand first.', m === 0 ? `For o'clock, the long hand points straight up to 12.` : m === 30 ? 'For half past, the long hand points straight down to 6.' : `The long hand points to ${m / 5}.`, `The short hand is near ${h}.`]};
}
function qDigital(step){
  const [h, m] = randTime(step); const ch = timeChoices(h, m, step, 4);
  return {t: 'Which digital time matches the clock?', pic: clockPh(h, m, 2.4), a: `${h}:${String(m).padStart(2, '0')}`, ch: ch.map(([a, b]) => `${a}:${String(b).padStart(2, '0')}`), mcq: true,
    h: ['The number before the dots is the hour.', 'The number after the dots is how many minutes past.', `Count in 5s from 12 to the long hand: that's the minutes.`]};
}
function qSetClock(step){
  const [h, m] = randTime(step);
  return {kind: 'clockset', t: `Set the clock to <b>${timeWords(h, m)}</b>`, a: h + ':' + m, th: h, tm: m, step, al: timeWords(h, m),
    h: ['Use the buttons to move the hands.', m === 0 ? `For o'clock, the long hand points to 12.` : `The long hand should point to ${m / 5 === 0 ? 12 : m / 5}.`, `The short hand goes to ${h}${m ? ' (or just past it)' : ''}.`]};
}
function qDays(){
  const k = rnd(0, 2);
  if (k === 0){ const i = rnd(0, 6); return {t: `What day comes after ${DAYS[i]}?`, a: DAYS[(i + 1) % 7], ch: shuffle([DAYS[(i + 1) % 7], DAYS[(i + 6) % 7], DAYS[(i + 2) % 7]]), mcq: true, h: ['Say the days of the week in order.', 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.', `Find ${DAYS[i]} and say the next one.`]}; }
  if (k === 1){ const i = rnd(0, 6); return {t: `What day comes before ${DAYS[i]}?`, a: DAYS[(i + 6) % 7], ch: shuffle([DAYS[(i + 6) % 7], DAYS[(i + 1) % 7], DAYS[(i + 5) % 7]]), mcq: true, h: ['Say the days of the week in order.', 'Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday.', `Find ${DAYS[i]} and go back one.`]}; }
  return {t: 'How many days are there in a week?', a: 7, ch: [5, 7, 10], mcq: true, h: ['Count the days: Monday, Tuesday …', 'Saturday and Sunday are the weekend.', 'Five school days plus two weekend days.']};
}
function qMonths(){
  const k = rnd(0, 3); const i = rnd(0, 11);
  if (k === 0) return {t: `Which month comes after ${MONTHS[i]}?`, a: MONTHS[(i + 1) % 12], ch: shuffle([MONTHS[(i + 1) % 12], MONTHS[(i + 11) % 12], MONTHS[(i + 2) % 12]]), mcq: true, h: ['Say the months in order from January.', 'January, February, March, April, May, June …', `Find ${MONTHS[i]} and say the next one.`]};
  if (k === 1) return {t: `${MONTHS[i]} is month number …`, a: i + 1, ch: choices(i + 1, 3), mcq: true, h: ['January is month 1.', 'Count the months on your fingers.', `February is 2, March is 3 …`]};
  if (k === 2) return {t: 'How many months are there in a year?', a: 12, ch: [10, 12, 7], mcq: true, h: ['January to December.', 'Count them in order.', 'It is the same as the numbers on a clock!']};
  return {t: `How many days are there in ${MONTHS[i]}?`, a: MDAYS[i], ch: shuffle([28, 30, 31]).filter((v, j, a) => a.indexOf(v) === j), mcq: true, h: ['Most months have 30 or 31 days.', 'February is the shortest month.', 'Try the knuckle trick: knuckle months have 31 days.']};
}
function qAmPm(){
  const ev = pick([['eat breakfast', 7, 'am'], ['go to school', 7, 'am'], ['eat lunch', 12, 'pm'], ['have dinner', 6, 'pm'], ['go to bed', 8, 'pm'], ['wake up', 6, 'am'], ['have tea-time snacks', 4, 'pm'], ['brush my teeth before school', 7, 'am']]);
  return {t: `I ${ev[0]} at ${ev[1]} …`, a: ev[2], ch: ['am', 'pm'], mcq: true, h: ['am is from midnight to midday (the morning).', 'pm is from midday to midnight (the afternoon and evening).', `Is ${ev[0]} in the morning, or later?`]};
}
function addMins(h, m, d){ let t = (h % 12) * 60 + m + d; t = ((t % 720) + 720) % 720; return [Math.floor(t / 60) || 12, t % 60]; }
function qDuration(level){
  if (level === 3){ const h = rnd(1, 9), d = rnd(1, 3); return {t: `A film starts at ${h} o'clock and ends at ${h + d} o'clock. How many hours long is it?`, a: d, ch: choices(d, 3).filter(v => v > 0), mcq: true, h: ['Count on from the start time.', `${h} o'clock … ${h + 1} o'clock …`, 'Count how many jumps of one hour.']}; }
  const [h, m] = randTime(5); const d = pick([10, 15, 20, 25, 30, 40, 45]); const [h2, m2] = addMins(h, m, d);
  if (Math.random() < .5) return {t: `A swimming lesson starts at ${digital(h, m)} and ends at ${digital(h2, m2)}. How many minutes long is it?`, a: d, ch: shuffle([d, d + 5, d - 5, d + 10]), mcq: true, h: ['Count on from the start time in 5s.', `From ${h}:${String(m).padStart(2, '0')} count on in 5 minutes.`, `It is less than an hour.`]};
  return {t: `It is ${timeWords(h, m)}. What time will it be in ${d} minutes?`, a: timeWords(h2, m2), ch: shuffle([timeWords(h2, m2), timeWords(...addMins(h, m, d + 5)), timeWords(...addMins(h, m, d - 5)), timeWords(...addMins(h, m, d + 60))]).filter((v, i, a) => a.indexOf(v) === i), mcq: true, h: [`Count on ${d} minutes.`, 'Remember there are 60 minutes in an hour.', `Start at ${timeWords(h, m)} and jump on in 5s.`]};
}
function qConvert(){
  const k = rnd(0, 2);
  if (k === 0){ const n = rnd(1, 3); return {t: `${n} hour${n > 1 ? 's' : ''} = ? minutes`, a: n * 60, ch: choices(n * 60, 3, [n * 100, n * 30]), h: ['There are 60 minutes in 1 hour.', n > 1 ? `${n} lots of 60.` : 'One hour is …', '60, 120, 180 …']}; }
  if (k === 1) return {t: 'Half an hour = ? minutes', a: 30, ch: [30, 50, 15], mcq: true, h: ['A whole hour is 60 minutes.', 'Half of 60 is …', 'Split 60 into two equal parts.']};
  return {t: 'A quarter of an hour = ? minutes', a: 15, ch: [15, 25, 4], mcq: true, h: ['A whole hour is 60 minutes.', 'A quarter is one of 4 equal parts.', '60 ÷ 4 = ?']};
}
function qDayNight(){
  const it = pick([['sleep in bed', 'night'], ['see the moon and stars', 'night'], ['have breakfast', 'morning'], ['play at the park', 'day'], ['see the sun', 'day'], ['put on pyjamas', 'night']]);
  const o = {day: `<div class="dn" style="background:#7fd4ff">${isprite('star', 5).replace(/#ffe14d/g, '#ffe14d')}<span>Day</span></div>`, night: `<div class="dn" style="background:#2a1460">${isprite('moon', 5)}<span>Night</span></div>`};
  const a = it[1] === 'morning' ? 'day' : it[1];
  return {t: `When do we ${it[0]}?`, picCh: true, a, ch: ['day', 'night'], opts: o, mcq: true, al: a, h: ['Think about when it is dark outside.', 'The moon comes out at night.', 'The sun is out in the day.']};
}

PLANETS.tick = {name: 'PLANET TICK-TOCK', cols: ['#dff7ff', '#3fb6ff', '#1f4fa8'], ring: '#ffe66d',
  type: id => { const n = +id; return n % 10 === 0 ? 'boss' : 'quiz'; },
  q: key => {
    const st = stageOf(key);
    if (st === 0){ const n = +key.slice(1); return n <= 5 ? pick([qDayNight, () => qReadClock(60)])() : pick([() => qReadClock(60), () => qPickClock(60), () => qSetClock(60), qDayNight])(); }
    const n = +key;
    if (st === 1) return n <= 4 ? pick([() => qReadClock(60), () => qPickClock(60), () => qSetClock(60)])() : pick([() => qReadClock(30), () => qPickClock(30), () => qSetClock(30), qDays])();
    if (st === 2) return n <= 15 ? pick([() => qReadClock(15), () => qPickClock(15), () => qSetClock(15), () => qDigital(15), qDays])() : pick([() => qReadClock(5), () => qSetClock(5), () => qDigital(5), qMonths])();
    if (st === 3) return pick([() => qReadClock(5), () => qSetClock(5), () => qDigital(5), qAmPm, () => qDuration(3), qMonths])();
    return pick([() => qDuration(4), () => qDuration(4), qConvert, () => qReadClock(5), () => qSetClock(5), qMonths])();
  }};

/* custom renderer for "set the clock" */
const RENDER = {};
RENDER.clockset = q => {
  if (!RUN.cs || RUN.cs.q !== q) RUN.cs = {q, h: 12, m: 0};
  const st = q.step >= 60 ? 60 : q.step;
  return `<div class="qcard" style="left:40px;top:96px;width:400px;height:150px"><div class="qt mid">${q.t}</div></div>
    <div id="csclock" style="position:absolute;left:478px;top:92px">${clockPh(RUN.cs.h, RUN.cs.m, 5.4)}</div>
    <div style="position:absolute;left:40px;top:270px;width:400px;display:flex;flex-direction:column;gap:14px">
      <div class="csrow"><div class="cslab" style="background:#3f7bff">Short hand<br><small>hours</small></div><div class="key" data-act="cs:h:-1">−</div><div class="key" data-act="cs:h:1">+</div></div>
      <div class="csrow"><div class="cslab" style="background:#ff4f9a">Long hand<br><small>minutes</small></div><div class="key" data-act="cs:m:-${st === 60 ? 30 : st}">−</div><div class="key" data-act="cs:m:${st === 60 ? 30 : st}">+</div></div>
      <div class="btn green" data-act="csok" style="align-self:flex-start">Check</div></div>`;
};
ACT.cs = (k, d) => { if (!RUN || RUN.busy) return; const c = RUN.cs;
  if (k === 'h'){ c.h = ((c.h - 1 + (+d) + 12) % 12) + 1; } else { let t = c.m + (+d); if (t >= 60){ t -= 60; c.h = (c.h % 12) + 1; } if (t < 0){ t += 60; c.h = c.h === 1 ? 12 : c.h - 1; } c.m = t; }
  const el = stage.querySelector('#csclock'); el.innerHTML = clockPh(c.h, c.m, 5.4); fill(el); };
ACT.csok = () => { if (!RUN || RUN.busy) return; const c = RUN.cs, q = RUN.q;
  if (c.h === q.th && c.m === q.tm) right();
  else { const el = stage.querySelector('#csclock'); el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); wrong(); } };
/* test helpers: how to solve each custom question kind (used by automated checks only) */
const SOLVE = {clockset: q => { RUN.cs.h = q.th; RUN.cs.m = q.tm; ACT.csok(); }};

/* ================= PLANET JINGLE (Space Mart): Singapore money ================= */
const D35X = Object.assign({}, D35, {'$': [".##", "##.", ".#.", ".##", "##."], 'c': ["...", ".##", "#..", "#..", ".##"]});
const COINS = [5, 10, 20, 50, 100], NOTES = [200, 500, 1000, 5000];
const fmt = c => c < 100 ? `${c}c` : `$${(c / 100).toFixed(c % 100 ? 2 : 0)}`;
function moneyCanvas(v, scale = 3){
  const txt = v < 100 ? String(v) : '$' + (v / 100);
  const tw = [...txt].length * 4 - 1;
  if (v <= 100){
    const r = {5: 6.5, 10: 7.5, 20: 8.5, 50: 9.5, 100: 9.5}[v]; const S = Math.ceil(r * 2 + 3), c = S / 2; const p = new PB(S, S);
    const col = v === 100 ? '#ffd23f' : '#d8dde8';
    p.circ(c, c, r + 1, K); p.circ(c, c, r, shade(col, -.18)); p.circ(c - .5, c - .5, r - 1.2, col);
    p.circ(c - r * .45, c - r * .45, 1.3, '#ffffff');
    const x0 = Math.round(c - tw / 2), y0 = Math.round(c - 2.5);
    [...txt].forEach((d, i) => D35X[d].forEach((row, j) => { for (let k = 0; k < 3; k++) if (row[k] === '#') p.set(x0 + i * 4 + k, y0 + j, '#5a4630'); }));
    return p.canvas(scale);
  }
  const col = {200: '#c79bff', 500: '#7fe0a0', 1000: '#ff9a9a', 5000: '#8ac4ff'}[v]; const W = 34, H = 18; const p = new PB(W, H);
  p.box(0, 0, W, H, col); p.rect(3, 3, W - 6, H - 6, shade(col, .35)); p.ball(W - 9, H / 2, 3.2, shade(col, -.25));
  [...txt].forEach((d, i) => D35X[d].forEach((row, j) => { for (let k = 0; k < 3; k++) if (row[k] === '#') p.set(5 + i * 4 + k, 6 + j, '#2a1440'); }));
  return p.canvas(scale);
}
const moneyPh = (v, s) => ph(() => moneyCanvas(v, s));
const FOOD = {apple: 'apple', banana: 'banana', carrot: 'carrot', grapes: 'bunch of grapes', strawberry: 'punnet of strawberries', milk: 'bottle of milk', juice: 'carton of juice', bread: 'loaf of bread', cheese: 'piece of cheese', egg: 'egg', cookie: 'biscuit', icecream: 'ice cream', donut: 'doughnut', cupcake: 'cupcake'};
const a_an = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
function priceFor(st){ return st <= 1 ? 100 * rnd(1, 6) : st === 2 ? 10 * rnd(3, 30) : st === 3 ? 5 * rnd(10, 120) : 5 * rnd(40, 300); }
function makeChangeSet(total, denoms){ const out = []; let r = total; for (const d of denoms.slice().sort((a, b) => b - a)){ while (r >= d && out.length < 9){ out.push(d); r -= d; } } return out; }
function moneyRow(vals, s){ return `<div class="picrow" style="gap:10px">${vals.map(v => moneyPh(v, s)).join('')}</div>`; }
function mChoices(a, st){ const step = st <= 1 ? 100 : st === 2 ? 10 : 5; const s = new Set([a]); const c = shuffle([a + step, a - step, a + 2 * step, a + 10 * step, a - 10 * step, a + 100].filter(v => v > 0)); for (const v of c){ if (s.size >= 4) break; s.add(v); } return shuffle([...s]).map(fmt); }

function qCountMoney(st){
  const denoms = st <= 1 ? [100, 200, 500] : st === 2 ? [10, 20, 50, 100] : [5, 10, 20, 50, 100, 200, 500, 1000];
  const n = st <= 1 ? rnd(2, 4) : rnd(3, 6); const vals = Array.from({length: n}, () => pick(denoms)).sort((a, b) => b - a); const tot = vals.reduce((a, b) => a + b, 0);
  return {t: 'How much money is there?', pic: moneyRow(vals, 2.6), a: fmt(tot), ch: mChoices(tot, st), mcq: true, h: ['Start with the biggest one.', 'Count on with each coin or note.', `Start at ${fmt(vals[0])} and keep adding.`]};
}
function qTotal(st){
  const [i1, i2] = shuffle(Object.keys(FOOD)).slice(0, 2); const p1 = priceFor(st), p2 = priceFor(st); const tot = p1 + p2;
  return {t: `How much do ${a_an(FOOD[i1])} and ${a_an(FOOD[i2])} cost altogether?`, pic: `<div class="picrow" style="gap:30px">${tagged(i1, p1)}${tagged(i2, p2)}</div>`, a: fmt(tot), ch: mChoices(tot, st), mcq: true,
    h: ['Altogether means add them up.', st >= 3 ? 'Add the dollars first, then the cents.' : `${fmt(p1)} + ${fmt(p2)}`, `It is more than ${fmt(Math.max(p1, p2))}.`]};
}
function tagged(item, price, px = 4){ return `<div class="tagged">${isprite(item, px)}<span class="tag">${fmt(price)}</span></div>`; }
function qChangeQ(st){
  const it = pick(Object.keys(FOOD)); const pay = st <= 2 ? pick([500, 1000]) : pick([500, 1000, 5000]); let price = priceFor(st); while (price >= pay) price = priceFor(st);
  const ch = pay - price;
  return {t: `You buy ${a_an(FOOD[it])} for ${fmt(price)} and pay with ${fmt(pay)}. How much change do you get?`, pic: `<div class="picrow" style="gap:30px">${tagged(it, price, 3.4)}${moneyPh(pay, 3)}</div>`, a: fmt(ch), ch: mChoices(ch, st), mcq: true,
    h: ['Change is what you get back.', `Take away: ${fmt(pay)} − ${fmt(price)}.`, `Count on from ${fmt(price)} up to ${fmt(pay)}.`]};
}
function qCostsMore(st){
  let [i1, i2] = shuffle(Object.keys(FOOD)).slice(0, 2); let p1 = priceFor(st), p2 = priceFor(st); while (p1 === p2) p2 = priceFor(st);
  const o = {[i1]: tagged(i1, p1, 5), [i2]: tagged(i2, p2, 5)}; const a = p1 > p2 ? i1 : i2;
  return {t: 'Which costs more?', picCh: true, a, ch: [i1, i2], opts: o, mcq: true, al: `the ${FOOD[a]}`, h: ['Look at the price tags.', st >= 2 ? 'Compare the dollars first, then the cents.' : 'Which number is bigger?', `${fmt(Math.max(p1, p2))} is more than ${fmt(Math.min(p1, p2))}.`]};
}
function qEnough(st){
  const have = st <= 2 ? 100 * rnd(5, 10) : 100 * rnd(8, 20); const [i1, i2] = shuffle(Object.keys(FOOD)).slice(0, 2); const p1 = priceFor(st), p2 = priceFor(st); const ok = p1 + p2 <= have;
  return {t: `You have ${fmt(have)}. Do you have enough money to buy ${a_an(FOOD[i1])} and ${a_an(FOOD[i2])}?`, pic: `<div class="picrow" style="gap:30px">${tagged(i1, p1, 3.4)}${tagged(i2, p2, 3.4)}</div>`, a: ok ? 'Yes' : 'No', ch: ['Yes', 'No'], mcq: true,
    h: ['First add up the two prices.', `${fmt(p1)} + ${fmt(p2)} = ${fmt(p1 + p2)}.`, `Is ${fmt(p1 + p2)} more than ${fmt(have)}?`]};
}
function qMultiBuy(){ const it = pick(Object.keys(FOOD)); const pr = 10 * rnd(2, 9), n = rnd(2, 5); const tot = pr * n;
  return {t: `Each ${FOOD[it]} costs ${fmt(pr)}. How much do ${n} cost?`, pic: picRow(it, n, 3.6), a: fmt(tot), ch: mChoices(tot, 2), mcq: true, h: [`Add ${fmt(pr)} ${n} times.`, `${n} × ${pr}c`, `${pr}c, ${pr * 2}c …`]}; }
function qTapCoin(){ const o = {}; const vals = shuffle([100, 10, 500]); vals.forEach(v => o[v] = `<div style="padding:8px">${moneyPh(v, 4)}</div>`);
  return {t: 'Tap the gold coin!', picCh: true, a: '100', ch: vals.map(String), opts: o, mcq: true, al: 'the gold $1 coin', h: ['Gold is a shiny yellow colour.', 'It is round.', 'It says $1 on it.']}; }
function qCountDollars(){ const n = rnd(1, 5); return {t: 'How many dollars?', pic: moneyRow(Array(n).fill(100), 3.4), a: '$' + n, ch: shuffle([...new Set([n, n + 1, Math.max(1, n - 1)])]).map(v => '$' + v), mcq: true, h: ['Each gold coin is one dollar.', 'Count the coins.', 'Touch each coin as you count.']}; }

function qShop(st){
  const n = st <= 1 ? 2 : st === 2 ? 2 : 3; const keys = shuffle(Object.keys(FOOD)); const list = keys.slice(0, n); const shelf = shuffle(keys.slice(0, 6));
  const prices = {}; shelf.forEach(k => prices[k] = priceFor(Math.max(1, st)));
  const total = list.reduce((a, k) => a + prices[k], 0);
  return {kind: 'shop', t: 'Shopping trip', list, shelf, prices, total, st, a: fmt(total), al: fmt(total),
    h: ['Find each thing on your list and tap it.', `Add up the prices. The total is ${fmt(total)}.`, `You could pay with: ${makeChangeSet(total, st <= 1 ? [100, 200, 500, 1000] : [5, 10, 20, 50, 100, 200, 500, 1000]).map(fmt).join(' + ')}.`]};
}
RENDER.shop = q => {
  if (!RUN.shop || RUN.shop.q !== q) RUN.shop = {q, got: [], tray: []};
  const S = RUN.shop; const done = q.list.every(k => S.got.includes(k));
  const listHtml = `<div class="paper" style="left:24px;top:88px;width:262px;padding:14px 16px"><div class="lbl">My shopping list</div>${q.list.map(k => `<div class="li ${S.got.includes(k) ? 'tick' : ''}">${isprite(k, 2.4)}<span>${a_an(FOOD[k])}</span>${S.got.includes(k) ? `<b class="tag" style="margin-left:auto;font-size:11px;padding:1px 5px">${fmt(q.prices[k])}</b>` : ''}</div>`).join('')}</div>`;
  const basket = `<div style="position:absolute;left:40px;top:${110 + q.list.length * 50 + 60}px;display:flex;flex-direction:column;align-items:center"><div style="display:flex;gap:4px;margin-bottom:-14px;z-index:2">${S.got.map(k => isprite(k, 2.6)).join('')}</div>${isprite('basket', 6)}</div>`;
  if (!done){
    return listHtml + basket + `<div class="shelf" style="left:300px;top:92px">${q.shelf.map(k => `<div class="shelfitem ${S.got.includes(k) ? 'taken' : ''}" data-act="sh:${k}" id="sh-${k}">${isprite(k, 5)}<span class="tag">${fmt(q.prices[k])}</span></div>`).join('')}</div>
      <div class="center" style="top:540px;left:300px;font-weight:700;font-size:20px">Tap the things on your list!</div>`;
  }
  const tray = S.tray.reduce((a, b) => a + b, 0);
  const wallet = q.st <= 1 ? [100, 200, 500, 1000] : [5, 10, 20, 50, 100, 200, 500, 1000];
  return listHtml + basket + `<div class="qcard" style="left:300px;top:88px;width:620px;height:150px"><div class="qt mid">${q.st <= 2 ? `Pay <b>${fmt(q.total)}</b>` : 'Add up your shopping, then pay the exact amount.'}</div>
      <div style="margin-top:8px;font-weight:700;font-size:22px">You have put in: <span style="color:#20b070">${fmt(tray) === '0c' ? '0' : fmt(tray)}</span></div></div>
    <div class="tray" style="left:300px;top:250px;width:620px" data-act="shclear">${S.tray.map(v => moneyPh(v, 2)).join('') || '<span style="opacity:.6;font-weight:700">Tap money below to pay</span>'}</div>
    <div style="position:absolute;left:290px;top:372px;width:640px;display:flex;gap:6px;align-items:center;justify-content:center">${wallet.map(v => `<div class="wal" data-act="pay:${v}">${moneyPh(v, v > 100 ? 1.9 : 2.6)}</div>`).join('')}</div>
    <div style="position:absolute;left:300px;top:470px;width:620px;display:flex;gap:14px;justify-content:center"><div class="btn grey small" data-act="shclear">Start again</div><div class="btn green" data-act="shpay">Pay</div></div>`;
};
ACT.sh = k => { if (!RUN || RUN.busy) return; const S = RUN.shop, q = RUN.q;
  if (q.list.includes(k) && !S.got.includes(k)){ S.got.push(k); renderBody(); if (q.list.every(x => S.got.includes(x))) popText(pick(PRAISE), 200); }
  else if (!S.got.includes(k)){ const el = stage.querySelector('#sh-' + k); el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); toast(`That's not on your list!`, 1200); RUN.mistakes++; RUN.combo = 0; renderTop(); } };
ACT.pay = v => { if (!RUN || RUN.busy) return; RUN.shop.tray.push(+v); renderBody(); };
ACT.shclear = () => { if (!RUN || RUN.busy) return; RUN.shop.tray = []; renderBody(); };
ACT.shpay = () => { if (!RUN || RUN.busy) return; const t = RUN.shop.tray.reduce((a, b) => a + b, 0);
  if (t === RUN.q.total) right();
  else { toast(t > RUN.q.total ? 'Too much! Tap the tray to start again.' : 'Not enough yet!', 1500); RUN.shop.tray = []; renderBody(); wrong(); } };
SOLVE.shop = q => { RUN.shop.got = q.list.slice(); RUN.shop.tray = [q.total]; ACT.shpay(); };

PLANETS.jingle = {name: 'PLANET JINGLE', cols: ['#e8ffe0', '#5fd88a', '#1f7a4a'], ring: '#ff8fd0',
  type: id => { const n = +id; return n % 10 === 0 ? 'boss' : 'quiz'; },
  q: key => {
    const st = stageOf(key);
    if (st === 0){ const n = +key.slice(1); return n <= 6 ? pick([qTapCoin, qCountDollars])() : pick([qTapCoin, qCountDollars, () => qCostsMore(1)])(); }
    const n = +key;
    if (st === 1) return pick([() => qShop(1), () => qCountMoney(1), () => qTotal(1), () => qCostsMore(1), () => qShop(1)])();
    if (st === 2) return pick([() => qShop(2), () => qCountMoney(2), () => qTotal(2), () => qCostsMore(2), n > 15 ? () => qChangeQ(2) : () => qCountMoney(2)])();
    if (st === 3) return pick([() => qShop(3), () => qCountMoney(3), () => qTotal(3), () => qChangeQ(3), () => qEnough(3)])();
    return pick([() => qShop(4), () => qChangeQ(4), () => qTotal(4), qMultiBuy, () => qEnough(4)])();
  }};
