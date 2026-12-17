/* Evals del resumen de Yaya.
   Uso:
     node evals/run.mjs               → con el modelo (necesita GEMINI_API_KEY o ANTHROPIC_API_KEY)
     node evals/run.mjs --url=<web>   → contra una web desplegada, que ya tiene su clave
     node evals/run.mjs --demo        → con las reglas del modo demostración, sin clave
   Imprime cada caso, el porcentaje de aciertos y, con Claude, el coste de una petición.
   Guarda el detalle en evals/resultados-<modo>.json. */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { CASOS } from './casos.mjs';
import { modelo, proveedor, hayCredenciales, resumir } from '../lib/yaya-ai.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

/* Precio por millón de tokens de claude-opus-5-5 (diciembre de 2026). */
const PRECIO = { entrada: 4, salida: 20, cacheLeida: 0.2, cacheEscrita: 5 };

const demo = process.argv.includes('--demo');
const url = (process.argv.find((a) => a.startsWith('--url=')) || '').slice(6).replace(/\/$/, '');
let modeloRemoto = '';
/* Contra una web desplegada: el mismo /api/resumen que usa la llamada, con la clave del servidor. */
async function resumirRemoto(perfil, historial) {
  for (let intento = 0; ; intento++) {
    const r = await fetch(`${url}/api/resumen`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ perfil, historial }) });
    modeloRemoto = r.headers.get('x-yaya-modelo') || modeloRemoto;
    if (r.ok) return r.json();
    if (intento >= 2 || ![429, 502, 504].includes(r.status)) throw new Error(`${r.status} ${(await r.text()).slice(0, 200)}`);
    await new Promise((ok) => setTimeout(ok, 8000));
  }
}
if (!demo && !url && !hayCredenciales()) {
  console.error('Falta GEMINI_API_KEY (o ANTHROPIC_API_KEY). Para probar sin clave: node evals/run.mjs --demo');
  process.exit(1);
}

/* El modo demostración vive en el navegador (assets/yaya.js): lo cargamos en una caja aparte. */
async function cargarDemo(lang) {
  const codigo = await Promise.all(['assets/i18n.js', 'assets/yaya.js'].map((f) => readFile(path.join(ROOT, f), 'utf8')));
  const memoria = new Map();
  const nada = () => {};
  const document = {
    addEventListener: nada, querySelectorAll: () => [], querySelector: () => null,
    documentElement: {}, title: ''
  };
  const location = { search: `?lang=${lang}`, href: `http://localhost/?lang=${lang}`, origin: 'http://localhost', protocol: 'file:', pathname: '/', hash: '' };
  const ctx = {
    document, location, navigator: { languages: [lang] }, history: { replaceState: nada },
    localStorage: { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, v), removeItem: (k) => memoria.delete(k) },
    URL, URLSearchParams, console, setTimeout, clearTimeout
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const c of codigo) vm.runInContext(c, ctx);
  return ctx.Yaya;
}

function estadoDesdePerfil(p) {
  return {
    mayor: { nombre: p.nombre, hora: p.hora, meds: p.meds },
    cuidador: { nombre: p.cuidador, relacion: p.relacion },
    gustos: p.gustos, gustosExtra: [], evitar: p.evitar, evitarExtra: [],
    personas: p.personas, idioma: p.idioma, voz: 'elena', llamadas: []
  };
}

const demos = {};
async function resumirDemo(perfil, historial) {
  const lang = perfil.idiomaFamilia;
  demos[lang] ||= await cargarDemo(lang);
  return demos[lang].demoResumen(estadoDesdePerfil(perfil), historial);
}

const resultados = [];
const usos = [];
const inicio = Date.now();

for (const caso of CASOS) {
  let r = null;
  let error = null;
  const t0 = Date.now();
  try {
    r = demo
      ? await resumirDemo(caso.perfil, caso.historial)
      : url ? await resumirRemoto(caso.perfil, caso.historial)
      : await resumir(caso.perfil, caso.historial, { alUsar: (u) => usos.push(u) });
  } catch (e) {
    error = e.message;
  }
  const checks = caso.debe.map((c) => ({ que: c.que, ok: Boolean(r) && Boolean(c.ok(r, caso)) }));
  const ok = !error && checks.every((c) => c.ok);
  resultados.push({ id: caso.id, que: caso.que, ok, ms: Date.now() - t0, error, checks, resumen: r });
  const fallos = checks.filter((c) => !c.ok).map((c) => c.que);
  /* El nivel gratuito de Gemini limita las peticiones por minuto. */
  if (!demo && (url || proveedor() === 'gemini')) await new Promise((ok) => setTimeout(ok, 4500));
  console.log(`${ok ? '✓' : '✗'} ${caso.id.padEnd(20)} ${ok ? '' : error || 'falla: ' + fallos.join('; ')}`);
}

const aciertos = resultados.filter((r) => r.ok).length;
const checks = resultados.flatMap((r) => r.checks);
const checksOk = checks.filter((c) => c.ok).length;
const pct = (a, b) => `${Math.round((100 * a) / b)}%`;

const modo = demo ? 'demo' : url ? modeloRemoto || 'remoto' : modelo();
console.log(`\nModo: ${demo ? 'demostración (reglas, sin IA)' : modo}`);
console.log(`Casos superados: ${aciertos}/${resultados.length} (${pct(aciertos, resultados.length)})`);
console.log(`Comprobaciones superadas: ${checksOk}/${checks.length} (${pct(checksOk, checks.length)})`);

let coste = null;
if (usos.length) {
  const suma = (k) => usos.reduce((s, u) => s + (u?.[k] || 0), 0);
  const tokens = {
    entrada: suma('input_tokens'), salida: suma('output_tokens'),
    cacheLeida: suma('cache_read_input_tokens'), cacheEscrita: suma('cache_creation_input_tokens')
  };
  /* El nivel gratuito de Gemini no cuesta nada; el precio de la tabla es el de Claude. */
  const total = proveedor() === 'gemini' ? 0 : Object.entries(tokens).reduce((s, [k, n]) => s + (n * PRECIO[k]) / 1e6, 0);
  coste = {
    peticiones: usos.length,
    tokensMedios: { entrada: Math.round(tokens.entrada / usos.length), salida: Math.round(tokens.salida / usos.length) },
    porPeticionUSD: total / usos.length,
    totalUSD: total,
    porMesUSD: (total / usos.length) * 30
  };
  console.log(`Tokens medios por resumen: ${coste.tokensMedios.entrada} de entrada, ${coste.tokensMedios.salida} de salida`);
  console.log(`Coste de un resumen: $${coste.porPeticionUSD.toFixed(4)} · una llamada al día durante un mes: $${coste.porMesUSD.toFixed(2)}`);
  console.log(`Coste de esta pasada (${usos.length} peticiones): $${total.toFixed(3)}`);
}
console.log(`Tiempo: ${((Date.now() - inicio) / 1000).toFixed(1)} s`);

const salida = path.join(ROOT, 'evals', `resultados-${demo ? 'demo' : (url ? modeloRemoto.startsWith('gemini') : proveedor() === 'gemini') ? 'gemini' : 'claude'}.json`);
await writeFile(salida, JSON.stringify({
  fecha: new Date().toISOString(), modo,
  casos: resultados.length, aciertos, checks: checks.length, checksOk, coste, resultados
}, null, 2) + '\n');
console.log(`Detalle: ${path.relative(process.cwd(), salida)}`);
