const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const ctrl = require('../controllers/analyticsController');
const skillCtrl = require('../controllers/skillController');

router.get('/overview',          authMiddleware, ctrl.getAnalyticsOverview);
router.get('/recommendations',   authMiddleware, ctrl.getRecommendations);
router.get('/readiness',         authMiddleware, ctrl.getReadiness);
router.get('/heatmap',           authMiddleware, ctrl.getHeatmap);
router.get('/full',              authMiddleware, ctrl.getFullAnalytics);
router.get('/skill-prediction',  authMiddleware, skillCtrl.getSkillPrediction);

module.exports = router;
