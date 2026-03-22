const axios  = require('axios');
const cheerio = require('cheerio');

exports.fetchCodeChefStats = async (username) => {
  const url = `https://www.codechef.com/users/${encodeURIComponent(username)}`;

  const { data: html } = await axios.get(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'text/html,application/xhtml+xml',
      'Accept-Language': 'en-US,en;q=0.9',
    },
    timeout: 20000,
  });

  const $ = cheerio.load(html);

  // If profile doesn't exist, CodeChef shows a 404 page
  if ($('.user-details-container').length === 0 && $('.rating-number').length === 0) {
    throw new Error(`CodeChef user "${username}" not found`);
  }

  // Current rating (the big number on profile)
  const ratingText = $('.rating-number').first().text().trim();
  const rating = parseInt(ratingText) || 0;

  // Stars (e.g. "3★" or "★★★")
  const starsEl = $('.rating-star').first().text().trim() ||
                  $('[class*="rating"] .small').first().text().trim();
  // Count ★ characters
  const starMatch = ($('.rating').first().text().match(/★/g) || []);
  const stars = starMatch.length ? `${starMatch.length}★` : '';

  // Highest rating — shown as "Highest Rating: XXXX" in the page
  let highestRating = rating;
  $('*').each((_, el) => {
    const text = $(el).text();
    const m = text.match(/Highest\s+Rating[:\s]+(\d+)/i);
    if (m) { highestRating = parseInt(m[1]); return false; }
  });

  // Global rank and country rank
  const rankItems = $('.rating-ranks ul li strong');
  const globalRank  = parseInt($(rankItems[0]).text().replace(/,/g, '')) || 0;
  const countryRank = parseInt($(rankItems[1]).text().replace(/,/g, '')) || 0;

  // Contests count — number of rows in the rating table (each row = one contest)
  const contestsCount = $('.rating-table tbody tr').length ||
                        parseInt($('.contest-participated-count b').text().trim()) ||
                        0;
  console.log('[CodeChef scrape]', username, '→ rating:', rating, 'stars:', stars,
    'globalRank:', globalRank, 'contests:', contestsCount);

  return {
    username,
    rating,
    highestRating,
    stars,
    globalRank,
    countryRank,
    contestsCount: parseInt(contestsCount) || 0,
  };
};

