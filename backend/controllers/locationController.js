const { supabase } = require('../config/db');
const { generateInsights } = require('../services/geminiService');

// Utility function to calculate distance in km using Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon/2) * Math.sin(dLon/2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
    return R * c; // Distance in km
}

exports.getLocationData = async (req, res) => {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
        return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    try {
        const targetLat = parseFloat(lat);
        const targetLng = parseFloat(lng);

        // Fetch all regions from the database
        // For a prototype, fetching all is fine. For production, use PostGIS spatial query.
        const { data: regions, error } = await supabase
            .from('unified_ocean_data')
            .select('*');

        if (error) throw error;
        if (!regions || regions.length === 0) {
            return res.status(404).json({ message: 'No ocean data available.' });
        }

        // Find the nearest region within its radius
        let nearestRegion = null;
        let minDistance = Infinity;

        for (const region of regions) {
            const distance = calculateDistance(targetLat, targetLng, parseFloat(region.center_lat), parseFloat(region.center_lng));
            if (distance < minDistance && distance <= region.radius_km) {
                minDistance = distance;
                nearestRegion = region;
            }
        }

        if (!nearestRegion) {
            return res.status(404).json({ message: 'No tracked ocean region within radius of this coordinate.' });
        }

        // Generate AI insights for this specific region
        const aiInsights = await generateInsights(nearestRegion);

        // Append AI insights to the response
        nearestRegion.ai_insights = aiInsights;

        res.json({
            success: true,
            distance_km: Math.round(minDistance),
            data: nearestRegion
        });

    } catch (err) {
        console.error('Error fetching location data:', err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
