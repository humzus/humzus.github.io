/**
 * about.js — entry point for about.html.
 * Fills the About_Me.txt window (tabs: Bio, Education, Skills
 * and More) from the profile data.
 */
import { startOS } from '../main.js';
import { renderAboutPanel } from '../components/about-panel.js';
import { emit } from '../core/events.js';

const { first, ids } = renderAboutPanel(document.querySelector('[data-about-panel]'));

// Once achievements are listening, count the first tab as read.
startOS('about').then(() => emit('about:tab', { id: first, ids, initial: true }));
