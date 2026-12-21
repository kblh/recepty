import { mkdirSync, writeFileSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildData } from './lib/build-data.js';
import { buildPrecache, renderVersion, VERSION_FILE } from './lib/precache.js';
import { renderSw } from './lib/sw-template.js';

const INGREDIENT_DIR = '~ suroviny';

function readMd(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.md') && !e.name.startsWith('.'))
    .map((e) => ({ fileName: e.name, text: readFileSync(join(dir, e.name), 'utf8') }));
}

// build({dataDir, out}) -> {ok, errors, warnings, data, out, precache}. Writes data.json to `out`, then
// precache.json and sw.js next to it (the app's public dir).
export function build({ dataDir = 'recepty-data', out = 'public/data.json' } = {}) {
  if (!existsSync(dataDir)) return { ok: false, errors: [`data dir not found: ${dataDir}`] };
  const ingDir = join(dataDir, INGREDIENT_DIR);
  const { data, warnings } = buildData(readMd(dataDir), existsSync(ingDir) ? readMd(ingDir) : []);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(data) + '\n');
  const publicDir = dirname(out);
  // The version file is listed in the precache but not hashed, so write it before and after computing.
  mkdirSync(join(publicDir, 'app'), { recursive: true });
  writeFileSync(join(publicDir, VERSION_FILE), renderVersion('dev'));
  const precache = buildPrecache(publicDir);
  writeFileSync(join(publicDir, VERSION_FILE), renderVersion(precache.version));
  writeFileSync(join(publicDir, 'precache.json'), JSON.stringify(precache, null, 2) + '\n');
  writeFileSync(join(publicDir, 'sw.js'), renderSw(precache));
  return { ok: true, errors: [], warnings, data, out, precache };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [dataDir, out] = process.argv.slice(2);
  const r = build({ dataDir, out });
  if (!r.ok) { console.error(r.errors.join('\n')); process.exit(1); }
  for (const w of r.warnings) console.error(`warning: ${w}`);
  const { recipes, ingredients, types } = r.data;
  console.log(`built ${r.out}: ${recipes.length} recipes, ${ingredients.length} ingredients, ${types.length} types; sw cache recepty-${r.precache.version} (${r.precache.files.length} files)`);
}
