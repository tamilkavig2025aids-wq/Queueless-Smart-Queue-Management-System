const rateLimit = require('express-rate-limit');
const logger = require('../config/logger');

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many AI requests. Please try again later.' }
});

const cleanText = (value, max = 1200) => String(value || '')
  .replace(/[<>]/g, '')
  .replace(/[\u0000-\u001F\u007F]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()
  .slice(0, max);

const summarizeQueue = async (req, res) => {
  const question = cleanText(req.body.question, 500);
  const queueDetails = cleanText(req.body.queueDetails, 1200);
  if (!question) return res.status(400).json({ success: false, message: 'Please enter a question.' });
  if (!process.env.OPENROUTER_API_KEY) {
    return res.status(503).json({ success: false, message: 'AI assistant is not configured. Add OPENROUTER_API_KEY to backend/.env.' });
  }

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
        'X-Title': 'QUEueless Smart Queue Management'
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL || 'openai/gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are the QUEueless queue information assistant. Answer briefly and clearly using only the supplied queue details. Never claim to change a token or access private account data.' },
          { role: 'user', content: `Queue details: ${queueDetails || 'No live queue details supplied.'}\nQuestion: ${question}` }
        ],
        max_tokens: 250,
        temperature: 0.3
      })
    });
    if (!response.ok) {
      logger.warn('OpenRouter returned an error', { status: response.status });
      return res.status(502).json({ success: false, message: 'AI assistant is temporarily unavailable.' });
    }
    const data = await response.json();
    const answer = cleanText(data.choices?.[0]?.message?.content, 1600);
    return res.status(200).json({ success: true, answer: answer || 'I could not prepare an answer. Please try again.' });
  } catch (error) {
    logger.error('AI request failed', { message: error.message });
    return res.status(502).json({ success: false, message: 'Unable to contact the AI service.' });
  }
};

module.exports = { aiLimiter, summarizeQueue };
