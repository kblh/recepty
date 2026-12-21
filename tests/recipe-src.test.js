import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseRecipe, parseIngredientNote } from '../scripts/lib/recipe-src.js';

const f = (n) => readFileSync(new URL(`./fixtures/data/${n}`, import.meta.url), 'utf8');

test('parseRecipe reads a normal recipe', () => {
  const r = parseRecipe('Butter Chicken.md', f('Butter Chicken.md'));
  assert.equal(r.name, 'Butter Chicken');
  assert.deepEqual(r.tags, ['indická-kuchyně', 'hlavní-jídlo']);
  assert.equal(r.category, null);
  assert.equal(r.video, null);
  assert.equal(r.url, null);
  assert.deepEqual(r.ingredients.map((i) => i.raw), ['[[kuře]] — na malé kousky', '[[jogurt]]', '3 vejce']);
  assert.deepEqual(r.steps, ['Kuřecí kousky marinovat.', 'Na másle osmažit.']);
  assert.equal(r.notes, 'Hodí se k [[Basmati rice (rýže)]].');
});
test('parseRecipe handles empty tags, category, video/url and missing notes', () => {
  const r = parseRecipe('Boršč podle Honzy S..md', f('Boršč podle Honzy S..md'));
  assert.deepEqual(r.tags, []);
  assert.equal(r.category, 'polévka');
  assert.equal(r.video, 'https://youtu.be/x');
  assert.equal(r.notes, '');
  const b = parseRecipe('Basmati rice (rýže).md', f('Basmati rice (rýže).md'));
  assert.equal(b.notes, '');
  assert.deepEqual(b.tags, ['příloha']);
});
test('parseRecipe falls back to file name when no heading', () => {
  assert.equal(parseRecipe('X y.md', '---\ntags: []\n---\n## Postup\n\nA').name, 'X y');
});
test('parseIngredientNote', () => {
  const n = parseIngredientNote('kuře.md', 'Text.\n');
  assert.deepEqual(n, { name: 'kuře', body: 'Text.' });
});

test('parseRecipe strips a doubled "# #" heading marker', () => {
  assert.equal(parseRecipe('P.md', '---\ntags: []\n---\n# # Pasta con salsiccia\n\n## Postup\n\nA').name, 'Pasta con salsiccia');
});
