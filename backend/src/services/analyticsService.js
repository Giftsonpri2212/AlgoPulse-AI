/**
 * analyticsService.js
 * Computes: difficulty distribution, topic mastery, streak, velocity,
 * interview readiness score, and contest rating prediction.
 */

const TOPIC_WEIGHTS = {
  arrays: 1, strings: 1, 'hash-table': 1,
  'dynamic-programming': 3, graphs: 3, trees: 2,
  'binary-search': 2, greedy: 2, 'two-pointers': 1.5,
  backtracking: 2.5, 'bit-manipulation': 2, math: 1,
  sorting: 1, recursion: 1.5, 'linked-list': 1.5,
  'stack': 1.5, 'queue': 1.5, heap: 2, trie: 2.5,
};

/** Difficulty distribution from LeetCode stats */
function difficultyDistribution({ easySolved = 0, mediumSolved = 0, hardSolved = 0 }) {
  const total = easySolved + mediumSolved + hardSolved;
  if (!total) return { easy: 0, medium: 0, hard: 0, total: 0 };
  return {
    easy: Math.round((easySolved / total) * 100),
    medium: Math.round((mediumSolved / total) * 100),
    hard: Math.round((hardSolved / total) * 100),
    total,
    easySolved, mediumSolved, hardSolved,
  };
}

/**
 * Core DSA topics that must always appear in topic mastery,
 * even if count = 0. These are the topics interviewers test.
 * Keys match LeetCode tagProblemCounts tag names exactly.
 */
const CORE_TOPICS = [
  'array', 'string', 'dynamic-programming', 'graph', 'tree',
  'binary-search', 'greedy', 'backtracking', 'hash-table',
  'two-pointers', 'stack', 'heap',
];

/**
 * Topic mastery from LeetCode tagCounts.
 * Tiered formula: 1–5→20%, 6–15→40%, 16–30→60%, 31–60→80%, 60+→100%
 * CORE_TOPICS always appear even if count = 0 (so weak topics are visible).
 * Non-core topics with real data are appended after core topics.
 */
function masteryLevel(count) {
  if (count >= 60) return 100;
  if (count >= 31) return 80;
  if (count >= 16) return 60;
  if (count >= 6)  return 40;
  if (count >= 1)  return 20;
  return 0;
}

function topicMastery(submissions = [], tagCounts = null) {

  // Build count map from tagCounts (primary) or fallback
  const countMap = {};

  if (tagCounts && typeof tagCounts === 'object') {
    Object.entries(tagCounts).forEach(([tag, v]) => {
      const n = Number(v);
      if (n > 0) countMap[tag] = n;
    });
  } else {
    submissions.forEach(s => {
      (s.topicTags || []).forEach(tag => {
        countMap[tag] = (countMap[tag] || 0) + 1;
      });
    });
  }

  // Start with core topics (always present, 0 if never solved)
  const result = CORE_TOPICS.map(topic => ({
    topic,
    count: countMap[topic] || 0,
    mastery: masteryLevel(countMap[topic] || 0),
    core: true,
  }));

  // Append non-core topics that have real data (top 4 extra)
  Object.entries(countMap)
    .filter(([tag]) => !CORE_TOPICS.includes(tag))
    .sort(([, a], [, b]) => b - a)
    .slice(0, 4)
    .forEach(([tag, count]) => {
      result.push({ topic: tag, count, mastery: masteryLevel(count), core: false });
    });

  return result;
}

/** Coding streak: consecutive days with accepted submissions */
function codingStreak(submissions = []) {
  if (!submissions.length) return { current: 0, longest: 0 };

  const days = new Set(
    submissions
      .filter(s => s.status === 'Accepted')
      .map(s => new Date(s.timestamp).toISOString().slice(0, 10))
  );

  const sorted = Array.from(days).sort((a, b) => b.localeCompare(a));
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  let current = 0;
  if (sorted[0] === today || sorted[0] === yesterday) {
    let prev = sorted[0];
    current = 1;
    for (let i = 1; i < sorted.length; i++) {
      const expected = new Date(new Date(prev).getTime() - 86400000).toISOString().slice(0, 10);
      if (sorted[i] === expected) { current++; prev = sorted[i]; }
      else break;
    }
  }

  let longest = 0, run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const expected = new Date(new Date(sorted[i - 1]).getTime() - 86400000).toISOString().slice(0, 10);
    if (sorted[i] === expected) { run++; longest = Math.max(longest, run); }
    else run = 1;
  }
  longest = Math.max(longest, current);

  return { current, longest };
}

