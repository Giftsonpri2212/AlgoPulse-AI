/**
 * analyticsEngine.js
 * Orchestration layer — controllers delegate all computation here.
 *
 * Data flow:
 *   Controller
 *       ↓
 *   analyticsEngine   ← single entry point
 *       ↓
 *   Adapters (LC / CF / CC)  ← normalize DB data
 *       ↓
 *   analyticsService         ← pure calculations
 *       ↓
 *   insightEngine            ← AI-style insights
 *       ↓
 *   metricsRegistry          ← formula definitions
 */

const { getLeetCodeData }         = require('../adapters/leetcodeAdapter');
const { getCodeforcesData }       = require('../adapters/codeforcesAdapter');
const { getCodeChefData }         = require('../adapters/codechefAdapter');
const {
  difficultyDistribution,
  topicMastery,
  solvingVelocity,
  dailyVelocity,
  readinessScore,
  predictRating,
} = require('../services/analyticsService');
const { generateInsights }        = require('../insights/insightEngine');
const { generateRecommendations } = require('../services/recommendationService');
const metrics                     = require('../metrics/metricsRegistry');

/**
 * Fetches and computes the full analytics payload for a user.
 * @param {string} userId  MongoDB ObjectId string
 * @returns {object}       Full analytics payload
 */
async function computeFullAnalytics(userId) {
  // 1. Fetch normalized data from all adapters in parallel
  const [lc, cf, cc] = await Promise.all([
    getLeetCodeData(userId),
    getCodeforcesData(userId),
    getCodeChefData(userId),
  ]);

  // 2. Difficulty distribution
  const difficulty = difficultyDistribution(lc || {});

  // 3. Topic mastery (tiered: 1-5→20%, 6-15→40%, 16-30→60%, 31-60→80%, 60+→100%)
  const topics = topicMastery([], lc?.tagCounts || null);

  // 4. Streak — best across linked platforms
  const bestStreak = Math.max(lc?.streak || 0, cf?.currentStreak || 0);
  const streak = {
    current: bestStreak,
    longest: Math.max(cf?.maxStreak || 0, bestStreak),
  };

  // 5. Solving velocity
  const cal       = lc?.submissionCalendar || null;
  const velocity  = solvingVelocity([], cal);
  const dailyVel  = dailyVelocity(cal);

  // 6. Topic coverage (% of 12 core topics with mastery ≥ 40%)
  const topicCov = Math.min(
    topics.filter(t => t.mastery >= metrics.topicCoverage.masteryThreshold).length
    * (100 / metrics.topicCoverage.coreCount),
    100
  );

  // 7. Readiness score (adaptive: LC-only vs both platforms)
  const readiness = readinessScore({
    totalSolved:   lc?.totalSolved || 0,
    hardSolved:    lc?.hardSolved  || 0,
    rating:        cf?.rating      || 0,
    streak:        streak.current,
    topicCoverage: topicCov,
  });

  // 8. Per-platform rating predictions
  const cfRatingHist = (cf?.ratingHistory || []).map(r => r.rating).filter(Boolean);
  const lcRatingHist = (lc?.contestHistory || []).slice().reverse().map(c => c.rating || 0).filter(Boolean);
  const cfPrediction = predictRating(cfRatingHist);
  const lcPrediction = predictRating(lcRatingHist);

  // 9. Insight generation
  const insights = generateInsights({ lc, cf, cc, topics, streak, dailyVel, readiness });

  // 10. Practice recommendations
  const recommendations = generateRecommendations(topics, {
    totalSolved: lc?.totalSolved || 0,
    hardSolved:  lc?.hardSolved  || 0,
  });

  return {
    // Platform connection status
    platforms: {
      leetcode:   lc ? { linked: true,  username: lc.username  } : { linked: false },
      codeforces: cf ? { linked: true,  username: cf.username  } : { linked: false },
      codechef:   cc ? { linked: true,  username: cc.username  } : { linked: false },
    },
    // High-level summary numbers
    summary: {
      totalSolved:   lc?.totalSolved        || 0,
      easySolved:    lc?.easySolved         || 0,
      mediumSolved:  lc?.mediumSolved       || 0,
      hardSolved:    lc?.hardSolved         || 0,
      cfRating:      cf?.rating             || 0,
      ccRating:      cc?.rating             || 0,
      streak:        streak.current,
      topicCoverage: Math.round(topicCov),
    },
    difficulty,
    topics,
    streak,
    velocity,
    dailyVelocity:  dailyVel,
    readiness,
    cfPrediction,
    lcPrediction,
    insights,
    recommendations,
    rating: cf?.rating || 0,
    // Metric definitions so the frontend can render accurate tooltips
    metricDefs: {
      readiness:       metrics.readinessScore,
      leaderboard:     metrics.leaderboardScore,
      topicMastery:    metrics.topicMastery,
      solvingVelocity: metrics.solvingVelocity,
      codingStreak:    metrics.codingStreak,
    },
  };
}

module.exports = { computeFullAnalytics };
