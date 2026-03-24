// Charts.js - Chart.js configurations for AirGuard AI

let pm25Chart, aqiChart, hourlyChart, dailyChart;

// Initialize dashboard charts
function initCharts(data = {}) {
    // PM2.5 Trend Chart
    const pm25Ctx = document.getElementById('pm25Chart');
    if (pm25Ctx) {
        pm25Chart = new Chart(pm25Ctx, {
            type: 'line',
            data: {
                labels: ['Now', '1h', '2h', '3h', '4h', '5h', '6h'],
                datasets: [{
                    label: 'PM2.5 (μg/m³)',
                    data: [data.pm25 || 25, 28, 32, 29, 35, 30, 27],
                    borderColor: 'rgb(59, 130, 246)',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#3b82f6',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#e2e8f0' }
                    }
                },
                scales: {
                    x: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#94a3b8' } },
                    y: { 
                        grid: { color: 'rgba(255,255,255,0.05)' }, 
                        ticks: { color: '#94a3b8' },
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // AQI Chart
    const aqiCtx = document.getElementById('aqiChart');
    if (aqiCtx) {
        aqiChart = new Chart(aqiCtx, {
            type: 'doughnut',
            data: {
                labels: ['Good', 'Moderate', 'Unhealthy', 'Hazardous'],
                datasets: [{
                    data: [20, 30, 40, 10],
                    backgroundColor: ['#10b981', '#f59e0b', '#f97316', '#ef4444'],
                    borderColor: '#1e293b',
                    borderWidth: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#e2e8f0', padding: 20 }
                    }
                }
            }
        });
    }
}

// Initialize prediction charts
function initPredictionCharts() {
    // Hourly forecast
    const hourlyCtx = document.getElementById('hourlyChart');
    if (hourlyCtx) {
        hourlyChart = new Chart(hourlyCtx, {
            type: 'line',
            data: {
                labels: ['12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM'],
                datasets: [{
                    label: 'AQI Forecast',
                    data: [85, 92, 105, 118, 132, 145, 138, 125],
                    borderColor: 'rgb(168, 85, 247)',
                    backgroundColor: 'rgba(168, 85, 247, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#a855f7'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { color: '#94a3b8' }
                    }
                }
            }
        });
    }

    // Daily forecast
    const dailyCtx = document.getElementById('dailyChart');
    if (dailyCtx) {
        dailyChart = new Chart(dailyCtx, {
            type: 'bar',
            data: {
                labels: ['Today', 'Tomorrow', 'Day 3'],
                datasets: [{
                    label: 'Max AQI',
                    data: [95, 142, 128],
                    backgroundColor: [
                        'rgba(34, 197, 94, 0.8)',
                        'rgba(245, 158, 11, 0.8)',
                        'rgba(239, 68, 68, 0.8)'
                    ],
                    borderRadius: 12,
                    borderSkipped: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255,255,255,0.05)' },
                        ticks: { color: '#94a3b8' }
                    }
                }
            }
        });
    }
}

// Update charts with real data
function updateCharts(data) {
    if (pm25Chart) {
        pm25Chart.data.datasets[0].data = [data.pm25 || 25, 28, 32, 29, 35, 30, 27];
        pm25Chart.update('none');
    }
    if (aqiChart) {
        // Update based on data
        aqiChart.data.datasets[0].data = calculateAQIHealthDist(data.aqi || 85);
        aqiChart.update();
    }
}

function calculateAQIHealthDist(aqi) {
    if (aqi < 50) return [80, 15, 5, 0];
    if (aqi < 100) return [40, 40, 15, 5];
    if (aqi < 150) return [10, 30, 40, 20];
    return [5, 10, 30, 55];
}

