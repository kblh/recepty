import { el } from '../ui/dom.js';
import { renderHeader, backLink } from '../ui/header.js';

export const renderNotFound = () => el('div', { class: 'page page--detail' },
  renderHeader({ left: backLink('#/', 'Zpět na recepty') }),
  el('h1', { class: 'page-title' }, 'Nenalezeno'),
  el('p', {}, 'Tuhle stránku jsme nenašli. ', el('a', { href: '#/' }, 'Zpět na recepty'), '.'));
