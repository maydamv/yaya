# Poner Yaya en marcha: cuentas y claves

Tú creas las cuentas y pegas las claves; nadie más las ve. Sigue el orden: cada paso usa algo del anterior.
Apunta cada clave en un sitio seguro mientras avanzas: las pegas todas juntas en Vercel en el paso 5.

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

## 3. Supabase (las cuentas y los datos)

1. Entra en https://supabase.com → **New project**, nombre `yaya`, región **West EU**. Guarda la contraseña de la base de datos aunque no la vayamos a usar.
2. Cuando esté listo: **SQL Editor → New query**, pega todo el archivo `supabase/schema.sql` del repo y pulsa **Run**.
3. **Project Settings → API**:
   - **Project URL** → es `SUPABASE_URL`.
   - **anon public** → es `SUPABASE_ANON_KEY` (esta es pública, puede ir en la web).
4. Apunta también el **Reference ID** del proyecto (la parte `xxxx` de `https://xxxx.supabase.co`): lo usas en el paso 4.

## 4. Google (entrar con Google)

1. Entra en https://console.cloud.google.com y crea un proyecto `Yaya`.
2. **APIs y servicios → Pantalla de consentimiento de OAuth**: tipo **Externo**, nombre `Yaya`, tu email de soporte. En **Usuarios de prueba** añade tu email y el de quien vaya a probar.
3. **Credenciales → Crear credenciales → ID de cliente de OAuth**, tipo **Aplicación web**.
   - **URI de redireccionamiento autorizados**: `https://xxxx.supabase.co/auth/v1/callback` (con tu Reference ID).
4. Copia el **ID de cliente** y el **Secreto**.
5. Vuelve a Supabase → **Authentication → Sign In / Providers → Google**: actívalo, pega el ID y el secreto, guarda.

## 5. Vercel (la web con todo funcionando)

1. Entra en https://vercel.com con tu GitHub → **Add New → Project → Import** `maydamv/yaya`.
2. **Framework Preset: Other**. No cambies nada más de build.
3. Abre **Environment Variables** y añade:

   | Nombre | Valor |
   |---|---|
   | `GEMINI_API_KEY` | la del paso 1 |
   | `ELEVENLABS_API_KEY` | la del paso 2 |
   | `SUPABASE_URL` | la del paso 3 |
   | `SUPABASE_ANON_KEY` | la del paso 3 |
   | `RESEND_API_KEY` | opcional, para el email a la familia |

4. **Deploy**. Te da una dirección como `https://yaya-xxxx.vercel.app`.

## 6. El último enlace entre Supabase y Vercel

En Supabase → **Authentication → URL Configuration**:

- **Site URL**: tu dirección de Vercel, por ejemplo `https://yaya-xxxx.vercel.app`.
- **Redirect URLs**: añade `https://yaya-xxxx.vercel.app/**` y `http://localhost:4173/**`.

## 7. Pásame la dirección de Vercel

Con ella compruebo que la inteligencia artificial, las voces y el login funcionan, y actualizo el QR, el README y el pitch.

### Si algo no va

- La llamada sigue diciendo «Modo demostración»: falta `GEMINI_API_KEY`. Tras añadir o cambiar una variable en Vercel hay que hacer **Redeploy**. Una clave recién creada puede tardar un minuto en funcionar.
- Las voces suenan robóticas: falta `ELEVENLABS_API_KEY` o se acabaron los créditos gratis.
- Google dice «redirect_uri_mismatch»: revisa el URI del paso 4.3.
- Tras entrar con Google vuelves a otra web: revisa el paso 6.