/**
 * Weekly solving velocity using submissionCalendar.
 * Each week shows: total submissions + active days (days where count > 0).
 * This reflects real intensity — 10 submissions in 1 day ≠ 10 submissions spread over 10 days.
 */
function solvingVelocity(submissions = [], submissionCalendar = null) {
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const end   = new Date(Date.now() - i * 7 * 86400000);
    const start = new Date(end.getTime() - 7 * 86400000);
    return { label: `W${8 - i}`, start, end, count: 0, activeDays: 0 };
  }).reverse();

  if (submissionCalendar && typeof submissionCalendar === 'object') {
    const calEntries = submissionCalendar instanceof Map
      ? Array.from(submissionCalendar.entries())
      : Object.entries(submissionCalendar);

    calEntries.forEach(([ts, cnt]) => {
      const t = new Date(Number(ts) * 1000);
      const w = weeks.find(w => t >= w.start && t < w.end);
      if (w && Number(cnt) > 0) {
        w.count += Number(cnt);
        w.activeDays += 1;
      }
    });
  } else {
    submissions.filter(s => s.status === 'Accepted').forEach(s => {
      const t = new Date(s.timestamp);
      const w = weeks.find(w => t >= w.start && t < w.end);
      if (w) w.count++;
    });
  }

  return weeks.map(({ label, count, activeDays }) => ({ label, count, activeDays }));
}

/**
 * Interview readiness score 0–100.
 * If CF rating is 0 (not linked), redistributes that weight to LC components
 * so LC-only users are not penalised.
 *
 * With CF:    solved×25 + hard×25 + cfRating×25 + streak×10 + topics×15
 * LC-only:    solved×40 + hard×30 + streak×15  + topics×15
 */
function readinessScore({ totalSolved = 0, hardSolved = 0, rating = 0, streak = 0, topicCoverage = 0 }) {
  const solvedNorm  = Math.min(totalSolved / 500, 1);
  const hardNorm    = Math.min(hardSolved  / 150, 1);
  const streakNorm  = Math.min(streak      /  60, 1);
  const topicNorm   = Math.min(topicCoverage / 100, 1);

  let score;
  if (rating > 0) {
    // Both platforms linked
    const ratingNorm = Math.min(rating / 2500, 1);
    score = Math.round(
      solvedNorm  * 25 +
      hardNorm    * 25 +
      ratingNorm  * 25 +
      streakNorm  * 10 +
      topicNorm   * 15
    );
  } else {
    // LC-only: redistribute CF weight to solved + hard + streak
    score = Math.round(
      solvedNorm  * 40 +
      hardNorm    * 30 +
      streakNorm  * 15 +
      topicNorm   * 15
    );
  }

  let level;
  if (score >= 70) level = 'Interview Ready 🚀';
  else if (score >= 40) level = 'Intermediate 📈';
  else level = 'Beginner 🌱';

  return { score, level };
}

/**
 * Daily solving velocity: avg submissions per active day over last 30 calendar days.
 * Entries are unix timestamp strings (seconds) → count.
 */
function dailyVelocity(submissionCalendar = null) {
  if (!submissionCalendar) return 0;

  const entries = submissionCalendar instanceof Map
    ? Array.from(submissionCalendar.entries())
    : Object.entries(submissionCalendar);

  if (!entries.length) return 0;

  const cutoff = Date.now() - 30 * 86400 * 1000;
  const last30 = entries
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .filter(([ts]) => Number(ts) * 1000 >= cutoff);

  const total      = last30.reduce((sum, [, cnt]) => sum + Number(cnt), 0);
  const activeDays = last30.filter(([, cnt]) => Number(cnt) > 0).length;

  if (activeDays === 0) return 0;
  return Math.round((total / activeDays) * 10) / 10;
}

/** Contest rating prediction using simple moving average */
function predictRating(ratingHistory = []) {
  if (!ratingHistory.length) return { predicted: null, range: null };

  const recent = ratingHistory.slice(-5);
  const avg = recent.reduce((s, v) => s + v, 0) / recent.length;
  const last = recent[recent.length - 1];
  const trend = recent.length >= 2 ? recent[recent.length - 1] - recent[0] : 0;
  const delta = Math.round(trend / recent.length);

  const predicted = Math.round(avg + delta);
  return {
    predicted,
    range: [predicted - 30, predicted + 30],
    trend: delta > 0 ? 'improving' : delta < 0 ? 'declining' : 'stable',
    last,
  };
}

module.exports = {
  difficultyDistribution,
  topicMastery,
  codingStreak,
  solvingVelocity,
  dailyVelocity,
  readinessScore,
  predictRating,
};
