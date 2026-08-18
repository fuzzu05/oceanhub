const BASE_URL = 'http://localhost:5000/api';

async function testFilters() {
    console.log('🧪 Testing Filtered API Requests...\n');

    const tests = [
        { name: 'Ocean Filter (region=arabian)', url: `${BASE_URL}/ocean?region=arabian` },
        { name: 'Ocean Summary Filter (region=bay)', url: `${BASE_URL}/ocean/summary?region=bay` },
        { name: 'Ocean Trends (region=lakshadweep&timeRange=7d)', url: `${BASE_URL}/ocean/trends?region=lakshadweep&timeRange=7d` },
        { name: 'Locations Filter (type=fisheries)', url: `${BASE_URL}/locations?type=fisheries` },
        { name: 'Species Search (search=tuna)', url: `${BASE_URL}/species?search=tuna` },
        { name: 'Fisheries Status (status=vulnerable)', url: `${BASE_URL}/fisheries?status=vulnerable` },
        { name: 'Biodiversity Search (search=coral)', url: `${BASE_URL}/biodiversity?search=coral` }
    ];

    for (const t of tests) {
        const res = await fetch(t.url);
        const data = await res.json();
        console.log(`✅ [${res.status}] ${t.name}`);
        if (data.data) {
            console.log(`   └─ Returned ${data.data.length} records matching filter:`, data.data.map(d => d.name || d.station_name || d.common_name || d.species_name || d.organism_name));
        } else if (data.summary) {
            console.log(`   └─ Computed Summary: Avg Temp ${data.summary.avg_temp}°C, Stations: ${data.summary.total_stations}`);
        } else if (data.trends) {
            console.log(`   └─ Trends: ${data.trends.labels.length} points, temps: [${data.trends.temp.join(', ')}]`);
        }
    }
}

testFilters();
