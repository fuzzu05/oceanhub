-- =====================================================
-- OCEANHUB DATABASE SEED DATA
-- Smart India Hackathon Prototype Data
-- =====================================================

USE oceanhub;

-- 1. Seed Oceanographic Measurements
INSERT INTO ocean_data (station_id, station_name, region, latitude, longitude, temperature, salinity, ph, dissolved_oxygen, depth_m, species_count, status) VALUES
('ST-101', 'Mumbai Deep Offshore Buoy', 'Arabian Sea', 19.076000, 72.877700, 27.40, 34.80, 8.12, 6.85, 120, 37, 'Active'),
('ST-102', 'Goa Coastal Marine Station', 'Arabian Sea', 15.490900, 73.827800, 28.10, 35.10, 8.15, 6.70, 95, 42, 'Active'),
('ST-103', 'Kochi Estuarine Monitoring', 'Arabian Sea', 9.931200, 76.267300, 28.70, 35.00, 8.08, 6.90, 110, 46, 'Active'),
('ST-104', 'Chennai Port Deep Station', 'Bay of Bengal', 13.082700, 80.270700, 29.20, 34.60, 8.10, 6.60, 150, 51, 'Active'),
('ST-105', 'Visakhapatnam Shelf Buoy', 'Bay of Bengal', 17.686800, 83.218500, 28.50, 34.20, 8.14, 6.75, 140, 39, 'Active'),
('ST-106', 'Lakshadweep Coral Reef Buoy', 'Lakshadweep Islands', 10.566700, 72.641700, 29.60, 35.50, 8.22, 7.10, 25, 84, 'Active'),
('ST-107', 'Port Blair Trench Station', 'Andaman & Nicobar', 11.623300, 92.726400, 28.90, 34.90, 8.18, 6.95, 320, 76, 'Active')
ON DUPLICATE KEY UPDATE temperature=VALUES(temperature);

-- 2. Seed Marine Species Catalog
INSERT INTO species (common_name, scientific_name, phylum, habitat_depth, catch_volume_tons, status, red_list_status, icon) VALUES
('Yellowfin Tuna', 'Thunnus albacares', 'Chordata', '0 - 250 m', '4,850 Tons', 'abundant', 'LC (Least Concern)', '🐟'),
('Hawksbill Sea Turtle', 'Eretmochelys imbricata', 'Chordata', '0 - 50 m', 'Protected (0 Tons)', 'protected', 'CR (Critically Endangered)', '🐢'),
('Giant Squid', 'Architeuthis dux', 'Mollusca', '300 - 1000 m', 'N/A', 'vulnerable', 'LC (Least Concern)', '🦑'),
('Staghorn Coral', 'Acropora cervicornis', 'Cnidaria', '0 - 30 m', 'Protected (0 Tons)', 'protected', 'CR (Critically Endangered)', '🪸'),
('Whale Shark', 'Rhincodon typus', 'Chordata', '0 - 700 m', 'Protected (0 Tons)', 'protected', 'EN (Endangered)', '🦈'),
('Indian Mackerel', 'Rastrelliger kanagurta', 'Chordata', '10 - 80 m', '3,420 Tons', 'abundant', 'LC (Least Concern)', '🐟');

-- 3. Seed Environmental DNA Biodiversity Samples
INSERT INTO biodiversity (sample_id, organism_name, scientific_name, location, depth, confidence_match, phylum_category) VALUES
('EDNA-8801', 'Hawksbill Sea Turtle', 'Eretmochelys imbricata', 'Lakshadweep Kavaratti Reef', '15 m', '99.4 %', 'Chordata'),
('EDNA-8802', 'Dugong (Sea Cow)', 'Dugong dugon', 'Gulf of Mannar Seagrass', '8 m', '98.8 %', 'Chordata'),
('EDNA-8803', 'Whale Shark', 'Rhincodon typus', 'Gujarat Coastal Waters', '35 m', '99.1 %', 'Chordata'),
('EDNA-8804', 'Staghorn Coral', 'Acropora cervicornis', 'Andaman Havelock Island', '12 m', '99.7 %', 'Cnidaria'),
('EDNA-8805', 'Giant Clam', 'Tridacna gigas', 'Minicoy Atoll', '22 m', '97.9 %', 'Mollusca')
ON DUPLICATE KEY UPDATE organism_name=VALUES(organism_name);

-- 4. Seed Commercial Fisheries Records
INSERT INTO fisheries (region, species_name, scientific_name, depth_range, catch_volume_tons, status, icon) VALUES
('Arabian Sea Coast', 'Yellowfin Tuna', 'Thunnus albacares', '20 - 250 m', '4,850 Tons', 'abundant', '🐟'),
('Arabian Sea Coast', 'Indian Mackerel', 'Rastrelliger kanagurta', '10 - 80 m', '3,420 Tons', 'abundant', '🐟'),
('Bay of Bengal Shelf', 'Skipjack Tuna', 'Katsuwonus pelamis', '0 - 200 m', '2,980 Tons', 'abundant', '🐟'),
('Bay of Bengal Shelf', 'King Mackerel (Surmai)', 'Scomberomorus commerson', '15 - 120 m', '1,450 Tons', 'vulnerable', '🐟'),
('Lakshadweep Waters', 'Giant Tiger Prawn', 'Penaeus monodon', '0 - 110 m', '1,120 Tons', 'abundant', '🦐'),
('Andaman Offshore', 'Whale Shark', 'Rhincodon typus', '0 - 700 m', 'Protected (0 Tons)', 'protected', '🦈');

-- 5. Seed Ocean GIS Map Station Coordinates
INSERT INTO ocean_locations (station_id, name, type, latitude, longitude, temperature, salinity, depth, species_count, color) VALUES
('ST-101', 'Mumbai Ocean Station', 'oceanic', 19.076000, 72.877700, 27.40, 34.80, '120 m', 37, '#00B4D8'),
('ST-102', 'Goa Coastal Marine Station', 'oceanic', 15.490900, 73.827800, 28.10, 35.10, '95 m', 42, '#00B4D8'),
('ST-103', 'Kochi Marine & Estuary Station', 'fisheries', 9.931200, 76.267300, 28.70, 35.00, '110 m', 46, '#02C39A'),
('ST-104', 'Chennai Port Deep Station', 'oceanic', 13.082700, 80.270700, 29.20, 34.60, '150 m', 51, '#00B4D8'),
('ST-105', 'Visakhapatnam Shelf Buoy', 'fisheries', 17.686800, 83.218500, 28.50, 34.20, '140 m', 39, '#02C39A'),
('ST-106', 'Lakshadweep Coral Sanctuary', 'biodiversity', 10.566700, 72.641700, 29.60, 35.50, '25 m', 84, '#7209B7'),
('ST-107', 'Port Blair Trench Station', 'biodiversity', 11.623300, 92.726400, 28.90, 34.90, '320 m', 76, '#7209B7')
ON DUPLICATE KEY UPDATE name=VALUES(name);
