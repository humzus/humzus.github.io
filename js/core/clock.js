/**
 * clock.js — keeps every [data-clock] element showing the current time.
 */

const formatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export function initClock(root = document) {
  const clocks = root.querySelectorAll('[data-clock]');
  if (!clocks.length) return;

  const tick = () => {
    const now = new Date();
    clocks.forEach((el) => {
      el.textContent = formatter.format(now).replace(',', '');
      el.dateTime = now.toISOString();
    });
  };

  tick();
  setInterval(tick, 15_000);
}
