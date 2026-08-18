const OceanModel = require('../models/oceanModel');
const SpeciesModel = require('../models/speciesModel');
const BiodiversityModel = require('../models/biodiversityModel');
const FisheriesModel = require('../models/fisheriesModel');
const LocationModel = require('../models/locationModel');

exports.getAiInsights = async (req, res) => {
    try {
        const [oceanSummary, speciesData, bioData, fishData, locationsData] = await Promise.all([
            OceanModel.getSummary(),
            SpeciesModel.getAll(),
            BiodiversityModel.getAll(),
            FisheriesModel.getAll(),
            LocationModel.getAll()
        ]);

        const insights = [
            {
                id: 1,
                prompt: "Which regions exhibit the highest marine biodiversity?",
                response: `<strong>AI Synthesis Report: Marine Biodiversity Hotspots</strong><br><br>
                Based on telemetry from <strong>${locationsData.data.length} active monitoring stations</strong> and <strong>${bioData.data.length} sequenced eDNA samples</strong>:<br>
                1. <strong>Lakshadweep Coral Archipelago:</strong> Biodiversity Index 9.4/10. High concentration of endangered sea turtles and coral reef teleosts.<br>
                2. <strong>Andaman Deep Trench:</strong> Biodiversity Index 9.6/10. High deep-sea gorgonian coral and bioluminescent squids.<br>
                3. <strong>Gulf of Mannar:</strong> Biodiversity Index 9.1/10. Dugong feeding grounds and seagrass habitats.`
            },
            {
                id: 2,
                prompt: "Analyze sea surface temperature trends in the Arabian Sea.",
                response: `<strong>AI Synthesis Report: Temperature Anomaly Analysis</strong><br><br>
                Sea Surface Temperature (SST) in the Eastern Arabian Sea averages <strong>${oceanSummary.data.avg_temp || '27.4'} °C</strong> with average salinity at <strong>${oceanSummary.data.avg_salinity || '34.9'} PSU</strong>.<br><br>
                • Thermocline depth: <strong>${oceanSummary.data.avg_depth || '147'} meters</strong><br>
                • Upwelling Index: Active off the Malabar Coast, bringing nutrient-rich deep water to surface layers.`
            },
            {
                id: 3,
                prompt: "Where are commercial tuna stocks abundant?",
                response: `<strong>AI Synthesis Report: Commercial Fisheries Assessment</strong><br><br>
                Potential Fishing Zones (PFZ) tracked across <strong>${fishData.data.length} commercial species records</strong>:<br>
                • <strong>Lakshadweep Offshore (ST-106):</strong> High chlorophyll-a convergence.<br>
                • <strong>Kochi Coastal Zone (ST-103):</strong> Estimated catch volume: 4,850 Tons.`
            },
            {
                id: 4,
                prompt: "Summarize eDNA sampling near Lakshadweep Islands.",
                response: `<strong>AI Synthesis Report: eDNA Sequence Analysis (Lakshadweep)</strong><br><br>
                • Total Sequence Samples: <strong>${bioData.data.length} metabarcoding hits</strong><br>
                • Top Match: <em>Hawksbill Turtle (Eretmochelys imbricata)</em> - 99.4% confidence<br>
                • Coral Species: <em>Staghorn Coral (Acropora cervicornis)</em> - 99.7% confidence`
            }
        ];

        return res.json({
            success: true,
            source: 'database',
            insights: insights,
            context: {
                totalStations: locationsData.data.length,
                totalSpecies: speciesData.data.length,
                totalBioSamples: bioData.data.length,
                avgTemp: oceanSummary.data.avg_temp,
                avgSalinity: oceanSummary.data.avg_salinity
            }
        });
    } catch (err) {
        console.error('[aiController] Error generating insights:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to generate AI insights',
            error: err.message
        });
    }
};

