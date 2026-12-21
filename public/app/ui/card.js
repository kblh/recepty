import { el } from './dom.js';
import { cardSun } from './icons.js';
import { routeHref } from '../router.js';

const isCuisine = (t) => t.family === 'cuisine';

// recipeCard(recipe, typeById) -> <a class="card-recipe">: sun ornament, first course tag, name, cuisine line.
export function recipeCard(recipe, typeById) {
  const types = recipe.tags.map((t) => typeById.get(t)).filter(Boolean);
  const course = types.find((t) => !isCuisine(t));
  const cuisine = types.find(isCuisine);
  return el('a', { class: 'card-recipe', href: routeHref({ name: 'recipe', id: recipe.id }) },
    cardSun(),
    course ? el('div', {}, el('span', { class: 'tag tag--category tag--small' }, course.name)) : null,
    el('h3', {}, recipe.name),
    cuisine ? el('span', { class: 'card-meta' }, cuisine.name) : null);
}

export function recipeGrid(recipes, typeById, emptyText) {
  return el('div', { class: 'recipe-grid' },
    recipes.length ? recipes.map((r) => recipeCard(r, typeById)) : el('p', { class: 'empty' }, emptyText));
}
