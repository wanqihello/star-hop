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
const dTime = (h24, m) => { h24 = ((Math.round(h24) % 24) + 24) % 24; m = Math.round(m); return `${h12(h24)}.${String(m).padStart(2, '0')} ${h24 < 12 ? 'am' : 'pm'}`; };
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
  ['{N} is at school. It is snack time in the middle of the morning.', 10, 10, 'The middle of the morning is am.'],
];
function story(step){ const [txt, a, b, why] = pick(STORIES); const [N, He, his] = pick(KIDS);
  const h = rnd(a, b), m = step >= 60 ? 0 : step >= 30 ? step * rnd(0, 60 / step - 1) : step * rnd(1, 60 / step - 1);
  return {txt: txt.replace(/\{N\}/g, N).replace(/\{He\}/g, He).replace(/\{his\}/g, his), h, m, why}; }
/* Wrong choices must be clearly different, never 7.08 / 7.09 / 7.10: the other am/pm, the hands mixed up,
   an hour out, or a quarter of an hour out. Times are always whole minutes in "7.05 am" form. */
function storyChoices(h, m, step){
  const key = (a, b) => a + ':' + b; const s = new Map([[key(h, m), [h, m]]]);
  const flip = (h + 12) % 24, off = Math.max(15, step);
  const cands = [[flip, m], [(h + 1) % 24, m], [(h + 23) % 24, m], [h, (m + off) % 60], [h, (m + 60 - off) % 60]];
  if (m % 5 === 0 && m) cands.splice(1, 0, [((m / 5) % 12) + (h >= 12 ? 12 : 0), (h12(h) * 5) % 60]); /* hour and minute hands swapped */
  const far = (a, b) => [...s.values()].every(([x, y]) => Math.abs((x * 60 + y) - (a * 60 + b)) >= 10);
  for (const [a, b] of cands){ if (s.size >= 4) break; if (Number.isInteger(a) && Number.isInteger(b) && b % 5 === 0 && far(a, b)) s.set(key(a, b), [a, b]); }
  return shuffle([...s.values()]).map(([a, b]) => dTime(a, b));
}
function qStoryClock(step){
  const {txt, h, m, why} = story(step);
  return {t: `${txt} What time is it now?`, pic: clockPh(h12(h), m, 2), a: dTime(h, m), ch: storyChoices(h, m, step), mcq: true, al: dTime(h, m),
    h: ['The short blue hand shows the hour. The long pink hand shows the minutes.', m % 5 ? `Count in 5s from 12 to the last big number before the long hand, then count the small marks one by one.` : `Count the minutes in 5s round from 12 to the long hand. ${m === 0 ? 'It points to 12, so that is 00.' : ''}`, why]};
}
function qSetStory(step){
  const {txt, h, m, why} = story(step); const words = Math.random() < .5 && m % 5 === 0 && m !== 0;
  const say = words ? `It is ${minsTo(h, m)}.` : `It is ${dTime(h, m)}.`;
  return {kind: 'clockset', t: `${txt} ${say} Show this time on the clock.`, a: h12(h) + ':' + m, th: h12(h), tm: m, step, al: dTime(h, m),
    h: ['Move the long pink hand first, then the short blue hand.', m === 0 ? `For o'clock, the long hand points to 12.` : m % 5 ? `${m} minutes past: the long hand is ${m % 5} small mark${m % 5 > 1 ? 's' : ''} after the ${Math.floor(m / 5) || 12}.` : `${m} minutes past: the long hand points to ${m / 5}.`, `The short hand goes ${m ? 'just past' : 'to'} ${h12(h)}.`]};
}
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function randTime(step){ return [rnd(1, 12), step >= 60 ? 0 : step >= 30 ? step * rnd(0, 60 / step - 1) : step * rnd(1, 60 / step - 1)]; }
function timeChoices(h, m, step, n = 3){
  const key = (a, b) => a + ':' + b; const s = new Map([[key(h, m), [h, m]]]); const off = step >= 60 ? 60 : Math.max(15, step);
  const ok = (a, b) => Number.isInteger(a) && Number.isInteger(b) && a >= 1 && a <= 12 && (step >= 60 ? b === 0 : b % step === 0);
  const cands = shuffle([[h, (m + off) % 60], [h, (m + 60 - off) % 60], [(h % 12) + 1, m], [h === 1 ? 12 : h - 1, m], ...(m % 5 === 0 && m ? [[m / 5, h * 5 % 60]] : []), [h, (m + 30) % 60]]);
  const far = (a, b) => [...s.values()].every(([x, y]) => { const d = Math.abs(((x % 12) * 60 + y) - ((a % 12) * 60 + b)); return Math.min(d, 720 - d) >= 10; });
  for (const [a, b] of cands){ if (s.size >= n) break; if (ok(a, b) && far(a, b)) s.set(key(a, b), [a, b]); }
  /* top up with times at least 15 minutes away from every choice so far */
  for (let t = 0; s.size < n && t < 200; t++){ const [a, b] = randTime(step); if (far(a, b)) s.set(key(a, b), [a, b]); }
  return shuffle([...s.values()]);
}
function qReadClock(step, n = 3){
  const [h, m] = randTime(step); const ch = timeChoices(h, m, step, n);
  return {t: 'What time is it?', pic: clockPh(h, m, 2.4), a: timeWords(h, m), ch: ch.map(([a, b]) => timeWords(a, b)), mcq: true,
    h: ['The short blue hand shows the hour. The long pink hand shows the minutes.', m === 0 ? `The long hand points to 12, so it's something o'clock.` : `Count the minutes in 5s round from 12 to the long hand.`, m === 0 ? `The short hand points to the hour.` : `The short hand has just gone past the hour. Which number did it pass?`]};
}
function qPickClock(step){
  const [h, m] = randTime(step); const ch = timeChoices(h, m, step, 3); const o = {};
  ch.forEach(([a, b]) => { o[a + ':' + b] = clockPh(a, b, 1.9); });
  return {t: `Which clock shows ${step <= 5 ? `${h}.${String(m).padStart(2, '0')}` : timeWords(h, m)}?`, picCh: true, a: h + ':' + m, ch: Object.keys(o), opts: o, mcq: true, al: step <= 5 ? `${h}.${String(m).padStart(2, '0')}` : timeWords(h, m),
    h: ['Look at the long pink hand first.', m === 0 ? `For o'clock, the long hand points straight up to 12.` : m === 30 ? 'For half past, the long hand points straight down to 6.' : m % 5 ? `The long hand is ${m % 5} small mark${m % 5 > 1 ? 's' : ''} after the ${Math.floor(m / 5) || 12}.` : `The long hand points to ${m / 5}.`, m ? `The short hand is just past ${h}.` : `The short hand points to ${h}.`]};
}
function qDigital(step){
  const [h, m] = randTime(step); const ch = timeChoices(h, m, step, 4);
  return {t: 'Which digital time matches the clock?', pic: clockPh(h, m, 2.4), a: `${h}:${String(m).padStart(2, '0')}`, ch: ch.map(([a, b]) => `${a}:${String(b).padStart(2, '0')}`), mcq: true,
    h: ['The number before the dots is the hour.', 'The number after the dots is how many minutes past.', `Count in 5s from 12 to the long hand: that's the minutes.`]};
}
function qSetClock(step){
  const [h, m] = randTime(step);
  return {kind: 'clockset', t: `Set the clock to <b>${timeWords(h, m)}</b>`, a: h + ':' + m, th: h, tm: m, step, al: timeWords(h, m),
    h: ['Use the buttons to move the hands.', m === 0 ? `For o'clock, the long hand points to 12.` : (m % 5 ? `The long hand should be ${m % 5} small mark${m % 5 > 1 ? 's' : ''} after the ${Math.floor(m / 5) || 12}.` : `The long hand should point to ${m / 5}.`), `The short hand goes to ${h}${m ? ' (or just past it)' : ''}.`]};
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
  if (k === 1) return {t: `${MONTHS[i]} is month number …`, a: i + 1, ch: choices(i + 1, 3), mcq: true, h: ['The year starts with January. That is month number 1.', 'Count the months on your fingers, starting with January.', `Say them in order and stop at ${MONTHS[i]}. How many fingers?`]};
  if (k === 2) return {t: 'How many months are there in a year?', a: 12, ch: [10, 12, 7], mcq: true, h: ['January to December.', 'Count them in order.', 'It is the same as the numbers on a clock!']};
  return {t: `How many days are there in ${MONTHS[i]}${i === 1 ? ' in most years' : ''}?`, a: MDAYS[i], ch: shuffle([28, 30, 31]).filter((v, j, a) => a.indexOf(v) === j), mcq: true, h: ['Most months have 30 or 31 days.', 'February is the shortest month.', 'Try the knuckle trick: knuckle months have 31 days.']};
}
function qAmPm(){
  const ev = pick([['eat breakfast', 7, 'am'], ['go to school', 7, 'am'], ['eat lunch', 12, 'pm'], ['have dinner', 6, 'pm'], ['go to bed', 8, 'pm'], ['wake up', 6, 'am'], ['have tea-time snacks', 4, 'pm'], ['brush my teeth before school', 7, 'am']]);
  return {t: `I ${ev[0]} at ${ev[1]} …`, a: ev[2], ch: ['am', 'pm'], mcq: true, h: ['am is from midnight to midday (the morning).', 'pm is from midday to midnight (the afternoon and evening).', `Is ${ev[0]} in the morning, or later?`]};
}
function addMins(h, m, d){ let t = (h % 12) * 60 + m + d; t = ((t % 720) + 720) % 720; return [Math.floor(t / 60) || 12, t % 60]; }
function qDuration(level){
  if (level === 3){ const h = rnd(1, 8), d = rnd(1, 3), m = 5 * rnd(1, 11); return {t: `A film starts at ${h}.${String(m).padStart(2, '0')} pm and ends at ${h + d}.${String(m).padStart(2, '0')} pm. How many hours long is it?`, a: d, ch: choices(d, 3).filter(v => v > 0), mcq: true, h: ['The minutes are the same at the start and the end, so it is a whole number of hours.', `Count on 1 hour at a time: ${h}.${String(m).padStart(2, '0')} pm → ${h + 1}.${String(m).padStart(2, '0')} pm is 1 hour …`, 'Count how many jumps of one hour you make.']}; }
  const h = rnd(13, 17), m = 5 * rnd(0, 11); const d = pick([10, 15, 20, 25, 30, 40, 45]); const at = x => { const t = h * 60 + m + x; return dTime(Math.floor(t / 60) % 24, t % 60); };
  if (Math.random() < .5) return {t: `A swimming lesson starts at ${dTime(h, m)} and ends at ${at(d)}. How many minutes long is it?`, a: d, ch: shuffle([d, d + 5, d - 5, d + 10]), mcq: true, h: ['Count on from the start time in 5s.', `From ${dTime(h, m)} count on 5 minutes at a time.`, `It is less than an hour.`]};
  return {t: `It is ${dTime(h, m)}. What time will it be in ${d} minutes?`, a: at(d), ch: shuffle([at(d), at(d + 5), at(d - 5), at(d + 60)]).filter((v, i, a) => a.indexOf(v) === i), mcq: true, h: [`Count on ${d} minutes.`, 'Remember there are 60 minutes in an hour.', `Start at ${dTime(h, m)} and jump on in 5s.`]};
}
function qConvert(){
  const k = rnd(0, 3);
  if (k === 0){ const n = rnd(1, 3); return {t: `${n} h = ${QB} min`, a: n * 60, ch: choices(n * 60, 3, [n * 100, n * 30]), h: [n > 1 ? '1 hour (h) = 60 minutes (min).' : 'In 1 hour, the long minute hand goes all the way round the clock once.', n > 1 ? `${n} h is ${n} lots of 60 min.` : 'Think of the long hand going all the way round the clock once.', n > 1 ? `60 + 60${n > 2 ? ' + 60' : ''} = ?` : 'Count round the clock in 5s: 5, 10, 15, … all the way back to 12.']}; }
  if (k === 1){ const hh = rnd(1, 2), m = 5 * rnd(1, 11); const ans = hh * 60 + m; return {t: `${hh} h ${m} min = ${QB} min`, a: ans, ch: choices(ans, 4, [hh * 100 + m, hh + m, ans - 60]), h: ['Change the hours into minutes first. 1 h = 60 min.', `${hh} h = ${hh * 60} min.`, `${hh * 60} min + ${m} min = ?`]}; }
  if (k === 2){ const hh = rnd(1, 2), m = 5 * rnd(1, 11), tot = hh * 60 + m; const opts = [`${hh} h ${m} min`, `${hh + 1} h ${m} min`, `${hh} h ${(m + 40) % 60 || 5} min`].filter((v, i, x) => x.indexOf(v) === i);
    return {t: `${tot} min = ${QB}`, a: opts[0], ch: shuffle(opts), mcq: true, h: ['1 h = 60 min. Take away 60 min for every hour.', `How many times can you take 60 away from ${tot}?`, 'That is the hours. The minutes left over come after the hours.']}; }
  return {t: `Half an hour = ${QB} min`, a: 30, ch: [30, 50, 15], mcq: true, h: ['A whole hour is 60 minutes.', 'Half means 2 equal parts.', '60 split into 2 equal parts is …']};
}
/* P1: duration of one hour or half an hour */
function qHalfHour(){ const [N, He] = pick(KIDS); const h = rnd(13, 17), m = 5 * rnd(1, 11); const half = Math.random() < .5; const d = half ? 30 : 60; const t = h * 60 + m + d; const end = dTime(Math.floor(t / 60), t % 60);
  return {t: `${N}'s ${pick(['piano lesson', 'swimming class', 'art class', 'football practice'])} starts at ${dTime(h, m)}. It lasts ${half ? 'half an hour' : '1 hour'}. What time does it end?`, a: end,
    ch: shuffle([end, dTime(Math.floor((t + 30) / 60), (t + 30) % 60), dTime(Math.floor((t - 30) / 60) , (t - 30) % 60)].filter((v, i, x) => x.indexOf(v) === i)), mcq: true,
    h: [half ? 'Half an hour is 30 minutes.' : '1 hour later, the long hand goes all the way round once.', half ? `Count on 30 minutes from ${dTime(h, m)}.` : `The hour goes up by 1. The minutes stay the same.`, half ? (m >= 30 ? `${m} + 30 is more than 60, so it goes past the next o'clock. Take away 60 minutes.` : `Add 30 to the minutes: ${m} + 30.`) : `The minutes stay the same. What hour comes after ${h12(h)}?`]}; }
