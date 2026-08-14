const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');

// GET /api/location-data?lat=18.9&lng=72.8
router.get('/location-data', locationController.getLocationData);

// Future endpoints can be added here
// router.get('/fisheries', fisheriesController.getHistory);

module.exports = router;
