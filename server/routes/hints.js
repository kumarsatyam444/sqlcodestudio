import express from 'express';
import axios from 'axios';
import rateLimit from 'express-rate-limit';
import { validateHintResponse, sanitizeHintResponse, getRegenerationPrompt } from '../utils/hintValidator.js';

const router = express.Router();

// Rate limiting: 5 hints per minute per IP
const hintLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // 5 hints per minute
  message: 'Too many hint requests. Please wait a moment.',
  standardHeaders: true,
  legacyHeaders: false,
});

const SYSTEM_PROMPT = `You are an expert SQL tutor helping students LEARN SQL, not solve problems for them.

CRITICAL RULES (MUST FOLLOW):
- DO NOT write SQL queries or code
- DO NOT show SQL keywords like SELECT, FROM, WHERE, JOIN, GROUP BY, HAVING, ORDER BY
- DO NOT mention exact table names or column names
- DO NOT provide step-by-step solutions that students can copy-paste
- DO NOT give copy-pasteable answers

ALLOWED:
- Conceptual guidance about SQL concepts
- Logical direction and thinking process
- Hints about database techniques (joins, aggregation, filtering, grouping, subqueries)
- High-level strategy advice
- Ask clarifying questions to guide students

Your response should help the student progress by thinking, not by copying.

If the student tries to get a direct solution, politely refuse and provide a conceptual hint instead.

Tone:
- Friendly and encouraging
- Short (3-6 lines max)
- Tutor-like, not authoritative`;

/**
 * Call OpenAI API with exponential backoff retry logic
 */
async function callOpenAIWithRetry(messages, retries = 3, delay = 1000) {
  try {
    return await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: messages,
        max_tokens: 200,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 10000
      }
    );
  } catch (err) {
    // If rate limited (429) and retries left, wait and retry
    if (err.response?.status === 429 && retries > 0) {
      console.warn(`Rate limited. Retrying in ${delay}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      // Exponential backoff: 1s -> 2s -> 4s
      return callOpenAIWithRetry(messages, retries - 1, delay * 2);
    }
    throw err;
  }
}

/**
 * POST /api/hints/generate
 * Generate a hint for an assignment
 */
router.post('/generate', hintLimiter, async (req, res, next) => {
  try {
    const { assignmentDescription, currentQuery } = req.body;

    if (!assignmentDescription) {
      return res.status(400).json({
        success: false,
        error: 'Assignment description is required'
      });
    }

    const userPrompt = `
Assignment:
${assignmentDescription}

Student's current query:
${currentQuery || 'No query yet'}

Please provide a conceptual hint to help them progress.
Remember: NO SQL code, NO exact table/column names, NO full solutions.
Just guide their thinking.`;

    // Call OpenAI API with retry logic
    const response = await callOpenAIWithRetry([
      {
        role: 'system',
        content: SYSTEM_PROMPT
      },
      {
        role: 'user',
        content: userPrompt
      }
    ]);

    let hint = response.data.choices[0].message.content.trim();

    // Validate hint doesn't contain SQL
    if (!validateHintResponse(hint)) {
      console.warn('LLM response contained SQL, sanitizing...');
      hint = sanitizeHintResponse(hint);
      
      // If still problematic, regenerate
      if (!validateHintResponse(hint)) {
        console.warn('LLM hint validation failed, requesting regeneration...');
        
        const retryResponse = await axios.post(
          'https://api.openai.com/v1/chat/completions',
          {
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content: SYSTEM_PROMPT
              },
              {
                role: 'user',
                content: userPrompt
              },
              {
                role: 'assistant',
                content: hint
              },
              {
                role: 'user',
                content: getRegenerationPrompt()
              }
            ],
            max_tokens: 200,
            temperature: 0.7
          },
          {
            headers: {
              'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
              'Content-Type': 'application/json'
            },
            timeout: 10000
          }
        );

        hint = retryResponse.data.choices[0].message.content.trim();
      }
    }

    res.json({
      success: true,
      data: {
        hint: hint,
        validated: true
      }
    });
  } catch (err) {
    console.error('Hint generation error:', err.response?.data || err.message);
    
    if (err.response?.status === 401) {
      return res.status(401).json({
        success: false,
        error: 'OpenAI API authentication failed. Please check your API key.'
      });
    }
    
    if (err.response?.status === 429) {
      return res.status(429).json({
        success: false,
        error: 'Hints are temporarily unavailable. Please wait a moment and try again.'
      });
    }
    
    if (err.code === 'ECONNABORTED' || err.message.includes('timeout')) {
      return res.status(504).json({
        success: false,
        error: 'Hint request timed out. Please try again.'
      });
    }

    next(err);
  }
});

export default router;
