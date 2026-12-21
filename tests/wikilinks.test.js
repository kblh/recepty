import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseWikilinks } from '../scripts/lib/wikilinks.js';
import { fold } from '../public/app/text.js';

test('parseWikilinks: plain, alias, several, unclosed', () => {
  assert.deepEqual(parseWikilinks('a [[x]] b'), [
    { type: 'text', value: 'a ' }, { type: 'link', target: 'x', label: 'x' }, { type: 'text', value: ' b' }]);
  assert.deepEqual(parseWikilinks('[[x|alias]]'), [{ type: 'link', target: 'x', label: 'alias' }]);
  assert.equal(parseWikilinks('[[a]] i [[b]]').filter((p) => p.type === 'link').length, 2);
  assert.deepEqual(parseWikilinks('co [[nedomknuté'), [{ type: 'text', value: 'co [[nedomknuté' }]);
});
test('fold removes diacritics and case', () => {
  assert.equal(fold('Boršč KUŘE'), 'borsc kure');
});
