const User = require('../models/User');

// Link / update platform usernames
exports.linkPlatforms = async (req, res) => {
  try {
    const { platform, username } = req.body;
    const user = req.user;

    const allowed = ['leetcode', 'codeforces', 'codechef'];
    if (!allowed.includes(platform)) {
      return res.status(400).json({ message: 'Invalid platform' });
    }

    user.platforms[platform] = username;
    await user.save();

    return res.json({
      success: true,
      message: `${platform} linked successfully`,
      platforms: user.platforms,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Get current user's platforms
exports.getMyPlatforms = async (req, res) => {
  try {
    return res.json({
      success: true,
      platforms: req.user.platforms,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Unlink a platform
exports.unlinkPlatform = async (req, res) => {
  try {
    const user = req.user;
    const { platform } = req.params;

    const allowed = ['leetcode', 'codeforces', 'codechef'];
    if (!allowed.includes(platform)) {
      return res.status(400).json({ message: 'Invalid platform' });
    }

    user.platforms[platform] = '';
    await user.save();

    return res.status(200).json({
      success: true,
      message: `${platform} unlinked successfully`,
      platforms: user.platforms,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
