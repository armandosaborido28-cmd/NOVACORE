const JasmCaja = {
  mount() {
    const c = document.getElementById('view-caja'); if (!c) return;
    c.innerHTML = `
      <div class="glass-card rounded-2xl p-5 border border-sky-500/20 space-y-4">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div><h2 class="text-lg font-bold text-white">Control de Bóveda y Resumen Detallado de Caja</h2><p id="cajaHorarioSubtext" class="text-xs text-slate-400">Apertura 08:00 AM · Corte y Cierre 10:00 PM</p></div>
          <div class="flex flex-wrap gap-2">
            <button type="button" data-action="open-expense-modal" class="px-3.5 py-2 rounded-xl bg-slate-800 text-rose-400 text-xs font-bold">Gasto / Retiro</button>
            <button type="button" id="btnToggleCajaDirector" data-action="toggle-caja-director" class="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"><span id="btnToggleCajaText">Cerrar Caja</span></button>
            <button type="button" data-action="reset-caja-schedule" class="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold">Auto</button>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="p-4 rounded-xl bg-slate-900 border border-slate-800"><div class="text-xs text-slate-400">Saldo Inicial: <strong id="cajaSaldoInicial" class="text-white">$0</strong></div><div class="text-lg font-extrabold text-sky-400 mt-1">Saldo Actual: <span id="cajaSaldoHeader">$0</span></div></div>
          <div class="p-4 rounded-xl bg-slate-900 border border-emerald-500/25"><div class="text-xs text-emerald-400 font-bold">Recaudación Hoy: <span id="cajaTotalEntradas">$0</span></div><div class="text-xs text-slate-300 mt-1">Capital: <strong id="cajaCapitalCobrado">$0</strong> · Interés: <strong id="cajaInteresCobrado" class="text-emerald-400">$0</strong></div></div>
          <div class="p-4 rounded-xl bg-slate-900 border border-blue-500/25"><div class="text-xs text-sky-400 font-bold">Colocación Hoy: <span id="cajaTotalSalidas">$0</span></div><div class="text-xs text-slate-300 mt-1">Interés gen.: <strong id="cajaInteresGeneradoHoy" class="text-sky-400">$0</strong> · Total: <strong id="cajaTotalProyectadoHoy">$0</strong></div></div>
        </div>
      </div>
      <div class="glass-card rounded-2xl p-5 space-y-3">
        <h3 class="text-base font-bold text-white">Pagos Reportados Hoy (Cliente y Cobrador)</h3>
        <div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b border-slate-800 text-[11px] uppercase text-slate-400"><th class="py-2 px-3">Hora</th><th class="py-2 px-3">Cliente</th><th class="py-2 px-3">Cobrador</th><th class="py-2 px-3">Desglose</th><th class="py-2 px-3">Total</th><th class="py-2 px-3 text-right">Ficha</th></tr></thead><tbody id="pagosReportadosCajaBody" class="divide-y divide-slate-800/60 text-xs"></tbody></table></div>
      </div>
      <div class="glass-card rounded-2xl p-5 space-y-3">
        <h3 class="text-base font-bold text-white">Historial de Cortes Diarios</h3>
        <div class="overflow-x-auto"><table class="w-full text-left"><thead><tr class="border-b border-slate-800 text-[11px] uppercase text-slate-400"><th class="py-2 px-3">Fecha</th><th class="py-2 px-3">Tipo</th><th class="py-2 px-3">Responsable</th><th class="py-2 px-3">Cobrado</th><th class="py-2 px-3 text-right">Saldo Cierre</th></tr></thead><tbody id="historialCortesBody" class="divide-y divide-slate-800/60 text-xs"></tbody></table></div>
      </div>

      <div class="glass-card rounded-2xl p-5 space-y-4 border border-emerald-500/20">
        <div><h3 class="text-base font-bold text-white">Capital de Inicio / Fondear Caja</h3><p class="text-xs text-slate-400">Aquí metes el dinero con el que vas a prestar. Sin capital en caja no te deja originar créditos.</p></div>
        <form id="fondearCajaForm" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input type="number" id="fondeoMonto" min="1" step="any" required placeholder="Monto, ej. 50000" class="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500">
          <select id="fondeoConcepto" class="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-emerald-500">
            <option value="Capital inicial">Capital inicial</option><option value="Aportación de capital">Aportación de capital</option><option value="Reinversión">Reinversión</option>
          </select>
          <button type="submit" class="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">+ Agregar capital</button>
        </form>
        <p class="text-[11px] text-slate-500">Solo el Director puede fondear. Queda registrado en movimientos de caja con hora y quién lo metió.</p>
      </div>
      <div class="glass-card rounded-2xl p-5 space-y-4">
        <div><h3 class="text-base font-bold text-white">Usuarios y Roles</h3><p class="text-xs text-slate-400">Director, Gerente, Cobrador y Secretaria. Solo el Director agrega o quita usuarios.</p></div>
        <form id="nuevoUsuarioForm" class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input type="text" id="nuevoUsuarioNombre" required placeholder="Nombre del usuario" class="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
          <select id="nuevoUsuarioRol" class="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
            <option value="Gerente">Gerente</option><option value="Cobrador">Cobrador</option><option value="Secretaria">Secretaria</option><option value="Director">Director</option>
          </select>
          <button type="submit" class="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold">+ Agregar usuario</button>
        </form>
        <div id="usuariosLista" class="space-y-2"></div>
        <p class="text-[11px] text-slate-500">Permisos: Gerente ve todo y puede prestar · Cobrador solo Cobranza · Secretaria Inicio, Cobranza y Clientes, sin Caja ni Balances.</p>
      </div>`;
    document.getElementById('nuevoUsuarioForm')?.addEventListener('submit', (e) => this.agregarUsuario(e));
    document.getElementById('fondearCajaForm')?.addEventListener('submit', (e) => this.fondearCaja(e));
  },
  fondearCaja(e) {
    e.preventDefault(); const s = JasmDB.state;
    if (s.userRole !== 'Director') { JasmUtils.showToast('Solo el Director puede agregar capital.', 'error'); return; }
    const monto = Math.round(Number(document.getElementById('fondeoMonto').value) * 100) / 100;
    const concepto = document.getElementById('fondeoConcepto').value;
    if (!Number.isFinite(monto) || monto <= 0) { JasmUtils.showToast('Monto inválido.', 'error'); return; }
    s.saldoInicialCaja = Math.round(((s.saldoInicialCaja || 0) + monto) * 100) / 100;
    s.movimientosCaja.unshift({ hora: JasmUtils.nowTime(), concepto: concepto + ': ' + JasmUtils.fmt(monto) + ' (' + JasmDB.quien() + ')', tipo: 'Ingreso', monto });
    JasmDB.save(); document.getElementById('fondeoMonto').value = '';
    JasmApp.refreshAll();
    JasmUtils.showToast('Capital agregado: ' + JasmUtils.fmt(monto) + ' · Caja: ' + JasmUtils.fmt(s.cajaDisponible), 'success');
  },
  agregarUsuario(e) {
    e.preventDefault(); const s = JasmDB.state;
    if (s.userRole !== 'Director') { JasmUtils.showToast('Solo el Director puede agregar usuarios.', 'error'); return; }
    const nombre = document.getElementById('nuevoUsuarioNombre').value.trim();
    const rol = document.getElementById('nuevoUsuarioRol').value;
    if (!nombre) return;
    if (s.usuarios.some(u => u.nombre.toLowerCase() === nombre.toLowerCase())) { JasmUtils.showToast('Ese usuario ya existe.', 'error'); return; }
    const id = Math.max(0, ...s.usuarios.map(u => u.id)) + 1;
    s.usuarios.push({ id, nombre, rol, activo: true });
    JasmDB.save(); JasmApp.sincronizarUsuarios(); this.renderUsuarios();
    document.getElementById('nuevoUsuarioNombre').value = '';
    JasmUtils.showToast('Usuario agregado: ' + nombre + ' (' + rol + ')', 'success');
  },
  borrarUsuario(id) {
    const s = JasmDB.state;
    if (s.userRole !== 'Director') { JasmUtils.showToast('Solo el Director puede quitar usuarios.', 'error'); return; }
    const u = s.usuarios.find(x => x.id === id); if (!u) return;
    if (u.id === s.usuarioActivoId) { JasmUtils.showToast('No puedes quitar al usuario activo. Cambia de usuario primero.', 'error'); return; }
    if (u.rol === 'Director' && s.usuarios.filter(x => x.rol === 'Director').length <= 1) { JasmUtils.showToast('Debe quedar al menos un Director.', 'error'); return; }
    if (!confirm('¿Quitar a ' + u.nombre + ' (' + u.rol + ')?')) return;
    s.usuarios = s.usuarios.filter(x => x.id !== id);
    JasmDB.save(); JasmApp.sincronizarUsuarios(); this.renderUsuarios();
    JasmUtils.showToast('Usuario quitado: ' + u.nombre, 'success');
  },
  renderUsuarios() {
    const box = document.getElementById('usuariosLista'); if (!box) return;
    const s = JasmDB.state, limpio = t => String(t).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
    box.innerHTML = s.usuarios.map(u => '<div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800"><div><span class="text-sm font-bold text-white">' + limpio(u.nombre) + '</span> <span class="text-[11px] px-2 py-0.5 rounded-full bg-blue-600/15 text-sky-400 border border-sky-500/25 font-bold">' + limpio(u.rol) + '</span>' + (u.id === s.usuarioActivoId ? ' <span class="text-[11px] text-emerald-400 font-bold">Activo</span>' : '') + '</div><button type="button" data-delete-user="' + u.id + '" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-200 text-xs font-semibold">Quitar</button></div>').join('');
  },
  evaluateSchedule(trigger) {
    const s = JasmDB.state; if (s.cajaOverrideMode !== 'auto') return;
    const h = new Date().getHours(); const open = h >= 8 && h < 22;
    if (s.cajaAbierta && !open) { s.cajaAbierta = false; if (trigger) this.registrarCorte('Automático (10:00 PM)', 'Sistema JASM'); JasmDB.save(); }
    else if (!s.cajaAbierta && open) { s.cajaAbierta = true; JasmDB.save(); }
    this.render();
  },
  toggleManualDirector() {
    const s = JasmDB.state;
    if (s.userRole !== 'Director') { JasmUtils.showToast('Solo el Director puede abrir/cerrar caja.', 'error'); return; }
    if (s.cajaAbierta) { s.cajaAbierta = false; s.cajaOverrideMode = 'manual_closed'; this.registrarCorte('Cierre Manual', 'Director'); }
    else { s.cajaAbierta = true; s.cajaOverrideMode = 'manual_open'; }
    JasmDB.save(); this.render();
  },
  resetSchedule() { if (JasmDB.state.userRole === 'Director') { JasmDB.state.cajaOverrideMode = 'auto'; JasmDB.save(); this.evaluateSchedule(false); } },
  registrarCorte(tipo, responsable) { JasmDB.state.historialCortes.unshift({ fecha: JasmUtils.nowDateTime(), tipo, responsable, cobrado: JasmDB.state.cobradoHoy, saldoCierre: JasmDB.state.cajaDisponible }); },
  copySummary() {
    const s = JasmDB.state; const fmt = JasmUtils.fmt;
    JasmUtils.copyText(`Caja JASM: Inicial ${fmt(s.saldoInicialCaja)} | Cobrado ${fmt(s.cobradoHoy)} (Cap ${fmt(s.capitalCobradoHoy)} / Int ${fmt(s.interesCobradoHoy)}) | Prestado ${fmt(s.prestadoHoy)} | Final ${fmt(s.cajaDisponible)}`);
  },
  render() {
    this.renderUsuarios();
    const s = JasmDB.state; const fmt = JasmUtils.fmt;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('cajaSaldoInicial', fmt(s.saldoInicialCaja)); set('cajaSaldoHeader', fmt(s.cajaDisponible));
    set('cajaTotalEntradas', fmt(s.cobradoHoy)); set('cajaCapitalCobrado', fmt(s.capitalCobradoHoy)); set('cajaInteresCobrado', '+' + fmt(s.interesCobradoHoy));
    set('cajaTotalSalidas', fmt(s.prestadoHoy)); set('cajaInteresGeneradoHoy', '+' + fmt(s.interesGeneradoHoy)); set('cajaTotalProyectadoHoy', fmt(s.prestadoHoy + s.interesGeneradoHoy));
    const hText = document.getElementById('headerCajaStatusText'); if (hText) hText.textContent = s.cajaAbierta ? 'Caja Abierta' : 'Caja Cerrada';
    const bText = document.getElementById('btnToggleCajaText'); if (bText) bText.textContent = s.cajaAbierta ? 'Cerrar Caja y Corte' : 'Abrir Caja (Director)';
    const pb = document.getElementById('pagosReportadosCajaBody');
    if (pb) {
      pb.innerHTML = '';
      s.pagosReportadosHoy.forEach(p => {
        const tr = document.createElement('tr'); tr.dataset.clientPaymentId = p.id; tr.className = 'cursor-pointer hover:bg-slate-800/40';
        tr.innerHTML = `<td class="py-2 px-3">${p.hora}</td><td class="py-2 px-3 font-bold text-white">${p.cliente}</td><td class="py-2 px-3 text-sky-400">${p.cobrador}</td><td class="py-2 px-3">Cap ${fmt(p.capital)} · Int ${fmt(p.interes)}</td><td class="py-2 px-3 text-emerald-400 font-bold">${fmt(p.total)}</td><td class="py-2 px-3 text-right"><button type="button" data-client-payment-id="${p.id}" class="px-2 py-1 rounded bg-slate-800 text-sky-400">Ver cliente</button></td>`;
        pb.appendChild(tr);
      });
    }
    const cb = document.getElementById('historialCortesBody');
    if (cb) {
      cb.innerHTML = '';
      s.historialCortes.forEach(c => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td class="py-2 px-3">${c.fecha}</td><td class="py-2 px-3 text-sky-400">${c.tipo}</td><td class="py-2 px-3">${c.responsable}</td><td class="py-2 px-3 text-emerald-400">${fmt(c.cobrado)}</td><td class="py-2 px-3 text-right font-bold">${fmt(c.saldoCierre)}</td>`;
        cb.appendChild(tr);
      });
    }
  }
};
