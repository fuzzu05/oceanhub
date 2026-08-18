/**
 * Ocean Insight - Fisheries Intelligence Script
 * Smart India Hackathon Prototype
 * Connected to Node.js / Express / MySQL Backend APIs
 */

let loadedFisheriesCatalog = [];
let currentStatusFilter = 'all';
let fisheriesSearchTimeout;

document.addEventListener('DOMContentLoaded', async () => {
    await fetchAndRenderFisheries();
    initFisheriesChart();
});

async function fetchAndRenderFisheries(params = {}) {
    const grid = document.getElementById('speciesGrid');
    if (grid) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--ocean-cyan);"><span class="radar-dot" style="display:inline-block; margin-right:8px;"></span> Querying fisheries catch records from backend...</div>`;
    }

    if (window.OceanApi) {
        const { data: fisheriesList, source } = await window.OceanApi.getFisheries(params);
        console.log(`[Fisheries Engine] Loaded ${fisheriesList.length} fisheries records from source: ${source} (params: ${JSON.stringify(params)})`);
        loadedFisheriesCatalog = fisheriesList || [];
        renderSpeciesCards(loadedFisheriesCatalog);
    }
}

function renderSpeciesCards(speciesList) {
    const grid = document.getElementById('speciesGrid');
    if (!grid) return;

    if (!speciesList || speciesList.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 30px; color: var(--text-muted);">No fisheries records found matching filter.</div>`;
        return;
    }

    grid.innerHTML = speciesList.map(s => {
        const icon = s.icon || '🐟';
        const status = s.status || 'abundant';
        const name = s.species_name || s.name || 'Commercial Species';
        const scientific = s.scientific_name || s.scientific || '';
        const depth = s.depth_range || s.depth || '0 - 100 m';
        const catchVol = s.catch_volume_tons || s.catchVol || '0 Tons';
        const region = s.region ? `<div style="margin-top: 4px; font-size: 0.78rem; color: var(--text-muted);">Region: <strong>${s.region}</strong></div>` : '';

        return `
            <div class="species-card" data-status="${status}">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
                    <span style="font-size: 2.2rem;">${icon}</span>
                    <span class="status-badge status-${status}">${status.toUpperCase()}</span>
                </div>
                <h3 style="font-size: 1.2rem; margin-bottom: 4px;">${name}</h3>
                <p style="font-style: italic; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 12px;">${scientific}</p>
                <div style="font-size: 0.88rem; display: flex; flex-direction: column; gap: 6px;">
                    <div><span style="color: var(--text-muted);">Depth Habitat:</span> <strong>${depth}</strong></div>
                    <div><span style="color: var(--text-muted);">Est. Catch Volume:</span> <strong style="color: var(--ocean-cyan);">${catchVol}</strong></div>
                    ${region}
                </div>
            </div>
        `;
    }).join('');
}

// Live Search Request to Backend
function filterSpeciesGrid() {
    clearTimeout(fisheriesSearchTimeout);
    fisheriesSearchTimeout = setTimeout(async () => {
        const q = document.getElementById('speciesSearch')?.value.trim() || '';
        await fetchAndRenderFisheries({
            search: q,
            status: currentStatusFilter
        });
    }, 250);
}

// Status Filter Request to Backend
async function filterStatus(status) {
    currentStatusFilter = status;
    const q = document.getElementById('speciesSearch')?.value.trim() || '';
    await fetchAndRenderFisheries({
        search: q,
        status: currentStatusFilter
    });
}

function initFisheriesChart() {
    const ctx = document.getElementById('fisheriesCatchChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Arabian Sea Coast', 'Bay of Bengal Shelf', 'Lakshadweep Waters', 'Andaman Offshore'],
            datasets: [
                {
                    label: 'Pelagic Tuna & Mackerel (Tons)',
                    data: [8400, 6200, 3100, 2400],
                    backgroundColor: '#00B4D8'
                },
                {
                    label: 'Demersal Shellfish & Crustaceans (Tons)',
                    data: [4100, 5300, 950, 1200],
                    backgroundColor: '#02C39A'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: '#D1E3ED' } } },
            scales: {
                x: { grid: { color: 'rgba(255, 255, 255, 0.06)' }, ticks: { color: '#8AA4B5' } },
                y: { grid: { color: 'rgba(255, 255, 255, 0.06)' }, ticks: { color: '#8AA4B5' } }
            }
        }
    });
}
