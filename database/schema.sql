-- schema.sql
-- Unified Grid Table for Oceanographic, Biodiversity, and Fisheries Data

CREATE TABLE IF NOT EXISTS unified_ocean_data (
    id SERIAL PRIMARY KEY,
    region_name VARCHAR(255) NOT NULL,
    center_lat DECIMAL(9, 6) NOT NULL,
    center_lng DECIMAL(9, 6) NOT NULL,
    radius_km INT DEFAULT 50,
    
    -- Oceanographic Data (Open-Meteo / Copernicus)
    water_temp_celsius DECIMAL(5, 2),
    wave_height_meters DECIMAL(5, 2),
    salinity_ppt DECIMAL(5, 2),
    
    -- Biodiversity Data (OBIS / GBIF)
    -- Stored as JSONB array of objects: [{ "species_name": "...", "common_name": "...", "count": 10 }]
    marine_species JSONB DEFAULT '[]'::jsonb,
    
    -- Fisheries Data (Static Datasets)
    -- Stored as JSONB array: [{ "year": 2023, "total_catch_tons": 500, "primary_catch": "Tuna" }]
    fisheries_data JSONB DEFAULT '[]'::jsonb,
    
    -- eDNA Data (Static Datasets)
    edna_samples JSONB DEFAULT '[]'::jsonb,
    
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster spatial/coordinate queries if needed, though simple distance math usually suffices for small datasets.
CREATE INDEX idx_ocean_data_coords ON unified_ocean_data (center_lat, center_lng);
