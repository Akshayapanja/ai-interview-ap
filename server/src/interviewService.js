import { randomUUID } from 'crypto';
import { generateQuestions, evaluateAnswer, generateReport } from './ollama.js';

// Embedded roles data - always available
const ROLES_DATA = [
  { id: "full-stack", name: "Full Stack Developer", requiredSkills: ["javascript", "react", "node", "html", "css", "sql", "rest", "git"] },
  { id: "data-analyst", name: "Data Analyst", requiredSkills: ["sql", "python", "excel", "statistics", "data analysis", "tableau", "power bi"] },
  { id: "backend", name: "Backend Developer", requiredSkills: ["node", "python", "java", "sql", "rest", "api", "git", "linux"] },
  { id: "frontend", name: "Frontend Developer", requiredSkills: ["javascript", "react", "html", "css", "git", "redux", "responsive"] },
  { id: "devops", name: "DevOps Engineer", requiredSkills: ["docker", "kubernetes", "linux", "aws", "ci/cd", "git", "terraform", "jenkins"] },
  { id: "data-engineer", name: "Data Engineer", requiredSkills: ["sql", "python", "aws", "etl", "data pipeline", "spark", "kafka"] },
  { id: "qa", name: "QA Engineer", requiredSkills: ["testing", "selenium", "api", "agile", "manual testing", "automation", "git"] }
];

function getRoleName(roleId) {
  const role = ROLES_DATA.find((r) => r.id === roleId);
  return role ? role.name : roleId;
}

export async function startInterview({ roleId, resumeSummary, numQuestions, sessions }) {
  const sessionId = randomUUID();
  const roleName = getRoleName(roleId);
  const questionCount = [5, 10, 15].includes(Number(numQuestions)) ? Number(numQuestions) : 5;
  const questions = await generateQuestions(roleName, questionCount);
  const session = {
    sessionId,
    roleId,
    roleName,
    questions,
    currentIndex: 0,
    qaList: [],
  };
  sessions.set(sessionId, session);
  return {
    sessionId,
    firstQuestion: questions[0] || 'Tell me about yourself.',
    totalQuestions: questions.length,
  };
}

export async function submitAnswer({ sessionId, questionId, answer, sessions }) {
  const session = sessions.get(sessionId);
  if (!session) throw new Error('Session not found');
  const idx = session.currentIndex;
  const question = session.questions[idx] || session.questions[session.questions.length - 1];
  const evaluation = await evaluateAnswer(question, answer || '', session.roleName);
  session.qaList.push({
    question,
    answer: answer || '',
    feedback: evaluation.feedback,
    scoreOutOf10: evaluation.scoreOutOf10,
  });
  session.currentIndex += 1;
  const nextQuestion = session.questions[session.currentIndex];
  return {
    feedback: evaluation.feedback,
    score: evaluation.scoreOutOf10,
    nextQuestion: nextQuestion || null,
    hasMore: !!nextQuestion,
  };
}

export async function endInterview({ sessionId, sessions }) {
  const session = sessions.get(sessionId);
  if (!session) throw new Error('Session not found');
  const report = await generateReport(session.roleName, session.qaList);
  sessions.delete(sessionId);
  return {
    report: {
      ...report,
      qaList: session.qaList,
      roleName: session.roleName,
    },
  };
}