/* P3: start, end or duration, given the other two */
function qFindTime(){ const h = rnd(9, 16), m = 5 * rnd(0, 11), d = pick([25, 35, 40, 45, 50, 75, 90]); const s0 = h * 60 + m, e0 = s0 + d; const S = dTime(h, m), E = dTime(Math.floor(e0 / 60), e0 % 60);
  const dur = x => x >= 60 ? `${Math.floor(x / 60)} h${x % 60 ? ' ' + (x % 60) + ' min' : ''}` : `${x} min`;
  if (Math.random() < .5) return {t: `A movie starts at ${S} and lasts ${dur(d)}. What time does it end?`, a: E, ch: shuffle([E, dTime(Math.floor((e0 + 10) / 60), (e0 + 10) % 60), dTime(Math.floor((e0 - 10) / 60), (e0 - 10) % 60), dTime(Math.floor((e0 + 60) / 60), (e0 + 60) % 60)].filter((v, i, x) => x.indexOf(v) === i)), mcq: true,
    h: ['End time = start time + how long it lasts.', d >= 60 ? `Add the hour first: ${dTime(h + 1, m)}. Then add ${d - 60} min.` : m + d < 60 ? `The hour stays the same. Add the minutes: ${m} + ${d}.` : `Count on to the next o'clock first. How many minutes from ${S} to ${dTime(h + 1, 0)}?`, d >= 60 ? 'If the minutes go past 60, move on to the next hour.' : m + d < 60 ? `So it is still ${h12(h)} o'clock and some minutes. How many?` : 'Take those minutes away from the time it lasts. Are there any minutes left to add on?']};
  return {t: `A movie ends at ${E}. It lasted ${dur(d)}. What time did it start?`, a: S, ch: shuffle([S, dTime(Math.floor((s0 + 10) / 60), (s0 + 10) % 60), dTime(Math.floor((s0 - 10) / 60), (s0 - 10) % 60), dTime(Math.floor((s0 - 60) / 60), (s0 - 60) % 60)].filter((v, i, x) => x.indexOf(v) === i)), mcq: true,
    h: ['Start time = end time, counted back by how long it lasted.', d >= 60 ? `Go back 1 hour first: ${dTime(Math.floor(e0 / 60) - 1, e0 % 60)}. Then go back ${d - 60} min more.` : `Count back ${d} min from ${E}.`, 'Check: from your answer, count on. Do you reach the end time?']};
}
function qDayNight(){
  const it = pick([['sleep in bed', 'night'], ['see the moon and stars', 'night'], ['have breakfast', 'morning'], ['play at the park', 'day'], ['see the sun', 'day'], ['put on pyjamas', 'night'], ['go to school', 'day'], ['eat lunch', 'day'], ['listen to a bedtime story', 'night'], ['see a rainbow', 'day'], ['swim at the beach', 'day'], ['brush our teeth before bed', 'night'], ['turn on the night light', 'night'], ['see our shadow in the sunshine', 'day'], ['watch fireworks in the dark sky', 'night'], ['wear sunglasses', 'day'], ['have a picnic in the park', 'day'], ['say goodnight', 'night'], ['wear a sun hat', 'day'], ['close the curtains for bed', 'night'], ['fly a kite', 'day'], ['see the stars twinkle', 'night'], ['have a bath before bedtime', 'night'], ['water the plants in the sunshine', 'day'], ['look for fireflies in the dark', 'night'], ['go to the playground after breakfast', 'day'], ['see the city lights glowing in the dark', 'night'], ['build a sandcastle at the beach', 'day'], ['dream in our sleep', 'night'], ['hang the washing out to dry in the sun', 'day'], ['hear the owls hoot', 'night'], ['ride a bicycle in the sunshine', 'day']]);
  const o = {day: `<div class="dn" style="background:#7fd4ff">${isprite('sun', 4.4)}<span>Day</span></div>`, night: `<div class="dn" style="background:#2a1460"><div style="display:flex;align-items:flex-start;gap:4px">${isprite('moon', 5)}${isprite('star', 2.4)}</div><span>Night</span></div>`};
  const a = it[1] === 'morning' ? 'day' : it[1];
  return {t: `When do we ${it[0]}?`, picCh: true, a, ch: ['day', 'night'], opts: o, mcq: true, al: a, h: ['Think about when it is dark outside.', 'At night the sky is dark. We can see the moon and stars.', 'In the day the sun is up and the sky is bright.']};
}

