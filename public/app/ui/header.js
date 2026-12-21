import { el } from './dom.js';
import { iconSun, iconMoon, iconBack, iconClose, iconHeart, logoMark } from './icons.js';
import { prefs } from '../prefs.js';
import { applyTheme, currentTheme } from '../theme.js';

export function themeToggle() {
  const btn = el('button', { type: 'button', class: 'icon-btn' });
  const paint = () => {
    const dark = currentTheme() === 'dark';
    btn.replaceChildren(dark ? iconSun() : iconMoon());
    btn.setAttribute('aria-label', dark ? 'Přepnout na světlý režim' : 'Přepnout na tmavý režim');
  };
  btn.addEventListener('click', () => { const t = currentTheme() === 'dark' ? 'light' : 'dark'; prefs.setTheme(t); applyTheme(t); paint(); });
  paint();
  return btn;
}

export const logo = () => el('a', { class: 'logo', href: '#/', 'aria-label': 'Receptář – domů' }, logoMark(), el('span', {}, 'Receptář'));
export const backLink = (href, label = 'Zpět') => el('a', { class: 'icon-btn', href, 'aria-label': label }, iconBack());
export const closeLink = (href, label = 'Zavřít') => el('a', { class: 'icon-btn', href, 'aria-label': label }, iconClose());

export function favoriteButton(id) {
  const btn = el('button', { type: 'button', class: 'icon-btn icon-btn--fav' }, iconHeart());
  const paint = (on) => { btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', on ? 'Odebrat z oblíbených' : 'Přidat do oblíbených'); };
  paint(prefs.getFavorites().includes(id));
  btn.addEventListener('click', () => paint(prefs.toggleFavorite(id)));
  return btn;
}

// renderHeader({left, center, right: Node[]}) – theme toggle is always last on the right.
export function renderHeader({ left = logo(), center = null, right = [] } = {}) {
  return el('header', { class: 'app-header' },
    el('div', { class: 'app-header__side' }, left),
    center ? el('div', { class: 'app-header__center' }, center) : null,
    el('div', { class: 'app-header__side app-header__side--end' }, ...right, themeToggle()));
}
