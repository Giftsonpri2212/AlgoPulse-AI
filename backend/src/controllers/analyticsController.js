const LeetCodeStats = require('../models/LeetCodeStats');
const CodeforcesStats = require('../models/CodeforcesStats');
const Submission = require('../models/Submission');
const {
  difficultyDistribution,
  topicMastery,
  codingStreak,
  solvingVelocity,
  dailyVelocity,
  readinessScore,
  predictRating,
} = require('../services/analyticsService');
const { generateRecommendations } = require('../services/recommendationService');
const { computeFullAnalytics }    = require('../engine/analyticsEngine');
const cache = require('../services/cacheService');

/** GET /api/analytics/overview */
exports.getAnalyticsOverview = async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const cacheKey = `analytics:${userId}`;
    const cached = await cache.get(cacheKey);
    if (cached) return res.json({ success: true, data: cached, cached: true });

    const [lcStats, cfStats, submissions] = await Promise.all([
      LeetCodeStats.findOne({ user: req.user._id }).lean(),
      CodeforcesStats.findOne({ user: req.user._id }).lean(),
      Submission.find({ user: req.user._id }).sort({ timestamp: -1 }).limit(500).lean(),
    ]);

    const difficulty = difficultyDistribution(lcStats || {});

    // Convert tagCounts Map → plain object for topicMastery
    let tagCounts = null;
    if (lcStats?.tagCounts) {
      tagCounts = lcStats.tagCounts instanceof Map
        ? Object.fromEntries(lcStats.tagCounts.entries())
        : lcStats.tagCounts;
    }

    const topics     = topicMastery(submissions, tagCounts);
    // Use stored streaks from platform stats — Submission collection is not populated during sync
    const cfStreak   = cfStats?.currentStreak || 0;
    const lcStreak   = lcStats?.streak        || 0;
    const bestStreak = Math.max(cfStreak, lcStreak);
    const streak     = {
      current: bestStreak,
      longest: Math.max(cfStats?.maxStreak || 0, bestStreak),
      lc: lcStreak,
      cf: cfStreak,
    };

    // Use submissionCalendar for velocity (Submission collection is always empty)
    const calendarRaw = lcStats?.submissionCalendar || null;
    const calendar = calendarRaw instanceof Map
      ? Object.fromEntries(calendarRaw.entries())
      : calendarRaw;
    const velocity   = solvingVelocity(submissions, calendar);
    const rating     = cfStats?.rating || 0;
    const topicCov   = Math.min(topics.filter(t => t.mastery >= 40).length * (100 / 12), 100);
    const readiness  = readinessScore({
      totalSolved: lcStats?.totalSolved || 0,
      hardSolved:  lcStats?.hardSolved  || 0,
      rating,
      streak: streak.current,
      topicCoverage: topicCov,
    });

    // Per-platform rating predictions (separate, not combined)
    const cfRatingHist = Array.isArray(cfStats?.ratingHistory)
      ? cfStats.ratingHistory.map(r => r.rating || r.newRating || 0).filter(Boolean)
      : [];
    const lcRatingHist = Array.isArray(lcStats?.contestHistory)
      ? [...lcStats.contestHistory].reverse().map(c => c.rating || 0).filter(Boolean)
      : [];

    const cfPrediction = predictRating(cfRatingHist);
    const lcPrediction = predictRating(lcRatingHist);

    const data = { difficulty, topics, streak, velocity, dailyVelocity: dailyVelocity(calendar), readiness, cfPrediction, lcPrediction, rating };
    await cache.set(cacheKey, data, 300); // 5 min cache

    return res.json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/** GET /api/analytics/recommendations */
