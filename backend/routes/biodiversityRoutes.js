const express = require('express');
const router = express.Router();
const biodiversityController = require('../controllers/biodiversityController');

router.get('/', biodiversityController.getBiodiversity);
router.get('/:id', biodiversityController.getBiodiversityById);

module.exports = router;
