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
    permisos: { resumen: true, frases: true, audio: false }
  };

  const EJEMPLO = {
    step: 7,
    alta: true,
    cuidador: { nombre: 'Laura', relacion: 'Hija', movil: '600 123 456', aviso: 'WhatsApp' },
    mayor: { nombre: 'Carmen', telefono: '958 123 456', hora: '11:30', meds: [{ nombre: 'Enalapril', hora: '09:00' }, { nombre: 'Sintrom', hora: '21:00' }] },
    gustos: ['Sus nietos', 'La cocina', 'Su pueblo', 'Las plantas'],
    personas: [{ nombre: 'Lucía', rel: 'su nieta' }, { nombre: 'Pepa', rel: 'su vecina' }]
  };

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

  const PERSONAS = [
    { id: 'elena', nombre: 'Elena', desc: 'Cálida y pausada', g: 'f', rate: 0.9, pitch: 1 },
    { id: 'marta', nombre: 'Marta', desc: 'Alegre y cercana', g: 'f', rate: 1.05, pitch: 1.15 },
    { id: 'antonio', nombre: 'Antonio', desc: 'Tranquilo y grave', g: 'm', rate: 0.92, pitch: 0.8 },
    { id: 'rosa', nombre: 'Rosa', desc: 'Dulce y paciente', g: 'f', rate: 0.85, pitch: 1.08 }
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

  /* Voces: usamos las del navegador. En el producto real serían voces propias. */
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  const NOVELTY = /(grandma|grandpa|eddy|flo\b|reed|rocko|sandy|shelley|bad news|bells|boing|bubbles|cellos|wobble|zarvox|trinoids|whisper|albert|jester|organ|superstar|good news|bahh|junior|ralph|kathy|fred)/i;
  const MALE = /(jorge|diego|juan|carlos|pablo|enrique|[aá]lvaro|miguel|jordi|david|daniel|tom\b|alex|rishi|aaron|arthur|oliver|ra[uú]l|andr[eé]s|george|james|ryan|guy|male|hombre)/i;
  const norm = (l) => l.toLowerCase().replace('_', '-');

  function langVoices(lang) {
    if (!synth) return [];
    const pref = LANGS[lang].code.toLowerCase();
    return synth.getVoices()
      .filter((v) => norm(v.lang).startsWith(lang) && !NOVELTY.test(v.name))
      .sort((a, b) => (norm(b.lang) === pref) - (norm(a.lang) === pref));
  }

  function voiceFor(pid, lang, offset) {
    let list = langVoices(lang);
    if (!list.length) list = langVoices('es');
    if (!list.length && synth) list = synth.getVoices();
    if (!list.length) return null;
    const p = persona(pid);
    const same = list.filter((v) => (p.g === 'm' ? MALE.test(v.name) : !MALE.test(v.name)));
    const pool = same.length ? same : list;
    const idx = PERSONAS.filter((x) => x.g === p.g).indexOf(p) + (offset || 0);
    return pool[idx % pool.length];
  }

  const speech = {
    supported: !!synth,
    key: null,
    listeners: [],
    onChange(fn) { this.listeners.push(fn); },
    emit() { this.listeners.forEach((fn) => fn()); },
    hasLang(lang) { return langVoices(lang).length > 0; },
    ready() { return !!synth && synth.getVoices().length > 0; },

    /* Dice un texto y resuelve cuando termina o se cancela. */
    say(text, opts) {
      const o = opts || {};
      return new Promise((resolve) => {
        if (!synth) { resolve(); return; }
        const p = persona(o.voz);
        const lang = o.idioma || 'es';
        const voice = voiceFor(o.voz, lang, o.offset);
        const parts = text.match(/[^.?!]+[.?!]+|[^.?!]+$/g) || [text];
        let done = false;
        const finish = () => { if (!done) { done = true; resolve(); } };
        parts.forEach((part, i) => {
          const u = new SpeechSynthesisUtterance(part.trim());
          if (voice) u.voice = voice;
          u.lang = voice ? voice.lang : LANGS[lang].code;
          u.rate = o.rate || p.rate;
          u.pitch = o.pitch || p.pitch;
          if (i === parts.length - 1) u.onend = finish;
          u.onerror = finish;
          synth.speak(u);
        });
        setTimeout(finish, 45000);
      });
    },

    /* Reproduce o para, según si esa misma clave ya está sonando. */
    toggle(key, text, opts) {
      if (!synth) return;
      const was = this.key;
      synth.cancel();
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
      if (synth) synth.cancel();
      if (this.key !== null) { this.key = null; this.emit(); }
    }
  };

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

  window.Yaya = {
    DEFAULT, PLANES, LANGS, PERSONAS, SAMPLE, ICON,
    load, save, reset, ejemplo, clone, esc, joinY, persona,
    appLink, importFromHash, speech, greeting
  };
})();
