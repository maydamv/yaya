/* Lo que la web necesita saber para ofrecer la cuenta: la dirección de Supabase y su clave pública.
   La clave «anon» está hecha para ir en el navegador; lo que protege los datos son las reglas de la tabla. */
export default function handler(req, res) {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  const url = process.env.SUPABASE_URL || '';
  const key = process.env.SUPABASE_ANON_KEY || '';
  res.end(JSON.stringify(url && key ? { supabaseUrl: url, supabaseAnonKey: key } : {}));
}
