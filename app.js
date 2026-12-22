'use strict';
/* =========================================================
   ARCROM GESTIÓN  -  Administración de remitos, facturas y órdenes de pago
   ========================================================= */

// ---------- Constantes ----------
const FORMAS_PAGO = ['Transferencia', 'Cheque', 'E-cheq', 'Depósito', 'Efectivo', 'Cuenta corriente', 'Otro'];
const COND_IVA = ['Responsable Inscripto', 'Monotributista', 'Consumidor Final', 'Exento'];
const UNIDADES = ['Unidad', 'Caja', 'Paquete', 'Metro', 'Kg', 'Litro', 'Hora', 'Servicio'];
const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

// ---------- Íconos ----------
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  wallet: '<path d="M20 7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16V7"/><path d="M16 14h.01"/>',
  trend: '<path d="m23 6-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>',
  pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15h6M12 12v6"/>',
  sheet: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  folder: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'
};
const LOGO = '<img src="logo.png" alt="Arcrom" class="logo-img" draggable="false">';
const ic = (name, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${ICONS[name] || ''}</svg>`;

// ---------- Utilidades ----------
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtMoney = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 2 });
const money = n => fmtMoney.format(Number(n) || 0);
const fmtNum = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });
const num = n => fmtNum.format(Number(n) || 0);
const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
const pad = (n, l) => String(n).padStart(l, '0');
const uid = () => (typeof nuevoId === 'function' ? nuevoId() : Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const sum = (arr, f) => arr.reduce((a, x) => a + (typeof f === 'function' ? f(x) : Number(x[f]) || 0), 0);
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`; };
const fdate = iso => iso ? iso.slice(0, 10).split('-').reverse().join('/') : '';
const daysBetween = (a, b) => Math.floor((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 86400000);
const parseNum = v => { if (typeof v === 'number') return v; let s = String(v || '').trim().replace(/[\s$]/g, ''); if (!s) return 0; if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); const n = Number(s); return isNaN(n) ? 0 : n; };
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const initials = n => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const monthStart = () => todayISO().slice(0, 8) + '01';
const nroDoc = (pv, n) => `${pad(pv, 4)}-${pad(n, 8)}`;
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };


// ---------- Base de datos ----------
const DB = {
  data: null,
  ver: 0,
  defaults() {
    return {
      version: 2,
      iniciado: false,
      config: {
        empresa: { nombre: '', razonSocial: '', cuit: '', direccion: '', localidad: '', telefono: '', email: '' },
        diasAviso: 7
      },
      clientes: [], remitos: [], ordenes: [], historial: []
    };
  },
  uid: null,
  estadoNube: 'ok',
  async load(user, empresa) {
    this.uid = user.id;
    if (typeof SYNC !== 'undefined' && AUTH.empresaId) return SYNC.cargar(user, empresa);
    let local = null, nube = null, nubeOk = true;
    try {
      if (window.api) { const r = await window.api.load(user.id); local = r ? r.datos : null; this.integridad = r ? r.estado : 'nuevo'; }
      else local = JSON.parse(localStorage.getItem('arcrom-db-' + user.id) || 'null');
    } catch (e) { console.error(e); }
    try { nube = await NUBE.bajar(user.id); } catch (e) { console.warn('Sin conexión con la nube', e); nubeOk = false; }
    let d = null, subir = false, migrado = false;
    const t = x => (x && x._actualizado) || '';
    if (nube && local) { d = t(local) > t(nube) ? local : nube; subir = d === local; }
    else if (nube) d = nube;
    else if (local) { d = local; subir = true; }
    else {
      // Primera vez con esta cuenta: si había datos de antes en esta compu, se pasan a la cuenta
      const legacy = (typeof AUTH !== 'undefined' && AUTH.dev) ? null : window.api ? await window.api.loadLegacy() : JSON.parse(localStorage.getItem('arcrom-db') || 'null');
      if (legacy && Array.isArray(legacy.clientes) && (legacy.clientes.length || legacy.remitos.length)) { d = legacy; migrado = true; subir = true; }
    }
    this.setData(d);
    if (!d) {
      this.data.config.empresa.nombre = empresa || this.data.config.empresa.nombre;
      this.data.config.empresa.razonSocial = empresa || this.data.config.empresa.razonSocial;
    }
    this.data.cuenta = { email: user.email, empresa: empresa || (this.data.config.empresa.nombre) };
    this.estadoNube = nubeOk ? 'ok' : 'offline';
    if (window.api) await window.api.save(this.uid, this.data);
    if (subir && nubeOk) {
      try { await NUBE.subir(this.uid, this.data); if (migrado && window.api) await window.api.archiveLegacy(); } catch (e) { this.estadoNube = 'offline'; }
    }
  },
  setData(d) {
    const def = this.defaults();
    d = migrarDatos(d || {});
    this.data = Object.assign(def, d);
    this.data.config = Object.assign(this.defaults().config, d.config || {});
    this.data.config.empresa = Object.assign(this.defaults().config.empresa, (d.config || {}).empresa || {});
    ['clientes', 'remitos', 'ordenes', 'historial'].forEach(k => { if (!Array.isArray(this.data[k])) this.data[k] = []; });
    this.ver++;
  },
  save() {
    if (!this.uid) return;
    this.ver++;
    this.data._actualizado = new Date().toISOString();
    setSaving(true);
    clearTimeout(this._t);
    this._t = setTimeout(() => this.flush(), 400);
  },
  async flush() {
    clearTimeout(this._t);
    if (!this.uid || !this.data) return;
    const uid = this.uid, data = this.data;
    try {
      if (window.api) await window.api.save(uid, data);
      else localStorage.setItem('arcrom-db-' + uid, JSON.stringify(data));
    } catch (e) { toast('No se pudo guardar: ' + e.message, 'bad'); }
    if (typeof SYNC !== 'undefined' && SYNC.activo) {
      await SYNC.subirCambios();
      if (window.api) { try { await window.api.save(uid, data); } catch (_) {} }
    } else {
      try { await NUBE.subir(uid, data); this.estadoNube = 'ok'; }
      catch (e) { console.warn(e); this.estadoNube = 'offline'; }
    }
    this._t = null;
    setSaving(false);
  },
  flushSync() {
    if (!this.uid || !this.data) return;
    try {
      if (window.api) window.api.saveSync(this.uid, this.data);
      else localStorage.setItem('arcrom-db-' + this.uid, JSON.stringify(this.data));
    } catch (_) {}
  },
  // Si se cargaron datos desde otra computadora, se traen al volver a la ventana
  async revisarNube() {
    if (!this.uid || this._t || modalOpen() || (typeof SYNC !== 'undefined' && SYNC.activo)) return;
    try {
      const nube = await NUBE.bajar(this.uid);
      this.estadoNube = 'ok'; setSaving(false);
      if (nube && (nube._actualizado || '') > (this.data._actualizado || '')) {
        const cuenta = this.data.cuenta;
        this.setData(nube); this.data.cuenta = cuenta;
        if (window.api) await window.api.save(this.uid, this.data);
        render();
        toast('Datos actualizados desde la nube', 'ok');
      } else if (this.estadoNube === 'ok' && nube == null) { await NUBE.subir(this.uid, this.data); }
    } catch (_) { this.estadoNube = 'offline'; setSaving(false); }
  },
  cliente(id) { return this.data.clientes.find(c => c.id === id); },
  remito(id) { return this.data.remitos.find(r => r.id === id); },
  op(id) { return this.data.ordenes.find(o => o.id === id); }
};

function setSaving(on) {
  const el = $('#save-state');
  if (!el) return;
  const off = !on && (DB.estadoNube === 'offline' || DB.estadoNube === 'sinpermiso');
  el.classList.toggle('saving', on);
  el.classList.toggle('offline', off);
  const local = typeof AUTH !== 'undefined' && (AUTH.dev || (AUTH.sb && AUTH.sb.local));
  el.lastElementChild.textContent = on ? 'Guardando…' : local ? 'Guardado en esta PC' : DB.estadoNube === 'sinpermiso' ? 'Sin permiso para guardar en la nube' : off ? 'Sin conexión · se sube al volver' : 'En línea · sincronizado';
}


// ---------- Conversión de datos de versiones anteriores ----------
function migrarDatos(d) {
  if (!d || typeof d !== 'object') return d;
  if ((d.version || 1) >= 2) return d;
  const nro = (pv, n) => `${String(pv || 1).padStart(4, '0')}-${String(n || 0).padStart(8, '0')}`;
  d.remitos = (d.remitos || []).map(r => ({
    id: r.id, numeroRemito: r.numeroRemito || nro(r.pv, r.numero), fechaRemito: r.fechaRemito || r.fecha || '', clienteId: r.clienteId,
    formaPago: r.condicion === 'Contado' ? (r.formaPago || '') : 'Cuenta corriente', expediente: r.expediente || '', ordenCompra: r.ordenCompra || r.referencia || '',
    numeroFactura: r.numeroFactura || '', fechaFactura: r.fechaFactura || '', ordenPago: r.ordenPago || '',
    anulado: r.estado === 'anulado' || !!r.anulado, motivoAnulacion: r.motivoAnulacion || '', creado: r.creado, modificado: r.modificado
  }));
  d.clientes = (d.clientes || []).map(c => ({ ...c, tipo: c.tipo || (c.condIva === 'Exento' ? 'Organismo público' : 'Empresa') }));
  d.ordenes = d.ordenes || [];
  d.historial = d.historial || [];
  if (d.config) d.config = { empresa: d.config.empresa || {}, diasAviso: d.config.diasAviso || 7 };
  delete d.productos; delete d.pagos; delete d.seq;
  d.version = 2;
  return d;
}

// ---------- Estados ----------
const hoyISO = () => todayISO();
function estadoOP(op) {
  if (op.anulada) return 'anulada';
  if (op.pagada) return 'pagada';
  if (!op.vencimiento) return 'pendiente';
  const dias = daysBetween(hoyISO(), op.vencimiento);
  if (dias < 0) return 'vencida';
  if (dias <= (Number(DB.data.config.diasAviso) || 7)) return 'avencer';
  return 'pendiente';
}
const EST_OP = {
  pendiente: ['Pendiente', 'b-info'], avencer: ['A vencer', 'b-warn'], vencida: ['Vencida', 'b-bad'], pagada: ['Pagada', 'b-ok'], anulada: ['Anulada', 'b-mut']
};
const badgeOP = op => { const [t, c] = EST_OP[estadoOP(op)]; return `<span class="badge ${c}">${t}</span>`; };
function diasTexto(op) {
  if (op.pagada || op.anulada || !op.vencimiento) return '';
  const d = daysBetween(hoyISO(), op.vencimiento);
  if (d < 0) return `hace ${-d} día${d === -1 ? '' : 's'}`;
  if (d === 0) return 'vence hoy';
  return `en ${d} día${d === 1 ? '' : 's'}`;
}

function estadoRemito(r) {
  if (r.anulado) return 'anulado';
  const f = !!String(r.numeroFactura || '').trim(), o = !!String(r.ordenPago || '').trim();
  if (f && o) return 'completo';
  if (!f && !o) return 'falta';
  return f ? 'sinop' : 'sinfactura';
}
const EST_REM = {
  completo: ['Completo', 'b-ok'], sinfactura: ['Sin factura', 'b-warn'], sinop: ['Sin orden de pago', 'b-warn'], falta: ['Sin factura ni OP', 'b-bad'], anulado: ['Anulado', 'b-mut']
};
const badgeRem = r => { const [t, c] = EST_REM[estadoRemito(r)]; return `<span class="badge ${c}">${t}</span>`; };

const opsVivas = () => DB.data.ordenes.filter(o => !o.anulada);
const remitosDeOP = op => DB.data.remitos.filter(r => !r.anulado && norm(r.ordenPago) && norm(r.ordenPago) === norm(op.numero));
const opDeRemito = r => r.ordenPago ? DB.data.ordenes.find(o => !o.anulada && norm(o.numero) === norm(r.ordenPago)) : null;

// ---------- Historial de cambios ----------
function usuarioActual() { return (DB.data.cuenta && DB.data.cuenta.email) || 'usuario'; }
function auditar(accion, entidad, obj, detalle = '') {
  const ahora = new Date().toISOString();
  if (obj) {
    if (!obj.creado) { obj.creado = ahora; obj.creadoPor = usuarioActual(); }
    obj.modificado = ahora; obj.modificadoPor = usuarioActual();
  }
  DB.data.historial.unshift({ id: uid(), fecha: ahora, usuario: usuarioActual(), accion, entidad, ref: obj ? obj.id : '', detalle });
  if (typeof SYNC !== 'undefined') SYNC.registrarHistorial(accion, entidad, detalle);
  if (DB.data.historial.length > 3000) DB.data.historial.length = 3000;
}

// ---------- Estado de la interfaz ----------
const state = {
  view: 'panel',
  param: null,
  f: {
    remitos: { q: '', estado: 'todos', desde: '', hasta: '', cliente: '' },
    ordenes: { q: '', estado: 'todos', cliente: '' },
    clientes: { q: '' },
    historial: { q: '' },
    reportes: { desde: '', hasta: '' }
  }
};

const NAV = [
  { sec: 'Principal' },
  { id: 'panel', t: 'Panel', i: 'home', sub: 'Tablero de control administrativo' },
  { sec: 'Administración' },
  { id: 'remitos', t: 'Remitos', i: 'file', sub: 'Remitos, facturas, expedientes y órdenes de compra' },
  { id: 'ordenes', t: 'Órdenes de pago', i: 'wallet', sub: 'Deuda pendiente, a vencer y vencida' },
  { id: 'clientes', t: 'Clientes / organismos', i: 'users', sub: 'Registro de clientes y organismos' },
  { sec: 'Control' },
  { id: 'reportes', t: 'Reportes', i: 'chart', sub: 'Informes administrativos' },
  { id: 'historial', t: 'Historial', i: 'clock', sub: 'Quién cargó o modificó cada dato' },
  { id: 'config', t: 'Configuración', i: 'gear', sub: 'Empresa, copias de seguridad e importación' }
];
const VIEW_TITLES = { cliente: ['Ficha del cliente / organismo', 'Remitos y órdenes de pago'] };

function renderNav() {
  const vencidas = opsVivas().filter(o => estadoOP(o) === 'vencida').length;
  const active = state.view === 'cliente' ? 'clientes' : state.view;
  $('#nav').innerHTML = NAV.map(n => n.sec
    ? `<div class="nav-section">${n.sec}</div>`
    : `<a class="${active === n.id ? 'active' : ''}" data-action="go" data-view="${n.id}">${ic(n.i)}<span>${n.t}</span>${n.id === 'ordenes' && vencidas ? `<span class="count" title="Órdenes vencidas">${vencidas}</span>` : ''}</a>`
  ).join('');
}

function go(view, param = null) {
  state.view = view; state.param = param;
  render();
  $('#content').scrollTop = 0;
}

