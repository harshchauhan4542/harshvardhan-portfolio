// Background music and sound effects.
// Music: a looping track from public/audio. Effects: small tones made with
// the Web Audio API. Everything stays silent until the visitor turns sound on.

// Swap this path to change the background music.
export const MUSIC_SRC = '/audio/background-music.mp3';
const MUSIC_VOLUME = 0.45;

let ac = null;
let fxGain = null;
let echo = null;
let musicEl = null;
let musicGain = null;
let on = false;

function setup() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ac = new AC();

  // effects bus with a soft echo
  fxGain = ac.createGain();
  fxGain.gain.value = 1;
  fxGain.connect(ac.destination);
  echo = ac.createDelay();
  echo.delayTime.value = 0.42;
  const fb = ac.createGain();
  fb.gain.value = 0.38;
  echo.connect(fb); fb.connect(echo); echo.connect(fxGain);

  // music, routed through a gain node so it can fade on every browser
  musicEl = new Audio(MUSIC_SRC);
  musicEl.loop = true;
  musicEl.preload = 'none';
  musicGain = ac.createGain();
  musicGain.gain.value = 0;
  ac.createMediaElementSource(musicEl).connect(musicGain);
  musicGain.connect(ac.destination);

  // pause while the tab is hidden, pick up again when it comes back
  document.addEventListener('visibilitychange', () => {
    if (!on) return;
    if (document.hidden) musicEl.pause();
    else musicEl.play().catch(() => {});
  });
  return true;
}

function fadeMusic(to, seconds) {
  const now = ac.currentTime;
  musicGain.gain.cancelScheduledValues(now);
  musicGain.gain.setValueAtTime(musicGain.gain.value, now);
  musicGain.gain.linearRampToValueAtTime(to, now + seconds);
}

export const isSoundOn = () => on;

export function setSound(enable) {
  if (!ac && !setup()) return false;
  on = enable;
  if (on) {
    ac.resume();
    musicEl.play().catch(() => {});
    fadeMusic(MUSIC_VOLUME, 2.5);
  } else {
    fadeMusic(0, 0.8);
    const el = musicEl;
    setTimeout(() => { if (!on) el.pause(); }, 850);
  }
  return on;
}

function tone(f, t0, dur, vol, wave = 'triangle') {
  const now = ac.currentTime;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = wave; o.frequency.value = f;
  g.gain.setValueAtTime(0, now + t0);
  g.gain.linearRampToValueAtTime(vol, now + t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, now + t0 + dur);
  o.connect(g); g.connect(fxGain); g.connect(echo);
  o.start(now + t0); o.stop(now + t0 + dur + 0.05);
}

export function sfx(type) {
  if (!on || !ac) return;
  const now = ac.currentTime;
  if (type === 'tick') tone(1800 + Math.random() * 400, 0, 0.05, 0.008, 'sine');
  if (type === 'chime') {
    const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    tone(notes[Math.floor(Math.random() * notes.length)], 0, 2.6, 0.05);
  }
  if (type === 'collect') { tone(880, 0, 0.6, 0.05); tone(1318.5, 0.09, 0.9, 0.05); tone(1760, 0.18, 1.2, 0.03); }
  if (type === 'achieve') { tone(523.25, 0, 1.2, 0.05); tone(659.25, 0.12, 1.2, 0.05); tone(783.99, 0.24, 1.6, 0.05); tone(1046.5, 0.36, 2.2, 0.04); }
  if (type === 'map') {
    const len = 0.5;
    const buf = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const n = ac.createBufferSource();
    const bp = ac.createBiquadFilter();
    const g = ac.createGain();
    n.buffer = buf; bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(400, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + len);
    g.gain.value = 0.05;
    n.connect(bp); bp.connect(g); g.connect(fxGain); n.start(now);
  }
}
