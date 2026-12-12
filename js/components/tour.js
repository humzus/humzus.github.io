/**
 * tour.js — the guided tour engine.
 *
 * Shows one step at a time in a small card, highlights the element the
 * step is about with a spotlight ring, and moves on when the visitor
 * does what the step asks. Progress is saved in localStorage, so the
 * tour continues across pages. The steps themselves are in tour-steps.js.
 *
 * A step can have:
 *   page         'home' | 'about' | 'projects': where the step happens
 *   title, text  card content (text may be a function returning HTML)
 *   mobileText   replaces text on small screens
 *   target       CSS selector of the element to highlight
 *   achievement  the step is done when the visitor earns this achievement
 *                during the tour (earning it again counts, so returning
 *                visitors still have to do the task)
 *   until        { event, test }: or when this event fires
 *   count        { event, key(detail), need }: or after `need` different
 *                keys were seen during the step (e.g. six commands)
 *   progress(n)  short progress text, refreshed on progressEvents; count
 *                steps get the current count
 *
 * A step with a task shows no Next button until the task is done. Steps
 * finished earlier in the same tour stay finished, so Back never locks.
 *   prepare()    runs when the step starts (e.g. open a window)
 *   action()     what "Do it for me" does; fallbackMs later the step is
 *                completed anyway, so a visitor can never get stuck
 *   after()      runs when leaving the step
 */
import { on } from '../core/events.js';
import { unlock, getProgress } from '../core/achievements.js';
import { icon } from '../core/icons.js';
import { escapeHTML } from '../core/dom.js';
import { site } from '../data/site.js';
import { play } from '../core/sound.js';

const STORAGE_KEY = 'hamzaos:tour:v1';
const DESKTOP_QUERY = window.matchMedia('(min-width: 900px)');
const AUTO_ADVANCE_MS = 1600;
const INVITE_DELAY_MS = 900;
const GAP = 16;

/* ---------- Saved state: { status: 'active' | 'dismissed' | 'done', step, completed: [step indexes] } ---------- */
function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function save(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage blocked: the tour then only lasts for this page */
  }
}

const pageInfo = (id) => site.nav.find((item) => item.id === id) ?? site.nav[0];
const overlap = (a, b) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) *
  Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

const isTaskStep = (step) => Boolean(step.achievement || step.until || step.count);

