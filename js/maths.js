"use strict";
/* Planet Plus question makers. Follows the Singapore MOE 2021 maths syllabus, P1 to P2, starting a step harder than P1 basics. */
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const MINUS = '−', TIMES = '×', DIV = '÷';
const QB = '<span class="blank">?</span>';
const NAMES = [['Mei Ling', 'she', 'her'], ['Arjun', 'he', 'his'], ['Aisha', 'she', 'her'], ['Jun Jie', 'he', 'his'], ['Priya', 'she', 'her'], ['Hafiz', 'he', 'his'], ['Chloe', 'she', 'her'], ['Ryan', 'he', 'his'], ['Nur', 'she', 'her'], ['Ethan', 'he', 'his']];
const THINGS = [['stickers','sticker'], ['marbles','marble'], ['sweets','sweet'], ['erasers','eraser'], ['shells','shell'], ['biscuits','biscuit'], ['stamps','stamp'], ['pencils','pencil']];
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

/* ---- core question types ----
   Every hint teaches a method: hint 1 names the strategy, hint 2 does the first step with these numbers, hint 3 leaves only the last step. */
const H = n => Math.floor(n / 100), T = n => Math.floor(n % 100 / 10), O = n => n % 10;
function columnAddHints(a, b){
  const o = O(a) + O(b), c1 = o > 9 ? 1 : 0, t = T(a) + T(b) + c1, c2 = t > 9 ? 1 : 0;
  const big = a >= 100 || b >= 100;
  return [`Add in columns. Start with the ones: ${O(a)} + ${O(b)}.${c1 ? ' That makes more than 9, so write the ones digit and carry 1 ten.' : ''}`,
    `Now add the tens: ${T(a)} + ${T(b)}${c1 ? ' + the 1 you carried' : ''}.${c2 ? ' That makes 10 tens or more, so carry 1 hundred.' : ''}`,
    big ? `Last, add the hundreds: ${H(a)} + ${H(b)}${c2 ? ' + the 1 you carried' : ''}. Then read your answer.` : `Put the tens and ones together.`];
}
function columnSubHints(a, b){
  const reg1 = O(a) < O(b), tA = T(a) - (reg1 ? 1 : 0), reg2 = tA < T(b);
  return [`Subtract in columns, starting with the ones.${reg1 ? ` ${O(a)} is smaller than ${O(b)}, so first change 1 ten into 10 ones.` : ` ${O(a)} ${MINUS} ${O(b)}.`}`,
    `Now the tens${reg1 ? ' (remember, you used 1 ten)' : ''}.${reg2 ? ` There are not enough tens, so change 1 hundred into 10 tens.` : ''}`,
    a >= 100 ? `Last, the hundreds${reg2 ? ' (remember, you used 1 hundred)' : ''}. Check: add your answer to ${b}. Do you get ${a}?` : `Put the tens and ones together. Check: add your answer to ${b}. Do you get ${a}?`];
}
function qAdd(a, b, n = 4){
  const ans = a + b; let h;
  if (a + b <= 10){ const big = Math.max(a, b), sm = Math.min(a, b); h = [`Start with the bigger number, ${big}, and count on ${sm}.`, `Put ${big} in your head. ` + (sm > 1 ? `Now count ${sm} more on your fingers: ${big + 1}, …` : `What number comes just after ${big}?`), `Which number did you stop at?`]; }
  else if (a < 10 && b < 10){ const big = Math.max(a, b), sm = Math.min(a, b), need = 10 - big;
    h = [`Make 10 first! ${big} needs ${need} more to make 10.`, `Split ${sm} into ${need} and ${sm - need}. ${big} + ${need} = 10.`, `Now 10 + ${sm - need} = ?`]; }
  else if (a >= 100 || b >= 100 || (O(a) + O(b) > 9 && b >= 10)) h = columnAddHints(a, b);
  else if (b < 10 && O(a) + b > 9){ const need = 10 - O(a); h = [`Make the next ten first. ${a} needs ${need} more to make ${a + need}.`, `Split ${b} into ${need} and ${b - need}. ${a} + ${need} = ${a + need}.`, `Now ${a + need} + ${b - need} = ?`]; }
  else if (b < 10) h = [`Only the ones change. Add the ones: ${O(a)} + ${b}.`, `The tens stay the same: ${tens(a)}.`, `Put the ${T(a)} tens and your new ones digit together.`];
  else h = [`Add the tens first, then the ones.`, `Tens: ${T(a)} tens + ${T(b)} tens = ? tens.`, (O(a) + O(b) ? `Ones: ${O(a)} + ${O(b)} = ?. ` : 'There are no ones to add. ') + 'Then put the tens and ones together.'];
  const carryMiss = (O(a) + O(b) > 9) ? ans - 10 : ans + 10;
  return {t: `${a} + ${b} = ${QB}`, a: ans, ch: choices(ans, n, [carryMiss]), h, work: true};
}
function qSub(a, b, n = 4){
  const ans = a - b; let h;
  if (a <= 10) h = [`Start at ${a} and count back ${b}.`, (b > 1 ? `Say ${a}, then count back ${b} on your fingers: ${a - 1}, …` : `Say ${a}. What number comes just before it?`), `Or think: ${b} + what makes ${a}?`];
  else if (a <= 20 && b < 10 && O(a) < b) h = [`Take away to 10 first. ${a} ${MINUS} ${O(a)} = 10.`, `You took away ${O(a)}. You still need to take away ${b - O(a)} more.`, `10 ${MINUS} ${b - O(a)} = ?`];
  else if (a >= 100 || (b >= 10 && O(a) < O(b))) h = columnSubHints(a, b);
  else if (b < 10 && O(a) >= b) h = [`Only the ones change. Take away the ones: ${O(a)} ${MINUS} ${b}.`, `The tens stay the same: ${tens(a)}.`, `Put the ${T(a)} tens and your new ones digit together.`];
  else if (b < 10){ h = [`Take away to the ten first: ${a} ${MINUS} ${O(a)} = ${tens(a)}.`, `You took away ${O(a)}. Take away ${b - O(a)} more.`, `${tens(a)} ${MINUS} ${b - O(a)} = ?`]; }
  else h = O(b) ? [`Take away the tens first, then the ones.`, `Tens: ${a} ${MINUS} ${tens(b)} = ${a - tens(b)}.`, `Now ${a - tens(b)} ${MINUS} ${O(b)} = ?`] : [`Only the tens change. The ones stay the same.`, `Tens: ${T(a)} tens ${MINUS} ${T(b)} tens = ? tens.`, `Keep the ${O(a)} ones.`];
  const wrong1 = tens(a) - tens(b) + Math.abs(O(a) - O(b));
  return {t: `${a} ${MINUS} ${b} = ${QB}`, a: ans, ch: choices(ans, n, [wrong1, ans + 10]), h, work: true};
}
function qMissAdd(a, c, n = 4){ const ans = c - a; return {work: true, t: `${a} + ${QB} = ${c}`, a: ans, ch: choices(ans, n), h: [`Adding and taking away are a family. The missing part is ${c} ${MINUS} ${a}.`, `Count on from ${a} to ${c}. ${c - a > 10 ? `Jump in tens first: ${a} → ${a + tens(c - a)}.` : ''}`, `Check: ${a} + your answer should make ${c}.`]}; }
function qMissSub(b, c, n = 4){ const ans = c + b; return {work: true, t: `${QB} ${MINUS} ${b} = ${c}`, a: ans, ch: choices(ans, n), h: [`The missing number is the whole. Taking away ${b} left ${c}.`, `To find the whole, put the parts back together: ${c} + ${b}.`, `Check: your answer ${MINUS} ${b} should be ${c}.`]}; }
function qMul(a, b, n = 4){ const ans = a * b; const seq = Array.from({length: Math.min(a - 1, 2)}, (_, i) => b * (i + 1)).join(', ');
  return {work: true, t: `${a} ${TIMES} ${b} = ${QB}`, a: ans, ch: choices(ans, n, [ans + b, ans - b, a + b]), h: [`${a} ${TIMES} ${b} means ${a} groups of ${b}.`, (a > 1 ? `Count in ${b}s, ${a} times: ${seq}, … Keep a finger up for each count.` : `${a} group of ${b}. How many is that?`), a > 1 ? `Or: ${a - 1} ${TIMES} ${b} = ${(a - 1) * b}. Add one more ${b}.` : `One group of ${b} is ${b}.`]}; }