function render() {
  if (!DB.data) return;
  if (!DB.data.iniciado) { renderWelcome(); return; }
  renderNav();
  const n = NAV.find(x => x.id === state.view);
  const [t, s] = n ? [n.t, n.sub] : (VIEW_TITLES[state.view] || ['', '']);
  $('#page-title').textContent = t;
  $('#page-sub').textContent = s;
  $('#content').innerHTML = (VIEWS[state.view] || VIEWS.panel)();
  hydrateIcons($('#content'));
}

function hydrateIcons(root = document) {
  $$('[data-icon]', root).forEach(el => { if (!el.firstChild) el.innerHTML = ic(el.dataset.icon); });
}

// ---------- Componentes ----------
const kpi = (label, value, icon, color, foot = '', action = '') => `
  <div class="card kpi ${action ? 'kpi-click' : ''}" ${action}><div class="k-ico ${color}">${ic(icon)}</div>
  <div><div class="k-label">${label}</div><div class="k-val">${value}</div>${foot ? `<div class="k-foot">${foot}</div>` : ''}</div></div>`;
const emptyState = (icon, title, text, btn = '') => `
  <div class="empty-state"><div class="big">${ic(icon)}</div><h4>${title}</h4><div>${text}</div>${btn ? `<div style="margin-top:16px">${btn}</div>` : ''}</div>`;
const iconBtn = (icon, action, attrs = '', title = '', cls = '') => `<button class="btn-icon ${cls}" title="${title}" data-action="${action}" ${attrs}>${ic(icon)}</button>`;
const opts = (list, sel) => list.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(sel) ? 'selected' : ''}>${esc(t)}</option>`; }).join('');
const clientesOrdenados = () => DB.data.clientes.filter(c => !c.inactivo).slice().sort((a, b) => a.nombre.localeCompare(b.nombre));
const clienteOpts = (sel, vacio = 'Seleccionar…') => `<option value="">${vacio}</option>` + clientesOrdenados().map(c => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.nombre)}${c.cuit ? ' — ' + esc(c.cuit) : ''}</option>`).join('');
const nombreCliente = id => (DB.cliente(id) || { nombre: '—' }).nombre;
const cmpFecha = (ka) => (a, b) => (b[ka] || '').localeCompare(a[ka] || '') || (b.creado || '').localeCompare(a.creado || '');
const pieLista = html => `<div class="toolbar" style="border-top:1px solid var(--border);border-bottom:0;justify-content:flex-end;gap:26px">${html}</div>`;

function resumenDeuda(list = opsVivas()) {
  const r = { pendiente: 0, avencer: 0, vencida: 0, pagada: 0, nPend: 0, nAv: 0, nVen: 0, nPag: 0 };
  list.forEach(o => {
    const e = estadoOP(o), v = Number(o.importe) || 0;
    if (e === 'pendiente') { r.pendiente += v; r.nPend++; }
    if (e === 'avencer') { r.avencer += v; r.nAv++; }
    if (e === 'vencida') { r.vencida += v; r.nVen++; }
    if (e === 'pagada') { r.pagada += v; r.nPag++; }
  });
  r.total = r.pendiente + r.avencer + r.vencida;
  return r;
}

/* =========================================================
   VISTAS
   ========================================================= */
const VIEWS = {};

// ---------- Panel ----------
VIEWS.panel = () => {
  const d = DB.data, mes = hoyISO().slice(0, 7);
  const r = resumenDeuda();
  const rems = d.remitos.filter(x => !x.anulado);
  const remMes = rems.filter(x => (x.fechaRemito || '').startsWith(mes)).length;
  const sinFac = rems.filter(x => !String(x.numeroFactura || '').trim()).length;
  const sinOP = rems.filter(x => !String(x.ordenPago || '').trim()).length;
  const pagMes = sum(opsVivas().filter(o => o.pagada && (o.fechaPago || '').startsWith(mes)), 'importe');
  const urgentes = opsVivas().filter(o => ['vencida', 'avencer'].includes(estadoOP(o))).sort((a, b) => (a.vencimiento || '').localeCompare(b.vencimiento || ''));
  const ultimos = d.remitos.slice().sort(cmpFecha('fechaRemito')).slice(0, 8);
  return `
  <div class="grid g-4 mb">
    ${kpi('Deuda pendiente total', money(r.total), 'wallet', 'k-blue', `${r.nPend + r.nAv + r.nVen} órdenes de pago sin cobrar`, 'data-action="ir-op" data-estado="todos"')}
    ${kpi('A vencer', money(r.avencer), 'clock', 'k-amber', `${r.nAv} orden(es) en los próximos ${d.config.diasAviso} días`, 'data-action="ir-op" data-estado="avencer"')}
    ${kpi('Vencida', money(r.vencida), 'alert', 'k-red', `${r.nVen} orden(es) vencida(s)`, 'data-action="ir-op" data-estado="vencida"')}
    ${kpi('Pagado este mes', money(pagMes), 'check', 'k-green', `${r.nPag} órdenes pagadas en total`, 'data-action="ir-op" data-estado="pagada"')}
  </div>
  <div class="grid g-3 mb">
    ${kpi('Remitos cargados este mes', remMes, 'file', 'k-cyan', `${rems.length} remitos en total`, 'data-action="ir-rem" data-estado="todos"')}
    ${kpi('Remitos sin factura', sinFac, 'alert', sinFac ? 'k-amber' : 'k-green', 'Falta cargar el número de factura', 'data-action="ir-rem" data-estado="sinfactura"')}
    ${kpi('Remitos sin orden de pago', sinOP, 'alert', sinOP ? 'k-amber' : 'k-green', 'Falta cargar la orden de pago', 'data-action="ir-rem" data-estado="sinop"')}
  </div>

  <div class="grid g-main mb">
    <div class="card">
      <div class="card-h"><h3>Vencidas y por vencer</h3><span class="sub">Órdenes de pago que requieren atención</span><div class="right"><button class="btn btn-sm" data-action="go" data-view="ordenes">Ver todas</button></div></div>
      <div class="card-b p0">${urgentes.length ? `<div class="table-wrap"><table class="t"><thead><tr><th>Orden de pago</th><th>Cliente / organismo</th><th>Vencimiento</th><th class="num">Importe</th><th>Estado</th></tr></thead><tbody>
        ${urgentes.slice(0, 10).map(o => `<tr class="click" data-action="ver-op" data-id="${o.id}"><td class="mono strong">${esc(o.numero)}</td><td>${esc(nombreCliente(o.clienteId))}</td>
          <td><div class="cell-2">${fdate(o.vencimiento)}<small>${diasTexto(o)}</small></div></td><td class="num strong">${money(o.importe)}</td><td>${badgeOP(o)}</td></tr>`).join('')}
      </tbody></table></div>` : emptyState('check', 'Todo al día', 'No hay órdenes de pago vencidas ni por vencer.')}</div>
    </div>
    <div class="card">
      <div class="card-h"><h3>Acciones rápidas</h3></div>
      <div class="card-b"><div class="quick quick-col">
        <button data-action="nuevo-remito"><span class="qi k-blue">${ic('file')}</span><div><b>Cargar remito</b><small>Con factura, expediente y órdenes</small></div></button>
        <button data-action="nueva-op"><span class="qi k-green">${ic('wallet')}</span><div><b>Cargar orden de pago</b><small>Importe y vencimiento</small></div></button>
        <button data-action="nuevo-cliente"><span class="qi k-cyan">${ic('user')}</span><div><b>Nuevo cliente / organismo</b><small>Alta en el registro</small></div></button>
        <button data-action="importar-carpeta"><span class="qi k-amber">${ic('folder')}</span><div><b>Importar carpeta</b><small>Excel, CSV o copia de seguridad</small></div></button>
      </div></div>
    </div>
  </div>

  <div class="card">
    <div class="card-h"><h3>Últimos remitos</h3><div class="right"><button class="btn btn-sm" data-action="go" data-view="remitos">Ver todos</button></div></div>
    <div class="card-b p0">${ultimos.length ? tablaRemitos(ultimos, true) : emptyState('file', 'Todavía no hay remitos', 'Cargá el primero o importá una carpeta con tus datos.', `<button class="btn btn-primary" data-action="nuevo-remito">${ic('plus')}Cargar remito</button>`)}</div>
  </div>`;
};

// ---------- Remitos ----------
function tablaRemitos(list, compact = false) {
  return `<div class="table-wrap"><table class="t"><thead><tr>
    <th>N° remito</th><th>Fecha remito</th><th>Cliente / organismo</th>${compact ? '' : '<th>Expediente</th><th>Orden de compra</th>'}<th>Factura</th><th>Orden de pago</th><th>Estado</th><th class="actions"></th>
  </tr></thead><tbody>
  ${list.map(r => {
    const op = opDeRemito(r);
    return `<tr class="click ${r.anulado ? 'row-off' : ''}" data-action="ver-remito" data-id="${r.id}">
      <td class="mono strong">${esc(r.numeroRemito || '—')}</td>
      <td>${fdate(r.fechaRemito)}</td>
      <td class="strong">${esc(nombreCliente(r.clienteId))}</td>
      ${compact ? '' : `<td class="mono">${esc(r.expediente || '—')}</td><td class="mono">${esc(r.ordenCompra || '—')}</td>`}
      <td>${r.numeroFactura ? `<div class="cell-2"><span class="mono">${esc(r.numeroFactura)}</span><small>${fdate(r.fechaFactura)}</small></div>` : '<span class="muted">—</span>'}</td>
      <td>${r.ordenPago ? `<div class="cell-2"><span class="mono">${esc(r.ordenPago)}</span>${op ? `<small>${EST_OP[estadoOP(op)][0]}</small>` : ''}</div>` : '<span class="muted">—</span>'}</td>
      <td>${badgeRem(r)}</td>
      <td class="actions">${r.anulado ? '' : iconBtn('edit', 'editar-remito', `data-id="${r.id}"`, 'Editar')}</td></tr>`;
  }).join('')}</tbody></table></div>`;
}

function remitosFiltrados() {
  const f = state.f.remitos, q = norm(f.q);
  return DB.data.remitos.filter(r => {
    const e = estadoRemito(r);
    if (f.estado === 'todos' && e === 'anulado') return false;
    if (f.estado !== 'todos' && f.estado !== e) return false;
    if (f.cliente && r.clienteId !== f.cliente) return false;
    if (f.desde && (r.fechaRemito || '') < f.desde) return false;
    if (f.hasta && (r.fechaRemito || '') > f.hasta) return false;
    if (q) {
      const c = DB.cliente(r.clienteId) || {};
      if (!norm(`${r.numeroRemito} ${c.nombre} ${c.cuit} ${r.expediente} ${r.ordenCompra} ${r.numeroFactura} ${r.ordenPago} ${r.formaPago}`).includes(q)) return false;
    }
    return true;
  }).sort(cmpFecha('fechaRemito'));
}

VIEWS.remitos = () => {
  const f = state.f.remitos;
  const seg = [['todos', 'Todos'], ['sinfactura', 'Sin factura'], ['sinop', 'Sin OP'], ['falta', 'Sin ninguna'], ['completo', 'Completos'], ['anulado', 'Anulados']];
  return `<div class="card">
    <div class="toolbar">
      <div class="search-in"><span data-icon="search"></span><input class="input" data-filter="remitos.q" value="${esc(f.q)}" placeholder="Buscar remito, expediente, factura, OC, OP…"></div>
      <select class="input sm" data-filter="remitos.cliente">${clienteOpts(f.cliente, 'Todos los clientes')}</select>
      <span class="lbl-inline">Desde</span><input type="date" class="input sm" data-filter="remitos.desde" value="${f.desde}">
      <span class="lbl-inline">Hasta</span><input type="date" class="input sm" data-filter="remitos.hasta" value="${f.hasta}">
      <span class="grow"></span>
      <button class="btn" data-action="exportar-remitos">${ic('sheet')}Excel</button>
      <button class="btn btn-primary" data-action="nuevo-remito">${ic('plus')}Cargar remito</button>
    </div>
    <div class="toolbar" style="padding-top:10px;padding-bottom:10px"><div class="seg">${seg.map(([k, t]) => `<button class="${f.estado === k ? 'on' : ''}" data-action="filtro" data-key="remitos.estado" data-val="${k}">${t}</button>`).join('')}</div></div>
    <div id="list">${listaRemitos()}</div>
  </div>`;
};
function listaRemitos() {
  const list = remitosFiltrados();
  if (!list.length) return DB.data.remitos.length ? emptyState('search', 'Sin resultados', 'Probá cambiando los filtros.')
    : emptyState('file', 'Todavía no hay remitos', 'Cargá el primero o importá una carpeta con tus datos.', `<button class="btn btn-primary" data-action="nuevo-remito">${ic('plus')}Cargar remito</button> <button class="btn" data-action="importar-carpeta">${ic('folder')}Importar carpeta</button>`);
  return tablaRemitos(list) + pieLista(`<span class="muted">${list.length} remito(s)</span><span>Sin factura: <b>${list.filter(r => ['sinfactura', 'falta'].includes(estadoRemito(r))).length}</b></span><span>Sin orden de pago: <b>${list.filter(r => ['sinop', 'falta'].includes(estadoRemito(r))).length}</b></span>`);
}

function formRemito(id, prefill = {}) {
  const r = id ? DB.remito(id) : { fechaRemito: hoyISO(), formaPago: 'Transferencia', clienteId: prefill.cliente || '' };
  const opsDl = DB.data.ordenes.filter(o => !o.anulada).map(o => `<option value="${esc(o.numero)}">${esc(nombreCliente(o.clienteId))} · ${money(o.importe)}</option>`).join('');
  openModal(`
    <div class="modal-h"><div><h3>${id ? 'Editar remito' : 'Cargar remito'}</h3><div class="sub">${id ? 'Modificado por última vez por ' + esc(r.modificadoPor || '-') : 'Completá lo que tengas; el resto se puede cargar después'}</div></div>${iconBtn('x', 'close-modal')}</div>
    <form data-form="remito" data-id="${id || ''}"><div class="modal-b"><div class="form-grid">
      <div class="form-section">Remito</div>
      <div class="field c4"><label>Número de remito <span class="req">*</span></label><input class="input mono" name="numeroRemito" value="${esc(r.numeroRemito)}" required autofocus placeholder="0001-00001234"></div>
      <div class="field c4"><label>Fecha del remito <span class="req">*</span></label><input class="input" type="date" name="fechaRemito" value="${esc(r.fechaRemito)}" required></div>
      <div class="field c4"><label>Forma de pago</label><select class="input" name="formaPago">${opts(FORMAS_PAGO, r.formaPago)}</select></div>
      <div class="field c12"><label>Cliente / organismo <span class="req">*</span></label>
        <div class="with-btn"><select class="input" name="clienteId" required id="rem-cliente">${clienteOpts(r.clienteId)}</select><button type="button" class="btn" data-action="nuevo-cliente" data-from="remito">${ic('plus')}Nuevo</button></div></div>
      <div class="form-section">Expediente y compra</div>
      <div class="field c6"><label>Expediente</label><input class="input mono" name="expediente" value="${esc(r.expediente)}" placeholder="Ej.: 1234-MS-2026"></div>
      <div class="field c6"><label>Orden de compra</label><input class="input mono" name="ordenCompra" value="${esc(r.ordenCompra)}"></div>
      <div class="form-section">Facturación y pago</div>
      <div class="field c4"><label>Número de factura</label><input class="input mono" name="numeroFactura" value="${esc(r.numeroFactura)}" placeholder="A 0001-00004321"></div>
      <div class="field c4"><label>Fecha de la factura</label><input class="input" type="date" name="fechaFactura" value="${esc(r.fechaFactura)}"></div>
      <div class="field c4"><label>Orden de pago</label><input class="input mono" name="ordenPago" value="${esc(r.ordenPago)}" list="dl-ops" placeholder="N° de OP"><datalist id="dl-ops">${opsDl}</datalist></div>
    </div></div>
    <div class="modal-f">${id ? `<div class="left"><button type="button" class="btn btn-danger" data-action="anular-remito" data-id="${id}">${ic('ban')}Anular</button></div>` : ''}
      <button type="button" class="btn" data-action="close-modal">Cancelar</button><button class="btn btn-primary" type="submit">${ic('check')}Guardar remito</button></div></form>`, 'wide');
}

