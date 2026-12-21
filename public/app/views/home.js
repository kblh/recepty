import { el } from '../ui/dom.js';
import { renderHeader } from '../ui/header.js';
import { renderFooter } from '../ui/footer.js';
import { recipeGrid } from '../ui/card.js';
import { tagIcon } from '../ui/course-icons.js';
import { iconSearch, iconClose, iconHeart, iconList, iconClock, iconChevron, sunburst, divider } from '../ui/icons.js';
import { filterRecipes, sortRecipes, recipeOfTheDay } from '../filters.js';
import { countLabel } from '../plural.js';
import { prefs } from '../prefs.js';
import { routeHref } from '../router.js';
import { pickGreeting } from '../greetings.js';

// View state lives at module level, so coming back from a detail keeps the search, filters, sort and tab.
const state = { query: '', course: null, cuisine: null, tab: 'all', sort: 'az', seed: 1 };
const TABS = [['all', 'Všechny recepty', iconList], ['favorites', 'Oblíbené', iconHeart], ['recent', 'Poslední', iconClock]];
const SORTS = [['az', 'A–Z'], ['newest', 'Od nejnovějších'], ['simple', 'Nejméně surovin'], ['random', 'Náhodně']];
const EMPTY = {
  all: 'Nic jsme nenašli.',
  favorites: 'Zatím nemáte žádné oblíbené recepty. Srdíčko najdete na detailu receptu.',
  recent: 'Zatím jste neotevřeli žádný recept.',
};

const greeting = pickGreeting();
const isMac = /Mac|iPhone|iPad/.test(globalThis.navigator?.platform ?? '');

// Cmd/Ctrl+K: focus the search field (it sits above the tabs and works on all of them); from another page go home first.
let current = null; // { input } of the home view on screen
let pendingSearch = false;
function focusSearch() {
  if (!current?.input.isConnected) return false;
  current.input.focus();
  current.input.select();
  return true;
}
export function openSearch() {
  if (focusSearch()) return;
  pendingSearch = true;
  if (globalThis.location.hash === '' || globalThis.location.hash === '#/') return;
  globalThis.location.hash = '#/';
}
// Called by main.js after a route has rendered (it moves focus to the heading, which would undo ours).
export function applyPendingSearch() {
  if (!pendingSearch) return;
  pendingSearch = false;
  focusSearch();
}

const byCount = (a, b) => b.recipes.length - a.recipes.length || a.name.localeCompare(b.name, 'cs');

function chipRow(label, allLabel, types, selected, onPick) {
  const chip = (text, id) => el('button', {
    type: 'button', class: `chip ${selected === id ? 'btn-filled' : 'btn-outline'}`,
    'aria-pressed': String(selected === id), onclick: () => onPick(id),
  }, id ? tagIcon(id) : null, text);
  return el('div', { class: 'chips', role: 'group', 'aria-label': label },
    chip(allLabel, null), ...types.map((t) => chip(t.name, t.id)));
}

