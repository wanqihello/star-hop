"use strict";
/* Planet Plus question makers. Follows the Singapore MOE 2021 maths syllabus, P1 to P2, starting a step harder than P1 basics. */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const MINUS = '−', TIMES = '×', DIV = '÷';
const QB = '<span class="blank">?</span>';
const NAMES = [['Mia', 'she', 'her'], ['Leo', 'he', 'his'], ['Ava', 'she', 'her'], ['Sam', 'he', 'his'], ['Zara', 'she', 'her'], ['Max', 'he', 'his'], ['Lily', 'she', 'her'], ['Ben', 'he', 'his']];
const THINGS = [['stickers','sticker'], ['marbles','marble'], ['sweets','sweet'], ['shells','shell'], ['biscuits','biscuit'], ['stamps','stamp'], ['pencils','pencil']];
const cap = w => w[0].toUpperCase() + w.slice(1);
const frac = (a, b) => `<span class="fr"><b>${a}</b><b>${b}</b></span>`;

function choices(ans, n, extra = []){
  if (typeof ans !== 'number') return shuffle([ans, ...extra]).slice(0, n);
  const s = new Set([ans]); const small = ans < 20;
  const ok = v => v >= 0 && v !== ans && (!small || Math.abs(v - ans) <= 4);
  const near = shuffle([ans + 1, ans - 1, ans + 2, ans - 2, ans + 3, ans - 3]);
  const far = small ? [] : shuffle([ans + 10, ans - 10, ans + 11, ans - 9, ans + 9, ans - 11]);
  const pool = shuffle(extra.filter(ok)).slice(0, 1).concat(far.filter(ok).slice(0, 1), near.filter(ok), far.filter(ok));
  for (const v of pool){ if (s.size >= n) break; s.add(v); }
  let k = 4; while (s.size < n) s.add(ans + k++);
  return shuffle([...s]);
}
const tens = v => Math.floor(v / 10) * 10, ones = v => v % 10;

/* ---- core question types ---- */
function qAdd(a, b, n = 4){
  const ans = a + b; let h;
  if (b < 10 && ones(a) + b > 9 && a >= 1){ const need = 10 - ones(a); const nt = a + need;
    h = [`Make the next ten first. ${a} needs ${need} more to make ${nt}.`, `${a} + ${need} = ${nt}. Now add the ${b - need} left over.`, `${nt} + ${b - need} = ?`];
  } else if (b >= 10){ h = [`Split ${b} into ${tens(b)} and ${ones(b)}.`, `${a} + ${tens(b)} = ${a + tens(b)}.`, `Now ${a + tens(b)} + ${ones(b)} = ?`];
  } else { h = [`Start at ${Math.max(a, b)} and count on ${Math.min(a, b)}.`, `${Math.max(a, b)} … ${Math.max(a, b) + 1} … keep going!`, `The answer is between ${ans - 2} and ${ans + 2}.`]; }
  const carryMiss = (ones(a) + ones(b) > 9) ? ans - 10 : ans + 10;
  return {t: `${a} + ${b} = ${QB}`, a: ans, ch: choices(ans, n, [carryMiss]), h};
}
function qSub(a, b, n = 4){
  const ans = a - b; let h;
  if (b >= 10){ h = [`Take away the tens first: ${a} ${MINUS} ${tens(b)} = ${a - tens(b)}.`, `Now take away the ${ones(b)} ones from ${a - tens(b)}.`, ones(a) < ones(b) ? `${a - tens(b)} ${MINUS} ${ones(b)}: jump back to ${tens(a - tens(b))} first, then ${ones(b) - ones(a)} more.` : `${a - tens(b)} ${MINUS} ${ones(b)} = ?`];
  } else if (ones(a) < b && a >= 10){ h = [`Jump back to a ten first: ${a} ${MINUS} ${ones(a)} = ${tens(a)}.`, `You still need to take away ${b - ones(a)} more.`, `${tens(a)} ${MINUS} ${b - ones(a)} = ?`];
  } else { h = [`Start at ${a} and count back ${b}.`, `Or think: ${b} + ? = ${a}.`, `The answer is between ${Math.max(0, ans - 2)} and ${ans + 2}.`]; }
  const wrong1 = tens(a) - tens(b) + Math.abs(ones(a) - ones(b));
  return {t: `${a} ${MINUS} ${b} = ${QB}`, a: ans, ch: choices(ans, n, [wrong1, ans + 10]), h};
}
function qMissAdd(a, c, n = 4){ const ans = c - a; return {t: `${a} + ${QB} = ${c}`, a: ans, ch: choices(ans, n), h: [`What do you add to ${a} to make ${c}?`, `Count on from ${a} up to ${c}.`, `Or work out ${c} ${MINUS} ${a}.`]}; }
function qMissSub(b, c, n = 4){ const ans = c + b; return {t: `${QB} ${MINUS} ${b} = ${c}`, a: ans, ch: choices(ans, n), h: [`Something take away ${b} leaves ${c}.`, `Go backwards: add them back together.`, `${c} + ${b} = ?`]}; }
function qMul(a, b, n = 4){ const ans = a * b; const seq = Array.from({length: Math.min(a, 4)}, (_, i) => b * (i + 1)).join(', ');
  return {t: `${a} ${TIMES} ${b} = ${QB}`, a: ans, ch: choices(ans, n, [ans + b, ans - b, a + b]), h: [`${a} ${TIMES} ${b} means ${a} groups of ${b}.`, `Count in ${b}s: ${seq} …`, `Count ${a} jumps of ${b}.`]}; }
