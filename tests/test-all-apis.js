const BASE_URL = 'http://localhost:5000/api';

async function testAll() {
    console.log('🧪 Testing all OceanHub REST APIs including AI Insights...\n');

    const tests = [
        { name: 'Health Check', url: `${BASE_URL}/health`, method: 'GET' },
        { name: 'Ocean Telemetry', url: `${BASE_URL}/ocean`, method: 'GET' },
        { name: 'Ocean Summary', url: `${BASE_URL}/ocean/summary`, method: 'GET' },
        { name: 'Ocean Single', url: `${BASE_URL}/ocean/ST-101`, method: 'GET' },
        { name: 'Species List', url: `${BASE_URL}/species`, method: 'GET' },
        { name: 'Species Single', url: `${BASE_URL}/species/1`, method: 'GET' },
        { name: 'Biodiversity eDNA', url: `${BASE_URL}/biodiversity`, method: 'GET' },
        { name: 'Fisheries Stocks', url: `${BASE_URL}/fisheries`, method: 'GET' },
        { name: 'GIS Locations', url: `${BASE_URL}/locations`, method: 'GET' },
        { name: 'AI Insights Context', url: `${BASE_URL}/ai/insights`, method: 'GET' },
        { 
            name: 'AI Query Preset', 
            url: `${BASE_URL}/ai/query`, 
            method: 'POST',
            body: { presetId: 1 }
        },
        { 
            name: 'AI Custom Query', 
            url: `${BASE_URL}/ai/query`, 
            method: 'POST',
            body: { query: 'temperature in arabian sea' }
        }
    ];

    let passed = 0;

    for (const t of tests) {
        try {
            const start = Date.now();
            const opts = {
                method: t.method,
                headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }
            };
            if (t.body) opts.body = JSON.stringify(t.body);

            const res = await fetch(t.url, opts);
            const json = await res.json();
            const duration = Date.now() - start;

            if (res.ok && (json.success !== false || json.status === 'online')) {
                console.log(`✅ [${res.status}] ${t.name} -> ${t.url} (${duration}ms)`);
                passed++;
            } else {
                console.error(`❌ [${res.status}] ${t.name} returned unsuccessful response:`, json);
            }
        } catch (e) {
            console.error(`❌ FAILED ${t.name}:`, e.message);
        }
    }

    console.log(`\n🎉 Results: ${passed} / ${tests.length} endpoints passed.`);
}

testAll();
