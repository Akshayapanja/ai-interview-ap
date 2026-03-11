# AI Technical Interviewer - Architecture Documentation

## Overview

This document provides a comprehensive overview of the AI Technical Interviewer application architecture, including system design, component relationships, data flows, and deployment architecture.

## Technology Stack

- **Frontend**: React 18 + Vite
- **Backend**: Express.js (Node.js 20.x)
- **AI**: Ollama (local LLM - llama3.2)
- **Deployment**: Vercel (Serverless Functions)
- **File Processing**: pdf-parse, multer

---

## System Architecture

```mermaid
graph TB
    subgraph Client["Client Layer (Browser)"]
        Landing["Landing.jsx<br/>Home Page"]
        Upload["UploadResume.jsx<br/>Resume Upload"]
        MatchResult["MatchResult.jsx<br/>Skill Matching"]
        Interview["Interview.jsx<br/>Interview Session"]
        Report["Report.jsx<br/>Final Report"]
    end

    subgraph Frontend["Frontend (React + Vite)"]
        Router["React Router<br/>Client-side Routing"]
        StateMgmt["React State<br/>useState/useEffect"]
        VoiceFeatures["Voice Features<br/>TTS/STT"]
    end

    subgraph Backend["Backend (Express.js)"]
        API["Express Server<br/>Port 3001"]
        ResumeRoute["/api/resume<br/>Resume Router"]
        RolesRoute["/api/roles<br/>Roles Router"]
        MatchRoute["/api/match<br/>Match Router"]
        InterviewRoute["/api/interview<br/>Interview Router"]
    end

    subgraph Services["Service Layer"]
        ResumeParser["resumeParser.js<br/>PDF Parsing"]
        InterviewService["interviewService.js<br/>Session Management"]
        OllamaService["ollama.js<br/>AI Integration"]
    end

    subgraph AI["AI Layer"]
        OllamaAPI["Ollama API<br/>localhost:11434"]
        Model["LLM Model<br/>llama3.2"]
    end

    subgraph Storage["Storage"]
        SessionMap["In-Memory Map<br/>Session Storage"]
        EmbeddedData["Embedded Data<br/>Roles & Platforms"]
    end

    subgraph Deployment["Deployment"]
        Vercel["Vercel Platform"]
        Serverless["Serverless Functions<br/>api/index.js"]
        StaticFiles["Static Files<br/>client/dist"]
    end

    Client --> Frontend
    Frontend --> Backend
    Backend --> Services
    Services --> AI
    Services --> Storage
    Backend --> Deployment
    Deployment --> Vercel

    Landing --> Router
    Upload --> Router
    MatchResult --> Router
    Interview --> Router
    Report --> Router

    Router --> StateMgmt
    Interview --> VoiceFeatures

    API --> ResumeRoute
    API --> RolesRoute
    API --> MatchRoute
    API --> InterviewRoute

    ResumeRoute --> ResumeParser
    MatchRoute --> EmbeddedData
    InterviewRoute --> InterviewService

    InterviewService --> OllamaService
    InterviewService --> SessionMap
    OllamaService --> OllamaAPI
    OllamaAPI --> Model
```

---

## Frontend Component Architecture

```mermaid
graph LR
    subgraph App["App.jsx - Router Configuration"]
        Routes["Routes Component"]
    end

    subgraph Pages["Page Components"]
        LandingPage["Landing.jsx<br/>- Hero Section<br/>- Features<br/>- How It Works"]
        UploadPage["UploadResume.jsx<br/>- File Upload<br/>- Role Selection<br/>- Question Count"]
        MatchPage["MatchResult.jsx<br/>- Match Status<br/>- Missing Skills<br/>- Learning Platforms"]
        InterviewPage["Interview.jsx<br/>- Question Display<br/>- Answer Input<br/>- Voice Features<br/>- Feedback Display"]
        ReportPage["Report.jsx<br/>- Summary<br/>- Q&A List<br/>- Scores"]
    end

    subgraph Features["Interview Features"]
        TTS["Text-to-Speech<br/>speechSynthesis"]
        STT["Speech-to-Text<br/>SpeechRecognition"]
        SessionStorage["Session Storage<br/>Question Count"]
    end

    Routes --> LandingPage
    Routes --> UploadPage
    Routes --> MatchPage
    Routes --> InterviewPage
    Routes --> ReportPage

    InterviewPage --> TTS
    InterviewPage --> STT
    UploadPage --> SessionStorage
    InterviewPage --> SessionStorage
```

