// Package this static game's ES modules in dependency order for offline file:// play.
// All visuals are pure inline SVG vectors — zero raster images to encode.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const read = file => readFileSync(file, 'utf8');
const data = (file, type) => 'data:' + type + ';base64,' + readFileSync('assets/' + file).toString('base64');
const chip = data('chip.svg', 'image/svg+xml');
const css = read('style.css').replace('assets/brain.woff', data('brain.woff', 'font/woff'));
const js = ['game', 'art', 'sound', 'board-state', 'board', 'app']
  .map(name => read('src/' + name + '.js').replace(/^import .*;$/gm, '').replace(/^export /gm, ''))
  .join('\n')
  .replaceAll('assets/chip.svg', chip);
const output = read('index.html')
  .replace(/^.*rel="preload".*\n/gm, '')
  .replaceAll('assets/chip.svg', chip)
  .replace('<link rel="stylesheet" href="style.css">', () => '<style>' + css + '</style>')
  .replace('<script type="module" src="src/app.js"></script>', () => '<script type="module">' + js + '</script>');
if (/\bassets\//.test(output)) throw new Error('Unbundled asset reference');
const directory = process.argv[2] || 'dist';
mkdirSync(directory, { recursive: true });
writeFileSync(join(directory, 'RAM-FULL.html'), output);
