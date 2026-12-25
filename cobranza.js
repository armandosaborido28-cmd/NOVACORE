// cobranza.js - la cobranza sale de préstamos y pagos; los totales se recalculan en JasmDB.save()
const JasmCobranza = {
  mount() {
    const container = document.getElementById('view-cobranza'); if (!container) return;
    container.innerHTML = `
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" data-subfilter="todas" id="subtab-todas" class="subtab-btn px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">Todas</button>
        <button type="button" data-subfilter="hoy" id="subtab-hoy" class="subtab-btn px-4 py-2 rounded-xl bg-[#0C1426] border border-slate-800 text-slate-300 text-xs font-semibold">Cobradas Hoy</button>
        <button type="button" data-subfilter="vencidas" id="subtab-vencidas" class="subtab-btn px-4 py-2 rounded-xl bg-[#0C1426] border border-slate-800 text-slate-300 text-xs font-semibold">Pendientes</button>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="glass-card rounded-2xl p-5 lg:col-span-2 space-y-4">
          <div class="flex justify-between items-center"><h2 class="text-lg font-bold text-white">Cuotas Programadas</h2><input type="text" id="searchCobranza" placeholder="Buscar..." class="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"></div>
          <div id="cobranzaVacio" class="hidden text-xs text-slate-400 py-6 text-center">Aún no hay préstamos por cobrar.</div>
          <div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b border-slate-800 text-[11px] uppercase text-slate-400"><th class="py-3 px-2">Cliente</th><th class="py-3 px-2">Cuota</th><th class="py-3 px-2">Atraso</th><th class="py-3 px-2">Por cobrar</th><th class="py-3 px-2">Estatus</th><th class="py-3 px-2 text-right">Acción</th></tr></thead><tbody id="cobranzaTableBody" class="divide-y divide-slate-800/60 text-sm"></tbody></table></div>
        </div>
        <div class="glass-card rounded-2xl p-5 space-y-4">
          <h3 class="text-base font-bold text-white border-b border-slate-800 pb-2">Cuadre de Cobrador</h3>
          <div class="space-y-2 text-sm">
            <div class="flex justify-between text-slate-400"><span>Meta:</span><span id="cuadreAsignado" class="text-white font-semibold">$0</span></div>
            <div class="flex justify-between text-slate-400"><span>Recaudado:</span><span id="cuadreRecaudado" class="text-emerald-400 font-bold">$0</span></div>
            <div class="flex justify-between text-slate-400"><span>Pendiente:</span><span id="cuadrePendiente" class="text-sky-400 font-semibold">$0</span></div>
          </div>
          <button type="button" id="btnCerrarCuadre" class="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">Ver Cuadre</button>
          <button type="button" data-action="copy-caja-summary" class="w-full py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold">Copiar Reporte</button>
        </div>
      </div>`;
    document.getElementById('btnCerrarCuadre')?.addEventListener('click', () => this.cerrarCuadre());
  },

  setFilter(f) {
    JasmDB.state.cobranzaFilter = f;
    ['todas', 'hoy', 'vencidas'].forEach(k => {
      const b = document.getElementById('subtab-' + k);
      if (b) b.className = k === f ? 'subtab-btn px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold' : 'subtab-btn px-4 py-2 rounded-xl bg-[#0C1426] border border-slate-800 text-slate-300 text-xs font-semibold';
    });
    this.render();
  },

  cliente(id) { return JasmDB.state.clientes.find(c => c.id === id) || { nombre: 'Cliente ' + id }; },

  // Una sola lista: de aquí salen la tabla, la meta, lo recaudado y lo pendiente
  filas() {
    const hoy = JasmCalc.hoyLocal();
    const pagosPorPrestamo = new Map();
    for (const x of JasmDB.state.pagos) { const a = pagosPorPrestamo.get(x.prestamoId) || []; a.push(x); pagosPorPrestamo.set(x.prestamoId, a); }
    return JasmDB.state.prestamos.filter(p => p.fechaInicio <= hoy).map(p => {
      const pagosP = pagosPorPrestamo.get(p.id) || [];
      const e = JasmCalc.estado(p, pagosP, hoy);
      const cobradoHoy = pagosP.filter(x => x.fecha === hoy).reduce((t, x) => t + Math.round(x.monto * 100), 0) / 100;
      const antes = JasmCalc.estado(p, pagosP.filter(x => x.fecha < hoy), hoy);
      return { p, e, cobradoHoy, meta: antes.cobrarHoy, nombre: this.cliente(p.clienteId).nombre };
    }).filter(f => f.e.saldo > 0 || f.cobradoHoy > 0);
  },

  registerPayment(id) {
    const s = JasmDB.state;
    if (!s.cajaAbierta) { JasmUtils.showToast('Caja cerrada: pide al Director abrir caja.', 'error'); return; }
    const fila = this.filas().find(f => f.p.id === Number(id)); if (!fila) return;
    const sugerido = fila.e.cobrarHoy || Math.min(fila.p.cuotas?.[0]?.monto ?? 0, fila.e.saldo);
    const texto = prompt('¿Cuánto pagó ' + fila.nombre + '?', sugerido);
    if (texto === null) return;
    const monto = Math.round(Number(String(texto).replace(/[$,\s]/g, '')) * 100) / 100;
    if (!Number.isFinite(monto) || monto <= 0) { JasmUtils.showToast('Monto inválido.', 'error'); return; }
    const pago = JasmDB.registrarPago(fila.p.id, monto, JasmCalc.hoyLocal());
    if (!pago) { JasmUtils.showToast('Monto no válido o mayor al saldo de ' + JasmUtils.fmt(fila.e.saldo), 'error'); return; }

    const despues = JasmCalc.estado(fila.p, s.pagos);
    const cap = Math.round((despues.capitalCobrado - fila.e.capitalCobrado) * 100) / 100;
    const int = Math.round((monto - cap) * 100) / 100;
    const c = this.cliente(fila.p.clienteId), now = JasmUtils.nowTime(), quien = JasmDB.quien();
    s.pagosReportadosHoy.unshift({ id: pago.id, hora: now, cliente: fila.nombre, cobrador: quien, capital: cap, interes: int, total: monto,
      tel: c.tel || '—', direccion: c.direccion || 'Sin registrar', aval: c.aval || 'Sin registrar', montoCredito: fila.p.capital, saldoRestante: despues.saldo,
      score: JasmCalc.calificar(fila.p.clienteId, s.prestamos, s.pagos).pts + ' pts' });
    s.movimientosCaja.unshift({ hora: now, concepto: 'Cobro reportado: ' + fila.nombre + ' (' + quien + ')', tipo: 'Ingreso', monto });
    JasmDB.save(); JasmApp.refreshAll(); JasmUtils.showToast('Pago registrado: ' + JasmUtils.fmt(monto), 'success');
  },

  cerrarCuadre() {
    const f = this.filas(), suma = g => f.reduce((t, x) => t + Math.round(g(x) * 100), 0) / 100, fmt = JasmUtils.fmt;
    JasmUtils.showToast('Cuadre: meta ' + fmt(suma(x => x.meta)) + ' · recaudado ' + fmt(suma(x => x.cobradoHoy)) + ' · pendiente ' + fmt(suma(x => x.e.cobrarHoy)), 'success');
  },

  render() {
    const s = JasmDB.state; const fmt = JasmUtils.fmt;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const filas = this.filas();
    const suma = f => filas.reduce((t, x) => t + Math.round(f(x) * 100), 0) / 100;
    set('cuadreAsignado', fmt(suma(f => f.meta)));
    set('cuadreRecaudado', fmt(suma(f => f.cobradoHoy)));
    set('cuadrePendiente', fmt(suma(f => f.e.cobrarHoy)));
    document.getElementById('cobranzaVacio')?.classList.toggle('hidden', filas.length > 0);
    const tbody = document.getElementById('cobranzaTableBody'); if (!tbody) return;
    const q = (document.getElementById('searchCobranza')?.value || '').toLowerCase();
    const limpio = t => String(t).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
    tbody.innerHTML = '';
    filas.filter(f => f.nombre.toLowerCase().includes(q) && (s.cobranzaFilter === 'todas' || (s.cobranzaFilter === 'hoy' ? f.cobradoHoy > 0 : f.e.cobrarHoy > 0))).forEach(f => {
      const estatus = f.e.diasAtraso ? f.e.diasAtraso + ' días · ' + f.e.accion : (f.cobradoHoy > 0 && !f.e.cobrarHoy) ? 'Cobrado hoy' : f.e.cobrarHoy ? 'Cobrar hoy' : 'Al corriente';
      const tr = document.createElement('tr');
      tr.innerHTML = `<td class="py-3 px-2 font-bold text-white text-xs">${limpio(f.nombre)}</td><td class="py-3 px-2 text-xs text-slate-300">${fmt(f.p.cuotas?.[0]?.monto ?? 0)}</td><td class="py-3 px-2 text-xs text-rose-400">${fmt(f.e.atrasado)}</td><td class="py-3 px-2 text-xs font-bold text-white">${fmt(f.e.cobrarHoy)}</td><td class="py-3 px-2 text-xs">${estatus}</td><td class="py-3 px-2 text-right">${f.e.saldo > 0 ? '<button type="button" data-pay-id="' + f.p.id + '" class="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold">Cobrar</button>' : '<span class="text-xs text-slate-500">Liquidado</span>'}</td>`;
      tbody.appendChild(tr);
    });
  }
};
