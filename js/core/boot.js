/**
 * boot.js — a short start-up screen shown once per browser session:
 * a "power-on self test" log types out, then the desktop appears.
 * Click or press any key to skip. Skipped for reduced-motion visitors.
 */
import { icon } from './icons.js';
import { play } from './sound.js';

const SESSION_KEY = 'hamzaos:booted';
const DURATION_MS = 1600;
const LOG = [
  ['Memory check', 'OK'],
  ['Loading desktop', 'OK'],
  ['Mounting /projects', '3 items'],
  ['Starting terminal', 'OK'],
  ['Achievements', 'ready'],
];

function alreadyBooted() {
  try {
    if (sessionStorage.getItem(SESSION_KEY)) return true;
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    return true; // storage blocked: don't show the splash on every page
  }
  return false;
}

export function runBootSequence() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || alreadyBooted()) return Promise.resolve();

  const overlay = document.createElement('div');
  overlay.className = 'boot';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = `
    <div class="boot__inner">
      <div class="boot__brand">${icon('logo')}<p class="boot__name">HamzaOS</p></div>
      <div class="boot__log" data-boot-log></div>
      <div class="boot__rule"><span></span></div>
    </div>
    <p class="boot__hint">Click to skip</p>`;
  document.body.append(overlay);

  const log = overlay.querySelector('[data-boot-log]');
  const step = (DURATION_MS - 300) / LOG.length;
  const timers = LOG.map(([label, result], i) =>
    setTimeout(() => {
      log.insertAdjacentHTML('beforeend', `<span>${label} <b>${result}</b></span>`);
      play('tick');
    }, i * step),
  );

  return new Promise((resolve) => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout);
      overlay.classList.add('is-done');
      play('boot');
      setTimeout(() => overlay.remove(), 450);
      window.removeEventListener('keydown', finish);
      resolve();
    };
    overlay.addEventListener('click', finish);
    window.addEventListener('keydown', finish);
    setTimeout(finish, DURATION_MS);
  });
}
