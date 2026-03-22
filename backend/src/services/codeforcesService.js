const axios = require('axios');

// Use contestId+index as canonical CF problem key — this matches Codeforces' own problem identity
function problemKey(sub) {
  return `${sub.problem.contestId}-${sub.problem.index}`;
}

// Compute max and current consecutive-day streak from a sorted array of Date objects (ASC)
function computeStreaks(dates) {
  if (!dates.length) return { currentStreak: 0, maxStreak: 0 };

  // Deduplicate to one entry per calendar day (UTC)
  const days = [...new Set(dates.map(d => {
    const dt = new Date(d);
    return `${dt.getUTCFullYear()}-${dt.getUTCMonth()}-${dt.getUTCDate()}`;
  }))].sort();

  let maxStreak = 1, streak = 1;
  for (let i = 1; i < days.length; i++) {
    const prev = new Date(days[i - 1]);
    const curr = new Date(days[i]);
    const diffDays = Math.round((curr - prev) / 86400000);
    if (diffDays === 1) {
      streak++;
      if (streak > maxStreak) maxStreak = streak;
    } else {
      streak = 1;
    }
  }

  // currentStreak: count backwards from today
  const todayStr = (() => {
    const now = new Date();
    return `${now.getUTCFullYear()}-${now.getUTCMonth()}-${now.getUTCDate()}`;
  })();
  const yesterdayStr = (() => {
    const y = new Date(Date.now() - 86400000);
    return `${y.getUTCFullYear()}-${y.getUTCMonth()}-${y.getUTCDate()}`;
  })();

  let currentStreak = 0;
  const lastDay = days[days.length - 1];
  if (lastDay === todayStr || lastDay === yesterdayStr) {
    currentStreak = 1;
    for (let i = days.length - 2; i >= 0; i--) {
      const prev = new Date(days[i]);
      const next = new Date(days[i + 1]);
      const diff = Math.round((next - prev) / 86400000);
      if (diff === 1) currentStreak++;
      else break;
    }
  }

  return { currentStreak, maxStreak };
}

exports.fetchCodeforcesStats = async (username) => {
  // 1. User info
  const infoRes = await axios.get(
    `https://codeforces.com/api/user.info?handles=${encodeURIComponent(username)}`,
    { timeout: 15000 }
  );
  if (infoRes.data.status !== 'OK') throw new Error('Codeforces user not found');
  const userInfo = infoRes.data.result[0];

  // 2. All submissions — must pass count=10000, CF default is only 10
  const statusRes = await axios.get(
    `https://codeforces.com/api/user.status?handle=${encodeURIComponent(username)}&count=10000`,
    { timeout: 20000 }
  );
  const submissions = Array.isArray(statusRes.data.result) ? statusRes.data.result : [];

  console.log(`[CF] ${username}: total submissions = ${submissions.length}`);

  const now = Date.now();
  const oneYearAgo  = now - 365 * 86400 * 1000;
  const oneMonthAgo = now - 30  * 86400 * 1000;

  // Unique problems per time window (use problem name as key — same problem in gym vs contest = same problem)
  const allSolved      = new Set();
  const lastYearSolved = new Set();
  const lastMonthSolved = new Set();
  const acDates = []; // dates of first-AC for streak calc

  // Track which problems are already counted (first AC only for streak)
  const firstAcSeen = new Set();

  submissions.forEach(sub => {
    if (sub.verdict !== 'OK') return;
    const key  = problemKey(sub);
    const tsMs = sub.creationTimeSeconds * 1000;

    allSolved.add(key);
    if (tsMs >= oneYearAgo)  lastYearSolved.add(key);
    if (tsMs >= oneMonthAgo) lastMonthSolved.add(key);

    // For streak: record date of each AC submission (not just first, so streaks are based on active days)
    acDates.push(new Date(tsMs));
  });

  const problemsSolved      = allSolved.size;
  const problemsSolvedLastYear  = lastYearSolved.size;
  const problemsSolvedLastMonth = lastMonthSolved.size;

  acDates.sort((a, b) => a - b);
  const { currentStreak, maxStreak } = computeStreaks(acDates);

  // Build daily activity calendar (YYYY-MM-DD → count) for heatmap
  const submissionCalendar = {};
  acDates.forEach(date => {
    const key = date.toISOString().slice(0, 10);
    submissionCalendar[key] = (submissionCalendar[key] || 0) + 1;
  });

  console.log(`[CF] ${username}: solved=${problemsSolved} lastYear=${problemsSolvedLastYear} lastMonth=${problemsSolvedLastMonth} streak=${currentStreak} maxStreak=${maxStreak}`);

  // 3. Rating history
  let ratingHistory = [];
  let contestsCount = 0;
  try {
    const ratingRes = await axios.get(
      `https://codeforces.com/api/user.rating?handle=${encodeURIComponent(username)}`,
      { timeout: 15000 }
    );
    if (ratingRes.data.status === 'OK') {
      ratingHistory = ratingRes.data.result.map(c => ({
        contestId:   c.contestId,
        contestName: c.contestName,
        rating:      c.newRating,
        ratingChange: c.newRating - c.oldRating,
        date:        new Date(c.ratingUpdateTimeSeconds * 1000),
      }));
      contestsCount = ratingHistory.length;
    }
  } catch (_) {}

  return {
    username,
    rating:    userInfo.rating    || 0,
    maxRating: userInfo.maxRating || 0,
    rank:      userInfo.rank      || 'unrated',
    maxRank:   userInfo.maxRank   || 'unrated',
    problemsSolved,
    problemsSolvedLastYear,
    problemsSolvedLastMonth,
    currentStreak,
    maxStreak,
    contestsCount,
    submissionCalendar,
    ratingHistory,
  };
};

