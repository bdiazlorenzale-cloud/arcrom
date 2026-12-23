'use strict';
/* =========================================================
   ARCROM GESTIÓN  -  Cuentas, inicio de sesión y nube
   ========================================================= */

const AUTH = {
  sb: null,
  user: null,
  vista: 'login',
  aviso: null,
  ocupado: false
};

const TABLA = 'arcrom_datos';
const ES_WEB = !window.api;
const BASE_WEB = ES_WEB ? location.origin + location.pathname : '';
const REDIRECT_RESET = ES_WEB ? BASE_WEB + '?l=reset' : 'arcrom://reset';
const REDIRECT_CONFIRMAR = ES_WEB ? BASE_WEB + '?l=confirmado' : 'arcrom://confirmado';
// Huella del código de desarrollador (el código en sí no está guardado en la app)
const DEV_HASH = '4f66c4aebddfa89341219a50d977b42a096dc95cc7aa47f01c9ae0b31c24a236';
const DEV_USER = { id: 'modo-prueba', email: 'Modo prueba · 1 sesión', user_metadata: { empresa: 'Negocio de prueba' } };

// Cada nombre de empresa se puede usar una sola vez (ej.: "Arcrom" lo toma solo la primera cuenta)
function normNombre(nombre) {
  return String(nombre || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[ ,.]+(s\.? ?a\.? ?s\.?|s\.? ?r\.? ?l\.?|s\.? ?a\.?|s\.? ?h\.?)$/, '').replace(/[^a-z0-9]/g, '');
}
async function nombreDisponible(nombre) {
  const n = normNombre(nombre);
  if (!n || AUTH.dev) return true;
  if (AUTH.sb && AUTH.sb.local) {
    try { const cs = JSON.parse(localStorage.getItem('arcrom-cuentas-locales') || '{}'); return !Object.values(cs).some(c => normNombre(c.user && c.user.user_metadata && c.user.user_metadata.empresa) === n); } catch (_) { return true; }
  }
  try { const { data, error } = await AUTH.sb.rpc('nombre_disponible', { p_nombre: nombre }); if (error) return true; return data !== false; } catch (_) { return true; }
}

// ---------- Contraseñas e intentos fallidos ----------
function claveDebil(p) {
  if (p.length < 8) return 'La contraseña tiene que tener al menos 8 caracteres.';
  if (!/[a-zA-Z]/.test(p) || !/\d/.test(p)) return 'La contraseña tiene que tener letras y números.';
  if (/^(.)\1+$/.test(p) || /12345678|password|contrase/i.test(p)) return 'Esa contraseña es muy fácil de adivinar.';
  return '';
}
const intentos = {
  get(e) { try { return JSON.parse(localStorage.getItem('arcrom-intentos') || '{}')[e] || { n: 0, hasta: 0 }; } catch (_) { return { n: 0, hasta: 0 }; } },
  set(e, v) { let t = {}; try { t = JSON.parse(localStorage.getItem('arcrom-intentos') || '{}'); } catch (_) {} t[e] = v; localStorage.setItem('arcrom-intentos', JSON.stringify(t)); },
  bloqueado(e) { const x = this.get(e); return x.hasta > Date.now() ? Math.ceil((x.hasta - Date.now()) / 60000) : 0; },
  fallo(e) {
    const x = this.get(e); x.n = (x.hasta && x.hasta < Date.now()) ? 1 : x.n + 1;
    if (x.n >= 5) x.hasta = Date.now() + 15 * 60000; else x.hasta = 0;
    this.set(e, x);
    if (x.n === 3 || x.n === 5) avisoSeguridad('intentos', e, x.n);
    return x.n;
  },
  ok(e) { this.set(e, { n: 0, hasta: 0 }); }
};
// Avisos por correo: los manda el servidor (función "avisos" de Supabase) cuando está conectado
async function avisoSeguridad(tipo, email, extra) {
  try {
    if (!AUTH.sb || AUTH.sb.local || !AUTH.sb.functions) return;
    await AUTH.sb.functions.invoke('avisos', { body: { tipo, email, extra, dispositivo: navigator.userAgent, redirect: REDIRECT_RESET } });
  } catch (_) {}
}

// ---------- SHA-256 ----------
async function sha256(texto) {
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  throw new Error('Este equipo no permite verificar el código');
}

