// Pure inline SVG vector icons, illustrations, logo, and full-bleed scenes.
// Zero raster assets: crisp at every DPI, instant load, calm unified stroke language.
const INK = '#242952';

const svg = (viewBox, body, cls = 'ico', extra = '') =>
  `<svg class="${cls}" viewBox="${viewBox}" aria-hidden="true" focusable="false"${extra}>${body}</svg>`;

// Rich 24x24 category & status illustrations (soft muted fills, calm slate stroke).
const vec = {
  chip: `<g stroke="${INK}" stroke-width="1.7" stroke-linecap="round">
    <path d="M8 2v2.5M12 2v2.5M16 2v2.5M8 19.5V22M12 19.5V22M16 19.5V22M2 8h2.5M2 12h2.5M2 16h2.5M19.5 8H22M19.5 12H22M19.5 16H22"/>
  </g>
  <rect x="4.5" y="4.5" width="15" height="15" rx="3.8" fill="#dfe8ff" stroke="${INK}" stroke-width="1.7"/>
  <rect x="7" y="7" width="10" height="10" rx="2" fill="#6b85f2"/>
  <circle cx="10" cy="11.2" r="1.15" fill="${INK}"/><circle cx="14" cy="11.2" r="1.15" fill="${INK}"/>
  <path d="M9.8 14c1.1.85 3.3.85 4.4 0" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`,

  brain: `<rect x="3" y="4" width="18" height="16" rx="5" fill="#e6ebff" stroke="${INK}" stroke-width="1.7"/>
  <path d="M12 4.5v15" stroke="${INK}" stroke-width="1.3" opacity=".35"/>
  <circle cx="8.6" cy="11.2" r="1.2" fill="${INK}"/><circle cx="15.4" cy="11.2" r="1.2" fill="${INK}"/>
  <path d="M9.2 14.8c1.3 1 4.3 1 5.6 0" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`,

  charm: `<rect x="2.5" y="4.5" width="19" height="15" rx="5" fill="#e5ecff" stroke="${INK}" stroke-width="1.6"/>
  <path d="M12 4.5v-2.2" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="12" cy="1.9" r="1.1" fill="#ffd95a" stroke="${INK}" stroke-width="1.1"/>
  <circle cx="8.6" cy="11.3" r="1.3" fill="${INK}"/><circle cx="15.4" cy="11.3" r="1.3" fill="${INK}"/>
  <circle cx="6.2" cy="13.6" r="1.2" fill="#f7a8be" opacity=".75"/>
  <circle cx="17.8" cy="13.6" r="1.2" fill="#f7a8be" opacity=".75"/>
  <path d="M9.3 14.4c1.4 1.3 4 1.3 5.4 0" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round"/>`,

  tired: `<rect x="2.5" y="4.5" width="19" height="15" rx="5" fill="#ebe7f3" stroke="${INK}" stroke-width="1.6"/>
  <path d="M12 4.5v-2.2" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="12" cy="1.9" r="1.1" fill="#e88a9d" stroke="${INK}" stroke-width="1.1"/>
  <path d="M7 11.4h3.2M13.8 11.4H17" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M9.4 15.2c1.4-.9 3.8-.9 5.2 0" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M18.8 7.5c.8 1 1 1.8.4 2.3s-1.5.2-1.8-.6c-.3-.7.2-1.3 1.4-1.7Z" fill="#9bc7f5" stroke="${INK}" stroke-width=".9"/>`,

  happy: `<rect x="2.5" y="4.5" width="19" height="15" rx="5" fill="#e1f8ee" stroke="${INK}" stroke-width="1.6"/>
  <path d="M12 4.5v-2.2" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="12" cy="1.9" r="1.2" fill="#ffd95a" stroke="${INK}" stroke-width="1.1"/>
  <path d="M7.2 11.5c.6-1.2 2.2-1.2 2.8 0M14 11.5c.6-1.2 2.2-1.2 2.8 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M8.8 14c1.5 1.8 4.9 1.8 6.4 0" fill="#ffd95a" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`,

  book: `<path d="M3 5.5c2.5-1 5.5-.8 9 1v12.2c-3.5-1.6-6.5-1.8-9-1Z" fill="#e9eeff" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M21 5.5c-2.5-1-5.5-.8-9 1v12.2c3.5-1.6 6.5-1.8 9-1Z" fill="#f9f5eb" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M5.5 9.2h3.8M5.5 12.2h3.8M14.7 9.2h3.8M14.7 12.2h3.8" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>`,

  books: `<rect x="3.5" y="5" width="14" height="5" rx="1.4" fill="#d7e4fb" stroke="${INK}" stroke-width="1.5"/>
  <path d="M5.5 7.5h5" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>
  <rect x="6.5" y="10" width="14" height="5" rx="1.4" fill="#f6e0b8" stroke="${INK}" stroke-width="1.5"/>
  <path d="M13.5 12.5h4.5" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>
  <rect x="4" y="15" width="15" height="5" rx="1.4" fill="#d5f0e5" stroke="${INK}" stroke-width="1.5"/>
  <path d="M6.5 17.5h6" stroke="${INK}" stroke-width="1.2" stroke-linecap="round" opacity=".45"/>`,

  pc: `<rect x="3" y="4.5" width="18" height="12.5" rx="2.2" fill="#dbe6fd" stroke="${INK}" stroke-width="1.6"/>
  <rect x="5.2" y="6.7" width="13.6" height="8.1" rx="1" fill="#f6f9ff" stroke="${INK}" stroke-width="1.1"/>
  <path d="M7.6 9.6l2 1.2-2 1.2M11 12.2h3.8" fill="none" stroke="#4f63d6" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M2 18.8h20" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,

  lab: `<path d="M9.5 3.5h5M10.5 3.5v5.8L5.2 18.3a1.5 1.5 0 0 0 1.3 2.2h11a1.5 1.5 0 0 0 1.3-2.2l-5.3-9V3.5" fill="#f7f9ff" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M7.2 14.8h9.6l1.8 3.2a1.2 1.2 0 0 1-1.1 1.8h-11a1.2 1.2 0 0 1-1.1-1.8Z" fill="#a8e6cf" stroke="none"/>
  <path d="M7.2 14.8h9.6" stroke="${INK}" stroke-width="1.2" opacity=".45"/>
  <circle cx="10.4" cy="17.2" r="1" fill="#f7f9ff"/><circle cx="13.8" cy="16.4" r=".8" fill="#f7f9ff"/>`,

  wash: `<rect x="4" y="3" width="16" height="18" rx="2.5" fill="#e8efff" stroke="${INK}" stroke-width="1.6"/>
  <path d="M4 7.5h16" stroke="${INK}" stroke-width="1.4"/>
  <circle cx="7.2" cy="5.2" r=".9" fill="${INK}"/><circle cx="10.2" cy="5.2" r=".9" fill="#8297f0"/>
  <circle cx="12" cy="14" r="4.6" fill="#c7dcfa" stroke="${INK}" stroke-width="1.5"/>
  <path d="M7.9 14c1.2-1 2.7 1 4.1 0s2.8 1 4.1 0v.4a4.1 4.1 0 0 1-8.2 0Z" fill="#8ebbf5"/>`,

  mail: `<rect x="3" y="5.5" width="18" height="13" rx="2.3" fill="#fff7e6" stroke="${INK}" stroke-width="1.6"/>
  <path d="M3.8 7l8.2 5.9L20.2 7" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M4 17l4.8-4.2M20 17l-4.8-4.2" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".35"/>`,

  cash: `<rect x="2.8" y="6" width="18.4" height="12" rx="2.3" fill="#d9f3e4" stroke="${INK}" stroke-width="1.6"/>
  <rect x="5" y="8.1" width="14" height="7.8" rx="1.2" fill="none" stroke="#398a64" stroke-width="1.1"/>
  <circle cx="12" cy="12" r="2.7" fill="#fff8e8" stroke="${INK}" stroke-width="1.3"/>
  <path d="M10.9 10.9h2.2M10.9 11.9h2.2M11.6 10.9c.7.4.7 1.3 0 1.7l1 1" fill="none" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>`,

  social: `<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.5" fill="#eaf0ff" stroke="${INK}" stroke-width="1.6"/>
  <rect x="8.2" y="5.5" width="7.6" height="11.5" rx="1" fill="#d5f2e6" stroke="${INK}" stroke-width="1"/>
  <path d="M11 9.2v4.1l3.2-2.05Z" fill="#5b78e8" stroke="${INK}" stroke-width=".9" stroke-linejoin="round"/>
  <circle cx="12" cy="19" r=".95" fill="${INK}"/>`,

  milk: `<path d="M8.5 3h7v2.8l2.5 3.6V19.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19.5V9.4l2.5-3.6Z" fill="#f7f9ff" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M6 10.5h12v5.5H6z" fill="#c9defa" stroke="${INK}" stroke-width="1.2"/>
  <path d="M8.5 5.8h7" stroke="${INK}" stroke-width="1.4"/>`,

  tea: `<path d="M4.5 9.5h11.5v5.5a5.2 5.2 0 0 1-5.2 5.2H9.7a5.2 5.2 0 0 1-5.2-5.2Z" fill="#f5e6cf" stroke="${INK}" stroke-width="1.6"/>
  <path d="M5.4 11.5h9.7v1.8H5.4z" fill="#c88d59" opacity=".65"/>
  <path d="M16 11h1.8a2.3 2.3 0 0 1 0 4.6H16" fill="none" stroke="${INK}" stroke-width="1.6"/>
  <path d="M8.2 6.8c-.4-1.2.4-2 0-3.2M12.2 6.8c-.4-1.2.4-2 0-3.2" fill="none" stroke="#8592bd" stroke-width="1.4" stroke-linecap="round"/>`,

  folder: `<path d="M3 6.5a2 2 0 0 1 2-2h4.2l2 2.2H19a2 2 0 0 1 2 2v8.8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill="#e6defd" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M3 9.8h18" stroke="${INK}" stroke-width="1.2" opacity=".4"/>`,

  scissors: `<circle cx="7" cy="7" r="2.7" fill="#fff4ea" stroke="${INK}" stroke-width="1.6"/>
  <circle cx="7" cy="17" r="2.7" fill="#fff4ea" stroke="${INK}" stroke-width="1.6"/>
  <path d="M9.3 8.4L19.5 16.5M9.3 15.6L19.5 7.5" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>
  <circle cx="12.7" cy="12" r="1.2" fill="${INK}"/>`,

  moon: `<path d="M15 3.5a8.5 8.5 0 1 0 5.5 11.8A7 7 0 0 1 15 3.5Z" fill="#e7e1ff" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M17.5 5l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5Z" fill="#e5b82e"/>`,

  results: `<rect x="4" y="4" width="16" height="16" rx="2.5" fill="#e1f7ee" stroke="${INK}" stroke-width="1.6"/>
  <path d="M7.5 15.5v-3.5M12 15.5V9M16.5 15.5v-5" stroke="#2c8c68" stroke-width="2.4" stroke-linecap="round"/>`,

  chart: `<rect x="4" y="4" width="16" height="16" rx="2.5" fill="#fff1e5" stroke="${INK}" stroke-width="1.6"/>
  <path d="M7 14.8l3.2-3.4 2.8 2 4-4.8" fill="none" stroke="#c86b33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="17" cy="8.6" r="1.3" fill="#c86b33"/>`,

  alarm: `<circle cx="12" cy="13" r="7" fill="#fce4e8" stroke="${INK}" stroke-width="1.6"/>
  <path d="M12 9.4V13l2.6 1.8M5 5.6L7.6 3.5M19 5.6L16.4 3.5M7 19l-1.5 2M17 19l1.5 2" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,

  inbox: `<path d="M3.5 6.5A2 2 0 0 1 5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z" fill="#edf1ff" stroke="${INK}" stroke-width="1.6"/>
  <path d="M3.5 13h5l1.3 2.2h4.4L15.5 13h5" fill="#d3defc" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`,

  trophy: `<path d="M7 4h10v5a5 5 0 0 1-10 0Z" fill="#ffe487" stroke="${INK}" stroke-width="1.6"/>
  <path d="M7 5.5H4.2a2.5 2.5 0 0 0 2.8 4.4M17 5.5h2.8A2.5 2.5 0 0 1 17 9.9M12 14v4M8.5 19.5h7" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,

  // Compact UI icons (stroke inherits currentColor cleanly).
  play: `<path d="M6.5 4.5v15l12.5-7.5Z" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>`,
  pause: `<rect x="6" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2" fill="currentColor"/>`,
  close: `<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  sound: `<path d="M3.5 9.2h3.4L11.5 5v14l-4.6-4.2H3.5Z" fill="currentColor"/><path d="M14.8 8.8a4.6 4.6 0 0 1 0 6.4M17.5 6.2a8 8 0 0 1 0 11.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  mute: `<path d="M3.5 9.2h3.4L11.5 5v14l-4.6-4.2H3.5Z" fill="currentColor"/><path d="M15 9.2l5.2 5.6M20.2 9.2L15 14.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`,
  sun: `<circle cx="12" cy="12" r="4.6" fill="#ffd95a" stroke="${INK}" stroke-width="1.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
  night: `<path d="M14.8 4a7.8 7.8 0 1 0 5.2 11A6.4 6.4 0 0 1 14.8 4Z" fill="#ffe17d" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`,
  expand: `<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  gear: `<circle cx="12" cy="12" r="3.4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3.2v2.1M12 18.7v2.1M3.2 12h2.1M18.7 12h2.1M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M18.2 5.8l-1.5 1.5M7.3 16.7l-1.5 1.5" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>`,
  ram: `<rect x="3" y="6" width="18" height="12" rx="2" fill="#e8edff" stroke="currentColor" stroke-width="1.7"/><rect x="6" y="9" width="3" height="6" rx=".7" fill="currentColor" opacity=".8"/><rect x="10.5" y="9" width="3" height="6" rx=".7" fill="currentColor" opacity=".55"/><rect x="15" y="9" width="3" height="6" rx=".7" fill="currentColor" opacity=".3"/>`,
  save: `<path d="M4.5 4.5h11.6L19.5 8v11.5a1 1 0 0 1-1 1h-14a1 1 0 0 1-1-1v-14a1 1 0 0 1 1-1Z" fill="#dfd8fb" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><rect x="7.5" y="4.5" width="7" height="5" fill="#fff" stroke="currentColor" stroke-width="1.2"/><rect x="7" y="13" width="10" height="6" rx=".8" fill="#fff" stroke="currentColor" stroke-width="1.2"/>`,
  arrow: `<path d="M12 4.5v13M6.5 12l5.5 5.5 5.5-5.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  zap: `<path d="M13.2 2.5L5.2 13h5.5l-.9 8.5L18.8 10.5h-5.6Z" fill="#f7cb2e" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`,
  time: `<circle cx="12" cy="12" r="8.2" fill="#fffbf5" stroke="currentColor" stroke-width="1.7"/><path d="M12 7.5V12l3.2 2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>`,
  sand: `<path d="M6.5 3.5h11v3l-4.2 5.5 4.2 5.5v3h-11v-3l4.2-5.5-4.2-5.5Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.5 5.2h7L12 9.8ZM8.5 18.8h7L12 14.2Z" fill="currentColor" opacity=".32"/>`,
  check: `<path d="M5 12.6l4.6 4.6L19 7.5" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  replay: `<path d="M18.8 12.5a6.8 6.8 0 1 1-1.9-5.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M18.5 3.6v4.6h-4.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  home: `<path d="M4 11l8-6.8L20 11v8.2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/><path d="M9.5 20.2v-5.5h5v5.5" fill="none" stroke="currentColor" stroke-width="1.7"/>`,
  calendar: `<rect x="3.5" y="5.5" width="17" height="15" rx="2.2" fill="#fff" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 10h17" stroke="currentColor" stroke-width="1.6"/><path d="M8 3.2v3.6M16 3.2v3.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><rect x="7.4" y="13" width="3" height="3" rx=".6" fill="#6b85f2"/><rect x="13.6" y="13" width="3" height="3" rx=".6" fill="#b7c6fb"/>`,
  cup: `<path d="M7.5 4h9v4.5a4.5 4.5 0 0 1-9 0Z" fill="#ffd95a" stroke="${INK}" stroke-width="1.5"/><path d="M7.5 5.4H4.8a2.3 2.3 0 0 0 2.7 3.9M16.5 5.4h2.7a2.3 2.3 0 0 1-2.7 3.9M12 13v4.2M8.8 18.8h6.4" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
  compass: `<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.4 8.6l-2 5-5 2 2-5Z" fill="currentColor" opacity=".8"/>`,
  left: `<path d="M14.5 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  right: `<path d="M9.5 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  spark: `<path d="M12 3.2l1.9 5.5 5.5 1.9-5.5 1.9L12 18l-1.9-5.5-5.5-1.9 5.5-1.9Z" fill="currentColor"/>`,
};

