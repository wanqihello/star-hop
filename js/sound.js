"use strict";
/* Star Hop's own little space tune, played with the Web Audio API (no music files, so it also works offline).
   It plays on the Star Port home screen. The music button turns all sound on or off and is remembered on this device. */
const SOUND = {on: localStorage.getItem('starhop-sound') !== 'off', ctx: null, master: null, playing: false, timer: null, next: 0, step: 0};
const NOTE = n => { if (!n) return 0; const m = n.match(/^([A-G])(#?)(\d)$/); const i = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}[m[1]] + (m[2] ? 1 : 0); return 440 * Math.pow(2, (i + (+m[3] - 4) * 12 - 9) / 12); };
/* Star Hop's own bouncy adventure tune: a hoppy, syncopated melody over a soft bass, with no drum beat.
   16 bars (two parts) of eighth notes (8 per bar). '-' holds the previous note, '.' is a rest. */
const TUNE = ('C5 . E5 G5 . E5 G5 - | A5 . G5 E5 . C5 D5 - | E5 . E5 F5 G5 . A5 . | G5 - - . E5 . D5 . | ' +
  'F5 . A5 C6 . A5 C6 - | D6 . C6 A5 . F5 G5 - | E5 G5 C6 . B5 . G5 . | C6 - - - . . . . | ' +
  'A5 - G5 - F5 - E5 - | D5 E5 F5 . A5 - - . | G5 - F5 - E5 - D5 - | C5 D5 E5 . G5 - - . | ' +
  'A5 . C6 . B5 . A5 . | G5 . E5 . C5 - D5 - | E5 F5 G5 A5 B5 . D6 . | C6 - - - . . . .').replace(/\|/g, '').trim().split(/\s+/);
const BASS = [['C3', 'G2'], ['A2', 'E3'], ['C3', 'G2'], ['G2', 'D3'], ['F2', 'C3'], ['D3', 'A2'], ['C3', 'G2'], ['C3', 'C3'],
  ['F2', 'C3'], ['D3', 'A2'], ['G2', 'D3'], ['C3', 'G2'], ['A2', 'E3'], ['E3', 'G2'], ['G2', 'D3'], ['C3', 'C3']];
const CHORD = [['E4', 'G4', 'C5'], ['E4', 'A4', 'C5'], ['E4', 'G4', 'C5'], ['D4', 'G4', 'B4'], ['F4', 'A4', 'C5'], ['F4', 'A4', 'D5'], ['E4', 'G4', 'C5'], ['E4', 'G4', 'C5'],
  ['F4', 'A4', 'C5'], ['F4', 'A4', 'D5'], ['D4', 'G4', 'B4'], ['E4', 'G4', 'C5'], ['E4', 'A4', 'C5'], ['E4', 'G4', 'C5'], ['D4', 'G4', 'B4'], ['E4', 'G4', 'C5']];
const BEAT = 60 / 138 / 2; /* one eighth note: lively */
function audioCtx(){
  /* iPhone and iPad: play through the speaker even when the ring/silent switch is on silent */
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch (e) {}
  if (!SOUND.ctx){ const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; SOUND.ctx = new AC(); }
  if (SOUND.ctx.state !== 'running') SOUND.ctx.resume().catch(() => {}); return SOUND.ctx;
}
/* Safari pauses sound after a phone call, switching apps or locking the screen ("interrupted").
   Every tap wakes it up again, and if the music should be playing but the clock is stuck, it restarts. */
function soundWake(){ if (!SOUND.on) return; const c = audioCtx(); if (!c) return;
  if (SOUND.ctx.state !== 'running'){ SOUND.ctx.resume().then(() => { if (MUSIC_SCREENS.includes(SCREEN)){ SOUND.playing && musicStop(true); musicStart(); } }).catch(() => {}); }
  else if (MUSIC_SCREENS.includes(SCREEN) && !SOUND.playing) musicStart(); }
['touchend', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, soundWake, {passive: true}));
function tone(f, t, dur, type, vol, out){ const c = SOUND.ctx; const g = c.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
  const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + dur + .05);
  g.connect(out || SOUND.master); }
function tick(t){ const c = SOUND.ctx; if (!SOUND.noise){ const b = c.createBuffer(1, c.sampleRate * .05, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; SOUND.noise = b; }
  const n = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain(); n.buffer = SOUND.noise; hp.type = 'highpass'; hp.frequency.value = 7000;
  g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0005, t + .04); n.connect(hp); hp.connect(g); g.connect(SOUND.master); n.start(t); n.stop(t + .05); }
function schedule(){
  const c = SOUND.ctx; while (SOUND.next < c.currentTime + .25){
    const i = SOUND.step % TUNE.length, bar = Math.floor(i / 8), t = SOUND.next;
    const n = TUNE[i]; if (n !== '-' && n !== '.'){ let len = 1; while (TUNE[(i + len) % TUNE.length] === '-' && len < 4) len++; tone(NOTE(n), t, BEAT * len * .75, 'square', .05, SOUND.lead); tone(NOTE(n) * 2, t, BEAT * .5, 'triangle', .02); }
    if (i % 4 === 0) tone(NOTE(BASS[bar][(i % 8) / 4]), t, BEAT * 3, 'sine', .16);
    if (i % 8 === 0) CHORD[bar].forEach((x, k) => tone(NOTE(x), t + k * .03, BEAT * 6, 'triangle', .02));
    SOUND.next += BEAT; SOUND.step++;
  }
}
function musicStart(){ if (!SOUND.on || SOUND.playing) return; const c = audioCtx(); if (!c) return;
  SOUND.master = c.createGain(); SOUND.master.gain.value = .5; SOUND.master.connect(c.destination);
  /* the lead goes through a soft filter so it is bright but not buzzy */
  SOUND.lead = c.createBiquadFilter(); SOUND.lead.type = 'lowpass'; SOUND.lead.frequency.value = 2400; SOUND.lead.connect(SOUND.master);
  SOUND.playing = true; SOUND.next = c.currentTime + .1; SOUND.step = 0; schedule(); SOUND.timer = setInterval(schedule, 80); }
function musicStop(){ if (!SOUND.playing) return; SOUND.playing = false; clearInterval(SOUND.timer);
  const c = SOUND.ctx, m = SOUND.master, l = SOUND.lead; m.gain.cancelScheduledValues(c.currentTime); m.gain.setValueAtTime(m.gain.value, c.currentTime); m.gain.linearRampToValueAtTime(0, c.currentTime + .2);
  setTimeout(() => { m.disconnect(); l.disconnect(); }, 400); }
/* Little tap sounds for buttons. They follow the same on/off button as the music. */
const SFX = {
  tap: [['G5', 0, .12], ['C6', .05, .18]],
  open: [['C5', 0, .15], ['E5', .06, .15], ['G5', .12, .25]],
  back: [['G5', 0, .12], ['C5', .07, .2]],
  buy: [['C6', 0, .12], ['E6', .07, .12], ['G6', .14, .3]],
};
function sfx(name){ if (!SOUND.on) return; const c = audioCtx(); if (!c) return;
  if (!SOUND.fx){ SOUND.fx = c.createGain(); SOUND.fx.gain.value = .5; SOUND.fx.connect(c.destination); }
  const t = c.currentTime + .01; (SFX[name] || SFX.tap).forEach(([n, at, d]) => tone(NOTE(n), t + at, d, 'triangle', .2, SOUND.fx)); }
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