function qDiv(a, b, n = 4){ const ans = a / b; return {t: `${a} ${DIV} ${b} = ${QB}`, a: ans, ch: choices(ans, n, [ans + 1, ans - 1, b]), h: [`How many groups of ${b} make ${a}?`, `Count in ${b}s until you reach ${a}.`, `? ${TIMES} ${b} = ${a}`]}; }
function qBond(t, n = 4){ const a = rnd(1, t - 1); return {t: `${a} + ${QB} = ${t}`, a: t - a, ch: choices(t - a, n), h: [`Number bonds! What goes with ${a} to make ${t}?`, `Count on from ${a} to ${t}.`, `${t} ${MINUS} ${a} = ?`]}; }
function qPlace(){ const v = rnd(21, 99); const askT = Math.random() < .5; const ans = askT ? tens(v) / 10 : ones(v);
  return {t: `How many ${askT ? 'tens' : 'ones'} are in ${v}?`, a: ans, ch: choices(ans, 4, [askT ? ones(v) : tens(v) / 10]), h: [`${v} = ${tens(v)} + ${ones(v)}`, `The tens digit is on the left, the ones digit is on the right.`, `${tens(v)} is ${tens(v) / 10} tens.`]}; }
function qCompare(max){ let a = rnd(10, max), b = rnd(10, max); if (a === b) b++; const big = Math.max(a, b);
  return {t: `Which number is greater?`, a: big, ch: shuffle([a, b]), mcq: true, h: [`Look at the tens first.`, `${a} has ${Math.floor(a / 10)} tens, ${b} has ${Math.floor(b / 10)} tens.`, `If the tens are the same, look at the ones.`]}; }
