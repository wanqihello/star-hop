"use strict";
/* One topic per level. Each level teaches one mid-sized topic (like "Telling time" or "Fractions"), and mixes the
   related question types inside it. Boss levels review all the topics of their part of the map.
   Topics follow the Singapore MOE syllabus order. Puzzle Dome is split into Word, Number and Logic puzzles. */
const tnum = key => String(key)[0] === 'L' ? +String(key).slice(1) : +key;
const tstage = key => String(key)[0] === 'L' ? 0 : +key <= 50 ? stageOf(String(key)) : 4 + band(+key);
const TP = (name, goal, g) => ({name, goal, g});

/* ---------- new puzzle makers for the Puzzle Dome tracks ---------- */
const ANA_WORDS = [...new Set([...Object.values(PICWORDS), ...Object.values(WS_WORDS).flat(), ...Object.values(CODE_WORDS).flat(), ...CODE_HARD, ...Object.values(WS_HARD).flat()])].filter(w => /^[a-z]+$/.test(w));
const sortL = w => w.split('').sort().join('');
const ltiles = w => `<div class="ltiles">${w.split('').map(c => `<span class="ltile">${c.toUpperCase()}</span>`).join('')}</div>`;
function wAnagram(minL, maxL, pic){
  let w, key;
  if (pic){ const ks = Object.keys(PICWORDS).filter(k => PICWORDS[k].length >= minL && PICWORDS[k].length <= maxL); key = pick(ks); w = PICWORDS[key]; }
  else w = pick(ANA_WORDS.filter(x => x.length >= minL && x.length <= maxL));
  const twins = ANA_WORDS.filter(x => x !== w && sortL(x) === sortL(w)); if (twins.length) return wAnagram(minL, maxL, pic);
  let sc = w; for (let i = 0; i < 20 && sc === w; i++) sc = shuffle(w.split('')).join(''); if (sc === w) return wAnagram(minL, maxL, pic);
  const decoys = shuffle(ANA_WORDS.filter(x => x !== w && x.length === w.length && sortL(x) !== sortL(w))).slice(0, 2); if (decoys.length < 2) return wAnagram(minL, maxL, pic);
  return {t: `${ins('Unscramble the letters to make a word.')}${pic ? `<div style="margin-bottom:6px">${isprite(key, 4)}</div>` : ''}${ltiles(sc)}`, a: w, ch: shuffle([w, ...decoys]), mcq: true, al: w + '|' + sc,
    h: ['Every letter must be used once.', 'Check each choice: does it use exactly these letters, no more and no fewer?', `The word starts with "${w[0]}".`]}; }
function wMissing(){ const ks = Object.keys(PICWORDS).filter(k => PICWORDS[k].length >= 3 && PICWORDS[k].length <= 5); const k = pick(ks), w = PICWORDS[k]; const i = rnd(0, w.length - 1); const a = w[i];
  const pool = 'aeioubcdfghklmnprstw'.split('').filter(c => c !== a && !ANA_WORDS.includes(w.slice(0, i) + c + w.slice(i + 1))); const o = shuffle(pool).slice(0, 2);
  return {t: `${ins('Which letter is missing?')}<div style="margin-bottom:6px">${isprite(k, 4)}</div><div class="ltiles">${w.split('').map((c, j) => `<span class="ltile ${j === i ? 'gap' : ''}">${j === i ? '?' : c.toUpperCase()}</span>`).join('')}</div>`, a, ch: shuffle([a, ...o]), mcq: true, al: w + i,
    h: ['Say the name of the picture slowly.', 'Listen for each sound, one at a time.', `Which sound is missing from "${w.slice(0, i)}…${w.slice(i + 1)}"?`]}; }
function nNext(){ const down = Math.random() < .35; const st = down ? rnd(5, 10) : rnd(1, 6); const seq = Array.from({length: 4}, (_, i) => st + (down ? -i : i)); const a = st + (down ? -4 : 4); if (a < 0) return nNext();
  return {t: `What number comes next?<div class="seq">${seq.join(', ')}, ${QB}</div>`, a, ch: uopts(a, [a + 1, a - 1, a + 2].filter(v => v >= 0), 3), mcq: true, h: ['Say the numbers out loud.', down ? 'The numbers are getting smaller, counting back.' : 'The numbers are getting bigger, counting on.', `What comes ${down ? 'before' : 'after'} ${seq[3]}?`]}; }
function nBigger(){ const a = rnd(1, 10); let b = rnd(1, 10); if (a === b) return nBigger(); const big = Math.random() < .6;
  return {t: `Which number is <b>${big ? 'bigger' : 'smaller'}</b>?`, a: big ? Math.max(a, b) : Math.min(a, b), ch: [a, b], mcq: true, h: ['Count up from 1: 1, 2, 3 …', 'The number you say later is bigger.', big ? 'Which one do you reach last?' : 'Which one do you reach first?']}; }
