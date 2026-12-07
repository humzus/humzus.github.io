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

const DESKTOP_QUERY = window.matchMedia('(min-width: 900px)');
const windows = new Map(); // id -> { el, taskButton, state }
let zIndex = 10;
let taskbar = null;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/* ---------- Building ---------- */

function buildTitleBar(win) {
  const title = win.dataset.title || 'Untitled';
  const titleId = `${win.id}-title`;
  win.setAttribute('aria-labelledby', titleId);

  const bar = document.createElement('div');
  bar.className = 'window__titlebar';
  bar.innerHTML = `
    <span class="window__icon">${icon(win.dataset.windowIcon || 'file')}</span>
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

export function openWindow(id) {
  const entry = windows.get(id);
  if (!entry) return;
  const wasClosed = entry.state !== 'open';
  setState(id, 'open');
  focusWindow(id);
  if (wasClosed) {
    entry.el.classList.remove('is-opening');
    void entry.el.offsetWidth; // restart the open animation
    entry.el.classList.add('is-opening');
    emit('window:open', { id });
  }
  if (!DESKTOP_QUERY.matches) entry.el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function minimizeWindow(id) {
  setState(id, 'minimized');
  emit('window:minimize', { id });
}

export function closeWindow(id) {
  const entry = windows.get(id);
  if (!entry) return;
  entry.el.classList.remove('is-maximized');
  setState(id, 'closed');
  emit('window:close', { id });
}

export function toggleMaximize(id) {
  const entry = windows.get(id);
  if (!entry || !DESKTOP_QUERY.matches) return;
  const maximized = entry.el.classList.toggle('is-maximized');
  focusWindow(id);
  if (maximized) emit('window:maximize', { id });
}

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

  // Stack windows in document order, so the last one starts on top.
  windows.forEach((_, id) => focusWindow(id));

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
