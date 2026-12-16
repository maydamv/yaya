/* POST /api/aviso  { para, nombre, cuidador, lang, resumen } → email a la familia al terminar la llamada.
   Con RESEND_API_KEY lo envía; sin ella responde { enviado: false, modo: 'prueba', asunto, html } para verlo. */
import { emailValido, enviarConResend, montarEmail } from '../lib/email.mjs';

export const config = { maxDuration: 20 };

/* Freno sencillo para que nadie use el endpoint para mandar correos en cadena:
   como mucho 5 envíos por dirección de IP cada 10 minutos (por instancia). */
const VENTANA = 10 * 60 * 1000;
const MAX = 5;
const envios = new Map();
function frenado(ip) {
  const ahora = Date.now();
  const lista = (envios.get(ip) || []).filter((t) => ahora - t < VENTANA);
  if (lista.length >= MAX) return true;
  lista.push(ahora);
  envios.set(ip, lista);
  if (envios.size > 5000) envios.clear();
  return false;
}

export default async function handler(req, res) {
  const enviar = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(body));
  };
  if (req.method !== 'POST') return enviar(405, { error: 'Usa POST.' });
  let body = req.body;
  try {
    if (typeof body === 'string') body = JSON.parse(body);
  } catch {
    return enviar(400, { error: 'JSON no válido.' });
  }
  const para = String(body?.para || '').trim();
  if (!emailValido(para)) return enviar(400, { error: 'email_no_valido' });
  if (!body?.resumen || typeof body.resumen !== 'object' || !body.resumen.titular) return enviar(400, { error: 'Falta el resumen.' });

  const email = montarEmail({ nombre: body.nombre, cuidador: body.cuidador, lang: body.lang === 'en' ? 'en' : 'es', resumen: body.resumen });

  if (!process.env.RESEND_API_KEY) {
    return enviar(200, { enviado: false, modo: 'prueba', asunto: email.asunto, html: email.html });
  }
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  if (frenado(ip)) return enviar(429, { error: 'Demasiados emails seguidos. Prueba en unos minutos.' });
  try {
    const { id } = await enviarConResend({ para, ...email });
    return enviar(200, { enviado: true, id, asunto: email.asunto });
  } catch (error) {
    console.error('aviso', error.status, error.message);
    return enviar(502, { error: 'No se ha podido enviar el email.', asunto: email.asunto, html: email.html });
  }
}