function nGrid(max){ const W = 10, rows = max / W, R = 3, C = 5; const y0 = rnd(0, rows - R), x0 = rnd(0, W - C); const cell = (r, k) => (y0 + r) * W + x0 + k + 1;
  let hide, blanks; for (let t = 0; t < 50; t++){ hide = rnd(0, R * C - 1); blanks = new Set(); while (blanks.size < (max > 50 ? 5 : 3)){ const b = rnd(0, R * C - 1); if (b !== hide) blanks.add(b); }
    const hr = Math.floor(hide / C), hk = hide % C; const nb = [[hr, hk - 1], [hr, hk + 1], [hr - 1, hk], [hr + 1, hk]].filter(([r, k]) => r >= 0 && r < R && k >= 0 && k < C && !blanks.has(r * C + k)); if (nb.length) break; }
  const a = cell(Math.floor(hide / C), hide % C); const fd = t => `<td class="fd">${t}</td>`;
  const edge = r => `<tr>${fd('')}${Array(C).fill(0).map(() => fd(r)).join('')}${fd('')}</tr>`;
  const tbl = `<table class="msq ngrid">${y0 > 0 ? edge('⋮') : ''}${Array(R).fill(0).map((_, r) => `<tr>${fd(x0 > 0 ? '…' : '')}${Array(C).fill(0).map((_, k) => { const i = r * C + k; return i === hide ? '<td class="qm">?</td>' : `<td>${blanks.has(i) ? '' : cell(r, k)}</td>`; }).join('')}${fd(x0 + C < W ? '…' : '')}</tr>`).join('')}${y0 + R < rows ? edge('⋮') : ''}</table>`;
  return {t: `${ins(`This is a piece cut from a 1 to ${max} number chart. Going right adds 1. Going down adds 10.`)}What number is "?"`, pic: tbl, a, ch: uopts(a, [a + 1, a - 1, a + 10, a - 10]), mcq: true,
    h: ['Find a number right next to the "?".', 'Is the "?" to the right, left, above or below that number?', 'Right: add 1. Left: take away 1. Down: add 10. Up: take away 10.']}; }
function nRiddle(big){ for (let t = 0; t < 200; t++){ const lo0 = big ? rnd(100, 900) : rnd(10, 80), span = big ? 40 : 20; const v = rnd(lo0, lo0 + span); const ds = String(v).split('').reduce((s, d) => s + +d, 0);
    const clues = [[`I am between ${lo0 - 1} and ${lo0 + span + 1}.`, x => x > lo0 - 1 && x < lo0 + span + 1], [`I am ${v % 2 ? 'an odd' : 'an even'} number.`, x => x % 2 === v % 2], [`My digits add up to ${ds}.`, x => String(x).split('').reduce((s, d) => s + +d, 0) === ds]];
    if (big || Math.random() < .5) clues.push([v % 3 === 0 ? 'I am in the 3 times table.' : 'I am not in the 3 times table.', x => (x % 3 === 0) === (v % 3 === 0)]);
    const cand = []; for (let x = lo0 - 50; x <= lo0 + span + 50; x++) if (x > 0 && clues.every(c => c[1](x))) cand.push(x); if (cand.length !== 1) continue;
    const near = []; for (let x = lo0; x <= lo0 + span; x++) if (x !== v && clues.filter(c => !c[1](x)).length === 1) near.push(x); if (near.length < 3) continue;
    return {t: `Who am I?<div style="font-size:21px;line-height:1.5;margin-top:6px">${clues.map(c => c[0]).join('<br>')}</div>`, a: v, ch: shuffle([v, ...shuffle(near).slice(0, 3)]), mcq: true, work: true,
      h: ['Check one clue at a time and cross out the numbers that do not fit.', 'Odd numbers end in 1, 3, 5, 7 or 9. Even numbers end in 0, 2, 4, 6 or 8.', 'To add the digits: for 43, do 4 + 3.']}; }
  return nNext(); }

