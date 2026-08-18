const express = require('express');
const router = express.Router();
const oceanController = require('../controllers/oceanController');

router.get('/', oceanController.getOceanData);
router.get('/summary', oceanController.getOceanSummary);
router.get('/trends', oceanController.getOceanTrends);
router.get('/:id', oceanController.getOceanDataById);

module.exports = router;
