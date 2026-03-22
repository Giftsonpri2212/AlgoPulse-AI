const LeetCodeStats    = require('../models/LeetCodeStats');
const CodeforcesStats  = require('../models/CodeforcesStats');
const CodeChefStats    = require('../models/CodeChefStats');
const { computeSkillScore } = require('../services/skillPredictionService');
const { topicMastery, dailyVelocity } = require('../services/analyticsService');

function getContestTrend(ratingHistory = []) {
  const ratings = ratingHistory
    .slice(-5)
    .map(r => Number(r.rating ?? r.newRating ?? 0))
    .filter(r => r > 0);
  if (ratings.length < 2) return 0;
  return Math.round((ratings[ratings.length - 1] - ratings[0]) / (ratings.length - 1));
}

function buildForecast(currentRating, rawTrend, fallbackTrend) {
  let trend = rawTrend || 0;
  if (!trend) trend = fallbackTrend;
  trend = Math.round(trend);

  const predicted3Month = Math.round(currentRating + trend * 3);
  const predicted6Month = Math.round(currentRating + trend * 6);
  const trendLabel = trend > 5 ? 'improving' : trend < -5 ? 'declining' : 'stable';

  return { currentRating, predicted3Month, predicted6Month, trend: trendLabel, delta: trend };
}

/** GET /api/analytics/skill-prediction */
exports.getSkillPrediction = async (req, res) => {
  try {
    const [lcStats, cfStats, ccStats] = await Promise.all([
      LeetCodeStats.findOne({ user: req.user._id }).lean(),
      CodeforcesStats.findOne({ user: req.user._id }).lean(),
      CodeChefStats.findOne({ user: req.user._id }).lean(),
    ]);

    // Topic coverage from LC tag counts
    let tagCounts = null;
    if (lcStats?.tagCounts) {
      tagCounts = lcStats.tagCounts instanceof Map
        ? Object.fromEntries(lcStats.tagCounts.entries())
        : lcStats.tagCounts;
    }
    const topics   = topicMastery([], tagCounts);
    const topicCov = Math.min(topics.filter(t => t.mastery >= 40).length * (100 / 12), 100);

    const calendar  = lcStats?.submissionCalendar || null;
    const velocity  = dailyVelocity(calendar);

    const totalSolved = lcStats?.totalSolved || 0;
    const hardSolved  = lcStats?.hardSolved  || 0;
    const cfRating    = cfStats?.rating      || 0;
    const ccRating    = ccStats?.rating      || 0;

    // Combined skill score using all platform signals
    const skillScore = computeSkillScore({ totalSolved, hardSolved, topicCoverage: topicCov, solvingVelocity: velocity, cfRating, ccRating });

    // LC activity fallback trend (used when platform has no contest history)
    const lcFallbackTrend = (totalSolved / 200) + (hardSolved / 40) + velocity;

    // ── Per-platform predictions ──────────────────────────────────────────────
    // LeetCode: uses LC contest rating + LC activity trend fallback
    const lcContestRatings = Array.isArray(lcStats?.contestHistory)
      ? [...lcStats.contestHistory].reverse().map(c => ({ rating: c.rating || 0 }))
      : [];
    const lcContestTrend = getContestTrend(lcContestRatings);
    const lcCurrentRating = lcStats?.contestRating || 0;
    const lc = lcCurrentRating > 0
      ? buildForecast(lcCurrentRating, lcContestTrend, lcFallbackTrend)
      : null;

    // Codeforces: uses CF rating history trend
    const cfContestTrend = getContestTrend(cfStats?.ratingHistory || []);
    const cf = cfRating > 0
      ? buildForecast(cfRating, cfContestTrend, lcFallbackTrend)
      : null;

    // CodeChef: no contest history stored — use skill-based estimate
    const ccEstimated = Math.round((ccRating * 0.8) + (skillScore * 5));
    const cc = ccRating > 0
      ? buildForecast(ccEstimated, 0, lcFallbackTrend)
      : null;

    // Combined view: best available current rating or skill-based estimate
    const combinedBase = Math.round((cfRating * 0.5) + (ccRating * 0.2) + (skillScore * 10));
    const combined = buildForecast(combinedBase, cfContestTrend, lcFallbackTrend);

    return res.json({
      success: true,
      data: {
        skillScore,
        combined,    // { currentRating, predicted3Month, predicted6Month, trend, delta }
        platforms: {
          lc: lc || { currentRating: null, trend: 'not_linked' },
          cf: cf || { currentRating: null, trend: 'not_linked' },
          cc: cc || { currentRating: null, trend: 'not_linked' },
        },
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
