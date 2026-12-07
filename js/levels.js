"use strict";
/* Playing a level: tile match, rocket quiz, number pad, boss and endless */
let RUN = null;
const PRAISE_ZH = ['真棒！', '太好了！', '答对了！', '继续加油！', '你真聪明！'];
const PRAISE = ['Amazing!', "That's great!", "Let's keep going!", 'Well done!', 'Good job!', 'Great work!', "That's right!"];
const TILECOLS = ['#ff5c9a', '#3f9bff', '#20b070', '#ff9a3c', '#8a4bff', '#e0a800', '#20b8c8', '#ff6f6f'];

ACT.lvl = id => startLevel(id);
function startLevel(id){
  RUN = null; const pl = CUR_PL; const type = id === 'endless' ? 'endless' : PLANETS[pl].type(id);
  RUN = {planet: pl, id, type, i: 0, total: {boss: pl === 'plus' ? 15 : 12, mcq: 10, pad: 8, quiz: 8, endless: Infinity, tile: 0}[type], mistakes: 0, hints: 3, hintStep: 0, combo: 0, bestCombo: 0, qWrong: 0, correct: 0, v: '', busy: false, seen: new Set()};
  RUN.key = contentKey(me(), id);
  if (type === 'tile'){ RUN.board = PLANETS[pl].tiles(RUN.key); RUN.sel = null; RUN.left = RUN.board.tiles.length; RUN.total = RUN.left / 2; }
  else { RUN.topic = typeof TOPICS !== 'undefined' && TOPICS[pl] && type !== 'endless' ? topicFor(pl, RUN.key, type) : null; RUN.q = freshQ(); }
  const zhp = pl === 'chinese'; const name = id === 'endless' ? (zhp ? '无尽模式' : 'ENDLESS') : zhp ? `第 ${id} 关` : `LEVEL ${id}`;
  show('level', `<div class="top">
     <div class="round" data-act="quit">‹</div>
     <div><div class="title" style="font-size:18px">${name}</div><div class="sub" style="margin-top:6px">${RUN.topic && !RUN.topic.review ? RUN.topic.name : zhp ? {quiz: '练一练', boss: '大挑战', endless: '无尽模式'}[type] || '' : type === 'tile' ? RUN.board.goal.replace('!', '') : TYPE_NAMES[type]}</div></div>
     <div style="flex:1"></div><div id="lvtop" style="display:flex;gap:12px;align-items:center"></div></div>
   <div id="lv"></div>`, 20 + (parseInt(String(id).replace('L', '')) || 7));
  renderTop(); renderBody(); if (typeof levelIntro === 'function') levelIntro();
}
/* No repeats: never the same question twice in a level, and avoid questions this child saw recently (kept on this device). */
function qKey(q){ const strip = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); let hsh = 0; const p = (q.pic || '') + (q.opts ? Object.values(q.opts).join('') : '') + (q.list || '') + (q.word || ''); const pp = p.replace(/data-i="\d+"/g, ''); for (let i = 0; i < pp.length; i++) hsh = (hsh * 31 + pp.charCodeAt(i)) | 0;
  return strip(q.t) + '|' + strip(q.al || q.a) + '|' + hsh; }
function qHash(k){ let a = 5381, b = 52711; for (let i = 0; i < k.length; i++){ const c = k.charCodeAt(i); a = (a * 33) ^ c; b = (b * 31 + c) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36).slice(-3); }
function qHist(){ try { return JSON.parse(localStorage.getItem('starhop-qh2-' + DB.current)) || []; } catch (e) { return []; } }
function qHistAdd(k){ const h = qHist(); h.push(qHash(k)); try { localStorage.setItem('starhop-qh2-' + DB.current, JSON.stringify(h.slice(-4000))); } catch (e) {} }
function freshQ(){ const hist = new Set(qHist()); let best = null;
  for (let k = 0; k < 200; k++){ const q = RUN.topic ? genFrom(RUN.topic) : PLANETS[RUN.planet].q(RUN.type === 'endless' ? contentKey(me(), rnd(30, 50)) : RUN.key); if (q.kind && RUN.type === 'boss') continue; const key = qKey(q);
    if (RUN.seen.has(key)) continue; if (!best) best = [q, key]; if (!hist.has(qHash(key))){ best = [q, key]; break; } }
  if (!best){ const q = RUN.topic ? genFrom(RUN.topic) : PLANETS[RUN.planet].q(RUN.key); best = [q, qKey(q)]; }
  RUN.seen.add(best[1]); qHistAdd(best[1]); return best[0]; }