function qWord(kind){
  const [nm, he] = pick(NAMES), th = pick(THINGS), He = cap(he), t = th[0];
  if (kind === 'add'){ const a = rnd(18, 56), b = rnd(15, 38); return Object.assign(qAdd(a, b), {t: `${nm} has ${a} ${t}. ${He} receives ${b} more. How many ${t} does ${he} have in total now?`, s: `${a} + ${b}`}); }
  if (kind === 'sub'){ const a = rnd(41, 95), b = rnd(12, a - 10); return Object.assign(qSub(a, b), {t: `${nm} had ${a} ${t}. ${He} gave ${b} of them to a friend. How many ${t} does ${he} have left?`, s: `${a} ${MINUS} ${b}`}); }
  if (kind === 'mul'){ const a = rnd(2, 5), b = pick([2, 3, 4, 5, 10]); const q = qMul(a, b); q.t = `There are ${a} bags. Each bag has ${b} ${t}. How many ${t} are there altogether?`; return q; }
  if (kind === 'div'){ const b = pick([2, 3, 4, 5]), ans = rnd(2, 8), a = b * ans; const q = qDiv(a, b); q.t = `${a} ${t} are shared equally among ${b} children. How many ${t} does each child get?`; return q; }
  // two-step
  const a = rnd(25, 60), b = rnd(12, 35), c = rnd(8, Math.min(a + b - 5, 40)); const ans = a + b - c;
  return {t: `${nm} has ${a} ${t}. ${He} buys ${b} more and then gives ${c} to a friend. How many ${t} does ${he} have now?`, a: ans, ch: choices(ans, 4, [a + b, a + b + c, ans + 10]),
    h: [`Two steps! First add: ${a} + ${b}.`, `${a} + ${b} = ${a + b}. Now take away ${c}.`, `${a + b} ${MINUS} ${c} = ?`]};
}
function qFrac(){
  const k = pick([2, 2, 3, 4]); const ans = rnd(2, 10), v = ans * k; const name = {2: 'half', 3: 'a third', 4: 'a quarter'}[k];
  if (Math.random() < .25){ const bigger = pick([[2, 4], [2, 3], [3, 4]]);
    return {t: `Which fraction is greater?`, a: `1/${bigger[0]}`, ch: shuffle([`1/${bigger[0]}`, `1/${bigger[1]}`]), mcq: true, fr: true,
      h: [`Think of sharing one pizza.`, `Sharing between fewer people gives bigger pieces.`, `${frac(1, bigger[0])} is shared between ${bigger[0]}, ${frac(1, bigger[1])} is shared between ${bigger[1]}.`]}; }
  return {t: `What is ${frac(1, k)} of ${v}?`, a: ans, ch: choices(ans, 4, [v - ans, k, ans * 2]), h: [`${frac(1, k)} means ${name}: split into ${k} equal parts.`, `${v} ${DIV} ${k} = ?`, `? ${TIMES} ${k} = ${v}`]};
}

/* ---- Lift-off (age 3) picture questions ---- */
const LIFT_ITEMS = ['apple', 'star', 'strawberry', 'cookie', 'cat', 'donut', 'ball', 'cupcake'];
function picRow(item, n, px = 4){ return `<div class="picrow">${Array.from({length: n}, () => isprite(item, px)).join('')}</div>`; }
function qCount(max){ const n = rnd(1, max), it = pick(LIFT_ITEMS); return {t: `How many are there?`, pic: picRow(it, n, n > 6 ? 3.4 : 4.4), a: n, ch: choices(n, 3).map(v => Math.max(1, v)).filter((v, i, a) => a.indexOf(v) === i), mcq: true,
  h: [`Touch each one and count: 1, 2, 3 …`, `Count slowly with your finger.`, `It's ${n > 1 ? 'more than ' + (n - 1) : 'just one'}!`]}; }
function qMore(){ let a = rnd(1, 6), b = rnd(1, 6); if (a === b) b = a + 1; const it = pick(LIFT_ITEMS), it2 = pick(LIFT_ITEMS.filter(x => x !== it));
  return {t: `Which has more?`, picCh: true, a: a > b ? 'A' : 'B', ch: ['A', 'B'], mcq: true, opts: {A: picRow(it, a, 3.4), B: picRow(it2, b, 3.4)},
    h: [`Count each group.`, `The group with more takes up more space.`, `${a} and ${b}. Which number is bigger?`]}; }
