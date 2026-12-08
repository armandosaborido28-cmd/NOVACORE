const JasmDB = {
  STORAGE_KEY: 'JASM_FINTECH_STATE_V1',
  getDefaultState() {
    return {
      userRole: 'Director', cajaAbierta: true, cajaOverrideMode: 'auto',
      saldoInicialCaja: 5000, capitalActivo: 612450, interesesCobrados: 148900,
      cajaDisponible: 7520, moraTotal: 12180, metaHoy: 9500, cobradoHoy: 7520,
      capitalCobradoHoy: 6016, interesCobradoHoy: 1504, prestadoHoy: 5000,
      interesGeneradoHoy: 1000, gastosHoy: 0, cobranzaFilter: 'todas',
      pagosReportadosHoy: [
        { id: 101, hora: '09:15 AM', cliente: 'Valeria Gómez', cobrador: 'Luis Mendoza', capital: 2560, interes: 640, total: 3200, tel: '55 4433 2211', direccion: 'Calle Juárez #12, Col. Centro', aval: 'Martha Gómez', montoCredito: 18000, saldoRestante: 6400, score: '920 pts (Verde)' },
        { id: 102, hora: '10:42 AM', cliente: 'María González López', cobrador: 'Carlos Ruiz', capital: 1920, interes: 480, total: 2400, tel: '55 9876 5432', direccion: 'Av. Reforma #88, Norte', aval: 'Pedro López', montoCredito: 10000, saldoRestante: 4800, score: '890 pts (Verde)' },
        { id: 103, hora: '12:18 PM', cliente: 'Sofía Peralta', cobrador: 'Luis Mendoza', capital: 1536, interes: 384, total: 1920, tel: '55 1122 3344', direccion: 'Privada del Sol #4, Sur', aval: 'Elena Peralta', montoCredito: 25000, saldoRestante: 13080, score: '840 pts (Verde)' }
      ],
      gastosAutorizados: [
        { id: 201, hora: 'Ayer · 04:10 PM', tipo: 'Gasto Operativo', concepto: 'Gasolina ruta centro', responsable: 'Luis Mendoza', autorizo: 'Director (Admin)', monto: 350 }
      ],
      historialCortes: [
        { fecha: 'Ayer · 10:00 PM', tipo: 'Automático (10:00 PM)', responsable: 'Sistema JASM', cobrado: 8400, saldoCierre: 5000 },
        { fecha: 'Antier · 10:00 PM', tipo: 'Automático (10:00 PM)', responsable: 'Sistema JASM', cobrado: 7950, saldoCierre: 6200 }
      ],
      cuotasHoy: [
        { id: 1, cliente: 'Rosa Linares', tel: '525512345678', cuota: 2700, mora: 240, frecuencia: 'Semanal', pagado: false, atraso: '18 días' },
        { id: 2, cliente: 'Marcos Tovar', tel: '525587654321', cuota: 1700, mora: 150, frecuencia: 'Semanal', pagado: false, atraso: '9 días' },
        { id: 3, cliente: 'Sofía Peralta', tel: '525511223344', cuota: 1920, mora: 0, frecuencia: 'Quincenal', pagado: true, atraso: 'Cobrado' },
        { id: 4, cliente: 'Eduardo Castillo', tel: '525599887766', cuota: 2100, mora: 200, frecuencia: 'Semanal', pagado: false, atraso: '22 días' },
        { id: 5, cliente: 'Valeria Gómez', tel: '525544332211', cuota: 3200, mora: 0, frecuencia: 'Semanal', pagado: true, atraso: 'Cobrado' }
      ],
      clientes: [
        { nombre: 'María González López', monto: 10000, saldo: 4800, frecuencia: 'Semanal', avance: 52, score: 890, scoreColor: 'Verde' },
        { nombre: 'Sofía Peralta', monto: 25000, saldo: 13080, frecuencia: 'Quincenal', avance: 48, score: 840, scoreColor: 'Verde' },
        { nombre: 'Rosa Linares', monto: 15000, saldo: 8820, frecuencia: 'Semanal', avance: 45, score: 520, scoreColor: 'Naranja' },
        { nombre: 'Carlos Mendoza Ruiz', monto: 30000, saldo: 9000, frecuencia: 'Mensual', avance: 70, score: 730, scoreColor: 'Amarillo' },
        { nombre: 'Eduardo Castillo', monto: 12000, saldo: 6900, frecuencia: 'Semanal', avance: 42, score: 340, scoreColor: 'Rojo' },
        { nombre: 'Valeria Gómez', monto: 18000, saldo: 6400, frecuencia: 'Semanal', avance: 65, score: 920, scoreColor: 'Verde' }
      ],
      movimientosCaja: [
        { hora: '09:15 AM', concepto: 'Cobro reportado: Valeria Gómez (Cobrador: Luis Mendoza)', tipo: 'Ingreso', monto: 3200 },
        { hora: '10:42 AM', concepto: 'Cobro reportado: María González López (Cobrador: Carlos Ruiz)', tipo: 'Ingreso', monto: 2400 },
        { hora: '11:30 AM', concepto: 'Préstamo otorgado: Ana Torres (Genera $1,000 de interés)', tipo: 'Egreso', monto: 5000 },
        { hora: '12:18 PM', concepto: 'Cobro reportado: Sofía Peralta (Cobrador: Luis Mendoza)', tipo: 'Ingreso', monto: 1920 }
      ]
    };
  },
  state: null,
  load() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      this.state = saved ? Object.assign(this.getDefaultState(), JSON.parse(saved)) : this.getDefaultState();
    } catch (e) { this.state = this.getDefaultState(); }
    return this.state;
  },
  save() { try { localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state)); } catch (e) {} },
  reset() { localStorage.removeItem(this.STORAGE_KEY); this.state = this.getDefaultState(); this.save(); }
};