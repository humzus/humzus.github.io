/**
 * profile-sections.js — HTML for each part of the profile, shared by
 * the two About views: the PC-building game (pc-build.js) and the
 * plain reading view, About_Me.txt (about-panel.js).
 * Styles live in css/pages/about.css.
 */
import { profile } from '../data/profile.js';
import { escapeHTML, visibleLinks } from '../core/dom.js';

const paragraphs = (list, className = '') =>
  list.map((p) => `<p${className ? ` class="${className}"` : ''}>${escapeHTML(p)}</p>`).join('');

/** Date of birth and nationality, the paragraph and the quote. */
export const bioSection = () => `
  <dl class="bio-facts">
    ${profile.bioFacts
      .map((f) => `<div class="bio-facts__item"><dt class="label">${escapeHTML(f.label)}</dt><dd>${escapeHTML(f.value)}</dd></div>`)
      .join('')}
  </dl>
  ${paragraphs(profile.bio, 'about-prose')}
  ${profile.quote ? `<blockquote class="about-quote"><p>${escapeHTML(profile.quote)}</p></blockquote>` : ''}`;

export const educationSection = () => `
  <ol class="timeline" role="list">
    ${profile.education
      .map(
        (item) => `
      <li class="timeline__item">
        <p class="timeline__period">${escapeHTML(item.period)}</p>
        <div>
          <p class="timeline__title">${escapeHTML(item.school)}</p>
          <p class="timeline__sub">${escapeHTML(item.degree)}</p>
          <p class="timeline__details">${escapeHTML(item.details)}</p>
        </div>
      </li>`,
      )
      .join('')}
  </ol>`;

/** Skill groups, each skill with five squares (level 1–5). */
export const skillsSection = () =>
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

/** One interest's description, found by id (e.g. "music"). */
export function interestSection(id) {
  const item = profile.interests.find((i) => i.id === id);
  return item ? paragraphs(item.details) : '';
}

/** Links with a URL, or nothing. */
export function linksSection() {
  const links = visibleLinks(profile.links);
  return links.length
    ? `<ul class="plain-list" role="list">${links
        .map((l) => `<li><a href="${escapeHTML(l.url)}" target="_blank" rel="noopener">${escapeHTML(l.label)} ↗</a></li>`)
        .join('')}</ul>`
    : '';
}
