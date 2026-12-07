/**
 * about-panel.js — renders the readable "About_Me.txt" window:
 * the same profile information as the terminal, laid out as a page.
 */
import { profile } from '../data/profile.js';
import { escapeHTML, visibleLinks } from '../core/dom.js';

const section = (title, body) => `
  <section class="about-section">
    <h3 class="about-section__title">${title}</h3>
    ${body}
  </section>`;

const timeline = (items, titleKey, subKey) => `
  <ol class="timeline" role="list">
    ${items
      .map(
        (item) => `
      <li class="timeline__item">
        <p class="timeline__period">${escapeHTML(item.period)}</p>
        <p class="timeline__title">${escapeHTML(item[titleKey])}</p>
        <p class="timeline__sub">${escapeHTML(item[subKey])}</p>
        <p class="timeline__details">${escapeHTML(item.details)}</p>
      </li>`,
      )
      .join('')}
  </ol>`;

const skills = () =>
  profile.skills
    .map(
      (group) => `
    <div class="skill-group">
      <h4 class="skill-group__title">${escapeHTML(group.group)}</h4>
      <ul class="skill-list" role="list">
        ${group.items
          .map(
            (skill) => `
          <li class="skill">
            <span class="skill__name">${escapeHTML(skill.name)}</span>
            <span class="skill__meter" role="meter" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${skill.level}"
                  aria-label="${escapeHTML(skill.name)}: ${skill.level} out of 5" style="--level: ${skill.level}"></span>
          </li>`,
          )
          .join('')}
      </ul>
    </div>`,
    )
    .join('');

export function renderAboutPanel(container) {
  const links = visibleLinks(profile.links);

  container.innerHTML = `
    <header class="about-header">
      <img class="about-header__photo" src="${escapeHTML(profile.photo)}" alt="${escapeHTML(profile.photoAlt)}" width="72" height="72">
      <div>
        <h2 class="about-header__name">${escapeHTML(profile.name)}</h2>
        <p class="about-header__tagline">${escapeHTML(profile.tagline)}</p>
      </div>
    </header>
    ${section('Bio', profile.bio.map((p) => `<p>${escapeHTML(p)}</p>`).join(''))}
    ${section('Education', timeline(profile.education, 'school', 'degree'))}
    ${section('Activities &amp; experience', timeline(profile.activities, 'title', 'org'))}
    ${section('Skills', skills())}
    ${section('Qualifications', `<ul class="check-list">${profile.qualifications.map((q) => `<li>${escapeHTML(q)}</li>`).join('')}</ul>`)}
    ${section('Interests', `<ul class="tags" role="list">${profile.interests.map((i) => `<li class="tag">${escapeHTML(i)}</li>`).join('')}</ul>`)}
    ${links.length ? section('Links', `<ul class="link-list" role="list">${links.map((l) => `<li><a href="${escapeHTML(l.url)}" target="_blank" rel="noopener">${escapeHTML(l.label)}</a></li>`).join('')}</ul>`) : ''}
  `;
}