function verRemito(id) {
  const r = DB.remito(id); if (!r) return;
  const c = DB.cliente(r.clienteId) || {};
  const op = opDeRemito(r);
  const fila = (k, v) => `<dt>${k}</dt><dd>${v || '<span class="muted">—</span>'}</dd>`;
  openModal(`
    <div class="modal-h"><div><h3>Remito ${esc(r.numeroRemito)} &nbsp;${badgeRem(r)}</h3><div class="sub">${fdate(r.fechaRemito)} · ${esc(c.nombre || '')}</div></div>${iconBtn('x', 'close-modal')}</div>
    <div class="modal-b"><dl class="kv">
      ${fila('Cliente / organismo', c.id ? `<a href="#" data-action="ver-cliente" data-id="${c.id}">${esc(c.nombre)}</a>${c.cuit ? ' <span class="muted">· CUIT ' + esc(c.cuit) + '</span>' : ''}` : '')}
      ${fila('Fecha del remito', fdate(r.fechaRemito))}
      ${fila('Forma de pago', esc(r.formaPago))}
      ${fila('Expediente', esc(r.expediente))}
      ${fila('Orden de compra', esc(r.ordenCompra))}
      ${fila('Número de factura', esc(r.numeroFactura))}
      ${fila('Fecha de la factura', fdate(r.fechaFactura))}
      ${fila('Orden de pago', r.ordenPago ? esc(r.ordenPago) + (op ? ` · ${badgeOP(op)} · ${money(op.importe)} · vence ${fdate(op.vencimiento)}` : ' <span class="muted">(no cargada en Órdenes de pago)</span>') : '')}
      ${r.anulado ? fila('Motivo de anulación', `<span style="color:var(--bad)">${esc(r.motivoAnulacion)}</span>`) : ''}
    </dl>
    <div class="audit">Cargado por ${esc(r.creadoPor || '-')} el ${r.creado ? new Date(r.creado).toLocaleString('es-AR') : '-'} · Última modificación: ${esc(r.modificadoPor || '-')} ${r.modificado ? new Date(r.modificado).toLocaleString('es-AR') : ''}</div></div>
    <div class="modal-f">
      ${op ? `<div class="left"><button class="btn" data-action="ver-op" data-id="${op.id}">${ic('wallet')}Ver orden de pago</button></div>` : (r.ordenPago && !r.anulado ? `<div class="left"><button class="btn" data-action="nueva-op" data-numero="${esc(r.ordenPago)}" data-cliente="${r.clienteId}">${ic('plus')}Cargar esta OP</button></div>` : '')}
      ${r.anulado ? '' : `<button class="btn btn-primary" data-action="editar-remito" data-id="${r.id}">${ic('edit')}Editar</button>`}
    </div>`, 'wide');
}

