// Local development only. The game is a static site with relative URLs.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const types = { html:'text/html', css:'text/css', js:'text/javascript',
  svg:'image/svg+xml', webp:'image/webp', woff:'font/woff' };
const port = Number(process.env.PORT || 8080);
createServer(async (req, res) => {
  const path = req.url.split('?')[0].slice(1) || 'index.html';
  if (/^(index\.html|style\.css|(?:src|assets)\/[\w-]+\.\w+)$/.test(path)) {
    try {
      const file = await readFile(new URL(path, import.meta.url));
      res.writeHead(200, {'Content-Type': types[path.split('.').pop()]});
      return res.end(file);
    } catch { /* Missing asset */ }
  }
  res.writeHead(404).end('Missing file');
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
