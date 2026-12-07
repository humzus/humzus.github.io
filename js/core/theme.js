/**
 * theme.js — the secret Arcade theme, switched on and off with the
 * Konami code (see achievements.js). The colours live in base.css under
 * :root[data-theme="arcade"]; each HTML page applies a saved theme in
 * a one-line script in <head> so there is no flash on load.
 */
import { emit, on } from './events.js';
import { play } from './sound.js';

const STORAGE_KEY = 'hamzaos:theme';

export const isArcade = () => document.documentElement.dataset.theme === 'arcade';

/** Switches Arcade mode on or off and returns the new state. */
export function toggleArcade() {
  const on = !isArcade();
  if (on) document.documentElement.dataset.theme = 'arcade';
  else delete document.documentElement.dataset.theme;

  try {
    if (on) localStorage.setItem(STORAGE_KEY, 'arcade');
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }

  play(on ? 'arcade' : 'close');
  emit('theme:change', { arcade: on });
  return on;
}

/* A small notice that stays on screen while Arcade mode is on, so
   visitors always know how to get back to the normal theme. */
export function initThemeHint() {
  const hint = document.createElement('div');
  hint.className = 'arcade-hint';
  hint.setAttribute('role', 'status');
  hint.innerHTML = `
    <span class="arcade-hint__text">Arcade mode is on: type <kbd>↑↑↓↓←→←→BA</kbd> again or</span>
    <button class="arcade-hint__btn" type="button">Switch back</button>`;
  hint.querySelector('button').addEventListener('click', toggleArcade);
  // It sits in the menu bar, before the Tour button.
  const status = document.querySelector('.menubar__status');
  if (status) status.prepend(hint);
  else document.body.append(hint);

  const sync = () => (hint.hidden = !isArcade());
  sync();
  on('theme:change', sync);
}
