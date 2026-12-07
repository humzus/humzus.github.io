/**
 * windows.js — the HamzaOS window manager.
 *
 * Any element with [data-window] becomes a window:
 *   <section class="window" id="win-x" data-window data-title="Title"
 *            data-window-icon="file" style="--x: 10%; --y: 40px; --w: 560px">
 *     <div class="window__body">…</div>
 *   </section>
 *
 * The manager adds the title bar, makes it draggable (on wide screens),
 * wires the minimize / maximize / close buttons and keeps a matching
 * button in the taskbar. Any element with data-open-window="win-x"
 * re-opens that window. Optional data-state="closed" starts it closed.
 */
import { icon, hydrateIcons } from './icons.js';
import { emit } from './events.js';
import { play } from './sound.js';

const DESKTOP_QUERY = window.matchMedia('(min-width: 900px)');
const windows = new Map(); // id -> { el, taskButton, state }
let zIndex = 10;
let taskbar = null;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/* ---------- Animation helpers ---------- */

const ANIMATION_CLASSES = ['is-opening', 'is-closing', 'is-minimizing', 'is-restoring'];
const ANIMATION_FALLBACK_MS = 700;

/**
 * Plays one of the CSS animations in window.css on a window and resolves
 * when it ends. A timeout makes sure we never wait forever (e.g. if the
 * browser skips the animation).
 */
function animate(el, className) {
  return new Promise((resolve) => {
    el.classList.remove(...ANIMATION_CLASSES);
    void el.offsetWidth; // restart the animation if it is already applied
    el.classList.add(className);

    const done = () => {
      clearTimeout(timer);
      el.removeEventListener('animationend', onEnd);
      el.classList.remove(className);
      resolve();
    };
    const onEnd = (event) => {
      if (event.target === el) done();
    };
    const timer = setTimeout(done, ANIMATION_FALLBACK_MS);
    el.addEventListener('animationend', onEnd);
  });
}

/** Stores the distance from a window to its taskbar button in CSS variables. */
function aimAtTaskButton(entry) {
  const from = entry.el.getBoundingClientRect();
  const to = entry.taskButton.getBoundingClientRect();
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  entry.el.style.setProperty('--to-taskbar-x', `${dx}px`);
  entry.el.style.setProperty('--to-taskbar-y', `${dy}px`);
}

/* ---------- Building ---------- */

function buildTitleBar(win) {
  const title = win.dataset.title || 'Untitled';
  const titleId = `${win.id}-title`;
  win.setAttribute('aria-labelledby', titleId);

  const bar = document.createElement('div');
  bar.className = 'window__titlebar';
  bar.innerHTML = `
    <span class="window__num" aria-hidden="true">${String(windows.size + 1).padStart(2, '0')}</span>
    <h2 class="window__title" id="${titleId}">${title}</h2>
    <div class="window__controls">
      <button class="window__btn" type="button" data-action="minimize" aria-label="Minimize ${title}">${icon('minimize')}</button>
      <button class="window__btn window__btn--max" type="button" data-action="maximize" aria-label="Maximize ${title}">${icon('maximize')}</button>
      <button class="window__btn window__btn--close" type="button" data-action="close" aria-label="Close ${title}">${icon('close')}</button>
    </div>
  `;
  win.prepend(bar);
  return bar;
}

function buildTaskButton(win) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'taskbar__item';
  button.dataset.windowId = win.id;
  button.innerHTML = `${icon(win.dataset.windowIcon || 'file')}<span>${win.dataset.title || 'Window'}</span>`;
  button.addEventListener('click', () => onTaskButtonClick(win.id));
  return button;
}

/* ---------- State changes ---------- */

function setState(id, state) {
  const entry = windows.get(id);
  if (!entry) return;
  entry.state = state;

  const { el, taskButton } = entry;
  el.hidden = state !== 'open';
  el.dataset.state = state;

  if (state === 'closed') {
    taskButton.remove();
  } else if (!taskButton.isConnected && taskbar) {
    taskbar.append(taskButton);
  }
  taskButton.classList.toggle('is-minimized', state === 'minimized');
  updateActive();
}

function updateActive() {
  let top = null;
  windows.forEach((entry) => {
    if (entry.state !== 'open') return;
    if (!top || Number(entry.el.style.zIndex) > Number(top.el.style.zIndex)) top = entry;
  });
  windows.forEach((entry) => {
    const active = entry === top;
    entry.el.classList.toggle('is-active', active);
    entry.taskButton.classList.toggle('is-active', active);
    entry.taskButton.setAttribute('aria-pressed', String(entry.state === 'open'));
  });
}

export function focusWindow(id) {
  const entry = windows.get(id);
  if (!entry || entry.state !== 'open') return;
  zIndex += 1;
  entry.el.style.zIndex = zIndex;
  updateActive();
}

export async function openWindow(id) {
  const entry = windows.get(id);
  if (!entry || entry.animating) return;

  const previous = entry.state;
  setState(id, 'open');
  focusWindow(id);
  if (!DESKTOP_QUERY.matches) entry.el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  if (previous === 'open') return;

  entry.animating = true;
  if (previous === 'minimized') {
    play('restore');
    aimAtTaskButton(entry);
    await animate(entry.el, 'is-restoring');
  } else {
    play('open');
    await animate(entry.el, 'is-opening');
  }
  entry.animating = false;
  emit('window:open', { id });
}

export async function minimizeWindow(id) {
  const entry = windows.get(id);
  if (!entry || entry.state !== 'open' || entry.animating) return;

  entry.animating = true;
  aimAtTaskButton(entry);
  play('minimize');
  await animate(entry.el, 'is-minimizing');
  entry.animating = false;

  setState(id, 'minimized');
  emit('window:minimize', { id });
}

