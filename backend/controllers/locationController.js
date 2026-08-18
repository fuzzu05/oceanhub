const LocationModel = require('../models/locationModel');

exports.getLocations = async (req, res) => {
    try {
        const result = await LocationModel.getAll(req.query);
        return res.json({
            success: true,
            count: result.data.length,
            source: result.source,
            filters: req.query,
            data: result.data
        });
    } catch (err) {
        console.error('[locationController] Error fetching locations:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve GIS station coordinates',
            error: err.message
        });
    }
};

exports.getLocationById = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await LocationModel.getById(id);
        return res.json({
            success: true,
            source: result.source,
            data: result.data
        });
    } catch (err) {
        console.error(`[locationController] Error fetching location ${id}:`, err);
        return res.status(500).json({
            success: false,
            message: `Failed to retrieve location ${id}`,
            error: err.message
        });
    }
};