---

## Backend API Architecture

```mermaid
graph TB
    subgraph ExpressApp["Express Application (server/src/index.js)"]
        Middleware["Middleware<br/>- CORS<br/>- JSON Parser<br/>- Static Files"]
    end

    subgraph Routes["API Routes"]
        ResumeRoute["/api/resume<br/>POST /upload"]
        RolesRoute["/api/roles<br/>GET /"]
        MatchRoute["/api/match<br/>POST /"]
        InterviewRoute["/api/interview<br/>POST /start<br/>POST /answer<br/>POST /end"]
    end

    subgraph CoreServices["Core Services"]
        ResumeParser["resumeParser.js<br/>- parseResume()<br/>- extractSkills()"]
        InterviewService["interviewService.js<br/>- startInterview()<br/>- submitAnswer()<br/>- endInterview()"]
        OllamaService["ollama.js<br/>- generateQuestions()<br/>- evaluateAnswer()<br/>- generateReport()"]
    end

    subgraph DataLayer["Data Layer"]
        RolesData["Embedded Roles Data<br/>7 Job Roles"]
        PlatformsData["Embedded Platforms Data<br/>Skill → Platform Mapping"]
        SessionStorage["In-Memory Map<br/>SessionId → Session"]
    end

    ExpressApp --> Middleware
    Middleware --> Routes

    ResumeRoute --> ResumeParser
    RolesRoute --> RolesData
    MatchRoute --> RolesData
    MatchRoute --> PlatformsData
    InterviewRoute --> InterviewService

    InterviewService --> OllamaService
    InterviewService --> SessionStorage
    ResumeParser --> OllamaService
```

---

## Data Flow - Complete User Journey

```mermaid
sequenceDiagram
    participant User
    participant Landing as Landing Page
    participant Upload as Upload Page
    participant API as Express API
    participant Parser as Resume Parser
    participant Match as Match Service
    participant Interview as Interview Page
    participant Ollama as Ollama Service
    participant Report as Report Page

    User->>Landing: Visit /
    Landing->>User: Display Features

    User->>Upload: Click "Get Started"
    Upload->>API: GET /api/roles
    API->>Upload: Return Roles List
    Upload->>User: Display Role Selector

    User->>Upload: Upload PDF + Select Role
    Upload->>API: POST /api/resume/upload (FormData)
    API->>Parser: Parse PDF Buffer
    Parser->>Parser: Extract Text + Skills
    Parser->>API: Return {text, skills}
    API->>Upload: Return Parsed Data

    Upload->>API: POST /api/match {roleId, skills}
    API->>Match: Compare Skills
    Match->>API: Return {match, missingSkills, platforms}
    API->>Upload: Return Match Result
    Upload->>Match: Navigate with State

    Match->>User: Display Match Result
    User->>Interview: Click "Start Interview"
    Interview->>API: POST /api/interview/start {roleId, numQuestions}
    API->>Ollama: Generate Questions
    Ollama->>Ollama: Call Ollama API
    Ollama->>API: Return Questions Array
    API->>API: Create Session (UUID)
    API->>Interview: Return {sessionId, firstQuestion}

    loop For Each Question
        Interview->>User: Display Question
        User->>Interview: Submit Answer (Text/Voice)
        Interview->>API: POST /api/interview/answer {sessionId, answer}
        API->>Ollama: Evaluate Answer
        Ollama->>Ollama: Call Ollama API
        Ollama->>API: Return {feedback, score}
        API->>Interview: Return Feedback + Next Question
        Interview->>User: Display Feedback
    end

    Interview->>API: POST /api/interview/end {sessionId}
    API->>Ollama: Generate Report
    Ollama->>Ollama: Call Ollama API
    Ollama->>API: Return Report Data
    API->>API: Delete Session
    API->>Interview: Return Report
    Interview->>Report: Navigate with Report

    Report->>User: Display Final Report
```

