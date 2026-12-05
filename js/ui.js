"use strict";
/* Screen plumbing: fixed 960 x 600 stage scaled to fit any iPad or iPhone */
const stage = document.getElementById('stage');
function fit(){ const s = Math.min(innerWidth / 960, innerHeight / 600); stage.style.transform = `translate(-50%,-50%) scale(${s})`; }
addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200)); fit();

const ACT = {};
stage.addEventListener('click', e => {
  const t = e.target.closest('[data-act]'); if (!t || !stage.contains(t)) return;
  const [a, ...args] = t.dataset.act.split(':'); if (ACT[a]) ACT[a](...args, t);
});
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault());

let PHN = 0; const PH = new Map();
function ph(fn, style = ''){ PH.set(++PHN, fn); if (PH.size > 400) PH.delete(PH.keys().next().value); return `<i class="ph" data-i="${PHN}" style="${style}"></i>`; }
function fill(root){
  root.querySelectorAll('.ph').forEach(el => { const f = PH.get(+el.dataset.i); if (!f) return el.remove(); const c = f(); c.style.cssText += ';' + (el.getAttribute('style') || ''); el.replaceWith(c); });
  drawBuildings(root);
}
let SCREEN = null;
function show(name, html, seed = 1){
  const d = document.createElement('div'); d.className = 'scr'; d.dataset.s = name; d.innerHTML = html; sky(d, seed); fill(d);
  stage.replaceChildren(d); SCREEN = name; if (typeof onScreen === 'function') onScreen(name); return d;
}
function toast(msg, ms = 2200){
  stage.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg; stage.appendChild(t); setTimeout(() => t.remove(), ms);
}
function modal(html){ const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="box">${html}</div>`; stage.appendChild(m); fill(m); return m; }
function closeModal(){ stage.querySelectorAll('.modal').forEach(m => m.remove()); }
ACT.close = closeModal;
function popText(txt, top = 240){ const p = document.createElement('div'); p.className = 'pop'; p.style.top = top + 'px'; p.innerHTML = txt; stage.appendChild(p); setTimeout(() => p.remove(), 1000); }
const coinS = px => sprite('coin', px || 3), starS = px => sprite('star', px || 3);
const ins = s => `<div class="ins">${s}</div>`; /* a short instruction above the question: smaller and in another colour */
const back = act => `<div class="round" data-act="${act}">‹</div>`;
function topbar(p, extra = ''){
  return `<div class="top"><div data-act="me">${headSvg(p.look, 52)}</div><div class="pill name">${p.name}${p.tester ? ' <span style="font-size:13px;color:#ffe66d">tester</span>' : ''}</div>${extra}<div style="flex:1"></div><div class="pill">${starS()}${totalStars(p)}</div><div class="pill">${coinS()}${p.coins}</div></div>`;
}