PLANETS.tick = {name: 'PLANET TICK-TOCK', cols: ['#dff7ff', '#3fb6ff', '#1f4fa8'], ring: '#ffe66d',
  type: id => { const n = +id; return n % 10 === 0 ? 'boss' : 'quiz'; },
  q: key => {
    const st = stageOf(key);
    if (st === 0){ const n = +key.slice(1); return n <= 5 ? pick([qDayNight, () => qReadClock(60), () => qPickClock(60)])() : pick([() => qReadClock(60), () => qPickClock(60), () => qSetClock(60), qDayNight])(); }
    const n = +key;
    /* MOE syllabus: P1 time to 5 min, am/pm, one hour / half hour. P2 to the minute, h and min. P3 start/end/duration. */
    if (st === 1) return n <= 2 ? pick([() => qReadClock(30), () => qPickClock(30), () => qSetClock(30), qDays])() : pick([() => qReadClock(15), () => qPickClock(15), () => qSetClock(15), () => qReadClock(5), () => qSetClock(5), qDays])();
    if (st === 2) return n <= 15 ? pick([() => qReadClock(5), () => qPickClock(5), () => qSetClock(5), () => qStoryClock(5), () => qDigital(5), qMonths])() : pick([() => qStoryClock(5), () => qSetStory(5), () => qPickClock(5), () => qReadClock(5), qAmPm, qHalfHour])();
    if (st === 3) return pick([() => qStoryClock(5), () => qSetStory(5), () => qPickClock(5), () => qDigital(5), qHalfHour, () => qDuration(3), () => qDuration(4), qConvert])();
    return pick([qFindTime, qFindTime, () => qDuration(4), qConvert, () => qStoryClock(5), () => qSetStory(5)])();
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
const FOOD = {apple: 'apple', banana: 'banana', carrot: 'carrot', grapes: 'bunch of grapes', strawberry: 'box of strawberries', milk: 'bottle of milk', juice: 'carton of juice', bread: 'loaf of bread', cheese: 'piece of cheese', egg: 'egg', cookie: 'biscuit', icecream: 'ice cream', donut: 'donut', cupcake: 'cupcake'};
const a_an = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
/* realistic Singapore prices in cents, so the shopping makes sense */
const FOOD_PRICE = {apple: [60, 150], banana: [30, 90], carrot: [40, 120], grapes: [400, 900], strawberry: [450, 900], milk: [250, 650], juice: [150, 450], bread: [200, 450], cheese: [350, 900], egg: [20, 50], cookie: [50, 250], icecream: [150, 450], donut: [120, 300], cupcake: [150, 450]};
function priceFor(st, item){ const [lo, hi] = FOOD_PRICE[item] || [100, 600]; const v = rnd(lo, hi);
  return st <= 1 ? Math.max(1, Math.round(v / 100)) * 100 : st === 2 ? Math.max(1, Math.round(v / 10)) * 10 : Math.max(1, Math.round(v / 5)) * 5; }
/* at the youngest stage only use foods that cost whole dollars sensibly */
const foodsFor = st => Object.keys(FOOD).filter(k => st > 1 || FOOD_PRICE[k][1] >= 150);
function makeChangeSet(total, denoms){ const out = []; let r = total; for (const d of denoms.slice().sort((a, b) => b - a)){ while (r >= d && out.length < 9){ out.push(d); r -= d; } } return out; }
function moneyRow(vals, s){ return `<div class="picrow" style="gap:10px">${vals.map(v => moneyPh(v, s)).join('')}</div>`; }
function mChoices(a, st){ const step = st <= 1 ? 100 : st === 2 ? 10 : 5; const s = new Set([a]); const c = shuffle([a + step, a - step, a + 2 * step, a + 10 * step, a - 10 * step, a + 100].filter(v => v > 0)); for (const v of c){ if (s.size >= 4) break; s.add(v); } return shuffle([...s]).map(fmt); }

function qCountMoney(st){
  const denoms = st <= 1 ? [100, 200, 500] : st === 2 ? [10, 20, 50, 100] : [5, 10, 20, 50, 100, 200, 500, 1000];
  const n = st <= 1 ? rnd(2, 4) : rnd(3, 6); const vals = Array.from({length: n}, () => pick(denoms)).sort((a, b) => b - a); const tot = vals.reduce((a, b) => a + b, 0);
  return {t: 'How much money is there?', pic: moneyRow(vals, 2.6), a: fmt(tot), ch: mChoices(tot, st), mcq: true, h: vals.some(v => v < 100) && vals.some(v => v >= 100) ? ['Count the dollars first (notes and $1 coins), then the cents (silver coins).', `Dollars: ${vals.filter(v => v >= 100).map(fmt).join(' + ')} = ${fmt(vals.filter(v => v >= 100).reduce((a, b) => a + b, 0))}.`, `Now count on the cents: ${vals.filter(v => v < 100).map(fmt).join(', ')}.`]
    : vals[0] < 100 ? ['These are all cents coins. Start with the biggest coin.', `Count on: ${fmt(vals[0])}, then add ${fmt(vals[1])} …`, '100 cents make $1. If you reach 100c, that is $1.'] : ['Start with the biggest note or coin.', `Count on: ${fmt(vals[0])}, then add ${fmt(vals[1])} …`, `Keep counting on with each one.`]};
}
/* P1: counting cents up to $1 */
function qCountCents(){ const vals = []; let tot = 0; const want = rnd(2, 5); while (vals.length < want){ const ok = [5, 10, 20, 50].filter(x => tot + x <= 100); if (!ok.length) break; const v = pick(ok); vals.push(v); tot += v; } vals.sort((a, b) => b - a);
  const opts = [...new Set([tot, tot + 10, tot > 5 ? tot - 5 : tot + 15, tot + 20])].slice(0, 3);
  return {t: 'How much money is there?', pic: moneyRow(vals, 3), a: fmt(tot), ch: shuffle(opts).map(fmt), mcq: true,
    h: ['The silver coins are cents. Start with the biggest coin.', `Start with ${fmt(vals[0])}. Then count on the next coin.`, 'Add each coin until you have counted them all.']}; }
/* P2: decimal notation and cents */
function qToCents(){ const v = 5 * rnd(21, 199); const toC = Math.random() < .5; const D = Math.floor(v / 100), C = v % 100;
  if (toC) return {t: `${fmt(v)} = ${QB} cents`, a: v, ch: choices(v, 4, [D * 10 + C, D + C]), h: ['$1 = 100 cents.', C ? `${fmt(v)} is $${D} and ${C} cents.` : `So $${D} is ${D} lots of 100 cents.`, C ? `Change the dollars into cents first, then add ${C} cents.` : (D > 1 ? 'Count in 100s.' : 'How many cents make one dollar?')]};
  const opts = [fmt(v), `$${D}.${String(C).padStart(2, '0').split('').reverse().join('')}`, `$${(v / 10).toFixed(2)}`].filter((x, i, a) => a.indexOf(x) === i);
  return {t: `${v} cents = ${QB}`, a: fmt(v), ch: shuffle(opts), mcq: true, h: ['100 cents make $1.', C ? `${v} cents = ${D * 100} cents + ${C} cents.` : `How many lots of 100 cents are in ${v} cents?`, C ? `Change ${D * 100} cents into dollars. Write the cents after the dot.` : 'Each 100 cents is one dollar.']}; }
function qTotal(st){
  const [i1, i2] = shuffle(foodsFor(st)).slice(0, 2); const p1 = priceFor(st, i1), p2 = priceFor(st, i2); const tot = p1 + p2;
  return {work: true, t: `How much do ${a_an(FOOD[i1])} and ${a_an(FOOD[i2])} cost altogether?`, pic: `<div class="picrow" style="gap:30px">${tagged(i1, p1)}${tagged(i2, p2)}</div>`, a: fmt(tot), ch: mChoices(tot, st), mcq: true,
    h: ['Altogether means add them up.', st >= 2 ? `Add the dollars first: $${Math.floor(p1 / 100)} + $${Math.floor(p2 / 100)}. Then add the cents: ${p1 % 100}c + ${p2 % 100}c.` : `${fmt(p1)} + ${fmt(p2)} = ?`, st >= 2 ? 'If the cents make 100 or more, that is one more dollar.' : 'Count on from the bigger price.']};
}
function tagged(item, price, px = 4){ return `<div class="tagged">${isprite(item, px)}<span class="tag">${fmt(price)}</span></div>`; }
function qChangeQ(st){
  const it = pick(foodsFor(st)); const price = priceFor(st, it); const pay = pick((st <= 2 ? [500, 1000] : [200, 500, 1000, 5000]).filter(x => x > price));
  const ch = pay - price;
  return {work: true, t: `You buy ${a_an(FOOD[it])} for ${fmt(price)} and pay with ${fmt(pay)}. How much change do you get?`, pic: `<div class="picrow" style="gap:30px">${tagged(it, price, 3.4)}${moneyPh(pay, 3)}</div>`, a: fmt(ch), ch: mChoices(ch, st), mcq: true,
    h: ['Change is the money you get back. Change = money paid − price.', price % 100 ? `Count on from ${fmt(price)} to the next dollar, ${fmt(Math.ceil(price / 100) * 100)}. Jump in 5c and 10c steps.` : 'The price is whole dollars, so just count on in dollars.', Math.ceil(price / 100) * 100 < pay ? `Then count on from ${fmt(Math.ceil(price / 100) * 100)} up to ${fmt(pay)}. Add the two parts.` : 'How many cents did you count on? That is your change.']};
}
function qCostsMore(st){
  let [i1, i2] = shuffle(foodsFor(st)).slice(0, 2); let p1 = priceFor(st, i1), p2 = priceFor(st, i2); for (let g = 0; p1 === p2 && g < 50; g++) p2 = priceFor(st, i2); if (p1 === p2) p2 += st <= 1 ? 100 : 10;
  const o = {[i1]: tagged(i1, p1, 5), [i2]: tagged(i2, p2, 5)}; const a = p1 > p2 ? i1 : i2;
  return {t: 'Which costs more?', picCh: true, a, ch: [i1, i2], opts: o, mcq: true, al: `the ${FOOD[a]}`, h: ['Look at the price tags.', st >= 2 ? 'Compare the dollars first, then the cents.' : 'Which number is bigger?', 'The price with more dollars costs more. If the dollars are the same, the one with more cents costs more.']};
}
function qEnough(st){
  const have = st <= 2 ? 100 * rnd(3, 10) : 100 * rnd(5, 15); const [i1, i2] = shuffle(foodsFor(st)).slice(0, 2); const p1 = priceFor(st, i1), p2 = priceFor(st, i2); const ok = p1 + p2 <= have;
  return {t: `You have ${fmt(have)}. Do you have enough money to buy ${a_an(FOOD[i1])} and ${a_an(FOOD[i2])}?`, pic: `<div class="picrow" style="gap:30px">${tagged(i1, p1, 3.4)}${tagged(i2, p2, 3.4)}</div>`, a: ok ? 'Yes' : 'No', ch: ['Yes', 'No'], mcq: true,
    h: ['First add up the two prices.', 'Add the dollars first, then the cents.', `Is your total more than ${fmt(have)}? If it is more, you do not have enough.`]};
}
function qMultiBuy(){ const it = pick(['apple', 'banana', 'egg', 'carrot', 'cookie']); const pr = 10 * rnd(Math.max(2, Math.ceil(FOOD_PRICE[it][0] / 10)), Math.min(9, Math.floor(FOOD_PRICE[it][1] / 10))), n = rnd(2, 5); const tot = pr * n;
  return {t: `Each ${FOOD[it]} costs ${fmt(pr)}. How much do ${n} cost?`, pic: picRow(it, n, 3.6), a: fmt(tot), ch: mChoices(tot, 2), mcq: true, h: [`Equal groups: ${n} lots of ${fmt(pr)}. We can add or multiply.`, `${n} × ${pr}c = ?`, (n > 2 ? `Count in ${pr}s, ${n} times: ${pr}c, ${pr * 2}c, …` : `Add ${fmt(pr)} and ${fmt(pr)}.`)]}; }
function qTapCoin(){ const o = {}; const kind = pick(['gold', 'note', 'coin']); let a, others;
  if (kind === 'gold'){ a = 100; others = shuffle([5, 10, 20, 50, 200, 500]).slice(0, 2); }
  else if (kind === 'note'){ a = pick([200, 500, 1000]); others = shuffle([5, 10, 20, 50, 100]).slice(0, 2); }
  else { a = pick([10, 20, 50, 100]); others = shuffle([200, 500, 1000]).slice(0, 2); }
  const vals = shuffle([a, ...others]); vals.forEach(v => o[v] = `<div style="padding:8px">${moneyPh(v, v > 100 ? 2.6 : 4)}</div>`);
  const t = {gold: 'Tap the gold coin!', note: 'Tap the note!', coin: 'Tap the coin!'}[kind];
  const h = {gold: ['Gold is a shiny yellow colour.', 'Coins are round and hard.', 'Look for the round yellow one.'], note: ['A note is money made of paper. It is flat and has corners.', 'Coins are round. Notes are rectangles.', 'Look for the one with corners.'], coin: ['A coin is round and hard.', 'Notes are paper rectangles. Coins are round.', 'Look for the round one.']}[kind];
  return {t, picCh: true, a: String(a), ch: vals.map(String), opts: o, mcq: true, al: fmt(a), h}; }
function qMoreCoins(){ let x = rnd(1, 5), y = rnd(1, 5); while (y === x) y = rnd(1, 5); const names = ['Mei Ling', 'Arjun', 'Aisha', 'Jun Jie', 'Priya', 'Hafiz']; const [p1, p2] = shuffle(names).slice(0, 2);
  const o = {[p1]: `<div style="padding:6px;text-align:center"><div style="font-weight:700;font-size:20px;margin-bottom:6px">${p1}</div><div class="picrow" style="gap:4px;flex-wrap:wrap;justify-content:center;max-width:132px;margin:0 auto">${Array(x).fill(0).map(() => moneyPh(100, 1.7)).join('')}</div></div>`, [p2]: `<div style="padding:6px;text-align:center"><div style="font-weight:700;font-size:20px;margin-bottom:6px">${p2}</div><div class="picrow" style="gap:4px;flex-wrap:wrap;justify-content:center;max-width:132px;margin:0 auto">${Array(y).fill(0).map(() => moneyPh(100, 1.7)).join('')}</div></div>`};
  const a = x > y ? p1 : p2;
  return {t: 'Who has more dollars?', picCh: true, a, ch: [p1, p2], opts: o, mcq: true, al: a, h: ['Each gold coin is one dollar.', 'Count the coins for each child.', 'More coins means more dollars.']}; }
function qCountDollars(){ const n = rnd(1, 5); return {t: 'How many dollars?', pic: moneyRow(Array(n).fill(100), 3.4), a: '$' + n, ch: shuffle([...new Set([n, n + 1, Math.max(1, n - 1)])]).map(v => '$' + v), mcq: true, h: ['Each gold coin is one dollar.', 'Count the coins.', 'Touch each coin as you count.']}; }

function qShop(st){
  const n = st <= 1 ? 2 : st === 2 ? 2 : 3; const keys = shuffle(foodsFor(Math.max(1, st))); const list = keys.slice(0, n); const shelf = shuffle(keys.slice(0, 6));
  const prices = {}; shelf.forEach(k => prices[k] = priceFor(Math.max(1, st), k));
  const total = list.reduce((a, k) => a + prices[k], 0);
  return {kind: 'shop', t: 'Shopping trip', list, shelf, prices, total, st, a: fmt(total), al: fmt(total),
    h: ['Find each thing on your list and tap it.', 'Add up the prices. Add the dollars first, then the cents.', 'To pay, start with the biggest note or coin that is not too much, then add smaller ones until you reach the total.']};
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
    if (st === 0){ const n = +key.slice(1); return n <= 6 ? pick([qTapCoin, qCountDollars, qMoreCoins])() : pick([qTapCoin, qCountDollars, qMoreCoins, () => qCostsMore(1)])(); }
    const n = +key;
    /* MOE: P1 cents up to $1 and dollars up to $100. P2 dollars and cents, decimal notation, comparing. P3 adding, subtracting, change. */
    if (st === 1) return pick([() => qShop(1), () => qCountMoney(1), qCountCents, () => qTotal(1), () => qCostsMore(1)])();
    if (st === 2) return pick([() => qShop(2), () => qCountMoney(2), qCountCents, () => qCostsMore(2), qToCents])();
    if (st === 3) return pick([() => qShop(3), () => qCountMoney(3), qToCents, () => qTotal(3), () => qCostsMore(3), () => qEnough(3)])();
    return pick([() => qShop(4), () => qChangeQ(4), () => qTotal(4), qMultiBuy, () => qEnough(4), () => qChangeQ(3)])();
  }};

/* ================= PLANET LEXI: Word Burst and spelling ================= */
const PICWORDS = {cat: 'cat', egg: 'egg', bow: 'bow', bone: 'bone', milk: 'milk', moon: 'moon', star: 'star', ball: 'ball', dino: 'dino', gift: 'gift', bulb: 'bulb',
  apple: 'apple', bread: 'bread', juice: 'juice', donut: 'donut', grapes: 'grapes', cheese: 'cheese', rocket: 'rocket', carrot: 'carrot', banana: 'banana', cookie: 'cookie', basket: 'basket', rainbow: 'rainbow', cupcake: 'cupcake'};
const CLOZE3 = [['because', 'I wore my coat ____ it was cold.'], ['friend', 'Mia is my best ____.'], ['school', 'We go to ____ on Monday.'], ['people', 'There were lots of ____ at the park.'], ['would', '____ you like some juice?'], ['could', 'I ____ not find my shoe.'], ['said', '"Hello," ____ the teacher.'], ['again', 'Can we play that game ____?'], ['after', 'We brush our teeth ____ breakfast.'], ['every', 'I read a book ____ night.'], ['little', 'The ____ kitten was very small.'], ['their', 'The children put on ____ hats.'], ['there', 'Look over ____!'], ['where', '____ is my pencil?'], ['which', '____ cake do you want?'], ['house', 'We live in a big ____.'], ['water', 'Fish swim in the ____.'], ['brother', 'My ____ is two years older than me.'], ['sister', 'My baby ____ is learning to walk.'], ['mother', 'My ____ cooks dinner.'], ['teacher', 'Our ____ reads us a story.'], ['morning', 'I eat breakfast in the ____.'], ['night', 'The stars come out at ____.'], ['light', 'Turn on the ____, it is dark.'], ['write', 'I can ____ my name.'], ['white', 'Snow is ____.'], ['animal', 'A dog is an ____.'], ['garden', 'Flowers grow in the ____.'], ['happy', 'I feel ____ on my birthday.'], ['purple', 'Mix red and blue to make ____.']];
const CLOZE4 = [['Wednesday', 'The day after Tuesday is ____.'], ['February', 'The second month of the year is ____.'], ['beautiful', 'The rainbow looked ____.'], ['different', 'A cat and a dog are ____ animals.'], ['important', 'It is ____ to wash your hands.'], ['favourite', 'Blue is my ____ colour.'], ['colour', 'What ____ is the sky?'], ['through', 'The ball went ____ the window.'], ['thought', 'I ____ about my holiday.'], ['enough', 'Do we have ____ chairs for everyone?'], ['believe', 'I can\'t ____ it is snowing!'], ['together', 'We played the game ____.'], ['answer', 'Put up your hand to ____ the question.'], ['library', 'We borrow books from the ____.'], ['breakfast', 'I eat cereal for ____.'], ['remember', 'Did you ____ your lunch box?'], ['surprise', 'The party was a big ____.'], ['weather', 'The ____ is sunny today.'], ['kitchen', 'We cook food in the ____.'], ['umbrella', 'Take an ____ in case it rains.']];
const ALPHA = 'abcdefghijklmnopqrstuvwxyz';
const BL = '<span class="blank">___</span>';
function burstQ(word, clueHtml, size){
  const letters = word.toLowerCase().split(''); const pool = letters.slice();
  while (pool.length < size){ pool.push(pick('aeioustrnlmdbcpgh'.split(''))); }
  return {kind: 'burst', t: clueHtml, word: word.toLowerCase(), pool: shuffle(pool).slice(0, Math.max(size, letters.length)), a: word.toLowerCase(), al: word,
    h: [`Say the word slowly. Listen for each sound. It has ${letters.length} letters.`, `It starts with "${letters[0]}" and ends with "${letters[letters.length - 1]}".`, `It begins "${letters.slice(0, Math.ceil(letters.length / 2)).join('')}…". Sound out the rest.`]};
}
function qBurstPic(size, maxLen = 99, minLen = 0){ const ks = Object.keys(PICWORDS).filter(k => PICWORDS[k].length <= maxLen && PICWORDS[k].length >= minLen); const k = pick(ks);
  return burstQ(PICWORDS[k], `<div style="display:flex;align-items:center;gap:18px">${isprite(k, 6)}<span>Spell this word!</span></div>`, size); }
function qBurstCloze(list, size){ const [w, s] = pick(list); const q = burstQ(w, s.replace('____', clozeBoxes(w, [])), size); q.tpl = s; q.fill = w; return q; }
const clozeBoxes = (w, typed) => `<span class="blank bxs">${w.split('').map((c, i) => `<i class="bx">${typed[i] || '&nbsp;'}</i>`).join('')}</span>`;
/* phonics: skip words that start with a two-letter sound (ch, sh, th), and never offer a letter that makes the same sound */
const PHON_OK = k => !/^(ch|sh|th|wh|ph)/.test(PICWORDS[k]);
const SAME_SOUND = {c: 'kqs', k: 'cq', g: 'j', j: 'g', s: 'cz', z: 's', f: 'v', v: 'f'};
function qFirstSound(){ const ks = shuffle(Object.keys(PICWORDS).filter(PHON_OK)); const k = ks[0]; const a = PICWORDS[k][0]; const others = shuffle(ALPHA.split('').filter(c => c !== a && 'aeiouxqzy'.indexOf(c) < 0 && (SAME_SOUND[a] || '').indexOf(c) < 0)).slice(0, 2);
  return {t: `What sound does it start with?`, pic: isprite(k, 6), a, ch: shuffle([a, ...others]), mcq: true, h: [`Say the word slowly: ${PICWORDS[k]}.`, `Listen to the very first sound.`, 'Say only that first sound. Which letter makes it?']}; }
function qLetterTap(){ const a = pick('ABCDEFGHIJKLMNOPRSTW'.split('')); const ch = shuffle([a, ...shuffle('ABCDEFGHIJKLMNOPRSTW'.split('').filter(c => c !== a)).slice(0, 2)]);
  return {t: `Tap the letter <b style="font-size:1.3em">${a}</b>`, a, ch, mcq: true, h: ['Look at the shape of the letter.', `${a} looks like this: ${a}${a.toLowerCase()}.`, 'Ask a grown-up to say it with you.']}; }
function qPicStarts(){ const ks = shuffle(Object.keys(PICWORDS).filter(PHON_OK)); const k = ks[0]; const a = PICWORDS[k][0]; const others = ks.filter(x => PICWORDS[x][0] !== a).slice(0, 1); const o = {}; shuffle([k, ...others]).forEach(x => o[x] = `<div style="padding:6px">${isprite(x, 5)}</div>`);
  return {t: `Which one starts with <b>${a}</b>?`, picCh: true, a: k, ch: Object.keys(o), opts: o, mcq: true, al: PICWORDS[k], h: ['Say each word out loud.', `Listen for the "${a}" sound at the start.`, `${a}… ${a}…`]}; }
function qNextLetter(){ const i = rnd(0, 23); const a = ALPHA[i + 1]; return {t: `Which letter comes after <b>${ALPHA[i]}</b>?<div class="seq">${i ? ALPHA[i - 1] + ', ' : ''}${ALPHA[i]}, ${BL}</div>`, a, ch: shuffle([a, ALPHA[i + 2], ALPHA[Math.max(0, i - 1)] === ALPHA[i] ? 'z' : ALPHA[Math.max(0, i - 1)]].filter((v, j, x) => x.indexOf(v) === j)), mcq: true, h: ['Sing the alphabet song.', `… ${ALPHA[Math.max(0, i - 1)]}, ${ALPHA[i]}, ?`, 'Keep singing from that letter.']}; }
const RHYMES = [['cat', 'hat', ['dog', 'cup']], ['sun', 'run', ['bed', 'map']], ['dog', 'log', ['pen', 'cat']], ['bee', 'tree', ['car', 'shoe']], ['cake', 'lake', ['fish', 'book']], ['star', 'car', ['moon', 'bell']], ['moon', 'spoon', ['star', 'ship']], ['fox', 'box', ['pig', 'hen']], ['bell', 'shell', ['ball', 'nut']], ['mouse', 'house', ['cheese', 'bird']], ['night', 'light', ['day', 'sun']], ['frog', 'log', ['fish', 'cat']]];
function qRhyme(){ const [w, a, o] = pick(RHYMES); return {t: `${ins(`Which word rhymes with <b>${w}</b>?`)}<b>${w}</b> rhymes with ${BL}.`, a, ch: shuffle([a, ...o]), mcq: true, h: [(w === 'cat' || a === 'hat' ? 'Rhyming words sound the same at the end, like dog and log.' : 'Rhyming words sound the same at the end, like cat and hat.'), `Take away the first sound of "${w}". You are left with "-${rime(w)}".`, `Which word also ends with "-${rime(w)}"?`]}; }
const rime = w => { const i = w.search(/[aeiou]/); return w.slice(i < 0 ? 0 : i); };
const MISSPELL = {because: ['becuase', 'becos'], friend: ['freind', 'frend'], said: ['sed', 'siad'], school: ['scool', 'skool'], people: ['peeple', 'peopel'], would: ['wud', 'woud'], again: ['agen', 'agian'], their: ['thier', 'ther'], beautiful: ['beatiful', 'beautifull'], different: ['diffrent', 'diferent'], Wednesday: ['Wensday', 'Wednsday'], February: ['Febuary', 'Febrary'], favourite: ['favrite', 'favorit'], colour: ['culler', 'colur'], through: ['thru', 'throgh'], enough: ['enuff', 'enogh'], believe: ['beleive', 'belive'], library: ['libary', 'liberry'], surprise: ['suprise', 'serprise'], answer: ['anser', 'answur']};
const SPELLTIP = {because: 'be-cause: Big Elephants Can Always Understand Small Elephants.', friend: 'A friend is a friend to the END: f-r-i-END.', said: '"said" sounds like "sed" but is spelt with "ai".', school: '"school" starts with s-c-h, like "scheme".', people: 'peo-ple: there is an "o" hiding after "pe".', would: 'would sounds like "wood" but ends like "could" and "should".', again: 'a + gain = again.', their: '"their" has "the" at the start, then "ir".', beautiful: 'beau-ti-ful: "beau" is b-e-a-u.', different: 'dif-fer-ent: double f, then "er".', Wednesday: 'Say it in parts: Wed-nes-day.', February: 'Feb-ru-ar-y: there is an "r" after "Feb".', favourite: 'fa-vour-ite: it has "our", like "colour".', colour: 'col-our: it ends in "our".', through: 'through ends with the same four letters as "rough" and "tough".', enough: 'enough sounds like "e-nuff", but the "uff" sound is spelt "ough".', believe: 'Never beLIEve a LIE: "lie" is inside believe.', library: 'li-brar-y: there are two r\'s.', surprise: 'sur-prise: it starts with "sur".', answer: 'answer has a silent "w": ans-w-er.'};
function qSpelling(){ const [w, bad] = pick(Object.entries(MISSPELL)); return {t: 'Which word is spelt correctly?', a: w, ch: shuffle([w, ...bad]), mcq: true, h: ['Say each word in your head and look at it letter by letter.', SPELLTIP[w] || `It starts with "${w.slice(0, 2)}".`, 'Look for the letters that are often missed or swapped. Which word has them all?']}; }
const PLURALS = [['cat', 'cats', 's'], ['dog', 'dogs', 's'], ['book', 'books', 's'], ['box', 'boxes', 'es'], ['bus', 'buses', 'es'], ['dish', 'dishes', 'es'], ['watch', 'watches', 'es'], ['fox', 'foxes', 'es'],
  ['baby', 'babies', 'y'], ['lady', 'ladies', 'y'], ['cherry', 'cherries', 'y'], ['leaf', 'leaves', 'f'], ['wolf', 'wolves', 'f'], ['mouse', 'mice', 'x'], ['child', 'children', 'x'], ['foot', 'feet', 'x'], ['tooth', 'teeth', 'x'], ['man', 'men', 'x'], ['sheep', 'sheep', 'same'], ['fish', 'fish', 'same']];
function pluralHints(w, p, r){
  if (r === 's') return [`For most naming words, we just add -s to mean more than one.`, `${w} does not end in s, x, sh, ch or y.`, `${w} + s = ?`];
  if (r === 'es') { const end = /(sh|ch)$/.test(w) ? w.slice(-2) : w.slice(-1); return [`Look at the last letters: ${w} ends in "${end}".`, `Words ending in s, x, sh or ch add -es. Say it: one ${w}, two ${w}-es.`, `${w} + es = ?`]; }
  if (r === 'y') return [`${w} ends in a consonant and then "y".`, `Change the "y" to "i", then add -es.`, `${w.slice(0, -1)} + ies = ?`];
  if (r === 'f') return [`${w} ends in "f".`, `For this word, change the "f" to "v", then add -es.`, `${w.slice(0, -1)} + ves = ?`];
  if (r === 'same') return [`Some animal words do not change at all!`, `For example: one ${w === 'deer' ? 'fish' : 'deer'}, two ${w === 'deer' ? 'fish' : 'deer'}.`, 'Read each choice in the sentence. Which one sounds right?'];
  return [`${w} is a special word. It does not add -s. The word changes inside.`, `Think of a song or story: one ${w}, two … ?`, `It starts with "${p.slice(0, 2)}".`];
}
function qPluralOf(...rules){ return qPlural(PLURALS.filter(x => rules.includes(x[2]))); }
function qPlural(list = PLURALS){ const [s, p, r] = pick(list); const wrong = [s + 's', s + 'es', s.replace(/y$/, 'ys'), s.replace(/f$/, 'fs')].filter(v => v !== p && !(s === 'fish' && v === 'fishes')); return {t: `One ${s}, two ${BL}.`, a: p, ch: shuffle([p, ...[...new Set(wrong)].slice(0, 2)]), mcq: true, h: pluralHints(s, p, r)}; }
const OPPOS = [['hot', 'cold', 'Soup is hot. Ice is …'], ['big', 'small', 'An elephant is big. An ant is …'], ['up', 'down', 'A rocket goes up. Rain falls …'], ['fast', 'slow', 'A cheetah is fast. A snail is …'], ['happy', 'sad', 'You smile when you are happy. You cry when you are …'], ['day', 'night', 'The sun shines in the day. The stars twinkle at …'],
  ['open', 'closed', 'The shop is open in the day. At night the shop is …'], ['full', 'empty', 'A full cup has lots of water. A cup with nothing in it is …'], ['old', 'new', 'Grandpa\'s shoes are old. Shoes from the shop today are …'], ['wet', 'dry', 'After swimming you are wet. After a towel you are …'], ['loud', 'quiet', 'A drum is loud. A whisper is …'], ['early', 'late', 'If you come before the bell, you are early. After the bell, you are …'], ['tall', 'short', 'A giraffe is tall. A puppy is …'], ['heavy', 'light', 'A rock is heavy. A feather is …']];
function qOpposite(){ const [w, a, clue] = pick(OPPOS); const CLASH = {big: ['short'], tall: ['small'], small: ['short'], short: ['small'], light: ['dark'], old: ['young'], early: ['slow'], fast: ['late'], slow: ['early'], late: ['fast']}; const others = shuffle(OPPOS.filter(x => x[0] !== w && x[1] !== a && !(CLASH[w] || []).includes(x[1]) && !(CLASH[a] || []).includes(x[1]))).slice(0, 2).map(x => x[1]); return {t: `The opposite of <b>${w}</b> is ${BL}.`, a, ch: shuffle([a, ...others]), mcq: true, h: [(['up', 'down'].includes(w) ? 'Opposite means completely different, like big and small.' : 'Opposite means completely different, like up and down.'), clue, `Try each word: "${w}" and "…". Which one is the very different one?`]}; }
const PAST = [['jump', 'jumped', 'ed'], ['play', 'played', 'ed'], ['walk', 'walked', 'ed'], ['cook', 'cooked', 'ed'], ['bake', 'baked', 'd'], ['dance', 'danced', 'd'], ['smile', 'smiled', 'd'],
  ['run', 'ran', 'x'], ['swim', 'swam', 'x'], ['eat', 'ate', 'x'], ['go', 'went', 'x'], ['see', 'saw', 'x'], ['sing', 'sang', 'x'], ['write', 'wrote', 'x'], ['sleep', 'slept', 'x'], ['make', 'made', 'x'], ['take', 'took', 'x'], ['drink', 'drank', 'x']];
function pastHints(w, a, r){
  if (r === 'ed') return ['Yesterday means it already happened, so we use the past tense.', `Most action words add -ed for the past: ${w === 'jump' ? 'play → played' : 'jump → jumped'}.`, `${w} + ed = ?`];
  if (r === 'd') return ['Yesterday means it already happened, so we use the past tense.', `${w} already ends in "e", so we only add -d.`, `${w} + d = ?`];
  if (w === 'go') return ['Yesterday means it already happened.', '"go" is a special word. Its past tense is a completely new word.', 'Today I go to school. Yesterday I w… to school.'];
  return ['Yesterday means it already happened.', `"${w}" is a special word. It does not add -ed. It changes in its own way.`, `It starts with "${a.slice(0, 2)}". Say: yesterday I ${a.slice(0, 2)}…`];
}
function qPast(){ const [w, a, r] = pick(PAST); const e = w.endsWith('e'); const wrong = shuffle([e ? w + 'd' : w + 'ed', w + 's', e ? w.slice(0, -1) + 'ing' : w + 'ing'].filter(v => v !== a)).slice(0, 2); return {t: `Today I ${w}. Yesterday I ${BL}.`, a, ch: shuffle([a, ...wrong]), mcq: true, h: pastHints(w, a, r)}; }
const HOMO = [['There', 'is a cat on the wall.', ['Their', 'They\'re'], '"There" tells us where something is.'], ['two', 'I have ___ hands.', ['to', 'too'], '"two" is the number 2.'], ['to', 'We went ___ the park.', ['two', 'too'], '"to" shows where we are going.'],
  ['their', 'The children ate ___ lunch.', ['there', 'they\'re'], '"their" means it belongs to them.'], ['too', 'I want to come ___!', ['to', 'two'], '"too" means "also".'], ['see', 'I can ___ the sea.', ['sea', 'sees'], '"see" is what you do with your eyes.'], ['right', 'Write with your ___ hand.', ['write', 'rite'], '"right" is the opposite of left.'], ['sea', 'Fish swim in the ___.', ['see', 'sees'], '"sea" is a lot of salty water.'], ['hear', 'I can ___ the birds singing.', ['here'], '"hear" is what you do with your ear. Look: h-EAR!']];
function qHomophone(){ const [a, s, o, tip] = pick(HOMO); const t = s.includes('___') ? s.replace('___', BL) : `${BL} ${s}`; return {t: 'Which word fits?<br>' + t, a, ch: shuffle([a, ...o]), mcq: true, h: ['These words sound the same but have different meanings and spellings.', 'Read the sentence. What does the missing word need to mean?', [a, ...o].map(x => `"${x}" ${HOMO_MEAN[x.toLowerCase()] || ''}`).sort().join('; ') + '.']}; }
const HOMO_MEAN = {there: 'means a place', their: 'means it belongs to them', "they're": 'means they are', two: 'is the number 2', to: 'means going towards', too: 'means also', see: 'is what you do with your eyes', sea: 'is the big salty water', sees: 'is for he or she: she sees', right: 'is the opposite of left', write: 'is what you do with a pencil', rite: 'is a special ceremony', she: 'means a girl or woman', hear: 'is what you do with your ears', here: 'means this place', hair: 'grows on your head'};
const PREP = [['in', 'Put the milk ___ the fridge to keep it cold.', 'inside it', ['under', 'between']], ['on', 'I wear my hat ___ my head.', 'touching the top of it', ['under', 'between']], ['under', 'We stay dry ___ the umbrella when it rains.', 'below it', ['on', 'between']], ['behind', 'The sun went ___ a cloud, so we could not see it.', 'at the back of it', ['on', 'next to']], ['between', 'The letter B comes ___ A and C.', 'in the middle of two things', ['on', 'under']], ['next to', 'In class, I sit ___ my best friend.', 'right beside them', ['under', 'on']]];
function qPrep(){ const [a, s, mean, o] = pick(PREP); return {t: s.replace('___', BL), a, ch: shuffle([a, ...o]), mcq: true, h: ['Position words tell us where something is.', 'Picture it in your head. Where is it?', `The word we need means "${mean}".`]}; }
const CONJ = [['and', 'I like apples ___ bananas.', 'adds another thing', ['because', 'so']], ['but', 'I wanted to play outside, ___ it was raining.', 'shows something different or unexpected', ['or', 'so']], ['because', 'I wore my jacket ___ it was cold.', 'gives a reason (why?)', ['but', 'or']], ['so', 'It was raining, ___ we stayed inside.', 'tells what happened next as a result', ['but', 'or']], ['or', 'Do you want milk ___ juice?', 'gives a choice', ['but', 'so']]];
function qConj(){ const [a, s, mean, o] = pick(CONJ); return {t: 'Which joining word fits?<br>' + s.replace('___', BL), a, ch: shuffle([a, ...o]), mcq: true, h: ['Joining words (conjunctions) join two ideas into one sentence.', 'Read both parts of the sentence. How are they linked?', `We need a word that ${mean}.`]}; }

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
    /* Launch: phonics (K2). Orbit: P1 sight words, plurals, opposites. Moon: P1-P2 past tense, position words, spelling. Galaxy: P2 homophones, joining words, harder spelling. */
    if (st === 1) return n <= 5 ? pick([() => qBurstPic(6, 3), qFirstSound, qRhyme, qNextLetter])() : pick([() => qBurstPic(8, 4), () => qBurstPic(8, 3), qRhyme, qFirstSound])();
    if (st === 2) return pick([() => qBurstPic(10, 7, 4), () => qBurstCloze(CLOZE3.slice(0, 12), 10), () => qBurstCloze(CLOZE3.slice(0, 12), 10), () => qPluralOf('s', 'es'), qOpposite, qRhyme])();
    if (st === 3) return pick([() => qBurstCloze(CLOZE3, 12), () => qBurstCloze(CLOZE3, 12), qSpelling, qPast, qPrep, qPlural])();
    return pick([() => qBurstCloze(CLOZE4, 12), () => qBurstCloze(CLOZE4, 12), qSpelling, qHomophone, qConj, qPast])();
  }};

