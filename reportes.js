<!DOCTYPE html>
<html lang="es" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>JASM Microcréditos | Sistema Operativo y Financiero</title>
  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Google Fonts: Inter -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <!-- Chart.js para gráficas financieras interactivas -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
  <!-- Lucide Icons -->
  <script src="https://cdn.jsdelivr.net/npm/lucide@0.460.0/dist/umd/lucide.min.js"></script>
  <script src="tailwind.config.js"></script>
  <link rel="stylesheet" href="styles.css">
</head>
<body class="min-h-screen flex flex-col lg:flex-row selection:bg-blue-600 selection:text-white">

  <!-- Toast / Notificación flotante -->
  <div id="toastContainer" class="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none"></div>

  <!-- ==================== SHELL PRINCIPAL (BARRA LATERAL + HEADER) ==================== -->
  <aside class="w-full lg:w-68 lg:min-h-screen bg-[#091020] border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col justify-between shrink-0 z-30">
    <div>
      <!-- Brand / Logo JASM -->
      <div class="p-4 lg:p-5 flex items-center justify-between lg:justify-start gap-3 border-b border-slate-800/70">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-full bg-gradient-to-br from-[#0F2342] to-[#081224] border-2 border-[#D4AF37] flex items-center justify-center shadow-lg shadow-blue-950/60 shrink-0">
            <svg class="w-6 h-6" viewBox="0 0 32 32" fill="none">
              <rect x="6" y="18" width="3.5" height="7" rx="1" fill="#64748B"/>
              <rect x="11.5" y="15" width="3.5" height="10" rx="1" fill="#94A3B8"/>
              <rect x="17" y="12" width="3.5" height="13" rx="1" fill="#38BDF8"/>
              <rect x="22.5" y="9" width="3.5" height="16" rx="1" fill="#10B981"/>
              <path d="M6 15L13 11L17 13L25 6M25 6H20.5M25 6V10.5" stroke="#D4AF37" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div>
            <div class="flex items-center gap-1.5">
              <span class="font-extrabold tracking-tight text-base text-white">JASM</span>
              <span class="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-blue-500/15 text-sky-400 border border-sky-500/20">PRO</span>
            </div>
            <p class="text-[11px] text-slate-400 leading-tight">Confianza que impulsa</p>
          </div>
        </div>

        <!-- Botón rápido nuevo crédito en móvil -->
        <button type="button" data-action="open-new-loan" class="lg:hidden px-3 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-blue-600/25 active:scale-95 transition">
          <i data-lucide="plus" class="w-4 h-4"></i> Crédito
        </button>
      </div>

      <!-- Navegación -->
      <nav class="p-2 lg:p-4 flex lg:flex-col gap-1 overflow-x-auto">
        <button type="button" data-tab="dashboard" id="nav-dashboard" class="nav-btn flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium bg-blue-600/15 text-sky-400 border border-sky-500/25 whitespace-nowrap transition">
          <i data-lucide="layout-dashboard" class="w-4 h-4 shrink-0"></i>
          <span>Dashboard</span>
        </button>
        <button type="button" data-tab="cobranza" id="nav-cobranza" class="nav-btn flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent whitespace-nowrap transition">
          <i data-lucide="wallet" class="w-4 h-4 shrink-0"></i>
          <span>Cobranza del Día</span>
          <span id="badgeCobrosHoy" class="ml-auto text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">3</span>
        </button>
        <button type="button" data-tab="clientes" id="nav-clientes" class="nav-btn flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent whitespace-nowrap transition">
          <i data-lucide="users" class="w-4 h-4 shrink-0"></i>
          <span>Cartera & Clientes</span>
        </button>
        <button type="button" data-tab="balances" id="nav-balances" class="nav-btn flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent whitespace-nowrap transition">
          <i data-lucide="bar-chart-3" class="w-4 h-4 shrink-0"></i>
          <span>Balances</span>
        </button>
        <button type="button" data-tab="caja" id="nav-caja" class="nav-btn flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent whitespace-nowrap transition">
          <i data-lucide="landmark" class="w-4 h-4 shrink-0"></i>
          <span>Caja & Reportes</span>
        </button>
      </nav>
    </div>

    <!-- Pie de barra lateral (Solo Desktop) -->
    <div class="hidden lg:block p-4 border-t border-slate-800/70 space-y-3">
      <div class="p-3.5 rounded-xl bg-gradient-to-br from-blue-950/60 to-slate-900/90 border border-blue-800/30">
        <div class="flex items-center justify-between text-xs text-slate-300 mb-1">
          <span>Meta Cobranza Hoy</span>
          <span id="sidebarMetaPct" class="font-bold text-emerald-400">79%</span>
        </div>
        <div class="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
          <div id="sidebarMetaBar" class="h-full bg-gradient-to-r from-blue-500 to-emerald-400 rounded-full transition-all duration-500" style="width: 79%"></div>
        </div>
        <p class="text-[11px] text-slate-400 mt-2">Ruta Centro · Cobrador Luis M.</p>
      </div>
      <div class="flex items-center gap-2.5 px-2">
        <div class="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-xs font-bold text-sky-400">JM</div>
        <div class="overflow-hidden">
          <p class="text-xs font-semibold text-white truncate">Admin JASM</p>
          <p class="text-[11px] text-emerald-400 flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span> En línea
          </p>
        </div>
      </div>
    </div>
  </aside>

  <!-- Contenido Principal -->
  <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">

    <!-- Header superior contextual -->
    <header class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div class="flex items-center gap-2 text-xs text-sky-400 font-medium mb-1">
          <i data-lucide="shield-check" class="w-3.5 h-3.5"></i>
          <span>JASM MICROCRÉDITOS · SISTEMA OPERATIVO</span>
        </div>
        <h1 id="pageTitle" class="text-xl sm:text-2xl font-bold text-white tracking-tight">Resumen Ejecutivo</h1>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <div class="px-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs flex items-center gap-2">
          <i data-lucide="shield" class="w-3.5 h-3.5 text-amber-400"></i>
          <select id="activeUserRole" class="bg-transparent text-slate-200 font-semibold focus:outline-none cursor-pointer">
            <option value="Director" class="bg-slate-900">Rol: Director (Admin)</option>
            <option value="Gerente" class="bg-slate-900">Rol: Gerente</option>
            <option value="Cobrador" class="bg-slate-900">Rol: Cobrador</option>
          </select>
        </div>

        <button type="button" data-tab="caja" id="headerCajaBadge" class="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-1.5 transition">
          <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span id="headerCajaStatusText">Caja Abierta (08:00 - 22:00)</span>
        </button>

        <div class="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center gap-2">
          <i data-lucide="calendar" class="w-3.5 h-3.5 text-sky-400"></i>
          <span id="currentDateLabel">Hoy</span>
        </div>
        <button type="button" data-action="open-new-loan" class="hidden lg:flex px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white text-sm font-semibold items-center gap-2 shadow-lg shadow-blue-600/25 transition active:scale-95">
          <i data-lucide="plus-circle" class="w-4 h-4"></i>
          <span>Nuevo Préstamo</span>
        </button>
      </div>
    </header>

    <!-- Contenedores vacíos: cada módulo inyecta aquí su propia plantilla HTML -->
    <section id="view-dashboard" class="space-y-6"></section>
    <section id="view-cobranza" class="hidden space-y-6"></section>
    <section id="view-clientes" class="hidden space-y-6"></section>
    <section id="view-balances" class="hidden space-y-6"></section>
    <section id="view-caja" class="hidden space-y-6"></section>

  </main>

  <!-- ==================== MODAL: ESTADO DE CUENTA Y AMORTIZACIÓN IMPRIMIBLE JASM ==================== -->
  <div id="loanStatementModal" class="fixed inset-0 z-50 hidden bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
    <div class="bg-[#0C1426] border border-slate-700/80 rounded-2xl max-w-4xl w-full shadow-2xl flex flex-col max-h-[94vh]">
      <div class="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 no-print shrink-0">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg bg-blue-600/20 border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37]">
            <i data-lucide="file-spreadsheet" class="w-4 h-4"></i>
          </div>
          <div>
            <h3 class="text-sm font-bold text-white">Estado de Cuenta y Tabla de Amortización · JASM</h3>
            <p class="text-[11px] text-slate-400">Formato oficial listo para imprimir o guardar en PDF</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" data-action="print-loan-statement" class="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white text-xs font-bold shadow-lg shadow-blue-600/25 flex items-center gap-1.5 transition">
            <i data-lucide="printer" class="w-4 h-4"></i>
            <span>Imprimir / Guardar PDF</span>
          </button>
          <button type="button" data-close-modal="loanStatementModal" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>
      </div>

      <div class="p-3 sm:p-6 overflow-y-auto bg-slate-950/60">
        <div id="jasmPrintSheet" class="bg-white text-slate-900 rounded-xl shadow-xl p-5 sm:p-8 mx-auto max-w-[820px] border border-slate-200 space-y-5">
          <div class="flex items-start justify-between border-b-2 border-[#0F2342] pb-4">
            <div class="flex items-center gap-3">
              <div class="w-11 h-11 rounded-xl bg-[#0F2342] border-2 border-[#D4AF37] flex items-center justify-center shrink-0">
                <svg class="w-6 h-6" viewBox="0 0 32 32" fill="none">
                  <rect x="6" y="18" width="3.5" height="7" rx="1" fill="#94A3B8"/>
                  <rect x="11.5" y="15" width="3.5" height="10" rx="1" fill="#CBD5E1"/>
                  <rect x="17" y="12" width="3.5" height="13" rx="1" fill="#38BDF8"/>
                  <rect x="22.5" y="9" width="3.5" height="16" rx="1" fill="#10B981"/>
                  <path d="M6 15L13 11L17 13L25 6M25 6H20.5M25 6V10.5" stroke="#D4AF37" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <div>
                <div class="flex items-center gap-1.5">
                  <span class="font-extrabold text-base tracking-tight text-[#0F2342]">JASM MICROCRÉDITOS</span>
                  <span class="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#0F2342] text-[#D4AF37]">OFICIAL</span>
                </div>
                <p class="text-[11px] text-slate-500">Confianza que impulsa · Tel: 55 6572 2423</p>
              </div>
            </div>
            <div class="text-right">
              <span class="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37] block">Estado de Cuenta</span>
              <h2 class="text-base sm:text-lg font-extrabold text-[#1E3A8A] tracking-tight">DETALLE DE PRÉSTAMO</h2>
              <span id="stmtFechaEmision" class="text-[10px] text-slate-500">Emitido: Hoy</span>
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#0F2342] to-[#1E3A8A] text-white px-4 py-2.5 rounded-xl">
            <div class="flex items-center gap-2.5">
              <span class="w-2 h-2 rounded-full bg-[#D4AF37]"></span>
              <span id="stmtClienteNombre" class="font-extrabold text-sm sm:text-base tracking-wide uppercase">NOMBRE DEL CLIENTE</span>
            </div>
            <span id="stmtCuotasPendientesBadge" class="px-3 py-1 rounded-full text-xs font-bold bg-[#D4AF37]/20 text-[#FDE68A] border border-[#D4AF37]/50">
              0 Cuotas pendientes
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/90 text-xs">
            <div class="space-y-1.5">
              <div class="flex justify-between sm:justify-start sm:gap-2">
                <span class="text-slate-500">Código/Ref.:</span>
                <strong id="stmtCodigo" class="text-slate-800">JASM-001</strong>
              </div>
              <div class="flex justify-between sm:justify-start sm:gap-2">
                <span class="text-slate-500">Capital actual:</span>
                <strong id="stmtCapitalActual" class="text-slate-900">$0.00</strong>
              </div>
              <div class="flex justify-between sm:justify-start sm:gap-2">
                <span class="text-slate-500">Próximo Pago:</span>
                <strong id="stmtProximoPago" class="text-[#1E3A8A]">--/--/----</strong>
              </div>
              <div class="flex justify-between sm:justify-start sm:gap-2">
                <span class="text-slate-500">Balance pendiente:</span>
                <strong id="stmtBalancePendiente" class="text-slate-900">$0.00</strong>
              </div>
            </div>

            <div class="space-y-1.5 sm:border-x sm:border-slate-200 sm:px-4">
              <div class="flex justify-between sm:justify-start sm:gap-2">
                <span class="text-slate-500">Fecha apertura:</span>
                <strong id="stmtFechaApertura" class="text-slate-800">--/--/----</strong>
              </div>
              <div class="flex justify-between sm:justify-start sm:gap-2">
                <span class="text-slate-500">Amortización:</span>
                <strong class="text-slate-800">INTERÉS FIJO</strong>
              </div>
              <div class="flex justify-between sm:justify-start sm:gap-2">
                <span class="text-slate-500">Capital inicial:</span>
                <strong id="stmtCapitalInicial" class="text-slate-900">$0.00</strong>
              </div>
              <div class="flex justify-between sm:justify-start sm:gap-2">
                <span class="text-slate-500">Total Por Saldar:</span>
                <strong id="stmtTotalPorSaldar" class="text-slate-900">$0.00</strong>
              </div>
            </div>

            <div class="space-y-1.5">
              <div class="flex justify-between sm:justify-start sm:gap-2">
                <span class="text-slate-500">Cuotas:</span>
                <strong id="stmtCuotasProgreso" class="text-slate-900">0/0</strong>
              </div>
              <div class="flex justify-between sm:justify-start sm:gap-2">
                <span class="text-slate-500">Interés:</span>
                <strong id="stmtTasaInteres" class="text-slate-800">0%</strong>
              </div>
              <div class="flex justify-between sm:justify-start sm:gap-2">
                <span class="text-slate-500">Modalidad:</span>
                <strong id="stmtModalidad" class="text-[#0F2342] uppercase">SEMANAL</strong>
              </div>
              <div class="flex justify-between sm:justify-start sm:gap-2">
                <span class="text-slate-500">Parcial pendiente:</span>
                <strong id="stmtParcialPendiente" class="text-slate-800">$0</strong>
              </div>
            </div>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#0F2342] flex items-center gap-1.5">
                <span class="w-1.5 h-4 rounded-full bg-[#D4AF37]"></span>
                <span>Pagos realizados</span>
              </h4>
              <span id="stmtCobradorLabel" class="text-[11px] text-slate-500">Cobrador: Luis Mendoza</span>
            </div>

            <div class="overflow-x-auto rounded-lg border border-slate-200">
              <table class="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr class="bg-[#0F2342] text-white uppercase tracking-wider">
                    <th class="py-2 px-2.5">Fecha</th>
                    <th class="py-2 px-2.5">Capital</th>
                    <th class="py-2 px-2.5">Interés</th>
                    <th class="py-2 px-2.5">Mora</th>
                    <th class="py-2 px-2.5">Descuento</th>
                    <th class="py-2 px-2.5">Total Pagado</th>
                    <th class="py-2 px-2.5 text-right">Capital Restante</th>
                  </tr>
                </thead>
                <tbody id="stmtPagosBody" class="divide-y divide-slate-200 bg-white text-slate-700"></tbody>
              </table>
            </div>

            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl bg-sky-50 border border-sky-200/80 text-center">
              <div>
                <span class="text-[10px] text-slate-500 block">Total Capital Pagado</span>
                <strong id="stmtTotalCapPagado" class="text-xs sm:text-sm font-extrabold text-slate-900">$0.00</strong>
              </div>
              <div>
                <span class="text-[10px] text-slate-500 block">Total Interés Pagado</span>
                <strong id="stmtTotalIntPagado" class="text-xs sm:text-sm font-extrabold text-slate-900">$0.00</strong>
              </div>
              <div>
                <span class="text-[10px] text-slate-500 block">Total Mora Pagada</span>
                <strong id="stmtTotalMoraPagada" class="text-xs sm:text-sm font-extrabold text-slate-900">$0</strong>
              </div>
              <div>
                <span class="text-[10px] text-[#1E3A8A] font-semibold block">Total General</span>
                <strong id="stmtTotalGeneralPagado" class="text-sm sm:text-base font-extrabold text-[#1E3A8A]">$0.00</strong>
              </div>
            </div>
          </div>

          <div class="space-y-2">
            <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#0F2342] flex items-center gap-1.5">
              <span class="w-1.5 h-4 rounded-full bg-[#1E3A8A]"></span>
              <span>Tabla de Amortización</span>
            </h4>

            <div class="overflow-x-auto rounded-lg border border-slate-200">
              <table class="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr class="bg-[#1E3A8A] text-white uppercase tracking-wider">
                    <th class="py-2 px-2.5">Cuota</th>
                    <th class="py-2 px-2.5">Fecha</th>
                    <th class="py-2 px-2.5">Capital</th>
                    <th class="py-2 px-2.5">Interés</th>
                    <th class="py-2 px-2.5">Cuota</th>
                    <th class="py-2 px-2.5">Balance</th>
                    <th class="py-2 px-2.5 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody id="stmtAmortizacionBody" class="divide-y divide-slate-200 bg-white text-slate-700"></tbody>
              </table>
            </div>
          </div>

          <div class="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
            <span>Documento informativo emitido por <strong class="text-[#0F2342]">JASM Microcréditos</strong> · Conserva este comprobante.</span>
            <span>Validación digital JASM-PRO</span>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- ==================== MODAL: REGISTRAR GASTO / RETIRO AUTORIZADO ==================== -->
  <div id="expenseModal" class="fixed inset-0 z-50 hidden bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-[#0C1426] border border-slate-700/80 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
      <div class="flex items-center justify-between border-b border-slate-800 pb-3">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <i data-lucide="receipt" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-white">Registrar Gasto o Retiro Autorizado</h3>
            <p class="text-xs text-slate-400">Descuenta directamente del efectivo en caja y balances</p>
          </div>
        </div>
        <button type="button" data-close-modal="expenseModal" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form id="expenseForm" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-slate-300 mb-1">Tipo de Egreso</label>
          <select id="expenseType" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
            <option value="Gasto Operativo">Gasto Operativo (Gasolina, papelería, viáticos)</option>
            <option value="Retiro Autorizado">Retiro Autorizado de Bóveda</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-300 mb-1">Concepto / Detalle</label>
          <input type="text" id="expenseConcept" required placeholder="Ej. Gasolina ruta centro" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Monto ($)</label>
            <input type="number" id="expenseAmount" min="1" step="1" required placeholder="250" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Cobrador / Responsable</label>
            <select id="expenseCobrador" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
              <option value="Luis Mendoza">Luis Mendoza</option>
              <option value="Carlos Ruiz">Carlos Ruiz</option>
              <option value="Admin JASM">Admin JASM</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-slate-300 mb-1">Autorizado por</label>
          <input type="text" id="expenseAuthorizer" value="Director (Admin)" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" data-close-modal="expenseModal" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold">Cancelar</button>
          <button type="submit" class="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold">Registrar Egreso</button>
        </div>
      </form>
    </div>
  </div>

  <!-- ==================== MODAL: FICHA DEL CLIENTE DESDE PAGO EN CAJA ==================== -->
  <div id="clientDetailModal" class="fixed inset-0 z-50 hidden bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-[#0C1426] border border-slate-700/80 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
      <div class="flex items-center justify-between border-b border-slate-800 pb-3">
        <div class="flex items-center gap-2.5">
          <div class="w-10 h-10 rounded-full bg-blue-600/20 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold" id="cdInitials">MC</div>
          <div>
            <h3 id="cdNombre" class="text-base font-bold text-white">Nombre del Cliente</h3>
            <p id="cdCobrador" class="text-xs text-sky-400">Cobrador: Luis Mendoza</p>
          </div>
        </div>
        <button type="button" data-close-modal="clientDetailModal" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <div class="grid grid-cols-2 gap-3 text-xs">
        <div class="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <span class="text-slate-400 block">Teléfono / WhatsApp</span>
          <span id="cdTel" class="font-semibold text-white">55 1234 5678</span>
        </div>
        <div class="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <span class="text-slate-400 block">Score Crediticio</span>
          <span id="cdScore" class="font-bold text-emerald-400">890 pts (Verde)</span>
        </div>
        <div class="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <span class="text-slate-400 block">Crédito Otorgado</span>
          <span id="cdMonto" class="font-bold text-white">$10,000</span>
        </div>
        <div class="p-3 rounded-xl bg-slate-900 border border-slate-800">
          <span class="text-slate-400 block">Saldo Pendiente</span>
          <span id="cdSaldo" class="font-bold text-sky-400">$4,800</span>
        </div>
      </div>

      <div class="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs space-y-1">
        <div class="flex justify-between">
          <span class="text-slate-400">Dirección:</span>
          <span id="cdDireccion" class="text-slate-200 font-medium">Av. Hidalgo #45, Centro</span>
        </div>
        <div class="flex justify-between">
          <span class="text-slate-400">Aval / Garantía:</span>
          <span id="cdAval" class="text-slate-200 font-medium">Jorge Ramírez (Familiar)</span>
        </div>
        <div class="flex justify-between">
          <span class="text-slate-400">Último pago reportado:</span>
          <span id="cdUltimoPago" class="text-emerald-400 font-bold">$1,504</span>
        </div>
      </div>

      <div class="flex items-center justify-between gap-2 pt-1">
        <button type="button" id="cdOpenStatementBtn" class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-[#D4AF37] border border-[#D4AF37]/30 text-xs font-semibold flex items-center gap-1.5">
          <i data-lucide="file-spreadsheet" class="w-3.5 h-3.5"></i>
          <span>Hoja de Amortización</span>
        </button>
        <button type="button" data-close-modal="clientDetailModal" class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold">Cerrar Expediente</button>
      </div>
    </div>
  </div>

  <!-- ==================== MODAL: NUEVO PRÉSTAMO ==================== -->
  <div id="newLoanModal" class="fixed inset-0 z-50 hidden bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-[#0C1426] border border-slate-700/80 rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-5 max-h-[92vh] overflow-y-auto">
      <div class="flex items-center justify-between border-b border-slate-800 pb-3">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-sky-400">
            <i data-lucide="calculator" class="w-5 h-5"></i>
          </div>
          <div>
            <h3 class="text-base font-bold text-white">Originar Nuevo Crédito</h3>
            <p class="text-xs text-slate-400">Simulador automático de cuotas JASM</p>
          </div>
        </div>
        <button type="button" data-close-modal="newLoanModal" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>

      <form id="newLoanForm" class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Nombre del Cliente</label>
            <input type="text" id="loanClientName" required placeholder="Ej. Mariana Hernández" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Cobrador Asignado</label>
            <select id="loanCobrador" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
              <option value="Luis Mendoza">Luis Mendoza</option>
              <option value="Carlos Ruiz">Carlos Ruiz</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Monto a Prestar ($)</label>
            <input type="number" id="loanAmount" value="5000" min="500" step="100" required class="loan-sim-input w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Interés Total (%)</label>
            <input type="number" id="loanRate" value="20" min="1" max="100" required class="loan-sim-input w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Frecuencia de Pago</label>
            <select id="loanFreq" class="loan-sim-input w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
              <option value="Diaria">Diaria</option>
              <option value="Semanal" selected>Semanal</option>
              <option value="Quincenal">Quincenal</option>
              <option value="Mensual">Mensual</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1">Número de Cuotas</label>
            <input type="number" id="loanInstallments" value="10" min="1" max="60" required class="loan-sim-input w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-none focus:border-sky-500">
          </div>
        </div>

        <div class="p-4 rounded-xl bg-gradient-to-r from-blue-950/70 to-slate-900 border border-sky-500/25 space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <span class="text-xs text-slate-400 block">Cuota <span id="previewFreqLabel">Semanal</span></span>
              <span id="previewInstallmentAmount" class="text-xl font-extrabold text-sky-400">$600</span>
            </div>
            <div class="text-right">
              <span class="text-xs text-slate-400 block">Total a Pagar</span>
              <span id="previewTotalPayable" class="text-base font-bold text-emerald-400">$6,000</span>
            </div>
          </div>

          <div class="max-h-36 overflow-y-auto border-t border-slate-800 pt-2">
            <table class="w-full text-[11px] text-left">
              <thead>
                <tr class="text-slate-400 border-b border-slate-800/80">
                  <th class="py-1">#</th>
                  <th class="py-1">Fecha</th>
                  <th class="py-1">Cuota</th>
                  <th class="py-1">Interés</th>
                  <th class="py-1">Capital</th>
                  <th class="py-1 text-right">Saldo</th>
                </tr>
              </thead>
              <tbody id="amortizationPreviewBody" class="divide-y divide-slate-800/40 text-slate-300"></tbody>
            </table>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2.5 pt-2">
          <button type="button" data-close-modal="newLoanModal" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition">Cancelar</button>
          <button type="submit" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 text-white text-xs font-bold shadow-lg shadow-blue-600/25 transition">Desembolsar Préstamo</button>
        </div>
      </form>
    </div>
  </div>

  <!-- ==================== MODAL: PAGARÉ LEGAL LGTOC ==================== -->
  <div id="pagareModal" class="fixed inset-0 z-50 hidden bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-[#0C1426] border border-slate-700/80 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
      <div class="flex items-center justify-between border-b border-slate-800 pb-3">
        <h3 class="text-base font-bold text-white flex items-center gap-2">
          <i data-lucide="file-check-2" class="w-5 h-5 text-sky-400"></i>
          <span>Pagaré Mercantil (LGTOC México)</span>
        </h3>
        <button type="button" data-close-modal="pagareModal" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>
      <div id="pagareContent" class="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed space-y-3 font-mono">
        <p class="text-center font-bold text-white text-sm">PAGARÉ ÚNICO · JASM MICROCRÉDITOS</p>
        <p>Debo y pagaré incondicionalmente por este Pagaré a la orden de <strong class="text-white">JASM MICROCRÉDITOS</strong>, en esta plaza o en cualquier otra que se me requiera de pago, la cantidad de <strong class="text-emerald-400">$12,000.00 MXN (DOCE MIL PESOS 00/100 M.N.)</strong>, valor recibido a mi entera satisfacción.</p>
        <p>Este pagaré forma parte de una serie numerada del 1 al 10 y todos están sujetos a la condición de que, al no pagarse cualquiera de ellos a su vencimiento, serán exigibles todos los que le sigan en número, además de los ya vencidos, conforme al artículo 79 de la <strong class="text-sky-400">Ley General de Títulos y Operaciones de Crédito (LGTOC)</strong>.</p>
        <p>En caso de mora, causará un interés moratorio del <strong class="text-rose-400">5% mensual</strong> sobre saldos insolutos hasta su total liquidación.</p>
        <div class="pt-4 border-t border-slate-800 flex justify-between text-[11px] text-slate-400">
          <span>Suscriptor: María González López</span>
          <span>Firma: _______________________</span>
        </div>
      </div>
      <div class="flex justify-end gap-2">
        <button type="button" data-action="print-document" class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5">
          <i data-lucide="printer" class="w-4 h-4"></i> Imprimir / Guardar PDF
        </button>
      </div>
    </div>
  </div>

  <!-- ==================== MODAL: PORTAL EXCLUSIVO DE CLIENTES ==================== -->
  <div id="portalLinkModal" class="fixed inset-0 z-50 hidden bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
    <div class="bg-[#0C1426] border border-slate-700/80 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
      <div class="flex items-center justify-between border-b border-slate-800 pb-3">
        <h3 class="text-base font-bold text-white flex items-center gap-2">
          <i data-lucide="shield-check" class="w-5 h-5 text-emerald-400"></i>
          <span>Portal Exclusivo para Clientes</span>
        </h3>
        <button type="button" data-close-modal="portalLinkModal" class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
          <i data-lucide="x" class="w-5 h-5"></i>
        </button>
      </div>
      <p class="text-xs text-slate-300 leading-relaxed">
        Comparte este enlace con tus clientes registrados. El portal valida su teléfono/INE contra tu base de datos: <strong class="text-emerald-400">solo si existen en tu cartera</strong> les permite activar su cuenta y consultar su saldo y pagos.
      </p>
      <div class="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
        <span class="text-xs text-sky-400 truncate">https://jasm-creditos.app/portal?org=JASM-MX</span>
        <button type="button" data-action="copy-portal-link" class="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shrink-0">
          Copiar
        </button>
      </div>
      <div class="pt-2 border-t border-slate-800 space-y-2">
        <label class="block text-[11px] font-semibold text-slate-400 uppercase">Probar validación de acceso de cliente:</label>
        <div class="flex gap-2">
          <input type="text" id="testClientQuery" placeholder="Ej. Rosa Linares o Sofía Peralta" class="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white">
          <button type="button" data-action="validate-portal-client" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold">Validar</button>
        </div>
        <p id="portalValidationResult" class="text-xs hidden"></p>
      </div>
    </div>
  </div>

  <script src="utils.js"></script>
  <script src="database.js"></script>
  <script src="charts.js"></script>
  <script src="dashboard.js"></script>
  <script src="cobranza.js"></script>
  <script src="clientes.js"></script>
  <script src="balances.js"></script>
  <script src="caja.js"></script>
  <script src="reportes.js"></script>
  <script src="modals.js"></script>
  <script src="app.js"></script>
</body>
</html>