// ---------- Órdenes de pago ----------
function opsFiltradas() {
  const f = state.f.ordenes, q = norm(f.q);
  return DB.data.ordenes.filter(o => {
    const e = estadoOP(o);
    if (f.estado === 'todos' && e === 'anulada') return false;
    if (f.estado === 'deuda' && !['pendiente', 'avencer', 'vencida'].includes(e)) return false;
    if (!['todos', 'deuda'].includes(f.estado) && f.estado !== e) return false;
    if (f.cliente && o.clienteId !== f.cliente) return false;
    if (q) {
      const c = DB.cliente(o.clienteId) || {};
      if (!norm(`${o.numero} ${c.nombre} ${c.cuit} ${o.expediente} ${o.notas}`).includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    const pa = estadoOP(a) === 'pagada' ? 1 : 0, pb = estadoOP(b) === 'pagada' ? 1 : 0;
    return pa - pb || (a.vencimiento || '9').localeCompare(b.vencimiento || '9');
  });
}
VIEWS.ordenes = () => {
  const f = state.f.ordenes;
  const r = resumenDeuda(opsVivas().filter(o => !f.cliente || o.clienteId === f.cliente));
  const seg = [['todos', 'Todas'], ['deuda', 'Deuda pendiente'], ['avencer', 'A vencer'], ['vencida', 'Vencidas'], ['pagada', 'Pagadas'], ['anulada', 'Anuladas']];
  return `
  <div class="grid g-4 mb">
    ${kpi('Deuda pendiente', money(r.total), 'wallet', 'k-blue', `${r.nPend + r.nAv + r.nVen} sin cobrar`, 'data-action="filtro" data-key="ordenes.estado" data-val="deuda"')}
    ${kpi('Pendiente (al día)', money(r.pendiente), 'clock', 'k-cyan', `${r.nPend} orden(es)`, 'data-action="filtro" data-key="ordenes.estado" data-val="deuda"')}
    ${kpi('A vencer', money(r.avencer), 'alert', 'k-amber', `Próximos ${DB.data.config.diasAviso} días · ${r.nAv}`, 'data-action="filtro" data-key="ordenes.estado" data-val="avencer"')}
    ${kpi('Vencida', money(r.vencida), 'alert', 'k-red', `${r.nVen} orden(es)`, 'data-action="filtro" data-key="ordenes.estado" data-val="vencida"')}
  </div>
  <div class="card">
    <div class="toolbar">
      <div class="search-in"><span data-icon="search"></span><input class="input" data-filter="ordenes.q" value="${esc(f.q)}" placeholder="Buscar N° de OP, cliente, expediente…"></div>
      <select class="input sm" data-filter="ordenes.cliente" data-rerender="1">${clienteOpts(f.cliente, 'Todos los clientes')}</select>
      <span class="grow"></span>
      <button class="btn" data-action="exportar-ops">${ic('sheet')}Excel</button>
      <button class="btn btn-primary" data-action="nueva-op">${ic('plus')}Cargar orden de pago</button>
    </div>
    <div class="toolbar" style="padding-top:10px;padding-bottom:10px"><div class="seg">${seg.map(([k, t]) => `<button class="${f.estado === k ? 'on' : ''}" data-action="filtro" data-key="ordenes.estado" data-val="${k}">${t}</button>`).join('')}</div></div>
    <div id="list">${listaOPs()}</div>
  </div>`;
};
function listaOPs() {
  const list = opsFiltradas();
  if (!list.length) return DB.data.ordenes.length ? emptyState('search', 'Sin resultados', 'Probá con otros filtros.')
    : emptyState('wallet', 'Todavía no hay órdenes de pago', 'Cargá las órdenes de pago con su importe y vencimiento para controlar la deuda.', `<button class="btn btn-primary" data-action="nueva-op">${ic('plus')}Cargar orden de pago</button>`);
  return `<div class="table-wrap"><table class="t"><thead><tr><th>Orden de pago</th><th>Fecha</th><th>Cliente / organismo</th><th>Remitos</th><th>Vencimiento</th><th class="num">Importe</th><th>Estado</th><th class="actions"></th></tr></thead><tbody>
  ${list.map(o => { const rs = remitosDeOP(o); return `<tr class="click ${o.anulada ? 'row-off' : ''}" data-action="ver-op" data-id="${o.id}">
    <td class="mono strong">${esc(o.numero)}</td><td>${fdate(o.fecha)}</td>
    <td class="strong">${esc(nombreCliente(o.clienteId))}</td>
    <td>${rs.length ? `<span class="mono small">${rs.slice(0, 3).map(r => esc(r.numeroRemito)).join(', ')}${rs.length > 3 ? ` +${rs.length - 3}` : ''}</span>` : '<span class="muted">—</span>'}</td>
    <td><div class="cell-2">${o.vencimiento ? fdate(o.vencimiento) : '<span class="muted">Sin fecha</span>'}<small>${o.pagada ? 'Pagada el ' + fdate(o.fechaPago) : diasTexto(o)}</small></div></td>
    <td class="num strong">${money(o.importe)}</td><td>${badgeOP(o)}</td>
    <td class="actions">${!o.pagada && !o.anulada ? `<button class="btn btn-sm btn-success" data-action="marcar-pagada" data-id="${o.id}">${ic('check')}Pagada</button>` : ''}${o.anulada ? '' : iconBtn('edit', 'editar-op', `data-id="${o.id}"`, 'Editar')}</td></tr>`; }).join('')}
  </tbody></table></div>` + pieLista(`<span class="muted">${list.length} orden(es)</span><span>Total: <b>${money(sum(list.filter(o => !o.anulada), 'importe'))}</b></span><span>Sin cobrar: <b class="amt-bad">${money(sum(list.filter(o => ['pendiente', 'avencer', 'vencida'].includes(estadoOP(o))), 'importe'))}</b></span>`);
}

function formOP(id, prefill = {}) {
  const o = id ? DB.op(id) : { fecha: hoyISO(), numero: prefill.numero || '', clienteId: prefill.cliente || '' };
  openModal(`
    <div class="modal-h"><div><h3>${id ? 'Editar orden de pago' : 'Cargar orden de pago'}</h3><div class="sub">El estado (pendiente, a vencer, vencida) se calcula solo con la fecha de vencimiento</div></div>${iconBtn('x', 'close-modal')}</div>
    <form data-form="op" data-id="${id || ''}"><div class="modal-b"><div class="form-grid">
      <div class="field c4"><label>Número de orden de pago <span class="req">*</span></label><input class="input mono" name="numero" value="${esc(o.numero)}" required autofocus></div>
      <div class="field c4"><label>Fecha de emisión</label><input class="input" type="date" name="fecha" value="${esc(o.fecha)}"></div>
      <div class="field c4"><label>Fecha de vencimiento <span class="req">*</span></label><input class="input" type="date" name="vencimiento" value="${esc(o.vencimiento)}" required></div>
      <div class="field c8"><label>Cliente / organismo <span class="req">*</span></label>
        <div class="with-btn"><select class="input" name="clienteId" required id="op-cliente">${clienteOpts(o.clienteId)}</select><button type="button" class="btn" data-action="nuevo-cliente" data-from="op">${ic('plus')}Nuevo</button></div></div>
      <div class="field c4"><label>Importe <span class="req">*</span></label><input class="input num-in" name="importe" value="${o.importe != null ? esc(String(o.importe).replace('.', ',')) : ''}" required placeholder="0,00"></div>
      <div class="field c6"><label>Expediente</label><input class="input mono" name="expediente" value="${esc(o.expediente)}"></div>
      <div class="field c6"><label>Notas</label><input class="input" name="notas" value="${esc(o.notas)}"></div>
      <div class="field c12"><label class="check"><input type="checkbox" name="pagada" ${o.pagada ? 'checked' : ''}> Ya está pagada</label></div>
      <div class="field c4"><label>Fecha de pago</label><input class="input" type="date" name="fechaPago" value="${esc(o.fechaPago || '')}"></div>
      <div class="field c8"><span class="hint" style="margin-top:28px">Los remitos se vinculan solos cuando tienen este mismo número en "Orden de pago".</span></div>
    </div></div>
    <div class="modal-f">${id ? `<div class="left"><button type="button" class="btn btn-danger" data-action="anular-op" data-id="${id}">${ic('ban')}Anular</button></div>` : ''}
      <button type="button" class="btn" data-action="close-modal">Cancelar</button><button class="btn btn-primary" type="submit">${ic('check')}Guardar</button></div></form>`, 'wide');
}

function verOP(id) {
  const o = DB.op(id); if (!o) return;
  const rs = remitosDeOP(o);
  openModal(`
    <div class="modal-h"><div><h3>Orden de pago ${esc(o.numero)} &nbsp;${badgeOP(o)}</h3><div class="sub">${esc(nombreCliente(o.clienteId))}</div></div>${iconBtn('x', 'close-modal')}</div>
    <div class="modal-b">
      <div class="grid g-3 mb">${kpi('Importe', money(o.importe), 'wallet', 'k-blue')}${kpi('Vencimiento', o.vencimiento ? fdate(o.vencimiento) : '—', 'calendar', estadoOP(o) === 'vencida' ? 'k-red' : estadoOP(o) === 'avencer' ? 'k-amber' : 'k-cyan', diasTexto(o))}${kpi('Estado', EST_OP[estadoOP(o)][0], 'check', o.pagada ? 'k-green' : 'k-amber', o.pagada ? 'Pagada el ' + fdate(o.fechaPago) : '')}</div>
      <dl class="kv">
        <dt>Fecha de emisión</dt><dd>${fdate(o.fecha) || '—'}</dd>
        <dt>Expediente</dt><dd>${esc(o.expediente || '—')}</dd>
        ${o.notas ? `<dt>Notas</dt><dd>${esc(o.notas)}</dd>` : ''}
        ${o.anulada ? `<dt>Motivo de anulación</dt><dd style="color:var(--bad)">${esc(o.motivoAnulacion)}</dd>` : ''}
      </dl>
      <h4 style="margin:18px 0 8px">Remitos de esta orden (${rs.length})</h4>
      ${rs.length ? `<div class="card">${tablaRemitos(rs, true)}</div>` : '<div class="muted small">Ningún remito tiene cargado este número de orden de pago.</div>'}
      <div class="audit">Cargada por ${esc(o.creadoPor || '-')} · Última modificación: ${esc(o.modificadoPor || '-')} ${o.modificado ? new Date(o.modificado).toLocaleString('es-AR') : ''}</div>
    </div>
    <div class="modal-f">
      ${!o.pagada && !o.anulada ? `<button class="btn btn-success" data-action="marcar-pagada" data-id="${o.id}">${ic('check')}Marcar como pagada</button>` : ''}
      ${o.pagada && !o.anulada ? `<button class="btn" data-action="desmarcar-pagada" data-id="${o.id}">Volver a pendiente</button>` : ''}
      ${o.anulada ? '' : `<button class="btn btn-primary" data-action="editar-op" data-id="${o.id}">${ic('edit')}Editar</button>`}
    </div>`, 'wide');
}

// ---------- Clientes / organismos ----------
VIEWS.clientes = () => `<div class="card">
  <div class="toolbar">
    <div class="search-in"><span data-icon="search"></span><input class="input" data-filter="clientes.q" value="${esc(state.f.clientes.q)}" placeholder="Buscar por nombre, CUIT, contacto…"></div>
    <span class="grow"></span>
    <button class="btn" data-action="exportar-clientes">${ic('sheet')}Excel</button>
    <button class="btn btn-primary" data-action="nuevo-cliente">${ic('plus')}Nuevo cliente / organismo</button>
  </div>
  <div id="list">${listaClientes()}</div></div>`;
function listaClientes() {
  const q = norm(state.f.clientes.q);
  const list = DB.data.clientes.filter(c => !q || norm(`${c.nombre} ${c.cuit} ${c.contacto} ${c.telefono} ${c.email} ${c.localidad}`).includes(q)).sort((a, b) => a.nombre.localeCompare(b.nombre));
  if (!list.length) return DB.data.clientes.length ? emptyState('search', 'Sin resultados', '')
    : emptyState('users', 'Todavía no hay clientes ni organismos', 'Cargalos para asociarlos a los remitos y órdenes de pago.', `<button class="btn btn-primary" data-action="nuevo-cliente">${ic('plus')}Nuevo cliente / organismo</button>`);
  return `<div class="table-wrap"><table class="t"><thead><tr><th>Nombre</th><th>CUIT</th><th>Contacto</th><th>Localidad</th><th class="num">Remitos</th><th class="num">Deuda pendiente</th><th class="num">Vencida</th><th class="actions"></th></tr></thead><tbody>
  ${list.map(c => { const r = resumenDeuda(opsVivas().filter(o => o.clienteId === c.id)); return `<tr class="click" data-action="ver-cliente" data-id="${c.id}">
    <td><div class="cell-2"><span class="strong">${esc(c.nombre)}</span><small>${esc(c.tipo || '')}${c.inactivo ? ' · Inactivo' : ''}</small></div></td>
    <td class="mono">${esc(c.cuit || '—')}</td>
    <td><div class="cell-2">${esc(c.contacto || c.telefono || '—')}<small>${esc(c.email || '')}</small></div></td>
    <td>${esc(c.localidad || '—')}</td>
    <td class="num">${DB.data.remitos.filter(x => x.clienteId === c.id && !x.anulado).length}</td>
    <td class="num">${r.total ? `<b>${money(r.total)}</b>` : '<span class="muted">—</span>'}</td>
    <td class="num">${r.vencida ? `<span class="amt-bad">${money(r.vencida)}</span>` : '<span class="muted">—</span>'}</td>
    <td class="actions">${iconBtn('edit', 'editar-cliente', `data-id="${c.id}"`, 'Editar')}</td></tr>`; }).join('')}
  </tbody></table></div>` + pieLista(`<span class="muted">${list.length} registro(s)</span>`);
}

function formCliente(id, from) {
  const c = id ? DB.cliente(id) : { tipo: 'Organismo público' };
  openModal(`
    <div class="modal-h"><div><h3>${id ? 'Editar cliente / organismo' : 'Nuevo cliente / organismo'}</h3></div>${iconBtn('x', 'close-modal')}</div>
    <form data-form="cliente" data-id="${id || ''}" data-from="${from || ''}"><div class="modal-b"><div class="form-grid">
      <div class="field c8"><label>Nombre o razón social <span class="req">*</span></label><input class="input" name="nombre" value="${esc(c.nombre)}" required autofocus></div>
      <div class="field c4"><label>CUIT</label><input class="input mono" name="cuit" value="${esc(c.cuit)}" placeholder="30-12345678-9"></div>
      <div class="field c6"><label>Tipo</label><select class="input" name="tipo">${opts(['Organismo público', 'Empresa', 'Comercio', 'Particular', 'Otro'], c.tipo)}</select></div>
      <div class="field c6"><label>Persona de contacto / área</label><input class="input" name="contacto" value="${esc(c.contacto)}"></div>
      <div class="field c6"><label>Teléfono</label><input class="input" name="telefono" value="${esc(c.telefono)}"></div>
      <div class="field c6"><label>Email</label><input class="input" type="email" name="email" value="${esc(c.email)}"></div>
      <div class="field c8"><label>Dirección</label><input class="input" name="direccion" value="${esc(c.direccion)}"></div>
      <div class="field c4"><label>Localidad</label><input class="input" name="localidad" value="${esc(c.localidad)}"></div>
      <div class="field c12"><label>Notas</label><textarea class="input" name="notas">${esc(c.notas)}</textarea></div>
      ${id ? `<div class="field c12"><label class="check"><input type="checkbox" name="inactivo" ${c.inactivo ? 'checked' : ''}> Inactivo (no aparece al cargar datos nuevos)</label></div>` : ''}
    </div></div>
    <div class="modal-f">${id ? `<div class="left"><button type="button" class="btn btn-danger" data-action="eliminar-cliente" data-id="${id}">${ic('trash')}Eliminar</button></div>` : ''}
      <button type="button" class="btn" data-action="close-modal">Cancelar</button><button class="btn btn-primary" type="submit">${ic('check')}Guardar</button></div></form>`, '', true);
}

VIEWS.cliente = () => {
  const c = DB.cliente(state.param);
  if (!c) return emptyState('users', 'No encontrado', '');
  const r = resumenDeuda(opsVivas().filter(o => o.clienteId === c.id));
  const rems = DB.data.remitos.filter(x => x.clienteId === c.id).sort(cmpFecha('fechaRemito'));
  const ops = DB.data.ordenes.filter(o => o.clienteId === c.id && !o.anulada).sort((a, b) => (a.vencimiento || '').localeCompare(b.vencimiento || ''));
  return `
  <div class="back-link" data-action="go" data-view="clientes">${ic('back')}Volver a clientes / organismos</div>
  <div class="card mb"><div class="profile">
    <div class="avatar">${esc(initials(c.nombre))}</div>
    <div><h2>${esc(c.nombre)}</h2>
      <div class="meta">${c.cuit ? `<span>CUIT ${esc(c.cuit)}</span>` : ''}<span>${esc(c.tipo || '')}</span>${c.contacto ? `<span>${ic('user')}${esc(c.contacto)}</span>` : ''}</div>
      <div class="meta">${c.telefono ? `<span>${ic('phone')}${esc(c.telefono)}</span>` : ''}${c.email ? `<span>${ic('mail')}${esc(c.email)}</span>` : ''}${c.direccion ? `<span>${ic('pin')}${esc(c.direccion)}${c.localidad ? ', ' + esc(c.localidad) : ''}</span>` : ''}</div>
    </div>
    <div class="saldo"><div class="muted small">Deuda pendiente</div><div class="v ${r.vencida ? 'amt-bad' : ''}">${money(r.total)}</div>
      <div class="actions"><button class="btn btn-sm" data-action="editar-cliente" data-id="${c.id}">${ic('edit')}Editar</button>
        <button class="btn btn-sm" data-action="nueva-op" data-cliente="${c.id}">${ic('wallet')}Orden de pago</button>
        <button class="btn btn-sm btn-primary" data-action="nuevo-remito" data-cliente="${c.id}">${ic('plus')}Remito</button></div></div>
  </div></div>
  <div class="grid g-4 mb">
    ${kpi('Pendiente', money(r.pendiente), 'clock', 'k-cyan', `${r.nPend} orden(es)`)}${kpi('A vencer', money(r.avencer), 'alert', 'k-amber', `${r.nAv} orden(es)`)}
    ${kpi('Vencida', money(r.vencida), 'alert', 'k-red', `${r.nVen} orden(es)`)}${kpi('Pagado', money(r.pagada), 'check', 'k-green', `${r.nPag} orden(es)`)}
  </div>
  <div class="card mb"><div class="card-h"><h3>Órdenes de pago</h3></div><div class="card-b p0">
    ${ops.length ? `<table class="t"><thead><tr><th>OP</th><th>Vencimiento</th><th class="num">Importe</th><th>Estado</th></tr></thead><tbody>${ops.map(o => `<tr class="click" data-action="ver-op" data-id="${o.id}"><td class="mono strong">${esc(o.numero)}</td><td>${fdate(o.vencimiento)} <small class="muted">${diasTexto(o)}</small></td><td class="num strong">${money(o.importe)}</td><td>${badgeOP(o)}</td></tr>`).join('')}</tbody></table>` : emptyState('wallet', 'Sin órdenes de pago', '')}
  </div></div>
  <div class="card"><div class="card-h"><h3>Remitos</h3></div><div class="card-b p0">${rems.length ? tablaRemitos(rems) : emptyState('file', 'Sin remitos', '')}</div></div>`;
};

// ---------- Reportes ----------
VIEWS.reportes = () => {
  const f = state.f.reportes;
  const enRango = (fecha) => (!f.desde || (fecha || '') >= f.desde) && (!f.hasta || (fecha || '') <= f.hasta);
  const porCli = {};
  opsVivas().forEach(o => {
    const e = estadoOP(o); if (e === 'pagada') return;
    const x = porCli[o.clienteId] ||= { pendiente: 0, avencer: 0, vencida: 0 };
    x[e] += Number(o.importe) || 0;
  });
  const filas = Object.entries(porCli).map(([id, x]) => ({ id, ...x, total: x.pendiente + x.avencer + x.vencida })).sort((a, b) => b.total - a.total);
  const hasta30 = new Date(); hasta30.setDate(hasta30.getDate() + 30);
  const lim = `${hasta30.getFullYear()}-${pad(hasta30.getMonth() + 1, 2)}-${pad(hasta30.getDate(), 2)}`;
  const proximos = opsVivas().filter(o => !o.pagada && o.vencimiento && o.vencimiento <= lim).sort((a, b) => a.vencimiento.localeCompare(b.vencimiento));
  const rems = DB.data.remitos.filter(r => !r.anulado && enRango(r.fechaRemito));
  const sinFac = rems.filter(r => ['sinfactura', 'falta'].includes(estadoRemito(r)));
  const sinOP = rems.filter(r => ['sinop', 'falta'].includes(estadoRemito(r)));
  return `
  <div class="card mb"><div class="toolbar" style="border-bottom:0">
    <span class="lbl-inline">Remitos desde</span><input type="date" class="input sm" data-filter="reportes.desde" data-rerender="1" value="${f.desde}">
    <span class="lbl-inline">hasta</span><input type="date" class="input sm" data-filter="reportes.hasta" data-rerender="1" value="${f.hasta}">
    <span class="grow"></span>
    <button class="btn" data-action="imprimir-reporte">${ic('printer')}Imprimir</button>
    <button class="btn" data-action="exportar-todo">${ic('sheet')}Excel completo</button>
  </div></div>
  <div class="card mb"><div class="card-h"><h3>Deuda por cliente / organismo</h3></div><div class="card-b p0">
    ${filas.length ? `<table class="t"><thead><tr><th>Cliente / organismo</th><th class="num">Pendiente</th><th class="num">A vencer</th><th class="num">Vencida</th><th class="num">Total</th></tr></thead><tbody>
    ${filas.map(x => `<tr class="click" data-action="ver-cliente" data-id="${x.id}"><td class="strong">${esc(nombreCliente(x.id))}</td><td class="num">${money(x.pendiente)}</td><td class="num">${money(x.avencer)}</td><td class="num ${x.vencida ? 'amt-bad' : ''}">${money(x.vencida)}</td><td class="num strong">${money(x.total)}</td></tr>`).join('')}
    </tbody><tfoot><tr><td>TOTAL</td><td class="num">${money(sum(filas, 'pendiente'))}</td><td class="num">${money(sum(filas, 'avencer'))}</td><td class="num">${money(sum(filas, 'vencida'))}</td><td class="num">${money(sum(filas, 'total'))}</td></tr></tfoot></table>` : emptyState('check', 'Sin deuda pendiente', '')}
  </div></div>
  <div class="card mb"><div class="card-h"><h3>Vencimientos de los próximos 30 días</h3><span class="sub">Incluye las vencidas</span></div><div class="card-b p0">
    ${proximos.length ? `<table class="t"><thead><tr><th>Vencimiento</th><th>OP</th><th>Cliente / organismo</th><th class="num">Importe</th><th>Estado</th></tr></thead><tbody>${proximos.map(o => `<tr class="click" data-action="ver-op" data-id="${o.id}"><td>${fdate(o.vencimiento)} <small class="muted">${diasTexto(o)}</small></td><td class="mono strong">${esc(o.numero)}</td><td>${esc(nombreCliente(o.clienteId))}</td><td class="num strong">${money(o.importe)}</td><td>${badgeOP(o)}</td></tr>`).join('')}</tbody></table>` : emptyState('calendar', 'Sin vencimientos próximos', '')}
  </div></div>
  <div class="grid g-2">
    <div class="card"><div class="card-h"><h3>Remitos sin factura</h3><span class="sub">${sinFac.length}</span></div><div class="card-b p0">${sinFac.length ? tablaRemitos(sinFac.slice(0, 50), true) : emptyState('check', 'Todos facturados', '')}</div></div>
    <div class="card"><div class="card-h"><h3>Remitos sin orden de pago</h3><span class="sub">${sinOP.length}</span></div><div class="card-b p0">${sinOP.length ? tablaRemitos(sinOP.slice(0, 50), true) : emptyState('check', 'Todos con orden de pago', '')}</div></div>
  </div>`;
};

// ---------- Historial ----------
VIEWS.historial = () => {
  const q = norm(state.f.historial.q);
  const list = DB.data.historial.filter(h => !q || norm(`${h.usuario} ${h.accion} ${h.entidad} ${h.detalle}`).includes(q)).slice(0, 500);
  return `<div class="card">
    <div class="toolbar"><div class="search-in"><span data-icon="search"></span><input class="input" data-filter="historial.q" data-rerender="1" value="${esc(state.f.historial.q)}" placeholder="Buscar por usuario, acción o dato…"></div></div>
    ${list.length ? `<div class="table-wrap"><table class="t"><thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Acción</th><th>Detalle</th></tr></thead><tbody>
    ${list.map(h => `<tr><td>${new Date(h.fecha).toLocaleString('es-AR')}</td><td>${esc(h.usuario)}</td><td><span class="badge b-info">${esc(h.accion)}</span> <span class="muted small">${esc(h.entidad)}</span></td><td>${esc(h.detalle)}</td></tr>`).join('')}
    </tbody></table></div>` : emptyState('clock', 'Sin movimientos', 'Acá se registra cada alta, cambio y anulación.')}</div>`;
};

// ---------- Configuración ----------
VIEWS.config = () => {
  const c = DB.data.config, e = c.empresa;
  return `
  <div class="grid g-2" style="align-items:start">
    <div>
      <div class="card mb"><div class="card-h"><h3>Datos de la empresa / negocio</h3></div>
        <form data-form="empresa"><div class="card-b"><div class="form-grid">
          <div class="field c6"><label>Nombre de la empresa / negocio</label><input class="input" name="nombre" value="${esc(e.nombre)}"></div>
          <div class="field c6"><label>Razón social</label><input class="input" name="razonSocial" value="${esc(e.razonSocial)}"></div>
          <div class="field c6"><label>CUIT</label><input class="input" name="cuit" value="${esc(e.cuit)}"></div>
          <div class="field c6"><label>Teléfono</label><input class="input" name="telefono" value="${esc(e.telefono)}"></div>
          <div class="field c8"><label>Dirección</label><input class="input" name="direccion" value="${esc(e.direccion)}"></div>
          <div class="field c4"><label>Localidad</label><input class="input" name="localidad" value="${esc(e.localidad)}"></div>
          <div class="field c12"><label>Email de la empresa (recibe avisos y copias)</label><input class="input" name="email" value="${esc(e.email)}"></div>
        </div></div><div class="modal-f" style="border-radius:0 0 10px 10px"><button class="btn btn-primary" type="submit">${ic('check')}Guardar</button></div></form>
      </div>
      <div class="card"><div class="card-h"><h3>Vencimientos</h3></div>
        <form data-form="avisos"><div class="card-b"><div class="form-grid">
          <div class="field c6"><label>Días para marcar "A vencer"</label><input class="input" type="number" min="1" max="90" name="diasAviso" value="${c.diasAviso}"></div>
          <div class="field c6"><span class="hint" style="margin-top:28px">Una orden de pago pasa a "A vencer" cuando faltan estos días o menos.</span></div>
        </div></div><div class="modal-f" style="border-radius:0 0 10px 10px"><button class="btn btn-primary" type="submit">${ic('check')}Guardar</button></div></form>
      </div>
    </div>
    <div>
      <div class="card mb"><div class="card-h"><h3>Copias de seguridad</h3><span class="sub">Automáticas cada 6 horas</span></div><div class="card-b" style="padding-top:6px;padding-bottom:6px">
        <div class="setting-row"><div class="txt"><b>Última copia</b><span id="ultima-copia">${window.api ? 'Consultando…' : 'Disponible en la versión de escritorio'}</span></div><button class="btn" data-action="copia-ahora">${ic('download')}Hacer copia ahora</button></div>
        ${window.api ? `<div class="setting-row"><div class="txt"><b>Carpeta de copias</b><span>Documentos\\Arcrom Gestión\\Copias de seguridad. No se borra aunque desinstales la app.</span></div><button class="btn" data-action="abrir-copias">${ic('folder')}Abrir carpeta</button></div>` : ''}
        <div class="setting-row"><div class="txt"><b>Restaurar una copia</b><span>Reemplaza los datos actuales por los de una copia.</span></div><button class="btn" data-action="restaurar-copia">${ic('upload')}Restaurar</button></div>
      </div></div>
      <div class="card mb"><div class="card-h"><h3>Importar y exportar</h3></div><div class="card-b" style="padding-top:6px;padding-bottom:6px">
        <div class="setting-row"><div class="txt"><b>Importar carpeta</b><span>Lee todos los Excel (.xlsx), CSV y copias de Arcrom de una carpeta. No duplica lo que ya existe.</span></div><button class="btn" data-action="importar-carpeta">${ic('folder')}Importar carpeta</button></div>
        <div class="setting-row"><div class="txt"><b>Exportar todo a Excel</b><span>Un archivo con remitos, órdenes de pago y clientes, cada uno en su hoja.</span></div><button class="btn" data-action="exportar-todo">${ic('sheet')}Exportar</button></div>
      </div></div>
      ${typeof SYNC !== 'undefined' && SYNC.activo ? `<div class="card mb"><div class="card-h"><h3>Usuarios de la empresa</h3><span class="sub">Tu rol: ${ROLES[SYNC.rol] || SYNC.rol}</span></div><div class="card-b" id="usuarios-box">${SYNC.rol === 'admin' ? '<span class="muted">Cargando…</span>' : '<span class="muted">Solo los administradores pueden ver e invitar usuarios.</span>'}</div></div>` : ''}
      <div class="card mb"><div class="card-h"><h3>Cuenta y seguridad</h3></div><div class="card-b" style="padding-top:6px;padding-bottom:6px">
        <div class="setting-row"><div class="txt"><b>${esc((DB.data.cuenta || {}).email || '')}</b><span>Integridad de los datos: <b id="integridad">${window.api ? 'verificando…' : '—'}</b></span></div><button class="btn" data-action="cerrar-sesion">${ic('logout')}Cerrar sesión</button></div>
      </div></div>
      <div class="card mb"><div class="card-h"><h3>Versión</h3></div><div class="card-b" style="padding-top:6px;padding-bottom:6px">
        <div class="setting-row"><div class="txt"><b>Arcrom Gestión <span id="ver-actual"></span></b><span>Las actualizaciones no borran ningún dato.</span></div><button class="btn" data-action="buscar-actualizaciones">${ic('download')}Buscar actualizaciones</button></div>
      </div></div>

      <div class="card danger-zone"><div class="card-h"><h3 style="color:var(--bad)">Zona de riesgo</h3></div><div class="card-b" style="padding-top:6px;padding-bottom:6px">
        <div class="setting-row"><div class="txt"><b>Borrar todos los datos</b><span>Antes de borrar se hace una copia de seguridad automática.</span></div><button class="btn btn-danger" data-action="borrar-todo">${ic('trash')}Borrar todo</button></div>
      </div></div>
    </div>
  </div>`;
};
async function infoConfig() {
  if (state.view !== 'config') return;
  cargarUsuarios();
  if (!window.api) return;
  try {
    window.api.info().then(x => { const v = $('#ver-actual'); if (v) v.textContent = x.version; });
    const i = await window.api.backupInfo(DB.uid);
    const el = $('#ultima-copia'); if (el) el.textContent = i && i.ultima ? `${new Date(i.ultima).toLocaleString('es-AR')} · ${i.cantidad} copias guardadas` : 'Todavía no hay copias';
    const it = $('#integridad'); if (it) { it.textContent = DB.integridad === 'ok' ? 'verificada ✓' : DB.integridad === 'restaurada' ? 'restaurada desde copia' : 'sin verificar'; }
  } catch (_) {}
}

// ---------- Usuarios (multiusuario) ----------
const ROLES = { admin: 'Administrador', carga: 'Carga de datos', lectura: 'Solo lectura' };
async function cargarUsuarios() {
  const box = $('#usuarios-box');
  if (!box || typeof SYNC === 'undefined' || !SYNC.activo || SYNC.rol !== 'admin') return;
  try {
    const { miembros, invitaciones } = await SYNC.listarUsuarios();
    box.innerHTML = `
      <table class="t" style="margin:-6px 0 14px"><thead><tr><th>Usuario</th><th>Rol</th><th>Estado</th></tr></thead><tbody>
      ${miembros.map(m => `<tr><td>${esc(m.email || m.user_id)}${m.user_id === AUTH.user.id ? ' <span class="muted small">(vos)</span>' : ''}</td>
        <td>${m.user_id === AUTH.user.id ? ROLES[m.rol] : `<select class="input sm" data-miembro="${m.user_id}" data-campo="rol">${opts(Object.entries(ROLES), m.rol)}</select>`}</td>
        <td>${m.user_id === AUTH.user.id ? '<span class="badge b-ok">Activo</span>' : `<label class="check"><input type="checkbox" data-miembro="${m.user_id}" data-campo="activo" ${m.activo ? 'checked' : ''}> Activo</label>`}</td></tr>`).join('')}
      ${invitaciones.map(i => `<tr><td>${esc(i.email)}</td><td>${ROLES[i.rol]}</td><td><span class="badge b-warn">Invitado</span> <a href="#" data-action="quitar-invitacion" data-email="${esc(i.email)}" class="small">quitar</a></td></tr>`).join('')}
      </tbody></table>
      <form data-form="invitar" class="form-grid">
        <div class="field c6"><label>Invitar por correo</label><input class="input" type="email" name="email" required placeholder="empleado@correo.com"></div>
        <div class="field c3"><label>Rol</label><select class="input" name="rol">${opts([['carga', 'Carga de datos'], ['lectura', 'Solo lectura'], ['admin', 'Administrador']], 'carga')}</select></div>
        <div class="field c3"><label>&nbsp;</label><button class="btn btn-primary" type="submit">${ic('plus')}Invitar</button></div>
        <div class="field c12"><span class="hint">La persona descarga la app, toca <b>Crear cuenta</b> con ese mismo correo y entra directo a esta empresa con el rol elegido.</span></div>
      </form>`;
  } catch (e) { box.innerHTML = `<span class="muted">No se pudieron cargar los usuarios: ${esc(e.message || e)}</span>`; }
}

// ---------- Bienvenida ----------
function renderWelcome() {
  $('#nav').innerHTML = '';
  $('#page-title').textContent = 'Bienvenido';
  $('#page-sub').textContent = 'Configuración inicial';
  $('#content').innerHTML = `<div class="welcome">
    <div class="logo-big">${LOGO}</div>
    <h2>Bienvenido a Arcrom Gestión</h2>
    <p>Administración de remitos, facturas, expedientes y órdenes de pago.</p>
    <div class="opts opts-3">
      <div class="card opt" data-action="iniciar" data-modo="vacio"><div class="qi k-blue">${ic('sparkle')}</div>
        <h4>Empezar de cero</h4><p class="muted">Cargá tus clientes, remitos y órdenes de pago a mano.</p></div>
      <div class="card opt" data-action="iniciar" data-modo="importar"><div class="qi k-amber">${ic('folder')}</div>
        <h4>Importar mis datos</h4><p class="muted">Elegí una carpeta con tus Excel o una copia de Arcrom.</p></div>
      <div class="card opt" data-action="iniciar" data-modo="demo"><div class="qi k-green">${ic('database')}</div>
        <h4>Ver con datos de ejemplo</h4><p class="muted">Para conocer el sistema. Después los podés borrar.</p></div>
    </div></div>`;
}

function cargarDemo() {
  const d = DB.data;
  const dia = n => { const x = new Date(); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${pad(x.getMonth() + 1, 2)}-${pad(x.getDate(), 2)}`; };
  const cli = [
    ['Ministerio de Salud', '30-99912345-1', 'Organismo público', 'Dirección de Compras'],
    ['Municipalidad de Trelew', '30-99954321-7', 'Organismo público', 'Tesorería'],
    ['Hospital Zonal', '30-99977777-3', 'Organismo público', 'Administración'],
    ['Distribuidora del Sur S.A.', '30-71234567-8', 'Empresa', 'Marcela Ruiz']
  ].map(([nombre, cuit, tipo, contacto]) => { const c = { id: uid(), nombre, cuit, tipo, contacto, localidad: 'Chubut' }; auditar('Alta', 'Cliente', c, nombre); d.clientes.push(c); return c; });
  const ops = [
    ['OP-2026-0145', 0, 4850000, -45, -12, true], ['OP-2026-0188', 1, 2310000, -30, -5, false], ['OP-2026-0201', 2, 1275500, -20, 4, false],
    ['OP-2026-0215', 0, 3920000, -10, 18, false], ['OP-2026-0222', 3, 860000, -8, 40, false], ['OP-2026-0230', 1, 1540000, -3, 2, false]
  ].map(([numero, ci, importe, fe, ve, pagada]) => { const o = { id: uid(), numero, clienteId: cli[ci].id, importe, fecha: dia(fe), vencimiento: dia(ve), pagada, fechaPago: pagada ? dia(-14) : '', expediente: `EXP-${1200 + ci}-2026` }; auditar('Alta', 'Orden de pago', o, numero); d.ordenes.push(o); return o; });
  const rems = [
    ['0001-00000412', -60, 0, 'A 0001-00000981', -55, ops[0].numero], ['0001-00000430', -40, 1, 'A 0001-00001002', -35, ops[1].numero],
    ['0001-00000441', -28, 2, 'A 0001-00001015', -24, ops[2].numero], ['0001-00000455', -15, 0, 'A 0001-00001030', -12, ops[3].numero],
    ['0001-00000460', -12, 3, 'A 0001-00001041', -9, ops[4].numero], ['0001-00000468', -6, 1, 'A 0001-00001050', -4, ops[5].numero],
    ['0001-00000472', -4, 2, 'A 0001-00001058', -2, ''], ['0001-00000475', -2, 0, '', '', ''], ['0001-00000477', -1, 1, '', '', '']
  ];
  rems.forEach(([numeroRemito, fr, ci, fac, ff, op], k) => {
    const r = { id: uid(), numeroRemito, fechaRemito: dia(fr), clienteId: cli[ci].id, formaPago: ci === 3 ? 'Cheque' : 'Transferencia', expediente: `EXP-${1200 + ci}-2026`, ordenCompra: `OC-${300 + k}/2026`, numeroFactura: fac, fechaFactura: fac ? dia(ff) : '', ordenPago: op };
    auditar('Alta', 'Remito', r, numeroRemito); d.remitos.push(r);
  });
  Object.assign(d.config.empresa, { nombre: d.config.empresa.nombre || 'Negocio de ejemplo', razonSocial: d.config.empresa.razonSocial || 'Negocio de ejemplo S.R.L.', cuit: '30-71888999-1', localidad: 'Trelew, Chubut' });
}

/* =========================================================
   EXCEL: exportar e importar
   ========================================================= */
const COLS_REM = [['numeroRemito', 'N° remito'], ['fechaRemito', 'Fecha remito'], ['cliente', 'Cliente / organismo'], ['cuit', 'CUIT'], ['formaPago', 'Forma de pago'], ['expediente', 'Expediente'], ['ordenCompra', 'Orden de compra'], ['numeroFactura', 'N° factura'], ['fechaFactura', 'Fecha factura'], ['ordenPago', 'Orden de pago'], ['estado', 'Estado']];
const COLS_OP = [['numero', 'Orden de pago'], ['fecha', 'Fecha emisión'], ['cliente', 'Cliente / organismo'], ['cuit', 'CUIT'], ['importe', 'Importe'], ['vencimiento', 'Vencimiento'], ['estado', 'Estado'], ['fechaPago', 'Fecha de pago'], ['expediente', 'Expediente'], ['notas', 'Notas']];
const COLS_CLI = [['nombre', 'Nombre'], ['cuit', 'CUIT'], ['tipo', 'Tipo'], ['contacto', 'Contacto'], ['telefono', 'Teléfono'], ['email', 'Email'], ['direccion', 'Dirección'], ['localidad', 'Localidad'], ['notas', 'Notas']];
const fechaXL = iso => iso ? fdate(iso) : '';
const filaRem = r => { const c = DB.cliente(r.clienteId) || {}; return { numeroRemito: r.numeroRemito, fechaRemito: fechaXL(r.fechaRemito), cliente: c.nombre || '', cuit: c.cuit || '', formaPago: r.formaPago || '', expediente: r.expediente || '', ordenCompra: r.ordenCompra || '', numeroFactura: r.numeroFactura || '', fechaFactura: fechaXL(r.fechaFactura), ordenPago: r.ordenPago || '', estado: EST_REM[estadoRemito(r)][0] }; };
const filaOP = o => { const c = DB.cliente(o.clienteId) || {}; return { numero: o.numero, fecha: fechaXL(o.fecha), cliente: c.nombre || '', cuit: c.cuit || '', importe: Number(o.importe) || 0, vencimiento: fechaXL(o.vencimiento), estado: EST_OP[estadoOP(o)][0], fechaPago: fechaXL(o.fechaPago), expediente: o.expediente || '', notas: o.notas || '' }; };
function hoja(cols, filas) {
  const aoa = [cols.map(c => c[1]), ...filas.map(f => cols.map(c => f[c[0]] ?? ''))];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = cols.map(c => ({ wch: Math.max(12, c[1].length + 4) }));
  return ws;
}
function libroCompleto() {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, hoja(COLS_REM, DB.data.remitos.filter(r => !r.anulado).sort(cmpFecha('fechaRemito')).map(filaRem)), 'Remitos');
  XLSX.utils.book_append_sheet(wb, hoja(COLS_OP, opsVivas().map(filaOP)), 'Órdenes de pago');
  XLSX.utils.book_append_sheet(wb, hoja(COLS_CLI, DB.data.clientes), 'Clientes');
  return wb;
}
async function guardarLibro(wb, nombre) {
  const filename = `${nombre} ${todayISO()}.xlsx`;
  const b64 = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
  if (window.api) { const p = await window.api.saveBinary({ base64: b64, filename, ext: 'xlsx', label: 'Excel' }); if (p) toast('Excel guardado', 'ok'); }
  else { XLSX.writeFile(wb, filename); }
}
function exportarHoja(cols, filas, nombre) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, hoja(cols, filas), nombre.slice(0, 30));
  guardarLibro(wb, nombre);
}

// --- Importar ---
const ALIAS = {
  numeroRemito: ['n remito', 'nro remito', 'numero remito', 'numero de remito', 'remito', 'n de remito', 'nro de remito'],
  fechaRemito: ['fecha remito', 'fecha de remito', 'fecha del remito', 'fecha'],
  cliente: ['cliente', 'organismo', 'cliente organismo', 'razon social', 'nombre', 'empresa'],
  cuit: ['cuit', 'cuil'],
  formaPago: ['forma de pago', 'forma pago', 'medio de pago'],
  expediente: ['expediente', 'n expediente', 'nro expediente', 'exp'],
  ordenCompra: ['orden de compra', 'oc', 'orden compra', 'n orden de compra'],
  numeroFactura: ['n factura', 'nro factura', 'numero factura', 'numero de factura', 'factura', 'n de factura'],
  fechaFactura: ['fecha factura', 'fecha de factura', 'fecha de la factura'],
  ordenPago: ['orden de pago', 'op', 'orden pago', 'n orden de pago', 'nro op', 'n op'],
  importe: ['importe', 'monto', 'total', 'importe op', 'monto op'],
  vencimiento: ['vencimiento', 'fecha vencimiento', 'fecha de vencimiento', 'vence'],
  fechaPago: ['fecha de pago', 'fecha pago', 'pagado el'],
  estado: ['estado', 'situacion'],
  tipo: ['tipo'], contacto: ['contacto'], telefono: ['telefono', 'tel'], email: ['email', 'mail', 'correo'], direccion: ['direccion', 'domicilio'], localidad: ['localidad', 'ciudad'], notas: ['notas', 'observaciones'],
  fecha: ['fecha emision', 'fecha de emision']
};
const normH = s => norm(s).replace(/[°º.#:/_-]/g, ' ').replace(/\s+/g, ' ').trim();
function mapearCabeceras(heads) {
  const map = {};
  heads.forEach((h, i) => {
    const n = normH(h);
    for (const [k, al] of Object.entries(ALIAS)) if (map[k] == null && al.includes(n)) { map[k] = i; break; }
  });
  return map;
}
function aISO(v) {
  if (v == null || v === '') return '';
  if (v instanceof Date && !isNaN(v)) return `${v.getFullYear()}-${pad(v.getMonth() + 1, 2)}-${pad(v.getDate(), 2)}`;
  if (typeof v === 'number' && v > 20000 && v < 80000) { const d = new Date(Math.round((v - 25569) * 864e5)); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1, 2)}-${pad(d.getUTCDate(), 2)}`; }
  const s = String(v).trim();
  let m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/);
  if (m) { const y = m[3].length === 2 ? '20' + m[3] : m[3]; return `${y}-${pad(m[2], 2)}-${pad(m[1], 2)}`; }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  return '';
}
function analizarArchivos(archivos) {
  // Devuelve {clientes, remitos, ordenes, copias}
  const res = { clientes: [], remitos: [], ordenes: [], copias: [], hojas: 0, errores: [] };
  for (const a of archivos) {
    try {
      if (a.tipo === 'json') {
        const d = JSON.parse(a.texto);
        const datos = d && d.datos ? d.datos : d;
        if (datos && (Array.isArray(datos.remitos) || Array.isArray(datos.clientes))) res.copias.push({ nombre: a.nombre, datos });
        continue;
      }
      const wb = a.tipo === 'csv' ? XLSX.read(a.texto, { type: 'string', raw: false, FS: a.texto.includes(';') ? ';' : ',' }) : XLSX.read(a.base64, { type: 'base64', cellDates: true });
      wb.SheetNames.forEach(sn => {
        const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: true, defval: '' });
        let hi = rows.findIndex(r => Object.keys(mapearCabeceras(r)).length >= 2);
        if (hi < 0) return;
        res.hojas++;
        const map = mapearCabeceras(rows[hi]);
        const g = (r, k) => map[k] != null ? r[map[k]] : '';
        rows.slice(hi + 1).forEach(r => {
          if (!r.some(x => String(x).trim())) return;
          const cliente = String(g(r, 'cliente') || '').trim(), cuit = String(g(r, 'cuit') || '').trim();
          const nr = String(g(r, 'numeroRemito') || '').trim();
          const op = String(g(r, 'ordenPago') || '').trim();
          const esHojaOP = normH(sn).includes('orden') || (!nr && op && g(r, 'importe') !== '');
          if (cliente) res.clientes.push({ nombre: cliente, cuit, tipo: String(g(r, 'tipo') || ''), contacto: String(g(r, 'contacto') || ''), telefono: String(g(r, 'telefono') || ''), email: String(g(r, 'email') || ''), direccion: String(g(r, 'direccion') || ''), localidad: String(g(r, 'localidad') || '') });
          if (nr && !esHojaOP) res.remitos.push({ numeroRemito: nr, fechaRemito: aISO(g(r, 'fechaRemito')), cliente, cuit, formaPago: String(g(r, 'formaPago') || '').trim(), expediente: String(g(r, 'expediente') || '').trim(), ordenCompra: String(g(r, 'ordenCompra') || '').trim(), numeroFactura: String(g(r, 'numeroFactura') || '').trim(), fechaFactura: aISO(g(r, 'fechaFactura')), ordenPago: op });
          if (op && (esHojaOP || g(r, 'importe') !== '' || g(r, 'vencimiento') !== '')) {
            const est = norm(g(r, 'estado'));
            res.ordenes.push({ numero: op, fecha: aISO(g(r, 'fecha')), cliente, cuit, importe: parseNum(g(r, 'importe')), vencimiento: aISO(g(r, 'vencimiento')), pagada: est.includes('pagad') || !!aISO(g(r, 'fechaPago')), fechaPago: aISO(g(r, 'fechaPago')), expediente: String(g(r, 'expediente') || '').trim(), notas: String(g(r, 'notas') || '').trim() });
          }
        });
      });
    } catch (e) { res.errores.push(a.nombre); }
  }
  return res;
}
function buscarOCrearCliente(nombre, cuit, extra = {}, crear = true) {
  if (!nombre && !cuit) return '';
  const cd = String(cuit || '').replace(/\D/g, '');
  let c = DB.data.clientes.find(x => (cd && String(x.cuit || '').replace(/\D/g, '') === cd) || (nombre && norm(x.nombre) === norm(nombre)));
  if (!c && crear) { c = { id: uid(), nombre: nombre || cuit, cuit: cuit || '', tipo: extra.tipo || 'Organismo público', contacto: extra.contacto || '', telefono: extra.telefono || '', email: extra.email || '', direccion: extra.direccion || '', localidad: extra.localidad || '' }; auditar('Importación', 'Cliente', c, c.nombre); DB.data.clientes.push(c); }
  return c ? c.id : '';
}
function aplicarImportacion(res) {
  const n = { clientes: 0, remitos: 0, ordenes: 0, act: 0 };
  const cAntes = DB.data.clientes.length;
  res.clientes.forEach(c => buscarOCrearCliente(c.nombre, c.cuit, c));
  res.remitos.forEach(x => {
    const clienteId = buscarOCrearCliente(x.cliente, x.cuit);
    const ya = DB.data.remitos.find(r => norm(r.numeroRemito) === norm(x.numeroRemito) && (!clienteId || r.clienteId === clienteId));
    const campos = ['fechaRemito', 'formaPago', 'expediente', 'ordenCompra', 'numeroFactura', 'fechaFactura', 'ordenPago'];
    if (ya) { let cambio = false; campos.forEach(k => { if (!ya[k] && x[k]) { ya[k] = x[k]; cambio = true; } }); if (cambio) { auditar('Importación', 'Remito', ya, 'Completado: ' + ya.numeroRemito); n.act++; } return; }
    const r = { id: uid(), numeroRemito: x.numeroRemito, clienteId }; campos.forEach(k => r[k] = x[k] || '');
    auditar('Importación', 'Remito', r, r.numeroRemito); DB.data.remitos.push(r); n.remitos++;
  });
  res.ordenes.forEach(x => {
    const clienteId = buscarOCrearCliente(x.cliente, x.cuit);
    const ya = DB.data.ordenes.find(o => norm(o.numero) === norm(x.numero));
    if (ya) { let cambio = false; ['fecha', 'importe', 'vencimiento', 'fechaPago', 'expediente', 'notas'].forEach(k => { if (!ya[k] && x[k]) { ya[k] = x[k]; cambio = true; } }); if (x.pagada && !ya.pagada) { ya.pagada = true; cambio = true; } if (!ya.clienteId && clienteId) ya.clienteId = clienteId; if (cambio) { auditar('Importación', 'Orden de pago', ya, 'Completada: ' + ya.numero); n.act++; } return; }
    const o = { id: uid(), ...x, clienteId }; delete o.cliente; delete o.cuit;
    auditar('Importación', 'Orden de pago', o, o.numero); DB.data.ordenes.push(o); n.ordenes++;
  });
  n.clientes = DB.data.clientes.length - cAntes;
  return n;
}
function fusionarCopia(datos) {
  const d = migrarDatos(JSON.parse(JSON.stringify(datos)));
  const mapCli = {};
  d.clientes.forEach(c => { mapCli[c.id] = buscarOCrearCliente(c.nombre, c.cuit, c); });
  const res = { clientes: [], remitos: [], ordenes: [] };
  d.remitos.filter(r => !r.anulado).forEach(r => { const c = d.clientes.find(x => x.id === r.clienteId) || {}; res.remitos.push({ ...r, cliente: c.nombre, cuit: c.cuit }); });
  d.ordenes.filter(o => !o.anulada).forEach(o => { const c = d.clientes.find(x => x.id === o.clienteId) || {}; res.ordenes.push({ numero: o.numero, fecha: o.fecha, importe: o.importe, vencimiento: o.vencimiento, pagada: o.pagada, fechaPago: o.fechaPago, expediente: o.expediente, notas: o.notas, cliente: c.nombre, cuit: c.cuit }); });
  return aplicarImportacion(res);
}