/* ================= PLANET CHINESE (simplified, with pinyin). Everything the child reads here is in Chinese, like a real 华文 lesson. ================= */
const zh = (c, p) => `<ruby class="zh">${c}<rt>${p}</rt></ruby>`;
/* a Chinese line with its pinyin underneath (for instructions and hints) */
const zl = (c, p) => `<span class="zl">${c}</span>`; // instructions: Chinese only (pinyin only on answer options and the sentences being read)
const ZNUM = [['一', 'yī'], ['二', 'èr'], ['三', 'sān'], ['四', 'sì'], ['五', 'wǔ'], ['六', 'liù'], ['七', 'qī'], ['八', 'bā'], ['九', 'jiǔ'], ['十', 'shí']];
function znum(n){ if (n <= 10) return ZNUM[n - 1]; if (n < 20) return ['十' + ZNUM[n - 11][0], 'shí' + (n === 12 ? "'" : '') + ZNUM[n - 11][1]]; return ['二十', 'èrshí']; }
function qZCount(max){ const n = rnd(1, max), it = pick(LIFT_ITEMS); const opts = {}; [...new Set([n, Math.max(1, n - 1), Math.min(10, n + 1), rnd(1, max)])].slice(0, 3).forEach(v => opts[v] = zh(...znum(v))); if (!opts[n]) opts[n] = zh(...znum(n));
  return {t: zl('有几个？', 'Yǒu jǐ gè?'), pic: picRow(it, n, n > 6 ? 3 : 4), picCh: true, a: String(n), ch: shuffle(Object.keys(opts)), opts, mcq: true, al: znum(n)[0] + ' ' + znum(n)[1],
    h: [zl('用手指一个一个地数。', 'Yòng shǒuzhǐ yí gè yí gè de shǔ.'), zl('一、二、三、四、五……数到最后一个。', 'Yī, èr, sān, sì, wǔ … shǔ dào zuìhòu yí gè.'), zl(`你数到了 ${znum(n)[1]} 吗？`, `Nǐ shǔ dào le ${znum(n)[1]} ma?`)]}; }
