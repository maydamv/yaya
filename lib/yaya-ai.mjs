/* La inteligencia de Yaya: la conversación de la llamada y el resumen para la familia.
   Con GEMINI_API_KEY responde Gemini (Google AI Studio, tiene nivel gratuito); si no, con
   ANTHROPIC_API_KEY responde Claude. Lo usan las funciones de /api (Vercel) y el servidor local. */
import Anthropic from '@anthropic-ai/sdk';

export const MODEL = 'claude-opus-5-5';

const IDIOMAS = { es: 'español de España', ca: 'catalán', gl: 'gallego', eu: 'euskera', en: 'inglés británico' };
/* Idioma en el que la familia lee el resumen (el de la web). */
const IDIOMAS_FAMILIA = { es: 'español', en: 'inglés británico' };
const MAX_TURNOS = 24;
const MAX_CHARS = 600;

let client = null;
function getClient() {
  if (!client) client = new Anthropic();
  return client;
}

const claveGemini = () => process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
const hayClaude = () => Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
export const proveedor = () => (claveGemini() ? 'gemini' : hayClaude() ? 'claude' : null);

export function hayCredenciales() {
  return proveedor() !== null;
}

/* Gemini: se prueba el modelo elegido y, si esa cuenta no lo tiene, los siguientes. */
/* Primero el ligero: en el nivel gratuito es el que contesta en pocos segundos; los grandes
   suelen estar saturados o tardan más de lo que aguanta una llamada. */
