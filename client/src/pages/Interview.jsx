import { useState, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

export default function Interview() {
  const { state } = useLocation()
  const navigate = useNavigate()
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

  const [sessionId, setSessionId] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [questionNumber, setQuestionNumber] = useState(0)
  const [totalQuestions, setTotalQuestions] = useState(0)
  
  // Voice features state
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [ttsSupported, setTtsSupported] = useState(false)
  const [sttSupported, setSttSupported] = useState(false)
  
  const recognitionRef = useRef(null)
  const utteranceRef = useRef(null)
  const isRecordingRef = useRef(false)
  const retryCountRef = useRef(0)
  const accumulatedTranscriptRef = useRef('')

  // Initialize speech recognition
  const initializeRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      return null
    }

    try {
      const recognition = new SpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = 'en-US'
      
      recognition.onresult = (event) => {
        console.log('Speech recognition result received:', event.results.length, 'results')
        
        // Build transcript from ALL results in current session
        let allFinalTranscript = ''
        let allInterimTranscript = ''
        
        // Process ALL results - separate final and interim
        // When recognition restarts, event.results array is reset, so we process all from start
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i]
          const transcript = result[0].transcript
          
          console.log(`Result ${i}: ${transcript} (final: ${result.isFinal})`)
          
          if (result.isFinal) {
            // Final result - add to final transcript
            if (allFinalTranscript) {
              allFinalTranscript += ' ' + transcript
            } else {
              allFinalTranscript = transcript
            }
          } else {
            // Interim result - add to interim transcript
            if (allInterimTranscript) {
              allInterimTranscript += ' ' + transcript
            } else {
              allInterimTranscript = transcript
            }
          }
        }
        
        // Update accumulated transcript with ALL final results from this event
        // This ensures we capture everything before recognition restarts
        if (allFinalTranscript.trim()) {
          const currentAccumulated = accumulatedTranscriptRef.current.trim()
          if (currentAccumulated) {
            // Append final transcript to accumulated, ensuring proper spacing
            accumulatedTranscriptRef.current = `${currentAccumulated} ${allFinalTranscript.trim()}`
          } else {
            accumulatedTranscriptRef.current = allFinalTranscript.trim()
          }
        }
        
        // Combine accumulated final transcript with current interim transcript for live display
        const accumulatedFinal = accumulatedTranscriptRef.current.trim()
        const currentInterim = allInterimTranscript.trim()
        
        let completeTranscript = ''
        if (accumulatedFinal && currentInterim) {
          completeTranscript = `${accumulatedFinal} ${currentInterim}`
        } else if (accumulatedFinal) {
          completeTranscript = accumulatedFinal
        } else if (currentInterim) {
          completeTranscript = currentInterim
        }
        
        // Always update answer state for real-time display on EVERY onresult event
        // This ensures interim results are displayed immediately as user speaks
        if (completeTranscript) {
          console.log('Updating answer with transcript:', completeTranscript)
          setAnswer(completeTranscript)
        }
        
        // Reset retry count on successful result
        retryCountRef.current = 0
      }
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        
        // Don't stop on these errors - they're normal
        if (event.error === 'no-speech') {
          // This is normal - user hasn't spoken yet
          return
        }
        
        if (event.error === 'audio-capture') {
          setError('Microphone not found. Please check your microphone connection.')
          setIsRecording(false)
          isRecordingRef.current = false
          return
        }
        
        if (event.error === 'not-allowed') {
          setError('Microphone permission denied. Please allow microphone access and try again.')
          setIsRecording(false)
          isRecordingRef.current = false
          return
        }
        
        if (event.error === 'aborted') {
          // User stopped manually or component unmounted
          setIsRecording(false)
          isRecordingRef.current = false
          return
        }
        
        // Handle service errors with retry logic
        if (event.error === 'network' || event.error === 'service-not-allowed') {
          retryCountRef.current += 1
          if (retryCountRef.current < 3) {
            // Retry after a short delay
            console.log(`Retrying speech recognition (attempt ${retryCountRef.current})`)
            setTimeout(() => {
              if (isRecordingRef.current && recognitionRef.current) {
                try {
                  recognitionRef.current.stop()
                  setTimeout(() => {
                    if (isRecordingRef.current) {
                      recognitionRef.current.start()
                    }
                  }, 200)
                } catch (e) {
                  console.error('Retry failed:', e)
                }
              }
            }, 500)
            return
          } else {
            // After 3 retries, show error but don't stop - let user try again
            setError('Speech recognition service temporarily unavailable. Please try clicking the microphone again.')
            retryCountRef.current = 0
            // Don't stop recording - let user retry
            return
          }
        }
      }
      
      recognition.onend = () => {
        // Ensure final transcript is captured and synced to state before restarting
        const finalTranscript = accumulatedTranscriptRef.current.trim()
        if (finalTranscript) {
          setAnswer(finalTranscript)
        }
        
        // Only restart if we're still supposed to be recording
        if (isRecordingRef.current && recognitionRef.current) {
          try {
            // Small delay before restarting to ensure state is synced
            setTimeout(() => {
              if (isRecordingRef.current && recognitionRef.current) {
                try {
                  recognitionRef.current.start()
                } catch (startErr) {
                  // If start fails, try recreating recognition
                  console.error('Failed to restart recognition:', startErr)
                  const newRecognition = initializeRecognition()
                  if (newRecognition) {
                    recognitionRef.current = newRecognition
                    try {
                      newRecognition.start()
                    } catch (err) {
                      console.error('Failed to start new recognition:', err)
                      setIsRecording(false)
                      isRecordingRef.current = false
                    }
                  }
                }
              }
            }, 150)
          } catch (e) {
            console.error('Failed to restart recognition:', e)
            // Don't stop on restart failure - try to recreate
            if (isRecordingRef.current) {
              setTimeout(() => {
                if (isRecordingRef.current) {
                  const newRecognition = initializeRecognition()
                  if (newRecognition) {
                    recognitionRef.current = newRecognition
                    try {
                      newRecognition.start()
                    } catch (err) {
                      console.error('Failed to start new recognition:', err)
                      setIsRecording(false)
                      isRecordingRef.current = false
                    }
                  }
                }
              }, 500)
            }
          }
        } else {
          // Recording was stopped - ensure final transcript is captured
          const finalTranscript = accumulatedTranscriptRef.current.trim()
          if (finalTranscript) {
            setAnswer(finalTranscript)
          }
        }
      }
      
      recognition.onstart = () => {
        console.log('Speech recognition started successfully - listening for speech...')
        setError('')
        retryCountRef.current = 0
      }
      
      recognition.onspeechstart = () => {
        console.log('Speech detected - user is speaking')
      }
      
      recognition.onspeechend = () => {
        console.log('Speech ended - processing...')
      }
      
      return recognition
    } catch (err) {
      console.error('Failed to initialize speech recognition:', err)
      return null
    }
  }

  // Check browser support for voice features
  useEffect(() => {
    // Check TTS support
    if ('speechSynthesis' in window) {
      setTtsSupported(true)
      // Load voices
      const loadVoices = () => {
        const voices = speechSynthesis.getVoices()
        if (voices.length > 0) {
          // Voices are loaded
        }
      }
      loadVoices()
      speechSynthesis.onvoiceschanged = loadVoices
    }
    
    // Check STT support and initialize
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SpeechRecognition) {
      setSttSupported(true)
      recognitionRef.current = initializeRecognition()
    }
    
    return () => {
      // Cleanup
      isRecordingRef.current = false
      retryCountRef.current = 0
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch (e) {
          // Ignore errors during cleanup
        }
        recognitionRef.current = null
      }
      if (utteranceRef.current) {
        speechSynthesis.cancel()
        utteranceRef.current = null
      }
    }
  }, [])

  // Speak question when it changes
  useEffect(() => {
    if (currentQuestion && ttsSupported) {
      speakQuestion(currentQuestion)
    }
  }, [currentQuestion, ttsSupported])

  const speakQuestion = (question) => {
    if (!ttsSupported || !question) return
    
    // Stop any ongoing speech
    speechSynthesis.cancel()
    
    const utterance = new SpeechSynthesisUtterance(question)
    utterance.rate = 0.9
    utterance.pitch = 1
    utterance.volume = 1
    
    // Select a good voice
    const voices = speechSynthesis.getVoices()
    const preferredVoice = voices.find(v => 
      v.lang.startsWith('en') && (v.name.includes('Female') || v.name.includes('Zira') || v.name.includes('Samantha'))
    ) || voices.find(v => v.lang.startsWith('en')) || voices[0]
    
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }
    
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)
    
    utteranceRef.current = utterance
    speechSynthesis.speak(utterance)
  }

  const stopSpeaking = () => {
    speechSynthesis.cancel()
    setIsSpeaking(false)
  }

  const toggleRecording = async () => {
    if (!sttSupported) {
      setError('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.')
      return
    }
    
    if (isRecording) {
      // Stop recording
      isRecordingRef.current = false
      setIsRecording(false)
      retryCountRef.current = 0
      if (recognitionRef.current) {
        try {
          // Stop recognition - this will trigger onend which captures final results
          recognitionRef.current.stop()
          // Give a moment for final results to be processed, then sync state
          setTimeout(() => {
            const finalTranscript = accumulatedTranscriptRef.current.trim()
            if (finalTranscript) {
              setAnswer(finalTranscript)
            }
          }, 200)
        } catch (e) {
          console.error('Error stopping recognition:', e)
          // Even if stop fails, try to capture final transcript
          const finalTranscript = accumulatedTranscriptRef.current.trim()
          if (finalTranscript) {
            setAnswer(finalTranscript)
          }
        }
      }
    } else {
      // Reset accumulated transcript when starting new recording
      accumulatedTranscriptRef.current = answer || ''
      // Clear any previous errors when starting
      setError('')
      
      // Request microphone permission first
      let permissionStream = null
      try {
        permissionStream = await navigator.mediaDevices.getUserMedia({ audio: true })
        // Permission granted - keep stream open until recognition starts
        // Recognition will handle its own microphone access, but we need permission first
        
        // Always create a fresh recognition instance for better reliability
        // Stop any existing recognition first
        if (recognitionRef.current) {
          try {
            recognitionRef.current.abort() // Use abort to immediately stop
          } catch (e) {
            // Ignore errors when stopping
          }
          recognitionRef.current = null
        }
        
        // Wait a moment for cleanup, then create new recognition instance
        await new Promise(resolve => setTimeout(resolve, 100))
        
        // Create new recognition instance
        recognitionRef.current = initializeRecognition()
        
        // Start recording
        if (recognitionRef.current) {
          try {
            // Reset retry count
            retryCountRef.current = 0
            console.log('Starting speech recognition...')
            
            // Set recording state first
            setIsRecording(true)
            isRecordingRef.current = true
            setError('')
            
            // Start recognition
            recognitionRef.current.start()
            console.log('Recognition start() called - waiting for onstart event...')
            
            // Stop the permission stream after recognition has started
            setTimeout(() => {
              if (permissionStream) {
                permissionStream.getTracks().forEach(track => track.stop())
              }
            }, 500)
          } catch (err) {
            console.error('Error starting recognition:', err)
            setIsRecording(false)
            isRecordingRef.current = false
            
            // Stop permission stream on error
            if (permissionStream) {
              permissionStream.getTracks().forEach(track => track.stop())
            }
            
            if (err.name === 'InvalidStateError') {
              // Recognition already started or in invalid state - recreate after delay
              setTimeout(async () => {
                recognitionRef.current = initializeRecognition()
                if (recognitionRef.current) {
                  try {
                    setIsRecording(true)
                    isRecordingRef.current = true
                    recognitionRef.current.start()
                    setError('')
                  } catch (e2) {
                    setError('Could not start speech recognition. Please try again.')
                    setIsRecording(false)
                    isRecordingRef.current = false
                  }
                }
              }, 200)
            } else {
              setError(`Could not start speech recognition: ${err.message}. Please try again.`)
            }
          }
        } else {
          // Stop permission stream if recognition not initialized
          if (permissionStream) {
            permissionStream.getTracks().forEach(track => track.stop())
          }
          setError('Speech recognition not initialized. Please refresh the page.')
          setIsRecording(false)
          isRecordingRef.current = false
        }
      } catch (permissionError) {
        console.error('Microphone permission error:', permissionError)
        setError('Microphone access denied. Please allow microphone access in your browser settings and try again.')
        setIsRecording(false)
        isRecordingRef.current = false
      }
    }
  }

  useEffect(() => {
    if (!roleId) {
      navigate('/upload')
      return
    }
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const res = await fetch('/api/interview/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            roleId,
            resumeSummary,
            numQuestions: [5, 10, 15].includes(Number(numQuestions)) ? Number(numQuestions) : 5,
          }),
        })
        if (!res.ok) throw new Error('Failed to start interview')
        const data = await res.json()
        if (cancelled) return
        setSessionId(data.sessionId)
        setCurrentQuestion(data.firstQuestion || '')
        setTotalQuestions(data.totalQuestions || numQuestions)
        setQuestionNumber(1)
      } catch (err) {
        if (!cancelled) setError(err.message || 'Could not start interview')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { 
      cancelled = true
      // Cleanup voice features
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      speechSynthesis.cancel()
    }
  }, [roleId, resumeSummary, numQuestions, navigate])

  const submitAnswer = async () => {
    if (!sessionId) return
    
    // Stop recording if active and capture final transcript
    if (isRecording && recognitionRef.current) {
      isRecordingRef.current = false
      setIsRecording(false)
      try {
        // Use stop() which allows final results to be processed before ending
        recognitionRef.current.stop()
        // Wait for final results to be processed, then capture final transcript
        setTimeout(() => {
          const finalTranscript = accumulatedTranscriptRef.current.trim()
          if (finalTranscript) {
            setAnswer(finalTranscript)
          }
        }, 250)
      } catch (e) {
        console.error('Error stopping recognition:', e)
        // Even if stop fails, capture final transcript from accumulated ref
        const finalTranscript = accumulatedTranscriptRef.current.trim()
        if (finalTranscript) {
          setAnswer(finalTranscript)
        }
      }
    }
    
    setLoading(true)
    setError('')
    setFeedback(null)
    try {
      const res = await fetch('/api/interview/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, answer }),
      })
      if (!res.ok) throw new Error('Failed to submit answer')
      const data = await res.json()
      setFeedback({ text: data.feedback, score: data.score })
      if (data.nextQuestion) {
        // Stop recording when moving to next question
        if (isRecording && recognitionRef.current) {
          recognitionRef.current.stop()
          setIsRecording(false)
          isRecordingRef.current = false
        }
        setCurrentQuestion(data.nextQuestion)
        setQuestionNumber((n) => n + 1)
        setAnswer('')
        accumulatedTranscriptRef.current = '' // Reset accumulated transcript for new question
      } else {
        endInterview()
      }
    } catch (err) {
      setError(err.message || 'Submit failed')
    } finally {
      setLoading(false)
    }
  }

  const endInterview = async () => {
    if (!sessionId) return
    
    // Stop all voice features
    if (isRecording && recognitionRef.current) {
      recognitionRef.current.stop()
      setIsRecording(false)
      isRecordingRef.current = false
    }
    speechSynthesis.cancel()
    
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/interview/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })
      if (!res.ok) throw new Error('Failed to end interview')
      const data = await res.json()
      navigate('/report', { state: { report: data.report } })
    } catch (err) {
      setError(err.message || 'Could not finish')
    } finally {
      setLoading(false)
    }
  }

  if (!roleId) return null

  return (
    <div className="page">
      <div className="card">
        <h2>Interview</h2>
        {error && <p className="error-msg">{error}</p>}
        {loading && !currentQuestion && <p>Starting interview…</p>}
        {currentQuestion && (
          <>
            <p><strong>Question {questionNumber} of {totalQuestions}</strong></p>
            <div className="question-container">
              <p className="question-text">{currentQuestion}</p>
              {ttsSupported && (
                <button
                  type="button"
                  className="voice-btn play-btn"
                  onClick={() => {
                    if (isSpeaking) {
                      stopSpeaking()
                    } else {
                      speakQuestion(currentQuestion)
                    }
                  }}
                  title={isSpeaking ? 'Stop speaking' : 'Play question'}
                  aria-label={isSpeaking ? 'Stop speaking' : 'Play question'}
                >
                  {isSpeaking ? '⏸️' : '🔊'}
                </button>
              )}
            </div>
            <div className="input-group">
              <div className="answer-header">
                <label htmlFor="answer">Your answer</label>
                {sttSupported && (
                  <button
                    type="button"
                    className={`voice-btn mic-btn ${isRecording ? 'recording' : ''}`}
                    onClick={toggleRecording}
                    disabled={loading}
                    title={isRecording ? 'Stop recording' : 'Start voice recording'}
                    aria-label={isRecording ? 'Stop recording' : 'Start voice recording'}
                  >
                    {isRecording ? '⏹️' : '🎤'}
                  </button>
                )}
              </div>
              {isRecording && (
                <div className="recording-indicator">
                  <span className="pulse-dot"></span>
                  <span>Recording... Speak now. Click microphone again to stop.</span>
                </div>
              )}
              {!sttSupported && (
                <div className="recording-indicator" style={{ background: 'rgba(59, 130, 246, 0.1)', borderColor: 'rgba(59, 130, 246, 0.3)', color: '#93c5fd' }}>
                  <span>💡 Voice input not available. Please use Chrome, Edge, or Safari for voice features.</span>
                </div>
              )}
              <textarea
                id="answer"
                value={answer}
                onChange={(e) => {
                  const newValue = e.target.value
                  setAnswer(newValue)
                  // Update accumulated transcript when user types manually
                  accumulatedTranscriptRef.current = newValue
                }}
                placeholder={sttSupported ? "Type your answer or use the microphone to speak…" : "Type your answer…"}
                disabled={loading}
              />
            </div>
            {feedback && (
              <div className="card" style={{ marginTop: '1rem', background: 'rgba(34, 197, 94, 0.15)', borderColor: 'rgba(34, 197, 94, 0.3)' }}>
                <p><strong>Feedback:</strong> {feedback.text}</p>
                {feedback.score != null && <p>Score: {feedback.score}/10</p>}
              </div>
            )}
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={submitAnswer}
                disabled={loading}
              >
                {loading ? 'Submitting…' : 'Submit answer'}
              </button>
              <button type="button" onClick={endInterview} disabled={loading}>
                End interview
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
