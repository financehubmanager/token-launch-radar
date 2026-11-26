// Local static server for the built dashboard (out/): serves index.html,
// data.js and screenshots over 127.0.0.1 only. Usage:
//   node scripts/serve.mjs [--port 8092] [--root out]
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const port = portIndex === -1 ? 8092 : Number(args[portIndex + 1]);
const rootIndex = args.indexOf('--root');
const serveRoot = rootIndex === -1 ? join(root, 'out') : join(root, args[rootIndex + 1]);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1');
  let path = normalize(join(serveRoot, decodeURIComponent(url.pathname)));
  if (!path.startsWith(serveRoot + sep) && path !== serveRoot) {
    res.writeHead(403); res.end('forbidden'); return;
  }
  if (path.endsWith(sep)) path = join(path, 'index.html');
  if (!existsSync(path) || !statSync(path).isFile()) {
    res.writeHead(404); res.end('not found'); return;
  }
  res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
  createReadStream(path).pipe(res);
});

server.listen(port, '127.0.0.1', () => {
  process.stdout.write(`token radar: serving ${serveRoot} on 127.0.0.1:${port}\n`);
});