function usePad(){ if (RUN.q.kind || RUN.q.mcq) return false; if (RUN.type === 'pad') return true; if (RUN.type === 'boss' || RUN.type === 'endless' || RUN.type === 'quiz') return RUN.i % 2 === 1; return false; }

function renderTop(){
  const el = stage.querySelector('#lvtop'); if (!el) return;
  let prog = '';
  if (RUN.type === 'endless') prog = `<div class="pill">${starS()}${RUN.correct} right</div>`;
  else if (RUN.type !== 'boss') prog = `<div class="prog">${Array.from({length: RUN.total}, (_, i) => `<i class="${i < RUN.i ? 'd' : i === RUN.i ? 'c' : ''}"></i>`).join('')}</div>`;
  el.innerHTML = `${RUN.combo >= 2 ? `<div class="pill" style="color:#ffe66d">${ZH() ? `连对 ${RUN.combo} 题` : `${RUN.combo} in a row`}</div>` : ''}${prog}
   <div class="btn small gold ${RUN.hints ? '' : 'off'}" data-act="hint">${isprite('bulb', 2.6)}${ZH() ? '提示' : 'Hint'} ${RUN.hints}</div>`;
}
function qClass(t){ const len = t.replace(/<div class="ins">.*?<\/div>/, '').replace(/<[^>]+>/g, '').length; return len > 60 ? 'long' : len > 18 ? 'mid' : ''; }

