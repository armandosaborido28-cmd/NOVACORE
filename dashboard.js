const JasmDashboard = {
  mount() {
    const container = document.getElementById('view-dashboard');
    if (!container) return;
    container.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="glass-card rounded-2xl p-5"><div class="flex items-center justify-between mb-3"><span class="text-xs font-medium text-slate-400">Capital Prestado Activo</span></div><div id="kpiCapitalActivo" class="text-2xl font-extrabold text-white">$0</div><div class="mt-2 text-xs text-emerald-400 font-semibold">+8.4% vs. mes anterior</div></div>
        <div class="glass-card rounded-2xl p-5"><div class="flex items-center justify-between mb-3"><span class="text-xs font-medium text-slate-400">Utilidad / Interés Cobrado</span></div><div id="kpiIntereses" class="text-2xl font-extrabold text-white">$0</div><div class="mt-2 text-xs text-emerald-400 font-semibold">Rendimiento 24.3%</div></div>
        <div class="glass-card rounded-2xl p-5"><div class="flex items-center justify-between mb-3"><span class="text-xs font-medium text-slate-400">Saldo Actual en Caja</span></div><div id="kpiCajaDisponible" class="text-2xl font-extrabold text-white">$0</div><div class="mt-2 text-xs text-sky-400 font-semibold">Listo para colocar</div></div>
        <div class="glass-card rounded-2xl p-5"><div class="flex items-center justify-between mb-3"><span class="text-xs font-medium text-slate-400">Monto en Mora</span></div><div id="kpiMoraTotal" class="text-2xl font-extrabold text-rose-400">$0</div><div class="mt-2 text-xs text-rose-300 font-semibold">3.8% índice</div></div>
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
  render() {
    const s = JasmDB.state; const fmt = JasmUtils.fmt;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('kpiCapitalActivo', fmt(s.capitalActivo)); set('kpiIntereses', fmt(s.interesesCobrados));
    set('kpiCajaDisponible', fmt(s.cajaDisponible)); set('kpiMoraTotal', fmt(s.moraTotal));
    const pendiente = Math.max(0, s.metaHoy - s.cobradoHoy);
    const pct = s.metaHoy > 0 ? Math.min(100, (s.cobradoHoy / s.metaHoy) * 100) : 0;
    set('dashPorCobrar', fmt(s.metaHoy)); set('dashCobrado', fmt(s.cobradoHoy)); set('dashPendiente', fmt(pendiente));
    set('dashPctText', pct.toFixed(1) + '%');
    const bar = document.getElementById('dashPctBar'); if (bar) bar.style.width = pct.toFixed(1) + '%';
    set('sidebarMetaPct', Math.round(pct) + '%');
    const sBar = document.getElementById('sidebarMetaBar'); if (sBar) sBar.style.width = Math.round(pct) + '%';
    set('badgeCobrosHoy', s.cuotasHoy.filter(c => !c.pagado).length);
  }
};