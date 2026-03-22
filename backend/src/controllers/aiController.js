const { generateText } = require('../services/aiService');
const { normalizeProfile } = require('../services/performanceAnalyzer');
const { detectWeakTopics } = require('../services/weaknessDetector');
const { buildRoadmapPrompt } = require('../services/roadmapGenerator');

exports.analyzeProfile = async (req, res) => {
  try {
    const profile = normalizeProfile(req.body || {});

    const prompt = `
You are a competitive programming coach.
Analyze this profile and respond in this exact format:

1) Skill Level: (Beginner/Intermediate/Advanced)
2) Strengths: (list 2-3 points)
3) Weaknesses: (list 2-3 points)
4) 30-Day Plan: (week by week)
5) Estimated Rating Growth: (number range)

Profile Data:
${JSON.stringify(profile, null, 2)}
`.trim();

    const analysis = await generateText(prompt);
    return res.status(200).json({ success: true, profile, analysis });
  } catch (error) {
    console.error('AI Analyze Error:', error);
    return res.status(500).json({ success: false, message: `AI generation failed: ${error.message}` });
  }
};

exports.detectWeakness = async (req, res) => {
  try {
    const detected = detectWeakTopics(req.body.topicCounts || {});

    if (!detected || detected.length === 0) {
      return res.status(200).json({ success: true, detected: [], note: 'No significant weaknesses detected!' });
    }

    const prompt = `
You are a competitive programming mentor.
Based on this topic analysis, give specific actionable advice in 3-5 bullet points.
Be direct and practical.

Weak Topics: ${JSON.stringify(detected, null, 2)}
`.trim();

    const note = await generateText(prompt);
    return res.status(200).json({ success: true, detected, note });
  } catch (error) {
    console.error('Weakness Detection Error:', error);
    return res.status(500).json({ success: false, message: `Weakness detection failed: ${error.message}` });
  }
};

exports.generateRoadmap = async (req, res) => {
  try {
    const prompt = buildRoadmapPrompt(req.body || {});
    const roadmap = await generateText(prompt);
    return res.status(200).json({ success: true, roadmap });
  } catch (error) {
    console.error('Roadmap Generation Error:', error);
    return res.status(500).json({ success: false, message: `Roadmap generation failed: ${error.message}` });
  }
};

exports.solveDoubt = async (req, res) => {
  try {
    const { question, context } = req.body || {};

    if (!question || question.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Question is required' });
    }

    const prompt = `
You are a competitive programming expert.
Answer this specific question using the user's profile context.
Be concise and practical.

Question: ${question}
User Context: ${JSON.stringify(context || {}, null, 2)}
`.trim();

    const answer = await generateText(prompt);
    return res.status(200).json({ success: true, answer });
  } catch (error) {
    console.error('Doubt Solver Error:', error);
    return res.status(500).json({ success: false, message: `Doubt solving failed: ${error.message}` });
  }
};