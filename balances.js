const JasmBalances = {
  mount() {
    const c = document.getElementById('view-balances'); if (!c) return;
    c.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="glass-card rounded-2xl p-5"><span class="text-xs text-slate-400">Ingresos por Interés Hoy</span><div id="balInteresHoy" class="text-2xl font-extrabold text-emerald-400">$0</div></div>
        <div class="glass-card rounded-2xl p-5"><span class="text-xs text-slate-400">Gastos y Retiros Autorizados</span><div id="balGastosTotal" class="text-2xl font-extrabold text-rose-400">$0</div></div>
        <div class="glass-card rounded-2xl p-5 border border-sky-500/25"><span class="text-xs text-sky-400 font-semibold">Utilidad Neta del Día</span><div id="balUtilidadNeta" class="text-2xl font-extrabold text-white">$0</div></div>
      </div>
      <div class="glass-card rounded-2xl p-5 space-y-4">
        <div class="flex justify-between items-center"><h2 class="text-base font-bold text-white">Gastos Operativos y Retiros Autorizados</h2><button type="button" data-action="open-expense-modal" class="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">+ Registrar Gasto / Retiro</button></div>
        <div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b border-slate-800 text-[11px] uppercase text-slate-400"><th class="py-3 px-3">Fecha</th><th class="py-3 px-3">Tipo</th><th class="py-3 px-3">Concepto</th><th class="py-3 px-3">Responsable</th><th class="py-3 px-3">Autorizó</th><th class="py-3 px-3 text-right">Monto</th></tr></thead><tbody id="balancesGastosBody" class="divide-y divide-slate-800/60 text-xs"></tbody></table></div>
      </div>`;
  },
  render() {
    const s = JasmDB.state; const fmt = JasmUtils.fmt;
    const totalGastos = s.gastosAutorizados.reduce((acc, g) => acc + Number(g.monto || 0), 0);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('balInteresHoy', fmt(s.interesCobradoHoy)); set('balGastosTotal', fmt(totalGastos)); set('balUtilidadNeta', fmt(s.interesCobradoHoy - s.gastosHoy));
    const tbody = document.getElementById('balancesGastosBody'); if (!tbody) return; tbody.innerHTML = '';
    s.gastosAutorizados.forEach(g => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td class="py-3 px-3 text-slate-400">${g.hora}</td><td class="py-3 px-3 text-rose-400 font-semibold">${g.tipo}</td><td class="py-3 px-3 text-white">${g.concepto}</td><td class="py-3 px-3 text-slate-300">${g.responsable}</td><td class="py-3 px-3 text-sky-400">${g.autorizo}</td><td class="py-3 px-3 text-right font-bold text-rose-400">-${fmt(g.monto)}</td>`;
      tbody.appendChild(tr);
    });
  }
};