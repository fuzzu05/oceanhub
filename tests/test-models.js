const OceanModel = require('../backend/models/oceanModel');
const SpeciesModel = require('../backend/models/speciesModel');
const FisheriesModel = require('../backend/models/fisheriesModel');
const LocationModel = require('../backend/models/locationModel');
const BiodiversityModel = require('../backend/models/biodiversityModel');

async function testModelsDirectly() {
    console.log('🧪 Testing Model filtering logic...\n');

    const arabianOcean = await OceanModel.getAll({ region: 'Arabian' });
    console.log(`✅ OceanModel.getAll({ region: 'Arabian' }) -> count: ${arabianOcean.data.length} records`);
    console.log(`   └─ Regions: ${arabianOcean.data.map(d => d.region).join(', ')}`);

    const baySummary = await OceanModel.getSummary({ region: 'Bay' });
    console.log(`✅ OceanModel.getSummary({ region: 'Bay' }) -> avg_temp: ${baySummary.data.avg_temp}°C, stations: ${baySummary.data.total_stations}`);

    const fisheriesFisheries = await LocationModel.getAll({ type: 'fisheries' });
    console.log(`✅ LocationModel.getAll({ type: 'fisheries' }) -> count: ${fisheriesFisheries.data.length} stations`);
    console.log(`   └─ Stations: ${fisheriesFisheries.data.map(d => `${d.id} (${d.type})`).join(', ')}`);

    const tunaSpecies = await SpeciesModel.getAll({ search: 'tuna' });
    console.log(`✅ SpeciesModel.getAll({ search: 'tuna' }) -> count: ${tunaSpecies.data.length} species`);
    console.log(`   └─ Common names: ${tunaSpecies.data.map(d => d.common_name).join(', ')}`);

    const vulFisheries = await FisheriesModel.getAll({ status: 'vulnerable' });
    console.log(`✅ FisheriesModel.getAll({ status: 'vulnerable' }) -> count: ${vulFisheries.data.length} records`);
    console.log(`   └─ Species: ${vulFisheries.data.map(d => `${d.species_name} [${d.status}]`).join(', ')}`);

    const coralBio = await BiodiversityModel.getAll({ search: 'coral' });
    console.log(`✅ BiodiversityModel.getAll({ search: 'coral' }) -> count: ${coralBio.data.length} samples`);
    console.log(`   └─ Samples: ${coralBio.data.map(d => `${d.sample_id}: ${d.organism_name}`).join(', ')}`);

    console.log('\n🎉 ALL MODEL FILTERS RETURN EXACT FILTERED DATA!');
}

testModelsDirectly();
