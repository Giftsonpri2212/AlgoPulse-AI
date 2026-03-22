const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const aiController = require('../controllers/aiController');

router.post('/analyze', authMiddleware, aiController.analyzeProfile);
router.post('/weakness-detection', authMiddleware, aiController.detectWeakness);
router.post('/roadmap', authMiddleware, aiController.generateRoadmap);
router.post('/doubt-solver', authMiddleware, aiController.solveDoubt);

module.exports = router;