/* Yaya: estado, voces y utilidades compartidas por la web, el alta y la app. */
(function () {
  'use strict';

  const KEY = 'yaya-v1';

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
    idioma: 'es',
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
    mensual: { nombre: 'Mensual', precio: '9 €', per: 'al mes' },
    anual: { nombre: 'Anual', precio: '90 €', per: 'al año, 2 meses gratis' }
  };

  const LANGS = {
    es: { nombre: 'Español', code: 'es-ES' },
    ca: { nombre: 'Català', code: 'ca-ES' },
    gl: { nombre: 'Galego', code: 'gl-ES' },
    eu: { nombre: 'Euskara', code: 'eu-ES' },
    en: { nombre: 'English', code: 'en-GB' }
  };
  /* Idiomas que solo usa la web para leer en voz alta su llamada de ejemplo. */
  const CODES = { ru: 'ru-RU' };
  const codeOf = (lang) => (LANGS[lang] ? LANGS[lang].code : CODES[lang] || LANGS.es.code);

  const PERSONAS = [
    { id: 'elena', nombre: 'Elena', desc: 'Cálida y pausada', g: 'f', rate: 0.95, pitch: 1 },
    { id: 'marta', nombre: 'Marta', desc: 'Alegre y cercana', g: 'f', rate: 1.02, pitch: 1.04 },
    { id: 'antonio', nombre: 'Antonio', desc: 'Tranquilo y grave', g: 'm', rate: 0.93, pitch: 0.97 },
    { id: 'rosa', nombre: 'Rosa', desc: 'Dulce y paciente', g: 'f', rate: 0.9, pitch: 0.98 }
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
      if (saved && typeof saved === 'object') return Object.assign(clone(DEFAULT), saved);
    } catch (e) { /* almacenamiento no disponible */ }
    return clone(DEFAULT);
  }

  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* sin almacenamiento */ }
  }

  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) { /* sin almacenamiento */ }
    return clone(DEFAULT);
  }

  function ejemplo() {
    return Object.assign(clone(DEFAULT), clone(EJEMPLO));
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function joinY(list) {
    if (list.length <= 1) return list.join('');
    return list.slice(0, -1).join(', ') + ' y ' + list[list.length - 1];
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
  const HOMBRE = /\b(jorge|diego|juan|carlos|pablo|enrique|[aá]lvaro|miguel|jordi|enric|roi|ander|david|daniel|tom|alex|rishi|aaron|arthur|oliver|ra[uú]l|andr[eé]s|george|james|ryan|guy|thomas|eddy|reed|rocko|grandpa|dar[ií]o|el[ií]as|sa[uú]l|teo|nil|arnau|trist[aá]n|male|hombre)\b/i;
  const MUJER = /\b(m[oó]nica|paulina|marisol|helena|laura|elvira|ximena|abril|estrella|irene|triana|vera|l[ií]a|laia|montse|joana|alba|sabela|ainhoa|sonia|libby|hollie|kate|serena|stephanie|martha|samantha|karen|moira|tessa|flo|sandy|shelley|grandma|female|mujer|google español|isabela|arabella|isidora)\b/i;
  const genero = (v) => (MUJER.test(v.name) ? 'f' : HOMBRE.test(v.name) ? 'm' : null);
  const idiomaDe = (v) => norm(v.lang).split('-')[0];
  const nota = (v, lang) => (NATURAL.test(v.name) ? 4 : 0) - (BASICA.test(v.name) ? 3 : 0) + (norm(v.lang) === codeOf(lang).toLowerCase() ? 2 : 0);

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
  const neural = { ok: false, catalogo: null, cache: new Map(), audio: null };
  function nombreNeural(pid, lang, offset) {
    const p = persona(pid);
    const lista = neural.catalogo && neural.catalogo[lang] && neural.catalogo[lang][p.g];
    if (!lista || !lista.length) return null;
    const idx = PERSONAS.filter((x) => x.g === p.g).indexOf(p) + (offset || 0);
    return lista[idx % lista.length].replace(/^[a-z]{2}-[A-Z]{2}-/, '').replace(/Neural$/, '');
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

  function decirNavegador(text, o, lang, mio) {
    const p = persona(o.voz);
    const voice = voiceFor(o.voz, lang, o.offset);
    const parts = (text.match(/[^.?!…]+[.?!…]+["»”]?|[^.?!…]+$/g) || [text]).map((s) => s.trim()).filter(Boolean);
    return parts.reduce((prev, part) => prev.then(() => new Promise((resolve) => {
      if (mio !== turno) { resolve(); return; }
      const u = new SpeechSynthesisUtterance(part);
      if (voice) u.voice = voice;
      u.lang = voice ? voice.lang : codeOf(lang);
      u.rate = o.rate || p.rate;
      u.pitch = o.pitch || p.pitch;
      let hecho = false;
      const fin = () => { if (!hecho) { hecho = true; resolve(); } };
      u.onend = fin;
      u.onerror = fin;
      setTimeout(fin, 2500 + part.length * 110);
      synth.speak(u);
    })).then(() => (mio === turno ? pausa(/\?$/.test(part) ? 380 : 260) : null)), Promise.resolve());
  }

  async function decirNeural(text, o, lang, mio) {
    const url = await audioNeural(text, o, lang);
    if (mio !== turno) return;
    await new Promise((resolve) => {
      const a = new Audio(url);
      neural.audio = a;
      a.onended = resolve;
      a.onerror = resolve;
      a.onpause = resolve;
      a.play().catch(resolve);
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
    if (!synth && !neural.ok) return { aviso: true, texto: 'Este navegador no puede reproducir voces. Ábrelo en Chrome, Safari o Edge para escucharlas.' };
    if (!speech.ready()) return { aviso: false, texto: 'Toca ▶ para escuchar cada voz.' };
    if (neural.ok && nombreNeural(voz, lang)) return { aviso: false, texto: 'Suenan con voces naturales, como en las llamadas de verdad.' };
    if (!speech.hasLang(lang)) return { aviso: true, texto: `Tu navegador no tiene voz en ${l}, así que sonará con otra. En el producto, cada idioma tiene sus voces.` };
    const sinHombre = !elegir('antonio', lang).generoOk;
    const sinMujer = !elegir('elena', lang).generoOk;
    if (sinHombre || sinMujer) {
      return { aviso: true, texto: `Tu navegador no tiene voz de ${sinHombre ? 'hombre' : 'mujer'}, así que ${sinHombre ? 'Antonio' : 'ellas'} sonará con otra. En Microsoft Edge están todas.` };
    }
    const quien = elegir(voz, lang);
    if (quien && !quien.idiomaOk) {
      return { aviso: true, texto: `Tu navegador no tiene voz de ${persona(voz).g === 'm' ? 'hombre' : 'mujer'} en ${l}, así que ${persona(voz).nombre} lo leerá con una voz española. En Microsoft Edge están todas.` };
    }
    const d = speech.describe(voz, lang);
    if (d && !d.natural) return { aviso: false, texto: `Ahora suena con ${d.nombre}, una voz de tu navegador. En Microsoft Edge las voces suenan mucho más naturales.` };
    return { aviso: false, texto: `Ahora suena con ${d ? d.nombre : 'una voz de tu navegador'}.` };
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
        const gustos = temas.length ? ` Me ha contado que te encanta hablar de ${joinY(temas)}.` : '';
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
      voz: persona(S.voz).nombre,
      hora: S.mayor.hora,
      cuidador: S.cuidador.nombre.trim(),
      relacion: rel === 'Otro' ? '' : rel,
      gustos: S.gustos.concat(S.gustosExtra || []),
      evitar: S.evitar.concat(S.evitarExtra || []),
      personas: S.personas,
      meds: S.mayor.meds,
      memoria: (S.llamadas || []).slice(0, 3).map((c) => c.resumen ? `${fechaCorta(c.fecha)}: ${c.resumen.titular} Recordar: ${c.resumen.recordar}` : '').filter(Boolean)
    };
  }

  function guardarLlamada(S, llamada) {
    S.llamadas = [llamada].concat(S.llamadas || []).slice(0, MAX_LLAMADAS);
    save(S);
  }

  function fechaCorta(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' });
  }
  function horaCorta(iso) {
    return new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  }
  function duracion(seg) {
    const m = Math.floor(seg / 60);
    const s = Math.round(seg % 60);
    return m ? `${m} min${s >= 30 ? ' y medio' : ''}` : `${s} s`;
  }

  /* Modo demostración: guion sencillo para cuando no hay servidor con Claude
     (GitHub Pages o local sin clave). Reacciona a palabras clave. */
  const URGENTE = /(me he ca[ií]do|me ca[ií]|dolor (en el|de) pecho|me duele (mucho )?el pecho|no puedo respirar|me falta el aire|me ahogo|socorro)/i;
  const ADIOS = /(adi[oó]s|hasta mañana|tengo que colgar|te dejo|cuelgo)/i;
  const SIN_HAMBRE = /(no tengo hambre|no me apetece|no he comido|no como|me he saltado|no voy a comer|nada de comer|no ceno)/i;
  const TRISTE = /(triste|sola|solo|mal|cansad[ao]|aburrid[ao]|no he dormido|fatal)/i;
  const SI = /\b(s[ií]|ya|claro|por supuesto|me la he tomado|me lo he tomado)\b/i;
  const NO = /\b(no|todav[ií]a no|a[uú]n no|se me ha olvidado|se me olvid[oó])\b/i;

  function demoTurno(S, historial) {
    const p = perfil(S);
    const dichos = historial.filter((t) => t.rol === 'mayor');
    const ultimo = dichos.length ? dichos[dichos.length - 1].texto : '';
    const n = dichos.length;
    const med = p.meds[0];
    const quien = p.personas[0];
    const gusto = (p.gustos[0] || 'tus cosas').toLowerCase().replace(/^sus /, 'tus ').replace(/^su /, 'tu ');
    const adios = `Me ha encantado hablar contigo, ${p.nombre}. Mañana te llamo a las ${p.hora}. Cuídate mucho.`;
    if (URGENTE.test(ultimo)) {
      return { texto: `${p.nombre}, no te preocupes, estoy contigo. Si es una emergencia, llama ahora al 112. Yo aviso ahora mismo a ${p.cuidador || 'tu familia'} para que te llame.`, colgar: false, alerta: true };
    }
    if (n > 1 && ADIOS.test(ultimo)) return { texto: adios, colgar: true };
    if (n === 1) return { texto: TRISTE.test(ultimo) ? 'Vaya, lo siento. ¿Has podido descansar algo esta noche?' : 'Qué bien oírte. ¿Y qué tal has dormido esta noche?', colgar: false };
    if (n === 2) return { texto: '¿Y hoy qué vas a comer? ¿Has cocinado algo?', colgar: false };
    if (n === 3) {
      if (SIN_HAMBRE.test(ultimo)) return { texto: 'Vaya. Aunque no tengas mucha hambre, algo ligero te sentará bien, ¿eh? Un caldito o una fruta.' + (med ? ` Por cierto, ¿te has tomado ya el ${med.nombre}?` : ''), colgar: false };
      return { texto: 'Qué buena pinta.' + (med ? ` Por cierto, ¿te has tomado ya el ${med.nombre}?` : ` Cuéntame algo de ${gusto}.`), colgar: false };
    }
    if (n === 4) return { texto: quien ? `Muy bien. Oye, ¿y has sabido algo de ${quien.nombre}?` : `Muy bien. Cuéntame algo de ${gusto}, que me encanta escucharte.`, colgar: false };
    if (n === 5) return { texto: 'Qué bonito. Me alegra mucho que me lo cuentes.', colgar: false };
    return { texto: adios, colgar: true };
  }

  function demoResumen(S, historial) {
    const p = perfil(S);
    const dichos = historial.filter((t) => t.rol === 'mayor').map((t) => t.texto);
    const todo = dichos.join(' ');
    const urgente = URGENTE.test(todo);
    const comida = SIN_HAMBRE.test(todo) ? 'poco' : /(com[ií]|lentejas|sopa|potaje|cocid|guis|tortilla|pescado|pollo|arroz|caldo)/i.test(todo) ? 'bien' : 'no_se_sabe';
    const animo = TRISTE.test(todo) ? 'regular' : dichos.length ? 'bien' : 'no_se_sabe';
    const medicacion = p.meds.map((m) => {
      const i = historial.findIndex((t) => t.rol === 'yaya' && t.texto.includes(m.nombre));
      const r = i >= 0 && historial[i + 1] ? historial[i + 1].texto : '';
      return { nombre: m.nombre, tomada: !r ? 'no_se_sabe' : NO.test(r) && !SI.test(r) ? 'no' : SI.test(r) ? 'si' : 'no_se_sabe' };
    });
    const frase = dichos.slice().sort((a, b) => b.length - a.length)[0] || '';
    const bajo = todo.toLowerCase();
    const temas = p.gustos.filter((g) => bajo.includes(g.toLowerCase().replace(/^(sus|su|la|el|los|las) /, '')))
      .concat(p.personas.filter((x) => bajo.includes(x.nombre.toLowerCase())).map((x) => `${x.nombre}, ${x.rel}`))
      .slice(0, 3);
    const alerta = urgente ? { nivel: 'urgente', motivo: 'Ha contado algo que puede ser una emergencia.' }
      : comida === 'poco' ? { nivel: 'vigilar', motivo: 'Dice que no tiene hambre.' }
      : medicacion.some((m) => m.tomada === 'no') ? { nivel: 'vigilar', motivo: 'No se había tomado la medicación.' }
      : { nivel: 'ninguna', motivo: '' };
    const titular = urgente ? `Llama a ${p.nombre} ahora.`
      : comida === 'poco' ? `${p.nombre} está bien, pero hoy no tiene hambre.`
      : animo === 'regular' ? `${p.nombre} tiene el ánimo un poco bajo.`
      : `Un buen día para ${p.nombre}.`;
    return {
      titular, animo, animo_nota: animo === 'regular' ? 'Comentó que no se encuentra del todo bien.' : 'Habló con ganas.',
      comida, comida_nota: comida === 'poco' ? 'Dijo que no le apetece comer.' : comida === 'bien' ? 'Contó lo que iba a comer.' : 'No salió el tema.',
      medicacion, frase, temas: temas.length ? temas : ['Cómo ha dormido', 'La comida de hoy'],
      alerta, recordar: comida === 'poco' ? 'Preguntarle si ha comido algo.' : 'Preguntarle por lo que contó hoy.'
    };
  }

  window.Yaya = {
    DEFAULT, PLANES, LANGS, PERSONAS, SAMPLE, ICON,
    load, save, reset, ejemplo, clone, esc, joinY, persona,
    appLink, importFromHash, speech, greeting, notaVoces, hablado,
    perfil, guardarLlamada, fechaCorta, horaCorta, duracion, demoTurno, demoResumen
  };
})();
