/**
 * metricsRegistry.js
 * Single source of truth for all metric definitions, weights, and descriptions.
 * Both the analytics engine and frontend tooltips derive from this.
 */

const metrics = {

  readinessScore: {
    id: 'readinessScore',
    name: 'Interview Readiness',
    description: 'Composite score (0–100) reflecting how prepared you are for technical interviews.',
    withCF: {
      weights: { solved: 25, hard: 25, cfRating: 25, streak: 10, coverage: 15 },
      formula: '(solved/500)×25 + (hard/150)×25 + (cfRating/2500)×25 + (streak/60)×10 + (coverage/100)×15',
      note: 'Used when Codeforces is linked.',
    },
    lcOnly: {
      weights: { solved: 40, hard: 30, streak: 15, coverage: 15 },
      formula: '(solved/500)×40 + (hard/150)×30 + (streak/60)×15 + (coverage/100)×15',
      note: 'Used when only LeetCode is linked (no CF penalty).',
    },
    thresholds: { ready: 70, intermediate: 40 },
  },

  leaderboardScore: {
    id: 'leaderboardScore',
    name: 'Leaderboard Score',
    description: 'Cross-platform competitive programming score used for global ranking.',
    formula: 'easy×1 + medium×3 + hard×5 + cfRating×0.1 + ccRating×0.1',
    weights: {
      leetcode: { easy: 1, medium: 3, hard: 5 },
      codeforces: { perRating: 0.1 },
      codechef: { perRating: 0.1 },
    },
  },

  topicMastery: {
    id: 'topicMastery',
    name: 'Topic Mastery',
    description: 'How deeply you have practiced each DSA topic based on problems solved.',
    tiers: [
      { min: 0,  max: 0,  label: 'Not started', pct: 0   },
      { min: 1,  max: 5,  label: 'Beginner',    pct: 20  },
      { min: 6,  max: 15, label: 'Learning',     pct: 40  },
      { min: 16, max: 30, label: 'Practicing',   pct: 60  },
      { min: 31, max: 60, label: 'Proficient',   pct: 80  },
      { min: 61, max: Infinity, label: 'Expert', pct: 100 },
    ],
    weakThreshold: 40,
    coreTopics: [
      'array', 'string', 'dynamic-programming', 'graph', 'tree',
      'binary-search', 'greedy', 'backtracking', 'hash-table',
      'two-pointers', 'stack', 'heap',
    ],
  },

  solvingVelocity: {
    id: 'solvingVelocity',
    name: 'Solving Velocity',
    description: 'Average submissions per active day over the last 30 days. Active day = a day you solved at least one problem. Reflects real solving intensity.',
    window: 30,
  },

  codingStreak: {
    id: 'codingStreak',
    name: 'Coding Streak',
    description: 'Number of consecutive days with at least one accepted submission. Missing a day resets the streak to 0.',
  },

  topicCoverage: {
    id: 'topicCoverage',
    name: 'Topic Coverage',
    description: 'Percentage of the 12 core DSA interview topics where mastery ≥ 40%.',
    coreCount: 12,
    masteryThreshold: 40,
  },

  contestRating: {
    cf: {
      name: 'Codeforces Rating',
      description: 'ELO-style rating updated after each rated contest. Tiers: Newbie (<1200), Pupil (1200–1399), Specialist (1400–1599), Expert (1600–1899), Candidate Master (1900–2099), Master (2100+).',
    },
    lc: {
      name: 'LeetCode Contest Rating',
      description: 'Rating starting at 1500, updated based on performance relative to other contestants in weekly/biweekly contests.',
    },
    cc: {
      name: 'CodeChef Rating',
      description: 'Star-based rating system: 1★ (<1200) through 7★ (2500+).',
    },
  },

};

module.exports = metrics;
