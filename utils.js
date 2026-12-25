const JasmUtils = {
  fmt(num) { return '$' + Number(num || 0).toLocaleString('es-MX', { maximumFractionDigits: 0 }); },
  nowTime() { return new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }); },
  nowDateTime() { return new Date().toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); },
  copyText(text, successMsg = 'Copiado al portapapeles.') {
    const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
    document.execCommand('copy'); document.body.removeChild(t); this.showToast(successMsg, 'success');
  },
  showToast(message, type = 'success') {
    const c = document.getElementById('toastContainer'); if (!c) return;
    const toast = document.createElement('div');
    const colors = { success: 'bg-[#0C192C] border-emerald-500/40 text-emerald-300', info: 'bg-[#0C192C] border-sky-500/40 text-sky-300', error: 'bg-[#1F121D] border-rose-500/40 text-rose-300' };
    toast.className = 'pointer-events-auto px-4 py-3 rounded-xl border shadow-2xl text-xs font-medium max-w-sm transition-all duration-300 ' + (colors[type] || colors.info);
    toast.innerHTML = '<span>' + message + '</span>'; c.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 3500);
  },
  todayISO() { return JasmCalc.hoyLocal(); },
  copyToClipboard(text, msg) { this.copyText(text); if (msg) this.showToast(msg, 'success'); },
  downloadExcelHtml(filename, title, tableHtml) {
    const html = '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="UTF-8"></head><body><h2>' + title + '</h2>' + tableHtml + '</body></html>';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel' }));
    a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  }
};
