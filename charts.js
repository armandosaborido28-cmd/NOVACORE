const JasmCharts = {
  flowChart: null, portfolioChart: null,
  init() {
    const flowCanvas = document.getElementById('cashflowChart');
    const portCanvas = document.getElementById('portfolioChart');
    if (!flowCanvas || !portCanvas || typeof Chart === 'undefined') return;
    if (this.flowChart) this.flowChart.destroy();
    if (this.portfolioChart) this.portfolioChart.destroy();
    const s = JasmDB.state, hoy = JasmCalc.hoyLocal();
    const dia = 86400000, base = new Date(hoy + 'T00:00:00Z');
    const cobrado = [0,0,0,0], prestado = [0,0,0,0];
    const semana = f => { const d = Math.floor((base - new Date(f + 'T00:00:00Z')) / dia); return d >= 0 && d < 28 ? 3 - Math.floor(d/7) : -1; };
    s.pagos.forEach(p => { const k = semana(p.fecha); if (k >= 0) cobrado[k] += p.monto; });
    s.prestamos.forEach(p => { const k = semana(p.fechaInicio); if (k >= 0) prestado[k] += p.capital; });
    this.flowChart = new Chart(flowCanvas.getContext('2d'), { type:'bar',
      data:{ labels:['Hace 3 sem','Hace 2 sem','Sem pasada','Esta sem'], datasets:[
        { label:'Cobrado', data:cobrado, backgroundColor:'#10B981', borderRadius:8, barPercentage:0.55 },
        { label:'Prestado', data:prestado, backgroundColor:'#2563EB', borderRadius:8, barPercentage:0.55 }]},
      options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}},
        scales:{ x:{grid:{display:false},ticks:{color:'#94A3B8',font:{size:11}}}, y:{grid:{color:'rgba(148,163,184,0.08)'},ticks:{color:'#94A3B8',font:{size:11},callback:v=>'$'+(v/1000)+'k'}} } } });
    let corriente=0, porVencer=0, mora=0;
    s.prestamos.filter(p=>p.fechaInicio<=hoy).forEach(p=>{ const e=JasmCalc.estado(p,s.pagos,hoy); mora+=e.atrasado; porVencer+=Math.max(0,e.cobrarHoy-e.atrasado); corriente+=Math.max(0,e.saldo-e.cobrarHoy); });
    const total = corriente+porVencer+mora;
    this.portfolioChart = new Chart(portCanvas.getContext('2d'), { type:'doughnut',
      data:{ labels:['Al corriente','Por vencer','En mora'], datasets:[{ data: total ? [corriente,porVencer,mora] : [1,0,0], backgroundColor:['#10B981','#38BDF8','#F43F5E'], borderWidth:0 }]},
      options:{ responsive:true, maintainAspectRatio:false, cutout:'76%', plugins:{legend:{display:false}} } });
  }
};
