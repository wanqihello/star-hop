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
/* "1.50 pm" style times. h24 is 0-23. */
const h12 = h24 => ((h24 + 11) % 12) + 1;
const dTime = (h24, m) => `${h12(h24)}.${String(m).padStart(2, '0')} ${h24 < 12 ? 'am' : 'pm'}`;
function minsTo(h24, m){ const hh = h12(h24), next = h12(h24 + 1), ap = h => (h < 12 ? 'am' : 'pm');
  if (m === 0) return `${hh} o'clock`; if (m === 30) return `half past ${hh} ${ap(h24)}`; if (m === 15) return `a quarter past ${hh} ${ap(h24)}`; if (m === 45) return `a quarter to ${next} ${ap(h24 + 1)}`;
  return m < 30 ? `${m} minutes past ${hh} ${ap(h24)}` : `${60 - m} minutes to ${next} ${ap((h24 + 1) % 24)}`; }
const KIDS = [['Jeremy', 'He', 'his'], ['Mia', 'She', 'her'], ['Leo', 'He', 'his'], ['Aisha', 'She', 'her'], ['Sam', 'He', 'his'], ['Lily', 'She', 'her'], ['Ethan', 'He', 'his'], ['Chloe', 'She', 'her']];
/* [story, first hour, last hour (24-hour clock), why it is am or pm] */
const STORIES = [
  ['{N} has just finished {his} lunch. {He} looks at the clock on the wall.', 12, 13, 'Lunch is after midday, so it is pm.'],
  ['{N} wakes up and looks at the clock next to {his} bed.', 6, 7, 'Waking up is in the morning, so it is am.'],
  ['{N} is eating breakfast before school. {He} looks at the kitchen clock.', 7, 7, 'Breakfast is in the morning, so it is am.'],
  ['{N} gets home from school and looks at the clock.', 15, 16, 'After school is in the afternoon, so it is pm.'],
  ['{N} is playing at the park after school. {He} checks the clock.', 16, 17, 'After school is in the afternoon, so it is pm.'],
  ['{N} sits down to have dinner with {his} family. {He} looks at the clock.', 18, 19, 'Dinner is in the evening, so it is pm.'],
  ['{N} puts on {his} pyjamas and gets ready for bed.', 19, 20, 'Bedtime is in the evening, so it is pm.'],
  ['{N} is at school. It is snack time in the middle of the morning.', 10, 11, 'The middle of the morning is am.'],
];
function story(step){ const [txt, a, b, why] = pick(STORIES); const [N, He, his] = pick(KIDS);
  const h = rnd(a, b), m = step >= 60 ? 0 : step * rnd(0, 60 / step - 1);
  return {txt: txt.replace(/\{N\}/g, N).replace(/\{He\}/g, He).replace(/\{his\}/g, his), h, m, why}; }
function storyChoices(h, m, step){
  const key = (a, b) => a + ':' + b; const s = new Map([[key(h, m), [h, m]]]);
  const flip = (h + 12) % 24, hand = [((m / 5) || 12) % 12 + (h >= 12 ? 12 : 0), (h12(h) * 5) % 60];
  const cands = [[flip, m], hand, [h, (m + step) % 60], [h, (m + 60 - step) % 60], [(h + 1) % 24, m], [(h + 23) % 24, m]];
  for (const [a, b] of cands){ if (s.size >= 4) break; if (b % step === 0 && !s.has(key(a, b))) s.set(key(a, b), [a, b]); }
  return shuffle([...s.values()]).map(([a, b]) => dTime(a, b));
}
function qStoryClock(step){
  const {txt, h, m, why} = story(step);
  return {t: `${txt} What time is it now?`, pic: clockPh(h12(h), m, 2), a: dTime(h, m), ch: storyChoices(h, m, step), mcq: true, al: dTime(h, m),
    h: ['The short blue hand shows the hour. The long pink hand shows the minutes.', `Count the minutes in 5s round from 12 to the long hand. ${m === 0 ? 'It points to 12, so that is 00.' : ''}`, why]};
}
function qSetStory(step){
  const {txt, h, m, why} = story(step); const words = Math.random() < .5 && m % 5 === 0 && m !== 0;
  const say = words ? `It is ${minsTo(h, m)}.` : `It is ${dTime(h, m)}.`;
  return {kind: 'clockset', t: `${txt} ${say} Show this time on the clock.`, a: h12(h) + ':' + m, th: h12(h), tm: m, step, al: dTime(h, m),
    h: ['Move the long pink hand first, then the short blue hand.', m === 0 ? `For o'clock, the long hand points to 12.` : `${m} minutes past: the long hand points to ${m / 5}.`, `The short hand goes ${m ? 'just past' : 'to'} ${h12(h)}.`]};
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
  return {t: `Which clock shows ${step <= 5 ? `${h}.${String(m).padStart(2, '0')}` : timeWords(h, m)}?`, picCh: true, a: h + ':' + m, ch: Object.keys(o), opts: o, mcq: true, al: step <= 5 ? `${h}.${String(m).padStart(2, '0')}` : timeWords(h, m),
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
  if (level === 3){ const h = rnd(1, 9), d = rnd(1, 3); return {t: `A film starts at ${h} pm and ends at ${h + d} pm. How many hours long is it?`, a: d, ch: choices(d, 3).filter(v => v > 0), mcq: true, h: ['Count on from the start time.', `${h} o'clock … ${h + 1} o'clock …`, 'Count how many jumps of one hour.']}; }
  const h = rnd(13, 17), m = 5 * rnd(0, 11); const d = pick([10, 15, 20, 25, 30, 40, 45]); const at = x => { const t = h * 60 + m + x; return dTime(Math.floor(t / 60) % 24, t % 60); };
  if (Math.random() < .5) return {t: `A swimming lesson starts at ${dTime(h, m)} and ends at ${at(d)}. How many minutes long is it?`, a: d, ch: shuffle([d, d + 5, d - 5, d + 10]), mcq: true, h: ['Count on from the start time in 5s.', `From ${dTime(h, m)} count on 5 minutes at a time.`, `It is less than an hour.`]};
  return {t: `It is ${dTime(h, m)}. What time will it be in ${d} minutes?`, a: at(d), ch: shuffle([at(d), at(d + 5), at(d - 5), at(d + 60)]).filter((v, i, a) => a.indexOf(v) === i), mcq: true, h: [`Count on ${d} minutes.`, 'Remember there are 60 minutes in an hour.', `Start at ${dTime(h, m)} and jump on in 5s.`]};
}
function qConvert(){
  const k = rnd(0, 2);
  if (k === 0){ const n = rnd(1, 3); return {t: `${n} hour${n > 1 ? 's' : ''} = ${QB} minutes`, a: n * 60, ch: choices(n * 60, 3, [n * 100, n * 30]), h: ['There are 60 minutes in 1 hour.', n > 1 ? `${n} lots of 60.` : 'One hour is …', '60, 120, 180 …']}; }
  if (k === 1) return {t: `Half an hour = ${QB} minutes`, a: 30, ch: [30, 50, 15], mcq: true, h: ['A whole hour is 60 minutes.', 'Half of 60 is …', 'Split 60 into two equal parts.']};
  return {t: `A quarter of an hour = ${QB} minutes`, a: 15, ch: [15, 25, 4], mcq: true, h: ['A whole hour is 60 minutes.', 'A quarter is one of 4 equal parts.', '60 ÷ 4 = ?']};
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
    if (st === 2) return n <= 15 ? pick([() => qReadClock(15), () => qPickClock(15), () => qSetClock(15), () => qStoryClock(15), qDays])() : pick([() => qStoryClock(5), () => qSetStory(5), () => qPickClock(5), qMonths])();
    if (st === 3) return pick([() => qStoryClock(5), () => qSetStory(5), () => qPickClock(5), qAmPm, () => qDuration(3), qMonths])();
    return pick([() => qDuration(4), () => qDuration(4), qConvert, () => qStoryClock(5), () => qSetStory(5), qMonths])();
  }};