// Crisp vector wordmark & day-clear banner (replace massive 170 KB WebP sprites).
const logoSvg = () => svg('0 0 380 128', `
  <defs>
    <linearGradient id="ramLogoBg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#4e66e4"/>
      <stop offset="100%" stop-color="#3546a8"/>
    </linearGradient>
    <linearGradient id="ramLogoFull" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#f2b824"/>
      <stop offset="100%" stop-color="#ffd95a"/>
    </linearGradient>
  </defs>
  <g transform="translate(14,18)">
    <rect x="0" y="6" width="352" height="22" rx="11" fill="#e8ecfb" stroke="${INK}" stroke-width="2.4"/>
    <rect x="7" y="12" width="52" height="10" rx="5" fill="#6b85f2"/>
    <rect x="65" y="12" width="52" height="10" rx="5" fill="#6b85f2"/>
    <rect x="123" y="12" width="52" height="10" rx="5" fill="#46be97"/>
    <rect x="181" y="12" width="52" height="10" rx="5" fill="#46be97"/>
    <rect x="239" y="12" width="52" height="10" rx="5" fill="url(#ramLogoFull)"/>
    <rect x="297" y="12" width="48" height="10" rx="5" fill="#e46880"/>
  </g>
  <text x="190" y="96" text-anchor="middle" font-family="Brain, system-ui, sans-serif" font-size="60" font-weight="700" letter-spacing="2" fill="url(#ramLogoBg)" stroke="${INK}" stroke-width="2" paint-order="stroke">RAM FULL</text>
  <text x="190" y="119" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="13" font-weight="600" letter-spacing="4.2" fill="#59608c">BRAIN OPERATING SYSTEM</text>
`, 'logo');

