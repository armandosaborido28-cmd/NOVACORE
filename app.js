// app.js - arranque, navegación, encabezado limpio y permisos por rol
const JasmApp = {
  TABS: ['dashboard', 'cobranza', 'clientes', 'balances', 'caja'],
  TITULOS: { dashboard: 'Resumen Ejecutivo', cobranza: 'Cobranza del Día', clientes: 'Cartera & Clientes', balances: 'Balances', caja: 'Caja & Reportes' },
  // Qué puede ver cada rol ('prestar' = crear préstamos). El Director siempre tiene todo.
  PERMISOS_BASE: {
    Director: ['dashboard', 'cobranza', 'clientes', 'balances', 'caja', 'prestar'],
    Gerente: ['dashboard', 'cobranza', 'clientes', 'balances', 'caja', 'prestar'],
    Cobrador: ['cobranza'],
    Secretaria: ['dashboard', 'cobranza', 'clientes']
  },
  tab: 'dashboard',

  // Le pone nombre a las piezas del encabezado, para no tener que editar index.html
  prepararEncabezado() {
    const poner = (id, el) => { if (el && !document.getElementById(id)) el.id = id; };
    poner('headerBusiness', [...document.querySelectorAll('header span')].find(x => /SISTEMA OPERATIVO/i.test(x.textContent))?.parentElement);
    poner('roleBox', document.getElementById('activeUserRole')?.parentElement);
    poner('dateBox', document.getElementById('currentDateLabel')?.parentElement);
  },

  sincronizarUsuarios() {
    const s = JasmDB.state;
    if (!Array.isArray(s.usuarios) || !s.usuarios.length) s.usuarios = [{ id: 1, nombre: 'Director', rol: 'Director', activo: true }];
    const activo = s.usuarios.find(u => u.id === s.usuarioActivoId && u.activo !== false) || s.usuarios[0];
    s.usuarioActivoId = activo.id; s.userRole = activo.rol; s.nombreUsuario = activo.nombre;
    const sel = document.getElementById('activeUserRole');
    if (sel) { sel.innerHTML = s.usuarios.filter(u => u.activo !== false).map(u => '<option value="' + u.id + '" class="bg-slate-900">' + u.nombre + ' · ' + u.rol + '</option>').join(''); sel.value = String(activo.id); }
    const cobradores = s.usuarios.filter(u => u.activo !== false && ['Cobrador','Gerente','Director'].includes(u.rol));
    ['loanCobrador','expenseCobrador'].forEach(id => { const el = document.getElementById(id); if (el) el.innerHTML = cobradores.map(u => '<option value="' + u.nombre + '">' + u.nombre + ' (' + u.rol + ')</option>').join(''); });
  },

  init() {
    this.prepararEncabezado();
    JasmDB.load();
    JasmDashboard.mount(); JasmCobranza.mount(); JasmClientes.mount(); JasmBalances.mount(); JasmCaja.mount();
    this.sincronizarUsuarios();
    const roleSelect = document.getElementById('activeUserRole');
    if (roleSelect) {
      roleSelect.addEventListener('change', (e) => {
        JasmDB.state.usuarioActivoId = Number(e.target.value);
        this.sincronizarUsuarios(); JasmDB.save();
        this.aplicarRol(); JasmCaja.render();
        JasmUtils.showToast('Usuario activo: ' + JasmDB.state.nombreUsuario + ' (' + JasmDB.state.userRole + ')', 'success');
      });
    }
    JasmCaja.evaluateSchedule(false);
    this.bindEvents(); this.refreshAll(); JasmCharts.init();
    this.aplicarRol();
  },

  permitidas() {
    const s = JasmDB.state;
    if (!s.permisos) s.permisos = JSON.parse(JSON.stringify(this.PERMISOS_BASE));
    return s.userRole === 'Director' ? this.PERMISOS_BASE.Director : (s.permisos[s.userRole] || []);
  },

  aplicarRol() {
    const ok = this.permitidas();
    this.TABS.forEach(t => { const n = document.getElementById('nav-' + t); if (n) n.style.display = ok.includes(t) ? '' : 'none'; });
    document.querySelectorAll('[data-action="open-new-loan"]').forEach(b => { b.style.display = ok.includes('prestar') ? '' : 'none'; });
    this.switchTab(ok.includes(this.tab) ? this.tab : (ok[0] || 'cobranza'));
  },

  switchTab(tabId) {
    if (!this.permitidas().includes(tabId)) return;
    this.tab = tabId;
    this.TABS.forEach(t => {
      document.getElementById('view-' + t)?.classList.add('hidden');
      const n = document.getElementById('nav-' + t);
      if (n) n.className = 'nav-btn flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white whitespace-nowrap';
    });
    document.getElementById('view-' + tabId)?.classList.remove('hidden');
    const active = document.getElementById('nav-' + tabId);
    if (active) active.className = 'nav-btn flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium bg-blue-600/15 text-sky-400 border border-sky-500/25 whitespace-nowrap';
    const title = document.getElementById('pageTitle'); if (title) title.textContent = this.TITULOS[tabId];
    // Encabezado limpio: el rol solo en Caja, el estado de caja solo en Inicio y Caja; sin línea de negocio ni fecha
    const show = (id, v) => { const el = document.getElementById(id); if (el) el.style.display = v ? '' : 'none'; };
    show('headerBusiness', false); show('dateBox', false);
    show('roleBox', tabId === 'caja');
    show('headerCajaBadge', tabId === 'dashboard' || tabId === 'caja');
  },

  refreshAll() { JasmDashboard.render(); JasmCharts.init(); JasmCobranza.render(); JasmClientes.render(); JasmBalances.render(); JasmCaja.render(); if (typeof lucide !== 'undefined') lucide.createIcons(); },

  bindEvents() {
    document.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-tab]'); if (tab) { this.switchTab(tab.dataset.tab); return; }
      const sub = e.target.closest('[data-subfilter]'); if (sub) { JasmCobranza.setFilter(sub.dataset.subfilter); return; }
      const pay = e.target.closest('[data-pay-id]'); if (pay) { JasmCobranza.registerPayment(Number(pay.dataset.payId)); return; }
      const delUser = e.target.closest('[data-delete-user]'); if (delUser) { JasmCaja.borrarUsuario(Number(delUser.dataset.deleteUser)); return; }
      const stmt = e.target.closest('[data-statement-id]'); if (stmt) { JasmModals.openLoanStatement(stmt.dataset.statementId); return; }
      const cli = e.target.closest('[data-client-payment-id]'); if (cli) { JasmModals.openClientDetail(cli.dataset.clientPaymentId); return; }
      const cls = e.target.closest('[data-close-modal]'); if (cls) { JasmModals.close(cls.dataset.closeModal); return; }
      const act = e.target.closest('[data-action]');
      if (act) {
        const a = act.dataset.action;
        if (a === 'open-new-loan' && this.permitidas().includes('prestar')) JasmModals.openNewLoan();
        if (a === 'open-expense-modal') JasmModals.open('expenseModal');
        if (a === 'open-pagare') JasmModals.open('pagareModal');
        if (a === 'open-portal') JasmModals.open('portalLinkModal');
        if (a === 'copy-portal-link') JasmUtils.copyText('https://jasm-creditos.app/portal?org=JASM-MX');
        if (a === 'validate-portal-client') JasmModals.validatePortalClient();
        if (a === 'print-document' || a === 'print-loan-statement') window.print();
        if (a === 'toggle-caja-director') JasmCaja.toggleManualDirector();
        if (a === 'reset-caja-schedule') JasmCaja.resetSchedule();
        if (a === 'copy-caja-summary') JasmCaja.copySummary();
        if (a === 'reset-demo-db') { JasmDB.reset(); this.refreshAll(); }
      }
    });
    document.getElementById('searchCobranza')?.addEventListener('input', () => JasmCobranza.render());
    document.getElementById('newLoanForm')?.addEventListener('submit', (e) => JasmModals.handleCreateLoan(e));
    document.getElementById('expenseForm')?.addEventListener('submit', (e) => JasmModals.handleCreateExpense(e));
    document.getElementById('loanClientPhoto')?.addEventListener('change', async (e) => { const foto = await JasmModals.leerFoto(e.target.files?.[0]).catch(()=> ''); const img=document.getElementById('loanClientPhotoPreview'); if(img && foto){ img.src=foto; img.classList.remove('hidden'); document.getElementById('loanClientPhotoEmpty')?.classList.add('hidden'); } });
    document.querySelectorAll('.loan-sim-input').forEach(i => i.addEventListener('input', () => JasmModals.updateLoanPreview()));
  }
};
window.addEventListener('DOMContentLoaded', () => JasmApp.init());
