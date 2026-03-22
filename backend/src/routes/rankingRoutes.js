const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const rankingController = require('../controllers/rankingController');

router.get('/leaderboard', authMiddleware, rankingController.getLeaderboard);
router.get('/my-rank', authMiddleware, rankingController.getMyRank);
router.post('/recompute-me', authMiddleware, rankingController.recomputeMe); // add

module.exports = router;