function qDiv(a, b, n = 4){ const ans = a / b; return {work: true, t: `${a} ${DIV} ${b} = ${QB}`, a: ans, ch: choices(ans, n, [ans + 1, ans - 1, b]), h: [`${a} ${DIV} ${b} means: share ${a} into ${b} equal groups. How many in each group?`, `Use the ${b} times table: which number ${TIMES} ${b} = ${a}?`, `Count in ${b}s until you reach ${a}. Count how many jumps.`]}; }
function qBond(t, n = 4){ const a = rnd(1, t - 1); return {t: `${a} + ${QB} = ${t}`, a: t - a, ch: choices(t - a, n), h: [`Number bond: ${a} and something make ${t}.`, t === 10 ? `Use your fingers: show 10, fold down ${a}. How many are up?` : `Count on from ${a} up to ${t}.`, `${t} ${MINUS} ${a} = ?`]}; }
function qThree(){ const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9); const ans = a + b + c; const pair = a + c === 10 ? [a, c, b] : a + b === 10 ? [a, b, c] : b + c === 10 ? [b, c, a] : [a, b, c];
  return {work: true, t: `${a} + ${b} + ${c} = ${QB}`, a: ans, ch: choices(ans, 4), h: [`Add two numbers first. Look for two that make 10!`, `${pair[0]} + ${pair[1]} = ${pair[0] + pair[1]}.`, `Now ${pair[0] + pair[1]} + ${pair[2]} = ?`]}; }
