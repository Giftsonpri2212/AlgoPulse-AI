const express = require('express');
const router = express.Router();

const platformController = require('../controllers/platformController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/link', authMiddleware, platformController.linkPlatforms);
router.get('/me', authMiddleware, platformController.getMyPlatforms);
router.delete('/unlink/:platform', authMiddleware, platformController.unlinkPlatform);

module.exports = router;

