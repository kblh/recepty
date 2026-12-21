import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildData } from '../scripts/lib/build-data.js';

const r = (fileName, tags, ings, extra = '', fm = '') => ({
  fileName,
  text: `---\n${fm}tags: [${tags}]\n---\n# ${fileName.replace('.md', '')}\n\n## Ingredience\n\n${ings}\n\n## Postup\n\nKrok 1.\n\n## Poznámky\n\n${extra}\n`,
});
const n = (fileName, text) => ({ fileName, text });

const base = () => buildData(
  [
    r('Butter Chicken.md', 'indická-kuchyně, hlavní-jídlo', '- [[kuře]] — na kousky\n- 3 vejce\n- [[Basmati]]', 'Viz [[Basmati]] a [[neexistuje]] a [[kuře|kuřecí]].'),
    r('Basmati.md', 'příloha', '- [[rýže]]'),
    r('Prázdný.md', '', '- [[kuře]]', '', 'category: polévka\n'),
  ],
  [n('kuře.md', 'Hodí se k [[Butter Chicken]].'), n('Basmati.md', 'surovina se stejným názvem jako recept')],
);

test('ingredient lines: ref + text, plain line, recipe priority over ingredient', () => {
  const { data } = base();
  const bc = data.recipes.find((x) => x.name === 'Butter Chicken');
  assert.deepEqual(bc.ingredients[0], { ref: 'kure', refKind: 'ingredient', name: 'kuře', text: 'na kousky' });
  assert.deepEqual(bc.ingredients[1], { ref: null, refKind: null, name: '3 vejce', text: '' });
  assert.equal(bc.ingredients[2].refKind, 'recipe');
  assert.equal(bc.ingredients[2].ref, 'basmati');
});
test('ingredient existing only as a link gets a page; backlinks collected', () => {
  const { data } = base();
  const rice = data.ingredients.find((i) => i.id === 'ryze');
  assert.ok(rice); assert.deepEqual(rice.note, []);
  assert.deepEqual(data.ingredients.find((i) => i.id === 'kure').recipes.sort(), ['butter-chicken', 'prazdny']);
});
test('unresolved wikilink warns and becomes text; alias used as label', () => {
  const { data, warnings } = base();
  assert.ok(warnings.some((w) => w.includes('neexistuje')));
  const bc = data.recipes.find((x) => x.id === 'butter-chicken');
  const links = bc.notes.filter((b) => b.type === 'link');
  assert.deepEqual(links.map((l) => [l.kind, l.id, l.label]), [['recipe', 'basmati', 'Basmati'], ['ingredient', 'kure', 'kuřecí']]);
  assert.ok(bc.notes.some((b) => b.type === 'text' && b.value.includes('neexistuje')));
});
test('types: family, category merged, empty tags recipe present but untyped', () => {
  const { data } = base();
  const t = (id) => data.types.find((x) => x.id === id);
  assert.equal(t('indická-kuchyně').family, 'cuisine');
  assert.equal(t('indická-kuchyně').name, 'Indická kuchyně');
  assert.equal(t('hlavní-jídlo').family, 'course');
  assert.deepEqual(t('polévka').recipes, ['prazdny']);
  const p = data.recipes.find((x) => x.id === 'prazdny');
  assert.deepEqual(p.tags, ['polévka']);
  assert.equal(data.recipes.length, 3);
});
test('search is folded and includes ingredient names', () => {
  const { data } = base();
  const bc = data.recipes.find((x) => x.id === 'butter-chicken');
  assert.ok(bc.search.includes('kure') && bc.search.includes('butter chicken'));
});
test('recipe tagged only by empty tags has no tag; no crash', () => {
  const { data } = buildData([r('A.md', '', '')], []);
  assert.deepEqual(data.recipes[0].tags, []);
  assert.deepEqual(data.types, []);
});
