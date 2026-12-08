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
          <div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b border-slate-800 text-[11px] uppercase text-slate-400"><th class="py-3 px-2">Cliente</th><th class="py-3 px-2">Cuota</th><th class="py-3 px-2">Mora</th><th class="py-3 px-2">Total</th><th class="py-3 px-2">Estatus</th><th class="py-3 px-2 text-right">Acción</th></tr></thead><tbody id="cobranzaTableBody" class="divide-y divide-slate-800/60 text-sm"></tbody></table></div>
        </div>
        <div class="glass-card rounded-2xl p-5 space-y-4">
          <h3 class="text-base font-bold text-white border-b border-slate-800 pb-2">Cuadre de Cobrador</h3>
          <div class="space-y-2 text-sm">
            <div class="flex justify-between text-slate-400"><span>Meta:</span><span id="cuadreAsignado" class="text-white font-semibold">$0</span></div>
            <div class="flex justify-between text-slate-400"><span>Recaudado:</span><span id="cuadreRecaudado" class="text-emerald-400 font-bold">$0</span></div>
            <div class="flex justify-between text-slate-400"><span>Pendiente:</span><span id="cuadrePendiente" class="text-sky-400 font-semibold">$0</span></div>
          </div>
          <button type="button" data-action="close-cuadre" class="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold">Cerrar Cuadre</button>
          <button type="button" data-action="copy-caja-summary" class="w-full py-2.5 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold">Copiar Reporte</button>
        </div>
      </div>`;
  },
  setFilter(f) {
    JasmDB.state.cobranzaFilter = f;
    ['todas', 'hoy', 'vencidas'].forEach(k => {
      const b = document.getElementById('subtab-' + k);
      if (b) b.className = k === f ? 'subtab-btn px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold' : 'subtab-btn px-4 py-2 rounded-xl bg-[#0C1426] border border-slate-800 text-slate-300 text-xs font-semibold';
    });
    this.render();
  },
  registerPayment(id) {
    const s = JasmDB.state;
    if (!s.cajaAbierta) { JasmUtils.showToast('Caja cerrada: Pide al Director abrir caja.', 'error'); return; }
    const item = s.cuotasHoy.find(c => c.id === id); if (!item || item.pagado) return;
    const total = item.cuota + item.mora; const cap = Math.round(total * 0.8); const int = total - cap;
    item.pagado = true; item.atraso = 'Cobrado';
    s.cobradoHoy += total; s.capitalCobradoHoy += cap; s.interesCobradoHoy += int; s.cajaDisponible += total; s.interesesCobrados += int;
    if (item.mora > 0) s.moraTotal = Math.max(0, s.moraTotal - item.mora);
    const now = JasmUtils.nowTime();
    s.pagosReportadosHoy.unshift({ id: Date.now(), hora: now, cliente: item.cliente, cobrador: 'Luis Mendoza', capital: cap, interes: int, total, tel: item.tel, direccion: 'Ruta Centro', aval: 'Garantía', montoCredito: item.cuota * 10, saldoRestante: item.cuota * 5, score: '820 pts (Verde)' });
    s.movimientosCaja.unshift({ hora: now, concepto: 'Cobro reportado: ' + item.cliente + ' (Luis Mendoza)', tipo: 'Ingreso', monto: total });
    JasmDB.save(); JasmApp.refreshAll(); JasmUtils.showToast('Pago registrado: ' + JasmUtils.fmt(total), 'success');
  },
  render() {
    const s = JasmDB.state; const fmt = JasmUtils.fmt;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('cuadreAsignado', fmt(s.metaHoy)); set('cuadreRecaudado', fmt(s.cobradoHoy)); set('cuadrePendiente', fmt(Math.max(0, s.metaHoy - s.cobradoHoy)));
    const tbody = document.getElementById('cobranzaTableBody'); if (!tbody) return;
    const q = (document.getElementById('searchCobranza')?.value || '').toLowerCase();
    tbody.innerHTML = '';
    s.cuotasHoy.filter(c => c.cliente.toLowerCase().includes(q) && (s.cobranzaFilter === 'todas' || (s.cobranzaFilter === 'hoy' ? c.pagado : !c.pagado))).forEach(item => {
      const total = item.cuota + item.mora;
      const tr = document.createElement('tr');
      tr.innerHTML = `<td class="py-3 px-2 font-bold text-white text-xs">${item.cliente}</td><td class="py-3 px-2 text-xs text-slate-300">${fmt(item.cuota)}</td><td class="py-3 px-2 text-xs text-rose-400">${fmt(item.mora)}</td><td class="py-3 px-2 text-xs font-bold text-white">${fmt(total)}</td><td class="py-3 px-2 text-xs">${item.atraso}</td><td class="py-3 px-2 text-right">${item.pagado ? '<span class="text-xs text-slate-500">Liquidado</span>' : '<button type="button" data-pay-id="' + item.id + '" class="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-semibold">Cobrar</button>'}</td>`;
      tbody.appendChild(tr);
    });
  }
};