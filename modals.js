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
  validatePortalClient() {
    const q = (document.getElementById('testClientQuery')?.value || '').trim().toLowerCase();
    const res = document.getElementById('portalValidationResult'); if (!res) return; res.classList.remove('hidden');
    const found = JasmDB.state.clientes.find(c => c.nombre.toLowerCase().includes(q) && q.length >= 3);
    res.textContent = found ? '✓ Cliente verificado: ' + found.nombre : '✕ Cliente no registrado.';
  }
};