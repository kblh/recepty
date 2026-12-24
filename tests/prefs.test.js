import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPrefs } from '../public/app/prefs.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const broken = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } };

test('theme, favorites and cooking step persist', () => {
  const s = memory(); const p = createPrefs(s);
  assert.equal(p.getTheme(), null);
  p.setTheme('dark'); assert.equal(createPrefs(s).getTheme(), 'dark');
  p.setTheme('nonsense'); assert.equal(p.getTheme(), 'dark');
  assert.deepEqual(p.getFavorites(), []);
  assert.equal(p.toggleFavorite('a'), true);
  assert.equal(p.toggleFavorite('b'), true);
  assert.equal(p.toggleFavorite('a'), false);
  assert.deepEqual(createPrefs(s).getFavorites(), ['b']);
  assert.equal(p.getCookingStep('x'), 0);
  p.setCookingStep('x', 3); assert.equal(createPrefs(s).getCookingStep('x'), 3);
});
test('corrupt stored values fall back to defaults', () => {
  const s = memory(); s.setItem('receptar.favorites', '{oops'); s.setItem('receptar.cooking.x', 'abc');
  const p = createPrefs(s);
  assert.deepEqual(p.getFavorites(), []);
  assert.equal(p.getCookingStep('x'), 0);
});
test('unavailable storage never throws', () => {
  const p = createPrefs(broken);
  assert.equal(p.getTheme(), null);
  assert.deepEqual(p.getFavorites(), []);
  assert.doesNotThrow(() => { p.setTheme('dark'); p.toggleFavorite('a'); p.setCookingStep('a', 1); });
  assert.equal(createPrefs(null).getCookingStep('a'), 0);
});
test('recent recipes: newest first, deduplicated, capped at 12', () => {
  const s = memory(); const p = createPrefs(s);
  assert.deepEqual(p.getRecent(), []);
  p.addRecent('a'); p.addRecent('b'); p.addRecent('a');
  assert.deepEqual(createPrefs(s).getRecent(), ['a', 'b']);
  for (let i = 0; i < 20; i++) p.addRecent('r' + i);
  assert.equal(p.getRecent().length, 12);
  assert.equal(p.getRecent()[0], 'r19');
  s.setItem('receptar.recent', '{oops');
  assert.deepEqual(p.getRecent(), []);
  assert.doesNotThrow(() => createPrefs(broken).addRecent('a'));
});
test('last recipe hash persists, validates and clears', () => {
  const s = memory(); const p = createPrefs(s);
  assert.equal(p.getLastRecipeHash(), null);
  p.setLastRecipeHash('#/recept/abc'); assert.equal(createPrefs(s).getLastRecipeHash(), '#/recept/abc');
  p.setLastRecipeHash('#/recept/abc/vareni'); assert.equal(p.getLastRecipeHash(), '#/recept/abc/vareni');
  s.setItem('receptar.lastRecipe', 'javascript:x'); assert.equal(p.getLastRecipeHash(), null);
  p.setLastRecipeHash('#/recept/abc'); p.setLastRecipeHash(null); assert.equal(p.getLastRecipeHash(), null);
  assert.doesNotThrow(() => createPrefs(broken).setLastRecipeHash('#/recept/a'));
});