// ---------- Cuentas guardadas en esta computadora (cuando todavía no hay servidor) ----------
function crearClienteLocal() {
  const LS = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (_) { return null; } };
  const SS = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const cuentas = () => LS('arcrom-cuentas-locales') || {};
  const hash = async (email, pass) => sha256('arcrom|' + email + '|' + pass);
  const sesion = u => ({ access_token: 'local', refresh_token: 'local', user: u });
  return {
    local: true,
    auth: {
      async getSession() { return { data: { session: LS('arcrom-sesion-local') } }; },
      onAuthStateChange() {},
      async signInWithPassword({ email, password }) {
        const c = cuentas()[email];
        if (!c || c.hash !== await hash(email, password)) return { error: { message: 'Invalid login credentials' } };
        const s = sesion(c.user); SS('arcrom-sesion-local', s); return { data: { user: c.user, session: s } };
      },
      async signUp({ email, password, options }) {
        if (password.length < 8) return { error: { message: 'Password should be at least 8 characters' } };
        const cs = cuentas();
        if (cs[email]) return { error: { message: 'User already registered' } };
        const user = { id: 'local-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), email, user_metadata: (options || {}).data || {} };
        cs[email] = { user, hash: await hash(email, password) }; SS('arcrom-cuentas-locales', cs);
        const s = sesion(user); SS('arcrom-sesion-local', s); return { data: { user, session: s } };
      },
      async resetPasswordForEmail(email) { return { error: null, data: { local: true, existe: !!cuentas()[email] } }; },
      async sesionRecuperacion(email) { const c = cuentas()[email]; if (!c) return null; const s = sesion(c.user); SS('arcrom-sesion-local', s); return s; },
      async updateUser({ password }) {
        const s = LS('arcrom-sesion-local'); if (!s) return { error: { message: 'expired' } };
        if (password.length < 8) return { error: { message: 'Password should be at least 8 characters' } };
        const cs = cuentas(); cs[s.user.email].hash = await hash(s.user.email, password); SS('arcrom-cuentas-locales', cs);
        return { data: { user: s.user } };
      },
      async setSession() { return { error: { message: 'expired' } }; },
      async exchangeCodeForSession() { return { error: { message: 'expired' } }; },
      async verifyOtp() { return { error: { message: 'expired' } }; },
      async signOut() { localStorage.removeItem('arcrom-sesion-local'); }
    },
    from() {
      const q = { _id: null,
        select() { return q; }, eq(_k, v) { q._id = v; return q; },
        async maybeSingle() { return { data: LS('arcrom-nube-local-' + q._id), error: null }; },
        async upsert(row) { SS('arcrom-nube-local-' + row.user_id, { data: row.data, updated_at: row.updated_at }); return { error: null }; }
      };
      return q;
    }
  };
}

// ---------- Mensajes de error en castellano ----------
function errorAmigable(err) {
  const m = String((err && (err.message || err.error_description || err)) || '').toLowerCase();
  if (m.includes('invalid login credentials')) return 'El correo o la contraseña no son correctos.';
  if (m.includes('already registered') || m.includes('already been registered') || m.includes('user already exists')) return 'Ya existe una cuenta con ese correo. Iniciá sesión o recuperá la contraseña.';
  if (m.includes('email not confirmed')) return 'Todavía no confirmaste el correo. Revisá tu bandeja de entrada (y la de spam).';
  if (m.includes('password should be') || m.includes('at least')) return 'La contraseña tiene que tener al menos 8 caracteres, con letras y números.';
  if (m.includes('weak') ) return 'La contraseña es muy débil. Usá letras y números.';
  if (m.includes('rate limit') || m.includes('too many') || m.includes('security purposes')) return 'Se hicieron demasiados intentos seguidos. Esperá unos minutos y probá de nuevo.';
  if (m.includes('unable to validate email') || m.includes('invalid format') || m.includes('email address') && m.includes('invalid')) return 'El correo no es válido.';
  if (m.includes('same password') || m.includes('different from the old')) return 'La nueva contraseña tiene que ser distinta a la anterior.';
  if (m.includes('expired') || m.includes('otp_expired')) return 'El enlace del correo venció o ya se usó. Pedí uno nuevo.';
  if (m.includes('failed to fetch') || m.includes('network') || m.includes('load failed')) return 'No hay conexión con el servidor. Revisá internet.';
  if (m.includes('signups not allowed')) return 'La creación de cuentas está desactivada en el servidor.';
  return (err && err.message) || 'Ocurrió un error inesperado.';
}

