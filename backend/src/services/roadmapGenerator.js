function buildRoadmapPrompt({ targetCompany, targetRating, timeAvailable, profile }) {
  return `
Create a 4-week competitive programming roadmap.

Target company: ${targetCompany || 'Not specified'}
Target rating: ${targetRating || 'Not specified'}
Daily time: ${timeAvailable || '2h/day'}
Profile: ${JSON.stringify(profile)}

Output:
1) Week-wise topic plan
2) Daily problem volume
3) Weekly mock contest schedule
4) Expected rating growth
`.trim();
}

module.exports = { buildRoadmapPrompt };