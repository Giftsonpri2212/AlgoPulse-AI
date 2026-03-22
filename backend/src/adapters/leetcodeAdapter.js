/**
 * leetcodeAdapter.js
 * Normalizes raw LeetCode DB data into a standard shape for the analytics engine.
 */
const LeetCodeStats = require('../models/LeetCodeStats');

async function getLeetCodeData(userId) {
  const raw = await LeetCodeStats.findOne({ user: userId }).lean();
  if (!raw) return null;

  const tagCounts = raw.tagCounts instanceof Map
    ? Object.fromEntries(raw.tagCounts.entries())
    : (raw.tagCounts || {});

  const submissionCalendar = raw.submissionCalendar instanceof Map
    ? Object.fromEntries(raw.submissionCalendar.entries())
    : (raw.submissionCalendar || {});

  return {
    platform:         'leetcode',
    username:         raw.username,
    totalSolved:      raw.totalSolved      || 0,
    easySolved:       raw.easySolved       || 0,
    mediumSolved:     raw.mediumSolved     || 0,
    hardSolved:       raw.hardSolved       || 0,
    ranking:          raw.ranking          || 0,
    streak:           raw.streak           || 0,
    totalActiveDays:  raw.totalActiveDays  || 0,
    submissionCalendar,
    tagCounts,
    contestRating:    raw.contestRating    || 0,
    contestRanking:   raw.contestRanking   || 0,
    contestsAttended: raw.contestsAttended || 0,
    contestTopPct:    raw.contestTopPct    ?? null,
    contestBadge:     raw.contestBadge     || null,
    contestHistory:   Array.isArray(raw.contestHistory) ? raw.contestHistory : [],
    lastUpdated:      raw.lastUpdated      || null,
  };
}

module.exports = { getLeetCodeData };
