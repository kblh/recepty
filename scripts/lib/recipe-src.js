const stripMd = (fileName) => fileName.replace(/\.md$/, '');

function splitFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return { fm: {}, body: text };
  const fm = {};
  const lines = m[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(lines[i]);
    if (!kv) continue;
    fm[kv[1]] = kv[2].trim();
    if (!fm[kv[1]]) { // YAML block list: "key:" followed by "  - item" lines
      const items = [];
      while (i + 1 < lines.length && /^\s+-\s+/.test(lines[i + 1])) items.push(lines[++i].replace(/^\s+-\s+/, '').trim());
      if (items.length) fm[kv[1]] = items;
    }
  }
  return { fm, body: text.slice(m[0].length) };
}

const scalar = (v) => (typeof v === 'string' && v ? v : null);

function parseTags(v) {
  if (!v || !v.length) return [];
  const items = Array.isArray(v) ? v : v.replace(/^\[/, '').replace(/\]$/, '').split(',');
  return items.map((t) => t.trim().replace(/^["']|["']$/g, '').trim()).filter(Boolean);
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

// A paragraph made only of numbered lines ("1. a\n2. b") is several steps; leading step numbers are dropped
// (the app numbers the steps itself).
const NUM = /^\d+[.)]\s+/;
function toSteps(paras) {
  return paras.flatMap((p) => {
    const lines = p.split('\n');
    if (lines.length > 1 && lines.every((l) => NUM.test(l.trim()))) return lines.map((l) => l.trim().replace(NUM, ''));
    return [p.replace(NUM, '')];
  });
}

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
    added: /^\d{4}-\d{2}-\d{2}$/.test(scalar(fm.pridano) ?? '') ? scalar(fm.pridano) : null,
    video: scalar(fm.video),
    url: scalar(fm.url),
    ingredients,
    steps: toSteps(paragraphs(sec['Postup'])),
    notes: (sec['Poznámky'] ?? []).join('\n').trim(),
  };
}

export function parseIngredientNote(fileName, text) {
  return { name: stripMd(fileName), body: splitFrontmatter(text).body.trim() };
}