exports.getRecommendations = async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const cacheKey = `recs:${userId}`;
    const cached = await cache.get(cacheKey);
    if (cached) return res.json({ success: true, data: cached, cached: true });

    const [lcStats, submissions] = await Promise.all([
      LeetCodeStats.findOne({ user: req.user._id }).lean(),
      Submission.find({ user: req.user._id }).sort({ timestamp: -1 }).limit(500).lean(),
    ]);

    const topics = topicMastery(submissions, (() => {
      if (!lcStats?.tagCounts) return null;
      return lcStats.tagCounts instanceof Map
        ? Object.fromEntries(lcStats.tagCounts.entries())
        : lcStats.tagCounts;
    })());
    const recs = generateRecommendations(topics, {
      totalSolved: lcStats?.totalSolved || 0,
      hardSolved:  lcStats?.hardSolved  || 0,
    });

    await cache.set(cacheKey, recs, 600); // 10 min
    return res.json({ success: true, data: recs });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/** GET /api/analytics/heatmap — combined LC + CF activity */
exports.getHeatmap = async (req, res) => {
  try {
    const [lcStats, cfStats] = await Promise.all([
      LeetCodeStats.findOne({ user: req.user._id }).lean(),
      CodeforcesStats.findOne({ user: req.user._id }).lean(),
    ]);

    const dayMap = {}; // 'YYYY-MM-DD' → { lc: N, cf: N }

    // LC calendar: unix_timestamp → count
    if (lcStats?.submissionCalendar) {
      const entries = lcStats.submissionCalendar instanceof Map
        ? Array.from(lcStats.submissionCalendar.entries())
        : Object.entries(lcStats.submissionCalendar);
      entries.forEach(([ts, cnt]) => {
        const date = new Date(Number(ts) * 1000).toISOString().slice(0, 10);
        if (!dayMap[date]) dayMap[date] = { lc: 0, cf: 0 };
        dayMap[date].lc += Number(cnt);
      });
    }

    // CF calendar: 'YYYY-MM-DD' → count
    if (cfStats?.submissionCalendar) {
      const entries = cfStats.submissionCalendar instanceof Map
        ? Array.from(cfStats.submissionCalendar.entries())
        : Object.entries(cfStats.submissionCalendar);
      entries.forEach(([date, cnt]) => {
        if (!dayMap[date]) dayMap[date] = { lc: 0, cf: 0 };
        dayMap[date].cf += Number(cnt);
      });
    }

    const values = Object.entries(dayMap)
      .map(([date, { lc, cf }]) => ({ date, count: lc + cf, lc, cf }))
      .filter(v => v.count > 0);

    return res.json({ success: true, data: values });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};


exports.getReadiness = async (req, res) => {
  try {
    const [lcStats, cfStats, submissions] = await Promise.all([
      LeetCodeStats.findOne({ user: req.user._id }).lean(),
      CodeforcesStats.findOne({ user: req.user._id }).lean(),
      Submission.find({ user: req.user._id }).lean(),
    ]);

    const cfStreak  = cfStats?.currentStreak || 0;
    const lcStreak  = lcStats?.streak        || 0;
    const streak    = { current: Math.max(cfStreak, lcStreak) };

    let tagCounts = null;
    if (lcStats?.tagCounts) {
      tagCounts = lcStats.tagCounts instanceof Map
        ? Object.fromEntries(lcStats.tagCounts.entries())
        : lcStats.tagCounts;
    }
    const topics    = topicMastery(submissions, tagCounts);
    const topicCov = Math.min(topics.filter(t => t.mastery >= 40).length * (100 / 12), 100);
    const score    = readinessScore({
      totalSolved: lcStats?.totalSolved || 0,
      hardSolved:  lcStats?.hardSolved  || 0,
      rating:      cfStats?.rating      || 0,
      streak:      streak.current,
      topicCoverage: topicCov,
    });

    return res.json({ success: true, data: score });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/analytics/full
 * Single endpoint returning the complete analytics payload via the engine layer.
 * Controllers stay clean — all computation is in analyticsEngine.
 */
exports.getFullAnalytics = async (req, res) => {
  try {
    const userId   = req.user._id.toString();
    const cacheKey = `analytics:full:${userId}`;
    const cached   = await cache.get(cacheKey);
    if (cached) return res.json({ success: true, data: cached, cached: true });

    const data = await computeFullAnalytics(userId);
    await cache.set(cacheKey, data, 300); // 5 min
    return res.json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
