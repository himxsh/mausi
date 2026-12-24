// Every picture in the app, drawn for it.
const svg = (box, body, cls = '') => `<svg viewBox="0 0 ${box} ${box}" class="${cls}" aria-hidden="true">${body}</svg>`;

const flower = (x, y, r, a, b) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="${b}"/>`;

export const avatars = {
  mausi: svg(64, `
    <rect width="64" height="64" fill="#FFC247"/>
    <circle cx="32" cy="12.5" r="8.5" fill="#2B1620"/>
    ${[[23.5, 13], [25.5, 8], [30, 4.8], [35, 5], [39, 8.4], [40.5, 13]].map(([x, y]) => flower(x, y, 2.6, '#FFFDF6', '#FFB01F')).join('')}
    <path d="M10 66c0-13 9-18.500 22-18.500S54 53 54 66z" fill="#C4175F"/>
    <path d="M40 48.500c8 2 13.500 7 14 17.500H42c2-6 1-12-2-17.500z" fill="#8E0F45"/>
    <path d="M26.500 40h11v9.500c-1.500 4-9.500 4-11 0z" fill="#A9683F"/>
    <ellipse cx="32" cy="31" rx="12.800" ry="14.500" fill="#C98658"/>
    <path d="M18.200 33C15.500 18.500 23 13 32 13s16.500 5.500 13.800 20c-1.300-7.800-5.500-12.200-13.800-14.500-8.300 2.300-12.500 6.700-13.800 14.500z" fill="#2B1620"/>
    <circle cx="32" cy="26" r="1.700" fill="#C4175F"/>
    <path d="M24 32q2.400-2.600 4.800 0M35.200 32q2.400-2.600 4.800 0" fill="none" stroke="#2B1620" stroke-width="1.700" stroke-linecap="round"/>
    <path d="M26.500 38q5.500 5.500 11 0" fill="none" stroke="#7E2338" stroke-width="1.900" stroke-linecap="round"/>
    <circle cx="18.900" cy="37.500" r="1.900" fill="#FFF0B8"/><circle cx="45.100" cy="37.500" r="1.900" fill="#FFF0B8"/>`),
  coffee: svg(64, `
    <rect width="64" height="64" fill="#8A4B2A"/>
    <path d="M26 20c-3-3 3-5 0-9M33 20c-3-3 3-5 0-9M40 20c-3-3 3-5 0-9" fill="none" stroke="#F3D9BE" stroke-width="2.200" stroke-linecap="round" opacity=".8"/>
    <path d="M19 25h27l-3.500 24h-20z" fill="#E4E7EA"/><path d="M37 25h9l-3.500 24H36z" fill="#B9C0C6"/>
    <ellipse cx="32.500" cy="25" rx="13.500" ry="3.400" fill="#F6F8F9"/><ellipse cx="32.500" cy="25.300" rx="11" ry="2.300" fill="#C98A56"/>
    <path d="M13 45h39l-3 8.500H16z" fill="#F6F8F9"/><path d="M39 45h13l-3 8.500H38z" fill="#CBD1D6"/>`),
  auto: svg(64, `
    <rect width="64" height="64" fill="#2F9E8F"/>
    <path d="M12 46V32c0-9 6-14 16-14h12c5 0 8 3 9.500 8L53 38v8z" fill="#FFC93C"/>
    <path d="M12 32c0-9 6-14 16-14h12c5 0 8 3 9.500 8l.6 2H12.600z" fill="#1F2A2E"/>
    <path d="M18 31h11v9H18zM33 31h15.600l2.600 9H33z" fill="#DDF4F0"/>
    <path d="M12 43h41v5H12z" fill="#1C7A3F"/>
    <circle cx="21" cy="48.500" r="5.500" fill="#1F2A2E"/><circle cx="21" cy="48.500" r="2" fill="#DDE3E5"/>
    <circle cx="46" cy="48.500" r="5.500" fill="#1F2A2E"/><circle cx="46" cy="48.500" r="2" fill="#DDE3E5"/>
    <circle cx="52.500" cy="41.500" r="1.800" fill="#FFF6D6"/>`),
  market: svg(64, `
    <rect width="64" height="64" fill="#A9D46F"/>
    <path d="M10 37c0-9 6-14.500 14-14.500S38 28 38 37s-6 14.500-14 14.500S10 46 10 37z" fill="#C93A22"/>
    <path d="M24 38c0-10 6.500-16 15.500-16S55 28 55 38s-6.500 15.500-15.500 15.500S24 48 24 38z" fill="#EE5235"/>
    <path d="M30 33c1.500-3.500 4-5.200 7-5.500" fill="none" stroke="#FFB7A6" stroke-width="2.400" stroke-linecap="round"/>
    <path d="M39.500 23c-4-1-7 .5-8.500 3 4 .8 6 0 8.500-3zm0 0c4-1 7 .5 8.500 3-4 .8-6 0-8.500-3zm0 0c-1.500 3-1 5.500.5 7.500 1.500-2.500 1.500-5-.5-7.500z" fill="#2C7A34"/>
    <path d="M39.500 23c-.5-3 .5-6 3-8" fill="none" stroke="#2C7A34" stroke-width="2.600" stroke-linecap="round"/>`),
};

const line = (d) => svg(24, `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>`);
export const icons = {
  back: line('M14.500 5 8 12l6.500 7'),
  more: line('m9.500 6 5.500 6-5.500 6'),
  down: line('m7 10 5 5 5-5'),
  arrow: line('M5 12h13m-5-5 5 5-5 5'),
  mic: svg(24, '<rect x="8.800" y="2.800" width="6.400" height="11.400" rx="3.200" fill="currentColor"/><path d="M5.500 11.200a6.500 6.500 0 0 0 13 0M12 17.700V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  send: line('M12 19V5.500M6 11l6-6 6 6'),
  play: svg(24, '<path d="M8 5.300v13.400c0 .9 1 1.400 1.700.9l9.600-6.700c.6-.4.6-1.400 0-1.800L9.700 4.400C9 3.900 8 4.400 8 5.300z" fill="currentColor"/>', 'i-play'),
  pause: svg(24, '<rect x="6.500" y="5" width="4" height="14" rx="1.400" fill="currentColor"/><rect x="13.500" y="5" width="4" height="14" rx="1.400" fill="currentColor"/>', 'i-pause'),
  // The badge Mausi leaves on a sentence you said right: a marigold.
  marigold: svg(24, `${Array.from({ length: 8 }, (_, i) => `<ellipse cx="12" cy="6.200" rx="3.300" ry="4.400" fill="#FF9F1C" transform="rotate(${i * 45} 12 12)"/>`).join('')}${Array.from({ length: 6 }, (_, i) => `<ellipse cx="12" cy="8.700" rx="2.200" ry="2.900" fill="#FFC53D" transform="rotate(${i * 60 + 20} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="2.200" fill="#E8770A"/>`),
};
