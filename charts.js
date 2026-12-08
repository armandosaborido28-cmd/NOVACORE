const JasmCharts = {
  flowChart: null, portfolioChart: null,
  init() {
    const flowCanvas = document.getElementById('cashflowChart');
    const portCanvas = document.getElementById('portfolioChart');
    if (!flowCanvas || !portCanvas || typeof Chart === 'undefined') return;
    if (this.flowChart) this.flowChart.destroy();
    if (this.portfolioChart) this.portfolioChart.destroy();
    this.flowChart = new Chart(flowCanvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
        datasets: [
          { label: 'Cobrado', data: [42500, 48900, 46200, 54800], backgroundColor: '#10B981', borderRadius: 8, barPercentage: 0.55 },
          { label: 'Prestado', data: [35000, 41000, 38500, 44000], backgroundColor: '#2563EB', borderRadius: 8, barPercentage: 0.55 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94A3B8', font: { size: 11 } } },
          y: { grid: { color: 'rgba(148, 163, 184, 0.08)' }, ticks: { color: '#94A3B8', font: { size: 11 }, callback: v => '$' + (v / 1000) + 'k' } }
        }
      }
    });
    this.portfolioChart = new Chart(portCanvas.getContext('2d'), {
      type: 'doughnut',
      data: { labels: ['Al corriente', 'Por vencer', 'En mora'], datasets: [{ data: [81.2, 11.2, 7.6], backgroundColor: ['#10B981', '#38BDF8', '#F43F5E'], borderWidth: 0 }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: '76%', plugins: { legend: { display: false } } }
    });
  }
};