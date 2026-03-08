import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function Logo() {
  return (
    <div className="upload-logo" aria-hidden>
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

export default function UploadResume() {
  const [file, setFile] = useState(null)
  const [roleId, setRoleId] = useState('')
  const [numQuestions, setNumQuestions] = useState(5)
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false
    fetch('/api/roles')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load roles')
        return res.json()
      })
      .then((data) => {
        if (cancelled) return
        const list = Array.isArray(data) ? data : data.roles || []
        setRoles(list)
        if (list.length && !roleId) setRoleId(list[0].id || list[0].value || '')
      })
      .catch((e) => { if (!cancelled) setError(e.message) })
    return () => { cancelled = true }
  }, [])

  const handleFile = (e) => {
    const f = e.target.files?.[0]
    setFile(f || null)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file || !roleId) {
      setError('Please select a resume and a role.')
      return
    }
    setLoading(true)
    setError('')
    try {
      const form = new FormData()
      form.append('resume', file)
      const uploadRes = await fetch('/api/resume/upload', { method: 'POST', body: form })
      if (!uploadRes.ok) {
        const err = await uploadRes.json().catch(() => ({}))
        throw new Error(err.error || 'Upload failed')
      }
      const parsed = await uploadRes.json()
      const skills = parsed.skills || []
      const matchRes = await fetch('/api/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roleId, skills }),
      })
      if (!matchRes.ok) throw new Error('Match failed')
      const matchData = await matchRes.json()
      const chosen = [5, 10, 15].includes(Number(numQuestions)) ? Number(numQuestions) : 5
      if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('interviewNumQuestions', String(chosen))
      navigate('/match-result', {
        state: {
          roleId,
          numQuestions: chosen,
          match: matchData.match,
          missingSkills: matchData.missingSkills || [],
          learningPlatforms: matchData.learningPlatforms || [],
          resumeSummary: parsed.summary || parsed.text?.slice(0, 500) || '',
        },
      })
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="upload-page">
      <div className="upload-left">
        <div className="upload-left-content">
          <h1 className="upload-title">Your AI Interview Partner</h1>
          <ul className="upload-features">
            <li>Unlimited Mock Interviews</li>
            <li>Realistic AI Interviewer</li>
            <li>Instant Feedback</li>
          </ul>
          <div className="upload-decorative">
            <div className="upload-circle upload-circle-1"></div>
            <div className="upload-circle upload-circle-2"></div>
            <div className="upload-circle upload-circle-3"></div>
            <svg className="upload-arrow" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
              <path d="M 20 50 Q 50 30, 80 50" stroke="rgba(139, 92, 246, 0.4)" strokeWidth="2" fill="none" strokeDasharray="4 4"/>
              <polygon points="75,45 80,50 75,55" fill="rgba(139, 92, 246, 0.4)"/>
            </svg>
          </div>
          <div className="upload-branding">
            <Logo />
          </div>
        </div>
      </div>
      <div className="upload-right">
        <div className="upload-form-container">
          <div className="upload-interview-type">
            <span className="upload-type-pill upload-type-active">Resume Based</span>
          </div>
          <h2 className="upload-form-title">Upload resume & choose role</h2>
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="resume">Resume (PDF)</label>
              <input id="resume" type="file" accept=".pdf" onChange={handleFile} className="upload-file-input" />
            </div>
            <div className="input-group">
              <label htmlFor="role">Enter Domain*</label>
              <select id="role" value={roleId} onChange={(e) => setRoleId(e.target.value)} className="upload-select">
                <option value="">Select domain first</option>
                {roles.map((r) => (
                  <option key={r.id || r.value} value={r.id || r.value}>
                    {r.name || r.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label htmlFor="numQuestions">Number of Questions *</label>
              <div className="upload-duration-buttons">
                <button
                  type="button"
                  className={`upload-duration-btn ${numQuestions === 5 ? 'upload-duration-active' : ''}`}
                  onClick={() => setNumQuestions(5)}
                >
                  5 questions
                </button>
                <button
                  type="button"
                  className={`upload-duration-btn ${numQuestions === 10 ? 'upload-duration-active' : ''}`}
                  onClick={() => setNumQuestions(10)}
                >
                  10 questions
                </button>
                <button
                  type="button"
                  className={`upload-duration-btn ${numQuestions === 15 ? 'upload-duration-active' : ''}`}
                  onClick={() => setNumQuestions(15)}
                >
                  15 questions
                </button>
              </div>
            </div>
            {error && <p className="error-msg">{error}</p>}
            <button type="submit" className="btn-primary upload-submit-btn" disabled={loading}>
              {loading ? 'Checking…' : 'Start Interview'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