function qZToNum(max){ const n = rnd(1, max);
  return {t: `${zh(...znum(n))} ${zl('是几？', 'Shì jǐ?')}`, a: n, ch: shuffle([...new Set([n, n > 1 ? n - 1 : n + 2, n < max ? n + 1 : n - 2])]), mcq: true,
    h: [zl('读一读这个数字。', 'Dú yi dú zhège shùzì.'), n <= 10 ? zl('一、二、三、四、五、六、七、八、九、十。', 'Yī, èr, sān, sì, wǔ, liù, qī, bā, jiǔ, shí.') : zl('“十”是10，后面的字是几，就加几。', '"Shí" shì shí, hòumiàn de zì shì jǐ, jiù jiā jǐ.'), zl(`它在 ${n - 1} 和 ${n + 1} 中间。`, `Tā zài ${n - 1} hé ${n + 1} zhōngjiān.`)]}; }
function qNumToZ(max){ const n = rnd(1, max); const opts = {}; shuffle([...new Set([n, Math.max(1, n - 1), Math.min(max, n + 1), rnd(1, max)])]).slice(0, 3).forEach(v => opts[v] = zh(...znum(v))); if (!opts[n]) opts[n] = zh(...znum(n));
  return {t: `${zl('哪一个是', 'Nǎ yí gè shì')} <b style="font-size:1.4em">${n}</b>${zl('？', '?')}`, picCh: true, a: String(n), ch: shuffle(Object.keys(opts)), opts, mcq: true, al: znum(n).join(' '),
    h: [zl(`${n} 读作 ${znum(n)[1]}。`, `${n} dú zuò ${znum(n)[1]}.`), zl('用中文从一数起。', 'Yòng Zhōngwén cóng yī shǔ qǐ.'), zl('看看每个字上面的拼音。', 'Kànkan měi gè zì shàngmiàn de pīnyīn.')]}; }
const LIANG_EASY = [['只', 'zhī', '猫', 'māo', 'cat'], ['个', 'gè', '苹果', 'píngguǒ', 'apple'], ['本', 'běn', '书', 'shū', 'book'], ['根', 'gēn', '香蕉', 'xiāngjiāo', 'banana'], ['颗', 'kē', '星星', 'xīngxing', 'star'], ['个', 'gè', '鸡蛋', 'jīdàn', 'egg'], ['瓶', 'píng', '牛奶', 'niúnǎi', 'milk'], ['块', 'kuài', '饼干', 'bǐnggān', 'cookie'], ['个', 'gè', '蛋糕', 'dàngāo', 'cupcake'], ['串', 'chuàn', '葡萄', 'pútao', 'grapes']];
const LIANG_HARD = [['张', 'zhāng', '纸', 'zhǐ'], ['把', 'bǎ', '伞', 'sǎn'], ['件', 'jiàn', '衣服', 'yīfu'], ['朵', 'duǒ', '花', 'huā'], ['辆', 'liàng', '车', 'chē'], ['双', 'shuāng', '鞋', 'xié'], ['支', 'zhī', '笔', 'bǐ'], ['头', 'tóu', '牛', 'niú'], ['条', 'tiáo', '鱼', 'yú'], ['杯', 'bēi', '水', 'shuǐ'], ['棵', 'kē', '树', 'shù'], ['座', 'zuò', '山', 'shān'], ['片', 'piàn', '叶子', 'yèzi'], ['匹', 'pǐ', '马', 'mǎ'], ['条', 'tiáo', '裤子', 'kùzi'], ['块', 'kuài', '蛋糕', 'dàngāo']];
const MW_PY = {'只': 'zhī', '个': 'gè', '本': 'běn', '根': 'gēn', '颗': 'kē', '瓶': 'píng', '块': 'kuài', '串': 'chuàn', '张': 'zhāng', '把': 'bǎ', '件': 'jiàn', '朵': 'duǒ', '辆': 'liàng', '双': 'shuāng', '支': 'zhī', '头': 'tóu', '条': 'tiáo', '杯': 'bēi', '棵': 'kē', '座': 'zuò', '片': 'piàn', '匹': 'pǐ'};
/* what each measure word is used for: the teaching point of 量词 */
const MW_TIP = {'只': ['小动物常用“只”。', 'Xiǎo dòngwù cháng yòng "zhī".'], '个': ['很多东西都可以用“个”。', 'Hěn duō dōngxi dōu kěyǐ yòng "gè".'], '本': ['书、本子用“本”。', 'Shū, běnzi yòng "běn".'], '根': ['长长的、细细的东西用“根”。', 'Chángcháng de, xìxì de dōngxi yòng "gēn".'],
  '颗': ['小小的、圆圆的东西用“颗”。', 'Xiǎoxiǎo de, yuányuán de dōngxi yòng "kē".'], '瓶': ['装在瓶子里的东西用“瓶”。', 'Zhuāng zài píngzi lǐ de dōngxi yòng "píng".'], '块': ['一小块一小块的东西用“块”。', 'Yì xiǎo kuài yì xiǎo kuài de dōngxi yòng "kuài".'], '串': ['连在一起的一串东西用“串”。', 'Lián zài yìqǐ de yí chuàn dōngxi yòng "chuàn".'],
  '张': ['平平的、薄薄的东西用“张”。', 'Píngpíng de, báobáo de dōngxi yòng "zhāng".'], '把': ['有把手、可以用手拿的东西用“把”。', 'Yǒu bǎshǒu, kěyǐ yòng shǒu ná de dōngxi yòng "bǎ".'], '件': ['衣服用“件”。', 'Yīfu yòng "jiàn".'], '朵': ['花和云用“朵”。', 'Huā hé yún yòng "duǒ".'], '辆': ['车用“辆”。', 'Chē yòng "liàng".'],
  '双': ['两个一起用的东西（一对）用“双”。', 'Liǎng gè yìqǐ yòng de dōngxi (yí duì) yòng "shuāng".'], '支': ['笔用“支”。', 'Bǐ yòng "zhī".'], '头': ['大动物，像牛，用“头”。', 'Dà dòngwù, xiàng niú, yòng "tóu".'], '条': ['长长的、会弯的东西用“条”。', 'Chángcháng de, huì wān de dōngxi yòng "tiáo".'], '杯': ['装在杯子里的东西用“杯”。', 'Zhuāng zài bēizi lǐ de dōngxi yòng "bēi".'],
  '棵': ['树和草用“棵”。', 'Shù hé cǎo yòng "kē".'], '座': ['很大、不会动的东西，像山和桥，用“座”。', 'Hěn dà, bú huì dòng de dōngxi, xiàng shān hé qiáo, yòng "zuò".'], '片': ['薄薄的、一片一片的东西用“片”。', 'Báobáo de, yí piàn yí piàn de dōngxi yòng "piàn".'], '匹': ['马用“匹”。', 'Mǎ yòng "pǐ".']};
function qLiang(hard){
  const list = hard ? LIANG_HARD : LIANG_EASY; const [mw, mpy, n, npy, pic] = pick(list);
  /* never offer a second measure word that also works (个 goes with almost anything) */
  const ALSO = {'苹果': ['颗'], '鸡蛋': ['颗', '只'], '蛋糕': ['块', '片', '个'], '饼干': ['片', '个'], '星星': ['个'], '香蕉': ['条', '个'], '花': ['支', '枝', '把', '束'], '纸': ['片', '块'], '裤子': ['件'], '牛': ['条', '只'], '鱼': ['只'], '叶子': ['张'], '树': ['株'], '笔': ['根', '把'], '水': ['把', '瓶']};
  const others = shuffle([...new Set(list.map(x => x[0]).filter(x => x !== mw && x !== '个' && !(ALSO[n] || []).includes(x)))]).slice(0, 2); const opts = {}; shuffle([mw, ...others]).forEach(x => opts[x] = zh(x, MW_PY[x]));
  return {t: `${ins('选一选，填量词：')}${zh('一', 'yī')} <span class="blank">＿</span> ${zh(n, npy)}`, pic: pic ? (IT[pic] ? isprite(pic, 5) : sprite(pic, 6)) : '', picCh: true, a: mw, ch: Object.keys(opts), opts, mcq: true, al: `一${mw}${n} (yī ${mpy} ${npy})`,
    h: [zl('量词放在数字和东西的中间。', 'Liàngcí fàng zài shùzì hé dōngxi de zhōngjiān.'), zl(...MW_TIP[mw]), zl(`读一读：一＿${n}。哪个最顺口？`, `Dú yi dú: yī ＿ ${npy}. Nǎge zuì shùnkǒu?`)]};
}
const WRITE_EASY = [['一', 'yī', '一个'], ['二', 'èr', '二月'], ['三', 'sān', '三个'], ['人', 'rén', '大人'], ['大', 'dà', '大小'], ['小', 'xiǎo', '小鸟'], ['口', 'kǒu', '门口'], ['日', 'rì', '生日'], ['月', 'yuè', '月亮'], ['山', 'shān', '大山'], ['水', 'shuǐ', '喝水'], ['火', 'huǒ', '火车'], ['木', 'mù', '木头'], ['上', 'shàng', '上学'], ['下', 'xià', '下雨'], ['中', 'zhōng', '中间'], ['天', 'tiān', '天空'], ['手', 'shǒu', '小手'], ['四', 'sì', '四个'], ['五', 'wǔ', '五个'], ['六', 'liù', '六月'], ['七', 'qī', '七个'], ['八', 'bā', '八月'], ['九', 'jiǔ', '九个'], ['十', 'shí', '十个'], ['土', 'tǔ', '土地'], ['田', 'tián', '田地'], ['耳', 'ěr', '耳朵'], ['早', 'zǎo', '早上'], ['白', 'bái', '白云'], ['云', 'yún', '白云'], ['牛', 'niú', '小牛'], ['羊', 'yáng', '小羊'], ['女', 'nǚ', '女儿'], ['门', 'mén', '门口'], ['车', 'chē', '火车'], ['马', 'mǎ', '小马'], ['文', 'wén', '中文'], ['力', 'lì', '大力']];
const WRITE_HARD = [['朋', 'péng', '朋友'], ['春', 'chūn', '春天'], ['想', 'xiǎng', '想一想'], ['好', 'hǎo', '你好'], ['我', 'wǒ', '我们'], ['们', 'men', '你们'], ['家', 'jiā', '家人'], ['学', 'xué', '学校'], ['爱', 'ài', '爱心'], ['看', 'kàn', '看书'], ['书', 'shū', '书包'], ['花', 'huā', '花朵'], ['雨', 'yǔ', '下雨'], ['鸟', 'niǎo', '小鸟'], ['鱼', 'yú', '金鱼'], ['红', 'hóng', '红色'], ['星', 'xīng', '星星'], ['飞', 'fēi', '飞机'], ['夏', 'xià', '夏天'], ['秋', 'qiū', '秋天'], ['冬', 'dōng', '冬天'], ['友', 'yǒu', '朋友'], ['校', 'xiào', '学校'], ['老', 'lǎo', '老师'], ['师', 'shī', '老师'], ['字', 'zì', '写字'], ['写', 'xiě', '写字'], ['读', 'dú', '读书'], ['说', 'shuō', '说话'], ['话', 'huà', '说话'], ['吃', 'chī', '吃饭'], ['饭', 'fàn', '吃饭'], ['妈', 'mā', '妈妈'], ['爸', 'bà', '爸爸'], ['草', 'cǎo', '小草'], ['树', 'shù', '大树'], ['河', 'hé', '小河'], ['风', 'fēng', '大风'], ['雪', 'xuě', '下雪']];
function qWrite(hard, memory){ const [c, p, word] = pick(hard ? WRITE_HARD : WRITE_EASY); const wpy = word.split('').map(x => x === c ? p : '').join(' ');
  return {kind: 'write', t: memory ? `${ins('写一写：')}<b style="font-size:1.3em">${p}</b><br><span style="font-size:22px">${word.replace(c, '＿')}</span>` : `${ins('描一描：')}${zh(c, p)}<br><span style="font-size:22px">${word}</span>`, ch1: c, py: p, word, memory, a: c, al: `${c} (${p})`,
    h: [zl('先写上面，再写下面；先写左边，再写右边。', 'Xiān xiě shàngmiàn, zài xiě xiàmiàn; xiān xiě zuǒbiān, zài xiě yòubiān.'), zl('横平竖直，写在田字格的中间。', 'Héng píng shù zhí, xiě zài tiánzìgé de zhōngjiān.'), memory ? `${zl('偷偷看一眼：', 'Tōutōu kàn yì yǎn:')} <span class="zh" style="font-size:40px">${c}</span>` : zl('沿着灰色的字慢慢描。', 'Yánzhe huīsè de zì mànmàn miáo.')]}; }
