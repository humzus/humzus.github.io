/**
 * dom.js — small DOM helpers shared by the page scripts and components.
 */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escapes text before it is placed inside an HTML template string. */
export function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

/** Shorthand for querySelector that throws a helpful error when missing. */
export function $(selector, root = document) {
  const el = root.querySelector(selector);
  if (!el) throw new Error(`HamzaOS: element not found: ${selector}`);
  return el;
}

/** Only keeps links that have a URL, so empty placeholders stay hidden. */
export function visibleLinks(links = []) {
  return links.filter((link) => link.url);
}
