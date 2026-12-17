/* Servidor local: sirve la web y las funciones de /api, igual que Vercel.
   Uso: npm run dev  (con GEMINI_API_KEY o ANTHROPIC_API_KEY para hablar con la IA de verdad).
   Vive en dev/ y no en la raíz: Vercel toma un server.mjs de la raíz por la aplicación entera. */
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import conversar from '../api/conversar.js';
import resumen from '../api/resumen.js';
import voz from '../api/voz.js';
import aviso from '../api/aviso.js';
import config from '../api/config.js';
import { hayCredenciales, proveedor, modelo } from '../lib/yaya-ai.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT) || 4173;
const API = { '/api/conversar': conversar, '/api/resumen': resumen, '/api/voz': voz, '/api/aviso': aviso, '/api/config': config };
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.pdf': 'application/pdf', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.md': 'text/markdown; charset=utf-8'
};
const PRIVATE = /^\/(node_modules|lib|api|dev|\.git|vercel\.json|package(-lock)?\.json|\.env)/;

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 64 * 1024) { reject(new Error('too_large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const api = API[url.pathname];
  if (api) {
    try {
      req.body = await readBody(req);
    } catch {
      res.statusCode = 413; res.end(); return;
    }
    await api(req, res);
    return;
  }
  let file = decodeURIComponent(url.pathname);
  if (file.endsWith('/')) file += 'index.html';
  if (PRIVATE.test(file)) { res.statusCode = 404; res.end('Not found'); return; }
  const full = path.join(ROOT, path.normalize(file));
  if (!full.startsWith(ROOT)) { res.statusCode = 403; res.end(); return; }
  try {
    if (!(await stat(full)).isFile()) throw new Error('dir');
    res.setHeader('Content-Type', TYPES[path.extname(full)] || 'application/octet-stream');
    res.end(await readFile(full));
  } catch {
    res.statusCode = 404; res.end('Not found');
  }
});

server.listen(PORT, () => {
  console.log(`Yaya en http://localhost:${PORT}`);
  console.log(hayCredenciales() ? `Llamadas con ${proveedor() === 'gemini' ? 'Gemini' : 'Claude'} (${modelo()}).` : 'Sin clave de Gemini ni de Claude: la llamada funciona en modo demostración.');
  console.log(process.env.RESEND_API_KEY ? 'Emails a la familia con Resend.' : 'Sin clave de Resend: el email a la familia se puede ver, pero no se envía.');
});