---

## Interview Session Flow

```mermaid
stateDiagram-v2
    [*] --> Landing: User Visits
    Landing --> Upload: Click Get Started
    
    Upload --> FetchRoles: Component Mounts
    FetchRoles --> Upload: Roles Loaded
    
    Upload --> UploadResume: User Submits Form
    UploadResume --> ParsePDF: Upload to API
    ParsePDF --> ExtractSkills: PDF Parsed
    ExtractSkills --> MatchSkills: Skills Extracted
    
    MatchSkills --> MatchResult: Navigate with State
    MatchResult --> StartInterview: User Clicks Start
    
    StartInterview --> GenerateQuestions: API Called
    GenerateQuestions --> OllamaAPI: Request Questions
    OllamaAPI --> CreateSession: Questions Received
    CreateSession --> DisplayQuestion: Session Created
    
    DisplayQuestion --> UserAnswer: Question Shown
    UserAnswer --> SubmitAnswer: User Provides Answer
    SubmitAnswer --> EvaluateAnswer: API Called
    EvaluateAnswer --> OllamaAPI: Request Evaluation
    OllamaAPI --> ShowFeedback: Evaluation Received
    ShowFeedback --> CheckMoreQuestions: Feedback Displayed
    
    CheckMoreQuestions --> DisplayQuestion: More Questions
    CheckMoreQuestions --> EndInterview: No More Questions
    
    EndInterview --> GenerateReport: API Called
    GenerateReport --> OllamaAPI: Request Report
    OllamaAPI --> DeleteSession: Report Generated
    DeleteSession --> DisplayReport: Session Deleted
    DisplayReport --> [*]: Report Shown
```

---

## API Endpoints Documentation

### Resume Endpoints

**POST `/api/resume/upload`**
- **Purpose**: Upload and parse resume PDF
- **Request**: `multipart/form-data` with `resume` file
- **Response**: `{text: string, skills: string[]}`
- **Service**: `resumeParser.js`

### Roles Endpoints

**GET `/api/roles`**
- **Purpose**: Get available job roles
- **Response**: `Array<{id: string, name: string, requiredSkills: string[]}>`
- **Data**: Embedded in `roles.js`

### Match Endpoints

**POST `/api/match`**
- **Purpose**: Match candidate skills to role requirements
- **Request**: `{roleId: string, skills: string[]}`
- **Response**: `{match: boolean, missingSkills: string[], learningPlatforms: Array<{skill: string, platforms: Array<{name: string, url: string}>}>}`
- **Service**: `match.js`

### Interview Endpoints

**POST `/api/interview/start`**
- **Purpose**: Start new interview session
- **Request**: `{roleId: string, resumeSummary: string, numQuestions: number}`
- **Response**: `{sessionId: string, firstQuestion: string, totalQuestions: number}`
- **Service**: `interviewService.js` → `ollama.js`

**POST `/api/interview/answer`**
- **Purpose**: Submit answer and get feedback
- **Request**: `{sessionId: string, answer: string}`
- **Response**: `{feedback: string, score: number, nextQuestion: string | null, hasMore: boolean}`
- **Service**: `interviewService.js` → `ollama.js`

**POST `/api/interview/end`**
- **Purpose**: End interview and generate report
- **Request**: `{sessionId: string}`
- **Response**: `{report: {summary: string, strengths: string[], improvements: string[], suggestedStudyAreas: string[], qaList: Array<{question: string, answer: string, feedback: string, scoreOutOf10: number}>, roleName: string}}`
- **Service**: `interviewService.js` → `ollama.js`

### Health Check

**GET `/api/health`**
- **Purpose**: Health check endpoint
- **Response**: `{ok: true}`

---

