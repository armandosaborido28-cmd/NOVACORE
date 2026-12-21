// app.js - arranque, navegación, encabezado limpio y permisos por rol
const JasmApp = {
  TABS: ['dashboard', 'cobranza', 'clientes', 'balances', 'caja'],
  TITULOS: {
    dashboard: 'Resumen Ejecutivo',
    cobranza: 'Cobranza del Día',
    clientes: 'Cartera & Clientes',
    balances: 'Balances',
    caja: 'Caja & Reportes'
  },
  // Qué puede ver cada rol ('prestar' = crear préstamos). El Director siempre tiene todo.
  PERMISOS_BASE: {
    Director: ['dashboard', 'cobranza', 'clientes', 'balances', 'caja', 'prestar'],
    Gerente: ['dashboard', 'cobranza', 'clientes', 'balances', 'caja', 'prestar'],
    Cobrador: ['cobranza']
  },
  tab: 'dashboard',
  _bound: false,

  safeCall(label, fn) {
    try {
      return fn();
    } catch (err) {
      console.error('[JasmApp] Error en ' + label + ':', err);
      return null;
    }
  },

  init() {
    this.safeCall('JasmDB.load', () => window.JasmDB?.load?.());

    const mounts = [
      ['JasmDashboard', () => window.JasmDashboard?.mount?.()],
      ['JasmCobranza', () => window.JasmCobranza?.mount?.()],
      ['JasmClientes', () => window.JasmClientes?.mount?.()],
      ['JasmBalances', () => window.JasmBalances?.mount?.()],
      ['JasmCaja', () => window.JasmCaja?.mount?.()]
    ];
    mounts.forEach(([name, fn]) => this.safeCall(name + '.mount', fn));

    if (!window.JasmDB || typeof window.JasmDB !== 'object') {
      window.JasmDB = { state: {} };
    }
    if (!window.JasmDB.state || typeof window.JasmDB.state !== 'object') {
      window.JasmDB.state = {};
    }
    const state = window.JasmDB.state;
    if (!state.userRole) state.userRole = 'Director';

    const roleSelect = document.getElementById('activeUserRole');
    if (roleSelect) {
      roleSelect.value = state.userRole;
      if (!roleSelect.dataset.boundRole) {
        roleSelect.dataset.boundRole = '1';
        roleSelect.addEventListener('change', (e) => {
          state.userRole = e.target.value;
          this.safeCall('JasmDB.save', () => window.JasmDB?.save?.());
          this.aplicarRol();
          this.safeCall('JasmCaja.render', () => window.JasmCaja?.render?.());
        });
      }
    }

    this.safeCall('JasmCaja.evaluateSchedule', () => window.JasmCaja?.evaluateSchedule?.(false));
    this.bindEvents();
    this.aplicarRol();
    this.refreshAll();
    this.safeCall('JasmCharts.init', () => window.JasmCharts?.init?.());
  },

  permitidas() {
    const s = window.JasmDB?.state;
    if (!s) return this.PERMISOS_BASE.Director;
    if (!s.permisos || typeof s.permisos !== 'object') {
      s.permisos = JSON.parse(JSON.stringify(this.PERMISOS_BASE));
    }
    const role = s.userRole || 'Director';
    if (role === 'Director') return
