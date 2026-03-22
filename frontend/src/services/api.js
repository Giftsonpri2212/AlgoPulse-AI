import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

export const authApi = {
  getMe: () => api.get('/auth/me'),
};

export const aiApi = {
  analyzeProfile: (payload) => api.post('/ai/analyze', payload),
  detectWeakness: (payload) => api.post('/ai/weakness-detection', payload),
  generateRoadmap: (payload) => api.post('/ai/roadmap', payload),
  solveDoubt: (payload) => api.post('/ai/doubt-solver', payload),
};

export const statsApi = {
  getLeetCode:   () => api.get('/stats/leetcode'),
  getCodeforces: () => api.get('/stats/codeforces'),
  getCodeChef:   () => api.get('/stats/codechef'),
  getOverview:   () => api.get('/stats/overview'),
  getCombined:   () => api.get('/stats/combined'),
  refresh:       () => api.post('/stats/refresh'),
};

export const analyticsApi = {
  getOverview:        () => api.get('/analytics/overview'),
  getRecommendations: () => api.get('/analytics/recommendations'),
  getReadiness:       () => api.get('/analytics/readiness'),
  getHeatmap:         () => api.get('/analytics/heatmap'),
  getFull:            () => api.get('/analytics/full'),
  getSkillPrediction: () => api.get('/analytics/skill-prediction'),
};

export const leaderboardApi = {
  getGlobal:    (college) => api.get('/ranking/leaderboard', { params: college ? { college } : {} }),
  getMyRank:    () => api.get('/ranking/my-rank'),
  recomputeMe:  () => api.post('/ranking/recompute-me'),
};

export const platformApi = {
  getMyPlatforms: () => api.get('/platforms/me'),
  linkPlatform:   (payload) => api.post('/platforms/link', payload),
  unlinkPlatform: (platform) => api.delete(`/platforms/unlink/${platform}`),
};

export const contestApi = {
  getLCHistory: (username) => api.get(`/leetcode/contest-history/${username}`),
};

