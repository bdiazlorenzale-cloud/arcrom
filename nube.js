'use strict';
/* =========================================================
   ARCROM GESTIÓN  -  Base compartida en línea (multiusuario)
   Cada cliente, remito u orden de pago es un registro separado
   en Supabase. Los cambios de otras computadoras llegan en vivo.
   ========================================================= */

const esUUID = s => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s || ''));
const nuevoId = () => (window.crypto && crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16); }));

const SYNC = {
  activo: false,
  empresaId: null,
  rol: 'admin',
  hash: {},          // id -> huella del último estado sincronizado
  canal: null,
  renderPendiente: false,
  usuarios: {},      // user_id -> email (para mostrar quién cargó)

  huella(obj) { const s = JSON.stringify(obj); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h.toString(36) + s.length; },

  // Convierte ids viejos a UUID (necesario para la base compartida)
  asegurarUUIDs(d) {
    const mapa = {};
    d.clientes.forEach(c => { if (!esUUID(c.id)) { mapa[c.id] = nuevoId(); c.id = mapa[c.id]; } });
    d.remitos.forEach(r => { if (!esUUID(r.id)) r.id = nuevoId(); if (mapa[r.clienteId]) r.clienteId = mapa[r.clienteId]; });
    d.ordenes.forEach(o => { if (!esUUID(o.id)) o.id = nuevoId(); if (mapa[o.clienteId]) o.clienteId = mapa[o.clienteId]; });
  },

  registrosDe(d) {
    const out = [];
    d.clientes.forEach(x => out.push({ id: x.id, tipo: 'cliente', obj: x }));
    d.remitos.forEach(x => out.push({ id: x.id, tipo: 'remito', obj: x }));
    d.ordenes.forEach(x => out.push({ id: x.id, tipo: 'orden', obj: x }));
    out.push({ id: this.empresaId, tipo: 'config', obj: { config: d.config, iniciado: d.iniciado } });
    return out;
  },

  async bajarTodo() {
    const filas = [];
    for (let desde = 0; ; desde += 1000) {
      const { data, error } = await AUTH.sb.from('registros').select('id,tipo,contenido,modificado,modificado_por').eq('empresa_id', this.empresaId).range(desde, desde + 999);
      if (error) throw error;
      filas.push(...data);
      if (data.length < 1000) break;
    }
    return filas;
  },

  armar(filas) {
    const d = { version: 2, clientes: [], remitos: [], ordenes: [], historial: [], iniciado: false };
    this.hash = {};
    filas.forEach(f => {
      let obj; try { obj = JSON.parse(f.contenido); } catch (_) { return; }
      this.hash[f.id] = this.huella(obj);
      if (obj && obj._borrado) return;
      if (f.tipo === 'config') { d.config = obj.config; d.iniciado = !!obj.iniciado; }
      else if (f.tipo === 'cliente') d.clientes.push(obj);
      else if (f.tipo === 'remito') d.remitos.push(obj);
      else if (f.tipo === 'orden') d.ordenes.push(obj);
    });
    return d;
  },

  async cargar(user, empresaNombre) {
    this.activo = true;
    let local = null;
    try { if (window.api) { const r = await window.api.load(user.id); local = r ? r.datos : null; DB.integridad = r ? r.estado : 'nuevo'; } } catch (_) {}
    let d, offline = false;
    try {
      const filas = await this.bajarTodo();
      d = this.armar(filas);
      // Cambios hechos sin conexión en esta computadora que todavía no se subieron
      if (local && Array.isArray(local._pendientes) && local._pendientes.length) {
        const pend = new Set(local._pendientes);
        ['clientes', 'remitos', 'ordenes'].forEach(k => (local[k] || []).forEach(x => {
          if (!pend.has(x.id)) return;
          const i = d[k].findIndex(y => y.id === x.id);
          if (i >= 0) d[k][i] = x; else d[k].push(x);
          delete this.hash[x.id];
        }));
      }
      // Primera vez en la nube: se suben los datos que había en esta computadora
      if (!filas.length && local && ((local.remitos || []).length || (local.clientes || []).length || (local.ordenes || []).length)) {
        d = migrarDatos(JSON.parse(JSON.stringify(local)));
        this.hash = {};
      }
    } catch (e) {
      console.warn('Sin conexión con la base compartida', e);
      offline = true;
      d = local || {};
    }
    DB.setData(d);
    this.asegurarUUIDs(DB.data);
    if (!DB.data.config.empresa.nombre) DB.data.config.empresa.nombre = empresaNombre || '';
    DB.data.cuenta = { email: user.email, empresa: DB.data.config.empresa.nombre };
    DB.estadoNube = offline ? 'offline' : 'ok';
    if (!offline) { await this.cargarHistorial(); this.escuchar(); await this.subirCambios(); }
    if (window.api) await window.api.save(user.id, DB.data);
  },

  async cargarHistorial() {
    try {
      const { data: mi } = await AUTH.sb.from('miembros').select('user_id,email').eq('empresa_id', this.empresaId);
      (mi || []).forEach(m => { this.usuarios[m.user_id] = m.email; });
      const { data } = await AUTH.sb.from('historial').select('id,user_id,accion,detalle,fecha').eq('empresa_id', this.empresaId).order('fecha', { ascending: false }).limit(500);
      DB.data.historial = (data || []).map(h => {
        const [accion, entidad] = String(h.accion || '').split('|');
        return { id: 'h' + h.id, fecha: h.fecha, usuario: this.usuarios[h.user_id] || 'usuario', accion, entidad: entidad || '', detalle: h.detalle };
      });
    } catch (_) {}
  },

  // Sube solo lo que cambió desde la última sincronización
  async subirCambios() {
    if (!this.activo || !DB.data) return true;
    const regs = this.registrosDe(DB.data);
    const vivos = new Set(regs.map(r => r.id));
    const cambios = [];
    regs.forEach(r => { const h = this.huella(r.obj); if (this.hash[r.id] !== h) cambios.push({ r, h }); });
    Object.keys(this.hash).forEach(id => { if (!vivos.has(id)) cambios.push({ r: { id, tipo: 'cliente', obj: { id, _borrado: true } }, h: null, borrado: true }); });
    if (!cambios.length) { DB.data._pendientes = []; return true; }
    const uid = AUTH.user.id, ahora = new Date().toISOString();
    const filas = cambios.map(({ r }) => ({ id: r.id, empresa_id: this.empresaId, tipo: r.tipo, contenido: JSON.stringify(r.obj), firma: 'v1', modificado: ahora, modificado_por: uid }));
    try {
      for (let i = 0; i < filas.length; i += 200) {
        const { error } = await AUTH.sb.from('registros').upsert(filas.slice(i, i + 200));
        if (error) throw error;
      }
      cambios.forEach(({ r, h, borrado }) => { if (borrado) this.hash[r.id] = this.huella(r.obj); else this.hash[r.id] = h; });
      DB.data._pendientes = [];
      DB.estadoNube = 'ok';
      return true;
    } catch (e) {
      console.warn('No se pudo subir', e);
      DB.data._pendientes = [...new Set([...(DB.data._pendientes || []), ...cambios.map(c => c.r.id)])];
      DB.estadoNube = e && /permission|policy|42501/i.test(e.message || e.code || '') ? 'sinpermiso' : 'offline';
      return false;
    }
  },

  registrarHistorial(accion, entidad, detalle) {
    if (!this.activo) return;
    AUTH.sb.from('historial').insert({ empresa_id: this.empresaId, user_id: AUTH.user.id, accion: `${accion}|${entidad}`, detalle: String(detalle || '').slice(0, 500) }).then(() => {}, () => {});
  },

  // Cambios en vivo desde otras computadoras
  escuchar() {
    if (this.canal) return;
    this.canal = AUTH.sb.channel('registros-' + this.empresaId)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'registros', filter: `empresa_id=eq.${this.empresaId}` }, p => this.aplicarRemoto(p.new))
      .subscribe();
  },
  detener() { if (this.canal) { AUTH.sb.removeChannel(this.canal); this.canal = null; } this.activo = false; this.hash = {}; },

  aplicarRemoto(f) {
    if (!f || !f.id || !DB.data) return;
    let obj; try { obj = JSON.parse(f.contenido); } catch (_) { return; }
    const h = this.huella(obj);
    if (this.hash[f.id] === h) return; // es un cambio propio que ya tenemos
    this.hash[f.id] = h;
    if (f.modificado_por && !this.usuarios[f.modificado_por]) AUTH.sb.from('miembros').select('user_id,email').eq('empresa_id', this.empresaId).then(({ data }) => (data || []).forEach(m => { this.usuarios[m.user_id] = m.email; }));
    const quien = this.usuarios[f.modificado_por] || 'Otro usuario';
    if (f.tipo === 'config') { if (obj.config) DB.data.config = Object.assign(DB.data.config, obj.config); DB.data.iniciado = DB.data.iniciado || !!obj.iniciado; }
    else {
      const k = { cliente: 'clientes', remito: 'remitos', orden: 'ordenes' }[f.tipo];
      if (!k) return;
      const arr = DB.data[k], i = arr.findIndex(x => x.id === f.id);
      if (obj._borrado) { if (i >= 0) arr.splice(i, 1); }
      else if (i >= 0) arr[i] = obj; else arr.push(obj);
      const nombre = f.tipo === 'remito' ? `remito ${obj.numeroRemito || ''}` : f.tipo === 'orden' ? `orden de pago ${obj.numero || ''}` : `cliente ${obj.nombre || ''}`;
      toast(`${quien} actualizó el ${nombre}`, 'ok');
    }
    DB.ver++;
    if (window.api) window.api.save(AUTH.user.id, DB.data);
    if (modalOpen()) this.renderPendiente = true; else render();
  },

  // ---------- Usuarios de la empresa (solo administradores) ----------
  async listarUsuarios() {
    const [{ data: mi }, { data: inv }] = await Promise.all([
      AUTH.sb.from('miembros').select('user_id,email,rol,activo').eq('empresa_id', this.empresaId),
      AUTH.sb.from('invitaciones').select('email,rol,creada').eq('empresa_id', this.empresaId)
    ]);
    return { miembros: mi || [], invitaciones: inv || [] };
  },
  async invitar(email, rol) {
    const { error } = await AUTH.sb.from('invitaciones').upsert({ empresa_id: this.empresaId, email: email.toLowerCase(), rol });
    if (error) throw error;
  },
  async quitarInvitacion(email) { await AUTH.sb.from('invitaciones').delete().eq('empresa_id', this.empresaId).eq('email', email); },
  async cambiarMiembro(userId, cambios) {
    const { error } = await AUTH.sb.from('miembros').update(cambios).eq('empresa_id', this.empresaId).eq('user_id', userId);
    if (error) throw error;
  }
};

// Al cerrar el modal se aplica cualquier cambio que haya llegado mientras tanto
document.addEventListener('click', () => { setTimeout(() => { if (SYNC.renderPendiente && !modalOpen()) { SYNC.renderPendiente = false; render(); } }, 50); });
