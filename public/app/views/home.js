import { el } from '../ui/dom.js';
import { renderHeader } from '../ui/header.js';
import { renderFooter } from '../ui/footer.js';
import { recipeGrid } from '../ui/card.js';
import { iconSearch, iconClose, sunburst, divider } from '../ui/icons.js';
import { filterRecipes, recipeOfTheDay } from '../filters.js';
import { countLabel } from '../plural.js';
import { routeHref } from '../router.js';

// Filter state lives at module level, so coming back from a detail keeps the search and chips.
const state = { query: '', course: null, cuisine: null };

const byCount = (a, b) => b.recipes.length - a.recipes.length || a.name.localeCompare(b.name, 'cs');

function chipRow(label, allLabel, types, selected, onPick) {
  const chip = (text, id) => el('button', {
    type: 'button', class: `chip ${selected === id ? 'btn-filled' : 'btn-outline'}`,
    'aria-pressed': String(selected === id), 'data-group': label, 'data-id': id ?? '', onclick: () => onPick(id),
  }, text);
  return el('div', { class: 'chips', role: 'group', 'aria-label': label },
    chip(allLabel, null), ...types.map((t) => chip(t.name, t.id)));
}

export function renderHome(route, store) {
  const courses = store.types.filter((t) => t.family === 'course').sort(byCount);
  const cuisines = store.types.filter((t) => t.family === 'cuisine').sort(byCount);
  const daily = recipeOfTheDay(store.recipes, new Date());

  const filters = el('div', { class: 'filters' });
  const results = el('section', { class: 'results' });

  function update() {
    // Rebuilding the chips drops the focused one; put focus back on the same chip afterwards.
    const f = document.activeElement;
    const keep = f && filters.contains(f) ? { group: f.dataset.group, id: f.dataset.id } : null;
    filters.replaceChildren(
      chipRow('Typ jídla', 'Vše', courses, state.course, (id) => { state.course = id; update(); }),
      chipRow('Kuchyně', 'Všechny kuchyně', cuisines, state.cuisine, (id) => { state.cuisine = id; update(); }));
    if (keep) [...filters.querySelectorAll('button')].find((b) => b.dataset.group === keep.group && b.dataset.id === keep.id)?.focus();
    const list = filterRecipes(store.recipes, state);
    const heading = state.course ? store.typeById.get(state.course).name : 'Všechny recepty';
    results.replaceChildren(
      el('div', { class: 'results__head' }, el('h2', {}, heading), el('span', { class: 'results__count', role: 'status' }, countLabel(list.length))),
      recipeGrid(list, store.typeById, 'Nic jsme nenašli. Zkuste jiné slovo nebo kategorii.'));
  }

  let timer;
  const input = el('input', { id: 'hledat', type: 'search', class: 'search__input', placeholder: 'Třeba knedlíky…', value: state.query, autocomplete: 'off',
    oninput: (e) => { clearBtn.hidden = !e.target.value; clearTimeout(timer); timer = setTimeout(() => { state.query = e.target.value; update(); }, 100); } });
  input.value = state.query;
  const clearBtn = el('button', { type: 'button', class: 'search__clear', 'aria-label': 'Vymazat hledání', hidden: !state.query,
    onclick: () => { clearTimeout(timer); input.value = ''; state.query = ''; clearBtn.hidden = true; update(); input.focus(); } }, iconClose());
  update();

  return el('div', { class: 'page' },
    renderHeader(),
    el('section', { class: 'hero' }, sunburst(),
      el('p', { class: 'eyebrow' }, 'Kuchařka na každý den'),
      el('h1', {}, 'Co dnes uvaříme?'), divider()),
    daily ? el('a', { class: 'card-featured', href: routeHref({ name: 'recipe', id: daily.id }) },
      el('p', { class: 'eyebrow' }, 'Recept dne'), el('h2', {}, daily.name),
      daily.tags.length ? el('p', { class: 'featured__tags' }, daily.tags.map((t) => store.typeById.get(t)?.name).filter(Boolean).join(' · ')) : null) : null,
    el('div', { class: 'search' }, el('label', { for: 'hledat', class: 'eyebrow' }, 'Hledat recept'),
      el('div', { class: 'search__field' }, el('span', { class: 'search__icon' }, iconSearch()), input, clearBtn)),
    filters, results, renderFooter());
}
