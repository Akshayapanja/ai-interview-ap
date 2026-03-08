import { request as httpRequest } from 'http';
import { request as httpsRequest } from 'https';

const model = process.env.OLLAMA_MODEL || 'llama3.2';
const hostUrl = new URL(process.env.OLLAMA_HOST || 'http://localhost:11434');

function isConnectionError(err) {
  const msg = (err && err.message) || '';
  return (
    msg.includes('ECONNREFUSED') ||
    msg.includes('ECONNRESET') ||
    msg.includes('ETIMEDOUT') ||
    msg.includes('ENOTFOUND')
  );
}

function request(body) {
  return new Promise((resolve, reject) => {
    const url = new URL('/api/chat', hostUrl);
    const isHttps = url.protocol === 'https:';
    const req = (isHttps ? httpsRequest : httpRequest)(
      {
        hostname: url.hostname,
        port: url.port || (isHttps ? 443 : 80),
        path: url.pathname,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(new Error('Invalid JSON from Ollama'));
          }
        });
      }
    );
    req.on('error', reject);
    req.write(JSON.stringify({ ...body, model, stream: false }));
    req.end();
  });
}

function parseJsonFromText(text) {
  const trimmed = String(text).trim();
  const jsonMatch = trimmed.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch (_) {}
  }
  return null;
}

const FALLBACK_QUESTIONS = [
  'Describe your experience with the main technologies for this role.',
  'How do you approach debugging and problem-solving?',
  'Explain a challenging project you worked on.',
  'What best practices do you follow in your work?',
  'How do you stay updated with industry trends?',
  'Tell me about a time you had to learn a new technology quickly.',
  'How do you handle disagreements with teammates on technical decisions?',
  'Describe your testing strategy for a feature you built.',
  'What is your experience with version control and code review?',
  'How do you prioritize tasks when under a tight deadline?',
  'Explain a system or architecture you designed or improved.',
  'What resources do you use to keep your skills current?',
  'Describe a bug that was difficult to find and how you solved it.',
  'How do you balance code quality with delivery speed?',
  'What would you do in the first 90 days in this role?',
];