const clearSvg = () => svg('0 0 360 88', `
  <rect x="14" y="10" width="332" height="68" rx="18" fill="#e0f7ec" stroke="#2c8f68" stroke-width="2.6"/>
  <circle cx="54" cy="44" r="18" fill="#47be93"/>
  <path d="M45.5 44.5l5.8 5.8 11.4-12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="200" y="54" text-anchor="middle" font-family="Brain, system-ui, sans-serif" font-size="36" font-weight="700" letter-spacing="1.5" fill="#175942">DAY CLEAR!</text>
  <path d="M312 24l2.3 5.7 5.7 2.3-5.7 2.3-2.3 5.7-2.3-5.7-5.7-2.3 5.7-2.3Z" fill="#f0c430"/>
`, 'clear');

export function icon(key) {
  if (key === 'logo') return logoSvg();
  if (key === 'clear') return clearSvg();
  const body = vec[key] || vec.chip;
  return svg('0 0 24 24', body, key === 'charm' || key === 'tired' || key === 'happy' ? 'ico mood-ico ' + key : 'ico ' + key);
}

// Clean full-bleed vector mascot illustration for Menu / Summary scenes.
export function mascotSvg(mood = 'charm') {
  const isNight = mood === 'happy';
  const cheek = isNight ? '#f6b2c6' : '#f7a5bd';
  const antenna = isNight ? '#58cfa0' : '#ffd95a';
  const eyes = isNight
    ? `<path d="M62 84c4-9 14-9 18 0M118 84c4-9 14-9 18 0" fill="none" stroke="${INK}" stroke-width="5.2" stroke-linecap="round"/>`
    : `<circle cx="71" cy="84" r="7.5" fill="${INK}"/><circle cx="68.5" cy="81" r="2.6" fill="#fff"/>
       <circle cx="129" cy="84" r="7.5" fill="${INK}"/><circle cx="126.5" cy="81" r="2.6" fill="#fff"/>`;
  const mouth = isNight
    ? `<path d="M84 103c10 12 22 12 32 0" fill="#ffd95a" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M86 105c8 8 20 8 28 0" fill="none" stroke="${INK}" stroke-width="4.8" stroke-linecap="round"/>`;
  return svg('0 0 200 180', `
    <ellipse cx="100" cy="158" rx="56" ry="11" fill="rgba(26,30,68,0.16)"/>
    <line x1="100" y1="36" x2="100" y2="18" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="14" r="8" fill="${antenna}" stroke="${INK}" stroke-width="3.6"/>
    <g stroke="${INK}" stroke-width="5" stroke-linecap="round">
      <path d="M40 76H24M40 100H24M160 76h16M160 100h16"/>
    </g>
    <rect x="40" y="38" width="120" height="98" rx="28" fill="#eef2ff" stroke="${INK}" stroke-width="5"/>
    <rect x="52" y="52" width="96" height="70" rx="18" fill="#d9e4ff"/>
    <circle cx="58" cy="100" r="8" fill="${cheek}" opacity=".55"/>
    <circle cx="142" cy="100" r="8" fill="${cheek}" opacity=".55"/>
    ${eyes}
    ${mouth}
    <rect x="64" y="136" width="14" height="16" rx="5" fill="#9fb2f5" stroke="${INK}" stroke-width="4"/>
    <rect x="122" y="136" width="14" height="16" rx="5" fill="#9fb2f5" stroke="${INK}" stroke-width="4"/>
  `, 'mascot-svg');
}