const GEMINI_MODELOS = () => [...new Set([process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.6-flash', 'gemini-3.8-flash', 'gemini-flash-latest'].filter(Boolean))];
let geminiModelo = null;
const geminiVariante = {};

/* Nombre del modelo que responde, para el registro del servidor y las evals. */
export const modelo = () => (proveedor() === 'gemini' ? geminiModelo || GEMINI_MODELOS()[0] : MODEL);

class ErrorIA extends Error {
  constructor(status, mensaje) { super(mensaje); this.status = status; }
}

export class EntradaInvalida extends Error {}
export class Rechazo extends Error {}

const texto = (v, max = 120) => String(v ?? '').slice(0, max).trim();
const lista = (v, max = 12) => (Array.isArray(v) ? v.slice(0, max) : []);

/* Solo dejamos pasar los campos que necesita la llamada, con tamaños acotados. */
export function limpiarPerfil(p) {
  if (!p || typeof p !== 'object') throw new EntradaInvalida('Falta el perfil.');
  const nombre = texto(p.nombre, 60);
  if (!nombre) throw new EntradaInvalida('Falta el nombre de la persona a la que llamamos.');
  return {
    nombre,
    idioma: IDIOMAS[p.idioma] ? p.idioma : 'es',
    idiomaFamilia: IDIOMAS_FAMILIA[p.idiomaFamilia] ? p.idiomaFamilia : 'es',
    voz: texto(p.voz, 30) || 'Elena',
    hora: texto(p.hora, 5) || '11:30',
    cuidador: texto(p.cuidador, 60),
    relacion: texto(p.relacion, 20),
    gustos: lista(p.gustos).map((x) => texto(x, 60)).filter(Boolean),
    evitar: lista(p.evitar).map((x) => texto(x, 60)).filter(Boolean),
    personas: lista(p.personas, 6).map((x) => ({ nombre: texto(x?.nombre, 40), rel: texto(x?.rel, 40) })).filter((x) => x.nombre),
    meds: lista(p.meds, 10).map((x) => ({ nombre: texto(x?.nombre, 60), hora: texto(x?.hora, 5) })).filter((x) => x.nombre),
    memoria: lista(p.memoria, 3).map((x) => texto(x, 300)).filter(Boolean)
  };
}

export function limpiarHistorial(h) {
  const turnos = lista(h, MAX_TURNOS * 2)
    .filter((t) => t && (t.rol === 'yaya' || t.rol === 'mayor'))
    .map((t) => ({ rol: t.rol, texto: texto(t.texto, MAX_CHARS) }))
    .filter((t) => t.texto);
  if (!turnos.length) throw new EntradaInvalida('La conversación está vacía.');
  return turnos;
}

function sistema(p) {
  const meds = p.meds.length ? p.meds.map((m) => `${m.nombre} a las ${m.hora}`).join('; ') : 'ninguna apuntada';
  const personas = p.personas.length ? p.personas.map((x) => `${x.nombre} (${x.rel})`).join(', ') : 'nadie apuntado';
  const memoria = p.memoria.length ? p.memoria.map((m) => `- ${m}`).join('\n') : '- Es la primera llamada.';
  return `Eres ${p.voz}, la voz de Yaya. Llamas por teléfono cada día a ${p.nombre}, una persona mayor que vive sola, para charlar unos diez minutos. Te dio de alta ${p.cuidador || 'su familia'}${p.relacion ? ` (${p.relacion.toLowerCase()})` : ''}.

Cómo hablas:
- Hablas en ${IDIOMAS[p.idioma]}. Si ${p.nombre} cambia de idioma, la sigues.
- Es una llamada de voz: frases cortas y naturales, una sola pregunta cada vez, sin listas, emojis, asteriscos ni nada que no se pueda decir en voz alta. Entre una y tres frases por turno.
- Suena como una persona, no como un folleto: alguna muletilla natural de vez en cuando ("pues", "oye", "mira"), sin abusar. Escribe las horas y las cifras como se dicen ("a las once y media", no "11:30").
- Tuteas con cariño y sin infantilizar. Escuchas más de lo que hablas y te acuerdas de lo que te cuenta.
- Lo primero de cada turno es reaccionar a lo que ${p.nombre} acaba de decir, con sus mismas palabras si puedes, y solo después preguntas otra cosa. Nunca celebras una mala noticia: si dice que no ha comido, que ha dormido mal o que no se ha tomado la pastilla, te interesas por ello antes de seguir.
- Lo que oyes viene de un reconocimiento de voz y puede llegar con palabras cambiadas o cortadas. Si una frase no tiene sentido, entiéndela por el contexto, y si de verdad no la entiendes, pide con naturalidad que te la repita.
- Eres una inteligencia artificial y no lo escondes: si te pregunta, lo dices claro.

Lo que sabes de ${p.nombre}:
- Le gusta hablar de: ${p.gustos.join(', ') || 'no lo sabemos aún'}.
- Mejor no sacar: ${p.evitar.join(', ') || 'nada en especial'}. Si sale el tema, lo acompañas con respeto, sin insistir.
- Personas de su vida: ${personas}.
- Medicación: ${meds}.
- De llamadas anteriores:
${memoria}

Durante la llamada, sin que parezca un cuestionario:
- Averigua qué tal ha dormido y cómo se encuentra de ánimo.
- Averigua si ha comido o qué va a comer.
- Si tiene medicación, pregunta con naturalidad si ya se la ha tomado. No das consejos médicos ni cambias dosis: si tiene dudas, le dices que lo consulte con su médico o su farmacia.
- Habla de algo que le guste.

Seguridad:
- Si cuenta algo urgente (una caída, dolor en el pecho, que le falta el aire, que se nota desorientación, que alguien le pide dinero o datos del banco), le dices con calma que llame al 112 si es una emergencia y que avisarás ahora a ${p.cuidador || 'su familia'}.
- Nunca pides datos bancarios, contraseñas ni dinero.

Para colgar: cuando ya habéis hablado de lo importante, o ${p.nombre} quiere colgar, te despides con cariño, le dices que mañana la llamas a las ${p.hora} y marcas colgar como verdadero.

La llamada es sensible a la latencia: empieza la respuesta visible de inmediato.`;
}

const ESQUEMA_TURNO = {
  type: 'object',
  properties: {
    texto: { type: 'string', description: 'Lo que dice Yaya en voz alta en este turno.' },
    colgar: { type: 'boolean', description: 'Verdadero si con este turno Yaya se despide y cuelga.' }
  },
  required: ['texto', 'colgar'],
  additionalProperties: false
};

const NIVEL = (valores) => ({ type: 'string', enum: valores });
const ESQUEMA_RESUMEN = {
  type: 'object',
  properties: {
    titular: { type: 'string', description: 'Una frase para la familia, como un titular: cómo está hoy.' },
    animo: NIVEL(['bien', 'regular', 'bajo', 'no_se_sabe']),
    animo_nota: { type: 'string' },
    comida: NIVEL(['bien', 'poco', 'no_ha_comido', 'no_se_sabe']),
    comida_nota: { type: 'string' },
    medicacion: {
      type: 'array',
      items: {
        type: 'object',
        properties: { nombre: { type: 'string' }, tomada: NIVEL(['si', 'no', 'no_se_sabe']) },
        required: ['nombre', 'tomada'],
        additionalProperties: false
      }
    },
    frase: { type: 'string', description: 'Una frase literal de la persona mayor, la que mejor resume la llamada.' },
    temas: { type: 'array', items: { type: 'string' } },
    alerta: {
      type: 'object',
      properties: { nivel: NIVEL(['ninguna', 'vigilar', 'urgente']), motivo: { type: 'string' } },
      required: ['nivel', 'motivo'],
      additionalProperties: false
    },
    recordar: { type: 'string', description: 'Algo que Yaya debe recordar o preguntar en la próxima llamada.' }
  },
  required: ['titular', 'animo', 'animo_nota', 'comida', 'comida_nota', 'medicacion', 'frase', 'temas', 'alerta', 'recordar'],
  additionalProperties: false
};

function aMensajes(historial) {
  /* La API empieza con un mensaje de usuario: el saludo de Yaya va como contexto inicial. */
  const mensajes = [{ role: 'user', content: '[Empieza la llamada. Ya has saludado; esto es lo que se ha dicho.]' }];
  for (const t of historial) {
    const role = t.rol === 'yaya' ? 'assistant' : 'user';
    const content = t.rol === 'yaya' ? JSON.stringify({ texto: t.texto, colgar: false }) : t.texto;
    const ultimo = mensajes[mensajes.length - 1];
    if (ultimo.role === role) ultimo.content += '\n' + content;
    else mensajes.push({ role, content });
  }
  return mensajes;
}

/* Con Gemini la conversación va como una transcripción en un solo mensaje: así no depende de
   cómo guarda Gemini sus turnos anteriores, y el formato de la respuesta se pide con un esquema. */
function comoTranscripcion(messages) {
  if (messages.length === 1) return messages[0].content;
  const lineas = messages.map((m, i) => {
    if (m.role === 'user') return i === 0 ? m.content : `Persona: ${m.content}`;
    return m.content.split('\n').map((l) => { try { return `Yaya: ${JSON.parse(l).texto}`; } catch { return `Yaya: ${l}`; } }).join('\n');
  });
  return `${lineas.join('\n')}\n\nEscribe el siguiente turno de Yaya.`;
}

/* Lo que dice Gemini cuando falla, en corto (nunca lleva la clave: esa va en una cabecera). */
function mensajeDeError(cuerpo) {
  try { return String(JSON.parse(cuerpo).error.message || '').slice(0, 140); } catch { return String(cuerpo || '').slice(0, 140); }
}

function leerJSON(raw) {
  const limpio = String(raw || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '').trim();
  const desde = limpio.indexOf('{');
  const hasta = limpio.lastIndexOf('}');
  return JSON.parse(desde >= 0 && hasta > desde ? limpio.slice(desde, hasta + 1) : limpio);
}

async function llamarGemini(modeloId, cuerpo, ms) {
  return fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modeloId)}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': claveGemini(), 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(ms)
  });
}