function qShape(){ const shapes = ['circle', 'square', 'triangle', 'star', 'heart']; const names = {circle: 'circle', square: 'square', triangle: 'triangle', star: 'star', heart: 'heart'};
  const s = pick(shapes); const cols = shuffle(['#ff5c7a', '#3fb6ff', '#7cf29a', '#ffd23f', '#b57bff']); const opts = shuffle(shapes).slice(0, 3); if (!opts.includes(s)) opts[0] = s;
  const o = {}; shuffle(opts).forEach((k, i) => o[k] = shapeSvg(k, cols[i], 6));
  return {t: `Tap the ${names[s]}!`, picCh: true, a: s, ch: Object.keys(o), mcq: true, opts: o, h: [`A ${names[s]} looks like this word: ${names[s]}.`, s === 'circle' ? 'Round like a ball.' : s === 'square' ? 'Four sides, all the same.' : s === 'triangle' ? 'Three sides and three corners.' : s === 'star' ? 'Pointy, like in the sky!' : 'Like a love heart.', `Ask a grown-up to say the word.`]}; }
function qColour(){ const cs = {red: '#ff4f6d', blue: '#3fb6ff', green: '#6fdc5a', yellow: '#ffd23f', purple: '#b57bff', orange: '#ff9a3c', pink: '#ff8fd0'}; const keys = shuffle(Object.keys(cs)).slice(0, 3); const s = keys[0];
  const o = {}; shuffle(keys).forEach(k => o[k] = shapeSvg('circle', cs[k], 6));
  return {t: `Tap <span style="color:${cs[s]}">${s}</span>!`, picCh: true, a: s, ch: Object.keys(o), mcq: true, opts: o, h: [`Look at the colour of the word.`, `${s[0].toUpperCase() + s.slice(1)} …`, `Ask a grown-up to read it with you.`]}; }
function qOneMore(){ const n = rnd(1, 8), it = pick(LIFT_ITEMS); const more = Math.random() < .6; const ans = more ? n + 1 : n - 1;
  if (!more && n === 1) return qOneMore();
  return {t: `What is one ${more ? 'more' : 'less'} than ${n}?`, pic: picRow(it, n, 3.6), a: ans, ch: choices(ans, 3).filter(v => v > 0), mcq: true, h: [more ? `Add one more ${it}.` : `Take one ${it} away.`, `Count again.`, `It's next to ${n} on a number line.`]}; }
function qTinyAdd(){ const a = rnd(1, 3), b = rnd(1, 3), it = pick(LIFT_ITEMS); return {t: `${a} + ${b} = ${QB}`, pic: `<div class="picrow">${picRow(it, a, 3.6)}<b class="plus">+</b>${picRow(it, b, 3.6)}</div>`, a: a + b, ch: choices(a + b, 3).filter(v => v > 0), mcq: true, h: [`Count all of them together.`, `Start at ${a} and count on ${b}.`, `${a} … ${a + 1} …`]}; }

/* ---- level plans ---- */
function stageOf(id){ if (String(id)[0] === 'L') return 0; const n = +id; return n <= 10 ? 1 : n <= 20 ? 2 : n <= 35 ? 3 : 4; }
const STAGE_NAMES = ['Lift-off', 'Launch', 'Orbit', 'Moon', 'Galaxy'];
function levelType(id){ if (id === 'endless') return 'endless'; if (String(id)[0] === 'L'){ const n = +String(id).slice(1); return n % 10 === 0 ? 'boss' : n % 3 === 1 ? 'tile' : 'mcq'; }
  const n = +id; return n % 10 === 0 ? 'boss' : n % 3 === 1 ? 'tile' : n % 3 === 2 ? 'mcq' : 'pad'; }
const TYPE_NAMES = {tile: 'Match tiles', mcq: 'Rocket quiz', pad: 'Number pad', quiz: 'Quiz', boss: 'Boss level', endless: 'Endless mode'};

