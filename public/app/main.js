import { startRouter } from './router.js';
import { renderHome, openSearch, applyPendingSearch } from './views/home.js';
import { renderRecipe } from './views/recipe.js';
import { renderIngredient } from './views/ingredient.js';
import { renderType } from './views/type.js';
import { renderNotFound } from './views/notfound.js';
import { renderCooking } from './views/cooking.js';
import { loadStore } from './store.js';
import { initTheme } from './theme.js';
import { registerSw } from './sw-register.js';
import { createWakeLockController } from './wake-lock.js';
import { prefs } from './prefs.js';
import { el } from './ui/dom.js';
import { renderHeader } from './ui/header.js';

const views = { home: renderHome, recipe: renderRecipe, cooking: renderCooking, ingredient: renderIngredient, type: renderType, notfound: renderNotFound };

const root = document.getElementById('app');

function placeholder(route) {
  return el('div', { class: 'page' }, renderHeader(), el('h1', {}, `Cesta: ${route.name}${route.id ? ' / ' + route.id : ''}`));
}

async function main() {
  initTheme();
  let store;
  try { store = await loadStore(); }
  catch (e) { root.replaceChildren(el('p', { class: 'page' }, 'Data se nepodařilo načíst.')); console.error(e); return; }
  // Reopen where the user left off (e.g. a PWA relaunch drops the hash).
  if (!location.hash || location.hash === '#' || location.hash === '#/') {
    const last = prefs.getLastRecipeHash();
    if (last) history.replaceState(null, '', last);
  }
  startRouter((route) => {
    prefs.setLastRecipeHash(route.name === 'recipe' || route.name === 'cooking' ? location.hash : null);
    const view = views[route.name] ?? placeholder;
    root.replaceChildren(view(route, store));
    window.scrollTo(0, 0);
    root.querySelector('h1')?.setAttribute('tabindex', '-1');
    root.querySelector('h1')?.focus({ preventScroll: true });
    if (route.name === 'home') applyPendingSearch();
    document.title = (root.querySelector('h1')?.textContent ?? 'Recepty') + ' – Recepty';
  });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
  });
  registerSw({ onUpdate: (apply) => apply() });
}

// Keep the screen on while the app is open (Screen Wake Lock; silently skipped where unsupported or refused).
function initWakeLock() {
  if (!('wakeLock' in navigator)) return;
  const wake = createWakeLockController({
    request: () => navigator.wakeLock.request('screen'),
    isVisible: () => document.visibilityState === 'visible',
  });
  document.addEventListener('visibilitychange', () => wake.onVisible()); // the system drops the lock on hide
  wake.enable();
}

main();
initWakeLock();
