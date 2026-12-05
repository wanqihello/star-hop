"use strict";
/* Star Hop's own little space tune, played with the Web Audio API (no music files, so it also works offline).
   It plays on the Star Port home screen. The music button turns all sound on or off and is remembered on this device. */
const SOUND = {on: localStorage.getItem('starhop-sound') !== 'off', ctx: null, master: null, playing: false, timer: null, next: 0, step: 0};
const NOTE = n => { if (!n) return 0; const m = n.match(/^([A-G])(#?)(\d)$/); const i = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}[m[1]] + (m[2] ? 1 : 0); return 440 * Math.pow(2, (i + (+m[3] - 4) * 12 - 9) / 12); };
/* 8 bars of eighth notes (8 per bar). '-' holds the previous note. */
const TUNE = ('E5 G5 C6 G5 A5 G5 E5 D5 | C5 E5 G5 E5 F5 E5 D5 - | D5 F5 A5 F5 G5 F5 D5 B4 | C5 E5 G5 C6 B5 G5 C6 - | ' +
  'E5 G5 C6 G5 A5 C6 A5 G5 | F5 A5 C6 A5 G5 E5 C5 - | D5 E5 F5 G5 A5 B5 C6 D6 | C6 G5 E5 G5 C6 - - -').replace(/\|/g, '').trim().split(/\s+/);
const BASS = ['C3', 'A2', 'D3', 'G2', 'C3', 'F2', 'G2', 'C3'];
const CHORD = [['C4', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['D4', 'F4', 'A4'], ['G3', 'B3', 'D4'], ['C4', 'E4', 'G4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4'], ['C4', 'E4', 'G4']];
const BEAT = 60 / 116 / 2; /* one eighth note */
function audioCtx(){
  if (!SOUND.ctx){ const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; SOUND.ctx = new AC(); }
  if (SOUND.ctx.state === 'suspended') SOUND.ctx.resume(); return SOUND.ctx;
}
function tone(f, t, dur, type, vol){ const c = SOUND.ctx; const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  o.connect(g); g.connect(SOUND.master); o.start(t); o.stop(t + dur + .02); }
function schedule(){
  const c = SOUND.ctx; while (SOUND.next < c.currentTime + .25){
    const i = SOUND.step % TUNE.length, bar = Math.floor(i / 8), t = SOUND.next;
    const n = TUNE[i]; if (n !== '-'){ let len = 1; while (TUNE[(i + len) % TUNE.length] === '-' && len < 4) len++; tone(NOTE(n), t, BEAT * len * .95, 'square', .045); }
    if (i % 4 === 0) tone(NOTE(BASS[bar]), t, BEAT * 3.6, 'triangle', .16);
    if (i % 2 === 1) tone(NOTE(CHORD[bar][(i >> 1) % 3]), t, BEAT * .8, 'triangle', .035);
    SOUND.next += BEAT; SOUND.step++;
  }
}
function musicStart(){ if (!SOUND.on || SOUND.playing) return; const c = audioCtx(); if (!c) return;
  SOUND.master = c.createGain(); SOUND.master.gain.value = .5; SOUND.master.connect(c.destination);
  SOUND.playing = true; SOUND.next = c.currentTime + .1; SOUND.step = 0; schedule(); SOUND.timer = setInterval(schedule, 90); }
function musicStop(){ if (!SOUND.playing) return; SOUND.playing = false; clearInterval(SOUND.timer);
  const c = SOUND.ctx, m = SOUND.master; m.gain.cancelScheduledValues(c.currentTime); m.gain.setValueAtTime(m.gain.value, c.currentTime); m.gain.linearRampToValueAtTime(0, c.currentTime + .2); setTimeout(() => m.disconnect(), 300); }
const MUSIC_SCREENS = ['home'];
function onScreen(name){ if (MUSIC_SCREENS.includes(name)) musicStart(); else musicStop(); }
/* iPad and iPhone only allow sound after a tap, so start on the first tap. */
document.addEventListener('pointerdown', () => { if (SOUND.on && MUSIC_SCREENS.includes(SCREEN)) { audioCtx(); musicStart(); } }, {passive: true});
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') musicStop(); else if (MUSIC_SCREENS.includes(SCREEN)) musicStart(); });
ACT.sound = () => { SOUND.on = !SOUND.on; localStorage.setItem('starhop-sound', SOUND.on ? 'on' : 'off'); if (SOUND.on){ audioCtx(); onScreen(SCREEN); } else musicStop();
  stage.querySelectorAll('[data-act="sound"]').forEach(el => el.outerHTML = soundBtn()); toast(SOUND.on ? 'Music on' : 'Music off', 1000); };
const soundBtn = () => `<div class="round ${SOUND.on ? 'blue' : ''}" data-act="sound" style="width:46px;height:46px;${SOUND.on ? '' : 'background:#6b6790'}" title="Music">${isprite('note', 3)}${SOUND.on ? '' : '<i class="mute"></i>'}</div>`;
