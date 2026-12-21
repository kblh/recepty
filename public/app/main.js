import { startRouter } from './router.js';
import { loadStore } from './store.js';
import { initTheme } from './theme.js';
import { registerSw } from './sw-register.js';
import { el } from './ui/dom.js';
import { renderHeader } from './ui/header.js';

const views = {};   // route.name -> (route, store) => HTMLElement   (filled by views/*.js, see below)
export function registerView(name, fn) { views[name] = fn; }

const root = document.getElementById('app');

function placeholder(route) {
  return el('div', { class: 'page' }, renderHeader(), el('h1', {}, `Cesta: ${route.name}${route.id ? ' / ' + route.id : ''}`));
}

async function main() {
  initTheme();
  let store;
  try { store = await loadStore(); }
  catch (e) { root.replaceChildren(el('p', { class: 'page' }, 'Data se nepodařilo načíst.')); console.error(e); return; }
  startRouter((route) => {
    const view = views[route.name] ?? placeholder;
    root.replaceChildren(view(route, store));
    window.scrollTo(0, 0);
    root.querySelector('h1')?.setAttribute('tabindex', '-1');
    root.querySelector('h1')?.focus({ preventScroll: true });
    document.title = (root.querySelector('h1')?.textContent ?? 'Receptář') + ' – Receptář';
  });
  registerSw({ onUpdate: (apply) => apply() });
}
main();
