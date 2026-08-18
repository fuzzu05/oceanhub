const SpeciesModel = require('../models/speciesModel');

exports.getSpecies = async (req, res) => {
    try {
        const result = await SpeciesModel.getAll(req.query);
        return res.json({
            success: true,
            count: result.data.length,
            source: result.source,
            filters: req.query,
            data: result.data
        });
    } catch (err) {
        console.error('[speciesController] Error fetching species:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve species catalog',
            error: err.message
        });
    }
};

exports.getSpeciesById = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await SpeciesModel.getById(id);
        return res.json({
            success: true,
            source: result.source,
            data: result.data
        });
    } catch (err) {
        console.error(`[speciesController] Error fetching species ${id}:`, err);
        return res.status(500).json({
            success: false,
            message: `Failed to retrieve species record ${id}`,
            error: err.message
        });
    }
};