function renderBody(){
  const lv = stage.querySelector('#lv'); if (!lv) return;
  const q = RUN.q; let h = '';
  if (q && q.kind && RENDER[q.kind]){ h = RENDER[q.kind](q); }
  else if (RUN.type === 'tile'){
    const b = RUN.board; const rows = Math.ceil(b.tiles.length / b.cols); const big = b.tiles.length <= 8, tw = big ? 124 : 96, gap = big ? 16 : 12;
    const gw = b.cols * tw + (b.cols - 1) * gap;
    h = `<div class="qcard" style="left:40px;top:150px;width:300px;height:240px"><div class="qt">${b.goal}</div><div style="font-size:20px;margin-top:10px;font-weight:700">${b.sub}</div>
        <div style="margin-top:16px;display:flex;align-items:center;gap:8px;font-weight:700;font-size:18px">${b.tiles.length / 2 - RUN.left / 2} of ${b.tiles.length / 2} pairs</div></div>
      <div class="tilegrid" style="left:${380 + (540 - gw) / 2}px;top:${rows > 2 ? 100 : 200}px;grid-template-columns:repeat(${b.cols},${tw}px)">
      ${b.tiles.map((t, i) => `<div class="tl ${t.gone ? 'gone' : ''} ${String(t.label).length > 3 && !t.pic ? 'sm' : ''} ${!t.pic && / /.test(String(t.label).replace(/<[^>]+>/g, '').trim()) ? 'wd' : ''}" id="t${i}" data-act="tile:${i}" style="width:${tw}px;height:${tw}px;${big ? 'font-size:34px;' : ''}background:${t.pic ? '#fff3c4' : TILECOLS[(i * 5 + 3) % TILECOLS.length]}">${t.label}</div>`).join('')}</div>`;
  } else if (q.work && !RUN.noWork){
    h = workLayout(q);
  } else if (usePad()){
    const bw = RUN.type === 'boss'; h = `<div class="qcard" style="left:${bw ? 24 : 40}px;top:96px;width:${bw ? 410 : 500}px;height:400px">${q.pic ? `<div style="margin-bottom:10px">${q.pic}</div>` : ''}<div class="qt ${qClass(q.t)}">${q.t}</div><div style="display:flex;align-items:center;gap:10px"><div class="ansbox" id="ans">${RUN.v || '&nbsp;'}</div>${q.unit ? `<b style="font-size:26px;margin-top:14px">${q.unit}</b>` : ''}</div></div>
      ${padHtml('pk', bw ? 452 : 600, 96)}`;
  } else if (q.pic && /class="(msq|ttab|tagbox|sidepic)/.test(q.pic) && !q.kind){
    h = `<div class="qcard" style="left:24px;top:86px;width:560px;min-height:300px">${q.pic}<div class="qt ${qClass(q.t)}" style="margin-top:10px">${q.t}</div></div>
      <div class="optcol side" style="top:${RUN.type === 'boss' ? 170 : 120}px">${q.ch.map((c, i) => `<div class="opt" id="r${i}" data-act="ans:${i}">${optLabel(q, c)}</div>`).join('')}</div>`;
  } else if (q.longOpts || (!q.opts && !q.fr && q.ch.some(c => optLabel(q, c).replace(/<[^>]+>/g, '').length > 13))){
    const bs = RUN.type === 'boss';
    h = `<div class="qcard" style="left:${bs ? 24 : 110}px;top:86px;width:${bs ? 580 : 740}px;min-height:150px"><div class="qt ${qClass(q.t)}">${q.t}</div></div>
      <div class="optcol" style="${bs ? 'left:24px;width:580px' : ''}">${q.ch.map((c, i) => `<div class="opt" id="r${i}" data-act="ans:${i}">${optLabel(q, c)}</div>`).join('')}</div>`;
  } else {
    const n = q.ch.length; const boss = RUN.type === 'boss'; const area = boss ? 640 : 960, off = boss ? 0 : 0;
    const slot = area / n, rw = Math.min(140, slot - 6);
    const tall = !!q.pic && !boss; h = `<div class="qcard" style="left:${boss ? 40 : 130}px;top:${tall ? 80 : 90}px;width:${boss ? 560 : 700}px;min-height:200px">${q.pic ? `<div style="margin-bottom:8px">${q.pic}</div>` : ''}<div class="qt ${qClass(q.t)}">${q.t}</div></div>
      ${q.ch.map((c, i) => { const lab = optLabel(q, c);
        return `<div class="rk" id="r${i}" data-act="ans:${i}" style="left:${off + slot * i + slot / 2 - rw / 2}px;width:${rw}px;top:${q.opts ? 318 : tall ? 352 : q.pic && boss ? 374 : 330}px">${rocketSvg(q.opts ? 4.6 : 6.4)}<div class="lab ${q.opts ? 'pics' : ''}">${lab}</div></div>`; }).join('')}`;
  }
  const sideL = q && !q.kind && q.pic && /class="(msq|ttab|tagbox|sidepic)/.test(q.pic) && !(q.work && !RUN.noWork) && !usePad();
  if (RUN.type === 'boss' && q && ((q.work && !RUN.noWork) || sideL)){
    h += `<div class="bossmini ${sideL ? 'narrow' : ''}"><div style="font-family:Pix;font-size:11px;color:#ffb0d0">GRUMBLE</div><div class="hp" style="width:150px;height:18px"><i style="width:${100 * (RUN.total - RUN.i) / RUN.total}%"></i></div><div class="boss" id="boss" style="height:60px;overflow:hidden">${bossSvg(1.9)}</div><b>${RUN.total - RUN.i} to go!</b></div>`;
  } else if (RUN.type === 'boss'){
    h += `<div style="position:absolute;right:${usePad() ? 8 : 70}px;width:${usePad() ? 190 : 260}px;top:110px;display:flex;flex-direction:column;align-items:center;gap:12px;z-index:2">
       <div style="font-family:Pix;font-size:13px;color:#ffb0d0">GRUMBLE</div><div class="hp" style="width:${usePad() ? 160 : 220}px"><i style="width:${100 * (RUN.total - RUN.i) / RUN.total}%"></i></div>
       <div class="boss" id="boss">${bossSvg(usePad() ? 4.4 : 7)}</div><div style="font-weight:700;font-size:16px">${RUN.total - RUN.i} to go!</div></div>`;
  }
  lv.innerHTML = h; fill(lv); if (q && q.kind === 'write') wpadInit();
  const qc = lv.querySelector(':scope > .qcard'); if (qc) lv.querySelectorAll(':scope > .rk').forEach(r => { const need = qc.offsetTop + qc.offsetHeight + 4; if (r.offsetTop < need) r.style.top = Math.min(need, 600 - r.offsetHeight) + 'px'; else if (r.offsetTop + r.offsetHeight > 598) r.style.top = Math.max(need, 598 - r.offsetHeight) + 'px'; });
  if (stage.querySelector('#wk')){ const st = padMount('wk', null, null); if (st){ st.size = 2; st.col = '#2a1440'; } }
}
function optLabel(q, c){ const lab = q.opts ? q.opts[c] : q.fr ? (String(c).includes(' ') ? `<span style="font-size:1.05em">${String(c).split(' ')[0]}</span>${frac(...String(c).split(' ')[1].split('/'))}` : frac(...String(c).split('/'))) : q.fmt ? q.fmt(c) : c;
  return q.unit && !q.opts ? `${lab}<span class="unit">${q.unit}</span>` : String(lab); }