function qPlace(max){
  if (max > 100){ const v = rnd(101, 999); const k = pick(['hundreds', 'tens', 'ones']); const ans = k === 'hundreds' ? H(v) : k === 'tens' ? T(v) : O(v);
    return {t: `What is the digit in the <b>${k}</b> place in ${v}?`, a: ans, ch: shuffle([...new Set([H(v), T(v), O(v), (ans + 1) % 10])]).slice(0, 3).concat([ans]).filter((x, i, arr) => arr.indexOf(x) === i), mcq: true,
      h: [`A 3-digit number has hundreds, tens and ones, from left to right.`, 'Point to each digit and say its place: hundreds, tens, ones.', `The ${k} digit is the ${k === 'hundreds' ? 'first' : k === 'tens' ? 'middle' : 'last'} one.`]}; }
  const v = rnd(21, 99); const askT = Math.random() < .5; const ans = askT ? T(v) : O(v);
  return {t: `How many ${askT ? 'tens' : 'ones'} are in ${v}?`, a: ans, ch: choices(ans, 4, [askT ? O(v) : T(v)]), h: [`In a 2-digit number, the left digit is tens and the right digit is ones.`, 'Point to each digit and say its place: tens, ones.', askT ? 'The tens digit is the first one.' : 'The ones digit is the last one.']}; }
function qCompare(max){ let a = rnd(max > 100 ? 101 : 10, max), b = rnd(max > 100 ? 101 : 10, max); if (a === b) b++; const big = Math.max(a, b), smallQ = Math.random() < .4;
  const H1 = max > 100 ? `Compare the hundreds first: ${H(a)} hundreds and ${H(b)} hundreds.` : `Compare the tens first: ${T(a)} tens and ${T(b)} tens.`;
  return {t: `Which number is ${smallQ ? 'smaller' : 'greater'}?`, a: smallQ ? Math.min(a, b) : big, ch: shuffle([a, b]), mcq: true, h: [`Line up the digits and start from the left.`, H1, `If those are the same, move one place to the right and compare again.`]}; }
const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
function qOrdinal(){ const items = shuffle(LIFT_ITEMS).slice(0, 5).concat(shuffle(LIFT_ITEMS).slice(0, 3)).slice(0, rnd(6, 8)); const i = rnd(0, items.length - 1);
  const o = {}; items.forEach((it, j) => o[j] = `<div style="display:flex;flex-direction:column;align-items:center">${isprite(it, 3.4)}</div>`);
  return {t: `Start from the left. Which one is <b>${ORD[i]}</b>?`, picCh: true, pic: `<div style="font-size:18px">→ left to right →</div>`, a: String(i), ch: Object.keys(o), opts: o, mcq: true, al: `the ${ORD[i]} one`,
    h: [`Start from the left side and count: first, second, third …`, `Point to each one as you say: first, second, third, fourth …`, `${ORD[i]} is number ${i + 1} when you count.`]}; }
const NUMWORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENW = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const inWords = v => v < 20 ? NUMWORD[v] : TENW[T(v)] + (O(v) ? '-' + NUMWORD[O(v)] : '');
function qWords(){ const v = rnd(21, 99); const sw = T(v) * 10 + 0 + (O(v) ? 0 : 0); const swap = O(v) && O(v) !== T(v) ? O(v) * 10 + T(v) : v + 10;
  return {t: `Which number is <b>${inWords(v)}</b>?`, a: v, ch: shuffle([...new Set([v, swap, v + 1, v - 1])]).slice(0, 4), mcq: true, h: [`Read the tens word first: ${TENW[T(v)]} means ${T(v)} tens.`, O(v) ? `Then read the ones word: ${NUMWORD[O(v)]}.` : 'There is no ones word, so the ones digit is 0.', 'Find the number with that tens digit and that ones digit.']}; }
function qSeq(max){ const step = max > 100 ? pick([10, 100, 5]) : pick([2, 5, 10]); const down = Math.random() < .3; const start = down ? rnd(step * 5, max) : rnd(1, max - step * 5); const seq = Array.from({length: 5}, (_, i) => start + (down ? -1 : 1) * step * i); const k = rnd(2, 4); const ans = seq[k];
  return {t: `What is the missing number?<div class="seq">${seq.map((v, i) => i === k ? QB : v).join(', ')}</div>`, a: ans, ch: choices(ans, 4, [ans + 1, ans - 1, ans + step * 2]), mcq: true,
    h: [`Find the rule: how much does it change each time?`, `${seq[0]} → ${seq[1]}: it goes ${down ? 'down' : 'up'} by ${step} each time.`, `${seq[k - 1]} ${down ? MINUS : '+'} ${step} = ?`]}; }
function qOddEven(){ const ask = Math.random() < .5 ? 'odd' : 'even'; const want = ask === 'even' ? 0 : 1;
  const a = 2 * rnd(6, 49) + want; const pool = new Set(); while (pool.size < 2){ const v = 2 * rnd(6, 49) + 1 - want; pool.add(v); }
  return {t: `Which number is <b>${ask}</b>?`, a, ch: shuffle([a, ...pool]), mcq: true, h: ['Only look at the ones digit.', 'Even numbers end in 0, 2, 4, 6 or 8. Odd numbers end in 1, 3, 5, 7 or 9.', `Find the number whose last digit is ${ask === 'even' ? '0, 2, 4, 6 or 8' : '1, 3, 5, 7 or 9'}.`]}; }
/* Word problems. Many story styles for each operation, so children read and think instead of spotting one pattern.
   Each template: (numbers) => [question, keyword hint]. The answer and the method hints come from qAdd/qSub/qMul/qDiv. */
