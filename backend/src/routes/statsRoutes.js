const express = require('express');
const router = express.Router();

const statsController = require('../controllers/statsController');
const authMiddleware = require('../middleware/authMiddleware');

// GET /api/stats routes
router.get('/leetcode', authMiddleware, statsController.getLeetCodeStats);
router.get('/codeforces', authMiddleware, statsController.getCodeforcesStats);
router.get('/codechef', authMiddleware, statsController.getCodeChefStats);
router.get('/combined', authMiddleware, statsController.getCombinedStats);
router.get('/overview', authMiddleware, statsController.getAllPlatformStats);
router.post('/refresh', authMiddleware, statsController.refreshMyStats);

module.exports = router;