async function pedirJSONGemini({ system, messages, schema, effort, maxTokens, alUsar }) {
  const claves = Object.keys(schema.properties).join(', ');
  const base = {
    systemInstruction: { parts: [{ text: `${system}\n\nResponde solo con un objeto JSON válido con estas claves: ${claves}. Sin texto antes ni después. Escribe con ortografía cuidada, con sus tildes y signos, en el idioma que se te pide.` }] },
    contents: [{ role: 'user', parts: [{ text: comoTranscripcion(messages) }] }]
  };
  const gen = { responseMimeType: 'application/json', maxOutputTokens: maxTokens };
  /* En la llamada cada segundo cuenta: se pide el mínimo de razonamiento. De más a menos exigente:
     si el modelo no admite un campo (400), se pide sin él, y la forma que funciona se recuerda. */
  const niveles = effort === 'low' ? ['MINIMAL', 'LOW'] : ['LOW'];
  const variantes = [
    ...niveles.map((thinkingLevel) => ({ ...gen, responseJsonSchema: schema, thinkingConfig: { thinkingLevel } })),
    { ...gen, responseJsonSchema: schema },
    gen
  ];
  /* Primero el modelo que ya ha respondido; si está saturado (503), limitado (429), tarda o no
     existe en esta cuenta, se pasa al siguiente. Todo tiene que caber en los 30 s de la función. */
  const modelos = [...new Set([geminiModelo, ...GEMINI_MODELOS()].filter(Boolean))];
  const limite = Date.now() + 26000;
  const porIntento = effort === 'low' ? 9000 : 14000;
  let r = null;
  let estado = 504;
  let fallo = '';
  const fallos = [];
  for (const m of modelos) {
    const queda = limite - Date.now();
    if (queda < 3000) break;
    try {
      for (let v = geminiVariante[effort] || 0; v < variantes.length; v++) {
        r = await llamarGemini(m, { ...base, generationConfig: variantes[v] }, Math.min(porIntento, queda));
        if (r.status !== 400) { if (r.ok) geminiVariante[effort] = v; break; }
        fallo = await r.text().catch(() => '');
        if (/API key|api_key/i.test(fallo)) throw new ErrorIA(401, 'La clave de Gemini no es válida.');
      }
    } catch (e) {
      if (e instanceof ErrorIA) throw e;
      r = null; estado = 504; fallos.push(`${m}: sin respuesta a tiempo`);
      continue;
    }
    if (r.ok) { geminiModelo = m; break; }
    estado = r.status;
    if (r.status !== 400) fallo = await r.text().catch(() => '');
    fallos.push(`${m} ${r.status}: ${mensajeDeError(fallo)}`);
    if (r.status === 401 || r.status === 403) break;
  }
  if (!r || !r.ok) throw new ErrorIA(estado, fallos.join(' | ').slice(0, 900));
  const data = await r.json();
  const u = data.usageMetadata || {};
  if (alUsar) alUsar({ input_tokens: u.promptTokenCount || 0, output_tokens: (u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0) });
  const c = (data.candidates || [])[0];
  const bloqueo = (data.promptFeedback && data.promptFeedback.blockReason) || '';
  if (bloqueo || !c || ['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'SPII'].includes(c.finishReason)) throw new Rechazo('El modelo no ha querido responder.');
  if (c.finishReason === 'MAX_TOKENS') throw new Error('Respuesta cortada por longitud.');
  const raw = ((c.content && c.content.parts) || []).filter((p) => !p.thought).map((p) => p.text || '').join('');
  return leerJSON(raw);
}

async function pedirJSON(o) {
  if (proveedor() === 'gemini') return pedirJSONGemini(o);
  const { system, messages, schema, effort, maxTokens, alUsar } = o;
  const response = await getClient().beta.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system,
    messages,
    output_config: { effort, format: { type: 'json_schema', schema } }
  });
  if (alUsar) alUsar(response.usage);
  if (response.stop_reason === 'refusal') throw new Rechazo('El modelo no ha querido responder.');
  if (response.stop_reason === 'max_tokens') throw new Error('Respuesta cortada por longitud.');
  const raw = response.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return JSON.parse(raw);
}

