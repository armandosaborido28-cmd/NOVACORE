// Visor de errores: si algo falla, lo muestra en pantalla (útil en el celular). Si todo va bien, no se ve.
(() => {
  if (typeof window === 'undefined') return;
  const mostrar = (txt) => {
    let b = document.getElementById('nc-errores');
    if (!b) {
      b = document.createElement('div'); b.id = 'nc-errores';
      b.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;max-height:45vh;overflow:auto;background:#7f1d1d;color:#fff;font:12px/1.4 monospace;padding:10px;border-radius:10px;white-space:pre-wrap';
      (document.body || document.documentElement).appendChild(b);
    }
    b.textContent += txt + '\n';
  };
  window.addEventListener('error', e => {
    if (e.target && e.target !== window && (e.target.src || e.target.href)) mostrar('No se pudo cargar: ' + (e.target.src || e.target.href));
    else mostrar('Error: ' + e.message + ' (' + String(e.filename || '').split('/').pop() + ':' + e.lineno + ')');
  }, true);
  window.addEventListener('unhandledrejection', e => mostrar('Error: ' + ((e.reason && e.reason.message) || e.reason)));
})();

// calculos.js - una sola fuente para todas las cuentas de Nova Core (compatible con la versión anterior)
const JasmCalc = (() => {
  const DIA = 86400000;
  const PASO = { diario: 1, semanal: 7, quincenal: 15, mensual: 30 };
  const fecha = s => new Date(s + 'T00:00:00Z');
  const iso = d => d.toISOString().slice(0, 10);
  const cent = n => Math.round(n * 100);          // se calcula en centavos
  const suma = (lista, f) => lista.reduce((t, x) => t + f(x), 0);
  const hoyLocal = () => {
    const d = new Date();
    return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };

  // Fechas de cobro. Diario: cuenta solo días de cobro. Otras modalidades: salta los días sin cobro.
  function fechasDeCobro(inicio, n, modalidad, sinCobro) {
    const sin = sinCobro.length < 7 ? sinCobro : [];
    const ini = fecha(inicio), out = [];
    if (modalidad === 'diario') {
      let d = ini;
      while (out.length < n) { d = new Date(+d + DIA); if (!sin.includes(d.getUTCDay())) out.push(iso(d)); }
      return out;
    }
    for (let k = 1; k <= n; k++) {
      let d = modalidad === 'mensual'
        ? new Date(Date.UTC(ini.getUTCFullYear(), ini.getUTCMonth() + k, ini.getUTCDate()))
        : new Date(+ini + k * PASO[modalidad] * DIA);
      while (sin.includes(d.getUTCDay())) d = new Date(+d + DIA);
      out.push(iso(d));
    }
    return out;
  }

  // plazoDias = número de cuotas (días de cobro si es diario).
  // tipoInteres 'plano': tasa = % sobre el capital por todo el ciclo (0.20 = 20%).
  // tipoInteres 'saldo': tasa = % mensual sobre saldo insoluto, prorrateada por los días entre cuotas.
  // Días sin cobro: diasSinCobro [0..6] (0 = domingo). Si no se manda, cobraDomingo=false => solo domingo.
  function crearPrestamo({ id, clienteId, capital, fechaInicio, plazoDias = 20, tasa = 0.20, cobraDomingo = false,
                           diasSinCobro, modalidad = 'diario', tipoInteres = 'plano' }) {
    if (!(capital > 0) || !Number.isInteger(plazoDias) || plazoDias < 1 || isNaN(fecha(fechaInicio)) ||
        !PASO[modalidad] || !['plano', 'saldo'].includes(tipoInteres))
      throw new Error('Datos del préstamo incompletos o inválidos');
    const sin = Array.isArray(diasSinCobro) ? diasSinCobro : (cobraDomingo ? [] : [0]);
    const fechas = fechasDeCobro(fechaInicio, plazoDias, modalidad, sin);
    const P = cent(capital), n = plazoDias;
    let montos;
    if (tipoInteres === 'plano') {
      const total = Math.round(P * (1 + tasa)), base = Math.floor(total / n / 100) * 100;   // pesos cerrados
      montos = fechas.map((_, k) => k === n - 1 ? total - base * (n - 1) : base);            // la última ajusta
    } else {
      const i = tasa * PASO[modalidad] / 30;
      const pmt = i > 0 ? P * i / (1 - Math.pow(1 + i, -n)) : P / n;
      const base = Math.max(100, Math.round(pmt / 100) * 100);
      let saldo = P; montos = [];
      for (let k = 1; k <= n; k++) {
        const int = Math.round(saldo * i), m = k === n ? saldo + int : Math.min(base, saldo + int);
        montos.push(m); saldo = saldo + int - m;
      }
    }
    const total = suma(montos, x => x);
    const cuotas = fechas.map((f, k) => ({ num: k + 1, fecha: f, monto: montos[k] / 100 }));
    return { id, clienteId, capital, total: total / 100, fechaInicio, fechaVencimiento: fechas[n - 1],
             modalidad, tipoInteres, diasSinCobro: sin, tasa, cuotas };
  }

  function accionPorMora(dias) {
    if (dias === 0) return 'Al corriente';
    if (dias <= 3) return 'Llamada o mensaje hoy';
    if (dias <= 7) return 'Visita y promesa de pago con fecha';
    if (dias <= 15) return 'Visita y aviso al aval';
    return 'Revisión formal, sin renovación';
  }

  function estado(p, pagos, hoy = hoyLocal()) {
    const mios = pagos.filter(x => x.prestamoId === p.id && x.fecha <= hoy);
    const pagado = suma(mios, x => cent(x.monto));
    const total = cent(p.total);
    const debidoHasta = f => suma(p.cuotas.filter(q => f(q.fecha)), q => cent(q.monto));
    const atrasado = Math.max(0, debidoHasta(f => f < hoy) - pagado);  // la cuota de hoy aún no es mora

    let acumulado = 0, diasAtraso = 0, tuvoAtraso = false;
    for (const q of p.cuotas) {
      acumulado += cent(q.monto);
      if (q.fecha >= hoy) break;
      if (!diasAtraso && acumulado > pagado) diasAtraso = (fecha(hoy) - fecha(q.fecha)) / DIA;
      if (suma(mios.filter(x => x.fecha <= q.fecha), x => cent(x.monto)) < acumulado) tuvoAtraso = true;
    }

    const aplicado = Math.min(pagado, total);
    const interes = Math.round(aplicado * (total - cent(p.capital)) / total);  // reparto proporcional
    const saldo = total - aplicado;
    return {
      pagado: pagado / 100, saldo: saldo / 100, atrasado: atrasado / 100, diasAtraso,
      cobrarHoy: Math.max(0, debidoHasta(f => f <= hoy) - pagado) / 100,
      interesCobrado: interes / 100, capitalCobrado: (aplicado - interes) / 100,
      accion: accionPorMora(diasAtraso),
      renovacion: tuvoAtraso ? 'Requiere revisión' : saldo === 0 ? 'Puede renovar' : 'Aún no liquida'
    };
  }

  function resumen(prestamos, pagos, hoy = hoyLocal()) {
    const e = prestamos.filter(p => p.fechaInicio <= hoy).map(p => ({ p, ...estado(p, pagos, hoy) }));
    const total = f => suma(e, x => cent(f(x))) / 100;
    return {
      capitalActivo: total(x => x.p.capital - x.capitalCobrado),
      porCobrar: total(x => x.saldo),
      moraTotal: total(x => x.atrasado),
      pendienteHoy: total(x => x.cobrarHoy),
      cobradoHoy: suma(pagos.filter(x => x.fecha === hoy), x => cent(x.monto)) / 100,
      interesesCobrados: total(x => x.interesCobrado)
    };
  }

  // Score por puntos (500 a 850), calculado solo con los pagos reales:
  // +10 por cuota a tiempo; atraso 1-3 días -8, 4-7 días -15, 8+ días -25; cada ciclo entre -100 y +60;
  // +30 al liquidar un ciclo sin atrasos. Niveles: A >= 620, B >= 520, C < 520, N = sin historial.
  function calificar(clienteId, prestamos, pagos, hoy = hoyLocal()) {
    const ciclos = []; let total = 0;
    for (const p of prestamos.filter(x => x.clienteId === clienteId && x.fechaInicio <= hoy)) {
      const mios = pagos.filter(x => x.prestamoId === p.id && x.fecha <= hoy).sort((a, b) => a.fecha < b.fecha ? -1 : 1);
      let acum = 0, raw = 0, puntuales = 0, atrasos = 0;
      for (const q of p.cuotas) {
        acum += cent(q.monto);
        if (q.fecha > hoy) break;
        let cum = 0, cubierta = null;                       // fecha en que lo pagado cubrió esta cuota
        for (const x of mios) { cum += cent(x.monto); if (cum >= acum) { cubierta = x.fecha; break; } }
        let d;
        if (cubierta) d = Math.max(0, (fecha(cubierta) - fecha(q.fecha)) / DIA);
        else if (q.fecha < hoy) d = (fecha(hoy) - fecha(q.fecha)) / DIA;
        else continue;                                       // vence hoy y aún no paga
        const pt = d === 0 ? 10 : d <= 3 ? -8 : d <= 7 ? -15 : -25;
        raw += pt; if (pt > 0) puntuales++; else atrasos++;
      }
      if (!puntuales && !atrasos) continue;
      const pts = Math.max(-100, Math.min(60, raw));
      const bono = atrasos === 0 && estado(p, pagos, hoy).saldo === 0 ? 30 : 0;
      ciclos.push({ prestamoId: p.id, puntuales, atrasos, pts, bono }); total += pts + bono;
    }
    const pts = Math.max(300, Math.min(850, 500 + total));
    return { pts, ciclos, nivel: !ciclos.length ? 'N' : pts >= 620 ? 'A' : pts >= 520 ? 'B' : 'C' };
  }

  // Monto máximo, plazo sugerido y riesgo según el score. Un cliente nuevo nunca pasa de nivel B:
  // el nivel A se gana pagando. "verificado" = aval o visita comprobados.
  function politica(cal, { verificado = false, limA = 2000, limB = 1500, limC = 1000, plazoPrimer = 15, plazoLimpio = 20 } = {}) {
    const nuevo = cal.nivel === 'N';
    const nivel = nuevo ? (verificado ? 'B' : 'C') : cal.nivel;
    const limpios = cal.ciclos.filter(c => c.bono > 0).length;
    return {
      nivel, nuevo, pts: cal.pts, montoMax: { A: limA, B: limB, C: limC }[nivel],
      plazo: limpios >= 1 && nivel !== 'C' ? plazoLimpio : plazoPrimer,
      bloquear: !nuevo && nivel === 'C' && cal.pts < 450,
      riesgo: nivel === 'A' ? 'bajo' : nivel === 'B' ? 'medio' : 'alto'
    };
  }

  return { crearPrestamo, estado, resumen, accionPorMora, calificar, politica, hoyLocal };
})();
if (typeof module !== 'undefined') module.exports = JasmCalc;

