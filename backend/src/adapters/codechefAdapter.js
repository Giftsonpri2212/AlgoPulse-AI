/**
 * codechefAdapter.js
 * Normalizes raw CodeChef DB data into a standard shape for the analytics engine.
 */
const CodeChefStats = require('../models/CodeChefStats');

async function getCodeChefData(userId) {
  const raw = await CodeChefStats.findOne({ user: userId }).lean();
  if (!raw) return null;

  return {
    platform:      'codechef',
    username:      raw.username,
    rating:        raw.rating        || 0,
    highestRating: raw.highestRating || 0,
    stars:         raw.stars         || null,
    globalRank:    raw.globalRank    || null,
    countryRank:   raw.countryRank   || null,
    contestsCount: raw.contestsCount || 0,
    solved:        raw.solved        || 0,
    lastUpdated:   raw.lastUpdated   || null,
  };
}

module.exports = { getCodeChefData };
