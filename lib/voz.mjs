/* Voces neuronales con Azure AI Speech: suenan como una persona y hay de hombre y de mujer
   en los seis idiomas de Yaya. Se activan con AZURE_SPEECH_KEY y AZURE_SPEECH_REGION. */

export const CATALOGO = {
  es: { f: ['es-ES-ElviraNeural', 'es-ES-XimenaNeural', 'es-ES-EstrellaNeural'], m: ['es-ES-AlvaroNeural'] },
  ca: { f: ['ca-ES-JoanaNeural', 'ca-ES-AlbaNeural'], m: ['ca-ES-EnricNeural'] },
  gl: { f: ['gl-ES-SabelaNeural'], m: ['gl-ES-RoiNeural'] },
  eu: { f: ['eu-ES-AinhoaNeural'], m: ['eu-ES-AnderNeural'] },
  en: { f: ['en-GB-SoniaNeural', 'en-GB-LibbyNeural', 'en-GB-HollieNeural'], m: ['en-GB-RyanNeural'] },
  ru: { f: ['ru-RU-SvetlanaNeural', 'ru-RU-DariyaNeural'], m: ['ru-RU-DmitryNeural'] }
};

/* Mismo orden y género que PERSONAS en assets/yaya.js. */
const PERSONAS = {
  elena: { g: 'f', i: 0, rate: '-6%', pitch: '+0%' },
  marta: { g: 'f', i: 1, rate: '+2%', pitch: '+2%' },
  rosa: { g: 'f', i: 2, rate: '-10%', pitch: '-1%' },
  antonio: { g: 'm', i: 0, rate: '-6%', pitch: '-2%' }
};

const MAX_TEXTO = 800;

export const hayVoces = () => !!(process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION);

const xml = (s) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

export function elegirVoz(idioma, voz, variante = 0) {
  const p = PERSONAS[voz];
  const lista = CATALOGO[idioma]?.[p.g];
  return lista[(p.i + variante) % lista.length];
}

export function ssml(texto, idioma, voz, variante = 0) {
  const p = PERSONAS[voz];
  const nombre = elegirVoz(idioma, voz, variante);
  const lang = nombre.slice(0, 5);
  return `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${lang}">`
    + `<voice name="${nombre}"><prosody rate="${p.rate}" pitch="${p.pitch}">${xml(texto)}</prosody></voice></speak>`;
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

export async function sintetizar({ texto, idioma, voz, variante }) {
  const region = process.env.AZURE_SPEECH_REGION;
  const r = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': process.env.AZURE_SPEECH_KEY,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'yaya'
    },
    body: ssml(texto, idioma, voz, variante),
    signal: AbortSignal.timeout(12000)
  });
  if (!r.ok) {
    const e = new Error(`Azure respondió ${r.status}`);
    e.status = r.status;
    throw e;
  }
  return Buffer.from(await r.arrayBuffer());
}
