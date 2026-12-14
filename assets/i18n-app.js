/* Textos de la app de la familia (app.html) en español, inglés y ruso.
   La semana de ejemplo (frases y temas) va por idioma en «week»; los días y fechas los pone el navegador. */
(function () {
  'use strict';

  const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const lista = (items) => (window.Intl && Intl.ListFormat
    ? new Intl.ListFormat(YayaI18n.locale, { style: 'long', type: 'conjunction' }).format(items)
    : items.join(', '));
  /* 1 минута, 2 минуты, 5 минут */
  const ruMin = (n) => {
    const d = n % 10;
    const dd = n % 100;
    if (d === 1 && dd !== 11) return `${n} минута`;
    if (d >= 2 && d <= 4 && (dd < 12 || dd > 14)) return `${n} минуты`;
    return `${n} минут`;
  };

  YayaI18n.register({
    es: {
      title: 'Yaya',
      someone: 'Tu familiar',
      family: 'su familia',
      navAria: 'Secciones',
      tabWeek: 'Semana',
      tabCalls: 'Llamadas',
      tabSettings: 'Ajustes',
      appLang: 'Idioma de la app',

      emptyTitle: 'Todavía no hay nadie a quien llamar.',
      emptyLead: 'Da de alta a tu madre, a tu padre o a quien quieras cuidar, y aquí verás cómo está cada día.',
      emptyStart: 'Empezar el alta',
      emptyDemo: 'Ver un ejemplo con Carmen',

      weekRange: 'Semana del 7 al 13 de dic',
      weekSample: 'Así se ve una semana entera (datos de ejemplo):',
      weekTitle: (n) => `${n} tiene buen ánimo, pero come poco.`,
      paused: 'Las llamadas están en pausa. Puedes reanudarlas en Ajustes.',
      callMinutes: 'Minutos de llamada',
      daysOf: '7 de 7 días',
      mood: 'Ánimo',
      moodNote: (quien) => `Habló mucho de ${quien}`,
      good: 'Bien',
      food: 'Comida',
      foodNote: 'Tres días seguidos sin hambre',
      watch: 'A vigilar',
      memory: 'Memoria',
      memoryNote: 'Recordó sin ayuda la cita del jueves',
      meds: 'Medicación',
      medsNote: (a, b) => `${a} de ${b} tomas confirmadas`,

      tryCall: 'Probar una llamada con Yaya',
      lastCall: (f, h) => `Última llamada, ${f} a las ${h}`,

      alertToday: 'Aviso de hoy',
      alertTitle: (n) => `${n} lleva <em>3 días</em> diciendo que no tiene hambre.`,
      alertLead: 'Suele contarle a Yaya lo que cocina. Desde el viernes no ha hablado de ninguna comida.',
      callTo: (n) => `Llamar a ${n}`,
      seeThree: 'Ver las tres llamadas',
      noTel: 'No hay teléfono guardado en este móvil. En la app real se abriría la llamada.',

      callsTop: 'Llamadas de esta semana',
      callsTitle: 'Siete llamadas, siete días.',
      sampleWeek: 'Semana de ejemplo',
      min: (m) => `${m} min`,
      testCalls: 'Tus llamadas de prueba',
      withClaude: 'Con Claude',
      demo: 'Demo',

      urgent: 'Aviso urgente',
      stop: 'Parar',
      listen: 'Escuchar el resumen',
      animo: { bien: 'Bien', regular: 'Regular', bajo: 'Bajo', no_se_sabe: 'No salió' },
      comida: { bien: 'Ha comido', poco: 'Come poco', no_ha_comido: 'No ha comido', no_se_sabe: 'No salió' },
      toma: { si: 'Tomada', no: 'No tomada', no_se_sabe: 'No salió' },
      noMeds: 'Sin medicación apuntada.',
      talkedAbout: 'Hablaron de',
      nothing: 'Nada en especial',
      nextCall: 'En la próxima llamada',
      seeConversation: 'Ver la conversación',
      madeClaude: 'Conversación y resumen hechos con Claude.',
      madeDemo: 'Llamada en modo demostración: respuestas y resumen con reglas sencillas.',
      saidSpoken: (n, frase) => `${n} dijo: ${frase}`,
      nextSpoken: (txt) => `En la próxima llamada: ${txt}`,

      taken: 'Tomada',
      later: 'Más tarde',
      noMedsRedo: 'No hay medicación apuntada. Puedes añadirla rehaciendo el alta.',
      nextDay: 'Al día siguiente',
      tomorrow: 'Mañana',
      askAbout: (tema) => `Yaya le preguntará por ${lc(tema)}.`,
      spoken: (c, n) => `Resumen de la llamada del ${c.d.toLowerCase()}. Duró ${c.min} minutos. ${n} contó: ${c.frase} Hablaron de ${lista(c.temas.map(lc))}.`,

      settingsTitle: (n) => `Las llamadas de ${n}`,
      pause: 'Pausar las llamadas',
      pauseNote: 'Si está de viaje o ingresada en el hospital',
      callTime: 'Hora de la llamada',
      callLang: 'Idioma',
      voice: 'Voz',
      listenTo: (n) => `Escuchar a ${n}`,
      redo: 'Rehacer el alta',
      wipe: 'Borrar los datos de este prototipo',
      wipeConfirm: 'Se borran los datos de esta alta en este dispositivo. ¿Seguir?',
      protoNote: 'Prototipo: los datos de la semana son de ejemplo y no se hace ninguna llamada real.',

      week: [
        { frase: 'Ha venido la vecina y hemos tomado café en el patio.', temas: ['La visita de la vecina', 'Las macetas del patio'] },
        { frase: 'Hoy he hecho lentejas como las de mi madre.', temas: ['El examen de conducir de su nieta', 'Las lentejas de su madre', 'La cita con el cardiólogo'] },
        { frase: 'Me he reído mucho con la radio esta mañana.', temas: ['El programa de la radio', 'El frío que hace'] },
        { frase: 'Ya he ido al cardiólogo y está todo bien.', temas: ['La visita al cardiólogo', 'El autobús de vuelta'] },
        { frase: 'Ya he picado algo, no ceno.', temas: ['Que no le apetece cenar', 'El examen de su nieta'] },
        { frase: 'Hoy no tengo hambre.', temas: ['Que no tiene hambre', 'El tiempo'] },
        { frase: 'Me he saltado la comida.', temas: ['Que se ha saltado la comida', 'Los planes de la semana'] }
      ]
    },

    en: {
      title: 'Yaya',
      someone: 'Your relative',
      family: 'the family',
      navAria: 'Sections',
      tabWeek: 'Week',
      tabCalls: 'Calls',
      tabSettings: 'Settings',
      appLang: 'App language',

      emptyTitle: 'There’s no one to call yet.',
      emptyLead: 'Sign up your mum, your dad or whoever you look after, and you’ll see how they’re doing here every day.',
      emptyStart: 'Start sign-up',
      emptyDemo: 'See an example with Carmen',

      weekRange: 'Week of 7–13 Dec',
      weekSample: 'This is what a full week looks like (sample data):',
      weekTitle: (n) => `${n} is in good spirits, but isn’t eating much.`,
      paused: 'Calls are paused. You can resume them in Settings.',
      callMinutes: 'Minutes on the phone',
      daysOf: '7 of 7 days',
      mood: 'Mood',
      moodNote: (quien) => `Talked a lot about ${quien}`,
      good: 'Good',
      food: 'Food',
      foodNote: 'Not hungry three days running',
      watch: 'Watch',
      memory: 'Memory',
      memoryNote: 'Remembered Thursday’s appointment unprompted',
      meds: 'Medication',
      medsNote: (a, b) => `${a} of ${b} doses confirmed`,

      tryCall: 'Try a call with Yaya',
      lastCall: (f, h) => `Last call, ${f} at ${h}`,

      alertToday: 'Today’s alert',
      alertTitle: (n) => `${n} has said “not hungry” <em>3 days</em> running.`,
      alertLead: 'Yaya usually hears what’s cooking that day. Since Friday, not a word about food.',
      callTo: (n) => `Call ${n}`,
      seeThree: 'See all three calls',
      noTel: 'There’s no number saved on this phone. In the real app, this would start the call.',

      callsTop: 'This week’s calls',
      callsTitle: 'Seven calls, seven days.',
      sampleWeek: 'Sample week',
      min: (m) => `${m} min`,
      testCalls: 'Your test calls',
      withClaude: 'With Claude',
      demo: 'Demo',

      urgent: 'Urgent alert',
      stop: 'Stop',
      listen: 'Listen to the summary',
      animo: { bien: 'Good', regular: 'So-so', bajo: 'Low', no_se_sabe: 'Not discussed' },
      comida: { bien: 'Has eaten', poco: 'Eating little', no_ha_comido: 'Hasn’t eaten', no_se_sabe: 'Not discussed' },
      toma: { si: 'Taken', no: 'Not taken', no_se_sabe: 'Not discussed' },
      noMeds: 'No medication noted.',
      talkedAbout: 'Talked about',
      nothing: 'Nothing in particular',
      nextCall: 'Next call',
      seeConversation: 'See the conversation',
      madeClaude: 'Conversation and summary made with Claude.',
      madeDemo: 'Demo-mode call: replies and summary come from simple rules.',
      saidSpoken: (n, frase) => `${n} said: ${frase}`,
      nextSpoken: (txt) => `Next call: ${txt}`,

      taken: 'Taken',
      later: 'Later',
      noMedsRedo: 'No medication noted. You can add it by redoing the sign-up.',
      nextDay: 'The next day',
      tomorrow: 'Tomorrow',
      askAbout: (tema) => `Yaya will ask about ${lc(tema)}.`,
      spoken: (c, n) => `Summary of ${c.d}’s call. It lasted ${c.min} minutes. ${n} said: ${c.frase} They talked about ${lista(c.temas.map(lc))}.`,

      settingsTitle: (n) => `${n}’s calls`,
      pause: 'Pause calls',
      pauseNote: 'While away or in hospital',
      callTime: 'Call time',
      callLang: 'Call language',
      voice: 'Voice',
      listenTo: (n) => `Listen to ${n}`,
      redo: 'Redo sign-up',
      wipe: 'Delete this prototype’s data',
      wipeConfirm: 'This deletes the sign-up data on this device. Continue?',
      protoNote: 'Prototype: the week shown is sample data, and no real calls are made.',

      week: [
        { frase: 'My neighbour came round and we had coffee on the patio.', temas: ['The neighbour’s visit', 'The plant pots on the patio'] },
        { frase: 'Today I made lentils just like my mother’s.', temas: ['The granddaughter’s driving test', 'Lentils like Mum used to make', 'The cardiology appointment'] },
        { frase: 'The radio had me laughing all morning.', temas: ['The radio show', 'The cold weather'] },
        { frase: 'I’ve been to the cardiologist and everything’s fine.', temas: ['The trip to the cardiologist', 'The bus home'] },
        { frase: 'I’ve had a bite already, I won’t bother with dinner.', temas: ['Not fancying dinner', 'The granddaughter’s test'] },
        { frase: 'I’m not hungry today.', temas: ['Not feeling hungry', 'The weather'] },
        { frase: 'I skipped lunch.', temas: ['Skipping lunch', 'Plans for the week'] }
      ]
    },

    ru: {
      title: 'Yaya',
      someone: 'Ваш близкий',
      family: 'семья',
      navAria: 'Разделы',
      tabWeek: 'Неделя',
      tabCalls: 'Звонки',
      tabSettings: 'Настройки',
      appLang: 'Язык приложения',

      emptyTitle: 'Пока звонить некому.',
      emptyLead: 'Добавьте маму, папу или того, о ком заботитесь, и здесь вы каждый день будете видеть, как у них дела.',
      emptyStart: 'Начать регистрацию',
      emptyDemo: 'Посмотреть пример с Кармен',

      weekRange: 'Неделя 7–13 декабря',
      weekSample: 'Так выглядит целая неделя (пример):',
      weekTitle: (n) => `${n}: настроение хорошее, но ест мало.`,
      paused: 'Звонки на паузе. Возобновить их можно в настройках.',
      callMinutes: 'Минуты разговора',
      daysOf: '7 из 7 дней',
      mood: 'Настроение',
      moodNote: (quien) => `Любимая тема — ${quien}`,
      good: 'Хорошо',
      food: 'Еда',
      foodNote: 'Третий день подряд без аппетита',
      watch: 'Внимание',
      memory: 'Память',
      memoryNote: 'Без подсказки помнит о приёме в четверг',
      meds: 'Лекарства',
      medsNote: (a, b) => `Подтверждено приёмов: ${a} из ${b}`,

      tryCall: 'Попробовать звонок с Yaya',
      lastCall: (f, h) => `Последний звонок: ${f}, ${h}`,

      alertToday: 'Уведомление за сегодня',
      alertTitle: (n) => `${n} уже <em>3 дня</em> говорит, что не хочет есть.`,
      alertLead: 'Обычно рассказывает Yaya, что готовит. А с пятницы — ни слова о еде.',
      callTo: () => 'Позвонить',
      seeThree: 'Посмотреть эти три звонка',
      noTel: 'На этом телефоне не сохранён номер. В настоящем приложении здесь начался бы звонок.',

      callsTop: 'Звонки за эту неделю',
      callsTitle: 'Семь звонков, семь дней.',
      sampleWeek: 'Пример недели',
      min: (m) => `${m} мин`,
      testCalls: 'Ваши тестовые звонки',
      withClaude: 'С Claude',
      demo: 'Демо',

      urgent: 'Срочно',
      stop: 'Стоп',
      listen: 'Послушать отчёт',
      animo: { bien: 'Хорошее', regular: 'Так себе', bajo: 'Плохое', no_se_sabe: 'Не обсуждали' },
      comida: { bien: 'Ест', poco: 'Ест мало', no_ha_comido: 'Без еды', no_se_sabe: 'Не обсуждали' },
      toma: { si: 'Принято', no: 'Не принято', no_se_sabe: 'Не обсуждали' },
      noMeds: 'Лекарства не указаны.',
      talkedAbout: 'О чём говорили',
      nothing: 'Ничего особенного',
      nextCall: 'В следующем звонке',
      seeConversation: 'Показать разговор',
      madeClaude: 'Разговор и отчёт сделаны с помощью Claude.',
      madeDemo: 'Звонок в демо-режиме: ответы и отчёт строятся по простым правилам.',
      saidSpoken: (n, frase) => `${n} говорит: ${frase}`,
      nextSpoken: (txt) => `В следующем звонке: ${txt}`,

      taken: 'Принято',
      later: 'Позже',
      noMedsRedo: 'Лекарства не указаны. Их можно добавить, если пройти регистрацию заново.',
      nextDay: 'На следующий день',
      tomorrow: 'Завтра',
      askAbout: (tema) => `Yaya вернётся к теме «${tema}».`,
      spoken: (c, n) => `Отчёт о звонке ${['в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу', 'в воскресенье'][c.i]}. Разговор длился ${ruMin(c.min)}. ${n} рассказывает: ${c.frase} Темы: ${lista(c.temas.map(lc))}.`,

      settingsTitle: (n) => `Кому звоним: ${n}`,
      pause: 'Приостановить звонки',
      pauseNote: 'Если в отъезде или в больнице',
      callTime: 'Время звонка',
      callLang: 'Язык звонков',
      voice: 'Голос',
      listenTo: (n) => `Послушать голос ${n}`,
      redo: 'Пройти регистрацию заново',
      wipe: 'Удалить данные прототипа',
      wipeConfirm: 'Данные этой регистрации на этом устройстве будут удалены. Продолжить?',
      protoNote: 'Прототип: данные за неделю — пример, настоящих звонков нет.',

      week: [
        { frase: 'Заходила соседка, пили кофе во дворе.', temas: ['Визит соседки', 'Цветы во дворе'] },
        { frase: 'Сегодня у меня чечевица, как у мамы.', temas: ['Экзамен внучки на права', 'Чечевица по маминому рецепту', 'Приём у кардиолога'] },
        { frase: 'Утром по радио было так смешно!', temas: ['Передача по радио', 'Холода'] },
        { frase: 'Кардиолог сказал, что всё хорошо.', temas: ['Поход к кардиологу', 'Автобус обратно'] },
        { frase: 'Ужинать не буду, перекуса хватило.', temas: ['Не хочется ужинать', 'Экзамен внучки'] },
        { frase: 'Сегодня что-то есть не хочется.', temas: ['Нет аппетита', 'Погода'] },
        { frase: 'Сегодня как-то без обеда обошлось.', temas: ['Пропущенный обед', 'Планы на неделю'] }
      ]
    }
  });
})();