/* maths with a big working space on the right: question and answers on the left */
function workLayout(q){
  const pad = usePad(); const boss = RUN.type === 'boss';
  const card = `<div class="qcard wq">${q.pic ? `<div style="margin-bottom:8px">${q.pic}</div>` : ''}<div class="qt ${qClass(q.t)}">${q.t}</div>${pad ? `<div style="display:flex;align-items:center;gap:10px"><div class="ansbox" id="ans">${RUN.v || '&nbsp;'}</div>${q.unit ? `<b style="font-size:24px;margin-top:14px">${q.unit}</b>` : ''}</div>` : ''}</div>`;
  const answers = pad ? `<div class="pad wide">${[1, 2, 3, 4, 5].map(n => `<div class="key" data-act="pk:${n}">${n}</div>`).join('')}<div class="key del" data-act="pk:del">⌫</div>${[6, 7, 8, 9, 0].map(n => `<div class="key" data-act="pk:${n}">${n}</div>`).join('')}<div class="key ok" data-act="pk:ok">OK</div></div>`
    : `<div class="optgrid">${q.ch.map((c, i) => `<div class="opt" id="r${i}" data-act="ans:${i}">${optLabel(q, c)}</div>`).join('')}</div>`;
  return `<div class="wleft">${card}${answers}</div>
    <div class="workp" style="top:${boss ? 158 : 86}px"><div class="wlab"><span>Working space</span><b data-act="wclear">Clear</b></div>${padHtml2('wk', 220, boss ? 196 : 232, 2)}</div>`;
}
ACT.wclear = () => { const st = PADS.wk; if (!st) return; st.x.fillStyle = PAPER; st.x.fillRect(0, 0, st.w, st.h); st.marks = false; };