// ---------- Configuración del servidor ----------
async function leerConfigServidor() {
  const base = window.ARCROM_CONFIG || {};
  if (base.supabaseUrl && base.supabaseKey) return base;
  if (window.api) {
    const c = await window.api.getServer();
    if (c && c.supabaseUrl && c.supabaseKey) return c;
  } else {
    try { const c = JSON.parse(localStorage.getItem('arcrom-servidor') || 'null'); if (c) return c; } catch (_) {}
  }
  return null;
}

function crearCliente(cfg) {
  AUTH.sb = window.supabase.createClient(cfg.supabaseUrl.trim().replace(/\/+$/, ''), cfg.supabaseKey.trim(), {
    auth: { flowType: 'implicit', detectSessionInUrl: false, persistSession: true, autoRefreshToken: true, storageKey: 'arcrom-sesion' }
  });
}

// ---------- Datos en la nube ----------
const cli = () => (AUTH.dev ? AUTH.loc : AUTH.sb);
const NUBE = {
  async bajar(uid) {
    const { data, error } = await cli().from(TABLA).select('data, updated_at').eq('user_id', uid).maybeSingle();
    if (error) throw error;
    return data ? data.data : null;
  },
  async subir(uid, datos) {
    const { error } = await cli().from(TABLA).upsert({ user_id: uid, data: datos, updated_at: new Date().toISOString() });
    if (error) throw error;
  },
  async fechaNube(uid) {
    const { data, error } = await cli().from(TABLA).select('updated_at').eq('user_id', uid).maybeSingle();
    if (error) throw error;
    return data ? data.updated_at : null;
  }
};

