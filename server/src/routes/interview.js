import { Router } from 'express';
import { startInterview, submitAnswer, endInterview } from '../interviewService.js';

export const interviewRouter = Router();
const sessions = new Map();

interviewRouter.post('/start', async (req, res) => {
  try {
    const { roleId, resumeSummary } = req.body;
    const raw = req.body.numQuestions;
    const numQuestions = [5, 10, 15].includes(Number(raw)) ? Number(raw) : 5;
    const session = await startInterview({ roleId, resumeSummary, numQuestions, sessions });
    res.json(session);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to start interview' });
  }
});

interviewRouter.post('/answer', async (req, res) => {
  try {
    const { sessionId, questionId, answer } = req.body;
    const result = await submitAnswer({ sessionId, questionId, answer, sessions });
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to submit answer' });
  }
});

interviewRouter.post('/end', async (req, res) => {
  try {
    const { sessionId } = req.body;
    const report = await endInterview({ sessionId, sessions });
    res.json(report);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to end interview' });
  }
});
