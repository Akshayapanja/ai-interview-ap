import { Link } from 'react-router-dom'

function Logo() {
  return (
    <div className="landing-logo" aria-hidden>
      <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="60" r="54" fill="url(#logo-grad1)" />
        <circle cx="60" cy="48" r="18" fill="white" opacity="0.95" />
        <path d="M60 72 v24 M48 88 h24" stroke="white" strokeWidth="6" strokeLinecap="round" opacity="0.95" />
        <circle cx="60" cy="60" r="50" fill="none" stroke="url(#logo-grad2)" strokeWidth="3" />
        <defs>
          <linearGradient id="logo-grad1" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
            <stop stopColor="#6366f1" />
            <stop offset="0.5" stopColor="#8b5cf6" />
            <stop offset="1" stopColor="#ec4899" />
          </linearGradient>
          <linearGradient id="logo-grad2" x1="0" y1="0" x2="120" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22d3ee" />
            <stop offset="1" stopColor="#a78bfa" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}

export default function Landing() {
  return (
    <div className="landing-wrap">
      <header className="landing-hero">
        <Logo />
        <h1 className="landing-title">AI Technical Interviewer with Real-Time Evaluation</h1>
        <p className="landing-tagline">Practice technical interviews with instant AI feedback—no sign-in required.</p>
        <Link to="/upload" className="landing-cta">Get started</Link>
      </header>

      <section className="landing-section landing-what">
        <h2 className="landing-section-title">What it does</h2>
        <p className="landing-section-lead">
          This web app helps you prepare for technical job interviews by simulating a real interview with AI.
          You upload your resume, choose a role, and answer questions while receiving live feedback and a final report.
        </p>
      </section>

      <section className="landing-section landing-how">
        <h2 className="landing-section-title">How it works</h2>
        <ol className="landing-steps">
          <li className="landing-step">
            <span className="landing-step-num">1</span>
            <div>
              <strong>Upload your resume</strong> — PDF only. We extract skills from your resume.
            </div>
          </li>
          <li className="landing-step">
            <span className="landing-step-num">2</span>
            <div>
              <strong>Pick a role</strong> — e.g. Full Stack, Data Analyst, DevOps. We check how well your skills match.
            </div>
          </li>
          <li className="landing-step">
            <span className="landing-step-num">3</span>
            <div>
              <strong>See match & learning tips</strong> — Missing skills? We suggest courses and platforms to learn them.
            </div>
          </li>
          <li className="landing-step">
            <span className="landing-step-num">4</span>
            <div>
              <strong>Do the interview</strong> — Answer questions and get real-time feedback and scores.
            </div>
          </li>
          <li className="landing-step">
            <span className="landing-step-num">5</span>
            <div>
              <strong>Get your report</strong> — Final summary, Q&A recap, and scores so you know where to improve.
            </div>
          </li>
        </ol>
      </section>

      <section className="landing-section landing-features">
        <h2 className="landing-section-title">Features</h2>
        <div className="landing-feature-grid">
          <div className="landing-feature-card landing-feature-1">
            <span className="landing-feature-icon">📄</span>
            <h3>Resume parsing</h3>
            <p>Upload a PDF resume; we detect skills automatically.</p>
          </div>
          <div className="landing-feature-card landing-feature-2">
            <span className="landing-feature-icon">🎯</span>
            <h3>Role-based matching</h3>
            <p>Compare your skills to the role and see gaps.</p>
          </div>
          <div className="landing-feature-card landing-feature-3">
            <span className="landing-feature-icon">📚</span>
            <h3>Learning suggestions</h3>
            <p>Get links to courses and platforms for missing skills.</p>
          </div>
          <div className="landing-feature-card landing-feature-4">
            <span className="landing-feature-icon">🤖</span>
            <h3>AI interview (Ollama)</h3>
            <p>Questions and evaluation powered by local AI when available.</p>
          </div>
          <div className="landing-feature-card landing-feature-5">
            <span className="landing-feature-icon">⚡</span>
            <h3>Real-time feedback</h3>
            <p>See feedback and scores after each answer.</p>
          </div>
          <div className="landing-feature-card landing-feature-6">
            <span className="landing-feature-icon">📊</span>
            <h3>Final report</h3>
            <p>Summary, full Q&A, and scores in one place.</p>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <p>Ready to practice? Start with your resume.</p>
        <Link to="/upload" className="landing-cta">Get started</Link>
      </footer>
    </div>
  )
}
