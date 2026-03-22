const User = require('../models/User');
const LeetCodeStats = require('../models/LeetCodeStats');
const CodeforcesStats = require('../models/CodeforcesStats');
const CodeChefStats = require('../models/CodeChefStats');

function calculateScore({ leetcode, codeforces, codechef }) {
  const lc = (leetcode?.easySolved || 0) * 1 + (leetcode?.mediumSolved || 0) * 3 + (leetcode?.hardSolved || 0) * 5;
  const cf = (codeforces?.rating || 0) * 0.1;
  const cc = (codechef?.rating || 0) * 0.1;
  return Math.round(lc + cf + cc);
}

async function recomputeUserScore(userId) {
  const [user, leetcode, codeforces, codechef] = await Promise.all([
    User.findById(userId),
    LeetCodeStats.findOne({ user: userId }).lean(),
    CodeforcesStats.findOne({ user: userId }).lean(),
    CodeChefStats.findOne({ user: userId }).lean(),
  ]);

  if (!user) return null;

  const newScore = calculateScore({ leetcode, codeforces, codechef });
  const prev = user.ranking?.currentScore || 0;

  user.ranking = {
    previousScore: prev,
    currentScore: newScore,
    updatedAt: new Date(),
  };

  await user.save();
  return user.ranking;
}

module.exports = { recomputeUserScore };