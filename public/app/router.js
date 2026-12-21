// Hash routes: #/  #/recept/<id>  #/recept/<id>/vareni  #/surovina/<id>  #/typ/<tag>
const dec = (s) => { try { return decodeURIComponent(s); } catch { return null; } };

export function parseRoute(hash) {
  const parts = String(hash ?? '').replace(/^#\/?/, '').split('/').filter((p, i, a) => p !== '' || i < a.length - 1);
  if (parts.length === 0 || (parts.length === 1 && parts[0] === '')) return { name: 'home' };
  const [kind, rawId, extra] = parts;
  const id = rawId ? dec(rawId) : null;
  const notfound = { name: 'notfound' };
  if (!id) return notfound;
  if (kind === 'recept' && parts.length === 2) return { name: 'recipe', id };
  if (kind === 'recept' && parts.length === 3 && extra === 'vareni') return { name: 'cooking', id };
  if (kind === 'surovina' && parts.length === 2) return { name: 'ingredient', id };
  if (kind === 'typ' && parts.length === 2) return { name: 'type', id };
  return notfound;
}

export function routeHref(route) {
  const e = encodeURIComponent;
  switch (route.name) {
    case 'recipe': return `#/recept/${e(route.id)}`;
    case 'cooking': return `#/recept/${e(route.id)}/vareni`;
    case 'ingredient': return `#/surovina/${e(route.id)}`;
    case 'type': return `#/typ/${e(route.id)}`;
    default: return '#/';
  }
}

export function startRouter(onRoute, win = globalThis) {
  const go = () => onRoute(parseRoute(win.location.hash));
  win.addEventListener('hashchange', go);
  go();
}
