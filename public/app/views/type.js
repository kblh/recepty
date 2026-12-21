import { el } from '../ui/dom.js';
import { renderHeader, backLink } from '../ui/header.js';
import { renderFooter } from '../ui/footer.js';
import { recipeGrid } from '../ui/card.js';
import { countLabel } from '../plural.js';
import { renderNotFound } from './notfound.js';

export function renderType(route, store) {
  const type = store.typeById.get(route.id);
  if (!type) return renderNotFound();
  const recipes = type.recipes.map((id) => store.recipeById.get(id)).filter(Boolean);
  return el('div', { class: 'page' },
    renderHeader({ left: backLink('#/', 'Zpět na recepty') }),
    el('section', { class: 'hero hero--left' }, el('p', { class: 'eyebrow' }, type.family === 'cuisine' ? 'Kuchyně' : 'Typ jídla'), el('h1', {}, type.name)),
    el('section', { class: 'results' },
      el('div', { class: 'results__head' }, el('h2', {}, 'Recepty'), el('span', { class: 'results__count' }, countLabel(recipes.length))),
      recipeGrid(recipes, store.typeById, 'Zatím žádný recept.')),
    renderFooter());
}
