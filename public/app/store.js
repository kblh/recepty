// Loads data.json once and builds lookup indexes.
export async function loadStore(fetchFn = globalThis.fetch.bind(globalThis)) {
  const res = await fetchFn('data.json');
  if (!res.ok) throw new Error(`data.json: ${res.status}`);
  return indexData(await res.json());
}

export function indexData(data) {
  return {
    ...data,
    recipeById: new Map(data.recipes.map((r) => [r.id, r])),
    ingredientById: new Map(data.ingredients.map((i) => [i.id, i])),
    typeById: new Map(data.types.map((t) => [t.id, t])),
  };
}
