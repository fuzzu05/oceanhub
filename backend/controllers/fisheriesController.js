const FisheriesModel = require('../models/fisheriesModel');

exports.getFisheries = async (req, res) => {
    try {
        const result = await FisheriesModel.getAll(req.query);
        return res.json({
            success: true,
            count: result.data.length,
            source: result.source,
            filters: req.query,
            data: result.data
        });
    } catch (err) {
        console.error('[fisheriesController] Error fetching fisheries:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve commercial fisheries stocks',
            error: err.message
        });
    }
};

exports.getFisheriesById = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await FisheriesModel.getById(id);
        return res.json({
            success: true,
            source: result.source,
            data: result.data
        });
    } catch (err) {
        console.error(`[fisheriesController] Error fetching fisheries record ${id}:`, err);
        return res.status(500).json({
            success: false,
            message: `Failed to retrieve fisheries record ${id}`,
            error: err.message
        });
    }
};
