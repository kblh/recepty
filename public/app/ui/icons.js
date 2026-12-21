import { svg } from './dom.js';

const stroke = (size, d) => () => svg(`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`);

export const iconSun = stroke(20, '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>');
export const iconMoon = stroke(20, '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>');
export const iconSearch = stroke(20, '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>');
export const iconBack = stroke(20, '<path d="m15 18-6-6 6-6"/>');
export const iconClose = stroke(20, '<path d="M18 6 6 18M6 6l12 12"/>');
export const iconHeart = stroke(20, '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>');

export const iconList = stroke(22, '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>');
export const iconClock = stroke(22, '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
export const iconChevron = stroke(18, '<path d="m6 9 6 6 6-6"/>');

export const logoMark = () => svg('<svg width="28" height="28" viewBox="0 0 512 512" style="color: var(--deco)" aria-hidden="true"><path d="M256 20L492 256L256 492L20 256Z" fill="none" stroke="currentColor" stroke-width="26"/><path d="M256 425.9Q238.9 288.2 113.3 228.8M256 425.9Q273.1 288.2 398.7 228.8M256 425.9Q244.6 262.1 160.8 181.2M256 425.9Q267.4 262.1 351.2 181.2M256 425.9Q250.3 235.9 208.4 133.7M256 425.9Q261.7 235.9 303.6 133.7M256 425.9L256 222" fill="none" stroke="currentColor" stroke-width="18" stroke-linecap="round"/><path d="M256 86.1L305.1 135.2L256 203.1L206.9 135.2Z" fill="currentColor"/></svg>');
export const sunburst = () => svg('<svg class="orn orn-sunburst" width="200" height="100" viewBox="0 -20 200 100" aria-hidden="true"><path d="M60.2 76.5L4.4 71.6 M61.4 69.6L7.3 55.2 M63.7 63.1L13.0 39.4 M67.2 57.1L21.4 24.9 M71.7 51.7L32.1 12.1 M77.1 47.2L44.9 1.4 M83.1 43.7L59.4 -7.0 M89.6 41.4L75.2 -12.7 M96.5 40.2L91.6 -15.6 M103.5 40.2L108.4 -15.6 M110.4 41.4L124.8 -12.7 M116.9 43.7L140.6 -7.0 M122.9 47.2L155.1 1.4 M128.3 51.7L167.9 12.1 M132.8 57.1L178.6 24.9 M136.3 63.1L187.0 39.4 M138.6 69.6L192.7 55.2 M139.8 76.5L195.6 71.6" stroke="currentColor" stroke-width="1" opacity="0.7"/><path d="M64 80A36 36 0 0 1 136 80" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M74 80A26 26 0 0 1 126 80" fill="none" stroke="currentColor" stroke-width="0.75"/><path d="M30 80H170" stroke="currentColor" stroke-width="1"/></svg>');
export const divider = () => svg('<svg class="orn orn-divider" width="160" height="12" viewBox="0 0 160 12" aria-hidden="true"><path d="M0 6H60 M100 6H160" stroke="currentColor" stroke-width="1"/><path d="M80 0L86 6L80 12L74 6Z" fill="currentColor"/><path d="M66 6L69 3L72 6L69 9Z M88 6L91 3L94 6L91 9Z" fill="currentColor"/></svg>');
export const cardSun = () => svg('<svg class="orn orn-card-sun" width="44" height="22" viewBox="0 -20 200 100" aria-hidden="true"><path d="M64 80A36 36 0 0 1 136 80" fill="none" stroke="currentColor" stroke-width="5"/><path d="M100 40V-10 M72 52L44 18 M128 52L156 18 M58 70L10 52 M142 70L190 52" stroke="currentColor" stroke-width="5"/></svg>');
