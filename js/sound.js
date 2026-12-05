"use strict";
/* Star Hop's own little space tune, played with the Web Audio API (no music files, so it also works offline).
   It plays on the Star Port home screen. The music button turns all sound on or off and is remembered on this device. */
const SOUND = {on: localStorage.getItem('starhop-sound') !== 'off', ctx: null, master: null, playing: false, timer: null, next: 0, step: 0};
const NOTE = n => { if (!n) return 0; const m = n.match(/^([A-G])(#?)(\d)$/); const i = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}[m[1]] + (m[2] ? 1 : 0); return 440 * Math.pow(2, (i + (+m[3] - 4) * 12 - 9) / 12); };
/* A slow, dreamy space lullaby: soft round notes like a music box, with an echo for a floating-in-space feel.
   16 bars of eighth notes (8 per bar). '-' holds the previous note, '.' is a rest. */
const TUNE = ('E5 - G5 - C6 - - - | B5 - G5 - E5 - - - | A5 - G5 - E5 - D5 - | E5 - - - . . . . | ' +
  'C5 - E5 - G5 - - - | A5 - G5 - E5 - - - | D5 - E5 - G5 - A5 - | G5 - - - . . . . | ' +
  'E5 - G5 - C6 - - - | D6 - C6 - A5 - - - | G5 - A5 - G5 - E5 - | D5 - - - . . . . | ' +
  'C5 - D5 - E5 - G5 - | A5 - - - G5 - E5 - | D5 - - - E5 - D5 - | C5 - - - . . . .').replace(/\|/g, '').trim().split(/\s+/);
const BASS = ['C3', 'E3', 'F3', 'C3', 'A2', 'F2', 'D3', 'G2', 'C3', 'F3', 'C3', 'G2', 'A2', 'F2', 'G2', 'C3'];
const CHORD = [['C4', 'E4', 'G4'], ['E4', 'G4', 'B4'], ['F4', 'A4', 'C5'], ['C4', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['D4', 'F4', 'A4'], ['G3', 'B3', 'D4'],
  ['C4', 'E4', 'G4'], ['F4', 'A4', 'D5'], ['C4', 'E4', 'G4'], ['G3', 'B3', 'D4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4'], ['C4', 'E4', 'G4']];
const BEAT = 60 / 80 / 2; /* one eighth note, slow and calm */
function audioCtx(){
  if (!SOUND.ctx){ const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; SOUND.ctx = new AC(); }
  if (SOUND.ctx.state === 'suspended') SOUND.ctx.resume(); return SOUND.ctx;
}
/* A soft bell-like note: a sine with a quiet octave shimmer, quick start and a long gentle fade. */
function tone(f, t, dur, type, vol, out){ const c = SOUND.ctx; const g = c.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + dur + .05);
  if (type === 'sine' && f > 400){ const o2 = c.createOscillator(), g2 = c.createGain(); o2.type = 'sine'; o2.frequency.value = f * 2; g2.gain.value = .18; o2.connect(g2); g2.connect(g); o2.start(t); o2.stop(t + dur + .05); }
  g.connect(out || SOUND.master); }
function schedule(){
  const c = SOUND.ctx; while (SOUND.next < c.currentTime + .3){
    const i = SOUND.step % TUNE.length, bar = Math.floor(i / 8), t = SOUND.next;
    const n = TUNE[i]; if (n !== '-' && n !== '.'){ let len = 1; while (TUNE[(i + len) % TUNE.length] === '-' && len < 6) len++; tone(NOTE(n), t, Math.max(BEAT * len * 1.4, .7), 'sine', .11); }
    if (i % 8 === 0) tone(NOTE(BASS[bar]), t, BEAT * 7.5, 'sine', .14);
    if (i % 8 === 0) CHORD[bar].forEach((x, k) => tone(NOTE(x), t + k * .05, BEAT * 7, 'triangle', .022));
    SOUND.next += BEAT; SOUND.step++;
  }
}
function musicStart(){ if (!SOUND.on || SOUND.playing) return; const c = audioCtx(); if (!c) return;
  SOUND.master = c.createGain(); SOUND.master.gain.value = .45; SOUND.master.connect(c.destination);
  /* echo, for a floaty space feel */
  const d = c.createDelay(1), fb = c.createGain(), wet = c.createGain(); d.delayTime.value = BEAT * 3; fb.gain.value = .3; wet.gain.value = .35;
  SOUND.master.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(c.destination); SOUND.echo = [d, fb, wet];
  SOUND.playing = true; SOUND.next = c.currentTime + .1; SOUND.step = 0; schedule(); SOUND.timer = setInterval(schedule, 100); }
function musicStop(){ if (!SOUND.playing) return; SOUND.playing = false; clearInterval(SOUND.timer);
  const c = SOUND.ctx, m = SOUND.master, e = SOUND.echo; m.gain.cancelScheduledValues(c.currentTime); m.gain.setValueAtTime(m.gain.value, c.currentTime); m.gain.linearRampToValueAtTime(0, c.currentTime + .3);
  setTimeout(() => { m.disconnect(); e && e.forEach(x => x.disconnect()); }, 2000); }
/* Little tap sounds for buttons. They follow the same on/off button as the music. */
const SFX = {
  tap: [['G5', 0, .12], ['C6', .05, .18]],
  open: [['C5', 0, .15], ['E5', .06, .15], ['G5', .12, .25]],
  back: [['G5', 0, .12], ['C5', .07, .2]],
  buy: [['C6', 0, .12], ['E6', .07, .12], ['G6', .14, .3]],
};
function sfx(name){ if (!SOUND.on) return; const c = audioCtx(); if (!c) return;
  if (!SOUND.fx){ SOUND.fx = c.createGain(); SOUND.fx.gain.value = .5; SOUND.fx.connect(c.destination); }
  const t = c.currentTime + .01; (SFX[name] || SFX.tap).forEach(([n, at, d]) => tone(NOTE(n), t + at, d, 'sine', .16, SOUND.fx)); }
/* Which tap sound each button makes. */
function sfxFor(act){ const a = act.split(':')[0];
  if (a === 'sound') return null;
  if (/^(home|back|close|leave|switch)$/.test(a) || a.endsWith('back')) return 'back';
  if (/buy/.test(a)) return 'buy';
  if (/^(planet|shop|diary|draw|challenge|gifts|me|parent|chgo|play|level|go|startlv|pick|grownups)/.test(a)) return 'open';
  return 'tap'; }
document.addEventListener('pointerdown', e => { const t = e.target.closest && e.target.closest('[data-act]'); if (!t) return; const n = sfxFor(t.dataset.act || ''); if (n) sfx(n); }, {passive: true});
const MUSIC_SCREENS = ['home'];
function onScreen(name){ if (MUSIC_SCREENS.includes(name)) musicStart(); else musicStop(); }
/* iPad and iPhone only allow sound after a tap, so start on the first tap. */
document.addEventListener('pointerdown', () => { if (SOUND.on && MUSIC_SCREENS.includes(SCREEN)) { audioCtx(); musicStart(); } }, {passive: true});
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') musicStop(); else if (MUSIC_SCREENS.includes(SCREEN)) musicStart(); });
ACT.sound = () => { SOUND.on = !SOUND.on; localStorage.setItem('starhop-sound', SOUND.on ? 'on' : 'off'); if (SOUND.on){ audioCtx(); onScreen(SCREEN); } else musicStop();
  stage.querySelectorAll('[data-act="sound"]').forEach(el => el.outerHTML = soundBtn()); toast(SOUND.on ? 'Sound on' : 'Sound off', 1000); };
const soundBtn = () => `<div class="round ${SOUND.on ? 'blue' : ''}" data-act="sound" style="width:46px;height:46px;${SOUND.on ? '' : 'background:#6b6790'}" title="Music">${isprite('note', 3)}${SOUND.on ? '' : '<i class="mute"></i>'}</div>`;
