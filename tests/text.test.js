import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fold, safeUrl } from '../public/app/text.js';
import { countLabel } from '../public/app/plural.js';

test('safeUrl allows only http(s)', () => {
  assert.equal(safeUrl('javascript:alert(1)'), null);
  assert.equal(safeUrl('  JAVASCRIPT:alert(1)'), null);
  assert.equal(safeUrl('data:text/html,x'), null);
  assert.equal(safeUrl(null), null);
  assert.equal(safeUrl('https://a.cz/x?y=1'), 'https://a.cz/x?y=1');
  assert.equal(safeUrl('http://a.cz'), 'http://a.cz');
});
test('countLabel inflects Czech', () => {
  const w = (n) => countLabel(n);
  assert.equal(w(1), '1 recept');
  for (const n of [2, 3, 4]) assert.equal(w(n), `${n} recepty`);
  for (const n of [0, 5, 6, 11, 21]) assert.equal(w(n), `${n} receptů`);
});
