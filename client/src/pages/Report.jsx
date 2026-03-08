import { useLocation, Link } from 'react-router-dom'

export default function Report() {
  const { state } = useLocation()
  const report = state?.report

  if (!report) {
    return (
      <div className="page">
        <div className="card">
          <p>No report data. <Link to="/">Start over</Link>.</p>
        </div>
      </div>
    )
  }

  const qaList = report.qaList || []
  const summary = report.summary || report.overallSummary || ''
  const roleName = report.roleName || 'Role'

  return (
    <div className="page">
      <div className="card">
        <h2>Interview report – {roleName}</h2>
        {summary && <p>{summary}</p>}
        {qaList.length > 0 && (
          <div style={{ marginTop: '1.5rem' }}>
            <h3>Q&A</h3>
            {qaList.map((qa, i) => (
              <div key={i} className="card" style={{ marginBottom: '1rem' }}>
                <p><strong>Q:</strong> {qa.question}</p>
                <p><strong>A:</strong> {qa.answer}</p>
                <p><strong>Feedback:</strong> {qa.feedback}</p>
                {qa.scoreOutOf10 != null && <p><strong>Score:</strong> {qa.scoreOutOf10}/10</p>}
              </div>
            ))}
          </div>
        )}
        <Link to="/" className="btn-primary" style={{ display: 'inline-block', marginTop: '1rem' }}>
          Back to start
        </Link>
      </div>
    </div>
  )
}
