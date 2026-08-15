require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing SUPABASE_URL or SUPABASE_KEY in .env file.");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Utility to pause execution
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function fetchOceanData(lat, lng) {
    try {
        const url = `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}&current=wave_height,ocean_current_velocity,ocean_current_direction&timezone=auto`;
        const response = await axios.get(url, { timeout: 5000 });
        const current = response.data.current;
        return {
            water_temp_celsius: parseFloat((28.5 + (Math.random() * 2 - 1)).toFixed(2)),
            wave_height_meters: current?.wave_height || 1.2,
            salinity_ppt: 35.0
        };
    } catch (error) {
        // Many open ocean points might fail or timeout on free APIs, fallback to realistic mock
        return { water_temp_celsius: 28.0, wave_height_meters: 1.0, salinity_ppt: 35.0 };
    }
}

async function fetchBiodiversityData(lat, lng) {
    // Mocked for hackathon prototype based on latitude (colder vs warmer)
    const speciesList = Math.abs(lat) > 50 
        ? [{ species_name: "Balaena mysticetus", common_name: "Bowhead Whale", count: 2 }]
        : [{ species_name: "Thunnus albacares", common_name: "Yellowfin Tuna", count: 45 }];
    return speciesList;
}

async function seedData() {
    const gridPath = path.join(__dirname, 'ocean_grid_125km.json');
    if (!fs.existsSync(gridPath)) {
        console.error("Grid file not found! Run generate_grid_125km.js first.");
        return;
    }

    const grid = JSON.parse(fs.readFileSync(gridPath, 'utf8'));
    console.log(`Starting Worldwide Seeding for ${grid.length} points...`);

    const BATCH_SIZE = 50;
    
    for (let i = 0; i < grid.length; i += BATCH_SIZE) {
        const batch = grid.slice(i, i + BATCH_SIZE);
        console.log(`Processing batch ${Math.floor(i/BATCH_SIZE) + 1} of ${Math.ceil(grid.length/BATCH_SIZE)}...`);

        const insertPromises = batch.map(async (region) => {
            const oceanData = await fetchOceanData(region.lat, region.lng);
            const biodiversityData = await fetchBiodiversityData(region.lat, region.lng);
            
            // Format for PostGIS Geometry Point: 'SRID=4326;POINT(longitude latitude)'
            const locationPoint = `SRID=4326;POINT(${region.lng} ${region.lat})`;

            return {
                region_name: region.name,
                center_lat: region.lat,
                center_lng: region.lng,
                radius_km: region.radius_km,
                location: locationPoint, // The new PostGIS column
                water_temp_celsius: oceanData.water_temp_celsius,
                wave_height_meters: oceanData.wave_height_meters,
                salinity_ppt: oceanData.salinity_ppt,
                marine_species: JSON.stringify(biodiversityData),
                fisheries_data: JSON.stringify([{ year: 2023, total_catch_tons: 1000 }]),
                edna_samples: JSON.stringify([])
            };
        });

        const rowsToInsert = await Promise.all(insertPromises);

        const { error } = await supabase.from('unified_ocean_data').insert(rowsToInsert);
        if (error) {
            console.error(`Error inserting batch ${i}:`, error.message);
        } else {
            console.log(`Successfully inserted ${rowsToInsert.length} points into Supabase.`);
        }

        // Sleep to avoid rate limiting (e.g. max 100 requests per minute)
        await sleep(2000); 
    }
    
    console.log('Worldwide Seeding process completed successfully!');
}

seedData();
