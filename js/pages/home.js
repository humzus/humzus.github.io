/**
 * home.js — entry point for index.html.
 * Fills the welcome and system.info windows from the profile data.
 */
import { startOS } from '../main.js';
import { profile } from '../data/profile.js';
import { escapeHTML } from '../core/dom.js';

function renderWelcome() {
  document.querySelectorAll('[data-profile]').forEach((el) => {
    el.textContent = profile[el.dataset.profile] ?? '';
  });

  const photo = document.querySelector('[data-profile-photo]');
  photo.src = profile.photo;
  photo.alt = profile.photoAlt;
}

function renderFacts() {
  const list = document.querySelector('[data-facts]');
  list.innerHTML = profile.quickFacts
    .map(({ label, value }) => `<div class="facts__row"><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`)
    .join('');
}

renderWelcome();
renderFacts();
startOS('home');