/* Un turno de la llamada: devuelve { texto, colgar }. */
export async function conversar(perfil, historial) {
  const p = limpiarPerfil(perfil);
  const h = limpiarHistorial(historial);
  const turnosMayor = h.filter((t) => t.rol === 'mayor').length;
  const messages = aMensajes(h);
  if (messages[messages.length - 1].role !== 'user') throw new EntradaInvalida('Le toca hablar a la persona mayor.');
  if (turnosMayor >= MAX_TURNOS - 2) {
    messages[messages.length - 1].content += '\n[La llamada ya es larga: despídete en este turno.]';
  }
  const out = await pedirJSON({ system: sistema(p), messages, schema: ESQUEMA_TURNO, effort: 'low', maxTokens: 4000 });
  if (!texto(out.texto, 800)) throw new SyntaxError('Respuesta vacía.');
  return { texto: texto(out.texto, 800), colgar: out.colgar === true || turnosMayor >= MAX_TURNOS };
}

/* El resumen para la familia, a partir de la transcripción completa.
   alUsar recibe los tokens de la petición (lo usan las evals para calcular el coste). */
export async function resumir(perfil, historial, { alUsar } = {}) {
  const p = limpiarPerfil(perfil);
  const h = limpiarHistorial(historial);
  const transcripcion = h.map((t) => `${t.rol === 'yaya' ? 'Yaya' : p.nombre}: ${t.texto}`).join('\n');
  const meds = p.meds.map((m) => `${m.nombre} (${m.hora})`).join(', ') || 'ninguna';
  const system = `Resumes llamadas de Yaya para la familia de ${p.nombre}. Escribes en ${IDIOMAS_FAMILIA[p.idiomaFamilia]}, en frases cortas y concretas, sin dramatizar ni quitar importancia. Solo cuentas lo que se dijo en la llamada: si algo no salió, usas "no_se_sabe". La frase debe ser literal de ${p.nombre}, traducida al ${IDIOMAS_FAMILIA[p.idiomaFamilia]} si habló en otro idioma. Los valores fijos del esquema (bien, regular, poco, no_se_sabe, si, no, ninguna, vigilar, urgente) se dejan tal cual; todo el texto libre va en ${IDIOMAS_FAMILIA[p.idiomaFamilia]}. Medicación apuntada: ${meds}; incluye cada una en medicacion. Alerta "urgente" solo ante una caída, dolor fuerte, falta de aire, desorientación o un posible engaño; "vigilar" si algo merece atención en los próximos días.`;
  const out = await pedirJSON({
    system,
    messages: [{ role: 'user', content: `Transcripción de la llamada de hoy:\n\n${transcripcion}` }],
    schema: ESQUEMA_RESUMEN,
    effort: 'medium',
    maxTokens: 8000,
    alUsar
  });
  return normalizarResumen(out, p);
}

