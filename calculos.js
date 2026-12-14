// calculos.js - una sola fuente para todas las cuentas de Nova Core
const JasmCalc = (() => {
  const DIA = 86400000;
  const fecha = s => new Date(s + 'T00:00:00Z');
  const cent = n => Math.round(n * 100);          // se calcula en centavos
  const suma = (lista, f) => lista.reduce((t, x) => t + f(x), 0);
  const hoyLocal = () => {
    const d = new Date();
    return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };

  function crearPrestamo({ id, clienteId, capital, fechaInicio, plazoDias = 20, tasa = 0.20, cobraDomingo = true }) {
    if (!(capital > 0) || !Number.isInteger(plazoDias) || plazoDias < 1 || isNaN(fecha(fechaInicio)))
      throw new Error('Datos del préstamo incompletos o inválidos');
    const total = Math.round(cent(capital) * (1 + tasa));
    const base = Math.floor(total / plazoDias / 100) * 100;   // pesos cerrados
    const cuotas = [];
    let d = fecha(fechaInicio);
    while (cuotas.length < plazoDias) {
      d = new Date(+d + DIA);
      if (!cobraDomingo && d.getUTCDay() === 0) continue;
      const num = cuotas.length + 1;
      const monto = num === plazoDias ? total - base * (plazoDias - 1) : base;  // la última ajusta
      cuotas.push({ num, fecha: d.toISOString().slice(0, 10), monto: monto / 100 });
    }
    return { id, clienteId, capital, total: total / 100, fechaInicio,
             fechaVencimiento: cuotas[cuotas.length - 1].fecha, cuotas };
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
    return { crearPrestamo, estado, resumen, accionPorMora, hoyLocal };
      capitalActivo: total(x => x.p.capital - x.capitalCobrado),
      porCobrar: total(x => x.saldo),
      moraTotal: total(x => x.atrasado),
      pendienteHoy: total(x => x.cobrarHoy),
      cobradoHoy: suma(pagos.filter(x => x.fecha === hoy), x => cent(x.monto)) / 100,
      interesesCobrados: total(x => x.interesCobrado)
    };
  }

  return { crearPrestamo, estado, resumen, accionPorMora };
})();
if (typeof module !== 'undefined') module.exports = JasmCalc;