const TIANCHONG = [['我用牙刷___牙。', 'Wǒ yòng yáshuā ___ yá.', '刷', ['写', '跳'], ['牙刷是用来做什么的？', 'Yáshuā shì yòng lái zuò shénme de?']], ['弟弟在床上___觉。', 'Dìdi zài chuáng shàng ___ jiào.', '睡', ['吃', '写'], ['在床上闭上眼睛做什么？', 'Zài chuáng shàng bì shàng yǎnjing zuò shénme?']], ['我用耳朵___音乐。', 'Wǒ yòng ěrduo ___ yīnyuè.', '听', ['看', '吃'], ['耳朵是用来做什么的？', 'Ěrduo shì yòng lái zuò shénme de?']],
  ['夏天很___，我们去游泳。', 'Xiàtiān hěn ___, wǒmen qù yóuyǒng.', '热', ['冷', '矮'], ['为什么想去游泳？天气怎么样？', 'Wèishénme xiǎng qù yóuyǒng? Tiānqì zěnmeyàng?']], ['姐姐在唱___。', 'Jiějie zài chàng ___.', '歌', ['书', '饭'], ['我们用嘴巴唱什么？', 'Wǒmen yòng zuǐba chàng shénme?']], ['我把垃圾___进垃圾桶。', 'Wǒ bǎ lājī ___ jìn lājītǒng.', '丢', ['吃', '读'], ['垃圾不要了，我们怎么做？', 'Lājī bú yào le, wǒmen zěnme zuò?']],
  ['太阳从东边___起来。', 'Tàiyáng cóng dōngbian ___ qǐlái.', '升', ['掉', '睡'], ['早上太阳慢慢往上走，是哪个字？', 'Zǎoshang tàiyáng mànmàn wǎng shàng zǒu, shì nǎge zì?']], ['爷爷每天早上去公园___步。', 'Yéye měitiān zǎoshang qù gōngyuán ___ bù.', '散', ['喝', '写'], ['慢慢地走路，叫做什么步？', 'Mànmàn de zǒulù, jiàozuò shénme bù?']],
  ['天上有很多白___。', 'Tiān shàng yǒu hěn duō bái ___.', '云', ['鱼', '车'], ['天上白白的、软软的是什么？', 'Tiān shàng báibái de, ruǎnruǎn de shì shénme?']], ['小猫喜欢吃___。', 'Xiǎo māo xǐhuan chī ___.', '鱼', ['书', '车'], ['小猫最爱吃什么？它住在水里。', 'Xiǎo māo zuì ài chī shénme? Tā zhù zài shuǐ lǐ.']],
  ['我每天坐校车___学校。', 'Wǒ měitiān zuò xiàochē ___ xuéxiào.', '去', ['来', '吃'], ['校车带我们到学校，我们“去”还是“来”？', 'Xiàochē dài wǒmen dào xuéxiào, wǒmen "qù" háishì "lái"?']], ['妈妈在厨房___饭。', 'Māma zài chúfáng ___ fàn.', '做', ['看', '跑'], ['在厨房里，妈妈怎么样才有饭吃？', 'Zài chúfáng lǐ, māma zěnmeyàng cái yǒu fàn chī?']],
  ['小鸟在天上___。', 'Xiǎo niǎo zài tiān shàng ___.', '飞', ['游', '走'], ['小鸟用翅膀在天上做什么？', 'Xiǎo niǎo yòng chìbǎng zài tiān shàng zuò shénme?']], ['小鱼在水里___。', 'Xiǎo yú zài shuǐ lǐ ___.', '游', ['飞', '走'], ['鱼在水里做什么？看看字的左边：三点水。', 'Yú zài shuǐ lǐ zuò shénme? Kànkan zì de zuǒbiān: sān diǎn shuǐ.']],
  ['下雨了，我打开___。', 'Xià yǔ le, wǒ dǎkāi ___.', '伞', ['鞋', '笔'], ['下雨的时候，什么东西可以挡雨？', 'Xià yǔ de shíhou, shénme dōngxi kěyǐ dǎng yǔ?']], ['我和朋友一起___球。', 'Wǒ hé péngyou yìqǐ ___ qiú.', '踢', ['喝', '读'], ['我们用脚玩球。哪个字有“足”字旁？', 'Wǒmen yòng jiǎo wán qiú. Nǎge zì yǒu "zú" zì páng?']],
  ['哥哥在房间里___书。', 'Gēge zài fángjiān lǐ ___ shū.', '看', ['吃', '洗'], ['书是用眼睛来做什么的？', 'Shū shì yòng yǎnjing lái zuò shénme de?']], ['冬天很___，我们穿大衣。', 'Dōngtiān hěn ___, wǒmen chuān dàyī.', '冷', ['热', '高'], ['为什么要穿大衣？天气怎么样？', 'Wèishénme yào chuān dàyī? Tiānqì zěnmeyàng?']],
  ['我渴了，想___水。', 'Wǒ kě le, xiǎng ___ shuǐ.', '喝', ['吃', '写'], ['渴了要做什么？哪个字有“口”字旁？', 'Kě le yào zuò shénme? Nǎge zì yǒu "kǒu" zì páng?']], ['老师在白板上___字。', 'Lǎoshī zài báibǎn shàng ___ zì.', '写', ['唱', '洗'], ['老师用笔在白板上做什么？', 'Lǎoshī yòng bǐ zài báibǎn shàng zuò shénme?']],
  ['天黑了，月___出来了。', 'Tiān hēi le, yuè___ chūlái le.', '亮', ['山', '白'], ['晚上天上的“月___”，是什么？', 'Wǎnshang tiān shàng de "yuè ___", shì shénme?']], ['我饿了，想___饭。', 'Wǒ è le, xiǎng ___ fàn.', '吃', ['喝', '穿'], ['饿了要做什么？饭是用来做什么的？', 'È le yào zuò shénme? Fàn shì yòng lái zuò shénme de?']]];
const ZPY = {'前': 'qián', '后': 'hòu', '左': 'zuǒ', '右': 'yòu', '胖': 'pàng', '瘦': 'shòu', '新': 'xīn', '旧': 'jiù', '男': 'nán', '女': 'nǚ', '买': 'mǎi', '卖': 'mài', '问': 'wèn', '答': 'dá', '甜': 'tián', '苦': 'kǔ', '软': 'ruǎn', '硬': 'yìng', '真': 'zhēn', '假': 'jiǎ', '天': 'tiān', '地': 'dì', '刷': 'shuā', '睡': 'shuì', '听': 'tīng', '歌': 'gē', '书': 'shū', '饭': 'fàn', '丢': 'diū', '升': 'shēng', '掉': 'diào', '散': 'sàn', '云': 'yún', '鱼': 'yú', '车': 'chē', '去': 'qù', '来': 'lái', '吃': 'chī', '做': 'zuò', '看': 'kàn', '跑': 'pǎo', '飞': 'fēi', '游': 'yóu', '走': 'zǒu', '跳': 'tiào', '伞': 'sǎn', '鞋': 'xié', '笔': 'bǐ', '踢': 'tī', '喝': 'hē', '读': 'dú', '洗': 'xǐ', '冷': 'lěng', '热': 'rè', '高': 'gāo', '写': 'xiě', '唱': 'chàng', '亮': 'liàng', '光': 'guāng', '山': 'shān', '白': 'bái', '穿': 'chuān', '大': 'dà', '小': 'xiǎo', '多': 'duō', '少': 'shǎo', '上': 'shàng', '下': 'xià', '矮': 'ǎi', '长': 'cháng', '短': 'duǎn', '快': 'kuài', '慢': 'màn', '哭': 'kū', '笑': 'xiào', '黑': 'hēi', '出': 'chū', '进': 'jìn', '早': 'zǎo', '晚': 'wǎn', '远': 'yuǎn', '近': 'jìn', '开': 'kāi', '关': 'guān'};
function qTian(){ const [s, py, a, o, tip] = pick(TIANCHONG); const opts = {}; shuffle([a, ...o]).forEach(x => opts[x] = zh(x, ZPY[x]));
  return {t: `${ins('选字填空：')}<span class="zh" style="font-size:34px">${s.replace('___', '<span class="blank">＿</span>')}</span><span class="py">${py}</span>`, picCh: true, a, ch: Object.keys(opts), opts, mcq: true, al: `${a} (${ZPY[a]})`, fillPy: ZPY[a],
    h: [zl('把每个字放进句子里，读一读。', 'Bǎ měi gè zì fàng jìn jùzi lǐ, dú yi dú.'), zl(...tip), zl(`答案的拼音是 ${ZPY[a]}。`, `Dá'àn de pīnyīn shì ${ZPY[a]}.`)]}; }
/* 反义词 (opposites), P1 */
const FANYI = [['大', '小'], ['多', '少'], ['上', '下'], ['高', '矮'], ['长', '短'], ['快', '慢'], ['哭', '笑'], ['黑', '白'], ['出', '进'], ['早', '晚'], ['远', '近'], ['开', '关'], ['冷', '热'], ['来', '去'], ['前', '后'], ['左', '右'], ['胖', '瘦'], ['新', '旧'], ['男', '女'], ['买', '卖'], ['问', '答'], ['甜', '苦'], ['软', '硬'], ['真', '假'], ['天', '地']];
function qFanyi(){ const [w, a] = shuffle(pick(FANYI)); const others = shuffle(FANYI.flat().filter(x => x !== w && x !== a)).slice(0, 2); const opts = {}; shuffle([a, ...others]).forEach(x => opts[x] = zh(x, ZPY[x]));
  return {t: `${ins('找反义词：')}<span style="font-size:44px">${zh(w, ZPY[w])}</span> ${zl('的反义词是', 'de fǎnyìcí shì')} <span class="blank">＿</span>`, picCh: true, a, ch: Object.keys(opts), opts, mcq: true, al: `${w} — ${a}`,
    h: [zl('反义词的意思是完全相反的。', 'Fǎnyìcí de yìsi shì wánquán xiāngfǎn de.'), (['大', '小', '上', '下'].includes(w) ? zl('比如：快和慢，多和少。', 'Bǐrú: kuài hé màn, duō hé shǎo.') : zl('比如：大和小，上和下。', 'Bǐrú: dà hé xiǎo, shàng hé xià.')), zl(`想一想：和“${w}”完全不一样的是哪个字？`, `Xiǎng yi xiǎng: hé "${ZPY[w]}" wánquán bù yíyàng de shì nǎge zì?`)]}; }
const BIAODIAN = [['今天星期几', 'Jīntiān xīngqī jǐ', '？'], ['你家在哪里', 'Nǐ jiā zài nǎlǐ', '？'], ['弟弟在画画', 'Dìdi zài huà huà', '。'], ['外面下雨了吗', 'Wàimiàn xià yǔ le ma', '？'], ['哇，这只小狗真可爱啊', 'Wa, zhè zhī xiǎo gǒu zhēn kě\'ài a', '！'], ['我每天早上七点起床', 'Wǒ měitiān zǎoshang qī diǎn qǐchuáng', '。'], ['这是什么颜色', 'Zhè shì shénme yánsè', '？'], ['我们班有三十个同学', 'Wǒmen bān yǒu sānshí gè tóngxué', '。'], ['哎呀，我的冰淇淋掉了', 'Āiyā, wǒ de bīngqílín diào le', '！'], ['爸爸喜欢喝咖啡', 'Bàba xǐhuan hē kāfēi', '。'], ['你会游泳吗', 'Nǐ huì yóuyǒng ma', '？'], ['太棒了，我们赢了', 'Tài bàng le, wǒmen yíng le', '！'], ['奶奶住在新加坡', 'Nǎinai zhù zài Xīnjiāpō', '。'], ['你叫什么名字', 'Nǐ jiào shénme míngzi', '？'], ['哇，今天的天气真好啊', 'Wa, jīntiān de tiānqì zhēn hǎo a', '！'], ['我是一年级的学生', 'Wǒ shì yī niánjí de xuésheng', '。'], ['你喜欢吃苹果吗', 'Nǐ xǐhuan chī píngguǒ ma', '？'], ['哇，好漂亮的花啊', 'Wa, hǎo piàoliang de huā a', '！'], ['我家有三口人', 'Wǒ jiā yǒu sān kǒu rén', '。'], ['你今年几岁', 'Nǐ jīnnián jǐ suì', '？'], ['小心', 'Xiǎoxīn', '！'], ['妈妈买了苹果和香蕉', 'Māma mǎi le píngguǒ hé xiāngjiāo', '。'], ['这是谁的书包', 'Zhè shì shéi de shūbāo', '？'], ['哇，太好了', 'Wa, tài hǎo le', '！'], ['我每天早上七点起床', 'Wǒ měitiān zǎoshang qī diǎn qǐchuáng', '。']];
function qBiao(){ const [s, py, a] = pick(BIAODIAN); const opts = {'。': '<span class="punc">。</span><small>句号<br>jùhào</small>', '？': '<span class="punc">？</span><small>问号<br>wènhào</small>', '！': '<span class="punc">！</span><small>感叹号<br>gǎntànhào</small>'};
  return {t: `${ins('选标点符号：')}<span class="zh" style="font-size:34px">${s}<span class="blank">＿</span></span><span class="py">${py}</span>`, picCh: true, a, ch: ['。', '？', '！'], opts, mcq: true, al: a, fill: a,
    h: [zl('读一读句子。它是在问问题，在说一件事，还是很惊讶、很高兴？', 'Dú yi dú jùzi. Tā shì zài wèn wèntí, zài shuō yí jiàn shì, háishì hěn jīngyà, hěn gāoxìng?'), zl('有“吗、什么、几、谁”的句子是问句，用问号？', 'Yǒu "ma, shénme, jǐ, shéi" de jùzi shì wènjù, yòng wènhào?'), zl('很惊讶、很高兴、要小心，用感叹号！说一件事，用句号。', 'Hěn jīngyà, hěn gāoxìng, yào xiǎoxīn, yòng gǎntànhào! Shuō yí jiàn shì, yòng jùhào.')]}; }
const CHENGYU = [['一心一意', 'yì xīn yí yì', '意', '做事很专心，只想着一件事。', 'Zuòshì hěn zhuānxīn, zhǐ xiǎng zhe yí jiàn shì.'], ['五颜六色', 'wǔ yán liù sè', '色', '有很多很多颜色。', 'Yǒu hěn duō hěn duō yánsè.'], ['七上八下', 'qī shàng bā xià', '下', '心里很紧张，不安静。', 'Xīnli hěn jǐnzhāng, bù ānjìng.'], ['人山人海', 'rén shān rén hǎi', '海', '人非常多。', 'Rén fēicháng duō.'],
  ['自言自语', 'zì yán zì yǔ', '语', '自己跟自己说话。', 'Zìjǐ gēn zìjǐ shuōhuà.'], ['画蛇添足', 'huà shé tiān zú', '足', '做了多余的事，反而不好。', 'Zuò le duōyú de shì, fǎn\'ér bù hǎo.'], ['守株待兔', 'shǒu zhū dài tù', '兔', '不努力，只等着好运气。', 'Bù nǔlì, zhǐ děng zhe hǎo yùnqi.'], ['对牛弹琴', 'duì niú tán qín', '琴', '对不懂的人讲道理。', 'Duì bù dǒng de rén jiǎng dàolǐ.'],
  ['井底之蛙', 'jǐng dǐ zhī wā', '蛙', '只看到一点点，知道得很少。', 'Zhǐ kàn dào yì diǎndiǎn, zhīdào de hěn shǎo.'], ['一石二鸟', 'yì shí èr niǎo', '鸟', '做一件事，得到两个好处。', 'Zuò yí jiàn shì, dé dào liǎng gè hǎochù.'], ['半途而废', 'bàn tú ér fèi', '废', '做到一半就不做了。', 'Zuò dào yíbàn jiù bú zuò le.'], ['三心二意', 'sān xīn èr yì', '意', '做事不专心。', 'Zuòshì bù zhuānxīn.'],
  ['九牛一毛', 'jiǔ niú yì máo', '毛', '很多很多里面的一点点。', 'Hěn duō hěn duō lǐmiàn de yì diǎndiǎn.'], ['亡羊补牢', 'wáng yáng bǔ láo', '牢', '出了问题以后，赶快想办法补救。', 'Chū le wèntí yǐhòu, gǎnkuài xiǎng bànfǎ bǔjiù.']];
const CY_PY = {'意': 'yì', '色': 'sè', '下': 'xià', '海': 'hǎi', '语': 'yǔ', '足': 'zú', '兔': 'tù', '琴': 'qín', '蛙': 'wā', '鸟': 'niǎo', '废': 'fèi', '毛': 'máo', '牢': 'láo'};
function qChengyu(){ const [w, py, a, mean, mpy] = pick(CHENGYU); const others = shuffle([...new Set(CHENGYU.map(x => x[2]).filter(x => x !== a))]).slice(0, 2); const opts = {}; shuffle([a, ...others]).forEach(x => opts[x] = zh(x, CY_PY[x]));
  return {t: `${ins('补全成语：')}<span class="zh" style="font-size:44px">${w.slice(0, 3)}<span class="blank">＿</span></span><span class="py">${py.split(' ').slice(0, 3).join(' ')} ___</span>`, picCh: true, a, ch: Object.keys(opts), opts, mcq: true, al: `${w} (${py})`, fillPy: CY_PY[a],
    h: [zl('成语一般有四个字。', 'Chéngyǔ yìbān yǒu sì gè zì.'), zl(`意思是：${mean}`, `Yìsi shì: ${mpy}`), zl(`最后一个字读 ${CY_PY[a]}。`, `Zuìhòu yí gè zì dú ${CY_PY[a]}.`)]}; }

