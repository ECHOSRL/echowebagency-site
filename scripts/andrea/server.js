#!/usr/bin/env node
// Server di prova locale: serve il sito con le stesse intestazioni di vercel.json
// e collega le due rotte di Andrea. Solo 127.0.0.1, solo dati inventati.
//   node scripts/andrea/server.js [porta] [file-coda]

const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');

const RADICE = path.resolve(__dirname, '../..');
const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.mp4': 'video/mp4', '.webm': 'video/webm', '.vtt': 'text/vtt' };
// La CSP di produzione forza https sulle risorse: in locale non c'è https.
const COMUNI = JSON.parse(fs.readFileSync(path.join(RADICE, 'vercel.json'))).headers
  .find((h) => h.source === '/(.*)').headers
  .filter((h) => h.key !== 'Strict-Transport-Security')
  .map((h) => [h.key, h.value.replace(/;\s*upgrade-insecure-requests/, '')]);

function avvia({ porta = 0, db, rotte } = {}) {
  process.env.ANDREA_ENABLED = process.env.ANDREA_ENABLED || '1';
  if (db) process.env.ANDREA_SANDBOX_DB = db;
  const api = rotte || {
    '/api/andrea/select': require('../../api/andrea/select'),
    '/api/questionario/prenota': require('../../api/questionario/prenota'),
  };
  const server = http.createServer(async (req, res) => {
    for (const [k, v] of COMUNI) res.setHeader(k, v);
    const { pathname } = new URL(req.url, 'http://locale');
    if (Object.hasOwn(api, pathname)) {
      const pezzi = [];
      for await (const p of req) pezzi.push(p);
      const testo = Buffer.concat(pezzi).toString();
      // Come Vercel: il JSON si legge solo quando qualcuno chiede req.body.
      Object.defineProperty(req, 'body', { get: () => (testo ? JSON.parse(testo) : undefined) });
      res.status = (s) => { res.statusCode = s; return res; };
      res.json = (o) => { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); return res; };
      return api[pathname](req, res);
    }
    const base = path.join(RADICE, path.normalize(decodeURIComponent(pathname)));
    const privato = path.relative(RADICE, base).split(path.sep).some((p) => p.startsWith('.') || p === 'api');
    const file = !privato && [base, `${base}.html`, path.join(base, 'index.html')].find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
    if (!file) { res.statusCode = 404; return res.end('Non trovato'); }
    res.setHeader('Content-Type', TIPI[path.extname(file)] || 'application/octet-stream');
    // Safari chiede i video a pezzi: senza risposta parziale non li riproduce.
    const { size } = fs.statSync(file);
    res.setHeader('Accept-Ranges', 'bytes');
    const r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (!r) { res.setHeader('Content-Length', size); return fs.createReadStream(file).pipe(res); }
    const start = Number(r[1]);
    const end = Math.min(r[2] ? Number(r[2]) : size - 1, size - 1);
    if (start > end) { res.statusCode = 416; res.setHeader('Content-Range', `bytes */${size}`); return res.end(); }
    res.statusCode = 206;
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
    res.setHeader('Content-Length', end - start + 1);
    return fs.createReadStream(file, { start, end }).pipe(res);
  });
  return new Promise((ok) => server.listen(porta, '127.0.0.1', () => ok(server)));
}

if (require.main === module) {
  const db = process.argv[3] || path.join(os.tmpdir(), 'andrea-prova.sqlite');
  avvia({ porta: Number(process.argv[2] || 8741), db }).then((s) => {
    console.log(`Prova su http://127.0.0.1:${s.address().port} · coda: ${db}`);
  });
}
module.exports = { avvia };
