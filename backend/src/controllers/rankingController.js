const User = require('../models/User');
const LeetCodeStats = require('../models/LeetCodeStats');
const CodeforcesStats = require('../models/CodeforcesStats');
const CodeChefStats = require('../models/CodeChefStats');
const { recomputeUserScore } = require('../services/rankingRecomputeService'); // add

// scoring weights
const WEIGHTS = {
  leetcode: { easy: 1, medium: 3, hard: 5 },
  codeforces: { perRating: 0.1 },
  codechef: { perRating: 0.1 },
};

function calculateScore({ leetcode, codeforces, codechef }) {
  let score = 0;

  if (leetcode) {
    score += (leetcode.easySolved || 0) * WEIGHTS.leetcode.easy;
    score += (leetcode.mediumSolved || 0) * WEIGHTS.leetcode.medium;
    score += (leetcode.hardSolved || 0) * WEIGHTS.leetcode.hard;
  }

  if (codeforces) {
    score += (codeforces.rating || 0) * WEIGHTS.codeforces.perRating;
  }

  if (codechef) {
    score += (codechef.rating || 0) * WEIGHTS.codechef.perRating;
  }

  return Math.round(score);
}

exports.getLeaderboard = async (req, res) => {
  try {
    const { college } = req.query;
    let users = await User.find({}).lean();
    if (college) {
      users = users.filter(u => u.college && u.college.toLowerCase().includes(college.toLowerCase()));
    }

    const ranked = await Promise.all(
      users.map(async (user) => {
        const [leetcode, codeforces, codechef] = await Promise.all([
          LeetCodeStats.findOne({ user: user._id }).lean(),
          CodeforcesStats.findOne({ user: user._id }).lean(),
          CodeChefStats.findOne({ user: user._id }).lean(),
        ]);

        const score = calculateScore({ leetcode, codeforces, codechef });
        const totalSolved = (leetcode?.totalSolved || 0) + (codeforces?.problemsSolved || 0) + (codechef?.solved || 0);
        const streak = leetcode?.streak || 0;

        return {
          _id: user._id,
          name: user.name,
          college: user.college || '',
          platforms: user.platforms,
          score,
          totalSolved,
          streak,
          rating: codeforces?.rating || 0,
        };
      })
    );

    ranked.sort((a, b) => b.score - a.score);

    return res.status(200).json({ success: true, data: ranked });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyRank = async (req, res) => {
  try {
    const users = await User.find({}).lean();

    const scored = await Promise.all(
      users.map(async (user) => {
        const [leetcode, codeforces, codechef] = await Promise.all([
          LeetCodeStats.findOne({ user: user._id }).lean(),
          CodeforcesStats.findOne({ user: user._id }).lean(),
          CodeChefStats.findOne({ user: user._id }).lean(),
        ]);

        return {
          _id: user._id.toString(),
          score: calculateScore({ leetcode, codeforces, codechef }),
        };
      })
    );

    scored.sort((a, b) => b.score - a.score);

    const userId = req.user._id.toString();
    const rank = scored.findIndex((u) => u._id === userId) + 1;
    const myScore = scored.find((u) => u._id === userId)?.score || 0;

    return res.status(200).json({
      success: true,
      data: { rank, score: myScore, total: scored.length },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// add
exports.recomputeMe = async (req, res) => {
  try {
    const result = await recomputeUserScore(req.user._id);
    if (!result) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Ranking recomputed',
      data: result,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
