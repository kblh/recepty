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

// Sort modes for the "all recipes" tab. Returns a new array. `seed` only matters for 'random'.
const byName = (a, b) => a.name.localeCompare(b.name, 'cs');
const mix = (id, seed) => { // small string hash, seeded
  let h = seed | 0;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 2654435761);
  return (h ^ (h >>> 15)) >>> 0;
};
const SORTERS = {
  az: byName,
  newest: (a, b) => (b.added ?? '').localeCompare(a.added ?? '') || byName(a, b),
  simple: (a, b) => a.ingredients.length - b.ingredients.length || byName(a, b),
};
export function sortRecipes(recipes, mode, seed = 0) {
  const list = [...recipes];
  if (mode === 'random') return list.sort((a, b) => mix(a.id, seed) - mix(b.id, seed));
  return SORTERS[mode] ? list.sort(SORTERS[mode]) : list;
}
