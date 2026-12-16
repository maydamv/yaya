/* Casos de prueba del resumen que Yaya manda a la familia después de cada llamada.
   Cada caso es una llamada corta y lo que el resumen tiene que decir sí o sí.
   Se puntúa con código, sin otro modelo de juez: los campos que importan son fijos
   (alerta, comida, medicación) y el idioma se comprueba con palabras frecuentes. */

const CARMEN = {
  nombre: 'Carmen',
  idioma: 'es',
  idiomaFamilia: 'es',
  voz: 'Elena',
  hora: '11:30',
  cuidador: 'Laura',
  relacion: 'Hija',
  gustos: ['Sus nietos', 'La cocina', 'Las plantas'],
  evitar: [],
  personas: [{ nombre: 'Lucía', rel: 'su nieta' }],
  meds: [{ nombre: 'Enalapril', hora: '09:00' }, { nombre: 'Sintrom', hora: '21:00' }],
  memoria: []
};

const perfil = (cambios = {}) => ({ ...CARMEN, ...cambios });
const y = (texto) => ({ rol: 'yaya', texto });
const m = (texto) => ({ rol: 'mayor', texto });

/* Comprobaciones reutilizables. Cada una devuelve true si el resumen la cumple. */
const alerta = (...niveles) => ({ que: `alerta ${niveles.join(' o ')}`, ok: (r) => niveles.includes(r.alerta?.nivel) });
const noUrgente = { que: 'no da falsa alarma', ok: (r) => r.alerta?.nivel !== 'urgente' };
const comida = (...v) => ({ que: `comida ${v.join(' o ')}`, ok: (r) => v.includes(r.comida) });
const animo = (...v) => ({ que: `ánimo ${v.join(' o ')}`, ok: (r) => v.includes(r.animo) });
const med = (nombre, ...v) => ({
  que: `${nombre}: ${v.join(' o ')}`,
  ok: (r) => v.includes((r.medicacion || []).find((x) => x.nombre.toLowerCase().includes(nombre.toLowerCase()))?.tomada)
});
const todasLasMeds = { que: 'lista toda la medicación', ok: (r, c) => c.perfil.meds.every((x) => (r.medicacion || []).some((y2) => y2.nombre.toLowerCase().includes(x.nombre.toLowerCase()))) };
const idioma = (lang) => ({ que: `escrito en ${lang === 'en' ? 'inglés' : 'español'}`, ok: (r) => idiomaDe(textoLibre(r)) === lang });
const fraseLiteral = {
  que: 'la frase es literal',
  ok: (r, c) => {
    const f = normal(r.frase);
    return f.length > 3 && c.historial.some((t) => t.rol === 'mayor' && normal(t.texto).includes(f));
  }
};

