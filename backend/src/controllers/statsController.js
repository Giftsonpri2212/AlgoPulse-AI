const LeetCodeStats = require('../models/LeetCodeStats');
const CodeforcesStats = require('../models/CodeforcesStats');
const CodeChefStats = require('../models/CodeChefStats');

const { fetchLeetCodeStats } = require('../services/leetcodeService');
const { fetchCodeforcesStats } = require('../services/codeforcesService');
const { fetchCodeChefStats } = require('../services/codechefService');
const { recomputeUserScore } = require('../services/rankingRecomputeService');

const { getCodeforcesStats } = require('./codeforcesController');
const { getCodeChefStats } = require('./codechefController');

exports.getLeetCodeStats = async (req, res) => {
  try {
    const user = req.user;

    if (!user.platforms.leetcode) {
      return res.status(400).json({ message: 'LeetCode username not linked' });
    }

    const statsData = await fetchLeetCodeStats(user.platforms.leetcode);

    // Use findOneAndUpdate + $set so Mongoose Map fields are properly serialized
    const stats = await LeetCodeStats.findOneAndUpdate(
      { user: user._id },
      { $set: { ...statsData, lastUpdated: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json(stats);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getCodeforcesStats = getCodeforcesStats;
exports.getCodeChefStats = getCodeChefStats;

// new: unified overview of all platforms
exports.getAllPlatformStats = async (req, res) => {
  try {
    const user = req.user;

    const [leetcode, codeforces, codechef] = await Promise.all([
      LeetCodeStats.findOne({ user: user._id }).lean(),
      CodeforcesStats.findOne({ user: user._id }).lean(),
      CodeChefStats.findOne({ user: user._id }).lean(),
    ]);

    const data = {
      leetcode: {
        linked: !!user.platforms.leetcode,
        stats: leetcode || null,
      },
      codeforces: {
        linked: !!user.platforms.codeforces,
        stats: codeforces || null,
      },
      codechef: {
        linked: !!user.platforms.codechef,
        stats: codechef || null,
      },
      lastUpdated: new Date(),
    };

    return res.status(200).json({
      success: true,
      data,
      message: 'All platform stats overview',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch overview',
      error: error.message,
    });
  }
};

exports.getCombinedStats = async (req, res) => {
  try {
    const user = req.user;
    const [lc, cf] = await Promise.all([
      LeetCodeStats.findOne({ user: user._id }).lean(),
      CodeforcesStats.findOne({ user: user._id }).lean(),
    ]);

    const totalSolved = (lc?.totalSolved || 0) + (cf?.problemsSolved || 0);
    const ratingHistory = Array.isArray(cf?.ratingHistory)
      ? cf.ratingHistory.map(r => ({
          contest: r.contestName || `C${r.contestId}`,
          rating: r.rating,
          date: r.date,
        }))
      : [];

    return res.json({
      success: true,
      data: {
        totalSolved,
        rating: cf?.rating || 0,
        rank: cf?.rank || null,
        lcRanking: lc?.ranking || null,
        easySolved: lc?.easySolved || 0,
        mediumSolved: lc?.mediumSolved || 0,
        hardSolved: lc?.hardSolved || 0,
        ratingHistory,
        linkedPlatforms: {
          leetcode: !!user.platforms?.leetcode,
          codeforces: !!user.platforms?.codeforces,
          codechef: !!user.platforms?.codechef,
        },
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


exports.refreshMyStats = async (req, res) => {
  try {
    const user = req.user;

    const result = {
      leetcode: { synced: false, reason: null },
      codeforces: { synced: false, reason: null },
      codechef: { synced: false, reason: null },
      refreshedAt: new Date(),
    };

    // LeetCode refresh — use $set so Map fields (submissionCalendar, tagCounts) are persisted correctly
    if (user.platforms.leetcode) {
      const statsData = await fetchLeetCodeStats(user.platforms.leetcode);
      await LeetCodeStats.findOneAndUpdate(
        { user: user._id },
        { $set: { ...statsData, lastUpdated: new Date() } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      result.leetcode.synced = true;
      result.leetcode.reason = null;
    } else {
      result.leetcode.reason = 'LeetCode not linked';
    }

    // Codeforces refresh
    if (user.platforms.codeforces) {
      try {
        const statsData = await fetchCodeforcesStats(user.platforms.codeforces);
        await CodeforcesStats.findOneAndUpdate(
          { user: user._id },
          { $set: { ...statsData, lastUpdated: new Date() } },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        result.codeforces.synced = true;
        result.codeforces.reason = null;
      } catch (err) {
        result.codeforces.reason = err.message;
      }
    } else {
      result.codeforces.reason = 'Codeforces not linked';
    }

    // CodeChef refresh
    if (user.platforms.codechef) {
      try {
        const statsData = await fetchCodeChefStats(user.platforms.codechef);
        await CodeChefStats.findOneAndUpdate(
          { user: user._id },
          { $set: { ...statsData, lastUpdated: new Date() } },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        result.codechef.synced = true;
        result.codechef.reason = null;
      } catch (err) {
        result.codechef.reason = err.message;
      }
    } else {
      result.codechef.reason = 'CodeChef not linked';
    }

    await recomputeUserScore(user._id);

    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
