/**
 * Ocean Insight - Dashboard Analytics Script
 * Smart India Hackathon Prototype
 * Connected to Node.js / Express / MySQL Backend APIs
 */

let chartInstances = {};
let currentLoadedObservations = [];

document.addEventListener('DOMContentLoaded', async () => {
    initDashboardCharts();
    await loadDashboardTelemetry();
});

// Helper to get active dashboard filter values
function getActiveDashboardFilters() {
    const regionEl = document.getElementById('regionSelect');
    const timeRangeEl = document.getElementById('timeRangeSelect');
    const paramEl = document.getElementById('paramSelect');
    const searchEl = document.getElementById('tableSearchInput');

    return {
        region: regionEl ? regionEl.value : 'all',
        timeRange: timeRangeEl ? timeRangeEl.value : '30d',
        param: paramEl ? paramEl.value : 'all',
        search: searchEl ? searchEl.value.trim() : ''
    };
}

// Load KPI Metrics & Observations from Backend
async function loadDashboardTelemetry() {
    const filters = getActiveDashboardFilters();
    await Promise.all([
        updateDashboardKPIs(filters),
        renderObservationsTable(filters),
        updateDashboardCharts(filters)
    ]);
}

// Update Top Stat KPI Cards with Live Backend Measurements
async function updateDashboardKPIs(filters = {}) {
    const kpiTemp = document.getElementById('kpi-temp');
    const kpiSalinity = document.getElementById('kpi-salinity');
    const kpiStations = document.getElementById('kpi-stations');
    const kpiSpecies = document.getElementById('kpi-species');
    const kpiSamples = document.getElementById('kpi-samples');

    try {
        if (window.OceanApi) {
            const { summary } = await window.OceanApi.getOceanSummary(filters);
            if (summary) {
                if (kpiTemp && summary.avg_temp !== undefined) kpiTemp.innerText = `${parseFloat(summary.avg_temp).toFixed(1)} °C`;
                if (kpiSalinity && (summary.avg_salinity !== undefined || summary.salinity !== undefined)) {
                    const sal = summary.avg_salinity || summary.salinity;
                    kpiSalinity.innerText = `${parseFloat(sal).toFixed(1)} PSU`;
                }
                if (kpiStations && summary.total_stations !== undefined) {
                    kpiStations.innerText = summary.total_stations;
                }
                if (kpiSpecies && summary.total_species_records !== undefined) {
                    kpiSpecies.innerText = summary.total_species_records;
                }
            }
        }
    } catch (e) {
        console.warn('[Dashboard KPI] Notice:', e.message);
    }
}

// Render Observations Table from /api/ocean?region=...&search=...
async function renderObservationsTable(filters = {}) {
    const tableBody = document.getElementById('tableBody');
    if (!tableBody) return;

    tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 25px; color: var(--ocean-cyan);"><span class="radar-dot" style="display:inline-block; margin-right:8px;"></span> Querying telemetry from backend...</td></tr>`;

    if (window.OceanApi) {
        const { data: observations, source } = await window.OceanApi.getOceanData(filters);
        currentLoadedObservations = observations || [];
        console.log(`[Dashboard Engine] Rendered ${currentLoadedObservations.length} observations from source: ${source} (filters: ${JSON.stringify(filters)})`);
        renderObservationsRows(currentLoadedObservations);
    }
}

function renderObservationsRows(observations) {
    const tableBody = document.getElementById('tableBody');
    if (!tableBody) return;

    if (!observations || observations.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding: 25px; color: var(--text-muted);">No station observations matching selected filters.</td></tr>`;
        return;
    }

    tableBody.innerHTML = observations.map(obs => {
        const id = obs.station_id || obs.id;
        const name = obs.station_name || obs.name;
        const region = obs.region || 'Indian Ocean';
        const coords = (obs.latitude && obs.longitude) 
            ? `${parseFloat(obs.latitude).toFixed(3)}° N, ${parseFloat(obs.longitude).toFixed(3)}° E` 
            : (obs.coords || '15.000° N, 75.000° E');
        const temp = (obs.temperature !== undefined && !isNaN(parseFloat(obs.temperature))) 
            ? `${parseFloat(obs.temperature).toFixed(1)} °C` 
            : (obs.temp || '27.4 °C');
        const salinity = (obs.salinity !== undefined && !isNaN(parseFloat(obs.salinity))) 
            ? `${parseFloat(obs.salinity).toFixed(1)} PSU` 
            : (obs.salinity || '34.8 PSU');
        const species = obs.species_count !== undefined ? obs.species_count : (obs.species || 40);
        const status = obs.status || 'Active';

        return `
            <tr>
                <td><strong>${id}</strong></td>
                <td>${name}</td>
                <td><span class="badge" style="font-size: 0.75rem;">${region}</span></td>
                <td style="font-family: monospace; font-size: 0.85rem;">${coords}</td>
                <td style="color: var(--ocean-cyan); font-weight: 600;">${temp}</td>
                <td>${salinity}</td>
                <td><strong>${species}</strong> species</td>
                <td><span class="stat-trend up">${status}</span></td>
            </tr>
        `;
    }).join('');
}

