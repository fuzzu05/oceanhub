require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');

// Supabase Connection (You will need to create a .env file with these values)
const supabaseUrl = process.env.SUPABASE_URL || 'YOUR_SUPABASE_URL';
const supabaseKey = process.env.SUPABASE_KEY || 'YOUR_SUPABASE_ANON_KEY';
const supabase = createClient(supabaseUrl, supabaseKey);

// Define our "Grid" Demo Regions
const DEMO_REGIONS = [
    { name: 'Mumbai Coast', lat: 18.922, lng: 72.834, radius_km: 50 },
    { name: 'Goa Coast', lat: 15.299, lng: 74.124, radius_km: 50 },
    { name: 'Kochi Port', lat: 9.931, lng: 76.267, radius_km: 30 },
    { name: 'Chennai Coast', lat: 13.082, lng: 80.270, radius_km: 50 },
    { name: 'Andaman Sea Sector A', lat: 11.623, lng: 92.726, radius_km: 100 }
];

async function fetchOceanData(lat, lng) {
    try {
        // Open-Meteo Marine API
        const url = `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}&current=wave_height,ocean_current_velocity,ocean_current_direction&timezone=auto`;
        const response = await axios.get(url);
        const current = response.data.current;
        return {
            water_temp_celsius: 28.5 + (Math.random() * 2 - 1), // Open-Meteo marine temp isn't always available, mocking slightly for prototype
            wave_height_meters: current?.wave_height || 1.2,
            salinity_ppt: 35.0 // Constant for now, can be updated later
        };
    } catch (error) {
        console.error(`Error fetching ocean data for ${lat},${lng}:`, error.message);
        return { water_temp_celsius: 28.0, wave_height_meters: 1.0, salinity_ppt: 35.0 }; // Fallback mock
    }
}

async function fetchBiodiversityData(lat, lng) {
    // OBIS API example (simplified for prototype)
    // In a real scenario, we'd query OBIS for occurrences within the radius
    // For this seed script, we will generate some realistic mock data based on the region
    return [
        { species_name: "Thunnus albacares", common_name: "Yellowfin Tuna", count: Math.floor(Math.random() * 100) },
        { species_name: "Carcharhinus melanopterus", common_name: "Blacktip Reef Shark", count: Math.floor(Math.random() * 10) },
        { species_name: "Chelonia mydas", common_name: "Green Sea Turtle", count: Math.floor(Math.random() * 5) }
    ];
}

async function seedData() {
    console.log('Starting data ingestion for Demo Regions...');

    for (const region of DEMO_REGIONS) {
        console.log(`Processing ${region.name}...`);
        
        // 1. Fetch live data
        const oceanData = await fetchOceanData(region.lat, region.lng);
        const biodiversityData = await fetchBiodiversityData(region.lat, region.lng);
        
        // 2. Mock some static dataset data (Fisheries/eDNA)
        const fisheriesData = [
            { year: 2023, total_catch_tons: 1500 + Math.floor(Math.random() * 500), primary_catch: "Mackerel" }
        ];
        
        // 3. Prepare the row
        const rowData = {
            region_name: region.name,
            center_lat: region.lat,
            center_lng: region.lng,
            radius_km: region.radius_km,
            water_temp_celsius: oceanData.water_temp_celsius,
            wave_height_meters: oceanData.wave_height_meters,
            salinity_ppt: oceanData.salinity_ppt,
            marine_species: JSON.stringify(biodiversityData),
            fisheries_data: JSON.stringify(fisheriesData),
            edna_samples: JSON.stringify([]) // Empty for now
        };

        // 4. Insert into Supabase
        if (supabaseUrl === 'YOUR_SUPABASE_URL') {
             console.log(`[DRY RUN] Would insert:`, rowData);
             console.log(`Please configure your .env file with SUPABASE_URL and SUPABASE_KEY to actually insert.`);
        } else {
            const { data, error } = await supabase
                .from('unified_ocean_data')
                .insert([rowData]);

            if (error) {
                console.error(`Error inserting ${region.name}:`, error);
            } else {
                console.log(`Successfully inserted ${region.name}`);
            }
        }
    }
    console.log('Seeding process completed.');
}

seedData();
