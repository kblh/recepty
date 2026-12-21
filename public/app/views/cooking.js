import { el } from '../ui/dom.js';
import { renderHeader, closeLink } from '../ui/header.js';
import { sunburst } from '../ui/icons.js';
import { renderBlocks } from '../markdown.js';
import { prefs } from '../prefs.js';
import { routeHref } from '../router.js';
import { nextStep, prevStep, isLast, clampStep } from '../cooking-logic.js';
import { renderNotFound } from './notfound.js';

export function renderCooking(route, store) {
  const r = store.recipeById.get(route.id);
  if (!r) return renderNotFound();
  const total = r.steps.length;
  if (!total) { location.replace(routeHref({ name: 'recipe', id: r.id })); return el('div'); }

  let i = clampStep(prefs.getCookingStep(r.id), total);
  const bar = el('div', { class: 'progress', role: 'progressbar', 'aria-label': 'Průběh vaření', 'aria-valuemin': '1', 'aria-valuemax': String(total) });
  const label = el('p', { class: 'eyebrow eyebrow--wide' });
  const text = el('div', { class: 'cook-text', 'aria-live': 'polite' });
  const prev = el('button', { type: 'button', class: 'btn-outline cook-btn' }, 'Předchozí');
  const next = el('button', { type: 'button', class: 'btn-filled cook-btn' });

  function paint() {
    bar.setAttribute('aria-valuenow', String(i + 1));
    bar.replaceChildren(...r.steps.map((_, k) => el('span', { class: k <= i ? 'progress__seg is-done' : 'progress__seg' })));
    label.textContent = `Krok ${i + 1} z ${total}`;
    text.replaceChildren(renderBlocks(r.steps[i]));
    prev.disabled = i === 0;
    next.textContent = isLast(i, total) ? 'Dobrou chuť!' : 'Další krok';
    prefs.setCookingStep(r.id, i);
  }
  prev.addEventListener('click', () => { i = prevStep(i); paint(); });
  next.addEventListener('click', () => { i = nextStep(i, total); paint(); window.scrollTo(0, 0); });
  paint();

  return el('div', { class: 'page page--cooking' },
    renderHeader({ left: closeLink(routeHref({ name: 'recipe', id: r.id }), 'Zavřít vaření, zpět na recept'), center: el('h1', { class: 'cook-title' }, r.name) }),
    bar,
    el('section', { class: 'cook-step' }, sunburst(), label, text),
    el('div', { class: 'cook-nav' }, prev, next));
}
