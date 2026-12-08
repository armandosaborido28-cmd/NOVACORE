const JasmApp = {
  init() {
    JasmDB.load();
    JasmDashboard.mount(); JasmCobranza.mount(); JasmClientes.mount(); JasmBalances.mount(); JasmCaja.mount();
    const roleSelect = document.getElementById('activeUserRole');
    if (roleSelect) {
      roleSelect.value = JasmDB.state.userRole;
      roleSelect.addEventListener('change', (e) => { JasmDB.state.userRole = e.target.value; JasmDB.save(); JasmCaja.render(); });
    }
    JasmCaja.evaluateSchedule(false);
    this.bindEvents(); this.refreshAll(); JasmCharts.init();
  },
  switchTab(tabId) {
    ['dashboard', 'cobranza', 'clientes', 'balances', 'caja'].forEach(t => {
      document.getElementById('view-' + t)?.classList.add('hidden');
      const n = document.getElementById('nav-' + t);
      if (n) n.className = 'nav-btn flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white whitespace-nowrap';
    });
    document.getElementById('view-' + tabId)?.classList.remove('hidden');
    const active = document.getElementById('nav-' + tabId);
    if (active) active.className = 'nav-btn flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium bg-blue-600/15 text-sky-400 border border-sky-500/25 whitespace-nowrap';
  },
  refreshAll() { JasmDashboard.render(); JasmCobranza.render(); JasmClientes.render(); JasmBalances.render(); JasmCaja.render(); if (typeof lucide !== 'undefined') lucide.createIcons(); },
  bindEvents() {
    document.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-tab]'); if (tab) { this.switchTab(tab.dataset.tab); return; }
      const sub = e.target.closest('[data-subfilter]'); if (sub) { JasmCobranza.setFilter(sub.dataset.subfilter); return; }
      const pay = e.target.closest('[data-pay-id]'); if (pay) { JasmCobranza.registerPayment(Number(pay.dataset.payId)); return; }
      const cli = e.target.closest('[data-client-payment-id]'); if (cli) { JasmModals.openClientDetail(cli.dataset.clientPaymentId); return; }
      const cls = e.target.closest('[data-close-modal]'); if (cls) { JasmModals.close(cls.dataset.closeModal); return; }
      const act = e.target.closest('[data-action]');
      if (act) {
        const a = act.dataset.action;
        if (a === 'open-new-loan') JasmModals.openNewLoan();
        if (a === 'open-expense-modal') JasmModals.open('expenseModal');
        if (a === 'open-pagare') JasmModals.open('pagareModal');
        if (a === 'open-portal') JasmModals.open('portalLinkModal');
        if (a === 'copy-portal-link') JasmUtils.copyText('https://jasm-creditos.app/portal?org=JASM-MX');
        if (a === 'validate-portal-client') JasmModals.validatePortalClient();
        if (a === 'print-document') window.print();
        if (a === 'toggle-caja-director') JasmCaja.toggleManualDirector();
        if (a === 'reset-caja-schedule') JasmCaja.resetSchedule();
        if (a === 'copy-caja-summary') JasmCaja.copySummary();
        if (a === 'reset-demo-db') { JasmDB.reset(); this.refreshAll(); }
      }
    });
    document.getElementById('searchCobranza')?.addEventListener('input', () => JasmCobranza.render());
    document.getElementById('newLoanForm')?.addEventListener('submit', (e) => JasmModals.handleCreateLoan(e));
    document.getElementById('expenseForm')?.addEventListener('submit', (e) => JasmModals.handleCreateExpense(e));
    document.querySelectorAll('.loan-sim-input').forEach(i => i.addEventListener('input', () => JasmModals.updateLoanPreview()));
  }
};
window.addEventListener('DOMContentLoaded', () => JasmApp.init());