const cron = require('node-cron');

const User = require('../models/User');
const LeetCodeStats = require('../models/LeetCodeStats');
const CodeforcesStats = require('../models/CodeforcesStats');
const CodeChefStats = require('../models/CodeChefStats');

const { fetchLeetCodeStats } = require('../services/leetcodeService');
const { fetchCodeforcesStats } = require('../services/codeforcesService');
const { fetchCodeChefStats } = require('../services/codechefService');

const { updateRankings } = require('../services/rankingUpdater');

const startLeetCodeCron = () => {
  // Runs every 6 hours
  cron.schedule('0 */6 * * *', async () => {
    console.log('⏰ Running 6-hour platform refresh job...');

    try {
      const users = await User.find();

      for (const user of users) {

        // ===== LeetCode =====
        if (user.platforms.leetcode) {
          try {
            const data = await fetchLeetCodeStats(user.platforms.leetcode);

            let stats = await LeetCodeStats.findOne({ user: user._id });
            if (!stats) stats = new LeetCodeStats({ user: user._id });

            Object.assign(stats, data);
            stats.lastUpdated = new Date();
            await stats.save();

            console.log(`✅ LeetCode updated: ${user.platforms.leetcode}`);
          } catch (err) {
            console.log(`❌ LeetCode failed: ${user.platforms.leetcode}`);
          }
        }

        // ===== Codeforces =====
        if (user.platforms.codeforces) {
          try {
            const data = await fetchCodeforcesStats(user.platforms.codeforces);

            let stats = await CodeforcesStats.findOne({ user: user._id });
            if (!stats) stats = new CodeforcesStats({ user: user._id });

            Object.assign(stats, data);
            stats.lastUpdated = new Date();
            await stats.save();

            console.log(`✅ Codeforces updated: ${user.platforms.codeforces}`);
          } catch (err) {
            console.log(`❌ Codeforces failed: ${user.platforms.codeforces}`);
          }
        }

        // ===== CodeChef =====
        if (user.platforms.codechef) {
          try {
            const data = await fetchCodeChefStats(user.platforms.codechef);

            let stats = await CodeChefStats.findOne({ user: user._id });
            if (!stats) stats = new CodeChefStats({ user: user._id });

            Object.assign(stats, data);
            stats.lastUpdated = new Date();
            await stats.save();

            console.log(`✅ CodeChef updated: ${user.platforms.codechef}`);
          } catch (err) {
            console.log(`❌ CodeChef failed: ${user.platforms.codechef}`);
          }
        }
      }

      // 🔥 Update rankings ONCE after all platforms
      await updateRankings();
      console.log('🏆 Rankings updated');

      console.log('✅ Daily platform refresh completed');

    } catch (error) {
      console.error('❌ Cron job error:', error.message);
    }
  });
};

module.exports = startLeetCodeCron;
