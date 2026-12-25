// ==================== MÓDULO 9: REPORTES ====================
// Adaptador: reportes habla con el sistema real (JasmDB / JasmUtils / JasmCaja)
window.JASM = window.JASM || {};
Object.defineProperty(window.JASM, 'db', { get: () => ({ state: JasmDB.state }) });
window.JASM.utils = JasmUtils;
window.JASM.caja = { recalculateCorte: () => (typeof JasmCaja.recalculateCorte === 'function' ? JasmCaja.recalculateCorte() : null) };
window.JASM.reportes = {
  copySummaryToClipboard() {
    const { state } = window.JASM.db || {};
    const { fmt, copyToClipboard } = window.JASM.utils || {};
    if (!state || !fmt || !copyToClipboard) return;

    const text = `JASM Microcréditos - Resumen Detallado de Caja\nSaldo Inicial: ${fmt(state.saldoInicialCaja)}\nRecaudación Confirmada Hoy: ${fmt(state.cobradoHoy)} (Capital: ${fmt(state.capitalCobradoHoy)} | Interés: ${fmt(state.interesCobradoHoy)})\nPrestado Hoy: ${fmt(state.prestadoHoy)} (Interés programado: ${fmt(state.interesGeneradoHoy)} | Total: ${fmt(state.prestadoHoy + state.interesGeneradoHoy)})\nSaldo Final en Caja: ${fmt(state.cajaDisponible)}`;
    copyToClipboard(text, 'Resumen detallado de caja copiado al portapapeles.');
  },

  exportBalancesExcel() {
    const { todayISO, downloadExcelHtml, showToast } = window.JASM.utils || {};
    if (!todayISO || !downloadExcelHtml || !showToast) return;

    const getTxt = (id) => document.getElementById(id)?.textContent || '$0';

    const summaryTable = `
      <table>
        <tr><th>Concepto</th><th>Detalle</th><th>Valor</th></tr>
        <tr><td>Periodo de Corte</td><td>Rango</td><td>${getTxt('balPeriodoBadge')}</td></tr>
        <tr><td>Balance Neto (Ganancia - Gastos)</td><td>${getTxt('balFormulaGananciaDetalle')}</td><td>${getTxt('balPeriodoGananciaNeta')}</td></tr>
        <tr><td>ROI del Periodo</td><td>${getTxt('balFormulaROIDetalle')}</td><td>${getTxt('balPeriodoROI')}</td></tr>
        <tr><td>Cobrado en Total</td><td>${getTxt('balCountAbonos')} (${getTxt('balCobrosSubdetalle')})</td><td>${getTxt('balPeriodoCobros')}</td></tr>
        <tr><td>Prestado en el Periodo</td><td>${getTxt('balCountPrestamos')} (${getTxt('balPrestamosSubdetalle')})</td><td>${getTxt('balPeriodoPrestamos')}</td></tr>
        <tr><td>Gastos Registrados</td><td>${getTxt('balCountGastos')}</td><td>${getTxt('balPeriodoGastos')}</td></tr>
        <tr><td>Capital Pendiente en Cartera</td><td>Actual</td><td>${getTxt('balCarteraCapitalPendiente')}</td></tr>
        <tr><td>Clientes Activos</td><td>Actual</td><td>${getTxt('balCarteraClientesActivos')}</td></tr>
        <tr><td>Mora Acumulada</td><td>Actual</td><td>${getTxt('balCarteraMora')}</td></tr>
        <tr><td>Índice de Recuperación</td><td>Actual</td><td>${getTxt('balCarteraRecuperacion')}</td></tr>
        <tr><td>Recaudación - Capital</td><td>Desglose</td><td>${getTxt('balRecCapital')}</td></tr>
        <tr><td>Recaudación - Intereses</td><td>Desglose</td><td>${getTxt('balRecInteres')}</td></tr>
        <tr><td>Recaudación - Mora</td><td>Desglose</td><td>${getTxt('balRecMora')}</td></tr>
        <tr><td>Recaudación - Cargos</td><td>Desglose</td><td>${getTxt('balRecCargos')}</td></tr>
        <tr><td>Recaudación - Descuentos</td><td>Desglose</td><td>${getTxt('balRecDescuentos')}</td></tr>
      </table><br/>${document.getElementById('balancesExportTable')?.outerHTML || ''}`;

    downloadExcelHtml(`JASM_Balances_${todayISO()}.xls`, 'Reporte de Balances Financieros y ROI', summaryTable);
    showToast('Reporte de Balances y ROI exportado en Excel.', 'success');
  },

  exportBalancesPDF() {
    const { showToast } = window.JASM.utils || {};
    if (showToast) {
      showToast('Preparando vista PDF del Balance para guardar o imprimir...', 'info');
    }
    setTimeout(() => window.print(), 250);
  },

  exportCajaCorteExcel() {
    const data = window.JASM.caja?.recalculateCorte?.();
    if (!data) return;

    const { fmt, todayISO, downloadExcelHtml, showToast } = window.JASM.utils || {};
    if (!fmt || !todayISO || !downloadExcelHtml || !showToast) return;

    const contado = document.getElementById('corteEfectivoContadoInput')?.value || '0';
    const entrega = document.getElementById('corteQuienEntrega')?.value || '';
    const recibe = document.getElementById('corteQuienRecibe')?.value || '';

    const table = `
      <table>
        <tr><th>Campo de Control de Caja</th><th>Detalle / Monto</th></tr>
        <tr><td>Fecha</td><td>${todayISO()}</td></tr>
        <tr><td>Cobrador</td><td>${data.cobrador}</td></tr>
        <tr><td>Saldo Inicial del Cobrador</td><td>${fmt(data.saldoInicial)}</td></tr>
        <tr><td>Cobros Confirmados Recibidos</td><td>${fmt(data.cobrosConf)}</td></tr>
        <tr><td>Cobros Reportados Pendientes de Confirmar</td><td>${fmt(data.cobrosPend)}</td></tr>
        <tr><td>Préstamos Entregados</td><td>${fmt(data.prestamosEnt)}</td></tr>
        <tr><td>Gastos y Retiros Autorizados</td><td>${fmt(data.gastosAut)}</td></tr>
        <tr><td>Efectivo Esperado</td><td>${fmt(data.efectivoEsperado)}</td></tr>
        <tr><td>Efectivo Contado</td><td>${fmt(contado)}</td></tr>
        <tr><td>Diferencia</td><td>${fmt((parseFloat(contado) || 0) - data.efectivoEsperado)}</td></tr>
        <tr><td>Quién Entrega</td><td>${entrega}</td></tr>
        <tr><td>Quién Recibe</td><td>${recibe}</td></tr>
      </table>`;

    downloadExcelHtml(`JASM_Corte_Caja_${todayISO()}.xls`, 'Reporte de Cierre Diario de Caja', table);
    showToast('Reporte de Corte de Caja exportado en Excel.', 'success');
  },

  exportCajaCortePDF() {
    const { showToast } = window.JASM.utils || {};
    if (showToast) {
      showToast('Preparando reporte PDF de Cierre de Caja...', 'info');
    }
    setTimeout(() => window.print(), 250);
  }
};
