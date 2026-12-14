// Local Studio server. Never deployed; listens on localhost only.
//   /                  public site (live from disk, public works only)
//   /studio            the Studio
//   /run.html          runs one sketch (used in iframes)
//   /works/<id>.js     sketch code       /thumbs/<id>.webp  thumbnails
//   /api/works         GET all works, PUT to replace all works on disk
//   /api/thumbs        GET { id: mtime } of thumbnails; PUT /api/thumbs/<id> with image/webp
//
// The Studio (on "localhost") runs sketches in an iframe on a loopback IP, 127.0.0.1-127.0.0.9.
// That makes it cross-site, so the browser runs it in its own process and a hung sketch
// can't freeze the Studio. After a hang it moves to the next IP (see src/lib/sandbox.js).
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, readWorks, writeWorks, publicWorks, writeThumb, thumbStamps, codePath, thumbPath } from './store.js';
import { SAFE_ID } from '../src/lib/works.js';

const PORT = Number(process.env.PORT) || 5173;
const SRC = path.join(ROOT, 'src');
const IPS = Array.from({ length: 9 }, (_, i) => `127.0.0.${i + 1}`);
const HOSTS = new Set([`localhost:${PORT}`, ...IPS.map(ip => `${ip}:${PORT}`)]);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
};
const ROUTES = { '/': 'index.html', '/studio': 'studio.html' };

function send(res, status, body, type = 'text/plain; charset=utf-8', cache = 'no-store') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': cache });
  res.end(body);
}
const json = (res, status, data) => send(res, status, JSON.stringify(data), TYPES['.json']);

async function sendFile(res, file, cache) {
  let body;
  try { body = await readFile(file); } catch { return send(res, 404, 'Not found'); }
  send(res, 200, body, TYPES[path.extname(file)] || 'application/octet-stream', cache);
}

function readBody(req, limit = 20 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new Error('Body too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  try {
    // Reject requests for other hostnames (DNS rebinding) and writes from other sites.
    if (!HOSTS.has(req.headers.host)) return send(res, 403, 'Forbidden');
    const origin = req.headers.origin;
    if (req.method !== 'GET' && origin && !HOSTS.has(origin.replace(/^http:\/\//, ''))) return send(res, 403, 'Forbidden');

    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let m;

    if (p === '/api/works') {
      if (req.method === 'GET') return json(res, 200, await readWorks());
      if (req.method === 'PUT') {
        const data = JSON.parse((await readBody(req)).toString('utf8'));
        if (!Array.isArray(data)) return json(res, 400, { error: 'Expected an array of works' });
        const saved = await writeWorks(data);
        return json(res, 200, { ok: true, count: saved.length });
      }
      return send(res, 405, 'Method not allowed');
    }
    if (p === '/api/thumbs' && req.method === 'GET') return json(res, 200, await thumbStamps());
    if ((m = p.match(/^\/api\/thumbs\/([^/]+)$/)) && req.method === 'PUT') {
      if (!SAFE_ID.test(m[1])) return send(res, 400, 'Bad id');
      await writeThumb(m[1], await readBody(req, 5 * 1024 * 1024));
      return json(res, 200, { ok: true });
    }
    if (p === '/works.json') return json(res, 200, publicWorks(await readWorks()));
    if ((m = p.match(/^\/works\/([^/]+)\.js$/)) && SAFE_ID.test(m[1])) return sendFile(res, codePath(m[1]));
    if ((m = p.match(/^\/thumbs\/([^/]+)\.webp$/)) && SAFE_ID.test(m[1])) {
      // Versioned URLs (?v=<mtime>) never change, so they can be cached.
      return sendFile(res, thumbPath(m[1]), req.url.includes('?v=') ? 'max-age=31536000, immutable' : 'no-store');
    }

    const file = path.join(SRC, ROUTES[p] || p);
    if (!file.startsWith(SRC + path.sep)) return send(res, 403, 'Forbidden');
    return sendFile(res, file);
  } catch (e) {
    console.error(e);
    json(res, 500, { error: e.message });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Studio  http://localhost:${PORT}/studio`);
  console.log(`Site    http://localhost:${PORT}/`);
});
// Extra loopback IPs for sketch iframes. Best effort: without them a hung sketch
// just needs a Studio reload.
for (const ip of IPS.slice(1)) {
  http.createServer(server.listeners('request')[0]).on('error', () => {}).listen(PORT, ip);
}
