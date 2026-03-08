# AI Technical Interviewer

A web application that helps you prepare for technical job interviews by simulating real interviews with AI. Upload your resume, choose a role, and practice answering questions while receiving instant feedback and detailed reports.

## Features

- **📄 Resume Parsing**: Upload a PDF resume and automatically detect your skills
- **🎯 Role-based Matching**: Compare your skills to job roles and identify gaps
- **📚 Learning Suggestions**: Get links to courses and platforms for missing skills
- **🤖 AI Interview (Ollama)**: Questions and evaluation powered by local AI
- **⚡ Real-time Feedback**: See feedback and scores after each answer
- **📊 Final Report**: Summary, full Q&A, and scores in one place
- **🎤 Voice Features**: Speech-to-text and text-to-speech support for hands-free interviews

## Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Express.js (Node.js)
- **AI**: Ollama (local AI model)
- **Deployment**: Vercel

## Project Structure

```
├── client/          # React frontend application
├── server/          # Express backend server
├── api/             # Vercel serverless functions
└── vercel.json      # Vercel deployment configuration
```

## Prerequisites

- Node.js 20.x
- npm or yarn
- Ollama (for AI interview features)

## Local Development

### Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### Run Locally

1. **Start the backend server** (in one terminal):
   ```bash
   cd server
   npm run dev
   ```
   Server runs on `http://localhost:3001`

2. **Start the frontend client** (in another terminal):
   ```bash
   cd client
   npm run dev
   ```
   Frontend runs on `http://localhost:5173` (or next available port)

3. Open your browser and navigate to the frontend URL shown in the terminal.

## Deployment

This application is configured for deployment on Vercel.

### Deploy to Vercel

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel
   ```

4. **Deploy to production**:
   ```bash
   vercel --prod
   ```

### Vercel Configuration

The `vercel.json` file is pre-configured with:
- Build command: `cd client && npm install && npm run build`
- Output directory: `client/dist`
- API routes proxied to `/api/index.js`

## API Endpoints

- `POST /api/resume` - Upload and parse resume
- `GET /api/roles` - Get available job roles
- `POST /api/match` - Match resume to role
- `POST /api/interview/start` - Start interview session
- `POST /api/interview/answer` - Submit answer
- `GET /api/interview/report/:sessionId` - Get interview report
- `GET /api/health` - Health check

## Environment Variables

No environment variables are required for basic functionality. Ensure Ollama is running locally if using AI features.

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
