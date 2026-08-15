-- schema.sql
-- Unified Grid Table for Oceanographic, Biodiversity, and Fisheries Data (PostGIS enabled)

-- Enable PostGIS for spatial queries
CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE IF NOT EXISTS unified_ocean_data (
    id SERIAL PRIMARY KEY,
    region_name VARCHAR(255) NOT NULL,
    center_lat DECIMAL(9, 6) NOT NULL,
    center_lng DECIMAL(9, 6) NOT NULL,
    radius_km INT DEFAULT 125,
    
    -- Spatial location column
    location GEOMETRY(Point, 4326),
    
    -- Oceanographic Data (Open-Meteo / Copernicus)
    water_temp_celsius DECIMAL(5, 2),
    wave_height_meters DECIMAL(5, 2),
    salinity_ppt DECIMAL(5, 2),
    
    -- Biodiversity Data (OBIS / GBIF)
    marine_species JSONB DEFAULT '[]'::jsonb,
    
    -- Fisheries Data (Static Datasets)
    fisheries_data JSONB DEFAULT '[]'::jsonb,
    
    -- eDNA Data (Static Datasets)
    edna_samples JSONB DEFAULT '[]'::jsonb,
    
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast spatial/coordinate queries using PostGIS
CREATE INDEX IF NOT EXISTS idx_ocean_data_location ON unified_ocean_data USING GIST (location);

-- Supabase RPC Function to instantly find the nearest point using PostGIS
CREATE OR REPLACE FUNCTION find_nearest_ocean_data(user_lat FLOAT, user_lng FLOAT)
RETURNS SETOF unified_ocean_data AS $$
BEGIN
  RETURN QUERY
  SELECT *
  FROM unified_ocean_data
  ORDER BY location <-> ST_SetSRID(ST_MakePoint(user_lng, user_lat), 4326)::geometry
  LIMIT 1;
END;
$$ LANGUAGE plpgsql;
