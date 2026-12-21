import { el } from './dom.js';
import { divider } from './icons.js';

export const renderFooter = () => el('footer', { class: 'app-footer' },
  divider(), el('p', {}, 'Dobrou chuť vám přeje Receptář'), el('span', { class: 'app-footer__bar', 'aria-hidden': 'true' }));
