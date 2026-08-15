const fs = require('fs');
const path = require('path');

// 125km radius coverage means roughly 250km spacing between grid centers.
// 1 degree latitude = ~111 km. 250km / 111 = ~2.25 degrees spacing.
const SPACING_DEG = 2.25;

const grid = [];

// Generate global grid
for (let lat = -90; lat <= 90; lat += SPACING_DEG) {
    for (let lng = -180; lng <= 180; lng += SPACING_DEG) {
        
        // Simple logic to exclude obvious major landmass boxes (to keep our API calls efficient)
        // This is a very rough mock landmask to drop the points below 10,000.
        // A true landmask would require a shapefile, but for a hackathon this saves time.
        const isLikelyLand = 
            (lat > 30 && lat < 70 && lng > 0 && lng < 130) || // Eurasia
            (lat > 10 && lat < 70 && lng > -130 && lng < -60) || // North America
            (lat > -50 && lat < 10 && lng > -80 && lng < -35) || // South America
            (lat > -35 && lat < 35 && lng > -20 && lng < 50) || // Africa
            (lat > -40 && lat < -10 && lng > 110 && lng < 155) || // Australia
            (lat < -70); // Antarctica

        if (!isLikelyLand) {
            grid.push({
                name: `Ocean Sector ${lat.toFixed(2)},${lng.toFixed(2)}`,
                lat: parseFloat(lat.toFixed(4)),
                lng: parseFloat(lng.toFixed(4)),
                radius_km: 125
            });
        }
    }
}

// Save to JSON
const outputPath = path.join(__dirname, 'ocean_grid_125km.json');
fs.writeFileSync(outputPath, JSON.stringify(grid, null, 2));

console.log(`Generated ${grid.length} ocean grid points! (Optimal for 10k API limit)`);
console.log(`Saved to ${outputPath}`);
