import { el } from '../ui/dom.js';
import { renderHeader, backLink } from '../ui/header.js';
import { renderFooter } from '../ui/footer.js';
import { recipeGrid } from '../ui/card.js';
import { renderBlocks } from '../markdown.js';
import { countLabel } from '../plural.js';
import { renderNotFound } from './notfound.js';

export function renderIngredient(route, store) {
  const ing = store.ingredientById.get(route.id);
  if (!ing) return renderNotFound();
  const recipes = ing.recipes.map((id) => store.recipeById.get(id)).filter(Boolean);
  return el('div', { class: 'page' },
    renderHeader({ left: backLink('#/', 'Zpět na recepty') }),
    el('section', { class: 'hero hero--left' }, el('p', { class: 'eyebrow' }, 'Surovina'), el('h1', {}, ing.name),
      ing.note.length ? el('div', { class: 'prose' }, renderBlocks(ing.note)) : null),
    el('section', { class: 'results' },
      el('div', { class: 'results__head' }, el('h2', {}, 'Recepty s touto surovinou'), el('span', { class: 'results__count' }, countLabel(recipes.length))),
      recipeGrid(recipes, store.typeById, 'Zatím žádný recept.')),
    renderFooter());
}
