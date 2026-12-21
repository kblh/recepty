import { el } from './dom.js';
import { iconHeart } from './icons.js';
import { courseIcon } from './course-icons.js';
import { prefs } from '../prefs.js';
import { routeHref } from '../router.js';

const isCuisine = (t) => t.family === 'cuisine';

// recipeCard(recipe, typeById) -> <a class="card-recipe">: course icon (sun if none), first course tag, name, cuisine line.
export function recipeCard(recipe, typeById, favorites = new Set()) {
  const types = recipe.tags.map((t) => typeById.get(t)).filter(Boolean);
  const course = types.find((t) => !isCuisine(t));
  const cuisine = types.find(isCuisine);
  return el('a', { class: 'card-recipe', href: routeHref({ name: 'recipe', id: recipe.id }) },
    courseIcon(recipe.tags),
    favorites.has(recipe.id) ? el('span', { class: 'card-fav', role: 'img', 'aria-label': 'Oblíbený recept' }, iconHeart()) : null,
    course ? el('div', {}, el('span', { class: 'tag tag--category tag--small' }, course.name)) : null,
    el('h3', {}, recipe.name),
    cuisine ? el('span', { class: 'card-meta' }, cuisine.name) : null);
}

export function recipeGrid(recipes, typeById, emptyText) {
  const favorites = new Set(prefs.getFavorites());
  return el('div', { class: 'recipe-grid' },
    recipes.length ? recipes.map((r) => recipeCard(r, typeById, favorites)) : el('p', { class: 'empty' }, emptyText));
}