/* ---------- topic plans ---------- */
const TOPICS = {};
TOPICS.plus = (st, n) => {
  if (st === 0) return n <= 9 ? [TP('Counting', 'Count things, and find one more and one less.', [() => qCount(n <= 5 ? 5 : 10), qOneMore])]
    : [TP('Counting', 'Count things, and find one more and one less.', [() => qCount(10), qOneMore, qMore]), TP('Shapes and colours', 'Find the right shape and colour.', [qShape, qColour]), TP('Adding a little', 'Put two groups together.', [qTinyAdd, qMore])];
  if (st === 1){ const small = n <= 3, mid = n <= 6;
    return [TP('Adding', 'Add numbers and make number bonds.', small ? [() => qAdd(rnd(1, 5), rnd(1, 4), 3), () => qBond(rnd(5, 10), 3)] : mid ? [() => { const a = rnd(1, 9); return qAdd(a, rnd(1, 10 - a)); }, () => qBond(10)] : [() => qAdd(rnd(5, 9), rnd(4, 9)), () => qMissAdd(rnd(5, 9), rnd(11, 18)), qThree, () => qAdd(10, rnd(1, 9))]),
      TP('Taking away', 'Take away and find what is left.', small ? [() => qSub(rnd(5, 10), rnd(1, 4), 3)] : mid ? [() => { const a = rnd(4, 10); return qSub(a, rnd(1, a - 1)); }] : [() => qSub(rnd(11, 18), rnd(3, 9)), () => qSub(rnd(11, 19), 10)]),
      ...(small ? [] : [TP('Order and position', 'Say first, second, third, and compare numbers.', [qOrdinal, qOrdinal, () => qCompare(20)])])]; }
  if (st === 2) return [TP('Numbers to 100', 'Tens and ones, number words and number patterns.', [() => qPlace(99), qWords, () => qCompare(99), () => qSeq(100)]),
    TP('Adding to 100', 'Add tens and ones.', n <= 16 ? [() => qAdd(rnd(21, 69), 10 * rnd(1, 3)), () => qAdd(rnd(15, 89), rnd(3, 9)), () => qAdd(10 * rnd(1, 6), 10 * rnd(1, 3))] : [() => qAdd(rnd(15, 59), rnd(15, 39)), () => qMissAdd(rnd(15, 45), rnd(50, 99)), () => qWord('add')]),
    TP('Taking away to 100', 'Subtract tens and ones.', n <= 16 ? [() => qSub(rnd(30, 99), 10 * rnd(1, 2)), () => { const a = rnd(21, 92); return qSub(a, rnd(Math.min(O(a) + 1, 9), 9)); }] : [() => qSub(rnd(41, 90), rnd(12, 39)), () => qWord('sub')])];
  if (st === 3) return [TP('Multiplying and dividing', 'Equal groups: times and sharing.', [() => qMul(rnd(2, 5), pick([2, 5, 10])), () => { const b = pick([2, 5]); return qDiv(b * rnd(2, 4), b); }, () => qWord('mul'), () => qWord('div'), () => qMul(rnd(2, 10), pick([2, 5, 10]))]),
    TP('Numbers to 1000', 'Hundreds, tens and ones, and odd and even.', [() => qPlace(999), () => qCompare(999), () => qSeq(1000), qOddEven]),
    TP('Adding and taking away', 'Add and subtract bigger numbers.', [() => qAdd(rnd(120, 560), rnd(110, 380)), () => qSub(rnd(400, 900), rnd(110, 380)), () => qMissSub(rnd(13, 38), rnd(20, 60)), () => qWord('diff'), () => qSub(rnd(40, 99), rnd(12, 39))])];
  if (st === 4) return [TP('Times tables', 'The 2, 3, 4, 5 and 10 times tables.', [() => qMul(rnd(2, 10), pick([2, 3, 4, 5, 10])), () => { const b = pick([2, 3, 4, 5, 10]); return qDiv(b * rnd(2, 10), b); }, () => qWord('mul'), () => qWord('div')]),
    TP('Fractions', 'Parts of a whole: compare and add fractions.', [qFrac]),
    TP('Word problems', 'Read carefully, then add or subtract, in one or two steps.', [() => qWord('two'), () => qWord('diff'), () => qWord('add'), () => qWord('sub')]),
    TP('Adding and taking away', 'Add and subtract up to 1000.', [() => qAdd(rnd(250, 680), rnd(165, 319)), () => qSub(rnd(500, 1000), rnd(178, 499)), () => qSub(rnd(300, 1000), rnd(150, 299))])];
  if (st === 5) return [TP('Numbers to 10 000', 'Place value, number words and patterns.', [() => pPlace(9999), pPattern, () => pOrder(9999), () => pWords(9999)]),
    TP('Adding and taking away', 'Add and subtract 4-digit numbers.', [() => pAdd(1000, 6999, 200, 2999), () => pSub(2000, 9999, 300, 1999), () => qWord('two')]),
    TP('Times tables 6 to 9', 'Multiply and divide with 6, 7, 8 and 9.', [pTables])];
  if (st === 6) return [TP('Multiplying and dividing', 'Bigger numbers, and remainders.', [() => pMulBig(2, 1), () => pMulBig(3, 1), pDivRem, () => pDivBig(12, 99)]),
    TP('Fractions', 'Equivalent fractions, and adding and subtracting them.', [pEquivFrac, pFracAdd]),
    TP('Measurement', 'Length, mass and volume: change between units.', [pConvert]), TP('Word problems', 'Two-step problems: draw a model.', [pWordHard])];
  if (st === 7) return [TP('Area and perimeter', 'Around the edge, and the space inside.', [pPerim]), TP('Factors and multiples', 'Times tables in a new way.', [pFactor]),
    TP('Fractions', 'Find a fraction of a number.', [pFracOf]), TP('Angles and directions', 'Turns and the 8 compass directions.', [pCompass]),
    TP('Big numbers', 'Rounding, and calculating with big numbers.', [pRound, () => pSub(10000, 99999, 1000, 49999), () => pMulBig(3, 1), () => pDivBig(100, 999)])];
  if (st === 8) return [TP('Decimals', 'Tenths and hundredths.', [pDecimal]), TP('Fractions', 'Mixed numbers, and fractions of a number.', [pMixed, pFracOf]),
    TP('Multiplying and dividing', 'Long multiplication and long division.', [() => pMulBig(2, 2), () => pDivBig(200, 1600)]), TP('Order of operations', 'Brackets first, then × and ÷, then + and −.', [pOrderOps]),
    TP('Big numbers', 'Numbers to 100 000 and rounding.', [pRound, () => pPlace(99999)])];
  return [TP('Average and percentage', 'Find the average, and a percentage of a number.', [pAverage, pPercent]), TP('Angles and volume', 'Angles in shapes, and the volume of boxes.', [pAngle, pVolume]),
    TP('Word problems', 'Models, units and ratio.', [pWordHard]), TP('Decimals and fractions', 'Work with decimals and mixed numbers.', [pDecimal, pMixed]), TP('Order of operations', 'Brackets first, then × and ÷, then + and −.', [pOrderOps, () => pMulBig(3, 2)])];
};
TOPICS.tick = (st, n) => {
  if (st === 0) return n <= 5 ? [TP('Day and night', 'What do we do in the day, and at night?', [qDayNight]), TP('Telling time', 'Read the clock to the hour.', [() => qReadClock(60), () => qPickClock(60)])]
    : [TP('Day and night', 'What do we do in the day, and at night?', [qDayNight]), TP('Telling time', 'Read and set the clock to the hour.', [() => qReadClock(60), () => qPickClock(60), () => qSetClock(60)])];
  if (st === 1) return [TP('Telling time', n <= 2 ? 'Read and set the clock: o\'clock and half past.' : 'Read and set the clock: quarter past, half past and more.', n <= 2 ? [() => qReadClock(30), () => qPickClock(30), () => qSetClock(30)] : [() => qReadClock(15), () => qPickClock(15), () => qSetClock(15), () => qReadClock(5), () => qSetClock(5)]),
    TP('Days and months', 'The days of the week and the months of the year.', [qDays, qMonths])];
  if (st === 2) return [TP('Telling time', 'Read clocks and digital clocks.', n <= 15 ? [() => qReadClock(5), () => qPickClock(5), () => qSetClock(5), () => qDigital(5)] : [() => qPickClock(1), () => qReadClock(1), () => qDigital(5)]),
    TP('Time in our day', 'Morning, afternoon and night: am and pm.', [() => qStoryClock(5), () => qSetStory(5), qAmPm]), TP('Days and months', 'The calendar: days and months.', [qMonths, qDays])];
  if (st === 3) return [TP('Telling time', 'Read clocks to the minute.', [() => qStoryClock(1), () => qSetStory(5), () => qPickClock(1), () => qDigital(1)]), TP('How long it takes', 'Start time, end time and how long.', [qHalfHour, () => qDuration(3), () => qDuration(4), qConvert])];
  if (st === 4) return [TP('How long it takes', 'Start time, end time and how long.', [qFindTime, () => qDuration(4), qHalfHour]), TP('Telling time', 'Read and set clocks to the minute.', [() => qStoryClock(1), () => qSetStory(5), () => qReadClock(1), () => qDigital(1)]), TP('Hours and minutes', 'Change between hours and minutes.', [qConvert, qFindTime])];
  if (st === 5) return [TP('24-hour clock', 'Change between 12-hour and 24-hour time.', [t24to12, t12to24, tClock24]), TP('Hours, minutes and seconds', 'Change and compare units of time.', [tConvert, tSeconds]), TP('How long it takes', 'Work out how long things take.', [tDur])];
  if (st === 6) return [TP('24-hour clock', 'Change between 12-hour and 24-hour time.', [t24to12, t12to24, tClock24]), TP('How long it takes', 'Durations, end times and adding times.', [tDur, tEnd, tAddDur]), TP('Hours, minutes and seconds', 'Change and compare units of time.', [tConvert, tSeconds])];
  if (st === 7) return [TP('How long it takes', 'Durations, start times and end times.', [tDur, tEnd, tStart, tAddDur]), TP('Timetables', 'Read bus timetables.', [tTable]), TP('Calendar', 'Dates, days of the week, weeks and years.', [tDate, tDayAfter, tConvert])];
  return [TP('Timetables', 'Read bus timetables.', [tTable]), TP('Calendar', 'Dates, days of the week and leap years.', [tDate, tDayAfter, tLeap]), TP('Start and end times', 'Count on and count back in time.', [tStart, tEnd, tAddDur, tDur]), ...(st === 9 ? [TP('24-hour clock', 'Change between 12-hour and 24-hour time.', [t24to12, t12to24, tClock24])] : [])];
};
TOPICS.jingle = (st, n) => {
  if (st === 0) return n <= 6 ? [TP('Coins and notes', 'Know our Singapore coins and notes.', [qTapCoin, qCountDollars]), TP('Who has more?', 'Count and compare money.', [qMoreCoins, qCountDollars])]
    : [TP('Coins and notes', 'Know our Singapore coins and notes.', [qTapCoin, qCountDollars]), TP('Who has more?', 'Count and compare money and prices.', [qMoreCoins, () => qCostsMore(1)])];
  if (st === 1) return [TP('Counting money', 'Count coins and notes.', [() => qCountMoney(1), qCountCents]), TP('Shopping', 'Buy things and compare prices.', [() => qShop(1), () => qTotal(1), () => qCostsMore(1)])];
  if (st === 2) return [TP('Counting money', 'Count dollars and cents.', [() => qCountMoney(2), qCountCents, qToCents]), TP('Shopping', 'Buy things and compare prices.', [() => qShop(2), () => qCostsMore(2)])];
  if (st === 3) return [TP('Dollars and cents', 'Count money and write it in dollars and cents.', [() => qCountMoney(3), qToCents]), TP('Shopping sums', 'Add prices and check you have enough.', [() => qShop(3), () => qTotal(3), () => qCostsMore(3), () => qEnough(3)])];
  if (st === 4) return [TP('Giving change', 'Work out the change.', [() => qChangeQ(4), () => qChangeQ(3)]), TP('Shopping sums', 'Totals, many of the same thing, and having enough.', [() => qShop(4), () => qTotal(4), qMultiBuy, () => qEnough(4)])];
  if (st === 5) return [TP('Adding and taking away money', 'Add and subtract dollars and cents.', [jAdd, jSub]), TP('Giving change', 'Work out the change.', [jChange]), TP('Dollars and cents', 'Change between cents and dollars, and round money.', [jCents, jRound])];
  if (st === 6) return [TP('Adding and taking away money', 'Add and subtract dollars and cents.', [jAdd, jSub]), TP('Multiplying and sharing money', 'Many of the same price, and the price of one.', [jMul, jUnit]), TP('Giving change', 'Work out the change.', [jChange, jCents])];
  if (st === 7) return [TP('Multiplying and sharing money', 'Many of the same price, and sharing equally.', [jMul, jUnit, jShare]), TP('Shopping with a budget', 'What is left, and how many can you buy?', [jBudget, jHowMany]), TP('Giving change', 'Work out the change.', [jChange, jAdd])];
  if (st === 8) return [TP('Shopping with a budget', 'Spending, saving and how many you can buy.', [jBudget, jHowMany, jSave]), TP('Best buys', 'Which costs less for each one?', [jBest, jUnit]), TP('Sharing money', 'Share and multiply amounts of money.', [jShare, jMul])];
  return [TP('Discounts and savings', 'Prices that go down, and saving up.', [jDiscount, jSave]), TP('Best buys', 'Which costs less for each one?', [jBest, jUnit, jHowMany]), TP('Shopping with a budget', 'Plan your spending.', [jBudget, jShare])];
};
TOPICS.lexi = (st, n) => {
  if (st === 0) return n <= 8 ? [TP('Letters', 'Know the letters of the alphabet.', [qLetterTap]), TP('First sounds', 'Hear the first sound of a word.', [qPicStarts])]
    : [TP('Letters and sounds', 'Letters and the first sounds of words.', [qLetterTap, qPicStarts, qFirstSound]), TP('Spelling words', 'Spell short words.', [() => qBurstPic(4, 3), () => qBurstPic(5, 4), wMissing])];
  if (st === 1) return [TP('Sounds and rhymes', 'First sounds, rhyming words and the alphabet.', n <= 5 ? [qFirstSound, qRhyme, qNextLetter] : [qFirstSound, qRhyme]), TP('Spelling words', 'Spell short words.', n <= 5 ? [() => qBurstPic(6, 3), () => qBurstPic(6, 4), wMissing] : [() => qBurstPic(8, 4), () => qBurstPic(8, 3), wMissing])];
  if (st === 2) return [TP('Spelling words', 'Spell words from pictures and sentences.', [() => qBurstPic(10, 7, 4), () => qBurstCloze(CLOZE3.slice(0, 12), 10)]), TP('Word families', 'Opposites, rhymes, and one or many.', [qOpposite, qRhyme, () => qPluralOf('s', 'es'), qPlural])];
  if (st === 3) return [TP('Spelling in sentences', 'Spell tricky words in sentences.', [() => qBurstCloze(CLOZE3, 12), qSpelling, lSpell3]), TP('Grammar', 'Past tense, plurals and position words.', [qPast, qPlural, qPrep, lIrr]), TP('Word meanings', 'Opposites, synonyms and group names.', [qOpposite, lColl, lSyn, lAnt])];
  if (st === 4) return [TP('Spelling in sentences', 'Spell tricky words in sentences.', [() => qBurstCloze(CLOZE4, 12), qSpelling, lSpell3]), TP('Grammar', 'Past tense, joining words, and words that sound the same.', [qHomophone, qConj, qPast, qPrep, lSva, lPron, lComp, lIrr]), TP('Word meanings', 'Words that mean the same, and the opposite.', [lSyn, qOpposite, lAnt, lPrefix])];
  if (st === 5) return [TP('Word meanings', 'Synonyms and antonyms.', [lSyn, lAnt]), TP('Past tense', 'Verbs that change their spelling.', [lIrr]), TP('Word building', 'Prefixes, comparing words and group names.', [lPrefix, lComp, lColl]), TP('Spelling', 'Tricky words.', [lSpell3])];
  if (st === 6) return [TP('Grammar', 'Verbs and pronouns that agree.', [lSva, lPron, lIrr]), TP('Word building', 'Prefixes, suffixes and comparing words.', [lSuffix, lPrefix, lComp]), TP('Word meanings', 'Synonyms, antonyms and group names.', [lSyn, lAnt, lColl]), TP('Spelling', 'Tricky words.', [lSpell3])];
  if (st === 7) return [TP('Grammar', 'Verbs and pronouns that agree.', [lSva, lPron]), TP('Sayings and meanings', 'Idioms and choosing the best word.', [lIdiom, lVocab]), TP('Punctuation', 'Capital letters, commas, apostrophes and speech marks.', [lPunct]), TP('Word meanings', 'Synonyms, antonyms and suffixes.', [lSyn, lAnt, lSuffix]), TP('Spelling', 'Tricky words.', [lSpell3])];
  if (st === 8) return [TP('Tenses', 'Past, present and future.', [lTense, lIrr]), TP('Joining sentences', 'Connectors like although, unless and despite.', [lConn]), TP('Sayings and meanings', 'Idioms and choosing the best word.', [lIdiom, lVocab]), TP('Punctuation and spelling', 'Write it correctly.', [lPunct, lSpell3])];
  return [TP('Tenses and question tags', 'Tenses, and tags like "isn\'t it?"', [lTense, lTag]), TP('Joining sentences', 'Connectors like although, unless and despite.', [lConn]), TP('Vocabulary', 'Word meanings and idioms.', [lVocab, lSyn, lAnt, lIdiom]), TP('Grammar', 'Agreement, pronouns and punctuation.', [lSva, lPron, lPunct])];
};
TOPICS.chinese = (st, n) => {
  if (st === 0) return n <= 8 ? [TP('数一数', '数一数，有几个？', [() => qZCount(5)])] : [TP('数一数', '数一数，有几个？', [() => qZCount(10)]), TP('认数字', '认一认中文数字。', [() => qNumToZ(10), () => qZCount(10)])];
  if (st === 1) return [TP('数字', '一到十：认一认，数一数。', [() => qZCount(10), () => qNumToZ(10), () => qZToNum(10)]), TP('量词', '一只猫，一本书。', [() => qLiang(false)]), TP('写字', '一笔一笔写好字。', [() => qWrite(false, false)])];
  if (st === 2) return [TP('量词', '一只猫，一本书。', [() => qLiang(false)]), TP('写字', '一笔一笔写好字。', [() => qWrite(false, n > 17)]), TP('数字和反义词', '认数字，找反义词。', [() => qZToNum(20), qFanyi])];
  if (st === 3) return [TP('量词', '用对量词。', [() => qLiang(true)]), TP('写字', '一笔一笔写好字。', [() => qWrite(true, n > 27)]), TP('选字填空', '选一个字，把句子填完整。', [qTian]), TP('标点符号和反义词', '用对标点，找反义词。', [qBiao, qFanyi])];
  return [TP('成语', '学成语，用成语。', [qChengyu]), TP('选字填空', '选一个字，把句子填完整。', [qTian]), TP('量词和写字', '用对量词，写好字。', [() => qLiang(true), () => qWrite(true, true)]), TP('标点符号', '句号、问号、感叹号。', [qBiao, qTian])];
};
/* Puzzle Dome tracks */
TOPICS.bword = (st, n) => {
  if (st === 0) return n <= 10 ? [TP('I spy', 'Look carefully and find it.', [() => qISpy(0)]), TP('First letters', 'Which letter does it start with?', [qPicStarts])] : [TP('I spy', 'Find something that starts with a letter.', [() => qISpy(1)]), TP('First letters', 'Which letter does it start with?', [qPicStarts])];
  if (st === 1) return [TP('Word search', 'Find hidden words.', [() => qSearch(1)]), TP('Secret codes', 'Use the key to crack the word.', [() => qCode(1)]), TP('I spy', 'Find something that starts with a letter.', [() => qISpy(1)])];
  if (st === 2) return [TP('Word search', 'Find hidden words.', [() => qSearch(2)]), TP('Secret codes', 'Use the key to crack the word.', [() => qCode(2)]), TP('Unscramble', 'Put the letters in order.', [() => wAnagram(3, 4, true), wMissing])];
  if (st === 3) return [TP('Word search', 'Find hidden words.', [() => qSearch(3)]), TP('Secret codes', 'Use the key to crack the word.', [() => qCode(3)]), TP('Unscramble', 'Put the letters in order.', [() => wAnagram(4, 5), wMissing])];
  if (st === 4) return [TP('Word search', 'Find hidden words, even diagonal ones.', [() => qSearch(4)]), TP('Secret codes', 'Use the key to crack the word.', [() => qCode(4)]), TP('Unscramble', 'Put the letters in order.', [() => wAnagram(5, 6)]), TP('Word links', 'How are the words linked?', [bAnalogy])];
  const b = st - 4; return [TP('Word search', 'Big grids, long words.', [() => bSearch(b)]), TP('Secret codes', 'Crack longer words.', [bCode]), TP('Unscramble', 'Put the letters in order.', [() => wAnagram(5 + Math.min(b, 2), 6 + b)]), TP('Word links', 'Analogies and odd words out.', [bAnalogy, bOdd])];
};
TOPICS.bnum = (st, n) => {
  if (st === 0) return n <= 8 ? [TP('Counting puzzles', 'Count, and find what comes next.', [() => qCount(5), nNext, nBigger])] : [TP('Counting puzzles', 'Count, and find what comes next.', [() => qCount(10), nNext, qOneMore]), TP('Bigger and smaller', 'Which is more? Which is bigger?', [qMore, nBigger])];
  if (st === 1) return [TP('Number patterns', 'Find the rule.', [() => qPattern(1, 'num'), nNext]), TP('Number charts', 'Find the missing number in the chart.', [() => nGrid(50)])];
  if (st === 2) return [TP('Number patterns', 'Find the rule.', [() => qPattern(2, 'num')]), TP('Number charts', 'Find the missing number in the chart.', [() => nGrid(100)])];
  if (st === 3) return [TP('Number patterns', 'Find the rule.', [() => qPattern(3, 'num'), () => nGrid(100)]), TP('Number riddles', 'Use the clues to find the number.', [() => nRiddle(false)]), TP('Magic squares', 'Every line adds up to the same number.', [bMagic])];
  if (st === 4) return [TP('Number patterns', 'Find the rule.', [() => qPattern(4, 'num')]), TP('Number riddles', 'Use the clues to find the number.', [() => nRiddle(false)]), TP('Magic squares', 'Every line adds up to the same number.', [bMagic]), TP('Balance puzzles', 'Things that weigh the same.', [bBalance])];
  return [TP('Number patterns', 'Find the rule: add, multiply, square …', [bNum]), TP('Magic squares', 'Every line adds up to the same number.', [bMagic]), TP('Balance puzzles', 'Things that weigh the same.', [bBalance]), TP('Number riddles', 'Use the clues to find the number.', [() => nRiddle(true)]), TP('Story puzzles', 'Ages and handshakes.', [bAge, bShake])];
};
TOPICS.blogic = (st, n) => {
  if (st === 0) return [TP('Patterns', 'What comes next?', [() => qPattern(0, 'shape')]), TP('Odd one out', 'Which one does not belong?', [qOdd])];
  if (st <= 2) return [TP('Patterns', 'What comes next?', [() => qPattern(st, 'shape')]), TP('Odd one out', 'Which one does not belong?', [qOdd]), ...(st === 2 ? [TP('Letter patterns', 'Find the rule in the letters.', [bLetter])] : [])];
  if (st <= 4) return [TP('Patterns', 'Shape and letter patterns.', [() => qPattern(st, 'shape'), bLetter]), TP('Ordering', 'Who is taller, older or faster?', [bOrder]), TP('Sudoku', 'Every row, column and box has 1 to 4.', [bSudoku]), ...(st === 4 ? [TP('Day puzzles', 'Yesterday, today and tomorrow.', [bDay])] : [])];
  return [TP('Patterns', 'Letter and shape patterns.', [bLetter, () => qPattern(4, 'shape')]), TP('Ordering', 'Put the clues in order.', [bOrder]), TP('Sudoku', 'Every row, column and box has 1 to 4.', [bSudoku]), TP('Day puzzles', 'Yesterday, today and tomorrow.', [bDay]), TP('Odd one out', 'Which word does not belong?', [bOdd])];
};

