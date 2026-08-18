const fs = require('fs');
const path = require('path');

const BASE_URL = 'http://localhost:5000/api';

async function runValidation() {
    console.log('🧪 Running Complete OceanHub Frontend-Backend Verification Suite...\n');
    let testsPassed = 0;
    let testsTotal = 0;

    function assert(condition, message) {
        testsTotal++;
        if (condition) {
            console.log(`  ✅ [PASS] ${message}`);
            testsPassed++;
        } else {
            console.error(`  ❌ [FAIL] ${message}`);
        }
    }

    // 1. Check All REST Endpoints
    console.log('--- 1. Testing REST Endpoints ---');
    try {
        const healthRes = await fetch(`${BASE_URL}/health`);
        const healthData = await healthRes.json();
        assert(healthRes.ok && healthData.status === 'online', 'GET /api/health responds with status online');

        const oceanRes = await fetch(`${BASE_URL}/ocean`);
        const oceanData = await oceanRes.json();
        assert(oceanRes.ok && oceanData.success && Array.isArray(oceanData.data) && oceanData.data.length > 0, `GET /api/ocean returns ${oceanData.data?.length} measurements`);

        const summaryRes = await fetch(`${BASE_URL}/ocean/summary`);
        const summaryData = await summaryRes.json();
        assert(summaryRes.ok && summaryData.success && summaryData.summary && summaryData.summary.avg_temp !== undefined, `GET /api/ocean/summary returns avg_temp = ${summaryData.summary?.avg_temp}°C`);

        const speciesRes = await fetch(`${BASE_URL}/species`);
        const speciesData = await speciesRes.json();
        assert(speciesRes.ok && speciesData.success && Array.isArray(speciesData.data) && speciesData.data.length > 0, `GET /api/species returns ${speciesData.data?.length} species`);

        const bioRes = await fetch(`${BASE_URL}/biodiversity`);
        const bioData = await bioRes.json();
        assert(bioRes.ok && bioData.success && Array.isArray(bioData.data) && bioData.data.length > 0, `GET /api/biodiversity returns ${bioData.data?.length} eDNA records`);

        const fishRes = await fetch(`${BASE_URL}/fisheries`);
        const fishData = await fishRes.json();
        assert(fishRes.ok && fishData.success && Array.isArray(fishData.data) && fishData.data.length > 0, `GET /api/fisheries returns ${fishData.data?.length} commercial stock records`);

        const locRes = await fetch(`${BASE_URL}/locations`);
        const locData = await locRes.json();
        assert(locRes.ok && locData.success && Array.isArray(locData.data) && locData.data.length > 0, `GET /api/locations returns ${locData.data?.length} GIS stations`);

        const aiContextRes = await fetch(`${BASE_URL}/ai/insights`);
        const aiContextData = await aiContextRes.json();
        assert(aiContextRes.ok && aiContextData.success && Array.isArray(aiContextData.insights), 'GET /api/ai/insights returns AI context and presets');

        const aiQueryRes = await fetch(`${BASE_URL}/ai/query`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: 'temperature in arabian sea' })
        });
        const aiQueryData = await aiQueryRes.json();
        assert(aiQueryRes.ok && aiQueryData.success && aiQueryData.response.length > 0, 'POST /api/ai/query processes conversational ocean queries');
    } catch (err) {
        assert(false, `Backend REST APIs reachable: ${err.message}`);
    }

    // 2. Check HTML script references
    console.log('\n--- 2. Validating Frontend HTML Script Tags ---');
    const htmlFiles = [
        { file: 'index.html', dir: path.join(__dirname, '../frontend') },
        { file: 'dashboard.html', dir: path.join(__dirname, '../frontend/pages') },
        { file: 'ocean.html', dir: path.join(__dirname, '../frontend/pages') },
        { file: 'species.html', dir: path.join(__dirname, '../frontend/pages') },
        { file: 'biodiversity.html', dir: path.join(__dirname, '../frontend/pages') },
        { file: 'fisheries.html', dir: path.join(__dirname, '../frontend/pages') },
        { file: 'map.html', dir: path.join(__dirname, '../frontend/pages') },
        { file: 'ai-assistant.html', dir: path.join(__dirname, '../frontend/pages') },
        { file: 'simulator.html', dir: path.join(__dirname, '../frontend/pages') }
    ];

    for (const item of htmlFiles) {
        const filePath = path.join(item.dir, item.file);
        const content = fs.readFileSync(filePath, 'utf8');
        const hasApiJs = content.includes('api.js');
        const hasMainJs = content.includes('main.js');
        assert(hasApiJs, `${item.file} includes api.js`);
        assert(hasMainJs, `${item.file} includes main.js`);
    }

    console.log(`\n📊 RESULTS: ${testsPassed} of ${testsTotal} tests passed (${Math.round((testsPassed/testsTotal)*100)}%).`);
}

runValidation();
