const CodeChefStats = require('../models/CodeChefStats');
const { fetchCodeChefStats } = require('../services/codechefService');

exports.getCodeChefStats = async (req, res) => {
  try {
    const user = req.user;

    if (!user.platforms.codechef) {
      return res.status(400).json({ message: 'CodeChef username not linked' });
    }

    const statsData = await fetchCodeChefStats(user.platforms.codechef);

    let stats = await CodeChefStats.findOne({ user: user._id });

    if (!stats) {
      stats = new CodeChefStats({
        user: user._id,
        ...statsData
      });
    } else {
      Object.assign(stats, statsData);
      stats.lastUpdated = new Date();
    }

    await stats.save();
    return res.json(stats);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