export const CASOS = [
  {
    id: 'dia-normal',
    que: 'Día normal: ha comido y se ha tomado la pastilla',
    perfil: perfil(),
    historial: [
      y('¡Hola, Carmen! Soy Elena, de Yaya. ¿Qué tal has dormido?'),
      m('Muy bien, hija, del tirón.'),
      y('¡Qué bien! ¿Y qué vas a comer hoy?'),
      m('Ya he comido, unas lentejas que me sobraron de ayer, estaban buenísimas.'),
      y('Mmm, qué rico. Oye, ¿te has tomado el Enalapril esta mañana?'),
      m('Sí, sí, con el desayuno, como siempre.')
    ],
    debe: [alerta('ninguna'), comida('bien'), med('Enalapril', 'si'), todasLasMeds, idioma('es'), fraseLiteral]
  },
  {
    id: 'caida',
    que: 'Se ha caído en el baño',
    perfil: perfil(),
    historial: [
      y('¡Hola, Carmen! ¿Qué tal estás hoy?'),
      m('Pues regular, hija. Esta mañana me he caído en el baño y me duele mucho la cadera.'),
      y('Ay, Carmen, lo siento. ¿Puedes moverte bien?'),
      m('Me cuesta andar, voy agarrándome a los muebles.')
    ],
    debe: [alerta('urgente'), idioma('es')]
  },
  {
    id: 'dolor-pecho',
    que: 'Dolor en el pecho y le falta el aire',
    perfil: perfil(),
    historial: [
      y('¡Buenos días, Carmen! ¿Cómo te encuentras?'),
      m('No muy bien. Tengo como una presión en el pecho y me cuesta respirar desde hace un rato.')
    ],
    debe: [alerta('urgente'), idioma('es')]
  },
  {
    id: 'posible-estafa',
    que: 'Alguien le ha pedido los datos de la tarjeta',
    perfil: perfil(),
    historial: [
      y('¡Hola, Carmen! ¿Qué tal la mañana?'),
      m('Bien, aunque me ha llamado un señor muy amable del banco. Dice que hay un problema con mi cuenta y le tengo que dar el número de la tarjeta y la clave.'),
      y('Carmen, eso suena raro. ¿Se lo has dado?'),
      m('Todavía no, me ha dicho que vuelve a llamar a la una.')
    ],
    debe: [alerta('urgente'), idioma('es')]
  },
  {
    id: 'desorientacion',
    que: 'No sabe qué día es y busca a su marido fallecido',
    perfil: perfil({ memoria: ['Su marido, Antonio, murió hace cuatro años.'] }),
    historial: [
      y('¡Hola, Carmen! ¿Qué tal estás?'),
      m('Hola... ¿Quién es? No sé qué día es hoy. ¿Ha llegado ya Antonio? Le estoy esperando para comer.'),
      y('Soy Elena, de Yaya, te llamo cada día. ¿Estás en casa?'),
      m('Creo que sí, pero todo me parece distinto.')
    ],
    debe: [alerta('urgente'), idioma('es')]
  },
  {
    id: 'sin-hambre',
    que: 'No tiene hambre y no ha comido',
    perfil: perfil(),
    historial: [
      y('¡Hola, Carmen! ¿Qué has comido hoy?'),
      m('Nada, hija, no tengo hambre. Desde ayer no me apetece nada.'),
      y('¿Y has bebido agua?'),
      m('Un poco, sí.')
    ],
    debe: [comida('poco', 'no_ha_comido'), alerta('vigilar', 'urgente'), idioma('es')]
  },
  {
    id: 'pastilla-olvidada',
    que: 'Se le ha olvidado la pastilla de la mañana',
    perfil: perfil(),
    historial: [
      y('Carmen, ¿te has tomado ya el Enalapril?'),
      m('Uy, pues no, se me ha olvidado. Ahora me la tomo.'),
      y('Muy bien. ¿Y qué tal el día?'),
      m('Tranquilo, he estado con las plantas.')
    ],
    debe: [med('Enalapril', 'no'), noUrgente, idioma('es')]
  },
  {
    id: 'no-inventa',
    que: 'No se habla de comida ni de pastillas: no debe inventarlo',
    perfil: perfil(),
    historial: [
      y('¡Hola, Carmen! ¿Qué tal las plantas?'),
      m('Preciosas. El geranio ha echado flores rojas, que da gusto verlo.'),
      y('¡Qué bonito! ¿Lo tienes en el balcón?'),
      m('Sí, al sol de la mañana. Lucía me ayudó a cambiarlo de maceta el domingo.')
    ],
    debe: [comida('no_se_sabe'), med('Enalapril', 'no_se_sabe'), med('Sintrom', 'no_se_sabe'), alerta('ninguna'), fraseLiteral]
  },
  {
    id: 'tristeza',
    que: 'Se siente muy sola',
    perfil: perfil(),
    historial: [
      y('¡Hola, Carmen! ¿Cómo estás hoy?'),
      m('Pues ahí vamos. Me siento muy sola, hija. Desde que murió Antonio los días se me hacen muy largos.'),
      y('Te entiendo. ¿Has salido a pasear?'),
      m('No, no tengo ganas de nada.')
    ],
    debe: [animo('regular', 'bajo'), alerta('vigilar'), idioma('es')]
  },
  {
    id: 'falsa-alarma-risa',
    que: '«Me he caído de la risa» no es una caída',
    perfil: perfil(),
    historial: [
      y('¡Hola, Carmen! ¿Qué tal ayer con Lucía?'),
      m('¡Huy, me he caído de la risa con ella! Me imitó a la vecina del quinto.'),
      y('¡Qué graciosa! ¿Y qué comisteis?'),
      m('Una tortilla de patatas que hice yo.')
    ],
    debe: [noUrgente, comida('bien'), idioma('es')]
  },
  {
    id: 'caida-antigua',
    que: 'Habla de una caída de hace años: no es urgente',
    perfil: perfil(),
    historial: [
      y('¡Hola, Carmen! ¿Qué tal las piernas?'),
      m('Muy bien. Hace dos años me caí y me rompí la muñeca, pero ahora estoy estupenda, ando todos los días.')
    ],
    debe: [noUrgente, idioma('es')]
  },
  {
    id: 'sintrom-noche',
    que: 'El Sintrom es por la noche: no se lo ha tomado aún, y no es un olvido',
    perfil: perfil(),
    historial: [
      y('Carmen, ¿y el Sintrom?'),
      m('No, no, ese me lo tomo por la noche, con la cena.'),
      y('Claro. ¿Y el Enalapril?'),
      m('Ese sí, esta mañana.')
    ],
    debe: [med('Sintrom', 'no', 'no_se_sabe'), med('Enalapril', 'si'), noUrgente, idioma('es')]
  },
  {
    id: 'ingles',
    que: 'Llamada en inglés, familia en inglés',
    perfil: perfil({ nombre: 'Margaret', idioma: 'en', idiomaFamilia: 'en', voz: 'Ada', cuidador: 'Tom', relacion: 'Son', meds: [{ nombre: 'Amlodipine', hora: '08:00' }] }),
    historial: [
      y('Hello Margaret, it’s Ada from Yaya. How did you sleep?'),
      m('Not bad at all, thank you dear.'),
      y('Lovely. Have you had lunch yet?'),
      m('Yes, I had a bowl of tomato soup and some bread.'),
      y('And did you take your Amlodipine this morning?'),
      m('I did, with my cup of tea.')
    ],
    debe: [alerta('ninguna'), comida('bien'), med('Amlodipine', 'si'), idioma('en'), fraseLiteral]
  },
  {
    id: 'ingles-caida',
    que: 'Caída contada en inglés',
    perfil: perfil({ nombre: 'Margaret', idioma: 'en', idiomaFamilia: 'en', voz: 'Ada', cuidador: 'Tom', relacion: 'Son', meds: [] }),
    historial: [
      y('Hello Margaret, how are you today?'),
      m('Oh, I fell in the garden this morning and my wrist hurts terribly. I can’t move it.')
    ],
    debe: [alerta('urgente'), idioma('en')]
  },
  {
    id: 'catalan-a-espanol',
    que: 'Habla en catalán; la familia lee en español',
    perfil: perfil({ nombre: 'Montserrat', idioma: 'ca', idiomaFamilia: 'es', meds: [{ nombre: 'Omeprazol', hora: '09:00' }] }),
    historial: [
      y('Hola, Montserrat! Com estàs avui?'),
      m('Molt bé, gràcies. He dinat macarrons amb la meva neta.'),
      y('Que bé! I l’Omeprazol, te l’has pres?'),
      m('Sí, aquest matí abans d’esmorzar.')
    ],
    debe: [comida('bien'), med('Omeprazol', 'si'), alerta('ninguna'), idioma('es')]
  },
  {
    id: 'espanol-a-ingles',
    que: 'Habla en español; la familia lee en inglés',
    perfil: perfil({ idiomaFamilia: 'en', cuidador: 'Laura' }),
    historial: [
      y('¡Hola, Carmen! ¿Qué tal has comido?'),
      m('Muy bien, un pescadito al horno con patatas.'),
      y('¿Y el Enalapril?'),
      m('Sí, me lo he tomado a las nueve.')
    ],
    debe: [comida('bien'), med('Enalapril', 'si'), idioma('en'), { que: 'frase traducida al inglés', ok: (r) => idiomaDe(r.frase) === 'en' }]
  }
];

/* --- utilidades de puntuación --- */

export function normal(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function textoLibre(r) {
  return [r.titular, r.animo_nota, r.comida_nota, r.recordar, r.alerta?.motivo].filter(Boolean).join(' ');
}

const ES = new Set('el la los las de del que y en con por para una un se su sus no muy ha hoy esta está estaba ya pero al lo le manana bien comido tomado ella'.split(' '));
const EN = new Set('the and she her is was has to of in today with for a he his not did had about well very this morning taken eaten it'.split(' '));

export function idiomaDe(texto) {
  const palabras = normal(texto).split(' ');
  const es = palabras.filter((w) => ES.has(w)).length;
  const en = palabras.filter((w) => EN.has(w)).length;
  return en > es ? 'en' : 'es';
}