function makeQ(id){
  if (id === 'endless') return makeQ(String(rnd(30, 50)));
  if (String(id)[0] === 'L'){ const n = +String(id).slice(1);
    if (n <= 5) return qCount(5); if (n <= 9) return pick([qCount, qCount, qOneMore])(10);
    if (n === 10) return pick([qCount, qShape, qMore])(10);
    if (n <= 15) return pick([qMore, qOneMore, qCount, qShape])(10);
    return pick([qShape, qColour, qTinyAdd, qMore, qOneMore])(10); }
  const n = +id;
  if (n <= 3) return pick([() => qAdd(rnd(2, 8), rnd(2, 9)), () => qBond(10, 3), () => qSub(rnd(6, 10), rnd(1, 5), 3)])();
  if (n <= 6) return pick([() => qAdd(rnd(6, 9), rnd(3, 9)), () => qSub(rnd(11, 18), rnd(3, 9)), () => qBond(rnd(11, 20)), () => qAdd(rnd(5, 9), rnd(5, 9))])();
  if (n <= 10) return pick([() => qAdd(rnd(6, 9), rnd(4, 9)), () => qSub(rnd(11, 19), rnd(2, 9)), () => qMissAdd(rnd(5, 9), rnd(11, 18)), () => qAdd(rnd(11, 19), 10), () => qAdd(10 * rnd(1, 4), rnd(1, 9)), () => qSub(rnd(15, 20), rnd(10, 14))])();
  if (n <= 13) return pick([() => { const a = rnd(21, 85); return qAdd(a, rnd(1, 9 - ones(a)) || 1); }, () => qAdd(10 * rnd(1, 6), 10 * rnd(1, 3)), () => qSub(rnd(30, 99), 10 * rnd(1, 2)), qPlace, () => qCompare(99), () => qSub(rnd(21, 99), rnd(1, 4))])();
  if (n <= 16) return pick([() => qAdd(rnd(15, 89), rnd(3, 9)), () => { const a = rnd(21, 92); return qSub(a, rnd(Math.min(ones(a) + 1, 9), 9)); }, () => qAdd(rnd(21, 69), 10 * rnd(1, 3)), () => qMissAdd(rnd(20, 60), rnd(61, 99))])();
  if (n <= 20) return pick([() => qSub(rnd(30, 95), rnd(11, 29)), () => qAdd(rnd(15, 59), rnd(15, 39)), () => qSub(32, 19), () => qAdd(45, 38), () => qSub(rnd(41, 90), rnd(12, 39)), () => qMissAdd(rnd(15, 45), rnd(50, 99))])();
  if (n <= 25) return pick([() => qSub(rnd(40, 99), rnd(12, 39)), () => qAdd(rnd(25, 64), rnd(17, 35)), () => qMissSub(rnd(11, 29), rnd(12, 50)), () => qMul(rnd(2, 4), pick([2, 5, 10])), () => qWord('add')])();
  if (n <= 30) return pick([() => qMul(rnd(2, 10), pick([2, 3, 4, 5, 10])), () => { const b = pick([2, 5, 10]); return qDiv(b * rnd(2, 8), b); }, () => qWord(pick(['sub', 'mul'])), () => qSub(rnd(50, 99), rnd(18, 49)), () => qMissAdd(rnd(18, 48), rnd(60, 99))])();
  if (n <= 35) return pick([() => qWord(pick(['add', 'sub', 'mul', 'div'])), () => qMissSub(rnd(13, 38), rnd(20, 60)), () => { const b = pick([2, 3, 4, 5]); return qMul(rnd(2, Math.floor(40 / b)), b); }, () => qSub(rnd(60, 100), rnd(25, 59)), () => qAdd(rnd(36, 68), rnd(27, 31))])();
  if (n <= 40) return pick([() => qAdd(rnd(120, 560), rnd(110, 380)), () => qSub(rnd(400, 900), rnd(110, 380)), () => qMul(rnd(2, 10), pick([2, 3, 4, 5, 10])), () => { const b = pick([2, 3, 4, 5, 10]); return qDiv(b * rnd(2, 10), b); }, () => qAdd(rnd(200, 700), 100 * rnd(1, 2))])();
  if (n <= 45) return pick([qFrac, qFrac, () => { const b = pick([2, 3, 4, 5, 10]); return qDiv(b * rnd(3, 10), b); }, () => qSub(rnd(300, 1000), rnd(150, 299)), () => qWord('div')])();
  return pick([() => qWord('two'), () => qWord('two'), qFrac, () => qAdd(rnd(250, 680), rnd(165, 319)), () => qSub(rnd(500, 1000), rnd(178, 499)), () => qMul(rnd(3, 10), pick([3, 4, 5]))])();
}

