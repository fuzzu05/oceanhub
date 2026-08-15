const { supabase } = require('../config/db');
const { generateInsights } = require('../services/geminiService');

exports.getLocationData = async (req, res) => {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
        return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    try {
        const targetLat = parseFloat(lat);
        const targetLng = parseFloat(lng);

        // Call the incredibly fast PostGIS RPC function we created in Supabase
        const { data: nearestRegions, error } = await supabase.rpc('find_nearest_ocean_data', {
            user_lat: targetLat,
            user_lng: targetLng
        });

        if (error) throw error;
        
        if (!nearestRegions || nearestRegions.length === 0) {
            return res.status(404).json({ message: 'No ocean data available.' });
        }

        const nearestRegion = nearestRegions[0];

        // Clean up the double-encoded JSON strings from the database 
        // so the frontend receives beautiful, structured JSON arrays instead of ugly text.
        try {
            if (typeof nearestRegion.marine_species === 'string') {
                nearestRegion.marine_species = JSON.parse(nearestRegion.marine_species);
            }
            if (typeof nearestRegion.fisheries_data === 'string') {
                nearestRegion.fisheries_data = JSON.parse(nearestRegion.fisheries_data);
            }
            if (typeof nearestRegion.edna_samples === 'string') {
                nearestRegion.edna_samples = JSON.parse(nearestRegion.edna_samples);
            }
        } catch (e) {
            console.error("Error parsing JSON fields:", e);
        }

        // Generate AI insights for this specific region
        const aiInsights = await generateInsights(nearestRegion);

        // Append AI insights to the response
        nearestRegion.ai_insights = aiInsights;

        res.json({
            success: true,
            data: nearestRegion
        });

    } catch (err) {
        console.error('Error fetching location data using PostGIS:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
