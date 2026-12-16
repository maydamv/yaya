/* El email que recibe la familia cuando termina una llamada.
   Lo usan /api/aviso (Vercel) y el servidor local. Envía con Resend si hay RESEND_API_KEY;
   sin clave devuelve el email ya montado para verlo, sin mandarlo (modo prueba). */

const TEXTOS = {
  es: {
    urgente: 'Urgente', vigilar: 'Para tener en cuenta',
    asunto: (n, tit) => `Yaya · ${n}: ${tit}`,
    asuntoUrgente: (n, motivo) => `⚠ Urgente · ${n}: ${motivo}`,
    hola: (c) => (c ? `Hola, ${c}:` : 'Hola:'),
    intro: (n) => `${n} acaba de hablar con Yaya. Esto es lo que ha contado.`,
    dijo: (n) => `${n} dijo`,
    animo: 'Ánimo', comida: 'Comida', meds: 'Medicación', temas: 'Habló de', manana: 'Mañana le preguntará',
    valores: {
      bien: 'Bien', regular: 'Regular', bajo: 'Bajo', poco: 'Poco', no_ha_comido: 'No ha comido', no_se_sabe: 'No salió',
      si: 'Tomada', no: 'No tomada'
    },
    ninguna: 'Sin medicación apuntada',
    pie: 'Te llega porque diste de alta a tu familiar en Yaya. Yaya es una inteligencia artificial: ante una emergencia, llama al 112.'
  },
  en: {
    urgente: 'Urgent', vigilar: 'Worth keeping an eye on',
    asunto: (n, tit) => `Yaya · ${n}: ${tit}`,
    asuntoUrgente: (n, motivo) => `⚠ Urgent · ${n}: ${motivo}`,
    hola: (c) => (c ? `Hi ${c},` : 'Hi,'),
    intro: (n) => `${n} has just talked to Yaya. Here is how it went.`,
    dijo: (n) => `${n} said`,
    animo: 'Mood', comida: 'Food', meds: 'Medication', temas: 'Talked about', manana: 'Tomorrow Yaya will ask',
    valores: {
      bien: 'Good', regular: 'So-so', bajo: 'Low', poco: 'Not much', no_ha_comido: 'Hasn’t eaten', no_se_sabe: 'Didn’t come up',
      si: 'Taken', no: 'Not taken'
    },
    ninguna: 'No medication on file',
    pie: 'You get this because you signed your relative up to Yaya. Yaya is an AI: in an emergency, call 999 or 112.'
  }
};

const EMAIL = /^[^\s@<>()",;:]{1,64}@[^\s@<>()",;:]{1,190}\.[a-z]{2,24}$/i;
const corto = (v, max = 300) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const esc = (s) => corto(s, 600).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const conNota = (valor, nota) => (corto(nota) ? `${valor}. ${corto(nota)}` : valor);

export function emailValido(v) {
  return typeof v === 'string' && v.length <= 254 && EMAIL.test(v.trim());
}

