/* Voces naturales para la llamada. Con ELEVENLABS_API_KEY suenan las de ElevenLabs; si no, con
   AZURE_SPEECH_KEY y AZURE_SPEECH_REGION las de Azure AI Speech; sin ninguna, la voz del navegador. */

/* En español e inglés van primero las voces conversacionales (las «Multilingual»): respiran,
   dudan y cambian de tono como una persona. Si Azure no las tiene en la región, suena la clásica. */
export const CATALOGO = {
  es: { f: ['es-ES-XimenaMultilingualNeural', 'es-ES-ArabellaMultilingualNeural', 'es-ES-IsidoraMultilingualNeural'], m: ['es-ES-TristanMultilingualNeural'] },
  ca: { f: ['ca-ES-JoanaNeural', 'ca-ES-AlbaNeural'], m: ['ca-ES-EnricNeural'] },
  gl: { f: ['gl-ES-SabelaNeural'], m: ['gl-ES-RoiNeural'] },
  eu: { f: ['eu-ES-AinhoaNeural'], m: ['eu-ES-AnderNeural'] },
  en: { f: ['en-GB-AdaMultilingualNeural', 'en-GB-SoniaNeural', 'en-GB-LibbyNeural'], m: ['en-GB-OllieMultilingualNeural'] }
};

const CLASICAS = {
  es: { f: ['es-ES-ElviraNeural', 'es-ES-XimenaNeural', 'es-ES-EstrellaNeural'], m: ['es-ES-AlvaroNeural'] },
  en: { f: ['en-GB-SoniaNeural', 'en-GB-LibbyNeural', 'en-GB-HollieNeural'], m: ['en-GB-RyanNeural'] }
};
const LOCALE = { es: 'es-ES', ca: 'ca-ES', gl: 'gl-ES', eu: 'eu-ES', en: 'en-GB' };

/* Mismo orden y género que PERSONAS en assets/yaya.js. */
const PERSONAS = {
  elena: { g: 'f', i: 0, rate: '+6%', pitch: '+0%' },
  marta: { g: 'f', i: 1, rate: '+10%', pitch: '+1%' },
  rosa: { g: 'f', i: 2, rate: '+2%', pitch: '-1%' },
  antonio: { g: 'm', i: 0, rate: '+4%', pitch: '-1%' }
};

const MAX_TEXTO = 800;

const hayEleven = () => !!process.env.ELEVENLABS_API_KEY;
const hayAzure = () => !!(process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION);
export const hayVoces = () => hayEleven() || hayAzure();

/* ---------- ElevenLabs ---------- */

/* Voces de serie de ElevenLabs, en el orden de PERSONAS. Se cambian sin tocar código con
   ELEVENLABS_VOZ_ELENA, _MARTA, _ROSA y _ANTONIO (el Voice ID de la biblioteca). */
const ELEVEN = {
  elena: { id: 'EXAVITQu4vr4xnSDxsaL', nombre: 'Sarah', speed: 1.06, stability: 0.5 },
  marta: { id: 'XrExE9yKIg1WjnnlVkGX', nombre: 'Matilda', speed: 1.1, stability: 0.45 },
  rosa: { id: 'pFZP5JQG7iQjIQuC4Bku', nombre: 'Lily', speed: 1.02, stability: 0.55 },
  antonio: { id: 'JBFqnCBsd6RMkjVDRZzb', nombre: 'George', speed: 1.04, stability: 0.5 }
};
/* El rápido habla los cinco idiomas; si la cuenta no lo tiene, se prueba con el anterior. */
const ELEVEN_MODELOS = () => [process.env.ELEVENLABS_MODEL || 'eleven_v4_turbo', 'eleven_flash_v2_5', 'eleven_multilingual_v2'];
const ELEVEN_API = 'https://api.elevenlabs.io/v1';

const idEleven = (voz) => process.env[`ELEVENLABS_VOZ_${voz.toUpperCase()}`] || ELEVEN[voz].id;

/* Lo que la web enseña: qué voz suena para cada persona. */
export function catalogo() {
  if (!hayEleven()) return CATALOGO;
  const porGenero = (g) => Object.keys(PERSONAS).filter((k) => PERSONAS[k].g === g).map((k) => `ElevenLabs ${ELEVEN[k].nombre}`);
  const voces = { f: porGenero('f'), m: porGenero('m') };
  return Object.fromEntries(Object.keys(CATALOGO).map((k) => [k, voces]));
}