## AI Integration Architecture

```mermaid
graph TB
    subgraph OllamaIntegration["Ollama Integration (ollama.js)"]
        GenerateQ["generateQuestions()<br/>- Role Name<br/>- Question Count"]
        EvaluateA["evaluateAnswer()<br/>- Question<br/>- Answer<br/>- Role Name"]
        GenerateR["generateReport()<br/>- Role Name<br/>- Q&A List"]
    end

    subgraph OllamaAPI["Ollama API"]
        HTTPRequest["HTTP Request<br/>POST /api/chat"]
        ModelLLM["LLM Model<br/>llama3.2"]
        JSONResponse["JSON Response<br/>Parsed Content"]
    end

    subgraph Fallback["Fallback System"]
        FallbackQ["Fallback Questions<br/>Predefined List"]
        FallbackE["Fallback Evaluation<br/>Rule-based Scoring"]
        FallbackR["Fallback Report<br/>Template-based"]
    end

    subgraph Scoring["Scoring Logic"]
        EvasiveCheck["Check Evasive Answers<br/>I don't know, etc."]
        LengthCheck["Check Answer Length<br/>Min 50 chars"]
        ScoreCalc["Calculate Score<br/>0-3 or 8-9"]
    end

    GenerateQ --> HTTPRequest
    EvaluateA --> HTTPRequest
    GenerateR --> HTTPRequest

    HTTPRequest --> ModelLLM
    ModelLLM --> JSONResponse
    JSONResponse --> GenerateQ
    JSONResponse --> EvaluateA
    JSONResponse --> GenerateR

    GenerateQ -.->|"On Error"| FallbackQ
    EvaluateA -.->|"On Error"| FallbackE
    GenerateR -.->|"On Error"| FallbackR

    EvaluateA --> EvasiveCheck
    EvasiveCheck --> LengthCheck
    LengthCheck --> ScoreCalc
```

---

## Session Management

```mermaid
graph LR
    subgraph SessionLifecycle["Session Lifecycle"]
        Start["POST /interview/start"]
        Active["Active Session<br/>In-Memory Map"]
        Answer["POST /interview/answer"]
        End["POST /interview/end"]
    end

    subgraph SessionData["Session Data Structure"]
        SessionId["sessionId: UUID"]
        RoleInfo["roleId, roleName"]
        Questions["questions: string[]"]
        QAList["qaList: Array"]
        CurrentIndex["currentIndex: number"]
    end

    subgraph Storage["Storage Mechanism"]
        MapStorage["Map<string, Session>"]
        GetSession["sessions.get(sessionId)"]
        SetSession["sessions.set(sessionId, session)"]
        DeleteSession["sessions.delete(sessionId)"]
    end

    Start --> Active
    Active --> Answer
    Answer --> Active
    Active --> End

    Active --> SessionData
    SessionData --> MapStorage
    MapStorage --> GetSession
    MapStorage --> SetSession
    MapStorage --> DeleteSession
```

---

## Deployment Architecture

```mermaid
graph TB
    subgraph VercelDeployment["Vercel Deployment"]
        VercelConfig["vercel.json<br/>Configuration"]
        BuildCommand["Build Command<br/>cd client && npm run build"]
        OutputDir["Output Directory<br/>client/dist"]
    end

    subgraph ServerlessFunctions["Serverless Functions"]
        APIFunction["api/index.js<br/>Express App"]
        RoutesProxy["/api/* → api/index.js"]
    end

    subgraph StaticAssets["Static Assets"]
        ReactBuild["React Build<br/>client/dist"]
        IndexHTML["index.html<br/>SPA Entry Point"]
        StaticFiles["Static Files<br/>JS, CSS, Assets"]
    end

    subgraph Routing["Routing Rules"]
        APIRoutes["/api/* → Serverless"]
        ClientRoutes["/* → index.html"]
    end

    VercelConfig --> BuildCommand
    BuildCommand --> OutputDir
    OutputDir --> ReactBuild

    APIFunction --> RoutesProxy
    RoutesProxy --> APIRoutes

    ReactBuild --> IndexHTML
    IndexHTML --> StaticFiles
    StaticFiles --> ClientRoutes

    APIRoutes --> ServerlessFunctions
    ClientRoutes --> StaticAssets
```

