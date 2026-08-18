/**
 * Ocean Insight - Oceanography & Depth Profile Script
 * Smart India Hackathon Prototype
 * Connected to Node.js / Express / MySQL Backend APIs
 */

// Depth Simulation Physics Formulae
function updateDepthSim(depthVal) {
    const depth = parseFloat(depthVal);
    const depthDisplay = document.getElementById('depthDisplay');
    if (depthDisplay) depthDisplay.innerText = depth;

    // Temperature formula (Surface ~27.4C, drops sharply through Thermocline 200-1000m down to ~2-4C at deep sea)
    let temp = 27.4;
    let zone = "Epipelagic Zone (Sunlight)";
    let light = 100;
    let lightDesc = "100% Sunlight";

    if (depth <= 200) {
        temp = 27.4 - (depth / 200) * 8; // 27.4 down to 19.4
        light = Math.max(0, Math.round(100 - (depth / 200) * 90));
        lightDesc = light > 10 ? "Photosynthesis active" : "Dim twilight border";
    } else if (depth <= 1000) {
        temp = 19.4 - ((depth - 200) / 800) * 14.4; // 19.4 down to 5.0
        zone = "Mesopelagic Zone (Twilight)";
        light = Math.max(0, Math.round(10 - ((depth - 200) / 800) * 10));
        lightDesc = "Faint twilight - No photosynthesis";
    } else {
        temp = Math.max(1.8, 5.0 - ((depth - 1000) / 3000) * 3.2); // down to ~1.8C
        zone = depth > 4000 ? "Abyssopelagic Zone (Abyss)" : "Bathypelagic Zone (Midnight)";
        light = 0;
        lightDesc = "Complete darkness / Bioluminescence";
    }

    const pressure = (1 + depth / 10).toFixed(1);

    const simTemp = document.getElementById('simTemp');
    const simPressure = document.getElementById('simPressure');
    const simLight = document.getElementById('simLight');
    const simZone = document.getElementById('simZone');
    const simLightDesc = document.getElementById('simLightDesc');

    if (simTemp) simTemp.innerText = `${temp.toFixed(1)} °C`;
    if (simPressure) simPressure.innerText = `${pressure} atm`;
    if (simLight) simLight.innerText = `${light} %`;
    if (simZone) simZone.innerText = zone;
    if (simLightDesc) simLightDesc.innerText = lightDesc;
}

document.addEventListener('DOMContentLoaded', async () => {
    updateDepthSim(150);
    initDepthCurveChart();
    await loadOceanTelemetryFromBackend();
});

// Fetch and bind live oceanographic indicators from backend /api/ocean/summary & /api/ocean
async function loadOceanTelemetryFromBackend() {
    try {
        const fallbackSummary = { avg_temp: 27.4, avg_salinity: 35.2, avg_ph: 8.15, avg_oxygen: 6.4 };
        const { summary } = window.OceanApi ? await window.OceanApi.getOceanSummary(fallbackSummary) : { summary: fallbackSummary };

        if (summary) {
            const sstEl = document.getElementById('ocean-sst');
            const salEl = document.getElementById('ocean-salinity');
            const phEl = document.getElementById('ocean-ph');
            const doEl = document.getElementById('ocean-do');

            if (sstEl && summary.avg_temp) sstEl.innerText = `${parseFloat(summary.avg_temp).toFixed(1)} °C`;
            if (salEl && (summary.avg_salinity || summary.salinity)) {
                const s = summary.avg_salinity || summary.salinity;
                salEl.innerText = `${parseFloat(s).toFixed(1)} PSU`;
            }
            if (phEl && summary.avg_ph) phEl.innerText = `${parseFloat(summary.avg_ph).toFixed(2)} pH`;
            if (doEl && summary.avg_oxygen) doEl.innerText = `${parseFloat(summary.avg_oxygen).toFixed(1)} mg/L`;
        }
    } catch (err) {
        console.warn('[Ocean Page] API notice:', err.message);
    }
}

function initDepthCurveChart() {
    const ctx = document.getElementById('depthCurveChart');
    if (!ctx) return;

    const depthDepths = [0, 50, 100, 200, 400, 600, 800, 1000, 1500, 2000, 3000, 4000];
    const temps = [27.4, 26.8, 24.5, 19.4, 14.2, 9.8, 6.5, 5.0, 3.8, 2.9, 2.2, 1.8];

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: depthDepths.map(d => `${d}m`),
            datasets: [{
                label: 'Water Temperature (°C)',
                data: temps,
                borderColor: '#00B4D8',
                backgroundColor: 'rgba(0, 180, 216, 0.15)',
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: '#D1E3ED' } }
            },
            scales: {
                x: {
                    grid: { color: 'rgba(255, 255, 255, 0.06)' },
                    ticks: { color: '#8AA4B5' },
                    title: { display: true, text: 'Depth beneath surface', color: '#8AA4B5' }
                },
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.06)' },
                    ticks: { color: '#8AA4B5' },
                    title: { display: true, text: 'Temperature (°C)', color: '#8AA4B5' }
                }
            }
        }
    });
}
