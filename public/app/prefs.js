// localStorage-backed preferences. Every access is guarded: private mode / blocked storage never throws.
const K = { theme: 'receptar.theme', favorites: 'receptar.favorites', cooking: 'receptar.cooking.', recent: 'receptar.recent', last: 'receptar.lastRecipe' };
const MAX_RECENT = 12;

export function createPrefs(storage) {
  const get = (k) => { try { return storage?.getItem(k) ?? null; } catch { return null; } };
  const set = (k, v) => { try { storage?.setItem(k, v); } catch { /* ignore */ } };
  const favorites = () => {
    try { const v = JSON.parse(get(K.favorites) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; }
    catch { return []; }
  };
  const recent = () => {
    try { const v = JSON.parse(get(K.recent) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, MAX_RECENT) : []; }
    catch { return []; }
  };
  return {
    getTheme() { const t = get(K.theme); return t === 'dark' || t === 'light' ? t : null; },
    setTheme(t) { if (t === 'dark' || t === 'light') set(K.theme, t); },
    getFavorites: favorites,
    toggleFavorite(id) {
      const f = favorites(); const i = f.indexOf(id);
      if (i >= 0) f.splice(i, 1); else f.push(id);
      set(K.favorites, JSON.stringify(f));
      return i < 0;
    },
    getRecent: recent,
    addRecent(id) { set(K.recent, JSON.stringify([id, ...recent().filter((x) => x !== id)].slice(0, MAX_RECENT))); },
    // Hash of the recipe detail (or cooking mode) the user is on; null once they leave it.
    getLastRecipeHash() { const h = get(K.last); return h && /^#\/recept\/[^/]+(\/vareni)?$/.test(h) ? h : null; },
    setLastRecipeHash(h) { try { if (h) storage?.setItem(K.last, h); else storage?.removeItem(K.last); } catch { /* ignore */ } },
    getCookingStep(id) { const n = Number.parseInt(get(K.cooking + id) ?? '', 10); return Number.isInteger(n) && n >= 0 ? n : 0; },
    setCookingStep(id, n) { set(K.cooking + id, String(n)); },
  };
}

export const prefs = createPrefs((() => { try { return globalThis.localStorage; } catch { return null; } })());
