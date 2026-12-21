import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildPrecache, checkBuild } from '../scripts/lib/precache.js';
import { renderSw } from '../scripts/lib/sw-template.js';
import { build } from '../scripts/build.js';

function tree(files) {
  const dir = mkdtempSync(join(tmpdir(), 'precache-'));
  for (const [rel, content] of Object.entries(files)) {
    mkdirSync(join(dir, rel, '..'), { recursive: true });
    writeFileSync(join(dir, rel), content);
  }
  return dir;
}
const SHELL = { 'index.html': '<!doctype html>', 'app/main.js': 'x', 'css/app.css': 'z', 'data.json': '{}' };

test('version changes with content and with names', () => {
  const a = buildPrecache(tree(SHELL));
  assert.equal(a.version, buildPrecache(tree(SHELL)).version);
  assert.notEqual(a.version, buildPrecache(tree({ ...SHELL, 'app/main.js': 'X' })).version);
  const { 'app/main.js': m, ...rest } = SHELL;
  assert.notEqual(a.version, buildPrecache(tree({ ...rest, 'app/main2.js': m })).version);
});
test('sw.js caches under recepty-<version> and lists every file', () => {
  const pre = buildPrecache(tree(SHELL));
  const sw = renderSw(pre);
  assert.ok(sw.includes(`recepty-${pre.version}`));
  for (const f of pre.files) assert.ok(sw.includes(JSON.stringify(f)));
});
test('checkBuild flags missing and stale generated files', () => {
  const dir = tree(SHELL);
  assert.ok(checkBuild(dir).length >= 2);
  const pre = buildPrecache(dir);
  writeFileSync(join(dir, 'precache.json'), JSON.stringify(pre));
  writeFileSync(join(dir, 'sw.js'), renderSw(pre));
  assert.deepEqual(checkBuild(dir), []);
  writeFileSync(join(dir, 'app/main.js'), 'changed');
  assert.ok(checkBuild(dir).some((e) => e.includes('stale')));
});
test('build() writes data.json, precache.json, sw.js; ignores dot dirs and non-md files', () => {
  const pub = tree({ 'index.html': 'x' });
  const r = build({ dataDir: new URL('./fixtures/data', import.meta.url).pathname, out: join(pub, 'data.json') });
  assert.equal(r.ok, true);
  const data = JSON.parse(readFileSync(join(pub, 'data.json'), 'utf8'));
  assert.equal(data.recipes.length, 3);
  assert.ok(!data.recipes.some((x) => x.id === 'a'));
  assert.deepEqual(checkBuild(pub), []);
});
test('build() on a missing data dir fails with a message', () => {
  const r = build({ dataDir: '/nonexistent-dir-xyz', out: join(tree({ 'a': '' }), 'data.json') });
  assert.equal(r.ok, false);
  assert.ok(r.errors[0].length > 0);
});
test('app/version.js: listed for offline, content does not change the version, build stamps it', () => {
  const a = buildPrecache(tree({ ...SHELL, 'app/version.js': 'x' }));
  assert.ok(a.files.includes('app/version.js'));
  assert.equal(a.version, buildPrecache(tree({ ...SHELL, 'app/version.js': 'completely different' })).version);
  const pub = tree({ 'index.html': 'x' });
  const r = build({ dataDir: new URL('./fixtures/data', import.meta.url).pathname, out: join(pub, 'data.json') });
  assert.equal(readFileSync(join(pub, 'app/version.js'), 'utf8'), `export const VERSION = '${r.precache.version}';\n`);
  assert.deepEqual(checkBuild(pub), []);
  writeFileSync(join(pub, 'app/version.js'), "export const VERSION = 'old';\n");
  assert.ok(checkBuild(pub).some((e) => e.includes('version.js')));
});
