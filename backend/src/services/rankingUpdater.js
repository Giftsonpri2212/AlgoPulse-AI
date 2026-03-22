const Ranking = require('../models/Ranking');
const LeetCodeStats = require('../models/LeetCodeStats');
const CodeforcesStats = require('../models/CodeforcesStats');
const CodeChefStats = require('../models/CodeChefStats');

const {
  calculateLeetCodeScore,
  calculateCodeforcesScore,
  calculateCodeChefScore
} = require('./rankingService');

exports.updateRankings = async () => {
  const users = await LeetCodeStats.find();

  for (const lcStats of users) {
    const userId = lcStats.user;

    const leetcodeScore = calculateLeetCodeScore(lcStats);

    const cfStats = await CodeforcesStats.findOne({ user: userId });
    const codeforcesScore = cfStats
      ? calculateCodeforcesScore(cfStats)
      : 0;

    const ccStats = await CodeChefStats.findOne({ user: userId });
    const codechefScore = ccStats
      ? calculateCodeChefScore(ccStats)
      : 0;

    let ranking = await Ranking.findOne({ user: userId });
    if (!ranking) ranking = new Ranking({ user: userId });

    ranking.leetcodeScore = leetcodeScore;
    ranking.codeforcesScore = codeforcesScore;
    ranking.codechefScore = codechefScore;

    ranking.totalScore =
      leetcodeScore + codeforcesScore + codechefScore;

    ranking.lastUpdated = new Date();
    await ranking.save();
  }

  // Assign ranks
  const all = await Ranking.find().sort({ totalScore: -1 });

  for (let i = 0; i < all.length; i++) {
    all[i].rank = i + 1;
    await all[i].save();
  }

  console.log('🏆 Rankings updated (LeetCode + Codeforces + CodeChef)');
};
