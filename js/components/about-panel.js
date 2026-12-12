/**
 * about-panel.js — renders the "About_Me.txt" window: the profile
 * information split into tabs, so only one category is on screen at
 * a time. Switching tabs emits "about:tab" (used by achievements).
 */
import { profile } from '../data/profile.js';
import { escapeHTML, visibleLinks } from '../core/dom.js';
import { emit } from '../core/events.js';

const timeline = (items, titleKey, subKey) => `
  <ol class="timeline" role="list">
    ${items
      .map(
        (item) => `
      <li class="timeline__item">
        <p class="timeline__period">${escapeHTML(item.period)}</p>
        <div>
          <p class="timeline__title">${escapeHTML(item[titleKey])}</p>
          <p class="timeline__sub">${escapeHTML(item[subKey])}</p>
          <p class="timeline__details">${escapeHTML(item.details)}</p>
        </div>
      </li>`,
      )
      .join('')}
  </ol>`;

const skills = () =>
  profile.skills
    .map(
      (group) => `
    <div class="skill-group">
      <h3 class="label">${escapeHTML(group.group)}</h3>
      <ul class="skill-list" role="list">
        ${group.items
          .map(
            (skill) => `
          <li class="skill">
            <span class="skill__name">${escapeHTML(skill.name)}</span>
            <span class="skill__meter" role="meter" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${skill.level}"
                  aria-label="${escapeHTML(skill.name)}: ${skill.level} out of 5">
              ${Array.from({ length: 5 }, (_, i) => `<i class="${i < skill.level ? 'is-on' : ''}"></i>`).join('')}
            </span>
          </li>`,
          )
          .join('')}
      </ul>
    </div>`,
    )
    .join('');

function more() {
  const links = visibleLinks(profile.links);
  return `
    <h3 class="label">Interests</h3>
    <ul class="tags" role="list">${profile.interests.map((i) => `<li class="tag">${escapeHTML(i)}</li>`).join('')}</ul>
    ${
      links.length
        ? `<h3 class="label">Links</h3>
           <ul class="plain-list" role="list">${links.map((l) => `<li><a href="${escapeHTML(l.url)}" target="_blank" rel="noopener">${escapeHTML(l.label)} ↗</a></li>`).join('')}</ul>`
        : ''
    }`;
}

const bio = () => `
  <dl class="bio-facts">
    ${profile.bioFacts
      .map((f) => `<div class="bio-facts__item"><dt class="label">${escapeHTML(f.label)}</dt><dd>${escapeHTML(f.value)}</dd></div>`)
      .join('')}
  </dl>
  ${profile.bio.map((p) => `<p class="about-prose">${escapeHTML(p)}</p>`).join('')}
  ${profile.quote ? `<blockquote class="about-quote"><p>${escapeHTML(profile.quote)}</p></blockquote>` : ''}`;

const TABS = [
  { id: 'bio', label: 'Bio', render: bio },
  { id: 'education', label: 'Education', render: () => timeline(profile.education, 'school', 'degree') },
  { id: 'experience', label: 'Experience', render: () => timeline(profile.activities, 'title', 'org') },
  { id: 'skills', label: 'Skills', render: skills },
  { id: 'more', label: 'More', render: more },
];

export function renderAboutPanel(container) {
  container.innerHTML = `
    <header class="about-header">
      <img class="about-header__photo" src="${escapeHTML(profile.photo)}" alt="${escapeHTML(profile.photoAlt)}" width="56" height="56">
      <div>
        <h2 class="about-header__name display">${escapeHTML(profile.name)}</h2>
        <p class="about-header__tagline">${escapeHTML(profile.tagline)}</p>
      </div>
    </header>
    <div class="tabs" role="tablist" aria-label="About me">
      ${TABS.map(
        (tab, i) => `<button class="tabs__tab" type="button" role="tab" id="tab-${tab.id}" aria-controls="panel-${tab.id}"
                       aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${tab.label}</button>`,
      ).join('')}
    </div>
    ${TABS.map(
      (tab, i) => `<section class="tabs__panel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}"
                     tabindex="0" ${i === 0 ? '' : 'hidden'}>${tab.render()}</section>`,
    ).join('')}
  `;

  const tabs = [...container.querySelectorAll('[role="tab"]')];

  function select(tab, focus = false) {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
      container.querySelector(`#${t.getAttribute('aria-controls')}`).hidden = !selected;
    });
    if (focus) tab.focus();
    emit('about:tab', { id: tab.id.replace('tab-', ''), total: tabs.length });
  }

  container.querySelector('[role="tablist"]').addEventListener('click', (event) => {
    const tab = event.target.closest('[role="tab"]');
    if (tab) select(tab);
  });

  // Arrow keys move between tabs (standard tab pattern).
  container.querySelector('[role="tablist"]').addEventListener('keydown', (event) => {
    const index = tabs.indexOf(document.activeElement);
    if (index < 0) return;
    const moves = { ArrowRight: 1, ArrowLeft: -1, Home: -index, End: tabs.length - 1 - index };
    if (!(event.key in moves)) return;
    event.preventDefault();
    select(tabs[(index + moves[event.key] + tabs.length) % tabs.length], true);
  });

  // Tells about.js which tab is shown first and how many there are.
  return { first: TABS[0].id, total: tabs.length };
}
