/* Textos de la web en español, inglés y ruso. Las demás páginas siguen en español. */
(function () {
  'use strict';

  const TEXTS = {
    es: {
      title: 'Yaya · Una llamada cada día para quien vive solo',
      metaDesc: 'Yaya llama cada día a tu madre o a tu padre, charla un rato y te cuenta cómo está.',
      langAria: 'Idioma de la web',
      navAria: 'Secciones',
      navHow: 'Cómo funciona',
      navAlerts: 'Avisos',
      navVoices: 'Voces',
      navPrice: 'Precio',
      navTalk: 'Habla con Yaya',
      cta: 'Empezar la semana gratis',
      heroTitle: 'Alguien llama a tu madre cada día y te cuenta cómo está.',
      heroSub: 'Yaya es una voz con inteligencia artificial que charla diez minutos con ella por teléfono, le recuerda sus pastillas y te avisa si algo cambia.',
      listen: 'Escuchar una llamada',
      heroFine: 'Ella no instala nada. Yaya la llama a su teléfono de siempre. <a href="llamada.html" style="color:var(--green);font-weight:600">Prueba a hablar con Yaya</a>',
      callAria: 'Ejemplo de una llamada de Yaya con Carmen',
      carmen: 'Carmen',
      callWhen: 'Su fijo, martes a las 11:30',
      calling: 'Llamando…',
      live: 'En llamada',
      liveSound: 'En llamada, con sonido',
      ended: 'Llamada terminada. Y a ti te llega esto:',
      replay: 'Ver otra vez',
      goodDay: 'Un buen día para Carmen',
      toastBody: 'Hablaron 9 min. Hizo lentejas, se acordó de Lucía y se tomó el Enalapril.',
      lines: [
        'Buenos días, Carmen. ¿Qué tal has dormido?',
        'Bien, hija. Hoy he hecho lentejas como las de mi madre.',
        '¡Qué ricas! ¿Les has puesto laurel, como ella?',
        'Claro. Y el viernes viene Lucía, que se examina del carné.',
        'Mañana me cuentas cómo le ha ido. ¿Te has tomado el Enalapril?',
        'Sí, con el desayuno.'
      ],
      dayTitle: 'Un día con Yaya',
      dayLead: 'Diez minutos de conversación para ella. Un mensaje corto para ti.',
      t1h: 'Suena su teléfono de siempre',
      t1p: 'Sin app ni pantallas. Carmen descuelga y al otro lado está la misma voz de todos los días.',
      t2h: 'Hablan de lo suyo',
      t2p: 'De sus nietos, de lo que cocina, del pueblo. Yaya le recuerda las pastillas y la cita del médico.',
      t3h: 'Te llega el resumen',
      t3p: 'Cómo está de ánimo, si ha comido, si se ha tomado la medicación y la frase del día.',
      t4time: 'Dom.',
      t4h: 'Ves la semana entera',
      t4p: 'Para comparar con las anteriores. Si algo cambia antes del domingo, lo sabes ese mismo día.',
      alertsTitle: 'Lo que te llega al móvil',
      alertsLead: 'Un mensaje después de cada llamada, y uno distinto cuando hace falta que hagas algo.',
      a1when: 'Después de cada llamada',
      a1p: 'Hablaron 9 min. Hizo lentejas, se acordó de la cita del jueves y se tomó el Enalapril.',
      a2when: 'Si no contesta',
      a2t: 'Carmen no coge el teléfono',
      a2p: 'La hemos llamado a las 11:30 y a las 11:45. Volvemos a probar a las 12:30.',
      a3when: 'Si algo cambia',
      a3t: 'Tercer día sin hambre',
      a3p: 'Hoy dice que se ha saltado la comida. Toca para ver qué ha dicho estos días.',
      a4when: 'Si es urgente',
      a4t: 'Carmen se ha caído',
      a4p: 'Está consciente y hablando con Yaya. Llámala ya; seguimos con ella en la línea.',
      voicesTitle: 'Siempre la misma voz',
      voicesLead: 'Tú eliges cuál y en qué idioma. Así Carmen la reconoce desde el primer «hola».',
      callLang: 'Idioma de las llamadas',
      listenTo: (n) => `Escuchar a ${n}`,
      voiceNote: 'Toca el botón de cada voz para escucharla. En este prototipo suenan las voces de tu navegador.',
      desc: { elena: 'Cálida y pausada', marta: 'Alegre y cercana', antonio: 'Tranquilo y grave', rosa: 'Dulce y paciente' },
      wordTitle: 'Carmen tiene la última palabra',
      w1h: 'Sabe con quién habla',
      w1p: 'En la primera llamada, Yaya le dice que es una inteligencia artificial y le pide permiso para llamarla.',
      w2h: 'Puede decir que no',
      w2p: 'Si no quiere, no volvemos a llamar. Y puede pedirle a Yaya que pare cuando quiera.',
      w3h: 'Decide qué ves tú',
      w3p: 'Tú recibes el resumen. El audio de las llamadas solo se comparte si ella dice que sí.',
      priceTitle: 'La primera semana corre de nuestra cuenta',
      priceLead: 'Después, menos de lo que cuesta un café a la semana. Cancelas cuando quieras.',
      monthly: 'Mensual',
      perMonth: 'al mes',
      yearly: 'Anual',
      perYear: 'al año, 2 meses gratis',
      inc1: 'Una llamada cada día, a su hora',
      inc2: 'Resumen semanal y avisos al momento',
      inc3: 'Recordatorios de medicación y citas',
      inc4: 'Hasta 4 familiares en la misma cuenta',
      footer: 'Prototipo de clase: no hace llamadas reales ni cobra nada. Yaya no es un servicio médico ni sustituye a la teleasistencia.'
    },

    en: {
      title: 'Yaya · A daily call for a parent who lives alone',
      metaDesc: 'Yaya calls your mum or dad every day, chats for a while and tells you how they are.',
      langAria: 'Website language',
      navAria: 'Sections',
      navHow: 'How it works',
      navAlerts: 'Alerts',
      navVoices: 'Voices',
      navPrice: 'Pricing',
      navTalk: 'Talk to Yaya',
      cta: 'Start your free week',
      heroTitle: 'Someone calls your mum every day and tells you how she’s doing.',
      heroSub: 'Yaya is an AI voice that chats with her on the phone for ten minutes, reminds her to take her pills and lets you know if anything changes.',
      listen: 'Listen to a call',
      heroFine: 'She doesn’t install anything. Yaya calls her usual phone. <a href="llamada.html" style="color:var(--green);font-weight:600">Try talking to Yaya</a>',
      callAria: 'An example Yaya call with Carmen',
      carmen: 'Carmen',
      callWhen: 'Her landline, Tuesday at 11:30',
      calling: 'Calling…',
      live: 'On the call',
      liveSound: 'On the call, sound on',
      ended: 'Call ended. And this is what you get:',
      replay: 'Watch again',
      goodDay: 'A good day for Carmen',
      toastBody: 'They talked for 9 min. She made lentils, remembered Lucía and took her Enalapril.',
      lines: [
        'Good morning, Carmen. How did you sleep?',
        'Fine, love. Today I made lentils just like my mother’s.',
        'Lovely! Did you add a bay leaf, like she did?',
        'Of course. And on Friday Lucía is coming. She has her driving test.',
        'Tell me tomorrow how it went. Have you taken your Enalapril?',
        'Yes, with breakfast.'
      ],
      dayTitle: 'A day with Yaya',
      dayLead: 'Ten minutes of conversation for her. A short message for you.',
      t1h: 'Her usual phone rings',
      t1p: 'No app, no screens. Carmen picks up and hears the same voice as every day.',
      t2h: 'They talk about her things',
      t2p: 'Her grandchildren, what she’s cooking, her village. Yaya reminds her of her pills and her doctor’s appointment.',
      t3h: 'You get the summary',
      t3p: 'Her mood, whether she has eaten, whether she took her medication, and the quote of the day.',
      t4time: 'Sun.',
      t4h: 'You see the whole week',
      t4p: 'To compare it with earlier weeks. If something changes before Sunday, you hear about it the same day.',
      alertsTitle: 'What lands on your phone',
      alertsLead: 'A message after every call, and a different one when you need to do something.',
      a1when: 'After every call',
      a1p: 'They talked for 9 min. She made lentils, remembered Thursday’s appointment and took her Enalapril.',
      a2when: 'If she doesn’t answer',
      a2t: 'Carmen isn’t picking up',
      a2p: 'We called her at 11:30 and 11:45. We’ll try again at 12:30.',
      a3when: 'If something changes',
      a3t: 'Third day without an appetite',
      a3p: 'Today she says she skipped lunch. Tap to see what she has said over the last few days.',
      a4when: 'If it’s urgent',
      a4t: 'Carmen has fallen',
      a4p: 'She’s conscious and talking to Yaya. Call her now; we’re staying on the line with her.',
      voicesTitle: 'Always the same voice',
      voicesLead: 'You choose which one and in what language, so Carmen knows it from the very first “hello”.',
      callLang: 'Call language',
      listenTo: (n) => `Listen to ${n}`,
      voiceNote: 'Tap each voice’s button to hear it. In this prototype they play with your browser’s voices.',
      desc: { elena: 'Warm and unhurried', marta: 'Cheerful and friendly', antonio: 'Calm and deep', rosa: 'Gentle and patient' },
      wordTitle: 'Carmen has the final say',
      w1h: 'She knows who she’s talking to',
      w1p: 'On the first call, Yaya tells her it is an artificial intelligence and asks for her permission to call.',
      w2h: 'She can say no',
      w2p: 'If she doesn’t want it, we don’t call again. And she can ask Yaya to stop whenever she likes.',
      w3h: 'She decides what you see',
      w3p: 'You get the summary. The call audio is only shared if she says yes.',
      priceTitle: 'The first week is on us',
      priceLead: 'After that, less than a coffee a week. Cancel anytime.',
      monthly: 'Monthly',
      perMonth: 'a month',
      yearly: 'Yearly',
      perYear: 'a year, 2 months free',
      inc1: 'A call every day, at her usual time',
      inc2: 'A weekly summary and instant alerts',
      inc3: 'Medication and appointment reminders',
      inc4: 'Up to 4 family members on one account',
      footer: 'A class prototype: it makes no real calls and charges nothing. Yaya is not a medical service and does not replace telecare.'
    },

    ru: {
      title: 'Yaya · Ежедневный звонок для тех, кто живёт один',
      metaDesc: 'Yaya каждый день звонит вашей маме или папе, немного болтает с ними и рассказывает вам, как они.',
      langAria: 'Язык сайта',
      navAria: 'Разделы',
      navHow: 'Как это работает',
      navAlerts: 'Уведомления',
      navVoices: 'Голоса',
      navPrice: 'Цена',
      navTalk: 'Поговорить с Yaya',
      cta: 'Начать бесплатную неделю',
      heroTitle: 'Кто-то звонит вашей маме каждый день и рассказывает вам, как она.',
      heroSub: 'Yaya — голос с искусственным интеллектом. Он десять минут беседует с ней по телефону, напоминает о таблетках и сообщает вам, если что-то изменилось.',
      listen: 'Послушать звонок',
      heroFine: 'Ей ничего не нужно устанавливать: Yaya звонит на её обычный телефон. <a href="llamada.html" style="color:var(--green);font-weight:600">Попробуйте поговорить с Yaya</a>',
      callAria: 'Пример звонка Yaya Кармен',
      carmen: 'Кармен',
      callWhen: 'Домашний телефон, вторник, 11:30',
      calling: 'Звоним…',
      live: 'Идёт разговор',
      liveSound: 'Идёт разговор, со звуком',
      ended: 'Звонок окончен. А вам приходит вот это:',
      replay: 'Посмотреть ещё раз',
      goodDay: 'У Кармен хороший день',
      toastBody: 'Говорили 9 минут. Сварила чечевицу, вспомнила о Лусии и приняла эналаприл.',
      lines: [
        'Доброе утро, Кармен. Как вам спалось?',
        'Хорошо, дочка. Сегодня сварила чечевицу, как у мамы.',
        'Как вкусно! А лавровый лист положили, как она?',
        'Конечно. А в пятницу приедет Лусия, у неё экзамен на права.',
        'Завтра расскажете, как она сдала. Вы приняли эналаприл?',
        'Да, за завтраком.'
      ],
      dayTitle: 'Один день с Yaya',
      dayLead: 'Десять минут разговора для неё. Короткое сообщение для вас.',
      t1h: 'Звонит её обычный телефон',
      t1p: 'Никаких приложений и экранов. Кармен берёт трубку и слышит тот же голос, что и каждый день.',
      t2h: 'Говорят о своём',
      t2p: 'О внуках, о том, что она готовит, о родной деревне. Yaya напоминает ей о таблетках и о приёме у врача.',
      t3h: 'Вам приходит отчёт',
      t3p: 'Какое у неё настроение, поела ли она, приняла ли лекарства, и фраза дня.',
      t4time: 'Вс',
      t4h: 'Вы видите всю неделю',
      t4p: 'Чтобы сравнить с прошлыми. Если что-то изменится до воскресенья, вы узнаете об этом в тот же день.',
      alertsTitle: 'Что приходит вам на телефон',
      alertsLead: 'Сообщение после каждого звонка — и другое, когда от вас что-то нужно.',
      a1when: 'После каждого звонка',
      a1p: 'Говорили 9 минут. Сварила чечевицу, вспомнила о приёме в четверг и приняла эналаприл.',
      a2when: 'Если она не отвечает',
      a2t: 'Кармен не берёт трубку',
      a2p: 'Мы звонили ей в 11:30 и в 11:45. Попробуем снова в 12:30.',
      a3when: 'Если что-то меняется',
      a3t: 'Третий день без аппетита',
      a3p: 'Сегодня говорит, что пропустила обед. Нажмите, чтобы посмотреть, что она говорила в последние дни.',
      a4when: 'Если срочно',
      a4t: 'Кармен упала',
      a4p: 'Она в сознании и разговаривает с Yaya. Позвоните ей сейчас; мы остаёмся с ней на линии.',
      voicesTitle: 'Всегда один и тот же голос',
      voicesLead: 'Вы выбираете, какой и на каком языке. Так Кармен узнаёт его с первого «алло».',
      callLang: 'Язык звонков',
      listenTo: (n) => `Послушать голос ${n}`,
      voiceNote: 'Нажмите кнопку у каждого голоса, чтобы его послушать. В этом прототипе звучат голоса вашего браузера.',
      desc: { elena: 'Тёплый и неторопливый', marta: 'Весёлый и душевный', antonio: 'Спокойный и низкий', rosa: 'Мягкий и терпеливый' },
      wordTitle: 'Последнее слово — за Кармен',
      w1h: 'Она знает, с кем говорит',
      w1p: 'В первом звонке Yaya говорит, что это искусственный интеллект, и спрашивает разрешения звонить.',
      w2h: 'Она может отказаться',
      w2p: 'Если она не хочет, мы больше не звоним. И она может попросить Yaya остановиться в любой момент.',
      w3h: 'Она решает, что видите вы',
      w3p: 'Вы получаете отчёт. Запись звонков передаётся, только если она согласна.',
      priceTitle: 'Первая неделя — за наш счёт',
      priceLead: 'Потом — меньше, чем чашка кофе в неделю. Отменить можно в любой момент.',
      monthly: 'На месяц',
      perMonth: 'в месяц',
      yearly: 'На год',
      perYear: 'в год, 2 месяца в подарок',
      inc1: 'Звонок каждый день в её время',
      inc2: 'Еженедельный отчёт и мгновенные уведомления',
      inc3: 'Напоминания о лекарствах и приёмах у врача',
      inc4: 'До 4 родственников в одном аккаунте',
      footer: 'Учебный прототип: он не совершает настоящих звонков и ничего не списывает. Yaya — не медицинская услуга и не заменяет службу социальной тревожной кнопки.'
    }
  };

  const LABELS = { es: 'ES', en: 'EN', ru: 'RU' };
  const NAMES = { es: 'Español', en: 'English', ru: 'Русский' };
  const STORE = 'yaya-web-lang';

  function initial() {
    const q = new URLSearchParams(location.search).get('lang');
    if (TEXTS[q]) return q;
    try {
      const saved = localStorage.getItem(STORE);
      if (TEXTS[saved]) return saved;
    } catch (e) { /* sin almacenamiento */ }
    const nav = (navigator.languages || [navigator.language || 'es']).map((l) => String(l).slice(0, 2).toLowerCase());
    return nav.find((l) => TEXTS[l]) || 'es';
  }

  let lang = initial();
  const listeners = [];

  function apply() {
    const t = TEXTS[lang];
    document.documentElement.lang = lang;
    document.title = t.title;
    const meta = document.querySelector('meta[name=description]');
    if (meta) meta.content = t.metaDesc;
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t[el.dataset.i18n]; });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = t[el.dataset.i18nHtml]; });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => { el.setAttribute('aria-label', t[el.dataset.i18nAria]); });
    document.querySelectorAll('[data-site-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.siteLang === lang)));
  }

  function set(next) {
    if (!TEXTS[next] || next === lang) return;
    lang = next;
    try { localStorage.setItem(STORE, lang); } catch (e) { /* sin almacenamiento */ }
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url);
    apply();
    listeners.forEach((fn) => fn(lang));
  }

  function selector() {
    return Object.keys(TEXTS).map((k) =>
      `<button type="button" data-site-lang="${k}" lang="${k}" title="${NAMES[k]}" aria-pressed="${k === lang}">${LABELS[k]}</button>`).join('');
  }

  window.YayaWeb = {
    get lang() { return lang; },
    t: (key) => TEXTS[lang][key],
    set, apply, selector,
    onChange: (fn) => listeners.push(fn)
  };
})();
