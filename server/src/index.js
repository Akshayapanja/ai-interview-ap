import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { resumeRouter } from './routes/resume.js';
import { rolesRouter } from './routes/roles.js';
import { matchRouter } from './routes/match.js';
import { interviewRouter } from './routes/interview.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: true }));
app.use(express.json());

app.use('/api/resume', resumeRouter);
app.use('/api/roles', rolesRouter);
app.use('/api/match', matchRouter);
app.use('/api/interview', interviewRouter);

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

const clientDist = join(__dirname, '../../client/dist');
app.use(express.static(clientDist));
app.get('*', (req, res) => {
  res.sendFile(join(clientDist, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
