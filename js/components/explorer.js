/**
 * explorer.js — the file-explorer window on the Projects page.
 *
 * The root view shows every project as a card (thumbnail, title, summary).
 * Opening a card shows the full project. The URL hash (#hour-of-code)
 * tracks the open project, so links can point straight at a project and
 * the browser's back button works.
 */
import { icon } from '../core/icons.js';
import { emit } from '../core/events.js';
import { escapeHTML, visibleLinks } from '../core/dom.js';

const ROOT_PATH = 'C:/Users/Hamza/Projects';

export function createExplorer(root, { projects, onOpenImage }) {
  root.classList.add('explorer');
  root.innerHTML = `
    <div class="explorer__toolbar">
      <button class="explorer__nav-btn" type="button" data-explorer-back aria-label="Back to all projects">${icon('arrowLeft')}</button>
      <button class="explorer__nav-btn" type="button" data-explorer-up aria-label="Up to the Projects folder">${icon('arrowUp')}</button>
      <p class="explorer__address" data-explorer-address></p>
    </div>
    <div class="explorer__main">
      <nav class="explorer__sidebar" aria-label="Explorer sidebar">
        <p class="explorer__sidebar-title">Quick access</p>
        <ul role="list">
          <li><a class="explorer__side-link" href="index.html">${icon('home')}Desktop</a></li>
          <li><a class="explorer__side-link" href="about.html">${icon('user')}About me</a></li>
          <li><a class="explorer__side-link" href="#" data-project-link="">${icon('folder')}Projects</a></li>
        </ul>
        <p class="explorer__sidebar-title">Projects</p>
        <ul role="list">
          ${projects
            .map((p) => `<li><a class="explorer__side-link" href="#${p.id}" data-project-link="${p.id}">${icon('folder')}${escapeHTML(p.folder)}</a></li>`)
            .join('')}
        </ul>
      </nav>
      <div class="explorer__content" data-explorer-content tabindex="-1"></div>
    </div>
    <p class="explorer__status" data-explorer-status></p>
  `;

  const content = root.querySelector('[data-explorer-content]');
  const address = root.querySelector('[data-explorer-address]');
  const status = root.querySelector('[data-explorer-status]');
  const backButtons = root.querySelectorAll('[data-explorer-back], [data-explorer-up]');

  /* ---------- Views ---------- */
  function renderFolder() {
    content.innerHTML = `
      <ul class="explorer__grid" role="list">
        ${projects
          .map(
            (p) => `
          <li>
            <a class="project-card" href="#${p.id}">
              <img class="project-card__thumb" src="${escapeHTML(p.image)}" alt="" loading="lazy" width="400" height="250">
              <span class="project-card__body">
                <span class="project-card__folder">${icon('folder')}${escapeHTML(p.folder)}</span>
                <span class="project-card__title">${escapeHTML(p.title)}</span>
                <span class="project-card__summary">${escapeHTML(p.summary)}</span>
              </span>
            </a>
          </li>`,
          )
          .join('')}
      </ul>`;
    address.textContent = `${ROOT_PATH}/`;
    status.textContent = `${projects.length} items`;
  }

  function renderProject(project) {
    const links = visibleLinks(project.links);
    content.innerHTML = `
      <article class="project">
        <header class="project__header">
          <p class="project__meta">${escapeHTML(project.course)} · ${escapeHTML(project.date)}</p>
          <h3 class="project__title">${escapeHTML(project.title)}</h3>
        </header>
        <button class="project__figure" type="button" data-open-image aria-label="Open ${escapeHTML(project.imageAlt)} in the image viewer">
          <img src="${escapeHTML(project.image)}" alt="${escapeHTML(project.imageAlt)}" width="1200" height="750">
          <span class="project__zoom">${icon('eye')} Open in viewer</span>
        </button>
        <div class="project__description">
          ${project.description.map((p) => `<p>${escapeHTML(p)}</p>`).join('')}
        </div>
        <ul class="project__tools" role="list" aria-label="Tools used">
          ${project.tools.map((t) => `<li class="tag">${escapeHTML(t)}</li>`).join('')}
        </ul>
        ${
          links.length
            ? `<div class="project__links">${links
                .map((l) => `<a class="btn" href="${escapeHTML(l.url)}" target="_blank" rel="noopener">${icon('external')}${escapeHTML(l.label)}</a>`)
                .join('')}</div>`
            : ''
        }
      </article>`;
    address.textContent = `${ROOT_PATH}/${project.folder}/`;
    status.textContent = `${project.folder} · 1 project open`;

    content.querySelector('[data-open-image]').addEventListener('click', () => onOpenImage?.(project));
    emit('project:open', { id: project.id });
  }

  /* ---------- Routing via the URL hash ---------- */
  function show() {
    const id = window.location.hash.slice(1);
    const project = projects.find((p) => p.id === id);

    if (project) renderProject(project);
    else renderFolder();

    backButtons.forEach((btn) => (btn.disabled = !project));
    root.querySelectorAll('[data-project-link]').forEach((link) => {
      if (link.dataset.projectLink === (project?.id ?? '')) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    content.scrollTop = 0;
  }

  function goToFolder() {
    // Remove the hash without leaving a "#" in the URL.
    history.pushState(null, '', window.location.pathname + window.location.search);
    show();
  }

  backButtons.forEach((btn) => btn.addEventListener('click', goToFolder));
  root.querySelector('[data-project-link=""]').addEventListener('click', (event) => {
    event.preventDefault();
    goToFolder();
  });
  window.addEventListener('hashchange', show);
  window.addEventListener('popstate', show);

  show();
}
