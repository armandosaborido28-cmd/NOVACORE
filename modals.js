const JasmModals = {
  open(id) { const el = document.getElementById(id); if (el) el.classList.remove('hidden'); if (typeof lucide !== 'undefined') lucide.createIcons(); },
  close(id) { const el = document.getElementById(id); if (el) el.classList.add('hidden'); },
  openNewLoan() { if (!JasmDB.state.cajaAbierta) { JasmUtils.showToast('Caja cerrada.', 'error'); return; } this.fotoCliente=''; const inp=document.getElementById('loanClientPhoto'); if(inp) inp.value=''; document.getElementById('loanClientPhotoPreview')?.classList.add('hidden'); document.getElementById('loanClientPhotoEmpty')?.classList.remove('hidden'); this.open('newLoanModal'); this.updateLoanPreview(); },
  fotoCliente: '',
  async leerFoto(file) { if (!file) return ''; const bmp = await createImageBitmap(file); const esc = Math.min(1, 480 / Math.max(bmp.width, bmp.height)); const c = document.createElement('canvas'); c.width = Math.round(bmp.width*esc); c.height = Math.round(bmp.height*esc); c.getContext('2d').drawImage(bmp,0,0,c.width,c.height); return c.toDataURL('image/jpeg',0.82); },
  updateLoanPreview() {
    const a = parseFloat(document.getElementById('loanAmount')?.value) || 0;
    const r = parseFloat(document.getElementById('loanRate')?.value) || 0;
    const c = parseInt(document.getElementById('loanInstallments')?.value) || 1;
    const total = a + (a * r / 100);
    document.getElementById('previewInstallmentAmount').textContent = JasmUtils.fmt(Math.ceil(total / c));
    document.getElementById('previewTotalPayable').textContent = JasmUtils.fmt(total);
  },
  async handleCreateLoan(e) {
    e.preventDefault(); const s = JasmDB.state;
    const nombre = document.getElementById('loanClientName').value.trim();
    const monto = parseFloat(document.getElementById('loanAmount').value);
    const rate = parseFloat(document.getElementById('loanRate').value);
    const count = parseInt(document.getElementById('loanInstallments').value);
    const freq = document.getElementById('loanFreq').value;
    const cobrador = document.getElementById('loanCobrador')?.value || '';
    if (!nombre || !(monto > 0)) { JasmUtils.showToast('Falta nombre o monto.', 'error'); return; }
    if (monto > s.cajaDisponible) { JasmUtils.showToast('Saldo insuficiente en caja.', 'error'); return; }
    let foto = '';
    try { foto = await this.leerFoto(document.getElementById('loanClientPhoto')?.files?.[0]); } catch (_) { foto=''; }
    const modalidad = { Diaria:'diario', Semanal:'semanal', Quincenal:'quincenal', Mensual:'mensual' }[freq] || 'semanal';
    let cliente = s.clientes.find(c => c.nombre.toLowerCase() === nombre.toLowerCase());
    if (!cliente) cliente = JasmDB.nuevoCliente({ nombre, foto, cobrador, frecuencia: freq });
    else if (foto) { cliente.foto = foto; }
    if (!cliente) { JasmUtils.showToast('No se pudo guardar el cliente.', 'error'); return; }
    const prestamo = JasmDB.nuevoPrestamo({ clienteId: cliente.id, capital: monto, fechaInicio: JasmCalc.hoyLocal(), plazoDias: count, tasa: rate/100, modalidad, tipoInteres: 'plano' });
    if (!prestamo) { JasmUtils.showToast('No se pudo guardar el préstamo.', 'error'); return; }
    this.close('newLoanModal'); JasmApp.refreshAll(); JasmUtils.showToast('Crédito otorgado a ' + nombre + '.', 'success');
  },
  handleCreateExpense(e) {
    e.preventDefault(); const s = JasmDB.state;
    const tipo = document.getElementById('expenseType').value;
    const concepto = document.getElementById('expenseConcept').value.trim();
    const monto = parseFloat(document.getElementById('expenseAmount').value);
    const responsable = document.getElementById('expenseCobrador').value;
    const autorizo = document.getElementById('expenseAuthorizer').value.trim();
    if (monto > s.cajaDisponible) { JasmUtils.showToast('Efectivo insuficiente.', 'error'); return; }
    s.cajaDisponible -= monto; s.gastosHoy += monto;
    s.gastosAutorizados.unshift({ id: Date.now(), hora: JasmUtils.nowDateTime(), tipo, concepto, responsable, autorizo, monto });
    this.close('expenseModal'); JasmDB.save(); JasmApp.refreshAll(); JasmUtils.showToast('Egreso registrado.', 'success');
  },
  openClientDetail(id) {
    const p = JasmDB.state.pagosReportadosHoy.find(x => x.id === Number(id)); if (!p) return;
    document.getElementById('cdNombre').textContent = p.cliente;
    document.getElementById('cdCobrador').textContent = 'Cobrador: ' + p.cobrador;
    document.getElementById('cdTel').textContent = p.tel;
    document.getElementById('cdScore').textContent = p.score;
    document.getElementById('cdMonto').textContent = JasmUtils.fmt(p.montoCredito);
    document.getElementById('cdSaldo').textContent = JasmUtils.fmt(p.saldoRestante);
    document.getElementById('cdDireccion').textContent = p.direccion;
    document.getElementById('cdAval').textContent = p.aval;
    document.getElementById('cdUltimoPago').textContent = JasmUtils.fmt(p.total);
    this.open('clientDetailModal');
  },
  openLoanStatement(clienteId) {
    const s = JasmDB.state, hoy = JasmCalc.hoyLocal(), fmt = JasmUtils.fmt;
    const cliente = s.clientes.find(c => c.id === Number(clienteId)); if (!cliente) return;
    const prestamos = s.prestamos.filter(p => p.clienteId === cliente.id);
    const p = prestamos[prestamos.length - 1];
    if (!p) { JasmUtils.showToast('Este cliente aún no tiene préstamo.', 'error'); return; }
    const e = JasmCalc.estado(p, s.pagos, hoy);
    const cal = JasmCalc.calificar(cliente.id, s.prestamos, s.pagos, hoy);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const pagos = s.pagos.filter(x => x.prestamoId === p.id).sort((a,b) => a.fecha < b.fecha ? -1 : 1);
    const ratioCap = p.total ? p.capital / p.total : 1;
    let acumulado = 0;
    const filasPagos = pagos.map(x => { acumulado += x.monto; const cap = x.monto * ratioCap;
      return '<tr><td class="py-1.5 px-2.5">' + x.fecha + '</td><td class="py-1.5 px-2.5">' + fmt(cap) + '</td><td class="py-1.5 px-2.5">' + fmt(x.monto - cap) + '</td><td class="py-1.5 px-2.5">$0</td><td class="py-1.5 px-2.5">$0</td><td class="py-1.5 px-2.5 font-bold">' + fmt(x.monto) + '</td><td class="py-1.5 px-2.5 text-right">' + fmt(Math.max(0, p.total - acumulado)) + '</td></tr>'; }).join('');
    let debido = 0, balance = p.total;
    const filasAmort = p.cuotas.map(q => { debido += q.monto; balance -= q.monto; const cap = q.monto * ratioCap;
      const estado = e.pagado >= debido - 0.005 ? 'Pagada' : q.fecha < hoy ? 'Vencida' : 'Pendiente';
      return '<tr><td class="py-1.5 px-2.5">' + q.num + '</td><td class="py-1.5 px-2.5">' + q.fecha + '</td><td class="py-1.5 px-2.5">' + fmt(cap) + '</td><td class="py-1.5 px-2.5">' + fmt(q.monto - cap) + '</td><td class="py-1.5 px-2.5 font-bold">' + fmt(q.monto) + '</td><td class="py-1.5 px-2.5">' + fmt(Math.max(0, balance)) + '</td><td class="py-1.5 px-2.5 text-right font-bold">' + estado + '</td></tr>'; }).join('');
    const pendientes = p.cuotas.filter(q => q.fecha >= hoy).length;
    set('stmtFechaEmision', 'Emitido: ' + hoy);
    set('stmtClienteNombre', cliente.nombre);
    set('stmtCuotasPendientesBadge', pendientes + ' Cuotas pendientes');
    set('stmtCodigo', 'JASM-' + String(p.id).padStart(3, '0'));
    set('stmtCapitalActual', fmt(Math.max(0, p.capital - e.capitalCobrado)));
    const proxima = p.cuotas.find(q => q.fecha >= hoy);
    set('stmtProximoPago', proxima ? proxima.fecha : 'Liquidado');
    set('stmtBalancePendiente', fmt(e.saldo));
    set('stmtFechaApertura', p.fechaInicio);
    set('stmtCapitalInicial', fmt(p.capital));
    set('stmtTotalPorSaldar', fmt(p.total));
    set('stmtCuotasProgreso', p.cuotas.filter(q => q.fecha < hoy).length + '/' + p.cuotas.length);
    set('stmtTasaInteres', Math.round((p.tasa || 0) * 100) + '%');
    set('stmtModalidad', (p.modalidad || '').toUpperCase());
    set('stmtParcialPendiente', fmt(e.atrasado));
    set('stmtScore', cal.nivel === 'N' ? 'Sin historial' : cal.pts + ' pts · Nivel ' + cal.nivel);
    set('stmtCobradorLabel', 'Cobrador: ' + (cliente.cobrador || JasmDB.quien()));
    set('stmtTotalCapPagado', fmt(e.capitalCobrado));
    set('stmtTotalIntPagado', fmt(e.interesCobrado));
    set('stmtTotalMoraPagada', fmt(0));
    set('stmtTotalGeneralPagado', fmt(e.pagado));
    document.getElementById('stmtPagosBody').innerHTML = filasPagos || '<tr><td colspan="7" class="py-3 px-2.5 text-center text-slate-400">Sin pagos registrados</td></tr>';
    document.getElementById('stmtAmortizacionBody').innerHTML = filasAmort;
    this.open('loanStatementModal');
  },
  validatePortalClient() {
    const q = (document.getElementById('testClientQuery')?.value || '').trim().toLowerCase();
    const res = document.getElementById('portalValidationResult'); if (!res) return; res.classList.remove('hidden');
    const found = JasmDB.state.clientes.find(c => c.nombre.toLowerCase().includes(q) && q.length >= 3);
    res.textContent = found ? '✓ Cliente verificado: ' + found.nombre : '✕ Cliente no registrado.';
  }
};