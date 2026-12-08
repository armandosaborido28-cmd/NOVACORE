const JasmClientes = {
  mount() {
    const c = document.getElementById('view-clientes'); if (!c) return;
    c.innerHTML = `
      <div class="glass-card rounded-2xl p-5 space-y-4">
        <div class="flex justify-between items-center"><h2 class="text-lg font-bold text-white">Cartera Activa y Score de 4 Colores</h2><button type="button" data-action="open-new-loan" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">+ Originar Crédito</button></div>
        <div id="clientesGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"></div>
      </div>`;
  },
  render() {
    const grid = document.getElementById('clientesGrid'); if (!grid) return; grid.innerHTML = '';
    const styles = { Verde: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', Amarillo: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30', Naranja: 'bg-orange-500/15 text-orange-400 border-orange-500/30', Rojo: 'bg-rose-500/15 text-rose-400 border-rose-500/30' };
    JasmDB.state.clientes.forEach(c => {
      const card = document.createElement('div'); card.className = 'p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3';
      card.innerHTML = `<div class="flex justify-between"><div><h4 class="font-bold text-sm text-white">${c.nombre}</h4><span class="text-[11px] text-slate-400">${c.frecuencia}</span></div><span class="px-2 py-0.5 rounded-full text-[11px] font-bold border ${styles[c.scoreColor] || styles.Verde}">Score ${c.score} · ${c.scoreColor}</span></div><div class="flex justify-between text-xs"><span>Préstamo: <strong class="text-white">${JasmUtils.fmt(c.monto)}</strong></span><span>Saldo: <strong class="text-sky-400">${JasmUtils.fmt(c.saldo)}</strong></span></div>`;
      grid.appendChild(card);
    });
  }
};