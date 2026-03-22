function detectWeakTopics(topicCounts = {}) {
  const entries = Object.entries(topicCounts).filter(([, v]) => typeof v === 'number');
  if (!entries.length) return { weakTopics: [], summary: 'No topic data.' };

  const avg = entries.reduce((s, [, c]) => s + c, 0) / entries.length;
  const weakTopics = entries
    .filter(([, c]) => c < avg * 0.5)
    .map(([topic, count]) => ({ topic, count, severity: 'high' }));

  return {
    weakTopics,
    summary: weakTopics.length ? 'Imbalance detected.' : 'Distribution is balanced.',
  };
}

module.exports = { detectWeakTopics };