// Atmospheric, low-contrast, full-bleed vector backdrops for every aspect ratio.
export function sceneArt(variant = 'room') {
  if (variant === 'morning') {
    return svg('0 0 1440 900', `
      <defs>
        <linearGradient id="mSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#c9dcf7"/>
          <stop offset="52%" stop-color="#e8ecf8"/>
          <stop offset="100%" stop-color="#f7ece2"/>
        </linearGradient>
        <radialGradient id="mSun" cx="72%" cy="34%" r="34%">
          <stop offset="0%" stop-color="#fff4c4" stop-opacity=".95"/>
          <stop offset="48%" stop-color="#ffe5a3" stop-opacity=".35"/>
          <stop offset="100%" stop-color="#ffe5a3" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="mHill1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#b4c8e8"/>
          <stop offset="100%" stop-color="#96add5"/>
        </linearGradient>
        <linearGradient id="mHill2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#879fd0"/>
          <stop offset="100%" stop-color="#6e83bb"/>
        </linearGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#mSky)"/>
      <circle cx="1040" cy="306" r="290" fill="url(#mSun)"/>
      <circle cx="1040" cy="306" r="78" fill="#fff7d6" opacity=".88"/>
      <g fill="#ffffff" opacity=".55">
        <rect x="190" y="135" width="210" height="36" rx="18"/>
        <rect x="240" y="116" width="120" height="32" rx="16"/>
        <rect x="740" y="108" width="230" height="32" rx="16"/>
        <rect x="795" y="92" width="110" height="28" rx="14"/>
        <rect x="1150" y="185" width="180" height="28" rx="14"/>
      </g>
      <path d="M0 640 Q320 520 680 610 T1440 560 V900 H0Z" fill="url(#mHill1)" opacity=".75"/>
      <path d="M0 715 Q420 610 860 685 T1440 650 V900 H0Z" fill="url(#mHill2)" opacity=".8"/>
      <rect x="0" y="790" width="1440" height="110" fill="#46518a" opacity=".28"/>
      <g fill="#3f4a7f" opacity=".08">
        <rect x="82" y="548" width="46" height="140" rx="6"/>
        <rect x="136" y="520" width="38" height="168" rx="6"/>
        <rect x="1220" y="560" width="60" height="128" rx="6"/>
      </g>
    `, 'scene-bg', ' preserveAspectRatio="xMidYMid slice"');
  }
  if (variant === 'night') {
    return svg('0 0 1440 900', `
      <defs>
        <linearGradient id="nSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1c2252"/>
          <stop offset="56%" stop-color="#2c336e"/>
          <stop offset="100%" stop-color="#3c3f7c"/>
        </linearGradient>
        <radialGradient id="nGlow" cx="24%" cy="28%" r="32%">
          <stop offset="0%" stop-color="#9fb4ff" stop-opacity=".28"/>
          <stop offset="100%" stop-color="#9fb4ff" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1440" height="900" fill="url(#nSky)"/>
      <circle cx="345" cy="252" r="280" fill="url(#nGlow)"/>
      <path d="M368 158a66 66 0 1 0 42 92 54 54 0 0 1-42-92Z" fill="#f7e49e" opacity=".9"/>
      <g fill="#eef2ff" opacity=".55">
        <circle cx="150" cy="110" r="2.8"/><circle cx="240" cy="180" r="2"/><circle cx="520" cy="120" r="3"/>
        <circle cx="670" cy="210" r="2.2"/><circle cx="880" cy="96" r="2.6"/><circle cx="1060" cy="155" r="2"/>
        <circle cx="1220" cy="112" r="3.2"/><circle cx="1310" cy="240" r="2.2"/><circle cx="760" cy="290" r="1.8"/>
        <circle cx="990" cy="260" r="2.4"/><circle cx="165" cy="340" r="2"/>
      </g>
      <path d="M0 660 Q360 555 760 640 T1440 590 V900 H0Z" fill="#23285c" opacity=".8"/>
      <path d="M0 735 Q420 650 880 715 T1440 675 V900 H0Z" fill="#181c45" opacity=".9"/>
    `, 'scene-bg', ' preserveAspectRatio="xMidYMid slice"');
  }
  // Calm, ultra-low-contrast wallpaper behind the live game board.
  return svg('0 0 1440 900', `
    <defs>
      <linearGradient id="rBg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#2c3362"/>
        <stop offset="52%" stop-color="#353d70"/>
        <stop offset="100%" stop-color="#2a2f59"/>
      </linearGradient>
      <radialGradient id="rSoft" cx="18%" cy="14%" r="48%">
        <stop offset="0%" stop-color="#8da8f7" stop-opacity=".2"/>
        <stop offset="100%" stop-color="#8da8f7" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="rWarm" cx="85%" cy="88%" r="46%">
        <stop offset="0%" stop-color="#9adcc8" stop-opacity=".14"/>
        <stop offset="100%" stop-color="#9adcc8" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1440" height="900" fill="url(#rBg)"/>
    <rect width="1440" height="900" fill="url(#rSoft)"/>
    <rect width="1440" height="900" fill="url(#rWarm)"/>
    <g fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="1.5">
      <circle cx="240" cy="180" r="210"/>
      <circle cx="1220" cy="760" r="250"/>
      <path d="M0 720 Q420 650 860 725 T1440 695"/>
    </g>
  `, 'scene-bg', ' preserveAspectRatio="xMidYMid slice"');
}

