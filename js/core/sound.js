/**
 * sound.js — small synthesized sound effects (Web Audio API, no files).
 *
 * play('open') etc. can be called from any module. Sounds are quiet,
 * can be muted with the speaker button in the menu bar (remembered in
 * localStorage), and only play after the visitor has interacted with
 * the page, as browsers require.
 */
import { icon } from './icons.js';

const STORAGE_KEY = 'hamzaos:sound';
const MASTER_VOLUME = 0.32;

let ctx = null;
let master = null;
let noiseBuffer = null;
let enabled = readSetting();

function readSetting() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

function hasUserActivation() {
  return navigator.userActivation ? navigator.userActivation.hasBeenActive : true;
}

function audio() {
  if (!ctx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = MASTER_VOLUME;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/* ---------- Building blocks ---------- */
function tone({ freq, to, type = 'sine', start = 0, dur = 0.1, gain = 0.1, attack = 0.004 }) {
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ start = 0, dur = 0.02, gain = 0.1, freq = 3000, q = 1.2 }) {
  if (!noiseBuffer) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }
  const t0 = ctx.currentTime + start;
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();
  src.buffer = noiseBuffer;
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  env.gain.setValueAtTime(gain, t0);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(env).connect(master);
  src.start(t0);
  src.stop(t0 + dur + 0.02);
}

const arpeggio = (notes, { gap = 0.07, dur = 0.3, gain = 0.06, type = 'triangle' } = {}) =>
  notes.forEach((freq, i) => tone({ freq, start: i * gap, dur, gain, type }));

/* ---------- The sounds ---------- */
const SOUNDS = {
  click: () => noise({ dur: 0.025, gain: 0.12, freq: 2200, q: 2 }),
  tick: () => noise({ dur: 0.012, gain: 0.08, freq: 5200 }),
  open: () => {
    tone({ freq: 520, to: 780, dur: 0.14, gain: 0.07 });
    tone({ freq: 1040, start: 0.05, dur: 0.12, gain: 0.025 });
  },
  close: () => tone({ freq: 640, to: 320, dur: 0.12, gain: 0.06 }),
  minimize: () => tone({ freq: 760, to: 190, dur: 0.24, gain: 0.05, type: 'triangle' }),
  restore: () => tone({ freq: 190, to: 760, dur: 0.24, gain: 0.05, type: 'triangle' }),
  maximize: () => tone({ freq: 330, to: 660, dur: 0.16, gain: 0.05, type: 'triangle' }),
  error: () => tone({ freq: 150, dur: 0.14, gain: 0.04, type: 'square' }),
  install: () => {
    noise({ dur: 0.05, gain: 0.16, freq: 900, q: 1 });
    tone({ freq: 220, to: 330, dur: 0.08, gain: 0.04, type: 'square' });
  },
  success: () => arpeggio([660, 990], { gap: 0.06, dur: 0.18, gain: 0.05 }),
  achievement: () => arpeggio([784, 988, 1175, 1568], { gap: 0.075, dur: 0.4, gain: 0.06 }),
  tour: () => tone({ freq: 1175, dur: 0.3, gain: 0.04 }),
  boot: () => arpeggio([262, 392, 523, 784], { gap: 0.09, dur: 0.9, gain: 0.035, type: 'sine' }),
  arcade: () => arpeggio([523, 659, 784, 1046, 784, 1046, 1318], { gap: 0.06, dur: 0.09, gain: 0.035, type: 'square' }),
};

export function play(name) {
  if (!enabled || !hasUserActivation() || !SOUNDS[name]) return;
  if (!audio()) return;
  try {
    SOUNDS[name]();
  } catch {
    /* audio is decoration: never let it break the page */
  }
}

export const isSoundOn = () => enabled;

/* ---------- Menu bar toggle + generic UI clicks ---------- */
function renderToggle(button) {
  button.setAttribute('aria-pressed', String(enabled));
  button.title = enabled ? 'Sound on (click to mute)' : 'Sound off (click to unmute)';
  button.querySelector('[data-sound-icon]').innerHTML = icon(enabled ? 'volume' : 'mute');
}

export function initSound() {
  const button = document.querySelector('[data-sound-toggle]');
  if (button) {
    renderToggle(button);
    button.addEventListener('click', () => {
      enabled = !enabled;
      try {
        localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
      } catch {
        /* ignore */
      }
      renderToggle(button);
      play('click');
    });
  }

  // A soft click for ordinary buttons and links. Window controls
  // and the taskbar make their own sounds.
  document.addEventListener('click', (event) => {
    const el = event.target.closest('button, a');
    if (!el || el.matches('[data-sound-toggle], .window__btn, .taskbar__item')) return;
    play('click');
  });
}