/* Monta asunto, HTML y texto plano a partir del resumen. Todo lo que viene de fuera se acota y se escapa. */
export function montarEmail({ nombre, cuidador, lang, resumen: r }) {
  const T = TEXTOS[lang] || TEXTOS.es;
  const n = corto(nombre, 60) || 'Carmen';
  const nivel = ['urgente', 'vigilar'].includes(r?.alerta?.nivel) ? r.alerta.nivel : 'ninguna';
  const val = (v) => T.valores[v] || corto(v, 40);
  const meds = Array.isArray(r?.medicacion) && r.medicacion.length
    ? r.medicacion.slice(0, 10).map((m) => `${corto(m?.nombre, 60)}: ${val(m?.tomada)}`) : [T.ninguna];
  const temas = (Array.isArray(r?.temas) ? r.temas.slice(0, 6) : []).map((x) => corto(x, 80)).filter(Boolean);

  const asunto = nivel === 'urgente'
    ? T.asuntoUrgente(n, corto(r.alerta.motivo, 90) || T.urgente)
    : T.asunto(n, corto(r?.titular, 110));

  const filas = [
    [T.animo, conNota(val(r?.animo), r?.animo_nota)],
    [T.comida, conNota(val(r?.comida), r?.comida_nota)],
    [T.meds, meds.join(' · ')],
    temas.length ? [T.temas, temas.join(', ')] : null,
    r?.recordar ? [T.manana, corto(r.recordar)] : null
  ].filter(Boolean);

  const color = nivel === 'urgente' ? '#B3261E' : '#9A6B00';
  const fondo = nivel === 'urgente' ? '#FCEDEB' : '#FBF3E0';
  const aviso = nivel === 'ninguna' ? '' : `
        <tr><td style="padding:0 28px 18px"><div style="background:${fondo};border-left:4px solid ${color};border-radius:8px;padding:12px 14px;color:#1F2A24;font-size:15px;line-height:22px">
          <b style="color:${color}">${nivel === 'urgente' ? T.urgente : T.vigilar}.</b> ${esc(r.alerta.motivo)}</div></td></tr>`;

  const html = `<!DOCTYPE html><html lang="${lang === 'en' ? 'en' : 'es'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(asunto)}</title></head>
<body style="margin:0;background:#F4F1EA;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#1F2A24">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F1EA;padding:24px 12px"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff;border-radius:16px">
      <tr><td style="padding:24px 28px 8px;font-size:22px;font-weight:800;color:#2F5D46;letter-spacing:-.02em">yaya</td></tr>
      <tr><td style="padding:0 28px 6px;font-size:15px;line-height:22px;color:#55625B">${esc(T.hola(corto(cuidador, 60)))} ${esc(T.intro(n))}</td></tr>
      <tr><td style="padding:6px 28px 18px;font-size:22px;line-height:28px;font-weight:700">${esc(r?.titular)}</td></tr>${aviso}
      ${r?.frase ? `<tr><td style="padding:0 28px 18px"><div style="font-size:13px;color:#55625B;text-transform:uppercase;letter-spacing:.06em;font-weight:600">${esc(T.dijo(n))}</div>
        <div style="font-size:17px;line-height:25px;font-style:italic;margin-top:4px">“${esc(r.frase)}”</div></td></tr>` : ''}
      <tr><td style="padding:0 28px 24px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
        ${filas.map(([k, v]) => `<tr><td style="padding:10px 0;border-top:1px solid #E6E1D6;font-size:13px;color:#55625B;width:34%;vertical-align:top">${esc(k)}</td><td style="padding:10px 0;border-top:1px solid #E6E1D6;font-size:15px;line-height:21px">${esc(v)}</td></tr>`).join('')}
      </table></td></tr>
      <tr><td style="padding:16px 28px 24px;border-top:1px solid #E6E1D6;font-size:12px;line-height:18px;color:#7A857F">${esc(T.pie)}</td></tr>
    </table>
  </td></tr></table>
</body></html>`;

  const texto = [
    `${T.hola(corto(cuidador, 60))} ${T.intro(n)}`, '', corto(r?.titular),
    nivel === 'ninguna' ? '' : `${nivel === 'urgente' ? T.urgente : T.vigilar}: ${corto(r.alerta.motivo)}`,
    r?.frase ? `${T.dijo(n)}: “${corto(r.frase)}”` : '', '',
    ...filas.map(([k, v]) => `${k}: ${v}`), '', T.pie
  ].filter((l, i, a) => l || a[i - 1]).join('\n');

  return { asunto, html, texto, urgente: nivel === 'urgente' };
}

/* Envía con Resend. Devuelve { id } o lanza un error con el estado HTTP. */
export async function enviarConResend({ para, asunto, html, texto }) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.AVISO_FROM || 'Yaya <onboarding@resend.dev>',
      to: [para], subject: asunto, html, text: texto
    })
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error(body?.message || `Resend respondió ${r.status}`);
    e.status = r.status;
    throw e;
  }
  return { id: body.id };
}
