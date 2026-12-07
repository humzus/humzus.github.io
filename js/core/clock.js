/**
 * clock.js — keeps the menu bar clock and the big desktop clock current.
 *   [data-clock]       "Mon 7 Dec 12:38"   (menu bar)
 *   [data-clock-time]  "12:38"             (desktop poster)
 *   [data-clock-date]  "Monday, 7 December 2026"
 */

const short = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const time = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' });
const long = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export function initClock(root = document) {
  const fill = (selector, format) =>
    root.querySelectorAll(selector).forEach((el) => {
      el.textContent = format;
    });

  const tick = () => {
    const now = new Date();
    fill('[data-clock]', short.format(now).replace(',', ''));
    fill('[data-clock-time]', time.format(now));
    fill('[data-clock-date]', long.format(now));
    root.querySelectorAll('[data-clock]').forEach((el) => (el.dateTime = now.toISOString()));
  };

  tick();
  setInterval(tick, 10_000);
}