// Live Search Filter for Observation Table via backend API
let searchTimeout;
function filterObservationTable() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(async () => {
        const filters = getActiveDashboardFilters();
        await renderObservationsTable(filters);
    }, 250);
}

// Apply Filter Interactions by calling backend
async function applyDashboardFilters() {
    const filters = getActiveDashboardFilters();
    console.log('[Dashboard Filters Applied] Sending request with:', filters);
    await Promise.all([
        updateDashboardKPIs(filters),
        renderObservationsTable(filters),
        updateDashboardCharts(filters)
    ]);
}

// Update charts using backend trends endpoint
async function updateDashboardCharts(filters = {}) {
    try {
        if (window.OceanApi && chartInstances.tempSalinity) {
            const trendRes = await window.OceanApi.getOceanTrends(filters);
            if (trendRes && trendRes.trends) {
                chartInstances.tempSalinity.data.labels = trendRes.trends.labels;
                chartInstances.tempSalinity.data.datasets[0].data = trendRes.trends.temp;
                chartInstances.tempSalinity.data.datasets[1].data = trendRes.trends.salinity;
                chartInstances.tempSalinity.update();
            }
        }
    } catch (e) {
        console.warn('[Dashboard Charts] Notice:', e.message);
    }
}

// Initialize Chart.js Data Visualizations
function initDashboardCharts() {
    const chartDefaults = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: { color: '#D1E3ED', font: { family: 'Inter', size: 12 } }
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(255, 255, 255, 0.06)' },
                ticks: { color: '#8AA4B5' }
            },
            y: {
                grid: { color: 'rgba(255, 255, 255, 0.06)' },
                ticks: { color: '#8AA4B5' }
            }
        }
    };

    // 1. Temperature & Salinity Line Chart
    const ctx1 = document.getElementById('tempSalinityChart');
    if (ctx1) {
        chartInstances.tempSalinity = new Chart(ctx1, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
                datasets: [
                    {
                        label: 'Temperature (°C)',
                        data: [26.2, 26.8, 27.5, 28.6, 29.1, 28.4, 27.8, 27.4],
                        borderColor: '#00B4D8',
                        backgroundColor: 'rgba(0, 180, 216, 0.15)',
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Salinity (PSU)',
                        data: [34.5, 34.7, 35.0, 35.4, 35.6, 35.3, 35.1, 35.2],
                        borderColor: '#02C39A',
                        backgroundColor: 'transparent',
                        borderDash: [5, 5],
                        tension: 0.4
                    }
                ]
            },
            options: chartDefaults
        });
    }

    // 2. Species Distribution Bar Chart
    const ctx2 = document.getElementById('speciesZoneChart');
    if (ctx2) {
        chartInstances.speciesZone = new Chart(ctx2, {
            type: 'bar',
            data: {
                labels: ['Sunlight (0-200m)', 'Twilight (200-1k m)', 'Midnight (1k-4k m)', 'Abyss (>4k m)'],
                datasets: [{
                    label: 'Recorded Taxa',
                    data: [680, 320, 180, 68],
                    backgroundColor: ['#00B4D8', '#00A896', '#0077B6', '#061E29'],
                    borderRadius: 8
                }]
            },
            options: chartDefaults
        });
    }

    // 3. Biodiversity Doughnut Chart
    const ctx3 = document.getElementById('biodiversityChart');
    if (ctx3) {
        chartInstances.biodiversity = new Chart(ctx3, {
            type: 'doughnut',
            data: {
                labels: ['Actinopterygii (Fish)', 'Mollusca (Shellfish)', 'Cnidaria (Corals/Jelly)', 'Arthropoda (Crustacea)', 'eDNA Microbes'],
                datasets: [{
                    data: [42, 22, 16, 12, 8],
                    backgroundColor: ['#00B4D8', '#02C39A', '#0077B6', '#7209B7', '#4CC9F0'],
                    borderWidth: 2,
                    borderColor: '#0A293A'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { color: '#D1E3ED', font: { family: 'Inter', size: 11 } }
                    }
                }
            }
        });
    }

    // 4. Fisheries Trend Bar Chart
    const ctx4 = document.getElementById('fisheriesTrendChart');
    if (ctx4) {
        chartInstances.fisheries = new Chart(ctx4, {
            type: 'bar',
            data: {
                labels: ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025', 'Q1 2026', 'Q2 2026'],
                datasets: [{
                    label: 'Commercial Catch Volume (Metric Tons)',
                    data: [12400, 14200, 11800, 15600, 16100, 15800],
                    backgroundColor: 'rgba(2, 195, 154, 0.7)',
                    borderColor: '#02C39A',
                    borderWidth: 1,
                    borderRadius: 6
                }]
            },
            options: chartDefaults
        });
    }
}

// Live Re-sync Button Action
async function refreshDashboardData() {
    const btn = event?.target;
    if (btn) btn.innerHTML = '🔄 Syncing...';
    await loadDashboardTelemetry();
    if (btn) btn.innerHTML = '🔄 Refresh Analytics';
    console.log('🔄 Dashboard telemetry re-synced with active backend service!');
}
