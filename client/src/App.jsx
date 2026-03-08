import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import UploadResume from './pages/UploadResume'
import MatchResult from './pages/MatchResult'
import Interview from './pages/Interview'
import Report from './pages/Report'
import './index.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/upload" element={<UploadResume />} />
        <Route path="/match-result" element={<MatchResult />} />
        <Route path="/interview" element={<Interview />} />
        <Route path="/report" element={<Report />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