async function importarCarpeta() {
  if (!window.api) return toast('Disponible en la versión de escritorio', 'warn');
  const r = await window.api.pickFolder();
  if (!r) return;
  if (!r.archivos.length) return toast('En esa carpeta no hay archivos Excel, CSV ni copias de Arcrom', 'warn');
  const res = analizarArchivos(r.archivos);
  const totalCopias = res.copias.reduce((a, c) => a + (c.datos.remitos || []).length, 0);
  openModal(`
    <div class="modal-h"><div><h3>Importar carpeta</h3><div class="sub">${esc(r.carpeta)}</div></div>${iconBtn('x', 'close-modal')}</div>
    <div class="modal-b">
      <p style="margin-top:0">Se leyeron <b>${r.archivos.length}</b> archivo(s)${res.hojas ? ` y ${res.hojas} hoja(s) con datos` : ''}. Se encontró:</p>
      <div class="grid g-3 mb">${kpi('Remitos', res.remitos.length + totalCopias, 'file', 'k-blue')}${kpi('Órdenes de pago', res.ordenes.length + res.copias.reduce((a, c) => a + (c.datos.ordenes || []).length, 0), 'wallet', 'k-green')}${kpi('Clientes', new Set(res.clientes.map(c => norm(c.nombre))).size + res.copias.reduce((a, c) => a + (c.datos.clientes || []).length, 0), 'users', 'k-cyan')}</div>
      ${res.copias.length ? `<div class="client-hint">${ic('database')}<span>Incluye ${res.copias.length} copia(s) de seguridad de Arcrom.</span></div>` : ''}
      ${res.errores.length ? `<div class="client-hint" style="margin-top:8px;color:var(--bad)">${ic('alert')}<span>No se pudieron leer: ${res.errores.map(esc).join(', ')}</span></div>` : ''}
      <p class="muted small">Lo que ya existe no se duplica: si un remito u orden de pago ya está cargado, solo se completan los datos que le faltan. Antes de importar se hace una copia de seguridad.</p>
    </div>
    <div class="modal-f"><button class="btn" data-action="close-modal">Cancelar</button><button class="btn btn-primary" data-action="confirmar-importacion">${ic('check')}Importar</button></div>`);
  state._importacion = res;
}

