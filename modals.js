const JasmModals = {
  open(id) { const el = document.getElementById(id); if (el) el.classList.remove('hidden'); if (typeof lucide !== 'undefined') lucide.createIcons(); },
  close(id) { const el = document.getElementById(id); if (el) el.classList.add('hidden'); },
  openNewLoan() { if (!JasmDB.state.cajaAbierta) { JasmUtils.showToast('Caja cerrada.', 'error'); return; } this.open('newLoanModal'); this.updateLoanPreview(); },
  updateLoanPreview() {
    const a = parseFloat(document.getElementById('loanAmount')?.value) || 0;
    const r = parseFloat(document.getElementById('loanRate')?.value) || 0;
    const c = parseInt(document.getElementById('loanInstallments')?.value) || 1;
    const total = a + (a * r / 100);
    document.getElementById('previewInstallmentAmount').textContent = JasmUtils.fmt(Math.ceil(total / c));
    document.getElementById('previewTotalPayable').textContent = JasmUtils.fmt(total);
  },
  handleCreateLoan(e) {
    e.preventDefault(); const s = JasmDB.state;
    const nombre = document.getElementById('loanClientName').value.trim();
    const monto = parseFloat(document.getElementById('loanAmount').value);
    const rate = parseFloat(document.getElementById('loanRate').value);
    const count = parseInt(document.getElementById('loanInstallments').value);
    const freq = document.getElementById('loanFreq').value;
    if (monto > s.cajaDisponible) { JasmUtils.showToast('Saldo insuficiente.', 'error'); return; }
    const intGen = monto * (rate / 100); const total = monto + intGen; const cuota = Math.ceil(total / count);
    s.cajaDisponible -= monto; s.capitalActivo += monto; s.prestadoHoy += monto; s.interesGeneradoHoy += intGen; s.metaHoy += cuota;
    s.clientes.unshift({ nombre, monto, saldo: total, frecuencia: freq, avance: 0, score: 850, scoreColor: 'Verde' });
    s.cuotasHoy.unshift({ id: Date.now(), cliente: nombre, tel: '525500000000', cuota, mora: 0, frecuencia: freq, pagado: false, atraso: '1ra Cuota' });
    this.close('newLoanModal'); JasmDB.save(); JasmApp.refreshAll(); JasmUtils.showToast('Crédito otorgado.', 'success');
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