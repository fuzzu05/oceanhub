/**
 * Ocean Insight - Marine Biodiversity Script
 * Smart India Hackathon Prototype
 * Connected to Node.js / Express / MySQL Backend APIs
 */

const BiodiversityService = {
    getEdnaSamplesFallback: () => [
        { id: 1, sample_id: "EDNA-8801", organism_name: "Hawksbill Sea Turtle", scientific_name: "Eretmochelys imbricata", location: "Lakshadweep Kavaratti Reef", depth: "15 m", confidence_match: "99.4 %", phylum_category: "Chordata" },
        { id: 2, sample_id: "EDNA-8802", organism_name: "Dugong (Sea Cow)", scientific_name: "Dugong dugon", location: "Gulf of Mannar Seagrass", depth: "8 m", confidence_match: "98.8 %", phylum_category: "Chordata" },
        { id: 3, sample_id: "EDNA-8803", organism_name: "Whale Shark", scientific_name: "Rhincodon typus", location: "Gujarat Coastal Waters", depth: "35 m", confidence_match: "99.1 %", phylum_category: "Chordata" },
        { id: 4, sample_id: "EDNA-8804", organism_name: "Staghorn Coral", scientific_name: "Acropora cervicornis", location: "Andaman Havelock Island", depth: "12 m", confidence_match: "99.7 %", phylum_category: "Cnidaria" },
        { id: 5, sample_id: "EDNA-8805", organism_name: "Giant Clam", scientific_name: "Tridacna gigas", location: "Minicoy Atoll", depth: "22 m", confidence_match: "97.9 %", phylum_category: "Mollusca" }
    ]
};

document.addEventListener('DOMContentLoaded', () => {
    renderEdnaTable();
    initTaxonomyChart();
});

async function renderEdnaTable() {
    const body = document.getElementById('dnaTableBody');
    if (!body) return;

    body.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 25px; color: var(--ocean-cyan);"><span class="radar-dot" style="display:inline-block; margin-right:8px;"></span> Loading eDNA sequence analysis table from backend...</td></tr>`;

    const fallbackSamples = BiodiversityService.getEdnaSamplesFallback();
    const { data: samples, source } = window.OceanApi ? await window.OceanApi.getBiodiversity(fallbackSamples) : { data: fallbackSamples, source: 'fallback' };

    console.log(`[Biodiversity Engine] Loaded ${samples.length} eDNA sequence samples from source: ${source}`);

    if (!samples || samples.length === 0) {
        body.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 25px; color: var(--text-muted);">No eDNA sequence samples available.</td></tr>`;
        return;
    }

    body.innerHTML = samples.map(sample => {
        const id = sample.sample_id || sample.id;
        const organism = sample.organism_name || sample.organism || 'Marine Taxon';
        const scientific = sample.scientific_name || sample.scientific || '';
        const location = sample.location || 'Indian Ocean';
        const depth = sample.depth || '10 m';
        const confidence = sample.confidence_match || sample.confidence || '98.5 %';

        return `
            <tr>
                <td><strong>${id}</strong></td>
                <td><strong>${organism}</strong></td>
                <td style="font-style: italic; color: var(--text-muted);">${scientific}</td>
                <td>${location}</td>
                <td>${depth}</td>
                <td><span class="stat-trend up">${confidence} Match</span></td>
            </tr>
        `;
    }).join('');
}

function initTaxonomyChart() {
    const ctx = document.getElementById('taxonomyChart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Chordata (Fish/Reptiles)', 'Mollusca (Squid/Clams)', 'Cnidaria (Corals)', 'Arthropoda (Crustacea)', 'Porifera (Sponges)', 'Plankton Microbes'],
            datasets: [{
                label: 'Sequence Abundance Hits',
                data: [2450, 1820, 1410, 980, 640, 3100],
                backgroundColor: '#00B4D8',
                borderRadius: 6
            }]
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