/* answers */
ACT.ans = i => {
  if (!RUN || RUN.busy) return; const q = RUN.q; const el = stage.querySelector('#r' + i);
  if (String(q.ch[+i]) === String(q.a)){ el.classList.add('fly'); right(); }
  else { el.classList.remove('bad'); void el.offsetWidth; el.classList.add('bad'); wrong(); }
};
ACT.pk = k => {
  if (RUN.busy) return; const box = stage.querySelector('#ans');
  if (k === 'del') RUN.v = RUN.v.slice(0, -1);
  else if (k === 'ok'){ if (!RUN.v) return; if (+RUN.v === +RUN.q.a){ box.classList.add('good'); right(); } else { box.classList.remove('bad'); void box.offsetWidth; box.classList.add('bad'); RUN.v = ''; setTimeout(() => { box.innerHTML = '&nbsp;'; }, 300); wrong(); } return; }
  else if (RUN.v.length < 6) RUN.v += k;
  box.innerHTML = RUN.v || '&nbsp;';
};
function right(){
  RUN.busy = true; RUN.correct++; RUN.combo++; RUN.bestCombo = Math.max(RUN.bestCombo, RUN.combo);
  popText(RUN.combo >= 3 ? (ZH() ? `连对${RUN.combo}题！` : `${RUN.combo} in a row!`) : pick(ZH() ? PRAISE_ZH : PRAISE), RUN.type === 'tile' ? 100 : 500);
  const boss = stage.querySelector('#boss'); if (boss){ boss.classList.add('hit'); }
  setTimeout(nextQ, fillBlank(RUN.q) ? 1700 : 700);
}
/* show the right answer inside the sentence, in green, so the child can read it in full */
function fillBlank(q){
  const card = stage.querySelector('#lv .qcard'); if (!q || !card) return false;
  const b = card.querySelector('.blank'); if (!b) return false;
  const v = q.fill != null ? q.fill : q.opts && q.opts[q.a] ? q.opts[q.a] : q.fr ? frac(...String(q.a).split('/')) : q.a;
  b.innerHTML = v; b.classList.add('filled'); b.classList.remove('bxs'); fill(b);
  const py = card.querySelector('.py'); if (py && q.fillPy) py.innerHTML = py.innerHTML.replace('___', `<span class="fillpy">${q.fillPy}</span>`);
  return true;
}
function wrong(){
  RUN.mistakes++; RUN.qWrong++; RUN.combo = 0; renderTop();
  /* never give the answer away: after two tries, a free hint appears to help them work it out */
  if (RUN.qWrong >= 2 && RUN.type !== 'tile') setTimeout(() => { if (RUN && !RUN.busy) showHint(true); }, 450);
  else popText(ZH() ? '再试一次！' : 'Try again!', 500);
}
const ZH = () => RUN && RUN.planet === 'chinese';
ACT.gotit = () => { closeModal(); nextQ(); };
function nextQ(){
  RUN.i++; RUN.busy = false; RUN.v = ''; RUN.qWrong = 0; RUN.hintStep = 0; stage.querySelectorAll('.hint').forEach(x => x.remove());
  if (RUN.i >= RUN.total) return finish();
  RUN.q = freshQ(); renderTop(); renderBody();
}

/* tiles */
ACT.tile = i => {
  i = +i; const b = RUN.board, t = b.tiles[i]; if (t.gone || RUN.busy) return;
  const el = stage.querySelector('#t' + i);
  stage.querySelectorAll('.tl.glow').forEach(x => x.classList.remove('glow'));
  if (RUN.sel === null){ RUN.sel = i; el.classList.add('sel'); return; }
  if (RUN.sel === i){ RUN.sel = null; el.classList.remove('sel'); return; }
  const j = RUN.sel, other = stage.querySelector('#t' + j); RUN.sel = null; other.classList.remove('sel');
  if (b.match(t, b.tiles[j])){
    t.gone = b.tiles[j].gone = true; el.classList.add('gone'); other.classList.add('gone'); RUN.left -= 2; RUN.i++; RUN.correct++; RUN.combo++; RUN.bestCombo = Math.max(RUN.bestCombo, RUN.combo);
    popText(RUN.combo >= 3 ? `${RUN.combo} in a row!` : pick(PRAISE), 90); renderTop();
    const cnt = stage.querySelector('.qcard div:last-child'); if (cnt) cnt.textContent = `${RUN.total - RUN.left / 2} of ${RUN.total} pairs`;
    if (!RUN.left){ RUN.busy = true; setTimeout(finish, 800); }
  } else {
    [el, other].forEach(x => { x.classList.remove('bad'); void x.offsetWidth; x.classList.add('bad'); });
    RUN.mistakes++; RUN.combo = 0; renderTop();
  }
};

