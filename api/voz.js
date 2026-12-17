import { catalogo, hayVoces, validar, sintetizar, VozInvalida } from '../lib/voz.mjs';

export const config = { maxDuration: 15 };

export default async function handler(req, res) {
  const json = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(body));
  };
  if (req.method === 'GET') return json(200, hayVoces() ? { neural: true, catalogo: catalogo() } : { neural: false });
  if (req.method !== 'POST') return json(405, { error: 'Usa GET o POST.' });
  if (!hayVoces()) return json(503, { error: 'sin_voces' });
  let body = req.body;
  try {
    if (typeof body === 'string') body = JSON.parse(body);
    const audio = await sintetizar(validar(body));
    res.statusCode = 200;
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'private, max-age=86400');
    res.end(audio);
  } catch (error) {
    if (error instanceof VozInvalida || error instanceof SyntaxError) return json(400, { error: error.message });
    if (error.status === 401 || error.status === 403) return json(503, { error: 'sin_voces', mensaje: 'La clave de voces no es válida.' });
    if (error.status === 429) return json(429, { error: 'Demasiadas peticiones de voz.' });
    console.error(error);
    return json(502, { error: 'No se pudo generar la voz.' });
  }
}