/* which topic a level teaches; bosses review the whole part of the map */
function topicFor(pl, key, type){ const list = TOPICS[pl](tstage(key), tnum(key));
  if (type === 'boss' || type === 'endless'){ const zh = pl === 'chinese'; return {name: zh ? '大复习' : 'Big review', goal: (zh ? '复习：' : 'Show what you know: ') + list.map(t => t.name).join(zh ? '、' : ', ') + (zh ? '。' : '.'), g: list.flatMap(t => t.g), review: true}; }
  return list[tnum(key) % list.length]; }
function genFrom(topic){ for (let i = 0; i < 30; i++){ const q = pick(topic.g)(); if (q.kind || (q.ch && q.ch.length >= 2 && q.ch.some(c => String(c) === String(q.a)))) return q; } return pick(topic.g)(); }
for (const pl of ['plus', 'tick', 'jingle', 'lexi', 'chinese']){ PLANETS[pl].q = key => genFrom(topicFor(pl, key, 'quiz')); }
const DOME = [['bword', 'WORD PUZZLES', 'Word puzzles', ['#fff0f8', '#ff6fb0', '#a8236a'], '#7fdcff'], ['bnum', 'NUMBER PUZZLES', 'Number puzzles', ['#fff6d6', '#ffb43c', '#b0600a'], '#b57bff'], ['blogic', 'LOGIC PUZZLES', 'Logic puzzles', ['#e6f6ff', '#3fb6ff', '#1f4fa8'], '#7cf29a']];
for (const [id, name, , cols, ring] of DOME) PLANETS[id] = {name, cols, ring, type: x => +x % 10 === 0 ? 'boss' : 'quiz', q: key => genFrom(topicFor(id, key, 'quiz'))};

