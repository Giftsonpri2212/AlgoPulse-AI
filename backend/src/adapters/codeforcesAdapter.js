/**
 * codeforcesAdapter.js
 * Normalizes raw Codeforces DB data into a standard shape for the analytics engine.
 */
const CodeforcesStats = require('../models/CodeforcesStats');

async function getCodeforcesData(userId) {
  const raw = await CodeforcesStats.findOne({ user: userId }).lean();
  if (!raw) return null;

  const submissionCalendar = raw.submissionCalendar instanceof Map
    ? Object.fromEntries(raw.submissionCalendar.entries())
    : (raw.submissionCalendar || {});

  const ratingHistory = Array.isArray(raw.ratingHistory)
    ? raw.ratingHistory.map(r => ({
        contestName: r.contestName || r.contest || '',
        rating:      r.rating || r.newRating || 0,
        rank:        r.rank || 0,
        date:        r.date || null,
      }))
    : [];

  return {
    platform:          'codeforces',
    username:          raw.username,
    rating:            raw.rating         || 0,
    maxRating:         raw.maxRating      || 0,
    rank:              raw.rank           || 'unrated',
    maxRank:           raw.maxRank        || 'unrated',
    contestsCount:     raw.contestsCount  || 0,
    currentStreak:     raw.currentStreak  || 0,
    maxStreak:         raw.maxStreak      || 0,
    submissionCalendar,
    ratingHistory,
    lastUpdated:       raw.lastUpdated    || null,
  };
}

module.exports = { getCodeforcesData };