export function renderHome(route, store) {
  const groups = [
    { key: 'course', label: 'Druh jídla', all: 'Všechny druhy', types: store.types.filter((t) => t.family === 'course').sort(byCount) },
    { key: 'cuisine', label: 'Kuchyně', all: 'Všechny kuchyně', types: store.types.filter((t) => t.family === 'cuisine').sort(byCount) },
  ];
  const daily = recipeOfTheDay(store.recipes, new Date());
  const listOf = (ids) => ids.map((id) => store.recipeById.get(id)).filter(Boolean);
  const sources = {
    all: () => store.recipes,
    favorites: () => listOf(prefs.getFavorites().reverse()), // newest favorite first
    recent: () => listOf(prefs.getRecent()),
  };

  // Filters: two buttons side by side; the options open in a sheet (bottom sheet on phones, centered on desktop).
  const filters = el('div', { class: 'filters' });
  function renderFilters(focusKey) {
    filters.replaceChildren(el('div', { class: 'filter-row' }, ...groups.map((g) => {
      const sel = state[g.key];
      return el('button', {
        type: 'button', class: `chip filter-btn ${sel ? 'btn-filled' : 'btn-outline'}`, 'aria-haspopup': 'dialog', 'data-group': g.key,
        onclick: () => openSheet(g),
      }, el('span', { class: 'filter-btn__text' },
        el('span', { class: 'filter-btn__label' }, g.label),
        el('span', { class: 'filter-btn__value' }, sel ? store.typeById.get(sel).name : 'Vše')), iconChevron());
    })));
    if (focusKey) filters.querySelector(`[data-group="${focusKey}"]`)?.focus();
  }
  function openSheet(g) {
    const dlg = el('dialog', { class: 'sheet', 'aria-labelledby': `sheet-${g.key}` },
      el('div', { class: 'sheet__head' }, el('h2', { id: `sheet-${g.key}` }, g.label),
        el('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Zavřít', onclick: () => dlg.close() }, iconClose())),
      el('div', { class: 'sheet__body' },
        chipRow(g.label, g.all, g.types, state[g.key], (id) => { state[g.key] = id; dlg.close(); renderFilters(g.key); update(); })));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // click on the backdrop
    dlg.addEventListener('close', () => dlg.remove());
    document.body.append(dlg);
    dlg.showModal();
  }

  const panel = el('div', { class: 'tab-panel', role: 'tabpanel', tabindex: '0' });
  function renderPanel() {
    const keepSort = document.activeElement?.id === 'sort';
    const src = sources[state.tab]();
    let list = filterRecipes(src, state);
    if (state.tab === 'all') list = sortRecipes(list, state.sort, state.seed);
    const label = TABS.find(([id]) => id === state.tab)[1];
    const sort = state.tab === 'all' ? el('div', { class: 'sort' },
      el('label', { for: 'sort' }, 'Řadit'),
      el('select', { id: 'sort', class: 'sort__select', onchange: (e) => {
        state.sort = e.target.value;
        if (state.sort === 'random') state.seed = Date.now();
        renderPanel();
      } }, ...SORTS.map(([v, text]) => el('option', { value: v, selected: v === state.sort }, text)))) : null;
    panel.replaceChildren(...[
      el('div', { class: 'results__head' }, el('h2', {}, label), el('span', { class: 'results__count', role: 'status' }, countLabel(list.length))),
      sort,
      recipeGrid(list, store.typeById, src.length ? 'Nic jsme nenašli. Zkuste jiné slovo nebo filtr.' : EMPTY[state.tab]),
    ].filter(Boolean));
    if (keepSort) document.getElementById('sort')?.focus();
  }
  const update = renderPanel;

  let timer;
  const input = el('input', { id: 'hledat', type: 'search', class: 'search__input', placeholder: 'Třeba knedlíky…', value: state.query, autocomplete: 'off',
    oninput: (e) => { clearBtn.hidden = !e.target.value; kbdHint.hidden = !!e.target.value; clearTimeout(timer); timer = setTimeout(() => { state.query = e.target.value; update(); }, 100); } });
  input.value = state.query;
  const kbdHint = el('kbd', { class: 'search__kbd', 'aria-hidden': 'true', hidden: !!state.query }, isMac ? '⌘K' : 'Ctrl K');
  const clearBtn = el('button', { type: 'button', class: 'search__clear', 'aria-label': 'Vymazat hledání', hidden: !state.query,
    onclick: () => { clearTimeout(timer); input.value = ''; state.query = ''; clearBtn.hidden = true; kbdHint.hidden = false; update(); input.focus(); } }, iconClose());

  const controls = el('div', { class: 'controls' },
    el('div', { class: 'search' }, el('label', { for: 'hledat', class: 'eyebrow' }, 'Hledat recept'),
      el('div', { class: 'search__field' }, el('span', { class: 'search__icon' }, iconSearch()), input, kbdHint, clearBtn)),
    filters);

  const tablist = el('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Recepty' });
  function showTab(id, focus) {
    state.tab = id;
    for (const b of tablist.children) {
      const on = b.dataset.tab === id;
      b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1;
      if (on) { panel.setAttribute('aria-labelledby', b.id); if (focus) b.focus(); }
    }
    renderPanel();
  }
  tablist.append(...TABS.map(([id, label, icon]) => el('button', {
    type: 'button', role: 'tab', class: 'tab', id: `tab-${id}`, 'data-tab': id, 'aria-label': label, title: label,
    onclick: () => showTab(id, false),
    onkeydown: (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (e.key === 'Home' || e.key === 'End' || d) {
        e.preventDefault();
        const i = e.key === 'Home' ? 0 : e.key === 'End' ? TABS.length - 1 : (TABS.findIndex(([t]) => t === id) + d + TABS.length) % TABS.length;
        showTab(TABS[i][0], true);
      }
    },
  }, icon())));
  renderFilters();
  showTab(state.tab, false);
  current = { input };

  return el('div', { class: 'page' },
    renderHeader(),
    el('section', { class: 'hero' }, sunburst(),
      el('p', { class: 'eyebrow' }, greeting),
      el('h1', {}, 'Co dnes uvaříme?'), divider()),
    daily ? el('a', { class: 'card-featured', href: routeHref({ name: 'recipe', id: daily.id }) },
      el('p', { class: 'eyebrow' }, 'Recept dne'), el('h2', {}, daily.name),
      daily.tags.length ? el('p', { class: 'featured__tags' }, daily.tags.map((t) => store.typeById.get(t)?.name).filter(Boolean).join(' · ')) : null) : null,
    controls, tablist, panel, renderFooter());
}
