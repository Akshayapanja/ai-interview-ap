import { Router } from 'express';

export const rolesRouter = Router();

// Embedded roles data - always available, no file reading needed
const ROLES_DATA = [
  { id: "full-stack", name: "Full Stack Developer", requiredSkills: ["javascript", "react", "node", "html", "css", "sql", "rest", "git"] },
  { id: "data-analyst", name: "Data Analyst", requiredSkills: ["sql", "python", "excel", "statistics", "data analysis", "tableau", "power bi"] },
  { id: "backend", name: "Backend Developer", requiredSkills: ["node", "python", "java", "sql", "rest", "api", "git", "linux"] },
  { id: "frontend", name: "Frontend Developer", requiredSkills: ["javascript", "react", "html", "css", "git", "redux", "responsive"] },
  { id: "devops", name: "DevOps Engineer", requiredSkills: ["docker", "kubernetes", "linux", "aws", "ci/cd", "git", "terraform", "jenkins"] },
  { id: "data-engineer", name: "Data Engineer", requiredSkills: ["sql", "python", "aws", "etl", "data pipeline", "spark", "kafka"] },
  { id: "qa", name: "QA Engineer", requiredSkills: ["testing", "selenium", "api", "agile", "manual testing", "automation", "git"] }
];

rolesRouter.get('/', (req, res) => {
  // Always return embedded data - no file system dependency
  res.json(ROLES_DATA);
});
