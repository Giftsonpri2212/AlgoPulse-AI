const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;

function getClient() {
  if (!process.env.GEMINI_API_KEY) return null;
  if (!genAI) genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI;
}

async function generateText(prompt) {
  try {
    const client = getClient();

    // fallback if no API key
    if (!client) {
      console.warn('GEMINI_API_KEY not set. Using fallback response.');
      return `[AI Fallback] No API key configured.\n\nPrompt received:\n${prompt.slice(0, 300)}...`;
    }

    const modelName = process.env.GEMINI_MODEL || 'models/gemini-2.5-flash';
    const model = client.getGenerativeModel({ model: modelName });
    const result = await model.generateContent(prompt);
    const response = result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API error:', error.message);
    throw new Error(`AI generation failed: ${error.message}`);
  }
}

module.exports = { generateText };