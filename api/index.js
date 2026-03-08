import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { resumeRouter } from '../server/src/routes/resume.js';
import { rolesRouter } from '../server/src/routes/roles.js';
import { matchRouter } from '../server/src/routes/match.js';
import { interviewRouter } from '../server/src/routes/interview.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();

// Enable CORS for all origins
app.use(cors({ 
  origin: true,
  credentials: true 
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes - must be before static file serving
app.use('/api/resume', resumeRouter);
app.use('/api/roles', rolesRouter);
app.use('/api/match', matchRouter);
app.use('/api/interview', interviewRouter);

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

// Serve static files from client/dist
const clientDist = join(__dirname, '../client/dist');
app.use(express.static(clientDist));

// Catch-all handler: send back React's index.html file for client-side routing
app.get('*', (req, res) => {
  res.sendFile(join(clientDist, 'index.html'));
});

export default app;
