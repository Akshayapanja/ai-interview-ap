import pdfParse from 'pdf-parse';

const COMMON_SKILLS = [
  'javascript', 'typescript', 'react', 'node', 'node.js', 'python', 'java', 'sql', 'html', 'css',
  'rest', 'api', 'git', 'aws', 'docker', 'kubernetes', 'linux', 'mongodb', 'postgresql', 'express',
  'redux', 'vue', 'angular', 'tailwind', 'graphql', 'agile', 'scrum', 'excel', 'tableau', 'power bi',
  'statistics', 'machine learning', 'data analysis', 'pandas', 'numpy', 'r', 'devops', 'ci/cd',
  'jenkins', 'terraform', 'azure', 'gcp', 'testing', 'jest', 'cypress', 'qa', 'selenium',
  'full stack', 'frontend', 'backend', 'data engineer', 'data analyst', 'software engineer',
];

function extractSkills(text) {
  if (!text || typeof text !== 'string') return [];
  const lower = text.toLowerCase();
  const found = new Set();
  for (const skill of COMMON_SKILLS) {
    if (lower.includes(skill)) found.add(skill);
  }
  const wordBoundary = /\b([a-z][a-z0-9.#+]*(?:\s*[\/\-]\s*[a-z0-9.#]+)?)\b/gi;
  let m;
  while ((m = wordBoundary.exec(lower)) !== null) {
    const w = m[1].replace(/\s+/g, ' ').trim();
    if (w.length >= 2 && w.length <= 30 && !/^\d+$/.test(w)) found.add(w);
  }
  return Array.from(found).slice(0, 80);
}

export async function parseResume(buffer, filename = '') {
  const ext = (filename || '').toLowerCase().split('.').pop();
  let text = '';
  if (ext === 'pdf') {
    const data = await pdfParse(buffer);
    text = data.text || '';
  } else if (ext === 'txt' || !ext) {
    text = buffer.toString('utf-8');
  } else {
    throw new Error('Unsupported file type. Use PDF or TXT.');
  }
  const skills = extractSkills(text);
  return { text: text.slice(0, 15000), skills };
}
