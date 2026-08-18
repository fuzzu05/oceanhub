const BiodiversityModel = require('../models/biodiversityModel');

exports.getBiodiversity = async (req, res) => {
    try {
        const result = await BiodiversityModel.getAll(req.query);
        return res.json({
            success: true,
            count: result.data.length,
            source: result.source,
            filters: req.query,
            data: result.data
        });
    } catch (err) {
        console.error('[biodiversityController] Error fetching biodiversity:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve molecular biodiversity data',
            error: err.message
        });
    }
};

exports.getBiodiversityById = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await BiodiversityModel.getById(id);
        return res.json({
            success: true,
            source: result.source,
            data: result.data
        });
    } catch (err) {
        console.error(`[biodiversityController] Error fetching biodiversity record ${id}:`, err);
        return res.status(500).json({
            success: false,
            message: `Failed to retrieve biodiversity record ${id}`,
            error: err.message
        });
    }
};
