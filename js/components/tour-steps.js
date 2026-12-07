/**
 * tour-steps.js — the steps of the guided tour (see tour.js for the
 * engine and what each property means). The tour walks through Home,
 * About and Projects, and each task step unlocks one achievement, so
 * finishing the tour unlocks all of them.
 */
import { emit } from '../core/events.js';
import { getStats, getProgress, isUnlocked } from '../core/achievements.js';
import { openWindow, minimizeWindow, closeWindow, toggleMaximize, nudgeWindow, getWindowState } from '../core/windows.js';
import { projects } from '../data/projects.js';

const POWER_USER_COMMANDS = ['whoami', 'about', 'education', 'skills', 'activities', 'interests'];
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

/** Asks the About page terminal to run a command (see pages/about.js). */
const run = (command) => emit('tutorial:run', { command });

/** Runs functions one after another with a pause between them. */
function sequence(fns, gap) {
  fns.forEach((fn, i) => setTimeout(fn, i * gap));
}

const isMaximized = (id) => document.getElementById(id)?.classList.contains('is-maximized');

export const tourSteps = [
  /* ---------- Home ---------- */
  {
    page: 'home',
    title: 'Welcome to HamzaOS',
    text: 'This tour shows you around the site. Each step unlocks an achievement, and the counter next to the trophy keeps score. You already have the first one, <strong>Hello, World</strong>, just for turning the computer on.',
    target: '[data-achievements-toggle]',
  },
  {
    page: 'home',
    achievement: 'drag',
    title: 'Move a window',
    text: 'Windows here work like on a real computer. Grab the <strong>Welcome</strong> window by its title bar (the strip along the top) and drag it somewhere else.',
    mobileText: 'On a big screen you can drag windows around by their title bar. Phones keep them stacked, so tap <strong>Do it for me</strong> to collect this one.',
    target: '#win-welcome .window__titlebar',
    prepare: () => openWindow('win-welcome'),
    action: () => nudgeWindow('win-welcome', 70, 40),
  },
  {
    page: 'home',
    achievement: 'minimize',
    title: 'Minimize it',
    text: 'Click the <strong>–</strong> button on <strong>readme.txt</strong> to tuck it away into the taskbar at the bottom.',
    target: '#win-readme [data-action="minimize"]',
    prepare: () => openWindow('win-readme'),
    action: () => minimizeWindow('win-readme'),
  },
  {
    page: 'home',
    until: { event: 'window:open', test: (detail) => detail.id === 'win-readme' },
    isDone: () => getWindowState('win-readme') === 'open',
    title: 'Bring it back',
    text: 'Minimized windows wait in the taskbar. Click the <strong>readme.txt</strong> button down there to restore it.',
    target: '.taskbar__item[data-window-id="win-readme"]',
    action: () => openWindow('win-readme'),
  },
  {
    page: 'home',
    achievement: 'maximize',
    title: 'Go full screen',
    text: 'Click the <strong>□</strong> button on the Welcome window, or double-click its title bar, to make it fill the desktop. Do the same again to shrink it back.',
    mobileText: 'On a big screen the <strong>□</strong> button makes a window fill the desktop. Phones are already full width, so tap <strong>Do it for me</strong>.',
    target: '#win-welcome [data-action="maximize"]',
    prepare: () => openWindow('win-welcome'),
    action: () => toggleMaximize('win-welcome'),
    after: () => isMaximized('win-welcome') && toggleMaximize('win-welcome'),
  },
  {
    page: 'home',
    achievement: 'close',
    title: 'Close a window',
    text: 'Now close <strong>readme.txt</strong> with its <strong>×</strong> button. It isn\'t gone for good: the readme.txt icon on the desktop opens it again.',
    target: '#win-readme [data-action="close"]',
    prepare: () => openWindow('win-readme'),
    action: () => closeWindow('win-readme'),
  },
  {
    page: 'home',
    achievement: 'source',
    title: 'Look behind the scenes',
    text: 'All of this site\'s code is public on GitHub. Click the <strong>GitHub icon</strong> in the bottom-right corner. It opens in a new tab, so you won\'t lose your place.',
    target: '.taskbar__github',
    action: () => document.querySelector('.taskbar__github')?.click(),
  },

  /* ---------- About ---------- */
  {
    page: 'about',
    achievement: 'shell',
    title: 'Meet the terminal',
    text: 'The About page has a terminal: you type a command and it answers. Click <strong>whoami</strong> in the menu under the terminal, or type it and press Enter.',
    target: '#win-terminal',
    prepare: () => openWindow('win-terminal'),
    action: () => run('whoami'),
  },
  {
    page: 'about',
    achievement: 'power-user',
    title: 'Ask a few more questions',
    text: 'Run six different commands. The menu has all of them: <strong>about</strong>, <strong>education</strong>, <strong>skills</strong> and more. The same information is also in About_Me.txt, if you\'d rather just read it.',
    target: '[data-tour="terminal-menu"]',
    prepare: () => openWindow('win-terminal'),
    progress: () => `${Math.min(getStats().commands, 6)} of 6 commands`,
    progressEvents: ['terminal:command'],
    action: () => sequence(POWER_USER_COMMANDS.map((cmd) => () => run(cmd)), 350),
    fallbackMs: POWER_USER_COMMANDS.length * 350 + 400,
  },
  {
    page: 'about',
    achievement: 'sudo',
    title: 'A secret command',
    text: 'Real terminals have a command called <strong>sudo</strong> that gives you admin powers. Type <code>sudo</code> and press Enter to see whether it works here.',
    target: '.terminal__form',
    prepare: () => openWindow('win-terminal'),
    action: () => run('sudo'),
  },
  {
    page: 'about',
    achievement: 'konami',
    title: 'One more secret',
    text: 'A classic video-game cheat code is hidden on this site. Click an empty spot on the desktop (so the terminal stops listening), then press:<br><kbd>↑</kbd> <kbd>↑</kbd> <kbd>↓</kbd> <kbd>↓</kbd> <kbd>←</kbd> <kbd>→</kbd> <kbd>←</kbd> <kbd>→</kbd> <kbd>B</kbd> <kbd>A</kbd>',
    mobileText: 'A classic cheat code is hidden on this site, but it needs a keyboard: ↑ ↑ ↓ ↓ ← → ← → B A. Tap <strong>Do it for me</strong> to enter it.',
    action: () => {
      document.activeElement?.blur();
      KONAMI.forEach((key) => document.dispatchEvent(new KeyboardEvent('keydown', { key })));
    },
  },

  /* ---------- Projects ---------- */
  {
    page: 'projects',
    achievement: 'tourist',
    title: 'You\'ve seen every page',
    text: 'Home, About and now Projects. Visiting all three is the <strong>Tourist</strong> achievement.',
    target: '.menubar__nav',
  },
  {
    page: 'projects',
    achievement: 'reviewer',
    title: 'Open every project',
    text: `This file explorer holds my projects. Open all ${projects.length} of them by clicking the cards or the folders on the left. The <strong>←</strong> button takes you back to the list.`,
    target: '#win-explorer',
    prepare: () => openWindow('win-explorer'),
    progress: () => `${Math.min(getStats().projects, projects.length)} of ${projects.length} projects opened`,
    progressEvents: ['project:open'],
    action: () => sequence(projects.map((p) => () => (window.location.hash = p.id)), 800),
    fallbackMs: projects.length * 800 + 300,
  },
  {
    page: 'projects',
    achievement: 'viewer',
    title: 'Take a closer look',
    text: 'Each project has a screenshot. Click it to open it in the image viewer window.',
    target: '[data-open-image]',
    prepare: () => {
      openWindow('win-explorer');
      if (!document.querySelector('[data-open-image]')) window.location.hash = projects[0].id;
    },
    action: () => document.querySelector('[data-open-image]')?.click(),
  },
  {
    page: 'projects',
    title: 'Tour complete',
    text: () => {
      const { unlocked, total } = getProgress();
      return isUnlocked('root')
        ? `That's all ${total} achievements, so you also got <strong>Root Access</strong>. The trophy menu lists everything you unlocked, and the terminal on the About page now calls you <code>root</code>. Thanks for visiting!`
        : `You have ${unlocked} of ${total} achievements. Open the trophy menu to see which ones are left. Thanks for visiting!`;
    },
    target: '[data-achievements-toggle]',
  },
];