// ---------- Pantallas ----------
const AUTH_LOGO = () => (typeof LOGO !== 'undefined' ? LOGO : '');
const authIcon = n => (typeof ic === 'function' ? ic(n) : '');
const escA = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function pantallaAuth() {
  const el = document.getElementById('auth');
  el.classList.add('open');
  document.body.classList.add('auth-mode');
  const a = AUTH.aviso;
  const aviso = a ? `<div class="auth-msg ${a.tipo}">${authIcon(a.tipo === 'ok' ? 'check' : a.tipo === 'info' ? 'mail' : 'alert')}<span>${a.html || escA(a.texto)}</span></div>` : '';
  const btn = (txt) => `<button class="btn btn-primary btn-block auth-submit" type="submit" ${AUTH.ocupado ? 'disabled' : ''}>${AUTH.ocupado ? '<span class="spin"></span>Un momento…' : txt}</button>`;
  const ojo = name => `<button type="button" class="eye" data-auth="ver-pass" data-target="${name}" tabindex="-1" title="Mostrar contraseña">${authIcon('eye')}</button>`;
  let form = '';

  switch (AUTH.vista) {
    case 'registro':
      form = `<h2>Crear cuenta</h2><p class="auth-sub">Registrá tu empresa o negocio para empezar a usar Arcrom Gestión.</p>${aviso}
        <form data-authform="registro">
          <label>Nombre de la empresa / negocio<input class="input" name="empresa" placeholder="Ej.: Ferretería Don José" required autofocus autocomplete="organization"></label>
          <label>CUIT de la empresa / negocio<input class="input" name="cuit" placeholder="30-12345678-9" required inputmode="numeric"></label>
          <label>Correo electrónico<input class="input" type="email" name="email" placeholder="empresa@correo.com" required autocomplete="email"></label>
          <label>Contraseña<div class="pass"><input class="input" type="password" name="pass" placeholder="Mínimo 8, con letras y números" required minlength="8" autocomplete="new-password">${ojo('pass')}</div></label>
          <label>Repetir contraseña<div class="pass"><input class="input" type="password" name="pass2" required minlength="8" autocomplete="new-password">${ojo('pass2')}</div></label>
          ${btn('Crear cuenta')}
          <div class="auth-local" style="margin-top:0">¿Te invitaron a una empresa? Creá la cuenta con el mismo correo de la invitación y poné los datos de esa empresa.</div>
        </form>
        <div class="auth-switch"><button type="button" class="" data-auth="ir" data-vista="login">Iniciar sesión</button><button type="button" class="on" data-auth="ir" data-vista="registro">Crear cuenta</button></div>`;
      break;
    case 'olvide':
      form = `<h2>Recuperar contraseña</h2><p class="auth-sub">Te mandamos un correo con un botón para cambiar la contraseña. Al tocarlo se abre la app directamente.</p>${aviso}
        ${AUTH.correoSimulado ? `<div class="mail-sim"><div class="mail-sim-h">${authIcon('mail')}Correo de prueba (sin servidor conectado)</div><b>Cambiar contraseña</b><p>Recibimos un pedido para cambiar la contraseña de tu cuenta de Arcrom Gestión.</p><button type="button" class="btn btn-primary btn-sm" data-auth="sim-reset">Cambiar contraseña</button></div>` : ''}
        <form data-authform="olvide">
          <label>Correo electrónico<input class="input" type="email" name="email" value="${escA(AUTH.emailRecordado || '')}" placeholder="empresa@correo.com" required autofocus autocomplete="email"></label>
          ${btn('Enviar correo')}
        </form>
        <div class="auth-alt"><a href="#" data-auth="ir" data-vista="login">${authIcon('back')}Volver a iniciar sesión</a></div>`;
      break;
    case 'nueva':
      form = `<h2>Nueva contraseña</h2><p class="auth-sub">Elegí la nueva contraseña para <b>${escA((AUTH.user && AUTH.user.email) || '')}</b>.</p>${aviso}
        <form data-authform="nueva">
          <label>Nueva contraseña<div class="pass"><input class="input" type="password" name="pass" placeholder="Mínimo 8, con letras y números" required minlength="8" autofocus autocomplete="new-password">${ojo('pass')}</div></label>
          <label>Repetir contraseña<div class="pass"><input class="input" type="password" name="pass2" required minlength="8" autocomplete="new-password">${ojo('pass2')}</div></label>
          ${btn('Guardar y entrar')}
        </form>`;
      break;
    case 'cargando':
      form = `<div class="auth-loading"><span class="spin big"></span><div>${escA(AUTH.cargandoTexto || 'Cargando…')}</div></div>`;
      break;
    default:
      form = `<h2>Iniciar sesión</h2><p class="auth-sub">Ingresá con el correo y la contraseña de tu cuenta.</p>${aviso}
        <form data-authform="login">
          <label>Correo electrónico<input class="input" type="text" inputmode="email" name="email" value="${escA(AUTH.emailRecordado || '')}" placeholder="empresa@correo.com" required ${AUTH.emailRecordado ? '' : 'autofocus'} autocomplete="email" spellcheck="false"></label>
          <label><span class="lbl-row">Contraseña<a href="#" data-auth="ir" data-vista="olvide">¿Olvidaste tu contraseña?</a></span>
            <div class="pass"><input class="input" type="password" name="pass" ${AUTH.emailRecordado ? 'autofocus' : ''} autocomplete="current-password">${ojo('pass')}</div></label>
          ${btn('Iniciar sesión')}
        </form>
        <div class="auth-switch"><button type="button" class="on" data-auth="ir" data-vista="login">Iniciar sesión</button><button type="button" class="" data-auth="ir" data-vista="registro">Crear cuenta</button></div>
        ${AUTH.sb && AUTH.sb.local ? '<div class="auth-local">Las cuentas se guardan en esta computadora hasta que se conecte el servidor en la nube.</div>' : ''}`;
  }

  el.innerHTML = `
    <div class="auth-brand">
      <div class="auth-brand-in">
        <div class="auth-logo">${AUTH_LOGO()}<div><b>ARCROM</b><span>Gestión administrativa</span></div></div>
        <h1>Tu administración,<br>ordenada y segura.</h1>
        <ul>
          <li>${authIcon('file')}<span><b>Remitos y facturas</b><small>Expedientes, órdenes de compra y de pago</small></span></li>
          <li>${authIcon('wallet')}<span><b>Vencimientos bajo control</b><small>Deuda pendiente, a vencer y vencida</small></span></li>
          <li>${authIcon('alert')}<span><b>Seguridad en varias capas</b><small>Datos firmados y copias cada 6 horas</small></span></li>
          <li>${authIcon('database')}<span><b>Datos en la nube</b><small>Entrá desde cualquier computadora</small></span></li>
        </ul>
        <div class="auth-foot">© ${new Date().getFullYear()} Arcrom · v2.3.2</div>
      </div>
    </div>
    <div class="auth-panel"><div class="auth-card">${form}</div></div>`;
  const af = el.querySelector('[autofocus]');
  if (af) setTimeout(() => af.focus(), 30);
}

