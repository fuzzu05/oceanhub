const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

router.get('/insights', aiController.getAiInsights);
router.get('/query', aiController.handleQuery);
router.post('/query', aiController.handleQuery);

module.exports = router;
