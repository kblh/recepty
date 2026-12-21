import { parseRecipe, parseIngredientNote } from './recipe-src.js';
import { uniqueSlug } from './slug.js';
import { parseWikilinks } from './wikilinks.js';
import { fold } from '../../public/app/text.js';

const cs = (a, b) => a.name.localeCompare(b.name, 'cs');
const stripMd = (f) => f.replace(/\.md$/, '');
const typeName = (tag) => { const s = tag.replace(/-/g, ' '); return s[0].toUpperCase() + s.slice(1); };

// buildData(recipeFiles, ingredientFiles) -> {data: {recipes, ingredients, types}, warnings}
export function buildData(recipeFiles, ingredientFiles) {
  const warnings = [];
  const recipeSlugs = new Set(), ingSlugs = new Set();

  const recipes = recipeFiles.map(({ fileName, text }) => {
    const src = parseRecipe(fileName, text);
    return { fileName, src, id: uniqueSlug(stripMd(fileName), recipeSlugs) };
  });
  const recipeByKey = new Map();
  for (const r of recipes) {
    recipeByKey.set(fold(r.src.name), r.id);
    recipeByKey.set(fold(stripMd(r.fileName)), r.id);
  }

  const ingredients = new Map(); // id -> Ingredient
  const ingByKey = new Map();
  const addIngredient = (name, bodySrc) => {
    const id = uniqueSlug(name, ingSlugs);
    const ing = { id, name, note: [], recipes: [], _src: bodySrc };
    ingredients.set(id, ing);
    ingByKey.set(fold(name), id);
    return ing;
  };
  for (const { fileName, text } of ingredientFiles) {
    const n = parseIngredientNote(fileName, text);
    addIngredient(n.name, n.body);
  }

  // target -> {kind,id} | null ; createIngredient: unresolved targets become ingredient pages
  const resolve = (target, createIngredient) => {
    const k = fold(target);
    if (recipeByKey.has(k)) return { kind: 'recipe', id: recipeByKey.get(k) };
    if (ingByKey.has(k)) return { kind: 'ingredient', id: ingByKey.get(k) };
    if (createIngredient) return { kind: 'ingredient', id: addIngredient(target, '').id };
    return null;
  };

  const blocks = (text, where) => parseWikilinks(text).map((p) => {
    if (p.type === 'text') return p;
    const hit = resolve(p.target, false);
    if (!hit) { warnings.push(`${where}: nerozlišený odkaz [[${p.target}]]`); return { type: 'text', value: p.label }; }
    return { type: 'link', kind: hit.kind, id: hit.id, label: p.label };
  });
  const plain = (text) => parseWikilinks(text).map((p) => (p.type === 'link' ? p.label : p.value)).join('');

  const outRecipes = recipes.map(({ fileName, src, id }) => {
    const tags = [...src.tags];
    if (src.category && !tags.some((t) => fold(t) === fold(src.category))) tags.push(src.category);
    const ings = src.ingredients.map(({ raw }) => {
      const m = /^\[\[([^\[\]|]+)(?:\|([^\[\]]*))?\]\]\s*(?:[—–-]\s*)?(.*)$/.exec(raw);
      if (!m) return { ref: null, refKind: null, name: plain(raw), text: '' };
      const hit = resolve(m[1].trim(), true);
      if (hit.kind === 'ingredient') ingredients.get(hit.id).recipes.push(id);
      return { ref: hit.id, refKind: hit.kind, name: (m[2] ?? m[1]).trim(), text: plain(m[3]).trim() };
    });
    return {
      id, name: src.name, tags, added: src.added, video: src.video, url: src.url, ingredients: ings,
      steps: src.steps.map((s) => blocks(s, `${fileName} (postup)`)),
      notes: blocks(src.notes, `${fileName} (poznámky)`),
      search: fold([src.name, ...ings.map((i) => `${i.name} ${i.text}`)].join(' ')),
    };
  }).sort(cs);

  for (const ing of ingredients.values()) {
    ing.note = blocks(ing._src, `surovina ${ing.name}`);
    delete ing._src;
    ing.recipes = [...new Set(ing.recipes)];
  }

  const typeMap = new Map();
  for (const r of outRecipes) for (const tag of r.tags) {
    if (!typeMap.has(tag)) typeMap.set(tag, { id: tag, name: typeName(tag), family: tag.endsWith('-kuchyně') ? 'cuisine' : 'course', recipes: [] });
    typeMap.get(tag).recipes.push(r.id);
  }

  return {
    data: { recipes: outRecipes, ingredients: [...ingredients.values()].sort(cs), types: [...typeMap.values()].sort(cs) },
    warnings,
  };
}
