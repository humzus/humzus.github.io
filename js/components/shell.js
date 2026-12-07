/**
 * shell.js — renders the parts of the OS that appear on every page:
 * the top menu bar (site navigation), the desktop backdrop and the
 * taskbar (site footer). The navigation is defined in one place only.
 */
import { site } from '../data/site.js';
import { icon } from '../core/icons.js';

function menuBarTemplate(activePage) {
  const links = site.nav
    .map(({ id, label, href }) => {
      const current = id === activePage ? ' aria-current="page"' : '';
      return `<li><a class="menubar__link" href="${href}"${current}>${label}</a></li>`;
    })
    .join('');

  return `
    <a class="menubar__brand" href="index.html" aria-label="${site.osName}: home">
      ${icon('logo')}<span>${site.osName}</span>
    </a>
    <nav class="menubar__nav" aria-label="Main">
      <ul role="list">${links}</ul>
    </nav>
    <div class="menubar__status">
      <button class="menubar__btn" type="button" data-tour-start>
        ${icon('map')}<span class="menubar__btn-label">Tour</span>
      </button>
      <button class="menubar__btn menubar__btn--trophy" type="button" data-achievements-toggle
              aria-expanded="false" aria-controls="achievements-panel">
        ${icon('trophy')}
        <span class="visually-hidden">Achievements:</span>
        <span data-achievement-count>0/0</span>
      </button>
      <button class="menubar__btn" type="button" data-sound-toggle aria-pressed="true" aria-label="Sound effects">
        <span data-sound-icon>${icon('volume')}</span>
      </button>
      <time class="menubar__clock" data-clock></time>
    </div>
    <div class="achievements" id="achievements-panel" data-achievements-panel hidden></div>
  `;
}

function wallpaperTemplate() {
  return `
    <div class="wallpaper" aria-hidden="true">
      <p class="wallpaper__time" data-clock-time></p>
      <p class="wallpaper__date" data-clock-date></p>
    </div>
  `;
}

function taskbarTemplate() {
  return `
    <div class="taskbar__start" aria-hidden="true">${icon('logo')}</div>
    <div class="taskbar__windows" role="toolbar" aria-label="Open windows" data-taskbar-windows></div>
    <div class="taskbar__tray">
      <p class="taskbar__credit">&copy; ${site.year} ${site.owner} / ${site.course}</p>
      <a class="taskbar__github" href="${site.repoUrl}" target="_blank" rel="noopener"
         data-achievement="source" title="Source code on GitHub">
        ${icon('github')}<span class="visually-hidden">View this website's source code on GitHub</span>
      </a>
    </div>
  `;
}

export function renderShell(activePage) {
  const menubar = document.querySelector('[data-shell="menubar"]');
  const taskbar = document.querySelector('[data-shell="taskbar"]');
  const desktop = document.querySelector('.desktop');
  if (menubar) menubar.innerHTML = menuBarTemplate(activePage);
  if (taskbar) taskbar.innerHTML = taskbarTemplate();
  if (desktop) desktop.insertAdjacentHTML('afterbegin', wallpaperTemplate());
}
