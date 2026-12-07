/**
 * events.js — a minimal event bus so modules can talk without importing
 * each other. Example: the window manager emits 'window:close' and the
 * achievements module listens for it.
 */

const PREFIX = 'hamzaos:';

export function emit(name, detail = {}) {
  document.dispatchEvent(new CustomEvent(PREFIX + name, { detail }));
}

export function on(name, handler) {
  const listener = (event) => handler(event.detail);
  document.addEventListener(PREFIX + name, listener);
  return () => document.removeEventListener(PREFIX + name, listener);
}
