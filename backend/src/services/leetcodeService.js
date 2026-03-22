const axios = require('axios');

exports.fetchLeetCodeStats = async (username) => {
  const curYear  = new Date().getFullYear();
  const prevYear = curYear - 1;

  const query = `
    query getUserProfile($username: String!) {
      matchedUser(username: $username) {
        username
        submitStatsGlobal {
          acSubmissionNum {
            difficulty
            count
          }
        }
        profile {
          ranking
        }
        currentYear: userCalendar(year: ${curYear}) {
          submissionCalendar
          totalActiveDays
          streak
        }
        prevYear: userCalendar(year: ${prevYear}) {
          submissionCalendar
        }
        tagProblemCounts {
          advanced {
            tagName
            problemsSolved
          }
          intermediate {
            tagName
            problemsSolved
          }
          fundamental {
            tagName
            problemsSolved
          }
        }
      }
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

  const response = await axios.post(
    'https://leetcode.com/graphql',
    { query, variables: { username } },
    { headers: { 'Content-Type': 'application/json', 'Referer': 'https://leetcode.com' } }
  );

  const userData = response.data.data.matchedUser;
  if (!userData) throw new Error('LeetCode user not found');

  const stats    = userData.submitStatsGlobal.acSubmissionNum;
  const calendar = userData.currentYear;   // renamed alias
  const prevCal  = userData.prevYear;
  const contestInfo = response.data.data.userContestRanking || {};
  const contestHistoryRaw = response.data.data.userContestRankingHistory || [];

  // Merge both years so the heatmap covers a full 365-day window
  let submissionCalendar = {};
  try {
    const cur  = JSON.parse(calendar?.submissionCalendar  || '{}');
    const prev = JSON.parse(prevCal?.submissionCalendar   || '{}');
    submissionCalendar = { ...prev, ...cur };
  } catch (_) {}

  const tagCounts = {};
  const tagSections = userData.tagProblemCounts || {};
  ['fundamental', 'intermediate', 'advanced'].forEach(section => {
    (tagSections[section] || []).forEach(({ tagName, problemsSolved }) => {
      if (problemsSolved > 0) {
        const key = tagName.toLowerCase().replace(/\s+/g, '-');
        tagCounts[key] = (tagCounts[key] || 0) + problemsSolved;
      }
    });
  });

  return {
    username:            userData.username,
    totalSolved:         stats.find(s => s.difficulty === 'All').count,
    easySolved:          stats.find(s => s.difficulty === 'Easy').count,
    mediumSolved:        stats.find(s => s.difficulty === 'Medium').count,
    hardSolved:          stats.find(s => s.difficulty === 'Hard').count,
    ranking:             userData.profile.ranking,
    submissionCalendar,
    totalActiveDays:     calendar?.totalActiveDays || 0,
    streak:              calendar?.streak || 0,
    tagCounts,
    // Contest stats
    contestRating:       Math.round(contestInfo.rating || 0),
    contestRanking:      contestInfo.globalRanking || 0,
    contestsAttended:    contestInfo.attendedContestsCount || 0,
    contestTopPct:       contestInfo.topPercentage || null,
    contestBadge:        contestInfo.badge?.name || null,
    // Per-contest history (only attended ones, newest first)
    contestHistory:      contestHistoryRaw
      .filter(c => c.attended)
      .sort((a, b) => (b.contest?.startTime || 0) - (a.contest?.startTime || 0))
      .map(c => ({
        title:        c.contest?.title || "Contest",
        startTime:    c.contest?.startTime ? new Date(c.contest.startTime * 1000) : null,
        rating:       Math.round(c.rating || 0),
        ranking:      c.ranking || 0,
        problemsSolved: c.problemsSolved || 0,
        totalProblems:  c.totalProblems || 0,
        trend:        c.trendDirection || "NONE",
      })),
  };
};
