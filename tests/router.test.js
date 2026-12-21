import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseRoute, routeHref } from '../public/app/router.js';

test('parseRoute covers all route shapes', () => {
  assert.deepEqual(parseRoute(''), { name: 'home' });
  assert.deepEqual(parseRoute('#/'), { name: 'home' });
  assert.deepEqual(parseRoute('#/recept/butter-chicken'), { name: 'recipe', id: 'butter-chicken' });
  assert.deepEqual(parseRoute('#/recept/x/vareni'), { name: 'cooking', id: 'x' });
  assert.deepEqual(parseRoute('#/surovina/kure'), { name: 'ingredient', id: 'kure' });
  assert.deepEqual(parseRoute('#/typ/indick%C3%A1-kuchyn%C4%9B'), { name: 'type', id: 'indická-kuchyně' });
  assert.deepEqual(parseRoute('#/nesmysl'), { name: 'notfound' });
  assert.deepEqual(parseRoute('#/recept/'), { name: 'notfound' });
  assert.deepEqual(parseRoute('#/recept/%E0%A4%A'), { name: 'notfound' });
});
test('routeHref round-trips through parseRoute', () => {
  for (const r of [{ name: 'home' }, { name: 'recipe', id: 'a' }, { name: 'cooking', id: 'a' },
    { name: 'ingredient', id: 'kure' }, { name: 'type', id: 'hlavní-jídlo' }]) {
    assert.deepEqual(parseRoute(routeHref(r)), r);
  }
});
