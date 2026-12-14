/* Voces neuronales con Azure AI Speech: suenan como una persona y hay de hombre y de mujer
   en los cinco idiomas de Yaya. Se activan con AZURE_SPEECH_KEY y AZURE_SPEECH_REGION. */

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
  elena: { g: 'f', i: 0, rate: '-5%', pitch: '+0%' },
  marta: { g: 'f', i: 1, rate: '+0%', pitch: '+1%' },
  rosa: { g: 'f', i: 2, rate: '-9%', pitch: '-1%' },
  antonio: { g: 'm', i: 0, rate: '-5%', pitch: '-1%' }
};

const MAX_TEXTO = 800;

export const hayVoces = () => !!(process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION);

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
