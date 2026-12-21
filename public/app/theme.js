import { prefs } from './prefs.js';

export function currentTheme() { return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'; }

export function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#15232B' : '#F5EBDC');
}

// Stored choice, else the OS preference.
export function initTheme() {
  const stored = prefs.getTheme();
  applyTheme(stored ?? (globalThis.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
}
