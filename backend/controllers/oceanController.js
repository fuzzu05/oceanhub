const OceanModel = require('../models/oceanModel');

exports.getOceanData = async (req, res) => {
    try {
        const result = await OceanModel.getAll(req.query);
        return res.json({
            success: true,
            count: result.data.length,
            source: result.source,
            filters: req.query,
            data: result.data
        });
    } catch (err) {
        console.error('[oceanController] Error fetching ocean data:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve oceanographic measurements',
            error: err.message
        });
    }
};

exports.getOceanSummary = async (req, res) => {
    try {
        const result = await OceanModel.getSummary(req.query);
        return res.json({
            success: true,
            source: result.source,
            filters: req.query,
            summary: result.data
        });
    } catch (err) {
        console.error('[oceanController] Error fetching ocean summary:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to compute ocean metrics summary',
            error: err.message
        });
    }
};

exports.getOceanTrends = async (req, res) => {
    try {
        const trendData = await OceanModel.getTrends(req.query);
        return res.json({
            success: true,
            filters: req.query,
            trends: trendData
        });
    } catch (err) {
        console.error('[oceanController] Error fetching trends:', err);
        return res.status(500).json({
            success: false,
            message: 'Failed to retrieve ocean trends',
            error: err.message
        });
    }
};

exports.getOceanDataById = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await OceanModel.getById(id);
        return res.json({
            success: true,
            source: result.source,
            data: result.data
        });
    } catch (err) {
        console.error(`[oceanController] Error fetching ocean record ${id}:`, err);
        return res.status(500).json({
            success: false,
            message: `Failed to retrieve ocean record ${id}`,
            error: err.message
        });
    }
};
