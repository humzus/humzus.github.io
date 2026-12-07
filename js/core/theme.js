/**
 * theme.js — the secret Arcade theme, switched on and off with the
 * Konami code (see achievements.js). The colours live in base.css under
 * :root[data-theme="arcade"]; each HTML page applies a saved theme in
 * a one-line script in <head> so there is no flash on load.
 */
import { emit } from './events.js';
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
