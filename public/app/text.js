// Shared by the build (Node) and the app (browser): no DOM here.
export function fold(s) {
  return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

// Only absolute http(s) URLs may become links; everything else (javascript:, data:, ...) is dropped.
export function safeUrl(u) {
  if (typeof u !== 'string') return null;
  const s = u.trim();
  return /^https?:\/\/\S+$/i.test(s) ? s : null;
}
