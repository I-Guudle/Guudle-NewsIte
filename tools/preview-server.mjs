import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
};

const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
  let rel = pathname === '/' ? 'index.html' : pathname.replace(/^\//, '');
  if (rel === 'portfolio' || rel === 'portfolio/') {
    res.writeHead(302, { Location: '/pages/our-work.html' });
    res.end();
    return;
  }
  const pretty = rel.match(/^portfolio\/([a-z0-9-]+)\/?$/);
  if (pretty) {
    res.writeHead(302, { Location: `/pages/portfolio/${pretty[1]}.html` });
    res.end();
    return;
  }
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(root, rel));
  if (!file.startsWith(root)) {
    res.writeHead(403);
    res.end('forbidden');
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('missing');
      return;
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});

const port = Number(process.env.PORT || 8877);
server.listen(port, '127.0.0.1', () => {
  console.log(`listening http://127.0.0.1:${port}`);
});