/* Puzzle Dome: pick a kind of puzzle */
function domeScreen(){ const p = me(); domeMigrate(p);
  const stars = id => Object.values(p.stars[id] || {}).reduce((s, v) => s + v, 0);
  const art = {bword: '<div class="dbig" style="color:#ff4fa0">ABC</div>', bnum: '<div class="dbig" style="color:#ff9a3c">123</div>', blogic: `<div class="dbig">${shapeSvg('circle', '#ff4f6d', 4)}${shapeSvg('square', '#3fb6ff', 4)}${shapeSvg('triangle', '#ffd23f', 4)}</div>`};
  const what = {bword: 'Word searches, secret codes, unscramble and word links', bnum: 'Number patterns, magic squares, riddles and balance puzzles', blogic: 'Patterns, odd one out, ordering, sudoku and day puzzles'};
  show('dome', `<div class="top">${back('home')}<div class="title" style="font-size:22px">PUZZLE DOME</div><div style="flex:1"></div><div class="pill">${starS()}${totalStars(p)}</div></div>
   <div class="center" style="top:96px;font-size:24px;font-weight:700">Which puzzles today?</div>
   <div style="position:absolute;left:40px;right:40px;top:150px;display:flex;gap:24px;justify-content:center">
   ${DOME.map(([id, , label, cols]) => `<div class="dcard" data-act="dome:${id}" style="background:linear-gradient(${cols[0]},${cols[1]})">${art[id]}<b>${label}</b><span>${what[id]}</span><div class="pill" style="margin-top:auto">${starS()}${stars(id)}</div></div>`).join('')}</div>`, 9);
}
ACT.dome = id => { CUR_PL = id; mapScreen(); };
/* children who already played Puzzle Dome keep their place: each new track opens up to the level they had reached */
function domeMigrate(p){ p.open = p.open || {}; if (p.open.done) return; const old = Object.keys(p.stars.brainy || {}).map(Number).filter(Boolean); const top = old.length ? Math.max(...old) : 0;
  for (const [id] of DOME) p.open[id] = Math.max(p.open[id] || 0, top); p.open.done = 1; save(); }

/* the level's goal card, shown before the first question */
function levelIntro(){ if (!RUN || RUN.type === 'endless') return; const zh = RUN.planet === 'chinese';
  const t = RUN.topic || (RUN.board ? {name: RUN.board.goal, goal: RUN.board.sub} : null); if (!t) return;
  modal(`<div style="display:flex;flex-direction:column;align-items:center;gap:12px;max-width:560px;text-align:center">
    <div style="font-size:18px;color:#8a4bff;font-weight:700">${zh ? '今天学习' : RUN.type === 'boss' ? 'Boss level' : "Today's topic"}</div>
    <div style="font-size:34px;font-weight:700;color:#2a0b6b">${t.name}</div>
    <div style="font-size:20px;font-weight:500;color:#5a3a9a">${t.goal}</div>
    <div class="btn green" data-act="close" style="margin-top:6px">${zh ? '开始！' : "Let's go!"}</div></div>`); }
