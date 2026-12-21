import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterRecipes, recipeOfTheDay } from '../public/app/filters.js';
import { fold } from '../public/app/text.js';

const R = (id, name, tags, ings = '') => ({ id, name, tags, search: fold(`${name} ${ings}`) });
const recipes = [
  R('a', 'Butter Chicken', ['hlavní-jídlo', 'indická-kuchyně'], 'kuře jogurt'),
  R('b', 'Boršč', ['polévka', 'ukrajinská-kuchyně'], 'řepa'),
  R('c', 'Bez tagů', [], ''),
];
const ids = (l) => l.map((r) => r.id);

test('query matches name and ingredients, diacritics/case-insensitive', () => {
  assert.deepEqual(ids(filterRecipes(recipes, { query: 'KURE' })), ['a']);
  assert.deepEqual(ids(filterRecipes(recipes, { query: 'borsc' })), ['b']);
  assert.deepEqual(ids(filterRecipes(recipes, { query: '  ' })), ['a', 'b', 'c']);
});
test('course, cuisine and query combine with AND; no tags only under "all"', () => {
  assert.deepEqual(ids(filterRecipes(recipes, { course: 'polévka' })), ['b']);
  assert.deepEqual(ids(filterRecipes(recipes, { course: 'polévka', cuisine: 'indická-kuchyně' })), []);
  assert.deepEqual(ids(filterRecipes(recipes, { cuisine: 'indická-kuchyně', query: 'butter' })), ['a']);
  assert.deepEqual(ids(filterRecipes(recipes, {})), ['a', 'b', 'c']);
});
test('recipeOfTheDay is stable per day, changes over days, null for empty', () => {
  const d = new Date(2026, 11, 21, 8), d2 = new Date(2026, 11, 21, 23);
  assert.equal(recipeOfTheDay(recipes, d).id, recipeOfTheDay(recipes, d2).id);
  const seen = new Set();
  for (let i = 1; i <= 10; i++) seen.add(recipeOfTheDay(recipes, new Date(2026, 0, i)).id);
  assert.ok(seen.size > 1);
  assert.equal(recipeOfTheDay([], d), null);
});

import { sortRecipes } from '../public/app/filters.js';
const S = (id, name, added = null, n = 0) => ({ id, name, added, ingredients: Array.from({ length: n }, () => ({})) });
const sample = [S('b', 'Řízek', '2026-01-05', 6), S('a', 'Ananas', null, 2), S('c', 'Čočka', '2026-03-01', 4), S('d', 'Dort', '2026-03-01', 2)];

test('sortRecipes az uses Czech collation and does not mutate input', () => {
  const copy = [...sample];
  assert.deepEqual(ids(sortRecipes(sample, 'az')), ['a', 'c', 'd', 'b']);
  assert.deepEqual(sample, copy);
});
test('sortRecipes newest: latest date first, ties by name, undated last', () => {
  assert.deepEqual(ids(sortRecipes(sample, 'newest')), ['c', 'd', 'b', 'a']);
});
test('sortRecipes simple: fewest ingredients first, ties by name', () => {
  assert.deepEqual(ids(sortRecipes(sample, 'simple')), ['a', 'd', 'c', 'b']);
});
test('sortRecipes random is a seeded permutation', () => {
  const big = Array.from({ length: 30 }, (_, i) => S(`r${i}`, `R${i}`));
  const a = ids(sortRecipes(big, 'random', 1)), b = ids(sortRecipes(big, 'random', 1)), c = ids(sortRecipes(big, 'random', 2));
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  assert.deepEqual([...a].sort(), ids(big).sort());
});
test('sortRecipes unknown mode keeps order', () => {
  assert.deepEqual(ids(sortRecipes(sample, 'nope')), ids(sample));
});
