/**
 * recommendationService.js
 * Rule-based problem recommendation engine.
 * Detects weak topics and recommends curated problems.
 */

const PROBLEM_BANK = {
  // Keys match CORE_TOPICS in analyticsService.js (LC tagProblemCounts names)
  'array': [
    { name: 'Two Sum', difficulty: 'Easy', link: 'https://leetcode.com/problems/two-sum/' },
    { name: 'Maximum Subarray', difficulty: 'Medium', link: 'https://leetcode.com/problems/maximum-subarray/' },
    { name: 'Product of Array Except Self', difficulty: 'Medium', link: 'https://leetcode.com/problems/product-of-array-except-self/' },
    { name: 'Trapping Rain Water', difficulty: 'Hard', link: 'https://leetcode.com/problems/trapping-rain-water/' },
  ],
  'string': [
    { name: 'Valid Anagram', difficulty: 'Easy', link: 'https://leetcode.com/problems/valid-anagram/' },
    { name: 'Longest Substring Without Repeating', difficulty: 'Medium', link: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/' },
    { name: 'Group Anagrams', difficulty: 'Medium', link: 'https://leetcode.com/problems/group-anagrams/' },
    { name: 'Minimum Window Substring', difficulty: 'Hard', link: 'https://leetcode.com/problems/minimum-window-substring/' },
  ],
  'dynamic-programming': [
    { name: 'Climbing Stairs', difficulty: 'Easy', link: 'https://leetcode.com/problems/climbing-stairs/' },
    { name: 'Coin Change', difficulty: 'Medium', link: 'https://leetcode.com/problems/coin-change/' },
    { name: 'Longest Common Subsequence', difficulty: 'Medium', link: 'https://leetcode.com/problems/longest-common-subsequence/' },
    { name: 'Edit Distance', difficulty: 'Hard', link: 'https://leetcode.com/problems/edit-distance/' },
  ],
  'graph': [
    { name: 'Number of Islands', difficulty: 'Medium', link: 'https://leetcode.com/problems/number-of-islands/' },
    { name: 'Course Schedule', difficulty: 'Medium', link: 'https://leetcode.com/problems/course-schedule/' },
    { name: 'Rotten Oranges', difficulty: 'Medium', link: 'https://leetcode.com/problems/rotting-oranges/' },
    { name: 'Word Ladder', difficulty: 'Hard', link: 'https://leetcode.com/problems/word-ladder/' },
  ],
  'tree': [
    { name: 'Invert Binary Tree', difficulty: 'Easy', link: 'https://leetcode.com/problems/invert-binary-tree/' },
    { name: 'Binary Tree Level Order Traversal', difficulty: 'Medium', link: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
    { name: 'Lowest Common Ancestor', difficulty: 'Medium', link: 'https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-tree/' },
    { name: 'Serialize and Deserialize Binary Tree', difficulty: 'Hard', link: 'https://leetcode.com/problems/serialize-and-deserialize-binary-tree/' },
  ],
  'binary-search': [
    { name: 'Binary Search', difficulty: 'Easy', link: 'https://leetcode.com/problems/binary-search/' },
    { name: 'Search in Rotated Sorted Array', difficulty: 'Medium', link: 'https://leetcode.com/problems/search-in-rotated-sorted-array/' },
    { name: 'Find Minimum in Rotated Sorted Array', difficulty: 'Medium', link: 'https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/' },
    { name: 'Median of Two Sorted Arrays', difficulty: 'Hard', link: 'https://leetcode.com/problems/median-of-two-sorted-arrays/' },
  ],
  'greedy': [
    { name: 'Jump Game', difficulty: 'Medium', link: 'https://leetcode.com/problems/jump-game/' },
    { name: 'Gas Station', difficulty: 'Medium', link: 'https://leetcode.com/problems/gas-station/' },
    { name: 'Task Scheduler', difficulty: 'Medium', link: 'https://leetcode.com/problems/task-scheduler/' },
    { name: 'Candy', difficulty: 'Hard', link: 'https://leetcode.com/problems/candy/' },
  ],
  'backtracking': [
    { name: 'Subsets', difficulty: 'Medium', link: 'https://leetcode.com/problems/subsets/' },
    { name: 'Permutations', difficulty: 'Medium', link: 'https://leetcode.com/problems/permutations/' },
    { name: 'N-Queens', difficulty: 'Hard', link: 'https://leetcode.com/problems/n-queens/' },
    { name: 'Word Search', difficulty: 'Medium', link: 'https://leetcode.com/problems/word-search/' },
  ],
  'hash-table': [
    { name: 'Two Sum', difficulty: 'Easy', link: 'https://leetcode.com/problems/two-sum/' },
    { name: 'Top K Frequent Elements', difficulty: 'Medium', link: 'https://leetcode.com/problems/top-k-frequent-elements/' },
    { name: 'Longest Consecutive Sequence', difficulty: 'Medium', link: 'https://leetcode.com/problems/longest-consecutive-sequence/' },
    { name: 'Subarray Sum Equals K', difficulty: 'Medium', link: 'https://leetcode.com/problems/subarray-sum-equals-k/' },
  ],
  'two-pointers': [
    { name: 'Valid Palindrome', difficulty: 'Easy', link: 'https://leetcode.com/problems/valid-palindrome/' },
    { name: '3Sum', difficulty: 'Medium', link: 'https://leetcode.com/problems/3sum/' },
    { name: 'Container With Most Water', difficulty: 'Medium', link: 'https://leetcode.com/problems/container-with-most-water/' },
    { name: 'Trapping Rain Water', difficulty: 'Hard', link: 'https://leetcode.com/problems/trapping-rain-water/' },
  ],
  'stack': [
    { name: 'Valid Parentheses', difficulty: 'Easy', link: 'https://leetcode.com/problems/valid-parentheses/' },
    { name: 'Min Stack', difficulty: 'Medium', link: 'https://leetcode.com/problems/min-stack/' },
    { name: 'Daily Temperatures', difficulty: 'Medium', link: 'https://leetcode.com/problems/daily-temperatures/' },
    { name: 'Largest Rectangle in Histogram', difficulty: 'Hard', link: 'https://leetcode.com/problems/largest-rectangle-in-histogram/' },
  ],
  'heap': [
    { name: 'Kth Largest Element', difficulty: 'Medium', link: 'https://leetcode.com/problems/kth-largest-element-in-an-array/' },
    { name: 'Top K Frequent Elements', difficulty: 'Medium', link: 'https://leetcode.com/problems/top-k-frequent-elements/' },
    { name: 'Find Median from Data Stream', difficulty: 'Hard', link: 'https://leetcode.com/problems/find-median-from-data-stream/' },
    { name: 'Merge K Sorted Lists', difficulty: 'Hard', link: 'https://leetcode.com/problems/merge-k-sorted-lists/' },
  ],
};

const ALL_TOPICS = Object.keys(PROBLEM_BANK);

/**
 * Given topic mastery array [{topic, mastery}], detect weak topics
 * and build a daily plan.
 */
function generateRecommendations(topicMasteryArr = [], { totalSolved = 0, hardSolved = 0 } = {}) {
  // Determine skill level
  let skillLevel = 'Beginner';
  if (totalSolved >= 300 || hardSolved >= 50) skillLevel = 'Advanced';
  else if (totalSolved >= 100 || hardSolved >= 10) skillLevel = 'Intermediate';

  // Weak = mastery < 50 (i.e. solved < 50 problems in that topic)
  const masteredMap = Object.fromEntries(topicMasteryArr.map(t => [t.topic, t.mastery]));
  const weakTopics = ALL_TOPICS.filter(t => (masteredMap[t] || 0) < 50);

  // Pick top 4 weak topics for daily plan
  const todayTopics = weakTopics.slice(0, 4);
  if (todayTopics.length < 4) {
    ALL_TOPICS.forEach(t => { if (todayTopics.length < 4 && !todayTopics.includes(t)) todayTopics.push(t); });
  }

  const dailyPlan = todayTopics.map(topic => {
    const problems = PROBLEM_BANK[topic] || [];
    const filtered = skillLevel === 'Beginner'
      ? problems.filter(p => p.difficulty !== 'Hard')
      : skillLevel === 'Advanced'
        ? problems.filter(p => p.difficulty !== 'Easy')
        : problems;
    return {
      topic,
      mastery: masteredMap[topic] || 0,
      problem: filtered[Math.floor(Math.random() * filtered.length)] || problems[0],
    };
  }).filter(d => d.problem);

  // Full recommended list by weak topics
  const recommendations = weakTopics.flatMap(topic =>
    (PROBLEM_BANK[topic] || []).slice(0, 2).map(p => ({ ...p, topic, mastery: masteredMap[topic] || 0 }))
  ).slice(0, 12);

  return {
    skillLevel,
    weakTopics: weakTopics.slice(0, 6),
    dailyPlan,
    recommendations,
  };
}

module.exports = { generateRecommendations };
