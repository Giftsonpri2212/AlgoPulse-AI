const CodeforcesStats = require('../models/CodeforcesStats');
const { fetchCodeforcesStats } = require('../services/codeforcesService');

exports.getCodeforcesStats = async (req, res) => {
  try {
    const user = req.user;

    if (!user.platforms.codeforces) {
      return res.status(400).json({ message: 'Codeforces username not linked' });
    }

    const statsData = await fetchCodeforcesStats(user.platforms.codeforces);

    let stats = await CodeforcesStats.findOne({ user: user._id });

    if (!stats) {
      stats = new CodeforcesStats({
        user: user._id,
        ...statsData
      });
    } else {
      Object.assign(stats, statsData);
      stats.lastUpdated = new Date();
    }

    await stats.save();

    res.json(stats);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
