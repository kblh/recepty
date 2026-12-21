import { svg } from './dom.js';
import { cardSun } from './icons.js';
import { courseIconKey } from '../course-icon.js';

// Jednoduché obrysové ikony 48×48 ve stylu art deco (jen linka, barva z --deco).
const PATHS = {
  'hlavní-jídlo': '<circle cx="25" cy="24" r="9"/><circle cx="25" cy="24" r="4.5"/><path d="M6 8v8c0 3 2 5 4.5 5S15 19 15 16V8M10.5 8v32M41 40V8c-4 2-5 8-5 14h5"/>',
  'polévka': '<path d="M6 22h36c0 10-8 18-18 18S6 32 6 22Z"/><path d="M17 7c-3 3 3 5 0 9M24 5c-3 3 3 5 0 11M31 7c-3 3 3 5 0 9"/>',
  'těstoviny': '<path d="M8 28h32c0 8-7 14-16 14S8 36 8 28Z"/><path d="M12 28c0-8 6-12 12-12s12 4 12 12M17 28c0-5 3-8 7-8s7 3 7 8M24 6v10"/>',
  'rizoto': '<path d="M8 28h32c0 8-7 14-16 14S8 36 8 28Z"/><path d="M12 28c1-6 7-6 8 0M20 28c1-8 8-8 9 0M29 28c1-6 7-6 8 0"/>',
  'salát': '<path d="M9 39C6 20 18 8 40 8c0 22-12 34-31 31Z"/><path d="M9 39 30 18M21 28v-9M26 23h-9"/>',
  'pečivo': '<path d="M7 37c-3 0-3-8 2-12 3-8 9-13 15-13s12 5 15 13c5 4 5 12 2 12Z"/><path d="M17 21l4 8M25 19l4 8"/>',
  'dezert': '<path d="M8 37h32M9 37V25h30v12"/><path d="M9 25c4-6 8-6 10 0s8 6 10 0 8-6 10 0M24 14v7"/><path d="M24 7c-2 2 0 4 0 4s2-2 0-4Z"/>',
  'cukroví': '<path d="M24 5l5.5 12 13 1.5-9.7 8.8 2.7 12.9L24 33.8 11.5 40.2l2.7-12.9-9.7-8.8 13-1.5Z"/>',
  'zavařenina': '<path d="M15 8h18v5H15ZM12 17h24v21a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4Z"/><path d="M17 26h14v9H17Z"/>',
  'nápoj': '<path d="M12 12h24l-3 30H15Z"/><path d="M13.5 24h21M29 5l-3 19"/>',
  'omáčka': '<path d="M6 20h30c0 10-6 16-16 16h-2C12 36 6 30 6 20Z"/><path d="M36 20c4-2 6-5 6-9M10 42h24"/>',
  'pomazánka': '<path d="M10 15c0-5 5-7 9-7h10c4 0 9 2 9 7 0 2-1 3-2 4v19H12V19c-1-1-2-2-2-4Z"/><path d="M18 27h12"/>',
  'předkrm': '<path d="M7 34a17 17 0 0 1 34 0Z"/><path d="M3 38h42M24 17v-4"/><circle cx="24" cy="11" r="2"/>',
  'snack': '<path d="M24 39C14 39 7 32 7 25a8.5 8.5 0 0 1 17 0 8.5 8.5 0 0 1 17 0c0 7-7 14-17 14Z"/><path d="M15 19l18 18M33 19 15 37"/>',
  'příloha': '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="12"/><circle cx="19" cy="22" r="2"/><circle cx="29" cy="20" r="2"/><circle cx="25" cy="30" r="2"/>',
};

const draw = (key, size) => svg(`<svg class="orn orn-course" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[key]}</svg>`);

// courseIcon(tags, {size, fallback}) -> ikona druhu jídla, jinak fallback() (výchozí slunce na kartě).
export function courseIcon(tags, { size = 36, fallback = cardSun } = {}) {
  const key = courseIconKey(tags);
  return key ? draw(key, size) : fallback();
}

// tagIcon(tag) -> malá ikona do chipu pro daný tag druhu jídla, nebo null (kuchyně a neznámé tagy).
export function tagIcon(tag, size = 18) {
  const key = courseIconKey([tag]);
  return key ? draw(key, size) : null;
}

export const COURSE_ICON_PATHS = PATHS;
