import { useLocation, useNavigate } from 'react-router-dom'

export default function MatchResult() {
  const { state } = useLocation()
  const navigate = useNavigate()
  const match = state?.match ?? false
  const missingSkills = state?.missingSkills ?? []
  const learningPlatforms = state?.learningPlatforms ?? []
  const roleId = state?.roleId ?? ''
  const resumeSummary = state?.resumeSummary ?? ''
  const numQuestions = (() => {
    const fromState = state?.numQuestions
    if (fromState !== undefined && fromState !== null && [5, 10, 15].includes(Number(fromState))) return Number(fromState)
    try {
      const stored = Number(sessionStorage.getItem('interviewNumQuestions'))
      if ([5, 10, 15].includes(stored)) return stored
    } catch (_) {}
    return 5
  })()

  const startInterview = () => {
    navigate('/interview', { state: { roleId, resumeSummary, numQuestions } })
  }

  return (
    <div className="page">
      <div className="card">
        <h2>Match result</h2>
        {match ? (
          <p>Your skills match this role. You can proceed to the interview.</p>
        ) : (
          <>
            <p>We found some skills to strengthen:</p>
            <ul>
              {missingSkills.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            {learningPlatforms.length > 0 && (
              <div>
                <h3>Suggested learning</h3>
                {learningPlatforms.map((item, i) => (
                  <div key={i}>
                    <strong>{item.skill}</strong>
                    <ul>
                      {(item.platforms || []).map((p, j) => (
                        <li key={j}>
                          <a href={p.url} target="_blank" rel="noopener noreferrer">
                            {p.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
            <p>You can still continue to the interview to practice.</p>
          </>
        )}
        <button type="button" className="btn-primary" onClick={startInterview}>
          Start interview
        </button>
      </div>
    </div>
  )
}
