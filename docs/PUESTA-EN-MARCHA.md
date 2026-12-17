# Poner Yaya en marcha: cuentas y claves

Tú creas las cuentas y pegas las claves; nadie más las ve. Sigue el orden: cada paso usa algo del anterior.
Apunta cada clave en un sitio seguro mientras avanzas: las pegas todas juntas en Vercel en el paso 3.

## 1. Gemini (que Yaya entienda y conteste con sentido, gratis)

1. Entra en https://aistudio.google.com/apikey con tu cuenta personal de Google.
2. Pulsa **Create API key**. Si te pide un proyecto, deja que cree uno nuevo.
3. Copia la clave y guárdala: es `GEMINI_API_KEY`. No hace falta tarjeta.

El nivel gratuito tiene un límite de peticiones por minuto, de sobra para una demo. Google puede
usar lo que se escribe en el nivel gratuito para mejorar sus productos: en las pruebas no pongas
datos reales de nadie.

## 2. ElevenLabs (las voces)

1. Entra en https://elevenlabs.io y crea la cuenta (el plan gratis sirve para la demo).
2. Arriba a la derecha, tu perfil → **API Keys → Create API Key**. Dale permiso de **Text to Speech**.
3. Guarda la clave: es `ELEVENLABS_API_KEY`.

Yaya ya trae voces elegidas para Elena, Marta, Rosa y Antonio. Si quieres otra, copia su **Voice ID** en
la biblioteca de voces y guárdalo como `ELEVENLABS_VOZ_ELENA` (o `_MARTA`, `_ROSA`, `_ANTONIO`).

## 3. Vercel (la web con todo funcionando)

1. Entra en https://vercel.com con tu GitHub → **Add New → Project → Import** `maydamv/yaya`.
2. **Framework Preset: Other**. No cambies nada más de build.
3. Abre **Environment Variables** y añade:

   | Nombre | Valor |
   |---|---|
   | `GEMINI_API_KEY` | la del paso 1 |
   | `ELEVENLABS_API_KEY` | la del paso 2 |
   | `RESEND_API_KEY` | opcional, para el email a la familia |

4. **Deploy**. Te da una dirección como `https://yaya-xxxx.vercel.app`.

## 4. Pásame la dirección de Vercel

Con ella compruebo que la inteligencia artificial, y las voces funcionan, y actualizo el QR, el README y el pitch.

### Si algo no va

- La llamada sigue diciendo «Modo demostración»: falta `GEMINI_API_KEY`. Tras añadir o cambiar una variable en Vercel hay que hacer **Redeploy**. Una clave recién creada puede tardar un minuto en funcionar.
- Las voces suenan robóticas: falta `ELEVENLABS_API_KEY` o se acabaron los créditos gratis.
