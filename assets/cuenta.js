/* Cuenta de la familia: entrar con Google (Supabase Auth) y guardar el alta y las llamadas en la nube,
   para que estén en la web y en la app del móvil. Sin servidor o sin claves (GitHub Pages) no hay
   cuenta y todo sigue en este navegador, como antes. */
(function () {
  const SDK = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
  const oyentes = [];
  let db = null;
  let pendiente = null;
  let ultimoSubido = '';

  const Cuenta = {
    estado: 'cargando',           /* cargando | off (sin servidor) | fuera | dentro */
    user: null,
    /* Se resuelve cuando ya se sabe si hay sesión y, si la hay, cuando los datos están al día. */
    lista: null,
    onChange(fn) { oyentes.push(fn); },

    get nombre() {
      const m = (this.user && this.user.user_metadata) || {};
      return (m.full_name || m.name || '').trim();
    },
    get email() { return (this.user && this.user.email) || ''; },

    async entrar() {
      if (!db) return;
      /* Vuelve a la misma pantalla, sin restos de un enlace anterior. */
      const redirectTo = location.origin + location.pathname + location.search;
      await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
    },

    async salir() {
      if (!db) return;
      clearTimeout(pendiente);
      await db.auth.signOut();
      this.user = null;
      this.estado = 'fuera';
    },

    /* Lo llama Yaya.save: sube el estado un momento después del último cambio. */
    guardar(state) {
      if (this.estado !== 'dentro') return;
      clearTimeout(pendiente);
      pendiente = setTimeout(() => subir(state), 700);
    },

    async borrar() {
      if (this.estado !== 'dentro') return;
      clearTimeout(pendiente);
      ultimoSubido = '';
      await db.from('familias').delete().eq('user_id', this.user.id);
    }
  };

  const avisar = (datos) => oyentes.forEach((fn) => fn({ datos: !!datos }));
  const tieneDatos = (s) => !!(s && (s.alta || (s.mayor && s.mayor.nombre && s.mayor.nombre.trim()) || (s.llamadas || []).length));

  async function subir(state) {
    const texto = JSON.stringify(state);
    if (texto === ultimoSubido || !Cuenta.user) return;
    const { error } = await db.from('familias').upsert({ user_id: Cuenta.user.id, estado: state, actualizado: new Date().toISOString() });
    if (!error) ultimoSubido = texto;
    else console.warn('Yaya: no se pudo guardar en la cuenta', error.message);
  }

  /* Al entrar: gana lo más reciente. Una cuenta con datos llena un navegador vacío, y un alta
     hecha sin cuenta se sube al entrar. */
  async function sincronizar() {
    const local = window.Yaya.load();
    const { data, error } = await db.from('familias').select('estado').eq('user_id', Cuenta.user.id).maybeSingle();
    if (error) { console.warn('Yaya: no se pudo leer la cuenta', error.message); return false; }
    const remoto = data && data.estado;
    const nube = tieneDatos(remoto);
    const aqui = tieneDatos(local);
    if (nube && (!aqui || (remoto._t || 0) > (local._t || 0))) {
      ultimoSubido = JSON.stringify(remoto);
      window.Yaya.save(remoto, { soloLocal: true });
      return true;
    }
    let cambio = false;
    if (!local.cuidador.nombre.trim() && Cuenta.nombre) { local.cuidador.nombre = Cuenta.nombre.split(' ')[0]; cambio = true; }
    if (!(local.cuidador.email || '').trim() && Cuenta.email) { local.cuidador.email = Cuenta.email; cambio = true; }
    if (cambio) window.Yaya.save(local, { soloLocal: true });
    if (aqui) await subir(local);
    return cambio;
  }

  Cuenta.lista = (async () => {
    if (!/^https?:$/.test(location.protocol)) { Cuenta.estado = 'off'; return; }
    let cfg = null;
    try {
      const r = await fetch('api/config');
      cfg = r.ok ? await r.json() : null;
    } catch (e) { cfg = null; }
    if (!cfg || !cfg.supabaseUrl || !cfg.supabaseAnonKey) { Cuenta.estado = 'off'; return; }
    try {
      const { createClient } = await import(SDK);
      db = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true } });
      const { data } = await db.auth.getSession();
      Cuenta.user = data.session ? data.session.user : null;
      Cuenta.estado = Cuenta.user ? 'dentro' : 'fuera';
      if (Cuenta.user) await sincronizar();
      db.auth.onAuthStateChange((evento, session) => {
        const antes = Cuenta.user && Cuenta.user.id;
        Cuenta.user = session ? session.user : null;
        Cuenta.estado = Cuenta.user ? 'dentro' : 'fuera';
        if ((Cuenta.user && Cuenta.user.id) === antes) return;
        /* Fuera del aviso de Supabase: dentro no se pueden hacer consultas. */
        setTimeout(async () => { avisar(Cuenta.user ? await sincronizar() : false); }, 0);
      });
    } catch (e) {
      console.warn('Yaya: la cuenta no está disponible', e);
      Cuenta.estado = 'off';
    }
  })().then(() => avisar(true));

  /* El botón de Google, igual en la web y en la app. */
  Cuenta.G = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.500-4.800 7.200l7.600 5.900c4.500-4.100 7-10.200 7-17.600z"/><path fill="#FBBC05" d="M10.500 28.700c-.5-1.400-.8-3-.8-4.700s.3-3.300.8-4.700l-7.900-6.100C.9 16.500 0 20.100 0 24s.9 7.500 2.600 10.800l7.900-6.100z"/><path fill="#34A853" d="M24 48c6.300 0 11.700-2.100 15.500-5.700l-7.600-5.900c-2.100 1.400-4.800 2.300-7.900 2.300-6.300 0-11.600-4.100-13.500-9.800l-7.900 6.100C6.500 42.600 14.600 48 24 48z"/></svg>';

  window.Cuenta = Cuenta;
})();