function irA(vista, aviso = null) {
  if (vista !== 'olvide') AUTH.correoSimulado = null;
  AUTH.vista = vista; AUTH.aviso = aviso; AUTH.ocupado = false;
  pantallaAuth();
}
function avisar(tipo, texto, html) { AUTH.aviso = { tipo, texto, html }; AUTH.ocupado = false; pantallaAuth(); }
function cerrarPantallaAuth() {
  const el = document.getElementById('auth');
  el.classList.remove('open'); el.innerHTML = '';
  document.body.classList.remove('auth-mode');
}

// ---------- Acciones de los formularios ----------
const AUTH_FORMS = {
  async login(fd) {
    const bruto = String(fd.get('email')).trim(), email = bruto.toLowerCase(), password = String(fd.get('pass') || '');
    // Código de desarrollador: abre el modo prueba, sin ninguna empresa real
    if (/^https?:\/\//i.test(bruto)) {
      if ((await sha256(bruto)) === DEV_HASH) return entrarDev();
      return avisar('bad', 'El código de acceso no es válido.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return avisar('bad', 'Escribí un correo válido.');
    if (!password) return avisar('bad', 'Escribí la contraseña.');
    AUTH.emailRecordado = email;
    const bloqueo = intentos.bloqueado(email);
    if (bloqueo) return avisar('bad', `Por seguridad, esta cuenta está bloqueada en esta computadora por ${bloqueo} minuto(s) después de varios intentos fallidos.`);
    const { data, error } = await AUTH.sb.auth.signInWithPassword({ email, password });
    if (error) {
      const msg = errorAmigable(error);
      if (!String(error.message || '').toLowerCase().includes('invalid login')) return avisar('bad', msg);
      const n = intentos.fallo(email);
      const aviso = AUTH.sb.local ? 'Cuando el servidor esté conectado, este aviso también llega por correo a la empresa.' : 'Se avisó por correo a la empresa.';
      if (n >= 5) return avisar('bad', `Demasiados intentos fallidos. La cuenta quedó bloqueada 15 minutos en esta computadora. ${aviso}`);
      if (n >= 3) return avisar('bad', '', `${msg} Van <b>${n} intentos fallidos</b>. ${aviso} Si sos vos, <a href="#" data-auth="ir" data-vista="olvide">recuperá la contraseña</a>.`);
      return avisar('bad', msg);
    }
    intentos.ok(email);
    await entrar(data.user);
  },
  async registro(fd) {
    const empresa = String(fd.get('empresa')).trim(), email = String(fd.get('email')).trim().toLowerCase();
    const p1 = String(fd.get('pass')), p2 = String(fd.get('pass2'));
    if (!empresa) return avisar('bad', 'Escribí el nombre de la empresa o negocio.');
    const cuit = String(fd.get('cuit') || '').trim();
    if (!cuitValido(cuit)) return avisar('bad', 'El CUIT no es válido. Revisá los 11 números.');
    if (!(await nombreDisponible(empresa))) return avisar('bad', '', `Ya existe una empresa llamada <b>${esc(empresa.replace(/\.+$/, ""))}</b>. Si trabajás ahí, pedile al administrador que te invite con tu correo.`);
    const debil = claveDebil(p1); if (debil) return avisar('bad', debil);
    if (p1 !== p2) return avisar('bad', 'Las contraseñas no coinciden.');
    AUTH.emailRecordado = email;
    const { data, error } = await AUTH.sb.auth.signUp({ email, password: p1, options: { data: { empresa, cuit }, emailRedirectTo: REDIRECT_CONFIRMAR } });
    if (error) return avisar('bad', errorAmigable(error));
    // Si el servidor no pide confirmar el correo, la sesión ya queda iniciada
    if (data.session) return entrar(data.user, { empresa, cuit });
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) return avisar('bad', errorAmigable('already registered'));
    irA('login', { tipo: 'info', html: `Te mandamos un correo a <b>${escA(email)}</b>. Tocá <b>Confirmar cuenta</b> en el correo y la app se abre sola con la sesión iniciada.` });
  },
  async olvide(fd) {
    const email = String(fd.get('email')).trim().toLowerCase();
    AUTH.emailRecordado = email;
    const { error, data } = await AUTH.sb.auth.resetPasswordForEmail(email, { redirectTo: REDIRECT_RESET });
    if (error) return avisar('bad', errorAmigable(error));
    if (data && data.local) {
      AUTH.correoSimulado = data.existe ? email : null;
      if (!data.existe) return avisar('bad', 'No hay ninguna cuenta con ese correo en esta computadora.');
      return avisar('info', '', 'Todavía no está conectado el servidor de correo, así que te mostramos acá cómo te va a llegar el correo. Tocá <b>Cambiar contraseña</b>.');
    }
    avisar('ok', '', `Listo. Si <b>${escA(email)}</b> tiene una cuenta, te llega un correo con el botón <b>Cambiar contraseña</b>. Tocalo y se abre la app para elegir la nueva. Revisá también la carpeta de spam.`);
  },
  async nueva(fd) {
    const p1 = String(fd.get('pass')), p2 = String(fd.get('pass2'));
    const debil = claveDebil(p1); if (debil) return avisar('bad', debil);
    if (p1 !== p2) return avisar('bad', 'Las contraseñas no coinciden.');
    const { data, error } = await AUTH.sb.auth.updateUser({ password: p1 });
    if (error) return avisar('bad', errorAmigable(error));
    if (typeof toast === 'function') setTimeout(() => toast('Contraseña cambiada', 'ok'), 600);
    await entrar(data.user);
  }
};

// ---------- Enlaces del correo (arcrom://reset, arcrom://confirmado) ----------
async function procesarLink(url) {
  if (!url || !AUTH.sb) return;
  let u;
  try { u = new URL(url); } catch (_) { return; }
  const hash = new URLSearchParams((u.hash || '').replace(/^#/, ''));
  const query = u.searchParams;
  const destino = (u.host || u.pathname.replace(/^\/+/, '')).toLowerCase();
  const err = hash.get('error_description') || query.get('error_description');
  if (err) {
    cerrarAppSiAbierta();
    return irA(destino.startsWith('reset') ? 'olvide' : 'login', { tipo: 'bad', texto: errorAmigable(err) });
  }
  AUTH.cargandoTexto = 'Verificando el enlace…'; irA('cargando');
  try {
    let session = null;
    if (hash.get('access_token')) {
      const { data, error } = await AUTH.sb.auth.setSession({ access_token: hash.get('access_token'), refresh_token: hash.get('refresh_token') });
      if (error) throw error;
      session = data.session;
    } else if (query.get('code')) {
      const { data, error } = await AUTH.sb.auth.exchangeCodeForSession(query.get('code'));
      if (error) throw error;
      session = data.session;
    } else if (query.get('token_hash')) {
      const { data, error } = await AUTH.sb.auth.verifyOtp({ token_hash: query.get('token_hash'), type: query.get('type') || (destino.startsWith('reset') ? 'recovery' : 'email') });
      if (error) throw error;
      session = data.session;
    }
    if (!session) throw new Error('expired');
    AUTH.user = session.user;
    const tipo = hash.get('type') || query.get('type') || '';
    if (destino.startsWith('reset') || tipo === 'recovery') {
      cerrarAppSiAbierta();
      return irA('nueva');
    }
    await entrar(session.user);
  } catch (e) {
    irA(destino.startsWith('reset') ? 'olvide' : 'login', { tipo: 'bad', texto: errorAmigable(e) });
  }
}
function cerrarAppSiAbierta() { if (DB.uid) { DB.flushSync(); DB.uid = null; } }

// ---------- Entrar / salir ----------
async function entrar(user, extra = {}) {
  AUTH.user = user;
  if (!AUTH.dev) avisoSeguridad('inicio', user.email);
  AUTH.vista = 'cargando'; AUTH.cargandoTexto = 'Cargando los datos de tu empresa…'; AUTH.aviso = null;
  pantallaAuth();
  AUTH.empresaId = null;
  // Base compartida: entra a su empresa (o la crea, o acepta la invitación)
  if (!AUTH.dev && AUTH.sb && !AUTH.sb.local) {
    const md = user.user_metadata || {};
    const { data: emp, error: errEmp } = await AUTH.sb.rpc('unirse_o_crear', { p_nombre: extra.empresa || md.empresa || '', p_cuit: extra.cuit || md.cuit || '' });
    if (errEmp) {
      const m = String(errEmp.message || '');
      try { await AUTH.sb.auth.signOut({ scope: 'local' }); } catch (_) {}
      if (m.includes('nombre existente')) return irA('login', { tipo: 'bad', texto: 'Ya existe una empresa con ese nombre. Si trabajás ahí, pedile al administrador que te invite con este correo.' });
      if (m.includes('empresa existente')) return irA('login', { tipo: 'bad', texto: 'Esa empresa ya tiene una cuenta en Arcrom. Pedile a su administrador que te invite con este correo desde Configuración → Usuarios.' });
      if (m.includes('sin empresa')) return irA('login', { tipo: 'bad', texto: 'Tu usuario no pertenece a ninguna empresa o fue desactivado. Pedile al administrador que te invite.' });
      return irA('login', { tipo: 'bad', texto: 'No se pudo conectar con la empresa: ' + errorAmigable(errEmp) });
    }
    AUTH.empresaId = emp.empresa; SYNC.empresaId = emp.empresa; SYNC.rol = emp.rol;
  }
  try {
    await DB.load(user, extra.empresa || (user.user_metadata || {}).empresa);
  } catch (e) {
    console.error(e);
    return irA('login', { tipo: 'bad', texto: 'No se pudieron cargar los datos: ' + errorAmigable(e) });
  }
  cerrarPantallaAuth();
  iniciarApp();
}

async function entrarDev() {
  // El modo prueba dura una sola sesión: al cerrar la app hay que volver a poner el código
  try { await AUTH.sb.auth.signOut({ scope: 'local' }); } catch (_) {}
  AUTH.dev = true;
  document.body.classList.add('dev-mode');
  await entrar(DEV_USER, { empresa: 'Negocio de prueba' });
}

async function cerrarSesion() {
  try { await DB.flush(); } catch (_) {}
  DB.uid = null; DB.data = null;
  if (typeof SYNC !== 'undefined') SYNC.detener();
  AUTH.empresaId = null;
  if (AUTH.dev) { AUTH.dev = false; document.body.classList.remove('dev-mode'); }
  else { try { await AUTH.sb.auth.signOut({ scope: 'local' }); } catch (_) {} }
  AUTH.user = null;
  if (typeof closeModal === 'function') closeModal();
  irA('login', { tipo: 'ok', texto: 'Cerraste sesión. Tus datos quedaron guardados.' });
}

// ---------- Eventos de las pantallas ----------
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-authform]');
  if (!f) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (AUTH.ocupado) return;
  const fd = new FormData(f);
  AUTH.ocupado = true;
  f.querySelector('.auth-submit').disabled = true;
  f.querySelector('.auth-submit').innerHTML = '<span class="spin"></span>Un momento…';
  try { await AUTH_FORMS[f.dataset.authform](fd); }
  catch (err) { console.error(err); avisar('bad', errorAmigable(err)); }
}, true);