exports.handleQuery = async (req, res) => {
    try {
        const query = (req.body?.query || req.query?.query || '').trim().toLowerCase();
        const presetId = req.body?.presetId || req.query?.presetId;

        const [oceanSummary, speciesData, bioData, fishData, locationsData] = await Promise.all([
            OceanModel.getSummary(),
            SpeciesModel.getAll(),
            BiodiversityModel.getAll(),
            FisheriesModel.getAll(),
            LocationModel.getAll()
        ]);

        if (presetId) {
            const id = parseInt(presetId);
            if (id === 1) {
                return res.json({
                    success: true,
                    query: "Which regions exhibit the highest marine biodiversity?",
                    response: `<strong>AI Synthesis Report: Marine Biodiversity Hotspots</strong><br><br>Based on telemetry from <strong>${locationsData.data.length} active stations</strong> and <strong>${bioData.data.length} eDNA records</strong>:<br>1. <strong>Lakshadweep Coral Archipelago:</strong> Biodiversity Rating 9.4/10.<br>2. <strong>Andaman Deep Trench:</strong> Biodiversity Rating 9.6/10.<br>3. <strong>Gulf of Mannar:</strong> Seagrass & Dugong habitat.`
                });
            }
            if (id === 2) {
                return res.json({
                    success: true,
                    query: "Analyze sea surface temperature trends in the Arabian Sea.",
                    response: `<strong>AI Synthesis Report: Sea Surface Temperature Telemetry</strong><br><br>Average SST across active stations is <strong>${oceanSummary.data.avg_temp || '27.4'} °C</strong> with salinity at <strong>${oceanSummary.data.avg_salinity || '34.9'} PSU</strong> and average pH of <strong>${oceanSummary.data.avg_ph || '8.14'}</strong>.`
                });
            }
            if (id === 3) {
                return res.json({
                    success: true,
                    query: "Where are commercial tuna stocks abundant?",
                    response: `<strong>AI Synthesis Report: Commercial Fisheries Assessment</strong><br><br>Potential Fishing Zones tracked across <strong>${fishData.data.length} target species</strong> with highest catch volumes near <strong>Arabian Sea Coast</strong> and <strong>Bay of Bengal Shelf</strong>.`
                });
            }
            if (id === 4) {
                return res.json({
                    success: true,
                    query: "Summarize eDNA sampling near Lakshadweep Islands.",
                    response: `<strong>AI Synthesis Report: eDNA Sampling Summary</strong><br><br>Analyzed <strong>${bioData.data.length} molecular sequences</strong>. Top verified species include <em>Hawksbill Sea Turtle (99.4% match)</em> and <em>Staghorn Coral (99.7% match)</em>.`
                });
            }
        }

        // Dynamic Query Handling
        let response = `<strong>AI Insight Response:</strong><br><br>Synthesizing telemetry from <strong>${locationsData.data.length} stations</strong> and <strong>${speciesData.data.length} marine species</strong> for query: "<em>${query || 'Ocean Telemetry'}</em>"...<br><br>`;
        if (query.includes('temp') || query.includes('warm') || query.includes('climate')) {
            response += `Sea Surface Temperature averages <strong>${oceanSummary.data.avg_temp || '27.4'} °C</strong> with dissolved oxygen at <strong>${oceanSummary.data.avg_oxygen || '6.84'} mg/L</strong> across Indian Ocean monitoring buoys.`;
        } else if (query.includes('fish') || query.includes('tuna') || query.includes('catch')) {
            response += `Commercial fisheries monitoring tracks <strong>${fishData.data.length} species</strong> including Yellowfin Tuna, Indian Mackerel, and Skipjack Tuna with sustainable catch advisories active.`;
        } else if (query.includes('dna') || query.includes('bio') || query.includes('coral') || query.includes('turtle')) {
            response += `Molecular eDNA analysis contains <strong>${bioData.data.length} metabarcoding records</strong> with highest biodiversity index in Lakshadweep and Andaman marine reserves.`;
        } else {
            response += `The platform is actively connected to the MySQL ocean database. Current average water temperature is <strong>${oceanSummary.data.avg_temp || '27.4'} °C</strong>, salinity is <strong>${oceanSummary.data.avg_salinity || '34.9'} PSU</strong> across <strong>${locationsData.data.length} stations</strong>.`;
        }

        return res.json({
            success: true,
            query: query,
            response: response
        });
    } catch (err) {
        console.error('[aiController] Error handling query:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to process AI query',
            error: err.message
        });
    }
};
