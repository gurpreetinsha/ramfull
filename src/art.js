// CSS sprite viewports keep the original art intact at every scale.
// Source sheet, x, y, width, height. These elements never receive input.
const sprites = {
  logo: ['morning', 133, 174, 555, 280],
  brain: ['morning', 134, 109, 54, 41],
  book: ['morning', 258, 636, 72, 48],
  charm: ['board', 1123, 176, 186, 129],
  tired: ['dusk', 1157, 174, 178, 132],
  happy: ['night', 193, 242, 344, 277],
  trophy: ['night', 751, 143, 158, 143],
  clear: ['night', 747, 144, 745, 142],
  alarm: ['night', 787, 397, 108, 89],
  inbox: ['night', 776, 512, 121, 73],
  books: ['board', 433, 199, 124, 86],
  pc: ['board', 437, 322, 115, 82],
  lab: ['board', 646, 436, 103, 82],
  wash: ['board', 429, 545, 94, 89],
  mail: ['board', 93, 196, 81, 88],
  cash: ['board', 89, 330, 97, 91],
  social: ['board', 93, 461, 91, 94],
  milk: ['board', 1143, 441, 67, 54],
  folder: ['board', 393, 717, 78, 63],
  scissors: ['board', 650, 711, 85, 73],
  moon: ['board', 921, 714, 75, 70],
  tea: ['board', 1199, 713, 96, 75],
  results: ['dusk', 421, 411, 118, 104],
  chart: ['dusk', 778, 410, 106, 105],
};

const paths = {
  play: '<path d="M5 2v16L18 10Z"/>',
  pause: '<path d="M4 3h4v14H4zm8 0h4v14h-4z"/>',
  close: '<path d="m4 4 12 12M4 16 16 4" stroke="currentColor" stroke-width="3"/>',
  sound: '<path d="M1 7h4l5-5v16l-5-5H1z"/><path d="M12 6q5 4 0 8m3-11q7 7 0 14" fill="none" stroke="currentColor" stroke-width="2"/>',
  mute: '<path d="M1 7h4l5-5v16l-5-5H1z"/><path d="m13 7 6 6m0-6-6 6" stroke="currentColor" stroke-width="2"/>',
  sun: '<path d="M9 0h2v20H9zM0 9h20v2H0zM2 2h2v2H2zm14 0h2v2h-2zM2 16h2v2H2zm14 0h2v2h-2z"/><circle cx="10" cy="10" r="6" fill="#ffdc19" stroke="currentColor"/><path d="M6 13h8" stroke="#ff9d26" stroke-width="2"/>',
  night: '<path d="M12 2a8 8 0 1 0 6 12A9 9 0 0 1 12 2" stroke="currentColor" stroke-width="1.5" fill="#ffe638"/>',
  expand: '<path fill="none" stroke="currentColor" stroke-width="2" d="M2 8V3h6m4 0h6v5m0 4v5h-6m-4 0H2v-5"/>',
  gear: '<path fill="none" stroke="currentColor" stroke-width="3" d="M10 0v4m0 12v4M0 10h4m12 0h4M3 3l3 3m8 8 3 3M3 17l3-3m8-8 3-3"/><circle cx="10" cy="10" r="6" stroke="currentColor" stroke-width="3" fill="none"/>',
  ram: '<path fill="white" stroke="currentColor" stroke-width="1.6" d="M2 2h16v16H2z"/><path d="M5 5h10v2H5zm0 4h10v2H5zm0 4h10v2H5z"/>',
  save: '<path fill="#b18df6" stroke="currentColor" stroke-width="1.6" d="M2 2h13l3 3v13H2z"/><path fill="white" stroke="currentColor" d="M6 2h8v6H6zm-1 9h10v7H5z"/><path d="M10 2h2v4h-2z"/>',
  arrow: '<path stroke="currentColor" stroke-linejoin="round" stroke-width="1.6" fill="#c4ebff" d="M7 2h6v8h5l-8 8-8-8h5z"/>',
  zap: '<path stroke="#101044" stroke-width="1.6" fill="#ffe325" stroke-linejoin="round" d="M8 1h8l-4 7h5L6 19l2-8H3z"/>',
  drink: '<rect x="4" y="2" width="12" height="16" rx="2.5" fill="#a6f3db" stroke="#171a44" stroke-width="1.5"/><path d="M5 5h10M5 16h10" stroke="#171a44" stroke-width="1.2"/><path d="M8 1h4" stroke="#171a44" stroke-width="1.5"/><path d="m10 6-4 5h4l-1 4 5-6h-4l1-3z" fill="#ffcf36" stroke="#171a44" stroke-width=".8" stroke-linejoin="round"/>',
  time: '<circle cx="10" cy="10" r="8" stroke="#111344" stroke-width="1.8" fill="#fffbf6"/><path stroke="#111344" stroke-width="1.7" fill="none" d="M10 5v6h4"/>',
  sand: '<path d="M3 1h14v3l-5 6 5 6v3H3v-3l5-6-5-6z"/><path fill="#ffdc37" d="M5 3h10l-5 6zm0 14h10l-5-6z"/>',
  check: '<path stroke="currentColor" stroke-width="3" fill="none" d="m2 10 5 5L18 4"/>',
  replay: '<path d="M17 11a7 7 0 1 1-2-6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M18 1v8H10z"/>',
  home: '<path stroke="currentColor" stroke-width="2" fill="#fff6e8" d="M4 8h12v10H4z"/><path stroke="currentColor" stroke-width="1.5" fill="#ff88b1" d="m1 9 9-8 9 8z"/><path d="M8 12h4v6H8z"/>',
  calendar: '<path stroke="currentColor" stroke-width="1.7" fill="#fff" d="M2 4h16v14H2z"/><path fill="#ff82ae" d="M3 5h14v4H3z"/><path d="M5 1h2v6H5zm8 0h2v6h-2zM5 11h3v3H5zm6 0h3v3h-3z"/>',
  cup: '<path fill="#ffdf23" stroke="currentColor" stroke-width="1.4" d="M5 3H1q0 7 6 7h6q6 0 6-7h-4M5 2h10v6q0 4-4 5v3h3v2H6v-2h3v-3q-4-1-4-5z"/>'
};

export function icon(key) {
  if (key === 'chip') return '<img class="ico" alt="" src="assets/chip.svg">';
  if (paths[key]) return '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true" fill="currentColor">' + paths[key] + '</svg>';
  const [file,x,y,w,h] = sprites[key];
  const height = file === 'dusk' ? 865 : 864;
  return `<i aria-hidden="true" class="sprite ${key}" style="aspect-ratio:${w}/${h};background-image:url(assets/${file}.webp);background-size:${153600/w}% ${height*100/h}%;background-position:${100*x/(1536-w)}% ${100*y/(height-h)}%"></i>`;
}