document.addEventListener('click', e => {
  const el = e.target.closest('[data-auth]');
  if (!el) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (el.dataset.auth === 'ir') irA(el.dataset.vista);
  if (el.dataset.auth === 'sim-reset') {
    AUTH.sb.auth.sesionRecuperacion(AUTH.correoSimulado).then(s => { if (s) { AUTH.user = s.user; irA('nueva'); } });
  }
  if (el.dataset.auth === 'ver-pass') {
    const inp = el.parentElement.querySelector('input');
    inp.type = inp.type === 'password' ? 'text' : 'password';
  }
}, true);

// ---------- Arranque ----------
(async function boot() {
  AUTH.loc = crearClienteLocal();
  const cfg = await leerConfigServidor();
  if (cfg) crearCliente(cfg);
  else AUTH.sb = AUTH.loc; // sin servidor: cuentas en esta computadora

  if (window.api) window.api.onDeepLink(url => procesarLink(url));
  let link = window.api ? await window.api.getDeepLink() : null;
  if (ES_WEB && (/access_token|error_description/.test(location.hash) || /[?&](code|token_hash|error_description)=/.test(location.search))) {
    const q = new URLSearchParams(location.search);
    link = 'arcrom://' + (q.get('l') || 'confirmado') + location.search + location.hash;
    history.replaceState(null, '', BASE_WEB);
  }
  if (link) return procesarLink(link);

  AUTH.sb.auth.onAuthStateChange((evento, session) => {
    if (evento === 'PASSWORD_RECOVERY' && session) { AUTH.user = session.user; irA('nueva'); }
  });

  // Sesión guardada: entra directo, sin pedir contraseña
  const { data } = await AUTH.sb.auth.getSession();
  if (data && data.session) return entrar(data.session.user);
  irA('login');
})();
