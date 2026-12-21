import { fold } from './text.js';

// course / cuisine: tag id or falsy for "all". All conditions combine with AND.
export function filterRecipes(recipes, { query = '', course = null, cuisine = null } = {}) {
  const q = fold(query).trim();
  return recipes.filter((r) =>
    (!course || r.tags.includes(course)) &&
    (!cuisine || r.tags.includes(cuisine)) &&
    (!q || r.search.includes(q)));
}

// Same recipe all day (local date), a different one on other days.
export function recipeOfTheDay(recipes, date = new Date()) {
  if (!recipes.length) return null;
  const day = date.getFullYear() * 372 + date.getMonth() * 31 + date.getDate();
  const h = Math.imul(day ^ (day >>> 7), 2654435761) >>> 0;
  return recipes[h % recipes.length];
}