---

## File Structure

```
Ollama/
├── client/                      # Frontend React Application
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Landing.jsx     # Landing page
│   │   │   ├── UploadResume.jsx # Resume upload
│   │   │   ├── MatchResult.jsx  # Skill matching results
│   │   │   ├── Interview.jsx   # Interview session
│   │   │   └── Report.jsx      # Final report
│   │   ├── App.jsx             # Router configuration
│   │   ├── main.jsx            # Entry point
│   │   ├── index.css           # Global styles
│   │   └── App.css             # Component styles
│   ├── vite.config.js          # Vite configuration
│   └── package.json            # Frontend dependencies
│
├── server/                      # Backend Express Server
│   ├── src/
│   │   ├── routes/
│   │   │   ├── resume.js        # Resume upload route
│   │   │   ├── roles.js         # Roles route
│   │   │   ├── match.js         # Skill matching route
│   │   │   └── interview.js     # Interview routes
│   │   ├── resumeParser.js      # PDF parsing service
│   │   ├── interviewService.js # Interview logic
│   │   ├── ollama.js            # AI integration
│   │   └── index.js             # Express server
│   └── package.json            # Backend dependencies
│
├── api/                         # Vercel Serverless Functions
│   └── index.js                 # Serverless entry point
│
├── vercel.json                   # Vercel configuration
├── package.json                  # Root package.json
└── ARCHITECTURE.md              # This file
```

---

## Key Design Decisions

### 1. In-Memory Session Storage
- **Decision**: Use in-memory Map instead of database
- **Rationale**: Simple, fast, no external dependencies
- **Trade-off**: Sessions lost on server restart (acceptable for mock interviews)

### 2. Embedded Data
- **Decision**: Roles and platforms data embedded in code
- **Rationale**: No file I/O, always available, fast access
- **Trade-off**: Requires code changes to update data

### 3. Fallback AI System
- **Decision**: Implement fallback when Ollama unavailable
- **Rationale**: Application works even without AI running
- **Trade-off**: Less intelligent but functional

### 4. Strict Scoring System
- **Decision**: Binary scoring (0-3 or 8-9, no middle scores)
- **Rationale**: Clear distinction between good and poor answers
- **Trade-off**: Less nuanced scoring

### 5. Client-Side Routing
- **Decision**: React Router for SPA navigation
- **Rationale**: Smooth user experience, no page reloads
- **Trade-off**: Requires catch-all route on server

---

## Security Considerations

- **CORS**: Enabled for all origins (development-friendly)
- **File Upload**: Limited to 5MB, PDF/TXT only
- **Input Validation**: Basic validation on API endpoints
- **No Authentication**: Public application (by design)
- **Session Management**: UUID-based, no sensitive data stored

---

## Performance Optimizations

- **Embedded Data**: No file reads for roles/platforms
- **In-Memory Sessions**: Fast session access
- **Client-Side Routing**: No server round-trips for navigation
- **Vite Build**: Fast development and optimized production builds
- **Static File Serving**: Efficient static asset delivery

---

## Future Enhancements

1. **Database Integration**: Replace in-memory storage with database
2. **User Authentication**: Add user accounts and interview history
3. **Advanced AI Models**: Support multiple Ollama models
4. **Export Features**: PDF/CSV export of reports
5. **Analytics**: Track interview performance over time
6. **Custom Roles**: Allow users to create custom job roles

---

## Conclusion

The AI Technical Interviewer follows a clean, modular architecture with clear separation of concerns:

- **Frontend**: React-based SPA with client-side routing
- **Backend**: Express.js REST API with modular routes
- **AI**: Ollama integration with fallback mechanisms
- **Deployment**: Vercel serverless functions with static hosting

The architecture is designed for simplicity, maintainability, and scalability, making it easy to extend and enhance with additional features.