/* =========================================================
   IMPRESIÓN (listados)
   ========================================================= */
const PRINT_CSS = `
  @page { size: A4 landscape; margin: 12mm; }
  body { font-family: "Segoe UI", Arial, sans-serif; color: #111827; font-size: 11px; margin: 0; }
  .hdr { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #111827; padding-bottom: 8px; margin-bottom: 12px; }
  .hdr h1 { margin: 0; font-size: 18px; } .hdr .muted { color: #4b5563; }
  h2 { font-size: 14px; margin: 18px 0 6px; }
  table { width: 100%; border-collapse: collapse; }
  th { background: #f3f4f6; text-align: left; font-size: 10px; text-transform: uppercase; padding: 6px; border-bottom: 1.5px solid #111827; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  td { padding: 6px; border-bottom: 1px solid #e5e7eb; } .r { text-align: right; } tfoot td { font-weight: 700; border-top: 1.5px solid #111827; }
  .foot { margin-top: 14px; font-size: 9px; color: #6b7280; }
`;
function htmlReporte() {
  const e = DB.data.config.empresa;
  const porCli = {};
  opsVivas().forEach(o => { const s = estadoOP(o); if (s === 'pagada') return; const x = porCli[o.clienteId] ||= { pendiente: 0, avencer: 0, vencida: 0 }; x[s] += Number(o.importe) || 0; });
  const filas = Object.entries(porCli).map(([id, x]) => ({ id, ...x, total: x.pendiente + x.avencer + x.vencida })).sort((a, b) => b.total - a.total);
  const venc = opsVivas().filter(o => ['vencida', 'avencer'].includes(estadoOP(o))).sort((a, b) => (a.vencimiento || '').localeCompare(b.vencimiento || ''));
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Reporte administrativo</title><style>${PRINT_CSS}</style></head><body>
    <div class="hdr"><div><h1>${esc(e.nombre || 'Mi negocio')}</h1><div class="muted">${esc(e.razonSocial || '')} ${e.cuit ? '· CUIT ' + esc(e.cuit) : ''}</div></div><div class="muted">Reporte administrativo · ${fdate(todayISO())}</div></div>
    <h2>Deuda por cliente / organismo</h2>
    <table><thead><tr><th>Cliente / organismo</th><th class="r">Pendiente</th><th class="r">A vencer</th><th class="r">Vencida</th><th class="r">Total</th></tr></thead><tbody>
    ${filas.map(x => `<tr><td>${esc(nombreCliente(x.id))}</td><td class="r">${money(x.pendiente)}</td><td class="r">${money(x.avencer)}</td><td class="r">${money(x.vencida)}</td><td class="r"><b>${money(x.total)}</b></td></tr>`).join('') || '<tr><td colspan="5">Sin deuda pendiente</td></tr>'}
    </tbody><tfoot><tr><td>TOTAL</td><td class="r">${money(sum(filas, 'pendiente'))}</td><td class="r">${money(sum(filas, 'avencer'))}</td><td class="r">${money(sum(filas, 'vencida'))}</td><td class="r">${money(sum(filas, 'total'))}</td></tr></tfoot></table>
    <h2>Órdenes de pago vencidas y por vencer</h2>
    <table><thead><tr><th>Vencimiento</th><th>Orden de pago</th><th>Cliente / organismo</th><th>Expediente</th><th>Estado</th><th class="r">Importe</th></tr></thead><tbody>
    ${venc.map(o => `<tr><td>${fdate(o.vencimiento)}</td><td>${esc(o.numero)}</td><td>${esc(nombreCliente(o.clienteId))}</td><td>${esc(o.expediente || '')}</td><td>${EST_OP[estadoOP(o)][0]}</td><td class="r">${money(o.importe)}</td></tr>`).join('') || '<tr><td colspan="6">Ninguna</td></tr>'}
    </tbody></table>
    <div class="foot">Sistema Arcrom Gestión · emitido por ${esc(usuarioActual())}</div></body></html>`;
}
async function printDoc(html, filename, pdf = false) {
  if (window.api) { try { await window.api.printDoc({ html, pdf, filename }); } catch (e) { toast('Error al imprimir: ' + e.message, 'bad'); } return; }
  const f = document.createElement('iframe');
  f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(f);
  f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
  setTimeout(() => { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(() => f.remove(), 1000); }, 250);
}

/* =========================================================
   MODAL, TOAST, BÚSQUEDA
   ========================================================= */
const modalStack = [];
function openModal(html, size = '', apilar = false) {
  const m = $('#modal');
  if (apilar && $('#modal-back').classList.contains('open')) modalStack.push({ html: m.innerHTML, cls: m.className, form: guardarForm(m) });
  else modalStack.length = 0;
  m.className = 'modal ' + size;
  m.innerHTML = html;
  $('#modal-back').classList.add('open');
  const af = $('[autofocus]', m) || $('input:not([type=hidden]):not([type=checkbox]),select', m);
  if (af) setTimeout(() => af.focus(), 30);
}
function guardarForm(m) { const f = $('form', m); return f ? [...f.elements].filter(e => e.name).map(e => [e.name, e.type === 'checkbox' ? e.checked : e.value]) : null; }
function closeModal() {
  const prev = modalStack.pop();
  const m = $('#modal');
  if (prev) {
    m.className = prev.cls; m.innerHTML = prev.html;
    const f = $('form', m);
    if (f && prev.form) prev.form.forEach(([n, v]) => { const el = f.elements[n]; if (el) { if (el.type === 'checkbox') el.checked = v; else el.value = v; } });
    return;
  }
  $('#modal-back').classList.remove('open'); m.innerHTML = '';
}
const modalOpen = () => $('#modal-back').classList.contains('open');
function cerrarTodo() { modalStack.length = 0; closeModal(); }

function toast(msg, type = 'ok') {
  const el = document.createElement('div');
  el.className = 'toast ' + type;
  el.innerHTML = ic(type === 'ok' ? 'check' : type === 'warn' ? 'alert' : 'x') + `<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 3200);
}