export function initTour(page, steps) {
  let state = load();
  let index = -1;
  let done = false;
  let completed = new Set(state.completed ?? []); // steps finished in this tour
  const counted = new Set(); // keys seen during the current count step
  let autoTimer = null;
  let fallbackTimer = null;
  let frame = null;

  /* ---------- Elements ---------- */
  const ring = document.createElement('div');
  ring.className = 'tour-ring';
  ring.hidden = true;

  const card = document.createElement('section');
  card.className = 'tour-card';
  card.setAttribute('aria-label', 'Guided tour');
  card.hidden = true;

  document.body.append(ring, card);

  const current = () => steps[index];
  const textOf = (step) => {
    const text = !DESKTOP_QUERY.matches && step.mobileText ? step.mobileText : step.text;
    return typeof text === 'function' ? text() : text;
  };

  /* ---------- Spotlight ring follows its target every frame ---------- */
  function targetOf(step) {
    if (!step?.target) return null;
    const el = document.querySelector(step.target);
    if (!el || !el.getClientRects().length) return null;
    return el;
  }

  /* The ring sits above every window, so hide it when something else
     (like the image viewer) covers the middle of its target. */
  function isCovered(el, r) {
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return false;
    const hit = document.elementFromPoint(x, y);
    return Boolean(hit) && !el.contains(hit) && !hit.contains(el) && !card.contains(hit);
  }

  function track() {
    const el = targetOf(travelStep ?? current());
    if (el && !isCovered(el, el.getBoundingClientRect())) {
      const r = el.getBoundingClientRect();
      ring.hidden = false;
      ring.style.transform = `translate(${r.left - 6}px, ${r.top - 6}px)`;
      ring.style.width = `${r.width + 12}px`;
      ring.style.height = `${r.height + 12}px`;
    } else {
      ring.hidden = true;
    }
    frame = requestAnimationFrame(track);
  }

  /** Puts the card in the corner where it covers the target the least. */
  function placeCard() {
    if (!DESKTOP_QUERY.matches) {
      card.style.left = card.style.top = '';
      return;
    }
    const w = card.offsetWidth;
    const h = card.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const top = 40 + GAP;
    const bottom = vh - 52 - GAP - h;
    const candidates = [
      { left: vw - w - GAP, top: bottom },
      { left: GAP, top: bottom },
      { left: 120, top },
    ];
    const el = targetOf(travelStep ?? current());
    let best = candidates[0];
    if (el) {
      const r = el.getBoundingClientRect();
      const box = { left: r.left - 12, right: r.right + 12, top: r.top - 12, bottom: r.bottom + 12 };
      best = candidates
        .map((c) => ({ ...c, cost: overlap(box, { left: c.left, right: c.left + w, top: c.top, bottom: c.top + h }) }))
        .sort((a, b) => a.cost - b.cost)[0];
    }
    card.style.left = `${Math.max(GAP, best.left)}px`;
    card.style.top = `${Math.max(top, best.top)}px`;
  }

  /* ---------- Rendering ---------- */
  function renderCard({ stepLabel, title, text, status = '', buttons, progress, back = index > 0 }) {
    card.innerHTML = `
      <div class="tour-card__top">
        <span class="tour-card__step"><span>${stepLabel}</span></span>
        <button class="tour-card__close" type="button" data-tour="end" aria-label="End the tour">${icon('close')}</button>
      </div>
      ${progress === undefined ? '' : `<div class="tour-card__bar"><span style="width: ${progress}%"></span></div>`}
      <div class="tour-card__body">
        <h2 class="tour-card__title">${title}</h2>
        <p class="tour-card__text">${text}</p>
        <p class="tour-card__status" data-tour-status aria-live="polite">${status}</p>
      </div>
      <div class="tour-card__actions">
        ${back ? `<button class="btn btn--ghost tour-card__back" type="button" data-tour="back">${icon('arrowLeft')} Back</button>` : ''}
        <span class="tour-card__spacer"></span>
        ${buttons}
      </div>
    `;
    card.hidden = false;
    placeCard();
    setTimeout(placeCard, 350); // windows may still be animating in
  }

  function statusFor(step) {
    if (done) {
      return step.achievement
        ? `${icon('trophy')} Unlocked: ${escapeHTML(achievementTitle(step.achievement))}`
        : `${icon('sparkle')} Done!`;
    }
    return step.progress ? step.progress(counted.size) : '';
  }

  function achievementTitle(id) {
    return getProgress().list.find((a) => a.id === id)?.title ?? id;
  }

  function renderStep() {
    const step = current();
    const isLast = index === steps.length - 1;
    const isTask = isTaskStep(step);
    const buttons = [
      isTask && !done && step.action ? '<button class="btn" type="button" data-tour="do">Do it for me</button>' : '',
      !isTask || done
        ? `<button class="btn btn--primary" type="button" data-tour="next">${isLast ? 'Finish' : 'Next'}</button>`
        : '',
    ].join('');

    renderCard({
      stepLabel: `Guide ${String(index + 1).padStart(2, '0')} / ${steps.length}`,
      progress: ((index + (done ? 1 : 0)) / steps.length) * 100,
      title: step.title,
      text: textOf(step),
      status: statusFor(step),
      buttons,
    });
    card.classList.toggle('is-done', done);
  }

  /* A step on another page: ask the visitor to go there. */
  let travelStep = null;
  function renderTravel(step) {
    const info = pageInfo(step.page);
    travelStep = { target: `.menubar__link[href="${info.href}"]` };
    renderCard({
      stepLabel: `Guide ${String(index + 1).padStart(2, '0')} / ${steps.length}`,
      progress: (index / steps.length) * 100,
      title: `Next stop: ${escapeHTML(info.label)}`,
      text: `This part of the tour is on the <strong>${escapeHTML(info.label)}</strong> page.`,
      buttons: `<a class="btn btn--primary" href="${info.href}">Go to ${escapeHTML(info.label)}</a>`,
    });
  }

  /* ---------- Step flow ---------- */
  function clearTimers() {
    clearTimeout(autoTimer);
    clearTimeout(fallbackTimer);
  }

  function showStep(i) {
    clearTimers();
    index = i;
    done = false;
    travelStep = null;
    counted.clear();
    persist('active', i);

    const step = current();
    if (!step) {
      finish();
      return;
    }
    if (step.page !== page) {
      renderTravel(step);
      return;
    }

    step.prepare?.();
    done = completed.has(i);
    renderStep();
    play('tour');

    if (!DESKTOP_QUERY.matches) {
      setTimeout(() => targetOf(step)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
    }
  }

  function complete() {
    if (done) return;
    done = true;
    completed.add(index);
    persist('active', index);
    clearTimers();
    if (!current().achievement) play('success'); // achievements play their own chime
    renderStep();
    if (index < steps.length - 1) autoTimer = setTimeout(next, AUTO_ADVANCE_MS);
  }

  function next() {
    clearTimers();
    current()?.after?.();
    showStep(index + 1);
  }

  /** Goes back one step. A finished step shows as done, with Next. */
  function back() {
    if (index <= 0) return;
    clearTimers();
    current()?.after?.();
    showStep(index - 1);
  }

  function doItForMe() {
    const step = current();
    step.action?.();
    // Whatever happens, never leave the visitor stuck on this step.
    fallbackTimer = setTimeout(() => {
      if (step !== current() || done) return;
      if (step.achievement) unlock(step.achievement);
      complete();
    }, step.fallbackMs ?? 700);
  }

  function persist(status, step) {
    state = { status, step, completed: [...completed] };
    save(state);
  }

  function hide() {
    clearTimers();
    card.hidden = true;
    ring.hidden = true;
    index = -1;
    travelStep = null;
  }

  function finish() {
    save({ status: 'done', step: 0 });
    hide();
  }

  function end() {
    persist('dismissed', Math.max(index, 0));
    hide();
  }

  function start(fromStep = 0) {
    if (fromStep === 0) completed = new Set(); // a fresh tour: every task again
    showStep(fromStep);
  }

  function showInvite() {
    renderCard({
      stepLabel: 'Guide',
      title: 'First time here?',
      text: `A two-minute tour shows you around and unlocks all ${getProgress().total} achievements.`,
      back: false,
      buttons: `
        <button class="btn btn--ghost" type="button" data-tour="end">Skip</button>
        <button class="btn btn--primary" type="button" data-tour="start">Start tour</button>`,
    });
  }

  /* ---------- Events ---------- */
  card.addEventListener('click', (event) => {
    const action = event.target.closest('[data-tour]')?.dataset.tour;
    if (action === 'next') next();
    if (action === 'back') back();
    if (action === 'do') doItForMe();
    if (action === 'end') end();
    if (action === 'start') start(0);
  });

  // Entry point: the Tour button in the menu bar.
  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-tour-start]')) return;
    event.preventDefault();
    const saved = load();
    if (index >= 0) return; // already running
    const resumable = saved.status === 'dismissed' && saved.step > 0 && saved.step < steps.length;
    start(resumable ? saved.step : 0);
  });

  on('achievement:earn', ({ id }) => {
    const step = current();
    if (step && step.page === page && step.achievement === id) complete();
  });

  // Steps that finish on other events, and steps that show live progress.
  const eventNames = new Set(steps.flatMap((s) => [s.until?.event, s.count?.event, ...(s.progressEvents ?? [])]).filter(Boolean));
  eventNames.forEach((name) => {
    on(name, (detail) => {
      const step = current();
      if (!step || step.page !== page) return;
      if (done) return;
      if (step.until?.event === name && step.until.test(detail)) return complete();
      if (step.count?.event === name) {
        counted.add(step.count.key(detail));
        if (counted.size >= step.count.need) return complete();
      }
      if (step.count?.event === name || step.progressEvents?.includes(name)) {
        const status = card.querySelector('[data-tour-status]');
        if (status) status.innerHTML = statusFor(step);
      }
    });
  });

  window.addEventListener('resize', () => !card.hidden && placeCard());
  frame = requestAnimationFrame(track);

  /* ---------- Start up ---------- */
  if (state.status === 'active') {
    showStep(Math.min(state.step ?? 0, steps.length));
  } else if (!state.status) {
    setTimeout(() => index < 0 && card.hidden && showInvite(), INVITE_DELAY_MS);
  }
}