// Mini vector diagrams for the interactive How-to-Play tutorial slides.
export function tutorialDiagram(step) {
  if (step === 0) {
    return svg('0 0 320 112', `
      <rect x="10" y="14" width="96" height="84" rx="12" fill="#f0f4ff" stroke="#b9c7ee" stroke-width="2"/>
      <rect x="20" y="28" width="76" height="24" rx="7" fill="#fff" stroke="#6b85f2" stroke-width="2"/>
      <rect x="28" y="36" width="38" height="7" rx="3.5" fill="#9fb2f5"/>
      <rect x="20" y="59" width="76" height="24" rx="7" fill="#e6f7f0" stroke="#7cc7ab" stroke-width="1.5"/>
      <rect x="28" y="67" width="30" height="7" rx="3.5" fill="#63bf9c"/>
      <path d="M116 56h32m0 0l-9-8m9 8l-9 8" fill="none" stroke="#4f63d6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="158" y="14" width="152" height="84" rx="12" fill="#eef1fa" stroke="#b9c7ee" stroke-width="2"/>
      <g fill="#dfe4f3">
        <rect x="170" y="26" width="29" height="26" rx="5"/><rect x="203" y="26" width="29" height="26" rx="5"/>
        <rect x="236" y="26" width="29" height="26" rx="5"/><rect x="269" y="26" width="29" height="26" rx="5"/>
        <rect x="170" y="58" width="29" height="26" rx="5"/><rect x="203" y="58" width="29" height="26" rx="5"/>
        <rect x="236" y="58" width="29" height="26" rx="5"/><rect x="269" y="58" width="29" height="26" rx="5"/>
      </g>
      <rect x="170" y="26" width="62" height="26" rx="6" fill="#fff" stroke="#4f63d6" stroke-width="2.2"/>
      <rect x="178" y="36" width="34" height="6" rx="3" fill="#4f63d6" opacity=".55"/>
    `, 'tut-diagram');
  }
  if (step === 1) {
    return svg('0 0 320 112', `
      <rect x="28" y="20" width="144" height="46" rx="10" fill="#d9f6ec" stroke="#36a67f" stroke-width="2.4"/>
      <rect x="42" y="33" width="68" height="8" rx="4" fill="#1f6d53" opacity=".65"/>
      <rect x="42" y="51" width="116" height="6" rx="3" fill="#fff"/>
      <rect x="42" y="51" width="76" height="6" rx="3" fill="#2c9973"/>
      <rect x="184" y="20" width="108" height="46" rx="10" fill="#f7f8fc" stroke="#8a96c7" stroke-width="2"/>
      <rect x="196" y="33" width="52" height="8" rx="4" fill="#5b6594" opacity=".5"/>
      <rect x="242" y="26" width="42" height="16" rx="5" fill="#6b85f2"/>
      <text x="263" y="38" text-anchor="middle" font-family="system-ui,sans-serif" font-size="9" font-weight="700" fill="#fff">Next</text>
      <rect x="92" y="76" width="136" height="26" rx="8" fill="#ffd94a" stroke="${INK}" stroke-width="1.8"/>
      <text x="160" y="93" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" fill="${INK}">Execute / Queue</text>
    `, 'tut-diagram');
  }
  if (step === 2) {
    return svg('0 0 320 112', `
      <rect x="66" y="20" width="188" height="54" rx="12" fill="#ffe76b" stroke="#c98e0e" stroke-width="2.6"/>
      <rect x="82" y="34" width="90" height="9" rx="4.5" fill="#704c00" opacity=".65"/>
      <rect x="194" y="30" width="46" height="20" rx="6" fill="${INK}"/>
      <text x="217" y="44" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" font-weight="700" fill="#ffe76b">Tap!</text>
      <rect x="82" y="56" width="156" height="7" rx="3.5" fill="#fff8d1"/>
      <rect x="82" y="56" width="136" height="7" rx="3.5" fill="#c98e0e"/>
      <text x="160" y="96" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="600" fill="#1f6e52">+50 pts &amp; +4 energy bonus</text>
    `, 'tut-diagram');
  }
  return svg('0 0 320 112', `
    <rect x="18" y="24" width="84" height="56" rx="10" fill="#e6f7f0" stroke="#53b38f" stroke-width="1.8"/>
    <text x="60" y="49" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#176146">10 Work</text>
    <text x="60" y="66" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#3a6e5b">to clear day</text>
    <rect x="118" y="24" width="84" height="56" rx="10" fill="#fff6eb" stroke="#dfaa67" stroke-width="1.8"/>
    <text x="160" y="49" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#8f540d">+20 Energy</text>
    <text x="160" y="66" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#85653b">Chai &amp; Rest</text>
    <rect x="218" y="24" width="84" height="56" rx="10" fill="#fdedf0" stroke="#df8a9c" stroke-width="1.8"/>
    <text x="260" y="49" text-anchor="middle" font-family="system-ui,sans-serif" font-size="14" font-weight="700" fill="#9c243f">Max 2</text>
    <text x="260" y="66" text-anchor="middle" font-family="system-ui,sans-serif" font-size="10" fill="#874857">missed jobs</text>
    <text x="160" y="100" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" fill="#59608c">Extra tools appear gently after 30 seconds</text>
  `, 'tut-diagram');
}
