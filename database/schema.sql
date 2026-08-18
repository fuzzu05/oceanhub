-- =====================================================
-- OCEANHUB DATABASE SCHEMA
-- Smart India Hackathon Prototype
-- Database: oceanhub
-- =====================================================

CREATE DATABASE IF NOT EXISTS `oceanhub` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `oceanhub`;

-- -----------------------------------------------------
-- 1. Oceanographic Measurements & Buoy Telemetry Data
-- Model: backend/models/oceanModel.js
-- Controller: backend/controllers/oceanController.js
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ocean_data` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `station_id` VARCHAR(20) NOT NULL UNIQUE,
    `station_name` VARCHAR(100) NOT NULL,
    `region` VARCHAR(100) NOT NULL,
    `latitude` DECIMAL(9, 6) NOT NULL,
    `longitude` DECIMAL(9, 6) NOT NULL,
    `temperature` DECIMAL(4, 2) NOT NULL,
    `salinity` DECIMAL(4, 2) NOT NULL,
    `ph` DECIMAL(3, 2) DEFAULT 8.10,
    `dissolved_oxygen` DECIMAL(4, 2) DEFAULT 6.80,
    `depth_m` INT DEFAULT 120,
    `species_count` INT DEFAULT 0,
    `status` VARCHAR(20) DEFAULT 'Active',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_ocean_region` (`region`),
    INDEX `idx_ocean_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- 2. Marine Species Catalog & Conservation Taxonomy
-- Model: backend/models/speciesModel.js
-- Controller: backend/controllers/speciesController.js
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `species` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `common_name` VARCHAR(100) NOT NULL,
    `scientific_name` VARCHAR(100) NOT NULL,
    `phylum` VARCHAR(50) NOT NULL,
    `habitat_depth` VARCHAR(50) NOT NULL,
    `catch_volume_tons` VARCHAR(50) DEFAULT '0 Tons',
    `status` VARCHAR(30) DEFAULT 'abundant',
    `red_list_status` VARCHAR(50) DEFAULT 'LC (Least Concern)',
    `icon` VARCHAR(10) DEFAULT '🐟',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_species_phylum` (`phylum`),
    INDEX `idx_species_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- 3. Environmental DNA (eDNA) & Biodiversity Samples
-- Model: backend/models/biodiversityModel.js
-- Controller: backend/controllers/biodiversityController.js
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `biodiversity` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `sample_id` VARCHAR(20) NOT NULL UNIQUE,
    `organism_name` VARCHAR(100) NOT NULL,
    `scientific_name` VARCHAR(100) NOT NULL,
    `location` VARCHAR(150) NOT NULL,
    `depth` VARCHAR(30) NOT NULL,
    `confidence_match` VARCHAR(20) NOT NULL,
    `phylum_category` VARCHAR(50) DEFAULT 'Chordata',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_bio_location` (`location`),
    INDEX `idx_bio_sample_id` (`sample_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- 4. Commercial Fisheries & Catch Volume Records
-- Model: backend/models/fisheriesModel.js
-- Controller: backend/controllers/fisheriesController.js
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `fisheries` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `region` VARCHAR(100) NOT NULL,
    `species_name` VARCHAR(100) NOT NULL,
    `scientific_name` VARCHAR(100) NOT NULL,
    `depth_range` VARCHAR(50) NOT NULL,
    `catch_volume_tons` VARCHAR(50) NOT NULL,
    `status` VARCHAR(30) DEFAULT 'abundant',
    `icon` VARCHAR(10) DEFAULT '🐟',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_fisheries_region` (`region`),
    INDEX `idx_fisheries_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------
-- 5. Ocean GIS Map Station Coordinates & Telemetry Markers
-- Model: backend/models/locationModel.js
-- Controller: backend/controllers/locationController.js
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `ocean_locations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `station_id` VARCHAR(20) NOT NULL UNIQUE,
    `name` VARCHAR(100) NOT NULL,
    `type` VARCHAR(30) NOT NULL,
    `latitude` DECIMAL(9, 6) NOT NULL,
    `longitude` DECIMAL(9, 6) NOT NULL,
    `temperature` DECIMAL(4, 2) NOT NULL,
    `salinity` DECIMAL(4, 2) NOT NULL,
    `depth` VARCHAR(30) NOT NULL,
    `species_count` INT DEFAULT 0,
    `color` VARCHAR(20) DEFAULT '#00B4D8',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_loc_type` (`type`),
    INDEX `idx_loc_station_id` (`station_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