const WP = {
  add: [
    (a, b, n) => [`${n.nm} has ${a} ${n.t}. ${n.He} receives ${b} more. How many ${n.t} does ${n.he} have now?`, '"Receives more" means the number gets bigger, so we add.'],
    (a, b, n) => [`There are ${a} red balloons and ${b} blue balloons at a party. How many balloons are there altogether?`, '"Altogether" means put the two groups together, so we add.'],
    (a, b, n) => [`A bus has ${a} passengers. At the next stop, ${b} more people get on. How many passengers are on the bus now?`, 'People getting on makes more, so we add.'],
    (a, b, n) => [`${n.nm} read ${a} pages on Monday and ${b} pages on Tuesday. How many pages did ${n.he} read in total?`, '"In total" means add the two days together.'],
    (a, b, n) => [`A baker made ${a} buns in the morning and ${b} buns in the afternoon. How many buns did the baker make that day?`, 'Morning and afternoon together: we add.'],
    (a, b, n) => [`${n.nm} has ${a} ${n.t}. ${n.o} has ${b} more ${n.t} than ${n.nm}. How many ${n.t} does ${n.o} have?`, `"${b} more than" means ${n.o} has the same as ${n.nm}, and ${b} extra. We add.`],
    (a, b, n) => [`A school library had ${a} books. It bought ${b} new books. How many books does the library have now?`, 'Buying new books makes more, so we add.'],
    (a, b, n) => [`${n.nm} walked ${a} m to the playground and then ${b} m to the shop. How far did ${n.he} walk altogether?`, 'Two parts of the walk together: we add.'],
  ],
  sub: [
    (a, b, n) => [`${n.nm} had ${a} ${n.t}. ${n.He} gave ${b} of them to a friend. How many ${n.t} does ${n.he} have left?`, '"Gave away" and "left" mean the number gets smaller, so we subtract.'],
    (a, b, n) => [`There were ${a} birds on a tree. ${b} birds flew away. How many birds are still on the tree?`, 'Some flew away, so there are fewer. We subtract.'],
    (a, b, n) => [`A shop had ${a} umbrellas. It sold ${b} of them on a rainy day. How many umbrellas are left?`, '"Sold" and "left": the number gets smaller, so we subtract.'],
    (a, b, n) => [`${a} children were in the school hall. ${b} children went back to class. How many children are still in the hall?`, 'Some children left, so we subtract.'],
    (a, b, n) => [`A ribbon is ${a} cm long. ${n.nm} cuts off ${b} cm. How long is the ribbon now?`, 'Cutting some off makes it shorter, so we subtract.'],
    (a, b, n) => [`${n.nm} needs ${a} stickers to fill a sticker book. ${n.He} has ${b} stickers. How many more stickers does ${n.he} need?`, '"How many more are needed": find the gap between what you have and what you need. We subtract.'],
    (a, b, n) => [`A box had ${a} crayons. Some crayons were taken out. Now there are ${b} crayons in the box. How many crayons were taken out?`, 'We know the start and the end. The part taken out is the difference, so we subtract.'],
  ],
  diff: [
    (a, b, n) => [`${n.nm} has ${a} ${n.t}. ${n.o} has ${b} ${n.t}. How many more ${n.t} does ${n.nm} have?`, '"How many more" means find the difference: subtract the smaller number from the bigger one.'],
    (a, b, n) => [`${n.nm} scored ${a} points in a game. ${n.o} scored ${b} points. How many fewer points did ${n.o} score?`, '"How many fewer" also means find the difference, so we subtract.'],
    (a, b, n) => [`A red ribbon is ${a} cm long. A blue ribbon is ${b} cm long. How much longer is the red ribbon?`, '"How much longer" means compare the two lengths: subtract.'],
    (a, b, n) => [`${n.nm} has ${a} ${n.t}. ${n.He} has ${a - b} more ${n.t} than ${n.o}. How many ${n.t} does ${n.o} have?`, `${n.nm} has more. So ${n.o} has ${a - b} fewer: we subtract.`],
    (a, b, n) => [`There are ${a} boys and ${b} girls in a choir. How many more boys than girls are there?`, 'Compare the boys and the girls: find the difference by subtracting.'],
    (a, b, n) => [`Tower A is made of ${a} blocks. Tower B is made of ${b} blocks. What is the difference in the number of blocks?`, '"Difference" means subtract the smaller number from the bigger one.'],
  ],
  mul: [
    (a, b, n) => [`There are ${a} bags. Each bag has ${b} ${n.t}. How many ${n.t} are there altogether?`, `Equal groups: ${a} groups of ${b}, so we multiply.`],
    (a, b, n) => [`There are ${a} tables in a classroom. ${b} children sit at each table. How many children are there?`, `${a} tables with ${b} at each: equal groups, so we multiply.`],
    (a, b, n) => [`${n.nm} buys ${a} packets of stickers. Each packet has ${b} stickers. How many stickers does ${n.he} buy?`, `${a} packets of ${b}: we multiply.`],
    (a, b, n) => [`A car has 4 wheels. How many wheels do ${a} cars have?`, `Each car has 4 wheels. ${a} groups of 4: we multiply.`, 4],
    (a, b, n) => [`Each box holds ${b} cupcakes. How many cupcakes are there in ${a} boxes?`, `${a} boxes, ${b} in each: we multiply.`],
    (a, b, n) => [`${n.nm} saves $${b} every week. How much does ${n.he} save in ${a} weeks?`, `$${b} each week for ${a} weeks: equal groups, so we multiply.`, null, '$'],
    (a, b, n) => [`There are ${a} rows of chairs. Each row has ${b} chairs. How many chairs are there?`, `${a} rows of ${b}: we multiply.`],
  ],
  div: [
    (a, b, n) => [`${a} ${n.t} are shared equally among ${b} children. How many ${n.t} does each child get?`, '"Shared equally" means we divide.'],
    (a, b, n) => [`${a} eggs are packed into trays of ${b}. How many trays are needed?`, `Put the eggs into groups of ${b}. How many groups? We divide.`],
    (a, b, n) => [`Ms Tan puts ${a} children into ${b} equal teams. How many children are in each team?`, '"Equal teams" means share equally, so we divide.'],
    (a, b, n) => [`A ribbon ${a} cm long is cut into pieces of ${b} cm each. How many pieces are there?`, `How many ${b} cm pieces fit into ${a} cm? We divide.`],
    (a, b, n) => [`${n.nm} has ${a} beads. ${n.He} puts ${b} beads on each bracelet. How many bracelets can ${n.he} make?`, `Groups of ${b} beads: we divide.`],
    (a, b, n) => [`${a} biscuits are put equally onto ${b} plates. How many biscuits are on each plate?`, '"Equally onto plates" means share, so we divide.'],
  ],
};
function wpNames(){ const [nm, he, his] = pick(NAMES); const o = pick(NAMES.filter(x => x[0] !== nm))[0]; const th = pick(THINGS); return {nm, he, his, He: cap(he), o, t: th[0]}; }
function qWord(kind){
  const n = wpNames();
  if (kind === 'add'){ const a = rnd(18, 56), b = rnd(15, 38); const q = qAdd(a, b); const [t, k] = pick(WP.add)(a, b, n); q.t = t; q.h = [k, `Write the number sentence: ${a} + ${b} = ?`, q.h[0]]; return q; }
  if (kind === 'sub'){ const tpl = pick(WP.sub); const a = rnd(41, 95), b = rnd(12, a - 10);
    const q = qSub(a, b); const [t, k] = tpl(a, b, n); q.t = t; q.h = [k, `Write the number sentence: ${a} ${MINUS} ${b} = ?`, q.h[0]]; return q; }
  if (kind === 'diff'){ const tpl = pick(WP.diff); const a = rnd(30, 90), b = rnd(10, a - 8); const q = qSub(a, b); const [t, k] = tpl(a, b, n); q.t = t; q.h = [k, `${a} ${MINUS} ${b} = ?`, q.h[0]]; return q; }
  if (kind === 'mul'){ const tpl = pick(WP.mul); const probe = tpl(1, 1, n); const a = rnd(2, 5), b = probe[2] || pick([2, 3, 4, 5, 10]); const q = qMul(a, b); const [t, k] = tpl(a, b, n); q.t = t; q.h = [k, `${a} ${TIMES} ${b} = ?`, q.h[1]];
    if (probe[3] === '$'){ q.ch = q.ch.map(v => '$' + v); q.a = '$' + q.a; } return q; }
  if (kind === 'div'){ const b = pick([2, 3, 4, 5]), ans = rnd(2, 8), a = b * ans; const q = qDiv(a, b); const [t, k] = pick(WP.div)(a, b, n); q.t = t; q.h = [k, `${a} ${DIV} ${b} = ?`, q.h[1]]; return q; }
  /* two steps */
  const a = rnd(25, 60), b = rnd(12, 35), c = rnd(8, Math.min(a + b - 5, 40)); const ans = a + b - c; let v = rnd(0, 3); if (v === 1 && c > a - 5) v = 0; /* the bus cannot lose more people than it has */
  const T2 = [
    [`${n.nm} has ${a} ${n.t}. ${n.He} buys ${b} more and then gives ${c} to a friend. How many ${n.t} does ${n.he} have now?`, 'Two steps! Step 1: "buys more" means add. Step 2: "gives" means subtract.', `Step 1: ${a} + ${b} = ?`, `Step 2: take away ${c} from your step 1 answer.`],
    [`A bus had ${a} passengers. At a stop, ${c} people got off and ${b} people got on. How many passengers are on the bus now?`, 'Two steps! "Got off" means subtract. "Got on" means add.', `Step 1: ${a} ${MINUS} ${c} = ?`, `Step 2: add ${b} to your step 1 answer.`],
    [`${n.nm} picked ${a} flowers and ${n.o} picked ${b} flowers. They gave ${c} flowers to their teacher. How many flowers do they have left?`, 'Two steps! First find how many they picked altogether, then take away the ones they gave.', `Step 1: ${a} + ${b} = ?`, `Step 2: take away ${c}.`],
    [`There were ${a} apples in a basket. ${n.nm} added ${b} more apples. Then the children ate ${c} apples. How many apples are in the basket now?`, 'Two steps! "Added" means add. "Ate" means subtract.', `Step 1: ${a} + ${b} = ?`, `Step 2: take away ${c} from your step 1 answer.`],
  ][v];
  return {work: true, t: T2[0], a: ans, ch: choices(ans, 4, [a + b, a + b + c, ans + 10]), h: [T2[1], T2[2], T2[3]]};
}
/* P2 fractions: part of a whole, comparing unit and like fractions, adding like fractions within 1 (denominators up to 12) */
function fracBar(n, d, col = '#ff8fd0'){ return `<div class="fbar">${Array.from({length: d}, (_, i) => `<i style="background:${i < n ? col : '#fff'}"></i>`).join('')}</div>`; }
function qFrac(){
  const k = rnd(0, 3);
  if (k === 0){ const d = rnd(2, 8), n = rnd(1, d - 1); const opts = {}; [[n, d], [d - n, d], [n, d + 1]].forEach(([x, y]) => opts[`${x}/${y}`] = frac(x, y));
    return {t: 'What fraction of the bar is shaded?', pic: fracBar(n, d), a: `${n}/${d}`, ch: shuffle(Object.keys(opts)), mcq: true, fr: true,
      h: ['The bottom number is how many equal parts in the whole bar.', `Count all the parts: ${d}. That is the bottom number.`, `Count the shaded parts: that is the top number.`]}; }
  if (k === 1){ const [x, y] = shuffle([2, 3, 4, 5, 6, 8, 10, 12]).slice(0, 2); const big = Math.min(x, y); const smallQ = Math.random() < .4;
    return {t: `Which fraction is ${smallQ ? 'smaller' : 'greater'}?`, a: `1/${smallQ ? Math.max(x, y) : big}`, ch: shuffle([`1/${x}`, `1/${y}`]), mcq: true, fr: true,
      h: ['Both have 1 part on top. Think of sharing one cake.', `${frac(1, x)}: share among ${x}. ${frac(1, y)}: share among ${y}.`, 'Sharing among more people gives smaller pieces.']}; }
  if (k === 2){ const d = rnd(4, 12), [p, q] = shuffle(Array.from({length: d - 1}, (_, i) => i + 1)).slice(0, 2); const smallQ = Math.random() < .4;
    return {t: `Which fraction is ${smallQ ? 'smaller' : 'greater'}?`, a: `${smallQ ? Math.min(p, q) : Math.max(p, q)}/${d}`, ch: shuffle([`${p}/${d}`, `${q}/${d}`]), mcq: true, fr: true,
      h: [`Both are cut into ${d} equal parts, so the pieces are the same size.`, 'Compare the top numbers: how many pieces do you have?', smallQ ? 'Fewer pieces of the same size is less. Pick the smaller top number.' : 'More pieces of the same size is more. Pick the bigger top number.']}; }
  const d = rnd(3, 12), p = rnd(1, d - 2), q = rnd(1, d - p - 0 > 1 ? d - p - 1 : 1); const opts = {}; [[p + q, d], [p + q, d + d], [p + q + 1, d]].forEach(([x, y]) => opts[`${x}/${y}`] = frac(x, y));
  return {t: `${frac(p, d)} + ${frac(q, d)} = ${QB}`, pic: fracBar(p, d) + fracBar(q, d, '#7fdcff'), a: `${p + q}/${d}`, ch: shuffle(Object.keys(opts)), mcq: true, fr: true,
    h: [`The bottom numbers are the same, so the parts are the same size.`, `Keep the bottom number ${d}. Only add the top numbers.`, `Add the top numbers: ${p} + ${q}. Write that over ${d}.`]};
}
const SHAPEQ = [['triangle', 3, 3], ['square', 4, 4], ['rectangle', 4, 4], ['circle', 0, 0]];
function qShapeSides(){ const [s, sides] = pick(SHAPEQ.slice(0, 3)); return {t: `How many sides does a <b>${s}</b> have?`, pic: shapeSvg(s, '#7fdcff', 6), a: sides, ch: shuffle([3, 4, 5]), mcq: true, h: ['A side is a straight line on the edge of the shape.', 'Put your finger on one side and go round, counting each straight line.', s === 'triangle' ? '"Tri" means three.' : 'Count: one, two, three … until you are back at the start.']}; }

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
  /* Planet Plus follows the Singapore MOE syllabus. Launch 1-10: numbers to 20 (K2 to P1 term 1).
     Orbit 11-20: numbers to 100 (P1). Moon 21-35: x and / within 40, numbers to 1000 (P1 to P2).
     Galaxy 36-50: times tables 2, 3, 4, 5, 10, fractions, two-step word problems (P2). */
  if (n <= 3) return pick([() => qAdd(rnd(1, 5), rnd(1, 4), 3), () => qBond(rnd(5, 10), 3), () => qSub(rnd(5, 10), rnd(1, 4), 3)])();
  if (n <= 6) return pick([() => { const a = rnd(1, 9); return qAdd(a, rnd(1, 10 - a)); }, () => qBond(10), () => { const a = rnd(4, 10); return qSub(a, rnd(1, a - 1)); }, qOrdinal])();
  if (n <= 10) return pick([() => qAdd(rnd(5, 9), rnd(4, 9)), () => qSub(rnd(11, 18), rnd(3, 9)), () => qMissAdd(rnd(5, 9), rnd(11, 18)), qThree, () => qAdd(10, rnd(1, 9)), () => qSub(rnd(11, 19), 10)])();
  if (n <= 13) return pick([() => qPlace(99), qWords, () => qCompare(99), () => qSeq(100), () => { const a = rnd(21, 85); return qAdd(a, rnd(1, 9 - O(a)) || 1); }, () => qAdd(10 * rnd(1, 6), 10 * rnd(1, 3))])();
  if (n <= 16) return pick([() => qAdd(rnd(21, 69), 10 * rnd(1, 3)), () => qSub(rnd(30, 99), 10 * rnd(1, 2)), () => qAdd(rnd(15, 89), rnd(3, 9)), () => { const a = rnd(21, 92); return qSub(a, rnd(Math.min(O(a) + 1, 9), 9)); }, qShapeSides, qThree])();
  if (n <= 20) return pick([() => qAdd(rnd(15, 59), rnd(15, 39)), () => qSub(rnd(41, 90), rnd(12, 39)), () => qMissAdd(rnd(15, 45), rnd(50, 99)), () => qWord('add'), () => qWord('sub')])();
  if (n <= 25) return pick([() => qMul(rnd(2, 5), pick([2, 5, 10])), () => { const b = pick([2, 5]); return qDiv(b * rnd(2, 4), b); }, () => qWord('mul'), () => qWord('diff'), () => qSub(rnd(40, 99), rnd(12, 39))])();
  if (n <= 30) return pick([() => qPlace(999), () => qCompare(999), () => qSeq(1000), qOddEven, () => qAdd(rnd(120, 560), 100 * rnd(1, 3)), () => qAdd(rnd(200, 700), rnd(2, 9))])();
  if (n <= 35) return pick([() => qAdd(rnd(120, 560), rnd(110, 380)), () => qSub(rnd(400, 900), rnd(110, 380)), () => qMissSub(rnd(13, 38), rnd(20, 60)), () => qWord('div'), () => qMul(rnd(2, 10), pick([2, 5, 10]))])();
  if (n <= 40) return pick([() => qMul(rnd(2, 10), pick([2, 3, 4, 5, 10])), () => { const b = pick([2, 3, 4, 5, 10]); return qDiv(b * rnd(2, 10), b); }, () => qWord('mul'), () => qWord('div'), () => qSub(rnd(300, 1000), rnd(150, 299))])();
  if (n <= 45) return pick([qFrac, qFrac, () => qMul(rnd(2, 10), pick([3, 4])), () => { const b = pick([3, 4]); return qDiv(b * rnd(2, 10), b); }, () => qWord('two')])();
  return pick([() => qWord('two'), qFrac, () => qAdd(rnd(250, 680), rnd(165, 319)), () => qSub(rnd(500, 1000), rnd(178, 499)), () => qMul(rnd(3, 10), pick([3, 4, 5])), () => qWord('diff')])();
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
  if (n <= 46) return pairBoard(() => { let d, k, g = (x, y) => y ? g(y, x % y) : x; do { d = rnd(2, 6); k = rnd(1, d - 1); } while (g(k, d) !== 1); return [frac(k, d), `<div class="fbar mini">${Array.from({length: d}, (_, i) => `<i style="background:${i < k ? '#ff8fd0' : '#fff'}"></i>`).join('')}</div>`, k + '/' + d]; }, 'Match the pairs!', 'Match each fraction to its picture.');
  return sumBoard(1000, () => 50 * rnd(1, 19), 'Make 1000!');
}