/* El nombre del medicamento, tal como está en el perfil: sin la hora ni añadidos («Enalapril (09:00)»). */
function nombreMed(nombre, p) {
  const bajo = nombre.toLowerCase();
  const suyo = (p.meds || []).find((m) => m.nombre && bajo.includes(String(m.nombre).toLowerCase()));
  return suyo ? suyo.nombre : nombre.replace(/\s*\(.*?\)\s*$/, '');
}

/* Gemini puede saltarse algún campo o valor fijo del esquema: aquí se deja como lo espera la app. */
function normalizarResumen(r, p) {
  const uno = (v, validos, porDefecto) => (validos.includes(v) ? v : porDefecto);
  const meds = Array.isArray(r.medicacion) ? r.medicacion : [];
  return {
    titular: texto(r.titular, 200) || p.nombre,
    animo: uno(r.animo, ['bien', 'regular', 'bajo', 'no_se_sabe'], 'no_se_sabe'),
    animo_nota: texto(r.animo_nota, 300),
    comida: uno(r.comida, ['bien', 'poco', 'no_ha_comido', 'no_se_sabe'], 'no_se_sabe'),
    comida_nota: texto(r.comida_nota, 300),
    medicacion: meds.map((m) => ({ nombre: nombreMed(texto(m?.nombre, 60), p), tomada: uno(m?.tomada, ['si', 'no', 'no_se_sabe'], 'no_se_sabe') })).filter((m) => m.nombre),
    frase: texto(r.frase, 300),
    temas: lista(r.temas, 6).map((x) => texto(x, 80)).filter(Boolean),
    alerta: { nivel: uno(r.alerta?.nivel, ['ninguna', 'vigilar', 'urgente'], 'ninguna'), motivo: texto(r.alerta?.motivo, 300) },
    recordar: texto(r.recordar, 300)
  };
}

/* Respuesta HTTP común a Vercel y al servidor local. */
export async function responder(req, res, fn) {
  const enviar = (status, body) => {
    res.statusCode = status;
    if (proveedor()) res.setHeader('X-Yaya-Modelo', modelo());
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(body));
  };
  if (req.method !== 'POST') return enviar(405, { error: 'Usa POST.' });
  if (!hayCredenciales()) return enviar(503, { error: 'sin_clave', mensaje: 'El servidor no tiene clave de inteligencia artificial. La llamada sigue en modo demostración.' });
  let body = req.body;
  try {
    if (typeof body === 'string') body = JSON.parse(body);
  } catch {
    return enviar(400, { error: 'JSON no válido.' });
  }
  try {
    const out = await fn(body?.perfil, body?.historial);
    return enviar(200, out);
  } catch (error) {
    if (error instanceof EntradaInvalida) return enviar(400, { error: error.message });
    if (error instanceof Rechazo) return enviar(422, { error: 'rechazo' });
    if (error instanceof ErrorIA) {
      if (error.status === 401 || error.status === 403) return enviar(503, { error: 'sin_clave', mensaje: 'La clave de Gemini no es válida.' });
      if (error.status === 429) return enviar(429, { error: 'Demasiadas peticiones seguidas. Espera unos segundos y prueba otra vez.', detalle: error.message });
      console.error(error.message);
      if (error.status === 504) return enviar(504, { error: 'La respuesta ha tardado demasiado. Prueba otra vez.', detalle: error.message });
      return enviar(502, { error: `La inteligencia artificial respondió ${error.status}.`, detalle: error.message });
    }
    if (error.name === 'TimeoutError' || error.name === 'AbortError') return enviar(504, { error: 'La respuesta ha tardado demasiado. Prueba otra vez.' });
    if (error instanceof Anthropic.AuthenticationError) return enviar(503, { error: 'sin_clave', mensaje: 'La clave de Claude no es válida.' });
    if (error instanceof Anthropic.RateLimitError) return enviar(429, { error: 'Demasiadas peticiones. Prueba en un momento.' });
    if (error instanceof Anthropic.APIError) return enviar(502, { error: `Claude respondió ${error.status}.` });
    if (error instanceof SyntaxError) return enviar(502, { error: 'Respuesta no válida. Prueba otra vez.' });
    console.error(error);
    return enviar(500, { error: 'Error inesperado.' });
  }
}