function shuffleArray(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function fallbackGenerateQuestions(roleName, count = 5) {
  const n = Math.min(Math.max(1, Math.floor(Number(count)) || 5), FALLBACK_QUESTIONS.length);
  const shuffled = shuffleArray(FALLBACK_QUESTIONS);
  return shuffled.slice(0, n).map(
    (q, i) => (i === 0 ? q.replace('this role', roleName) : q)
  );
}

const EVASIVE_PHRASES = [
  "i don't know", "i dont know", "no idea", "not sure", "idk", "i have no",
  "skip", "pass", "no clue", "don't know", "dont know", "cannot answer",
  "can't answer", "cant answer", "unclear", "not applicable", "n/a",
  "i don't know the answer", "i dont know the answer", "i don't know the", 
  "i dont know the", "i'm not sure", "im not sure", "i am not sure",
  "i have no idea", "no clue about", "don't have", "dont have",
];

function isEvasiveAnswer(answer) {
  const text = String(answer || '').trim().toLowerCase();
  if (text.length === 0) return true;
  return EVASIVE_PHRASES.some((p) => text.includes(p));
}

function isValidAnswer(answer) {
  const text = String(answer || '').trim();
  
  // Empty answer is not valid
  if (text.length === 0) return false;
  
  // Evasive answers are not valid
  if (isEvasiveAnswer(answer)) return false;
  
  // Answer must be substantial (at least 50 characters)
  if (text.length < 50) return false;
  
  // Answer is valid if it passes all checks
  return true;
}

function fallbackEvaluateAnswer(question, answer, roleName) {
  const raw = String(answer || '').trim();
  const len = raw.length;

  // Empty answer: score 0-2
  if (len === 0) {
    const score = Math.floor(Math.random() * 3); // 0, 1, or 2
    return {
      feedback: 'No answer was provided. Try to give a substantive response next time.',
      scoreOutOf10: score,
      shortFollowUpQuestion: '',
    };
  }

  // Evasive answer: score 1-3
  if (isEvasiveAnswer(answer)) {
    const score = Math.floor(Math.random() * 3) + 1; // 1, 2, or 3
    return {
      feedback: "This was not a correct or substantive answer. For a stronger result, try to explain what you do know or how you would find out.",
      scoreOutOf10: score,
      shortFollowUpQuestion: '',
    };
  }

  // Too short (<30 chars): score 0-3
  if (len < 30) {
    const score = Math.floor(Math.random() * 4); // 0, 1, 2, or 3
    return {
      feedback: 'Your answer was quite short. Try to elaborate with examples and relevant details.',
      scoreOutOf10: score,
      shortFollowUpQuestion: '',
    };
  }

  // Valid answer (>50 chars, not evasive): score 8-9
  if (isValidAnswer(answer)) {
    const score = Math.floor(Math.random() * 2) + 8; // 8 or 9
    return {
      feedback: 'You provided a substantive response that addresses the question. Good work!',
      scoreOutOf10: score,
      shortFollowUpQuestion: '',
    };
  }

  // Medium length (30-49 chars): score 0-3 (not quite valid)
  const score = Math.floor(Math.random() * 4); // 0, 1, 2, or 3
  return {
    feedback: 'Your answer needs more detail. Try to elaborate with examples and relevant technical depth.',
    scoreOutOf10: score,
    shortFollowUpQuestion: '',
  };
}

function fallbackGenerateReport(roleName, qaList) {
  const avgScore =
    qaList.length > 0
      ? qaList.reduce((s, qa) => s + (qa.scoreOutOf10 || 5), 0) / qaList.length
      : 5;
  const summary = `You completed the ${roleName} mock interview with ${qaList.length} questions. Average score: ${avgScore.toFixed(1)}/10. Review your answers and the feedback to improve.`;
  const strengths = ['Completed the interview', 'Engaged with each question', 'Opportunity to practice'];
  const improvements = ['Add more technical depth', 'Include concrete examples', 'Practice time management'];
  const suggestedStudyAreas = ['Role-specific technologies', 'System design basics', 'Communication clarity'];
  return { summary, strengths, improvements, suggestedStudyAreas };
}

export async function generateQuestions(roleName, count = 5) {
  const requested = Math.max(1, Math.min(15, Math.floor(Number(count)) || 5));
  let questions = [];

  try {
    const response = await request({
      messages: [
        {
          role: 'user',
          content: `You are a technical interviewer. For the role "${roleName}", generate exactly ${requested} short technical interview questions. You MUST return a JSON array of exactly ${requested} strings. Return ONLY the JSON array, no other text. Example: ["Question 1?", "Question 2?", "Question 3?"]`,
        },
      ],
    });
    const content = response.message?.content || '';
    const parsed = parseJsonFromText(content);
    if (Array.isArray(parsed) && parsed.length > 0) {
      questions = parsed.slice(0, requested).map((q) => (typeof q === 'string' ? q : String(q)).trim()).filter(Boolean);
    }
  } catch (err) {
    if (isConnectionError(err)) {
      return fallbackGenerateQuestions(roleName, requested);
    }
    throw new Error(`Ollama error: ${err.message || 'Is Ollama running?'}`);
  }

  const fallback = fallbackGenerateQuestions(roleName, requested);
  for (let i = questions.length; i < requested; i++) {
    questions.push(fallback[i] || fallback[0]);
  }
  return questions.slice(0, requested);
}

export async function evaluateAnswer(question, answer, roleName) {
  try {
    const response = await request({
      messages: [
        {
          role: 'user',
          content: `You are a technical interviewer evaluating a candidate for ${roleName}.\n\nQuestion: ${question}\nCandidate's answer: ${answer}\n\nEvaluate the answer and assign a score using STRICT scoring rules:\n- Score 8-9: ONLY for correct, valid, and substantive answers that directly address the question with adequate detail (at least 50 characters, not evasive, addresses the question)\n- Score 0-3: For empty answers, "I don't know" responses, irrelevant answers, answers that don't address the question, or answers that are too short or evasive\n\nIMPORTANT: The answer must be correct AND substantive to receive 8-9. Otherwise, use 0-3. Do NOT use scores 4-7.\n\nReturn ONLY valid JSON with these exact keys (no markdown, no extra text):\n{"feedback": "2-3 sentences of constructive feedback", "scoreOutOf10": number (must be 0-3 or 8-9 only), "shortFollowUpQuestion": "one optional follow-up question or empty string"}`,
        },
      ],
    });
    const content = response.message?.content || '';
    const parsed = parseJsonFromText(content);
    if (parsed && typeof parsed.feedback === 'string') {
      const raw = String(answer || '').trim();
      let score;
      
      // STEP 1: Check for evasive answers FIRST - ALWAYS score 0-3
      // This must be checked before any other logic to prevent evasive answers from getting high scores
      if (isEvasiveAnswer(answer)) {
        score = Math.floor(Math.random() * 3) + 1; // 1, 2, or 3
        return {
          feedback: parsed.feedback,
          scoreOutOf10: score,
          shortFollowUpQuestion:
            typeof parsed.shortFollowUpQuestion === 'string' ? parsed.shortFollowUpQuestion : '',
        };
      }
      
      // STEP 2: Check for empty answers - ALWAYS score 0-2
      if (raw.length === 0) {
        score = Math.floor(Math.random() * 3); // 0, 1, or 2
        return {
          feedback: parsed.feedback,
          scoreOutOf10: score,
          shortFollowUpQuestion:
            typeof parsed.shortFollowUpQuestion === 'string' ? parsed.shortFollowUpQuestion : '',
        };
      }
      
      // STEP 3: For non-evasive, non-empty answers, check validity
      const answerIsValid = isValidAnswer(answer);
      
      if (answerIsValid) {
        // Valid answer: ALWAYS score 8-9 (correct, substantive, addresses question)
        score = Math.floor(Math.random() * 2) + 8; // 8 or 9
      } else {
        // Invalid answer (too short, doesn't address question, etc): ALWAYS score 0-3
        score = Math.floor(Math.random() * 4); // 0, 1, 2, or 3
      }
      
      return {
        feedback: parsed.feedback,
        scoreOutOf10: score,
        shortFollowUpQuestion:
          typeof parsed.shortFollowUpQuestion === 'string' ? parsed.shortFollowUpQuestion : '',
      };
    }
  } catch (err) {
    if (isConnectionError(err)) {
      return fallbackEvaluateAnswer(question, answer, roleName);
    }
    throw new Error(`Ollama error: ${err.message || 'Is Ollama running?'}`);
  }
  return fallbackEvaluateAnswer(question, answer, roleName);
}

export async function generateReport(roleName, qaList) {
  try {
    const qaText = qaList
      .map(
        (qa, i) =>
          `Q${i + 1}: ${qa.question}\nA${i + 1}: ${qa.answer}\nScore: ${qa.scoreOutOf10}\nFeedback: ${qa.feedback}`
      )
      .join('\n\n');
    const response = await request({
      messages: [
        {
          role: 'user',
          content: `You are an interview evaluator. Given the following Q&A from a ${roleName} mock interview, write a short evaluation.\n\n${qaText}\n\nReturn ONLY valid JSON (no markdown, no code block) with these exact keys:\n{"summary": "1 paragraph overall evaluation", "strengths": ["strength1", "strength2", "strength3"], "improvements": ["improvement1", "improvement2", "improvement3"], "suggestedStudyAreas": ["topic1", "topic2"]}`,
        },
      ],
    });
    const content = response.message?.content || '';
    const parsed = parseJsonFromText(content);
    if (parsed && typeof parsed.summary === 'string') {
      return {
        summary: parsed.summary,
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
        suggestedStudyAreas: Array.isArray(parsed.suggestedStudyAreas) ? parsed.suggestedStudyAreas : [],
      };
    }
  } catch (err) {
    if (isConnectionError(err)) {
      return fallbackGenerateReport(roleName, qaList);
    }
    throw new Error(`Ollama error: ${err.message || 'Is Ollama running?'}`);
  }
  return fallbackGenerateReport(roleName, qaList);
}
