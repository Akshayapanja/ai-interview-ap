import { Router } from 'express';

export const matchRouter = Router();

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

// Embedded platforms data - always available
const PLATFORMS_DATA = {
  platformsBySkill: {
    "javascript": [
      { name: "freeCodeCamp", url: "https://www.freecodecamp.org/" },
      { name: "Udemy", url: "https://www.udemy.com/" },
      { name: "MDN Web Docs", url: "https://developer.mozilla.org/" }
    ],
    "react": [
      { name: "React Official Docs", url: "https://react.dev/" },
      { name: "freeCodeCamp", url: "https://www.freecodecamp.org/" },
      { name: "Udemy", url: "https://www.udemy.com/" }
    ],
    "node": [
      { name: "Node.js Official", url: "https://nodejs.org/" },
      { name: "freeCodeCamp", url: "https://www.freecodecamp.org/" }
    ],
    "sql": [
      { name: "Coursera", url: "https://www.coursera.org/" },
      { name: "DataCamp", url: "https://www.datacamp.com/" },
      { name: "W3Schools SQL", url: "https://www.w3schools.com/sql/" }
    ],
    "python": [
      { name: "Coursera", url: "https://www.coursera.org/" },
      { name: "freeCodeCamp", url: "https://www.freecodecamp.org/" },
      { name: "Real Python", url: "https://realpython.com/" }
    ],
    "docker": [
      { name: "Docker Docs", url: "https://docs.docker.com/" },
      { name: "Udemy", url: "https://www.udemy.com/" }
    ],
    "kubernetes": [
      { name: "Kubernetes Docs", url: "https://kubernetes.io/docs/" },
      { name: "Coursera", url: "https://www.coursera.org/" }
    ],
    "aws": [
      { name: "AWS Training", url: "https://aws.amazon.com/training/" },
      { name: "A Cloud Guru", url: "https://acloudguru.com/" }
    ],
    "tableau": [
      { name: "Tableau Training", url: "https://www.tableau.com/learn" },
      { name: "Coursera", url: "https://www.coursera.org/" }
    ],
    "excel": [
      { name: "Coursera", url: "https://www.coursera.org/" },
      { name: "LinkedIn Learning", url: "https://www.linkedin.com/learning/" }
    ],
    "statistics": [
      { name: "Khan Academy", url: "https://www.khanacademy.org/" },
      { name: "Coursera", url: "https://www.coursera.org/" }
    ],
    "testing": [
      { name: "Udemy", url: "https://www.udemy.com/" },
      { name: "Test Automation University", url: "https://testautomationu.applitools.com/" }
    ],
    "selenium": [
      { name: "Selenium Docs", url: "https://www.selenium.dev/documentation/" },
      { name: "Udemy", url: "https://www.udemy.com/" }
    ],
    "terraform": [
      { name: "HashiCorp Learn", url: "https://developer.hashicorp.com/terraform/tutorials" }
    ],
    "ci/cd": [
      { name: "Jenkins", url: "https://www.jenkins.io/doc/" },
      { name: "GitHub Actions Docs", url: "https://docs.github.com/en/actions" }
    ]
  },
  default: [
    { name: "Coursera", url: "https://www.coursera.org/" },
    { name: "Udemy", url: "https://www.udemy.com/" },
    { name: "freeCodeCamp", url: "https://www.freecodecamp.org/" },
    { name: "LinkedIn Learning", url: "https://www.linkedin.com/learning/" }
  ]
};

function loadRoles() {
  return ROLES_DATA;
}

function loadPlatforms() {
  return PLATFORMS_DATA;
}

matchRouter.post('/', (req, res) => {
  try {
    const { roleId, skills } = req.body;
    if (!roleId || !Array.isArray(skills)) {
      return res.status(400).json({ error: 'roleId and skills array required' });
    }
    const roles = loadRoles();
    const role = roles.find((r) => r.id === roleId);
    if (!role) return res.status(404).json({ error: 'Role not found' });

    const required = (role.requiredSkills || role.skills || []).map((s) => String(s).toLowerCase().trim());
    const candidate = skills.map((s) => String(s).toLowerCase().trim()).filter(Boolean);
    const missing = required.filter((s) => !candidate.some((c) => c.includes(s) || s.includes(c)));
    const match = missing.length === 0;

    const platformsData = loadPlatforms();
    const bySkill = platformsData.platformsBySkill || platformsData;
    const defaultPlatforms = Array.isArray(platformsData.default) ? platformsData.default : [];
    const suggested = missing.map((skill) => ({
      skill,
      platforms: (bySkill && bySkill[skill]) || defaultPlatforms,
    }));

    res.json({
      match,
      missingSkills: missing,
      learningPlatforms: suggested,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Match failed' });
  }
});
