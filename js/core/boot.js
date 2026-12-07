/**
 * boot.js — a short "booting HamzaOS" splash, shown once per browser
 * session. Click or press any key to skip. Skipped entirely for visitors
 * who prefer reduced motion.
 */
import { icon } from './icons.js';

const SESSION_KEY = 'hamzaos:booted';
const DURATION_MS = 1400;
const MESSAGES = ['loading desktop…', 'mounting projects…', 'starting terminal…'];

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
    <div class="boot__logo">${icon('logo')}</div>
    <p class="boot__name">HamzaOS</p>
    <div class="boot__bar"><span></span></div>
    <p class="boot__message">${MESSAGES[0]}</p>
    <p class="boot__hint">click to skip</p>`;
  document.body.append(overlay);

  const message = overlay.querySelector('.boot__message');
  let step = 0;
  const ticker = setInterval(() => {
    step = Math.min(step + 1, MESSAGES.length - 1);
    message.textContent = MESSAGES[step];
  }, DURATION_MS / MESSAGES.length);

  return new Promise((resolve) => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearInterval(ticker);
      overlay.classList.add('is-done');
      setTimeout(() => overlay.remove(), 400);
      window.removeEventListener('keydown', finish);
      resolve();
    };
    overlay.addEventListener('click', finish);
    window.addEventListener('keydown', finish);
    setTimeout(finish, DURATION_MS);
  });
}
