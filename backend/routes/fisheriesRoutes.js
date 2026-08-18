const express = require('express');
const router = express.Router();
const fisheriesController = require('../controllers/fisheriesController');

router.get('/', fisheriesController.getFisheries);
router.get('/:id', fisheriesController.getFisheriesById);

module.exports = router;
