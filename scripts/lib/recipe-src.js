const stripMd = (fileName) => fileName.replace(/\.md$/, '');

function splitFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return { fm: {}, body: text };
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (kv) fm[kv[1]] = kv[2].trim();
  }
  return { fm, body: text.slice(m[0].length) };
}

const scalar = (v) => (v ? v : null);

function parseTags(v) {
  if (!v) return [];
  const inner = v.replace(/^\[/, '').replace(/\]$/, '');
  return inner.split(',').map((t) => t.trim()).filter(Boolean);
}

function sections(body) {
  const out = {};
  let cur = null;
  for (const line of body.split(/\r?\n/)) {
    const h = /^##\s+(.+?)\s*$/.exec(line);
    if (h) { cur = h[1]; out[cur] = []; continue; }
    if (cur) out[cur].push(line);
  }
  return out;
}

const paragraphs = (lines) =>
  (lines ?? []).join('\n').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

export function parseRecipe(fileName, text) {
  const { fm, body } = splitFrontmatter(text);
  const h1 = /^#\s+(?:#+\s*)?(.+?)\s*$/m.exec(body);
  const sec = sections(body);
  const ingredients = (sec['Ingredience'] ?? [])
    .map((l) => /^\s*-\s+(.*\S)\s*$/.exec(l))
    .filter(Boolean)
    .map((m) => ({ raw: m[1] }));
  return {
    name: h1 ? h1[1] : stripMd(fileName),
    tags: parseTags(fm.tags),
    category: scalar(fm.category),
    video: scalar(fm.video),
    url: scalar(fm.url),
    ingredients,
    steps: paragraphs(sec['Postup']),
    notes: (sec['Poznámky'] ?? []).join('\n').trim(),
  };
}

export function parseIngredientNote(fileName, text) {
  return { name: stripMd(fileName), body: splitFrontmatter(text).body.trim() };
}
