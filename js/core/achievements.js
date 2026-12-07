/**
 * achievements.js — tracks what the visitor has done and unlocks
 * achievements. Progress is saved in localStorage, so it carries over
 * between pages and visits.
 *
 * It listens to events from other modules (see events.js), so the window
 * manager, terminal and explorer never need to know achievements exist.
 */
import { achievements } from '../data/achievements.js';
import { projects } from '../data/projects.js';
import { on, emit } from './events.js';
import { icon } from './icons.js';
import { escapeHTML } from './dom.js';
import { play } from './sound.js';
import { toggleArcade } from './theme.js';

const STORAGE_KEY = 'hamzaos:progress:v1';
const PAGES = ['home', 'about', 'projects'];
const POWER_USER_COMMANDS = 6;
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const TOAST_MS = 3200;

const emptyState = () => ({ unlocked: {}, pages: [], commands: [], projects: [] });

/* ---------- Persistence ---------- */
function load() {
  try {
    return { ...emptyState(), ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return emptyState();
  }
}

let state = load();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* Storage can be blocked (private mode); progress then lasts one page. */
  }
}

/** Adds a value to one of the state lists and returns the list's new size. */
function remember(list, value) {
  if (!state[list].includes(value)) {
    state[list].push(value);
    save();
  }
  return state[list].length;
}

/* ---------- Public API ---------- */
export const isUnlocked = (id) => Boolean(state.unlocked[id]);

/** Counters used by the tour to show progress, e.g. "4 of 6 commands". */
export const getStats = () => ({ commands: state.commands.length, projects: state.projects.length });

export function getProgress() {
  const unlocked = achievements.filter((a) => isUnlocked(a.id)).length;
  return { unlocked, total: achievements.length, list: achievements.map((a) => ({ ...a, unlocked: isUnlocked(a.id) })) };
}

/**
 * Called whenever the visitor does something that earns an achievement.
 * 'achievement:earn' fires every time, even for one already unlocked, so
 * the tour can tell that the task was really done.
 */
export function unlock(id) {
  const achievement = achievements.find((a) => a.id === id);
  if (!achievement) return;
  emit('achievement:earn', { id });
  if (isUnlocked(id)) return;

  state.unlocked[id] = Date.now();
  save();
  notify({ icon: achievement.icon, label: 'Achievement unlocked', title: achievement.title, sound: 'achievement' });
  renderPanel();
  emit('achievement:unlock', { id });

  const othersDone = achievements.every((a) => a.id === 'root' || isUnlocked(a.id));
  if (othersDone) unlock('root');
}

function reset() {
  state = emptyState();
  save();
  renderPanel();
  emit('achievement:reset');
}

/* ---------- Toast notifications ---------- */
const toastQueue = [];
let toastRegion = null;
let toastBusy = false;

/** Shows a toast: { icon, label, title, sound }. Toasts queue up one at a time. */
export function notify(message) {
  toastQueue.push(message);
  if (!toastBusy) nextToast();
}