/* Si una voz de serie no está en la cuenta, se usa otra del mismo género de las que sí tiene. */
let vocesCuenta = null;
async function otraVoz(voz) {
  if (!vocesCuenta) {
    const r = await fetch(`${ELEVEN_API}/voices`, { headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) return null;
    vocesCuenta = ((await r.json()).voices || []).map((v) => ({ id: v.voice_id, g: v.labels?.gender === 'male' ? 'm' : 'f' }));
  }
  const p = PERSONAS[voz];
  const lista = vocesCuenta.filter((v) => v.g === p.g);
  return lista.length ? lista[p.i % lista.length].id : null;
}

async function pedirEleven(id, modelo, { texto, idioma, voz }) {
  const cuerpo = {
    text: texto,
    model_id: modelo,
    voice_settings: { stability: ELEVEN[voz].stability, similarity_boost: 0.75, speed: ELEVEN[voz].speed }
  };
  /* El modelo antiguo no admite que se le diga el idioma: lo deduce del texto. */
  if (modelo !== 'eleven_multilingual_v2') cuerpo.language_code = idioma;
  return fetch(`${ELEVEN_API}/text-to-speech/${encodeURIComponent(id)}?output_format=mp3_44100_64`, {
    method: 'POST',
    headers: { 'xi-api-key': process.env.ELEVENLABS_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(12000)
  });
}

async function sintetizarEleven(o) {
  let id = idEleven(o.voz);
  let r = null;
  for (const modelo of [...new Set(ELEVEN_MODELOS())]) {
    r = await pedirEleven(id, modelo, o);
    if (r.status === 404 || (r.status === 400 && /voice/i.test(await r.clone().text()))) {
      const otra = await otraVoz(o.voz);
      if (otra && otra !== id) { id = otra; r = await pedirEleven(id, modelo, o); }
    }
    /* 400 y 422 con la voz ya resuelta: el modelo no vale para esta cuenta o este idioma. */
    if (r.ok || ![400, 403, 422].includes(r.status)) break;
  }
  if (!r.ok) {
    const e = new Error(`ElevenLabs respondió ${r.status}`);
    e.status = r.status;
    throw e;
  }
  return Buffer.from(await r.arrayBuffer());
}

/* ---------- Azure ---------- */

const xml = (s) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

export function elegirVoz(idioma, voz, variante = 0, catalogo = CATALOGO) {
  const p = PERSONAS[voz];
  const lista = (catalogo[idioma] || CATALOGO[idioma])?.[p.g];
  return lista[(p.i + variante) % lista.length];
}

/* Una persona no lee de corrido: para entre frases, y un poco más antes de esperar respuesta. */
function conPausas(texto) {
  const frases = texto.match(/[^.?!…]+[.?!…]+["»”]?|[^.?!…]+$/g) || [texto];
  return frases.map((f) => f.trim()).filter(Boolean).map((f, i, all) => {
    const ultima = i === all.length - 1;
    const pausa = ultima ? '' : `<break time="${/\?$/.test(f) ? 420 : f.length < 28 ? 220 : 300}ms"/>`;
    return xml(f) + pausa;
  }).join(' ');
}

export function ssml(texto, idioma, voz, variante = 0, catalogo = CATALOGO) {
  const p = PERSONAS[voz];
  const nombre = elegirVoz(idioma, voz, variante, catalogo);
  const lang = LOCALE[idioma] || nombre.slice(0, 5);
  /* Las voces conversacionales ya traen su propia entonación: solo se les marca el ritmo y el acento. */
  const cuerpo = /Multilingual/.test(nombre)
    ? `<lang xml:lang="${lang}"><prosody rate="${p.rate}">${conPausas(texto)}</prosody></lang>`
    : `<prosody rate="${p.rate}" pitch="${p.pitch}">${conPausas(texto)}</prosody>`;
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${lang}">`
    + `<voice name="${nombre}">${cuerpo}</voice></speak>`;
}

export class VozInvalida extends Error {}

export function validar(body) {
  const texto = typeof body?.texto === 'string' ? body.texto.trim() : '';
  if (!texto) throw new VozInvalida('Falta el texto.');
  if (texto.length > MAX_TEXTO) throw new VozInvalida('El texto es demasiado largo.');
  if (!CATALOGO[body.idioma]) throw new VozInvalida('Idioma no válido.');
  if (!PERSONAS[body.voz]) throw new VozInvalida('Voz no válida.');
  const variante = Number.isInteger(body.variante) && body.variante >= 0 && body.variante < 4 ? body.variante : 0;
  return { texto, idioma: body.idioma, voz: body.voz, variante };
}

async function pedir(cuerpo) {
  const region = process.env.AZURE_SPEECH_REGION;
  return fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': process.env.AZURE_SPEECH_KEY,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3',
      'User-Agent': 'yaya'
    },
    body: cuerpo,
    signal: AbortSignal.timeout(12000)
  });
}

export async function sintetizar({ texto, idioma, voz, variante }) {
  if (hayEleven()) {
    try { return await sintetizarEleven({ texto, idioma, voz }); } catch (e) { if (!hayAzure()) throw e; }
  }
  let r = await pedir(ssml(texto, idioma, voz, variante));
  /* Si la región no tiene la voz conversacional, Azure responde 400 o 404: suena la clásica. */
  if ((r.status === 400 || r.status === 404) && CLASICAS[idioma]) {
    r = await pedir(ssml(texto, idioma, voz, variante, CLASICAS));
  }
  if (!r.ok) {
    const e = new Error(`Azure respondió ${r.status}`);
    e.status = r.status;
    throw e;
  }
  return Buffer.from(await r.arrayBuffer());
}