RENDER.write = q => {
  return `<div class="qcard" style="left:30px;top:90px;width:360px;min-height:150px"><div class="qt mid">${q.t}</div></div>
    <div style="position:absolute;left:30px;top:290px;width:360px;display:flex;flex-direction:column;gap:12px" id="wbtns">
      <div class="btn grey" data-act="wclear">${zl('擦掉', 'cā diào')}</div><div class="btn green" data-act="wdone">${zl('写好了', 'xiě hǎo le')}</div></div>
    <div class="tzg" style="left:430px;top:88px">${q.memory ? '' : `<div class="ghost" style="color:transparent">${q.ch1}</div><canvas id="wghost" width="440" height="440"></canvas>`}<canvas id="wpad" width="440" height="440"></canvas></div>`;
};
function wpadInit(){
  const gc = stage.querySelector('#wghost'); if (gc && !gc.dataset.ok && RUN && RUN.q){ gc.dataset.ok = 1; const d = wTemplate(RUN.q.ch1, gc.width); const im = gc.getContext('2d').createImageData(gc.width, gc.width); for (let i = 0; i < d.length; i += 4) if (d[i + 3]){ im.data[i] = 42; im.data[i + 1] = 20; im.data[i + 2] = 64; im.data[i + 3] = d[i + 3] * .14; } gc.getContext('2d').putImageData(im, 0, 0); }
  const c = stage.querySelector('#wpad'); if (!c || c.dataset.ok) return; c.dataset.ok = 1; const x = c.getContext('2d'); x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#2a1440'; x.lineWidth = 18; let down = false, pts = 0;
  const pos = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  c.addEventListener('pointerdown', e => { down = true; c.setPointerCapture(e.pointerId); const [a, b] = pos(e); x.beginPath(); x.moveTo(a, b); x.lineTo(a + .1, b + .1); x.stroke(); });
  c.addEventListener('pointermove', e => { if (!down) return; const [a, b] = pos(e); x.lineTo(a, b); x.stroke(); pts++; RUN && (RUN.wpts = pts); });
  c.addEventListener('pointerup', () => { down = false; });
}
ACT.wclear = () => { const c = stage.querySelector('#wpad'); if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height); if (RUN) RUN.wpts = 0; };
/* Checks the child's writing against the real character, so a scribble does not pass.
   Both are turned into a 44 x 44 grid of cells. precision: how much of the ink is on the character.
   recall: how much of the character is covered by ink. Tracing compares in place; writing from memory
   is compared after fitting both into the same box, since it can be anywhere in the grid. */
function wTemplate(ch, W, sc = 1, cx = W / 2, cy = W / 2){ const c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d');
  const g = stage.querySelector('.tzg .ghost'); const fam = (g && getComputedStyle(g).fontFamily) || '"PingFang SC","Noto Sans SC","WenQuanYi Zen Hei",sans-serif';
  x.fillStyle = '#000'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = `${Math.round(330 * W / 428 * sc)}px ${fam}`;
  const m = x.measureText(ch); const asc = m.actualBoundingBoxAscent || 0, desc = m.actualBoundingBoxDescent || 0;
  x.fillText(ch, cx, cy + (asc - desc) / 2); return x.getImageData(0, 0, W, W).data; }
function wGrid(data, W, N, min){ const cell = W / N, g = new Uint8Array(N * N), cnt = new Uint16Array(N * N);
  for (let y = 0; y < W; y += 2) for (let x = 0; x < W; x += 2) if (data[(y * W + x) * 4 + 3] > 40) cnt[Math.floor(y / cell) * N + Math.floor(x / cell)]++;
  const per = (cell / 2) * (cell / 2); for (let i = 0; i < N * N; i++) g[i] = cnt[i] >= per * min ? 1 : 0; return g; }
function wBox(g, N){ let x0 = N, y0 = N, x1 = -1, y1 = -1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y * N + x]){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return x1 < 0 ? null : {x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1, cx: (x0 + x1 + 1) / 2, cy: (y0 + y1 + 1) / 2}; }
function wFit(g, N){ let x0 = N, y0 = N, x1 = -1, y1 = -1; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y * N + x]){ x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = new Uint8Array(N * N); if (x1 < 0) return out; const s = Math.max(x1 - x0 + 1, y1 - y0 + 1), ox = (s - (x1 - x0 + 1)) / 2, oy = (s - (y1 - y0 + 1)) / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y * N + x]) out[Math.min(N - 1, Math.floor((y - y0 + oy) * N / s)) * N + Math.min(N - 1, Math.floor((x - x0 + ox) * N / s))] = 1; return out; }
function wDilate(g, N, r){ const out = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y * N + x]) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){ const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N) out[Y * N + X] = 1; } return out; }
function wScore(q){ const c = stage.querySelector('#wpad'); if (!c) return {ok: true}; const W = c.width, N = 44;
  const ink = wGrid(c.getContext('2d').getImageData(0, 0, W, W).data, W, N, .08); let tpl = wGrid(wTemplate(q.ch1, W), W, N, .15);
  if (q.memory){ /* written from memory: it may be smaller or off-centre, so move and size the real character to match where the child wrote */
    const bi = wBox(ink, N), bt = wBox(tpl, N);
    if (bi && bt){ const cell = W / N, sc = Math.max(.35, Math.min(1.3, Math.max(bi.w, bi.h) / Math.max(bt.w, bt.h))); const tcx = W / 2 + (bi.cx - bt.cx * sc - N / 2 * (1 - sc)) * cell, tcy = W / 2 + (bi.cy - bt.cy * sc - N / 2 * (1 - sc)) * cell; tpl = wGrid(wTemplate(q.ch1, W, sc, tcx, tcy), W, N, .15); } }
  const r = q.memory ? 2 : 1, td = wDilate(tpl, N, r), id = wDilate(ink, N, 2); let I = 0, Ion = 0, T = 0, Ton = 0;
  /* allow the whole tracing to be a little off (one cell, about 10px) in any direction */
  let bestOn = -1; for (const [sx, sy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]){ let on = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++){ if (!ink[y * N + x]) continue; const X = x + sx, Y = y + sy; if (X >= 0 && Y >= 0 && X < N && Y < N && td[Y * N + X]) on++; } if (on > bestOn) bestOn = on; }
  for (let i = 0; i < N * N; i++){ if (ink[i]) I++; if (tpl[i]){ T++; if (id[i]) Ton++; } } Ion = bestOn;
  const precision = I ? Ion / I : 0, recall = T ? Ton / T : 1; /* too much ink for the character means scribbling */
  const tooMuch = I > T * 2.6 + 20; return {precision, recall, ratio: T ? I / T : 0, ok: !tooMuch && precision >= (q.memory ? .78 : .84) && recall >= .75}; }
ACT.wdone = () => { if (!RUN || RUN.busy) return; const q = RUN.q;
  if ((RUN.wpts || 0) < 8) return toast(zl('请先在田字格里写字！', 'Qǐng xiān zài tiánzìgé lǐ xiě zì!'), 1500);
  const sc = wScore(q); RUN.wscore = sc;
  if (!sc.ok){ toast(q.memory ? zl('看起来不太像哦。想一想字的样子，再写一次！', '') : zl('要沿着灰色的字描哦！再描一次。', ''), 2200); ACT.wclear(); return wrong(); }
  if (!q.memory){ RUN.wpts = 0; return right(); }
  modal(`<div style="display:flex;flex-direction:column;align-items:center;gap:12px">${zl('检查一下！', 'Jiǎnchá yíxià!')}<div style="display:flex;align-items:center;gap:20px"><div class="zh" style="font-size:110px;line-height:1.1">${q.ch1}</div><div style="font-size:22px">${q.py}<br>${q.word}</div></div>${zl('你写的一样吗？', 'Nǐ xiě de yíyàng ma?')}<div style="display:flex;gap:14px"><div class="btn grey" data-act="wagain">${zl('再写一次', 'zài xiě yí cì')}</div><div class="btn green" data-act="wgot">${zl('一样！', 'yíyàng!')}</div></div></div>`); };
ACT.wgot = () => { closeModal(); RUN.wpts = 0; right(); };
ACT.wagain = () => { closeModal(); ACT.wclear(); };
SOLVE.write = q => { const c = stage.querySelector('#wpad'); if (c){ const x = c.getContext('2d'); const d = wTemplate(q.ch1, c.width); const img = x.createImageData(c.width, c.width); img.data.set(d); x.putImageData(img, 0, 0); } RUN.wpts = 20; if (q.memory){ ACT.wdone(); if (stage.querySelector('[data-act=wgot]') || document.querySelector('[data-act=wgot]')) ACT.wgot(); } else ACT.wdone(); };

PLANETS.chinese = {name: 'PLANET CHINESE', cols: ['#fff3d6', '#ff5c5c', '#a81f2a'], ring: '#ffd23f', zh: true,
  type: id => { const n = +id; return n % 10 === 0 ? 'boss' : 'quiz'; },
  q: key => {
    /* 欢乐伙伴 order: K2 numbers and counting; P1 识字/写字, 量词, 反义词; P1-P2 选字填空, 标点符号; P2 成语 (enrichment) */
    const st = stageOf(key);
    if (st === 0){ const n = +key.slice(1); return n <= 8 ? qZCount(5) : pick([() => qZCount(10), () => qNumToZ(10)])(); }
    const n = +key;
    if (st === 1) return pick([() => qZCount(10), () => qNumToZ(10), () => qZToNum(10), () => qLiang(false), () => qWrite(false, false)])();
    if (st === 2) return pick([() => qLiang(false), () => qWrite(false, false), () => qZToNum(20), qFanyi, () => qWrite(false, n > 17)])();
    if (st === 3) return pick([() => qLiang(true), () => qWrite(true, n > 27), qTian, qBiao, qFanyi])();
    return pick([qChengyu, qTian, () => qLiang(true), () => qWrite(true, true), qBiao, qTian])();
  }};

/* ================= PLANET BRAINY (Puzzle Dome) ================= */
/* Word search themes: everyday words, so the children meet new words (not only space ones). One theme per puzzle. */
const WS_THEMES = {
  Animals: ['cat', 'dog', 'pig', 'cow', 'hen', 'fox', 'owl', 'bee', 'ant', 'bat', 'duck', 'frog', 'goat', 'lion', 'bear', 'deer', 'crab', 'seal', 'wolf', 'tiger', 'zebra', 'horse', 'sheep', 'mouse', 'snake', 'whale', 'shark', 'panda', 'koala', 'camel', 'otter', 'rabbit', 'monkey', 'turtle', 'parrot', 'donkey', 'spider', 'lizard', 'penguin', 'dolphin', 'giraffe', 'hamster', 'kangaroo', 'elephant', 'squirrel'],
  Vehicles: ['car', 'bus', 'van', 'jet', 'cab', 'ship', 'boat', 'taxi', 'tram', 'bike', 'train', 'truck', 'plane', 'lorry', 'ferry', 'yacht', 'canoe', 'rocket', 'scooter', 'tractor', 'bicycle', 'airship', 'minibus', 'ambulance', 'submarine'],
  Food: ['egg', 'jam', 'pie', 'bun', 'rice', 'cake', 'soup', 'milk', 'corn', 'pear', 'plum', 'kiwi', 'bread', 'pasta', 'pizza', 'apple', 'lemon', 'mango', 'grape', 'melon', 'honey', 'toast', 'cheese', 'noodle', 'cookie', 'butter', 'carrot', 'tomato', 'banana', 'orange', 'potato', 'pancake', 'sandwich'],
  'At home': ['bed', 'cup', 'mug', 'pot', 'pan', 'mop', 'fan', 'key', 'door', 'lamp', 'sofa', 'sink', 'bath', 'desk', 'soap', 'chair', 'table', 'clock', 'towel', 'spoon', 'plate', 'brush', 'pillow', 'mirror', 'window', 'carpet', 'kettle', 'blanket', 'curtain'],
  Gadgets: ['fan', 'plug', 'wire', 'lamp', 'phone', 'radio', 'robot', 'torch', 'video', 'cable', 'screen', 'laptop', 'camera', 'tablet', 'remote', 'speaker', 'printer', 'charger', 'battery', 'computer', 'keyboard', 'microwave'],
  'My body': ['arm', 'leg', 'ear', 'eye', 'toe', 'lip', 'hip', 'hand', 'foot', 'nose', 'knee', 'hair', 'neck', 'chin', 'head', 'mouth', 'teeth', 'thumb', 'elbow', 'heart', 'finger', 'tongue', 'tummy', 'ankle', 'shoulder'],
  Clothes: ['hat', 'cap', 'sock', 'shoe', 'coat', 'belt', 'vest', 'dress', 'skirt', 'shirt', 'scarf', 'boots', 'glove', 'jacket', 'jumper', 'shorts', 'pyjamas', 'sweater', 'uniform', 'trousers', 'raincoat'],
  Outdoors: ['sun', 'sky', 'sea', 'mud', 'tree', 'leaf', 'rock', 'rain', 'snow', 'wind', 'hill', 'lake', 'pond', 'cloud', 'river', 'beach', 'grass', 'stone', 'flower', 'forest', 'island', 'garden', 'rainbow', 'mountain'],
  School: ['pen', 'bag', 'book', 'desk', 'glue', 'bell', 'ruler', 'paper', 'chalk', 'class', 'crayon', 'pencil', 'eraser', 'lesson', 'friend', 'teacher', 'library', 'canteen', 'scissors', 'homework'],
  Colours: ['red', 'tan', 'blue', 'pink', 'gold', 'grey', 'green', 'black', 'white', 'brown', 'orange', 'purple', 'yellow', 'silver'],
  Toys: ['top', 'ball', 'kite', 'doll', 'yoyo', 'drum', 'game', 'teddy', 'swing', 'slide', 'blocks', 'puzzle', 'marble', 'robot', 'balloon', 'crayons', 'scooter'],
  Space: ['sun', 'moon', 'star', 'mars', 'comet', 'earth', 'orbit', 'alien', 'planet', 'rocket', 'galaxy', 'meteor', 'crater', 'astronaut']
};
const WS_WORDS = WS_THEMES;
/* across, down, diagonal going down and diagonal going up (always read left to right or top to bottom) */
const WS_DIRS = {line: [[0, 1], [1, 0]], diag: [[0, 1], [1, 0], [1, 1]], all: [[0, 1], [1, 0], [1, 1], [-1, 1]]};
function wsBuild(N, count, minL, maxL, dirs, fillers){
  for (let tries = 0; tries < 80; tries++){
    const theme = pick(Object.keys(WS_THEMES)); const pool = shuffle([...new Set(WS_THEMES[theme])].filter(w => w.length >= minL && w.length <= Math.min(maxL, N))); if (pool.length < count + 2) continue;
    const g = Array.from({length: N}, () => Array(N).fill(null)); const placed = [];
    /* make sure at least one word is diagonal when diagonals are allowed */
    const order = dirs.length > 2 ? [dirs.slice(2), ...Array(count).fill(dirs)] : Array(count + 1).fill(dirs);
    for (const w of pool){ if (placed.length >= count) break; const ds = order[placed.length] || dirs;
      for (let k = 0; k < 60; k++){ const [dy, dx] = pick(ds); const L = w.length - 1;
        const y = rnd(dy < 0 ? L : 0, N - 1 - (dy > 0 ? L : 0)), x = rnd(0, N - 1 - dx * L);
        if ([...w].every((c, i) => { const v = g[y + dy * i][x + dx * i]; return v === null || v === c; })){ [...w].forEach((c, i) => g[y + dy * i][x + dx * i] = c); placed.push({w, y, x, dy, dx}); break; } } }
    if (placed.length < count) continue;
    for (const r of g) for (let i = 0; i < N; i++) if (r[i] === null) r[i] = pick(fillers.split(''));
    return {theme, g, placed}; }
  return null; }
