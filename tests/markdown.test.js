import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toTree } from '../public/app/markdown.js';

const t = (v) => ({ type: 'text', value: v });
const link = (id, label) => ({ type: 'link', kind: 'recipe', id, label });
const flat = (n) => JSON.stringify(n);

test('paragraphs split on blank lines', () => {
  assert.deepEqual(toTree([t('A\n\nB')]), [{ t: 'p', c: [{ t: 'text', v: 'A' }] }, { t: 'p', c: [{ t: 'text', v: 'B' }] }]);
});
test('dash lines become a list; wikilink stays a link node', () => {
  const tree = toTree([t('Úvod\n- jedna\n- dvě '), link('x', 'X')]);
  assert.equal(tree[0].t, 'p');
  assert.equal(tree[1].t, 'ul');
  assert.equal(tree[1].items.length, 2);
  assert.deepEqual(tree[1].items[1].at(-1), { t: 'a', href: '#/recept/x', c: [{ t: 'text', v: 'X' }], external: false });
});
test('bold, italic and bare urls', () => {
  const c = toTree([t('a **b** *c* https://x.cz/p?q=1 d')])[0].c;
  assert.deepEqual(c.map((n) => n.t), ['text', 'strong', 'text', 'em', 'text', 'a', 'text']);
  const a = c.find((n) => n.t === 'a');
  assert.equal(a.href, 'https://x.cz/p?q=1'); assert.equal(a.external, true);
});
test('html in text stays plain text (no element nodes besides ours)', () => {
  const tree = toTree([t('<img src=x onerror=alert(1)> <script>x</script>')]);
  assert.ok(flat(tree).includes('<img src=x onerror=alert(1)>'));
  assert.ok(!flat(tree).includes('"t":"img"'));
});
test('empty input gives empty tree; ingredient and recipe link hrefs', () => {
  assert.deepEqual(toTree([]), []);
  const a = toTree([{ type: 'link', kind: 'ingredient', id: 'kure', label: 'kuře' }])[0].c[0];
  assert.equal(a.href, '#/surovina/kure');
});

test('Final: a single newline inside a paragraph is a line break', () => {
  const p = toTree([t('A\nB')]);
  assert.equal(p.length, 1);
  assert.deepEqual(p[0].c.map((n) => n.t), ['text', 'br', 'text']);
});
