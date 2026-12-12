/**
 * tour-steps.js — the steps of the guided tour (see tour.js for the
 * engine and what each property means). The tour walks through Home,
 * About and Projects, and each task step unlocks one achievement, so
 * finishing the tour unlocks all of them.
 */
import { getProgress, isUnlocked } from '../core/achievements.js';
import { openWindow, minimizeWindow, closeWindow, toggleMaximize, nudgeWindow, getWindowState } from '../core/windows.js';
import { projects } from '../data/projects.js';

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const TAB_IDS = ['bio', 'education', 'skills', 'more'];

/** Clicks one of the About_Me.txt tabs. */
const clickTab = (id) => document.getElementById(`tab-${id}`)?.click();

const isMaximized = (id) => document.getElementById(id)?.classList.contains('is-maximized');

export const tourSteps = [
  /* ---------- Home ---------- */
  {
    page: 'home',
    title: 'Welcome to HamzaOS',
    text: 'Every step unlocks an achievement. <strong>Achievements</strong> in the menu bar keeps score, and you already have one.',
    target: '[data-achievements-toggle]',
  },
  {
    page: 'home',
    achievement: 'drag',
    title: 'Move a window',
    text: 'Drag the <strong>Welcome</strong> window by its title bar.',
    mobileText: 'On a big screen, windows move by their title bar. Tap <strong>Do it for me</strong>.',
    target: '#win-welcome .window__titlebar',
    prepare: () => openWindow('win-welcome'),
    action: () => nudgeWindow('win-welcome', 70, 40),
  },
  {
    page: 'home',
    achievement: 'minimize',
    title: 'Minimize it',
    text: 'Press <strong>–</strong> on Quick facts to send it to the taskbar.',
    target: '#win-facts [data-action="minimize"]',
    prepare: () => openWindow('win-facts'),
    action: () => minimizeWindow('win-facts'),
  },
  {
    page: 'home',
    until: { event: 'window:open', test: (detail) => detail.id === 'win-facts' },
    // After a reload Quick facts is open again: put it back in the taskbar.
    prepare: () => getWindowState('win-facts') !== 'minimized' && minimizeWindow('win-facts'),
    title: 'Bring it back',
    text: 'Click <strong>Quick facts</strong> in the taskbar.',
    target: '.taskbar__item[data-window-id="win-facts"]',
    action: () => openWindow('win-facts'),
  },
  {
    page: 'home',
    achievement: 'maximize',
    title: 'Go full screen',
    text: 'Press <strong>□</strong> on Welcome, or double-click its title bar. Do it again to shrink it.',
    mobileText: 'On a big screen, <strong>□</strong> makes a window fill the desktop. Tap <strong>Do it for me</strong>.',
    target: '#win-welcome [data-action="maximize"]',
    prepare: () => {
      openWindow('win-welcome');
      if (isMaximized('win-welcome')) toggleMaximize('win-welcome');
    },
    action: () => toggleMaximize('win-welcome'),
    after: () => isMaximized('win-welcome') && toggleMaximize('win-welcome'),
  },
  {
    page: 'home',
    achievement: 'close',
    title: 'Close a window',
    text: 'Press <strong>×</strong> on Quick facts. The Facts icon on the desktop opens it again.',
    target: '#win-facts [data-action="close"]',
    prepare: () => openWindow('win-facts'),
    action: () => closeWindow('win-facts'),
  },
  {
    page: 'home',
    achievement: 'source',
    title: 'See the code',
    text: 'The GitHub icon opens this site’s source in a new tab.',
    target: '.taskbar__github',
    action: () => document.querySelector('.taskbar__github')?.click(),
  },

  {
    page: 'home',
    achievement: 'dot',
    title: 'A secret',
    text: 'Some things here are hidden. Click the red full stop after my name.',
    target: '.poster__dot',
    action: () => document.querySelector('.poster__dot')?.click(),
  },

  /* ---------- About ---------- */
  {
    page: 'about',
    achievement: 'assembler',
    title: 'Build me',
    text: 'The About page is a game. Drag each part into the case, or click it, then press <strong>Power on</strong>.',
    mobileText: 'The About page is a game. Tap each part to put it in the case, then press <strong>Power on</strong>.',
    target: '#win-build',
    prepare: () => {
      openWindow('win-build');
      document.querySelector('[data-reset]:not([hidden])')?.click(); // already built: start over
    },
    action: () => {
      const ids = [...document.querySelectorAll('[data-part]')].map((b) => b.dataset.part);
      ids.forEach((id, i) => setTimeout(() => document.querySelector(`[data-part="${id}"]`)?.click(), i * 350));
      setTimeout(() => document.querySelector('[data-power]')?.click(), ids.length * 350 + 200);
    },
    fallbackMs: 6 * 350 + 600,
  },
  {
    page: 'about',
    achievement: 'reader',
    title: 'Or just read it',
    text: 'The same profile is in About_Me.txt, as plain text. Click <strong>Education</strong>.',
    target: '#tab-education',
    prepare: () => openWindow('win-about'),
    action: () => clickTab('education'),
  },
  {
    page: 'about',
    count: { event: 'about:tab', key: (detail) => detail.id, need: TAB_IDS.length },
    title: 'Read the rest',
    text: 'Open every tab: Bio, Education, Skills and More.',
    target: '[role="tablist"]',
    prepare: () => {
      openWindow('win-about');
      clickTab('bio'); // start from the first tab, which counts as read
    },
    progress: (n) => `${n} / ${TAB_IDS.length} tabs read`,
    action: () => TAB_IDS.forEach((id, i) => setTimeout(() => clickTab(id), i * 500)),
    fallbackMs: TAB_IDS.length * 500 + 300,
  },
  {
    page: 'about',
    achievement: 'konami',
    title: 'Arcade mode',
    text: 'Click the desktop, then press<br><kbd>↑</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> <kbd>←</kbd> <kbd>→</kbd> <kbd>B</kbd> <kbd>A</kbd><br>It switches the whole OS to arcade colours. Do it again to switch back.',
    mobileText: 'A cheat code (↑ ↑ ↓ ↓ ← → ← → B A) switches the OS to arcade colours. Tap <strong>Do it for me</strong>.',
    action: () => {
      document.activeElement?.blur();
      KONAMI.forEach((key) => document.dispatchEvent(new KeyboardEvent('keydown', { key })));
    },
  },

  /* ---------- Projects ---------- */
  {
    page: 'projects',
    title: 'All three pages',
    text: 'Home, About and Projects. That’s <strong>Tourist</strong>.',
    target: '.menubar__nav',
  },
  {
    page: 'projects',
    count: { event: 'project:open', key: (detail) => detail.id, need: projects.length },
    title: 'Open every project',
    text: 'Open each project from the cards or the list on the left.',
    target: '#win-explorer',
    prepare: () => {
      openWindow('win-explorer');
      // Start from the list, so opening any project counts.
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname);
        window.dispatchEvent(new HashChangeEvent('hashchange'));
      }
    },
    progress: (n) => `${n} / ${projects.length} opened`,
    action: () => projects.forEach((p, i) => setTimeout(() => (window.location.hash = p.id), i * 800)),
    fallbackMs: projects.length * 800 + 300,
  },
  {
    page: 'projects',
    achievement: 'viewer',
    title: 'Look closer',
    text: 'Click the screenshot to open it in the image viewer.',
    target: '[data-open-image]',
    prepare: () => {
      openWindow('win-explorer');
      if (!document.querySelector('[data-open-image]')) window.location.hash = projects[0].id;
    },
    action: () => document.querySelector('[data-open-image]')?.click(),
  },
  {
    page: 'projects',
    title: 'That’s the tour',
    text: () => {
      const { unlocked, total } = getProgress();
      return isUnlocked('root')
        ? `All ${total} achievements, including <strong>Root Access</strong>. Nothing left to find.`
        : `${unlocked} of ${total} achievements. Achievements in the menu bar shows what’s left.`;
    },
    target: '[data-achievements-toggle]',
  },
];