function globalSearch(q) {
  const pop = $('#search-pop');
  q = norm(q.trim());
  if (!q) { pop.classList.remove('open'); return; }
  const res = [];
  DB.data.clientes.forEach(c => { if (norm(`${c.nombre} ${c.cuit}`).includes(q)) res.push({ a: 'ver-cliente', id: c.id, t: c.nombre, s: [c.cuit, c.tipo].filter(Boolean).join(' · '), tag: 'Cliente', i: 'user' }); });
  DB.data.remitos.forEach(r => { if (norm(`${r.numeroRemito} ${r.expediente} ${r.ordenCompra} ${r.numeroFactura}`).includes(q)) res.push({ a: 'ver-remito', id: r.id, t: 'Remito ' + r.numeroRemito, s: `${nombreCliente(r.clienteId)} · ${fdate(r.fechaRemito)}${r.expediente ? ' · Exp. ' + r.expediente : ''}`, tag: 'Remito', i: 'file' }); });
  DB.data.ordenes.forEach(o => { if (norm(`${o.numero} ${o.expediente}`).includes(q)) res.push({ a: 'ver-op', id: o.id, t: 'OP ' + o.numero, s: `${nombreCliente(o.clienteId)} · ${money(o.importe)} · ${EST_OP[estadoOP(o)][0]}`, tag: 'Orden de pago', i: 'wallet' }); });
  pop.innerHTML = res.length ? res.slice(0, 10).map((x, k) => `<div class="sr ${k === 0 ? 'sel' : ''}" data-action="${x.a}" data-id="${x.id}" data-sr="1">${ic(x.i)}<div><b>${esc(x.t)}</b><small>${esc(x.s)}</small></div><span class="tag">${x.tag}</span></div>`).join('') : '<div class="empty">Sin resultados</div>';
  pop.classList.add('open');
}

/* =========================================================
   ACCIONES
   ========================================================= */
const ACTIONS = {
  go: el => go(el.dataset.view),
  'close-modal': () => closeModal(),
  'cerrar-sesion': () => openModal(`<div class="modal-h"><div><h3>Cerrar sesión</h3><div class="sub">${esc(usuarioActual())}</div></div>${iconBtn('x', 'close-modal')}</div>
      <div class="modal-b">Tus datos quedan guardados. Para volver a entrar vas a necesitar el correo y la contraseña.</div>
      <div class="modal-f"><button class="btn" data-action="close-modal">Cancelar</button><button class="btn btn-danger" data-action="confirmar-salida">${ic('logout')}Cerrar sesión</button></div>`, 'narrow'),
  'confirmar-salida': () => cerrarSesion(),
  iniciar: async el => {
    DB.data.iniciado = true;
    if (el.dataset.modo === 'demo') cargarDemo();
    DB.save(); render();
    if (el.dataset.modo === 'importar') importarCarpeta();
    else toast(el.dataset.modo === 'demo' ? 'Datos de ejemplo cargados' : '¡Listo! Empezá cargando tus clientes y remitos', 'ok');
  },
  filtro: el => { const [v, k] = el.dataset.key.split('.'); state.f[v][k] = el.dataset.val; render(); },
  'ir-op': el => { state.f.ordenes.estado = el.dataset.estado; go('ordenes'); },
  'ir-rem': el => { state.f.remitos.estado = el.dataset.estado; go('remitos'); },

  'nuevo-remito': el => { if (!DB.data.clientes.length) { toast('Primero cargá un cliente u organismo', 'warn'); return formCliente(null, 'remito-inicio'); } formRemito(null, { cliente: el.dataset.cliente }); },
  'editar-remito': el => formRemito(el.dataset.id),
  'ver-remito': el => verRemito(el.dataset.id),
  'anular-remito': el => {
    const motivo = prompt('Motivo de la anulación del remito:');
    if (motivo === null) return;
    const r = DB.remito(el.dataset.id); r.anulado = true; r.motivoAnulacion = motivo || 'Sin motivo';
    auditar('Anulación', 'Remito', r, `${r.numeroRemito} · ${r.motivoAnulacion}`); DB.save(); cerrarTodo(); render(); toast('Remito anulado', 'ok');
  },

  'nueva-op': el => { if (!DB.data.clientes.length) { toast('Primero cargá un cliente u organismo', 'warn'); return formCliente(null); } formOP(null, { cliente: el.dataset.cliente, numero: el.dataset.numero }); },
  'editar-op': el => formOP(el.dataset.id),
  'ver-op': el => verOP(el.dataset.id),
  'marcar-pagada': el => {
    const o = DB.op(el.dataset.id); const f = prompt('Fecha de pago (dd/mm/aaaa):', fdate(todayISO()));
    if (f === null) return;
    o.pagada = true; o.fechaPago = aISO(f) || todayISO();
    auditar('Pagada', 'Orden de pago', o, `${o.numero} · ${money(o.importe)}`); DB.save(); cerrarTodo(); render(); toast(`OP ${o.numero} marcada como pagada`, 'ok');
  },
  'desmarcar-pagada': el => { const o = DB.op(el.dataset.id); o.pagada = false; o.fechaPago = ''; auditar('Modificación', 'Orden de pago', o, `${o.numero} volvió a pendiente`); DB.save(); cerrarTodo(); render(); },
  'anular-op': el => {
    const motivo = prompt('Motivo de la anulación de la orden de pago:');
    if (motivo === null) return;
    const o = DB.op(el.dataset.id); o.anulada = true; o.motivoAnulacion = motivo || 'Sin motivo';
    auditar('Anulación', 'Orden de pago', o, `${o.numero} · ${o.motivoAnulacion}`); DB.save(); cerrarTodo(); render(); toast('Orden de pago anulada', 'ok');
  },

  'nuevo-cliente': el => formCliente(null, el.dataset.from),
  'editar-cliente': el => formCliente(el.dataset.id),
  'ver-cliente': el => { cerrarTodo(); go('cliente', el.dataset.id); },
  'eliminar-cliente': el => {
    const id = el.dataset.id;
    if (DB.data.remitos.some(r => r.clienteId === id) || DB.data.ordenes.some(o => o.clienteId === id)) return toast('Tiene remitos u órdenes de pago. Marcalo como inactivo.', 'warn');
    if (!confirm('¿Eliminar este cliente / organismo?')) return;
    const c = DB.cliente(id); DB.data.clientes = DB.data.clientes.filter(x => x.id !== id);
    auditar('Eliminación', 'Cliente', null, c.nombre); DB.save(); cerrarTodo(); go('clientes'); toast('Eliminado', 'ok');
  },

  'quitar-invitacion': async el => { await SYNC.quitarInvitacion(el.dataset.email); cargarUsuarios(); },
  'buscar-actualizaciones': () => buscarActualizaciones(true),
  'instalar-actualizacion': () => instalarActualizacion(),
  'importar-carpeta': () => importarCarpeta(),
  'confirmar-importacion': async () => {
    const res = state._importacion; if (!res) return;
    await crearCopia('antes-de-importar');
    const n = aplicarImportacion(res);
    res.copias.forEach(c => { const m = fusionarCopia(c.datos); n.remitos += m.remitos; n.ordenes += m.ordenes; n.clientes += m.clientes; n.act += m.act; });
    auditar('Importación', 'Carpeta', null, `${n.remitos} remitos, ${n.ordenes} OP, ${n.clientes} clientes, ${n.act} actualizados`);
    state._importacion = null; DB.data.iniciado = true;
    DB.save(); cerrarTodo(); render();
    toast(`Importado: ${n.remitos} remitos, ${n.ordenes} órdenes de pago, ${n.clientes} clientes${n.act ? `, ${n.act} actualizados` : ''}`, 'ok');
  },
  'exportar-remitos': () => exportarHoja(COLS_REM, remitosFiltrados().map(filaRem), 'Remitos'),
  'exportar-ops': () => exportarHoja(COLS_OP, opsFiltradas().map(filaOP), 'Ordenes de pago'),
  'exportar-clientes': () => exportarHoja(COLS_CLI, DB.data.clientes, 'Clientes'),
  'exportar-todo': () => guardarLibro(libroCompleto(), 'Arcrom - datos completos'),
  'imprimir-reporte': () => printDoc(htmlReporte(), 'Reporte administrativo'),

  'copia-ahora': async () => { const p = await crearCopia('manual'); if (p) { toast('Copia de seguridad creada', 'ok'); infoConfig(); } },
  'abrir-copias': () => window.api && window.api.openBackups(),
  'restaurar-copia': async () => {
    if (!window.api) return toast('Disponible en la versión de escritorio', 'warn');
    const r = await window.api.pickBackup();
    if (!r) return;
    if (!r.valida) { if (!confirm('Esta copia no pasó la verificación de integridad (puede estar modificada). ¿Restaurar igual?')) return; }
    const datos = migrarDatos(r.datos);
    if (!confirm(`La copia tiene ${datos.remitos.length} remitos y ${datos.ordenes.length} órdenes de pago. ¿Reemplazar los datos actuales? (Antes se hace una copia de lo actual)`)) return;
    await crearCopia('antes-de-restaurar');
    const cuenta = DB.data.cuenta; DB.setData(datos); DB.data.cuenta = cuenta; DB.data.iniciado = true;
    auditar('Restauración', 'Copia', null, r.nombre); DB.save(); go('panel'); toast('Copia restaurada', 'ok');
  },
  'borrar-todo': async () => {
    const t = prompt('Esto borra TODOS los datos. Para confirmar escribí BORRAR');
    if (t !== 'BORRAR') return;
    await crearCopia('antes-de-borrar');
    const cfg = DB.data.config, cuenta = DB.data.cuenta;
    DB.setData({ config: cfg, iniciado: false, cuenta });
    DB.save(); render(); toast('Datos borrados (quedó una copia de seguridad)', 'ok');
  }
};

/* =========================================================
   FORMULARIOS
   ========================================================= */
