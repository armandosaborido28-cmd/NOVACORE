// database.js - guarda en el navegador y arranca en cero. Mantiene la misma interfaz de JasmDB.
const JasmDB = {
  STORAGE_KEY: 'NOVACORE_STATE_V2',   // clave nueva: arranca limpio y no toca lo guardado antes
  VERSION: 2,
  bloqueado: false,
  state: null,

  getDefaultState() {
    return {
      version: 2, userRole: 'Director', nombreUsuario: 'Director', usuarioActivoId: 1, usuarios: [{ id: 1, nombre: 'Director', rol: 'Director', activo: true }], cajaAbierta: true, cajaOverrideMode: 'auto',
      saldoInicialCaja: 0, capitalActivo: 0, interesesCobrados: 0, cajaDisponible: 0, moraTotal: 0, metaHoy: 0,
      cobradoHoy: 0, capitalCobradoHoy: 0, interesCobradoHoy: 0, prestadoHoy: 0, interesGeneradoHoy: 0, gastosHoy: 0,
      cobranzaFilter: 'todas', diaDeEstado: '',
      pagosReportadosHoy: [], gastosAutorizados: [], historialCortes: [], cuotasHoy: [], clientes: [],
      movimientosCaja: [], prestamos: [], pagos: []
    };
  },

  load() {
    this.bloqueado = false;
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      this.state = Object.assign(this.getDefaultState(), saved ? JSON.parse(saved) : {});
    } catch (e) {
      // Si la lectura falla, NO se sobrescribe lo guardado
      this.bloqueado = true;
      this.state = this.getDefaultState();
      alert('No se pudieron leer tus datos. No se guardará nada para no borrarlos.');
    }
    if (!Array.isArray(this.state.usuarios) || !this.state.usuarios.length) this.state.usuarios = [{ id: 1, nombre: 'Director', rol: 'Director', activo: true }];
    this.cambioDeDia(); this.sincronizar();
    return this.state;
  },

  // Lo de "hoy" se reinicia cada día
  cambioDeDia() {
    const hoy = JasmCalc.hoyLocal();
    if (this.state.diaDeEstado !== hoy) { this.state.diaDeEstado = hoy; this.state.pagosReportadosHoy = []; }
  },

  cajaActual() {
    const s = this.state, hoy = JasmCalc.hoyLocal(), c = n => Math.round(n * 100);
    const prestado = s.prestamos.filter(p => p.fechaInicio <= hoy).reduce((t, p) => t + c(p.capital), 0);
    const cobrado = s.pagos.filter(x => x.fecha <= hoy).reduce((t, x) => t + c(x.monto), 0);
    const gastos = s.gastosAutorizados.reduce((t, g) => t + c(g.monto || 0), 0);
    return (c(s.saldoInicialCaja || 0) + cobrado - prestado - gastos) / 100;
  },

  // Los totales que leen los demás módulos se recalculan SIEMPRE desde préstamos y pagos
  sincronizar() {
    const s = this.state, hoy = JasmCalc.hoyLocal(), c = n => Math.round(n * 100);
    const r = JasmCalc.resumen(s.prestamos, s.pagos, hoy);
    const act = s.prestamos.filter(p => p.fechaInicio <= hoy), sinHoy = s.pagos.filter(x => x.fecha !== hoy);
    const capHoy = act.reduce((t, p) => t + c(JasmCalc.estado(p, s.pagos, hoy).capitalCobrado) - c(JasmCalc.estado(p, sinHoy, hoy).capitalCobrado), 0);
    const deHoy = act.filter(p => p.fechaInicio === hoy);
    s.capitalActivo = r.capitalActivo; s.interesesCobrados = r.interesesCobrados; s.moraTotal = r.moraTotal;
    s.cobradoHoy = r.cobradoHoy; s.metaHoy = (c(r.cobradoHoy) + c(r.pendienteHoy)) / 100;
    s.capitalCobradoHoy = capHoy / 100; s.interesCobradoHoy = (c(r.cobradoHoy) - capHoy) / 100;
    s.prestadoHoy = deHoy.reduce((t, p) => t + c(p.capital), 0) / 100;
    s.interesGeneradoHoy = deHoy.reduce((t, p) => t + c(p.total) - c(p.capital), 0) / 100;
    s.cajaDisponible = this.cajaActual();
  },

  quien() { return this.state.nombreUsuario || this.state.userRole; },

  save() {
    if (this.bloqueado) return false;
    this.sincronizar();
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
      return true;
    } catch (e) {
      alert('No se pudo guardar el último cambio.');
      return false;
    }
  },

  nuevoCliente(datos) {
    const nombre = String(datos.nombre || '').trim();
    if (!nombre) return null;
    const id = Math.max(0, ...this.state.clientes.map(x => x.id)) + 1;
    const cliente = { ...datos, id, nombre };
    this.state.clientes.push(cliente);
    if (!this.save()) { this.state.clientes.pop(); return null; }
    return cliente;
  },

  nuevoPrestamo(datos) {
    const id = Math.max(0, ...this.state.prestamos.map(p => p.id)) + 1;
    const prestamo = JasmCalc.crearPrestamo({ ...datos, id });
    this.state.prestamos.push(prestamo);
    if (!this.save()) { this.state.prestamos.pop(); return null; }
    return prestamo;
  },

  registrarPago(prestamoId, monto, fecha, extra = {}) {
    const prestamo = this.state.prestamos.find(p => p.id === prestamoId);
    const dia = /^\d{4}-\d{2}-\d{2}$/.test(fecha) ? fecha : null;
    if (!prestamo || !dia || !(monto > 0)) return null;
    const pagado = this.state.pagos.filter(x => x.prestamoId === prestamoId)
      .reduce((t, x) => t + Math.round(x.monto * 100), 0);
    if (pagado + Math.round(monto * 100) > Math.round(prestamo.total * 100)) return null;  // no cobrar de más
    const id = Math.max(0, ...this.state.pagos.map(x => x.id)) + 1;
    const pago = { id, prestamoId, fecha: dia, monto, metodo: extra.metodo || 'Efectivo', quien: this.quien() };
    this.state.pagos.push(pago);
    if (!this.save()) { this.state.pagos.pop(); return null; }
    return pago;
  },

  descargarRespaldo() {
    const blob = new Blob([JSON.stringify(this.state, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'respaldo-novacore-' + JasmCalc.hoyLocal() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
  },

  reset() {
    this.bloqueado = false;
    localStorage.removeItem(this.STORAGE_KEY);
    this.state = this.getDefaultState();
    this.cambioDeDia(); this.save();
  }
};
