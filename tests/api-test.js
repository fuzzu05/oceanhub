const BASE_URL = 'http://localhost:5000/api';

async function testAllEndpoints() {
    const endpoints = [
        { name: 'Health Check', url: `${BASE_URL}/health` },
        { name: 'Ocean Telemetry', url: `${BASE_URL}/ocean` },
        { name: 'Ocean Summary', url: `${BASE_URL}/ocean/summary` },
        { name: 'Ocean Single Record', url: `${BASE_URL}/ocean/ST-101` },
        { name: 'Species Catalog', url: `${BASE_URL}/species` },
        { name: 'Species Single Record', url: `${BASE_URL}/species/1` },
        { name: 'Molecular Biodiversity', url: `${BASE_URL}/biodiversity` },
        { name: 'Commercial Fisheries', url: `${BASE_URL}/fisheries` },
        { name: 'GIS Locations', url: `${BASE_URL}/locations` }
    ];

    console.log('🌊 Testing OceanHub REST APIs...\n');
    let allPassed = true;

    for (const ep of endpoints) {
        try {
            const start = Date.now();
            const res = await fetch(ep.url);
            const data = await res.json();
            const duration = Date.now() - start;
            console.log(`✅ [${res.status}] ${ep.name} -> ${ep.url} (${duration}ms)`);
            if (data.count !== undefined) {
                console.log(`   └─ Count: ${data.count} items (Source: ${data.source})`);
            } else if (data.summary) {
                console.log(`   └─ Avg Temp: ${data.summary.avg_temp}°C, Stations: ${data.summary.total_stations}`);
            } else if (data.data) {
                console.log(`   └─ Item: ${data.data.station_name || data.data.common_name || data.data.name || data.data.id}`);
            }
        } catch (err) {
            allPassed = false;
            console.error(`❌ FAILED ${ep.name}: ${err.message}`);
        }
    }

    if (allPassed) {
        console.log('\n🎉 ALL API ENDPOINTS PASSED SUCCESSFULLY!');
    } else {
        console.log('\n⚠️ Some endpoints encountered errors.');
    }
}

testAllEndpoints();
