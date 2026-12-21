import { el } from './dom.js';
import { divider } from './icons.js';
import { VERSION } from '../version.js';

export const renderFooter = () => el('footer', { class: 'app-footer' },
  divider(), el('p', { class: 'app-footer__version' }, `Verze ${VERSION.slice(0, 8)}`), el('span', { class: 'app-footer__bar', 'aria-hidden': 'true' }));
