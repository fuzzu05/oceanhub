/**
 * Ocean Insight - Species Catalog Script
 * Smart India Hackathon Prototype
 * Connected to Node.js / Express / MySQL Backend APIs
 */

let loadedSpeciesCatalog = [];
let speciesSearchTimeout;

document.addEventListener('DOMContentLoaded', async () => {
    await fetchAndRenderSpecies();
});

async function fetchAndRenderSpecies(params = {}) {
    const grid = document.getElementById('catalogGrid');
    if (grid) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--ocean-cyan);"><span class="radar-dot" style="display:inline-block; margin-right:8px;"></span> Querying marine species catalog from backend...</div>`;
    }

    if (window.OceanApi) {
        const { data: speciesList, source } = await window.OceanApi.getSpecies(params);
        console.log(`[Species Engine] Loaded ${speciesList.length} species records from source: ${source} (params: ${JSON.stringify(params)})`);
        loadedSpeciesCatalog = speciesList || [];
        renderSpeciesCatalog(loadedSpeciesCatalog);
    }
}

function renderSpeciesCatalog(speciesList) {
    const grid = document.getElementById('catalogGrid');
    if (!grid) return;

    if (!speciesList || speciesList.length === 0) {
        grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 30px; color: var(--text-muted);">No species found matching search criteria.</div>`;
        return;
    }

    grid.innerHTML = speciesList.map(item => {
        const icon = item.icon || '🐟';
        const phylum = item.phylum || 'Chordata';
        const name = item.common_name || item.name || 'Marine Species';
        const scientific = item.scientific_name || item.scientific || '';
        const depth = item.habitat_depth || item.depth || '0 - 100 m';
        const status = item.red_list_status || item.status || 'LC (Least Concern)';
        const catchVol = item.catch_volume_tons ? ` • Catch: ${item.catch_volume_tons}` : '';

        return `
            <div class="species-item-card">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
                    <span style="font-size: 2.2rem;">${icon}</span>
                    <span class="badge" style="font-size: 0.75rem;">${phylum}</span>
                </div>
                <h3 style="font-size: 1.25rem; margin-bottom: 4px;">${name}</h3>
                <p style="font-style: italic; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 15px;">${scientific}</p>
                <div style="font-size: 0.88rem; display: flex; flex-direction: column; gap: 6px;">
                    <div><span style="color: var(--text-muted);">Habitat Depth:</span> <strong>${depth}</strong></div>
                    <div><span style="color: var(--text-muted);">Red List Status:</span> <strong style="color: var(--ocean-cyan);">${status}</strong>${catchVol}</div>
                </div>
            </div>
        `;
    }).join('');
}

// Live Search Request to Backend
function searchSpeciesCatalog() {
    clearTimeout(speciesSearchTimeout);
    speciesSearchTimeout = setTimeout(async () => {
        const q = document.getElementById('catalogSearch')?.value.trim() || '';
        await fetchAndRenderSpecies({ search: q });
    }, 250);
}
