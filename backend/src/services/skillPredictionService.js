/**
 * Skill Prediction AI Service
 * Simple weighted analytics model combining LeetCode, Codeforces, and CodeChef signals.
 */

/**
 * Compute skill score (0–100) from user analytics.
 */
function computeSkillScore({
  totalSolved    = 0,
  hardSolved     = 0,
  topicCoverage  = 0,
  solvingVelocity = 0,
  cfRating       = 0,
  ccRating       = 0,
}) {
  const raw =
    (totalSolved   / 500)  * 30 +
    (hardSolved    / 150)  * 20 +
    (topicCoverage / 100)  * 15 +
    (solvingVelocity / 10) * 15 +
    (cfRating      / 2500) * 10 +
    (ccRating      / 2500) * 10;

  return Math.min(100, Math.max(0, Math.round(raw)));
}

/**
 * Main prediction function.
 * @param {object} features
 * @returns {{ skillScore, predictedRating, predicted3MonthRating, predicted6MonthRating, trend }}
 */
function predictSkill({
  totalSolved     = 0,
  hardSolved      = 0,
  topicCoverage   = 0,
  solvingVelocity = 0,
  cfRating        = 0,
  ccRating        = 0,
  contestTrend    = 0,
}) {
  const skillScore      = computeSkillScore({ totalSolved, hardSolved, topicCoverage, solvingVelocity, cfRating, ccRating });
  const predictedRating = Math.round((cfRating * 0.5) + (ccRating * 0.2) + (skillScore * 10));

  // If CF contest history is weak/flat, fall back to LeetCode activity-based growth
  let effectiveTrend = contestTrend;
  if (!effectiveTrend || effectiveTrend === 0) {
    effectiveTrend = (totalSolved / 200) + (hardSolved / 40) + solvingVelocity;
  }
  effectiveTrend = Math.round(effectiveTrend);

  const predicted3MonthRating = Math.round(predictedRating + effectiveTrend * 3);
  const predicted6MonthRating = Math.round(predictedRating + effectiveTrend * 6);

  const trend =
    effectiveTrend > 5  ? 'improving' :
    effectiveTrend < -5 ? 'declining' :
    'stable';

  return { skillScore, predictedRating, predicted3MonthRating, predicted6MonthRating, trend };
}

module.exports = { predictSkill, computeSkillScore };


