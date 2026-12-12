/**
 * pc-build.js — "Build the PC", the game version of the About page.
 * Six parts go into six slots of a PC case. Every part installed shows
 * one part of the profile; when all are in, the power button boots the
 * PC and shows the bio.
 *
 * Drag a part onto its slot (mouse or pen), or click / tap / press
 * Enter on it to install it straight away.
 * Emits "build:install" { id, count, total } and "build:power".
 */
import { parts } from '../data/build.js';
import { profile } from '../data/profile.js';
import { escapeHTML } from '../core/dom.js';
import { emit } from '../core/events.js';
import { play } from '../core/sound.js';
import { bioSection, educationSection, skillsSection, interestSection, linksSection } from './profile-sections.js';

const DRAG_THRESHOLD = 6; // px the pointer must move before a press becomes a drag

function sectionFor(part) {
  if (part.shows === 'education') return educationSection();
  if (part.shows === 'skills') return skillsSection();
  return interestSection(part.shows.replace('interest:', ''));
}

const slotStyle = ({ x, y, w, h }) => `--x: ${x}%; --y: ${y}%; --w: ${w}%; --h: ${h}%;`;

export function renderBuild(container) {
  const markup = () => `
    <div class="build">
      <div class="build__rig">
        <div class="case" data-case>
          <div class="case__board" aria-hidden="true"></div>
          <div class="case__shroud" aria-hidden="true"></div>
          <div class="case__fans" aria-hidden="true"><i></i><i></i><i></i></div>
          ${parts
            .map(
              (part) => `
            <div class="slot slot--${part.id}" data-slot="${part.id}" style="${slotStyle(part.slot)}">
              <span class="slot__label">${escapeHTML(part.name)}</span>
            </div>`,
            )
            .join('')}
        </div>
        <div class="build__power">
          <button class="power" type="button" data-power disabled>
            <span class="power__led" aria-hidden="true"></span><span data-power-label>Power on</span>
          </button>
          <p class="build__status" data-build-status aria-live="polite"></p>
          <button class="build__reset" type="button" data-reset hidden>Take it apart</button>
        </div>
      </div>

      <div class="build__side">
        <header class="build__intro">
          <h3 class="build__title display">Build me<span>.</span></h3>
          <p class="build__lede">Six parts, one PC. Every part you install shows a piece of my profile. Drag a part into the case, or just click it.</p>
          <button class="build__skip" type="button" data-open-window="win-about">Skip the game and read About_Me.txt</button>
        </header>
        <ul class="parts" role="list" data-parts>
          ${parts
            .map(
              (part) => `
            <li>
              <button class="part" type="button" data-part="${part.id}">
                <span class="part__name">${escapeHTML(part.name)}</span>
                <span class="part__role">${escapeHTML(part.role)}</span>
              </button>
            </li>`,
            )
            .join('')}
        </ul>
        <section class="readout" data-readout aria-live="polite" hidden></section>
      </div>
    </div>`;

  const $ = (selector) => container.querySelector(selector);
  const caseEl = () => $('[data-case]');
  const readout = () => $('[data-readout]');
  const status = () => $('[data-build-status]');
  const power = () => $('[data-power]');
  const installed = new Set();
  let on = false;

  const partById = (id) => parts.find((p) => p.id === id);
  const slotFor = (id) => caseEl().querySelector(`[data-slot="${id}"]`);

  function setStatus() {
    const left = parts.length - installed.size;
    if (on) status().textContent = 'Running. Click any part to read it again.';
    else if (left) status().textContent = `${left} ${left === 1 ? 'part' : 'parts'} left`;
    else status().textContent = 'All parts in. Press power.';
  }

  function show(html) {
    readout().hidden = false;
    readout().innerHTML = html;
  }

  function showPart(part) {
    show(`
      <p class="readout__kicker"><span>${escapeHTML(part.name)}</span> ${escapeHTML(part.role)}</p>
      <h3 class="readout__title display">${escapeHTML(part.title)}</h3>
      <div class="readout__body">${sectionFor(part)}</div>`);
  }

  function install(id) {
    if (installed.has(id)) return;
    const part = partById(id);
    installed.add(id);

    const slot = slotFor(id);
    slot.classList.add('is-filled');
    slot.innerHTML = `<button class="slot__part" type="button" data-show="${id}" aria-label="${escapeHTML(part.name)}: ${escapeHTML(part.title)}">
                        <span>${escapeHTML(part.name)}</span></button>`;
    $(`[data-part="${id}"]`)?.closest('li').remove();

    play('install');
    showPart(part);
    setStatus();
    emit('build:install', { id, count: installed.size, total: parts.length });

    if (installed.size === parts.length) {
      power().disabled = false;
      power().classList.add('is-ready');
    }
  }

  function powerOn() {
    if (on || installed.size < parts.length) return;
    on = true;
    caseEl().classList.add('is-on');
    power().classList.remove('is-ready');
    power().classList.add('is-on');
    power().disabled = true;
    $('[data-power-label]').textContent = 'Running';
    $('[data-reset]').hidden = false;
    play('boot');
    const links = linksSection();
    show(`
      <p class="readout__kicker"><span>Boot complete</span> Hello, world</p>
      <h3 class="readout__title display">${escapeHTML(profile.name)}<span>.</span></h3>
      <div class="readout__body">${bioSection()}${links ? `<h4 class="label">Links</h4>${links}` : ''}</div>`);
    setStatus();
    emit('build:power');
  }

  /* Tells the player a part went into the wrong slot. */
  function reject(slot, id) {
    slot.classList.remove('is-wrong');
    void slot.offsetWidth; // restart the shake animation
    slot.classList.add('is-wrong');
    play('error');
    status().textContent = `The ${partById(id).name} doesn't go there.`;
  }

  /* ---------- Drag and drop (mouse and pen; touch uses tap) ---------- */
  let drag = null;
  let dragEndedAt = -Infinity;

  container.addEventListener('pointerdown', (event) => {
    const button = event.target.closest('[data-part]');
    if (!button || event.button !== 0 || event.pointerType === 'touch') return;
    drag = { button, id: button.dataset.part, x: event.clientX, y: event.clientY, ghost: null };
  });

  document.addEventListener('pointermove', (event) => {
    if (!drag) return;
    if (!drag.ghost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < DRAG_THRESHOLD) return;
      const rect = drag.button.getBoundingClientRect();
      drag.ghost = drag.button.cloneNode(true);
      drag.ghost.classList.add('part--ghost');
      drag.ghost.style.width = `${rect.width}px`;
      drag.offset = { x: drag.x - rect.left, y: drag.y - rect.top };
      document.body.append(drag.ghost);
      drag.button.classList.add('is-dragging');
      caseEl().classList.add('is-dropping');
    }
    drag.ghost.style.transform = `translate(${event.clientX - drag.offset.x}px, ${event.clientY - drag.offset.y}px)`;
    const over = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-slot]:not(.is-filled)');
    caseEl().querySelectorAll('.is-over').forEach((s) => s !== over && s.classList.remove('is-over'));
    over?.classList.add('is-over');
  });

  document.addEventListener('pointerup', (event) => {
    if (!drag) return;
    const { ghost, button, id } = drag;
    drag = null;
    if (!ghost) return; // a plain click: the click handler installs it
    dragEndedAt = performance.now();
    ghost.remove();
    button.classList.remove('is-dragging');
    caseEl().classList.remove('is-dropping');
    caseEl().querySelectorAll('.is-over').forEach((s) => s.classList.remove('is-over'));
    const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-slot]:not(.is-filled)');
    if (!slot) return;
    if (slot.dataset.slot === id) install(id);
    else reject(slot, id);
  });

  /* ---------- Clicks: install a part, reread a part, power ---------- */
  container.addEventListener('click', (event) => {
    // The browser fires a click when a drag ends: ignore that one. Keyboard
    // and scripted clicks (detail 0) always count.
    if (event.detail > 0 && performance.now() - dragEndedAt < 300) return;
    const part = event.target.closest('[data-part]');
    if (part) return install(part.dataset.part);
    const placed = event.target.closest('[data-show]');
    if (placed) return showPart(partById(placed.dataset.show));
    if (event.target.closest('[data-power]')) return powerOn();
    if (event.target.closest('[data-reset]')) reset();
  });

  // Back to an empty case (the button appears once the PC runs).
  function reset() {
    installed.clear();
    on = false;
    container.innerHTML = markup();
    setStatus();
  }

  container.innerHTML = markup();
  setStatus();
}
