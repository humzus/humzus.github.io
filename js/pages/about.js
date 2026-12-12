/**
 * about.js — entry point for about.html.
 * Two windows show the same profile (js/data/profile.js):
 *   Build_Me.exe  the game, open by default: build a PC, part by part
 *   About_Me.txt  the plain reading view, in tabs (starts closed)
 */
import { startOS } from '../main.js';
import { renderBuild } from '../components/pc-build.js';
import { renderAboutPanel } from '../components/about-panel.js';
import { emit, on } from '../core/events.js';

renderBuild(document.querySelector('[data-build]'));
const { first, ids } = renderAboutPanel(document.querySelector('[data-about-panel]'));

// About_Me.txt starts closed. The first time it opens, its first tab
// counts as read (achievements are listening by then).
startOS('about').then(() => {
  let counted = false;
  on('window:open', ({ id }) => {
    if (id !== 'win-about' || counted) return;
    counted = true;
    emit('about:tab', { id: first, ids, initial: true });
  });
});
