/**
 * main.js — boots HamzaOS on any page.
 * Each page script (js/pages/*.js) renders its own content first and then
 * calls startOS() to add the shared shell and behaviour.
 */
import { renderShell } from './components/shell.js';
import { hydrateIcons } from './core/icons.js';
import { initClock } from './core/clock.js';
import { initSound } from './core/sound.js';
import { initThemeHint } from './core/theme.js';
import { initWindows } from './core/windows.js';
import { runBootSequence } from './core/boot.js';
import { initAchievements } from './core/achievements.js';
import { initTour } from './components/tour.js';
import { tourSteps } from './components/tour-steps.js';

export async function startOS(page) {
  renderShell(page);
  initSound();
  initThemeHint();
  hydrateIcons();
  initClock();
  initWindows();
  await runBootSequence();
  initAchievements(page);
  initTour(page, tourSteps);
}
