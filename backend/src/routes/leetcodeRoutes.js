const express = require('express');
const router = express.Router();
const axios = require('axios');

// GET /api/leetcode/contest-history/:username
// Public — no auth needed, fetches directly from LC GraphQL
router.get('/contest-history/:username', async (req, res) => {
  const { username } = req.params;

  const query = `
    query contestHistory($username: String!) {
      userContestRanking(username: $username) {
        attendedContestsCount
        rating
        globalRanking
        totalParticipants
        topPercentage
        badge { name }
      }
      userContestRankingHistory(username: $username) {
        attended
        rating
        ranking
        problemsSolved
        totalProblems
        finishTimeInSeconds
        trendDirection
        contest {
          title
          startTime
        }
      }
    }
  `;

  try {
    const response = await axios.post(
      'https://leetcode.com/graphql',
      { query, variables: { username } },
      {
        headers: {
          'Content-Type': 'application/json',
          'Referer': 'https://leetcode.com',
          'User-Agent': 'Mozilla/5.0',
        },
        timeout: 15000,
      }
    );

    const ranking = response.data?.data?.userContestRanking || null;
    const historyRaw = response.data?.data?.userContestRankingHistory || [];

    // Only attended contests, oldest → newest so chart renders left-to-right
    const history = historyRaw
      .filter(c => c.attended)
      .sort((a, b) => (a.contest?.startTime || 0) - (b.contest?.startTime || 0))
      .map((c, i, arr) => {
        const prevRating = i > 0 ? arr[i - 1].rating : c.rating;
        return {
          title:          c.contest?.title || 'Contest',
          startTime:      c.contest?.startTime ? c.contest.startTime * 1000 : null,
          date:           c.contest?.startTime
            ? new Date(c.contest.startTime * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            : '—',
          rating:         Math.round(c.rating || 0),
          ratingChange:   Math.round((c.rating || 0) - prevRating),
          ranking:        c.ranking || 0,
          problemsSolved: c.problemsSolved || 0,
          totalProblems:  c.totalProblems || 0,
          trend:          c.trendDirection || 'NONE',
          finishTime:     c.finishTimeInSeconds || null,
        };
      });

    // Derived stats
    const bestRank    = history.length ? Math.min(...history.map(c => c.ranking)) : null;
    const avgRank     = history.length ? Math.round(history.reduce((s, c) => s + c.ranking, 0) / history.length) : null;
    const bestRating  = history.length ? Math.max(...history.map(c => c.rating))  : null;

    return res.json({
      success: true,
      data: {
        summary: {
          contestRating:     ranking ? Math.round(ranking.rating || 0) : 0,
          globalRanking:     ranking?.globalRanking || null,
          topPercentage:     ranking?.topPercentage || null,
          badge:             ranking?.badge?.name   || null,
          totalContests:     history.length,
          bestRank,
          avgRank,
          bestRating,
        },
        history, // oldest → newest (for chart)
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