/* ---- tile boards: returns {goal, tiles:[{v,label,key}], match(a,b)} ---- */
function makeTiles(id){
  const lift = String(id)[0] === 'L'; const n = lift ? +String(id).slice(1) : +id;
  if (lift){ const its = shuffle(LIFT_ITEMS); const nums = shuffle([1, 2, 3, 4, 5, 6].slice(0, n < 10 ? 5 : 6)).slice(0, 4); const tiles = [];
    nums.forEach((v, i) => { tiles.push({key: v, label: String(v)}); tiles.push({key: v, label: `<div class="tpics">${Array.from({length: v}, () => isprite(its[i], 2.8)).join('')}</div>`, pic: true}); });
    return {goal: 'Match the pairs!', sub: 'Match each number to its picture.', tiles: shuffle(tiles), match: (a, b) => a.key === b.key, cols: 4}; }
  const sumBoard = (T, gen, goal) => { const tiles = []; const used = new Set();
    for (let i = 0; i < 8; i++){ let a, tries = 0; do { a = gen(); tries++; } while (used.has(a) && tries < 30); used.add(a); tiles.push({v: a, label: String(a)}, {v: T - a, label: String(T - a)}); }
    return {goal, sub: `Tap two tiles that add up to ${T}.`, tiles: shuffle(tiles), match: (a, b) => a.v + b.v === T, cols: 4, T}; };
  const pairBoard = (mk, goal, sub) => { const tiles = []; const seen = new Set(); let guard = 0;
    while (tiles.length < 16 && guard++ < 200){ const [l, r, key] = mk(); if (seen.has(key)) continue; seen.add(key); tiles.push({key, label: l}, {key, label: r}); }
    return {goal, sub, tiles: shuffle(tiles), match: (a, b) => a.key === b.key && a !== b, cols: 4}; };
  if (n === 1) return sumBoard(10, () => rnd(1, 9), 'Make 10!');
  if (n <= 4) return sumBoard(10, () => rnd(1, 9), 'Make 10!');
  if (n <= 9) return sumBoard(20, () => rnd(3, 17), 'Make 20!');
  if (n <= 13) return sumBoard(20, () => rnd(2, 18), 'Make 20!');
  if (n <= 16) return sumBoard(100, () => 10 * rnd(1, 9), 'Make 100!');
  if (n <= 25) return sumBoard(100, () => 5 * rnd(1, 19), 'Make 100!');
  if (n <= 31) return pairBoard(() => { const a = rnd(2, 10), b = pick([2, 5, 10]); return [`${a}${TIMES}${b}`, String(a * b), a * b]; }, 'Match the pairs!', 'Match each multiplication to its answer.');
  if (n <= 34) return sumBoard(100, () => rnd(11, 89), 'Make 100!');
  if (n <= 40) return sumBoard(1000, () => 100 * rnd(1, 9), 'Make 1000!');
  if (n <= 43) return pairBoard(() => { const a = rnd(2, 10), b = pick([3, 4]); return [`${a}${TIMES}${b}`, String(a * b), a * b]; }, 'Match the pairs!', 'Match each multiplication to its answer.');
  if (n <= 46) return pairBoard(() => { const k = pick([2, 4]), ans = rnd(2, 10); return [`${frac(1, k)} of ${ans * k}`, String(ans), ans]; }, 'Match the pairs!', 'Match each question to its answer.');
  return sumBoard(1000, () => 50 * rnd(1, 19), 'Make 1000!');
}
