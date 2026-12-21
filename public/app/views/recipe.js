import { prefs } from '../prefs.js';
import { el } from '../ui/dom.js';
import { renderHeader, backLink, favoriteButton } from '../ui/header.js';
import { renderFooter } from '../ui/footer.js';
import { sunburst } from '../ui/icons.js';
import { courseIcon } from '../ui/course-icons.js';
import { tagChip } from '../ui/card.js';
import { renderBlocks } from '../markdown.js';
import { safeUrl } from '../text.js';
import { routeHref } from '../router.js';
import { renderNotFound } from './notfound.js';

function ingredientRow(ing, i) {
  const id = `ing-${i}`;
  const name = ing.ref
    ? el('a', { href: routeHref({ name: ing.refKind === 'recipe' ? 'recipe' : 'ingredient', id: ing.ref }) }, ing.name)
    : ing.name;
  return el('li', { class: 'ing' },
    el('input', { type: 'checkbox', id }),
    el('label', { for: id }, el('span', { class: 'ing__name' }, name), ing.text ? el('span', { class: 'ing__text' }, ing.text) : null));
}

export function renderRecipe(route, store) {
  const r = store.recipeById.get(route.id);
  if (!r) return renderNotFound();
  prefs.addRecent(r.id);
  const types = r.tags.map((t) => store.typeById.get(t)).filter(Boolean);
  const course = types.find((t) => t.family === 'course');
  const url = safeUrl(r.url), video = safeUrl(r.video);

  const ingredients = r.ingredients.length ? el('section', { class: 'panel ingredients', 'aria-labelledby': 'h-suroviny' },
    el('h2', { id: 'h-suroviny' }, 'Suroviny'),
    el('ul', { class: 'ing-list' }, r.ingredients.map(ingredientRow))) : null;
  const steps = r.steps.length ? el('section', { class: 'steps', 'aria-labelledby': 'h-postup' },
    el('h2', { id: 'h-postup' }, 'Postup'),
    el('ol', { class: 'step-list' }, r.steps.map((s) => el('li', {}, el('div', { class: 'step-text' }, renderBlocks(s)))))) : null;
  const notes = r.notes.length ? el('section', { class: 'notes', 'aria-labelledby': 'h-poznamky' },
    el('h2', { id: 'h-poznamky' }, 'Poznámky'), el('div', { class: 'prose' }, renderBlocks(r.notes))) : null;
  const sources = (url || video) ? el('p', { class: 'sources' },
    url ? el('a', { class: 'btn-outline', href: url, target: '_blank', rel: 'noopener noreferrer' }, 'Zdroj receptu') : null,
    video ? el('a', { class: 'btn-outline', href: video, target: '_blank', rel: 'noopener noreferrer' }, 'Video') : null) : null;

  return el('div', { class: 'page page--detail' },
    renderHeader({ left: backLink('#/', 'Zpět na seznam receptů'), center: el('p', { class: 'eyebrow' }, course ? course.name : 'Recept'), right: [favoriteButton(r.id)] }),
    el('section', { class: 'hero hero--detail' }, courseIcon(r.tags, { size: 72, fallback: sunburst }),
      el('h1', {}, r.name),
      types.length ? el('div', { class: 'tag-row tag-row--center' }, types.map((t) => tagChip(t, 'tag', 'a', { href: routeHref({ name: 'type', id: t.id }) }))) : null),
    (ingredients || steps) ? el('div', { class: 'detail-cols' }, ingredients, steps) : null,
    notes, sources,
    r.steps.length ? el('a', { class: 'btn-filled btn-cta', href: routeHref({ name: 'cooking', id: r.id }) }, 'Začít vařit krok za krokem') : null,
    renderFooter());
}