/* tile hint text: how to find the partner of the glowing tile */
function tileTip(b, t){
  if (b.tip) return b.tip(t);
  const T = b.T, v = t.v, lab = String(t.label).replace(/<[^>]+>/g, '');
  if (T === 10) return `Find the partner of the glowing ${v}. Show ${v} fingers. How many more fingers make 10?`;
  if (T === 20) return v < 10 ? `Find the partner of the glowing ${v}. First make 10: ${v} + ? = 10. Then add 10 more.` : v === 10 ? 'Find the partner of the glowing 10. 10 and what make 20?' : `Find the partner of the glowing ${v}. ${v} is 10 and ${v - 10}. What makes 10 with ${v - 10}?`;
  if (T === 100) return v % 10 === 0 ? `Find the partner of the glowing ${v}. That is ${v / 10} ten${v === 10 ? "" : "s"}. How many more tens make 10 tens?` : `Find the partner of the glowing ${v}. The ones must make 10: ${v % 10} + ? = 10. Then the tens must make 9 tens.`;
  if (T === 1000) return v % 100 === 0 ? `Find the partner of the glowing ${v}. That is ${v / 100} hundred${v === 100 ? "" : "s"}. How many more hundreds make 10 hundreds?` : `Find the partner of the glowing ${v}. ${v % 100} + ? = 100. Then the hundreds must make 9 hundreds.`;
  if (lab.includes('×')) return `Find the answer to the glowing ${lab}. Count in ${lab.split('×')[1].trim()}s, ${lab.split('×')[0].trim()} times.`;
  if (/class="fr"|fbar/.test(t.label)) return 'Look at the glowing tile. The bottom number is how many equal parts. The top number is how many are coloured.';
  if (/^\d+$/.test(lab)) return `Find the picture that goes with the glowing ${lab}. Count the things one by one.`;
  return 'Find the partner of the glowing tile.';
}
/* hints: 3 presses per level, never automatic */
ACT.hint = () => {
  if (!RUN || RUN.busy) return;
  if (!RUN.hints) return toast(ZH() ? '这一关的提示用完了。你可以的！' : 'There are no hints left for this level. You can do it!');
  RUN.hints--; renderTop(); showHint(false);
};
function showHint(free){
  stage.querySelectorAll('.hint').forEach(x => x.remove());
  let txt;
  if (RUN.type === 'tile'){
    const b = RUN.board; const live = b.tiles.map((t, i) => [t, i]).filter(([t]) => !t.gone);
    let pair = null; for (const [a, i] of live){ for (const [c, j] of live){ if (i < j && b.match(a, c)){ pair = [i, j]; break; } } if (pair) break; }
    // light up ONE tile only and teach how to find its partner (never show the pair)
    let one = null; for (const [a, i] of live){ if (live.some(([c, j]) => j !== i && b.match(a, c))){ const sc = x => /×|class="fr"/.test(x.label) ? 2 : x.pic || /fbar/.test(x.label) ? 0 : 1; if (!one || sc(a) > sc(one[0])) one = [a, i]; } }
    if (one){ stage.querySelector('#t' + one[1]).classList.add('glow'); txt = tileTip(b, one[0]); } else txt = 'Look carefully at every tile.';
  } else {
    const q = RUN.q; txt = q.h[Math.min(RUN.hintStep, q.h.length - 1)];
    if (RUN.hintStep >= 1 && !usePad() && !q.kind){ // also take away a wrong rocket
      const wrongs = q.ch.map((c, i) => [c, i]).filter(([c, i]) => String(c) !== String(q.a) && stage.querySelector('#r' + i) && !stage.querySelector('#r' + i).classList.contains('dim'));
      if (wrongs.length > 1) stage.querySelector('#r' + pick(wrongs)[1]).classList.add('dim');
    }
    RUN.hintStep++;
  }
  if (free) txt = `<b style="color:#ff4f9a">${ZH() ? '我们看看提示吧！' : "Let's use a hint!"}</b> ` + txt;
  const wk = RUN.type !== 'tile' && !!stage.querySelector('#wk');
  const d = document.createElement('div'); d.className = 'hint' + (RUN.type === 'tile' ? ' side' : '') + (wk ? ' onwork' : ''); d.style.top = (RUN.type === 'tile' ? 518 : wk ? (RUN.type === 'boss' ? 196 : 124) : usePad() ? 510 : 512) + 'px';
  d.innerHTML = `${isprite('bulb', 4)}<div>${txt}</div>${wk ? '<b class="hx">✕</b>' : ''}`; if (wk) d.addEventListener('click', () => d.remove()); stage.querySelector('.scr').appendChild(d);
}

/* leaving */
ACT.quit = () => {
  if (RUN.type === 'endless') return finish();
  modal(ZH() ? `<div style="display:flex;flex-direction:column;align-items:center;gap:16px">要离开这一关吗？<div style="font-size:17px;font-weight:500">这一关的星星不会保存。</div><div style="display:flex;gap:14px"><div class="btn green" data-act="close">继续玩</div><div class="btn grey" data-act="leave">离开</div></div></div>` : `<div style="display:flex;flex-direction:column;align-items:center;gap:16px">Leave this level?<div style="font-size:17px;font-weight:500">Your stars for it won't be saved.</div><div style="display:flex;gap:14px"><div class="btn green" data-act="close">Keep playing</div><div class="btn grey" data-act="leave">Leave</div></div></div>`);
};
ACT.leave = () => { const p = me(); p.tries[RUN.id] = (p.tries[RUN.id] || 0) + 1; save(); closeModal(); RUN = null; mapScreen(true); };

