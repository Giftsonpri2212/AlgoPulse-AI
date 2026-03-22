/**
 * insightEngine.js
 * Generates human-readable, context-aware insights from computed analytics.
 * Each insight: { type: 'strength'|'warning'|'tip', title, message }
 */

function generateInsights({ lc, cf, cc, topics, streak, dailyVel, readiness }) {
  const insights = [];

  // ── Streak ────────────────────────────────────────────────────────────────
  if (streak?.current >= 30) {
    insights.push({ type: 'strength', title: '🔥 Incredible Streak',
      message: `${streak.current}-day streak! Daily consistency is one of the strongest signals of interview preparedness.` });
  } else if (streak?.current >= 7) {
    insights.push({ type: 'strength', title: '💪 Great Consistency',
      message: `${streak.current}-day streak. Keep it going — 30 days dramatically improves retention.` });
  } else if ((streak?.current || 0) === 0) {
    insights.push({ type: 'warning', title: '⚠️ Streak Broken',
      message: 'No active streak. Solving even one easy problem per day rebuilds momentum fast.' });
  }

  // ── Velocity ──────────────────────────────────────────────────────────────
  if (dailyVel >= 8) {
    insights.push({ type: 'strength', title: '⚡ High Solving Velocity',
      message: `Averaging ${dailyVel} submissions per active day — excellent intensity. Make sure you review solutions too.` });
  } else if (dailyVel > 0 && dailyVel < 2) {
    insights.push({ type: 'tip', title: '📈 Boost Your Velocity',
      message: `Only ${dailyVel} submissions/active day. Try 3–5 problems per session to build pattern recognition faster.` });
  }

  // ── Hard ratio ────────────────────────────────────────────────────────────
  if (lc) {
    const hardRatio = lc.totalSolved > 0 ? lc.hardSolved / lc.totalSolved : 0;
    if (hardRatio >= 0.25) {
      insights.push({ type: 'strength', title: '🏆 Strong Hard Problem Ratio',
        message: `${Math.round(hardRatio * 100)}% Hard problems — FAANG interviewers will notice this.` });
    } else if (lc.totalSolved >= 100 && hardRatio < 0.1) {
      insights.push({ type: 'warning', title: '📊 Shift to Harder Problems',
        message: `Only ${lc.hardSolved} Hard out of ${lc.totalSolved} total. Hard problems have 5× the readiness impact.` });
    }
    if (lc.totalSolved >= 300) {
      insights.push({ type: 'strength', title: '🌟 Strong Problem Count',
        message: `${lc.totalSolved} LeetCode problems solved — you're in the top tier of applicants.` });
    } else if (lc.totalSolved < 50) {
      insights.push({ type: 'tip', title: '🚀 Build Your Foundation',
        message: 'Aim for 150+ problems before applying. Easy/Medium problems build critical pattern recognition.' });
    }
  }

  // ── Topic weakness ────────────────────────────────────────────────────────
  if (topics?.length) {
    const weak = topics.filter(t => t.mastery < 40 && t.core);
    if (weak.length >= 4) {
      insights.push({ type: 'warning', title: '📚 Multiple Weak Topics',
        message: `${weak.length} core topics below 40%: ${weak.slice(0, 3).map(t => t.topic).join(', ')}. Focus one per week.` });
    } else if (weak.length > 0) {
      insights.push({ type: 'tip', title: `🎯 Focus: ${weak[0].topic.replace(/-/g, ' ')}`,
        message: `${weak[0].topic.replace(/-/g, ' ')} is your weakest core topic (${weak[0].mastery}%). 6–15 problems here unlocks the next mastery tier.` });
    }
    const strong = topics.filter(t => t.mastery >= 80);
    if (strong.length >= 3) {
      insights.push({ type: 'strength', title: '💡 Strong Topic Expertise',
        message: `Expert/Proficient in ${strong.slice(0, 3).map(t => t.topic.replace(/-/g, ' ')).join(', ')}. Highlight these in interviews.` });
    }
  }

  // ── CF rating ─────────────────────────────────────────────────────────────
  if (cf?.rating >= 1900) {
    insights.push({ type: 'strength', title: '🏅 Candidate Master Level',
      message: `CF rating ${cf.rating} — Candidate Master+. This significantly boosts your readiness score and interview prospects.` });
  } else if (cf?.rating >= 1400) {
    insights.push({ type: 'strength', title: '📈 Solid Codeforces Rating',
      message: `CF rating ${cf.rating}. Regular contests sharpen algorithmic thinking under time pressure.` });
  } else if (!cf) {
    insights.push({ type: 'tip', title: '🔗 Link Codeforces',
      message: 'Linking Codeforces unlocks full readiness scoring, rating predictions, and contest tracking.' });
  }

  // ── Readiness ─────────────────────────────────────────────────────────────
  if (readiness?.score >= 70) {
    insights.push({ type: 'strength', title: '✅ Interview Ready',
      message: `Readiness ${readiness.score}/100 — you meet the bar for most FAANG/product company technical screens.` });
  } else if (readiness?.score >= 40) {
    const gap = 70 - readiness.score;
    insights.push({ type: 'tip', title: `📍 ${gap} Points to Interview Ready`,
      message: `Readiness: ${readiness.score}/100. Solving more Hard problems and maintaining a 14-day streak can close this gap.` });
  }

  // Return top 5 — strengths first, then warnings, then tips
  const order = { strength: 0, warning: 1, tip: 2 };
  return insights.sort((a, b) => order[a.type] - order[b.type]).slice(0, 5);
}

module.exports = { generateInsights };
