import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify, uniqueSlug } from '../scripts/lib/slug.js';

test('slugify strips diacritics, punctuation and trailing dots', () => {
  assert.equal(slugify('Boršč podle Honzy S.'), 'borsc-podle-honzy-s');
  assert.equal(slugify('Asparagus Soup - Chřestový krém'), 'asparagus-soup-chrestovy-krem');
});
test('uniqueSlug adds numeric suffix on collision and records the slug', () => {
  const taken = new Set(['ayran']);
  assert.equal(uniqueSlug('Ayran', taken), 'ayran-2');
  assert.equal(uniqueSlug('Ayran', taken), 'ayran-3');
  assert.ok(taken.has('ayran-3'));
});
