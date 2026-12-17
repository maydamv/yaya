/* Yaya: estado, voces y utilidades compartidas por la web, el alta y la app. */
(function () {
  'use strict';

  const KEY = 'yaya-v1';

  /* Idioma de la interfaz (assets/i18n.js). Sin el núcleo, todo en español. */
  const I18N = window.YayaI18n || { lang: 'es', locale: 'es-ES', t: (k) => k, register() {} };
  const ui = () => I18N.lang;
  const tr = (k, ...a) => I18N.t(k, ...a);
  I18N.register({
    es: {
      'y.desc.elena': 'Cálida y pausada', 'y.desc.marta': 'Alegre y cercana', 'y.desc.antonio': 'Tranquilo y grave', 'y.desc.rosa': 'Dulce y paciente',
      'y.plan.mensual': 'Mensual', 'y.plan.mensual.per': 'al mes', 'y.plan.anual': 'Anual', 'y.plan.anual.per': 'al año, 2 meses gratis',
      'y.and': ' y ',
      'y.min': (m, medio) => `${m} min${medio ? ' y medio' : ''}`, 'y.sec': (s) => `${s} s`,
      'y.recordar': 'Recordar:',
      'y.voz.noBrowser': 'Este navegador no puede reproducir voces. Ábrelo en Chrome, Safari o Edge para escucharlas.',
      'y.voz.tap': 'Toca ▶ para escuchar cada voz.',
      'y.voz.neural': 'Suenan con voces naturales, como en las llamadas de verdad.',
      'y.voz.noLang': (l) => `Tu navegador no tiene voz en ${l}, así que sonará con otra. En el producto, cada idioma tiene sus voces.`,
      'y.voz.noGender': (hombre) => `Tu navegador no tiene voz de ${hombre ? 'hombre' : 'mujer'}, así que ${hombre ? 'Antonio' : 'ellas'} sonará con otra. En Microsoft Edge están todas.`,
      'y.voz.otherLang': (hombre, l, n) => `Tu navegador no tiene voz de ${hombre ? 'hombre' : 'mujer'} en ${l}, así que ${n} lo leerá con una voz española. En Microsoft Edge están todas.`,
      'y.voz.basic': (n) => `Ahora suena con ${n}, una voz de tu navegador. En Microsoft Edge las voces suenan mucho más naturales.`,
      'y.voz.now': (n) => `Ahora suena con ${n || 'una voz de tu navegador'}.`,
      'y.rel.nieta': 'su nieta', 'y.rel.vecina': 'su vecina',
      'y.res.urgenteMotivo': 'Ha contado algo que puede ser una emergencia.',
      'y.res.hambreMotivo': 'Dice que no tiene hambre.',
      'y.res.medMotivo': 'No se había tomado la medicación.',
      'y.res.titUrgente': (n) => `Llama a ${n} ahora.`,
      'y.res.titHambre': (n) => `${n} está bien, pero hoy no tiene hambre.`,
      'y.res.titComeMal': (n) => `${n} está bien, pero dice que hoy ha comido mal.`,
      'y.res.comidaMal': 'Dijo que la comida de hoy le ha salido mal.',
      'y.res.titAnimo': (n) => `${n} tiene el ánimo un poco bajo.`,
      'y.res.titBien': (n) => `Un buen día para ${n}.`,
      'y.res.animoRegular': 'Comentó que no se encuentra del todo bien.', 'y.res.animoBien': 'Habló con ganas.',
      'y.res.comidaPoco': 'Dijo que no le apetece comer.', 'y.res.comidaBien': 'Contó lo que iba a comer.', 'y.res.comidaNada': 'No salió el tema.',
      'y.res.temas': ['Cómo ha dormido', 'La comida de hoy'],
      'y.res.recordarComer': 'Preguntarle si ha comido algo.', 'y.res.recordarHoy': 'Preguntarle por lo que contó hoy.'
    },
    en: {
      'y.desc.elena': 'Warm and unhurried', 'y.desc.marta': 'Cheerful and friendly', 'y.desc.antonio': 'Calm and deep', 'y.desc.rosa': 'Gentle and patient',
      'y.plan.mensual': 'Monthly', 'y.plan.mensual.per': 'a month', 'y.plan.anual': 'Yearly', 'y.plan.anual.per': 'a year, 2 months free',
      'y.and': ' and ',
      'y.min': (m, medio) => `${m}${medio ? '½' : ''} min`, 'y.sec': (s) => `${s} s`,
      'y.recordar': 'Remember:',
      'y.voz.noBrowser': 'This browser can’t play voices. Open it in Chrome, Safari or Edge to hear them.',
      'y.voz.tap': 'Tap ▶ to hear each voice.',
      'y.voz.neural': 'These are natural voices, just like on the real calls.',
      'y.voz.noLang': (l) => `Your browser has no ${l} voice, so you’ll hear a different one. In the product, every language has its own voices.`,
      'y.voz.noGender': (hombre) => `Your browser has no ${hombre ? 'male' : 'female'} voice, so ${hombre ? 'Antonio' : 'they'} will sound different. Microsoft Edge has them all.`,
      'y.voz.otherLang': (hombre, l, n) => `Your browser has no ${hombre ? 'male' : 'female'} voice in ${l}, so ${n} will read it with a Spanish voice. Microsoft Edge has them all.`,
      'y.voz.basic': (n) => `You’re hearing ${n}, one of your browser’s voices. In Microsoft Edge the voices sound much more natural.`,
      'y.voz.now': (n) => `You’re hearing ${n || 'one of your browser’s voices'}.`,
      'y.rel.nieta': 'her granddaughter', 'y.rel.vecina': 'her neighbour',
      'y.res.urgenteMotivo': 'She said something that may be an emergency.',
      'y.res.hambreMotivo': 'She says she isn’t hungry.',
      'y.res.medMotivo': 'She hadn’t taken her medication.',
      'y.res.titUrgente': (n) => `Call ${n} now.`,
      'y.res.titHambre': (n) => `${n} is fine, but she isn’t hungry today.`,
      'y.res.titComeMal': (n) => `${n} is fine, but she says she ate badly today.`,
      'y.res.comidaMal': 'She said today’s meal turned out badly.',
      'y.res.titAnimo': (n) => `${n} is feeling a bit low.`,
      'y.res.titBien': (n) => `A good day for ${n}.`,
      'y.res.animoRegular': 'She mentioned she isn’t feeling quite right.', 'y.res.animoBien': 'She was keen to chat.',
      'y.res.comidaPoco': 'She said she doesn’t feel like eating.', 'y.res.comidaBien': 'She told us what she was going to eat.', 'y.res.comidaNada': 'It didn’t come up.',
      'y.res.temas': ['How she slept', 'Today’s meals'],
      'y.res.recordarComer': 'Ask her whether she has eaten anything.', 'y.res.recordarHoy': 'Ask her about what she told us today.'
    }
  });

  const DEFAULT = {
    step: 1,
    alta: false,
    pausa: false,
    plan: 'mensual',
    cuidador: { nombre: '', relacion: 'Hija', movil: '', aviso: 'WhatsApp' },
    mayor: { nombre: '', telefono: '', hora: '11:30', meds: [] },
    gustos: ['Sus nietos', 'La cocina'],
    gustosExtra: [],
    evitar: [],
    evitarExtra: [],
    personas: [],
    idioma: I18N.lang === 'en' ? 'en' : 'es',
    voz: 'elena',
    permisos: { resumen: true, frases: true, audio: false },
    llamadas: []
  };

  const EJEMPLO = {
    step: 7,
    alta: true,
    cuidador: { nombre: 'Laura', relacion: 'Hija', movil: '600 123 456', aviso: 'WhatsApp' },
    mayor: { nombre: 'Carmen', telefono: '958 123 456', hora: '11:30', meds: [{ nombre: 'Enalapril', hora: '09:00' }, { nombre: 'Sintrom', hora: '21:00' }] },
    gustos: ['Sus nietos', 'La cocina', 'Su pueblo', 'Las plantas'],
    personas: [{ nombre: 'Lucía', rel: 'su nieta' }, { nombre: 'Pepa', rel: 'su vecina' }]
  };

  const MAX_LLAMADAS = 20;

  const PLANES = {
    mensual: { get nombre() { return tr('y.plan.mensual'); }, precio: '9 €', get per() { return tr('y.plan.mensual.per'); } },
    anual: { get nombre() { return tr('y.plan.anual'); }, precio: '90 €', get per() { return tr('y.plan.anual.per'); } }
  };

  const LANGS = {
    es: { nombre: 'Español', code: 'es-ES' },
    ca: { nombre: 'Català', code: 'ca-ES' },
    gl: { nombre: 'Galego', code: 'gl-ES' },
    eu: { nombre: 'Euskara', code: 'eu-ES' },
    en: { nombre: 'English', code: 'en-GB' }
  };
  const codeOf = (lang) => (LANGS[lang] || LANGS.es).code;

  const PERSONAS = [
    { id: 'elena', nombre: 'Elena', get desc() { return tr('y.desc.elena'); }, g: 'f', rate: 1.08, pitch: 1 },
    { id: 'marta', nombre: 'Marta', get desc() { return tr('y.desc.marta'); }, g: 'f', rate: 1.12, pitch: 1.04 },
    { id: 'antonio', nombre: 'Antonio', get desc() { return tr('y.desc.antonio'); }, g: 'm', rate: 1.05, pitch: 0.97 },
    { id: 'rosa', nombre: 'Rosa', get desc() { return tr('y.desc.rosa'); }, g: 'f', rate: 1.02, pitch: 0.98 }
  ];

  const SAMPLE = {
    es: (v, h) => `Hola, soy ${v}. Te llamaré cada día a las ${h} para charlar un rato. ¿Qué tal has dormido hoy?`,
    ca: (v, h) => `Hola, em dic ${v}. Et trucaré cada dia a les ${h} per xerrar una estona. Com has dormit avui?`,
    gl: (v, h) => `Ola, chámome ${v}. Chamareite cada día ás ${h} para falar un pouco. Que tal durmiches hoxe?`,
    eu: (v) => `Kaixo, ${v} naiz. Egunero deituko dizut, pixka bat hitz egiteko. Zer moduz egin duzu lo gaur?`,
    en: (v, h) => `Hi, I'm ${v}. I'll call you every day at ${h} for a little chat. How did you sleep last night?`
  };

  const ICON = {
    play: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="2" y="1" width="3.5" height="12" rx="1"/><rect x="8.5" y="1" width="3.5" height="12" rx="1"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F4F1EA" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    tick: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3D5A3A" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    phone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>'
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && typeof saved === 'object') {
        const st = Object.assign(clone(DEFAULT), saved);
        if (!LANGS[st.idioma]) st.idioma = 'es';
        return st;
      }
    } catch (e) { /* almacenamiento no disponible */ }
    return clone(DEFAULT);
  }

  /* _t dice cuándo se cambió por última vez: al entrar con la cuenta gana lo más reciente.
     soloLocal: lo que acaba de bajar de la cuenta no se vuelve a subir. */
  function save(state, opts) {
    const soloLocal = opts && opts.soloLocal;
    if (!soloLocal) state._t = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* sin almacenamiento */ }
    if (!soloLocal && window.Cuenta) window.Cuenta.guardar(state);
  }

  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) { /* sin almacenamiento */ }
    if (window.Cuenta) window.Cuenta.borrar();
    return clone(DEFAULT);
  }

  function ejemplo() {
    const e = Object.assign(clone(DEFAULT), clone(EJEMPLO));
    e.personas = [{ nombre: 'Lucía', rel: tr('y.rel.nieta') }, { nombre: 'Pepa', rel: tr('y.rel.vecina') }];
    return e;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function joinY(list, y) {
    if (list.length <= 1) return list.join('');
    return list.slice(0, -1).join(', ') + (y || tr('y.and')) + list[list.length - 1];
  }

  function persona(id) {
    return PERSONAS.find((p) => p.id === id) || PERSONAS[0];
  }

  /* El QR lleva los datos mínimos en el fragmento (#), que no se envía al servidor. */
  function b64encode(str) {
    return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64decode(str) {
    return decodeURIComponent(escape(atob(str.replace(/-/g, '+').replace(/_/g, '/'))));
  }

  function appLink(state) {
    const mini = {
      n: state.mayor.nombre, h: state.mayor.hora, m: state.mayor.meds,
      c: state.cuidador.nombre, r: state.cuidador.relacion,
      v: state.voz, i: state.idioma, p: state.personas.slice(0, 3)
    };
    const url = new URL('app.html', location.href);
    url.searchParams.set('lang', I18N.lang);
    url.hash = 'd=' + b64encode(JSON.stringify(mini));
    return url.href;
  }

  function importFromHash() {
    const m = location.hash.match(/d=([\w-]+)/);
    if (!m) return null;
    try {
      const d = JSON.parse(b64decode(m[1]));
      const state = clone(DEFAULT);
      state.alta = true;
      state.step = 7;
      state.mayor.nombre = String(d.n || '');
      state.mayor.hora = String(d.h || '11:30');
      state.mayor.meds = Array.isArray(d.m) ? d.m.slice(0, 10).map((x) => ({ nombre: String(x.nombre || ''), hora: String(x.hora || '') })) : [];
      state.cuidador.nombre = String(d.c || '');
      state.cuidador.relacion = String(d.r || 'Hija');
      state.voz = persona(d.v).id;
      state.idioma = LANGS[d.i] ? d.i : 'es';
      state.personas = Array.isArray(d.p) ? d.p.slice(0, 3).map((x) => ({ nombre: String(x.nombre || ''), rel: String(x.rel || '') })) : [];
      history.replaceState(null, '', location.pathname + location.search);
      return state;
    } catch (e) {
      return null;
    }
  }

  /* Voces. Si el servidor tiene voces neuronales (Azure), suenan esas: son las que más se parecen
     a una persona. Si no, las del navegador: la mejor de cada idioma y siempre del género de la voz. */
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  const norm = (l) => l.toLowerCase().replace('_', '-');
  const JUGUETE = /(bad news|bells|boing|bubbles|cellos|wobble|zarvox|trinoids|whisper|albert|jester|organ|superstar|good news|bahh|junior|ralph|fred|kathy)/i;
  const BASICA = /^(eddy|flo|reed|rocko|sandy|shelley|grandma|grandpa)\b/i;
  const NATURAL = /(natural|online|neural|premium|enhanced|mejorad|siri)/i;
  const HOMBRE = /\b(jorge|diego|juan|carlos|pablo|enrique|[aá]lvaro|miguel|jordi|enric|roi|ander|david|daniel|tom|alex|rishi|aaron|arthur|oliver|ra[uú]l|andr[eé]s|george|james|ryan|guy|thomas|eddy|reed|rocko|grandpa|dar[ií]o|el[ií]as|sa[uú]l|teo|nil|arnau|trist[aá]n|yuri|dmitry|pavel|male|hombre)\b/i;
  const MUJER = /\b(m[oó]nica|paulina|marisol|helena|laura|elvira|ximena|abril|estrella|irene|triana|vera|l[ií]a|laia|montse|joana|alba|sabela|ainhoa|sonia|libby|hollie|kate|serena|stephanie|martha|samantha|karen|moira|tessa|flo|sandy|shelley|grandma|female|mujer|google español|isabela|arabella|isidora|milena|katya|svetlana|dariya|irina|anna)\b/i;
  const genero = (v) => (MUJER.test(v.name) ? 'f' : HOMBRE.test(v.name) ? 'm' : null);
  const idiomaDe = (v) => norm(v.lang).split('-')[0];
  /* De más a menos humana: las neuronales de Edge, las «premium» y «mejoradas» del sistema, las de Google
     en Chrome, y al final las compactas que vienen de serie. */
  const calidad = (v) => (/(natural|online|neural)/i.test(v.name) ? 8 : /premium/i.test(v.name) ? 7 : /(enhanced|mejorad|siri)/i.test(v.name) ? 6 : /^google/i.test(v.name) ? 3 : 0);
  const nota = (v, lang) => calidad(v) - (BASICA.test(v.name) ? 3 : 0) + (norm(v.lang) === codeOf(lang).toLowerCase() ? 2 : 0);

  function langVoices(lang) {
    if (!synth) return [];
    return synth.getVoices()
      .filter((v) => idiomaDe(v) === lang && !JUGUETE.test(v.name))
      .sort((a, b) => nota(b, lang) - nota(a, lang));
  }

  /* Qué voz del navegador suena para cada persona, y si es del género y el idioma que toca. */
  function elegir(pid, lang, offset) {
    const p = persona(pid);
    let l = lang;
    let list = langVoices(l);
    if (!list.length) { l = 'es'; list = langVoices('es'); }
    if (!list.length) return null;
    /* Antes otro idioma que otro género: si no hay voz de hombre en catalán, lee una voz de hombre española. */
    if (l !== 'es' && !list.some((v) => genero(v) === p.g) && langVoices('es').some((v) => genero(v) === p.g)) {
      l = 'es'; list = langVoices('es');
    }
    const mismas = list.filter((v) => genero(v) === p.g);
    const buenas = mismas.filter((v) => !BASICA.test(v.name));
    const dudosas = list.filter((v) => genero(v) === null);
    const pool = buenas.length ? buenas : mismas.length ? mismas : dudosas.length ? dudosas : list;
    const idx = PERSONAS.filter((x) => x.g === p.g).indexOf(p) + (offset || 0);
    const voice = pool[idx % pool.length];
    return {
      voice,
      generoOk: genero(voice) === p.g || (genero(voice) === null && !mismas.length && !list.some((v) => genero(v) && genero(v) !== p.g)),
      idiomaOk: l === lang,
      natural: NATURAL.test(voice.name),
      basica: BASICA.test(voice.name)
    };
  }
  const voiceFor = (pid, lang, offset) => { const e = elegir(pid, lang, offset); return e && e.voice; };

  /* Lo que se escribe no siempre se dice igual: «11:30» se dice «once y media». */
  const NUM_ES = ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once'];
  function horaEs(h, m) {
    let hh = h % 12;
    if (m === 45) hh = (hh + 1) % 12;
    const resto = m === 0 ? '' : m === 15 ? ' y cuarto' : m === 30 ? ' y media' : m === 45 ? ' menos cuarto' : ` y ${m}`;
    const franja = h >= 20 ? ' de la noche' : h >= 13 ? ' de la tarde' : '';
    return { art: hh === 1 ? 'la' : 'las', txt: NUM_ES[hh] + resto + franja };
  }
  function hablado(text, lang) {
    let t = String(text)
      .replace(/\p{Extended_Pictographic}/gu, '')
      .replace(/[«»“”"*_#·→]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (lang === 'es') {
      t = t.replace(/\b(?:(las|la) )?([01]?\d|2[0-3]):([0-5]\d)\b/g, (all, art, h, m) => {
        const r = horaEs(+h, +m);
        return art ? `${r.art} ${r.txt}` : r.txt;
      });
    }
    return t;
  }

  /* Voces neuronales del servidor, si las hay. */
  const neural = { ok: false, catalogo: null, cache: new Map(), audio: null, el: null };
  function nombreNeural(pid, lang, offset) {
    const p = persona(pid);
    const lista = neural.catalogo && neural.catalogo[lang] && neural.catalogo[lang][p.g];
    if (!lista || !lista.length) return null;
    const idx = PERSONAS.filter((x) => x.g === p.g).indexOf(p) + (offset || 0);
    return lista[idx % lista.length].replace(/^[a-z]{2}-[A-Z]{2}-/, '').replace(/(Multilingual)?Neural$/, '');
  }
  if (typeof fetch === 'function' && /^https?:$/.test(location.protocol)) {
    fetch('api/voz').then((r) => (r.ok ? r.json() : null)).then((j) => {
      if (j && j.neural) { neural.ok = true; neural.catalogo = j.catalogo; speech.emit(); }
    }).catch(() => {});
  }
  async function audioNeural(text, o, lang) {
    const key = [o.voz, lang, o.offset || 0, text].join('|');
    if (!neural.cache.has(key)) {
      neural.cache.set(key, fetch('api/voz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ texto: text, voz: o.voz, idioma: lang, variante: o.offset || 0 })
      }).then((r) => {
        if (r.status === 503) { neural.ok = false; speech.emit(); }
        if (!r.ok) throw new Error('voz ' + r.status);
        return r.blob();
      })
        .then((b) => URL.createObjectURL(b)));
    }
    try { return await neural.cache.get(key); } catch (e) { neural.cache.delete(key); throw e; }
  }

  let turno = 0;
  const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

  /* Para que la voz del navegador no suene a lectura de corrido: cada frase va con un ritmo
     un poco distinto, las preguntas suben, las frases cortas («Vaya.», «Qué bien.») van más despacio
     y las pausas no duran siempre lo mismo. */
  function decirNavegador(text, o, lang, mio) {
    const p = persona(o.voz);
    const voice = voiceFor(o.voz, lang, o.offset);
    const fina = !!voice && calidad(voice) >= 6;
    const parts = (text.match(/[^.?!…]+[.?!…]+["»”]?|[^.?!…]+$/g) || [text]).map((s) => s.trim()).filter(Boolean);
    const vaiven = (n) => (Math.random() * 2 - 1) * n;
    return parts.reduce((prev, part, i) => prev.then(() => new Promise((resolve) => {
      if (mio !== turno) { resolve(); return; }
      const pregunta = /\?["»”]?$/.test(part);
      const corta = part.length < 24;
      const u = new SpeechSynthesisUtterance(part);
      if (voice) u.voice = voice;
      u.lang = voice ? voice.lang : codeOf(lang);
      const rate = (o.rate || p.rate) * (corta ? 0.97 : 1) + vaiven(0.02);
      u.rate = Math.max(0.85, Math.min(1.25, rate));
      /* A las voces neuronales no se les toca el tono: se deforman. */
      u.pitch = fina ? 1 : (o.pitch || p.pitch) + (pregunta ? 0.05 : 0) + vaiven(0.02);
      let hecho = false;
      const fin = () => { if (!hecho) { hecho = true; resolve(); } };
      u.onend = fin;
      u.onerror = fin;
      setTimeout(fin, 2500 + part.length * 110);
      synth.speak(u);
    })).then(() => {
      if (mio !== turno || i === parts.length - 1) return null;
      const base = /\?["»”]?$/.test(part) ? 220 : part.length < 24 ? 90 : /…$/.test(part) ? 260 : 140;
      return pausa(base + vaiven(40));
    }), Promise.resolve());
  }

  async function decirNeural(text, o, lang, mio) {
    const url = await audioNeural(text, o, lang);
    if (mio !== turno) return;
    /* Si el móvil no deja sonar el audio, se lanza el error y habla la voz del navegador: nunca en silencio. */
    await new Promise((resolve, reject) => {
      const a = neural.el || new Audio();
      a.src = url;
      neural.audio = a;
      a.onended = resolve;
      a.onerror = resolve;
      a.onpause = resolve;
      a.play().catch(reject);
    });
  }

  const speech = {
    supported: !!synth,
    key: null,
    listeners: [],
    onChange(fn) { this.listeners.push(fn); },
    emit() { this.listeners.forEach((fn) => fn()); },
    hasLang(lang) { return (neural.ok && !!nombreNeural('elena', lang)) || langVoices(lang).length > 0; },
    ready() { return neural.ok || (!!synth && synth.getVoices().length > 0); },
    get neural() { return neural.ok; },

    /* Qué voz suena de verdad para esa persona, para poder explicarlo en pantalla. */
    describe(pid, lang, offset) {
      if (neural.ok) {
        const n = nombreNeural(pid, lang, offset);
        if (n) return { nombre: n, fuente: 'neural', generoOk: true, idiomaOk: true, natural: true, basica: false };
      }
      const e = elegir(pid, lang, offset);
      if (!e) return null;
      return { nombre: e.voice.name.replace(/\s*\(.*\)\s*$/, ''), lang: e.voice.lang, fuente: 'navegador', generoOk: e.generoOk, idiomaOk: e.idiomaOk, natural: e.natural, basica: e.basica };
    },

    /* Dice un texto, frase a frase y con pausas, y resuelve cuando termina o se para. */
    async say(text, opts) {
      const o = opts || {};
      const lang = o.idioma || 'es';
      const t = hablado(text, lang);
      const mio = turno;
      if (!t) return;
      if (neural.ok && nombreNeural(o.voz, lang, o.offset)) {
        try { await decirNeural(t, o, lang, mio); return; } catch (e) { /* si falla, suena la del navegador */ }
      }
      if (!synth || mio !== turno) return;
      await decirNavegador(t, o, lang, mio);
    },

    /* Llamar dentro de un toque: en el iPhone, el audio que suena después de esperar a la red
       solo se oye si ese mismo reproductor ya sonó una vez con el toque. */
    unlock() {
      try {
        if (!neural.el) neural.el = new Audio();
        neural.el.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
        neural.el.play().catch(() => {});
        if (synth) synth.speak(new SpeechSynthesisUtterance(''));
      } catch (e) { /* sin audio, la llamada sigue por escrito */ }
    },

    cortar() {
      turno += 1;
      if (synth) synth.cancel();
      if (neural.audio) { neural.audio.pause(); neural.audio = null; }
    },

    /* Reproduce o para, según si esa misma clave ya está sonando. */
    toggle(key, text, opts) {
      if (!synth && !neural.ok) return;
      const was = this.key;
      this.cortar();
      if (was === key) { this.key = null; this.emit(); return; }
      this.key = key;
      this.emit();
      setTimeout(() => {
        if (this.key !== key) return;
        this.say(text, opts).then(() => {
          if (this.key === key) { this.key = null; this.emit(); }
        });
      }, 60);
    },

    stop() {
      this.cortar();
      if (this.key !== null) { this.key = null; this.emit(); }
    }
  };

  /* Una frase para debajo de la lista de voces: qué suena y qué falta. */
  function notaVoces(lang, voz) {
    const l = LANGS[lang].nombre;
    if (!synth && !neural.ok) return { aviso: true, texto: tr('y.voz.noBrowser') };
    if (!speech.ready()) return { aviso: false, texto: tr('y.voz.tap') };
    if (neural.ok && nombreNeural(voz, lang)) return { aviso: false, texto: tr('y.voz.neural') };
    if (!speech.hasLang(lang)) return { aviso: true, texto: tr('y.voz.noLang', l) };
    const sinHombre = !elegir('antonio', lang).generoOk;
    const sinMujer = !elegir('elena', lang).generoOk;
    if (sinHombre || sinMujer) {
      return { aviso: true, texto: tr('y.voz.noGender', sinHombre) };
    }
    const quien = elegir(voz, lang);
    if (quien && !quien.idiomaOk) {
      return { aviso: true, texto: tr('y.voz.otherLang', persona(voz).g === 'm', l, persona(voz).nombre) };
    }
    const d = speech.describe(voz, lang);
    if (d && !d.natural) return { aviso: false, texto: tr('y.voz.basic', d.nombre) };
    return { aviso: false, texto: tr('y.voz.now', d && d.nombre) };
  }

  if (synth) {
    synth.getVoices();
    const changed = () => speech.emit();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', changed);
    else synth.onvoiceschanged = changed;
  }

  /* El saludo de la primera llamada, con lo que la familia ha contado en el alta. */
  function greeting(S) {
    const v = persona(S.voz).nombre;
    const n = S.mayor.nombre.trim();
    const h = S.mayor.hora;
    const c = S.cuidador.nombre.trim();
    switch (S.idioma) {
      case 'ca': return `Hola${n ? ' ' + n : ''}, em dic ${v} i sóc de Yaya. La teva família m'ha demanat que et truqui cada dia a les ${h} per xerrar una estona. Abans de res, has de saber que sóc una intel·ligència artificial, no una persona. Et sembla bé que et truqui cada dia?`;
      case 'gl': return `Ola${n ? ' ' + n : ''}, chámome ${v} e son de Yaya. A túa familia pediume que te chame cada día ás ${h} para falar un pouco. Antes de nada, quero que saibas que son unha intelixencia artificial, non unha persoa. Paréceche ben que te chame cada día?`;
      case 'eu': return `Kaixo${n ? ' ' + n : ''}, ${v} naiz, Yayakoa. Zure familiak eskatu dit egunero deitzeko, pixka bat hitz egiteko. Lehenik eta behin, jakin ezazu adimen artifiziala naizela, ez pertsona bat. Ondo iruditzen zaizu egunero deitzea?`;
      case 'en': return `Hi${n ? ' ' + n : ''}, I'm ${v} from Yaya. Your family asked me to call you every day at ${h} for a little chat. Before anything else, I want you to know that I'm an artificial intelligence, not a person. Is it all right if I call you every day?`;
      default: {
        const rel = { Hija: 'tu hija', Hijo: 'tu hijo', Nieta: 'tu nieta', Nieto: 'tu nieto' }[S.cuidador.relacion];
        const quien = c ? (rel ? `${rel} ${c}` : c) : 'tu familia';
        const temas = S.gustos.concat(S.gustosExtra).slice(0, 2)
          .map((g) => g.toLowerCase().replace(/^sus /, 'tus ').replace(/^su /, 'tu '));
        const gustos = temas.length ? ` Me ha contado que te encanta hablar de ${joinY(temas, ' y ')}.` : '';
        return `Hola${n ? ', ' + n : ''}. Soy ${v}, de Yaya. ${quien.charAt(0).toUpperCase() + quien.slice(1)} me ha pedido que te llame cada día a las ${h} para charlar un rato.${gustos} Antes de nada, quiero que sepas que soy una inteligencia artificial, no una persona. ¿Te parece bien que te llame cada día?`;
      }
    }
  }


  /* ---------- Llamadas reales ---------- */

  /* Lo que la llamada necesita saber, en el formato que espera /api. */
  function perfil(S) {
    const rel = S.cuidador.relacion;
    return {
      nombre: S.mayor.nombre.trim() || 'Carmen',
      idioma: S.idioma,
      idiomaFamilia: ui(),
      voz: persona(S.voz).nombre,
      hora: S.mayor.hora,
      cuidador: S.cuidador.nombre.trim(),
      relacion: rel === 'Otro' ? '' : rel,
      gustos: S.gustos.concat(S.gustosExtra || []),
      evitar: S.evitar.concat(S.evitarExtra || []),
      personas: S.personas,
      meds: S.mayor.meds,
      memoria: (S.llamadas || []).slice(0, 3).map((c) => c.resumen ? `${fechaCorta(c.fecha)}: ${c.resumen.titular} ${tr('y.recordar')} ${c.resumen.recordar}` : '').filter(Boolean)
    };
  }

  function guardarLlamada(S, llamada) {
    S.llamadas = [llamada].concat(S.llamadas || []).slice(0, MAX_LLAMADAS);
    save(S);
  }

  function fechaCorta(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString(I18N.locale, { weekday: 'long', day: 'numeric', month: 'short' });
  }
  function horaCorta(iso) {
    return new Date(iso).toLocaleTimeString(I18N.locale, { hour: '2-digit', minute: '2-digit' });
  }
  function duracion(seg) {
    const m = Math.floor(seg / 60);
    const s = Math.round(seg % 60);
    return m ? tr('y.min', m, s >= 30) : tr('y.sec', s);
  }

  /* Modo demostración: guion sencillo para cuando no hay servidor con Claude
     (GitHub Pages o local sin clave). Reacciona a palabras clave. */
  /* Palabras clave en español e inglés: la persona mayor puede hablar en cualquiera. */
  const URGENTE = /(me he ca[ií]do|me ca[ií]|dolor (en el|de) pecho|me duele (mucho )?el pecho|no puedo respirar|me falta el aire|me ahogo|socorro|i('ve| have)? fallen|i fell|chest pain|my chest hurts|can'?t breathe|help me|я упала|я упал|упала|боль в груди|болит (в )?груд|не могу дышать|задыхаюсь|помогите)/i;
  const ADIOS = /(adi[oó]s|hasta mañana|tengo que colgar|te dejo|cuelgo|goodbye|bye|see you tomorrow|i have to go|до свидания|пока|до завтра|мне пора)/i;
  const SIN_HAMBRE = /(no tengo (nada de )?hambre|no me apetece|no he comido|no com[ií]|no como|no he cocinado|no cocin[eé]|no he desayunado|no desayun[eé]|no he almorzado|no almorc[eé]|no he cenado|no cen[eé]|no ceno|me he saltado|me salt[eé]|no voy a comer|nada de comer|no he probado bocado|ni he comido|sin comer|not hungry|don'?t feel like eating|haven'?t eaten|didn'?t eat|i have(n'?t| not) cooked|skipped (lunch|dinner|breakfast)|не хочу есть|нет аппетита|не ела|не голодна|пропустила)/i;
  /* Respuestas cortas que niegan, para leer la respuesta a la pregunta que se acaba de hacer. */
  const NIEGA = /^\s*(no|nada|todav[ií]a no|a[uú]n no|pues no|la verdad es que no|qu[eé] va|nope|not yet|nothing|no,? not really)\b/i;
  const DORMIR_MAL = /(mal|fatal|poco|regular|no he dormido|no dorm[ií]|no he pegado ojo|no pegu[eé] ojo|me he despertado|insomnio|badly|not (very )?well|didn'?t sleep|hardly slept|barely slept|poorly)/i;
  const PLATOS = {
    es: ['lentejas', 'sopa', 'potaje', 'cocido', 'guiso', 'tortilla', 'pescado', 'merluza', 'pollo', 'arroz', 'paella', 'caldo', 'ensalada', 'macarrones', 'espaguetis', 'puré', 'verdura', 'judías', 'garbanzos', 'croquetas', 'filete', 'fruta', 'huevos', 'migas', 'gazpacho', 'pasta'],
    en: ['lentils', 'soup', 'stew', 'fish', 'chicken', 'rice', 'paella', 'salad', 'pasta', 'omelette', 'eggs', 'vegetables', 'fruit', 'steak', 'sandwich', 'toast']
  };
  const TRISTE = /(triste|sola|solo|mal|cansad[ao]|aburrid[ao]|no he dormido|fatal|sad|lonely|tired|bored|didn'?t sleep|awful|грустно|одиноко|устала|плохо|скучно|не спала)/i;
  /* Los límites de palabra van con \p{L}: «\b» no entiende las tildes y «Sí» se le escapaba. */
  const SI = /(^|[^\p{L}])(s[ií]|ya|claro|por supuesto|me la he tomado|me lo he tomado|me he tomado|tomad[oa]|yes|yeah|of course|i have|i did|i took|да|конечно|приняла|выпила)(?=$|[^\p{L}])/iu;
  const NO = /(^|[^\p{L}])(no|todav[ií]a no|a[uú]n no|se me ha olvidado|se me olvid[oó]|not yet|forgot|i haven'?t|нет|ещё нет|еще нет|забыла)(?=$|[^\p{L}])/iu;
  const PREG_COMIDA = /(comer|comido|cocinad|desayun|cenad|almorz|eat|eaten|cook|lunch|dinner|breakfast)/i;
  const QUEJA_COMIDA = /(^|[^\p{L}])(fatal|horrible|quemad[oa]|asco|mal|mala|malo|awful|terrible|burnt|bad|badly)(?=$|[^\p{L}])/iu;
  const COMIDA = /(com[ií]|lentejas|sopa|potaje|cocid|guis|tortilla|pescado|pollo|arroz|caldo|ate|eat|lunch|soup|stew|fish|chicken|rice|lentils|ела|обед|суп|борщ|каша|рыба|курица|рис|чечевиц)/i;

  /* Lo que dice Yaya en el modo demostración, en el idioma de la llamada. */
  const GUION = {
    es: {
      tus: (g) => (g || 'tus cosas').toLowerCase().replace(/^sus /, 'tus ').replace(/^su /, 'tu '),
      adios: (n, h) => `Me ha encantado hablar contigo, ${n}. Mañana te llamo a las ${h}. Cuídate mucho.`,
      urgente: (n, c) => `${n}, no te preocupes, estoy contigo. Si es una emergencia, llama ahora al 112. Yo aviso ahora mismo a ${c || 'tu familia'} para que te llame.`,
      dormirTriste: 'Vaya, lo siento. ¿Has podido descansar algo esta noche?',
      dormir: 'Qué bien oírte. ¿Y qué tal has dormido esta noche?',
      noQuiere: 'Lo entiendo. Será solo un ratito cada día y puedes colgar cuando quieras. Oye, ¿y qué tal has dormido esta noche?',
      comer: 'Me alegro. ¿Y hoy qué vas a comer? ¿Has cocinado algo?',
      comerMal: 'Vaya, a ver si esta noche descansas mejor. ¿Y hoy qué vas a comer? ¿Has cocinado algo?',
      sinHambre: '¿No has comido? Hay que comer algo, aunque sea poquito: un caldito, una tortilla o una fruta. ¿Me prometes que luego comes algo?',
      plato: (x) => `Mmm, ${x}, qué rico.`,
      comidaVale: 'Ya veo. Lo importante es que comas bien.',
      comidaMal: 'Anda, no digas eso, seguro que no es para tanto. Lo importante es que comas algo.',
      loSiento: 'Vaya, lo siento. Ya verás como se arregla.',
      med: (m) => ` Por cierto, ¿te has tomado ya el ${m}?`,
      tranquila: 'Muy bien, así me quedo más tranquila.',
      porFavor: 'Hazlo por mí, ¿vale? Aunque sea una fruta.',
      vale: 'Vale.',
      otroDia: 'Bueno, ya me lo contarás otro día.',
      medNo: (m, c) => `Pues tómate el ${m} ahora, que es importante. Se lo diré a ${c || 'tu familia'} para que esté tranquila.`,
      medSi: 'Muy bien, así me gusta.',
      quien: (q) => ` Oye, ¿y has sabido algo de ${q}?`,
      gusto: (g) => ` Cuéntame algo de ${g}, que me encanta escucharte.`,
      bonito: 'Qué bonito. Me alegra mucho que me lo cuentes.',
      pronto: 'Bueno, seguro que te llama pronto. Ya sabes que se acuerda mucho de ti.'
    },
    en: {
      tus: (g) => (g || 'your things').toLowerCase().replace(/^(her|his|their) /, 'your '),
      adios: (n, h) => `It’s been lovely talking to you, ${n}. I'll call you tomorrow at ${h}. Take good care of yourself.`,
      urgente: (n, c) => `${n}, don't worry, I’m here with you. If it's an emergency, call 112 now. I’m letting ${c || 'your family'} know right away so they can call you.`,
      dormirTriste: 'Oh, I’m sorry to hear that. Did you manage to get some rest last night?',
      dormir: 'It’s so good to hear you. And how did you sleep last night?',
      noQuiere: 'I understand. It’s just a little chat each day, and you can hang up whenever you like. So, how did you sleep last night?',
      comer: 'I’m glad. What are you having to eat today? Have you cooked anything?',
      comerMal: 'Oh dear, let’s hope you rest better tonight. What are you having to eat today? Have you cooked anything?',
      sinHambre: 'You haven’t eaten? You need something, even a little: some soup, an omelette or a piece of fruit. Will you promise me you’ll eat something later?',
      plato: (x) => `Mmm, ${x}, lovely.`,
      comidaVale: 'I see. What matters is that you eat well.',
      comidaMal: 'Oh, don’t say that, I’m sure it’s not that bad. What matters is that you eat something.',
      loSiento: 'Oh, I’m sorry. I’m sure it will work out.',
      med: (m) => ` By the way, have you taken your ${m} yet?`,
      tranquila: 'Good, that makes me feel better.',
      porFavor: 'Do it for me, all right? Even just a piece of fruit.',
      vale: 'All right.',
      otroDia: 'Well, you can tell me another day.',
      medNo: (m, c) => `Then take your ${m} now, it’s important. I’ll let ${c || 'your family'} know so they don’t worry.`,
      medSi: 'Very good, well done.',
      quien: (q) => ` Tell me, have you heard from ${q}?`,
      gusto: (g) => ` Tell me about ${g}, I love hearing about it.`,
      bonito: 'How lovely. I’m so glad you told me.',
      pronto: 'Well, I’m sure they’ll call you soon. They think about you a lot.'
    }
  };

  const TEMAS = {
    en: { 'Sus nietos': 'your grandchildren', 'La cocina': 'cooking', 'Su pueblo': 'your village', 'Las plantas': 'your plants', 'La radio': 'the radio', 'El fútbol': 'football', 'La música': 'music', 'Los viajes': 'your travels' }
  };

  function demoTurno(S, historial) {
    const p = perfil(S);
    const G = GUION[p.idioma] || GUION.es;
    const dichos = historial.filter((t) => t.rol === 'mayor');
    const ultimo = dichos.length ? dichos[dichos.length - 1].texto : '';
    const n = dichos.length;
    const med = p.meds[0];
    const quien = p.personas[0];
    const gusto = (TEMAS[p.idioma] && TEMAS[p.idioma][p.gustos[0]]) || G.tus(p.gustos[0]);
    const adios = G.adios(p.nombre, p.hora);
    if (URGENTE.test(ultimo)) {
      return { texto: G.urgente(p.nombre, p.cuidador), colgar: false, alerta: true };
    }
    if (n > 1 && ADIOS.test(ultimo)) return { texto: adios, colgar: true };

    /* La conversación sigue un orden (saludo, sueño, comida, pastilla, familia, despedida), pero cada
       respuesta se lee según la pregunta a la que contesta: «no comí» no puede recibir un «qué rico». */
    const despues = () => (med ? G.med(med.nombre) : quien ? G.quien(quien.nombre) : G.gusto(gusto));
    const platos = PLATOS[p.idioma] || PLATOS.es;
    let pendiente = 'saludo';
    let respuesta = null;
    dichos.forEach((d) => {
      const a = d.texto;
      if (URGENTE.test(a)) { respuesta = { texto: G.urgente(p.nombre, p.cuidador), colgar: false }; return; }
      const no = NIEGA.test(a);
      switch (pendiente) {
        case 'saludo':
          respuesta = { texto: TRISTE.test(a) ? G.dormirTriste : no ? G.noQuiere : G.dormir };
          pendiente = 'dormir';
          break;
        case 'dormir':
          respuesta = { texto: DORMIR_MAL.test(a) || TRISTE.test(a) ? G.comerMal : G.comer };
          pendiente = 'comer';
          break;
        case 'comer': {
          if (SIN_HAMBRE.test(a) || no) { respuesta = { texto: G.sinHambre }; pendiente = 'prometer'; break; }
          const plato = platos.find((x) => a.toLowerCase().includes(x));
          const queja = QUEJA_COMIDA.test(a);
          respuesta = { texto: (queja ? G.comidaMal : plato ? G.plato(plato) : G.comidaVale) + despues() };
          pendiente = med ? 'med' : 'quien';
          break;
        }
        case 'prometer':
          respuesta = { texto: (no ? G.porFavor : G.tranquila) + despues() };
          pendiente = med ? 'med' : 'quien';
          break;
        case 'med': {
          const tomada = (NIEGA.test(a) || NO.test(a)) && !/^\s*(s[ií]|yes)\b/i.test(a) ? false : SI.test(a) ? true : null;
          const sigue = quien ? G.quien(quien.nombre) : G.gusto(gusto);
          respuesta = { texto: (tomada === false ? G.medNo(med.nombre, p.cuidador) : tomada ? G.medSi : G.vale) + sigue };
          pendiente = 'quien';
          break;
        }
        case 'quien':
          respuesta = { texto: no ? (quien ? G.pronto : G.otroDia) : TRISTE.test(a) ? G.loSiento : G.bonito };
          pendiente = 'cierre';
          break;
        default:
          respuesta = { texto: adios, colgar: true };
      }
    });
    return respuesta ? { texto: respuesta.texto.trim(), colgar: !!respuesta.colgar } : { texto: G.dormir, colgar: false };
  }

  function demoResumen(S, historial) {
    const p = perfil(S);
    const dichos = historial.filter((t) => t.rol === 'mayor').map((t) => t.texto);
    const todo = dichos.join(' ');
    const urgente = URGENTE.test(todo);
    /* La comida se lee en lo que contestó a la pregunta de la comida, no en palabras sueltas:
       «fatal, cocino muy mal» habla de la comida aunque no diga «comer», y no del ánimo. */
    const deComida = historial.filter((t, i) => t.rol === 'mayor' && historial[i - 1] && historial[i - 1].rol === 'yaya' && PREG_COMIDA.test(historial[i - 1].texto)).map((t) => t.texto);
    const rComida = deComida.join(' ');
    const resto = dichos.filter((d) => !deComida.includes(d)).join(' ');
    const sinHambre = SIN_HAMBRE.test(todo) || (deComida.length > 0 && NIEGA.test(deComida[0]));
    const comeMal = !sinHambre && QUEJA_COMIDA.test(rComida);
    const comida = sinHambre || comeMal ? 'poco' : COMIDA.test(todo) || rComida.trim() ? 'bien' : 'no_se_sabe';
    const animo = TRISTE.test(resto) || /(triste|sola|solo|aburrid|sad|lonely|bored)/i.test(rComida) ? 'regular' : dichos.length ? 'bien' : 'no_se_sabe';
    const medicacion = p.meds.map((m) => {
      const i = historial.findIndex((t) => t.rol === 'yaya' && t.texto.includes(m.nombre));
      const r = i >= 0 && historial[i + 1] ? historial[i + 1].texto : '';
      return { nombre: m.nombre, tomada: !r ? 'no_se_sabe' : NO.test(r) && !SI.test(r) ? 'no' : SI.test(r) ? 'si' : 'no_se_sabe' };
    });
    const frase = dichos.slice().sort((a, b) => b.length - a.length)[0] || '';
    const bajo = todo.toLowerCase();
    const temas = p.gustos.filter((g) => bajo.includes(g.toLowerCase().replace(/^(sus|su|la|el|los|las|her|his|the) /, '')))
      .concat(p.personas.filter((x) => bajo.includes(x.nombre.toLowerCase())).map((x) => `${x.nombre}, ${x.rel}`))
      .slice(0, 3);
    const alerta = urgente ? { nivel: 'urgente', motivo: tr('y.res.urgenteMotivo') }
      : sinHambre ? { nivel: 'vigilar', motivo: tr('y.res.hambreMotivo') }
      : medicacion.some((m) => m.tomada === 'no') ? { nivel: 'vigilar', motivo: tr('y.res.medMotivo') }
      : { nivel: 'ninguna', motivo: '' };
    const titular = urgente ? tr('y.res.titUrgente', p.nombre)
      : sinHambre ? tr('y.res.titHambre', p.nombre)
      : comeMal && animo !== 'regular' ? tr('y.res.titComeMal', p.nombre)
      : animo === 'regular' ? tr('y.res.titAnimo', p.nombre)
      : tr('y.res.titBien', p.nombre);
    return {
      titular, animo, animo_nota: animo === 'regular' ? tr('y.res.animoRegular') : tr('y.res.animoBien'),
      comida, comida_nota: comeMal ? tr('y.res.comidaMal') : comida === 'poco' ? tr('y.res.comidaPoco') : comida === 'bien' ? tr('y.res.comidaBien') : tr('y.res.comidaNada'),
      medicacion, frase, temas: temas.length ? temas : tr('y.res.temas').slice(),
      alerta, recordar: comida === 'poco' ? tr('y.res.recordarComer') : tr('y.res.recordarHoy')
    };
  }

  window.Yaya = {
    DEFAULT, PLANES, LANGS, PERSONAS, SAMPLE, ICON,
    load, save, reset, ejemplo, clone, esc, joinY, persona,
    appLink, importFromHash, speech, greeting, notaVoces, hablado,
    perfil, guardarLlamada, fechaCorta, horaCorta, duracion, demoTurno, demoResumen
  };
})();
