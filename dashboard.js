// dashboard.js - todas las cifras salen de JasmCalc (préstamos y pagos); nada escrito a mano
const JasmDashboard = {
  mount() {
    const container = document.getElementById('view-dashboard');
    if (!container) return;
    const kpi = (titulo, id, sub, color) => `<div class="glass-card rounded-2xl p-5"><div class="flex items-center justify-between mb-3"><span class="text-xs font-medium text-slate-400">${titulo}</span></div><div id="${id}" class="text-2xl font-extrabold ${color || 'text-white'}">$0</div><div id="${id}Sub" class="mt-2 text-xs text-slate-400 font-semibold">&nbsp;</div></div>`;
    container.innerHTML = `
      <div id="dashVacio" class="hidden glass-card rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
        <div><h2 class="text-base font-bold text-white">Aún no hay préstamos</h2><p class="text-xs text-slate-400">Crea el primero y aquí verás tu cartera, cobranza y caja en tiempo real.</p></div>
        <button type="button" data-action="open-new-loan" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">Crear primer préstamo</button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        ${kpi('Capital Prestado Activo', 'kpiCapitalActivo')}${kpi('Utilidad / Interés Cobrado', 'kpiIntereses')}
        ${kpi('Saldo Actual en Caja', 'kpiCajaDisponible')}${kpi('Monto en Mora', 'kpiMoraTotal', '', 'text-rose-400')}
      </div>
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        <button type="button" data-action="open-new-loan" class="py-2.5 px-3 rounded-xl bg-blue-600 text-white text-xs font-semibold">Crear préstamo</button>
        <button type="button" data-tab="cobranza" class="py-2.5 px-3 rounded-xl bg-[#0C1426] border border-slate-800 text-slate-200 text-xs font-semibold">Registrar pago</button>
        <button type="button" data-action="bulk-whatsapp" class="py-2.5 px-3 rounded-xl bg-[#0C1426] border border-slate-800 text-slate-200 text-xs font-semibold">Recordatorio WhatsApp</button>
        <button type="button" data-action="open-pagare" class="py-2.5 px-3 rounded-xl bg-[#0C1426] border border-slate-800 text-slate-200 text-xs font-semibold">Generar pagaré</button>
        <button type="button" data-action="open-portal" class="py-2.5 px-3 rounded-xl bg-[#0C1426] border border-slate-800 text-slate-200 text-xs font-semibold">Portal de clientes</button>
      </div>
      <div class="glass-card rounded-2xl p-5 space-y-4">
        <div class="flex justify-between items-center"><h2 class="text-base font-bold text-white">Pulso de Cobranza Hoy</h2><button type="button" data-tab="cobranza" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">Ir a Cobrar</button></div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800"><span class="text-xs text-slate-400 block">Meta Hoy</span><span id="dashPorCobrar" class="text-xl font-bold text-white">$0</span></div>
          <div class="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800"><span class="text-xs text-slate-400 block">Recaudado</span><span id="dashCobrado" class="text-xl font-bold text-emerald-400">$0</span></div>
          <div class="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800"><span class="text-xs text-slate-400 block">Pendiente</span><span id="dashPendiente" class="text-xl font-bold text-sky-400">$0</span></div>
        </div>
        <div><div class="flex justify-between text-xs mb-1"><span class="text-slate-400">Efectividad</span><span id="dashPctText" class="font-bold text-emerald-400">0%</span></div><div class="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden"><div id="dashPctBar" class="h-full bg-emerald-400 rounded-full" style="width:0%"></div></div></div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="glass-card rounded-2xl p-5 lg:col-span-2"><h3 class="text-base font-bold text-white mb-4">Recuperación vs. Colocación</h3><div class="relative h-64 w-full"><canvas id="cashflowChart"></canvas></div></div>
        <div class="glass-card rounded-2xl p-5"><h3 class="text-base font-bold text-white mb-4">Salud de Cartera</h3><div class="relative h-52 w-full"><canvas id="portfolioChart"></canvas></div></div>
      </div>`;
  },

  // Cifras calculadas: las usan también otros módulos si las necesitan
  datos() {
    const s = JasmDB.state, hoy = JasmCalc.hoyLocal();
    const r = JasmCalc.resumen(s.prestamos, s.pagos, hoy);
    const activos = s.prestamos.filter(p => p.fechaInicio <= hoy);
    const est = activos.map(p => JasmCalc.estado(p, s.pagos, hoy));
    const c = n => Math.round(n * 100);
    const prestado = activos.reduce((t, p) => t + c(p.capital), 0);
    const cobrado = s.pagos.filter(x => x.fecha <= hoy).reduce((t, x) => t + c(x.monto), 0);
    const gastos = (s.gastosAutorizados || []).reduce((t, g) => t + c(g.monto || 0), 0);
    return {
      r, hoy, prestamos: s.prestamos.length,
      conSaldo: est.filter(e => e.saldo > 0).length,
      enMora: est.filter(e => e.diasAtraso > 0).length,
      aCobrarHoy: est.filter(e => e.cobrarHoy > 0).length,
      prestado: prestado / 100,
      caja: (c(s.saldoInicialCaja || 0) + cobrado - prestado - gastos) / 100
    };
  },

  render() {
    const fmt = JasmUtils.fmt, d = this.datos(), r = d.r;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('kpiCapitalActivo', fmt(r.capitalActivo));
    set('kpiCapitalActivoSub', d.conSaldo + (d.conSaldo === 1 ? ' préstamo activo' : ' préstamos activos'));
    set('kpiIntereses', fmt(r.interesesCobrados));
    set('kpiInteresesSub', d.prestado > 0 ? (r.interesesCobrados / d.prestado * 100).toFixed(1) + '% sobre lo prestado' : 'Sin préstamos aún');
    set('kpiCajaDisponible', fmt(d.caja));
    set('kpiCajaDisponibleSub', d.caja < 0 ? 'Revisa: la caja está en negativo' : 'Disponible para colocar');
    document.getElementById('kpiCajaDisponible')?.classList.toggle('text-rose-400', d.caja < 0);
    set('kpiMoraTotal', fmt(r.moraTotal));
    set('kpiMoraTotalSub', (r.porCobrar > 0 ? (r.moraTotal / r.porCobrar * 100).toFixed(1) : '0.0') + '% de lo por cobrar · ' + d.enMora + (d.enMora === 1 ? ' préstamo' : ' préstamos'));
    const meta = r.cobradoHoy + r.pendienteHoy;
    const pct = meta > 0 ? Math.min(100, r.cobradoHoy / meta * 100) : 0;
    set('dashPorCobrar', fmt(meta)); set('dashCobrado', fmt(r.cobradoHoy)); set('dashPendiente', fmt(r.pendienteHoy));
    set('dashPctText', pct.toFixed(1) + '%');
    const bar = document.getElementById('dashPctBar'); if (bar) bar.style.width = pct.toFixed(1) + '%';
    set('sidebarMetaPct', Math.round(pct) + '%');
    const sBar = document.getElementById('sidebarMetaBar'); if (sBar) sBar.style.width = Math.round(pct) + '%';
    set('badgeCobrosHoy', d.aCobrarHoy);
    document.getElementById('dashVacio')?.classList.toggle('hidden', d.prestamos > 0);
  }
};