/* results */
function finish(){
  const p = me(); const id = RUN.id; const zhp = ZH(); let st, coins, title, extra = '';
  if (RUN.type === 'endless'){
    st = RUN.correct >= 30 ? 3 : RUN.correct >= 15 ? 2 : RUN.correct >= 5 ? 1 : 0;
    coins = Math.floor(RUN.correct / 5) * 2; const best = p.best.endless || 0; if (RUN.correct > best) p.best.endless = RUN.correct;
    title = 'ENDLESS RUN'; extra = `You got ${RUN.correct} right! Best ever: ${Math.max(best, RUN.correct)}. Most in a row: ${RUN.bestCombo}.`;
  } else {
    const m = RUN.mistakes, boss = RUN.type === 'boss';
    st = boss ? (m <= 2 ? 3 : m <= 5 ? 2 : 1) : (m <= 1 ? 3 : m <= 3 ? 2 : 1);
    const prev = starsOf(p, RUN.planet, id);
    if (!prev) coins = boss ? 50 : [5, 10, 15][st - 1]; else if (st > prev) coins = (st - prev) * 5; else coins = 2;
    p.stars[RUN.planet] = p.stars[RUN.planet] || {}; p.stars[RUN.planet][id] = Math.max(prev, st); delete p.tries[id];
    if (boss && !prev){ p.stickers.push('boss-' + id); extra = 'You beat Grumble! You won a boss sticker.'; }
    title = boss ? 'BOSS BEATEN!' : 'LEVEL CLEARED!';
    if (!extra) extra = RUN.bestCombo >= 3 ? `You got ${RUN.bestCombo} in a row!` : m === 0 ? 'No mistakes at all!' : "Let's keep going!";
    if (zhp){ title = boss ? '挑战成功！' : '过关了！'; extra = boss && !prev ? '你打败了大怪兽！得到一张贴纸。' : RUN.bestCombo >= 3 ? `你连对了 ${RUN.bestCombo} 题！` : m === 0 ? '全部答对了！真棒！' : '继续加油！'; }
  }
  addCoins(p, coins); save();
  const ids = pagesFor(p).flat(); const nx = id === 'endless' ? null : ids[ids.indexOf(id) + 1];
  show('result', `
   <div class="center ${zhp ? '' : 'title'}" style="top:70px;font-size:${zhp ? 44 : 30}px;font-weight:700${zhp ? ';text-shadow:3px 3px 0 #ff2fa0' : ''}">${title}</div>
   <div style="position:absolute;left:0;right:0;top:140px;display:flex;justify-content:center;gap:26px;align-items:flex-end">
     ${[1, 2, 3].map(k => `<div style="${k === 2 ? 'transform:translateY(-24px)' : ''}">${sprite('star', 11, k <= st ? {} : {y: '#4a4470'})}</div>`).join('')}</div>
   <div class="center" style="top:300px;display:flex;justify-content:center;align-items:center;gap:12px;font-family:Pix;font-size:26px">${coinS(5)}+${coins}</div>
   <div class="center" style="top:370px;font-weight:700;font-size:22px">${extra}</div>
   <div style="position:absolute;left:0;right:0;top:440px;display:flex;justify-content:center;gap:18px">
     <div class="btn blue" data-act="map">${zhp ? '地图' : 'Map'}</div>
     <div class="btn purple" data-act="lvl:${id}">${zhp ? '再玩一次' : 'Play again'}</div>
     ${nx ? `<div class="btn gold" data-act="lvl:${nx}">${zhp ? '下一关 ›' : 'Next level ›'}</div>` : ''}</div>
   <div style="position:absolute;left:110px;top:200px">${avatarSvg(p.look, 5)}</div><div style="position:absolute;right:120px;top:270px">${petSvg(p.look.pet, 4)}</div>`, 40 + st);
  RUN = null;
}
