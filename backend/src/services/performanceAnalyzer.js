function classifySkill({ rating = 0, totalSolved = 0, contestCount = 0 }) {
  if (rating >= 1800 || totalSolved >= 700) return 'Advanced';
  if (rating >= 1400 || totalSolved >= 250 || contestCount >= 10) return 'Intermediate';
  return 'Beginner';
}

function normalizeProfile(payload = {}) {
  return {
    totalSolved: payload.totalSolved || 0,
    easySolved: payload.easySolved || 0,
    mediumSolved: payload.mediumSolved || 0,
    hardSolved: payload.hardSolved || 0,
    rating: payload.rating || 0,
    contestCount: payload.contestCount || 0,
    weakTopics: payload.weakTopics || [],
    recentTrend: payload.recentTrend || 'stable',
    skill: classifySkill(payload),
  };
}

module.exports = { classifySkill, normalizeProfile };