// Shared by the build (Node) and the app (browser): no DOM here.
export function fold(s) {
  return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
