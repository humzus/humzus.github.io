/**
 * main.js — boots HamzaOS on any page.
 * Each page script (js/pages/*.js) renders its own content first and then
 * calls startOS() to add the shared shell and behaviour.
 */
import { renderShell } from './components/shell.js';
import { hydrateIcons } from './core/icons.js';
import { initClock } from './core/clock.js';
import { initWindows } from './core/windows.js';

export async function startOS(page) {
  renderShell(page);
  hydrateIcons();
  initClock();
  initWindows();
}
