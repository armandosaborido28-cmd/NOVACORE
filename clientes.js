const JasmClientes = {
  mount() {
    const c = document.getElementById('view-clientes'); if (!c) return;
    c.innerHTML = `<div class="glass-card rounded-2xl p-5 space-y-4">
        <div class="flex justify-between items-center"><h2 class="text-lg font-bold text-white">Cartera Activa y Score</h2><button type="button" data-action="open-new-loan" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">+ Originar Crédito</button></div>
        <div id="clientesGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"></div></div>`;
  },
  render() {
    const grid = document.getElementById('clientesGrid'); if (!grid) return; grid.innerHTML = '';
    const s = JasmDB.state, hoy = JasmCalc.hoyLocal();
    if (!s.clientes.length) { grid.innerHTML = '<p class="text-xs text-slate-400">Aún no hay clientes. Origina el primer crédito.</p>'; return; }
    s.clientes.forEach(c => {
      const prestamos = s.prestamos.filter(p => p.clienteId === c.id);
      const saldo = prestamos.reduce((t,p) => t + JasmCalc.estado(p, s.pagos, hoy).saldo, 0);
      const monto = prestamos.reduce((t,p) => t + p.capital, 0);
      const cal = JasmCalc.calificar(c.id, s.prestamos, s.pagos, hoy);
      const scoreTxt = cal.nivel === 'N' ? 'Sin historial' : 'Score ' + cal.pts + ' · ' + cal.nivel;
      const color = cal.nivel === 'A' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : cal.nivel === 'B' ? 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30' : cal.nivel === 'C' ? 'bg-rose-500/15 text-rose-400 border-rose-500/30' : 'bg-slate-500/15 text-slate-300 border-slate-500/30';
      const iniciales = c.nombre.split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase();
      const foto = c.foto ? `<img src="${c.foto}" alt="${c.nombre}" class="w-11 h-11 rounded-full object-cover border border-sky-500/40">` : `<div class="w-11 h-11 rounded-full bg-blue-600/20 border border-sky-500/30 flex items-center justify-center text-sky-400 text-xs font-bold">${iniciales}</div>`;
      const card = document.createElement('div'); card.className = 'p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3';
      card.innerHTML = `<div class="flex justify-between gap-2"><div class="flex items-center gap-2.5">${foto}<div><h4 class="font-bold text-sm text-white">${c.nombre}</h4><span class="text-[11px] text-slate-400">${c.frecuencia || ''}</span></div></div><span class="px-2 py-0.5 h-fit rounded-full text-[11px] font-bold border ${color}">${scoreTxt}</span></div><div class="flex justify-between text-xs"><span>Préstamo: <strong class="text-white">${JasmUtils.fmt(monto)}</strong></span><span>Saldo: <strong class="text-sky-400">${JasmUtils.fmt(saldo)}</strong></span></div>${prestamos.length ? '<button type="button" data-statement-id="' + c.id + '" class="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold">Hoja de score / Estado de cuenta</button>' : ''}`;
      grid.appendChild(card);
    });
  }
};