function nextToast() {
  const message = toastQueue.shift();
  if (!message || !toastRegion) {
    toastBusy = false;
    return;
  }
  toastBusy = true;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <span class="toast__icon">${icon(message.icon)}</span>
    <span class="toast__text">
      <span class="toast__label">${escapeHTML(message.label)}</span>
      <span class="toast__title">${escapeHTML(message.title)}</span>
    </span>`;
  toastRegion.append(toast);
  if (message.sound) play(message.sound);

  setTimeout(() => {
    toast.classList.add('is-leaving');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
    setTimeout(() => toast.remove(), 400); // in case the animation never runs
    setTimeout(nextToast, 250);
  }, TOAST_MS);
}

/* ---------- Menu bar panel ---------- */
let panel = null;
let toggle = null;

function renderPanel() {
  const { unlocked, total, list } = getProgress();
  document.querySelectorAll('[data-achievement-count]').forEach((el) => (el.textContent = `${unlocked}/${total}`));
  if (!panel) return;

  panel.innerHTML = `
    <div class="achievements__header">
      <h2 class="achievements__title">Achievements</h2>
      <span class="achievements__count">${unlocked} / ${total}</span>
    </div>
    <div class="achievements__progress" role="progressbar" aria-valuemin="0" aria-valuemax="${total}"
         aria-valuenow="${unlocked}" aria-label="Achievements unlocked">
      <span style="width: ${(unlocked / total) * 100}%"></span>
    </div>
    <ul class="achievements__list" role="list">
      ${list
        .map((a) => {
          const hidden = a.secret && !a.unlocked;
          return `
          <li class="achievement ${a.unlocked ? 'is-unlocked' : ''}">
            <span class="achievement__icon">${icon(a.unlocked ? a.icon : 'lock')}</span>
            <span>
              <span class="achievement__title">${hidden ? '???' : escapeHTML(a.title)}</span>
              <span class="achievement__desc">${hidden ? 'A secret. Keep exploring.' : escapeHTML(a.description)}</span>
            </span>
            <span class="visually-hidden">${a.unlocked ? '(unlocked)' : '(locked)'}</span>
          </li>`;
        })
        .join('')}
    </ul>
    <button class="achievements__reset" type="button" data-achievements-reset>Reset progress</button>
  `;
}

function setPanelOpen(open) {
  panel.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
}

function initPanel() {
  panel = document.querySelector('[data-achievements-panel]');
  toggle = document.querySelector('[data-achievements-toggle]');
  if (!panel || !toggle) return;

  toggle.addEventListener('click', () => setPanelOpen(panel.hidden));
  panel.addEventListener('click', (event) => {
    if (event.target.closest('[data-achievements-reset]') && window.confirm('Reset all achievement progress?')) reset();
  });
  document.addEventListener('click', (event) => {
    if (!panel.hidden && !panel.contains(event.target) && !toggle.contains(event.target)) setPanelOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      setPanelOpen(false);
      toggle.focus();
    }
  });
}

/* ---------- Rules: which events unlock what ---------- */
function wireRules() {
  on('window:drag', () => unlock('drag'));
  on('window:minimize', () => unlock('minimize'));
  on('window:maximize', () => unlock('maximize'));
  on('window:close', () => unlock('close'));
  on('viewer:open', () => unlock('viewer'));

  on('terminal:command', ({ name }) => {
    unlock('shell');
    if (name === 'sudo') unlock('sudo');
    if (name === 'github') unlock('source');
    if (remember('commands', name) >= POWER_USER_COMMANDS) unlock('power-user');
  });

  on('project:open', ({ id }) => {
    if (remember('projects', id) >= projects.length) unlock('reviewer');
  });

  // Links and buttons can unlock things directly: data-achievement="source"
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-achievement]');
    if (trigger) unlock(trigger.dataset.achievement);
  });

  // The Konami code, typed anywhere outside a text field.
  const recentKeys = [];
  document.addEventListener('keydown', (event) => {
    if (event.target instanceof Element && event.target.matches('input, textarea')) return;
    recentKeys.push(event.key.length === 1 ? event.key.toLowerCase() : event.key);
    if (recentKeys.length > KONAMI.length) recentKeys.shift();
    if (recentKeys.join() === KONAMI.join()) {
      recentKeys.length = 0;
      // The code switches the whole OS into Arcade mode (and back).
      const arcade = toggleArcade();
      if (isUnlocked('konami')) {
        notify({ icon: 'gamepad', label: 'Cheat code', title: arcade ? 'Arcade mode on' : 'Arcade mode off' });
      }
      unlock('konami');
    }
  });
}

export function initAchievements(page) {
  toastRegion = document.createElement('div');
  toastRegion.className = 'toasts';
  toastRegion.setAttribute('role', 'status');
  toastRegion.setAttribute('aria-live', 'polite');
  document.body.append(toastRegion);

  initPanel();
  renderPanel();
  wireRules();

  unlock('boot');
  if (PAGES.includes(page) && remember('pages', page) >= PAGES.length) unlock('tourist');
}
