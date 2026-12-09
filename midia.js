// ==================== MÓDULO 12: MI DÍA + PROMESAS (CRM) + DOCUMENTOS ====================
window.JASM.midia = (function () {
  const KEY = 'jasm_promesas_v1';
  const U = () => window.JASM.utils;
  const st = () => (window.JASM.db && window.JASM.db.state) || {};
  const fmt = (n) => U().fmt(Number(n) || 0);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hoy = () => new Date().toISOString().slice(0, 10);
  const ahora = () => new Date().toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' });
  let P = []; try { P = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { P = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };

  const TIPOS = ['Llamada', 'Mensaje', 'Visita'];
  const RES = ['Confirmó pago', 'No contestó', 'No se encontró en domicilio', 'No se encontró en negocio', 'Reprogramó', 'Pagó', 'Incumplió'];
  const COLOR = { Pendiente: 'text-sky-400 bg-sky-500/10', Cumplida: 'text-emerald-400 bg-emerald-500/10', Incumplida: 'text-rose-400 bg-rose-500/10', Vencida: 'text-amber-400 bg-amber-500/10' };
  const estado = (p) => (p.estado === 'Pendiente' && p.fecha < hoy() ? 'Vencida' : p.estado);

  const card = 'bg-[#0C1426] border border-[#1E2D4A] rounded-2xl p-4';
  const inp = 'w-full bg-[#060B16] border border-[#1E2D4A] rounded-xl px-3 py-2 text-sm text-white';
  const btn = 'px-3 py-2 rounded-xl text-xs font-semibold';
  let root;

  function clientes() { return (st().cuotasHoy || []).map((c) => ({ nombre: c.cliente, tel: c.tel || '' })); }

  // ---------- PANTALLA MI DÍA ----------
  function home() {
    const s = st(), cuotas = (s.cuotasHoy || []).filter((c) => !c.pagado);
    const porCobrar = cuotas.reduce((a, c) => a + (c.cuota || 0) + (c.mora || 0), 0);
    const venceHoy = P.filter((p) => p.estado === 'Pendiente' && p.fecha === hoy());
    const vencidas = P.filter((p) => estado(p) === 'Vencida');
    const enMora = cuotas.filter((c) => (c.mora || 0) > 0).length;
    const kpi = (t, v, sub, c) => `<div class="${card}"><p class="text-[11px] text-slate-400">${t}</p><p class="text-xl font-bold ${c}">${v}</p><p class="text-[11px] text-slate-500">${sub}</p></div>`;
    const pend = (t, n, c) => `<div class="flex justify-between py-2 border-b border-[#1E2D4A] text-sm"><span class="text-slate-300">${t}</span><span class="font-bold ${c}">${n}</span></div>`;
    const lista = P.slice().sort((a, b) => a.fecha.localeCompare(b.fecha)).map((p) => {
      const e = estado(p);
      return `<button data-m="ver" data-id="${p.id}" class="w-full text-left ${card} flex justify-between items-center"><div><p class="text-sm font-semibold text-white">${esc(p.cliente)}</p><p class="text-[11px] text-slate-400">${fmt(p.monto)} · ${p.fecha} ${p.hora} · ${p.seg.length} seguimientos</p></div><span class="text-[10px] px-2 py-1 rounded-lg ${COLOR[e]}">${e}</span></button>`;
    }).join('') || `<p class="text-xs text-slate-500">Sin promesas registradas.</p>`;

    root.innerHTML = `
      <div class="flex justify-between items-start mb-4">
        <div><p class="text-[11px] text-sky-400 uppercase tracking-wide">Mi Día · ${new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1 class="text-2xl font-bold text-white">Buen día, ${esc(s.userRole || 'Director')}</h1></div>
        <button data-m="cerrar" class="${btn} bg-blue-600 text-white">Ir al Dashboard →</button>
      </div>
      <div class="grid grid-cols-2 gap-3 mb-4">
        ${kpi('Por cobrar hoy', fmt(porCobrar), cuotas.length + ' clientes', 'text-white')}
        ${kpi('Clientes a visitar', cuotas.length, enMora + ' con mora', 'text-sky-400')}
        ${kpi('Efectivo en caja', fmt(s.cajaDisponible), s.cajaAbierta ? 'Caja abierta' : 'Caja cerrada', 'text-emerald-400')}
        ${kpi('Prestado hoy', fmt(s.prestadoHoy), 'Desembolsos del día', 'text-white')}
      </div>
      <div class="${card} mb-4"><p class="text-sm font-semibold text-white mb-1">Pendientes que requieren tu decisión</p>
        ${pend('Promesas que vencen hoy', venceHoy.length, 'text-sky-400')}
        ${pend('Promesas vencidas sin cumplir', vencidas.length, 'text-amber-400')}
        ${pend('Cuotas de hoy con mora', enMora, 'text-rose-400')}
      </div>
      <div class="flex justify-between items-center mb-2"><p class="text-sm font-semibold text-white">Promesas de pago</p>
        <div class="flex gap-2"><button data-m="carta" class="${btn} bg-[#111C33] text-slate-200 border border-[#1E2D4A]">Carta de saldo</button>
        <button data-m="nueva" class="${btn} bg-blue-600 text-white">+ Nueva promesa</button></div></div>
      <div class="space-y-2">${lista}</div>`;
  }

  // ---------- NUEVA PROMESA ----------
  function nueva() {
    const opts = clientes().map((c) => `<option value="${esc(c.nombre)}" data-tel="${esc(c.tel)}">${esc(c.nombre)}</option>`).join('');
    root.innerHTML = `${back()}<div class="${card} space-y-3"><p class="text-base font-bold text-white">Nueva promesa de pago</p>
      <select id="mCli" class="${inp}">${opts}<option value="">Otro cliente…</option></select>
      <input id="mCliOtro" class="${inp}" placeholder="Nombre (si es otro cliente)">
      <input id="mTel" class="${inp}" placeholder="WhatsApp con lada, ej. 5255…">
      <div class="grid grid-cols-3 gap-2"><input id="mMonto" type="number" class="${inp}" placeholder="Monto"><input id="mFecha" type="date" value="${hoy()}" class="${inp}"><input id="mHora" type="time" value="12:00" class="${inp}"></div>
      <textarea id="mNota" class="${inp}" rows="2" placeholder="Concepto / acuerdo (ej. pago de cuota atrasada)"></textarea>
      <button data-m="guardar" class="${btn} w-full bg-blue-600 text-white py-3">Guardar promesa</button></div>`;
    const sel = root.querySelector('#mCli'), tel = root.querySelector('#mTel');
    const sync = () => { tel.value = sel.selectedOptions[0]?.dataset.tel || ''; }; sel.onchange = sync; sync();
  }
  function guardar() {
    const v = (id) => root.querySelector(id).value.trim();
    const cliente = v('#mCli') || v('#mCliOtro'), monto = parseFloat(v('#mMonto'));
    if (!cliente || !(monto > 0)) return U().showToast('Captura cliente y monto.', 'error');
    const p = { id: Date.now(), cliente, tel: v('#mTel'), monto, fecha: v('#mFecha'), hora: v('#mHora'), concepto: v('#mNota'), estado: 'Pendiente', firma: '', creada: ahora(), seg: [] };
    p.seg.push({ ts: ahora(), tipo: 'Registro', res: 'Promesa registrada', nota: p.concepto });
    P.push(p); save(); ver(p.id);
  }

  // ---------- DETALLE + LÍNEA DE SEGUIMIENTO ----------
  function ver(id) {
    const p = P.find((x) => x.id == id); if (!p) return home();
    const e = estado(p), sel = (arr, i) => `<select id="${i}" class="${inp}">${arr.map((a) => `<option>${a}</option>`).join('')}</select>`;
    const linea = p.seg.slice().reverse().map((s) => `<div class="relative pl-5 pb-3 border-l border-[#1E2D4A]"><span class="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-sky-500"></span>
      <p class="text-[11px] text-slate-500">${esc(s.ts)} · ${esc(s.tipo)}</p><p class="text-sm text-white font-medium">${esc(s.res)}</p>${s.nota ? `<p class="text-xs text-slate-400">${esc(s.nota)}</p>` : ''}</div>`).join('');
    root.innerHTML = `${back()}<div class="${card} mb-3"><div class="flex justify-between"><div><p class="text-lg font-bold text-white">${esc(p.cliente)}</p>
      <p class="text-xs text-slate-400">Promete ${fmt(p.monto)} el ${p.fecha} a las ${p.hora}</p><p class="text-xs text-slate-500">${esc(p.concepto)}</p></div>
      <span class="text-[10px] h-fit px-2 py-1 rounded-lg ${COLOR[e]}">${e}</span></div>
      <div class="grid grid-cols-2 gap-2 mt-3">
        <button data-m="firmar" data-id="${p.id}" class="${btn} bg-[#111C33] border border-[#1E2D4A] text-slate-200">${p.firma ? '✓ Firmada' : 'Firmar'}</button>
        <button data-m="wa" data-id="${p.id}" class="${btn} bg-emerald-600 text-white">Recordatorio WhatsApp</button>
        <button data-m="png" data-id="${p.id}" class="${btn} bg-[#111C33] border border-[#1E2D4A] text-slate-200">Descargar PNG</button>
        <button data-m="pdf" data-id="${p.id}" class="${btn} bg-[#111C33] border border-[#1E2D4A] text-slate-200">Descargar PDF</button></div></div>
      <div class="${card} mb-3 space-y-2"><p class="text-sm font-semibold text-white">Registrar seguimiento</p>
        <div class="grid grid-cols-2 gap-2">${sel(TIPOS, 'sTipo')}${sel(RES, 'sRes')}</div>
        <input id="sNota" class="${inp}" placeholder="Nota (opcional)">
        <button data-m="seg" data-id="${p.id}" class="${btn} w-full bg-blue-600 text-white py-2.5">Agregar a la línea de tiempo</button></div>
      <div class="${card}"><p class="text-sm font-semibold text-white mb-3">Línea de seguimiento</p>${linea}</div>`;
  }
  function seguimiento(id) {
    const p = P.find((x) => x.id == id), res = root.querySelector('#sRes').value;
    p.seg.push({ ts: ahora(), tipo: root.querySelector('#sTipo').value, res, nota: root.querySelector('#sNota').value.trim() });
    if (res === 'Pagó') p.estado = 'Cumplida'; if (res === 'Incumplió') p.estado = 'Incumplida';
    save(); ver(id);
  }

  // ---------- FIRMA DIGITAL ----------
  function firmar(id) {
    const p = P.find((x) => x.id == id);
    root.innerHTML = `${back(id)}<div class="${card} space-y-3"><p class="text-base font-bold text-white">Firma de ${esc(p.cliente)}</p>
      <p class="text-xs text-slate-400">Al firmar, el cliente confirma su compromiso de pagar ${fmt(p.monto)} el ${p.fecha} a las ${p.hora}.</p>
      <canvas id="pad" class="w-full h-48 bg-white rounded-xl touch-none"></canvas>
      <div class="grid grid-cols-2 gap-2"><button data-m="limpiar" class="${btn} bg-[#111C33] text-slate-200">Limpiar</button>
      <button data-m="okfirma" data-id="${id}" class="${btn} bg-blue-600 text-white">Confirmar firma</button></div></div>`;
    const c = root.querySelector('#pad'), r = c.getBoundingClientRect(); c.width = r.width * 2; c.height = r.height * 2;
    const x = c.getContext('2d'); x.scale(2, 2); x.lineWidth = 2.2; x.lineCap = 'round'; x.strokeStyle = '#0F172A';
    let on = false; const pt = (e) => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    c.onpointerdown = (e) => { on = true; x.beginPath(); x.moveTo(...pt(e)); };
    c.onpointermove = (e) => { if (on) { x.lineTo(...pt(e)); x.stroke(); } };
    c.onpointerup = c.onpointerleave = () => { on = false; };
  }

  // ---------- DOCUMENTOS PNG / PDF ----------
  function libs() {
    const load = (src) => new Promise((ok, ko) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); });
    return Promise.all([load('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'), load('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')]);
  }
  function docHTML(titulo, cuerpo, firma, folio) {
    return `<div style="width:600px;padding:40px;background:#fff;color:#0F172A;font-family:Inter,sans-serif">
      <div style="display:flex;justify-content:space-between;border-bottom:3px solid #D4AF37;padding-bottom:12px">
        <div><div style="font-size:22px;font-weight:800">JASM Microcréditos</div><div style="font-size:11px;color:#64748B">Confianza que impulsa</div></div>
        <div style="text-align:right;font-size:11px;color:#64748B">Folio ${folio}<br>${new Date().toLocaleDateString('es-MX')}</div></div>
      <div style="font-size:18px;font-weight:700;margin:24px 0 12px">${titulo}</div>
      <div style="font-size:13px;line-height:1.7">${cuerpo}</div>
      <div style="margin-top:36px;text-align:center">${firma ? `<img src="${firma}" style="height:80px">` : '<div style="height:80px"></div>'}
        <div style="border-top:1px solid #0F172A;width:260px;margin:0 auto;padding-top:6px;font-size:11px">Firma del cliente</div></div>
      <div style="margin-top:28px;font-size:9px;color:#94A3B8;text-align:center">Documento generado por el sistema JASM. Conserve este comprobante.</div></div>`;
  }
  async function exportar(html, nombre, tipo) {
    U().showToast('Generando documento…', 'info');
    try {
      await libs();
      const w = document.createElement('div'); w.style.cssText = 'position:fixed;left:-9999px;top:0'; w.innerHTML = html; document.body.appendChild(w);
      const cv = await html2canvas(w.firstElementChild, { scale: 2, backgroundColor: '#fff' }); w.remove();
      const img = cv.toDataURL('image/png');
      if (tipo === 'png') { const a = document.createElement('a'); a.href = img; a.download = nombre + '.png'; a.click(); }
      else { const pdf = new window.jspdf.jsPDF({ unit: 'pt', format: 'letter' }); const W = 612, H = cv.height * W / cv.width; pdf.addImage(img, 'PNG', 0, 0, W, H); pdf.save(nombre + '.pdf'); }
    } catch (e) { U().showToast('No se pudo generar el documento. Revisa tu conexión.', 'error'); }
  }
  function docPromesa(p) {
    return docHTML('Promesa de Pago', `Yo, <b>${esc(p.cliente)}</b>, me comprometo a pagar a JASM Microcréditos la cantidad de <b>${fmt(p.monto)}</b>
      el día <b>${p.fecha}</b> a las <b>${p.hora}</b>.<br>Concepto: ${esc(p.concepto || 'Pago de adeudo')}.<br><br>
      Reconozco este compromiso de manera libre y voluntaria. Su cumplimiento conserva mi historial como cliente puntual y mi acceso a futuras renovaciones.`, p.firma, 'PP-' + p.id);
  }

  // ---------- CARTA DE SALDO ----------
  function carta() {
    const opts = clientes().map((c) => `<option>${esc(c.nombre)}</option>`).join('');
    root.innerHTML = `${back()}<div class="${card} space-y-3"><p class="text-base font-bold text-white">Carta de saldo</p>
      <select id="cCli" class="${inp}">${opts}</select>
      <div class="grid grid-cols-2 gap-2"><input id="cSaldo" type="number" class="${inp}" placeholder="Saldo pendiente"><input id="cVenc" type="number" class="${inp}" placeholder="Monto vencido"></div>
      <input id="cFecha" type="date" value="${hoy()}" class="${inp}">
      <div class="grid grid-cols-2 gap-2"><button data-m="cpng" class="${btn} bg-[#111C33] border border-[#1E2D4A] text-slate-200">Descargar PNG</button>
      <button data-m="cpdf" class="${btn} bg-blue-600 text-white">Descargar PDF</button></div></div>`;
  }
  function docCarta() {
    const v = (id) => root.querySelector(id).value, cli = v('#cCli'), venc = parseFloat(v('#cVenc')) || 0;
    return { cli, html: docHTML('Carta de Saldo', `Estimado(a) <b>${esc(cli)}</b>:<br><br>Le informamos que, con fecha de corte <b>${v('#cFecha')}</b>, su saldo pendiente con
      JASM Microcréditos es de <b>${fmt(v('#cSaldo'))}</b>${venc ? `, del cual <b>${fmt(venc)}</b> se encuentra vencido` : ''}.<br><br>
      Le invitamos a regularizar su cuenta a la brevedad para conservar su historial positivo y su acceso a nuevos créditos. Para cualquier aclaración o convenio de pago, comuníquese con su asesor.`, '', 'CS-' + Date.now().toString().slice(-6)) };
  }

  // ---------- NAVEGACIÓN ----------
  const back = (id) => `<button data-m="${id ? 'ver' : 'home'}" ${id ? `data-id="${id}"` : ''} class="text-xs text-sky-400 mb-3">← Volver</button>`;
  function abrir() { root.parentElement.classList.remove('hidden'); home(); U().refreshIcons?.(); }
  function cerrar() { root.parentElement.classList.add('hidden'); }

  function onClick(e) {
    const b = e.target.closest('[data-m]'); if (!b) return;
    const id = b.dataset.id, p = P.find((x) => x.id == id), m = b.dataset.m;
    if (m === 'home') home(); else if (m === 'cerrar') cerrar(); else if (m === 'nueva') nueva(); else if (m === 'guardar') guardar();
    else if (m === 'ver') ver(id); else if (m === 'seg') seguimiento(id); else if (m === 'firmar') firmar(id); else if (m === 'carta') carta();
    else if (m === 'limpiar') { const c = root.querySelector('#pad'); c.getContext('2d').clearRect(0, 0, c.width, c.height); }
    else if (m === 'okfirma') { p.firma = root.querySelector('#pad').toDataURL('image/png'); p.seg.push({ ts: ahora(), tipo: 'Firma', res: 'Cliente firmó la promesa', nota: '' }); save(); ver(id); }
    else if (m === 'png' || m === 'pdf') exportar(docPromesa(p), `Promesa_${p.cliente}_${p.fecha}`, m);
    else if (m === 'cpng' || m === 'cpdf') { const d = docCarta(); exportar(d.html, `Carta_Saldo_${d.cli}`, m.slice(1)); }
    else if (m === 'wa') {
      const msg = `Hola ${p.cliente}, le recordamos su compromiso de pago con JASM Microcréditos por ${fmt(p.monto)} el ${p.fecha} a las ${p.hora}. Cumplirlo mantiene su historial puntual y su acceso a renovaciones. ¡Gracias!`;
      window.open(`https://wa.me/${(p.tel || '').replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`, '_blank');
      p.seg.push({ ts: ahora(), tipo: 'Mensaje', res: 'Recordatorio enviado por WhatsApp', nota: '' }); save(); ver(id);
    }
  }

  function init() {
    const wrap = document.createElement('div');
    wrap.className = 'fixed inset-0 z-40 bg-[#060B16] overflow-y-auto';
    wrap.innerHTML = '<div id="midiaRoot" class="max-w-3xl mx-auto p-4 sm:p-6 pb-16"></div>';
    document.body.appendChild(wrap); root = wrap.firstElementChild; wrap.addEventListener('click', onClick);
    const nav = document.getElementById('nav-dashboard');
    if (nav) { const b = document.createElement('button'); b.type = 'button'; b.className = 'nav-btn flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium text-amber-300 border border-amber-400/25 whitespace-nowrap'; b.textContent = '☀ Mi Día'; b.onclick = abrir; nav.parentElement.insertBefore(b, nav); }
    abrir();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return { abrir, cerrar };
})();
