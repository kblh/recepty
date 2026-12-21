// slugify('Boršč podle Honzy S.') -> 'borsc-podle-honzy-s'
export function slugify(name) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'x';
}

// Returns a slug not in `taken` (adds -2, -3, ...) and records it there.
export function uniqueSlug(name, taken) {
  const base = slugify(name);
  let s = base;
  for (let n = 2; taken.has(s); n++) s = `${base}-${n}`;
  taken.add(s);
  return s;
}
