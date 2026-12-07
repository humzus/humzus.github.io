/**
 * about.js — entry point for about.html.
 * Sets up the interactive terminal and the readable About_Me.txt panel.
 */
import { startOS } from '../main.js';
import { profile } from '../data/profile.js';
import { createTerminal } from '../components/terminal.js';
import { createAboutCommands } from '../components/about-commands.js';
import { renderAboutPanel } from '../components/about-panel.js';
import { closeWindow } from '../core/windows.js';
import { isUnlocked } from '../core/achievements.js';
import { on } from '../core/events.js';

renderAboutPanel(document.querySelector('[data-about-panel]'));

const terminal = createTerminal(document.querySelector('[data-terminal]'), {
  commands: createAboutCommands({ exit: () => closeWindow('win-terminal') }),
  // Unlocking every achievement ("Root Access") turns the prompt into root.
  getPrompt: () => (isUnlocked('root') ? 'root@hamzaos:~#' : `${profile.username}@hamzaos:~$`),
  banner: [
    '<span class="is-accent">HamzaOS terminal</span> v2.0',
    'This is a terminal: you ask it things by typing short commands.',
    'Never used one? Just click a command in the menu below, or type <button class="terminal__link" type="button" data-command="whoami">whoami</button> and press Enter.',
    '',
  ],
});

// The guided tour can type commands for the visitor ("Do it for me").
on('tutorial:run', ({ command }) => terminal.run(command));

on('achievement:unlock', () => terminal.term.refreshPrompt());
on('achievement:reset', () => terminal.term.refreshPrompt());

startOS('about').then(() => {
  // Shareable links: about.html?run=whoami,skills runs those commands on load.
  new URLSearchParams(window.location.search)
    .get('run')
    ?.split(',')
    .forEach((cmd) => terminal.run(cmd));

  // Only grab focus on wide screens, so phones don't pop up the keyboard.
  if (window.matchMedia('(min-width: 900px)').matches) terminal.focus();
});