export async function closeWindow(id) {
  const entry = windows.get(id);
  if (!entry || entry.state === 'closed' || entry.animating) return;

  if (entry.state === 'open') {
    entry.animating = true;
    play('close');
    await animate(entry.el, 'is-closing');
    entry.animating = false;
  }
  entry.el.classList.remove('is-maximized');
  setState(id, 'closed');
  emit('window:close', { id });
}

export function toggleMaximize(id) {
  const entry = windows.get(id);
  if (!entry || !DESKTOP_QUERY.matches) return;

  // Animate position and size only while toggling, so dragging stays instant.
  entry.el.classList.add('is-resizing');
  clearTimeout(entry.resizeTimer);
  entry.resizeTimer = setTimeout(() => entry.el.classList.remove('is-resizing'), 320);

  const maximized = entry.el.classList.toggle('is-maximized');
  play(maximized ? 'maximize' : 'restore');
  focusWindow(id);
  if (maximized) emit('window:maximize', { id });
}

/**
 * Slides a window by (dx, dy) pixels, as if the visitor dragged it.
 * Used by the tutorial's "Do it for me" button.
 */
export function nudgeWindow(id, dx = 60, dy = 30) {
  const entry = windows.get(id);
  if (!entry || entry.state !== 'open') return;
  if (DESKTOP_QUERY.matches && !entry.el.classList.contains('is-maximized')) {
    entry.el.classList.add('is-resizing');
    entry.el.style.left = `${entry.el.offsetLeft + dx}px`;
    entry.el.style.top = `${entry.el.offsetTop + dy}px`;
    setTimeout(() => entry.el.classList.remove('is-resizing'), 320);
  }
  emit('window:drag', { id });
}

export const getWindowState = (id) => windows.get(id)?.state;

function onTaskButtonClick(id) {
  const entry = windows.get(id);
  if (entry.state === 'minimized') openWindow(id);
  else if (entry.el.classList.contains('is-active')) minimizeWindow(id);
  else focusWindow(id);
}

/* ---------- Dragging ---------- */

function enableDragging(win, handle) {
  handle.addEventListener('pointerdown', (event) => {
    if (!DESKTOP_QUERY.matches) return;
    if (event.button !== 0 || event.target.closest('button')) return;
    if (win.classList.contains('is-maximized')) return;

    const desktop = win.offsetParent;
    const startX = event.clientX;
    const startY = event.clientY;
    const startLeft = win.offsetLeft;
    const startTop = win.offsetTop;
    let moved = false;

    handle.setPointerCapture(event.pointerId);

    const onMove = (e) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      if (!moved) {
        moved = true;
        win.classList.add('is-dragging');
      }
      // Keep at least part of the title bar reachable inside the desktop.
      const left = clamp(startLeft + dx, 120 - win.offsetWidth, desktop.clientWidth - 120);
      const top = clamp(startTop + dy, 0, desktop.clientHeight - 48);
      win.style.left = `${left}px`;
      win.style.top = `${top}px`;
    };

    const onEnd = () => {
      handle.removeEventListener('pointermove', onMove);
      handle.removeEventListener('pointerup', onEnd);
      handle.removeEventListener('pointercancel', onEnd);
      win.classList.remove('is-dragging');
      if (moved) emit('window:drag', { id: win.id });
    };

    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', onEnd);
    handle.addEventListener('pointercancel', onEnd);
  });

  handle.addEventListener('dblclick', (event) => {
    if (!event.target.closest('button')) toggleMaximize(win.id);
  });
}

/* ---------- Setup ---------- */

function registerWindow(win) {
  const titleBar = buildTitleBar(win);
  const taskButton = buildTaskButton(win);
  windows.set(win.id, { el: win, taskButton, state: 'open' });

  win.addEventListener('pointerdown', () => focusWindow(win.id));
  win.addEventListener('focusin', () => focusWindow(win.id));

  titleBar.querySelector('.window__controls').addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'minimize') minimizeWindow(win.id);
    if (action === 'maximize') toggleMaximize(win.id);
    if (action === 'close') closeWindow(win.id);
  });

  enableDragging(win, titleBar);
  setState(win.id, win.dataset.state === 'closed' ? 'closed' : 'open');
}

export function initWindows(root = document) {
  taskbar = document.querySelector('[data-taskbar-windows]');
  root.querySelectorAll('[data-window]').forEach((win) => {
    if (!windows.has(win.id)) registerWindow(win);
  });
  hydrateIcons(root);

  // Stack windows in document order, so the last one starts on top,
  // and let the open ones pop in one after another.
  let delay = 0;
  windows.forEach((entry, id) => {
    focusWindow(id);
    if (entry.state !== 'open') return;
    entry.el.style.setProperty('--open-delay', `${delay}ms`);
    animate(entry.el, 'is-opening').then(() => entry.el.style.removeProperty('--open-delay'));
    delay += 70;
  });

  // A window marked data-focus starts in front instead (e.g. Welcome).
  const preferred = root.querySelector('[data-window][data-focus]');
  if (preferred) focusWindow(preferred.id);

  // Anything with data-open-window="id" opens that window.
  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-open-window]');
    if (!opener) return;
    event.preventDefault();
    openWindow(opener.dataset.openWindow);
  });

  // Escape closes the maximized state of the active window.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const active = document.querySelector('.window.is-active.is-maximized');
    if (active) toggleMaximize(active.id);
  });
}