const val = (fd, k) => String(fd.get(k) || '').trim();
const FORMS = {
  async invitar(fd) {
    const email = val(fd, 'email').toLowerCase(), rol = val(fd, 'rol');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast('Correo no válido', 'warn');
    try { await SYNC.invitar(email, rol); auditar('Invitación', 'Usuario', null, `${email} · ${ROLES[rol]}`); toast(`Invitación creada para ${email}`, 'ok'); cargarUsuarios(); }
    catch (e) { toast('No se pudo invitar: ' + (e.message || e), 'bad'); }
  },
  remito(fd, form) {
    const id = form.dataset.id;
    const v = { numeroRemito: val(fd, 'numeroRemito'), fechaRemito: val(fd, 'fechaRemito'), formaPago: val(fd, 'formaPago'), clienteId: val(fd, 'clienteId'), expediente: val(fd, 'expediente'), ordenCompra: val(fd, 'ordenCompra'), numeroFactura: val(fd, 'numeroFactura'), fechaFactura: val(fd, 'fechaFactura'), ordenPago: val(fd, 'ordenPago') };
    if (!v.numeroRemito || !v.fechaRemito || !v.clienteId) return toast('Completá número, fecha y cliente', 'warn');
    if (v.numeroFactura && !v.fechaFactura) return toast('Cargá también la fecha de la factura', 'warn');
    const dup = DB.data.remitos.find(r => r.id !== id && !r.anulado && norm(r.numeroRemito) === norm(v.numeroRemito) && r.clienteId === v.clienteId);
    if (dup && !confirm('Ya existe un remito con ese número para este cliente. ¿Guardar igual?')) return;
    let r;
    if (id) { r = DB.remito(id); const antes = { ...r }; Object.assign(r, v); auditar('Modificación', 'Remito', r, `${r.numeroRemito}: ${cambios(antes, r)}`); }
    else { r = { id: uid(), ...v }; DB.data.remitos.push(r); auditar('Alta', 'Remito', r, r.numeroRemito); }
    DB.save(); cerrarTodo(); render();
    toast(`Remito ${r.numeroRemito} guardado`, 'ok');
    if (r.ordenPago && !opDeRemito(r)) setTimeout(() => toast(`La OP ${r.ordenPago} todavía no está cargada en Órdenes de pago`, 'warn'), 600);
  },
  op(fd, form) {
    const id = form.dataset.id;
    const v = { numero: val(fd, 'numero'), fecha: val(fd, 'fecha'), vencimiento: val(fd, 'vencimiento'), clienteId: val(fd, 'clienteId'), importe: r2(parseNum(fd.get('importe'))), expediente: val(fd, 'expediente'), notas: val(fd, 'notas'), pagada: fd.get('pagada') === 'on', fechaPago: val(fd, 'fechaPago') };
    if (!v.numero || !v.vencimiento || !v.clienteId) return toast('Completá número, vencimiento y cliente', 'warn');
    if (!(v.importe > 0)) return toast('Ingresá un importe mayor a cero', 'warn');
    if (v.pagada && !v.fechaPago) v.fechaPago = todayISO();
    if (!v.pagada) v.fechaPago = '';
    if (DB.data.ordenes.some(o => o.id !== id && !o.anulada && norm(o.numero) === norm(v.numero))) return toast('Ya existe una orden de pago con ese número', 'warn');
    let o;
    if (id) { o = DB.op(id); const antes = { ...o }; Object.assign(o, v); auditar('Modificación', 'Orden de pago', o, `${o.numero}: ${cambios(antes, o)}`); }
    else { o = { id: uid(), ...v }; DB.data.ordenes.push(o); auditar('Alta', 'Orden de pago', o, `${o.numero} · ${money(o.importe)}`); }
    DB.save(); cerrarTodo(); render(); toast(`Orden de pago ${o.numero} guardada`, 'ok');
  },
  cliente(fd, form) {
    const id = form.dataset.id, from = form.dataset.from;
    const v = Object.fromEntries(['nombre', 'cuit', 'tipo', 'contacto', 'telefono', 'email', 'direccion', 'localidad', 'notas'].map(k => [k, val(fd, k)]));
    if (!v.nombre) return toast('El nombre es obligatorio', 'warn');
    if (v.cuit && !cuitValido(v.cuit) && !confirm('El CUIT no parece válido. ¿Guardar igual?')) return;
    let c;
    if (id) { c = DB.cliente(id); Object.assign(c, v, { inactivo: fd.get('inactivo') === 'on' }); auditar('Modificación', 'Cliente', c, c.nombre); }
    else { c = { id: uid(), ...v }; DB.data.clientes.push(c); auditar('Alta', 'Cliente', c, c.nombre); }
    DB.save();
    if (modalStack.length && (from === 'remito' || from === 'op')) {
      closeModal();
      const sel = $(from === 'remito' ? '#rem-cliente' : '#op-cliente');
      if (sel) { sel.innerHTML = clienteOpts(c.id); sel.value = c.id; }
    } else if (from === 'remito-inicio') { cerrarTodo(); formRemito(null, { cliente: c.id }); }
    else { cerrarTodo(); render(); }
    toast(id ? 'Datos actualizados' : 'Cliente / organismo creado', 'ok');
  },
  empresa(fd) {
    const v = Object.fromEntries([...fd.entries()].map(([k, x]) => [k, String(x).trim()]));
    if (typeof nombreReservado === 'function' && (nombreReservado(v.nombre) || nombreReservado(v.razonSocial)) && !(typeof AUTH !== 'undefined' && AUTH.dev)) return toast('Ese nombre no está disponible. Usá el nombre de tu empresa o negocio.', 'warn');
    Object.assign(DB.data.config.empresa, v); auditar('Modificación', 'Configuración', null, 'Datos de la empresa');
    DB.save(); renderCuenta(); toast('Datos guardados', 'ok');
  },
  avisos(fd) {
    DB.data.config.diasAviso = Math.min(90, Math.max(1, parseInt(fd.get('diasAviso')) || 7));
    DB.save(); render(); toast('Configuración guardada', 'ok');
  }
};
function cambios(a, b) {
  const nom = { numeroRemito: 'N° remito', fechaRemito: 'fecha', formaPago: 'forma de pago', clienteId: 'cliente', expediente: 'expediente', ordenCompra: 'OC', numeroFactura: 'factura', fechaFactura: 'fecha factura', ordenPago: 'OP', numero: 'número', fecha: 'fecha', vencimiento: 'vencimiento', importe: 'importe', notas: 'notas', pagada: 'pagada', fechaPago: 'fecha de pago' };
  const l = Object.keys(nom).filter(k => k in b && String(a[k] ?? '') !== String(b[k] ?? '')).map(k => `${nom[k]}: ${k === 'clienteId' ? nombreCliente(b[k]) : String(b[k] ?? '') || '(vacío)'}`);
  return l.join(', ') || 'sin cambios';
}
function cuitValido(c) {
  const d = String(c).replace(/\D/g, '');
  if (d.length !== 11) return false;
  const m = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  let s = 0; for (let i = 0; i < 10; i++) s += Number(d[i]) * m[i];
  let v = 11 - (s % 11); if (v === 11) v = 0; if (v === 10) v = 9;
  return v === Number(d[10]);
}

/* =========================================================
   COPIAS DE SEGURIDAD (cada 6 horas)
   ========================================================= */
async function crearCopia(motivo = 'automatica') {
  if (!window.api || !DB.uid || !DB.data) return null;
  try { await DB.flush(); return await window.api.backupNow({ uid: DB.uid, data: DB.data, empresa: DB.data.config.empresa.nombre || 'empresa', motivo }); }
  catch (e) { console.error(e); return null; }
}
setInterval(() => { if (DB.uid) crearCopia('automatica'); }, 6 * 60 * 60 * 1000);

/* =========================================================
   EVENTOS
   ========================================================= */
document.addEventListener('click', e => {
  if (!DB.data) return;
  const pop = $('#search-pop');
  if (!e.target.closest('.topbar-search')) pop.classList.remove('open');
  if (e.target === $('#modal-back')) return closeModal();
  const el = e.target.closest('[data-action]');
  if (!el) return;
  if (el.tagName === 'A') e.preventDefault();
  if (el.dataset.sr) { pop.classList.remove('open'); $('#global-search').value = ''; }
  if (soloLectura() && ACCIONES_ESCRITURA.includes(el.dataset.action)) return toast('Tu usuario es de solo lectura: podés ver y exportar, pero no modificar', 'warn');
  const fn = ACTIONS[el.dataset.action];
  if (fn) fn(el);
});
const soloLectura = () => typeof SYNC !== 'undefined' && SYNC.activo && SYNC.rol === 'lectura';
const ACCIONES_ESCRITURA = ['nuevo-remito', 'editar-remito', 'anular-remito', 'nueva-op', 'editar-op', 'marcar-pagada', 'desmarcar-pagada', 'anular-op', 'nuevo-cliente', 'editar-cliente', 'eliminar-cliente', 'importar-carpeta', 'confirmar-importacion', 'restaurar-copia', 'borrar-todo', 'iniciar'];
document.addEventListener('submit', e => {
  const form = e.target;
  if (!form.dataset.form || !DB.data) return;
  e.preventDefault();
  if (soloLectura() && form.dataset.form !== 'invitar') return toast('Tu usuario es de solo lectura: podés ver y exportar, pero no modificar', 'warn');
  FORMS[form.dataset.form](new FormData(form), form);
});
const filterInput = debounce(el => {
  const [v, k] = el.dataset.filter.split('.');
  state.f[v][k] = el.value;
  if (el.dataset.rerender) return render();
  const list = $('#list'); if (!list) return;
  const fn = { remitos: listaRemitos, ordenes: listaOPs, clientes: listaClientes }[v];
  if (fn) { list.innerHTML = fn(); hydrateIcons(list); }
}, 140);
document.addEventListener('input', e => {
  if (!DB.data) return;
  const el = e.target;
  if (el.id === 'global-search') return globalSearch(el.value);
  if (el.dataset.filter && el.tagName === 'INPUT' && el.type !== 'date') return filterInput(el);
});
document.addEventListener('change', e => {
  if (!DB.data) return;
  const el = e.target;
  if (el.dataset.miembro) {
    const v = el.dataset.campo === 'activo' ? el.checked : el.value;
    SYNC.cambiarMiembro(el.dataset.miembro, { [el.dataset.campo]: v }).then(() => { auditar('Modificación', 'Usuario', null, `${el.dataset.campo}: ${v}`); toast('Usuario actualizado', 'ok'); }, err => toast('No se pudo cambiar: ' + err.message, 'bad'));
    return;
  }
  if (el.dataset.filter && (el.type === 'date' || el.tagName === 'SELECT')) return filterInput(el);
});
document.addEventListener('keydown', e => {
  if (!DB.data || document.body.classList.contains('auth-mode')) return;
  if (e.key === 'Escape') { if (modalOpen()) return closeModal(); $('#search-pop').classList.remove('open'); }
  if (e.ctrlKey && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#global-search').focus(); $('#global-search').select(); }
  if (e.ctrlKey && e.key.toLowerCase() === 'n' && DB.data.iniciado && !modalOpen()) { e.preventDefault(); ACTIONS['nuevo-remito']({ dataset: {} }); }
  if (e.key === 'Enter' && e.target.id === 'global-search') { const s = $('#search-pop .sr.sel'); if (s) s.click(); }
});
window.addEventListener('beforeunload', () => DB.flushSync());

// ---------- Actualizaciones ----------
async function buscarActualizaciones(mostrar) {
  if (!window.api || !window.api.checkUpdate) { if (mostrar) toast('Disponible en la versión de escritorio', 'warn'); return; }
  const btn = $('#upd-btn'), txt = $('#upd-txt');
  if (mostrar) txt.textContent = 'Buscando…';
  const r = await window.api.checkUpdate();
  txt.textContent = r.hay ? `Nueva versión ${r.nueva}` : 'Buscar actualizaciones';
  btn.classList.toggle('nueva', !!r.hay);
  if (!mostrar) return;
  if (r.error) return toast(`No se pudo buscar actualizaciones: ${r.error}`, 'warn');
  if (!r.hay) return openModal(`<div class="modal-h"><div><h3>Estás al día</h3><div class="sub">Versión instalada: ${esc(r.actual)}</div></div>${iconBtn('x', 'close-modal')}</div>
    <div class="modal-b">Tenés la última versión de Arcrom Gestión.</div><div class="modal-f"><button class="btn btn-primary" data-action="close-modal">Aceptar</button></div>`, 'narrow');
  openModal(`<div class="modal-h"><div><h3>Hay una versión nueva: ${esc(r.nueva)}</h3><div class="sub">Tenés la ${esc(r.actual)}</div></div>${iconBtn('x', 'close-modal')}</div>
    <div class="modal-b">${r.notas ? `<div style="white-space:pre-line;margin-bottom:12px">${esc(r.notas)}</div>` : ''}
      <div class="client-hint">${ic('check')}<span><b>Tus datos no se borran.</b> La actualización solo reemplaza el programa. Antes se hace una copia de seguridad automática.</span></div>
      <div id="upd-prog" style="display:none"><div class="progress"><div id="upd-bar"></div></div><div class="muted small" id="upd-info">Descargando…</div></div></div>
    <div class="modal-f"><button class="btn" data-action="close-modal">Más tarde</button><button class="btn btn-primary" id="upd-go" data-action="instalar-actualizacion">${ic('download')}Actualizar ahora</button></div>`);
}
async function instalarActualizacion() {
  $('#upd-go').disabled = true; $('#upd-prog').style.display = 'block';
  try { await crearCopia('antes-de-actualizar'); DB.flushSync(); } catch (_) {}
  window.api.onUpdateProgress(({ bajado, total }) => {
    const bar = $('#upd-bar'), info = $('#upd-info'); if (!bar) return;
    if (total) bar.style.width = Math.min(100, bajado / total * 100).toFixed(1) + '%';
    info.textContent = `Descargando… ${(bajado / 1048576).toFixed(1)} MB${total ? ' de ' + (total / 1048576).toFixed(1) + ' MB' : ''}`;
  });
  try {
    await window.api.installUpdate();
    $('#upd-info').textContent = 'Listo. Se cierra la app y se instala la versión nueva; después se abre sola.';
  } catch (e) { $('#upd-go').disabled = false; toast(e.message || 'No se pudo actualizar', 'bad'); }
}

// ---------- Inicio (lo llama auth.js después de iniciar sesión) ----------
function iniciarApp() {
  $('#brand-logo').innerHTML = LOGO;
  hydrateIcons(document);
  $('#today').textContent = new Date().toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  renderCuenta();
  setSaving(false);
  if (!window.api) { const b = document.getElementById('upd-btn'); if (b) b.style.display = 'none'; }
  if (window.api) window.api.setSession({ uid: DB.uid, empresa: DB.data.config.empresa.nombre || 'empresa' });
  state.view = 'panel';
  render();
  if (DB.integridad === 'restaurada') setTimeout(() => toast('Los datos locales estaban dañados o modificados: se restauró la última copia buena', 'warn'), 800);
  setTimeout(() => crearCopia('al-iniciar'), 4000);
  setTimeout(() => buscarActualizaciones(false), 6000);
}
const _render = render;
render = function () { _render(); if (state.view === 'config') infoConfig(); };

function renderCuenta() {
  const c = DB.data.cuenta || {};
  const nombre = DB.data.config.empresa.nombre || c.empresa || 'Mi negocio';
  $('#account').innerHTML = `<div class="acc-av">${esc(initials(nombre))}</div>
    <div class="acc-txt"><b>${esc(nombre)}</b><span>${esc(c.email || '')}${typeof SYNC !== 'undefined' && SYNC.activo ? ' · ' + (ROLES[SYNC.rol] || '') : ''}</span></div>
    <button class="acc-out" data-action="cerrar-sesion" title="Cerrar sesión">${ic('logout')}</button>`;
}
window.addEventListener('focus', () => DB.revisarNube());
