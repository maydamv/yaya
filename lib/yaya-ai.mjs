/* Yaya con Claude: la conversación de la llamada y el resumen para la familia.
   Lo usan las funciones de /api (Vercel) y el servidor local (server.mjs). */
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

export function hayCredenciales() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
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

async function pedirJSON({ system, messages, schema, effort, maxTokens, alUsar }) {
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
  return { texto: texto(out.texto, 800), colgar: Boolean(out.colgar) || turnosMayor >= MAX_TURNOS };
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
  return out;
}

/* Respuesta HTTP común a Vercel y al servidor local. */
export async function responder(req, res, fn) {
  const enviar = (status, body) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(body));
  };
  if (req.method !== 'POST') return enviar(405, { error: 'Usa POST.' });
  if (!hayCredenciales()) return enviar(503, { error: 'sin_clave', mensaje: 'El servidor no tiene clave de Claude. La llamada sigue en modo demostración.' });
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
    if (error instanceof Anthropic.AuthenticationError) return enviar(503, { error: 'sin_clave', mensaje: 'La clave de Claude no es válida.' });
    if (error instanceof Anthropic.RateLimitError) return enviar(429, { error: 'Demasiadas peticiones. Prueba en un momento.' });
    if (error instanceof Anthropic.APIError) return enviar(502, { error: `Claude respondió ${error.status}.` });
    if (error instanceof SyntaxError) return enviar(502, { error: 'Respuesta de Claude no válida.' });
    console.error(error);
    return enviar(500, { error: 'Error inesperado.' });
  }
}
