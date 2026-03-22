// LeetCode
exports.calculateLeetCodeScore = (stats) => {
  return (
    (stats.totalSolved || 0) * 1 +
    (stats.easySolved || 0) * 0.5 +
    (stats.mediumSolved || 0) * 1.5 +
    (stats.hardSolved || 0) * 3 +
    (stats.ranking ? (500000 - stats.ranking) * 0.01 : 0)
  );
};

// Codeforces
exports.calculateCodeforcesScore = (stats) => {
  return (
    (stats.rating || 0) * 2 +
    (stats.problemsSolved || 0) * 5 +
    (stats.contestsCount || 0) * 10
  );
};

// CodeChef
exports.calculateCodeChefScore = (stats) => {
  return (
    (stats.rating || 0) * 1.5 +
    (stats.globalRank ? (100000 - stats.globalRank) * 0.02 : 0)
  );
};
