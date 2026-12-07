/**
 * explorer.js — the file-explorer window on the Projects page.
 *
 * The folder view shows every project as a card (thumbnail, title,
 * summary). Opening one shows the full project. The URL hash
 * (#hour-of-code) tracks the open project, so links can point straight
 * at a project and the browser's back button works.
 */
import { icon } from '../core/icons.js';
import { emit } from '../core/events.js';
import { escapeHTML, visibleLinks } from '../core/dom.js';

const ROOT_PATH = '~/projects';
const number = (i) => String(i + 1).padStart(2, '0');

export function createExplorer(root, { projects, onOpenImage }) {
  root.classList.add('explorer');
  root.innerHTML = `
    <div class="explorer__toolbar">
      <button class="explorer__nav-btn" type="button" data-explorer-back aria-label="Back to all projects">${icon('arrowLeft')}</button>
      <p class="explorer__address" data-explorer-address></p>
      <p class="explorer__count" data-explorer-status></p>
    </div>
    <div class="explorer__main">
      <nav class="explorer__sidebar" aria-label="Projects">
        <a class="explorer__side-link" href="#" data-project-link="">${icon('folder')}<span>All projects</span></a>
        ${projects
          .map(
            (p, i) => `<a class="explorer__side-link" href="#${p.id}" data-project-link="${p.id}">
              <span class="explorer__side-num">${number(i)}</span><span>${escapeHTML(p.folder)}</span></a>`,
          )
          .join('')}
      </nav>
      <div class="explorer__content" data-explorer-content tabindex="-1"></div>
    </div>
  `;

  const content = root.querySelector('[data-explorer-content]');
  const address = root.querySelector('[data-explorer-address]');
  const status = root.querySelector('[data-explorer-status]');
  const backButton = root.querySelector('[data-explorer-back]');

  /* ---------- Views ---------- */
  function renderFolder() {
    content.innerHTML = `
      <ul class="explorer__grid" role="list">
        ${projects
          .map(
            (p, i) => `
          <li>
            <a class="project-card" href="#${p.id}">
              <span class="project-card__media">
                <img src="${escapeHTML(p.image)}" alt="" loading="lazy" width="400" height="250">
              </span>
              <span class="project-card__body">
                <span class="project-card__num">${number(i)}</span>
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
    const i = projects.indexOf(project);
    const links = visibleLinks(project.links);
    content.innerHTML = `
      <article class="project">
        <header class="project__header">
          <p class="label">${number(i)} / ${escapeHTML(project.course)} / ${escapeHTML(project.date)}</p>
          <h3 class="project__title display">${escapeHTML(project.title)}</h3>
        </header>
        <button class="project__figure" type="button" data-open-image aria-label="Open ${escapeHTML(project.imageAlt)} in the image viewer">
          <img src="${escapeHTML(project.image)}" alt="${escapeHTML(project.imageAlt)}" width="1200" height="750">
          <span class="project__zoom">${icon('eye')} View</span>
        </button>
        <div class="project__text">
          <div class="project__description">
            ${project.description.map((p) => `<p>${escapeHTML(p)}</p>`).join('')}
          </div>
          <p class="label">Tools</p>
          <ul class="project__tools" role="list">
            ${project.tools.map((t) => `<li class="tag">${escapeHTML(t)}</li>`).join('')}
          </ul>
          ${
            links.length
              ? `<div class="project__links">${links
                  .map((l) => `<a class="btn" href="${escapeHTML(l.url)}" target="_blank" rel="noopener">${escapeHTML(l.label)} ${icon('external')}</a>`)
                  .join('')}</div>`
              : ''
          }
        </div>
      </article>`;
    address.textContent = `${ROOT_PATH}/${project.folder.toLowerCase().replace(/\s+/g, '-')}/`;
    status.textContent = `${number(i)} of ${String(projects.length).padStart(2, '0')}`;

    content.querySelector('[data-open-image]').addEventListener('click', () => onOpenImage?.(project));
    emit('project:open', { id: project.id });
  }

  /* ---------- Routing via the URL hash ---------- */
  function show() {
    const id = window.location.hash.slice(1);
    const project = projects.find((p) => p.id === id);

    if (project) renderProject(project);
    else renderFolder();

    backButton.disabled = !project;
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

  backButton.addEventListener('click', goToFolder);
  root.querySelector('[data-project-link=""]').addEventListener('click', (event) => {
    event.preventDefault();
    goToFolder();
  });
  window.addEventListener('hashchange', show);
  window.addEventListener('popstate', show);

  show();
}
