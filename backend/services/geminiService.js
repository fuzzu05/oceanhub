require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

// Ensure you have GEMINI_API_KEY in your .env file
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || 'YOUR_GEMINI_KEY' });

exports.generateInsights = async (regionData) => {
    try {
        if (!process.env.GEMINI_API_KEY) {
            return "AI Insights are currently disabled (Missing Gemini API Key).";
        }

        const prompt = `
        Analyze the following oceanographic and biodiversity data for the region: ${regionData.region_name}.
        Data:
        - Water Temperature: ${regionData.water_temp_celsius}°C
        - Wave Height: ${regionData.wave_height_meters}m
        - Salinity: ${regionData.salinity_ppt} ppt
        - Marine Species Present: ${JSON.stringify(regionData.marine_species)}
        - Fisheries Catch History: ${JSON.stringify(regionData.fisheries_data)}

        Please provide a short, 2-sentence insight about the current ecological state of this region, any potential risks (like overfishing or temperature anomalies), and what it means for biodiversity. Keep it concise for a map dashboard popup.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error('Error generating Gemini insights:', error);
        return "Unable to generate insights at this moment.";
    }
};