/* custom renderer for "set the clock" */
const RENDER = {};
RENDER.clockset = q => {
  if (!RUN.cs || RUN.cs.q !== q) RUN.cs = {q, h: 12, m: 0};
  const st = q.step >= 60 ? 60 : q.step;
  const long = q.t.length > 60;
  return `<div class="qcard" style="left:30px;top:${long ? 72 : 96}px;width:420px;height:${long ? 210 : 150}px;display:flex;align-items:center;justify-content:center"><div class="qt ${long ? '' : 'mid'}" style="${long ? 'font-size:23px;line-height:1.3' : ''}">${q.t}</div></div>
    <div id="csclock" style="position:absolute;left:478px;top:92px">${clockPh(RUN.cs.h, RUN.cs.m, 5.4)}</div>
    <div style="position:absolute;left:40px;top:${long ? 300 : 270}px;width:400px;display:flex;flex-direction:column;gap:${long ? 10 : 14}px">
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
const COINS = [5, 10, 20, 50, 100], NOTES = [200, 500, 1000, 5000];
const fmt = c => c < 100 ? `${c}c` : `$${(c / 100).toFixed(c % 100 ? 2 : 0)}`;
function moneyCanvas(v, scale = 3){
  /* drawn without text: the value is written on top in a clear, round font (see moneyPh) */
  if (v <= 100){
    const r = {5: 8, 10: 9, 20: 10, 50: 11, 100: 11.5}[v]; const S = Math.ceil(r * 2 + 3), c = S / 2; const p = new PB(S, S);
    const col = v === 100 ? '#ffd23f' : '#d8dde8';
    p.circ(c, c, r + 1, K); p.circ(c, c, r, shade(col, -.22)); p.circ(c - .5, c - .5, r - 1.4, col);
    p.circ(c - r * .55, c - r * .55, 1.2, '#ffffff');
    return p.canvas(scale);
  }
  const col = {200: '#c79bff', 500: '#7fe0a0', 1000: '#ff9a9a', 5000: '#8ac4ff'}[v]; const W = 34, H = 18; const p = new PB(W, H);
  p.box(0, 0, W, H, col); p.rect(3, 3, W - 6, H - 6, shade(col, .35)); p.ball(W - 8, H / 2, 3, shade(col, -.25));
  return p.canvas(scale);
}
function moneyPh(v, s){
  const coin = v <= 100; const r = coin ? {5: 8, 10: 9, 20: 10, 50: 11, 100: 11.5}[v] : 0;
  const fs = coin ? Math.round(r * s * (fmt(v).length > 2 ? .78 : .95)) : Math.round(7.5 * s);
  return `<span class="mny ${coin ? 'coin' : 'note'}" style="font-size:${fs}px">${ph(() => moneyCanvas(v, s))}<b>${fmt(v)}</b></span>`;
}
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

/* ================= PLANET LEXI: Word Burst and spelling ================= */
const PICWORDS = {cat: 'cat', egg: 'egg', bow: 'bow', bone: 'bone', milk: 'milk', moon: 'moon', star: 'star', ball: 'ball', dino: 'dino', gift: 'gift', bulb: 'bulb',
  apple: 'apple', bread: 'bread', juice: 'juice', donut: 'donut', grapes: 'grapes', cheese: 'cheese', rocket: 'rocket', carrot: 'carrot', banana: 'banana', cookie: 'cookie', basket: 'basket', rainbow: 'rainbow', cupcake: 'cupcake'};
const CLOZE3 = [['because', 'I wore my coat ____ it was cold.'], ['friend', 'Mia is my best ____.'], ['school', 'We go to ____ on Monday.'], ['people', 'There were lots of ____ at the park.'], ['would', '____ you like some juice?'], ['could', 'I ____ not find my shoe.'], ['said', '"Hello," ____ the teacher.'], ['again', 'Can we play that game ____?'], ['after', 'We brush our teeth ____ breakfast.'], ['every', 'I read a book ____ night.'], ['little', 'The ____ kitten was very small.'], ['their', 'The children put on ____ hats.'], ['there', 'Look over ____!'], ['where', '____ is my pencil?'], ['which', '____ cake do you want?'], ['house', 'We live in a big ____.'], ['water', 'Fish swim in the ____.'], ['brother', 'My ____ is two years older than me.'], ['sister', 'My baby ____ is learning to walk.'], ['mother', 'My ____ cooks dinner.'], ['teacher', 'Our ____ reads us a story.'], ['morning', 'I eat breakfast in the ____.'], ['night', 'The moon comes out at ____.'], ['light', 'Turn on the ____, it is dark.'], ['write', 'I can ____ my name.'], ['white', 'Snow is ____.'], ['animal', 'A dog is an ____.'], ['garden', 'Flowers grow in the ____.'], ['happy', 'I feel ____ on my birthday.'], ['purple', 'Mix red and blue to make ____.']];
const CLOZE4 = [['Wednesday', 'The day after Tuesday is ____.'], ['February', 'The second month of the year is ____.'], ['beautiful', 'The rainbow looked ____.'], ['different', 'A cat and a dog are ____ animals.'], ['important', 'It is ____ to wash your hands.'], ['favourite', 'Blue is my ____ colour.'], ['colour', 'What ____ is the sky?'], ['through', 'The ball went ____ the window.'], ['thought', 'I ____ about my holiday.'], ['enough', 'Do we have ____ chairs for everyone?'], ['believe', 'I can\'t ____ it is snowing!'], ['together', 'We played the game ____.'], ['answer', 'Put up your hand to ____ the question.'], ['library', 'We borrow books from the ____.'], ['breakfast', 'I eat cereal for ____.'], ['remember', 'Did you ____ your lunch box?'], ['surprise', 'The party was a big ____.'], ['weather', 'The ____ is sunny today.'], ['kitchen', 'We cook food in the ____.'], ['umbrella', 'Take an ____ in case it rains.']];
const ALPHA = 'abcdefghijklmnopqrstuvwxyz';
const BL = '<span class="blank">___</span>';
function burstQ(word, clueHtml, size){
  const letters = word.toLowerCase().split(''); const pool = letters.slice();
  while (pool.length < size){ pool.push(pick('aeioustrnlmdbcpgh'.split(''))); }
  return {kind: 'burst', t: clueHtml, word: word.toLowerCase(), pool: shuffle(pool).slice(0, Math.max(size, letters.length)), a: word.toLowerCase(), al: word,
    h: [`It starts with "${letters[0]}".`, `It has ${letters.length} letters and ends with "${letters[letters.length - 1]}".`, `It begins "${letters.slice(0, Math.ceil(letters.length / 2)).join('')}…".`]};
}
function qBurstPic(size, maxLen = 99, minLen = 0){ const ks = Object.keys(PICWORDS).filter(k => PICWORDS[k].length <= maxLen && PICWORDS[k].length >= minLen); const k = pick(ks);
  return burstQ(PICWORDS[k], `<div style="display:flex;align-items:center;gap:18px">${isprite(k, 6)}<span>Spell this word!</span></div>`, size); }
function qBurstCloze(list, size){ const [w, s] = pick(list); const q = burstQ(w, s.replace('____', clozeBoxes(w, [])), size); q.tpl = s; q.fill = w; return q; }
const clozeBoxes = (w, typed) => `<span class="blank bxs">${w.split('').map((c, i) => `<i class="bx">${typed[i] || '&nbsp;'}</i>`).join('')}</span>`;
function qFirstSound(){ const ks = shuffle(Object.keys(PICWORDS)); const k = ks[0]; const a = PICWORDS[k][0]; const others = shuffle(ALPHA.split('').filter(c => c !== a && 'aeiouxqzy'.indexOf(c) < 0)).slice(0, 2);
  return {t: `What sound does it start with?`, pic: isprite(k, 6), a, ch: shuffle([a, ...others]), mcq: true, h: [`Say the word slowly: ${PICWORDS[k]}.`, `Listen to the very first sound.`, `${PICWORDS[k][0].toUpperCase()}… ${PICWORDS[k]}!`]}; }
function qLetterTap(){ const a = pick('ABCDEFGHIJKLMNOPRSTW'.split('')); const ch = shuffle([a, ...shuffle('ABCDEFGHIJKLMNOPRSTW'.split('').filter(c => c !== a)).slice(0, 2)]);
  return {t: `Tap the letter <b style="font-size:1.3em">${a}</b>`, a, ch, mcq: true, h: ['Look at the shape of the letter.', `${a} looks like this: ${a}${a.toLowerCase()}.`, 'Ask a grown-up to say it with you.']}; }
function qPicStarts(){ const ks = shuffle(Object.keys(PICWORDS)); const k = ks[0]; const a = PICWORDS[k][0]; const others = ks.filter(x => PICWORDS[x][0] !== a).slice(0, 1); const o = {}; shuffle([k, ...others]).forEach(x => o[x] = `<div style="padding:6px">${isprite(x, 5)}</div>`);
  return {t: `Which one starts with <b>${a}</b>?`, picCh: true, a: k, ch: Object.keys(o), opts: o, mcq: true, al: PICWORDS[k], h: ['Say each word out loud.', `Listen for the "${a}" sound at the start.`, `${a}… ${a}…`]}; }
function qNextLetter(){ const i = rnd(0, 23); const a = ALPHA[i + 1]; return {t: `Which letter comes after <b>${ALPHA[i]}</b>?<div class="seq">${i ? ALPHA[i - 1] + ', ' : ''}${ALPHA[i]}, ${BL}</div>`, a, ch: shuffle([a, ALPHA[i + 2], ALPHA[Math.max(0, i - 1)] === ALPHA[i] ? 'z' : ALPHA[Math.max(0, i - 1)]].filter((v, j, x) => x.indexOf(v) === j)), mcq: true, h: ['Sing the alphabet song.', `… ${ALPHA[Math.max(0, i - 1)]}, ${ALPHA[i]}, ?`, 'Keep singing from that letter.']}; }
const RHYMES = [['cat', 'hat', ['dog', 'cup']], ['sun', 'run', ['bed', 'map']], ['dog', 'log', ['pen', 'cat']], ['bee', 'tree', ['car', 'shoe']], ['cake', 'lake', ['fish', 'book']], ['star', 'car', ['moon', 'bell']], ['moon', 'spoon', ['star', 'ship']], ['fox', 'box', ['pig', 'hen']], ['bell', 'shell', ['ball', 'nut']], ['mouse', 'house', ['cheese', 'bird']], ['night', 'light', ['day', 'sun']], ['frog', 'log', ['fish', 'cat']]];
function qRhyme(){ const [w, a, o] = pick(RHYMES); return {t: `Which word rhymes with <b>${w}</b>?<br><b>${w}</b> rhymes with ${BL}.`, a, ch: shuffle([a, ...o]), mcq: true, h: ['Rhyming words sound the same at the end.', `Say "${w}" and then each word.`, `Listen for "…${w.slice(-2)}".`]}; }
const MISSPELL = {because: ['becuase', 'becos'], friend: ['freind', 'frend'], said: ['sed', 'siad'], school: ['scool', 'skool'], people: ['peeple', 'peopel'], would: ['wud', 'woud'], again: ['agen', 'agian'], their: ['thier', 'ther'], beautiful: ['beatiful', 'beautifull'], different: ['diffrent', 'diferent'], Wednesday: ['Wensday', 'Wednsday'], February: ['Febuary', 'Febrary'], favourite: ['favrite', 'favorit'], colour: ['culler', 'colur'], through: ['thru', 'throgh'], enough: ['enuff', 'enogh'], believe: ['beleive', 'belive'], library: ['libary', 'liberry'], surprise: ['suprise', 'surprize'], answer: ['anser', 'answur']};
function qSpelling(){ const [w, bad] = pick(Object.entries(MISSPELL)); return {t: 'Which word is spelt correctly?', a: w, ch: shuffle([w, ...bad]), mcq: true, h: ['Look carefully at each letter.', `It starts with "${w.slice(0, 2)}".`, `It has ${w.length} letters.`]}; }
const PLURALS = [['cat', 'cats'], ['box', 'boxes'], ['bus', 'buses'], ['baby', 'babies'], ['mouse', 'mice'], ['child', 'children'], ['foot', 'feet'], ['tooth', 'teeth'], ['sheep', 'sheep'], ['dish', 'dishes'], ['leaf', 'leaves'], ['man', 'men']];
function qPlural(){ const [s, p] = pick(PLURALS); const wrong = [s + 's', s + 'es', s.replace(/y$/, 'ys')].filter(v => v !== p); return {t: `One ${s}, two ${BL}.`, a: p, ch: shuffle([p, ...[...new Set(wrong)].slice(0, 2)]), mcq: true, h: ['Most words just add -s.', 'Words ending in s, x, sh or ch add -es.', 'Some words change completely, like mouse → mice.']}; }
const OPPOS = [['hot', 'cold'], ['big', 'small'], ['up', 'down'], ['fast', 'slow'], ['happy', 'sad'], ['day', 'night'], ['open', 'closed'], ['full', 'empty'], ['old', 'new'], ['wet', 'dry'], ['loud', 'quiet'], ['early', 'late']];
function qOpposite(){ const [w, a] = pick(OPPOS); const others = shuffle(OPPOS.filter(x => x[0] !== w)).slice(0, 2).map(x => x[1]); return {t: `The opposite of <b>${w}</b> is ${BL}.`, a, ch: shuffle([a, ...others]), mcq: true, h: ['Opposite means completely different.', `If something is not ${w}, it is …`, `Think of ${w} and its partner word.`]}; }
const PAST = [['run', 'ran'], ['swim', 'swam'], ['eat', 'ate'], ['go', 'went'], ['see', 'saw'], ['jump', 'jumped'], ['play', 'played'], ['sing', 'sang'], ['write', 'wrote'], ['sleep', 'slept'], ['make', 'made'], ['take', 'took']];
function qPast(){ const [w, a] = pick(PAST); const e = w.endsWith('e'); const wrong = shuffle([e ? w + 'd' : w + 'ed', w + 's', e ? w.slice(0, -1) + 'ing' : w + 'ing'].filter(v => v !== a)).slice(0, 2); return {t: `Today I ${w}. Yesterday I ${BL}.`, a, ch: shuffle([a, ...wrong]), mcq: true, h: ['Yesterday means it already happened.', 'Many words add -ed, but some change.', `Say "Yesterday I …" out loud.`]}; }
const HOMO = [['There', 'is a cat on the wall.', ['Their', 'They\'re']], ['two', 'I have ___ hands.', ['to', 'too']], ['to', 'We went ___ the park.', ['two', 'too']], ['their', 'The children ate ___ lunch.', ['there', 'they\'re']], ['too', 'I want to come ___!', ['to', 'two']], ['see', 'I can ___ the sea.', ['sea', 'sees']], ['right', 'Write with your ___ hand.', ['write', 'rite']]];
function qHomophone(){ const [a, s, o] = pick(HOMO); const t = s.includes('___') ? s.replace('___', '<span class="blank">___</span>') : `<span class="blank">___</span> ${s}`; return {t: 'Which word fits?<br>' + t, a, ch: shuffle([a, ...o]), mcq: true, h: ['These words sound the same but mean different things.', 'Read the sentence with each word.', 'Which one makes sense?']}; }

RENDER.burst = q => {
  if (!RUN.bs || RUN.bs.q !== q) RUN.bs = {q, used: []};
  const B = RUN.bs; const typed = B.used.map(i => q.pool[i]);
  const n = q.pool.length, perRow = Math.ceil(n / 2);
  const t = q.tpl ? q.tpl.replace('____', clozeBoxes(q.word, typed)) : q.t;
  return `<div class="qcard" style="left:130px;top:84px;width:700px;min-height:150px"><div class="qt ${qClass(q.t)}">${t}</div></div>
    <div id="slots" style="position:absolute;left:0;right:0;top:${q.t.length > 80 ? 268 : 254}px;display:flex;justify-content:center;gap:8px">${q.word.split('').map((c, i) => `<div class="slot ${typed[i] ? 'f' : ''}">${typed[i] || ''}</div>`).join('')}</div>
    <div style="position:absolute;left:0;right:0;top:352px;display:grid;grid-template-columns:repeat(${perRow},76px);gap:12px;justify-content:center">${q.pool.map((c, i) => `<div class="lt ${B.used.includes(i) ? 'used' : ''}" data-act="bl:${i}">${c}</div>`).join('')}</div>
    <div style="position:absolute;right:30px;top:254px;display:flex;gap:10px"><div class="round blue" data-act="bdel" style="width:62px;height:62px">⌫</div></div>`;
};
ACT.bl = i => { if (!RUN || RUN.busy) return; i = +i; const B = RUN.bs, q = RUN.q; if (B.used.includes(i) || B.used.length >= q.word.length) return; B.used.push(i); renderBody();
  if (B.used.length === q.word.length){ const w = B.used.map(k => q.pool[k]).join('');
    if (w === q.word) right(); else { const s = stage.querySelector('#slots'); s.classList.add('bad'); setTimeout(() => { if (RUN && RUN.bs === B){ B.used = []; renderBody(); } }, 500); wrong(); } } };
ACT.bdel = () => { if (!RUN || RUN.busy) return; RUN.bs.used.pop(); renderBody(); };
SOLVE.burst = q => { const used = []; for (const c of q.word){ const i = q.pool.findIndex((x, j) => x === c && !used.includes(j)); used.push(i); } RUN.bs.used = used.slice(0, -1); renderBody(); ACT.bl(used[used.length - 1]); };

PLANETS.lexi = {name: 'PLANET LEXI', cols: ['#fff0f8', '#ff6fb0', '#a8236a'], ring: '#7fdcff',
  type: id => { const n = +id; return n % 10 === 0 ? 'boss' : 'quiz'; },
  q: key => {
    const st = stageOf(key);
    if (st === 0){ const n = +key.slice(1); return n <= 8 ? pick([qLetterTap, qLetterTap, qPicStarts])() : pick([qLetterTap, qPicStarts, qFirstSound, () => qBurstPic(4, 3)])(); }
    const n = +key;
    if (st === 1) return n <= 5 ? pick([() => qBurstPic(6, 4), qFirstSound, qRhyme, qNextLetter])() : pick([() => qBurstPic(8, 5), () => qBurstPic(8, 4), qRhyme, qFirstSound, qPlural])();
    if (st === 2) return pick([() => qBurstPic(10, 7, 4), () => qBurstPic(10, 7, 5), qRhyme, qPlural, qOpposite, () => qBurstCloze(CLOZE3.slice(0, 12), 10)])();
    if (st === 3) return pick([() => qBurstCloze(CLOZE3, 12), () => qBurstCloze(CLOZE3, 12), qSpelling, qPast, qOpposite, qPlural])();
    return pick([() => qBurstCloze(CLOZE4, 12), () => qBurstCloze(CLOZE4, 12), qSpelling, qHomophone, qPast])();
  }};

/* ================= PLANET CHINESE (simplified, with pinyin) ================= */
const zh = (c, p) => `<ruby class="zh">${c}<rt>${p}</rt></ruby>`;
const ZNUM = [['一', 'yī'], ['二', 'èr'], ['三', 'sān'], ['四', 'sì'], ['五', 'wǔ'], ['六', 'liù'], ['七', 'qī'], ['八', 'bā'], ['九', 'jiǔ'], ['十', 'shí']];
function znum(n){ if (n <= 10) return ZNUM[n - 1]; if (n < 20) return ['十' + ZNUM[n - 11][0], 'shí' + ZNUM[n - 11][1]]; return ['二十', 'èrshí']; }
function qZCount(max){ const n = rnd(1, max), it = pick(LIFT_ITEMS); const opts = {}; [...new Set([n, Math.max(1, n - 1), Math.min(10, n + 1), rnd(1, max)])].slice(0, 3).forEach(v => opts[v] = zh(...znum(v)));
  return {t: '有几个？ <span class="py">Yǒu jǐ gè? How many?</span>', pic: picRow(it, n, n > 6 ? 3 : 4), picCh: true, a: String(n), ch: shuffle(Object.keys(opts)), opts, mcq: true, al: znum(n)[0] + ' ' + znum(n)[1],
    h: ['Count the pictures first.', `${n} in Chinese is ${znum(n)[1]}.`, `Look for ${znum(n)[0]}.`]}; }
function qZToNum(max){ const n = rnd(1, max); return {t: `${zh(...znum(n))} 是几？<span class="py">Which number is this?</span>`, a: n, ch: shuffle([...new Set([n, n > 1 ? n - 1 : n + 2, n < max ? n + 1 : n - 2])]), mcq: true, h: [`Say it: ${znum(n)[1]}.`, n <= 10 ? 'Count: yī, èr, sān, sì, wǔ, liù, qī, bā, jiǔ, shí.' : '十 means ten, then add the next number.', `It is between ${n - 1} and ${n + 1}.`]}; }
function qNumToZ(max){ const n = rnd(1, max); const opts = {}; shuffle([...new Set([n, Math.max(1, n - 1), Math.min(max, n + 1), rnd(1, max)])]).slice(0, 3).forEach(v => opts[v] = zh(...znum(v))); if (!opts[n]) opts[n] = zh(...znum(n));
  return {t: `Which one is <b style="font-size:1.4em">${n}</b>?`, picCh: true, a: String(n), ch: shuffle(Object.keys(opts)), opts, mcq: true, al: znum(n).join(' '), h: [`${n} is said ${znum(n)[1]}.`, 'Count on your fingers in Chinese.', `Look for ${znum(n)[0]}.`]}; }
const LIANG_EASY = [['只', 'zhī', '猫', 'māo', 'cat'], ['个', 'gè', '苹果', 'píngguǒ', 'apple'], ['本', 'běn', '书', 'shū', 'book'], ['根', 'gēn', '香蕉', 'xiāngjiāo', 'banana'], ['颗', 'kē', '星星', 'xīngxing', 'star'], ['个', 'gè', '鸡蛋', 'jīdàn', 'egg'], ['瓶', 'píng', '牛奶', 'niúnǎi', 'milk'], ['块', 'kuài', '饼干', 'bǐnggān', 'cookie'], ['个', 'gè', '蛋糕', 'dàngāo', 'cupcake'], ['串', 'chuàn', '葡萄', 'pútao', 'grapes']];
const LIANG_HARD = [['张', 'zhāng', '纸', 'zhǐ', 'a piece of paper'], ['把', 'bǎ', '伞', 'sǎn', 'an umbrella'], ['件', 'jiàn', '衣服', 'yīfu', 'a piece of clothing'], ['朵', 'duǒ', '花', 'huā', 'a flower'], ['辆', 'liàng', '车', 'chē', 'a car'], ['双', 'shuāng', '鞋', 'xié', 'a pair of shoes'], ['支', 'zhī', '笔', 'bǐ', 'a pen'], ['头', 'tóu', '牛', 'niú', 'a cow'], ['条', 'tiáo', '鱼', 'yú', 'a fish'], ['杯', 'bēi', '水', 'shuǐ', 'a cup of water'], ['棵', 'kē', '树', 'shù', 'a tree'], ['座', 'zuò', '山', 'shān', 'a mountain'], ['片', 'piàn', '叶子', 'yèzi', 'a leaf'], ['匹', 'pǐ', '马', 'mǎ', 'a horse'], ['条', 'tiáo', '裤子', 'kùzi', 'a pair of trousers'], ['块', 'kuài', '蛋糕', 'dàngāo', 'a slice of cake']];
const MW_PY = {'只': 'zhī', '个': 'gè', '本': 'běn', '根': 'gēn', '颗': 'kē', '瓶': 'píng', '块': 'kuài', '串': 'chuàn', '张': 'zhāng', '把': 'bǎ', '件': 'jiàn', '朵': 'duǒ', '辆': 'liàng', '双': 'shuāng', '支': 'zhī', '头': 'tóu', '条': 'tiáo', '杯': 'bēi', '棵': 'kē', '座': 'zuò', '片': 'piàn', '匹': 'pǐ'};
function qLiang(hard){
  const list = hard ? LIANG_HARD : LIANG_EASY; const [mw, mpy, n, npy, extra] = pick(list);
  const others = shuffle([...new Set(list.map(x => x[0]).filter(x => x !== mw))]).slice(0, 2); const opts = {}; shuffle([mw, ...others]).forEach(x => opts[x] = zh(x, MW_PY[x]));
  return {t: `${zh('一', 'yī')} <span class="blank">＿</span> ${zh(n, npy)}`, pic: hard ? `<div class="sub" style="color:#8a7ab8">${extra}</div>` : (IT[extra] ? isprite(extra, 5) : sprite(extra, 6)), picCh: true, a: mw, ch: Object.keys(opts), opts, mcq: true, al: `一${mw}${n} (yī ${mpy} ${npy})`,
    h: ['量词 (liàngcí) are measure words that go between a number and a thing.', hard ? 'Flat things use 张, things with handles use 把, flowers use 朵.' : 'Animals often use 只. Many things use 个.', `The answer sounds like "${mpy}".`]};
}
const WRITE_EASY = [['一', 'yī', 'one'], ['二', 'èr', 'two'], ['三', 'sān', 'three'], ['人', 'rén', 'person'], ['大', 'dà', 'big'], ['小', 'xiǎo', 'small'], ['口', 'kǒu', 'mouth'], ['日', 'rì', 'sun'], ['月', 'yuè', 'moon'], ['山', 'shān', 'mountain'], ['水', 'shuǐ', 'water'], ['火', 'huǒ', 'fire'], ['木', 'mù', 'wood'], ['上', 'shàng', 'up'], ['下', 'xià', 'down'], ['中', 'zhōng', 'middle'], ['天', 'tiān', 'sky'], ['手', 'shǒu', 'hand']];
const WRITE_HARD = [['朋', 'péng', 'friend'], ['春', 'chūn', 'spring'], ['想', 'xiǎng', 'think'], ['好', 'hǎo', 'good'], ['我', 'wǒ', 'I, me'], ['们', 'men', '(more than one)'], ['家', 'jiā', 'home'], ['学', 'xué', 'learn'], ['爱', 'ài', 'love'], ['看', 'kàn', 'look'], ['书', 'shū', 'book'], ['花', 'huā', 'flower'], ['雨', 'yǔ', 'rain'], ['鸟', 'niǎo', 'bird'], ['鱼', 'yú', 'fish'], ['红', 'hóng', 'red'], ['星', 'xīng', 'star'], ['飞', 'fēi', 'fly']];
function qWrite(hard, memory){ const [c, p, m] = pick(hard ? WRITE_HARD : WRITE_EASY);
  return {kind: 'write', t: memory ? `Write <b>${p}</b> (${m}) from memory` : `Trace ${zh(c, p)} (${m})`, ch1: c, py: p, mean: m, memory, a: c, al: `${c} (${p})`,
    h: [`${c} means "${m}" and is said ${p}.`, 'Write from top to bottom, and left to right.', `Peek: <span class="zh" style="font-size:40px">${c}</span>`]}; }
const TIANCHONG = [['我每天坐校车___学校。', 'Wǒ měitiān zuò xiàochē ___ xuéxiào.', '去', ['来', '吃'], 'I take the school bus ___ school every day.'], ['妈妈在厨房___饭。', 'Māma zài chúfáng ___ fàn.', '做', ['看', '跑'], 'Mum is ___ (making) food in the kitchen.'], ['小鸟在天上___。', 'Xiǎo niǎo zài tiān shàng ___.', '飞', ['游', '走'], 'The little bird ___ in the sky.'], ['小鱼在水里___。', 'Xiǎo yú zài shuǐ lǐ ___.', '游', ['飞', '跳'], 'The little fish ___ in the water.'], ['下雨了，我打开___。', 'Xià yǔ le, wǒ dǎkāi ___.', '伞', ['鞋', '笔'], 'It is raining. I open my ___.'], ['我和朋友一起___球。', 'Wǒ hé péngyou yìqǐ ___ qiú.', '踢', ['喝', '读'], 'My friend and I ___ a ball together.'], ['哥哥在房间里___书。', 'Gēge zài fángjiān lǐ ___ shū.', '看', ['吃', '洗'], 'My big brother ___ a book in his room.'], ['冬天很___，我们穿大衣。', 'Dōngtiān hěn ___, wǒmen chuān dàyī.', '冷', ['热', '高'], 'Winter is very ___. We wear coats.'], ['我渴了，想___水。', 'Wǒ kě le, xiǎng ___ shuǐ.', '喝', ['吃', '写'], 'I am thirsty and want to ___ water.'], ['老师在黑板上___字。', 'Lǎoshī zài hēibǎn shàng ___ zì.', '写', ['唱', '洗'], 'The teacher ___ words on the board.'], ['天黑了，月___出来了。', 'Tiān hēi le, yuè___ chūlái le.', '亮', ['光', '白'], 'It is dark, the moon has come out.'], ['我饿了，想___饭。', 'Wǒ è le, xiǎng ___ fàn.', '吃', ['喝', '穿'], 'I am hungry and want to ___ food.']];
const ZPY = {'去': 'qù', '来': 'lái', '吃': 'chī', '做': 'zuò', '看': 'kàn', '跑': 'pǎo', '飞': 'fēi', '游': 'yóu', '走': 'zǒu', '跳': 'tiào', '伞': 'sǎn', '鞋': 'xié', '笔': 'bǐ', '踢': 'tī', '喝': 'hē', '读': 'dú', '洗': 'xǐ', '冷': 'lěng', '热': 'rè', '高': 'gāo', '写': 'xiě', '唱': 'chàng', '亮': 'liàng', '光': 'guāng', '白': 'bái', '穿': 'chuān'};
function qTian(){ const [s, py, a, o, en] = pick(TIANCHONG); const opts = {}; shuffle([a, ...o]).forEach(x => opts[x] = zh(x, ZPY[x]));
  return {t: `<span class="zh" style="font-size:34px">${s.replace('___', '<span class="blank">＿</span>')}</span><span class="py">${py}</span>`, picCh: true, a, ch: Object.keys(opts), opts, mcq: true, al: `${a} (${ZPY[a]})`, fillPy: ZPY[a],
    h: [`In English: "${en}"`, 'Read the sentence with each word. Which one makes sense?', `The answer sounds like "${ZPY[a]}".`]}; }
const BIAODIAN = [['你叫什么名字', 'Nǐ jiào shénme míngzi', '？'], ['今天天气真好', 'Jīntiān tiānqì zhēn hǎo', '！'], ['我是一年级的学生', 'Wǒ shì yī niánjí de xuésheng', '。'], ['你喜欢吃苹果吗', 'Nǐ xǐhuan chī píngguǒ ma', '？'], ['哇，好漂亮的花啊', 'Wa, hǎo piàoliang de huā a', '！'], ['我家有三口人', 'Wǒ jiā yǒu sān kǒu rén', '。'], ['你今年几岁', 'Nǐ jīnnián jǐ suì', '？'], ['小心', 'Xiǎoxīn', '！'], ['妈妈买了苹果和香蕉', 'Māma mǎi le píngguǒ hé xiāngjiāo', '。'], ['这是谁的书包', 'Zhè shì shéi de shūbāo', '？'], ['太好了', 'Tài hǎo le', '！'], ['我每天早上七点起床', 'Wǒ měitiān zǎoshang qī diǎn qǐchuáng', '。']];
function qBiao(){ const [s, py, a] = pick(BIAODIAN); const opts = {'。': '<span class="punc">。</span><small>句号<br>jùhào</small>', '？': '<span class="punc">？</span><small>问号<br>wènhào</small>', '！': '<span class="punc">！</span><small>感叹号<br>gǎntànhào</small>'};
  return {t: `<span class="zh" style="font-size:34px">${s}<span class="blank">＿</span></span><span class="py">${py}</span>`, picCh: true, a, ch: ['。', '？', '！'], opts, mcq: true, al: a, fill: a,
    h: ['标点符号 (biāodiǎn fúhào) are punctuation marks.', 'Is it asking something? Words like 吗, 什么, 几, 谁 mean it is a question.', 'Is it a strong feeling, like surprise or "wow"? Use ！ Otherwise use 。']}; }
const CHENGYU = [['一心一意', 'yì xīn yí yì', 4, '意', 'with all your heart'], ['五颜六色', 'wǔ yán liù sè', 4, '色', 'very colourful'], ['七上八下', 'qī shàng bā xià', 4, '下', 'feeling nervous'], ['人山人海', 'rén shān rén hǎi', 4, '海', 'very crowded'], ['自言自语', 'zì yán zì yǔ', 4, '语', 'talking to yourself'], ['画蛇添足', 'huà shé tiān zú', 4, '足', 'spoiling something by adding too much'], ['守株待兔', 'shǒu zhū dài tù', 4, '兔', 'waiting for luck instead of working'], ['对牛弹琴', 'duì niú tán qín', 4, '琴', 'talking to someone who doesn\'t understand'], ['井底之蛙', 'jǐng dǐ zhī wā', 4, '蛙', 'someone who only knows a little of the world'], ['一石二鸟', 'yì shí èr niǎo', 4, '鸟', 'getting two things done at once'], ['半途而废', 'bàn tú ér fèi', 4, '废', 'giving up halfway'], ['三心二意', 'sān xīn èr yì', 4, '意', 'not paying full attention'], ['九牛一毛', 'jiǔ niú yì máo', 4, '毛', 'a tiny part of something huge'], ['亡羊补牢', 'wáng yáng bǔ láo', 4, '牢', 'fixing a problem after it happens']];
const CY_PY = {'意': 'yì', '色': 'sè', '下': 'xià', '海': 'hǎi', '语': 'yǔ', '足': 'zú', '兔': 'tù', '琴': 'qín', '蛙': 'wā', '鸟': 'niǎo', '废': 'fèi', '毛': 'máo', '牢': 'láo'};
function qChengyu(){ const [w, py, , a, en] = pick(CHENGYU); const others = shuffle([...new Set(CHENGYU.map(x => x[3]).filter(x => x !== a))]).slice(0, 2); const opts = {}; shuffle([a, ...others]).forEach(x => opts[x] = zh(x, CY_PY[x]));
  return {t: `<span class="zh" style="font-size:44px">${w.slice(0, 3)}<span class="blank">＿</span></span><span class="py">${py.split(' ').slice(0, 3).join(' ')} ___ · "${en}"</span>`, picCh: true, a, ch: Object.keys(opts), opts, mcq: true, al: `${w} (${py})`, fillPy: CY_PY[a],
    h: ['成语 (chéngyǔ) are four-character sayings.', `It means "${en}".`, `The last sound is "${CY_PY[a]}".`]}; }

RENDER.write = q => {
  return `<div class="qcard" style="left:30px;top:90px;width:360px;min-height:150px"><div class="qt mid">${q.t}</div></div>
    <div style="position:absolute;left:30px;top:270px;width:360px;display:flex;flex-direction:column;gap:12px" id="wbtns">
      <div class="btn grey" data-act="wclear">Clear</div><div class="btn green" data-act="wdone">Done</div></div>
    <div class="tzg" style="left:430px;top:88px">${q.memory ? '' : `<div class="ghost">${q.ch1}</div>`}<canvas id="wpad" width="440" height="440"></canvas></div>`;
};
function wpadInit(){
  const c = stage.querySelector('#wpad'); if (!c || c.dataset.ok) return; c.dataset.ok = 1; const x = c.getContext('2d'); x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#2a1440'; x.lineWidth = 18; let down = false, pts = 0;
  const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  c.addEventListener('pointerdown', e => { down = true; c.setPointerCapture(e.pointerId); const [a, b] = pos(e); x.beginPath(); x.moveTo(a, b); x.lineTo(a + .1, b + .1); x.stroke(); });
  c.addEventListener('pointermove', e => { if (!down) return; const [a, b] = pos(e); x.lineTo(a, b); x.stroke(); pts++; RUN && (RUN.wpts = pts); });
  c.addEventListener('pointerup', () => { down = false; });
}
ACT.wclear = () => { const c = stage.querySelector('#wpad'); if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height); if (RUN) RUN.wpts = 0; };
ACT.wdone = () => { if (!RUN || RUN.busy) return; const q = RUN.q;
  if ((RUN.wpts || 0) < 8) return toast('Write the character in the box first!', 1500);
  if (!q.memory){ RUN.wpts = 0; return right(); }
  modal(`<div style="display:flex;flex-direction:column;align-items:center;gap:12px">Check your writing!<div style="display:flex;align-items:center;gap:20px"><div class="zh" style="font-size:110px;line-height:1.1">${q.ch1}</div><div style="font-size:20px">${q.py}<br>${q.mean}</div></div>Does yours look the same?<div style="display:flex;gap:14px"><div class="btn grey" data-act="wagain">Try again</div><div class="btn green" data-act="wgot">I got it!</div></div></div>`); };
ACT.wgot = () => { closeModal(); RUN.wpts = 0; right(); };
ACT.wagain = () => { closeModal(); ACT.wclear(); };
SOLVE.write = q => { RUN.wpts = 20; if (q.memory){ ACT.wdone(); ACT.wgot(); } else ACT.wdone(); };

PLANETS.chinese = {name: 'PLANET CHINESE', cols: ['#fff3d6', '#ff5c5c', '#a81f2a'], ring: '#ffd23f',
  type: id => { const n = +id; return n % 10 === 0 ? 'boss' : 'quiz'; },
  q: key => {
    const st = stageOf(key);
    if (st === 0){ const n = +key.slice(1); return n <= 8 ? qZCount(5) : pick([() => qZCount(10), () => qNumToZ(10)])(); }
    const n = +key;
    if (st === 1) return pick([() => qZCount(10), () => qNumToZ(10), () => qZToNum(10), () => qLiang(false), () => qWrite(false, false)])();
    if (st === 2) return pick([() => qLiang(false), () => qWrite(false, false), () => qZToNum(20), () => qLiang(n > 15), () => qWrite(false, n > 17)])();
    if (st === 3) return pick([() => qLiang(true), () => qWrite(true, n > 27), qTian, qBiao, () => qWrite(false, true)])();
    return pick([qChengyu, qChengyu, qTian, () => qLiang(true), () => qWrite(true, true), qBiao])();
  }};

/* ================= PLANET BRAINY (Puzzle Dome) ================= */
const WS_WORDS = {1: ['cat', 'dog', 'sun', 'hat', 'bus', 'pig', 'cup', 'red', 'egg', 'bed'], 2: ['star', 'moon', 'ship', 'fish', 'frog', 'cake', 'milk', 'book', 'tree', 'ball'], 3: ['planet', 'rocket', 'comet', 'orbit', 'alien', 'earth', 'stars', 'space', 'moon', 'light'], 4: ['galaxy', 'gravity', 'meteor', 'nebula', 'saturn', 'jupiter', 'astronaut', 'telescope', 'eclipse', 'crater']};
function qSearch(st){
  const N = st <= 1 ? 6 : st === 2 ? 7 : 8; const count = st <= 1 ? 3 : st === 2 ? 4 : 5;
  const dirs = st >= 4 ? [[0, 1], [1, 0], [1, 1]] : [[0, 1], [1, 0]];
  for (let tries = 0; tries < 50; tries++){
    const g = Array.from({length: N}, () => Array(N).fill(null)); const placed = [];
    for (const w of shuffle(WS_WORDS[Math.max(1, st)].filter(w => w.length <= N))){
      if (placed.length >= count) break;
      for (let k = 0; k < 40; k++){ const [dy, dx] = pick(dirs); const y = rnd(0, N - 1 - dy * (w.length - 1)), x = rnd(0, N - 1 - dx * (w.length - 1));
        if ([...w].every((c, i) => { const v = g[y + dy * i][x + dx * i]; return v === null || v === c; })){ [...w].forEach((c, i) => g[y + dy * i][x + dx * i] = c); placed.push({w, y, x, dy, dx}); break; } }
    }
    if (placed.length < count) continue;
    const fillers = 'abcdefghiklmnoprstuw'; for (const r of g) for (let i = 0; i < N; i++) if (r[i] === null) r[i] = pick(fillers.split(''));
    return {kind: 'search', t: 'Word search', g, placed, N, a: placed.map(p => p.w).join(', '), al: placed.map(p => p.w).join(', '),
      h: ['Tap the first letter of a word, then its last letter.', st >= 4 ? 'Words go across, down, or diagonally.' : 'Words go across or down.', `Look for "${placed[0].w}". It starts with "${placed[0].w[0]}".`]};
  }
  return qSearch(st);
}
RENDER.search = q => {
  if (!RUN.ws || RUN.ws.q !== q) RUN.ws = {q, found: [], sel: null};
  const W = RUN.ws; const cs = q.N <= 6 ? 66 : q.N === 7 ? 60 : 54;
  const onCells = new Set(); W.found.forEach(p => { for (let i = 0; i < p.w.length; i++) onCells.add((p.y + p.dy * i) + ',' + (p.x + p.dx * i)); });
  return `<div class="paper" style="left:30px;top:90px;width:250px;padding:16px"><div class="lbl">Find these words</div>${q.placed.map(p => `<div class="li ${W.found.includes(p) ? 'tick' : ''}"><span style="font-family:Pix;font-size:16px">${p.w}</span></div>`).join('')}</div>
    <div class="wsgrid" style="left:${300 + (640 - q.N * (cs + 4)) / 2}px;top:90px;grid-template-columns:repeat(${q.N},${cs}px)">${q.g.map((r, y) => r.map((c, x) => `<div class="wsc ${onCells.has(y + ',' + x) ? 'on' : ''} ${W.sel && W.sel[0] === y && W.sel[1] === x ? 'sel' : ''}" style="height:${cs}px;font-size:${cs * .42}px" data-act="ws:${y}:${x}">${c}</div>`).join('')).join('')}</div>`;
};
ACT.ws = (y, x) => { if (!RUN || RUN.busy) return; y = +y; x = +x; const W = RUN.ws, q = RUN.q;
  if (!W.sel){ W.sel = [y, x]; return renderBody(); }
  const [y0, x0] = W.sel; W.sel = null; if (y0 === y && x0 === x) return renderBody();
  const hit = q.placed.find(p => !W.found.includes(p) && ((p.y === y0 && p.x === x0 && p.y + p.dy * (p.w.length - 1) === y && p.x + p.dx * (p.w.length - 1) === x) || (p.y === y && p.x === x && p.y + p.dy * (p.w.length - 1) === y0 && p.x + p.dx * (p.w.length - 1) === x0)));
  if (hit){ W.found.push(hit); renderBody(); if (W.found.length === q.placed.length) right(); else popText(pick(PRAISE), 120); }
  else { renderBody(); const g = stage.querySelector('.wsgrid'); g.classList.add('bad'); RUN.mistakes++; RUN.combo = 0; renderTop(); } };
SOLVE.search = q => { for (const p of q.placed){ ACT.ws(p.y, p.x); ACT.ws(p.y + p.dy * (p.w.length - 1), p.x + p.dx * (p.w.length - 1)); } };

const CODE_ICONS = ['star', 'moon', 'rocket', 'apple', 'cat', 'ball', 'gift', 'egg', 'bulb', 'cupcake', 'donut', 'dino'];
const CODE_WORDS = {1: ['cat', 'dog', 'sun', 'hat', 'bus', 'pig', 'cup', 'map', 'hen', 'box'], 2: ['star', 'moon', 'fish', 'frog', 'cake', 'ship', 'jump', 'play', 'tree', 'gold'], 3: ['planet', 'rocket', 'comet', 'happy', 'smile', 'cloud', 'water', 'party', 'magic', 'robot'], 4: ['galaxy', 'meteor', 'friend', 'jungle', 'pirate', 'castle', 'secret', 'puzzle', 'wizard', 'dragon']};
function qCode(st){
  const words = CODE_WORDS[Math.max(1, st)]; const w = pick(words); const letters = [...new Set(w.split(''))];
  const icons = shuffle(CODE_ICONS).slice(0, letters.length); const map = {}; letters.forEach((c, i) => map[c] = icons[i]);
  const decoys = shuffle(words.filter(x => x !== w && x.length === w.length)).slice(0, 2); while (decoys.length < 2) decoys.push(w.split('').reverse().join('') === w ? w + 's' : w.split('').reverse().join(''));
  const key = shuffle(letters).map(c => `<div class="ck">${isprite(map[c], 3.2)}<b>=</b><span>${c}</span></div>`).join('');
  return {t: `<div style="font-size:22px;margin-bottom:6px">Crack the secret code!</div><div class="ckey">${key}</div><div class="code">${w.split('').map(c => `<div class="cbox">${isprite(map[c], 4.2)}</div>`).join('')}</div>`, a: w, ch: shuffle([w, ...decoys.slice(0, 2)]), mcq: true, codeQ: true,
    h: ['Each picture stands for one letter.', `The first picture is "${w[0]}".`, `The word starts "${w.slice(0, 2)}".`]};
}
const ICOL = {apple: 'red', strawberry: 'red', banana: 'yellow', cheese: 'yellow', star: 'yellow', carrot: 'orange', grapes: 'purple', milk: 'white', egg: 'white', dino: 'green', cupcake: 'pink', donut: 'pink', ball: 'red', rocket: 'white', moon: 'yellow', cat: 'yellow', juice: 'green', bread: 'brown', cookie: 'brown', bone: 'white', gift: 'pink', bulb: 'yellow', basket: 'pink', icecream: 'pink', rainbow: 'many colours', bow: 'pink'};
function qISpy(st){
  const all = shuffle(Object.keys(ICOL)); let target, items, clue;
  if (st === 0){ for (const t of all){ const col = ICOL[t]; const others = all.filter(k => k !== t && ICOL[k] !== col).slice(0, 7); if (others.length >= 7){ target = t; items = shuffle([t, ...others]); clue = `something <b>${col}</b>`; break; } } }
  else { for (const t of all){ const l = t[0]; const others = all.filter(k => k !== t && k[0] !== l).slice(0, st >= 3 ? 11 : 9); if (others.length >= (st >= 3 ? 11 : 9)){ target = t; items = shuffle([t, ...others]); clue = `something beginning with <b>${l}</b>`; break; } } }
  const pos = []; const cols = items.length > 8 ? 4 : 4; items.forEach((k, i) => pos.push([60 + (i % cols) * 220 + rnd(-30, 30), 250 + Math.floor(i / cols) * 105 + rnd(-10, 10)]));
  return {kind: 'ispy', t: `I spy with my little eye … ${clue}!`, items, pos, a: target, al: `the ${target === 'icecream' ? 'ice cream' : target === 'donut' ? 'doughnut' : target}`,
    h: ['Look at every picture carefully.', st === 0 ? `Look for the ${ICOL[target]} one.` : `Say the name of each picture. Which starts with "${target[0]}"?`, `It is in the ${pos[items.indexOf(target)][0] < 480 ? 'left' : 'right'} half.`]};
}
RENDER.ispy = q => `<div class="qcard" style="left:130px;top:84px;width:700px;min-height:120px"><div class="qt mid">${q.t}</div></div>
  ${q.items.map((k, i) => `<div class="spy" id="spy${i}" data-act="spy:${i}" style="left:${q.pos[i][0]}px;top:${q.pos[i][1]}px">${isprite(k, 6)}</div>`).join('')}`;
ACT.spy = i => { if (!RUN || RUN.busy) return; const q = RUN.q, el = stage.querySelector('#spy' + i);
  if (q.items[+i] === q.a){ el.classList.add('found'); right(); } else { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); wrong(); } };
SOLVE.ispy = q => ACT.spy(q.items.indexOf(q.a));

const PCOLS = {r: '#ff4f6d', b: '#3fb6ff', y: '#ffd23f', g: '#6fdc5a', p: '#b57bff'};
function qPattern(st){
  if (st >= 2 && Math.random() < .55){ // number patterns
    const kinds = st === 2 ? [2, 5, 10, -1, -2] : st === 3 ? [3, 4, 5, 10, -5, -10, 25] : [3, 4, 6, 50, 100, -3, 'x2'];
    const k = pick(kinds); let a0 = k === 'x2' ? rnd(1, 4) : k < 0 ? rnd(30, 60) : rnd(0, 20); const seq = [a0];
    for (let i = 0; i < 4; i++) seq.push(k === 'x2' ? seq[i] * 2 : seq[i] + k);
    const ans = seq.pop(); return {t: `What comes next?<div class="seq">${seq.join(', ')}, <span class="blank">?</span></div>`, a: ans, ch: choices(ans, 4, [ans + (k === 'x2' ? 2 : k), ans - 1]), mcq: true,
      h: ['Look at how each number changes.', k === 'x2' ? 'Each number is double the one before.' : `Find the difference between two numbers next to each other.`, k === 'x2' ? `${seq[3]} × 2 = ?` : `It goes ${k > 0 ? 'up' : 'down'} by ${Math.abs(k)} each time.`]};
  }
  const shapes = ['circle', 'square', 'triangle', 'star', 'heart']; const colKeys = Object.keys(PCOLS);
  const unitLen = st === 0 ? 2 : pick([2, 3, 3]); const types = st === 0 ? ['col'] : ['col', 'shape', 'both'];
  const ty = pick(types); const units = []; const usedS = shuffle(shapes), usedC = shuffle(colKeys);
  let unit = Array.from({length: unitLen}, (_, i) => ({s: ty === 'col' ? 'circle' : usedS[i], c: ty === 'shape' ? usedC[0] : usedC[i]}));
  if (st >= 2 && unitLen === 2 && Math.random() < .4) unit = [unit[0], unit[0], unit[1]]; // AAB
  const len = unit.length * 2 + 1; const seq = Array.from({length: len}, (_, i) => unit[i % unit.length]); const ans = seq.pop();
  const key = u => u.s + '-' + u.c; const opts = {}; opts[key(ans)] = shapeSvg(ans.s, PCOLS[ans.c], 4.4);
  const pool = shuffle(shapes.flatMap(s => colKeys.map(c => ({s, c})))).filter(u => key(u) !== key(ans) && (ty !== 'col' || u.s === 'circle') && (ty !== 'shape' || u.c === ans.c));
  for (const u of [...unit.filter(u => key(u) !== key(ans)), ...pool]){ if (Object.keys(opts).length >= 3) break; opts[key(u)] = shapeSvg(u.s, PCOLS[u.c], 4.4); }
  return {t: `What comes next?<div class="seq">${seq.map(u => shapeSvg(u.s, PCOLS[u.c], 3.6)).join('')}<span class="blank" style="font-size:40px">?</span></div>`, picCh: true, a: key(ans), ch: shuffle(Object.keys(opts)), opts, mcq: true, al: 'the next shape in the pattern',
    h: ['Say the pattern out loud.', `The pattern repeats every ${unit.length}.`, 'Find where the pattern starts again.']};
}
const CATS = {fruit: ['apple', 'banana', 'grapes', 'strawberry'], sweet: ['cookie', 'donut', 'cupcake', 'icecream'], space: ['rocket', 'moon', 'star'], animal: ['cat', 'dino'], drink: ['milk', 'juice']};
const CATN = {fruit: 'fruit', sweet: 'sweet treats', space: 'space things', animal: 'animals', drink: 'drinks'};
function qOdd(){ const cs = shuffle(Object.keys(CATS).filter(c => CATS[c].length >= 3)); const main = cs[0]; const odd = pick(CATS[pick(Object.keys(CATS).filter(c => c !== main))]);
  const items = shuffle([...shuffle(CATS[main]).slice(0, 3), odd]); const o = {}; items.forEach(k => o[k] = `<div style="padding:4px">${isprite(k, 4.6)}</div>`);
  return {t: 'Which one does not belong?', picCh: true, a: odd, ch: items, opts: o, mcq: true, al: odd, h: ['Three of them belong to the same group.', `Three of them are ${CATN[main]}.`, 'Find the one that is different.']}; }

PLANETS.brainy = {name: 'PLANET BRAINY', cols: ['#f3e6ff', '#b57bff', '#5a2fb0'], ring: '#7cf29a',
  type: id => { const n = +id; return n % 10 === 0 ? 'boss' : 'quiz'; },
  q: key => {
    const st = stageOf(key);
    if (st === 0) return pick([() => qISpy(0), () => qPattern(0), qOdd])();
    return pick([() => qSearch(st), () => qCode(st), () => qISpy(st), () => qPattern(st), qOdd, () => qPattern(st)])();
  }};
