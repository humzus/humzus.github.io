/**
 * shell.js — renders the parts of the OS that appear on every page:
 * the top menu bar (site navigation), the poster backdrop and the
 * taskbar (site footer). The navigation is defined in one place only.
 */
import { site } from '../data/site.js';
import { icon } from '../core/icons.js';

const number = (i) => String(i + 1).padStart(2, '0');

function menuBarTemplate(activePage) {
  const links = site.nav
    .map(({ id, label, href }, i) => {
      const current = id === activePage ? ' aria-current="page"' : '';
      return `<li><a class="menubar__link" href="${href}"${current}><span class="menubar__num" aria-hidden="true">${number(i)}</span>${label}</a></li>`;
    })
    .join('');

  return `
    <a class="menubar__brand" href="index.html" aria-label="${site.osName}: home">
      <i class="dot" aria-hidden="true"></i><span>${site.osName}</span>
    </a>
    <nav class="menubar__nav" aria-label="Main">
      <ul role="list">${links}</ul>
    </nav>
    <div class="menubar__status">
      <button class="menubar__btn" type="button" data-tour-start>
        <span class="menubar__btn-label">Tour</span>
        <span class="visually-hidden">: start the guided tour</span>
      </button>
      <button class="menubar__btn" type="button" data-achievements-toggle
              aria-expanded="false" aria-controls="achievements-panel">
        <span class="menubar__btn-label">Achievements</span>
        <span class="visually-hidden">:</span>
        <span class="menubar__count" data-achievement-count>0/0</span>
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
      <div class="wallpaper__grid">${'<i></i>'.repeat(12)}</div>
      <div class="wallpaper__circle">
        <div class="wallpaper__clock">
          <p class="wallpaper__time" data-clock-time></p>
          <p class="wallpaper__date" data-clock-date></p>
        </div>
      </div>
    </div>
  `;
}

function taskbarTemplate() {
  return `
    <div class="taskbar__start" aria-hidden="true"><i class="dot"></i></div>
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