function qSearch(st){
  const N = st <= 1 ? 6 : st === 2 ? 7 : 8; const count = st <= 1 ? 3 : st === 2 ? 4 : 5;
  const dirs = st <= 1 ? WS_DIRS.diag : WS_DIRS.all; const [minL, maxL] = st <= 1 ? [3, 4] : st === 2 ? [3, 5] : st === 3 ? [4, 6] : [4, 8];
  const b = wsBuild(N, count, minL, maxL, dirs, 'abcdefghiklmnoprstuw'); if (!b) return qSearch(st); const {theme, g, placed} = b;
  return {kind: 'search', t: 'Word search', theme, g, placed, N, a: placed.map(p => p.w).join(', '), al: placed.map(p => p.w).join(', '),
    h: ['Tap each letter of a word in order, or slide your finger across the word.', 'Words go across, down, or on a slant (diagonal).', `Look for "${placed[0].w}". It starts with "${placed[0].w[0]}".`]};
}
/* Word search. Children can (1) tap each letter in turn, (2) tap the first letter then the last letter, or (3) slide a finger across the word.
   A tap that does not carry on the line simply starts a new word there, so tapping never gets "stuck" on the first letter. */
RENDER.search = q => {
  if (!RUN.ws || RUN.ws.q !== q) RUN.ws = {q, found: [], path: []};
  const W = RUN.ws; const cs = q.N <= 6 ? 66 : q.N === 7 ? 60 : q.N === 8 ? 54 : q.N === 9 ? 48 : 44;
  const onCells = new Set(); W.found.forEach(p => { for (let i = 0; i < p.w.length; i++) onCells.add((p.y + p.dy * i) + ',' + (p.x + p.dx * i)); });
  const selCells = new Set(W.path.map(c => c.join(',')));
  return `<div class="paper" style="left:30px;top:90px;width:250px;padding:16px"><div class="lbl">${q.theme || 'Find these words'}</div>${q.placed.map(p => `<div class="li ${W.found.includes(p) ? 'tick' : ''}"><span style="font-family:Pix;font-size:${q.placed.length > 6 ? 13 : 16}px">${p.w}</span></div>`).join('')}</div>
    <div class="wsgrid" style="left:${300 + (640 - q.N * (cs + 4)) / 2}px;top:90px;grid-template-columns:repeat(${q.N},${cs}px)">${q.g.map((r, y) => r.map((c, x) => `<div class="wsc ${onCells.has(y + ',' + x) ? 'on' : ''} ${selCells.has(y + ',' + x) ? 'sel' : ''}" style="height:${cs}px;font-size:${cs * .42}px" data-ws="${y}:${x}" data-act="ws:${y}:${x}">${c}</div>`).join('')).join('')}</div>`;
};
/* the straight line of cells from a to b, or null if a and b are not in a straight line */
function wsLine(a, b){ const dy = b[0] - a[0], dx = b[1] - a[1]; const n = Math.max(Math.abs(dy), Math.abs(dx));
  if (n === 0) return [a]; if (dy && dx && Math.abs(dy) !== Math.abs(dx)) return null;
  const sy = Math.sign(dy), sx = Math.sign(dx); return Array.from({length: n + 1}, (_, i) => [a[0] + sy * i, a[1] + sx * i]); }
function wsMatch(q, W, path){ if (path.length < 2) return null; const s = path[0], e = path[path.length - 1];
  return q.placed.find(p => !W.found.includes(p) && p.w.length === path.length && ((p.y === s[0] && p.x === s[1] && p.y + p.dy * (p.w.length - 1) === e[0] && p.x + p.dx * (p.w.length - 1) === e[1]) || (p.y === e[0] && p.x === e[1] && p.y + p.dy * (p.w.length - 1) === s[0] && p.x + p.dx * (p.w.length - 1) === s[1]))); }
function wsPaint(){ const W = RUN && RUN.ws; if (!W) return; const sel = new Set(W.path.map(c => c.join(',')));
  stage.querySelectorAll('.wsc').forEach(el => el.classList.toggle('sel', sel.has(el.dataset.ws.replace(':', ',')))); }
/* check the cells chosen so far: a word found, still building, or a miss */
function wsCheck(){ const W = RUN.ws, q = RUN.q; const hit = wsMatch(q, W, W.path);
  if (hit){ W.found.push(hit); W.path = []; renderBody(); if (W.found.length === q.placed.length) right(); else popText(pick(PRAISE), 120); return; }
  const left = q.placed.filter(p => !W.found.includes(p)); const longest = Math.max(...left.map(p => p.w.length));
  if (W.path.length >= longest || (W.path.length >= 2 && !left.some(p => wsCouldBe(p, W.path)))){
    W.path = []; renderBody(); const g = stage.querySelector('.wsgrid'); g.classList.add('bad'); RUN.mistakes++; RUN.combo = 0; renderTop(); popText('Try again!', 500); return; }
  wsPaint(); }
/* could these cells be the start (from either end) of word p? */
function wsCouldBe(p, path){ const cells = Array.from({length: p.w.length}, (_, i) => [p.y + p.dy * i, p.x + p.dx * i]); const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const fw = path.every((c, i) => cells[i] && same(c, cells[i])), bw = path.every((c, i) => cells[cells.length - 1 - i] && same(c, cells[cells.length - 1 - i]));
  return fw || bw; }
ACT.ws = (y, x) => { if (!RUN || RUN.busy || !RUN.ws) return; const W = RUN.ws; if (Date.now() - (W.dragAt || 0) < 450) return; const c = [+y, +x];
  if (!W.path.length){ W.path = [c]; return wsPaint(); }
  const last = W.path[W.path.length - 1]; if (last[0] === c[0] && last[1] === c[1]){ W.path.pop(); return wsPaint(); }
  const s = W.path[0]; const line = wsLine(s, c);
  if (line && (W.path.length === 1 || (line.length > W.path.length && W.path.every((p, i) => p[0] === line[i][0] && p[1] === line[i][1])))){
    /* the next letter along the line, or a jump to the last letter: fill in the line */
    W.path = line; return wsCheck(); }
  W.path = [c]; wsPaint(); };
/* slide a finger across the letters */
(function(){ let drag = null;
  const cellAt = e => { const el = document.elementFromPoint(e.clientX, e.clientY); const c = el && el.closest && el.closest('.wsc'); return c ? c.dataset.ws.split(':').map(Number) : null; };
  stage.addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest('.wsc'); if (!el || !RUN || !RUN.ws || RUN.busy) return; drag = {s: el.dataset.ws.split(':').map(Number), moved: false}; });
  stage.addEventListener('pointermove', e => { if (!drag || !RUN || !RUN.ws) return; const c = cellAt(e); if (!c) return;
    if (c[0] === drag.s[0] && c[1] === drag.s[1] && !drag.moved) return; const line = wsLine(drag.s, c); if (!line) return;
    e.preventDefault(); drag.moved = true; RUN.ws.path = line; wsPaint(); }, {passive: false});
  const end = () => { if (!drag) return; const d = drag; drag = null; if (!d.moved || !RUN || !RUN.ws || RUN.busy) return; RUN.ws.dragAt = Date.now();
    const W = RUN.ws; const hit = wsMatch(RUN.q, W, W.path); if (hit) return wsCheck(); W.path = []; renderBody(); const g = stage.querySelector('.wsgrid'); if (g) g.classList.add('bad'); RUN.mistakes++; RUN.combo = 0; renderTop(); popText('Try again!', 500); };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', () => { drag = null; if (RUN && RUN.ws){ RUN.ws.path = []; wsPaint(); } });
})();
SOLVE.search = q => { for (const p of q.placed){ ACT.ws(p.y, p.x); ACT.ws(p.y + p.dy * (p.w.length - 1), p.x + p.dx * (p.w.length - 1)); } };

const CODE_ICONS = ['star', 'moon', 'rocket', 'apple', 'cat', 'ball', 'gift', 'egg', 'bulb', 'cupcake', 'donut', 'dino'];
const CODE_WORDS = {1: ['cat', 'dog', 'sun', 'hat', 'bus', 'pig', 'cup', 'map', 'hen', 'box'], 2: ['star', 'moon', 'fish', 'frog', 'cake', 'ship', 'jump', 'play', 'tree', 'gold'], 3: ['planet', 'rocket', 'comet', 'happy', 'smile', 'cloud', 'water', 'party', 'magic', 'robot'], 4: ['galaxy', 'meteor', 'friend', 'jungle', 'pirate', 'castle', 'secret', 'puzzle', 'wizard', 'dragon']};
function qCode(st){
  const words = CODE_WORDS[Math.max(1, st)]; const w = pick(words); const letters = [...new Set(w.split(''))];
  const icons = shuffle(CODE_ICONS).slice(0, letters.length); const map = {}; letters.forEach((c, i) => map[c] = icons[i]);
  const decoys = shuffle(words.filter(x => x !== w && x.length === w.length)).slice(0, 2); while (decoys.length < 2) decoys.push(w.split('').reverse().join('') === w ? w + 's' : w.split('').reverse().join(''));
  const key = shuffle(letters).map(c => `<div class="ck">${isprite(map[c], 3.2)}<b>=</b><span>${c}</span></div>`).join('');
  return {t: `<div style="font-size:22px;margin-bottom:6px">Crack the secret code!</div><div class="ckey">${key}</div><div class="code">${w.split('').map(c => `<div class="cbox">${isprite(map[c], 4.2)}</div>`).join('')}</div>`, a: w, ch: shuffle([w, ...decoys.slice(0, 2)]), mcq: true, codeQ: true,
    h: ['Use the key: find each picture in the key and write down its letter.', `The first picture is "${w[0]}".`, `The word starts "${w.slice(0, 2)}".`]};
}
const ICOL = {apple: 'red', strawberry: 'red', banana: 'yellow', cheese: 'yellow', star: 'yellow', carrot: 'orange', grapes: 'purple', milk: 'white', egg: 'white', dino: 'green', cupcake: 'pink', donut: 'pink', ball: 'many colours', rocket: 'white', moon: 'yellow', cat: 'yellow', juice: 'green', bread: 'brown', cookie: 'brown', bone: 'white', gift: 'pink', bulb: 'yellow', basket: 'pink', icecream: 'pink', rainbow: 'many colours', bow: 'pink'};
function qISpy(st){
  const all = shuffle(Object.keys(ICOL)); let target, items, clue;
  if (st === 0){ for (const t of all){ const col = ICOL[t]; const others = all.filter(k => k !== t && ICOL[k] !== col).slice(0, 7); if (others.length >= 7){ target = t; items = shuffle([t, ...others]); clue = col === 'many colours' ? 'something with <b>many colours</b>' : `something <b>${col}</b>`; break; } } }
  else { for (const t of all){ const l = t[0]; const ALT = {bow: 'r', gift: 'p', juice: 'd', bulb: 'l', cookie: 'b', bread: 'l', basket: 'h', icecream: 'c', milk: 'b'}; const others = all.filter(k => k !== t && k[0] !== l && ALT[k] !== l).slice(0, st >= 3 ? 11 : 9); if (others.length >= (st >= 3 ? 11 : 9)){ target = t; items = shuffle([t, ...others]); clue = `something beginning with <b>${l}</b>`; break; } } }
  const pos = []; const cols = items.length > 8 ? 4 : 4; items.forEach((k, i) => pos.push([60 + (i % cols) * 220 + rnd(-30, 30), 250 + Math.floor(i / cols) * 105 + rnd(-10, 10)]));
  return {kind: 'ispy', t: `I spy with my little eye … ${clue}!`, items, pos, a: target, al: `the ${target === 'icecream' ? 'ice cream' : target === 'donut' ? 'doughnut' : target}`,
    h: ['Look at every picture carefully.', st === 0 ? (ICOL[target] === 'many colours' ? 'Look for the one with lots of different colours.' : `Look for the ${ICOL[target]} one.`) : `Say the name of each picture. Which starts with "${target[0]}"?`, `It is in the ${pos[items.indexOf(target)][0] < 480 ? 'left' : 'right'} half.`]};
}
RENDER.ispy = q => `<div class="qcard" style="left:130px;top:84px;width:700px;min-height:120px"><div class="qt mid">${q.t}</div></div>
  ${q.items.map((k, i) => `<div class="spy" id="spy${i}" data-act="spy:${i}" style="left:${q.pos[i][0]}px;top:${q.pos[i][1]}px">${isprite(k, 6)}</div>`).join('')}`;
ACT.spy = i => { if (!RUN || RUN.busy) return; const q = RUN.q, el = stage.querySelector('#spy' + i);
  if (q.items[+i] === q.a){ el.classList.add('found'); right(); } else { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); wrong(); } };
SOLVE.ispy = q => ACT.spy(q.items.indexOf(q.a));

const PCOLS = {r: '#ff4f6d', b: '#3fb6ff', y: '#ffd23f', g: '#6fdc5a', p: '#b57bff'};
function qPattern(st, mode){
  if (mode === 'num' || (mode !== 'shape' && st >= 2 && Math.random() < .55)){ // number patterns
    const kinds = st <= 1 ? [1, 2, 10, -1] : st === 2 ? [2, 5, 10, -1, -2] : st === 3 ? [3, 4, 5, 10, -5, -10, 25] : [3, 4, 6, 50, 100, -3, 'x2'];
    const k = pick(kinds); let a0 = k === 'x2' ? rnd(1, 4) : k < 0 ? rnd(-k * 4 + 1, -k * 4 + 40) : rnd(0, 20); const seq = [a0];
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
  return {t: `What comes next?<div class="seq">${seq.map(u => shapeSvg(u.s, PCOLS[u.c], 3.6)).join('')}<span class="blank" style="font-size:40px">?</span></div>`, picCh: true, a: key(ans), ch: shuffle(Object.keys(opts)), opts, mcq: true, al: 'the next shape in the pattern|' + seq.map(key).join(','),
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
